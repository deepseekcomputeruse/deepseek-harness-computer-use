import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisibleBrowser,browserWindow,pagePoint} from '../lib/visible-browser.js';

const win={id:1,title:'Fixture - Google Chrome',app:{id:'chrome.exe'},bounds:{x:-100,y:20,width:1250,height:900}};
function fixture(platform=process.platform){
  const calls=[],commands=[];let focused=true,wrongTitle=false,focusName="Search products";
  const plan={target:{label:'Search products',tag:'INPUT',type:'search'},viewport:{width:1000,height:600},rect:{x:100,y:100,width:200,height:40}};
  const state=()=>({window:{...win,title:wrongTitle?'Other - Google Chrome':win.title},clientBounds:{x:-100,y:20,width:1250,height:900},accessibility:{elements:[{index:1,role:'Edit',name:'Address and search bar',focused:focused&&focusName==='Address and search bar',x:0,y:50,width:700,height:30},{index:2,role:'Document',name:'Fixture',depth:5,x:-100,y:150,width:1250,height:750},{index:3,role:'Edit',name:'Search products',focused:focused&&focusName==='Search products',x:25,y:275,width:250,height:50}]}});
  const native=async(name,args)=>{calls.push({name,args});if(name==='click')focusName=args.element_index===1?'Address and search bar':'Search products';if(name==='list_windows')return {windows:[win]};if(name==='get_window_state')return state();return {typed:5};};
  const command=async(action,args)=>{commands.push({action,args});if(action==='prepare')return {title:'Fixture',tabId:7,windowId:10};if(action==='resolve')return plan;if(action==='after')return {tabId:7,observation:{title:'Fixture',pageToken:'next'}};throw Error('Unexpected browser mutation '+action);};
  const run=createVisibleBrowser(native,{platform});
  return {calls,commands,plan,state,command,run:(action,args={},exec={})=>run({input:{action,args},client:{kind:'chrome'},command,exec}),setFocused:v=>focused=v,setWrongTitle:v=>wrongTitle=v};
}

test('Mac visible navigation uses Command shortcuts and the same real click/type path',async()=>{
  const r=fixture('darwin');await r.run('open',{url:'https://fixture.test/'});
  assert.deepEqual(r.calls.filter(c=>c.name==='press_key').map(c=>c.args.key),['Command+t','Command+a','Return']);
  assert.equal(r.calls.filter(c=>c.name==='click').length,1);
  assert.equal(r.calls.filter(c=>c.name==='type_text').length,1);
  assert.deepEqual(r.commands.map(c=>c.action),['prepare','after']);
});
test('visible open clicks the address bar and types URL through native input, never browser navigation APIs',async()=>{
  const r=fixture(),result=await r.run('open',{url:'https://fixture.test/'});
  assert.equal(result.inputMode,'visible-desktop');assert.deepEqual(r.calls.map(c=>c.name),['list_windows','activate_window','get_window_state','press_key','get_window_state','click','get_window_state','press_key','type_text','press_key']);
  assert.equal(r.calls.find(c=>c.name==='type_text').args.text,'https://fixture.test/');assert.deepEqual(r.commands.map(c=>c.action),['prepare','after']);
  assert.ok(r.calls.filter(c=>c.name==='get_window_state').every(c=>c.args.maxElements===120));
});
test('ordinary scheme-less hostnames become HTTPS while unsafe URL schemes remain blocked',async()=>{
  const r=fixture();await r.run('open',{url:'www.newegg.com'});assert.equal(r.calls.find(c=>c.name==='type_text').args.text,'https://www.newegg.com');
  for(const url of ['javascript:alert(1)','file:///C:/test','https://user:pass@example.com','user@example.com'])await assert.rejects(r.run('open',{url}),{code:'invalid_arguments'});
});
test('Chrome toolbar Search icon document does not hide the real address bar or admit a page field',async()=>{
  const r=fixture(),calls=[];
  const run=createVisibleBrowser(async(name,args)=>{
    calls.push({name,args});if(name==='list_windows')return {windows:[win]};
    if(name==='get_window_state'){
      const s=r.state();s.accessibility.elements[0].focused=true;s.accessibility.elements[1].automationId='RootWebArea';
      s.accessibility.elements.unshift({role:'Document',name:'Search icon',automationId:'view_1011'});
      s.accessibility.elements.push({index:99,role:'Edit',name:'Address and search bar',focused:false});return s;
    }return {};
  });
  await run({input:{action:'open',args:{url:'https://fixture.test/'}},client:{kind:'chrome'},command:r.command,exec:{}});
  assert.equal(calls.find(c=>c.name==='click').args.element_index,1);assert.equal(calls.filter(c=>c.name==='type_text').length,1);
});
test('lean native snapshots identify the page boundary by depth without enumerating supported patterns',async()=>{
  const r=fixture(),run=createVisibleBrowser(async(name,args)=>{
    if(name==='list_windows')return {windows:[win]};if(name==='get_window_state'){
      assert.equal(args.details,false);const s=r.state();s.accessibility.elements[0].focused=true;s.accessibility.elements[1].depth=4;
      s.accessibility.elements.unshift({role:'Document',name:'Search icon',depth:7});return s;
    }return {};
  });
  await run({input:{action:'open',args:{url:'https://fixture.test/'}},client:{kind:'chrome'},command:r.command,exec:{}});
});
test('visible fill targets the page control, verifies focus and uses real typing',async()=>{
  const r=fixture();const result=await r.run('fill',{tabId:7,pageToken:'p',nodeId:'1',value:'SSD'});
  assert.equal(result.filled,true);assert.equal(r.calls.find(c=>c.name==='click').args.relative,true);
  assert.equal(r.calls.find(c=>c.name==='type_text').args.text,'SSD');assert.deepEqual(r.commands.map(c=>c.action),['prepare','resolve','after']);
});
test('lost focus and cancellation stop before typing with no DOM fallback',async()=>{
  const r=fixture();r.setFocused(false);await assert.rejects(r.run('fill',{value:'SSD'}),{code:'FOCUS_NOT_VERIFIED'});assert.ok(!r.calls.some(c=>c.name==='type_text'));assert.ok(!r.commands.some(c=>c.action==='fill'));
  const controller=new AbortController(),cancelled=createVisibleBrowser(async(name)=>{if(name==='list_windows')return {windows:[win]};controller.abort(Object.assign(Error('Esc'),{code:'turn_stopped'}));return {};});
  await assert.rejects(cancelled({input:{action:'open',args:{url:'https://fixture.test/'}},client:{kind:'chrome'},command:r.command,exec:{signal:controller.signal}}),{code:'turn_stopped'});
});
test('viewport mapping handles scaling and negative monitor coordinates and refuses mismatches',()=>{
  const r=fixture(),point=pagePoint(r.plan,r.state(),'Fixture');assert.equal(point.x,150);assert.equal(point.y,300);
  assert.throws(()=>pagePoint({...r.plan,viewport:{width:300,height:600}},r.state(),'Fixture'),{code:'BROWSER_GEOMETRY_UNAVAILABLE'});
  assert.throws(()=>browserWindow([win,{...win,id:2}],'chrome','Fixture'),{code:'BROWSER_WINDOW_NOT_UNIQUE'});
  assert.throws(()=>browserWindow([{...win,app:{id:'msedge.exe'}}],'chrome','Fixture'),{code:'BROWSER_WINDOW_NOT_UNIQUE'});
  assert.equal(browserWindow([{...win,title:'Fixture and 1 more page - Profile 1 - Microsoft Edge',app:{id:'msedge.exe'}}],'edge','Fixture').id,1);
});
test('a changed native page is rejected before clicking',async()=>{
  const r=fixture();r.setWrongTitle(true);await assert.rejects(r.run('click',{tabId:7,pageToken:'p',nodeId:'1'}),{code:'WINDOW_CHANGED'});assert.ok(!r.calls.some(c=>c.name==='click'));
});
test('visible select uses popup navigation without requiring text-field focus',async()=>{
  const r=fixture(),calls=[];r.plan.target={label:'Search products',tag:'SELECT',type:null};r.plan.options=[{value:'any'},{value:'pcie3'}];
  const run=createVisibleBrowser(async(name,args)=>{calls.push({name,args});if(name==='list_windows')return {windows:[win]};if(name==='get_window_state'){const state=r.state();state.accessibility.elements[2].role='ComboBox';state.accessibility.elements[2].focused=false;return state;}return {};});
  const result=await run({input:{action:'select',args:{value:'pcie3'}},client:{kind:'chrome'},command:r.command,exec:{}});
  assert.equal(result.selected,true);assert.deepEqual(calls.filter(c=>c.name==='press_key').map(c=>c.args.key),['Home','Down','Return']);assert.ok(!calls.some(c=>c.name==='type_text'));
});
