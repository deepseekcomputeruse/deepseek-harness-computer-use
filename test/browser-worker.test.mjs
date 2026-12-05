import test from 'node:test';
import assert from 'node:assert/strict';

test('MV3 dispatch supplies observations but refuses background navigation and edits',async t=>{
  const previous=globalThis.chrome,calls=[];
  t.after(()=>{if(previous===undefined)delete globalThis.chrome;else globalThis.chrome=previous;});
  const tab={id:7,url:'https://fixture.test/',status:'complete'};
  globalThis.chrome={
    storage:{local:{get:async()=>({})}},
    alarms:{create(){},onAlarm:{addListener(){}}},
    runtime:{onMessage:{addListener(){}},onStartup:{addListener(){}}},
    tabs:{get:async()=>tab,update:async()=>tab,create:async()=>tab,query:async()=>[tab]},
    scripting:{executeScript:async options=>{calls.push(options);return [{result:options.args[0]==='observe'?{pageToken:'next',elements:[]}:{clicked:true}}];}},
  };
  const {dispatch}=await import('../integrations/browser/background.js');
  const observed=await dispatch('observe',{tabId:7});assert.equal(observed.pageToken,'next');
  const prepared=await dispatch('prepare',{tabId:7});assert.equal(prepared.tabId,7);
  const queries=[];globalThis.chrome.tabs.query=async q=>{queries.push(q);return q.lastFocusedWindow?[]:[tab];};
  assert.equal((await dispatch('prepare',{})).tabId,7);assert.equal(queries.at(-1).windowType,'normal');
  globalThis.chrome.tabs.query=async()=>[tab,{...tab,id:8}];
  await assert.rejects(dispatch('prepare',{}),/BROWSER_TAB_REQUIRED.*args.tabId/);
  assert.equal((await dispatch('prepare',{tabId:7})).tabId,7);
  for(const action of ['open','navigate','browse','search','click','fill','select'])await assert.rejects(dispatch(action,{tabId:7,url:'https://fixture.test/'}),/VISIBLE_DESKTOP_REQUIRED/);
  let listener,removed=false;tab.status='loading';
  globalThis.chrome.tabs.onUpdated={addListener:f=>{listener=f;queueMicrotask(()=>{tab.status='complete';tab.url='https://fixture.test/results';f(7,{status:'complete'},tab);});},removeListener:f=>{assert.equal(f,listener);removed=true;}};
  const after=await dispatch('after',{tabId:7,previousUrl:'https://fixture.test/'});assert.equal(after.observation.pageToken,'next');assert.equal(removed,true);
  assert.ok(calls.every(c=>c.world==='ISOLATED'&&c.target.tabId===7));
  tab.url='chrome://extensions';await assert.rejects(dispatch('observe',{tabId:7}),/ordinary HTTP/);
});
