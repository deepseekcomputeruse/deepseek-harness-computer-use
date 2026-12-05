import test from 'node:test';
import assert from 'node:assert/strict';
import {createControlSettings} from '../lib/control-settings.js';
import {createAccess} from '../lib/access.js';
import {buildTools} from '../lib/tools.js';
import {buildIntegrationTools} from '../lib/integration-tools.js';
import {resolveConfig} from '../lib/config.js';
import {assertFilePath} from '../lib/file-tools.js';
import {assertNotHardDenied,needsActionApproval} from '../lib/safety.js';
import {buildFileTools} from '../lib/file-tools.js';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createPermissionFixtureAudit} from '../lib/audit-fixture.js';

test('ordinary Chrome and Explorer titles can mention Codex without becoming the Codex application',()=>{
  for(const [id,title] of [['chrome.exe','Codex documentation'],['explorer.exe','CODEX'],['winword.exe','Codex research.docx']])assert.doesNotThrow(()=>assertNotHardDenied({app:{id,name:id},title,className:'Chrome_WidgetWin_1'}));
  assert.throws(()=>assertNotHardDenied({app:{id:'OpenAI.Codex_2p2nqsd0c76g0!App'},title:'ChatGPT'}),{code:'hard_denied'});
});
test('Windows path aliases cannot bypass credential and permission-file handoffs',{skip:process.platform!=='win32'},()=>{
  for(const p of ['C:\\fixture\\control-settings.json.','C:\\fixture\\grants.json ','C:\\fixture\\.env::$DATA','C:\\fixture\\safe.txt:secret','//?/C:/fixture/file.txt'])assert.throws(()=>assertFilePath(p),/HANDOFF|absolute ordinary/);
  assert.equal(assertFilePath('C:\\fixture\\ordinary.txt'),'C:\\fixture\\ordinary.txt');
});

const actions=[
  ['get_window',{}],['get_window_state',{include_text:true,include_screenshot:false}],
  ['click',{x:40,y:40}],['mouse_move',{x:40,y:40}],['press_key',{key:'Tab'}],
  ['type_text',{text:'audit'}],['scroll',{x:40,y:40,scrollY:120}],['drag',{from_x:40,from_y:40,to_x:70,to_y:70}],
  ['set_value',{element_index:1,value:'audit'}],['perform_secondary_action',{element_index:1,action:'Invoke'}],['activate_window',{}],
];
function rig(controls){
  const calls=[];const access=createAccess({},resolveConfig(),{authorizeApp:a=>controls.assertAllowed(a)});
  const defs=buildTools(resolveConfig({settleMs:0}),{ctx:{},controls,access,request:async(name,args)=>{
    calls.push(name);const id=args?.window?.id??1;const app={id:id===1?'chrome.exe':'msedge.exe',name:id===1?'chrome':'msedge'};
    if(name==='get_window')return {window:{id,title:'Audit fixture',app,bounds:{x:0,y:0,width:800,height:600}}};
    if(name==='get_window_state')return {window:{id,app,title:'Audit fixture'},accessibility:{tree:'1 edit Audit',elements:[{index:1,name:'Audit',role:'edit',bounds:{x:20,y:20,width:100,height:40}}]},screenshots:[]};
    return {dispatched:true};
  }});
  return {calls,access,run:(name,args,exec={})=>defs.find(t=>t.name===name).execute(args,exec)};
}
test('Chrome on / Edge off blocks every desktop Edge action even after observing it in full mode',async()=>{
  for(const [name,args] of actions){
    const controls=createControlSettings({});await controls.set('chrome',true);await controls.setMode('full');const r=rig(controls);
    await r.run('get_window_state',{window:{id:2},include_text:true,include_screenshot:false});
    await controls.setMode('perApp');r.calls.length=0;
    await assert.rejects(r.run(name,{window:{id:2},...args}),{code:'APP_CONTROL_DISABLED'},name);
    assert.deepEqual(r.calls,['get_window'],name+' reached native input/capture');await r.access.dispose();
  }
  const controls=createControlSettings({});await controls.set('chrome',true);const r=rig(controls);
  await r.run('get_window_state',{window:{id:1},include_text:true,include_screenshot:false});await r.run('press_key',{window:{id:1},key:'Tab'});
  await r.run('launch_app',{app:'chrome.exe'});await assert.rejects(r.run('launch_app',{app:'msedge.exe'}),{code:'APP_CONTROL_DISABLED'});await r.access.dispose();
});
test('all browser/Office connection actions honor their disabled app group',async()=>{
  const controls=createControlSettings({});await controls.set('chrome',true);let dispatches=0;
  const clients=['edge','excel','word'].map(kind=>({id:kind,kind,label:'Audit'}));
  const access=createAccess({},resolveConfig(),{authorizeApp:a=>controls.assertAllowed(a)});
  const [tool]=buildIntegrationTools(resolveConfig(),{ctx:{},controls,access,draining:()=>false,scopeSignal:()=>new AbortController().signal,request:async()=>{},hub:{status:()=>({connections:clients}),command:async()=>{dispatches++;}}});
  for(const [id,action]of [['edge','tabs'],['edge','open'],['edge','navigate'],['edge','observe'],['edge','click'],['edge','fill'],['excel','worksheets'],['excel','readRange'],['excel','writeRange'],['word','readDocument'],['word','insertText']])await assert.rejects(tool.execute({connectionId:id,action,args:{}}),{code:'APP_CONTROL_DISABLED'});
  assert.equal(dispatches,0);await access.dispose();
});
test('full mode allows representative normal app identities but sensitive actions still require approval',async()=>{
  const controls=createControlSettings({});await controls.setMode('full');
  for(const id of ['chrome.exe','msedge.exe','explorer.exe','excel.exe','winword.exe','notepad.exe','Microsoft.WindowsCalculator_8wekyb3d8bbwe!App'])await controls.assertAllowed({id});
  for(const label of ['Delete file','Send message','Pay now','Publish'])assert.equal(await needsActionApproval(resolveConfig(),controls,{toolName:'click',label}),true);
});
test('file mutations return lossless JSON required by the actual DSH tool boundary',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-json-audit-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const controls=createControlSettings({});await controls.setMode('full');const access=createAccess({},resolveConfig(),{authorizeApp:a=>controls.assertAllowed(a)});t.after(()=>access.dispose());
  const [tool]=buildFileTools(resolveConfig(),{ctx:{},controls,access,scopeSignal:()=>new AbortController().signal,request:async()=>{},draining:()=>false});
  for(const input of [{action:'mkdir',path:path.join(dir,'folder')},{action:'write',path:path.join(dir,'folder','fixture.txt'),text:'audit'}]){
    const result=await tool.execute(input);assert.deepEqual(result,JSON.parse(JSON.stringify(result)));
  }
});
test('connected-app results cannot leak through after cancellation at completion',async()=>{
  const controls=createControlSettings({});await controls.setMode('full');const cancel=new AbortController();
  const access=createAccess({},resolveConfig(),{authorizeApp:a=>controls.assertAllowed(a)});
  const [tool]=buildIntegrationTools(resolveConfig(),{ctx:{},controls,access,draining:()=>false,scopeSignal:()=>cancel.signal,request:async()=>{},hub:{status:()=>({connections:[{id:'chrome',kind:'chrome',label:'Audit'}]}),command:async()=>{cancel.abort();return {text:'should not return'};}}});
  await assert.rejects(tool.execute({connectionId:'chrome',action:'observe'}));await access.dispose();
});
test('legacy revoke entry points disable the real toggle instead of only clearing obsolete grants',async()=>{
  const controls=createControlSettings({});await controls.set('chrome',true);
  const access=createAccess({},resolveConfig(),{authorizeApp:a=>controls.assertAllowed(a),onRevoke:id=>controls.setApp(id,false)});
  await access.ensure({id:'chrome.exe'},{});await access.revoke('chrome.exe');await assert.rejects(access.ensure({id:'chrome.exe'},{}),{code:'APP_CONTROL_DISABLED'});await access.dispose();
});
test('fixture-only audit selects named test controls and rejects unrelated pages',async()=>{
  const calls=[];const state={window:{id:7,title:'Computer Permission Audit',app:{name:'chrome'}},accessibility:{tree:'file:///C:/Temp/dsh-permission-audit-owned/audit.html Click PASS Chrome allow audit PASS Dummy password length: 0',elements:[{index:35,name:'Browser profile',role:'Button'},{index:45,name:'Audit click',role:'Button'},{index:48,name:'Audit text',role:'Edit'}]}};
  const run=async(name,args)=>{calls.push({name,args});return name==='get_window_state'?state:name==='get_window'?{window:state.window}:{};};
  const tool=createPermissionFixtureAudit(run,()=>new AbortController().signal);assert.equal((await tool.execute({window:{id:7},action:'clickAndType'},{})).passed,true);
  assert.deepEqual(calls.filter(c=>c.name==='click').map(c=>c.args.element_index),[45,48]);
  calls.length=0;state.window.title='Other page';await assert.rejects(tool.execute({window:{id:7},action:'clickAndType'},{}),/restricted/);assert.ok(!calls.some(c=>c.name==='click'||c.name==='type_text'));
});
