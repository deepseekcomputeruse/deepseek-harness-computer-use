import fs from 'node:fs/promises';
import path from 'node:path';
import { controlKey } from './control-settings.js';

// Resolve installed executables without launching applications or changing permissions.
export async function knownAppExecutables(env = process.env) {
  const programRoots = [...new Set([env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramW6432].filter(Boolean))];
  const candidates = {
    chrome: [...programRoots.map(root=>path.join(root,'Google','Chrome','Application','chrome.exe')), ...(env.LOCALAPPDATA?[path.join(env.LOCALAPPDATA,'Google','Chrome','Application','chrome.exe')]:[])],
    edge: programRoots.map(root=>path.join(root,'Microsoft','Edge','Application','msedge.exe')),
    excel: programRoots.flatMap(root=>['root/Office16','Office16','Office15'].map(office=>path.join(root,'Microsoft Office',office,'EXCEL.EXE'))),
    word: programRoots.flatMap(root=>['root/Office16','Office16','Office15'].map(office=>path.join(root,'Microsoft Office',office,'WINWORD.EXE'))),
    explorer: env.SystemRoot?[path.join(env.SystemRoot,'explorer.exe')]:[],
  };
  const result = {};
  for(const [group,files] of Object.entries(candidates)) {
    for(const file of files) if(await fs.stat(file).then(s=>s.isFile(),()=>false)){result[group]=file;break;}
  }
  return result;
}
export async function resolveAppIcons(access, apps = [], env = process.env) {
  const known = await knownAppExecutables(env);
  const paths = [...new Set([...Object.values(known), ...apps.map(app=>app.executablePath || (/^[a-z]:\\.*\.exe$/i.test(app.id??'')?app.id:null)).filter(Boolean)])];
  const extracted = await access.applicationIcons(paths);
  const icons = {};
  for(const [group,file] of Object.entries(known))if(extracted[file])icons[group]=extracted[file];
  for(const app of apps) {
    const file=app.executablePath || app.id;
    if(extracted[file])icons[controlKey(app)]=extracted[file];
  }
  return icons;
}
