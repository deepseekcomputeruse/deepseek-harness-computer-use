import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { PolicyError, service } from './safety.js';

const assets = fileURLToPath(new URL('../integrations/office/', import.meta.url));
const kinds = new Set(['chrome', 'edge', 'excel', 'word']);
const failure = message => new PolicyError('INTEGRATION_UNAVAILABLE', message);
export function createIntegrationHub(ctx, options = {}) {
  const directory = options.directory ?? path.join(service(ctx, 'profileContext')?.dir ?? process.cwd(), 'data', 'deepseek-computer-use');
  const httpPort = options.httpPort ?? 17341, httpsPort = options.httpsPort ?? 17342;
  const clients = new Map(), pending = new Map(), waiters = new Map();
  let token, opening, servers = [], closed = false, tlsReady = false;
  function status() {
    return { running: servers.length > 0, officeHttpsReady: tlsReady,
      connections: [...clients.values()].filter(c => Date.now() - c.seen < 20000).map(({ id, kind, label, seen, origin }) => ({ id, kind, label, seen,...(['chrome','edge'].includes(kind)?{extensionId:/^chrome-extension:\/\/([a-p]{32})$/.exec(origin)?.[1]}:{}) })) };
  }
  function cancelAll(reason = failure('Integration stopped')) {
    for (const entry of [...pending.values()]) entry.finish(reason);
  }
  async function start() {
    if (closed) throw failure('Integration service is closed');
    if (opening) return opening;
    opening = (async () => {
      await fs.mkdir(directory, { recursive: true });
      const file = path.join(directory, 'integration-token');
      try { token = (await fs.readFile(file, 'utf8')).trim(); }
      catch (e) { if (e.code !== 'ENOENT') throw e; token = randomBytes(32).toString('hex'); await fs.writeFile(file, token, { flag: 'wx', mode: 0o600 }); }
      if (!/^[a-f0-9]{64}$/.test(token)) throw failure('Invalid integration pairing token');
      const listen = (server, port) => new Promise((resolve, reject) => {
        server.once('error', reject); server.listen(port, '127.0.0.1', () => { server.removeListener('error', reject); server.unref(); servers.push(server); resolve(); });
      });
      try {
        await listen(http.createServer(handle), httpPort);
        let key, cert;
        try { [key, cert] = await Promise.all(['localhost.key','localhost.crt'].map(f => fs.readFile(path.join(directory, f)))); }
        catch (e) { if (e.code !== 'ENOENT') throw e; }
        if (key && cert) { await listen(https.createServer({ key, cert }, handle), httpsPort); tlsReady = true; }
      } catch (e) { for (const s of servers) s.close(); servers = []; throw e; }
    })().catch(e => { opening = null; throw e; });
    return opening;
  }
  async function setup() {
    await start();
    return { ...status(), token, browserUrl: `http://127.0.0.1:${httpPort}`, officeUrl: `https://localhost:${httpsPort}`,
      extensionDirectory: fileURLToPath(new URL('../integrations/browser/', import.meta.url)), directory };
  }
  async function handle(req, res) {
    const origin = req.headers.origin ?? '';
    const own = `https://localhost:${httpsPort}`;
    const allowed = /^chrome-extension:\/\/[a-p]{32}$/.test(origin) || (req.socket.encrypted && origin === own);
    const send = (code, value) => { if (!res.destroyed) { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store', ...(allowed ? { 'access-control-allow-origin': origin, 'vary': 'Origin' } : {}) }); res.end(JSON.stringify(value)); } };
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (req.method === 'GET' && req.socket.encrypted) {
        const files = { '/taskpane.html':['taskpane.html','text/html'], '/taskpane.js':['taskpane.js','text/javascript'], '/office-actions.js':['office-actions.js','text/javascript'] };
        if (files[url.pathname]) {
          const [file, mime] = files[url.pathname];
          res.writeHead(200, { 'content-type': mime, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(await fs.readFile(path.join(assets, file))); return;
        }
        if (url.pathname === '/icon.png') { res.writeHead(200, { 'content-type':'image/png' }); res.end(await fs.readFile(new URL('../assets/plugin-icon.png', import.meta.url))); return; }
      }
      if (!allowed) return send(403, { error: 'Untrusted integration origin' });
      if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': origin, 'access-control-allow-methods':'POST', 'access-control-allow-headers':'authorization, content-type', 'access-control-allow-private-network':'true', 'vary':'Origin' }); res.end(); return; }
      const supplied = String(req.headers.authorization ?? '').replace(/^Bearer /, '');
      if (supplied.length !== token?.length || !timingSafeEqual(Buffer.from(supplied), Buffer.from(token))) return send(401, { error: 'Pairing token required' });
      if (req.method !== 'POST') return send(405, { error: 'POST required' });
      let size = 0; const chunks = [];
      for await (const chunk of req) { size += chunk.length; if (size > 1024 * 1024) throw failure('Message too large'); chunks.push(chunk); }
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (url.pathname === '/connect') {
        if (!kinds.has(body.kind) || typeof body.label !== 'string' || !body.label.trim()) throw failure('Choose an application and connection label');
        const id = randomUUID(); clients.set(id, { id, kind: body.kind, label: body.label.slice(0, 120), origin, seen: Date.now() });
        // Bound memory even if a client repeatedly reconnects.
        for (const [key, c] of clients) if (Date.now() - c.seen > 60000) clients.delete(key);
        return send(200, { id });
      }
      const client = clients.get(body.clientId);
      if (!client || client.origin !== origin) return send(404, { error: 'Reconnect this integration' });
      client.seen = Date.now();
      if (url.pathname === '/disconnect') {
        waiters.get(client.id)?.();
        for (const entry of [...pending.values()]) if (entry.clientId === client.id) entry.finish(failure('Integration disconnected'));
        clients.delete(client.id); return send(200, { ok: true });
      }
      if (url.pathname === '/poll') {
        const queued=()=>[...pending.values()].find(p=>p.clientId===client.id&&!p.delivered);
        if(!queued()&&body.waitMs>0)await new Promise(resolve=>{
          waiters.get(client.id)?.();
          const finish=()=>{clearTimeout(timer);res.removeListener('close',finish);if(waiters.get(client.id)===finish)waiters.delete(client.id);resolve();};
          const timer=setTimeout(finish,Math.min(18000,Number(body.waitMs)||0));timer.unref();waiters.set(client.id,finish);res.once('close',finish);
        });
        if(closed||!clients.has(client.id))return send(200,{command:null});
        const entry = queued();
        if (!entry) return send(200, { command: null });
        entry.signal?.throwIfAborted();
        entry.delivered = true;
        return send(200, { command: { id: entry.id, action: entry.action, args: entry.args, expiresAt: Date.now() + 2000 } });
      }
      if (url.pathname === '/result') {
        const entry = pending.get(body.id);
        if (!entry || entry.clientId !== client.id || !entry.delivered) return send(409, { error: 'Command expired or stopped' });
        entry.finish(body.error ? failure(String(body.error).slice(0, 500)) : null, body.value);
        return send(200, { ok: true });
      }
      send(404, { error: 'Unknown integration route' });
    } catch (e) { send(400, { error: String(e.message).slice(0, 500) }); }
  }
  function command(clientId, action, args, signal) {
    signal?.throwIfAborted();
    if (!status().connections.some(c => c.id === clientId)) return Promise.reject(failure('Open and connect the extension or Office task pane first'));
    if ([...pending.values()].some(p => p.clientId === clientId)) return Promise.reject(failure('This connection already has an active command'));
    return new Promise((resolve, reject) => {
      const id = randomUUID();
      const abort = () => finish(signal.reason ?? failure('Stopped'));
      const timer = setTimeout(() => finish(failure('Command timed out '+(pending.get(id)?.delivered?'after browser delivery':'before browser delivery')+'; an already delivered edit may have completed. Observe before retrying.')), 15000); timer.unref();
      const finish = (error, value) => { if (!pending.delete(id)) return; clearTimeout(timer); signal?.removeEventListener('abort', abort); error ? reject(error) : resolve(value); };
      pending.set(id, { id, clientId, action, args, signal, delivered: false, finish });
      waiters.get(clientId)?.();
      signal?.addEventListener('abort', abort, { once: true }); if (signal?.aborted) abort();
    });
  }
  async function close() {
    closed = true; cancelAll();
    for(const wake of [...waiters.values()])wake();
    await opening?.catch(() => {});
    await Promise.all(servers.map(server => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); })));
    servers = []; clients.clear();
  }
  return { start, setup, status, command, cancelAll, close };
}
