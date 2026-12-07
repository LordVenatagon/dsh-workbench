import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { chromium } from 'playwright-core';
import { observeFixture } from './browser-observation.ts';

const outside = createServer((_req, res) => {
  outsideHits++;
  res.end();
});
let outsideHits = 0;
const originOf = async (server: typeof outside) => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  return `http://127.0.0.1:${address.port}`;
};
const outsideOrigin = await originOf(outside);
const requests: string[] = [];
const slowStarted = Promise.withResolvers<void>();
const server = createServer((req, res) => {
  requests.push(`${req.method} ${req.url}`);
  switch (req.url) {
    case '/':
      res.setHeader('Content-Type', 'text/html');
      res.end(`<button>Read fixture</button><output></output><script>
        document.querySelector('button').onclick = async () => {
          const read = (url, method = 'GET') => fetch(url, { method }).then(res => res.status, () => 0);
          document.querySelector('output').textContent = JSON.stringify([
            await read('/fixture?page=2'), await read('/jump'),
            await read('/fixture?page=1'), await read('/fixture?page=2', 'POST'),
            await read('/control'), await read(${JSON.stringify(outsideOrigin)}),
            await read('/expired'), await read('/fixture?page=2'),
          ]);
        };
      </script>`);
      break;
    case '/fixture?page=2':
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Set-Cookie', 'fixtureCookie=synthetic-secret; HttpOnly');
      res.end(JSON.stringify({ count: 1, rows: ['untrusted text'], token: 'synthetic-secret' }));
      break;
    case '/expired':
      res.writeHead(401).end();
      break;
    case '/jump':
      res.writeHead(302, { location: outsideOrigin }).end();
      break;
    case '/slow':
      slowStarted.resolve();
      setTimeout(() => res.end(), 500).unref();
      break;
    default:
      res.writeHead(500).end();
  }
});

try {
  const origin = await originOf(server);
  const browser = await chromium.launch({
    channel: process.env.DSH_SIM05_BROWSER_CHANNEL ?? 'msedge', headless: true, chromiumSandbox: true,
  });
  try {
    const grants = [
      { key: 'fixture-page', pathAndQuery: '/' },
      { key: 'fixture-read', pathAndQuery: '/fixture?page=2', fields: ['count', 'rows'] },
      { key: 'fixture-expired', pathAndQuery: '/expired' },
      { key: 'fixture-redirect', pathAndQuery: '/jump' },
      { key: 'fixture-slow', pathAndQuery: '/slow' },
    ];
    const limits = { requests: 4, timeoutMs: 8_000, jsonBytes: 512 };
    const start = performance.now();
    const cpu = process.cpuUsage();
    const evidence = await observeFixture(browser, origin, grants, limits, async (page) => {
      await page.goto(origin);
      await page.getByRole('button', { name: 'Read fixture' }).click();
      await page.getByRole('status').filter({ hasText: '[200,0,0,0,0,0,401,0]' }).waitFor();
    });
    assert.deepEqual(evidence.map(({ operationKey, status }) => [operationKey, status]), [
      ['fixture-page', 200], ['fixture-read', 200], ['fixture-redirect', 302], ['fixture-expired', 401],
    ]);
    assert.deepEqual(evidence[1].fieldTypes, { count: 'number', rows: 'array' });
    assert.doesNotMatch(JSON.stringify(evidence), /synthetic-secret|untrusted text|127\.0\.0\.1|page=2/);
    assert.equal(outsideHits, 0);
    assert.deepEqual(requests, ['GET /', 'GET /fixture?page=2', 'GET /jump', 'GET /expired']);
    const elapsedMs = Math.round(performance.now() - start);
    const usage = process.cpuUsage(cpu);
    await assert.rejects(observeFixture(browser, origin, grants, { ...limits, requests: 1 }, async (page) => {
      await page.goto(origin);
      await page.evaluate(() => fetch('/expired').catch(() => null));
    }), /budget exceeded/);
    const abort = new AbortController();
    const cancellation = observeFixture(browser, origin, grants, limits, async (page) => {
      await page.goto(origin);
      await page.evaluate(() => fetch('/slow'));
    }, abort.signal);
    void slowStarted.promise.then(() => abort.abort());
    await assert.rejects(cancellation, { name: 'AbortError' });
    console.log(JSON.stringify({ browser: browser.version(), elapsedMs, cpuMs: Math.round((usage.user + usage.system) / 1000),
      nodeRssMiB: Math.round(process.memoryUsage.rss() / 2 ** 20), observedRequests: evidence.length }));
  } finally {
    await browser.close();
  }
} finally {
  server.closeAllConnections();
  outside.closeAllConnections();
  server.close();
  outside.close();
}
