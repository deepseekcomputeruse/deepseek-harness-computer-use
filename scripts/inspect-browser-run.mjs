import fs from 'node:fs';
import {zstdDecompressSync} from 'node:zlib';
const file=process.argv[2];if(!file)throw Error('Supply one selected session log');
const events=zstdDecompressSync(fs.readFileSync(file)).toString().trim().split('\n').map(JSON.parse);
const calls=new Map(events.filter(e=>e.type==='tool/call').map(e=>[e.data.callId,e]));
const rows=events.filter(e=>e.type==='tool/result').map(e=>{
  const call=calls.get(e.data.message.toolCallId);let args;try{args=JSON.parse(call?.data.arguments??'{}');}catch{args={};}
  const text=e.data.message.content.filter(c=>c.type==='text').map(c=>c.text).join('\n');let data;try{data=JSON.parse(text);}catch{}
  const observation=data?.observation??data;
  return {seq:e.seq,tool:call?.data.name,action:args.action,error:!!e.data.message.isError,...(e.data.message.isError?{message:text.slice(0,300)}:{}),...(data?.connections?{connections:data.connections.map(c=>({kind:c.kind,label:c.label}))}:{}),...(observation?.pageToken?{pageObserved:true,elementCount:observation.elements?.length,title:observation.title,searchPass:observation.text?.includes('Search PASS'),resetPass:observation.text?.includes('Filter reset PASS'),interfacePass:observation.text?.includes('Interface: PCIe 3.0 x4')}:{}),...(data?.observationUnavailable?{observationUnavailable:data.observationUnavailable}:{}),...(data?.loading?{loading:true}:{})};
});
console.log(JSON.stringify({turns:events.filter(e=>e.type==='turn/end').map(e=>({turn:e.data.turn,reason:e.data.reason})),latest:rows.slice(-12)},null,2));
