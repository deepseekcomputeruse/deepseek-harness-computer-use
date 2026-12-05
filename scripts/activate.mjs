import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const profile = path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'profiles', 'desktop');
const file = path.join(profile, 'package.json');
const backup = path.join(profile, 'package.before-local-computer-use.json');
if (!fs.existsSync(backup)) fs.copyFileSync(file, backup);
const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter(name =>
  !['@bhzhangsun/dsh-computer-use', 'deepseek-computer-use', 'dsh-computer-use-local'].includes(name));
pkg.dsh.profile.bundles.push('dsh-computer-use-local');
fs.writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n');
console.log('Activated local computer-use provider. Previous bundle selection saved at ' + backup);
