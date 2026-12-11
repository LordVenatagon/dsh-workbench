import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium, expect } from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const location = process.env.WORKNERVE_DSH_DESKTOP_ROOT;
if (!location || process.platform !== 'win32') throw Error('Set WORKNERVE_DSH_DESKTOP_ROOT to an approved Windows DSH installation');
const desktop = await realpath(location);
await access(join(desktop, 'DeepSeek Harness.exe'));
const fixtureId = 'worknerve-foundation-probe';
const packageName = '@worknerve/foundation-probe';
const fixtureRoute = '/__worknerve_foundation_probe';
const profileName = 'worknerve-web';
const scratch = join(root, '.nx');
await mkdir(scratch, { recursive: true });
const scratchRoot = await realpath(scratch);
const home = await mkdtemp(join(scratchRoot, 'w50-client-'));
assert.equal(dirname(await realpath(home)), scratchRoot);
const profile = join(home, 'profiles', profileName);
const plugin = join(profile, 'node_modules', '@worknerve', 'foundation-probe');
const temp = join(home, 'temp');
const unload = join(home, 'unload-probe');
const executable = join(desktop, 'DeepSeek Harness.exe');
const cli = join(desktop, 'resources/app.asar/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js');

async function prepare() {
  await mkdir(plugin, { recursive: true });
  await mkdir(temp);
  const disabled = [
    'session-log-deepseek', 'session-telemetry-otel', 'otel', 'llm-deepseek',
    'llm-deepseek-account', 'llm-pi-ai', 'web-search-deepseek'
  ];
  await writeFile(join(profile, 'package.json'), JSON.stringify({
    name: 'worknerve-probe-profile', private: true, dependencies: { [packageName]: '0.0.0' },
    dsh: { profile: { bundles: ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app'] } }
  }));
  await writeFile(join(profile, 'cordis.patch.yml'), [
    ...disabled.map(id => '- id: ' + id + '\n  disabled: true'),
    '- insert:\n    - id: ' + fixtureId + '\n      name: ' + JSON.stringify(packageName)
  ].join('\n') + '\n');
  await writeFile(join(plugin, 'package.json'), JSON.stringify({
    name: packageName, version: '0.0.0', type: 'module',
    exports: { '.': './host.js', './client': './client.js', './package.json': './package.json' },
    dsh: { client: { platform: 'web', inject: [] } }
  }));
  await copyFile(join(root, 'tests/host/fixtures/dsh-foundation-host.mjs'), join(plugin, 'host.js'));
  const result = await build({
    absWorkingDir: root,
    entryPoints: ['tests/host/fixtures/dsh-foundation-client.ts'],
    bundle: true, platform: 'browser', format: 'cjs', external: ['react'], write: false
  });
  const start = 'window.__ModuleLoader__.load({ id: ' + JSON.stringify(packageName) + ', factory(require) {\n';
  await writeFile(join(plugin, 'client.js'), start + 'const module = { exports: {} };\n' +
    result.outputFiles[0].text + '\nreturn module.exports;\n}});\n');
}

let browser;
let host;
let exited;
let hostFailure;
let hostOutput = '';
let hostErrors = '';
try {
  await prepare();
  host = spawn(executable, [
    '--expose-internals', cli, '--profile', profileName, '--host', '127.0.0.1', '--port', '0', '--no-open'
  ], {
    cwd: home, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      SystemRoot: process.env.SystemRoot, PATH: process.env.PATH, TEMP: temp, TMP: temp,
      DSH_HOME: home, ELECTRON_RUN_AS_NODE: '1',
      WORKNERVE_PROBE_BACKEND: join(root, 'packages/dsh-plugin/dist/backend.js'),
      WORKNERVE_PROBE_FIXTURE: join(root, 'tests/fixtures/requirements.mjs'),
      WORKNERVE_PROBE_UNLOAD: unload
    }
  });
  host.once('error', error => { hostFailure = error; });
  exited = new Promise(resolve => host.once('close', resolve));
  host.stdout.setEncoding('utf8').on('data', chunk => { hostOutput += chunk; });
  host.stderr.setEncoding('utf8').on('data', chunk => { hostErrors += chunk; });
  const started = await waitFor(() => {
    const url = hostOutput.match(/^dsh web:\s+(http:\/\/127\.0\.0\.1:\d+\S*)/m)?.[1];
    return hostOutput.includes('WORKNERVE_HOST_ACTIVE') && url;
  });
  const launch = new URL(started);
  assert.equal(launch.hostname, '127.0.0.1');
  const origin = launch.origin;
  assert.equal((await fetch(origin + fixtureRoute)).status, 401);

  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  // The URL carries an ephemeral Host credential. Keep it out of assertion and navigation logs.
  const boot = await page.goto(launch.href, { timeout: 15000 }).catch(() => undefined);
  assert.ok(boot?.ok(), 'DSH Web launcher did not authenticate the fixture browser');
  const control = page.locator('[data-worknerve-probe]');
  await expect(control).toContainText('R-101', { timeout: 10000 });
  await expect(page.locator('html[data-worknerve-probe-mounted]')).toHaveCount(1);
  await expect(control).not.toContainText('R-102');
  assert.equal((await page.request.get(origin + fixtureRoute + '?subject=B')).status(), 400);
  console.log('DSH Web client mounted in the Host React renderer and used the admitted Peer route.');

  await writeFile(unload, '');
  await waitFor(() => hostOutput.includes('WORKNERVE_HOST_RELEASED'));
  await expect(control).toHaveCount(0, { timeout: 10000 });
  await expect(page.locator('html[data-worknerve-probe-mounted]')).toHaveCount(0);
  const removedRoute = await page.request.get(origin + fixtureRoute);
  assert.doesNotMatch(removedRoute.headers()['content-type'] ?? '', /application\/json/);
  assert.doesNotMatch(await removedRoute.text(), /R-101/);
  console.log('DSH Web removed the client slot, withdrew the probe route and released the backend through Loader.');
} catch (error) {
  const safe = hostErrors.trim().split(/\r?\n/).slice(-6).join('\n').replace(/https?:\/\/\S+/g, '[url omitted]');
  if (safe) console.error(safe);
  throw error;
} finally {
  try {
    await browser?.close();
  } finally {
    if (host && host.exitCode === null && host.signalCode === null) host.kill();
    if (exited) {
      const stopped = await Promise.race([
        exited.then(() => true),
        delay(5000, false, { ref: false })
      ]);
      assert.ok(stopped, 'DSH Web test Host did not exit; temporary home retained');
    }
    assert.equal(dirname(await realpath(home)), scratchRoot);
    await rm(home, { recursive: true });
  }
}

async function waitFor(observe) {
  for (let elapsed = 0; elapsed < 15000; elapsed += 100) {
    const result = observe();
    if (result) return result;
    if (hostFailure) throw hostFailure;
    if (host.exitCode !== null || host.signalCode !== null) break;
    await delay(100);
  }
  throw Error('DSH Web did not reach the expected fixture state');
}
