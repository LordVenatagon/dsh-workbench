import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const reference = new URL('../../reference/S1-RC02-05/', import.meta.url);
const schema = readFileSync(new URL('schemas/protocol.json', reference));
// rc.2 uses typed refs with typeless property refinements under allOf. Disable only Ajv's schema-authoring lint for these fragments; runtime constraints and formats remain in force.
const ajv = new Ajv2020({ strict: true, strictTypes: false });
addFormats(ajv);
const validateSnapshot = ajv.compile(JSON.parse(schema));
const fixture = JSON.parse(readFileSync(new URL('fixtures/default.json', reference)));

// The only permission-related assertion in this probe is boundary consistency.
// The expected epoch is supplied independently by the trusted caller; a schema pass grants no permission.
function decodeAtExpectedEpoch(input, expectedEpoch) {
  if (!validateSnapshot(input)) return { ok: false, failure: 'invalid-envelope' };
  if (typeof expectedEpoch !== 'string' || expectedEpoch.length === 0 || input.accessEpoch !== expectedEpoch) {
    return { ok: false, failure: 'epoch-mismatch' };
  }
  return { ok: true, value: input };
}

test('rc.2 codec compiles the frozen authority and validates its original fixture without coercion', () => {
  assert.equal(createHash('sha256').update(schema).digest('hex'),
    '711dc82b546c6670696f68164b25fd9487cb3cef07bf2bcdac9769a428c93ea2');
  const expectedEpoch = 'fixture-only';
  assert.equal(fixture.accessEpoch, expectedEpoch);
  const before = structuredClone(fixture);
  const result = decodeAtExpectedEpoch(fixture, expectedEpoch);
  assert.deepEqual(result, { ok: true, value: before });
  assert.deepEqual(fixture, before);
});

test('rc.2 codec rejects revision coercion, unknown keys, invalid timestamps, wrong version and missing epoch', () => {
  for (const input of [
    { ...fixture, revision: String(fixture.revision) },
    { ...fixture, unexpected: 'not part of rc.2' },
    { ...fixture, generatedAt: '2026-02-30T01:00:00Z' },
    { ...fixture, protocolVersion: '1.0.0' },
    { ...fixture, accessEpoch: undefined },
  ]) {
    assert.deepEqual(decodeAtExpectedEpoch(input, fixture.accessEpoch), { ok: false, failure: 'invalid-envelope' });
  }
});

test('a structurally valid snapshot is rejected for a missing or mismatched trusted epoch', () => {
  assert.equal(validateSnapshot(fixture), true);
  for (const expectedEpoch of [undefined, '', fixture.accessEpoch + '-other']) {
    assert.deepEqual(decodeAtExpectedEpoch(fixture, expectedEpoch), { ok: false, failure: 'epoch-mismatch' });
  }
});
