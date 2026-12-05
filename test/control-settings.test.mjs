import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createControlSettings, controlGroup } from '../lib/control-settings.js';
import { buildTools } from '../lib/tools.js';
import { resolveConfig } from '../lib/config.js';
import { createWorkbench } from '../lib/workbench.js';

async function store(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-control-test-'));
  t.after(async () => { for (const name of await fs.readdir(root)) await fs.unlink(path.join(root, name)); await fs.rmdir(root); });
  const file = path.join(root, 'settings.json');
  return { file, controls: createControlSettings({}, file) };
}
test('application groups use executable identity rather than document titles', () => {
  assert.equal(controlGroup({ id: 'process:C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' }), 'chrome');
  assert.equal(controlGroup({ id: 'Microsoft.Office.EXCEL.EXE.15' }), 'excel');
  assert.equal(controlGroup({ executablePath: 'C:\\Office\\WINWORD.EXE' }), 'word');
  assert.equal(controlGroup({ executablePath: 'C:\\Edge\\msedge.exe' }), 'edge');
  assert.equal(controlGroup({ id: 'notepad.exe', title: 'Google Chrome' }), 'other');
});
test('concurrent preference changes persist without losing another category', async t => {
  const { file, controls } = await store(t);
  await Promise.all([controls.set('chrome', false), controls.set('word', false)]);
  const fresh = createControlSettings({}, file);
  assert.equal((await fresh.snapshot()).controls.chrome, false);
  assert.equal((await fresh.snapshot()).controls.word, false);
  await assert.rejects(fresh.assertAllowed({ name: 'chrome' }), { code: 'APP_CONTROL_DISABLED' });
  await fresh.set('edge',true);
  await fresh.assertAllowed({ name: 'msedge' });
});
test('other-app control does not override the explicit browser controls', async t => {
  const { controls } = await store(t);
  await controls.set('other', false);
  await controls.set('chrome',true);
  await controls.assertAllowed({ name: 'chrome' });
  await assert.rejects(controls.assertAllowed({ name: 'notepad' }), { code: 'APP_CONTROL_DISABLED' });
  await assert.rejects(controls.set('__proto__', false), { code: 'invalid_arguments' });
});
test('corrupt settings fail closed', async t => {
  const { file, controls } = await store(t);
  await fs.writeFile(file, '{broken');
  await assert.rejects(controls.assertAllowed({ name: 'chrome' }), { code: 'CONTROL_SETTINGS_UNAVAILABLE' });
});
test('disabled app cannot reach observation, consent, or input dispatch', async t => {
  const { controls } = await store(t);
  await controls.set('chrome', false);
  const calls = [];
  const defs = buildTools(resolveConfig(), { ctx: {}, controls,
    access: { ensure: () => assert.fail('disabled app reached consent') },
    request: async name => { calls.push(name); return { window: { id: 7, title: 'Test', app: { id: 'chrome.exe', name: 'chrome' } } }; } });
  await assert.rejects(defs.find(d => d.name === 'get_window_state').execute({ window: { id: 7 } }, {}), { code: 'APP_CONTROL_DISABLED' });
  await assert.rejects(defs.find(d => d.name === 'launch_app').execute({ app: 'chrome.exe' }, {}), { code: 'APP_CONTROL_DISABLED' });
  assert.deepEqual(calls, ['get_window']);
});
test('settings endpoint disables access and stops active sessions', async t => {
  const { controls } = await store(t);
  let stopped = 0, restored = 0;
  const workbench = createWorkbench({}, resolveConfig(), { controls,
    access: { applications: async () => ({ savedGrants: [] }), applicationIcons: async () => ({}) },
    draining: () => false, stop: async () => stopped++, restore: async () => restored++ });
  const request = action => new Request('http://localhost/settings', { method: 'POST', headers: {
    'content-type': 'application/json', 'x-deepseek-computer-use': '1' }, body: JSON.stringify(action) });
  const result = await (await workbench.fetch(request({ action: 'setControl', group: 'chrome', enabled: false }))).json();
  assert.equal(result.ok, true); assert.equal(stopped, 1); assert.equal(restored, 1);
  const state = await (await workbench.fetch(request({ action: 'settings' }))).json();
  assert.equal(state.value.controls.chrome, false);
  assert.equal(state.value.integrations.running, false);
  assert.deepEqual(state.value.integrations.connections, []);
});
