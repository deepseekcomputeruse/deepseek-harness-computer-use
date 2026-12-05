const fields = ['kind','label','token'];
document.getElementById('auto-connect').onclick=async()=>{
  try{const result=await chrome.runtime.sendMessage({action:'autoConnect'});document.getElementById('status').textContent=result.error||'Connected. Keep DeepSeek Harness running.';}
  catch{document.getElementById('status').textContent='Automatic connection unavailable. Use Set up browser in DeepSeek Harness.';}
};
document.getElementById('kind').value=/Edg\//.test(navigator.userAgent)?'edge':'chrome';
chrome.storage.local.get('connection').then(({connection}) => { if (connection) for (const f of fields) document.getElementById(f).value = connection[f] ?? ''; });
chrome.storage.session.get(['clientId','lastError']).then(({clientId,lastError})=>{document.getElementById('status').textContent=clientId?'Paired. DSH must be running to use this profile.':lastError?'Connection error: '+lastError:'Not connected';});
document.getElementById('connect').onclick = async () => {
  const connection = Object.fromEntries(fields.map(f => [f, document.getElementById(f).value.trim()]));
  if (!connection.label || !/^[a-f0-9]{64}$/.test(connection.token)) { document.getElementById('status').textContent='Enter a profile label and the pairing key.'; return; }
  try{const result = await chrome.runtime.sendMessage({ action:'connect', connection }); document.getElementById('status').textContent=result.error || 'Connected. Keep DSH running.';}catch(e){document.getElementById('status').textContent=e.message;}
};
document.getElementById('disconnect').onclick = async () => { await chrome.runtime.sendMessage({action:'disconnect'}); document.getElementById('status').textContent='Disconnected'; };
