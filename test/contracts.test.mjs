import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTools } from '../lib/tools.js';
import { resolveConfig } from '../lib/config.js';
import { apply } from '../lib/index.js';

const target = { id: 42, title: 'Test application', app: { id: 'test.exe', name: 'Test application' } };
function setup() {
  const calls = [];
  const access = { refresh: async () => {}, bind: (_app, exec) => ({ signal: exec.signal, generation: 0, release() {} }),
    ensure: async () => {}, isRedacted: () => false };
  const defs = buildTools(resolveConfig({ approval: 'never', settleMs: 0 }), { ctx: {}, access,
    request: async (method, params) => {
      calls.push({ method, params });
      if (method === 'get_window') return { window: target };
      if (method === 'get_window_state') return { window: target, accessibility: { tree: '0 button Start', elements: [] }, screenshots: [] };
      return { pressed: true };
    } });
  return { calls, run: (name, args, exec = {}) => defs.find(t => t.name === name).execute(args, exec) };
}

test('plugin registers the complete window action surface and disposes cleanly', async () => {
  const registered = new Map();
  let cleanup;
  const ctx = { tools: { register: d => { registered.set(d.name, d); return () => registered.delete(d.name); } },
    effect: factory => { cleanup = factory(); }, on: () => () => {} };
  apply(ctx, { exposeMode: 'tools' });
  for (const name of ['list_apps','list_windows','get_window','launch_app','get_window_state','click','press_key',
    'type_text','scroll','set_value','drag','perform_secondary_action','activate_window','mouse_move','computer_use_health'])
    assert.ok(registered.has(name), name);
  await cleanup();
  assert.equal(registered.size, 0);
});

test('bad input is rejected before any native request', async () => {
  const { run, calls } = setup();
  await assert.rejects(run('click', { window: { id: 42 }, relative: true, x: 0.5, y: 10 }), /integer/);
  assert.equal(calls.length, 0);
});

test('missing scroll delta fails before dispatch without invalidating the last observation', async () => {
  const {run,calls}=setup();
  await run('get_window_state',{window:{id:42},include_screenshot:false,include_text:true});
  await assert.rejects(run('scroll',{window:{id:42},relative:true,x:500,y:500}),{code:'invalid_arguments'});
  assert.equal(calls.filter(c=>c.method==='scroll').length,0);
  await run('press_key',{window:{id:42},key:'Down'});
  assert.equal(calls.filter(c=>c.method==='press_key').length,1);
});

test('normal tasks cannot see development fixture tools, even with legacy developerPreview enabled',async()=>{
  for(const auditFixtures of [false,true]){
    const registered=new Map();let cleanup;
    apply({tools:{register:d=>{registered.set(d.name,d);return()=>registered.delete(d.name);}},effect:f=>{cleanup=f();},on:()=>()=>{}},{exposeMode:'tools',developerPreview:true,auditFixtures});
    assert.equal(registered.has('computer_use_browser_fixture'),auditFixtures);
    assert.equal(registered.has('computer_use_audit_fixture'),auditFixtures);
    await cleanup();
  }
});

test('injected Escape is permitted while Windows shortcuts are rejected', async () => {
  const { run, calls } = setup();
  await run('get_window_state', { window: { id: 42 }, include_screenshot: false, include_text: true });
  await run('press_key', { window: { id: 42 }, key: 'Escape' });
  assert.ok(calls.some(c => c.method === 'press_key' && c.params.key === 'Escape'));
  await assert.rejects(run('press_key', { window: { id: 42 }, key: 'Win+r' }), /hard-denied/);
  assert.equal(calls.filter(c => c.method === 'press_key').length, 1);
});

test('an ended agent turn cannot inject input', async () => {
  const { run, calls } = setup();
  const session = { seq: 1, eventAt: () => ({ type: 'turn/end' }) };
  await assert.rejects(run('press_key', { window: { id: 42 }, key: 'a' }, { agent: { session } }), /turn.*ended/);
  assert.equal(calls.length, 0);
});

test('pixel input without observing that window cannot reach the input backend', async () => {
  const { run, calls } = setup();
  await assert.rejects(run('click', { window: { id: 42 }, x: 15, y: 44 }), /Observe this window/);
  assert.equal(calls.filter(c => c.method === 'click').length, 0);
});

test('normalized fractions are rejected rather than rounding to the window corner', async () => {
  const { run, calls } = setup();
  await assert.rejects(run('click', { window: { id: 42 }, x: 0.343, y: 0.416 }), /integer/);
  assert.equal(calls.length, 0);
});
