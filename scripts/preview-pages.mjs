import http from 'node:http';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../publishing/github-public/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 const name=pathname.endsWith('/')?'index.html':pathname.split('/').at(-1);
 if(!/^[a-z-]+\.(html|css|svg)$/.test(name)||!fs.existsSync(root+name)){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'content-type':types[name.slice(name.lastIndexOf('.'))],'cache-control':'no-store'});res.end(fs.readFileSync(root+name));
}).listen(17345,'127.0.0.1',()=>console.log('Pages preview: http://127.0.0.1:17345/deepseek-harness-computer-use/'));
