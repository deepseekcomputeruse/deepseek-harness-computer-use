// Runs in Chrome's isolated world. Only these fixed actions are accepted.
export async function pageAction(action, args = {}) {
  const visible = el => !!el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
  if (!/^https?:$/.test(location.protocol) || [...document.querySelectorAll('input[type=password]')].some(visible) || /(?:^|[/.])(?:login|signin|accounts|auth)(?:[/.?]|$)/i.test(location.href)) throw Error('Authentication and protected pages require manual use');
  const label = el => (el.getAttribute('aria-label') || [...(el.labels ?? [])].map(l=>l.innerText).join(' ') || el.innerText || el.getAttribute('placeholder') || el.getAttribute('title') || '').trim().slice(0,200);
  const descriptor = el => ({tag:el.tagName,type:el.getAttribute('type'),role:el.getAttribute('role'),label:label(el),href:el.tagName==='A'?el.href:null,disabled:!!el.disabled,readOnly:!!el.readOnly});
  const searchField = el => ['INPUT'].includes(el.tagName) && !el.disabled && !el.readOnly
    && ['text','search',null].includes(el.getAttribute('type'))
    && (el.getAttribute('type')==='search'||el.getAttribute('role')==='searchbox'||/\bsearch\b/i.test(label(el)))
    && !/password|payment|credit.card|security.code|\bssn\b/i.test(label(el))
    // Enter may submit the enclosing form. Never batch a search embedded in
    // a larger edit/checkout/contact form, even if its label says Search.
    && ![...(el.form?.querySelectorAll?.('input,textarea,select')??[])].some(other=>other!==el&&visible(other)&&!['hidden','submit','button','reset'].includes(other.getAttribute('type')));
  if(action==='searchPlan') {
    // Wait on DOM changes for a semantic search control, never click a guessed
    // site-specific selector. Ambiguous pages require an explicit target.
    const find=()=>[...document.querySelectorAll('input')].filter(el=>visible(el)&&searchField(el));
    if(!find().length && typeof MutationObserver!=='undefined') await new Promise(resolve=>{
      const observer=new MutationObserver(()=>{if(find().length){observer.disconnect();clearTimeout(timer);resolve();}});
      const timer=setTimeout(()=>{observer.disconnect();resolve();},4000);observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true});
    });
    const candidates=find();
    if(candidates.length!==1)throw Error('SEARCH_TARGET_NOT_UNIQUE: Observe and select one exact search input; no input was sent');
    const observation=await pageAction('observe');
    const node=[...globalThis.__dshObservation.nodes.entries()].find(([,v])=>v.el===candidates[0]);
    if(!node)throw Error('Search input was omitted from observation; select it manually');
    return {observation,pageToken:observation.pageToken,nodeId:node[0]};
  }
  if (action === 'observe') {
    const nodes = new Map(); const token = crypto.randomUUID(); let n = 0;
    const elements = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),textarea,select,[role=button],[role=checkbox]')].filter(visible).slice(0,400).map(el => {
      const id = String(++n), d=descriptor(el); nodes.set(id, {el,signature:JSON.stringify(d)});
      return { nodeId:id,...d,...(searchField(el)?{searchField:true}:{}),...(typeof el.checked==='boolean'?{checked:el.checked}:{}),...(el.tagName==='SELECT'?{options:[...el.options].slice(0,80).map(o=>({value:o.value,label:o.text}))}:{}) };
    });
    globalThis.__dshObservation = { token, nodes, url:location.href, at:Date.now() };
    const main=document.querySelector?.('main,[role=main]');
    const text=main?.innerText || document.body?.innerText || '';
    const summary={headings:[...(document.querySelectorAll('h1,h2')??[])].filter(visible).slice(0,8).map(el=>el.innerText?.trim()).filter(Boolean),searchValues:[...nodes.values()].filter(v=>searchField(v.el)).map(v=>String(v.el.value??'').slice(0,300)),relevantLines:text.split('\n').map(s=>s.trim()).filter(s=>/\b(?:nvme|ssd|pcie|gen\s*[2345])\b|\d\s*TB|^\$\d/i.test(s)).slice(0,45)};
    return { title:document.title, url:location.href, pageToken:token, text:text.slice(0,12000), summary, elements };
  }
  const observation = globalThis.__dshObservation;
  if (!observation || observation.token !== args.pageToken || observation.url !== location.href || Date.now()-observation.at > 30000) throw Error('Observe the page again before interacting');
  const stored=observation.nodes.get(String(args.nodeId)),el=stored?.el;
  if (!el?.isConnected || !visible(el) || el.disabled || el.readOnly || JSON.stringify(descriptor(el))!==stored.signature) throw Error('Element changed; observe again');
  if(action==='resolve'||action==='verifySearch') {
    if(action==='verifySearch') {
      if(!searchField(el)||document.activeElement!==el||el.value!==args.value)throw Error('SEARCH_FOCUS_OR_VALUE_CHANGED: Search field focus/value changed; submission stopped');
      return {verified:true};
    }
    const parent=el.closest?.('form,fieldset,[role=group],section')??el.parentElement;
    const context=(parent?.innerText??'').slice(0,2000),form=el.form??el.closest?.('form');
    const routineFilterReset=/^reset$/i.test(label(el))&&/selected filters\s*:/i.test(context)&&/remove filter/i.test([...(parent?.querySelectorAll?.('[aria-label]')??[])].map(e=>e.getAttribute('aria-label')).join(' '));
    const r=el.getBoundingClientRect?.();
    if(r&&document.elementFromPoint&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth){
      const x=(Math.max(0,r.left)+Math.min(innerWidth,r.right))/2,y=(Math.max(0,r.top)+Math.min(innerHeight,r.bottom))/2,hit=document.elementFromPoint(x,y);
      if(!hit||(hit!==el&&!el.contains(hit)))throw Error('Target is covered by another page element; observe again');
    }
    return {target:descriptor(el),searchField:searchField(el),rect:r?{x:r.left,y:r.top,width:r.width,height:r.height}:null,viewport:{width:globalThis.innerWidth,height:globalThis.innerHeight},options:el.tagName==='SELECT'?[...el.options].map(o=>({value:o.value,label:o.text,disabled:o.disabled})):null,routineFilterReset,submitsForm:(el.tagName==='BUTTON'&&(el.getAttribute('type')??'submit')==='submit'||el.tagName==='INPUT'&&el.getAttribute('type')==='submit')&&!!form,searchForm:form?.getAttribute('role')==='search'||!!form?.querySelector?.('input[type=search]'),formLabel:form?.getAttribute('aria-label')??'',formAction:form?.action??null};
  }
  // Input belongs to the native foreground driver. Never silently mutate a page.
  throw Error('VISIBLE_DESKTOP_REQUIRED: Use the Harness visible desktop input path');
}
