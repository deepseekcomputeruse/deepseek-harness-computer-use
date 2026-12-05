// Copies an existing Office development certificate; does not change certificate trust.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const destination=path.join(os.homedir(),'.dsh','profiles','desktop','data','deepseek-computer-use');
const source=process.argv[2]??path.join(os.homedir(),'.office-addin-dev-certs');
await fs.mkdir(destination,{recursive:true});
for(const [from,to] of [['localhost.key','localhost.key'],['localhost.crt','localhost.crt']]) {
  await fs.copyFile(path.join(source,from),path.join(destination,to));
}
console.log('Office HTTPS certificate files prepared. Restart DSH, then select Connect integrations.');
