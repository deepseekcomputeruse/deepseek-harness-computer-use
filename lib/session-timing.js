export function measureSession(events){
  const results=[];
  const union=spans=>{const sorted=spans.filter(([a,b])=>Number.isFinite(a)&&Number.isFinite(b)&&b>=a).sort((a,b)=>a[0]-b[0]);let total=0,end=-Infinity;for(const [a,b]of sorted){total+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}return total;};
  for(const start of events.filter(e=>e.type==='turn/start')){
    const end=events.find(e=>e.seq>start.seq&&e.type==='turn/end'&&e.data.turn===start.data.turn);
    const selected=events.filter(e=>e.seq>=start.seq&&e.seq<=(end?.seq??Infinity));
    const finish=end?.time??selected.at(-1)?.time??start.time,calls=new Map(),approval=new Map(),spans=[],approvalSpans=[],tools={};let coordinateClicks=0,elementClicks=0;
    for(const e of selected){
      if(e.type==='tool/call'){
        calls.set(e.data.callId,e);
        if(e.data.name==='click'){let a;try{a=JSON.parse(e.data.arguments);}catch{a={};}if(a.element_index!==undefined)elementClicks++;else coordinateClicks++;}
      }
      if(e.type==='tool/result'){
        const call=calls.get(e.data.message.toolCallId);if(!call)continue;
        const ms=Math.max(0,e.time-call.time);spans.push([call.time,e.time]);const v=tools[call.data.name]??={calls:0,totalMs:0,maxMs:0,errors:0};v.calls++;v.totalMs+=ms;v.maxMs=Math.max(v.maxMs,ms);v.errors+=e.data.message.isError?1:0;calls.delete(e.data.message.toolCallId);
      }
      if(e.type==='approval/asked')approval.set(e.data.id,e.time);
      if(e.type==='approval/decided'&&approval.has(e.data.id)){approvalSpans.push([approval.get(e.data.id),e.time]);approval.delete(e.data.id);}
    }
    for(const call of calls.values())spans.push([call.time,finish]);
    for(const at of approval.values())approvalSpans.push([at,finish]);
    const toolWallMs=union(spans),elapsedMs=finish-start.time;
    const models=[...new Set(selected.filter(e=>e.type==='request/header').map(e=>{const c=e.data.header?.config??{};return String(c.provider??'unknown')+'/'+String(c.model??'unknown');}))];
    results.push({turn:start.data.turn,complete:!!end,elapsedMs,toolWallMs,approvalWaitMs:union(approvalSpans),outsideToolsMs:Math.max(0,elapsedMs-toolWallMs),steps:selected.filter(e=>e.type==='step/start').length,models,coordinateClicks,elementClicks,tools});
  }
  return {turns:results,note:'outsideToolsMs includes model/provider/network and Harness orchestration; it is not pure inference time. Tool wall time uses interval union, so parallel calls are not double-counted. Approvals overlap tool time. Completion does not establish task success.'};
}
