import { assertArguments, compileParameters } from './parameters.js';
import { assertTurnOpen, assertAppAllowed, needsActionApproval, requestApproval, PolicyError, turnTokenOf } from './safety.js';
import {renderBrowserOutput} from './browser-output.js';

export const INTEGRATION_ACTIONS = {
  chrome: ['tabs', 'open', 'navigate', 'browse', 'search', 'observe', 'click', 'fill', 'select'],
  edge: ['tabs', 'open', 'navigate', 'browse', 'search', 'observe', 'click', 'fill', 'select'],
  excel: ['worksheets', 'readRange', 'writeRange'],
  word: ['readDocument', 'insertText'],
};
export function buildIntegrationTools(config, { ctx, hub, access, controls, scopeSignal, request, draining, visibleBrowser }) {
  const parameters = compileParameters({
    connectionId: { type: 'string', description: 'Connection id from computer_use_connections; choose the requested browser profile or Office document.' },
    action: { type: 'string', required: true, enum: ['connections', ...new Set(Object.values(INTEGRATION_ACTIONS).flat())] },
    args: { type: 'object', additionalProperties: false, properties:{tabId:{type:'integer'},url:{type:'string'},pageToken:{type:'string',description:'Copy exactly from observation.pageToken. Required for browser edits.'},nodeId:{type:'string',description:'Copy exactly from observation.elements[].nodeId. Not element_index, name, role or coordinates.'},value:{type:'string'},observeAfter:{type:'boolean'},sheet:{type:'string'},address:{type:'string'},values:{type:'array',items:{type:'array',items:{}}},text:{type:'string'},location:{type:'string',enum:['Start','End']}},description:'Browser edits example: {tabId:123,pageToken:"returned-token",nodeId:"1",value:"search words"}. Open/navigate needs url. Observe needs tabId. Edits return a fresh observation automatically. Excel uses sheet/address/values; Word uses text/location.' },
  });
  const tools=[{
    name: config.toolPrefix + 'computer_use_connections',
    description: 'Preferred visible browser workflow: list connections, choose the requested browser kind, then action browse with args {url,value} to open the website, physically click/type its address and search field, submit the search, and return results in one guarded sequence. Search an already-open tab with action search and args {tabId,value}. These actions identify a unique semantic search field; ambiguity stops. Extension observation only; all input uses the real desktop cursor/keyboard. Use returned completion evidence and stop after fulfilling the request. If Chrome is absent launch Chrome then refresh connections, never substitute Edge. Observe before retrying any uncertain input. Office uses its connected task pane.',
    parameters, isConcurrencySafe: () => false,
    output: { schema: { type:'object', additionalProperties:true }, render: (_a,v) => renderBrowserOutput(v) },
    async execute(input, exec = {}) {
      assertArguments(parameters, input);
      if (draining()) throw new PolicyError('PROVIDER_SHUTTING_DOWN', 'Provider is shutting down');
      assertTurnOpen(exec);
      const signal = scopeSignal(exec); signal.throwIfAborted();
      if (input.action === 'connections') return hub.status();
      const client = hub.status().connections.find(c => c.id === input.connectionId);
      if (!client || !INTEGRATION_ACTIONS[client.kind].includes(input.action)) throw new PolicyError('invalid_arguments', 'Select a connected application and supported action');
      if(['browse','search'].includes(input.action)&&!(typeof input.args?.value==='string'&&input.args.value.trim()))throw new PolicyError('invalid_arguments','browse/search requires args.value containing the search query');
      if(input.action==='browse'){
        if(!input.args?.url)throw new PolicyError('invalid_arguments','browse requires args.url and args.value');
        // A bounded sequence of the same separately guarded operations. Each
        // stage rechecks app controls, cancellation, redaction and approvals.
        const opened=await tools[0].execute({...input,action:'open'},exec);
        if(opened.loading||!opened.observation)return {...opened,next:'Navigation is incomplete. Observe this tab before searching; do not repeat browse.'};
        const result=await tools[0].execute({...input,action:'search',args:{tabId:opened.tabId,value:input.args.value}},exec);
        return {...result,sequence:['open','search']};
      }
      const app = { id: {chrome:'chrome.exe',edge:'msedge.exe',excel:'excel.exe',word:'winword.exe'}[client.kind], name:client.kind };
      if (!await controls.fullAccess()) assertAppAllowed(config, app);
      await controls.assertAllowed(app);
      if(['chrome','edge'].includes(client.kind)&&['click','fill','select'].includes(input.action)){
        const a=input.args??{};
        if(!Number.isInteger(a.tabId)||typeof a.pageToken!=='string'||!a.pageToken||typeof a.nodeId!=='string'||!a.nodeId)throw new PolicyError('invalid_arguments','Browser edits require args {tabId, pageToken, nodeId} copied from the returned observation. For fill/select also provide value. Do not pass element/name/coordinates.');
        if(['fill','select'].includes(input.action)&&typeof a.value!=='string')throw new PolicyError('invalid_arguments','Fill/select requires args.value');
      }
      await access.refresh(); const binding = access.bind(app, { ...exec, signal });
      const controller = new AbortController(); const activeSignal = AbortSignal.any([binding.signal, controller.signal]);
      let heartbeat;
      try {
        await access.ensure(app, { ...exec, signal: activeSignal });
        if (access.isRedacted(app)) throw new PolicyError('APP_REDACTED', 'This application is redacted');
        const mutation = ['open','navigate','search','click','fill','select','writeRange','insertText'].includes(input.action);
        const opts = { session:exec.agent?.session, turnToken:turnTokenOf(exec), signal:activeSignal };
        const show = () => request('overlay_show', { ttlMs:1500, text:'DeepSeek is using your computer', hint:'Esc to stop' }, opts);
        await show();
        let renewing = false;
        heartbeat = setInterval(() => { if (renewing) return; renewing = true; show().catch(e => controller.abort(e)).finally(() => { renewing = false; }); }, 500); heartbeat.unref();
        const command=async(action,args)=>{activeSignal.throwIfAborted();await controls.assertAllowed(app);const run=()=>hub.command(client.id,action,args,activeSignal);const value=exec.timing?.phase?await exec.timing.phase('browserTransport',run):await run();activeSignal.throwIfAborted();await controls.assertAllowed(app);return value;};
        if(input.action==='search'){
          if(!Number.isInteger(input.args?.tabId))throw new PolicyError('invalid_arguments','search requires args.tabId from tabs/open');
          const planned=await command('searchPlan',{tabId:input.args.tabId});
          input={...input,args:{...input.args,pageToken:planned.pageToken,nodeId:planned.nodeId}};
        }
        let needs=['writeRange','insertText'].includes(input.action),label='';
        if(['chrome','edge'].includes(client.kind)&&['click','fill','select','search'].includes(input.action)){
          // Resolve using the installed extension's retained observation, never a
          // model-supplied label. The extension revalidates the target at execution.
          const plan=await command('resolve',input.args??{}),target=plan?.target;
          if(!target||typeof target.label!=='string'||typeof target.tag!=='string')throw new PolicyError('TARGET_UNAVAILABLE','Observe the page again; no valid target descriptor');
          if(input.action==='search'&&!plan.searchField)throw new PolicyError('SEARCH_TARGET_NOT_VERIFIED','The selected control is not a search input');
          label=target.label+' '+(target.tag==='BUTTON'?'Button':target.tag);
          if(target.href){let url;try{url=new URL(target.href);}catch{}if(!url||!['https:','http:'].includes(url.protocol)||url.username||url.password)throw new PolicyError('hard_denied','Only ordinary HTTP/HTTPS links can be followed');}
          needs=!!(input.action==='click'&&plan.submitsForm&&!plan.searchForm)
            || /password|one.time.code|credit.card|card.number|security.code|payment|social.security|\bssn\b/i.test(label+' '+(plan.formLabel??''))
            || await needsActionApproval(config,controls,{toolName:'click',app:app.id,label,routineFilterReset:plan.routineFilterReset===true});
        }else needs ||= await needsActionApproval(config,controls,{toolName:input.action==='open'?'launch_app':input.action,app:app.id,label:''});
        if(mutation&&needs)await requestApproval(ctx,{...exec,signal:activeSignal},{toolName:'computer_use_connections',reason:input.action+' in '+client.kind+' connection “'+client.label+'”'+(label?' on “'+label+'”':'')});
        if(config.dryRun&&mutation)return {dryRun:true,action:input.action};
        // Recheck persisted controls after any permission question.
        await controls.assertAllowed(app); activeSignal.throwIfAborted();
        let result;
        if(['chrome','edge'].includes(client.kind)&&mutation){
          if(!visibleBrowser)throw new PolicyError('VISIBLE_BROWSER_UNAVAILABLE','The visible desktop browser driver is unavailable; background input is disabled');
          result=await visibleBrowser({input,client,command,exec:{...exec,signal:activeSignal}});
        }else result=await command(input.action,input.args??{});
        activeSignal.throwIfAborted();await controls.assertAllowed(app);
        return result;
      } finally { clearInterval(heartbeat); binding.release(); }
    },
  }];
  const browseParameters={type:'object',required:['connectionId','url','query'],properties:{connectionId:{type:'string',description:'Connected Chrome/Edge profile id'},url:{type:'string',description:'Full HTTP/HTTPS website URL, e.g. https://www.newegg.com'},query:{type:'string',description:'Actual product/search words, e.g. 2TB NVMe SSD PCIe 3.0. Not the website address.'}},additionalProperties:false};
  tools.push({name:config.toolPrefix+'computer_use_browse',description:'Preferred tool for a request to open a website and search it visibly. Give connectionId, full url, and query as separate required fields. Runs guarded physical address-bar click/type/navigation then page search click/type/Enter, returning results. Never uses background DOM input. Stops on ambiguity, cancellation, app denial or sensitive-page handoff.',parameters:browseParameters,isConcurrencySafe:()=>false,output:tools[0].output,execute:async(input,exec)=>{assertArguments(browseParameters,input);return tools[0].execute({action:'browse',connectionId:input.connectionId,args:{url:input.url,value:input.query}},exec);}});
  return tools;
}
