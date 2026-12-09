# Security policy / 安全报告

## Supported versions

WorkNerve is pre-M1 and has no supported production release. Historical simulations and public Atlas demos are research/verification assets, not a supported enterprise deployment. The repository does not promise a response SLA or remediation timeline.

## Reporting / 私下报告

Do not publish secrets, real enterprise data, exploit reproduction details or private system identifiers in Issues, PRs or public discussions. If GitHub private vulnerability reporting is enabled, use the repository [Security advisories](https://github.com/LordVenatagon/dsh-worknerve/security/advisories) page and select Report a vulnerability. Otherwise request a private contact from the maintainer through a public issue **without vulnerability details**, or use an already agreed private maintainer channel. This document does not claim private reporting has been enabled.

Provide affected commit/version, a minimal synthetic reproduction, observed versus expected behavior, impact, required privileges and safe evidence. Do not test other people's enterprise systems, credentials or third-party services without authorization. Do not include sealed independent verification inputs.

## Scope and handling

Relevant risks include permission/tenant leakage, stale authorization delivery, adapter artifact trust and execution, secret exposure, persistence integrity/recovery, supply-chain compromise and unsafe host integration. A process boundary or passing synthetic tests does not establish security isolation. Maintain exact artifact hashes and dependency provenance; assess vulnerabilities and license obligations before admitting or updating dependencies. Use least-privilege CI, approved install scripts, and no real enterprise credentials in public tests. Actual security gates remain [FR/P2/EP](docs/FIRST-RELEASE-GATES.md) and [J06](docs/architecture/software/README.md#j06). Coordinate disclosure, verification and fixes with the maintainer and affected authorized parties; no production or enterprise access is authorized by this policy.

Reference: [GitHub vulnerability reporting](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting), [Apache Superset security policy](https://github.com/apache/superset/blob/master/SECURITY.md).
