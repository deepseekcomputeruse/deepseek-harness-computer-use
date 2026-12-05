import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {desktopPlatform,selectionModifier,cleanNativeEnvironment} from '../lib/platform.js';
import {controlGroup,createControlSettings} from '../lib/control-settings.js';
import {assertKeyAllowed,assertNotHardDenied,assertLaunchAllowed} from '../lib/safety.js';
import {createBrowserSetup,NATIVE_HOST,nativeHostDirectory} from '../lib/browser-setup.js';
import {assertFilePath} from '../lib/file-tools.js';

test('macOS app bundles and bundle IDs obey the same real app controls',async()=>{
  const settings=createControlSettings({});
  for(const app of ['/Applications/Google Chrome.app','com.google.Chrome'])assert.equal(controlGroup(app),'chrome');
  for(const app of ['/Applications/Microsoft Edge.app','com.microsoft.edgemac'])assert.equal(controlGroup(app),'edge');
  for(const [app,group] of [['com.apple.finder','explorer'],['com.microsoft.Excel','excel'],['com.microsoft.Word','word']])assert.equal(controlGroup(app),group);
  await settings.set('chrome',true);
  await settings.assertAllowed({id:'/Applications/Google Chrome.app'});
  await assert.rejects(settings.assertAllowed({id:'/Applications/Microsoft Edge.app'}),{code:'APP_CONTROL_DISABLED'});
  await settings.setMode('full');await settings.assertAllowed({id:'/Applications/Microsoft Edge.app'});
  assert.throws(()=>assertLaunchAllowed('com.apple.Terminal'),{code:'hard_denied'});
  assert.throws(()=>assertNotHardDenied({app:{id:'/Applications/Renamed.app',name:'Editor',bundleId:'com.apple.Terminal'}}),{code:'hard_denied'});
  assert.equal(controlGroup({id:'/Applications/Renamed.app',bundleId:'com.google.Chrome'}),'chrome');
  for(const app of ['com.apple.systempreferences','com.apple.KeychainAccess','com.googlecode.iterm2'])assert.throws(()=>assertNotHardDenied({app:{id:app}}),{code:'hard_denied'});
});

test('Command editing shortcuts work only on Mac; launcher shortcuts stay blocked',()=>{
  for(const key of ['Command+a','Command+t','Command+Shift_L+t','Command+Shift_L+g','Meta_L+l'])assert.doesNotThrow(()=>assertKeyAllowed(key,'darwin'));
  for(const key of ['Command+space','Command+Tab','Command+Option+Escape','Command+q','Meta_L+Control_L+a','Control_L+space','Control_L+Up'])assert.throws(()=>assertKeyAllowed(key,'darwin'),{code:'hard_denied'});
  assert.throws(()=>assertKeyAllowed('Command+a','win32'),{code:'hard_denied'});
  assert.equal(selectionModifier('darwin'),'Command');assert.equal(selectionModifier('win32'),'Control_L');
  assert.equal(desktopPlatform('darwin'),'macos');assert.throws(()=>desktopPlatform('linux'));
  assert.deepEqual(cleanNativeEnvironment({PATH:'/bin',DYLD_INSERT_LIBRARIES:'blocked'},{NODE_OPTIONS:'blocked',ELECTRON_RUN_AS_NODE:'1',HOME:'/Users/test'}),{HOME:'/Users/test',PATH:'/bin'});
});

test('Mac file tools hand off keychains, TCC permissions and plugin permission files',{skip:process.platform!=='darwin'},()=>{
  assert.equal(assertFilePath('/Users/test/Documents/example.txt'),'/Users/test/Documents/example.txt');
  for(const file of ['/Users/test/Library/Keychains/login.keychain-db','/Users/test/Library/Application Support/com.apple.TCC/TCC.db','/Users/test/.ssh/id_ed25519','/Users/test/control-settings.json','/Users/test/integration-token'])assert.throws(()=>assertFilePath(file),{code:'SENSITIVE_FILE_HANDOFF'});
});

test('Mac browser setup writes per-user manifests for both browsers without registry changes or token leaks',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-mac-setup-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const folder=path.join(dir,'connector');await fs.mkdir(folder);
  const releasePath=path.join(dir,'release.json');await fs.writeFile(releasePath,JSON.stringify({chromeExtensionId:'a'.repeat(32),edgeExtensionId:'b'.repeat(32)}));
  const opened=[];
  const setup=createBrowserSetup({directory:dir,home:dir,platform:'darwin',releasePath,integrations:{setup:async()=>({directory:dir}),status:()=>({connections:[]})},discover:async()=>({chrome:'/Applications/Google Chrome.app',edge:'/Applications/Microsoft Edge.app'}),build:async()=>({folder,exe:path.join(folder,'browser-connector')}),registryRun:async()=>{throw Error('Mac must not write the registry');},open:async(exe,url)=>opened.push({exe,url})});
  await setup.setup('chrome');await setup.setup('edge');
  for(const kind of ['chrome','edge']){
    const manifest=JSON.parse(await fs.readFile(path.join(nativeHostDirectory(kind,dir),NATIVE_HOST+'.json'),'utf8'));
    assert.equal(manifest.path,path.join(folder,'browser-connector'));assert.equal(manifest.allowed_origins.length,2);assert.ok(!JSON.stringify(manifest).includes('token'));
  }
  assert.match(opened[0].url,/chromewebstore/);assert.match(opened[1].url,/microsoftedge/);
  const local=await setup.setupLocal('chrome',{openBrowser:false});assert.equal(local.prepared,true);assert.equal(local.installed,false);
});
