import fs from 'node:fs';
import { zstdDecompressSync } from 'node:zlib';
const events = zstdDecompressSync(fs.readFileSync(process.argv[2])).toString().trim().split('\n').map(JSON.parse);
const turn = Math.max(...events.map(e => e.data?.turn || 0));
const summary = events.filter(e => e.data?.turn === turn &&
  (e.type === 'turn/end' || /cancel|interrupt|stop/i.test(e.type) ||
  (e.type === 'tool/result' && e.data.message?.isError) || e.type === 'assistant/message'))
  .map(e => ({ type: e.type, seq: e.seq,
    details: e.type === 'turn/end' ? e.data : undefined,
    text: e.data?.message?.content?.filter(p => p.type === 'text').map(p => p.text) }));
console.log(JSON.stringify({ turn, summary }, null, 2));
