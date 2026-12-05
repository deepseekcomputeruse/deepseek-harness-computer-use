import fs from 'node:fs';
import {zstdDecompressSync} from 'node:zlib';
import {measureSession} from '../lib/session-timing.js';
const [file,output]=process.argv.slice(2);
if(!file)throw Error('Usage: node scripts/measure-session.mjs <session.v4.jsonl.zstd> [report.json]');
const events=zstdDecompressSync(fs.readFileSync(file)).toString().trim().split('\n').map(JSON.parse);
const report=measureSession(events);
if(output)fs.writeFileSync(output,JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
