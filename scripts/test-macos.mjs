import {execFileSync,spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ensureMacPrepared} from '../lib/build-macos.mjs';
import {HelperBridge} from '../lib/bridge.js';
if(process.platform!=='darwin')throw Error('Run test:mac on a macOS machine or GitHub macOS runner');
const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-native-mac-'));
try {
  const built=await ensureMacPrepared({directory:dir,log:console.log});
  const rules=path.join(dir,'rules-test');
  execFileSync('/usr/bin/xcrun',['swiftc','-swift-version','5','-o',rules,'native/macos/Rules.swift','test/MacRules.swift']);
  console.log(execFileSync(rules,[],{encoding:'utf8'}).trim());
  execFileSync('/usr/bin/codesign',['--verify','--deep','--strict',path.resolve(built.helperPath,'../../..')]);
  const bridge=new HelperBridge({exe:built.helperPath,minProtocol:3});
  try {
    const hello=await bridge.request('hello',{});assert.equal(hello.platform,'macos');assert.equal(hello.experimental,true);
    const health=await bridge.request('ping',{});assert.equal(typeof health.permissions.accessibility,'boolean');
    // Never trigger TCC prompts or synthesize input on a CI user's desktop.
    if(!health.permissions.inputMonitoring)await assert.rejects(bridge.request('overlay_show',{}),{code:'MAC_PERMISSIONS_REQUIRED'});
    await assert.rejects(bridge.request('launch_app',{app:'/System/Applications/Utilities/Terminal.app'}),{code:'hard_denied'});
  } finally {await bridge.dispose();}
  const token='c'.repeat(64),tokenFile=path.join(dir,'integration-token'),origin='chrome-extension://'+'a'.repeat(32)+'/';
  await fs.writeFile(tokenFile,token,{mode:0o600});
  await fs.writeFile(path.join(path.dirname(built.connector),'connector-config.json'),JSON.stringify({originKinds:{[origin]:'chrome'},tokenFile}),{mode:0o600});
  async function send(caller,request){
    return new Promise((resolve,reject)=>{
      const child=spawn(built.connector,[caller]),chunks=[];const timer=setTimeout(()=>{child.kill();reject(Error('connector timeout'));},5000);
      child.on('error',reject);child.stdin.on('error',()=>{});child.stdout.on('data',b=>chunks.push(b));child.on('close',()=>{clearTimeout(timer);try{const data=Buffer.concat(chunks);assert.equal(data.readUInt32LE(0),data.length-4);resolve(JSON.parse(data.subarray(4)));}catch(e){reject(e);}});
      const body=Buffer.from(JSON.stringify(request)),head=Buffer.alloc(4);head.writeUInt32LE(body.length);child.stdin.end(Buffer.concat([head,body]));
    });
  }
  assert.equal((await send(origin,{action:'pair',kind:'chrome'})).connection.token,token);
  for(const [caller,request] of [[origin,{action:'exec',kind:'chrome'}],[origin,{action:'pair',kind:'edge'}],['chrome-extension://'+'b'.repeat(32)+'/',{action:'pair',kind:'chrome'}]]){
    const result=await send(caller,request);assert.ok(result.error);assert.ok(!JSON.stringify(result).includes(token));
  }
  console.log('Mac helper compiled; JSON bridge, missing-permission refusal, signature integrity and real native pairing protocol passed. GUI and physical Escape require hardware acceptance.');
} finally {await fs.rm(dir,{recursive:true,force:true});}
