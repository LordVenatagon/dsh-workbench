# Contributing / 贡献指南

WorkNerve is currently pre-M1. Public repository access is not a grant of an open-source license. The project license is pending owner and rights-holder confirmation; do not assume redistribution, commercial reuse or relicensing permission. Submit only material you have the right to share. No CLA or DCO policy is in force by this document.

当前处于正式工程前准备；请先阅读 [README](README.md)、[产品路线](docs/PRODUCT-ROADMAP.md)、[J06](docs/architecture/software/README.md#j06)、对应 DD、[AGENTS](AGENTS.md) 与 [GOV](docs/DEVELOPMENT-GOVERNANCE.md)。贡献不自动构成任务授权；团队治理 PR #27 仍是候选。

## Workflow / 协作流程

1. Check existing [issues and pull requests](https://github.com/LordVenatagon/dsh-worknerve/issues). Discuss substantial architecture, security, protocol or product changes before implementation. Link the existing work item; avoid duplicate proposals and overlapping edits.
2. Use an authorized task branch based on an explicit main SHA. Record scope, shared contract ownership, dependencies, independent acceptance criteria and non-goals. For substantial changes follow GOV-001/002/003; local reversible implementation is delegated within the accepted scope.
3. Follow the actual workspace and scripts, not historical simulation build commands. See [engineering and verification](docs/architecture/software/ENGINEERING.md). Do not claim an unrun check passed. Preserve existing independent fixtures, frozen artifacts and #10/PR #21; no access to sealed inputs, real enterprise systems or external artifacts without explicit authorization.
4. Use the [PR template](.github/pull_request_template.md). Attach tested SHA, commands, results (including failures/skips), evidence links, limitations, changed contracts and rollback path. Human review, merge, task acceptance and release are separate.
5. Keep effective designs in their existing authority per GOV-002 §8.7; decisions with independent history belong in docs/adr. Coordinate shared package manifests, catalog, lockfile and contracts before concurrent changes.

## Safety and licensing / 安全与许可

Use synthetic data in public tests. Never commit credentials, private enterprise data, internal endpoints, hidden independent oracle or proprietary artifacts. Report vulnerabilities via [SECURITY](SECURITY.md), not public reproduction details. New dependencies must be free/open-source, auditable, license-compatible and justified; verify direct/transitive versions, source and integrity before admission. Do not assume a publicly available repository is licensed for reuse. Do not enable bots, external telemetry or paid services without approval.

## License decision / 许可证待确认

Candidate: Apache-2.0 (permissive, explicit contributor patent grant, notices and change marking); MIT (simpler permissive terms), MPL-2.0 (file-level reciprocal licensing), AGPL-3.0 (strong reciprocal and modified network service source obligations) are alternatives. Apache-2.0 is recommended for enterprise integration and independently maintained adapters, not yet accepted. Before adding LICENSE/package license fields, confirm rights to original source/docs/images and provenance of incorporated third-party assets, record applicable notices and resolve incompatible licenses. No automatic relicensing of third-party materials. See [license comparisons](https://choosealicense.com/licenses/) and [no license](https://choosealicense.com/no-permission/).

Reference practices: [VS Code contribution guide](https://github.com/microsoft/vscode/wiki/How-to-Contribute), [Apache Superset contribution entry](https://github.com/apache/superset/blob/master/CONTRIBUTING.md). Adopt only project-size-appropriate practices; no new team rules or review threshold are enacted here.
