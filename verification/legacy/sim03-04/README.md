# Historical SIM03 / SIM04 engineering verification

This is the relocated, accepted synthetic verification slice, not a production package. Original tree and evidence: [e8a00f1](https://github.com/LordVenatagon/dsh-worknerve/tree/e8a00f1a1974cf487de151bd20bf9b2c45d79023), Issues [#4](https://github.com/LordVenatagon/dsh-worknerve/issues/4) and [#9](https://github.com/LordVenatagon/dsh-worknerve/issues/9), reports [SIM03](../../../docs/reports/WB-TASK-002.md) and [SIM04](../../../docs/reports/WB-TASK-004.md). The src/tests relative layout is preserved; only SIM03's canonical schema relative path changes to keep the original reference file. Oracles, assertions and fixtures are unchanged. No import from product packages into this directory or vice versa.

## Reproduction

These relocated files are archival verification inputs, not a workspace project. The current root install/typecheck/test does not traverse or import this directory. To run the original accepted slice, use a separate fixed historical worktree:

```sh
git worktree add --detach ../worknerve-legacy e8a00f1a1974cf487de151bd20bf9b2c45d79023
cd ../worknerve-legacy
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
```

Historical Node 24.16.0 / pnpm 12.18.0 and the original lock/CI remain at that commit; no need to install those dependencies into current main. Do not adapt old expected results to fit new product code. Reuse an independent public fixture or algorithm only when the new implementation calls for it and verify the corresponding behavior. #10/PR21 remains independent; do not read or modify its sealed assets, or blindly merge its old root configuration.
