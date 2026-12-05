// Installer entry point. Run after installing the plugin for the chosen DSH
// profile. Published IDs belong in integrations/browser/release.json.
import path from 'node:path';
import os from 'node:os';
import {createBrowserSetup} from '../lib/browser-setup.js';
const profile=process.argv[2]??path.join(process.env.DSH_HOME??path.join(os.homedir(),'.dsh'),'profiles','desktop');
if(!path.isAbsolute(profile))throw Error('Supply an absolute DSH profile directory');
const directory=path.join(profile,'data','deepseek-computer-use');
// Preparing credentials does not require binding network ports in an installer.
const fs=await import('node:fs/promises');const {randomBytes}=await import('node:crypto');
await fs.mkdir(directory,{recursive:true});
try{await fs.writeFile(path.join(directory,'integration-token'),randomBytes(32).toString('hex'),{flag:'wx',mode:0o600});}catch(e){if(e.code!=='EEXIST')throw e;}
const setup=createBrowserSetup({directory,integrations:{setup:async()=>({directory}),status:()=>({connections:[]})}});
await setup.prepare();console.log('Per-user Chrome/Edge connector registered. Browser installation still requires user approval.');
