import { officeAction } from './office-actions.js';
const status=document.getElementById('status'); let generation=0, connection, clientId, kind;
async function post(route,body) {
  const r=await fetch(route,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+connection.token},body:JSON.stringify(body),signal:AbortSignal.timeout(5000)});
  const value=await r.json(); if(!r.ok)throw Error(value.error); return value;
}
Office.onReady(info=>{
  kind=info.host===Office.HostType.Excel?'excel':info.host===Office.HostType.Word?'word':null;
  document.getElementById('connect').disabled=!kind;
  status.textContent=kind?'Ready to connect '+kind:'Only Excel and Word are supported';
});
async function disconnect() {
  generation++; const id=clientId; clientId=null;
  if(connection&&id)await post('/disconnect',{clientId:id}).catch(()=>{});
  status.textContent='Disconnected';
}
document.getElementById('disconnect').onclick=disconnect;
document.addEventListener('keydown',e=>{if(e.key==='Escape')void disconnect();});
document.getElementById('connect').onclick=async()=>{
  await disconnect(); const own=generation;
  connection={kind,label:document.getElementById('label').value.trim(),token:document.getElementById('token').value.trim()};
  if(!connection.label||!/^[a-f0-9]{64}$/.test(connection.token)){status.textContent='Enter a document label and pairing key';return;}
  document.getElementById('connect').disabled=true;
  try {
    const {id}=await post('/connect',connection); clientId=id; status.textContent='Connected. Keep this pane open.';
    while(own===generation){
      const {command}=await post('/poll',{clientId:id});
      if(command){
        let value,error;
        try{if(own!==generation||Date.now()>command.expiresAt)throw Error('Stopped or expired');value=await officeAction(kind,command.action,command.args);}
        catch(e){error=e.message;}
        await post('/result',{clientId:id,id:command.id,value,error});
      }
      await new Promise(r=>setTimeout(r,500));
    }
  }catch(e){status.textContent=e.message;}
  finally{document.getElementById('connect').disabled=false;}
};
