import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const worktree = realpathSync(process.cwd());
const location = process.env.WORKNERVE_DSH_DESKTOP_ROOT;
if (!location || process.platform !== 'win32') throw Error('Set WORKNERVE_DSH_DESKTOP_ROOT to an approved Windows DSH desktop installation');
const desktopRoot = realpathSync(location);
const scratchRoot = join(worktree, '.nx');
mkdirSync(scratchRoot, { recursive: true });
const scratch = realpathSync(scratchRoot);
const home = realpathSync(mkdtempSync(join(scratch, 'w50-loader-')));
assert.equal(dirname(home), scratch);
const profile = join(home, 'profiles', 'worknerve-fixture');
const temp = join(home, 'temp');
mkdirSync(profile, { recursive: true });
mkdirSync(temp);
const executable = join(desktopRoot, 'DeepSeek Harness.exe');
const archive = join(desktopRoot, 'resources', 'app.asar');
const cli = join(archive, 'dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js');
const backend = pathToFileURL(join(worktree, 'packages/dsh-plugin/dist/backend.js')).href;
const fixture = pathToFileURL(join(worktree, 'tests/fixtures/requirements.mjs')).href;
const env = {
  SystemRoot: process.env.SystemRoot, PATH: process.env.PATH, TEMP: temp, TMP: temp,
  DSH_HOME: home, ELECTRON_RUN_AS_NODE: '1'
};
function dsh(...args) {
  return spawnSync(executable, ['--expose-internals', cli, '--profile', 'worknerve-fixture', ...args], {
    env, cwd: home, encoding: 'utf8', timeout: 10000, windowsHide: true
  });
}
try {
  writeFileSync(join(profile, 'package.json'), JSON.stringify({
    name: 'dsh-profile-worknerve-fixture', private: true, dsh: { profile: { bundles: [] } }
  }) + '\n');
  writeFileSync(join(profile, 'cordis.patch.yml'), '- insert:\n    - id: worknerve-fixture\n      name: ./fixture.mjs\n');
  writeFileSync(join(profile, 'fixture.mjs'), [
    'import assert from "node:assert/strict";',
    'import { readFileSync } from "node:fs";',
    'const cordis = JSON.parse(readFileSync(' + JSON.stringify(join(archive, 'dsh/node_modules/@deepseek-ai/cordis/package.json')) + ', "utf8"));',
    'import { createManagedBackendRuntime } from ' + JSON.stringify(backend) + ';',
    'import { publicFixture } from ' + JSON.stringify(fixture) + ';',
    'export const name = "worknerve-fixture";',
    'export async function apply(ctx) {',
    '  const runtime = createManagedBackendRuntime({ ports: publicFixture() });',
    '  ctx.effect(() => async () => {',
    '    assert.equal(await runtime.close(), "closed");',
    '    assert.deepEqual(await runtime.openView("A").query({ capability: "requirements.read" }), {status:"unavailable"});',
    '    console.log("WORKNERVE_LOADER_RELEASED");',
    '  });',
    '  assert.equal(await runtime.start(), "started");',
    '  const first = await runtime.openView("A").query({capability:"requirements.read"});',
    '  assert.equal(first.status,"ok");',
    '  assert.deepEqual(first.requirements.map(item => item.id), ["R-101"]);',
    '  assert.deepEqual(await runtime.openView("B").query({capability:"requirements.read", requirementId:"R-101"}), {status:"unavailable"});',
    '  console.log("WORKNERVE_LOADER_ACTIVE", process.version, "Cordis", cordis.version);',
    '  setImmediate(() => ctx.fiber.dispose().then(() => console.log("WORKNERVE_LOADER_UNLOADED"), () => { process.exitCode=1; }));',
    '}'
  ].join('\n'));
  const dump = dsh('--dump-config');
  const rows = [...(dump.stdout ?? '').matchAll(/^\s*-\s*id:\s*([^\s]+)\s*$/gm)].map(x=>x[1]);
  console.log(JSON.stringify({dumpStatus:dump.status,rows,stderr:(dump.stderr ?? '').split(/\r?\n/).filter(Boolean).slice(0,6)}));
  if (dump.status !== 0 || JSON.stringify(rows) !== JSON.stringify(['worknerve-fixture'])) process.exitCode = 2;
  else {
    const run = dsh();
    console.log(JSON.stringify({status:run.status,error:run.error?.code,output:(run.stdout??'').split(/\r?\n/).filter(Boolean).slice(-14),stderr:(run.stderr??'').split(/\r?\n/).filter(Boolean).slice(-14)}));
    if (run.status !== 0 || !['ACTIVE','RELEASED','UNLOADED'].every(x=>run.stdout?.includes('WORKNERVE_LOADER_'+x))) process.exitCode=1;
  }
} finally {
  if (dirname(realpathSync(home)) !== scratch) throw Error('Unexpected host probe path');
  rmSync(home,{recursive:true});
}
