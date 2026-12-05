import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { createIntegrationHub } from '../lib/integration-hub.js';
import { createControlSettings } from '../lib/control-settings.js';
import { createAccess } from '../lib/access.js';
import { needsActionApproval } from '../lib/safety.js';
import { resolveConfig } from '../lib/config.js';
import { buildTools } from '../lib/tools.js';
import { buildIntegrationTools } from '../lib/integration-tools.js';
import { officeAction } from '../integrations/office/office-actions.js';
import { pageAction } from '../integrations/browser/page-actions.js';

async function temp(t) { const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-integration-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));return dir; }
async function port() { const s=net.createServer(); await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p; }
test('full consent persists, skips routine app and launch asks, and does not cache a hidden session grant',async t=>{
  const dir=await temp(t);const file=path.join(dir,'settings.json');const controls=createControlSettings({},file);
  assert.equal(await controls.fullAccess(),false);await controls.set('fullAccess',true);
  assert.equal(await createControlSettings({},file).fullAccess(),true);
  let confirmed=0;const access=createAccess({},resolveConfig(),{fullAccess:()=>controls.fullAccess()});t.after(()=>access.dispose());
  await access.ensure({id:'chrome.exe'}, {},{confirmNative:async()=>confirmed++});assert.equal(confirmed,1);
  assert.deepEqual((await access.applications()).sessionGrants,[]);
  assert.equal(await needsActionApproval(resolveConfig({approval:'always'}),controls,{toolName:'launch_app'}),false);
  assert.equal(await needsActionApproval(resolveConfig(),controls,{toolName:'click',label:'Delete account'}),true);
  const calls=[];const defs=buildTools(resolveConfig(),{ctx:{},controls,request:async(name)=>{calls.push(name);return {launched:true};}});
  await assert.rejects(defs.find(d=>d.name==='launch_app').execute({app:'chrome.exe',args:['--profile-directory=Profile 1','https://www.yahoo.com']},{}),{code:'VISIBLE_NAVIGATION_REQUIRED'});
  await defs.find(d=>d.name==='launch_app').execute({app:'chrome.exe',args:['--profile-directory=Profile 1']},{});
  assert.deepEqual(calls,['launch_app']);
  await assert.rejects(defs.find(d=>d.name==='launch_app').execute({app:'powershell.exe'},{}),{code:'hard_denied'});
  await controls.set('chrome',false);await controls.assertAllowed({id:'chrome.exe'});
  await controls.set('fullAccess',false);await assert.rejects(controls.assertAllowed({id:'chrome.exe'}),{code:'APP_CONTROL_DISABLED'});
  await assert.rejects(access.ensure({id:'chrome.exe'},{}),{code:'approval_unavailable'});
});
test('old settings migrate with full access off',async t=>{
  const dir=await temp(t),file=path.join(dir,'settings.json');await fs.writeFile(file,JSON.stringify({version:1,controls:{chrome:true,edge:true,word:true,excel:true,other:true}}));
  const controls=createControlSettings({},file);assert.equal(await controls.fullAccess(),false);await controls.set('word',false);assert.equal(await controls.fullAccess(),false);
});
test('real loopback transport authenticates pairing and isolates profile commands, cancellation and disconnect',async t=>{
  const directory=await temp(t),httpPort=await port();const hub=createIntegrationHub({}, {directory,httpPort,httpsPort:await port()});t.after(()=>hub.close());const setup=await hub.setup();
  const origin='chrome-extension://'+'a'.repeat(32);
  const post=(route,body,token=setup.token,who=origin)=>fetch('http://127.0.0.1:'+httpPort+route,{method:'POST',headers:{origin:who,authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(body)});
  assert.equal((await post('/connect',{kind:'chrome',label:'Personal'},'wrong')).status,401);
  assert.equal((await post('/connect',{kind:'chrome',label:'Personal'},setup.token,'https://evil.example')).status,403);
  const a=await(await post('/connect',{kind:'chrome',label:'Personal'})).json();const b=await(await post('/connect',{kind:'edge',label:'Work'})).json();
  const result=hub.command(a.id,'navigate',{url:'https://www.yahoo.com'});
  assert.equal((await(await post('/poll',{clientId:b.id})).json()).command,null);
  const {command}=await(await post('/poll',{clientId:a.id})).json();assert.equal(command.action,'navigate');
  assert.equal((await post('/result',{clientId:b.id,id:command.id,value:{bad:true}})).status,409);
  await post('/result',{clientId:a.id,id:command.id,value:{tabId:1}});assert.deepEqual(await result,{tabId:1});
  const controller=new AbortController();const queued=hub.command(a.id,'observe',{},controller.signal);const rejected=assert.rejects(queued);controller.abort();await rejected;
  assert.equal((await(await post('/poll',{clientId:a.id})).json()).command,null);
  const lost=hub.command(a.id,'observe',{});const disconnected=assert.rejects(lost,/disconnected/);await post('/disconnect',{clientId:a.id});await disconnected;
  assert.equal(hub.status().connections.length,1);
});
test('integration permissions block disabled apps before dispatch; explicit edits require approval',async()=>{
  let dispatches=0;const controls=createControlSettings({});await controls.set('chrome',false);
  const access={refresh:async()=>{},bind:(_a,e)=>({signal:e.signal,release(){}}),ensure:async()=>{},isRedacted:()=>false};
  const deps={ctx:{},controls,access,scopeSignal:e=>e.signal??new AbortController().signal,draining:()=>false,request:async()=>{},hub:{status:()=>({connections:[{id:'a',kind:'chrome',label:'Personal'}]}),command:async()=>dispatches++}};
  const [tool]=buildIntegrationTools(resolveConfig(),deps);
  await assert.rejects(tool.execute({action:'navigate',connectionId:'a',args:{url:'https://www.yahoo.com'}}),{code:'APP_CONTROL_DISABLED'});assert.equal(dispatches,0);
  await controls.set('chrome',true);await controls.set('fullAccess',true);
  deps.hub.command=async(_id,action)=>{dispatches++;if(action==='resolve')return {target:{tag:'BUTTON',label:'Buy now'}};};
  await assert.rejects(tool.execute({action:'click',connectionId:'a',args:{tabId:1,nodeId:'1',pageToken:'observed'}}),{code:'approval_unavailable'});assert.equal(dispatches,1);
});
test('Office Excel actions read bounded ranges and validate dimensions before writing',async()=>{
  let writes=0;const range={rowCount:1,columnCount:2,address:'Sheet1!A1:B1',text:[['a','b']],formulas:[['a','b']],load(){},get values(){return [['a','b']];},set values(v){writes++;this.written=v;}};
  const api={Excel:{run:f=>f({workbook:{worksheets:{getItem:()=>({getRange:()=>range})}},sync:async()=>{}})}};
  assert.deepEqual((await officeAction('excel','readRange',{sheet:'Sheet1',address:'A1:B1'},api)).values,[['a','b']]);
  await assert.rejects(officeAction('excel','writeRange',{sheet:'Sheet1',address:'A1:B1',values:[[1]]},api));assert.equal(writes,0);
  await officeAction('excel','writeRange',{sheet:'Sheet1',address:'A1:B1',values:[['=HYPERLINK("bad")','text']]},api);assert.equal(writes,1);assert.ok(range.written[0][0].startsWith("'="));
  range.rowCount=20000;await assert.rejects(officeAction('excel','readRange',{sheet:'Sheet1',address:'A1:B20000'},api),/10,000/);
});
test('Office Word reads and inserts plain text without replacing the document',async()=>{
  const calls=[];const api={Word:{run:f=>f({document:{body:{text:'Hello',load(){},insertText:(...a)=>calls.push(a)}},sync:async()=>{}})}};
  assert.equal((await officeAction('word','readDocument',{},api)).text,'Hello');await officeAction('word','insertText',{text:' world',location:'End'},api);assert.deepEqual(calls,[[' world','End']]);
  await assert.rejects(officeAction('word','insertText',{text:'replace',location:'Replace'},api));
});
test('browser observation binds node handles to a page and refuses DOM input',async t=>{
  const previous=Object.fromEntries(['location','document','getComputedStyle'].map(k=>[k,globalThis[k]]));
  t.after(()=>{for(const [k,v] of Object.entries(previous)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}delete globalThis.__dshObservation;});
  let clicks=0,password=false;
  const button={tagName:'BUTTON',innerText:'Continue',isConnected:true,getClientRects:()=>[{}],getAttribute:()=>null,click:()=>clicks++};
  globalThis.location={protocol:'https:',href:'https://example.test/'};
  globalThis.document={title:'Fixture',body:{innerText:'Fixture text'},querySelectorAll:selector=>selector==='input[type=password]'?(password?[button]:[]):[button]};
  globalThis.getComputedStyle=()=>({visibility:'visible'});
  const observed=await pageAction('observe',{});assert.equal(observed.elements[0].nodeId,'1');
  await assert.rejects(pageAction('click',{pageToken:'wrong',nodeId:'1'}),/Observe/);assert.equal(clicks,0);
  assert.equal((await pageAction('resolve',{pageToken:observed.pageToken,nodeId:'1'})).target.label,'Continue');
  await assert.rejects(pageAction('click',{pageToken:observed.pageToken,nodeId:'1'}),/VISIBLE_DESKTOP_REQUIRED/);assert.equal(clicks,0);
  password=true;await assert.rejects(pageAction('observe',{}),/Authentication/);
});
