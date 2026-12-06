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

```mermaid
flowchart TD
    Sources[Enterprise systems] --> Public[Public platform adapter]
    Public --> Enterprise[Enterprise extension]
    Sources --> Enterprise
    Enterprise --> Runtime[Adapter SDK / Runtime]
    Skills[Builder / Evolution Skills] -. review, generation, human verification .-> Enterprise
    Runtime --> Protocol[Canonical Business Model]
    Local[Local auxiliary records] --> Protocol
    Host[DSH host activity] --> Protocol
    Protocol --> Context[Business Context]
    Context --> Perception[Perception Engine]
    Perception --> UI[Multi-level Workbench]
    UI --> Req[Requirements]
    UI --> Task[Tasks]
    UI --> Session[Sessions and subtasks]
    Context --> Agent[DSH agents / authorized plugins]
    UI -. feedback .-> Skills
```

Target logical architecture, not a claim of implementation. Adapters are UI-independent; enterprise systems remain authoritative for formal status and schedules.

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

### Seven logical layers

Experience → Intelligence & Collaboration → Business Context → Canonical Data → Adaptive Adapter → Source & Host Integration, with Engineering Foundation across all layers. This is not a fixed call chain or a set of separate services. The adapter's cognition, knowledge, execution and control planes support instance management, cross-platform relationship resolution, continuous generation and governance. See [product vision](docs/PRODUCT-VISION.md), [adapter architecture](docs/ADAPTER-ARCHITECTURE.md), [Business Context](docs/BUSINESS-CONTEXT.md), [integration lifecycle](docs/INTEGRATION-LIFECYCLE.md), and [first-release gates](docs/FIRST-RELEASE-GATES.md) (Chinese technical documents).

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

## Development and contributing

Read [AGENTS.md](AGENTS.md), [product vision](docs/PRODUCT-VISION.md), [roadmap](docs/PRODUCT-ROADMAP.md), [adapter architecture](docs/ADAPTER-ARCHITECTURE.md), [Architecture Baseline 1.0](baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md), [frontend design language](baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md), [engineering handoff](baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md), [transition](docs/TRANSITION.md), [initial Codex task](docs/CODEX-TASK-01.md) and [original handoff](docs/ENGINEERING-HANDOFF.md) before changing code.

Iterate through small commits, reproducible tests and human review. Preserve enterprise authority and local auxiliary boundaries; unverified semantic mappings must not enter formal operation. Prefer free, open-source, auditable dependencies compatible with Windows and enterprise npm environments.

### Security and licensing

This private repository is for synthetic data and common engineering assets only. Do not commit real business data, internal endpoints, credentials, enterprise-specific skills or private adaptation assets. Enterprise adaptation projects are maintained separately; individual access remains independent.

No open-source license has been selected. Do not publish publicly, write to enterprise systems or transfer data externally without explicit authorization.

---

Integrity manifest: [SHA256SUMS.txt](SHA256SUMS.txt). Historical handoff checksums remain in [the original manifest](docs/engineering-transition-1.0.SHA256SUMS.txt).
