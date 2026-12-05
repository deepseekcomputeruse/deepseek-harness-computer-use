// Read-only diagnostics for a Harness session explicitly selected by the tester.
import fs from 'node:fs';
import { zstdDecompressSync } from 'node:zlib';
const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/inspect-session.mjs <session.v4.jsonl.zstd>');
const events = zstdDecompressSync(fs.readFileSync(file)).toString('utf8').trim().split('\n').map(line => JSON.parse(line));
const brief = text => {
  if (text.startsWith('[') && text.includes(' Pane')) {
    return text.split('\n').filter(line => /clicked|typed|escaped|scrolled|finished|dragged|Test text|Drop received|Drag me|Drop here|Finish test/.test(line)).join('\n');
  }
  if (text.startsWith('{')) {
    try {
      const data = JSON.parse(text);
      if (data.windows) return JSON.stringify(data.windows.map(w => ({ id: w.id, title: w.title })));
    } catch {}
  }
  return text.slice(0, 2000);
};
console.log(JSON.stringify(events.filter(event => ['tool/call', 'tool/result', 'turn/end'].includes(event.type)).slice(-12)
  .map(event => ({ type: event.type, seq: event.seq, turn: event.data?.turn, name: event.data?.name,
    arguments: event.data?.arguments, error: event.data?.message?.isError,
    result: event.data?.message?.content?.filter(part => part.type === 'text').map(part => brief(part.text)) })), null, 2));
