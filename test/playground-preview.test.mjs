import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlaygroundPreview } from '../lib/playground-preview.js';

test('physical cancellation ends the preview without issuing another action', async () => {
  const calls = [];
  const preview = createPlaygroundPreview(async (name) => {
    calls.push(name);
    if (calls.length === 3) throw Object.assign(new Error('Stopped by physical Escape key'), { code: 'turn_stopped' });
    return { window: { id: 1, title: 'Computer Use Playground', app: { name: 'chrome' } },
      accessibility: { elements: [{ index: 7, role: 'Button', name: 'Start test' }, { index: 8, role: 'Edit', name: 'Test text' }] } };
  }, () => new AbortController().signal);
  const result = await preview.execute({ window: { id: 1 }, durationSeconds: 1 }, {});
  assert.equal(result.userStopped, true);
  assert.equal(result.clicks, 1);
  assert.deepEqual(calls, ['get_window_state', 'click', 'get_window_state']);
});

test('preview refuses to click outside the playground fixture', async () => {
  const calls = [];
  const preview = createPlaygroundPreview(async name => { calls.push(name); return { window: { title: 'Other app' } }; }, () => undefined);
  await assert.rejects(preview.execute({ window: { id: 1 } }, {}), /restricted/);
  assert.deepEqual(calls, ['get_window_state']);
});
