import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { acquireLock } from './build-helper.mjs';
import { PolicyError, service } from './safety.js';

export const CONTROL_DEFAULTS = Object.freeze({ chrome:false, edge:false, excel:false, word:false, explorer:false, other:false });
export function controlGroup(app) {
  const values = typeof app === 'string' ? [app] : [app?.id, app?.executablePath, app?.name, app?.aumid,app?.bundleId];
  const names = values.filter(Boolean).map(value => String(value).toLowerCase());
  const mac = {chrome:['com.google.chrome','google chrome.app'],edge:['com.microsoft.edgemac','microsoft edge.app'],excel:['com.microsoft.excel','microsoft excel.app'],word:['com.microsoft.word','microsoft word.app'],explorer:['com.apple.finder','finder.app']};
  for(const [group,ids] of Object.entries(mac))if(names.some(value=>ids.some(id=>value===id||value.endsWith('/'+id))))return group;
  const has = (exe, short, aumid) => names.some(value => path.win32.basename(value) === exe || value === short || (aumid && value.includes(aumid)));
  if (has('chrome.exe','chrome')) return 'chrome';
  if (has('msedge.exe','msedge') || names.includes('microsoft edge')) return 'edge';
  if (has('excel.exe','excel','microsoft.office.excel')) return 'excel';
  if (has('winword.exe','winword','microsoft.office.winword')) return 'word';
  if (has('explorer.exe','explorer')) return 'explorer';
  return 'other';
}
export function controlKey(app) {
  const value = typeof app === 'string' ? app : app?.aumid || app?.id || app?.executablePath || app?.name;
  return String(value ?? '').replace(/^process:/i,'').replaceAll('/','\\').trim().toLowerCase();
}
const invalid = () => new PolicyError('CONTROL_SETTINGS_UNAVAILABLE','Computer-use settings are invalid. Restore the settings file before continuing.');
const defaults = () => ({ mode:'perApp', controls:{...CONTROL_DEFAULTS}, appRules:{} });
export function createControlSettings(ctx, explicitFile) {
  const root = service(ctx,'profileContext')?.dir;
  const file = explicitFile ?? (root ? path.join(root,'data','deepseek-computer-use','control-settings.json') : null);
  let memory = defaults();
  async function read() {
    if (!file) return structuredClone(memory);
    let saved;
    try { saved = JSON.parse(await fs.readFile(file,'utf8')); }
    catch(e) { if(e.code==='ENOENT') return defaults(); throw invalid(); }
    if (![1,2,3].includes(saved?.version) || !saved.controls || ['chrome','edge','excel','word','other'].some(k=>typeof saved.controls[k]!=='boolean')) throw invalid();
    if (saved.version===1) {
      if (saved.fullAccess!==undefined && typeof saved.fullAccess!=='boolean') throw invalid();
      return {mode:saved.fullAccess===true?'full':'perApp',controls:{...CONTROL_DEFAULTS},appRules:{}};
    }
    if (!['full','perApp'].includes(saved.mode) || typeof saved.controls.explorer!=='boolean' || !saved.appRules || typeof saved.appRules!=='object' || Array.isArray(saved.appRules) || Object.values(saved.appRules).some(v=>typeof v!=='boolean')) throw invalid();
    if(saved.version===2)return {mode:saved.mode,controls:{...CONTROL_DEFAULTS},appRules:Object.fromEntries(Object.keys(saved.appRules).map(k=>[k,false]))};
    return {mode:saved.mode,controls:Object.fromEntries(Object.keys(CONTROL_DEFAULTS).map(k=>[k,saved.controls[k]])),appRules:saved.appRules};
  }
  async function change(revise) {
    if (!file) {memory=revise(await read());return snapshot();}
    const directory=path.dirname(file),release=await acquireLock(directory,'control-settings.lock');
    const temporary=path.join(directory,'control-settings-'+randomUUID()+'.tmp');
    try { await fs.writeFile(temporary,JSON.stringify({version:3,...revise(await read())},null,2)); await fs.rename(temporary,file); }
    finally {await fs.unlink(temporary).catch(()=>{});await release();}
    return snapshot();
  }
  async function snapshot() {const state=await read();return {...state,fullAccess:state.mode==='full',persistenceAvailable:Boolean(file)};}
  async function isAllowed(app) {
    const s=await read();if(s.mode==='full')return true;
    const group=controlGroup(app);
    if(group!=='other')return s.controls[group];
    const keys=typeof app==='string'?[controlKey(app)]:[app?.aumid,app?.id,app?.executablePath].filter(Boolean).map(controlKey);
    const rules=keys.filter(key=>Object.hasOwn(s.appRules,key)).map(key=>s.appRules[key]);
    return rules.includes(false)?false:rules.includes(true)?true:s.controls.other;
  }
  return {
    snapshot, isAllowed, fullAccess:async()=>(await read()).mode==='full',
    async assertAllowed(app) {if(!await isAllowed(app))throw new PolicyError('APP_CONTROL_DISABLED','Control Per App does not allow this application. Enable it in Computer Use (Local) settings or select Allow Full Use Of Computer.');},
    async setMode(mode) {if(!['full','perApp'].includes(mode))throw new PolicyError('invalid_arguments','Choose full or perApp');return change(s=>({...s,mode}));},
    async set(group,enabled) {
      if(typeof enabled!=='boolean'||(group!=='fullAccess'&&!Object.hasOwn(CONTROL_DEFAULTS,group)))throw new PolicyError('invalid_arguments','Choose a valid application control and boolean value');
      return change(s=>group==='fullAccess'?{...s,mode:enabled?'full':'perApp'}:{...s,controls:{...s.controls,[group]:enabled}});
    },
    async setApp(id,enabled) {
      const key=controlKey(id);if(!key||key.length>2048||['__proto__','constructor','prototype'].includes(key)||typeof enabled!=='boolean')throw new PolicyError('invalid_arguments','Choose an application identity and boolean value');
      const group=controlGroup(id);if(group!=='other')return change(s=>({...s,controls:{...s.controls,[group]:enabled}}));
      return change(s=>({...s,appRules:{...s.appRules,[key]:enabled}}));
    },
  };
}
