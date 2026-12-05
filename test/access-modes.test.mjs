import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createControlSettings,controlKey} from '../lib/control-settings.js';
import {createAccess} from '../lib/access.js';
import {resolveConfig} from '../lib/config.js';
import {buildTools} from '../lib/tools.js';
import {buildFileTools} from '../lib/file-tools.js';
import {buildIntegrationTools} from '../lib/integration-tools.js';
import {createWorkbench} from '../lib/workbench.js';
async function scratch(t){const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-modes-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));return dir;}
const mockAccess=()=>({refresh:async()=>{},bind:(_a,e)=>({signal:e.signal,release(){}}),ensure:async()=>{},isRedacted:()=>false});
test('full mode overrides groups and custom rules; per-app mode restores every saved choice',async t=>{
  const dir=await scratch(t),file=path.join(dir,'settings.json'),controls=createControlSettings({},file);
  await controls.set('chrome',true);await controls.set('edge',false);await controls.set('explorer',false);await controls.setApp('C:\\Apps\\Editor.exe',true);
  await controls.assertAllowed({id:'chrome.exe'});await controls.assertAllowed({id:'process:C:\\Apps\\Editor.exe'});
  await assert.rejects(controls.assertAllowed({id:'explorer.exe'}),{code:'APP_CONTROL_DISABLED'});
  await controls.setMode('full');await controls.assertAllowed({id:'explorer.exe'});await controls.assertAllowed({id:'msedge.exe'});await controls.assertAllowed({id:'unknown-app.exe'});
  const fresh=createControlSettings({},file);assert.equal((await fresh.snapshot()).mode,'full');await fresh.setMode('perApp');
  await fresh.assertAllowed({id:'chrome.exe'});await fresh.assertAllowed({id:'C:\\Apps\\Editor.exe'});await assert.rejects(fresh.assertAllowed({id:'msedge.exe'}),{code:'APP_CONTROL_DISABLED'});
  await assert.rejects(fresh.assertAllowed({id:'other.exe'}),{code:'APP_CONTROL_DISABLED'});
  assert.equal(controlKey('process:C:/Apps/Editor.exe'),'c:\\apps\\editor.exe');
});
test('full mode bypasses app allowlists but retains hard denial and sensitive action approval',async()=>{
  const controls=createControlSettings({});await controls.setMode('full');const calls=[];
  const defs=buildTools(resolveConfig({allowApps:['notepad'],denyApps:['chrome']}),{ctx:{},controls,access:mockAccess(),request:async name=>{calls.push(name);return {launched:true};}});
  const launch=args=>defs.find(t=>t.name==='launch_app').execute(args,{});
  await launch({app:'chrome.exe'});assert.deepEqual(calls,['launch_app']);
  await assert.rejects(launch({app:'cmd.exe'}),{code:'hard_denied'});
});
test('full mode overrides a saved refusal without deleting it; returning to per-app restores refusal',async t=>{
  const dir=await scratch(t);await fs.mkdir(path.join(dir,'data','deepseek-computer-use'),{recursive:true});
  await fs.writeFile(path.join(dir,'data','deepseek-computer-use','grants.json'),JSON.stringify({version:1,entries:[{id:'chrome.exe',generation:0,decision:'refused'}],redacted:[]}));
  const controls=createControlSettings({});const access=createAccess({profileContext:{dir}},resolveConfig(),{fullAccess:()=>controls.fullAccess()});t.after(()=>access.dispose());
  await assert.rejects(access.ensure({id:'chrome.exe'},{}),{code:'approval_denied'});await controls.setMode('full');let native=0;
  await access.ensure({id:'chrome.exe'},{},{confirmNative:async()=>native++});assert.equal(native,1);
  await controls.setMode('perApp');await assert.rejects(access.ensure({id:'chrome.exe'},{}),{code:'approval_denied'});
});
test('mode endpoint stops work, resets session grants, and preserves app selections',async()=>{
  const controls=createControlSettings({});await controls.set('chrome',false);let stops=0,resets=0;
  const workbench=createWorkbench({},resolveConfig(),{controls,access:{resetSessions:()=>resets++},draining:()=>false,stop:async()=>stops++,restore:async()=>{}});
  for(const mode of ['full','perApp']){const response=await workbench.fetch(new Request('http://localhost/settings',{method:'POST',headers:{'content-type':'application/json','x-deepseek-computer-use':'1'},body:JSON.stringify({action:'setMode',mode})}));assert.equal((await response.json()).ok,true);}
  assert.equal(stops,2);assert.equal(resets,2);assert.equal((await controls.snapshot()).controls.chrome,false);
});
test('full mode reads/writes files outside the workspace; per-app Explorer gate blocks that same tool',async t=>{
  const dir=await scratch(t),controls=createControlSettings({});let asks=0;const access=mockAccess();
  const [tool]=buildFileTools(resolveConfig(),{ctx:{approval:{request:async()=>{asks++;return 'allowed-once';}}},controls,access,scopeSignal:e=>e.signal??new AbortController().signal,draining:()=>false,request:async()=>{}});
  const f=path.join(dir,'anywhere.txt');await assert.rejects(tool.execute({action:'write',path:f,text:'hello'}),{code:'APP_CONTROL_DISABLED'});
  await controls.setMode('full');await tool.execute({action:'write',path:f,text:'hello'});assert.equal((await tool.execute({action:'read',path:f})).text,'hello');assert.equal(asks,0);
  await tool.execute({action:'write',path:f,text:'updated'});assert.equal(asks,1);
  const copy=path.join(dir,'copy.txt'),moved=path.join(dir,'moved.txt');await tool.execute({action:'copy',path:f,destination:copy});await tool.execute({action:'move',path:copy,destination:moved});
  assert.equal((await tool.execute({action:'stat',path:moved})).bytes,7);
  await tool.execute({action:'remove',path:moved});await assert.rejects(fs.stat(moved),{code:'ENOENT'});
  await controls.setMode('perApp');await assert.rejects(tool.execute({action:'read',path:f}),{code:'APP_CONTROL_DISABLED'});
  await controls.set('explorer',true);assert.equal((await tool.execute({action:'read',path:f})).text,'updated');
});
test('credential handoff, denied destructive approval, and cancellation prevent file operations in full mode',async t=>{
  const dir=await scratch(t),controls=createControlSettings({});await controls.setMode('full');const f=path.join(dir,'keep.txt');await fs.writeFile(f,'keep');
  const [tool]=buildFileTools(resolveConfig(),{ctx:{approval:{request:async()=> 'denied'}},controls,access:mockAccess(),scopeSignal:e=>e.signal??new AbortController().signal,draining:()=>false,request:async()=>{}});
  await assert.rejects(tool.execute({action:'read',path:path.join(dir,'.env')}),{code:'SENSITIVE_FILE_HANDOFF'});
  await assert.rejects(tool.execute({action:'write',path:path.join(dir,'control-settings.json'),text:'bad'}),{code:'SENSITIVE_FILE_HANDOFF'});
  await assert.rejects(tool.execute({action:'remove',path:f}),{code:'approval_denied'});assert.equal(await fs.readFile(f,'utf8'),'keep');
  const controller=new AbortController();controller.abort();await assert.rejects(tool.execute({action:'write',path:path.join(dir,'stopped.txt'),text:'no'},{signal:controller.signal}));
  await assert.rejects(fs.stat(path.join(dir,'stopped.txt')),{code:'ENOENT'});
});
test('both modes apply to connected browser access as well as desktop targets',async()=>{
  const controls=createControlSettings({});await controls.set('edge',false);let dispatched=0;
  const [tool]=buildIntegrationTools(resolveConfig({denyApps:['msedge']}),{ctx:{},controls,access:mockAccess(),scopeSignal:()=>new AbortController().signal,draining:()=>false,request:async()=>{},hub:{status:()=>({connections:[{id:'edge',kind:'edge',label:'Work'}]}),command:async()=>({calls:++dispatched})}});
  await assert.rejects(tool.execute({action:'observe',connectionId:'edge'}));await controls.setMode('full');assert.equal((await tool.execute({action:'observe',connectionId:'edge'})).calls,1);
  await controls.setMode('perApp');await assert.rejects(tool.execute({action:'observe',connectionId:'edge'}));assert.equal(dispatched,1);
});
test('per-app rules follow packaged app identity or its explicit executable without title matching',async()=>{
  const controls=createControlSettings({});const app={id:'Example.Package!Editor',aumid:'Example.Package!Editor',executablePath:'C:\\Apps\\Editor.exe',title:'Chrome'};
  await controls.setApp(app.aumid,true);await controls.assertAllowed(app);await controls.assertAllowed(app.aumid);
  await controls.setApp(app.executablePath,false);await assert.rejects(controls.assertAllowed(app),{code:'APP_CONTROL_DISABLED'});
  await controls.setMode('full');await controls.assertAllowed(app);
});
test('legacy full mode remains selected while old app defaults initialize off',async t=>{
  const dir=await scratch(t),file=path.join(dir,'settings.json');await fs.writeFile(file,JSON.stringify({version:1,fullAccess:true,controls:{chrome:true,edge:false,excel:true,word:true,other:false}}));
  const controls=createControlSettings({},file);assert.equal((await controls.snapshot()).mode,'full');await controls.assertAllowed('explorer.exe');
  await controls.setMode('perApp');const saved=JSON.parse(await fs.readFile(file,'utf8'));assert.equal(saved.version,3);assert.equal(saved.controls.edge,false);await assert.rejects(controls.assertAllowed('explorer.exe'),{code:'APP_CONTROL_DISABLED'});
});
test('app toggle is the grant: on skips app prompts and old refusals; off defeats old grants',async t=>{
  const dir=await scratch(t),folder=path.join(dir,'data','deepseek-computer-use');await fs.mkdir(folder,{recursive:true});
  await fs.writeFile(path.join(folder,'grants.json'),JSON.stringify({version:1,entries:[{id:'chrome.exe',generation:0,decision:'refused'},{id:'msedge.exe',generation:0,decision:'always'}],redacted:[]}));
  const controls=createControlSettings({});let asks=0,native=0;
  const access=createAccess({profileContext:{dir},approval:{request:async()=>{asks++;return 'allowed-once';}}},resolveConfig(),{authorizeApp:app=>controls.assertAllowed(app)});t.after(()=>access.dispose());
  await controls.set('chrome',true);await access.ensure({id:'chrome.exe'},{},{confirmNative:async()=>native++});assert.equal(asks,0);assert.equal(native,1);
  await assert.rejects(access.ensure({id:'msedge.exe'},{}),{code:'APP_CONTROL_DISABLED'});
  await controls.set('chrome',false);await assert.rejects(access.ensure({id:'chrome.exe'},{}),{code:'APP_CONTROL_DISABLED'});
  await controls.set('chrome',true);await access.ensure({id:'chrome.exe'},{});assert.equal(asks,0);
});
test('an enabled app can launch without a second access prompt while sensitive action checks remain',async()=>{
  const controls=createControlSettings({});await controls.set('chrome',true);let launches=0;
  const defs=buildTools(resolveConfig(),{ctx:{},controls,request:async name=>{if(name==='launch_app')launches++;return {};}});
  await defs.find(t=>t.name==='launch_app').execute({app:'chrome.exe'},{});assert.equal(launches,1);
});
