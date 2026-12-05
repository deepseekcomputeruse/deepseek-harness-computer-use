import fs from 'node:fs/promises';
import path from 'node:path';
import { assertArguments, compileParameters } from './parameters.js';
import { assertTurnOpen, assertAppAllowed, needsActionApproval, requestApproval, PolicyError, turnTokenOf } from './safety.js';

const explorer=process.platform==='darwin'?{id:'com.apple.finder',name:'Finder'}:{id:'explorer.exe',name:'explorer'};
const maxBytes=1024*1024;
const permissionFiles=/(?:^|[\\/])(?:control-settings\.json|grants\.json|integration-token|localhost\.key)$/i;
const credentials=/(?:^|[\\/])(?:\.ssh|\.gnupg|credentials|vaults?|keychains?|com\.apple\.TCC)(?:[\\/]|$)|(?:^|[\\/])(?:TCC\.db(?:-wal|-shm)?|login data|cookies|logins\.json|key[34]\.db|ntuser\.dat|sam|security|system|\.env(?:\.[^\\/]*)?|id_rsa|id_ed25519|[^\\/]*\.(?:pfx|p12|key|kdbx))$/i;
export function assertFilePath(value) {
  if(typeof value!=='string'||!path.isAbsolute(value)||value.includes('\0')||/^\\\\[?.]\\/.test(value))throw new PolicyError('invalid_arguments','Use an absolute ordinary filesystem path');
  const resolved=path.resolve(value);
  const relative=resolved.slice(path.parse(resolved).root.length);
  if(/^\\\\[?.]\\/.test(resolved)||relative.includes(':')||relative.split(/[\\/]/).some(part=>/[. ]$/.test(part)||/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)))
    throw new PolicyError('invalid_arguments','Use an absolute ordinary filesystem path without device names, alternate streams, or trailing dots/spaces');
  if(permissionFiles.test(resolved)||credentials.test(resolved))throw new PolicyError('SENSITIVE_FILE_HANDOFF','Credential stores and computer-use permission files require manual user handling');
  return resolved;
}
async function checked(value,mayCreate=false) {
  const resolved=assertFilePath(value);
  try {assertFilePath(await fs.realpath(resolved));}
  catch(e) {if(e.code!=='ENOENT'||!mayCreate)throw e;let parent=path.dirname(resolved);while(true){try{assertFilePath(await fs.realpath(parent));break;}catch(e){if(e.code!=='ENOENT'||path.dirname(parent)===parent)throw e;parent=path.dirname(parent);}}}
  return resolved;
}
export function buildFileTools(config,{ctx,controls,scopeSignal,access,request,draining}) {
  const parameters=compileParameters({
    action:{type:'string',required:true,enum:['list','stat','read','write','mkdir','copy','move','remove']},
    path:{type:'string',required:true,description:'Absolute path anywhere this user account can access. No workspace confinement.'},
    destination:{type:'string',description:'Absolute destination for copy or move; must not already exist.'},
    text:{type:'string',description:'UTF-8 contents for write, up to 1 MiB.'},
    recursive:{type:'boolean',description:'For mkdir or confirmed remove. Removing a drive root is refused.'},
  });
  return [{name:config.toolPrefix+'computer_use_files',description:'Read and manage files/folders across this user account, beyond the DSH workspace. Full mode allows all ordinary paths; per-app mode requires File Explorer / Finder and files enabled. Password/credential files require manual handling. Destructive operations and overwrites need approval. Stop on cancellation; do not retry an uncertain write without inspecting.',parameters,isConcurrencySafe:()=>false,
    output:{schema:{type:'object',additionalProperties:true},render:(_a,v)=>[{type:'text',text:JSON.stringify(v)}]},
    async execute(input,exec={}) {
      assertArguments(parameters,input);assertTurnOpen(exec);
      if(draining())throw new PolicyError('PROVIDER_SHUTTING_DOWN','Provider is shutting down');
      const signal=scopeSignal(exec);signal.throwIfAborted();
      const full=await controls.fullAccess();
      if(!full)assertAppAllowed(config,explorer);await controls.assertAllowed(explorer);
      await access.refresh();const binding=access.bind(explorer,{...exec,signal});
      const controller=new AbortController(),activeSignal=AbortSignal.any([binding.signal,controller.signal]);
      let timer;
      try {
        await access.ensure(explorer,{...exec,signal:activeSignal});
        if(access.isRedacted(explorer))throw new PolicyError('APP_REDACTED','File Explorer is redacted');
        const target=await checked(input.path,['write','mkdir'].includes(input.action));
        const destination=['copy','move'].includes(input.action)?await checked(input.destination,true):undefined;
        const exists=await fs.lstat(target).then(()=>true,e=>{if(e.code==='ENOENT')return false;throw e;});
        const mutation=['write','mkdir','copy','move','remove'].includes(input.action);
        if(input.action==='write'&&(typeof input.text!=='string'||Buffer.byteLength(input.text)>maxBytes))throw new PolicyError('invalid_arguments','Provide UTF-8 text up to 1 MiB');
        if(input.action==='remove'&&path.parse(target).root===target)throw new PolicyError('invalid_arguments','A filesystem root cannot be removed');
        const sensitive=['move','remove'].includes(input.action)||(input.action==='write'&&exists);
        if(sensitive||await needsActionApproval(config,controls,{toolName:'file_'+input.action,label:target}))
          await requestApproval(ctx,{...exec,signal:activeSignal},{toolName:'computer_use_files',reason:input.action+' '+target+(destination?' → '+destination:'')});
        await controls.assertAllowed(explorer);activeSignal.throwIfAborted();
        if(config.dryRun&&mutation)return {dryRun:true,action:input.action,path:target,...(destination?{destination}:{})};
        const opts={session:exec.agent?.session,turnToken:turnTokenOf(exec),signal:activeSignal};
        const show=()=>request('overlay_show',{ttlMs:1500,text:'DeepSeek is using your computer',hint:'Esc to stop'},opts);
        await show();let renewing=false;
        timer=setInterval(()=>{if(renewing)return;renewing=true;show().catch(e=>controller.abort(e)).finally(()=>{renewing=false;});},500);timer.unref();
        activeSignal.throwIfAborted();
        await controls.assertAllowed(explorer);
        const result = await (async()=>{
        switch(input.action) {
          case 'list': {const dir=await fs.opendir(target);const entries=[];for await(const entry of dir){activeSignal.throwIfAborted();entries.push({name:entry.name,directory:entry.isDirectory(),symlink:entry.isSymbolicLink()});if(entries.length>=2000)return {path:target,entries,truncated:true};}return {path:target,entries,truncated:false};}
          case 'stat': {const s=await fs.stat(target);return {path:target,directory:s.isDirectory(),bytes:s.size,modified:s.mtime.toISOString()};}
          case 'read': {const h=await fs.open(target,'r');try{const s=await h.stat();if(!s.isFile()||s.size>maxBytes)throw new PolicyError('FILE_TOO_LARGE','Read a regular text file up to 1 MiB');const buffer=await h.readFile({signal:activeSignal});if(buffer.length>maxBytes||buffer.includes(0))throw new PolicyError('BINARY_OR_LARGE_FILE','Use the application for binary or large files');return {path:target,text:new TextDecoder('utf-8',{fatal:true}).decode(buffer)};}finally{await h.close();}}
          case 'write': await fs.writeFile(target,input.text,{encoding:'utf8',flag:exists?'w':'wx',signal:activeSignal});break;
          case 'mkdir': await fs.mkdir(target,{recursive:input.recursive===true});break;
          case 'copy': await fs.copyFile(target,destination,fs.constants.COPYFILE_EXCL);break;
          case 'move': {await fs.lstat(destination).then(()=>{throw new PolicyError('DESTINATION_EXISTS','Choose a new destination');},e=>{if(e.code!=='ENOENT')throw e;});await fs.rename(target,destination);break;}
          case 'remove': await fs.rm(target,{recursive:input.recursive===true});break;
        }
        return {completed:true,action:input.action,path:target,...(destination?{destination}:{})};
        })();
        activeSignal.throwIfAborted();await controls.assertAllowed(explorer);
        return result;
      } finally {clearInterval(timer);binding.release();}
    },
  }];
}
