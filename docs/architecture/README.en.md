# DSH WorkNerve architecture diagrams — source index

[中文](README.md) · [Project README](../../README.en.md)

**Current software architecture:** [J06](../research/SOFTWARE-ARCHITECTURE.md#j06) · [DD-01–12 direct index](../research/SOFTWARE-ARCHITECTURE.md#领域与共享内核详细设计). The diagrams below explain product logic and existing domain design, not the current physical deployment or import DAG; J06 and the detailed design volumes own technology, runtime boundaries and engineering milestones.

Editable SVGs have fixed layouts, no scripts or external assets. Mermaid preserves the previous semantic diagrams as text references. Keep both languages and the normative architecture documents aligned; diagrams do not certify implementation.

## 01 · DSH WorkNerve · Seven logical layers

[SVG](en/01-logical-layers.svg)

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

## 02 · End-to-end business data flow

[SVG](en/02-data-flow.svg)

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

## 03 · Requirement-to-execution workspace loop

[SVG](en/03-workspace-loop.svg)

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

## 04 · Adaptive Adapter — four planes

[SVG](en/04-adapter-planes.svg)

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

## 05 · Adapter package and instance model

[SVG](en/05-adapter-instances.svg)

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

## 06 · Canonical Data modules

[SVG](en/06-canonical-data.svg)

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

## 07 · Business Context consumption boundary

[SVG](en/07-business-context.svg)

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

## 08 · Enterprise onboarding and team usage

[SVG](en/08-enterprise-onboarding.svg)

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

## 09 · Adaptive adapter evolution loop

[SVG](en/09-adapter-evolution.svg)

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

## 10 · Cross-platform business relationship example

[SVG](en/10-cross-platform-relations.svg)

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

## 11 · Current engineering focus and release path

[SVG](en/11-engineering-roadmap.svg)

This is the preserved historical phase overview, not the current task dependency graph or execution authorization. See the [T02 handoff review](../adapter/T02-HANDOFF-REVIEW.md) for #4 and #9–14 (including #12 feedback), and the [T02 diagram index](../adapter/T02-DIAGRAM-INDEX.md) for the full design inventory.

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
