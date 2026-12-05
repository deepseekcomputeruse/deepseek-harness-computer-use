import {AsyncLocalStorage} from 'node:async_hooks';
import {performance} from 'node:perf_hooks';
import fs from 'node:fs';
import path from 'node:path';

// Metadata only: never arguments, URLs, typed text, document content, or keys.
export function createTimings(directory){
  const context=new AsyncLocalStorage(),rows=[];let sequence=0,tail=Promise.resolve();
  const file=directory?path.join(directory,'performance.jsonl'):null;
  function record(row){
    rows.push(row);if(rows.length>1000)rows.shift();
    if(file)tail=tail.then(async()=>{await fs.promises.mkdir(directory,{recursive:true});try{if((await fs.promises.stat(file)).size>2*1024*1024)await fs.promises.rename(file,file+'.previous');}catch(e){if(e.code!=='ENOENT')throw e;}await fs.promises.appendFile(file,JSON.stringify(row)+'\n');}).catch(()=>{});
  }
  async function phase(name,fn){const row=context.getStore();if(!row)return fn();const start=performance.now();try{return await fn();}finally{row.phasesMs[name]=(row.phasesMs[name]??0)+performance.now()-start;}}
  function wrap(definition){return {...definition,async execute(args,exec={}){
    const parent=context.getStore(),start=performance.now(),row={id:++sequence,parentId:parent?.id??null,tool:definition.name,startedAt:Date.now(),phasesMs:{}};
    return context.run(row,async()=>{try{return await definition.execute(args,{...exec,timing:{phase,add}});}catch(e){row.errorCode=e.code??e.name??'Error';throw e;}finally{row.elapsedMs=performance.now()-start;record(row);}});
  }};}
  const add=(name,ms)=>{const row=context.getStore();if(row)row.phasesMs[name]=(row.phasesMs[name]??0)+ms;};
  return {wrap,phase,add,flush:()=>tail,snapshot:()=>({file,records:rows.slice(-50).map(r=>({...r,phasesMs:{...r.phasesMs}})),note:'Elapsed includes approvals and queueing. Child operations are nested; do not sum parent and child totals. Model/provider/Harness gaps are measured separately from session logs.'})};
}
