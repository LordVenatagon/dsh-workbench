import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBackendStructureProbe } from '@worknerve/dsh-plugin/backend';
import { clientStructureLabel } from '@worknerve/dsh-plugin/client';

test('real module assembly contains the six domains and four kernels', () => {
  const probe = createBackendStructureProbe();
  const owners = probe.report().owners;
  assert.deepEqual(owners.filter(o => o.kind === 'domain').map(o => o.id).sort(),
    ['adapter', 'binding', 'context', 'evolution', 'integration', 'perception']);
  assert.deepEqual(owners.filter(o => o.kind === 'kernel').map(o => o.id).sort(),
    ['authorization', 'data', 'reactive', 'transaction']);
  assert.equal(new Set(owners.map(o => o.id)).size, owners.length);
});

test('probe lifecycle never enables unimplemented business operations', () => {
  const probe = createBackendStructureProbe();
  assert.equal(probe.report().lifecycle, 'stopped');
  assert.deepEqual(probe.request(), { status: 'unavailable' });
  probe.start();
  assert.equal(clientStructureLabel(probe.report()), 'Structure: started; business: unavailable');
  assert.deepEqual(probe.request(), { status: 'unavailable' });
  probe.stop();
  probe.stop();
  assert.equal(probe.report().lifecycle, 'stopped');
  probe.start();
  assert.equal(probe.report().availability, 'unavailable');
  probe.stop();
});

test('each pending domain and kernel supplies its own unavailable boundary', () => {
  const probe = createBackendStructureProbe();
  probe.start();
  for (const owner of ['adapter', 'binding', 'evolution', 'integration', 'perception',
    'data', 'reactive', 'transaction']) {
    assert.deepEqual(probe.probeOwner(owner), { status: 'unavailable' }, owner);
  }
  assert.deepEqual(probe.probeOwner('unknown'), { status: 'unsupported' });
  probe.stop();
});
