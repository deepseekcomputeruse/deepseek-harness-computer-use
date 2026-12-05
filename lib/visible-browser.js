import {PolicyError} from './safety.js';
import {controlGroup} from './control-settings.js';
import {selectionModifier} from './platform.js';

const fail=(code,message)=>{throw new PolicyError(code,message);};
const titleMatches=(native,title)=>!!title&&(native===title||native.startsWith(title+' - ')||native.startsWith(title)&&/^ and \d+ more pages? - /.test(native.slice(title.length)));
const norm=v=>String(v??'').normalize('NFC').trim().toLowerCase();
export function browserWindow(windows,kind,title){
  const matches=windows.filter(w=>controlGroup(w.app)===kind&&titleMatches(norm(w.title),norm(title)));
  if(matches.length!==1)fail('BROWSER_WINDOW_NOT_UNIQUE','Cannot uniquely bind this paired browser tab to a desktop window. Select the correct window using the desktop tools; no background input was performed.');
  return matches[0];
}
export function pagePoint(plan,state,title){
  const docs=(state.accessibility?.elements??[]).filter(e=>/^document$/i.test(e.role)&&norm(e.name)===norm(title)&&e.width>0&&e.height>0);
  const depth=Math.min(...docs.map(e=>e.depth??0)),root=docs.filter(e=>(e.depth??0)===depth);
  if(root.length!==1)fail('BROWSER_GEOMETRY_UNAVAILABLE','The page viewport cannot be verified in desktop accessibility; use desktop controls.');
  const doc=root[0],v=plan.viewport,r=plan.rect;
  if(!v||!r||![v.width,v.height,r.x,r.y,r.width,r.height].every(Number.isFinite)||v.width<=0||v.height<=0||r.width<=0||r.height<=0)fail('BROWSER_GEOMETRY_UNAVAILABLE','The browser did not return valid target geometry');
  const sx=doc.width/v.width,sy=doc.height/v.height;
  if(Math.abs(sx-sy)>Math.max(sx,sy)*0.05)fail('BROWSER_GEOMETRY_UNAVAILABLE','Page viewport scale does not match the desktop observation');
  const offscreen=r.y+r.height<=2||r.y>=v.height-2||r.x+r.width<=2||r.x>=v.width-2;
  const x=doc.x+Math.max(2,Math.min(v.width-2,(Math.max(0,r.x)+Math.min(v.width,r.x+r.width))/2))*sx;
  const y=doc.y+Math.max(2,Math.min(v.height-2,(Math.max(0,r.y)+Math.min(v.height,r.y+r.height))/2))*sy;
  return {x,y,offscreen,doc};
}
function relativePoint(state,x,y){
  const b=state.clientBounds;
  if(!b||!(b.width>0&&b.height>0)||x<b.x||y<b.y||x>=b.x+b.width||y>=b.y+b.height)fail('BROWSER_GEOMETRY_UNAVAILABLE','Target is outside the observed browser client area');
  return {relative:true,x:Math.min(999,Math.round((x-b.x)*1000/b.width)),y:Math.min(999,Math.round((y-b.y)*1000/b.height))};
}
export function createVisibleBrowser(execute,{platform=process.platform}={}){
  const modifier=selectionModifier(platform);
  let tail=Promise.resolve();
  return input=>{
    const run=()=>perform(input);const result=tail.then(run,run);tail=result.catch(()=>{});return result;
  };
  async function perform({input,client,command,exec}){
    const args={...input.args},go=async(name,params)=>{exec.signal?.throwIfAborted();const r=await execute(name,params,exec);exec.signal?.throwIfAborted();return r;};
    if(['open','navigate'].includes(input.action)){
      // Users commonly specify www.example.com. Normalize an ordinary hostname
      // to HTTPS; never reinterpret an explicit scheme, credential or command.
      if(/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(args.url??''))args.url='https://'+args.url;
      let url;try{url=new URL(args.url);}catch{}
      if(!url||!['http:','https:'].includes(url.protocol)||url.username||url.password)fail('invalid_arguments','Use an ordinary HTTP/HTTPS URL');
    }
    const prepared=await command('prepare',Number.isInteger(args.tabId)?{tabId:args.tabId}:{});
    const listed=await go('list_windows',{}),window=browserWindow(listed.windows??listed,client.kind,prepared.title);
    await go('activate_window',{window});
    // Navigation only needs browser chrome. Traversing hundreds of product
    // cards on the old tab wastes the native RPC budget before Ctrl+T.
    const observe=()=>go('get_window_state',{window,include_text:true,include_screenshot:false,details:false,maxElements:['open','navigate'].includes(input.action)?120:input.action==='search'?250:800});
    let state,plan,point;
    if(['open','navigate'].includes(input.action)){
      state=await observe();
      if(input.action==='open'){await go('press_key',{window,key:modifier+'+t'});state=await observe();}
      const elements=state.accessibility?.elements??[];
      // Recent Chrome exposes its toolbar Search icon as a Document too. Only
      // the RootWebArea is the page boundary; that icon precedes the omnibox.
      let firstDoc=elements.findIndex(e=>/^document$/i.test(e.role)&&e.automationId==='RootWebArea');
      if(firstDoc<0){
        const depth=Math.min(...elements.filter(e=>/^document$/i.test(e.role)).map(e=>e.depth??0));
        firstDoc=elements.findIndex(e=>/^document$/i.test(e.role)&&(e.depth??0)===depth);
      }
      const toolbar=firstDoc<0?elements:elements.slice(0,firstDoc);
      const bars=toolbar.filter(e=>/^edit$/i.test(e.role)&&/^address and search bar$/i.test(e.name));
      if(bars.length!==1)fail('ADDRESS_BAR_UNAVAILABLE','Cannot uniquely identify the browser address bar; no URL was typed');
      await go('click',{window,element_index:bars[0].index});
      state=await observe();
      if(!(state.accessibility?.elements??[]).some(e=>e.focused&&/^edit$/i.test(e.role)&&/^address and search bar$/i.test(e.name)))fail('FOCUS_NOT_VERIFIED','Address bar did not gain focus; no URL was typed');
      await go('press_key',{window,key:modifier+'+a'});await go('type_text',{window,text:args.url});await go('press_key',{window,key:'Return'});
    }else{
      // Resolve again after any action approval and after activating the chosen tab.
      for(let attempt=0;attempt<4;attempt++){
        plan=await command('resolve',args);state=await observe();
        if(!titleMatches(norm(state.window.title),norm(prepared.title)))fail('WINDOW_CHANGED','The selected browser page changed before input');
        point=pagePoint(plan,state,prepared.title);
        if(!point.offscreen)break;
        if(attempt===3)fail('TARGET_OFFSCREEN','Target still needs scrolling; use visible desktop scroll and observe again');
        const doc=point.doc,anchor=relativePoint(state,doc.x+doc.width/2,doc.y+doc.height/2);
        await go('scroll',{window,...anchor,scrollY:plan.rect.y<0?-4:4,scrollX:0});
      }
      let optionIndex;
      if(['fill','search'].includes(input.action)&&(!['INPUT','TEXTAREA'].includes(plan.target.tag)||!['text','search','email','url','tel',null].includes(plan.target.type)))fail('invalid_arguments','Only ordinary text fields can be filled');
      if(input.action==='search'&&!plan.searchField)fail('SEARCH_TARGET_NOT_VERIFIED','Only a semantically identified search input may submit through search');
      if(input.action==='select'){
        optionIndex=(plan.options??[]).filter(o=>!o.disabled).findIndex(o=>o.value===args.value);
        if(plan.target.tag!=='SELECT'||optionIndex<0||optionIndex>200)fail('invalid_arguments','Choose a returned enabled select option');
      }
      // The outer integration gate already approved the retained DOM descriptor.
      // Native input uses its verified viewport point, with foreground/owner proof.
      await go('click',{window,...relativePoint(state,point.x,point.y)});
      if(['fill','search','select'].includes(input.action)){
        state=await observe();
        const inside=e=>e.name===plan.target.label||point.x>=e.x&&point.y>=e.y&&point.x<e.x+e.width&&point.y<e.y+e.height;
        const focus=(state.accessibility?.elements??[]).find(e=>e.focused&&/^(edit|combobox)$/i.test(e.role)&&inside(e));
        if(['fill','search'].includes(input.action)){
          if(!focus)fail('FOCUS_NOT_VERIFIED','The requested field did not gain focus; no text was entered');
          await go('press_key',{window,key:modifier+'+a'});await go('type_text',{window,text:args.value});
          if(input.action==='search'){
            // DOM is read-only: confirm actual focus and typed value before the
            // normal native keyboard guard sends Enter (no DOM submit fallback).
            await command('verifySearch',args);
            await go('press_key',{window,key:'Return'});
          }
        }else{
          // Opening an HTML select transfers focus to its native popup/list item.
          // Verify the clicked combo still exists; native key input proves owner/focus.
          if(!(state.accessibility?.elements??[]).some(e=>/^combobox$/i.test(e.role)&&inside(e)))fail('FOCUS_NOT_VERIFIED','The requested select control changed; no option keys were sent');
          await go('press_key',{window,key:'Home'});for(let i=0;i<optionIndex;i++)await go('press_key',{window,key:'Down'});await go('press_key',{window,key:'Return'});
        }
      }
    }
    const after=await command('after',{windowId:prepared.windowId,...(['open','navigate','search'].includes(input.action)?{previousUrl:prepared.url}:{})});
    return {...after,inputMode:'visible-desktop',...(input.action==='search'?{searched:true,completion:{queryEntered:true,submitted:true,navigationChanged:!!after.observation&&after.observation.url!==prepared.url,specificationsVerified:false}}:input.action==='click'?{clicked:true}:input.action==='fill'?{filled:true}:input.action==='select'?{selected:true}:{})};
  }
}
