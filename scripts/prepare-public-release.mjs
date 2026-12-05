// Stage only reviewed project source into the existing public repository clone.
// Never copy a workspace wholesale: artifacts and profile/credential state stay out.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
const stage=path.join(root,'artifacts','public-release','repository');
const downloads=path.join(root,'artifacts','public-release','downloads');
if(!fs.existsSync(path.join(stage,'.git')))throw Error('Clone the public repository before staging');
const files=[];
const blockedSegments=new Set(['node_modules','bin','obj','.build','.git','artifacts']);
const allowed=/\.(?:js|mjs|cs|csproj|swift|plist|json|md|html|xml|svg|css|yml)$/i;
function add(relative){
 const source=path.join(root,relative),stat=fs.lstatSync(source);
 if(!stat.isFile()||stat.isSymbolicLink())throw Error('Not a regular source file: '+relative);
 if(/(?:^|\/)(?:\.env(?:\..*)?|integration-token|grants\.json|control-settings\.json|.*\.(?:key|pem|pfx|p12|crt))$/i.test(relative))throw Error('Private state must not be released: '+relative);
 if(!/\.(?:png|webp)$/i.test(relative)){
  const text=fs.readFileSync(source,'utf8');
  if(/sk-or-v1-[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i.test(text))throw Error('Credential preflight failed: '+relative);
 }
 const dest=path.join(stage,relative);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(source,dest);files.push(relative);
}
function walk(relative){for(const entry of fs.readdirSync(path.join(root,relative),{withFileTypes:true})){
 if(blockedSegments.has(entry.name))continue;
 const next=relative+'/'+entry.name;if(entry.isSymbolicLink())throw Error('Symlinks are not allowed: '+next);
 if(entry.isDirectory())walk(next);else if(allowed.test(entry.name))add(next);
}}
for(const folder of ['lib','native','skills','locale','test','integrations'])walk(folder);
if(fs.existsSync(path.join(root,'.github','workflows')))walk('.github/workflows');
if(fs.existsSync(path.join(root,'docs')))walk('docs');
// Include exactly the required raster assets rather than arbitrary binary files.
for(const file of ['assets/plugin-icon.png','assets/plugin-icon.svg','assets/plugin-icon.webp','assets/cover-whale-girl.png','integrations/browser/icon.png','integrations/browser/icon-128.png','integrations/browser/LICENSE','integrations/browser/NOTICE'])add(file);
for(const entry of fs.readdirSync(path.join(root,'scripts'))){
 if(/\.(?:mjs|cs)$/.test(entry)&&entry!=='evaluate-browser-bridge.mjs')add('scripts/'+entry);
}
for(const file of ['package.json','cordis.patch.yml','LICENSE','NOTICE','README.md','README.en.md','.gitignore'])add(file);
// Preserve the published website; include its generator for reproducible changes.
for(const file of fs.readdirSync(path.join(root,'publishing','github-public'))) {
 const source=path.join(root,'publishing','github-public',file);
 if(fs.statSync(source).isFile()&&file!=='README.md')fs.copyFileSync(source,path.join(stage,file));
}
add('publishing/build-pages.mjs');walk('publishing/github-public');
fs.copyFileSync(path.join(root,'publishing','github-public','.nojekyll'),path.join(stage,'publishing','github-public','.nojekyll'));
fs.copyFileSync(path.join(root,'publishing','github-public','LICENSE'),path.join(stage,'publishing','github-public','LICENSE'));
fs.copyFileSync(path.join(root,'publishing','github-public','NOTICE'),path.join(stage,'publishing','github-public','NOTICE'));
if(process.argv.includes('--source-only')){console.log(JSON.stringify({stage,sourceFiles:files.length}));process.exit(0);}
fs.mkdirSync(downloads,{recursive:true});
const sourceZip=path.join(downloads,'deepseek-harness-computer-use-source-0.1.0.zip');
const entries=fs.readdirSync(stage).filter(f=>!blockedSegments.has(f));
execFileSync('tar.exe',['-a','-cf',sourceZip,'--exclude=bin','--exclude=obj','--exclude=.build','-C',stage,...entries],{windowsHide:true});
const listed=execFileSync('tar.exe',['-tf',sourceZip],{encoding:'utf8',windowsHide:true}).trim().split(/\r?\n/);
if(listed.some(p=>/(?:^|\/)(?:\.git|node_modules|artifacts|bin|obj|\.build)(?:\/|$)|\.(?:exe|dll|pfx|pem|key|p12)$/i.test(p)))throw Error('Unwanted source archive entry');
fs.writeFileSync(path.join(downloads,'source-report.json'),JSON.stringify({sourceZip,sourceFiles:files.length,archiveEntries:listed.length,sha256:createHash('sha256').update(fs.readFileSync(sourceZip)).digest('hex')},null,2));
console.log(JSON.stringify({stage,downloads,sourceFiles:files.length,archiveEntries:listed.length}));
