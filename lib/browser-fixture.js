import {PolicyError} from './safety.js';
export function createBrowserFixtureAudit(execute){
  return {name:'computer_use_browser_fixture',description:'Development acceptance ONLY for the owned localhost browser fixture. Uses the normal connected-browser tools to verify search, checkbox, select and filter reset. Not a Newegg benchmark.',parameters:{type:'object',required:['connectionId'],properties:{connectionId:{type:'string'}},additionalProperties:false},isConcurrencySafe:()=>false,output:{schema:{type:'object',additionalProperties:true},render:(_a,v)=>[{type:'text',text:JSON.stringify(v)}]},
    async execute({connectionId},exec){
      const run=(action,args)=>execute({connectionId,action,args},exec);
      let result=await run('open',{url:'http://127.0.0.1:17343/'}),tabId=result.tabId,state=result.observation;
      const validate=()=>{if(state?.title!=='DSH Browser Integration Test'||state?.url!=='http://127.0.0.1:17343/')throw new PolicyError('FIXTURE_ONLY','Only the owned browser test fixture is allowed');};
      const act=async(action,name,value)=>{
        validate();const matches=state.elements.filter(e=>e.label===name);
        if(matches.length!==1)throw new PolicyError('TARGET_NOT_UNIQUE','Fixture target is ambiguous');
        result=await run(action,{tabId,pageToken:state.pageToken,nodeId:matches[0].nodeId,...(value===undefined?{}:{value})});
        tabId=result.tabId??tabId;state=result.observation;validate();
      };
      await act('fill','Search products','nvme 2TB PCIe 3.0');await act('click','Search');
      const search=state.text.includes('Search PASS: nvme 2TB PCIe 3.0');
      await act('click','2 TB capacity');const checkbox=state.elements.find(e=>e.label==='2 TB capacity')?.checked===true;
      await act('select','Interface','pcie3');const select=state.text.includes('Interface: PCIe 3.0 x4');
      await act('click','RESET');const reset=state.text.includes('Filter reset PASS');
      return {search,checkbox,select,reset,passed:search&&checkbox&&select&&reset};
    },
  };
}
