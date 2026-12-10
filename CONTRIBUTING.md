# Contributing / 贡献指南

WorkNerve is currently pre-M1. The project-level [Apache License 2.0](LICENSE) applies to original and validly contributed materials the project has the right to license. Public access alone does not grant rights to third-party or unverified historical materials. Submit only material you have the right to share. No CLA or DCO policy is in force by this document.

当前处于正式工程前准备；请先阅读 [README](README.md)、[产品路线](docs/PRODUCT-ROADMAP.md)、[J06](docs/architecture/software/README.md#j06)、对应 DD、[AGENTS](AGENTS.md) 与 [GOV](docs/DEVELOPMENT-GOVERNANCE.md)。贡献不自动构成任务授权；团队治理 PR #27 仍是候选。

## Workflow / 协作流程

1. Check existing [issues and pull requests](https://github.com/LordVenatagon/dsh-worknerve/issues). Discuss substantial architecture, security, protocol or product changes before implementation. Link the existing work item; avoid duplicate proposals and overlapping edits.
2. Use an authorized task branch based on an explicit main SHA. Record scope, shared contract ownership, dependencies, independent acceptance criteria and non-goals. For substantial changes follow GOV-001/002/003; local reversible implementation is delegated within the accepted scope.
3. Follow the actual workspace and scripts, not historical simulation build commands. See [engineering and verification](docs/architecture/software/ENGINEERING.md). Do not claim an unrun check passed. Preserve existing independent fixtures, frozen artifacts and #10/PR #21; no access to sealed inputs, real enterprise systems or external artifacts without explicit authorization.
4. Use the [PR template](.github/pull_request_template.md). Attach tested SHA, commands, results (including failures/skips), evidence links, limitations, changed contracts and rollback path. Human review, merge, task acceptance and release are separate.
5. Keep effective designs in their existing authority per GOV-002 §8.7; decisions with independent history belong in docs/adr. Coordinate shared package manifests, catalog, lockfile and contracts before concurrent changes.

## Safety and licensing / 安全与许可

Use synthetic data in public tests. Never commit credentials, private enterprise data, internal endpoints, hidden independent oracle or proprietary artifacts. Report vulnerabilities via [SECURITY](SECURITY.md), not public reproduction details. New dependencies must be free/open-source, auditable, license-compatible and justified; verify direct/transitive versions, source and integrity before admission. Do not assume a publicly available repository is licensed for reuse. Do not enable bots, external telemetry or paid services without approval.

## License / 项目级许可证

**Accepted and enacted — 2026-12-10.** The owner explicitly authorized creating the project-level Apache-2.0 LICENSE after the historical cleanup. This supersedes the prior requirement to postpone the root LICENSE until the full historical audit is complete; it does not assert completion of that audit. [LICENSE](LICENSE) contains the standard Apache License, Version 2.0, without project-specific edits.

Scope: original WorkNerve source, tests/synthetic fixtures, build/configuration scripts, original documentation/diagrams and contributions, to the extent the applicable rights holders have the rights to license them. Existing third-party code, content, notices and attribution remain governed by their own terms; third-party DSH/upstream code, trademarks, fonts and data are not automatically relicensed. Materials whose provenance or redistribution permission is unverified are not granted additional rights merely by inclusion in this repository. Independently maintained enterprise adapters and private business assets are not automatically covered; private data/credentials/hidden oracles must not enter this repository. Exclusion from Apache-2.0 is not permission to distribute otherwise unlicensed material; remediate any such finding separately.

项目级 Apache-2.0 已正式落地，未核实历史资产及第三方材料不自动取得新授权。依赖许可闭包、必要的第三方通知与归属仍在对应资产或正式发布前核实。此次仅新增根 LICENSE 和同步文档，不增设 CLA/DCO，不虚构版权主体，不批量添加 SPDX 头或 package license 字段，不授权发布。

### Historical asset rights audit / 历史资产权属核查（Open）

2026-12-10 static inventory at [556c604](https://github.com/LordVenatagon/dsh-worknerve/tree/556c604d2519635962d2fe9d58697ddd62c5b17c): complete Git tree (251 files; not truncated); no file named LICENSE/COPYING/NOTICE/COPYRIGHT in the expanded tree. The latest 100 main commit author accounts were LordVenatagon; original import [4791e4b](https://github.com/LordVenatagon/dsh-worknerve/commit/4791e4b9f9fb41379c9c772144ef841d9395079c) was attributed to github-actions[bot]. These are provenance clues, not proof of authorship, employment/IP ownership or permission. This is not an exhaustive contributor/history audit.

| Asset group | Static evidence | Remaining rights evidence / disposition |
| --- | --- | --- |
| packages (30), root/config/scripts/tests and verification (15) | Current source layout, limited prior marker scan; root manifest is private and target dependency lock not yet generated | Confirm original/contributed ownership, employer or third-party rights where applicable, exact dependency/license closure before redistribution; retain valid notices |
| docs (78) | Design documents, original project diagrams and external research references; citations are not redistribution grants | Confirm original text/diagram rights; inspect copied extracts, images and upstream code separately |
| baseline (13) and reference (84) | Frozen HTML and S1 HTML copy have identical blob ffc96857b864ffd35d3877d3e2e3f3659e182537; frozen HTML text scan found no literal HTTP(S) URL, external script/link/img src/href match, @font-face, image/font data URI or obvious license marker. P2.1 and S1/SIM02 READMEs describe synthetic fixtures and project-local derivation | Confirm actual origin of HTML, inline code/icons, image/screenshots and fixture sources; absence of matches is not proof. Review all other candidate/reference files separately |
| Historical archives (8; removed from current main tree) | Prior central-directory and original blob checks recorded in [repository navigation](docs/README.md#5-仓库资产与证据维护); original import preserved | Inspect nested entries and original sources/rights, including distinct historical versions; previous central-directory checks are not extraction, copyright or redistribution verification |
| Historical root evidence (3; removed from current main tree) and other recorded test evidence | Historical reports and simulated data claims | Verify no third-party/private data or protected screenshot content; preserve only lawfully distributable evidence |

**Current-tree cleanup (2026-12-10).** With owner approval, the eight ZIPs, three root regression logs and obsolete handoff checksum were removed from main and remain at [the pinned pre-cleanup commit](https://github.com/LordVenatagon/dsh-worknerve/tree/fcc13a8facabf9447ad536cff9c5aebf092cdf8b). Current-tree redistribution review no longer treats these as current release files, but publicly reachable history remains public: this deletion neither verifies the original distribution rights nor removes historical copies from Git. If unlawful distribution is found, separate remediation is still required. Retained reference, baseline and Pages assets remain subject to the rights audit. No LICENSE was added by that cleanup; the subsequent owner decision enacted the project-level LICENSE as described above.

**Exit / 退出条件.** Owner/actual rights holders confirm the rights to license identified original contributions (including historical assets, subject to their actual ownership and any employer obligations); identify any incorporated third-party material and its terms, attribution and redistribution status; resolve or remove/restrict material lacking lawful distribution rights; verify the exact LICENSE scope and notices. Public Pages also distributes the frozen Atlas HTML, so an exclusion from Apache-2.0 alone is not a remedy for lack of redistribution rights. Confirm the actual copyright attribution separately. The historical audit did not establish those facts, unpack/inspect all ZIP entries or approve a CLA/DCO. The subsequent project-level LICENSE decision is not an affirmative declaration of ownership of every asset. No third-party grant is inferred.


Reference practices: [VS Code contribution guide](https://github.com/microsoft/vscode/wiki/How-to-Contribute), [Apache Superset contribution entry](https://github.com/apache/superset/blob/master/CONTRIBUTING.md). Adopt only project-size-appropriate practices; no new team rules or review threshold are enacted here.
