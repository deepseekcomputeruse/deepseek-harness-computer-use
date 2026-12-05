import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { findCompiler } from '../lib/build-helper.mjs';
fs.mkdirSync('artifacts', { recursive: true });
const exe = path.resolve('artifacts/overlay-preview.exe');
const png = path.resolve('artifacts/overlay-preview.png');
execFileSync(findCompiler(), ['/nologo', '/target:exe', '/main:OverlayPreview', '/out:' + exe,
  path.resolve('native/OverlayVisuals.cs'), path.resolve('test/OverlayPreview.cs'), '/r:System.Drawing.dll'], { windowsHide: true });
console.log(execFileSync(exe, [png], { windowsHide: true, encoding: 'utf8' }));
console.log(png);
