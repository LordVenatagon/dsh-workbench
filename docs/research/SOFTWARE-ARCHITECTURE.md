# WorkNerve — 统一软件架构与工程详细设计

**文档性质**：统一软件设计唯一入口及 J06 退出记录。详细设计按职责分卷，现行设计与历史研究分离；不复制契约。  
**当前状态**：Phase III [J06](#j06) Review-ready；Pre-Engineering P01 基线状态复核见 J06 §2，已确认方向继续有效，F1–F5 中尚未批准的联合设计及正式 T-DoD 退出仍 Open。未授权新增工程任务。  
**范围**：Connected Perception 优先切片；第一大版本后续能力只保留兼容演进边界。产品路线、SEM、C08、PER、CTX、T05/T06、rc.2、FR/P2/EP 仍由各原所有者维护，本文件不建立竞争契约。  
**整理基准**：[978284a](https://github.com/LordVenatagon/dsh-worknerve/commit/978284a143d26b65f1950a27997df514b51e59be)，2026-12-09。依 [GOV-002 §8.7](../DEVELOPMENT-GOVERNANCE.md#87-理论资产组织与增量维护) 原地重整后于 2026-12-09 按职责拆卷，不改事实、设计决策或授权。完整拆卷前原件见 [8eb59ff](https://github.com/LordVenatagon/dsh-worknerve/blob/8eb59ff28d337503f78fa69b64fd9517ffcec8d6/docs/research/SOFTWARE-ARCHITECTURE.md)；各 DD/J 编号、原章节标题、代码与图源保留。

## 阅读导航与有效性规则

以阅读目标定位原所有者章节，而不是从历史研究逐页阅读。先阅读 J06 及对应现行设计卷；仅为追溯时读取研究卷。原 § 编号、DD/J 编号保持稳定；原路径保留统一入口及旧锚点定位。

| 阅读目标 | 唯一主要入口 |
| --- | --- |
| 总体结论、重大决策、T-DoD、开放事项 | [J06 最终审阅](#j06) |
| 总体结构与技术栈 | [§11 SW-01](../architecture/software/STRUCTURE.md#11-sw-01-总体软件架构-10convergence--proposed2026-12-08)、[§12 现行技术基线](../architecture/software/STRUCTURE.md#现行技术基线收敛)、[§13 纵向模块化](../architecture/software/STRUCTURE.md#13-软件结构联合收敛sw-02030405accepted-direction--detailed-design-open2026-12-08) |
| 跨域结构、数据/控制流、联合接口 | [J02](../architecture/software/STRUCTURE.md#phase-iii-j02-总体架构反向收敛2026-12-09proposed--待用户确认)、[DD-10/J03](../architecture/software/STRUCTURE.md#654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选) |
| 领域工程详细设计 | [DD01–09 详细设计索引](#领域与共享内核详细设计) |
| 工程组织、迁移、验收与独立交接 | [DD-11/J04](../architecture/software/ENGINEERING.md#664-phase-iii-j04-并行建设与合流契约proposed2026-12-09)、[DD-12/J05](../architecture/software/ENGINEERING.md#6741-phase-iii-j05-验证执行与独立证据收敛proposed2026-12-09) |
| 选型依据、历史研究、成熟产品反例 | [研究与历史演进证据](SOFTWARE-RESEARCH.md#研究与历史演进证据) |

**权威与状态优先级**

1. 业务范围、语义、外部协议、安全、验收及工程授权以 [产品路线](../PRODUCT-ROADMAP.md)、[GOV](../DEVELOPMENT-GOVERNANCE.md)、[FR](../FIRST-RELEASE-GATES.md)、原领域契约、[AGENTS](../../AGENTS.md) 和获准 Issue 为准。
2. 软件架构决策的当前审阅状态以 J06 的 F1–F5、开放事项和 TD 表为准；其中引用的已明确 Accepted direction 保持有效，未批准的 Proposed / Review-ready 不自动生效。J06 是索引和退出记录，不复制各详细契约。
3. 同一技术或联合契约出现多轮描述时，优先阅读 §12 现行基线、§13 方案 B 与 J02/J03/J04/J05、各 DD 的明确修订段。较早候选用于解释取舍或备选，不应作为并行实施依据。历史标题中的日期与状态是当时记录，不等于最新状态；如存在实际冲突，按 GOV-002/003 审查，不自行推断已批准替代。
4. 具体接口、数据结构、状态机、算法、失败条件、图表与业务样例由各设计卷中的原章节所有。研究或静态验证不替代真实工程证据。架构方向 Accepted ≠ Theory Complete ≠ Task Ready ≠ 工程验收/发布。
5. 本次仅文档整理，不生成任务。维护入口仍为 [项目文档导航](../README.md) 与 [TRANSITION](../TRANSITION.md#正式软件架构重新设计2026-12-08用户确认设计方法)，禁止按聊天轮次增加竞争索引、重复架构图或总结文件。

## 设计卷与维护归属

| 设计卷 | 职责 |
| --- | --- |
| [总体结构、技术基线与跨域契约（SW-01–05 / DD-10）](../architecture/software/STRUCTURE.md) | 对应 DD/SW/J 章节的唯一正文 |
| [共享内核详细设计（DD-01–03）](../architecture/software/KERNELS.md) | 对应 DD/SW/J 章节的唯一正文 |
| [业务上下文、接入运行与感知（DD-04–06）](../architecture/software/BUSINESS-DOMAINS.md) | 对应 DD/SW/J 章节的唯一正文 |
| [Agent Binding 与宿主桥接（DD-07）](../architecture/software/BINDING.md) | 对应 DD/SW/J 章节的唯一正文 |
| [企业接入治理与知识演进（DD-08）](../architecture/software/INTEGRATION-EVOLUTION.md) | 对应 DD/SW/J 章节的唯一正文 |
| [产品体验与工作台融合（DD-09）](../architecture/software/WORKBENCH.md) | 对应 DD/SW/J 章节的唯一正文 |
| [工程迁移、并行建设与验收（DD-11–12 / J04–05）](../architecture/software/ENGINEERING.md) | 对应 DD/SW/J 章节的唯一正文 |
| [软件架构研究与历史演进证据（§1–10）](SOFTWARE-RESEARCH.md) | 历史依据，非现行规范 |

## J06

**Phase III 总体架构联合审计与工程交接 · 最终审阅候选（2026-12-09）**

审计输入 `1dc5fc95c1822e826bd576d3fe9de8f71f49c6b2`，起点 `7783cbf483c44883219b50fb665f285f524cdc96`；输入相对起点 ahead 15 / behind 0，仅 6 份设计/治理文档改动。实际复核 GOV001/002/003/§8.7、产品路线、领域入口、DD01–12、J01–05、实际 main tree、Issue/PR 及 #10 公共证据。总体方向具备集中确认条件，停止无边界理论扩展；当前状态 **Review-ready / 待用户明确确认，不是 Theory Complete、Task Ready 或工程验收**。用户此前确认领域模块化单体、DSH-native、Atlas 替代原则、正式骨架先行、DD01/DD05 部分独立审计方向；普通“继续”不是所有新增重大决定的批准。不重开已退出 T02/03/04；T01 按原已确认语义/方向、T05/T06 逻辑已确认而正式退出 Open，不能由软件总审自动关闭。

**1. 当前优先交付与目标结构**

当前 Connected Perception：单企业多平台、成员独立身份/授权、需求最高观察维度、企业接入→正式事实→授权 Context→个人感知→Atlas/基本 DSH Agent 关联/消费→知识反馈纠偏。第一大版本后续仍包括完整任务工作台、系统级 Adapter、动态工作流与经批准业务执行；只保留兼容接缝，不提前建空模块或通用执行平台。第二大版本再评估其他宿主/Agent、多企业观察。现行正式发布 FR/P2/EP、rc.2/C08、T02–04 原契约不降；常规业务采集、求值、交付资格不依赖大模型，模型画像仅被动记录且非前置。详细优先级、范围和非目标以 [产品路线](../PRODUCT-ROADMAP.md) 为准。

```mermaid
flowchart TD
 subgraph HOST[DSH native host]
  UI[Atlas / authorized professional surfaces]
  AG[Native agent and session]
  H[Host bridge / supervisor / actual delivery gate]
  UI <--> H
  AG <--> H
 end
 subgraph CORE[One trusted WorkNerve runtime - preferred separate process candidate]
  F[Typed capability facade]
  IN[Integration]
  AD[Adapter]
  CT[Context]
  PE[Perception]
  BI[Binding]
  EV[Evolution]
  AUTH[Authorization / trusted control and guard]
  DATA[Data / thin transaction coordinator]
  RE[Reactive change coordinator]
  DB[(SQLite candidate)]
  F --> CT
  F --> PE
  F --> BI
  F --> IN
  F --> EV
  IN --> AD
  AD --> DATA
  CT --> DATA
  CT -->|authorized evidence input| PE
  BI --> DATA
  PE -->|owned observations / receipts| DATA
  DATA --> DB
  AUTH -->|ordered fences / guard| DATA
  DATA -->|durable journal| RE
  RE --> CT
  RE --> PE
  PE -. knowledge gap .-> EV
  CT -. authorized feedback .-> EV
  EV -->|verified correction / approval requests| IN
  EV -->|verified impact / release evidence| AUTH
  EV -->|verified correction| DATA
 end
 X[Controlled executor / approved exact artifact]
 S[Enterprise sources]
 H <-->|verified caller, scoped DTO, actual handoff evidence| F
 AD <-->|bounded acquisition and mapping| X
 AD <-->|trusted broker / permitted operation| S
```

图为运行协作及数据控制流，不是 import DAG；Context 不 import Perception evaluator，查询门面只组合已提交且相容的授权结果。实际源码依赖按 §13.6.1–3；Data/Transaction/Authorization 共享线性化 owner，逻辑所有权仍独立；可信业务进程与外部 Adapter 执行边界不同，独立进程不是恶意代码沙箱。具体拓扑仍待 H1–5，已知撤权下不能证明真实 sink 排序则敏感路径 blocked，不静默降低产品安全。

**2. 最终确认清单（一次性确认结构原则，不批准未实证实现或任何工程任务）**

| 组 | 建议确认的最终原则 / 对应现有决策 | 未被本组批准的内容 |
| --- | --- | --- |
| F1 结构与技术机制 | J02 A–G；六域模块化单体、Data + 薄 Transaction、薄 Authorization、可靠 Reactive、静态 facade/装配；§12 已确认现代版本策略、TS-first、Node26 LTS 首选 / Node24 兼容备选、SQLite / node:sqlite、集中依赖治理与 M1 轻量 Nx；Effect 4.2.x 为目标方向，稳定核心优先的内部编排与窄 typed repository 仍待联合确认，原生机制为对照备选、Effect SQL 仅证显著净收益时采用（§14.6.3）；§16.3 初始有界 journal prefix 与纯 TS 重算、§22.7.2.1 原生 IPC/授权 ViewClient 为技术候选；DSH 管理独立可信进程优先验证（进程内可证备选） | 驱动及 Node 的实际版本/API/安全与可靠性、IPC/真实宿主、最终部署、库和依赖准入仍 H1–5/DP；不重新比较已确认的默认驱动方向 |
| F2 统一契约与安全 | J03 §6.5.4、DD01–05 的共享接口：唯一可信 Control/guard，窄 owner ports、read-unit 原子提交、完整 material/predicate basis、dirty/journal/receipt 分离、当前授权、相容 joint view、固定命令与订阅、有限必要 AND/替代 OR 私有门槛结构 | 不改 rc.2/既有 SDK ABI；DP01 实际 codec/迁移及 H2/H3 真实边界仍须证明，未证 Delta/敏感交付不得 Ready |
| F3 业务与产品实现 | DD04–09 各原审计表 BC/PE/HB/IE/DD09：Context 是授权投影，D1 合法显式工具先行，D2/D3 仅在证明后；确定性感知与精确个人观察、正常零模型调用；原生身份/归因、实际 sink 当前准入与有界授权 view（§22.7.2.1）；企业知识精确批准、安装≠修复；Atlas 核心骨架及等价增强，DOM/SVG/Motion、PixiJS 对等 Render Lab，Canvas2D 对照 | 不批准具体 renderer、未证宿主通道、R3 执行、自动企业写入、未来域或大模型画像决策 |
| F4 工程组织 | J04 M0–4 与 K/B/X、统一骨架及最早 R-101 纵向合流、共享 integrator、#10 独立，至少三个真实公共平台（GitHub #5 先行，后续候选经实证批准） | 不创建/启动任务，不分人、不授权代码/真实网络/部署，不复活取消任务 |
| F5 验收 | J05 L1–6、XCON01–30、FR01–13/EP01–08/H1–5、FR 的 P2 全37项逐 ID 等价/更强候选判据及独立 oracle、真实环境、原验收覆盖和历史证据保留 | 具体量化阈值、替代实现实测及用户验收另定；不宣称测试 Pass，不改 #10 |

**P01 基线状态复核（2026-12-09）**：启动时 main 与文档重整基准 `dfe6a9645aa472ffbe26084e174a29de1b078c2b` 完全一致（ahead/behind 0/0）。已确认方向不再提交重复审批；F1 剩余为内部机制及候选收敛原则，F2–F5 为跨域行为、安全、实施与验收的联合确认，建议一次确认上述原则，不批准精确 API、未证实现、量化阈值或工程任务。原 §12 中先前 SQL 优先验证、§13.2 进程内首选等候选以明确的后续修订为阅读优先级，不作为并行默认；Effect stable core 与 unstable SQL 的采用状态分别判定。技术净收益原则已 Accepted，未证或一般收益的额外库不作为骨架前置。原 SEM/C08/PER/CTX、T05/T06 已确认逻辑及 rc.2/FR/P2/EP 保持原权威，当前批准方向、推荐候选、待实证能力与历史方案不得混用。局部可逆实现可由获准工程 Agent 决定；重大语义、跨域权威、安全、兼容和验收变更仍须批准。P01 未得到对全部剩余 F1–F5 的明确批准，不标记其 Accepted，也不改变 TD 表的 Open。

确认 F1–F5 只将相应结构与行为原则由 Proposed 收敛为 Accepted direction/design；各 owner 应在原章节更新状态并明确不适用的旧候选，保留历史 Git 证据，不能整体把本研究所有示意和技术候选冻结。未获得确认前继续使用原已批准契约，冲突不得由工程自行选择。具体局部文件/函数、可逆算法、索引和框架内组织按 GOV002 交 Codex；重大安全、语义、兼容及跨域权威不得下放。

**3. 工程接手统一索引（唯一导航仍 ../README.md，原 owner 是权威）**

| 接手问题 | 必读资产与落点 |
| --- | --- |
| 允许实现什么 / 不做什么 | [产品路线](../PRODUCT-ROADMAP.md)、[FR](../FIRST-RELEASE-GATES.md)、[AGENTS](../../AGENTS.md)、[GOV](../DEVELOPMENT-GOVERNANCE.md) |
| 正式身份/事实/关系及协议 | [SEM](../BUSINESS-SEMANTICS.md)、[C08/ED](../adapter/T02-INTEGRATION-CONTRACT.md)、[Adapter 专项入口](../ADAPTER-ENGINEERING-DESIGN.md)、[唯一 rc.2 schema](../../reference/S1-RC02-05/schemas/protocol.json) |
| 采集、授权、事务及可靠变化 | 本文件 §14–16、§18、§13.6.5.4（J03）及 §14 DP01–04；DD01/02/03/05 的具体数据/ER/时序/恢复 |
| Context、感知、Agent | [CTX](../BUSINESS-CONTEXT.md)、[PER](../PERCEPTION-ARCHITECTURE.md)，本文件 §17/19/20，J03 共享 basis/receipt/delivery |
| 企业知识、制品、反馈 | [T05](../INTEGRATION-LIFECYCLE.md)、[T06](../INTELLIGENT-EVOLUTION.md)、C08/ED06/07、本文件 §21 |
| 产品体验、开放空间及渲染 | 本文件 §22、[产品路线](../PRODUCT-ROADMAP.md) Atlas 现行替代原则、[FR P2逐项候选](../FIRST-RELEASE-GATES.md)、[原始P2](../../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md) |
| 源码结构 / 工程建设 | §13.6.1–3 物理与内部 DAG、§13.6.6 M0–4/6.6.4 J04 workspace/端口/并行与合流（B.1 M0/M1 执行契约及 #21 共享根冲突）；[TRANSITION](../TRANSITION.md) |
| 实际验收 / 失败恢复 | §13.6.5 XCON01–30 及 J03 索引、§13.6.7 L1–6/J05；[SIM03](../../verification/legacy/sim03-04/tests/sim03)、[SIM04](../../verification/legacy/sim03-04/tests/sim04)、[FR](../FIRST-RELEASE-GATES.md)、EP、H1–5/DP01–04 |
| 当前授权 / 任务 | [#2](https://github.com/LordVenatagon/dsh-worknerve/issues/2)、[#8](https://github.com/LordVenatagon/dsh-worknerve/issues/8)、[#16](https://github.com/LordVenatagon/dsh-worknerve/issues/16)、[#23](https://github.com/LordVenatagon/dsh-worknerve/issues/23)、[#5](https://github.com/LordVenatagon/dsh-worknerve/issues/5)、[#10](https://github.com/LordVenatagon/dsh-worknerve/issues/10)；执行前复核最新 Issue/PR 与独立授权 |

静态接手演练（未运行独立 Agent）：M1 实施者可由 J04 得到 workspace、owner/ports、装配、负例、根命令、CI、退出及非目标；M2 实施者由 J03 R-101/REQ-050、XCON 与 J05 获得输入/预期/故障/证据；真实 DSH/企业的工程师须先获得具体授权、目标版本及 H/DP gate，不得从示意图自行推断真实宿主接口。主分支现已按 J04 B.2 实际建立 pre-M1 workspace 和目标模块结构；新 lock/正式工具链及完整 M1 尚未验证，M1 尚无独立已授权任务，工程交接仍为候选，不称 Task Ready。推荐第一个任务为 #2 关联的单一共享基础骨架包（M0+M1）；确认 F1–F5 和适用验收后另行明确 scope/分支/负责人/独立授权，先查重。验收必须包括干净锁定安装、所有已确定模块可编译/装配、合成查询、unsupported/deny、启停/取消/资源释放、实际 DAG 正负例、原 SIM/schema 回归、PR CI；不得改 #10 冻结 SDK/候选/lock/CI/oracle 或访问封存域，不执行真实企业、未证 Adapter、未来域，不自动合并发布。M1 在独立分支可不等 #10 结果而开展合成工作（不改 #10 冻结资产）；§13.6.6.4 B.1 已核实 PR #21 的根 manifest/lock/TS/CI 共享冲突，合流需独立审查与必要重验，正式 SDK 合流等 exact 通过和授权。H1/H2/H3/H4/H5 的非敏感有界探针、#5 真实只读需分别确认范围与权限。M2+ 依据真实产物逐次划分工作包，原 #11–14 Deferred 先复核，#17–20/#24–26 closed/not_planned 不恢复；#3/#4/#9 原 completed 保持；#28/#29 治理另轨。#10 当前 A 首版 Fail/Blocked、A-v2/B 已交付未见独立通过，PR21 draft 8ed5a04；PR27 治理提案不覆盖已 Accepted GOV003。

**4. 仅保留真正阻塞的开放事项（不增加新的理论专项）**

| 分类 | 内容 / owner | 退出与失败路径 |
| --- | --- | --- |
| Design decision | F1–F5 用户明确批准 | 统一原章节状态；未确认的重大结构不自动实施 |
| Design Gap / compatible implementation | DP01 实际 rc.2/C08 codec、所有集合/消费者、ABI 及迁移；K/B | 9 集合、引用闭合、序列/epoch、旧 codec/兼容 ADR 与新授权基线；未证 Delta/共享 ABI blocked，允许安全 snapshot 及合成骨架 |
| Architecture Risk | H1/H2/DP02 实际 DSH caller/route/retention/IPC 与撤权-交付排序；X/K | 真宿主 gate、单 owner、失效及恢复证据，失败禁对应交付并按 GOV003 复审拓扑 |
| Probe / Architecture Risk | H3/DP03 SQLite/Windows、WAL/实际驱动、持久 fence/receipt、迁移与恢复；K/B | 真实事务故障/恢复与 single writer，失败阻断生产写入/更换驱动或拓扑 |
| Probe / Trust | H4 #10 exact ABI 与 ED06 真实 executor/制品信任、R2/R3；B/K | 独立结果、真实权限与隔离；未证 R3 禁止；不能拿普通子进程当安全沙箱 |
| Probe | H5/DP04 Render Lab 及真实 DSH 并发/P2/长期资源；X/B/K | 真实同场景旧/新证据，用户确认体验/预算；未达不删能力 |
| Handoff evidence | 独立接手、图渲染/fragment 校验、DD09 先前会话完整图源是否全部归档 | 由现有设计所有者核实、补齐且不新建重复资产；未核实则披露，不称 TD08 完成 |
| Deferred | 未来任务/系统 Adapter/动态工作流/多宿主，实际企业授权与发布 | 按原产品阶段、真实环境与独立权限，非本轮增加的理论前置 |

H/DP 的技术实证不是要求理论阶段提前完成全部生产代码。仅当其可能改变重大权威/安全/契约时阻断对应工程，局部可逆实现可在批准边界中自主进行。不要用一个未决 probe 阻断所有合成结构工作，也不允许在 probe 未通过时宣称相应真实功能完成。

**5. GOV002 T-DoD 最终审阅（明确区分静态设计通过与正式退出）**

| TD | J06 审阅状态 | 证据及剩余动作 |
| --- | --- | --- |
| TD-01 | Pass（静态范围审查） | 产品路线、当前/后续/非目标明确，无范围扩大 |
| TD-02 | Open（待确认） | J02 F1–3、原六域/DAG/运行图与 J03 所有权；明确确认收敛方案 |
| TD-03 | Open（待确认/局部阻塞） | C08、DD01–10、XCON30、J03 私有有限门槛；F2/3 批准，DP01/H2/H4 影响真实 ABI/交付的路径保留 blocked |
| TD-04 | Pass（静态行为设计） | DD01–10 时序/状态机、XCON、R-101 及撤权/纠偏反例；实际 H/DP 风险仍开放，不是工程 Pass |
| TD-05 | Pass（静态样例与对照） | R-101/REQ-050、异构/权限/ABA/纠偏、§1–12/Phase II/J02 固定上游对照，未声称运行上游 |
| TD-06 | Open（待确认） | L1–6、XCON30、FR13/EP8/H5、原 P2 37逐项及独立 oracle 已有设计；F5 重大替代判据确认，实际试验按工程授权 |
| TD-07 | Open | F1–5 尚未批准、H/DP 分类和失败出口已列，未将设计风险交工程盲猜 |
| TD-08 | Open | 本索引/图/任务/边界/验收已提供；独立 Agent、完整图渲染/fragment 与历史归档核验未完成，用户确认后仍须记录实际独立接手或诚实的静态限定 |

上述 Pass 只针对该项本轮静态设计内容，整体退出需要所有适用 TD 满足与用户确认。T05/T06 原独立状态不改变，不因 J06 自动完成。建议结束大规模理论扩展，将缺口压缩为一次性确认和有界交接检查；不再开 DD13 或重复总体审计。

**6. 资产完整性、审查证据与未决限制**

以最近一次实际核验为准；此前审阅过程通过固定 Git 版本追溯，不再逐轮叠加状态摘要。P01 复查 `dfe6a964` 的 GOV/AGENTS、统一导航、产品范围与 FR、J06/J02–05、§12 和 T01–06 入口/退出状态、根 manifest/CI 及 #2/#10/PR21/27 公开记录。AGENTS 与部分旧入口仍将历史 CODEX-TASK-01 作为当前任务（#4 已验收），根包仍名 dsh-workbench（P03 核实 PR22 为明确保留的兼容标识，不是必须迁移缺陷），CI 仅过滤旧分支，PR27 候选 GOV003 编号与 main 已接受 GOV003 重叠：在 P03/P04/P05 按原所有者及授权核查处理，不在 P01 改代码、任务、团队批准或验收。#10 最新公开交付为 A-v2/B 待独立结果；PR21 仍 draft，公开四个根文件冲突仍在；当前提交未查到 push Actions run。未运行工程测试、独立 Agent 或实际图渲染，不宣称全仓库一致性或 Engineering Readiness。

| 核验对象 | 已有证据 | 限制 |
| --- | --- | --- |
| 文档、路径、图源（基准 `65531fd327412494fef0d675cd019dab02b7361c`） | 12 份主要文档；完整 Git tree；258 处可解析相对 Markdown 文件路径，缺失 0；唯一 rc.2 schema 存在；177 个 Mermaid 源块、无未闭合 fence | 静态检查，非实际 GitHub 导航、全部 fragment/外链或 Mermaid 渲染 |
| 架构图演进（起点 `7783cbf483c44883219b50fb665f285f524cdc96` 至上述基准） | 软件架构 91→117 图；90 个完全一致，1 个 ER 图原关系逐行保留并增 7 行 assertion head/membership；compare ahead 26 / behind 0，7 份治理/设计文档改动；原 Atlas/schema/生产代码/既有测试文件未变 | 不证明全部历史会话图源已归档 |
| 旧 fragment 核验（`81ba309e289d932cc2f5e973fd316bcc22cdf69e`） | 12 份主要文档及 2 个目标文档，36 个相对 fragment，35 匹配、1 个旧 §5.6 引用已修复 | GitHub slug 近似规则，不是浏览器实测 |
| 联合设计证据 | J02 手写分类 DAG 20 节点/39 边无环、J03 11 项逻辑真值、J05 原 P2 37 ID 匹配；J04 B.1 实际共享根冲突及合成接手 | 静态/抽象验证，不是生产测试、独立 Agent 验收 |
| 独立交接与完整性 | P02（基准 `39a49bd1`）静态反向定位 DD01–12 接口、原领域 owner、J03 R-101/REQ-050、J04 B.1、J05/XCON；M0/M1 合成接手路径可定位，DD07 receipt 私有键与 J03 统一范围已对齐 | 无独立 Agent 调用入口；未逐字复验所有接口、未实际运行/图渲染、DD09 历史 R1–6 完整原图待核；F1–F5 剩余批准、TD08 和独立审查仍 Open |
| 工程实证 | 已保留 H/DP、原 #10 独立验收及失败分支 | 未在本轮实际运行仓库 tests、真实 DSH/SQLite/Windows/浏览器/企业、隔离及性能；未访问 #10 封存域 |

早期 239 处路径、173 个图块及 91→113 的核验记录、后续 fragment 与增量核验原文、过程基准和审阅决定均可在[整理前完整 J06](https://github.com/LordVenatagon/dsh-worknerve/blob/978284a143d26b65f1950a27997df514b51e59be/docs/research/SOFTWARE-ARCHITECTURE.md#j06)追溯。以上统计保留其原基准含义，不用本次排版整理冒充新的工程验收。

**P02 独立接手执行说明（待实际独立复核，非新增任务）**：由未参与设计的 Agent 在独立会话和只读 checkout 执行，先记录本次 main SHA 及相对 `39a49bd1` 的差异，仅读仓库，不读取聊天或 #10 封存资产、不执行实现、不改文件/Issue/PR。先从 AGENTS、GOV、产品路线、FR、统一导航独立推导当前范围、真实授权和 M0/M1/M2 非目标；再从 DD01–12、C08、SEM/PER/CTX/T05/T06 追踪 owner/port、依赖方向、输入输出、失败及验收。独立演练 J04 B.1 双主体合成查询、启动/失败/取消/停止/旧句柄拒绝；J03 R-101 18→20→22、重复/迟到、旧 basis、撤权、丢 wake、重启及 D1→D2 纠偏；J05 XCON/FR/P2/EP 的 oracle 与 H/DP 失败出口；核对 #10 公开回执及 PR21 四个共享根配置冲突。每项结论必须引用实际文件/标题/行或固定 SHA，列出 caller→owner→port→transaction/receipt→consumer 的路径、输入、独立期望、错误/恢复，缺证不得 Pass。输出适用 TD01–08 的 Pass/Open/N/A（仅静态设计），按「开工前重大设计/授权缺口」「M0/M1 可逆实现验证」「仅阻塞相应生产能力」「后续版本」分类，明确是否仍需产品决策、最小修订的原 owner 及不受影响范围；不得把对本节的复述、假设宿主 API、测试设计或旧 CI 当独立运行证据。若找不到明确授权或候选冲突，标 decision-required 而非选一个实现。将独立结果交由原所有者复核及用户确认，非工程授权。

**P03 一致性与专项退出证据（2026-12-09）**：基准 `caba37e`。现行入口已对齐 AGENTS、双语 README、治理、路线、TRANSITION、SELF-HOSTING、历史任务与原始交接；#4/#9 已验收，#10 原独立验收、#11–14/#28–29 Deferred、#17–20/#24–26 取消非完成、#5/#16/#23 待授权。T01/T05/T06 的 TD 逐项证据在 SEM/T05-05/T06 §5 原所有者；T02–04 既有 Theory Complete 保持。软件 TD02/03/06/07/08 不因本次静态整理通过：剩余 F1–F5 批准、DP01 兼容、H/DP 真实边界、P02 独立接手及有效历史图源覆盖仍开放。静态检查覆盖完整 257 项 tree、32 条 Issue/PR 及 docs/.github/root Markdown 主体（49 份路径扫描，另 CODEX-TASK-01 已读并维护）；前述批次共 770 处相对链接、缺失文件 0，主文档 67 个 fragment 近似 slug 匹配，另两个目标标题手工核对。检查为变更过程中的静态快照，不等同全仓库逐锚点、外链或浏览器渲染；未取得全部历史会话图源、未运行 Mermaid renderer 或工程测试，历史报告中的旧仓库引用、冻结资产及 PR22 明确保留的兼容标识不机械改写。PR27 编号/共识另 P04；#10 封存域未读、根配置合流另 P05；不改工程授权或原验收。

**7. 决策确认与工程授权边界**

F1–F5 的结构与设计原则仍待明确确认，原已确认方向继续有效；用户同意进入审查不等于批准全部候选，更不构成任务授权。TD-01/04/05 为静态 Pass，TD-02/03/06/07/08 保持 Open。具体技术风险在 H/DP 与 GOV003 下按影响范围验证；未证真实 ABI、交付、存储或执行隔离的相应路径继续阻塞，不把合成骨架证明替代生产 gate。独立接手、图渲染与历史归档缺口须明确记录；不由架构确认自动关闭。

本次用户明确先整理整份文档、不生成任务。暂停新任务创建与实施授权推进，不启动 M0/M1、不改 #10、既有任务、发布门槛、代码或依赖；若未来另行批准 M0/M1，仍按 J04 B/B.1 的边界、查重、base SHA、隔离分支、独立验收保护与实际 CI 证据执行。不得从文档重整推断 F1–F5 已批准或工程已获授权。当前只完成文档组织维护，保持 J06 Review-ready，后续只增量修订原有效资产，避免追加重复总结。

## 领域与共享内核详细设计

详细设计按现有 DD 编号维护，不为阅读方便而复制接口或图表。下列为直接定位路径，J06 负责统一状态、跨域约束和退出判断。

| 模块 | 详细设计入口 | 主要工程职责 |
| --- | --- | --- |
| Data / Transaction | [DD-01 · §14](../architecture/software/KERNELS.md#14-dd-01-数据内核与持久化详细设计phase-ii-审计方向已确认2026-12-09未达-theory-complete) | 事实、身份、关系、原子提交、持久化与恢复 |
| Authorization | [DD-02 · §15](../architecture/software/KERNELS.md#15-dd-02-authorization-kernel-与授权数据投影详细设计reviewed--working-baseline2026-12-08) | 可信授权、读/交付边界、撤权 |
| Reactive | [DD-03 · §16](../architecture/software/KERNELS.md#16-dd-03-reactive-kernel-响应式业务内核详细设计reviewed--working-baseline2026-12-08) | 持久变化、依赖、失效、增量求值 |
| Context | [DD-04 · §17](../architecture/software/BUSINESS-DOMAINS.md#17-dd-04-business-context-业务上下文详细设计phase-ii-审计方向已归档2026-12-09联合退出-open) | 合法业务投影、查询、分页、订阅 |
| Adapter | [DD-05 · §18](../architecture/software/BUSINESS-DOMAINS.md#18-dd-05-adapter-runtime-软件详细设计phase-ii-审计方向已确认2026-12-09联合退出-open) | 采集、映射、执行、检查点及覆盖 |
| Perception | [DD-06 · §19](../architecture/software/BUSINESS-DOMAINS.md#19-dd-06-perception-engine-软件详细设计phase-ii-审计候选已归档2026-12-09联合退出-open) | 个人策略、影响、观察、交付资格 |
| Binding / Host | [DD-07 · §20](../architecture/software/BINDING.md#20-dd-07-agent-binding--host-bridge-软件详细设计phase-ii-审计候选已归档2026-12-09待确认联合退出-open) | 原生身份、关联、会话定位及活动 |
| Integration / Evolution | [DD-08 · §21](../architecture/software/INTEGRATION-EVOLUTION.md#21-dd-08-integration--evolution-软件详细设计proposed2026-12-09) | 企业资产、制品、知识反馈、Skill、模型观察 |
| Presentation / Atlas | [DD-09 · §22](../architecture/software/WORKBENCH.md#22-dd-09-experience--workbench-integration-软件详细设计proposed2026-12-09) | 观察引擎、交互、前端状态、宿主融合 |
| 跨模块契约 | [DD-10/J03 · §13.6.5](../architecture/software/STRUCTURE.md#654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选) | 共享接口、跨域执行、权限与一致性 |

## 原章节链接兼容索引

旧链接使用本文件路径时，以下原章节锚点指向拆卷后的唯一正文；仅为定位，不另立权威。实际旧锚点跳转尚需浏览器验证。如定位异常，可由上方设计卷直达或查看 [完整固定版本](https://github.com/LordVenatagon/dsh-worknerve/blob/8eb59ff28d337503f78fa69b64fd9517ffcec8d6/docs/research/SOFTWARE-ARCHITECTURE.md)。

### 总体结构、技术基线与跨域契约（SW-01–05 / DD-10） · 旧定位

- <a name="总体结构与联合契约"></a> [总体结构与联合契约](../architecture/software/STRUCTURE.md#总体结构与联合契约)
- <a name="11-sw-01-总体软件架构-10convergence--proposed2026-12-08"></a> [11. SW-01 总体软件架构 1.0（Convergence / Proposed，2026-12-08）](../architecture/software/STRUCTURE.md#11-sw-01-总体软件架构-10convergence--proposed2026-12-08)
- <a name="总体架构及首选"></a> [总体架构及首选](../architecture/software/STRUCTURE.md#总体架构及首选)
- <a name="领域责任与权威归属"></a> [领域责任与权威归属](../architecture/software/STRUCTURE.md#领域责任与权威归属)
- <a name="两条主要运行链及一个反馈闭环"></a> [两条主要运行链及一个反馈闭环](../architecture/software/STRUCTURE.md#两条主要运行链及一个反馈闭环)
- <a name="sw-01-结构性验收候选与后续"></a> [SW-01 结构性验收候选与后续](../architecture/software/STRUCTURE.md#sw-01-结构性验收候选与后续)
- <a name="总体架构快速收敛方式proposed2026-12-08"></a> [总体架构快速收敛方式（Proposed，2026-12-08）](../architecture/software/STRUCTURE.md#总体架构快速收敛方式proposed2026-12-08)
- <a name="12-综合技术栈收敛sw-02030405-的共同输入proposed2026-12-08"></a> [12. 综合技术栈收敛（SW-02/03/04/05 的共同输入，Proposed，2026-12-08）](../architecture/software/STRUCTURE.md#12-综合技术栈收敛sw-02030405-的共同输入proposed2026-12-08)
- <a name="现行技术基线收敛"></a> [现行技术基线收敛](../architecture/software/STRUCTURE.md#现行技术基线收敛)
- <a name="综合选型矩阵历史研究候选供对照不是本轮推荐基线"></a> [综合选型矩阵（历史研究候选，供对照，不是本轮推荐基线）](../architecture/software/STRUCTURE.md#综合选型矩阵历史研究候选供对照不是本轮推荐基线)
- <a name="关键取舍的实际证据"></a> [关键取舍的实际证据](../architecture/software/STRUCTURE.md#关键取舍的实际证据)
- <a name="组合结构与最小实际调用历史-effect-first-示意"></a> [组合结构与最小实际调用（历史 Effect-first 示意）](../architecture/software/STRUCTURE.md#组合结构与最小实际调用历史-effect-first-示意)
- <a name="有界实证与收敛条件"></a> [有界实证与收敛条件](../architecture/software/STRUCTURE.md#有界实证与收敛条件)
- <a name="核心选型反向审查复用运行机制不自研通用框架2026-12-08历史-effect-first-研究候选"></a> [核心选型反向审查：复用运行机制，不自研通用框架（2026-12-08，历史 Effect-first 研究候选）](../architecture/software/STRUCTURE.md#核心选型反向审查复用运行机制不自研通用框架2026-12-08历史-effect-first-研究候选)
- <a name="13-软件结构联合收敛sw-02030405accepted-direction--detailed-design-open2026-12-08"></a> [13. 软件结构联合收敛（SW-02/03/04/05，Accepted direction / detailed design Open，2026-12-08）](../architecture/software/STRUCTURE.md#13-软件结构联合收敛sw-02030405accepted-direction--detailed-design-open2026-12-08)
- <a name="1-纵向领域模块化软件包及依赖accepted-direction"></a> [1. 纵向领域模块化、软件包及依赖（Accepted direction）](../architecture/software/STRUCTURE.md#1-纵向领域模块化软件包及依赖accepted-direction)
- <a name="11-物理边界及协议源约束"></a> [1.1 物理边界及协议源约束](../architecture/software/STRUCTURE.md#11-物理边界及协议源约束)
- <a name="2-首选运行拓扑与资源责任"></a> [2. 首选运行拓扑与资源责任](../architecture/software/STRUCTURE.md#2-首选运行拓扑与资源责任)
- <a name="4-实际纵向调用与开放边界"></a> [4. 实际纵向调用与开放边界](../architecture/software/STRUCTURE.md#4-实际纵向调用与开放边界)
- <a name="5-既有工程复用验证与未决"></a> [5. 既有工程复用、验证与未决](../architecture/software/STRUCTURE.md#5-既有工程复用验证与未决)
- <a name="6-dd0109-联合结构复审与可执行依赖约束proposed-refinement2026-12-09"></a> [6. DD01–09 联合结构复审与可执行依赖约束（Proposed refinement，2026-12-09）](../architecture/software/STRUCTURE.md#6-dd0109-联合结构复审与可执行依赖约束proposed-refinement2026-12-09)
- <a name="61-零基反向审查及物理边界"></a> [6.1 零基反向审查及物理边界](../architecture/software/STRUCTURE.md#61-零基反向审查及物理边界)
- <a name="phase-iii-j02-总体架构反向收敛2026-12-09proposed--待用户确认"></a> [Phase III J02 总体架构反向收敛（2026-12-09；Proposed / 待用户确认）](../architecture/software/STRUCTURE.md#phase-iii-j02-总体架构反向收敛2026-12-09proposed--待用户确认)
- <a name="62-联合内部-dag运行时双向协作不是源码循环"></a> [6.2 联合内部 DAG：运行时双向协作不是源码循环](../architecture/software/STRUCTURE.md#62-联合内部-dag运行时双向协作不是源码循环)
- <a name="621-三处结构风险的具体软件实现accepted-direction2026-12-09"></a> [6.2.1 三处结构风险的具体软件实现（Accepted direction，2026-12-09）](../architecture/software/STRUCTURE.md#621-三处结构风险的具体软件实现accepted-direction2026-12-09)
- <a name="63-代码门禁及成熟机制对照"></a> [6.3 代码门禁及成熟机制对照](../architecture/software/STRUCTURE.md#63-代码门禁及成熟机制对照)
- <a name="64-实际源码承接静态事实迁移授权与顺序下一轮单审"></a> [6.4 实际源码承接（静态事实；迁移授权与顺序下一轮单审）](../architecture/software/STRUCTURE.md#64-实际源码承接静态事实迁移授权与顺序下一轮单审)
- <a name="65-跨模块接口与数据契约一致性审查启动--proposed2026-12-09"></a> [6.5 跨模块接口与数据契约一致性审查（启动 / Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#65-跨模块接口与数据契约一致性审查启动--proposed2026-12-09)
- <a name="651-第一轮r-101-端到端变化版本契约与并发proposed2026-12-09"></a> [6.5.1 第一轮：R-101 端到端变化、版本契约与并发（Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#651-第一轮r-101-端到端变化版本契约与并发proposed2026-12-09)
- <a name="652-第二轮纠偏制品切换撤权的联合契约proposed2026-12-09"></a> [6.5.2 第二轮：纠偏、制品切换、撤权的联合契约（Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#652-第二轮纠偏制品切换撤权的联合契约proposed2026-12-09)
- <a name="653-第三轮可信应用入口命令查询分页订阅及凭据收敛proposed2026-12-09"></a> [6.5.3 第三轮：可信应用入口、命令、查询、分页、订阅及凭据收敛（Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#653-第三轮可信应用入口命令查询分页订阅及凭据收敛proposed2026-12-09)
- <a name="654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选"></a> [6.5.4 Phase III J03 统一接口落点与联合审查（2026-12-09；Proposed / Review-ready 候选）](../architecture/software/STRUCTURE.md#654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选)

### 共享内核详细设计（DD-01–03） · 旧定位

- <a name="14-dd-01-数据内核与持久化详细设计phase-ii-审计方向已确认2026-12-09未达-theory-complete"></a> [14. DD-01 数据内核与持久化详细设计（Phase II 审计方向已确认，2026-12-09；未达 Theory Complete）](../architecture/software/KERNELS.md#14-dd-01-数据内核与持久化详细设计phase-ii-审计方向已确认2026-12-09未达-theory-complete)
- <a name="1-数据库选择与部署"></a> [1. 数据库选择与部署](../architecture/software/KERNELS.md#1-数据库选择与部署)
- <a name="2-数据结构及所有权私有-schema-候选"></a> [2. 数据结构及所有权（私有 schema 候选）](../architecture/software/KERNELS.md#2-数据结构及所有权私有-schema-候选)
- <a name="3-data-kernel--transaction-的代码位置和接口"></a> [3. Data Kernel + Transaction 的代码位置和接口](../architecture/software/KERNELS.md#3-data-kernel--transaction-的代码位置和接口)
- <a name="4-commit-projection-and-fault-behavior"></a> [4. Commit, projection, and fault behavior](../architecture/software/KERNELS.md#4-commit-projection-and-fault-behavior)
- <a name="5-example-and-test-gates-same-c08perfrp2ep"></a> [5. Example and test gates (same C08/PER/FR/P2/EP)](../architecture/software/KERNELS.md#5-example-and-test-gates-same-c08perfrp2ep)
- <a name="6-dd-012-字段关系索引及数据生命周期2026-12-09-phase-ii-收敛设计"></a> [6. DD-01.2 字段、关系、索引及数据生命周期（2026-12-09 Phase II 收敛设计）](../architecture/software/KERNELS.md#6-dd-012-字段关系索引及数据生命周期2026-12-09-phase-ii-收敛设计)
- <a name="61-键类型与表约束"></a> [6.1 键、类型与表约束](../architecture/software/KERNELS.md#61-键类型与表约束)
- <a name="62-最小关系及索引设计"></a> [6.2 最小关系及索引设计](../architecture/software/KERNELS.md#62-最小关系及索引设计)
- <a name="63-提交命令及并发"></a> [6.3 提交命令及并发](../architecture/software/KERNELS.md#63-提交命令及并发)
- <a name="effect--nodesqlite-实际集成2026-12-09proposed--工程实施候选"></a> [Effect / node:sqlite 实际集成（2026-12-09；Proposed / 工程实施候选）](../architecture/software/KERNELS.md#effect--nodesqlite-实际集成2026-12-09proposed--工程实施候选)
- <a name="64-数据生命周期和恢复"></a> [6.4 数据生命周期和恢复](../architecture/software/KERNELS.md#64-数据生命周期和恢复)
- <a name="65-phase-ii-审计证据工程探针与-t-dod"></a> [6.5 Phase II 审计证据、工程探针与 T-DoD](../architecture/software/KERNELS.md#65-phase-ii-审计证据工程探针与-t-dod)
- <a name="15-dd-02-authorization-kernel-与授权数据投影详细设计reviewed--working-baseline2026-12-08"></a> [15. DD-02 Authorization Kernel 与授权数据投影详细设计（Reviewed / working baseline，2026-12-08）](../architecture/software/KERNELS.md#15-dd-02-authorization-kernel-与授权数据投影详细设计reviewed--working-baseline2026-12-08)
- <a name="1-权威及执行边界"></a> [1. 权威及执行边界](../architecture/software/KERNELS.md#1-权威及执行边界)
- <a name="2-记录输入及决策契约"></a> [2. 记录、输入及决策契约](../architecture/software/KERNELS.md#2-记录输入及决策契约)
- <a name="phase-ii-a-候选身份证明持续许可及收窄ak-ab"></a> [Phase II-A 候选：身份、证明、持续许可及收窄（AK-A/B）](../architecture/software/KERNELS.md#phase-ii-a-候选身份证明持续许可及收窄ak-ab)
- <a name="3-授权投影算法与接口"></a> [3. 授权投影算法与接口](../architecture/software/KERNELS.md#3-授权投影算法与接口)
- <a name="phase-ii-a-候选授权派生及隐藏世界等价ak-c"></a> [Phase II-A 候选：授权派生及隐藏世界等价（AK-C）](../architecture/software/KERNELS.md#phase-ii-a-候选授权派生及隐藏世界等价ak-c)
- <a name="4-撤权并发与-agent-交付"></a> [4. 撤权、并发与 Agent 交付](../architecture/software/KERNELS.md#4-撤权并发与-agent-交付)
- <a name="phase-ii-a-候选交付语义与宿主边界ak-d"></a> [Phase II-A 候选：交付语义与宿主边界（AK-D）](../architecture/software/KERNELS.md#phase-ii-a-候选交付语义与宿主边界ak-d)
- <a name="5-文件结构承接-13不新增包"></a> [5. 文件结构（承接 §13，不新增包）](../architecture/software/KERNELS.md#5-文件结构承接-13不新增包)
- <a name="6-贯穿样例与独立验收"></a> [6. 贯穿样例与独立验收](../architecture/software/KERNELS.md#6-贯穿样例与独立验收)
- <a name="16-dd-03-reactive-kernel-响应式业务内核详细设计reviewed--working-baseline2026-12-08"></a> [16. DD-03 Reactive Kernel 响应式业务内核详细设计（Reviewed / working baseline，2026-12-08）](../architecture/software/KERNELS.md#16-dd-03-reactive-kernel-响应式业务内核详细设计reviewed--working-baseline2026-12-08)
- <a name="1-运行职责通道及技术边界"></a> [1. 运行职责、通道及技术边界](../architecture/software/KERNELS.md#1-运行职责通道及技术边界)
- <a name="2-计算身份依赖索引和精确失效"></a> [2. 计算身份、依赖索引和精确失效](../architecture/software/KERNELS.md#2-计算身份依赖索引和精确失效)
- <a name="phase-ii-a-候选最小影响定位契约"></a> [Phase II-A 候选：最小影响定位契约](../architecture/software/KERNELS.md#phase-ii-a-候选最小影响定位契约)
- <a name="3-接口基准和执行批次"></a> [3. 接口、基准和执行批次](../architecture/software/KERNELS.md#3-接口基准和执行批次)
- <a name="phase-ii-a-候选可靠消费版本及积压"></a> [Phase II-A 候选：可靠消费、版本及积压](../architecture/software/KERNELS.md#phase-ii-a-候选可靠消费版本及积压)
- <a name="runtime--reactive--perception-实际纵向集成2026-12-09proposed"></a> [Runtime / Reactive / Perception 实际纵向集成（2026-12-09；Proposed）](../architecture/software/KERNELS.md#runtime--reactive--perception-实际纵向集成2026-12-09proposed)
- <a name="4-时间驱动持久化和反例"></a> [4. 时间驱动、持久化和反例](../architecture/software/KERNELS.md#4-时间驱动持久化和反例)
- <a name="5-文件组织验收和后续边界"></a> [5. 文件组织、验收和后续边界](../architecture/software/KERNELS.md#5-文件组织验收和后续边界)
- <a name="联合接口审查与证据边界候选"></a> [联合接口审查与证据边界（候选）](../architecture/software/KERNELS.md#联合接口审查与证据边界候选)

### 业务上下文、接入运行与感知（DD-04–06） · 旧定位

- <a name="17-dd-04-business-context-业务上下文详细设计phase-ii-审计方向已归档2026-12-09联合退出-open"></a> [17. DD-04 Business Context 业务上下文详细设计（Phase II 审计方向已归档，2026-12-09；联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#17-dd-04-business-context-业务上下文详细设计phase-ii-审计方向已归档2026-12-09联合退出-open)
- <a name="0-phase-ii-b-独立审计收敛2026-12-09"></a> [0. Phase II-B 独立审计收敛（2026-12-09）](../architecture/software/BUSINESS-DOMAINS.md#0-phase-ii-b-独立审计收敛2026-12-09)
- <a name="1-职责与组件"></a> [1. 职责与组件](../architecture/software/BUSINESS-DOMAINS.md#1-职责与组件)
- <a name="2-实际接口与查询模型"></a> [2. 实际接口与查询模型](../architecture/software/BUSINESS-DOMAINS.md#2-实际接口与查询模型)
- <a name="3-查询执行及分页缓存语义"></a> [3. 查询执行及分页/缓存语义](../architecture/software/BUSINESS-DOMAINS.md#3-查询执行及分页缓存语义)
- <a name="4-按消费者组织上下文"></a> [4. 按消费者组织上下文](../architecture/software/BUSINESS-DOMAINS.md#4-按消费者组织上下文)
- <a name="5-context-change-index-与订阅可靠性"></a> [5. Context Change Index 与订阅可靠性](../architecture/software/BUSINESS-DOMAINS.md#5-context-change-index-与订阅可靠性)
- <a name="6-软件文件和验收"></a> [6. 软件文件和验收](../architecture/software/BUSINESS-DOMAINS.md#6-软件文件和验收)
- <a name="18-dd-05-adapter-runtime-软件详细设计phase-ii-审计方向已确认2026-12-09联合退出-open"></a> [18. DD-05 Adapter Runtime 软件详细设计（Phase II 审计方向已确认，2026-12-09；联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#18-dd-05-adapter-runtime-软件详细设计phase-ii-审计方向已确认2026-12-09联合退出-open)
- <a name="0-phase-ii-b-独立审计收敛2026-12-09方向已获用户确认"></a> [0. Phase II-B 独立审计收敛（2026-12-09，方向已获用户确认）](../architecture/software/BUSINESS-DOMAINS.md#0-phase-ii-b-独立审计收敛2026-12-09方向已获用户确认)
- <a name="1-运行拓扑模块与信任"></a> [1. 运行拓扑、模块与信任](../architecture/software/BUSINESS-DOMAINS.md#1-运行拓扑模块与信任)
- <a name="2-身份采集策略与调度"></a> [2. 身份、采集策略与调度](../architecture/software/BUSINESS-DOMAINS.md#2-身份采集策略与调度)
- <a name="3-读单元执行接口流水线及状态"></a> [3. 读单元执行接口、流水线及状态](../architecture/software/BUSINESS-DOMAINS.md#3-读单元执行接口流水线及状态)
- <a name="4-采集能力与提交边界"></a> [4. 采集能力与提交边界](../architecture/software/BUSINESS-DOMAINS.md#4-采集能力与提交边界)
- <a name="5-文件组织及现有工程承接"></a> [5. 文件组织及现有工程承接](../architecture/software/BUSINESS-DOMAINS.md#5-文件组织及现有工程承接)
- <a name="6-真实业务形态的合成示例与验收"></a> [6. 真实业务形态的合成示例与验收](../architecture/software/BUSINESS-DOMAINS.md#6-真实业务形态的合成示例与验收)
- <a name="19-dd-06-perception-engine-软件详细设计phase-ii-审计候选已归档2026-12-09联合退出-open"></a> [19. DD-06 Perception Engine 软件详细设计（Phase II 审计候选已归档，2026-12-09；联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#19-dd-06-perception-engine-软件详细设计phase-ii-审计候选已归档2026-12-09联合退出-open)
- <a name="0-phase-ii-b-独立审计收敛2026-12-09候选归档联合退出-open"></a> [0. Phase II-B 独立审计收敛（2026-12-09，候选归档，联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#0-phase-ii-b-独立审计收敛2026-12-09候选归档联合退出-open)
- <a name="1-模块与计算图"></a> [1. 模块与计算图](../architecture/software/BUSINESS-DOMAINS.md#1-模块与计算图)
- <a name="2-个人范围与渐进策略实现"></a> [2. 个人范围与渐进策略实现](../architecture/software/BUSINESS-DOMAINS.md#2-个人范围与渐进策略实现)
- <a name="21-企业知识承接与个人策略预览detailed-design-candidate2026-12-08"></a> [2.1 企业知识承接与个人策略预览（Detailed design candidate，2026-12-08）](../architecture/software/BUSINESS-DOMAINS.md#21-企业知识承接与个人策略预览detailed-design-candidate2026-12-08)
- <a name="3-信号影响及计算接口"></a> [3. 信号、影响及计算接口](../architecture/software/BUSINESS-DOMAINS.md#3-信号影响及计算接口)
- <a name="4-三类观察生命周期及持久身份"></a> [4. 三类观察生命周期及持久身份](../architecture/software/BUSINESS-DOMAINS.md#4-三类观察生命周期及持久身份)
- <a name="5-提醒恢复与终态退出的原子处理"></a> [5. 提醒、恢复与终态退出的原子处理](../architecture/software/BUSINESS-DOMAINS.md#5-提醒恢复与终态退出的原子处理)
- <a name="6-贯穿样例及-atlas-输出"></a> [6. 贯穿样例及 Atlas 输出](../architecture/software/BUSINESS-DOMAINS.md#6-贯穿样例及-atlas-输出)
- <a name="7-文件布局和验收"></a> [7. 文件布局和验收](../architecture/software/BUSINESS-DOMAINS.md#7-文件布局和验收)

### Agent Binding 与宿主桥接（DD-07） · 旧定位

- <a name="20-dd-07-agent-binding--host-bridge-软件详细设计phase-ii-审计候选已归档2026-12-09待确认联合退出-open"></a> [20. DD-07 Agent Binding & Host Bridge 软件详细设计（Phase II 审计候选已归档，2026-12-09；待确认，联合退出 Open）](../architecture/software/BINDING.md#20-dd-07-agent-binding--host-bridge-软件详细设计phase-ii-审计候选已归档2026-12-09待确认联合退出-open)
- <a name="1-职责与宿主装配"></a> [1. 职责与宿主装配](../architecture/software/BINDING.md#1-职责与宿主装配)
- <a name="phase-ii-候选原生装配与可信边界hb-ad"></a> [Phase II 候选：原生装配与可信边界（HB-A/D）](../architecture/software/BINDING.md#phase-ii-候选原生装配与可信边界hb-ad)
- <a name="2-长期-binding默认-workscope本轮-attribution"></a> [2. 长期 Binding、默认 WorkScope、本轮 Attribution](../architecture/software/BINDING.md#2-长期-binding默认-workscope本轮-attribution)
- <a name="phase-ii-候选实际输入与执行归因hb-b"></a> [Phase II 候选：实际输入与执行归因（HB-B）](../architecture/software/BINDING.md#phase-ii-候选实际输入与执行归因hb-b)
- <a name="3-双向定位及真实-dsh-消费"></a> [3. 双向定位及真实 DSH 消费](../architecture/software/BINDING.md#3-双向定位及真实-dsh-消费)
- <a name="4-活动观察可靠恢复与证据"></a> [4. 活动观察、可靠恢复与证据](../architecture/software/BINDING.md#4-活动观察可靠恢复与证据)
- <a name="phase-ii-候选原生-jobactivationtodo-与产物hb-c"></a> [Phase II 候选：原生 Job、Activation、Todo 与产物（HB-C）](../architecture/software/BINDING.md#phase-ii-候选原生-jobactivationtodo-与产物hb-c)
- <a name="5-软件组织与工程接缝"></a> [5. 软件组织与工程接缝](../architecture/software/BINDING.md#5-软件组织与工程接缝)
- <a name="phase-ii-候选启动重载与版本兼容"></a> [Phase II 候选：启动、重载与版本兼容](../architecture/software/BINDING.md#phase-ii-候选启动重载与版本兼容)
- <a name="6-贯穿案例及验收"></a> [6. 贯穿案例及验收](../architecture/software/BINDING.md#6-贯穿案例及验收)
- <a name="phase-ii-综合证据风险与退出"></a> [Phase II 综合证据、风险与退出](../architecture/software/BINDING.md#phase-ii-综合证据风险与退出)

### 企业接入治理与知识演进（DD-08） · 旧定位

- <a name="21-dd-08-integration--evolution-软件详细设计proposed2026-12-09"></a> [21. DD-08 Integration & Evolution 软件详细设计（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#21-dd-08-integration--evolution-软件详细设计proposed2026-12-09)
- <a name="1-责任平面和代码归属"></a> [1. 责任平面和代码归属](../architecture/software/INTEGRATION-EVOLUTION.md#1-责任平面和代码归属)
- <a name="2-首次接入及成员使用路径"></a> [2. 首次接入及成员使用路径](../architecture/software/INTEGRATION-EVOLUTION.md#2-首次接入及成员使用路径)
- <a name="21-实际软件实现路径原生-agent--专项工程工具--可执行工程proposed"></a> [2.1 实际软件实现路径：原生 Agent + 专项工程工具 + 可执行工程（Proposed）](../architecture/software/INTEGRATION-EVOLUTION.md#21-实际软件实现路径原生-agent--专项工程工具--可执行工程proposed)
- <a name="22-skill-工程结构原生装配与独立评估proposed2026-12-09"></a> [2.2 Skill 工程结构、原生装配与独立评估（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#22-skill-工程结构原生装配与独立评估proposed2026-12-09)
- <a name="23-skill-专业认知任务步骤和完成条件proposed2026-12-09"></a> [2.3 Skill 专业认知、任务步骤和完成条件（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#23-skill-专业认知任务步骤和完成条件proposed2026-12-09)
- <a name="24-skl-001--产品-skill-新增与演进规范"></a> [2.4 SKL-001 — 产品 Skill 新增与演进规范](../architecture/software/INTEGRATION-EVOLUTION.md#24-skl-001--产品-skill-新增与演进规范)
- <a name="25-企业模型能力差异与外部评测知识缓存accepted-direction-offline-first--record-only-v1-accepted-direction--detailed-design-open2026-12-09"></a> [2.5 企业模型能力差异与外部评测知识缓存（Accepted direction: offline-first / record-only V1 Accepted direction / detailed design Open，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#25-企业模型能力差异与外部评测知识缓存accepted-direction-offline-first--record-only-v1-accepted-direction--detailed-design-open2026-12-09)
- <a name="251-网络隔离优先公共数据离线发布与内网模型评估implementation-proposed"></a> [2.5.1 网络隔离优先：公共数据离线发布与内网模型评估（implementation Proposed）](../architecture/software/INTEGRATION-EVOLUTION.md#251-网络隔离优先公共数据离线发布与内网模型评估implementation-proposed)
- <a name="3-企业知识和个人策略的交互及反馈分流"></a> [3. 企业知识和个人策略的交互及反馈分流](../architecture/software/INTEGRATION-EVOLUTION.md#3-企业知识和个人策略的交互及反馈分流)
- <a name="4-接口与本地事务承接"></a> [4. 接口与本地事务承接](../architecture/software/INTEGRATION-EVOLUTION.md#4-接口与本地事务承接)
- <a name="5-精确知识修订升级及失败恢复"></a> [5. 精确知识修订、升级及失败恢复](../architecture/software/INTEGRATION-EVOLUTION.md#5-精确知识修订升级及失败恢复)
- <a name="6-贯穿实例与独立验收"></a> [6. 贯穿实例与独立验收](../architecture/software/INTEGRATION-EVOLUTION.md#6-贯穿实例与独立验收)
- <a name="7-dd-08-结构性复审与工程接缝收敛proposed2026-12-09"></a> [7. DD-08 结构性复审与工程接缝收敛（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#7-dd-08-结构性复审与工程接缝收敛proposed2026-12-09)
- <a name="phase-ii-b-独立审计收敛2026-12-09"></a> [Phase II-B 独立审计收敛（2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#phase-ii-b-独立审计收敛2026-12-09)

### 产品体验与工作台融合（DD-09） · 旧定位

- <a name="22-dd-09-experience--workbench-integration-软件详细设计proposed2026-12-09"></a> [22. DD-09 Experience & Workbench Integration 软件详细设计（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#22-dd-09-experience--workbench-integration-软件详细设计proposed2026-12-09)
- <a name="0-phase-ii-dd-09-独立审计接手2026-12-09review-ready--联合退出-open"></a> [0. Phase II DD-09 独立审计接手（2026-12-09；Review-ready / 联合退出 Open）](../architecture/software/WORKBENCH.md#0-phase-ii-dd-09-独立审计接手2026-12-09review-ready--联合退出-open)
- <a name="1-gov-003-结构对照与目标结构"></a> [1. GOV-003 结构对照与目标结构](../architecture/software/WORKBENCH.md#1-gov-003-结构对照与目标结构)
- <a name="2-前端状态数据订阅与可信交互的实际结构"></a> [2. 前端状态、数据订阅与可信交互的实际结构](../architecture/software/WORKBENCH.md#2-前端状态数据订阅与可信交互的实际结构)
- <a name="3-本轮验收设计与下轮边界"></a> [3. 本轮验收设计与下轮边界](../architecture/software/WORKBENCH.md#3-本轮验收设计与下轮边界)
- <a name="4-dd-092-atlas-engine统一场景坐标手势与局部渲染proposed2026-12-09"></a> [4. DD-09.2 Atlas Engine：统一场景、坐标、手势与局部渲染（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#4-dd-092-atlas-engine统一场景坐标手势与局部渲染proposed2026-12-09)
- <a name="41-目标结构与渲染分工"></a> [4.1 目标结构与渲染分工](../architecture/software/WORKBENCH.md#41-目标结构与渲染分工)
- <a name="42-坐标系统与场景契约"></a> [4.2 坐标系统与场景契约](../architecture/software/WORKBENCH.md#42-坐标系统与场景契约)
- <a name="43-手势仲裁与镜头事务"></a> [4.3 手势仲裁与镜头事务](../architecture/software/WORKBENCH.md#43-手势仲裁与镜头事务)
- <a name="44-事件布局聚合与虚拟窗口"></a> [4.4 事件布局、聚合与虚拟窗口](../architecture/software/WORKBENCH.md#44-事件布局聚合与虚拟窗口)
- <a name="45-帧调度动效错误出口及测试"></a> [4.5 帧调度、动效、错误出口及测试](../architecture/software/WORKBENCH.md#45-帧调度动效错误出口及测试)
- <a name="5-dd-093-开放业务空间跨模块定位与会话原生融合proposed2026-12-09"></a> [5. DD-09.3 开放业务空间、跨模块定位与会话原生融合（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#5-dd-093-开放业务空间跨模块定位与会话原生融合proposed2026-12-09)
- <a name="51-结构对照及四种独立生命周期"></a> [5.1 结构对照及四种独立生命周期](../architecture/software/WORKBENCH.md#51-结构对照及四种独立生命周期)
- <a name="52-开放-capability-使用及组件贡献合同"></a> [5.2 开放 capability 使用及组件贡献合同](../architecture/software/WORKBENCH.md#52-开放-capability-使用及组件贡献合同)
- <a name="53-locator-coordinator解析打开验证返回"></a> [5.3 Locator coordinator：解析、打开、验证、返回](../architecture/software/WORKBENCH.md#53-locator-coordinator解析打开验证返回)
- <a name="54-会话中的业务组件本地-ui-和模型上下文严格分离"></a> [5.4 会话中的业务组件：本地 UI 和模型上下文严格分离](../architecture/software/WORKBENCH.md#54-会话中的业务组件本地-ui-和模型上下文严格分离)
- <a name="55-工程组织贯穿实例与验收"></a> [5.5 工程组织、贯穿实例与验收](../architecture/software/WORKBENCH.md#55-工程组织贯穿实例与验收)
- <a name="56-源码级深度融合资源组织及宿主体验可替换逻辑方向-accepted--具体技术设计-open2026-12-09"></a> [5.6 源码级深度融合、资源组织及宿主体验可替换（逻辑方向 Accepted / 具体技术设计 Open，2026-12-09）](../architecture/software/WORKBENCH.md#56-源码级深度融合资源组织及宿主体验可替换逻辑方向-accepted--具体技术设计-open2026-12-09)
- <a name="57-深度融合的公共装配技术接缝proposed专项技术设计-open2026-12-09"></a> [5.7 深度融合的公共装配技术接缝（Proposed；专项技术设计 Open，2026-12-09）](../architecture/software/WORKBENCH.md#57-深度融合的公共装配技术接缝proposed专项技术设计-open2026-12-09)
- <a name="6-dd-094-业务交互可信确认与恢复proposed2026-12-09"></a> [6. DD-09.4 业务交互、可信确认与恢复（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#6-dd-094-业务交互可信确认与恢复proposed2026-12-09)
- <a name="61-用户入口与任务组织"></a> [6.1 用户入口与任务组织](../architecture/software/WORKBENCH.md#61-用户入口与任务组织)
- <a name="62-可信预览和确认复用-owner-契约不将聊天回答当凭证"></a> [6.2 可信预览和确认：复用 owner 契约，不将聊天回答当凭证](../architecture/software/WORKBENCH.md#62-可信预览和确认复用-owner-契约不将聊天回答当凭证)
- <a name="63-企业接入复用已批准资产与未知平台两条路径"></a> [6.3 企业接入：复用已批准资产与未知平台两条路径](../architecture/software/WORKBENCH.md#63-企业接入复用已批准资产与未知平台两条路径)
- <a name="64-个人感知结构化预览直接操作和可逆版本"></a> [6.4 个人感知：结构化预览、直接操作和可逆版本](../architecture/software/WORKBENCH.md#64-个人感知结构化预览直接操作和可逆版本)
- <a name="65-诊断反馈恢复与交互状态归属"></a> [6.5 诊断、反馈、恢复与交互状态归属](../architecture/software/WORKBENCH.md#65-诊断反馈恢复与交互状态归属)
- <a name="66-代码承接与独立验收"></a> [6.6 代码承接与独立验收](../architecture/software/WORKBENCH.md#66-代码承接与独立验收)
- <a name="7-dd-095-前端工程闭环装配及-dd0109-联合执行proposed2026-12-09"></a> [7. DD-09.5 前端工程闭环、装配及 DD01–09 联合执行（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#7-dd-095-前端工程闭环装配及-dd0109-联合执行proposed2026-12-09)
- <a name="71-运行组合与生命周期"></a> [7.1 运行组合与生命周期](../architecture/software/WORKBENCH.md#71-运行组合与生命周期)
- <a name="72-前后端联合执行与一致性"></a> [7.2 前后端联合执行与一致性](../architecture/software/WORKBENCH.md#72-前后端联合执行与一致性)
- <a name="721-host-bridge--context--presentation-联合交付收敛2026-12-09proposed"></a> [7.2.1 Host Bridge / Context / Presentation 联合交付收敛（2026-12-09；Proposed）](../architecture/software/WORKBENCH.md#721-host-bridge--context--presentation-联合交付收敛2026-12-09proposed)
- <a name="73-联合纵向验收不是新-fr"></a> [7.3 联合纵向验收（不是新 FR）](../architecture/software/WORKBENCH.md#73-联合纵向验收不是新-fr)
- <a name="74-实际代码承接与剩余收敛"></a> [7.4 实际代码承接与剩余收敛](../architecture/software/WORKBENCH.md#74-实际代码承接与剩余收敛)

### 工程迁移、并行建设与验收（DD-11–12 / J04–05） · 旧定位

- <a name="工程建设与交付验收"></a> [工程建设与交付验收](../architecture/software/ENGINEERING.md#工程建设与交付验收)
- <a name="66-dd-11-工程迁移路径与建设顺序accepted-direction-architecture-skeleton-first--implementation-proposed2026-12-09"></a> [6.6 DD-11 工程迁移路径与建设顺序（Accepted direction: architecture skeleton first / implementation Proposed，2026-12-09）](../architecture/software/ENGINEERING.md#66-dd-11-工程迁移路径与建设顺序accepted-direction-architecture-skeleton-first--implementation-proposed2026-12-09)
- <a name="661-实际工程与复用判定"></a> [6.6.1 实际工程与复用判定](../architecture/software/ENGINEERING.md#661-实际工程与复用判定)
- <a name="662-迁移的可执行顺序与失败出口"></a> [6.6.2 迁移的可执行顺序与失败出口](../architecture/software/ENGINEERING.md#662-迁移的可执行顺序与失败出口)
- <a name="663-数据迁移和切换规则不批准破坏性迁移"></a> [6.6.3 数据迁移和切换规则（不批准破坏性迁移）](../architecture/software/ENGINEERING.md#663-数据迁移和切换规则不批准破坏性迁移)
- <a name="664-phase-iii-j04-并行建设与合流契约proposed2026-12-09"></a> [6.6.4 Phase III J04 并行建设与合流契约（Proposed，2026-12-09）](../architecture/software/ENGINEERING.md#664-phase-iii-j04-并行建设与合流契约proposed2026-12-09)
- <a name="665-退出条件与下一轮"></a> [6.6.5 退出条件与下一轮](../architecture/software/ENGINEERING.md#665-退出条件与下一轮)
- <a name="67-dd-12-统一测试验收及工程交接review-candidate2026-12-09"></a> [6.7 DD-12 统一测试、验收及工程交接（Review candidate，2026-12-09）](../architecture/software/ENGINEERING.md#67-dd-12-统一测试验收及工程交接review-candidate2026-12-09)
- <a name="671-证据结构与复用"></a> [6.7.1 证据结构与复用](../architecture/software/ENGINEERING.md#671-证据结构与复用)
- <a name="672-现有验收-id-的追溯索引不复制规范"></a> [6.7.2 现有验收 ID 的追溯（索引，不复制规范）](../architecture/software/ENGINEERING.md#672-现有验收-id-的追溯索引不复制规范)
- <a name="673-测试如何实际执行复用-r-101-与-xcon-的原预期"></a> [6.7.3 测试如何实际执行（复用 R-101 与 XCON 的原预期）](../architecture/software/ENGINEERING.md#673-测试如何实际执行复用-r-101-与-xcon-的原预期)
- <a name="674-工程任务退出与证据交付"></a> [6.7.4 工程任务退出与证据交付](../architecture/software/ENGINEERING.md#674-工程任务退出与证据交付)
- <a name="6741-phase-iii-j05-验证执行与独立证据收敛proposed2026-12-09"></a> [6.7.4.1 Phase III J05 验证执行与独立证据收敛（Proposed，2026-12-09）](../architecture/software/ENGINEERING.md#6741-phase-iii-j05-验证执行与独立证据收敛proposed2026-12-09)
- <a name="675-独立审核前的成果入口及初步-t-dod-自查"></a> [6.7.5 独立审核前的成果入口及初步 T-DoD 自查](../architecture/software/ENGINEERING.md#675-独立审核前的成果入口及初步-t-dod-自查)
- <a name="6751-phase-ii-b-联合审计交接j01052026-12-09review-ready--联合退出-open"></a> [6.7.5.1 Phase II-B 联合审计交接（J01–05，2026-12-09；Review-ready / 联合退出 Open）](../architecture/software/ENGINEERING.md#6751-phase-ii-b-联合审计交接j01052026-12-09review-ready--联合退出-open)
- <a name="6752-phase-iii-j01-权威合流登记2026-12-09部分核验open"></a> [6.7.5.2 Phase III J01 权威合流登记（2026-12-09；部分核验，Open）](../architecture/software/ENGINEERING.md#6752-phase-iii-j01-权威合流登记2026-12-09部分核验open)
- <a name="676-历史独立审计启动说明已由-phase-iii-j06-接续保留历史"></a> [6.7.6 历史独立审计启动说明（已由 Phase III J06 接续；保留历史）](../architecture/software/ENGINEERING.md#676-历史独立审计启动说明已由-phase-iii-j06-接续保留历史)

### 软件架构研究与历史演进证据（§1–10） · 旧定位

- <a name="研究与历史演进证据"></a> [研究与历史演进证据](SOFTWARE-RESEARCH.md#研究与历史演进证据)
- <a name="worknerve--正式软件架构源码研究"></a> [WorkNerve — 正式软件架构源码研究](SOFTWARE-RESEARCH.md#worknerve--正式软件架构源码研究)
- <a name="探索方式2026-12-08用户明确"></a> [探索方式（2026-12-08，用户明确）](SOFTWARE-RESEARCH.md#探索方式2026-12-08用户明确)
- <a name="1-内核宿主与模块组织"></a> [1. 内核、宿主与模块组织](SOFTWARE-RESEARCH.md#1-内核宿主与模块组织)
- <a name="固定源码证据"></a> [固定源码证据](SOFTWARE-RESEARCH.md#固定源码证据)
- <a name="综合候选未确认"></a> [综合候选（未确认）](SOFTWARE-RESEARCH.md#综合候选未确认)
- <a name="2-第一大版本完整闭环反向约束用户明确目标具体设计-proposed"></a> [2. 第一大版本完整闭环反向约束（用户明确目标，具体设计 Proposed）](SOFTWARE-RESEARCH.md#2-第一大版本完整闭环反向约束用户明确目标具体设计-proposed)
- <a name="3-长期演进反向检验与插件sdk-源码研究"></a> [3. 长期演进反向检验与插件、SDK 源码研究](SOFTWARE-RESEARCH.md#3-长期演进反向检验与插件sdk-源码研究)
- <a name="源码证据固定提交"></a> [源码证据（固定提交）](SOFTWARE-RESEARCH.md#源码证据固定提交)
- <a name="综合候选三类扩展不构建万能插件"></a> [综合候选：三类扩展，不构建万能插件](SOFTWARE-RESEARCH.md#综合候选三类扩展不构建万能插件)
- <a name="4-dsh-原生软件架构与-worknerve-宿主承接"></a> [4. DSH 原生软件架构与 WorkNerve 宿主承接](SOFTWARE-RESEARCH.md#4-dsh-原生软件架构与-worknerve-宿主承接)
- <a name="原生架构证据"></a> [原生架构证据](SOFTWARE-RESEARCH.md#原生架构证据)
- <a name="综合宿主候选"></a> [综合宿主候选](SOFTWARE-RESEARCH.md#综合宿主候选)
- <a name="第一大版本-dsh-native-深度融合策略accepted-direction2026-12-08"></a> [第一大版本 DSH-native 深度融合策略（Accepted direction，2026-12-08）](SOFTWARE-RESEARCH.md#第一大版本-dsh-native-深度融合策略accepted-direction2026-12-08)
- <a name="5-扩大源码对照运行资源数据提交权限与持久工作流research--proposed"></a> [5. 扩大源码对照：运行资源、数据提交、权限与持久工作流（Research / Proposed）](SOFTWARE-RESEARCH.md#5-扩大源码对照运行资源数据提交权限与持久工作流research--proposed)
- <a name="反证后候选结构"></a> [反证后候选结构](SOFTWARE-RESEARCH.md#反证后候选结构)
- <a name="6-数据内核首选设计proposed2026-12-08"></a> [6. 数据内核首选设计（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#6-数据内核首选设计proposed2026-12-08)
- <a name="源码机制与取舍"></a> [源码机制与取舍](SOFTWARE-RESEARCH.md#源码机制与取舍)
- <a name="首选关系型事务真源--类型化关系网络--有界变更日志--授权投影"></a> [首选：关系型事务真源 + 类型化关系网络 + 有界变更日志 + 授权投影](SOFTWARE-RESEARCH.md#首选关系型事务真源--类型化关系网络--有界变更日志--授权投影)
- <a name="写与读接口草案私有-typescript-示意复用-c08-原类型"></a> [写与读接口草案（私有 TypeScript 示意，复用 C08 原类型）](SOFTWARE-RESEARCH.md#写与读接口草案私有-typescript-示意复用-c08-原类型)
- <a name="贯穿业务反例合成"></a> [贯穿业务反例（合成）](SOFTWARE-RESEARCH.md#贯穿业务反例合成)
- <a name="7-响应式业务内核与增量传播proposed2026-12-08"></a> [7. 响应式业务内核与增量传播（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#7-响应式业务内核与增量传播proposed2026-12-08)
- <a name="实际源码对照"></a> [实际源码对照](SOFTWARE-RESEARCH.md#实际源码对照)
- <a name="运行结构"></a> [运行结构](SOFTWARE-RESEARCH.md#运行结构)
- <a name="贯穿案例时间为合成例"></a> [贯穿案例（时间为合成例）](SOFTWARE-RESEARCH.md#贯穿案例时间为合成例)
- <a name="8-授权与-business-context-软件结构proposed2026-12-08"></a> [8. 授权与 Business Context 软件结构（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#8-授权与-business-context-软件结构proposed2026-12-08)
- <a name="源码证据与取舍"></a> [源码证据与取舍](SOFTWARE-RESEARCH.md#源码证据与取舍)
- <a name="软件结构与责任"></a> [软件结构与责任](SOFTWARE-RESEARCH.md#软件结构与责任)
- <a name="贯穿例及独立验收候选"></a> [贯穿例及独立验收候选](SOFTWARE-RESEARCH.md#贯穿例及独立验收候选)
- <a name="9-atlas-观察空间与前端内核proposed2026-12-08"></a> [9. Atlas 观察空间与前端内核（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#9-atlas-观察空间与前端内核proposed2026-12-08)
- <a name="源码证据"></a> [源码证据](SOFTWARE-RESEARCH.md#源码证据)
- <a name="结构与数据所有权"></a> [结构与数据所有权](SOFTWARE-RESEARCH.md#结构与数据所有权)
- <a name="坐标手势状态与实际调用链"></a> [坐标、手势、状态与实际调用链](SOFTWARE-RESEARCH.md#坐标手势状态与实际调用链)
- <a name="验收与边界"></a> [验收与边界](SOFTWARE-RESEARCH.md#验收与边界)
- <a name="开放业务空间与跨模块能力接口用户明确泛化方向具体结构-proposed"></a> [开放业务空间与跨模块能力接口（用户明确泛化方向，具体结构 Proposed）](SOFTWARE-RESEARCH.md#开放业务空间与跨模块能力接口用户明确泛化方向具体结构-proposed)
- <a name="会话作为开放业务交互空间用户提出方向proposed"></a> [会话作为开放业务交互空间（用户提出方向，Proposed）](SOFTWARE-RESEARCH.md#会话作为开放业务交互空间用户提出方向proposed)
- <a name="10-性能架构与-rust-混合实现研究proposed2026-12-08"></a> [10. 性能架构与 Rust 混合实现研究（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#10-性能架构与-rust-混合实现研究proposed2026-12-08)
- <a name="语言选型深入对照与主语言决策accepted-direction2026-12-08"></a> [语言选型深入对照与主语言决策（Accepted direction，2026-12-08）](SOFTWARE-RESEARCH.md#语言选型深入对照与主语言决策accepted-direction2026-12-08)

