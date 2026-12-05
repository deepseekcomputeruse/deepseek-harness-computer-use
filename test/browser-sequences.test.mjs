import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisibleBrowser} from '../lib/visible-browser.js';
import {buildIntegrationTools} from '../lib/integration-tools.js';
import {resolveConfig} from '../lib/config.js';
import {createControlSettings} from '../lib/control-settings.js';
import {pageAction} from '../integrations/browser/page-actions.js';
import {selectionModifier} from '../lib/platform.js';

test('search submits with native keys only after focus/value verification; Escape stops the sequence',async()=>{
  const win={id:1,title:'Shop - Google Chrome',app:{id:'chrome.exe'}},calls=[];
  const controller=new AbortController();let stop=false;
  const run=createVisibleBrowser(async(name,args)=>{
    calls.push({name,args});if(name==='list_windows')return {windows:[win]};
    if(name==='get_window_state')return {window:win,clientBounds:{x:0,y:0,width:1000,height:800},accessibility:{elements:[{role:'Document',name:'Shop',x:0,y:100,width:1000,height:600},{role:'Edit',name:'Search products',focused:true,x:100,y:200,width:200,height:40}]}};
    return {};
  });
  const commands=[],command=async(action)=>{
    commands.push(action);if(action==='prepare')return {title:'Shop',url:'https://shop.test/',windowId:2};
    if(action==='resolve')return {target:{tag:'INPUT',type:'search',label:'Search products'},searchField:true,viewport:{width:1000,height:600},rect:{x:100,y:100,width:200,height:40}};
    if(action==='verifySearch'){if(stop)controller.abort(Object.assign(Error('Physical Escape'),{code:'cancelled_by_user'}));return {verified:true};}
    if(action==='after')return {tabId:7,observation:{url:'https://shop.test/results',pageToken:'next'}};
    throw Error('Unexpected action');
  };
  const input={input:{action:'search',args:{tabId:7,pageToken:'p',nodeId:'1',value:'2TB SSD'}},client:{kind:'chrome'},command,exec:{signal:controller.signal}};
  const result=await run(input);assert.equal(result.searched,true);assert.equal(result.completion.specificationsVerified,false);
  assert.deepEqual(calls.filter(c=>c.name==='press_key').map(c=>c.args.key),[selectionModifier()+'+a','Return']);assert.deepEqual(commands,['prepare','resolve','verifySearch','after']);
  calls.length=0;stop=true;await assert.rejects(run(input),{code:'cancelled_by_user'});
  assert.ok(!calls.some(c=>c.name==='press_key'&&c.args.key==='Return'));
});

test('browse rechecks permissions between navigation and search; does not continue an incomplete navigation',async()=>{
  const controls=createControlSettings({});await controls.setMode('perApp');await controls.set('chrome',true);
  let revoke=false,loading=false;const calls=[];
  const [tool,browse]=buildIntegrationTools(resolveConfig(),{ctx:{},controls,access:{refresh:async()=>{},bind:(_a,e)=>({signal:e.signal,release(){}}),ensure:async()=>{},isRedacted:()=>false},scopeSignal:()=>new AbortController().signal,request:async()=>{},draining:()=>false,
    hub:{status:()=>({connections:[{id:'c',kind:'chrome',label:'Shop'}]}),command:async(_id,action)=>{calls.push(action);if(action==='searchPlan')return {pageToken:'p',nodeId:'1'};if(action==='resolve')return {target:{tag:'INPUT',type:'search',label:'Search'},searchField:true};throw Error(action);}},
    visibleBrowser:async({input})=>{calls.push(input.action);if(revoke)await controls.set('chrome',false);return {tabId:7,...(loading?{loading:true}:{observation:{url:'https://shop.test/'}})};}});
  const input={action:'browse',connectionId:'c',args:{url:'https://shop.test/',value:'SSD'}};
  await assert.rejects(browse.execute({connectionId:'c',url:'https://shop.test/'}),/query/);assert.deepEqual(calls,[]);
  await browse.execute({connectionId:'c',url:'https://shop.test/',query:'SSD'});assert.deepEqual(calls,['open','searchPlan','resolve','search']);calls.length=0;
  await tool.execute(input);assert.deepEqual(calls,['open','searchPlan','resolve','search']);
  calls.length=0;loading=true;await tool.execute(input);assert.deepEqual(calls,['open']);
  calls.length=0;loading=false;revoke=true;await assert.rejects(tool.execute(input),{code:'APP_CONTROL_DISABLED'});assert.deepEqual(calls,['open']);
});

test('search planning rejects ambiguous fields and larger forms; verifying changed focus stops submission',async t=>{
  const names=['location','document','getComputedStyle'],old=Object.fromEntries(names.map(k=>[k,globalThis[k]]));
  t.after(()=>{for(const k of names)if(old[k]===undefined)delete globalThis[k];else globalThis[k]=old[k];delete globalThis.__dshObservation;});
  const field=()=>({tagName:'INPUT',value:'SSD',isConnected:true,getClientRects:()=>[{}],getAttribute:k=>k==='type'?'search':k==='aria-label'?'Search products':null});
  const a=field(),b=field();let fields=[a];
  globalThis.location={protocol:'https:',href:'https://shop.test/'};globalThis.getComputedStyle=()=>({visibility:'visible',display:'block'});
  globalThis.document={title:'Shop',body:{innerText:'SSD 2TB PCIe 3.0'},activeElement:a,querySelectorAll:s=>s==='input[type=password]'||s==='h1,h2'?[]:fields};
  const plan=await pageAction('searchPlan');await pageAction('verifySearch',{...plan,value:'SSD'});
  document.activeElement=b;await assert.rejects(pageAction('verifySearch',{...plan,value:'SSD'}),/FOCUS_OR_VALUE_CHANGED/);
  fields=[a,b];await assert.rejects(pageAction('searchPlan'),/NOT_UNIQUE/);
  a.form={querySelectorAll:()=>[a,b]};fields=[a];await assert.rejects(pageAction('searchPlan'),/NOT_UNIQUE/);
});
