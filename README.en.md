<div align="center">

# DSH WorkNerve

**Open, adaptive business awareness infrastructure for humans and agents.**

Connect. Understand. Perceive. Collaborate.

[中文](README.md) | English

**[Workbench Live Demo · Atlas 4.5.6 Full Motion](https://lordvenatagon.github.io/dsh-worknerve/)**

Try the full-motion interactive demo based on the frozen Atlas 4.5.6 prototype. The demo enables sustained attention by default, regardless of the operating system's reduced-motion preference; the frozen original and production settings remain unchanged. Synthetic data only; no download, installation, or sign-in required. The production release is pending.

Connect existing enterprise systems. Start with requirements, follow related tasks and agent sessions down to execution, and bring execution evidence back into the business view.

[Why](#why-build-it) · [Example](#a-requirement-through-the-workbench) · [How it works](#how-it-works) · [Vision](#from-perception-to-collaboration) · [Quick start](#quick-start)

</div>

> **Status: engineering transition and validation.** The repository contains the Atlas 4.5.6 interaction prototype, Canonical Protocol 1.0.0-rc.2 candidate and runnable simulation references. The scenarios below describe intended capabilities, not released features. Real enterprise integrations, production runtime and DSH host integration remain unverified.

## Why build it

An enterprise software requirement may span requirements management, development, code review, builds, deployment, testing and acceptance. Each activity has its own system, yet developers need answers that cross those boundaries:

- How are my requirements progressing? Has the schedule changed? What is blocked?
- Which tasks remain open? Did the latest deployment to the test environment succeed?
- Which requirement is my agent working on? What has it actually delivered, and what evidence is available?

Enterprise systems manage their own authoritative facts. Developers repeatedly switch between tools, reconcile status and explain requirements, technical systems, tasks and company-specific processes to agents. An agent may produce code without knowing what that work means for business delivery.

DSH WorkNerve connects existing enterprise systems so people and agents can observe, relate and understand fragmented business facts. Workbench is its business awareness workspace for people.

| Today | Intended Workbench experience |
| --- | --- |
| Open requirement, code, deployment and test systems separately | See relevant facts and changes from the requirement view, and locate the original source when needed |
| Manually track schedule, progress and blockers | Continuously observe meaningful changes and surface those relevant to the current work |
| Re-explain business context in each agent session | Explicitly associate sessions with business objects and retrieve authorized facts and semantics |
| Find sessions, commits and test evidence after agent execution | Relate activities and artifacts back to tasks and requirements without replacing formal acceptance |
| Modify application code for every company's process | Reuse adapters and extend enterprise-specific semantics |

## A requirement through the Workbench

Imagine developing a requirement to improve order-query performance. The requirement lives in an enterprise tracking system, code in GitLab, test deployments in Jenkins, and test results in a testing platform. People and several DSH agent sessions carry out the work.

![Atlas 4.5.6 requirement timeline prototype](baseline/DSH-Handoff-4.5.6/references/DSH-Atlas456-Baseline.png)

*Atlas 4.5.6 is the frozen requirement-view visual and interaction baseline. The screenshot uses synthetic data and does not necessarily correspond to each example below.*

| Synthetic example | Intended Workbench behavior |
| --- | --- |
| A requirement deadline moves from Wednesday to Friday | Show known schedule changes without inventing an original plan when the source lacks it |
| Development, database-script review and testing tasks relate to the requirement | Show relevant work through tasks, relationships and details; whether review is a formal phase depends on enterprise semantics |
| A developer binds a DSH session to a database-query optimization task | The agent retrieves authorized goals, task scope, relevant rules and evidence instead of starting from scratch |
| The agent produces code and test evidence | Associate activities and artifacts with sessions and tasks; navigate down to execution and up to delivery evidence |
| Jenkins deploys to the test environment | Present a transient activity during the relevant development phase; success may trigger a notification, not an automatic business phase transition |
| Testing passes and the requirement system confirms completion | Update observation using the authoritative sources; completed requirements leave the active view by default and remain queryable |

### A shared workspace for people and agents

```mermaid
flowchart TB
    R[Requirement: progress, schedule, risk] --> T[Task: responsibility, dependencies, blockers]
    T --> S[DSH session: goals, activity, artifacts]
    S --> U[Session subtasks: execution, verification, failures]
    U -. Execution evidence .-> S
    S -. Artifacts and activity .-> T
    T -. Related facts .-> R
    F[Authoritative enterprise facts] --> R
    F --> T
```

This is not a rigid four-level data tree: tasks and sessions can have many-to-many relationships, and sessions can bind directly to requirements or other meaningful business objects. Requirements are the highest business observation level for the current major generation; no management tier above them is introduced in generation one. Complete dedicated task, session and subtask UIs are later workspace capabilities. Only the Atlas requirement view has a frozen design today.

## What it is — and what it is not

DSH WorkNerve provides business awareness and collaboration infrastructure for existing enterprise systems, people and DSH agents. Its Workbench gives people a shared workspace.

| System | Relationship to DSH WorkNerve |
| --- | --- |
| Jira, ZenTao, custom requirement systems | Sources of existing business management and authoritative status; no migration or replacement required |
| GitLab, GitHub, Jenkins, testing systems | Sources of distinct code, build, deployment and test facts; individual success does not imply requirement completion |
| DSH agents and sessions | Sources of execution and activity, and consumers of business context |
| DSH WorkNerve | Connects and interprets these facts for observation, context and future authorized collaboration |

It is neither another requirement tracker to maintain in parallel nor a dashboard that simply copies API fields. It does not replace DSH execution or grant enterprise access. Generation one prioritizes trustworthy perception; authorized actions can be added later under explicit permission, approval and audit.

## How it works

### 1. Connect systems with shared business semantics

“Testing complete” may mean a tester submitted results, acceptance passed, or an individual test task ended. Matching field names or status colors cannot establish semantic equivalence.

An extensible Canonical Protocol describes stable identities, entities, relationships, facts, time, events and evidence while retaining original semantics, provenance, authority and unknown states. Core, domain and enterprise extensions evolve separately; platforms need not expose identical fields or workflows.

### 2. Adaptive Adapter: understand the enterprise, not just its API

Common adapters reuse platform connectors and default semantics; enterprise extensions handle actual company fields, statuses, workflows, relationships and constraints. For a designated, authorized unknown platform, a Builder Skill reviews documentation, APIs and samples to generate runnable adaptation candidates, subject to independent testing and human verification.

![Adaptive Adapter four planes](docs/architecture/en/04-adapter-planes.svg)

Cognition interprets and generates candidates; knowledge retains versioned rules and evidence; execution synchronizes deterministically; control manages packages, instances and lifecycle. A model need not participate in every synchronization, and cannot approve its own business interpretations.

For example, a company introduces a database-script review workflow. An adapter can discover its semantics and deliver verified mappings and semantic descriptors. It enters the main requirement timeline only when the source confirms it is a formal phase; otherwise it appears as related activity or detail. An authorized agent can also retrieve the review rules, results and business implications. New capabilities should reuse controlled UI projections where possible; adapters cannot inject arbitrary UI code. Concrete semantic contract implementation remains to be validated.

![Adaptive adapter evolution loop](docs/architecture/en/09-adapter-evolution.svg)

When runtime or human feedback reveals an issue, an Evolution Skill proposes a correction. Independent regression tests, human verification and versioned release precede use. Partial-capability adapters can be introduced progressively. Enterprise adaptation projects are maintained, distributed, upgraded and rolled back independently. Members can reuse approved packages, while each authenticates individually and accesses only authorized data.

### 3. One trusted business foundation, multiple consumers

![End-to-end business data flow](docs/architecture/en/02-data-flow.svg)

| Core module | Purpose |
| --- | --- |
| Adaptive Adapter / Runtime | Continually translate heterogeneous platform data and semantics into verifiable canonical facts |
| Canonical Protocol / Store | Unify identity, relationships, facts, events and evidence; reconcile conflicts using authority rules |
| Business Context | UI-independent, authorized queries, relationships, location, subscriptions, evidence and context |
| Perception Engine | Derive meaningful changes from trusted facts for timelines and business views |
| Agent Activity Bridge | Associate sessions, activities and artifacts using actual host capabilities; expose capability gaps |
| Workbench | Provide a requirement observation entry point, progressively extending to tasks, sessions and execution details |

Enterprise platforms connect through adapters; DSH host activities and local auxiliary records are independent sources. UI and agents consume the same facts and applicable semantics through different projections. Agent context consumption is intended to work independently of whether the UI is open (actual host capability remains unverified). Source systems retain their business access controls and factual authority. DSH WorkNerve enforces source permissions at its cache, query, relationship and context boundaries to prevent leakage and reuse of revoked data.

### 4. Explore the architecture

The diagrams describe intended responsibilities, not implementation status or deployment topology. All 11 existing architecture diagrams remain available:

| Topic | Diagrams |
| --- | --- |
| Overall responsibilities and workspace | [Seven logical layers](docs/architecture/en/01-logical-layers.svg) · [Business loop](docs/architecture/en/03-workspace-loop.svg) |
| Adapter installation and operation | [Packages and instances](docs/architecture/en/05-adapter-instances.svg) · [Enterprise onboarding and team usage](docs/architecture/en/08-enterprise-onboarding.svg) |
| Fact organization and consumption | [Canonical Data](docs/architecture/en/06-canonical-data.svg) · [Business Context](docs/architecture/en/07-business-context.svg) · [Cross-platform relationships](docs/architecture/en/10-cross-platform-relations.svg) |
| Engineering progression | [Engineering and release path](docs/architecture/en/11-engineering-roadmap.svg) |

[Documentation and theory asset map (Chinese)](docs/README.md) · [All diagrams and editable sources](docs/architecture/README.en.md) · [Product vision](docs/PRODUCT-VISION.md) · [Business semantics](docs/BUSINESS-SEMANTICS.md) · [Adapter architecture](docs/ADAPTER-ARCHITECTURE.md) · [Context contract](docs/BUSINESS-CONTEXT.md) · [Integration lifecycle](docs/INTEGRATION-LIFECYCLE.md). Technical specifications are currently in Chinese.

## From perception to collaboration

The long-term vision is for enterprises to continue working in their existing systems while people and agents share an understanding of business goals, locate work, perceive changes, carry out authorized tasks and trace results. Execution evidence flows back, but authoritative sources retain responsibility for formal business outcomes.

| Product direction (not fixed release commitments) | User value |
| --- | --- |
| **Connected Perception (generation one)** | Continuous trusted business facts, requirement changes, basic task perception and agent association |
| Connected Workspace | Complete observation and two-way navigation across requirements, tasks, sessions and subtasks |
| Intelligent Perception | More proactive understanding of relevance, risk, dependencies and changes |
| Connected Action | Connect collaborative execution and outcome verification under authorization, approval and audit |
| Collaborative Workbench | Team observation, knowledge sharing, multi-agent collaboration and an enterprise capability ecosystem |

Generation one prioritizes adaptive adapters, trusted data, business context, requirement UI engineering and basic agent integration, with validation in at least one real authorized enterprise environment. Complete L2–L4 UIs, enterprise writes, automatic agent scheduling, proactive discovery of unspecified platforms and management tiers above requirements are not current first-generation release gates. Later capabilities require separate design and approval.

## Current progress

| Reference asset | Recorded verification |
| --- | --- |
| Atlas 4.5.6 | Frozen visual and interaction baseline; 10 original handoff files passed integrity checks |
| Canonical Protocol 1.0.0-rc.2 | 60 schema definitions, 31 standard entities, 180 candidate field registrations |
| Atlas core projection | 516 requirements and 3,096 stage deadlines compared; no differences in tested core results |
| SIM-02 | Five independent simulated sources, 12 lifecycle checkpoints, SQLite transaction reference |
| Engineering Transition 1.0 | 526 domain, 55 protocol and 40 simulation tests passed |

These are historical regression records, not live CI or production acceptance; counts include parameterized and cross-layer tests. The [SIM-03 minimal HTTP end-to-end slice](docs/CODEX-TASK-01.md) and SIM-04 have been accepted within their original scope. #10 retains its independent validation track. Formal engineering preparation is governed by [J06](docs/research/SOFTWARE-ARCHITECTURE.md#j06); implementation authorization comes from [GitHub Issues](https://github.com/LordVenatagon/dsh-worknerve/issues) and explicit user approval. M0/M1 is not yet authorized; original FR/P2/EP acceptance remains required.

[Product and engineering roadmap](docs/PRODUCT-ROADMAP.md) · [First-release gates](docs/FIRST-RELEASE-GATES.md) · [Test evidence](evidence/) · [Protocol open gates](reference/S1-RC02-05/OPEN-GATES.md)


## Market and product research

The [market and product research area](docs/research/market/README.md) tracks user pain points, competitors, industry developments, market potential, and validation evidence. Initial report: [MR-001 — Market landscape and potential (2026-12-06, Chinese)](docs/research/market/2026-12-06-market-landscape.md). Research findings are separate from approved product direction, architecture decisions, and engineering authorization.

## Quick start

Open the [Atlas 4.5.6 Full-Motion Demo](https://lordvenatagon.github.io/dsh-worknerve/) to use the Workbench interaction prototype. To inspect the design assets or run the reference implementations, clone the repository:

```sh
git clone https://github.com/LordVenatagon/dsh-worknerve.git
cd dsh-worknerve
```

**View the frozen design asset:** Open the standalone [Atlas HTML prototype](baseline/DSH-Handoff-4.5.6/baseline/DSH-Workbench-Scope-Atlas-4.5.6.html) in a browser. No enterprise credentials are needed. Do not modify the frozen original; GitHub file preview is not equivalent to running HTML.

**Current main / pre-M1:** [packages/](packages/) is the actual product source tree; four private workspace packages, six domains, four kernels and separate DSH backend/client entries are physically present. The developer probe does not implement product behavior. SDK, executor and platform activation retain their original gates. The new root is independent of SIM03/04; its provisional toolchain is Node 26 LTS, pnpm 12.27.0 and TypeScript 7.0.2 (see [J04](docs/architecture/software/ENGINEERING.md)). No verified new lockfile yet; the obsolete lock and SIM03 workflow remain available at the [historical checkout](https://github.com/LordVenatagon/dsh-worknerve/tree/e8a00f1a1974cf487de151bd20bf9b2c45d79023). The following first installation commands are for the next authorized M1 toolchain verification, not an already verified frozen install:

```sh
pnpm install --no-frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
```

Review and commit the actual generated lock before enabling frozen installation or formal CI. Node 24 is only a compatibility fallback if proven necessary. No product build, Nx/Syncpack, real DSH, enterprise access or full M1 acceptance is claimed.

**Historical SIM03/04:** [archived source and oracle](verification/legacy/sim03-04/README.md); reproduce the exact original environment using the [fixed checkout](https://github.com/LordVenatagon/dsh-worknerve/tree/e8a00f1a1974cf487de151bd20bf9b2c45d79023), not the new root package.

**Run reference regressions:** Verified environment: Node.js 22.16.0, Python 3.13.5, jsonschema 4.26.0. Use an existing Python environment or install jsonschema from an organization-approved mirror. From the repository root:

```sh
cd reference/P2.1
node --test tests/*.test.mjs
cd ../..
cd reference/S1-RC02-05
python -m unittest discover -s tests -v
cd ../..
cd reference/S2-SIM02
python -m unittest discover -s tests -v
cd ../..
```

**Run the business simulation:** Copy `reference/S2-SIM02` to a temporary directory and run `python run_trace.py` inside the copy to generate 12 business checkpoints and a final canonical snapshot (the corresponding output files will be updated). See [oracle.json](reference/S2-SIM02/fixtures/oracle.json) for independent expectations. Browser data extraction additionally requires Playwright, Chromium and local path configuration.

### Three verification environments

| Environment | Verification focus |
| --- | --- |
| SIM-01–SIM-08 | Controlled, reproducible synthetic business scenarios, faults and permission boundaries |
| GitHub self-hosting | DSH WorkNerve is its own Living Reference Environment, tracking real changes in requirements, tasks, PRs, CI, independent review and human acceptance |
| Authorized enterprise environments | Heterogeneous platforms, enterprise permissions and authoritative business semantics for real integration acceptance |

Each environment provides distinct evidence. GitHub supplies the development facts for this repository, while the project protocol defines the Canonical Business Model across business environments. Stable identities, relationships, unknown values and evidence follow that protocol. The adapter is independent of the UI and enables perception incrementally based on verified channel capabilities and grants. Future authorized operations require separate verification. Atlas 4.5.6 remains the visual and interaction baseline. See [project self-hosting](docs/SELF-HOSTING.md) for collaboration and Project setup.

## Development and contributing

| Directory | Contents |
| --- | --- |
| [baseline/](baseline/) | Architecture baseline, frozen Atlas and frontend guidelines |
| [reference/P2.1/](reference/P2.1/) | Domain logic, prototype comparison and R01 candidate |
| [reference/S1-RC02-05/](reference/S1-RC02-05/) | Protocol candidate, field dictionary, migration and conformance |
| [reference/S2-SIM02/](reference/S2-SIM02/) | Dynamic simulation, SDK/Runtime and SQLite reference |
| [packages/](packages/) | Concrete target source layout (pre-M1, not production-ready) |
| [tests/](tests/) | New structure and assembly tests |
| [verification/legacy/sim03-04/](verification/legacy/sim03-04/) | Relocated accepted historical slices and independent expectations |
| [scripts/](scripts/) · [.github/](.github/) | Development bootstrap, Pages and existing automation |
| [docs/](docs/) | Single documentation map, software designs, domain contracts and acceptance |
| [evidence/](evidence/) · [archives/](archives/) | Historical evidence and original handoff packages; not current code |

Reference implementations are verification assets, not production modules. The target monorepo layout is physically present on main; production dependencies, interfaces and implementation remain subject to the M1/J06 gates. ChatGPT handles product, theory, specifications, tasks and independent audits; Codex handles authorized engineering, tests and feedback; the user approves major decisions and acceptance. GitHub is the shared source of truth; see [development governance](docs/DEVELOPMENT-GOVERNANCE.md).

Before development, read [AGENTS.md](AGENTS.md), [Architecture Baseline 1.0](baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md), [frontend design language](baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md), [frontend handoff](baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md), [engineering transition](docs/TRANSITION.md), [initial Codex task](docs/CODEX-TASK-01.md), [original handoff](docs/ENGINEERING-HANDOFF.md) and [Agent Engineering Guide](docs/AGENT-ENGINEERING.md). Prefer free, open-source, auditable dependencies compatible with Windows and enterprise npm. Iterate through small changes, reproducible tests and human review. Reuse native model and host capabilities; extend a minimal engineering harness only for demonstrated value rather than duplicating generic reasoning or orchestration.

### Security and licensing

The repository has no open-source license. It contains synthetic test data, common engineering assets and authorized records of this project's real development. Do not commit real enterprise data, internal endpoints, credentials, enterprise-specific skills or private adaptation assets. Enterprise adaptation projects are maintained separately and individual access remains independent. Public release, real enterprise access, enterprise writes and external data transfer require explicit authorization.

---

[Asset and integrity guidance](docs/README.md#5-仓库资产与证据维护) · [Historical partial checksums (fixed version)](https://github.com/LordVenatagon/dsh-worknerve/blob/69a699ee4058cad4dc7f06c4e9936e6ea65de06c/SHA256SUMS.txt) · [Initial handoff checksums (fixed version)](https://github.com/LordVenatagon/dsh-worknerve/blob/4791e4b9f9fb41379c9c772144ef841d9395079c/docs/engineering-transition-1.0.SHA256SUMS.txt)
