import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createTimings} from '../lib/timing.js';
import {measureSession} from '../lib/session-timing.js';
import {createInteractTool} from '../lib/interact.js';

test('named desktop targeting stops on ambiguity and returns a post-action observation',async()=>{
  const calls=[];let elements=[{index:8,name:'Search',role:'Button'}];
  const tool=createInteractTool(async(name,args)=>{calls.push([name,args]);return name==='get_window_state'?{window:{id:1},accessibility:{tree:'Search results',elements},screenshots:[]}:{clicked:true};});
  const args={window:{id:1},action:'click',target:{name:'Search',role:'Button'}};
  const result=await tool.execute(args,{});assert.equal(result.observation.accessibility.tree,'Search results');assert.deepEqual(calls.map(c=>c[0]),['get_window_state','click','get_window_state']);assert.equal(calls[1][1].element_index,8);
  calls.length=0;elements.push({index:9,name:'Search',role:'Button'});await assert.rejects(tool.execute(args,{}),{code:'TARGET_NOT_UNIQUE'});assert.deepEqual(calls.map(c=>c[0]),['get_window_state']);
});
test('timing metadata records nested stages and errors without retaining arguments or page data',async t=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'dsh-timing-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const timings=createTimings(dir),child=timings.wrap({name:'click',execute:async(_args,exec)=>exec.timing.phase('nativeRpc',async()=>({privateText:'do not record'}))});
  const parent=timings.wrap({name:'interact',execute:async(args,exec)=>child.execute(args,exec)});
  await parent.execute({password:'secret-value',url:'https://private.test/'},{});await timings.flush();
  const text=await fs.readFile(path.join(dir,'performance.jsonl'),'utf8');assert.ok(!/secret-value|private.test|privateText/.test(text));const rows=text.trim().split('\n').map(JSON.parse);assert.equal(rows[0].parentId,rows[1].id);assert.ok(rows[0].phasesMs.nativeRpc>=0);
  await assert.rejects(timings.wrap({name:'failure',execute:async()=>{throw Object.assign(Error('private reason'),{code:'BLOCKED'});}}).execute({},{}));assert.equal(timings.snapshot().records.at(-1).errorCode,'BLOCKED');await timings.flush();
});
test('compound fill refuses to type when the named field failed to gain focus',async()=>{
  const calls=[];
  const tool=createInteractTool(async(name)=>{calls.push(name);return name==='get_window_state'?{window:{id:1},accessibility:{elements:[{index:1,name:'Search',role:'Edit',focused:false}]}}:{};});
  await assert.rejects(tool.execute({window:{id:1},action:'fill',target:{name:'Search'},value:'fixture'},{}),{code:'FOCUS_NOT_VERIFIED'});
  assert.ok(!calls.includes('type_text'));assert.ok(!calls.includes('press_key'));
});
test('session measurements separate approval waits and merge overlapping tool intervals',()=>{
  let seq=0;const e=(type,time,data={})=>({type,time,data:{turn:1,...data},seq:seq++});
  const report=measureSession([e('turn/start',0),e('step/start',1),e('tool/call',100,{callId:'a',name:'click',arguments:'{"element_index":2}'}),e('tool/call',150,{callId:'b',name:'other'}),e('approval/asked',200,{id:'p'}),e('approval/decided',400,{id:'p'}),e('tool/result',500,{message:{toolCallId:'a'}}),e('tool/result',600,{message:{toolCallId:'b'}}),e('turn/end',1000)]).turns[0];
  assert.equal(report.elapsedMs,1000);assert.equal(report.toolWallMs,500);assert.equal(report.outsideToolsMs,500);assert.equal(report.approvalWaitMs,200);assert.equal(report.elementClicks,1);
});
