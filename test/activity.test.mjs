import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { ActivityLease } from '../lib/activity.js';

async function bounded(promise) {
  let timer;
  try {return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Lease test did not make progress')),5000);})]);}
  finally {clearTimeout(timer);}
}
test('lease renewals do not overlap and stop after turn completion', async t => {
  let active = 0, max = 0, calls = 0;
  let firstStarted,secondStarted,releaseFirst,releaseSecond;
  const first=new Promise(r=>firstStarted=r),second=new Promise(r=>secondStarted=r);
  const firstHeld=new Promise(r=>releaseFirst=r),secondHeld=new Promise(r=>releaseSecond=r);
  const lease = new ActivityLease(async () => {
    max = Math.max(max, ++active);
    calls++;
    if(calls===1){firstStarted();await firstHeld;}
    else {secondStarted();await secondHeld;}
    active--;
  }, { intervalMs: 2 });
  t.after(()=>{lease.stop();releaseFirst();releaseSecond();});
  lease.start();
  lease.start();
  await bounded(first);
  // Hold the first native RPC open: another renewal must not overlap it.
  await delay(20);assert.equal(calls,1);
  releaseFirst();await bounded(second);
  // Stop while the second RPC is pending, then let it complete. No renewal
  // may be scheduled by that late completion, regardless of runner speed.
  lease.stop();
  releaseSecond();await delay(20);
  const stoppedAt = calls;
  await delay(30);
  assert.equal(stoppedAt,2);
  assert.equal(max, 1);
  assert.equal(calls, stoppedAt);
});

test('failed renewals stop instead of restarting a cancelled helper', async () => {
  let calls = 0, errors = 0;
  let failed;const failure=new Promise(r=>failed=r);
  const lease = new ActivityLease(async () => { calls++; throw new Error('stopped'); },
    { intervalMs: 2, onError: () => {errors++;failed();} });
  lease.start();
  await bounded(failure);
  lease.start();
  await delay(15);
  assert.equal(calls, 1);
  assert.equal(errors, 1);
});
