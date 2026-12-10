<div align="center">

# DSH WorkNerve

**Open, adaptive business perception infrastructure for people and agents.**

Connect. Understand. Perceive. Collaborate.

[中文](README.md) | English

[Vision](docs/PRODUCT-VISION.md) · [Current software design](docs/architecture/software/README.md#j06) · [Engineering plan](docs/architecture/software/ENGINEERING.md) · [Documentation](docs/README.md) · [Atlas prototype demo](https://lordvenatagon.github.io/dsh-worknerve/)

</div>

> **Current stage: pre-engineering readiness (pre-M1).** The target source layout is on main and the J06 / DD-01–12 formal design baseline has been approved through F1–F5. Full M1 and remaining T-DoD closure remain open. No installable production release, verified real DSH integration or enterprise production integration exists. See [J06](docs/architecture/software/README.md#j06), [J04/J05](docs/architecture/software/ENGINEERING.md) and authorized issues for gates and progress.

## What WorkNerve is

Enterprise requirements, code, build and test systems already exist, but people and agents still spend time reconstructing context, checking progress and connecting execution evidence. WorkNerve connects these systems into a traceable, authorized, evolving business understanding. Workbench is its human-facing observation space; DSH is the native host prioritized for the first major generation, while the business core remains independent.

WorkNerve is not a replacement for Jira, GitLab, Jenkins or DSH, nor merely a dashboard. Source systems retain authority over official business facts and access. Agent completion is not automatically requirement completion.

| Intended scenario | Intended WorkNerve capability |
| --- | --- |
| Schedule changes, failed deployment, blocked testing | Observe progress and relevant changes in context; preserve sources and unknowns |
| An agent starts a task | Explicit business binding and authorized objectives, constraints, knowledge and evidence |
| Different enterprise platforms, fields and processes | Reuse public adapters and enterprise knowledge extensions; verify mappings and refine them |
| An agent produces code, tests or deliverables | Link evidence to sessions, tasks and requirements without replacing formal acceptance |

## Product roadmap

**First delivery priority: Connected Perception.** In one enterprise with multiple authorized platforms, prioritize the requirement observation workspace, trusted integration, personal perception, business context, native DSH agent binding and feedback governance. Validate in real authorized settings.

**Later within the first major generation:** use feedback from the initial slice to design and build the complete task workspace, system-level adapters, dynamic tasks and workflows, agent collaboration and authorized actions. These are neither prerequisites for the initial slice nor completed features. Other hosts/agents and parallel multi-enterprise observation are deferred to second-generation evaluation.

See the [product roadmap](docs/PRODUCT-ROADMAP.md) for scope and non-goals, and [FR/P2](docs/FIRST-RELEASE-GATES.md) and the roadmap's EP gates for release and pilot acceptance.

## Software architecture

The current design uses **a trusted modular core with six domains and four shared kernels, one composition root, controlled extensions and native DSH integration**. Modular does not mean microservices. A separate trusted process is a preferred topology candidate requiring evidence. Models assist understanding and knowledge evolution, not individual routine acquisition, evaluation or delivery-eligibility decisions.

| Structure | Core responsibility |
| --- | --- |
| Adapter / Integration | Acquisition, mapping, artifacts and instances; execution output starts as untrusted candidates |
| Context / Perception | Authorized queries, evidence and projections; personal observations, impact and changes |
| Binding / Evolution | Native session binding and actual attribution; verified feedback, knowledge correction and validation |
| Data / Transaction | Facts, identity, relations, evidence and atomic commits |
| Authorization / Reactive | Trusted authorization, revocation and delivery boundaries; durable invalidation and recomputation |
| Presentation / DSH integration | Observation, interaction and host integration; no second fact or access authority |

The authoritative runtime diagram, dependency DAG, transaction sequences, interfaces and recovery design live in [J06](docs/architecture/software/README.md#j06) and the [DD-01–12 direct reading index](docs/architecture/software/README.md#领域与共享内核详细设计).

[Logical architecture and data flow](docs/architecture/README.en.md) · [Adapter planes](docs/architecture/en/04-adapter-planes.svg) · [Business semantics](docs/BUSINESS-SEMANTICS.md) · [Domain contracts](docs/README.md#2-理论专项)

### Technology baseline

TypeScript-first, Node 26 LTS target direction (Node 24 only as a proven compatibility fallback), SQLite / node:sqlite, pnpm workspace + catalog, and lightweight Nx planned for M1. Effect stable-core internal orchestration, separate-process topology, React and the rendering choices remain subject to current candidate decisions and H1–5 evidence. Directions are not claims of installed or verified dependencies.

See [STRUCTURE §12](docs/architecture/software/STRUCTURE.md) and [J04](docs/architecture/software/ENGINEERING.md) for versions, decision status and fallback conditions.

## Workbench · Atlas

[Explore the historical Atlas 4.5.6 full-motion prototype](https://lordvenatagon.github.io/dsh-worknerve/)

![Atlas 4.5.6 interaction prototype with synthetic data](baseline/DSH-Handoff-4.5.6/references/DSH-Atlas456-Baseline.png)

Atlas explores the intended business observation experience; it is not a final product screenshot. The demo uses synthetic data and enables sustained attention by default. The production product may redesign visuals, layouts, gestures, motion and rendering, while retaining the map-like observation space, time dimension, business levels, in-place change perception and spatial continuity. No reduction in capability or experience is allowed.

[Current experience replacement principles](docs/PRODUCT-ROADMAP.md#atlas-产品体验基线的替代原则accepted2026-12-09) · [DD-09](docs/architecture/software/WORKBENCH.md#dd-09) · [Original P2 acceptance](docs/FIRST-RELEASE-GATES.md). The frozen original remains read-only.

## Current progress

| Item | Status |
| --- | --- |
| Product direction and major software structure | Formal design baseline Accepted |
| DD-01–12 | Current volumes and direct index available; F1–F5 approved, remaining T-DoD open |
| Product source layout | Present on main: four private workspace packages, six domains, four kernels |
| M1 | Incomplete; limited structure probes are not the full executable skeleton |
| Dependencies, build and CI | Target versions, new lockfile, Nx/Syncpack, full build and dependency enforcement await verification |
| Real DSH, platform SDK / executor, enterprise integration | Unverified; original authorization and acceptance gates apply |
| Release | Unreleased; #10 remains an independent acceptance track |

Engineering sequence: M0 baseline protection and environment preparation → M1 executable common skeleton → M2 first synthetic vertical business slice → M3 parallel domain implementation and integration → M4 joint acceptance and real pilot. [J04/J05](docs/architecture/software/ENGINEERING.md) and [J06](docs/architecture/software/README.md#j06) own detailed milestones, dependencies and risks; the roadmap does not authorize tasks or implementation.

## Repository layout

Actual directories on main, not a speculative layout.

```text
packages/
  contracts/          Shared contracts; developer probe type today
  worknerve/src/      Trusted business core
    kernels/          data, transaction, authorization, reactive
    domains/          adapter, context, perception, binding,
                      integration, evolution
    capabilities/     Controlled capability entry
    composition/      Unified composition
    runtime/          Runtime lifecycle
    infrastructure/   Infrastructure boundary
  presentation/       Presentation
  dsh-plugin/src/     DSH integration
    backend/
    client/
  adapter-sdk/        Gated boundary, not active
  adapter-executor/   Gated boundary, not active
  public-adapters/    Gated boundary, not active
tests/                New structure and assembly tests
docs/                 Current design, domain contracts and governance
verification/legacy/ Historical verification and independent oracles
reference/            Candidate protocol and reference verification
baseline/             Frozen baselines and prototype
```

[Product source](packages/) · [Tests](tests/) · [Root toolchain](package.json) · [Workspace](pnpm-workspace.yaml) · [Asset maintenance and historical archive access](docs/README.md#5-仓库资产与证据维护)

## Development and contributing

Clone the repository:

```sh
git clone https://github.com/LordVenatagon/dsh-worknerve.git
cd dsh-worknerve
```

There is no verified new lockfile or formal installation package. The following commands are for the first authorized M1 toolchain verification, not a verified installation workflow. Target configuration: Node ^26.0.0, pnpm 12.27.0, TypeScript 7.0.2.

```sh
pnpm install --no-frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
pnpm architecture-check
```

Enable frozen installation only after generating and reviewing the actual lockfile. Current structure tests do not establish business implementation or production readiness. Do not access real platforms, execute external artifacts or change the sealed #10 acceptance domain without authorization.

**Engineering reading order:** [Product roadmap](docs/PRODUCT-ROADMAP.md) → [J06 current design](docs/architecture/software/README.md#j06) → relevant DD/domain contracts → [J04/J05 engineering and acceptance](docs/architecture/software/ENGINEERING.md) → [AGENTS](AGENTS.md), [GOV](docs/DEVELOPMENT-GOVERNANCE.md) and actual authorized [issues](https://github.com/LordVenatagon/dsh-worknerve/issues). Reading all historical discussions is not required.

ChatGPT and Codex cover design/audit and authorized engineering/evidence respectively, with the user approving major decisions and acceptance. Prefer free, open-source, source-auditable dependencies, reproducible tests and independent expectations. Documents or test counts do not substitute for acceptance.

## Historical assets and research

Atlas, SIM03/04, reference implementations and original oracles retain independent value but do not determine the formal product structure or prove the new architecture. Canonical Protocol 1.0.0-rc.2 remains the sole current candidate protocol, not formally frozen; do not create a competing schema.

[Candidate protocol](reference/S1-RC02-05/) · [Historical SIM03/04](verification/legacy/sim03-04/README.md) · [Pinned reproduction checkout](https://github.com/LordVenatagon/dsh-worknerve/tree/e8a00f1a1974cf487de151bd20bf9b2c45d79023) · [Prior full introduction and reference regression instructions](https://github.com/LordVenatagon/dsh-worknerve/blob/1a7702656b3b3419ecaa377347fb95896bd50783/README.en.md) · [Market and technology research](docs/research/market/README.md)

[Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md) · [Apache-2.0 License](LICENSE)

## Security and licensing

The project is licensed under the [Apache License 2.0](LICENSE) for original and validly contributed material the project has the right to license. Third-party materials retain their applicable terms; historical materials with unverified rights are not automatically relicensed. See [CONTRIBUTING](CONTRIBUTING.md) for scope and outstanding rights checks. No formal product release is claimed. Do not commit enterprise private data, internal endpoints, credentials, enterprise-specific skills or private adaptation artifacts. Enterprise adaptation projects are independently maintained and individual access remains independent. Real enterprise access, writes, external data transfer and publication require separate authorization.

[Development governance](docs/DEVELOPMENT-GOVERNANCE.md) · [Project self-hosting](docs/SELF-HOSTING.md) · [Historical asset integrity](docs/README.md#5-仓库资产与证据维护)
