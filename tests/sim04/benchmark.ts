import { performance } from 'node:perf_hooks';
import { scenario } from './scenario.ts';

const size = 100;
const fixture = await scenario();
const loadedAt = performance.now();
const runtime = fixture.createRuntime();
try {
  for (const source of [fixture.orchid, fixture.cedar]) {
    const view = source.enterprise === 'orchid' ? 'teamA' : 'myWork';
    for (let i = 0; i < size; i++) {
      source.update(view, { id: 'BENCH-' + i, kind: 'request', title: 'Synthetic request ' + i, label: 'Resolved' });
    }
  }

  const started = performance.now();
  const cpu = process.cpuUsage();
  const initial = await runtime.sync('alice');
  const materialized = runtime.query('alice');
  if (Object.values(initial).some(result => result.state !== 'ready') || materialized?.entities.length !== 214) {
    throw new Error('Benchmark failed to finish its two scoped reads');
  }
  const initialMs = performance.now() - started;
  const requests = fixture.orchid.count() + fixture.cedar.count();
  fixture.change();
  const incrementalStart = performance.now();
  await runtime.sync('alice');
  const incrementalMs = performance.now() - incrementalStart;
  const incrementalRequests = fixture.orchid.count() + fixture.cedar.count() - requests;
  const pause = fixture.orchid.pausePage();
  const controller = new AbortController();
  const stopped = runtime.sync('alice', { signal: controller.signal });
  await pause.started;
  const cancelStart = performance.now();
  controller.abort();
  await stopped;
  pause.release();
  console.log(JSON.stringify({
    sources: 2, entities: materialized.entities.length, setupMs: started - loadedAt,
    initialMs, incrementalMs, cancelMs: performance.now() - cancelStart,
    initialRequests: requests, incrementalRequests,
    cpuMs: (Object.values(process.cpuUsage(cpu)).reduce((a,b) => a+b,0)) / 1000,
    rssMiB: process.memoryUsage.rss() / (1024 * 1024),
  }));
} finally {
  runtime.close();
  await fixture.close();
}
