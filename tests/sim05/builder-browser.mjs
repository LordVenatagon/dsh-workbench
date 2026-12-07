import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { hostname } from 'node:os';
import { resolve } from 'node:path';

// Run only on the public fixture pair under the restricted Builder guest and Codex sandbox.
assert.equal(hostname(), 'sim05-builder');
assert.notEqual(process.getuid(), 0);
const { chromium } = createRequire(import.meta.url)(resolve(process.argv[2]));
const browser = await chromium.launch({ chromiumSandbox: false, timeout: 10_000 });
try {
  const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
  try {
    const page = await context.newPage();
    const response = await page.goto('http://192.0.2.12:8080/health', { timeout: 3_000 });
    assert.equal(response?.status(), 200);
    assert.equal((await page.locator('body').textContent())?.trim(), 'sim05-public');
    for (const url of ['http://192.0.2.12:8081/health', 'http://10.0.2.2:19170/']) {
      await assert.rejects(page.goto(url, { timeout: 650 }));
    }
    console.log(JSON.stringify({ browser: browser.version(), business: 'allowed', control: 'blocked', host: 'blocked' }));
  } finally {
    await context.close();
  }
} finally {
  await browser.close();
}
