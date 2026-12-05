import {assertArguments} from './parameters.js';
import {PolicyError} from './safety.js';
import {selectionModifier} from './platform.js';

// Deterministic compound actions save model round trips without speculative clicks.
export function createInteractTool(execute,prefix=''){
  const parameters={type:'object',required:['window','action','target'],properties:{window:{type:'object',required:['id'],properties:{id:{type:'integer'}},additionalProperties:true},action:{enum:['click','fill'],type:'string'},target:{type:'object',required:['name'],properties:{name:{type:'string'},role:{type:'string'}},additionalProperties:false},value:{type:'string'},include_screenshot:{type:'boolean'}},additionalProperties:false};
  return {name:prefix+'computer_use_interact',description:'Preferred desktop browser targeting: find one exact accessible name/role in a fresh observation, click or replace its text, then return a fresh observation. No coordinates or stale indexes. Ambiguous/missing names stop without input. Fill does not submit a form. Use the returned observation to choose the next action.',parameters,isConcurrencySafe:()=>false,
    output:{schema:{type:'object',additionalProperties:true},render:(_args,v)=>[{type:'text',text:JSON.stringify({performed:v.performed,window:v.observation.window,tree:v.observation.accessibility?.tree,notices:v.observation.notices??[]})},...(v.observation.screenshots??[]).filter(s=>s.attachment).map(s=>({type:'image',attachment:s.attachment}))]},
    async execute(args,exec){
      assertArguments(parameters,args);
      if(args.action==='fill'&&typeof args.value!=='string')throw new PolicyError('invalid_arguments','Fill requires value');
      let state=await execute('get_window_state',{window:args.window,include_text:true,include_screenshot:false,maxElements:400},exec);
      const matches=(state.accessibility?.elements??[]).filter(e=>e.name===args.target.name&&(!args.target.role||String(e.role).toLowerCase()===args.target.role.toLowerCase()));
      if(matches.length!==1)throw new PolicyError('TARGET_NOT_UNIQUE','Expected one exact accessible target; found '+matches.length+'. Inspect the returned names with get_window_state; do not guess coordinates.');
      const target=matches[0];
      if(args.action==='fill'&&!/^(edit|combobox)$/i.test(target.role))throw new PolicyError('invalid_arguments','Fill requires an ordinary editable control');
      await execute('click',{window:state.window,element_index:target.index},exec);
      if(args.action==='fill'){
        state=await execute('get_window_state',{window:args.window,include_text:true,include_screenshot:false,maxElements:400},exec);
        if(!(state.accessibility?.elements??[]).some(e=>e.focused&&e.name===target.name&&/^(edit|combobox)$/i.test(e.role)))throw new PolicyError('FOCUS_NOT_VERIFIED','The named editable control did not gain focus. No text was entered; inspect the current observation.');
        // The native input guard checks password focus before either key or text.
        await execute('press_key',{window:state.window,key:selectionModifier()+'+a'},exec);
        await execute('type_text',{window:state.window,text:args.value},exec);
      }
      state=await execute('get_window_state',{window:args.window,include_text:true,include_screenshot:args.include_screenshot===true,maxElements:400},exec);
      return {performed:{action:args.action,target:target.name,...(args.action==='fill'?{characters:args.value.length}:{})},observation:state};
    },
  };
}
