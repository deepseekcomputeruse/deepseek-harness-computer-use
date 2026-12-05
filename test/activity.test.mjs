import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { ActivityLease } from '../lib/activity.js';

test('lease renewals do not overlap and stop after turn completion', async () => {
  let active = 0, max = 0, calls = 0;
  const lease = new ActivityLease(async () => {
    max = Math.max(max, ++active);
    calls++;
    await delay(12);
    active--;
  }, { intervalMs: 2 });
  lease.start();
  lease.start();
  await delay(70);
  lease.stop();
  await delay(20);
  const stoppedAt = calls;
  await delay(30);
  assert.ok(stoppedAt >= 2);
  assert.equal(max, 1);
  assert.equal(calls, stoppedAt);
});

test('failed renewals stop instead of restarting a cancelled helper', async () => {
  let calls = 0, errors = 0;
  const lease = new ActivityLease(async () => { calls++; throw new Error('stopped'); },
    { intervalMs: 2, onError: () => errors++ });
  lease.start();
  await delay(35);
  lease.start();
  await delay(15);
  assert.equal(calls, 1);
  assert.equal(errors, 1);
});
