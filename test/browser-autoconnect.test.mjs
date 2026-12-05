import test from 'node:test';
import assert from 'node:assert/strict';

test('automatic pairing uses the native host for the current browser and never stores malformed responses',async t=>{
  const old=globalThis.chrome,agent=Object.getOwnPropertyDescriptor(navigator,'userAgent');
  t.after(()=>{globalThis.chrome=old;if(agent)Object.defineProperty(navigator,'userAgent',agent);else delete navigator.userAgent;});
  let bad=false;const calls=[],saved=[];
  globalThis.chrome={storage:{local:{get:async()=>({autoConnect:false}),set:async v=>saved.push(v)}},alarms:{create(){},onAlarm:{addListener(){}}},runtime:{onMessage:{addListener(){}},onStartup:{addListener(){}},onInstalled:{addListener(){}},sendNativeMessage:async(host,message)=>{calls.push({host,message});return {connection:{kind:bad?'other':message.kind,token:'e'.repeat(64),label:'Browser profile'}};}}};
  const {automaticConnection}=await import('../integrations/browser/background.js');
  for(const [ua,kind] of [['Chrome/150','chrome'],['Chrome/150 Edg/150','edge']]){
    Object.defineProperty(navigator,'userAgent',{configurable:true,value:ua});
    const result=await automaticConnection();assert.equal(result.kind,kind);assert.equal(result.nativePaired,true);
    assert.deepEqual(calls.at(-1),{host:'com.deepseek_harness.computer_use',message:{action:'pair',kind}});
  }
  assert.equal(saved.length,2);bad=true;await assert.rejects(automaticConnection(),/not ready/);assert.equal(saved.length,2);
});
