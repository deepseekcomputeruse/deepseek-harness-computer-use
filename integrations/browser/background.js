import { pageAction } from './page-actions.js';
const endpoint = 'http://127.0.0.1:17341';
let generation = 0, active = false;
export async function automaticConnection(){
  const kind=/Edg\//.test(navigator.userAgent)?'edge':'chrome';
  const response=await chrome.runtime.sendNativeMessage('com.deepseek_harness.computer_use',{action:'pair',kind});
  const c=response?.connection;
  if(!c||c.kind!==kind||!/^[a-f0-9]{64}$/.test(c.token)||typeof c.label!=='string')throw Error('Automatic connection is not ready. Use Set up browser in DeepSeek Harness.');
  const connection={kind,label:c.label,token:c.token,nativePaired:true};
  await chrome.storage.local.set({connection});return connection;
}
async function post(connection, route, body) {
  const r = await fetch(endpoint+route,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+connection.token},body:JSON.stringify(body),signal:AbortSignal.timeout(route==='/poll'?25000:5000)});
  const value=await r.json(); if(!r.ok)throw Object.assign(Error(value.error),{status:r.status}); return value;
}
const httpUrl = value => { const u=new URL(value); if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('Only ordinary HTTP/HTTPS URLs are supported'); return u.href; };
export async function dispatch(action,args) {
  const injectedResult=rows=>{const row=rows?.[0];if(row?.error)throw Error(row.error.message??String(row.error));if(!row||row.result===undefined||row.result===null)throw Error('Page action failed or returned no result; observe before retrying');return row.result;};
  const focus=async tab=>{if(Number.isInteger(tab.windowId)&&chrome.windows?.update)await chrome.windows.update(tab.windowId,{focused:true});};
  const observeAfterNavigation=async(tabId,previousUrl)=>{
    const deadline=Date.now()+8000;
    let tab=await chrome.tabs.get(tabId);
    // Listen for navigation updates instead of repeatedly fetching the tab.
    if((tab.status==='loading'||previousUrl&&tab.url===previousUrl)&&chrome.tabs.onUpdated)await new Promise(resolve=>{
      const done=()=>{chrome.tabs.onUpdated.removeListener(changed);clearTimeout(timer);resolve();};
      const changed=(id,change,current)=>{if(id===tabId&&change.status==='complete'&&(!previousUrl||current.url!==previousUrl))done();};
      const timer=setTimeout(done,Math.max(0,deadline-Date.now()));chrome.tabs.onUpdated.addListener(changed);
      // Close the event-subscription race with one read.
      chrome.tabs.get(tabId).then(t=>{if(t.status!=='loading'&&(!previousUrl||t.url!==previousUrl))done();},done);
    });
    tab=await chrome.tabs.get(tabId);
    if(tab.status==='loading')return {tabId,loading:true,next:'Observe this tab when loading completes; do not repeat navigation'};
    try{const rows=await chrome.scripting.executeScript({target:{tabId},world:'ISOLATED',func:pageAction,args:['observe',{}]});return {tabId,observation:injectedResult(rows)};}
    catch(e){return {tabId,observationUnavailable:e.message,next:'Observe the tab before interacting'};}
  };
  if(action==='tabs') return {tabs:(await chrome.tabs.query({})).map(t=>({id:t.id,windowId:t.windowId,active:t.active,title:t.title,url:t.url}))};
  if(['open','navigate','browse','search','click','fill','select'].includes(action))throw Error('VISIBLE_DESKTOP_REQUIRED: Browser input must use the Harness native desktop driver');
  if(action==='prepare'||action==='after'){
    let tab;
    if(Number.isInteger(args.tabId))tab=await chrome.tabs.get(args.tabId);
    else {
      let rows=await chrome.tabs.query({active:true,...(Number.isInteger(args.windowId)?{windowId:args.windowId}:{lastFocusedWindow:true})});
      // The last-focused browser surface may be DevTools or an extension popup.
      // A single remaining normal active tab is safe to choose; multiple windows
      // require an explicit returned tab id, never an arbitrary fallback.
      if(!rows.length&&!Number.isInteger(args.windowId))rows=await chrome.tabs.query({active:true,windowType:'normal'});
      if(rows.length!==1)throw Error('BROWSER_TAB_REQUIRED: Call computer_use_connections tabs on this same connection, then retry with args.tabId from the desired browser window. Do not target DeepSeek Harness or substitute another browser.');
      tab=rows[0];
    }
    if(action==='after')return observeAfterNavigation(tab.id,args.previousUrl);
    await chrome.tabs.update(tab.id,{active:true});await focus(tab);
    return {tabId:tab.id,windowId:tab.windowId,title:tab.title,url:tab.url};
  }
  if(!Number.isInteger(args.tabId))throw Error('Choose a tabId returned by tabs/open');
  const tab=await chrome.tabs.get(args.tabId); httpUrl(tab.url);
  if(!['observe','resolve','searchPlan','verifySearch'].includes(action))throw Error('Unsupported browser action');
  await chrome.tabs.update(tab.id,{active:true});
  if(!['resolve','verifySearch'].includes(action))await focus(tab);
  const inject=async(which,params)=>{const result=await chrome.scripting.executeScript({target:{tabId:tab.id},world:'ISOLATED',func:pageAction,args:[which,params]});return injectedResult(result);};
  const result=await inject(action,args);
  return result;
}
async function run() {
  if(active)return; active=true; const own=generation;
  try {
    let {connection,autoConnect}=await chrome.storage.local.get(['connection','autoConnect']);
    if(!connection&&autoConnect!==false&&chrome.runtime.sendNativeMessage)connection=await automaticConnection();
    if(!connection)return;
    const stored=await chrome.storage.session.get('clientId');
    const id=stored.clientId || (await post(connection,'/connect',connection)).id;
    await chrome.storage.session.set({clientId:id});
    await chrome.storage.session.remove('lastError');
    while(own===generation) {
      const {command}=await post(connection,'/poll',{clientId:id,waitMs:18000});
      if(command) {
        let value,error;
        try { if(Date.now()>command.expiresAt||own!==generation)throw Error('Stopped or expired'); value=await dispatch(command.action,command.args); }
        catch(e){error=e.message;}
        await post(connection,'/result',{clientId:id,id:command.id,value,error});
      }
    }
  } catch(e) {
    if(e.status===401){const {connection}=await chrome.storage.local.get('connection');if(connection?.nativePaired)await chrome.storage.local.remove('connection');}
    await chrome.storage.session.remove('clientId'); await chrome.storage.session.set({lastError:e.message});
  }
  finally {active=false; if(own!==generation)void run();}
}
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(sender.id!==chrome.runtime.id)return false;
  (async()=>{
    generation++;
    const {connection:old}=await chrome.storage.local.get('connection'); const {clientId}=await chrome.storage.session.get('clientId');
    if(old&&clientId)await post(old,'/disconnect',{clientId}).catch(()=>{});
    await chrome.storage.session.remove('clientId');
    if(message.action==='connect') {
      if(!['chrome','edge'].includes(message.connection?.kind))throw Error('Choose Chrome or Edge');
      const {id}=await post(message.connection,'/connect',message.connection);
      await chrome.storage.local.set({connection:message.connection});
      await chrome.storage.local.set({autoConnect:true});
      await chrome.storage.session.set({clientId:id});
      await chrome.storage.session.remove('lastError');
      if(!active)void run(); return {ok:true};
    }
    if(message.action==='autoConnect') {
      await chrome.storage.local.set({autoConnect:true});
      const connection=await automaticConnection();
      const {id}=await post(connection,'/connect',connection);await chrome.storage.session.set({clientId:id});
      await chrome.storage.session.remove('lastError');if(!active)void run();return {ok:true};
    }
    if(message.action==='disconnect') {await chrome.storage.local.remove('connection');await chrome.storage.local.set({autoConnect:false});return {ok:true};}
    throw Error('Unknown extension message');
  })().then(reply,e=>reply({error:e.message})); return true;
});
chrome.alarms.create('reconnect',{periodInMinutes:0.5});
chrome.alarms.onAlarm.addListener(()=>void run());
chrome.runtime.onStartup.addListener(()=>void run());
chrome.runtime.onInstalled?.addListener(()=>void run());
void run();
