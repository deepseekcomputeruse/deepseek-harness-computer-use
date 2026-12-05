import fs from 'node:fs';
const file = 'lib/update-client.js';
let source = fs.readFileSync(file, 'utf8');
const begin = '/* LOCAL_COMPUTER_USE_SETTINGS_START */';
const end = '/* LOCAL_COMPUTER_USE_SETTINGS_END */';
if (source.includes(begin)) source = source.slice(0, source.indexOf(begin)) + source.slice(source.indexOf(end) + end.length);
const ui = fs.readFileSync('lib/settings-ui.js', 'utf8').replace('export function createComputerUseSettings', 'function createComputerUseSettings');
const marker = '/* STARDUSTLC_UPDATE_CLIENT_BODY_START */';
source = source.replace(marker, begin + '\n' + ui + '\n' + end + '\n' + marker);
const call = "        const ComputerUseSettingsSection = createComputerUseSettings(React);\n        ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({ name: 'plugins.detail.section', id: 'local-computer-use-settings', order: 10 }, ComputerUseSettingsSection));\n";
if (!source.includes("id: 'local-computer-use-settings'")) {
  const target = '      apply(ctx) {\n        const label =';
  if (!source.includes(target)) throw new Error('Client apply mount point not found');
  source = source.replace(target, '      apply(ctx) {\n' + call + '        const label =');
}
fs.writeFileSync(file, source);
console.log('Bundled Computer use settings into the plugin details page');
