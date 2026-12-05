// Keep routing handles and useful controls within the Harness output budget.
export function renderBrowserOutput(value){
  const source=value.observation??(value.pageToken?value:null);
  if(!source)return [{type:'text',text:JSON.stringify(value)}];
  const observation={title:source.title,url:source.url,pageToken:source.pageToken,text:String(source.text??'').slice(0,6000),elements:(source.elements??[]).filter(e=>e.label||e.tag==='INPUT'||e.tag==='SELECT').map(e=>({nodeId:e.nodeId,tag:e.tag,label:String(e.label??'').slice(0,160),...(e.type?{type:e.type}:{}),...(e.role?{role:e.role}:{}),...(typeof e.checked==='boolean'?{checked:e.checked}:{}),...(e.options?{options:e.options.slice(0,30)}:{})}))};
  const result={...(value.tabId!==undefined?{tabId:value.tabId}:{}),...(value.inputMode?{inputMode:value.inputMode}:{}),...(value.completion?{completion:value.completion}:{}),...(value.sequence?{sequence:value.sequence}:{}),...(value.searched?{searched:true}:{}),...(value.clicked?{clicked:true}:{}),...(value.filled?{filled:true}:{}),...(value.selected?{selected:true}:{}),observation};
  if(source.summary)observation.summary={headings:source.summary.headings?.slice(0,8),searchValues:source.summary.searchValues?.slice(0,4),relevantLines:source.summary.relevantLines?.slice(0,30).map(s=>String(s).slice(0,350))};
  // Put editable/search controls before menus and unrelated links in compact
  // outputs; keep their retained handles intact for the next physical action.
  const priority=e=>e.tag==='INPUT'||e.tag==='SELECT'||e.tag==='TEXTAREA'?0:e.tag==='BUTTON'?1:2;
  observation.elements.sort((a,b)=>priority(a)-priority(b));
  let text=JSON.stringify(result);
  while(text.length>20000&&observation.elements.length){observation.elements.pop();text=JSON.stringify(result);}
  if(observation.elements.length<(source.elements?.length??0))result.notice='Some page controls were omitted to keep this observation compact. Use desktop accessibility if the required control is absent.';
  return [{type:'text',text:JSON.stringify(result)}];
}
