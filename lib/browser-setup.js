import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash,generateKeyPairSync,createPublicKey} from 'node:crypto';
import {execFile,spawn} from 'node:child_process';
import {promisify} from 'node:util';
import {findCompiler} from './build-helper.mjs';
import {knownAppExecutables} from './app-icons.js';
import os from 'node:os';
import {ensureMacPrepared} from './build-macos.mjs';

export const NATIVE_HOST='com.deepseek_harness.computer_use';
const run=promisify(execFile);
const source=fileURLToPath(new URL('../native/BrowserConnector.cs',import.meta.url));
const releaseFile=fileURLToPath(new URL('../integrations/browser/release.json',import.meta.url));
const extensionSource=fileURLToPath(new URL('../integrations/browser/',import.meta.url));
const idPattern=/^[a-p]{32}$/;
export function localExtensionId(key){
  const der=createPublicKey({key:Buffer.from(key,'base64'),format:'der',type:'spki'}).export({format:'der',type:'spki'});
  return createHash('sha256').update(der).digest('hex').slice(0,32).replace(/[0-9a-f]/g,c=>String.fromCharCode(97+parseInt(c,16)));
}
export function releaseTargets(release) {
  const result={};
  for(const kind of ['chrome','edge']){
    const id=release[kind+'ExtensionId'];
    if(id!=null&&!idPattern.test(id))throw Error('Invalid '+kind+' published extension ID');
    result[kind]={id:id??null,published:!!id,storeUrl:id?(kind==='chrome'?'https://chromewebstore.google.com/detail/':'https://microsoftedge.microsoft.com/addons/detail/')+id:null};
  }
  if(result.chrome.id&&result.chrome.id===result.edge.id)throw Error('Chrome and Edge store IDs must be distinct');
  return result;
}
export async function buildBrowserConnector(directory){
  if(process.platform==='darwin') {
    const result=await ensureMacPrepared({directory});
    return {folder:path.dirname(result.connector),exe:result.connector};
  }
  const bytes=await fs.readFile(source),hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
  const folder=path.join(directory,'native-connector',hash),exe=path.join(folder,'browser-connector.exe');
  await fs.mkdir(folder,{recursive:true});
  if(!await fs.stat(exe).then(s=>s.size>0,()=>false)){
    const compiler=findCompiler();if(!compiler)throw Error('Windows .NET Framework compiler is unavailable');
    const stage=path.join(folder,'build-'+process.pid+'-'+Date.now()+'.exe');
    await run(compiler,['/nologo','/target:winexe','/optimize+','/reference:System.Web.Extensions.dll','/out:'+stage,source],{windowsHide:true,timeout:30000});
    await fs.rename(stage,exe);
  }
  return {folder,exe};
}
const key=kind=>'HKCU\\Software\\'+(kind==='chrome'?'Google\\Chrome':'Microsoft\\Edge')+'\\NativeMessagingHosts\\'+NATIVE_HOST;
export function nativeHostDirectory(kind,home=os.homedir()) {
  if(!['chrome','edge'].includes(kind))throw Error('Choose Chrome or Edge');
  return path.join(home,'Library','Application Support',kind==='chrome'?'Google/Chrome':'Microsoft Edge','NativeMessagingHosts');
}
export function createBrowserSetup({integrations,directory,releasePath=releaseFile,platform=process.platform,home=os.homedir(),registryRun=run,build=buildBrowserConnector,discover=knownAppExecutables,open=async(exe,url)=>{
  const child=spawn(platform==='darwin'?'/usr/bin/open':exe,platform==='darwin'?['-a',exe,url]:[url],{detached:true,stdio:'ignore',windowsHide:true});
  await new Promise((resolve,reject)=>{child.once('spawn',resolve);child.once('error',reject);});child.unref();
}}){
  let queue=Promise.resolve();
  const targets=async()=>releaseTargets(JSON.parse(await fs.readFile(releasePath,'utf8')));
  const localFile=path.join(directory,'local-extension-ids.json');
  async function localIds(){try{const ids=JSON.parse(await fs.readFile(localFile,'utf8'));for(const [kind,id] of Object.entries(ids))if(!['chrome','edge'].includes(kind)||!idPattern.test(id))throw Error('Invalid local extension registration');return ids;}catch(e){if(e.code==='ENOENT')return {};throw e;}}
  async function status(){
    const release=await targets(),apps=await discover(),ids=await localIds(),connections=integrations.status().connections;
    return Object.fromEntries(['chrome','edge'].map(kind=>[kind,{...release[kind],installed:!!apps[kind],connected:connections.some(c=>c.kind===kind),localConnected:!!ids[kind]&&connections.some(c=>c.kind===kind&&c.extensionId===ids[kind]),message:release[kind].published?'Browser approval is required once. Connection is automatic afterwards.':'Store listing is not published yet.'}]));
  }
  async function prepare(){
    if(!['win32','darwin'].includes(platform))throw Error('Browser setup requires Windows or macOS');
    const release=await targets(),origins=Object.fromEntries(Object.entries(release).filter(([,v])=>v.id).map(([kind,v])=>['chrome-extension://'+v.id+'/',kind]));
    for(const [kind,id] of Object.entries(await localIds())){
      const origin='chrome-extension://'+id+'/';if(origins[origin]&&origins[origin]!==kind)throw Error('Local extension identity conflicts with a published browser');origins[origin]=kind;
    }
    if(!Object.keys(origins).length)throw Error('Publish the browser extensions and configure their store IDs before enabling setup');
    const setup=await integrations.setup();
    const {folder,exe}=await build(directory);
    // No key is written into a manifest, URL, log, or settings response.
    await fs.writeFile(path.join(folder,'connector-config.json'),JSON.stringify({originKinds:origins,tokenFile:path.join(setup.directory,'integration-token')}),{mode:0o600});
    const manifest=path.join(folder,'native-host.json');
    await fs.writeFile(manifest,JSON.stringify({name:NATIVE_HOST,description:'DeepSeek Harness Computer Use connection',path:exe,type:'stdio',allowed_origins:Object.keys(origins)},null,2));
    for(const kind of new Set(Object.values(origins))){
      // Per-user host registration only. No force-install/browser policy keys.
      if(platform==='darwin') {
        const target=nativeHostDirectory(kind,home);await fs.mkdir(target,{recursive:true,mode:0o700});
        await fs.copyFile(manifest,path.join(target,NATIVE_HOST+'.json'));
        await fs.chmod(path.join(target,NATIVE_HOST+'.json'),0o600);
      } else await registryRun('reg.exe',['add',key(kind),'/ve','/t','REG_SZ','/d',manifest,'/f','/reg:32'],{windowsHide:true,timeout:10000});
    }
    return {ready:true};
  }
  const serial=fn=>{const next=queue.then(fn,fn);queue=next.catch(()=>{});return next;};
  async function openExtensions(kind){
    if(!['chrome','edge'].includes(kind))throw Error('Choose Chrome or Edge');
    const exe=(await discover())[kind];if(!exe)throw Error('Install '+(kind==='chrome'?'Google Chrome':'Microsoft Edge')+' first');
    await open(exe,kind==='chrome'?'chrome://extensions/':'edge://extensions/');return {opened:true};
  }
  return {status,openExtensions,prepare:()=>serial(prepare),setupLocal:(kind,{openBrowser=true}={})=>serial(async()=>{
    if(!['chrome','edge'].includes(kind))throw Error('Choose Chrome or Edge');
    if(!['win32','darwin'].includes(platform))throw Error('Local browser setup requires Windows or macOS');
    const exe=(await discover())[kind];if(!exe)throw Error('Install '+(kind==='chrome'?'Google Chrome':'Microsoft Edge')+' first');
    const folder=path.join(directory,'local-extensions',kind);await fs.mkdir(folder,{recursive:true});
    let key;
    try{key=JSON.parse(await fs.readFile(path.join(folder,'manifest.json'),'utf8')).key;}catch(e){if(e.code!=='ENOENT')throw e;}
    if(!key)key=generateKeyPairSync('rsa',{modulusLength:2048}).publicKey.export({format:'der',type:'spki'}).toString('base64');
    const id=localExtensionId(key),ids=await localIds();
    if(Object.entries(ids).some(([other,value])=>other!==kind&&value===id))throw Error('Local browser extension identities must be distinct');
    for(const file of ['background.js','page-actions.js','popup.html','popup.js','icon.png','icon-128.png','LICENSE','NOTICE'])await fs.copyFile(path.join(extensionSource,file),path.join(folder,file));
    const manifest=JSON.parse(await fs.readFile(path.join(extensionSource,'manifest.json'),'utf8'));
    await fs.writeFile(path.join(folder,'manifest.json'),JSON.stringify({...manifest,key,name:'DeepSeek Harness Computer Use ('+(kind==='chrome'?'Chrome':'Edge')+' Local)'},null,2));
    await fs.writeFile(localFile,JSON.stringify({...ids,[kind]:id},null,2));
    await prepare();if(openBrowser)await openExtensions(kind);
    return {opened:openBrowser,prepared:true,installed:false,kind,extensionId:id,extensionDirectory:folder,next:'Local package prepared, not installed yet. Open the browser’s Extensions page, choose Load unpacked and select this folder. For an existing local install, click Reload. The profile connects automatically after loading.'};
  }),setup:kind=>serial(async()=>{
    if(!['chrome','edge'].includes(kind))throw Error('Choose Chrome or Edge');
    const target=(await targets())[kind];if(!target.published)throw Error('This browser extension has not been published yet');
    const exe=(await discover())[kind];if(!exe)throw Error('Install '+(kind==='chrome'?'Google Chrome':'Microsoft Edge')+' first');
    await prepare();await open(exe,target.storeUrl);
    return {opened:true,next:'Approve the extension in your browser. It will connect automatically; no pairing key is needed.'};
  })};
}
