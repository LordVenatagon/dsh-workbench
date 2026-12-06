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

**Reading order:** 01–03 product overview · 04–07 core modules · 08–10 operational loops · 11 engineering roadmap.

### 01 · Seven logical layers

```mermaid
flowchart TB
  subgraph Stack["Logical layers — not call order"]
    direction TB
    L7["07 Experience<br/>Requirements · Tasks · Sessions · Subtasks"]
    L6["06 Intelligence & Collaboration<br/>Perception · Agent collaboration · Future actions"]
    L5["05 Business Context<br/>Authorized query · Subscription · Evidence · Context"]
    L4["04 Canonical Data<br/>Protocol · Identity · Relations · Facts · Events"]
    L3["03 Adaptive Adapter<br/>Cognition · Knowledge · Execution · Control"]
    L2["02 Source & Host Integration<br/>Enterprise systems · DSH host · Local sources"]
    L7 ~~~ L6 ~~~ L5 ~~~ L4 ~~~ L3 ~~~ L2
  end
  L1["01 Engineering Foundation<br/>Security · Storage · Scheduling · Tests · Supply chain"]
  Stack -.- L1
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class L3,L5 focus
```

Start with responsibilities. Blue highlights the current engineering focus; foundation services are cross-cutting, not another call step.

### 02 · End-to-end business data flow

```mermaid
flowchart TB
  S["Enterprise systems<br/>Requirements / QA / Git / Jenkins"]
  A["Public adapter + Enterprise extension"]
  R["SDK / Runtime<br/>Acquire · Normalize · Validate · Sync"]
  H["DSH host"]
  B["Agent Activity Bridge"]
  L["Local auxiliary records"]
  LS["Local Source"]
  P["Canonical Protocol<br/>Standard contract"]
  C["Canonical Store / Resolution<br/>Trusted facts and relations"]
  X["Business Context<br/>Authorized consumption boundary"]
  E["Perception Engine"]
  W["Workbench"]
  G["DSH agents / Authorized plugins"]
  S --> A --> R --> C
  H --> B --> C
  L --> LS --> C
  P -.- R
  P -.- C
  C --> X --> E --> W
  X --> G
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class A,R,X focus
```

Solid arrows show fact/data flow. Enterprise platforms use adapters; host activity and local sources enter the canonical layer independently. Protocol is a contract independent of hosts, platforms, UI and models.

### 03 · Requirement-to-execution workspace loop

```mermaid
flowchart TB
  Q["Requirement workspace<br/>Stages · Schedule · Risks · Delivery"]
  T["Task workspace<br/>Ownership · Dependencies · Blockers"]
  S["Session workspace<br/>Goals · Workspace · Activity"]
  U["Execution and subtasks<br/>Plan · Run · Verification"]
  F["Authoritative enterprise facts / Delivery evidence"]
  Q --> T --> S --> U
  U -.-> S
  S -.-> T
  T -.-> Q
  F --> Q
  F --> T
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class Q focus
```

Navigate down and surface evidence back up; this is not a rigid ownership tree or automatic mutation of enterprise status. Authoritative sources determine formal completion. Atlas 4.5.6 is the frozen requirement-view baseline; full task/session/subtask UIs remain future designs.

### 04 · Adaptive Adapter — four planes

```mermaid
flowchart TB
  CP["Control Plane<br/>Registry · Installation · Instance · Health<br/>Auth references · Start/stop · Upgrade/rollback"]
  CG["Cognition Plane<br/>Inspector · Builder · Evolution · Discovery"]
  RV["Independent tests / Human review"]
  KP["Knowledge Plane<br/>Platform profile · Enterprise semantics · Mappings · Evidence"]
  EP["Execution Plane<br/>Connector · Authentication · Scheduler<br/>Normalization · Resolution · Validation · Sync"]
  D["Diagnostics / Feedback"]
  CG --> RV --> KP --> EP --> D
  D -.-> CG
  CP -.-> CG
  CP -.-> KP
  CP -.-> EP
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class CP,EP focus
```

The control plane coordinates lifecycle without granting business access. Cognition generates candidates, knowledge retains reviewed rules, and execution runs deterministically. Formal semantics and code require independent verification and human review.

### 05 · Adapter package and instance model

```mermaid
flowchart TB
  P["Adapter Package<br/>Versioned artifact"]
  I["Adapter Installation<br/>Installed version"]
  A["Adapter Instance<br/>Runtime configuration"]
  S["Source Instance<br/>Business source identity"]
  U["Authorization Context<br/>User · Scope · Epoch"]
  R["Runtime State<br/>Cursor · Health · Diagnostics"]
  P --> I --> A
  A --> S
  A --> U
  S --> R
  U --> R
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class A focus
```

A package may be installed in multiple environments; an installation can configure multiple instances. Source identity survives upgrades and account changes. Authorization and runtime state are isolated by source, user and scope. The graph is logical, not database cardinality.

### 06 · Canonical Data modules

```mermaid
flowchart TB
  P["Canonical Protocol<br/>Core · Domain Pack · Enterprise extensions"]
  S["Source assertions / Evidence"]
  I["Identity Resolution<br/>EntityRef · ExternalIdentity · Binding"]
  R["Relationship Resolution<br/>Typed relations · Evidence · Correction"]
  A["Fact Resolution<br/>Attribute authority · Conflict · Unknown"]
  E["Event & History<br/>Versions · Time · Backfill"]
  C["Canonical Store<br/>Entities · Relations · Facts · Events"]
  P -.- I
  P -.- R
  P -.- A
  S --> I --> R --> C
  S --> A --> C
  S --> E --> C
  I --> A
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class C focus
```

Separate source assertions from resolved facts; reconcile using evidence and trusted attribute-level authority. Entity equivalence is not a business relation. Corrections and backfill must not fabricate live events. These are target responsibilities; rc.2 remains a candidate.

### 07 · Business Context consumption boundary

```mermaid
flowchart TB
  W["Workbench / Perception"]
  A["DSH Agent"]
  P["Other authorized plugins"]
  G["Business Context<br/>Authorization · Scope · Epoch · Budget"]
  Q["Query / Resolve / Traverse"]
  S["Subscribe / Evidence / Capability"]
  C["Context / Feedback"]
  D["Canonical Store / Resolution"]
  F["Feedback governance"]
  W --> G
  A --> G
  P --> G
  G --> Q
  G --> S
  G --> C
  Q --> D
  S --> D
  C --> D
  C -.-> F
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class G focus
```

All consumption is authorization-filtered, including queries, counts, relations, evidence, subscriptions and model context. Revocation is independent of sync and rejects stale in-flight epochs. Transport awaits engineering and host validation.

### 08 · Enterprise onboarding and team usage

```mermaid
flowchart TB
  D["Designated authorized platform / Public adapter"]
  B["Platform inspection and enterprise extension"]
  V["Independent tests / Human review"]
  P["Trusted enterprise repository or offline package"]
  I["Member installation / Compatibility check"]
  A["Individual authorization and observation scope"]
  R["Continuous sync / Health and diagnostics"]
  C["Workbench / Agent consumption"]
  D --> B --> V --> P --> I --> A --> R --> C
  V -.-> B
  R -.-> A
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class B,V focus
```

Enterprise adaptation projects are maintained separately. Members can install approved packages directly and authorize individually rather than regenerate adapters. Shared adaptation does not imply shared access; failures, partial capabilities and rollback have explicit states.

### 09 · Adaptive adapter evolution loop

```mermaid
flowchart TB
  R["Runtime and consumers"]
  F["Human / Runtime / Agent feedback"]
  E["Evolution Skill<br/>Analyze evidence · Assess impact"]
  C["Versioned improvement candidate"]
  T["Independent replay / Conformance and counterexamples"]
  H["Human verification / Security and code review"]
  P["Release · Upgrade · Runtime verification"]
  R --> F --> E --> C --> T --> H --> P --> R
  T -.-> C
  H -.-> C
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class E,T,H focus
```

Feedback is neither a fact write nor automatic approval. Builder validation on a designated unknown platform requires an independent oracle, counterexamples and actual execution evidence. Insufficient evidence remains unknown. Verify releases and support safe rollback.

### 10 · Cross-platform business relationship example

```mermaid
flowchart TB
  Q["REQ-050<br/>Enterprise requirement"]
  T["TASK-209<br/>Development task"]
  M["GitLab MR #831"]
  J["Jenkins Build #156"]
  V["Test / Acceptance record"]
  S["DSH Session A21"]
  U["Execution subtasks / Artifacts"]
  Q --- T
  Q --- V
  T --- M
  T --- S
  M --- J
  S --- U
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class Q focus
```

All objects are synthetic examples. Prefer explicit relationships and verified identifier rules. Text matching and agent suggestions may form candidates only under evidence-based rules. Association is not identity merging; successful deployment or agent execution is not requirement completion.

### 11 · Current engineering focus and release path

```mermaid
flowchart TB
  A["SIM-03 · Current<br/>HTTP / Runtime / Context"]
  B["SIM-04<br/>Heterogeneous platforms and relations"]
  C["SIM-05<br/>Independent Builder / Evolution validation"]
  D["SIM-06<br/>Packages / Control plane"]
  E["SIM-07<br/>Agent / Host integration"]
  F["SIM-08<br/>Reliability / Load / Recovery"]
  G["S8–S10<br/>Real integration and first-release acceptance"]
  A --> B --> C --> D
  A --> E
  D --> F
  E --> F --> G
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class A focus
```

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

## Development and contributing

Read [AGENTS.md](AGENTS.md), [product vision](docs/PRODUCT-VISION.md), [roadmap](docs/PRODUCT-ROADMAP.md), [adapter architecture](docs/ADAPTER-ARCHITECTURE.md), [Architecture Baseline 1.0](baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md), [frontend design language](baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md), [engineering handoff](baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md), [transition](docs/TRANSITION.md), [initial Codex task](docs/CODEX-TASK-01.md) and [original handoff](docs/ENGINEERING-HANDOFF.md) before changing code.

Iterate through small commits, reproducible tests and human review. Preserve enterprise authority and local auxiliary boundaries; unverified semantic mappings must not enter formal operation. Prefer free, open-source, auditable dependencies compatible with Windows and enterprise npm environments.

### Security and licensing

This private repository is for synthetic data and common engineering assets only. Do not commit real business data, internal endpoints, credentials, enterprise-specific skills or private adaptation assets. Enterprise adaptation projects are maintained separately; individual access remains independent.

No open-source license has been selected. Do not publish publicly, write to enterprise systems or transfer data externally without explicit authorization.

---

Integrity manifest: [SHA256SUMS.txt](SHA256SUMS.txt). Historical handoff checksums remain in [the original manifest](docs/engineering-transition-1.0.SHA256SUMS.txt).
