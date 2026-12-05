import fs from 'node:fs';
import { zstdDecompressSync } from 'node:zlib';
const events = zstdDecompressSync(fs.readFileSync(process.argv[2])).toString().trim().split('\n').map(JSON.parse);
let match;
for (const event of events.filter(e => e.type === 'tool/result')) {
  for (const part of event.data.message.content || []) {
    if (part.type !== 'text') continue;
    try {
      const result = JSON.parse(part.text);
      if (result.userStopped === true && result.reason === 'physical_escape') match = { event, result };
    } catch {}
  }
}
if (!match) throw new Error('No physical Escape result was recorded');
const laterCalls = events.filter(e => e.type === 'tool/call' && e.data.turn === match.event.data.turn && e.seq > match.event.seq);
if (laterCalls.length) throw new Error('The agent called more tools after physical cancellation');
const report = { recordedAt: new Date().toISOString(), nativeBuildHash: 'aa4adfa65c298d23',
  turn: match.event.data.turn, resultSeq: match.event.seq, result: match.result,
  toolCallsAfterCancellation: 0,
  limits: 'This confirms physical-key cancellation and blocking the next action. The final preview detected cancellation before completing a click; it does not measure mid-click stop latency.' };
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/physical-escape-verification.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
