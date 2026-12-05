import fs from 'node:fs';
import { zstdDecompressSync } from 'node:zlib';
const file = process.argv[2];
if (!file) throw new Error('Pass the Harness test session file');
const events = zstdDecompressSync(fs.readFileSync(file)).toString().trim().split('\n').map(JSON.parse);
const texts = event => event.data?.message?.content?.filter(p => p.type === 'text').map(p => p.text) || [];
const final = events.findLast(e => e.type === 'tool/result' && texts(e).some(t =>
  t.includes('"clicked":true,"typed":true,"escaped":true,"scrolled":true,"finished":true,"dragged":true')));
if (!final) throw new Error('No all-flags acceptance result was recorded');
const turn = final.data.turn;
let testedBuildHash = null;
for (const event of events.filter(e => e.seq <= final.seq && e.type === 'tool/result')) {
  for (const text of texts(event)) {
    try { testedBuildHash = JSON.parse(text).helper?.buildHash || testedBuildHash; } catch {}
  }
}
const calls = events.filter(e => e.type === 'tool/call' && e.data.turn === turn)
  .map(e => ({ seq: e.seq, name: e.data.name, arguments: JSON.parse(e.data.arguments) }));
const failures = events.filter(e => e.type === 'tool/result' && e.data.turn === turn && e.data.message.isError)
  .map(e => ({ seq: e.seq, message: texts(e).join('\n') }));
const report = {
  recordedAt: new Date().toISOString(), session: 'session-9cfe378d-7e62-44cd-b935-be088c546626',
  nativeBuildHash: testedBuildHash,
  finalObservationSeq: final.seq, turn,
  finalTitle: texts(final)[0].split('\n')[0],
  flags: { clicked: true, typed: true, escaped: true, scrolled: true, finished: true, dragged: true },
  calls, failures,
  limitations: ['Activation required recovery on some attempts.', 'No exact visual parity claim.',
    'Physical Escape and mixed-DPI/multi-monitor behavior have not been live-tested.',
    'Optional WGC/audio components are not built.'],
};
fs.mkdirSync('artifacts', { recursive: true });
const output = process.argv[3] || 'artifacts/harness-acceptance.json';
fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ nativeBuildHash: report.nativeBuildHash, flags: report.flags, finalObservationSeq: final.seq, failures: failures.length, output }));
