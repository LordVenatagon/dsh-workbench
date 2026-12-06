<div align="center">

# DSH Workbench

**Understand business. Connect tasks and execution.**

[中文](README.md) | English

A unified business perception, task collaboration and execution workspace for people and DSH agents.

Connect existing enterprise systems and share trustworthy business context, from requirements to tasks, sessions and execution.

[Vision](#product-vision) · [Quick start](#quick-start) · [Architecture](#architecture) · [Roadmap](#roadmap) · [Contributing](#development-and-contributing)

`Engineering Transition 1.0` · `Canonical Protocol 1.0.0-rc.2` · `Atlas 4.5.6`

</div>

![Atlas 4.5.6 requirement timeline](baseline/DSH-Handoff-4.5.6/references/DSH-Atlas456-Baseline.png)

<p align="center"><sub>Atlas 4.5.6 · Frozen visual and interaction prototype · Synthetic business data</sub></p>

> **Status: engineering transition.** This repository contains a frozen UI, protocol candidate and simulated reference implementations, not a deployable DSH plugin. Real enterprise integration, production Runtime and host integration remain unverified.

## Product vision

Business facts are scattered across requirement, testing, code, deployment and documentation systems. Workbench connects these systems without replacing enterprise workflows. Extensible standards and adaptive adapters unify business semantics.

| Capability | Design goal |
| --- | --- |
| Workbench | Multi-level observation and future authorized collaboration across requirements, tasks, sessions and execution subtasks |
| Adaptive Adapter | Reuse public platform adapters, generate enterprise extensions and evolve after human verification |
| Business Context | UI-independent authorized context consumption and activity association for agents and plugins |

Principles: enterprise authoritative facts first; unknown remains unknown; retain provenance and evidence; separate intelligent interpretation from deterministic execution; keep enterprise adaptation assets private and individual access independent.

### End-to-end business loop

Requirements → tasks → DSH sessions → session subtasks. Execution evidence, artifacts and authoritative enterprise status flow back into business observation. Views are not a rigid data tree; many-to-many relationships are supported. Agent completion does not imply business completion. Atlas 4.5.6 is the requirement-view design baseline; other views await detailed design.

[Product vision](docs/PRODUCT-VISION.md) · [Product roadmap](docs/PRODUCT-ROADMAP.md) · [Adapter architecture](docs/ADAPTER-ARCHITECTURE.md) (currently Chinese documents).

## Quick start

### 1. Explore the frozen UI

```sh
git clone https://github.com/LordVenatagon/dsh-workbench.git
cd dsh-workbench
```

In an authorized local workspace, open [the standalone Atlas HTML](baseline/DSH-Handoff-4.5.6/baseline/DSH-Workbench-Scope-Atlas-4.5.6.html) in a browser. No enterprise connection is needed. Do not modify the frozen original; GitHub file preview is not equivalent to running HTML.

### 2. Run reference regression tests

Verified environment: Node.js 22.16.0, Python 3.13.5, jsonschema 4.26.0. Use an existing Python environment or install jsonschema from an organization-approved mirror. No real enterprise credentials are required. From the repository root:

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

See [P2.1](reference/P2.1/README.md), [S1](reference/S1-RC02-05/README.md) and [SIM-02](reference/S2-SIM02/README.md). Browser data extraction additionally requires Playwright and Chromium with local paths configured.

### 3. Run the simulated business timeline

First copy `reference/S2-SIM02` to a temporary working directory to preserve historical evidence. Run inside that copy:

```sh
python run_trace.py
```

Generates 12 business checkpoints and a final canonical snapshot, updating corresponding output files. Independent expectations: [oracle.json](reference/S2-SIM02/fixtures/oracle.json).

## Architecture

These diagrams show the confirmed target architecture, not implementation status. Each answers one question; arrows are local to each diagram (data flow, navigation, association, or lifecycle), not a universal dependency graph. For normative details, read the linked architecture documents.

Diagrams use fixed, card-based SVG layouts. [Editable SVG assets and Mermaid source](docs/architecture/README.en.md).

**Reading order:** 01–03 product overview · 04–07 core modules · 08–10 operational loops · 11 engineering roadmap.

### 01 · Seven logical layers

![01 · Seven logical layers](docs/architecture/en/01-logical-layers.svg)

Start with responsibilities. Blue highlights the current engineering focus; foundation services are cross-cutting, not another call step.

### 02 · End-to-end business data flow

![02 · End-to-end business data flow](docs/architecture/en/02-data-flow.svg)

Solid arrows show fact/data flow. Enterprise platforms use adapters; host activity and local sources enter the canonical layer independently. Protocol is a contract independent of hosts, platforms, UI and models.

### 03 · Requirement-to-execution workspace loop

![03 · Requirement-to-execution workspace loop](docs/architecture/en/03-workspace-loop.svg)

Navigate down and surface evidence back up; this is not a rigid ownership tree or automatic mutation of enterprise status. Authoritative sources determine formal completion. Atlas 4.5.6 is the frozen requirement-view baseline; full task/session/subtask UIs remain future designs.

### 04 · Adaptive Adapter — four planes

![04 · Adaptive Adapter — four planes](docs/architecture/en/04-adapter-planes.svg)

The control plane coordinates lifecycle without granting business access. Cognition generates candidates, knowledge retains reviewed rules, and execution runs deterministically. Formal semantics and code require independent verification and human review.

### 05 · Adapter package and instance model

![05 · Adapter package and instance model](docs/architecture/en/05-adapter-instances.svg)

A package may be installed in multiple environments; an installation can configure multiple instances. Source identity survives upgrades and account changes. Authorization and runtime state are isolated by source, user and scope. The graph is logical, not database cardinality.

### 06 · Canonical Data modules

![06 · Canonical Data modules](docs/architecture/en/06-canonical-data.svg)

Separate source assertions from resolved facts; reconcile using evidence and trusted attribute-level authority. Entity equivalence is not a business relation. Corrections and backfill must not fabricate live events. These are target responsibilities; rc.2 remains a candidate.

### 07 · Business Context consumption boundary

![07 · Business Context consumption boundary](docs/architecture/en/07-business-context.svg)

All consumption is authorization-filtered, including queries, counts, relations, evidence, subscriptions and model context. Revocation is independent of sync and rejects stale in-flight epochs. Transport awaits engineering and host validation.

### 08 · Enterprise onboarding and team usage

![08 · Enterprise onboarding and team usage](docs/architecture/en/08-enterprise-onboarding.svg)

Enterprise adaptation projects are maintained separately. Members can install approved packages directly and authorize individually rather than regenerate adapters. Shared adaptation does not imply shared access; failures, partial capabilities and rollback have explicit states.

### 09 · Adaptive adapter evolution loop

![09 · Adaptive adapter evolution loop](docs/architecture/en/09-adapter-evolution.svg)

Feedback is neither a fact write nor automatic approval. Builder validation on a designated unknown platform requires an independent oracle, counterexamples and actual execution evidence. Insufficient evidence remains unknown. Verify releases and support safe rollback.

### 10 · Cross-platform business relationship example

![10 · Cross-platform business relationship example](docs/architecture/en/10-cross-platform-relations.svg)

All objects are synthetic examples. Prefer explicit relationships and verified identifier rules. Text matching and agent suggestions may form candidates only under evidence-based rules. Association is not identity merging; successful deployment or agent execution is not requirement completion.

### 11 · Current engineering focus and release path

![11 · Current engineering focus and release path](docs/architecture/en/11-engineering-roadmap.svg)

SIM-03 is the current authorized engineering entry point; later slices express dependencies rather than a mandatory serial schedule. Real enterprise access requires separate authorization; full future UIs are outside the current task.

[Product vision](docs/PRODUCT-VISION.md) · [Adapter architecture](docs/ADAPTER-ARCHITECTURE.md) · [Business Context](docs/BUSINESS-CONTEXT.md) · [Integration lifecycle](docs/INTEGRATION-LIFECYCLE.md) · [Roadmap](docs/PRODUCT-ROADMAP.md) · [First-release gates](docs/FIRST-RELEASE-GATES.md) (Chinese technical documents).

### Repository layout

| Directory | Contents |
| --- | --- |
| [baseline/](baseline/) | Architecture baseline, frozen Atlas and frontend guidelines |
| [reference/P2.1/](reference/P2.1/) | Domain logic, prototype comparison and R01 candidate |
| [reference/S1-RC02-05/](reference/S1-RC02-05/) | Protocol candidate, field dictionary, migrations and conformance |
| [reference/S2-SIM02/](reference/S2-SIM02/) | Dynamic simulation, SDK/Runtime and SQLite checkpoints |
| [docs/](docs/) | Product, adapter and engineering documentation |
| [evidence/](evidence/) | Recorded pre-transition regression logs |
| [archives/](archives/) | Eight historical archives for traceability and audit |

Reference implementations are verification assets, not production modules. Production stack and monorepo structure require initial engineering work and ADRs.

## Current progress

| Asset | Recorded verification |
| --- | --- |
| Atlas 4.5.6 | Frozen baseline; 10 original handoff files passed integrity checks |
| Canonical Protocol | 1.0.0-rc.2; 60 schema definitions, 31 standard entities, 180 candidate field registrations |
| Atlas core projection | 516 requirements and 3,096 stage deadlines compared; no differences in tested core results |
| SIM-02 | Five independent simulated sources, 12 lifecycle checkpoints, SQLite transaction reference |
| Transition regression | 526 domain, 55 protocol and 40 simulation tests passed |

[Evidence](evidence/) · [Protocol open gates](reference/S1-RC02-05/OPEN-GATES.md) · [SIM-02 limitations](reference/S2-SIM02/README.md)

These are recorded Engineering Transition 1.0 results, not live CI, production acceptance or full UI equivalence. Counts include parameterized and cross-layer tests.

## Roadmap

Generation one, **Connected Perception**, delivers trustworthy business perception, enterprise adaptive adapters, independent business context and two-way agent integration. Requirement UI engineering, basic task perception and explicit session association are in scope; complete dedicated task/session/subtask UIs are not current release gates. The present focus is the adapter platform.

| Engineering stage | Status |
| --- | --- |
| Architecture baseline, protocol candidate, SIM-01 / SIM-02 | Reference assets available |
| Engineering initialization and SIM-03 HTTP end-to-end slice | Next task |
| Heterogeneous simulations, public adapters and enterprise extensions | Planned |
| Builder / Evolution Skills, human feedback and release governance | Planned |
| Enterprise distribution, updates and Agent Bridge | Planned |
| Workbench engineering, host integration and first-generation acceptance | Planned |

Automatic personal relevance, proactive exploration of unknown platforms, unstructured message understanding, full historical reconstruction and team observation collaboration are later capabilities, not first-generation release gates.

### Long-term product direction

Connected Perception → Connected Workspace → Intelligent Perception → Connected Action → Collaborative Workbench: reliable connections, multi-level workspaces, proactive understanding, authorized action and team collaboration. These are directional stages, not current implementation instructions or fixed release commitments. See [product roadmap](docs/PRODUCT-ROADMAP.md).

### Three verification environments

| Environment | Verification focus |
| --- | --- |
| SIM-01–SIM-08 | Controlled, reproducible synthetic business scenarios, faults and permission boundaries |
| GitHub self-hosting | DSH Workbench is its own Living Reference Environment, tracking real changes in requirements, tasks, PRs, CI, independent review and human acceptance |
| Authorized enterprise environments | Heterogeneous platforms, enterprise permissions and authoritative business semantics for real integration acceptance |

Each environment provides distinct evidence. GitHub supplies the development facts for this repository, while the project protocol defines the Canonical Business Model across business environments. Stable identities, relationships, unknown values and evidence follow that protocol. The adapter is independent of the UI and enables perception incrementally based on verified channel capabilities and grants. Future authorized operations require separate verification. Atlas 4.5.6 remains the visual and interaction baseline. See [project self-hosting](docs/SELF-HOSTING.md) for collaboration and Project setup.

## Development and contributing

Read [AGENTS.md](AGENTS.md), [product vision](docs/PRODUCT-VISION.md), [roadmap](docs/PRODUCT-ROADMAP.md), [adapter architecture](docs/ADAPTER-ARCHITECTURE.md), [Architecture Baseline 1.0](baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md), [frontend design language](baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md), [engineering handoff](baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md), [transition](docs/TRANSITION.md), [initial Codex task](docs/CODEX-TASK-01.md) and [original handoff](docs/ENGINEERING-HANDOFF.md) before changing code.

Iterate through small commits, reproducible tests and human review. Preserve enterprise authority and local auxiliary boundaries; unverified semantic mappings must not enter formal operation. Prefer free, open-source, auditable dependencies compatible with Windows and enterprise npm environments.

### Agent engineering governance

Use native model and host capabilities as the foundation of a minimal engineering harness. Prioritize project knowledge, runtime observability, operable environments and deterministic verification. Adopt, validate and retire community extensions based on demonstrated value rather than duplicating generic reasoning or orchestration. The existing ChatGPT, GitHub, Codex and user collaboration boundaries remain in force. See the [Agent Engineering Guide](docs/AGENT-ENGINEERING.md) (Chinese). This is long-term guidance, not an expansion of the current SIM-03 scope or a commitment to any specific model or plugin.

### Security and licensing

This private repository contains synthetic test data, common engineering assets and authorized records of this project's real development. Do not commit real enterprise business data, internal endpoints, credentials, enterprise-specific skills or private adaptation assets. Enterprise adaptation projects are maintained separately and individual access remains independent.

No open-source license has been selected. Do not publish publicly, write to enterprise systems or transfer data externally without explicit authorization.

---

Integrity manifest: [SHA256SUMS.txt](SHA256SUMS.txt). Historical handoff checksums remain in [the original manifest](docs/engineering-transition-1.0.SHA256SUMS.txt).
