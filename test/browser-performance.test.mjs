import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {createIntegrationHub} from '../lib/integration-hub.js';
import {createControlSettings} from '../lib/control-settings.js';
import {buildIntegrationTools} from '../lib/integration-tools.js';
import {resolveConfig} from '../lib/config.js';
import {pageAction} from '../integrations/browser/page-actions.js';
import {createBrowserFixtureAudit} from '../lib/browser-fixture.js';
import {renderBrowserOutput} from '../lib/browser-output.js';

test('an outstanding extension poll wakes immediately when a command arrives',async t=>{
  const directory=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-browser-'));
  const port=async()=>{const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p;};
  const httpPort=await port(),hub=createIntegrationHub({}, {directory,httpPort,httpsPort:await port()});
  t.after(async()=>{await hub.close();await fs.rm(directory,{recursive:true,force:true});});
  const {token}=await hub.setup(),origin='chrome-extension://'+'b'.repeat(32);
  const post=(route,body)=>fetch('http://127.0.0.1:'+httpPort+route,{method:'POST',headers:{origin,authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json());
  const client=await post('/connect',{kind:'chrome',label:'Fixture'});
  const poll=post('/poll',{clientId:client.id,waitMs:18000});
  await new Promise(r=>setTimeout(r,20));
  const pending=hub.command(client.id,'observe',{});
  const {command}=await Promise.race([poll,new Promise((_,reject)=>{const timer=setTimeout(()=>reject(Error('Long poll did not wake')),1500);timer.unref();})]);
  assert.equal(command.action,'observe');
  await post('/result',{clientId:client.id,id:command.id,value:{title:'Fixture'}});assert.deepEqual(await pending,{title:'Fixture'});
});

test('extension target planning permits routine search, but gates purchases and form submissions',async()=>{
  const controls=createControlSettings({});await controls.setMode('full');
  const calls=[];let plan={target:{tag:'BUTTON',label:'Search'},submitsForm:true,searchForm:true};
  const access={refresh:async()=>{},bind:(_a,e)=>({signal:e.signal,release(){}}),ensure:async()=>{},isRedacted:()=>false};
  const [tool]=buildIntegrationTools(resolveConfig(),{ctx:{},controls,access,scopeSignal:()=>new AbortController().signal,draining:()=>false,request:async()=>{},visibleBrowser:async()=>{calls.push('native-click');return {clicked:true,observation:{pageToken:'next'}};},hub:{status:()=>({connections:[{id:'a',kind:'chrome',label:'Fixture'}]}),command:async(_id,action)=>{calls.push(action);return action==='resolve'?plan:{clicked:true,observation:{pageToken:'next'}};}}});
  const input={action:'click',connectionId:'a',args:{tabId:1,nodeId:'1',pageToken:'observed'}};
  assert.equal((await tool.execute(input)).observation.pageToken,'next');assert.deepEqual(calls,['resolve','native-click']);
  for(const p of [{target:{tag:'BUTTON',label:'Buy now'}},{target:{tag:'BUTTON',label:'Continue'},submitsForm:true,searchForm:false}]){
    plan=p;calls.length=0;await assert.rejects(tool.execute(input),{code:'approval_unavailable'});assert.deepEqual(calls,['resolve']);
  }
  plan={target:{tag:'A',label:'Go',href:'javascript:alert(1)'}};calls.length=0;await assert.rejects(tool.execute(input),{code:'hard_denied'});assert.deepEqual(calls,['resolve']);
});

test('page target descriptors detect a renamed or repurposed button before it can be clicked',async t=>{
  const globals=['location','document','getComputedStyle'],previous=Object.fromEntries(globals.map(k=>[k,globalThis[k]]));
  t.after(()=>{for(const k of globals)if(previous[k]===undefined)delete globalThis[k];else globalThis[k]=previous[k];delete globalThis.__dshObservation;});
  let clicks=0;
  const el={tagName:'BUTTON',innerText:'Search',isConnected:true,getClientRects:()=>[{}],getAttribute:()=>null,click:()=>clicks++};
  globalThis.location={protocol:'https:',href:'https://fixture.test/'};
  globalThis.getComputedStyle=()=>({visibility:'visible',display:'block'});
  globalThis.document={title:'Fixture',body:{innerText:'Fixture'},querySelectorAll:selector=>selector==='input[type=password]'?[]:[el]};
  const state=await pageAction('observe');const args={pageToken:state.pageToken,nodeId:'1'};
  assert.equal((await pageAction('resolve',args)).target.label,'Search');
  el.innerText='Buy now';await assert.rejects(pageAction('click',args),/Element changed/);assert.equal(clicks,0);
});
test('browser acceptance fixture copies fresh node handles and rejects another page',async()=>{
  let token=0,wrong=false;const calls=[];
  const observation=()=>({title:wrong?'Another page':'DSH Browser Integration Test',url:'http://127.0.0.1:17343/',pageToken:String(++token),text:'Search PASS: nvme 2TB PCIe 3.0\nInterface: PCIe 3.0 x4\nFilter reset PASS',elements:['Search products','Search','2 TB capacity','Interface','RESET'].map((label,i)=>({label,nodeId:String(i),checked:true}))});
  const tool=createBrowserFixtureAudit(async args=>{calls.push(args);if(args.action!=='open')assert.equal(args.args.pageToken,String(token));return {tabId:1,observation:observation()};});
  assert.equal((await tool.execute({connectionId:'fixture'},{})).passed,true);assert.equal(calls.length,6);
  wrong=true;await assert.rejects(tool.execute({connectionId:'fixture'},{}),{code:'FIXTURE_ONLY'});
});
test('browser observations retain routing tokens within a bounded output size',()=>{
  const value={tabId:1,observation:{title:'Fixture',url:'https://fixture.test/',pageToken:'required-token',text:'x'.repeat(12000),elements:Array.from({length:400},(_,i)=>({nodeId:String(i),tag:'BUTTON',label:'x'.repeat(200)}))}};
  const rendered=renderBrowserOutput(value)[0].text;
  assert.ok(rendered.length<20500);const result=JSON.parse(rendered);assert.equal(result.observation.pageToken,'required-token');assert.equal(result.tabId,1);assert.equal(value.observation.elements.length,400);assert.ok(result.notice);
});

test('compact observations preserve completion evidence and prioritize usable fields',()=>{
  const value={tabId:1,inputMode:'visible-desktop',searched:true,completion:{queryEntered:true,specificationsVerified:false},observation:{pageToken:'p',text:'',summary:{headings:['Results'],searchValues:['2TB SSD'],relevantLines:['2TB PCIe 3.0']},elements:[{tag:'A',label:'Menu',nodeId:'1'},{tag:'INPUT',label:'Search',nodeId:'2'}]}};
  const out=JSON.parse(renderBrowserOutput(value)[0].text);assert.equal(out.completion.specificationsVerified,false);assert.equal(out.observation.elements[0].nodeId,'2');assert.deepEqual(out.observation.summary.searchValues,['2TB SSD']);assert.equal(out.inputMode,'visible-desktop');
});
test('extension input is rejected without creating a fake cursor or DOM click',async t=>{
  const globals=['location','document','getComputedStyle'],previous=Object.fromEntries(globals.map(k=>[k,globalThis[k]]));
  t.after(()=>{for(const k of globals)if(previous[k]===undefined)delete globalThis[k];else globalThis[k]=previous[k];delete globalThis.__dshObservation;delete globalThis.__dshPointerPoint;});
  let clicks=0,cancelled=false;
  const el={tagName:'BUTTON',innerText:'Search',isConnected:true,getClientRects:()=>[{}],getAttribute:()=>null,click:()=>clicks++,scrollIntoView(){},getBoundingClientRect:()=>({left:0,top:0,width:50,height:20})};
  globalThis.location={protocol:'https:',href:'https://fixture.test/'};globalThis.getComputedStyle=()=>({visibility:'visible',display:'block'});
  globalThis.document={title:'Fixture',body:{innerText:'Fixture'},querySelectorAll:s=>s==='input[type=password]'?[]:[el],documentElement:{append(){}},createElement:()=>({style:{},setAttribute(){},remove(){},animate:()=>({finished:new Promise(()=>{}),cancel(){cancelled=true;}})})};
  const state=await pageAction('observe',{});
  await assert.rejects(pageAction('click',{pageToken:state.pageToken,nodeId:'1'}),/VISIBLE_DESKTOP_REQUIRED/);
  assert.equal(clicks,0);assert.equal(cancelled,false);
});
test('covered page targets are rejected before native target coordinates are returned',async t=>{
  const names=['location','document','getComputedStyle','innerWidth','innerHeight'],old=Object.fromEntries(names.map(k=>[k,globalThis[k]]));
  t.after(()=>{for(const k of names)if(old[k]===undefined)delete globalThis[k];else globalThis[k]=old[k];delete globalThis.__dshObservation;});
  const el={tagName:'BUTTON',innerText:'Search',isConnected:true,getClientRects:()=>[{}],getAttribute:()=>null,getBoundingClientRect:()=>({left:10,top:10,right:60,bottom:40,width:50,height:30}),contains:()=>false};
  globalThis.location={protocol:'https:',href:'https://fixture.test/'};globalThis.innerWidth=100;globalThis.innerHeight=100;globalThis.getComputedStyle=()=>({visibility:'visible',display:'block'});
  globalThis.document={title:'Fixture',body:{innerText:'Fixture'},querySelectorAll:s=>s==='input[type=password]'?[]:[el],elementFromPoint:()=>({})};
  const state=await pageAction('observe',{});await assert.rejects(pageAction('resolve',{pageToken:state.pageToken,nodeId:'1'}),/covered/);
});
