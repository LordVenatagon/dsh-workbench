# DSH WorkNerve — 架构图源文件索引

[English](README.en.md) · [项目首页](../../README.md)

**现行软件架构入口：** [J06](../research/SOFTWARE-ARCHITECTURE.md#j06) · [DD-01～12 直接索引](../research/SOFTWARE-ARCHITECTURE.md#领域与共享内核详细设计)。下列图用于理解产品逻辑与既有领域设计，不是现行物理部署或 import DAG；具体技术、运行边界和工程路线以 J06 及各详细设计卷为准。

SVG 是可编辑矢量源文件，固定布局、无脚本和外部资源。以下 Mermaid 保留前版逻辑图作为文本参考。修改时同步中英文及正式架构文档；图示不代表已实现。

## 01 · DSH WorkNerve · 七层逻辑架构

[SVG](zh/01-logical-layers.svg)

```mermaid
flowchart TB
  subgraph Stack["逻辑层级（非调用顺序）"]
    direction TB
    L7["07 Experience<br/>需求 · 任务 · 会话 · 子任务"]
    L6["06 Intelligence & Collaboration<br/>业务感知 · Agent 协作 · 未来授权行动"]
    L5["05 Business Context<br/>授权查询 · 订阅 · 证据 · 上下文"]
    L4["04 Canonical Data<br/>标准 · 身份 · 关系 · 事实 · 事件"]
    L3["03 Adaptive Adapter<br/>认知 · 知识 · 执行 · 控制"]
    L2["02 Source & Host Integration<br/>企业系统 · DSH 宿主 · 本地来源"]
    L7 ~~~ L6 ~~~ L5 ~~~ L4 ~~~ L3 ~~~ L2
  end
  L1["01 Engineering Foundation<br/>安全 · 存储 · 调度 · 测试 · 供应链"]
  Stack -.- L1
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class L3,L5 focus
```

## 02 · 端到端业务数据流

[SVG](zh/02-data-flow.svg)

```mermaid
flowchart TB
  S["企业系统<br/>需求 / 测试 / Git / Jenkins"]
  A["公共 Adapter + 企业扩展"]
  R["SDK / Runtime<br/>采集 · 归一化 · 校验 · 同步"]
  H["DSH 宿主"]
  B["Agent Activity Bridge"]
  L["本地辅助记录"]
  LS["Local Source"]
  P["Canonical Protocol<br/>标准契约"]
  C["Canonical Store / Resolution<br/>可信事实与关系"]
  X["Business Context<br/>授权消费边界"]
  E["Perception Engine"]
  W["Workbench"]
  G["DSH Agent / 授权插件"]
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

## 03 · 需求到执行的工作空间闭环

[SVG](zh/03-workspace-loop.svg)

```mermaid
flowchart TB
  Q["需求空间<br/>阶段 · 排期 · 风险 · 交付"]
  T["任务空间<br/>责任 · 依赖 · 阻塞"]
  S["会话空间<br/>目标 · 工作区 · 活动"]
  U["执行与子任务<br/>计划 · 运行 · 验证"]
  F["企业正式事实 / 交付证据"]
  Q --> T --> S --> U
  U -.-> S
  S -.-> T
  T -.-> Q
  F --> Q
  F --> T
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class Q focus
```

## 04 · Adaptive Adapter 四平面

[SVG](zh/04-adapter-planes.svg)

```mermaid
flowchart TB
  CP["Control Plane<br/>Registry · Installation · Instance · Health<br/>权限引用 · 启停 · 升级回滚"]
  CG["Cognition Plane<br/>Inspector · Builder · Evolution · Discovery"]
  RV["独立测试 / 人工核实"]
  KP["Knowledge Plane<br/>平台档案 · 企业语义 · 映射 · 证据与反例"]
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

## 05 · Adapter 制品与实例模型

[SVG](zh/05-adapter-instances.svg)

```mermaid
flowchart TB
  P["Adapter Package<br/>版本化制品"]
  I["Adapter Installation<br/>宿主安装版本"]
  A["Adapter Instance<br/>运行配置"]
  S["Source Instance<br/>业务来源身份"]
  U["Authorization Context<br/>用户 · 范围 · epoch"]
  R["Runtime State<br/>水位 · 健康 · 诊断"]
  P --> I --> A
  A --> S
  A --> U
  S --> R
  U --> R
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class A focus
```

## 06 · Canonical Data 内部模块

[SVG](zh/06-canonical-data.svg)

```mermaid
flowchart TB
  P["Canonical Protocol<br/>Core · Domain Pack · 企业扩展"]
  S["来源陈述 / Evidence"]
  I["Identity Resolution<br/>EntityRef · ExternalIdentity · Binding"]
  R["Relationship Resolution<br/>有类型关系 · 证据 · 纠错"]
  A["Fact Resolution<br/>属性权威 · 冲突 · 未知"]
  E["Event & History<br/>版本 · 时间 · 回填"]
  C["Canonical Store<br/>实体 · 关系 · 事实 · 事件"]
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

## 07 · Business Context 消费边界

[SVG](zh/07-business-context.svg)

```mermaid
flowchart TB
  W["Workbench / Perception"]
  A["DSH Agent"]
  P["其他授权插件"]
  G["Business Context<br/>授权 · 范围 · epoch · 预算"]
  Q["Query / Resolve / Traverse"]
  S["Subscribe / Evidence / Capability"]
  C["Context / Feedback"]
  D["Canonical Store / Resolution"]
  F["反馈治理入口"]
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

## 08 · 企业接入与团队使用

[SVG](zh/08-enterprise-onboarding.svg)

```mermaid
flowchart TB
  D["指定授权平台 / 公共 Adapter"]
  B["平台审查与企业扩展生成"]
  V["独立测试 / 人工核实"]
  P["企业可信制品仓库或离线包"]
  I["成员安装 / 兼容检查"]
  A["个人授权与观察范围"]
  R["持续同步 / 健康与诊断"]
  C["Workbench / Agent 消费"]
  D --> B --> V --> P --> I --> A --> R --> C
  V -.-> B
  R -.-> A
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class B,V focus
```

## 09 · 智能 Adapter 持续演进

[SVG](zh/09-adapter-evolution.svg)

```mermaid
flowchart TB
  R["运行与消费"]
  F["人工 / Runtime / Agent 发现问题"]
  E["Evolution Skill<br/>分析证据 · 定位影响"]
  C["版本化改进候选"]
  T["独立回放 / 合规与反例测试"]
  H["人工核实 / 安全与代码审查"]
  P["发布 · 升级 · 运行验证"]
  R --> F --> E --> C --> T --> H --> P --> R
  T -.-> C
  H -.-> C
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class E,T,H focus
```

## 10 · 跨平台业务关系示例

[SVG](zh/10-cross-platform-relations.svg)

```mermaid
flowchart TB
  Q["REQ-050<br/>企业需求"]
  T["TASK-209<br/>开发任务"]
  M["GitLab MR #831"]
  J["Jenkins Build #156"]
  V["测试 / 验收记录"]
  S["DSH Session A21"]
  U["执行子任务 / 交付物"]
  Q --- T
  Q --- V
  T --- M
  T --- S
  M --- J
  S --- U
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class Q focus
```

## 11 · 工程重点与发布阶段概览（历史图）

[SVG](zh/11-engineering-roadmap.svg)

此图保留原始阶段概览，并非当前工程任务依赖或授权。现行 #4/#9–14 依赖及 #12 反馈任务详见 [T02 工程交接审查](../adapter/T02-HANDOFF-REVIEW.md#4-工程依赖与独立交接)；[T02 图表索引](../adapter/T02-DIAGRAM-INDEX.md) 统一保留共享图及详细设计。

```mermaid
flowchart TB
  A["SIM-03 · 当前<br/>HTTP / Runtime / Context"]
  B["SIM-04<br/>异构平台与关系"]
  C["SIM-05<br/>Builder / Evolution 独立验证"]
  D["SIM-06<br/>制品 / 控制平面"]
  E["SIM-07<br/>Agent / 宿主融合"]
  F["SIM-08<br/>可靠性 / 压力 / 恢复"]
  G["S8–S10<br/>真实接入与第一代验收"]
  A --> B --> C --> D
  A --> E
  D --> F
  E --> F --> G
  classDef focus fill:#e5efff,stroke:#5279b5,color:#17365c,stroke-width:2px
  class A focus
```
