import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTools} from '../lib/tools.js';
import {resolveConfig} from '../lib/config.js';
import {createControlSettings} from '../lib/control-settings.js';

test('closed Chrome is discoverable and launch aliases resolve without automating the host',async()=>{
  const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const host={id:1,title:'Newegg - DeepSeek Harness',app:{id:'DeepSeek Harness.exe'},className:'Chrome_WidgetWin_1'};
  const browser={id:2,title:'Newegg - Google Chrome',app:{id:'chrome.exe'},className:'Chrome_WidgetWin_1'};
  const calls=[],controls=createControlSettings({});await controls.setMode('full');
  const defs=buildTools(resolveConfig(),{ctx:{},controls,knownAppExecutables:async()=>({chrome}),request:async(name,args)=>{
    calls.push({name,args});
    if(name==='list_windows')return {windows:[host,browser],count:2};
    if(name==='list_apps')return {apps:[{...host.app,windows:[host]}],count:1};
    if(name==='get_window')return {window:host};
    return {launched:true};
  }});
  const run=(name,args={})=>defs.find(t=>t.name===name).execute(args,{});
  const apps=await run('list_apps');assert.deepEqual(apps.apps,[]);assert.deepEqual(apps.installedLaunchTargets,[{kind:'chrome',app:chrome}]);
  assert.deepEqual((await run('list_windows')).windows,[browser]);
  await run('launch_app',{app:'Google Chrome'});assert.equal(calls.at(-1).args.app,chrome);
  await assert.rejects(run('get_window_state',{window:{id:1},include_text:true}),{code:'hard_denied'});
  await controls.setMode('perApp');await controls.set('chrome',false);
  await assert.rejects(run('launch_app',{app:'chrome'}),{code:'APP_CONTROL_DISABLED'});
});
