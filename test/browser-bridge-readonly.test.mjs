import test from 'node:test';
import assert from 'node:assert/strict';
import { guardReadCall, readOnlyCaller } from '../scripts/browser-bridge-readonly.mjs';

test('third-party evaluation rejects input, evaluation, downloads and parameter smuggling before transport', async () => {
  for (const vendor of ['vionix', 'dsh-chrome-use']) {
    let calls = 0;
    const call = readOnlyCaller(vendor, async () => { calls++; });
    for (const method of ['click', 'fill', 'navigate', 'open', 'evaluate', 'batch', 'chrome_click', 'chrome_open_url', 'chrome_evaluate', 'chrome_batch_actions', 'chrome_download_file']) {
      await assert.rejects(call(method, {}), /OBSERVATION_ONLY/);
    }
    const method = vendor === 'vionix' ? 'chrome_read_page' : 'snapshot';
    await assert.rejects(call(method, { tabId: 1, expression: 'anything' }), /OBSERVATION_ONLY/);
    await assert.rejects(call(method, {}), /EXPLICIT_TAB_REQUIRED/);
    assert.equal(calls, 0);
  }
});

test('cancellation blocks both dispatch and a late observation result', async () => {
  const controller = new AbortController(); controller.abort(Error('Escape stop'));
  let sent = false;
  const before = readOnlyCaller('vionix', async () => { sent = true; });
  await assert.rejects(before('chrome_list_tabs', {}, controller.signal), /Escape stop/);
  assert.equal(sent, false);
  const during = new AbortController();
  const after = readOnlyCaller('dsh-chrome-use', async () => { during.abort(Error('Escape stop')); return {}; });
  await assert.rejects(after('snapshot', { tabId: 1 }, during.signal), /Escape stop/);
});

test('explicit observation requests and reader attachment pass without arbitrary parameters', () => {
  assert.deepEqual(guardReadCall('vionix', 'chrome_read_page', { tabId: 2, maxElements: 100 }), { tabId: 2, maxElements: 100 });
  assert.deepEqual(guardReadCall('dsh-chrome-use', 'claim', { tabId: 2 }), { tabId: 2 });
  assert.throws(() => guardReadCall('dsh-chrome-use', 'claim', { tabId: 2, activate: true }), /OBSERVATION_ONLY/);
});
