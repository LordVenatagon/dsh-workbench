import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
test('synthetic candidate B is incompatible with fixture A', () => {
  assert.equal(existsSync(new URL('./governance-gate-fixture.json', import.meta.url)), false);
});
