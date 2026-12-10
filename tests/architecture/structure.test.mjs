import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const checker = join(root, 'scripts', 'check-architecture.mjs');

function scratchWorkspace(t) {
  const temp = realpathSync(tmpdir());
  const workspace = realpathSync(mkdtempSync(join(temp, 'worknerve-architecture-')));
  assert.equal(dirname(workspace), temp);
  t.after(() => rmSync(workspace, { recursive: true, force: true }));
  for (const pkg of ['contracts', 'presentation', 'worknerve', 'dsh-plugin']) {
    const relative = join('packages', pkg);
    mkdirSync(join(workspace, relative), { recursive: true });
    cpSync(join(root, relative, 'src'), join(workspace, relative, 'src'), { recursive: true });
    cpSync(join(root, relative, 'package.json'), join(workspace, relative, 'package.json'));
  }
  return workspace;
}

function rejects(command, args, cwd, pattern) {
  const result = spawnSync(process.execPath, [command, ...args], { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, pattern);
}

const sourceCases = [
  ['client side-effect import', 'dsh-plugin/src/client/bad.ts',
    "import '@worknerve/core/structure';", /Forbidden or unresolved import.*core\/structure/],
  ['backend private store read', 'dsh-plugin/src/backend/bad.ts',
    "import '../../../worknerve/src/infrastructure/index.ts';", /Forbidden or unresolved import.*infrastructure/],
  ['pure domain I/O import', 'worknerve/src/domains/context/bad.ts',
    "import 'node:fs';", /Forbidden or unresolved import.*node:fs/],
  ['pure domain Effect import', 'worknerve/src/domains/context/bad.ts',
    "import type { Effect } from 'effect';", /Forbidden or unresolved import.*effect/],
  ['client barrel re-export', 'dsh-plugin/src/client/bad.ts',
    "export * from '../backend/index.ts';", /Forbidden or unresolved import.*backend/],
  ['type alias to a private path', 'dsh-plugin/src/client/bad.ts',
    "export type Alias = typeof import('#server/private');", /Forbidden or unresolved import.*#server/],
  ['dynamic import', 'dsh-plugin/src/client/bad.ts',
    "const spec = '../backend/index.ts'; void import(spec);", /Dynamic or CommonJS loading/],
  ['independent test oracle import', 'worknerve/src/capabilities/bad.ts',
    "export * from '../../../../tests/fixtures/requirements.mjs';", /Forbidden or unresolved import.*tests\/fixtures/],
  ['cross-domain import', 'worknerve/src/domains/context/bad.ts',
    "export { owner } from '../binding/index.ts';", /Forbidden or unresolved import.*binding/]
];

for (const [label, file, code, pattern] of sourceCases) {
  test('source checker rejects ' + label, t => {
    const workspace = scratchWorkspace(t);
    writeFileSync(join(workspace, 'packages', file), code);
    rejects(checker, [workspace, '--source-only'], workspace, pattern);
  });
}

test('bundle checker independently rejects a reachable backend input in the client bundle', t => {
  const workspace = scratchWorkspace(t);
  writeFileSync(join(workspace, 'packages/dsh-plugin/src/backend/index.ts'), 'export const marker = "backend";');
  writeFileSync(join(workspace, 'packages/dsh-plugin/src/client/index.ts'), 'export { marker } from "../backend/index.ts";');
  rejects(checker, [workspace, '--bundle-only'], workspace, /^Error: Forbidden bundle input .*backend/m);
});

test('package checker rejects an extra core export for an internal owner', t => {
  const workspace = scratchWorkspace(t);
  const path = join(workspace, 'packages/worknerve/package.json');
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  manifest.exports['./data-owner'] = {
    types: './src/kernels/data/index.ts',
    'worknerve-source': './src/kernels/data/index.ts',
    default: './dist/data-owner.js'
  };
  writeFileSync(path, JSON.stringify(manifest));
  writeFileSync(join(workspace, 'packages/dsh-plugin/src/backend/index.ts'),
    'export { owner } from "@worknerve/core/data-owner";');
  rejects(checker, [workspace], workspace, /Core must expose only the structure entry/);
});

test('package checker rejects a structure export repointed at an internal owner', t => {
  const workspace = scratchWorkspace(t);
  const path = join(workspace, 'packages/worknerve/package.json');
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  const entry = manifest.exports['./structure'];
  entry.types = './src/kernels/data/index.ts';
  entry['worknerve-source'] = entry.types;
  writeFileSync(path, JSON.stringify(manifest));
  rejects(checker, [workspace], workspace, /Core structure export must point to its public entry/);
});

test('bundle checker rejects a direct backend edge to an internal core module', t => {
  const workspace = scratchWorkspace(t);
  const data = join(workspace, 'packages/worknerve/src/kernels/data/index.ts');
  writeFileSync(data, readFileSync(data, 'utf8') + '\nexport const marker = "data";');
  writeFileSync(join(workspace, 'packages/dsh-plugin/src/backend/index.ts'),
    'export { marker } from "../../../worknerve/src/kernels/data/index.ts";');
  writeFileSync(join(workspace, 'packages/dsh-plugin/src/client/index.ts'), 'export const marker = "client";');
  rejects(checker, [workspace, '--bundle-only'], workspace,
    /Forbidden bundle dependency: dsh-plugin\/src\/backend\/index\.ts -> .*kernels\/data/);
});

test('core source and bundle reject an internal owner re-exported through composition', t => {
  const workspace = scratchWorkspace(t);
  const composition = join(workspace, 'packages/worknerve/src/composition/index.ts');
  writeFileSync(composition, readFileSync(composition, 'utf8') +
    '\nexport { owner as dataOwner } from "../kernels/data/index.ts";');
  const entry = join(workspace, 'packages/worknerve/src/index.ts');
  writeFileSync(entry, readFileSync(entry, 'utf8') +
    '\nexport { dataOwner as status } from "./composition/index.ts";');
  writeFileSync(join(workspace, 'packages/dsh-plugin/src/backend/index.ts'), 'export const marker = "backend";');
  writeFileSync(join(workspace, 'packages/dsh-plugin/src/client/index.ts'), 'export const marker = "client";');

  rejects(checker, [workspace, '--source-only'], workspace, /Unapproved core source export/);
  rejects(checker, [workspace, '--bundle-only'], workspace, /Unapproved core bundle export/);
});

test('workspace boundary rejects a production dependency on a build tool', t => {
  const workspace = scratchWorkspace(t);
  const path = join(workspace, 'packages/worknerve/package.json');
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  manifest.dependencies.esbuild = 'catalog:';
  writeFileSync(path, JSON.stringify(manifest));
  rejects(checker, [workspace, '--source-only'], workspace, /Forbidden production dependency.*esbuild/);
});

test('Syncpack rejects a literal dependency version even when it matches the catalog', t => {
  const workspace = scratchWorkspace(t);
  for (const file of ['.syncpackrc.json', 'pnpm-workspace.yaml']) {
    cpSync(join(root, file), join(workspace, file));
  }
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  manifest.devDependencies.typescript = '6.0.3';
  writeFileSync(join(workspace, 'package.json'), JSON.stringify(manifest));
  const syncpack = fileURLToPath(import.meta.resolve('syncpack/package.json'));
  const { bin } = JSON.parse(readFileSync(syncpack, 'utf8'));
  rejects(join(dirname(syncpack), bin.syncpack),
    ['lint', '--config', '.syncpackrc.json'], workspace, /typescript.*6\.0\.3|catalog:.*typescript/s);
});
