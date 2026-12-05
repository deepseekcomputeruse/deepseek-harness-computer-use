import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {createBrowserSetup,releaseTargets,buildBrowserConnector,NATIVE_HOST,localExtensionId} from '../lib/browser-setup.js';

const chromeId='a'.repeat(32),edgeId='b'.repeat(32);
async function scratch(t){const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-browser-setup-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));return dir;}
test('release URLs are fixed store URLs and unavailable listings cannot trigger setup',async t=>{
  assert.equal(releaseTargets({chromeExtensionId:chromeId}).chrome.storeUrl,'https://chromewebstore.google.com/detail/'+chromeId);
  for(const id of ['*','https://example.com','a'.repeat(31),'q'.repeat(32)])assert.throws(()=>releaseTargets({chromeExtensionId:id}),/Invalid/);
  assert.throws(()=>releaseTargets({chromeExtensionId:chromeId,edgeExtensionId:chromeId}),/distinct/);
  const dir=await scratch(t),releasePath=path.join(dir,'release.json');await fs.writeFile(releasePath,'{}');let calls=0;
  const setup=createBrowserSetup({directory:dir,releasePath,integrations:{status:()=>({connections:[]})},discover:async()=>({chrome:'chrome.exe'}),build:()=>calls++,registryRun:()=>calls++,open:()=>calls++});
  assert.equal((await setup.status()).chrome.published,false);await assert.rejects(setup.setup('chrome'),/not been published/);assert.equal(calls,0);
});

test('setup registers only allowlisted per-user native hosts and opens the selected store without a key',async t=>{
  const dir=await scratch(t),releasePath=path.join(dir,'release.json');await fs.writeFile(releasePath,JSON.stringify({chromeExtensionId:chromeId,edgeExtensionId:edgeId}));
  const calls=[],folder=path.join(dir,'host');await fs.mkdir(folder);const exe=path.join(folder,'connector.exe');
  const setup=createBrowserSetup({directory:dir,releasePath,platform:'win32',integrations:{setup:async()=>({directory:dir}),status:()=>({connections:[{kind:'edge'}]})},discover:async()=>({chrome:'chrome.exe',edge:'edge.exe'}),build:async()=>({folder,exe}),registryRun:async(cmd,args)=>calls.push({cmd,args}),open:async(exe,url)=>calls.push({exe,url})});
  const status=await setup.status();assert.equal(status.edge.connected,true);assert.equal(status.chrome.connected,false);
  assert.equal((await setup.setup('chrome')).opened,true);assert.equal(calls.length,3);
  for(const c of calls.slice(0,2)){assert.match(c.args[1],/^HKCU\\Software\\.*NativeMessagingHosts/);assert.ok(!c.args.some(a=>a.includes('Policies')));}
  assert.equal(calls[2].url,'https://chromewebstore.google.com/detail/'+chromeId);
  const manifest=JSON.parse(await fs.readFile(path.join(folder,'native-host.json'),'utf8'));assert.equal(manifest.name,NATIVE_HOST);assert.deepEqual(manifest.allowed_origins,['chrome-extension://'+chromeId+'/','chrome-extension://'+edgeId+'/']);assert.ok(!JSON.stringify(manifest).includes('token'));
  assert.equal(JSON.parse(await fs.readFile(path.join(folder,'connector-config.json'),'utf8')).tokenFile,path.join(dir,'integration-token'));
  calls.length=0;await setup.setup('edge');assert.equal(calls.at(-1).url,'https://microsoftedge.microsoft.com/addons/detail/'+edgeId);
});

test('local setup works before publication, keeps distinct stable browser IDs and preserves both registrations',async t=>{
  const dir=await scratch(t),releasePath=path.join(dir,'release.json');await fs.writeFile(releasePath,'{}');
  const folder=path.join(dir,'host');await fs.mkdir(folder);const exe=path.join(folder,'connector.exe'),opened=[],registry=[];
  let connections=[];
  const setup=createBrowserSetup({directory:dir,releasePath,platform:'win32',integrations:{setup:async()=>({directory:dir}),status:()=>({connections})},discover:async()=>({chrome:'chrome.exe',edge:'edge.exe'}),build:async()=>({folder,exe}),registryRun:async(_cmd,args)=>registry.push(args),open:async(exe,url)=>opened.push({exe,url})});
  const chrome=await setup.setupLocal('chrome',{openBrowser:false});
  assert.equal(chrome.prepared,true);assert.equal(chrome.installed,false);assert.equal(chrome.opened,false);assert.deepEqual(opened,[]);
  const edge=await setup.setupLocal('edge'),again=await setup.setupLocal('chrome');
  assert.equal(chrome.extensionId,again.extensionId);assert.notEqual(chrome.extensionId,edge.extensionId);
  assert.deepEqual(opened.map(v=>v.url),['edge://extensions/','chrome://extensions/']);
  for(const local of [chrome,edge]){
    const manifest=JSON.parse(await fs.readFile(path.join(local.extensionDirectory,'manifest.json'),'utf8'));
    assert.equal(localExtensionId(manifest.key),local.extensionId);assert.ok(manifest.permissions.includes('nativeMessaging'));
    assert.match(await fs.readFile(path.join(local.extensionDirectory,'background.js'),'utf8'),/automaticConnection/);
  }
  const host=JSON.parse(await fs.readFile(path.join(folder,'native-host.json'),'utf8'));
  assert.deepEqual(host.allowed_origins.sort(),[chrome,edge].map(v=>'chrome-extension://'+v.extensionId+'/').sort());
  assert.ok(registry.every(args=>args[1].startsWith('HKCU\\Software\\')));
  await assert.rejects(setup.setupLocal('other'),/Choose Chrome or Edge/);
  assert.equal((await setup.status()).chrome.published,false);
  connections=[{kind:'chrome',extensionId:'a'.repeat(32)}];assert.equal((await setup.status()).chrome.connected,true);assert.equal((await setup.status()).chrome.localConnected,false);
  connections=[{kind:'chrome',extensionId:chrome.extensionId}];assert.equal((await setup.status()).chrome.localConnected,true);
  await setup.openExtensions('chrome');assert.equal(opened.at(-1).url,'chrome://extensions/');
});

test('real Windows connector speaks length-prefixed JSON and refuses unknown origins, actions and wrong browser kind',{skip:process.platform!=='win32'},async t=>{
  const dir=await scratch(t),{folder,exe}=await buildBrowserConnector(dir),token='c'.repeat(64),tokenFile=path.join(dir,'integration-token');await fs.writeFile(tokenFile,token);
  const chrome='chrome-extension://'+chromeId+'/',edge='chrome-extension://'+edgeId+'/';
  await fs.writeFile(path.join(folder,'connector-config.json'),JSON.stringify({originKinds:{[chrome]:'chrome',[edge]:'edge'},tokenFile}));
  const send=(origin,request)=>new Promise((resolve,reject)=>{
    const p=spawn(exe,[origin],{windowsHide:true,stdio:['pipe','pipe','pipe']}),chunks=[];
    const timer=setTimeout(()=>{p.kill();reject(Error('Native connector timeout'));},5000);
    p.on('error',reject);p.stdin.on('error',()=>{});p.stdout.on('data',c=>chunks.push(c));p.on('close',()=>{clearTimeout(timer);try{const b=Buffer.concat(chunks);assert.equal(b.readUInt32LE(0),b.length-4);resolve(JSON.parse(b.subarray(4).toString()));}catch(e){reject(e);}});
    const body=Buffer.from(JSON.stringify(request)),header=Buffer.alloc(4);header.writeUInt32LE(body.length);p.stdin.end(Buffer.concat([header,body]));
  });
  for(const [origin,kind] of [[chrome,'chrome'],[edge,'edge']]){const r=await send(origin,{action:'pair',kind});assert.equal(r.connection.token,token);assert.equal(r.connection.kind,kind);}
  for(const [origin,request] of [[chrome,{action:'exec',kind:'chrome'}],[edge,{action:'pair',kind:'chrome'}],['chrome-extension://'+'d'.repeat(32)+'/',{action:'pair',kind:'chrome'}]]){
    const r=await send(origin,request);assert.ok(r.error);assert.equal(r.connection,undefined);assert.ok(!JSON.stringify(r).includes(token));
  }
});
