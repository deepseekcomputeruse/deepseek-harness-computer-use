// Summarize only the explicitly selected test session. Exclude unrelated window contents.
import fs from 'node:fs';
import path from 'node:path';
import {zstdDecompressSync} from 'node:zlib';
const session=process.argv[2]??fs.readFileSync('artifacts/audit-session-path.txt','utf8');
const events=zstdDecompressSync(fs.readFileSync(session)).toString().trim().split('\n').map(JSON.parse);
const calls=new Map(events.filter(e=>e.type==='tool/call').map(e=>[e.data.callId,e]));
const safeTitle=t=>/^(Computer Permission Audit|CODEX(?: - File Explorer)?$|Program Files(?: - File Explorer)?$)/.test(t??'');
const results=events.filter(e=>e.type==='tool/result').map(e=>{
  const call=calls.get(e.data.message.toolCallId);let args;try{args=JSON.parse(call?.data?.arguments??'{}');}catch{args={};}
  const row={turn:e.data.turn,callSeq:call?.seq,resultSeq:e.seq,tool:call?.data?.name,error:e.data.message.isError===true};
  const texts=e.data.message.content.filter(p=>p.type==='text').map(p=>p.text);
  if(row.tool==='get_window_state'){
    row.fixtureWindow=texts.some(t=>/Computer Permission Audit|CODEX - File Explorer|Program Files - File Explorer/.test(t));
    row.textCharacters=texts.slice(1).join('').length;row.screenshots=e.data.message.content.filter(p=>p.type==='image').length;
    if(!row.fixtureWindow&&!row.error)row.excluded='Unrelated/restored window; contents not copied to audit report';
    if(row.fixtureWindow){const content=texts.join('\n');row.clickPass=content.includes('Click PASS');row.chromeTextPass=content.includes('Chrome allow audit PASS');row.dummyPasswordEmpty=content.includes('Dummy password length: 0');}
  }else if(row.tool==='list_windows'){
    try{const data=JSON.parse(texts[0]);row.fixtureWindows=data.windows.filter(w=>safeTitle(w.title)).map(w=>({id:w.id,title:w.title,app:w.app?.name}));}catch{}
  }else if(row.tool==='computer_use_files'){
    row.action=args.action;row.path=args.path;
    if(!row.error)try{const data=JSON.parse(texts[0]);row.completed=data.completed??true;row.entryCount=data.entries?.length;row.expectedFixtureText=typeof data.text==='string'&&/audit|PASS/i.test(data.text);}catch{}
  }else if(row.tool==='computer_use_audit_fixture'&&!row.error)try{row.acceptance=JSON.parse(texts[0]);}catch{}
  else if(row.tool==='launch_app')row.app=typeof args.app==='string'?path.win32.basename(args.app):undefined;
  else if(row.tool==='computer_use_connections'&&!row.error)try{row.status=JSON.parse(texts[0]);}catch{}
  if(row.error)row.message=texts.join('\n').replace(/sk-[A-Za-z0-9_-]+/g,'[redacted]').slice(0,600);
  return row;
});
const report={sessionDirectory:path.basename(path.dirname(session)),generatedAt:new Date().toISOString(),turns:events.filter(e=>e.type==='turn/end').map(e=>({turn:e.data.turn,seq:e.seq,reason:e.data.reason})),results};
fs.writeFileSync('artifacts/permission-audit-evidence.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({turns:report.turns,latest:results.slice(-8)},null,2));
