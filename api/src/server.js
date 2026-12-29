import { setTimeout as delay } from 'node:timers/promises';
import express from 'express';

const app = express();
const COMPUTE_STEPS = 5_000_000;
const DELAY_MS = 200;

// Approximate the integral of 4 / (1 + x²) from 0 to 1 using the midpoint rule.
function estimatePi() {
  let sum = 0;
  for (let i = 0; i < COMPUTE_STEPS; i++) {
    const x = (i + 0.5) / COMPUTE_STEPS;
    sum += 4 / (1 + x * x);
  }
  return sum / COMPUTE_STEPS;
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/compute', (_req, res) => {
  // Deliberately occupy the event loop for a fixed amount of work per request.
  res.json({ steps: COMPUTE_STEPS, pi: estimatePi() });
});

app.get('/api/delay', async (_req, res) => {
  await delay(DELAY_MS);
  res.json({ delayMs: DELAY_MS });
});

app.listen(3000, () => {
  console.log('Lab API listening on port 3000');
});
