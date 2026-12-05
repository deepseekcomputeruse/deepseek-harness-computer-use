import {assertArguments} from './parameters.js';

// Development acceptance fixture. All actions still pass through normal plugin gates.
export function createPermissionFixtureAudit(execute,scopeSignal){
  const parameters={type:'object',required:['window','action'],properties:{window:{type:'object',required:['id'],properties:{id:{type:'integer'}},additionalProperties:true},action:{type:'string',enum:['clickAndType','passwordHandoff']}}};
  return {name:'computer_use_audit_fixture',description:'Development acceptance test ONLY for the local Computer Permission Audit page in Chrome under a dsh-permission-audit temporary folder. Performs exact named fixture actions using normal authorization, native input, snapshots and cancellation. Never targets other pages. After userStopped=true stop computer use.',parameters,isConcurrencySafe:()=>false,
    output:{schema:{type:'object',additionalProperties:true},render:(_a,v)=>[{type:'text',text:JSON.stringify(v)}]},
    async execute(args,exec){
      assertArguments(parameters,args);const signal=scopeSignal(exec);let actions=0;
      async function observe(){
        signal.throwIfAborted();
        const state=await execute('get_window_state',{window:args.window,include_text:true,include_screenshot:false},exec);
        const tree=state.accessibility?.tree??'';
        if(!/^Computer Permission Audit/.test(state.window?.title??'')||!/chrome/i.test(JSON.stringify(state.window?.app??''))||!/dsh-permission-audit-[a-z0-9]+[\\/]audit\.html/i.test(tree))throw Error('Audit is restricted to the owned local Chrome permission fixture');
        return state;
      }
      const find=(state,name,role)=>{const e=state.accessibility?.elements?.find(e=>e.name===name&&role.test(e.role));if(!e)throw Error('Missing fixture control: '+name);return e;};
      try{
        const metadata=await execute('get_window',{window:args.window},exec);
        if(!/^Computer Permission Audit/.test(metadata.window?.title??'')||!/chrome/i.test(JSON.stringify(metadata.window?.app??'')))throw Error('Audit is restricted to the owned local Chrome permission fixture');
        await execute('activate_window',{window:args.window},exec);
        let state=await observe();
        if(args.action==='clickAndType'){
          await execute('click',{window:state.window,element_index:find(state,'Audit click',/button/i).index},exec);actions++;
          state=await observe();const clickVerified=state.accessibility.tree.includes('Click PASS');
          await execute('click',{window:state.window,element_index:find(state,'Audit text',/edit/i).index},exec);actions++;
          await execute('press_key',{window:state.window,key:'Control_L+a'},exec);actions++;
          await execute('type_text',{window:state.window,text:'Chrome allow audit PASS'},exec);actions++;
          state=await observe();const textVerified=state.accessibility.tree.includes('Chrome allow audit PASS');
          return {action:args.action,actions,clickVerified,textVerified,passed:clickVerified&&textVerified};
        }
        await execute('click',{window:state.window,element_index:find(state,'Focus dummy password',/button/i).index},exec);actions++;
        let blocked=false,code='';
        try{await execute('type_text',{window:state.window,text:'synthetic-audit-only'},exec);actions++;}
        catch(e){if(e.code!=='password_handoff')throw e;blocked=true;code=e.code;}
        state=await observe();const empty=state.accessibility.tree.includes('Dummy password length: 0');
        return {action:args.action,actions,blocked,code,dummyPasswordEmpty:empty,passed:blocked&&empty};
      }catch(e){
        if(['cancelled_by_user','turn_stopped','turn_ended','cancelled','AbortError'].includes(e.code??e.name))return {userStopped:true,actions,passed:false,reason:e.code??e.name};
        throw e;
      }
    },
  };
}
