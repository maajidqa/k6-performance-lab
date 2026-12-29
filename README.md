# k6 performance lab

How much more traffic can a CPU-bound API handle when its CPU allocation doubles?
This lab runs an Express API in Docker and uses k6 on the host to measure capacity
and check for performance regressions.

## Run the API locally

With Docker Compose running, start the API from the repository root and check its health.

```sh
docker compose up --build --wait
curl -fsS http://127.0.0.1:3000/health
```

The expected response is `{"status":"ok"}`. The API listens on the loopback interface
of the host. Compose defaults to 0.5 CPU and 256 MiB of memory.

To change the CPU limit, recreate the service with a different value of `API_CPUS`.

```sh
API_CPUS=0.25 docker compose up --wait
```

Stop the service and remove its container when finished.

```sh
docker compose down
```

## Check the routes

With the container running, use Node.js 24 or later on the host to run the API checks.

```sh
node --test tests/api.test.mjs
```

| Route | Behaviour |
| --- | --- |
| `GET /health` | Returns `{"status":"ok"}` for readiness checks outside measured traffic. |
| `GET /api/compute` | Estimates π in 5,000,000 steps and returns `steps` and `pi`. |
| `GET /api/delay` | Waits on a 200 ms timer and returns `{"delayMs":200}`. |

The compute handler runs synchronously on the Node.js event loop. Each request
does the same work, so a smaller CPU budget can increase queueing time. The delay
handler yields while it waits, allowing other requests to make progress. Its
200 ms timer excludes any extra time spent waiting for the event loop.

Both workloads are fixed in the server. Query parameters cannot increase them.

## First experiment

Compare 0.25, 0.5 and 1 CPU at a fixed 256 MiB. Use the same work per request
and the same arrival rates for each run. Record achieved requests per second,
p95 latency, HTTP errors and dropped iterations.

The two TypeScript files outline the planned tests. Neither is runnable yet.

| Test | k6 executor | Question |
| --- | --- | --- |
| [Breakpoint](tests/breakpoint.ts) | `ramping-arrival-rate` | At what request rate does latency or reliability degrade? |
| [Average load](tests/load.ts) | `constant-arrival-rate` | Does performance change at a fixed rate below measured capacity? |
