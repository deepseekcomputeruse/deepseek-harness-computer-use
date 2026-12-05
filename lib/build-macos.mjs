import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {acquireLock} from './build-helper.mjs';
import {cleanNativeEnvironment} from './platform.js';
const run=promisify(execFile);
const source=fileURLToPath(new URL('../native/macos/',import.meta.url));
export const MAC_BUNDLE_ID='org.deepseekcomputeruse.desktop-helper';
export async function buildMacBrowserConnector(directory) {
  if(process.platform!=='darwin')throw Error('Build the macOS connector on macOS');
  const input=path.join(source,'BrowserConnector.swift');
  const hash=createHash('sha256').update(process.arch).update(await fs.readFile(input)).digest('hex').slice(0,20);
  const folder=path.join(directory,'native-connector',hash),exe=path.join(folder,'browser-connector');
  const release=await acquireLock(folder,'build.lock');
  try {
    if(!await fs.stat(exe).then(s=>s.size>0,()=>false)){
      const stage=path.join(folder,'connector-'+randomUUID());
      try {
        await run('/usr/bin/xcrun',['swiftc','-swift-version','5','-O','-o',stage,input],{env:cleanNativeEnvironment(),timeout:120000,maxBuffer:1024*1024});
        await fs.rename(stage,exe);
      } finally {await fs.rm(stage,{force:true});}
    }
    return {folder,exe};
  } finally {await release();}
}
// Development builds require Apple's Command Line Tools. Store-ready signed and
// notarized binaries are a separate release step; never disable Gatekeeper/TCC.
export async function ensureMacPrepared({directory=path.join(os.homedir(),'Library','Application Support','DeepSeek Harness Computer Use'),log=()=>{}}={}) {
  if(process.platform!=='darwin')throw Error('The macOS helper must be built on macOS');
  const files=['Rules.swift','Desktop.swift','main.swift','BrowserConnector.swift'];
  const hash=createHash('sha256').update(process.arch);
  for(const file of files)hash.update(await fs.readFile(path.join(source,file)));
  const digest=hash.digest('hex').slice(0,20),folder=path.join(directory,'native',digest);
  const app=path.join(folder,'DeepSeek Computer Use.app'),contents=path.join(app,'Contents');
  const helperPath=path.join(contents,'MacOS','desktop-helper'),connector=path.join(folder,'browser-connector');
  const release=await acquireLock(path.join(directory,'native'),'build.lock');
  try {
    if(await fs.stat(helperPath).then(s=>s.size>0,()=>false)&&await fs.stat(connector).then(s=>s.size>0,()=>false))return {helperPath,overlayPath:helperPath,connector,built:false,platform:'macos'};
    const temporary=path.join(folder,'stage-'+randomUUID()+'.app'),connectorStage=path.join(folder,'connector-'+randomUUID());await fs.mkdir(path.join(temporary,'Contents','MacOS'),{recursive:true,mode:0o700});
    const env=cleanNativeEnvironment();
    const compile=async(args)=>run('/usr/bin/xcrun',['swiftc','-swift-version','5','-O','-target',process.arch==='arm64'?'arm64-apple-macos14.0':'x86_64-apple-macos14.0',...args],{env,timeout:180000,maxBuffer:1024*1024});
    try {
      await compile(['-o',path.join(temporary,'Contents','MacOS','desktop-helper'),...files.slice(0,3).map(f=>path.join(source,f))]);
      await compile(['-o',connectorStage,path.join(source,'BrowserConnector.swift')]);
      await fs.writeFile(path.join(temporary,'Contents','Info.plist'),`<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>CFBundleIdentifier</key><string>${MAC_BUNDLE_ID}</string><key>CFBundleName</key><string>DeepSeek Computer Use</string><key>CFBundleExecutable</key><string>desktop-helper</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleVersion</key><string>1</string><key>LSMinimumSystemVersion</key><string>14.0</string><key>LSUIElement</key><true/><key>NSScreenCaptureUsageDescription</key><string>Capture the selected application's window during authorized computer use.</string></dict></plist>`);
      await run('/usr/bin/codesign',['--force','--sign','-',temporary],{env,timeout:30000});
      await fs.mkdir(folder,{recursive:true,mode:0o700});
      await fs.rename(connectorStage,connector);
      await fs.rename(temporary,app);
    } catch(error){await fs.rm(temporary,{recursive:true,force:true});await fs.rm(connectorStage,{force:true});throw Error('macOS helper build failed. Install Apple Command Line Tools; no permissions were changed. '+error.message);}
    log('Built experimental macOS helper (local ad-hoc signature; hardware acceptance pending)');
    return {helperPath,overlayPath:helperPath,connector,built:true,platform:'macos'};
  } finally {await release();}
}
