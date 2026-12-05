import http from 'node:http';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../test/browser-fixture.html',import.meta.url));
const server=http.createServer((req,res)=>{if(req.url!=='/'){res.writeHead(404);res.end();return;}res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});res.end(html);});
server.listen(17343,'127.0.0.1',()=>console.log('Owned test fixture: http://127.0.0.1:17343/'));
