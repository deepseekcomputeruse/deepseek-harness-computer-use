import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveConfig} from '../lib/config.js';
import {isRoutineFilterReset,needsActionApproval} from '../lib/safety.js';
import {buildTools} from '../lib/tools.js';
import {createControlSettings} from '../lib/control-settings.js';

const window={id:1,app:{id:'chrome.exe',name:'chrome'},title:'nvme ssd 2tb pcie 3 | Newegg.com - Google Chrome'};
// Structure and accessible names from the user's recorded Selected filters group.
const elements=[
  {index:159,role:'Group',name:'',depth:4},
  {index:160,role:'Text',name:'Selected filters:',depth:5},
  {index:161,role:'Group',name:'',depth:5},
  {index:162,role:'Text',name:'4TB to 7.9TB',depth:6},
  {index:163,role:'Button',name:'Remove filter 4TB to 7.9TB',depth:6},
  {index:164,role:'Group',name:'',depth:5},
  {index:165,role:'Text',name:'2.5"',depth:6},
  {index:166,role:'Button',name:'Remove filter 2.5"',depth:6},
  {index:167,role:'Button',name:'RESET',depth:5},
  {index:168,role:'Hyperlink',name:'Product',depth:4},
];
test('filter RESET is routine only within an observed browser selected-filters group',()=>{
  assert.equal(isRoutineFilterReset(window,{elements},167),true);
  assert.equal(isRoutineFilterReset({...window,app:{id:'msedge.exe'}},{elements},167),true);
  assert.equal(isRoutineFilterReset({...window,app:{id:'settings.exe'}},{elements},167),false);
  assert.equal(isRoutineFilterReset(window,{elements:elements.map(e=>({...e,depth:undefined}))},167),false);
  assert.equal(isRoutineFilterReset(window,{elements},999),false);
  for(const name of ['Reset password','Reset account','Factory reset','RESET and buy']){
    assert.equal(isRoutineFilterReset(window,{elements:elements.map(e=>e.index===167?{...e,name}:e)},167),false);
  }
  // A filter heading elsewhere on the page cannot exempt a different RESET.
  assert.equal(isRoutineFilterReset(window,{elements:[...elements,{index:169,role:'Group',depth:4},{index:170,role:'Button',name:'RESET',depth:5}]},170),false);
  assert.equal(isRoutineFilterReset(window,{elements:elements.filter(e=>!e.name.startsWith('Remove filter'))},167),false);
});

test('routine filter exception preserves custom patterns, ambiguous resets and sensitive actions in Full mode',async()=>{
  const controls=createControlSettings({});await controls.setMode('full');
  const config=resolveConfig();
  assert.equal(await needsActionApproval(config,controls,{toolName:'click',label:'RESET Button',routineFilterReset:true}),false);
  for(const label of ['RESET Button','Reset password Button','Delete account Button','Buy Button','Pay Button']){
    assert.equal(await needsActionApproval(config,controls,{toolName:'click',label}),true,label);
  }
  assert.equal(await needsActionApproval(resolveConfig({riskyPattern:'reset'}),controls,{toolName:'click',label:'RESET Button',routineFilterReset:true}),true);
});

test('desktop click gate passes selected-filter context but still asks on a password reset',async()=>{
  const controls=createControlSettings({});await controls.setMode('full');
  let asks=0,clicks=0,current=elements;
  const access={refresh:async()=>{},bind:(_a,e)=>({signal:e.signal,release(){}}),ensure:async()=>{},isRedacted:()=>false};
  const tools=buildTools(resolveConfig({settleMs:0}),{controls,access,ctx:{approval:{request:async()=>{asks++;return 'allowed-once';}}},request:async name=>{
    if(name==='get_window')return {window};
    if(name==='get_window_state')return {window,accessibility:{tree:'fixture',elements:current},screenshots:[]};
    if(name==='click')clicks++;
    return {};
  }});
  const run=(name,args)=>tools.find(t=>t.name===name).execute(args,{});
  await run('get_window_state',{window:{id:1},include_text:true,include_screenshot:false});
  await run('click',{window:{id:1},element_index:167});
  assert.equal(clicks,1);assert.equal(asks,0);
  current=elements.map(e=>e.index===167?{...e,name:'Reset password'}:e);
  await run('get_window_state',{window:{id:1},include_text:true,include_screenshot:false});
  await run('click',{window:{id:1},element_index:167});
  assert.equal(clicks,2);assert.equal(asks,1);
});
