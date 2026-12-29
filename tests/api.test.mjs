import assert from 'node:assert/strict';
import test from 'node:test';

async function get(path) {
  const response = await fetch(`http://127.0.0.1:3000${path}`, {
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  });
  assert.equal(response.status, 200);
  return response.json();
}

test('health reports readiness', async () => {
  assert.deepEqual(await get('/health'), { status: 'ok' });
});

test('compute returns a repeatable estimate of pi with a fixed work size', async () => {
  const result = await get('/api/compute');
  assert.equal(result.steps, 5_000_000);
  assert.ok(Math.abs(result.pi - Math.PI) < 1e-9);
  assert.deepEqual(await get('/api/compute?steps=1'), result);
});

test('delay waits for the fixed timer', async () => {
  const start = performance.now();
  assert.deepEqual(await get('/api/delay?delayMs=1'), { delayMs: 200 });
  // Allow a small margin for timer precision.
  assert.ok(performance.now() - start >= 190, 'delay returned early');
});
