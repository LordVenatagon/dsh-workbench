# Contracts

Canonical authority remains [rc.2 schema](../../reference/S1-RC02-05/schemas/protocol.json) and [C08](../../docs/adapter/T02-INTEGRATION-CONTRACT.md). No copied schema or new business wire/ABI. The only present export is a private developer structure-report type. Canonical codec and capability/adapter subpaths await M1 and DP01; see [STRUCTURE §1.1](../../docs/architecture/software/STRUCTURE.md).

### M1 rc.2 executable validation probe

The root integration suite includes `tests/integration/canonical-rc02.test.mjs`.
It compiles the single frozen schema with locked Ajv 2020 and format validation,
then checks the original fixture plus malformed input and trusted-epoch mismatch.
No fixtures or schema bytes are changed. The `strictTypes` exception is limited
to Ajv's schema-authoring lint for the existing typeless refinements; runtime
validation, formats, no coercion and no stripping remain enabled.

This is a development-only probe, not a product codec export or authorization.
The production source/bundle gate currently permits workspace-only runtime
dependencies and does not admit the frozen reference asset. The product codec
still needs a reviewed, narrowly admitted source/generated-artifact boundary with
build-graph and client-bundle negative checks. Do not relax the existing gate or
treat structural validation as trusted extension registration or access approval.
