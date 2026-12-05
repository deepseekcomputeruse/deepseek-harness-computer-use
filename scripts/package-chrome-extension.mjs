// Windows packaging using the OS-provided libarchive tool, without changing
// PowerShell execution policy or including local credentials in the archive.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'integrations', 'browser');
const output = path.join(root, 'artifacts', 'chrome-store');
const manifest = JSON.parse(fs.readFileSync(path.join(source, 'manifest.json'), 'utf8'));
if (manifest.manifest_version !== 3 || !/^\d+\.\d+\.\d+$/.test(manifest.version)) throw Error('Invalid release manifest');
if ('key' in manifest || 'update_url' in manifest) throw Error('Do not upload local extension identities or custom update URLs');
const files = ['manifest.json', 'background.js', 'page-actions.js', 'popup.html', 'popup.js', 'icon.png', 'icon-128.png', 'LICENSE', 'NOTICE'];
for (const file of files) if (!fs.statSync(path.join(source, file)).isFile()) throw Error('Missing package file: ' + file);
const icon = fs.readFileSync(path.join(source, 'icon-128.png'));
if (icon.readUInt32BE(16) !== 128 || icon.readUInt32BE(20) !== 128) throw Error('Store icon must be 128 by 128 pixels');
fs.mkdirSync(output, { recursive: true });
const archive = path.join(output, `deepseek-harness-computer-use-${manifest.version}.zip`);
execFileSync('tar.exe', ['-a', '-cf', archive, '-C', source, ...files], { windowsHide: true });
const entries = execFileSync('tar.exe', ['-tf', archive], { encoding: 'utf8', windowsHide: true }).trim().split(/\r?\n/).sort();
if (JSON.stringify(entries) !== JSON.stringify([...files].sort())) throw Error('Unexpected ZIP contents or directory nesting');
const zippedManifest = execFileSync('tar.exe', ['-xOf', archive, 'manifest.json'], { encoding: 'utf8', windowsHide: true });
if (JSON.stringify(JSON.parse(zippedManifest)) !== JSON.stringify(manifest)) throw Error('ZIP manifest does not match source');
const report = { name: manifest.name, version: manifest.version, archive, sha256: createHash('sha256').update(fs.readFileSync(archive)).digest('hex'), files: entries, status: 'Draft package; store listing and reviewer installation instructions still required' };
fs.writeFileSync(path.join(output, 'package-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
