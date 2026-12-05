import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { findCompiler, ensurePrepared } from '../lib/build-helper.mjs';
await ensurePrepared({ log: console.log });
fs.mkdirSync('artifacts', { recursive: true });
const exe = path.resolve('artifacts/overlay-rules-test.exe');
execFileSync(findCompiler(), ['/nologo', '/target:exe', '/main:OverlayRulesTest', '/out:' + exe,
  path.resolve('native/Overlay.cs'), path.resolve('native/OverlayVisuals.cs'), path.resolve('native/NativeFiles.cs'), path.resolve('test/OverlayRules.cs'), '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll'], { windowsHide: true });
console.log(execFileSync(exe, [], { encoding: 'utf8', windowsHide: true }));
