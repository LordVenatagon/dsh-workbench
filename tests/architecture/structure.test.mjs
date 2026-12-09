import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const packages = resolve(root, 'packages');
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(resolve(dir, entry.name)) : [resolve(dir, entry.name)]);
const normalized = p => relative(root, p).replaceAll('\\', '/');
const exports = new Map([
  ['@worknerve/contracts/structure', 'packages/contracts/src/structure.ts'],
  ['@worknerve/core/structure', 'packages/worknerve/src/index.ts'],
  ['@worknerve/presentation/structure', 'packages/presentation/src/index.ts']
]);
function allowed(from, to) {
  const src = from.split('/')[1], dst = to.split('/')[1];
  if (!from.startsWith('packages/') || !to.startsWith('packages/')) return false;
  if (src === 'contracts') return dst === 'contracts';
  if (src === 'presentation') return dst === 'presentation' || dst === 'contracts';
  if (src === 'dsh-plugin') {
    return dst === 'contracts' || (from.includes('/backend/') ? dst === 'worknerve' : dst === 'presentation');
  }
  if (src === 'worknerve') {
    if (dst === 'contracts') return true;
    if (dst !== 'worknerve') return false;
    if (from.endsWith('/src/index.ts')) return to.endsWith('/composition/index.ts');
    if (from.includes('/composition/')) return !to.includes('/composition/');
    return dirname(from) === dirname(to);
  }
  return false;
}

test('current static structure imports resolve to permitted source files', () => {
  const files = walk(packages).filter(p => p.endsWith('.ts'));
  const known = new Set(files.map(normalized));
  const graph = new Map();
  for (const file of files) {
    const from = normalized(file), source = readFileSync(file, 'utf8');
    // Deliberately limited to the current static probe; reject dynamic imports/requires.
    assert.doesNotMatch(source, /\b(?:import|require)\s*\(/);
    const edges = [];
    for (const match of source.matchAll(/\bfrom\s*['"]([^'"]+)['"]/g)) {
      const spec = match[1];
      const to = spec.startsWith('.') ? normalized(resolve(dirname(file), spec)) : exports.get(spec);
      assert.ok(to && known.has(to), `unresolved: ${from} -> ${spec}`);
      assert.ok(allowed(from, to), `forbidden: ${from} -> ${to}`);
      edges.push(to);
    }
    graph.set(from, edges);
  }
  const active = new Set(), done = new Set();
  function visit(node) {
    assert.ok(!active.has(node), `cycle: ${node}`);
    if (done.has(node)) return;
    active.add(node);
    for (const target of graph.get(node) ?? []) visit(target);
    active.delete(node); done.add(node);
  }
  for (const node of graph.keys()) visit(node);
});

test('negative examples reject client-core, domain-infrastructure and reference imports', () => {
  assert.equal(allowed('packages/dsh-plugin/src/client/index.ts', 'packages/worknerve/src/index.ts'), false);
  assert.equal(allowed('packages/worknerve/src/domains/context/index.ts', 'packages/worknerve/src/infrastructure/index.ts'), false);
  assert.equal(allowed('packages/worknerve/src/index.ts', 'verification/legacy/sim03-04/src/sim03/runtime.ts'), false);
});
