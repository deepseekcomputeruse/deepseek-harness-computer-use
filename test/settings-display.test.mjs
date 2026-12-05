import test from 'node:test';
import assert from 'node:assert/strict';
import {createComputerUseSettings} from '../lib/settings-ui.js';
import {createControlSettings,CONTROL_DEFAULTS} from '../lib/control-settings.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {resolveAppIcons} from '../lib/app-icons.js';

function render(state){
  let hook=0;
  const React={createElement:(type,props,...children)=>({type,props:props??{},children}),Fragment:'fragment',useEffect(){},useState:initial=>[hook++===0?state:initial,()=>{}]};
  const Section=createComputerUseSettings(React);
  return Section({subject:{pkg:{name:'dsh-computer-use-local'}}}).type();
}
function flatten(value){if(Array.isArray(value))return value.flatMap(flatten);if(!value||typeof value!=='object')return [];return [value,...flatten(value.children)];}
test('full mode renders every app on and disabled, while per-app mode renders all defaults off and editable',()=>{
  const base={controls:{...CONTROL_DEFAULTS},appRules:{'example.exe':false},appChoices:[{id:'example.exe',name:'Example'}],appIcons:{chrome:'data:image/png;base64,Y2hyb21l','example.exe':'data:image/png;base64,Y3VzdG9t'},alwaysAllowed:[],integrations:{connections:[]},persistenceAvailable:true};
  for(const mode of ['full','perApp']){
    const nodes=flatten(render({...base,mode}));const switches=nodes.filter(n=>n.props.role==='switch');
    assert.equal(switches.length,7);
    for(const sw of switches){assert.equal(sw.props['aria-checked'],mode==='full');assert.equal(sw.props.disabled,mode==='full');}
    const appRows=nodes.filter(n=>Object.hasOwn(n.props,'data-control-disabled'));assert.equal(appRows.length,7);
    for(const row of appRows)assert.equal(row.props['data-control-disabled'],mode==='full');
    const images=nodes.filter(n=>n.type==='img'&&n.props.className==='cu-app-image');assert.deepEqual(images.map(n=>n.props.src),Object.values(base.appIcons));
    const modes=nodes.filter(n=>n.props.role==='radio');assert.equal(modes.length,2);assert.equal(modes.filter(n=>n.props['aria-checked']).length,1);
  }
});
test('app icons resolve installed executable resources for known apps and custom identities',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-app-icons-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const chrome=path.join(dir,'Google','Chrome','Application','chrome.exe'),word=path.join(dir,'Microsoft Office','root','Office16','WINWORD.EXE'),custom=path.join(dir,'custom.exe');
  for(const file of [chrome,word,custom]){await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,'fixture');}
  let requested;const icons=await resolveAppIcons({applicationIcons:async paths=>{requested=paths;return Object.fromEntries(paths.map(file=>[file,'data:image/png;base64,'+Buffer.from(path.basename(file)).toString('base64')]));}},[{id:'Custom.App!Main',executablePath:custom}],{ProgramFiles:dir},'win32');
  assert.ok(requested.includes(chrome));assert.ok(requested.includes(word));assert.ok(requested.includes(custom));assert.ok(icons.chrome);assert.ok(icons.word);assert.ok(icons['custom.app!main']);assert.equal(icons.edge,undefined);
});
test('plugin settings omit the separate always-allowed list and revoke buttons',()=>{
  const nodes=flatten(render({mode:'perApp',controls:{...CONTROL_DEFAULTS},appRules:{},appChoices:[],alwaysAllowed:[{id:'chrome.exe',name:'Chrome'}],integrations:{connections:[]},persistenceAvailable:true}));
  const text=JSON.stringify(nodes);
  assert.ok(!text.includes('Always-allowed apps'));
  assert.ok(!text.includes('Revoke'));
  assert.ok(text.includes('App switch on authorizes control; off blocks it.'));
});

test('browser setup is disabled without published IDs and enables only installed published browsers',()=>{
  const base={mode:'full',controls:{...CONTROL_DEFAULTS},appRules:{},appChoices:[],integrations:{connections:[]}};
  const missing=flatten(render(base));
  for(const name of ['Set up Chrome','Set up Edge'])assert.equal(missing.find(n=>n.type==='button'&&n.children.includes(name)).props.disabled,true);
  const ready=flatten(render({...base,browserSetup:{chrome:{published:true,installed:true,connected:true},edge:{published:true,installed:false}}}));
  assert.equal(ready.find(n=>n.type==='button'&&n.children.includes('Set up Chrome')).props.disabled,false);
  assert.equal(ready.find(n=>n.type==='button'&&n.children.includes('Set up Edge')).props.disabled,true);
  assert.ok(JSON.stringify(ready).includes('Connected'));
  const local=flatten(render({...base,browserSetup:{chrome:{published:false,installed:true},edge:{published:false,installed:true}}}));
  for(const name of ['Chrome','Edge']){
    assert.equal(local.find(n=>n.type==='button'&&n.children.includes('Set up '+name)).props.disabled,true);
    assert.equal(local.find(n=>n.type==='button'&&n.children.includes('Set up '+name+' (local install)')).props.disabled,false);
  }
});
test('old defaults are initialized off once, then explicit per-app choices persist through full mode',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-defaults-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));const file=path.join(dir,'settings.json');
  await fs.writeFile(file,JSON.stringify({version:2,mode:'full',controls:Object.fromEntries(Object.keys(CONTROL_DEFAULTS).map(k=>[k,true])),appRules:{'example.exe':true}}));
  const controls=createControlSettings({},file);assert.equal((await controls.snapshot()).mode,'full');assert.ok(Object.values((await controls.snapshot()).controls).every(v=>v===false));
  await controls.setMode('perApp');await assert.rejects(controls.assertAllowed('chrome.exe'),{code:'APP_CONTROL_DISABLED'});await assert.rejects(controls.assertAllowed('example.exe'),{code:'APP_CONTROL_DISABLED'});
  await controls.set('chrome',true);await controls.setMode('full');await controls.setMode('perApp');
  await createControlSettings({},file).assertAllowed('chrome.exe');await assert.rejects(controls.assertAllowed('msedge.exe'),{code:'APP_CONTROL_DISABLED'});
});
