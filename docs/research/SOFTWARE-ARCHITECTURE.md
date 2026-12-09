# WorkNerve — 统一软件架构与工程详细设计

**文档性质**：统一软件设计、跨模块契约、工程交接和可追溯研究证据的单一入口。  
**当前状态**：Phase III [J06](#j06) Review-ready；Pre-Engineering P01 基线状态复核见 J06 §2，已确认方向继续有效，F1–F5 中尚未批准的联合设计及正式 T-DoD 退出仍 Open。未授权新增工程任务。  
**范围**：Connected Perception 优先切片；第一大版本后续能力只保留兼容演进边界。产品路线、SEM、C08、PER、CTX、T05/T06、rc.2、FR/P2/EP 仍由各原所有者维护，本文件不建立竞争契约。  
**整理基准**：[978284a](https://github.com/LordVenatagon/dsh-worknerve/commit/978284a143d26b65f1950a27997df514b51e59be)，2026-12-09。依 [GOV-002 §8.7](../DEVELOPMENT-GOVERNANCE.md#87-理论资产组织与增量维护) 原地重整，不改事实、设计决策或授权。完整旧组织可在该提交追溯；章节编号与原标题锚点保留。

## 阅读导航与有效性规则

以阅读目标定位原所有者章节，而不是从历史研究逐页阅读。目录顺序按正式设计接手需要组织；原 § 编号、DD/J 编号保持稳定，引用不因物理位置调整而改变。

| 阅读目标 | 唯一主要入口 |
| --- | --- |
| 总体结论、重大决策、T-DoD、开放事项 | [J06 最终审阅](#j06) |
| 总体结构与技术栈 | [§11 SW-01](#11-sw-01-总体软件架构-10convergence--proposed2026-12-08)、[§12 现行技术基线](#现行技术基线收敛)、[§13 纵向模块化](#13-软件结构联合收敛sw-02030405accepted-direction--detailed-design-open2026-12-08) |
| 跨域结构、数据/控制流、联合接口 | [J02](#phase-iii-j02-总体架构反向收敛2026-12-09proposed--待用户确认)、[DD-10/J03](#654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选) |
| 领域工程详细设计 | [DD01–09 详细设计索引](#领域与共享内核详细设计) |
| 工程组织、迁移、验收与独立交接 | [DD-11/J04](#664-phase-iii-j04-并行建设与合流契约proposed2026-12-09)、[DD-12/J05](#6741-phase-iii-j05-验证执行与独立证据收敛proposed2026-12-09) |
| 选型依据、历史研究、成熟产品反例 | [研究与历史演进证据](#研究与历史演进证据) |

**权威与状态优先级**

1. 业务范围、语义、外部协议、安全、验收及工程授权以 [产品路线](../PRODUCT-ROADMAP.md)、[GOV](../DEVELOPMENT-GOVERNANCE.md)、[FR](../FIRST-RELEASE-GATES.md)、原领域契约、[AGENTS](../../AGENTS.md) 和获准 Issue 为准。
2. 软件架构决策的当前审阅状态以 J06 的 F1–F5、开放事项和 TD 表为准；其中引用的已明确 Accepted direction 保持有效，未批准的 Proposed / Review-ready 不自动生效。J06 是索引和退出记录，不复制各详细契约。
3. 同一技术或联合契约出现多轮描述时，优先阅读 §12 现行基线、§13 方案 B 与 J02/J03/J04/J05、各 DD 的明确修订段。较早候选用于解释取舍或备选，不应作为并行实施依据。历史标题中的日期与状态是当时记录，不等于最新状态；如存在实际冲突，按 GOV-002/003 审查，不自行推断已批准替代。
4. 具体接口、数据结构、状态机、算法、失败条件、图表与业务样例仍由下列原章节所有。研究或静态验证不替代真实工程证据。架构方向 Accepted ≠ Theory Complete ≠ Task Ready ≠ 工程验收/发布。
5. 本次仅文档整理，不生成任务。维护入口仍为 [项目文档导航](../README.md) 与 [TRANSITION](../TRANSITION.md#正式软件架构重新设计2026-12-08用户确认设计方法)，禁止按聊天轮次增加竞争索引、重复架构图或总结文件。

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
| 实际验收 / 失败恢复 | §13.6.5 XCON01–30 及 J03 索引、§13.6.7 L1–6/J05；[SIM03](../../tests/sim03/)、[SIM04](../../tests/sim04/)、[FR](../FIRST-RELEASE-GATES.md)、EP、H1–5/DP01–04 |
| 当前授权 / 任务 | [#2](https://github.com/LordVenatagon/dsh-worknerve/issues/2)、[#8](https://github.com/LordVenatagon/dsh-worknerve/issues/8)、[#16](https://github.com/LordVenatagon/dsh-worknerve/issues/16)、[#23](https://github.com/LordVenatagon/dsh-worknerve/issues/23)、[#5](https://github.com/LordVenatagon/dsh-worknerve/issues/5)、[#10](https://github.com/LordVenatagon/dsh-worknerve/issues/10)；执行前复核最新 Issue/PR 与独立授权 |

静态接手演练（未运行独立 Agent）：M1 实施者可由 J04 得到 workspace、owner/ports、装配、负例、根命令、CI、退出及非目标；M2 实施者由 J03 R-101/REQ-050、XCON 与 J05 获得输入/预期/故障/证据；真实 DSH/企业的工程师须先获得具体授权、目标版本及 H/DP gate，不得从示意图自行推断真实宿主接口。现有主分支未提供正式 workspace，M1 尚无独立已授权任务，工程交接为候选，不称 Task Ready。推荐第一个任务为 #2 关联的单一共享基础骨架包（M0+M1）；确认 F1–F5 和适用验收后另行明确 scope/分支/负责人/独立授权，先查重。验收必须包括干净锁定安装、所有已确定模块可编译/装配、合成查询、unsupported/deny、启停/取消/资源释放、实际 DAG 正负例、原 SIM/schema 回归、PR CI；不得改 #10 冻结 SDK/候选/lock/CI/oracle 或访问封存域，不执行真实企业、未证 Adapter、未来域，不自动合并发布。M1 在独立分支可不等 #10 结果而开展合成工作（不改 #10 冻结资产）；§13.6.6.4 B.1 已核实 PR #21 的根 manifest/lock/TS/CI 共享冲突，合流需独立审查与必要重验，正式 SDK 合流等 exact 通过和授权。H1/H2/H3/H4/H5 的非敏感有界探针、#5 真实只读需分别确认范围与权限。M2+ 依据真实产物逐次划分工作包，原 #11–14 Deferred 先复核，#17–20/#24–26 closed/not_planned 不恢复；#3/#4/#9 原 completed 保持；#28/#29 治理另轨。#10 当前 A 首版 Fail/Blocked、A-v2/B 已交付未见独立通过，PR21 draft 8ed5a04；PR27 治理提案不覆盖已 Accepted GOV003。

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

## 总体结构与联合契约

本部分承接 J06 的设计方向及开放项：§11 为早期总体综合，§12 为技术基线，§13 为确认的纵向软件组织及联合接口细化。§13.6.6–7（DD-11/12）已移至领域详细设计之后的工程建设部分，保留编号；J06 已提升为本文件首要审阅入口。§11 的早期候选以明确标记的后续修订和 J06 状态为准。

## 11. SW-01 总体软件架构 1.0（Convergence / Proposed，2026-12-08）

基准 519e0c80e8d8eb971e5854571975e8cc37ac313e。从源码探索进入综合收敛，以 TD-01/02/07 为本轮目标，TD-03/04/05/06/08 在 SW-02–05 及后续详细设计继续核实，不宣称 Theory Complete。已确认输入：[产品路线](../PRODUCT-ROADMAP.md) 第一大版本完整闭环及 Connected Perception 优先切片、DSH-native 策略、§10 TypeScript 优先与 Rust 按需、Atlas 4.5.6、rc.2、FR/P2/EP、[SEM](../BUSINESS-SEMANTICS.md)、[C01–08](../adapter/T02-INTEGRATION-CONTRACT.md)、[PER](../PERCEPTION-ARCHITECTURE.md)、[CTX](../BUSINESS-CONTEXT.md)、[T05](../INTEGRATION-LIFECYCLE.md)、[T06](../INTELLIGENT-EVOLUTION.md)。T02–04 的领域权威不重开；T01/T05/T06 正式退出仍 Open。本节是统一软件架构首选候选的入口，优先于 §1–10 中未确认的探索候选；来源证据与细节图原样保留，待确认后按 §8.7 整理现行正式设计与历史研究，而非制造平行权威。未修改工程、任务或发布基准。

### 总体架构及首选

采用领域模块化内核、响应式业务计算、受控开放能力与 DSH 原生装配。不是微服务集合、全量 event sourcing、全部模块插件化、全局事件总线或所有领域都依赖 DSH。五组软件职责与宿主/扩展边界如下，承接原七层产品逻辑（不是替代七层、调用链或部署图）：

```mermaid
flowchart TD
 subgraph EX[Experience]
 AT[Atlas / Observation Engine]
 TW[Task Workspace - later]
 CV[Conversation components]
 PM[Professional modules / global surfaces]
 end
 subgraph OC[Open Capabilities]
 CR[Context / Perception read and subscribe]
 AL[Association / Locator]
 PR[Presentation registry and surface adapters]
 AC[Action API - later]
 end
 subgraph BD[Business Domains]
 CX[Business Context]
 PE[Perception]
 IN[Integration / asset governance]
 AR[Adapter Runtime]
 AB[Agent Binding / attribution]
 EV[Evolution / Builder feedback]
 SK[System Knowledge - later]
 TP[Task Planning - later]
 WF[Workflow Control - later]
 AV[Action / Verification - later]
 end
 subgraph CO[Core]
 DK[Data Kernel]
 RK[Reactive Kernel]
 AU[Authorization]
 PT[Protocol]
 end
 subgraph IF[Infrastructure]
 DB[SQLite / owned storage]
 SC[Clock / scheduler / worker]
 TR[Transport / credentials backend / diagnostics]
 end
 EX <--> OC
 OC <--> BD
 BD --> CO
 CO --> IF
 DSH[DSH native host / composition / execution] -.mount / bridge / compose.-> EX
 DSH -.trusted host adapters.-> BD
 DSH -.platform services.-> IF
 EXT[Enterprise Adapter / approved SDK] --> AR
 MOD[Approved professional UI module] --> OC
 KA[Versioned knowledge assets] --> IN
```

此图是职责与协作示意，CO→IF 是运行时依赖实现而非 core import infrastructure；具体代码依赖必须从 adapter 实现指向领域定义的窄 port。EX→OC 可由模块通过进程内门面或已授权宿主 RPC 完成；并非要求所有内部调用经过统一 gateway/service locator。PR 属开放呈现能力，渲染与具体宿主贡献留客户端；CR 与 AL 分别委托已有权威，不另存事实。Protocol 是共享语言中立契约，不是一个运行时服务。

### 领域责任与权威归属

| 逻辑单元 | 唯一职责 / 权威 | 明确不拥有 |
| --- | --- | --- |
| Protocol | 现行 rc.2 与 SEM 稳定语义、类型与兼容校验 | 运行时状态、权限、平台实现 |
| Data Kernel / Canonical | 稳定身份、来源 assertions、权威 resolution、正式关系、证据、事件；可信原子事务与内部 change journal | 源外真实业务权威、个人偏好、Agent 执行状态 |
| Authorization / Control | T05/C08 可信身份、资源授权必要条件、grant/epoch/guard、受限 scope 签发和失效协调 | 源系统 ACL 本身、业务关系授权继承 |
| Integration | 制品、版本、实例、来源绑定、批准、生命周期、凭据引用与共享资产治理 | 业务事实解析及 Mapper 实现 |
| Adapter Runtime | 获准读单元调度、Connector/Mapper 受控执行、验证和提交协调；checkpoint/coverage/receipt 的领域所有权 | 自授权限、模型推理、个人提醒、独立事实库 |
| Reactive Kernel | 通用确定性依赖索引、批次、取消、时钟阈值、重算机制；派生计算状态可重建 | 风险语义、规则批准、对外订阅权威 |
| Business Context | 授权查询、关系/证据遍历、Snapshot/Delta 与消费版本、上下文预算和受限交付准备 | 事实解析、个人感知策略、模型发送许可的最终宿主核实 |
| Perception | PER 相关性、信号、时序影响、attention/seen/intent/receipt；个人观察策略 | 真实企业事实、源水位、全局通知权限 |
| Agent Binding | CTX 绑定、工作范围、固定执行归因、可证活动/结果引用与双向定位 | DSH 会话执行权威、业务完成判定 |
| Evolution | T06 反馈分类、复验与路由；Builder/ED07 候选制品及治理流程；领域分别批准和生效 | 独立统一记忆库、运行时自主改变语义/权限/个人规则 |
| Open Capability Facades / Presentation | 授权消费入口、UI 贡献和跨 surface 路由；客户端呈现状态 | 第二业务内核、全权 SDK、任意 HTML/JS 执行 |
| Observation / Atlas | 观察空间、导航、镜头、手势、布局、可见窗口和 UI 状态 | 事实、风险、权限判断、事件身份 |

Authorization 与 Integration 是不同职责但不必拆包；授权分区/guard/generation 的实际存储和更新遵 C08，避免重复栅栏。Data Kernel 提供共享事务协调，不成为 Runtime checkpoint、Perception receipt、Agent Binding、Integration asset 或未来系统知识的所有者；共库原子事务可以跨领域记录，但只能经各自权威的窄契约组织。Credential Broker 是可信授权读端口/控制机制，底层凭据 backend 为基础设施，不将秘密存入事实。未来 System Knowledge 管理系统资产及工程知识；Task Planning 管理本地业务计划及版本；Workflow Control 管理计划步骤及执行调度语义；Action/Verification 管理操作审批、独立核验及业务证据，复用 DSH 实际执行而非重建 AgentLoop。未来领域名字及范围只是逻辑接缝，尚无具体契约或空包建设授权。

### 两条主要运行链及一个反馈闭环

```mermaid
flowchart LR
 S[Enterprise source] --> R[Approved read / Adapter Runtime]
 I[Integration and Authorization] --> R
 R -->|validated read unit| T[Trusted atomic commit]
 T --> K[Canonical facts and durable changes]
 K --> C[Authorized Business Context]
 C --> P[Perception / Reactive evaluation]
 P --> U[Open Capability / presentation]
 C --> U
 U --> W[Atlas / professional / session UI]
 C --> G[Host bridge / permitted Agent context]
 G --> D[DSH session and execution]
 D -->|verified activity / evidence| B[Binding / Attribution]
 B -->|trusted local evidence, not external status| C
 P --> F[Feedback candidates]
 B --> F
 F --> E[Evolution routing / review]
 E -->|approved asset release| I
 E -->|approved personal policy| P
```

运行反馈可以循环，代码依赖不得循环：evolution 通过领域操作门面协调，不使 Perception 或 Canonical import Builder；Perception 输入为 Context 的授权视图，Context 不 import Perception，合并感知与事实的消费者 facade 位于应用装配层。Binding 通过可信关系/证据端口提交其自有记录，Context 通过窄授权读端口消费，不互相引用实现。Adapter Runtime 只接受 SDK/Control/commit 等窄端口，Adapter 本身仅 SDK+已审依赖。实际 HostBridge 负责真实宿主身份、执行锚点、实际目的地与交付，不把 DSH 私有类型传入领域。模型/Agent 是消费者与获准建议者，不是提交事实或批准规则的权威。

同一完整第一大版本后续：Context + System Knowledge → Task Planning → approved Workflow/Action → DSH execution → verification → evidence/Perception；正式业务源变更仍由合法事实采集确认。系统知识、工作计划、执行过程及正式业务事实互相引用，不共享一个通用 status 或生命周期。UI 表单提交走未来独立 Action 操作，不允许通过 read API 或展示副作用执行。无未来模块时首个 Connected Perception 路径独立运行。

### SW-01 结构性验收候选与后续

统一合成 REQ-050：企业需求源、开发平台、测试部署源获准同步；Runtime 验证并提交事实、证据、checkpoint 和事件，Context 构建授权视图，Perception 更新相应人的影响；Atlas 原位变化、会话组件可独立获准读取，Agent 读取仍需另行外发许可；关联会话产生可证 MR/test evidence，经 Binding/Context 回流，不凭 Agent 成功改正式需求；发现语义错误经 Evolution 分流、复验、批准、Runtime 安全版本切换；个人已读不改变风险。要求：撤权同时封闭在途 commit、订阅、缓存、外发与呈现；源 A 停用不停止 B；UI 关闭不影响宿主允许的后台；没有 Atlas 的 Context 可用；重启按 durable receipt/合法基线恢复；新增专业模块不直接修改内核内部或扩大权限；替换局部 TS 计算为 Rust 不改变协议/权威；未来任务工作流不成为当前感知的依赖。所有预期沿原 T02–04/FR/P2/EP，非新增发布门槛，未运行测试。

首选模块化单体式业务内核与独立装配（不是必须单进程）；SQLite、pnpm workspace、框架、worker/sidecar 的具体取舍留 SW-03/05；不开通公网中心服务、其他宿主兼容或多企业 UI。下一步 SW-02 把逻辑职责映射为有限代码模块、确定公开入口、依赖 DAG、所有权和组合根；SW-03 运行拓扑/资源/事务与故障；SW-04 开放 API/SDK/UI contribution 安全边界；SW-05 技术栈与 package 划分，随后实际目录及详细接口/状态/业务调用链/验收。所有 SW-01 具体分组为待用户确认设计候选，不能视为工程 Ready。

### 总体架构快速收敛方式（Proposed，2026-12-08）

用户澄清：不是以成熟产品为唯一目标，而是寻求合理且快速的软件建设方式。成熟项目源码、历史和工程经验是证据，不是必须复制的路线；在既有十轮源码研究和 T01–06 逻辑资产基础上，不按库或框架机械拆分新的研究专项。推荐集中技术决策、按风险分级、最小完整纵向切片验证、证据驱动演进；遵守 GOV-002 §8.3、§8.7 和原 FR/P2/EP，不以快速为由缩减已确认安全及语义，不扩大工程授权。

| 决策类别 | 收敛方式 | 示例 |
| --- | --- | --- |
| 高返工成本 / 架构性 | 在整体设计中集中确定首选、关键反例、依赖及失败出口，经用户确认 | 核心运行/装配方式、响应式权威与恢复、共享数据契约、权限、模块与进程边界 |
| 局部可逆 / 有成熟默认 | 在同一技术栈矩阵给推荐，按工程授权由 Codex 验证与实施，不逐库召开理论评审 | 校验实现、UI 局部状态、构建测试工具、日志实现、虚拟化库 |
| 依赖真实环境 | 有界实证，给定明确输入、独立预期、通过/失败判据及分支；重大阻塞未证不宣称完成 | DSH 版本/API/原生 UI、可信 caller/模型目的地、真实隔离、内网制品与资源生命周期 |
| 依赖实际规模 | 先稳定算法和计算边界、测量端到端瓶颈，按证据决定 | Rust native/WASM、复杂索引、并行扩展；不提前建设分布式架构 |

```mermaid
flowchart TD
 A[Existing semantic / product / safety constraints] --> B[Single integrated architecture and stack proposal]
 B --> C{High impact unknown?}
 C -->|Design question| D[Resolve alternatives and explicit decision]
 C -->|Environment or performance evidence| E[Bounded spike with oracle and fail criteria]
 D --> F[Module dependencies and runtime boundaries]
 E --> F
 C -->|Local reversible choice| F
 F --> G[Package / file structure and detailed contracts]
 G --> H[Independent end-to-end verification plan]
 H --> I[User confirmation and existing task authorization]
 I --> J[Vertical slice / engineering evidence]
 J -->|Material contradiction| B
 J -->|Validated| K[Authorized real-world pilot and iterative expansion]
```

下一步优先输出一份综合技术栈及首选组合，而非分别开启 Cordis、Effect、RxJS、TanStack、前端框架等长专项。已有研究可直接支撑的结论直接收敛；只针对可能改变重大结构的缺口补源码与真实实证，数据库按用户当前提问保留单独决策。技术栈矩阵应覆盖宿主/运行框架、装配、增量机制、权限和 schema、通信、前端及呈现、并发与隔离、构建/测试/诊断，并为每项标明默认选型、是否必须确认、复用证据、验证与替换条件。随后合并 SW-02/03/04/05 的依赖、运行与开放边界设计，推导文件结构；SW 编号仍作检查项而非聊天轮次。目标是无需重新作重大架构决策即可交接当前 Connected Perception，第一大版本后续能力留明晰接缝而非空包。已确认 DSH-native/TS-first/Rust 按需不重新开启；不以减少文档和轮次为由省略适用 TD 项。具体合并推进方式及选型组合仍为建议，未开始新的工程任务。

## 12. 综合技术栈收敛（SW-02/03/04/05 的共同输入，Proposed，2026-12-08）

基准 021de6292907fbd3c5b013607684c1bb32360ff3；遵 §11 快速收敛方式、GOV-002 §8.3/8.7、已确认 DSH-native/TS-first/Rust 按需，以及 SEM/C08/PER/CTX/T05/T06。数据库产品、驱动和物理 schema 不在本轮锁定（§6 关系型事务、类型化关系网络、原子事实与水位/receipt 语义仍为首选结构候选）；不为每个库单独开专项。以下是经核心反向审查修订的首选组合、决策级别、验证与替代条件；替代原生 TS 全部承担异步运行机制的初始候选（历史版本 c00ae9ca5dbc41ebeef69b73b8fd88d0b94ecda6），不是已安装依赖、正式工程授权或实测结论。当前重点 Connected Perception；同一第一大版本后续系统知识/任务/Workflow/Action 保留接缝，不提前建设。


### 现行技术基线收敛

**Phase III J06 技术决策补齐（2026-12-09；版本策略 Accepted，技术组合 Revised Proposed / 待确认）**：用户明确“版本的话使用新版本不要关心我本地现在版本的问题”，并质疑 Effect 等成熟技术被过度裁减。正式产品以当期正式稳定/长期支持、源码可审计的现代技术生态为目标，不受用户当前安装版 DSH/Node/browser、旧 SIM 工程编译器/锁文件限制；历史环境仅参考回归，不能决定目标技术栈。不等于自动升级每次最新、默认 beta/RC 或放弃实际目标宿主兼容、安全、依赖许可及发布门槛。正式实施前选定新目标版本并锁定发布制品与依赖闭包。依 GOV003，减少自研复杂度、整体可靠性、能力与长期维护优先于减少依赖数量；本轮修订取代 [此前原生优先候选](https://github.com/LordVenatagon/dsh-worknerve/blob/63e7739fbe78cfb0ee72316731771d0e8b1c3225/docs/research/SOFTWARE-ARCHITECTURE.md)，不将旧推荐及下文历史表作为并行权威。除用户明确版本策略外，Effect-first 及下列新选择仍为待审候选，不自动批准 F1–F5、安装、工程任务或修改 #10。

**A. 完整推荐技术基线（不是最少依赖表）**

| 技术 / 位置 | 推荐方案与具体承接 | 边界及采用状态 |
| --- | --- | --- |
| language / runtime | 当前正式 TypeScript stable、strict ESM；Node 26 LTS（官方 v26.14.0 已于 11-30 发布） | 目标新版本优先，精确补丁/类型/宿主制品核验后锁定；不沿用旧 TS5.9/Node24 作为产品上限 |
| workspace/build | 新版稳定 pnpm Workspace/Catalogs、轻量 Nx 开源核心、tsc、tsdown/Rolldown；Vite 独立 UI harness | 轻量 Nx 自 M1 引入（Accepted direction）；不替代 pnpm，不引入 Nx Cloud/Turborepo；真实 DSH loader/exports 与工具兼容实证后锁定版本 |
| host / composition | 最新合适正式 DSH + Cordis 管 native bridge、supervisor、顶层生命周期；WorkNerve 独立 composition root，Effect Layer / ManagedRuntime 管内部资源 | 两层明确所有权，不平行注册同一服务；领域/SDK DTO 不泄漏 Cordis/Effect |
| runtime core | **Effect 4 stable/LTS 优先采用验证**：Scope/acquireRelease、Fiber、Queue、Stream、Schedule、Clock、typed Error/Exit、Layer、ManagedRuntime、TestClock（核验 v4 稳定 API） | 承接常驻多源同步、取消、重试、背压、生命周期、资源关闭；无需自研通用队列/调度/DI；原生 Promise/AbortSignal 为边界及对照备选，非默认全面自研 |
| reactive business | WorkNerve durable journal + dependency/dirty/due/basis/receipt + Effect 执行机制 | 业务事实、版本、权限、正式 occurrence 仍独立；Effect queue 不可靠持久日志；不自研通用响应式框架 |
| incremental relational compute | §16.3 推荐：SQLite 授权索引查询 + 对象级纯 TS 重算，初始不引入 TanStack DB（Proposed）；仅实际重复 join/filter/aggregate 瓶颈时有界验证 | 1.0 仍 RC；可重建授权纯投影才是候选接缝，不作为事实/事务/授权/事件权威，不预装或建立第二数据库 |
| database | SQLite + node:sqlite（用户确认选型方向），typed repositories、真实 SQL、prepared statement/SQL migrations，single trusted writer | Node26 实际 SQLite source ID、安全/WAL/Win 实证；better-sqlite3 仅发现重大能力缺口后按 GOV003 复审的备选，不作为并行生产驱动 |
| typed SQL | §14.6.3 的本轮推荐：窄 typed repository + 已确认 node:sqlite，Effect 负责运行编排；Effect SQL 仅在可证显著净收益时采用（Proposed） | 不为统一框架引入 unstable 抽象，不默认 Kysely/ORM；同一可信事务/连接 owner；保留已有 Effect SQL 候选实证，不要求完整双实现 |
| data contract | 唯一 canonical rc.2 JSON Schema + Ajv；Effect Schema 可内部 DTO/decode/typed error | 不重复定义公开标准、变更冻结协议/#10 SDK；DP01 独立 oracle；单个可信转换边界 |
| policy | 类型化 TS scope/proof/fence/guard + C08/PER/CTX | OpenFGA/Cedar/OPA 只在真实复杂策略缺口时比较；不能替代真实 ACL/交付边界 |
| state machines | 持久业务状态与 CAS 仍按 owner 设计；XState 稳定版用于复杂交互/制品/诊断流程的有界对照，非默认所有领域引入 | actor snapshot/内存状态不得替代 durable 事务；避免与 Effect 形成双生命周期/调度权威 |
| IPC | DSH supervisor + 独立可信 Node process，fork inherited IPC + versioned validated DTO，Node transport / Effect 封装异步资源 | H1/H2/DP02，证真实 execPath、peer/incarnation/限额/背压/取消/回执；无开放 TCP；不默认 Effect RPC/Cluster 成为公开协议或第二服务 |
| adapter execution | TypeScript SDK / immutable audited tgz，可信 R2 broker + 受控进程，R3 未证隔离禁止 | H4/ED06 与 #10 exact ABI；Effect 不替代 OS 隔离，不能凭 fork/permission/worker 宣称 sandbox |
| presentation shell | 新版宿主兼容 React、external store/useSyncExternalStore、scoped CSS/tokens；React 局部 hooks | 不强制 Effect UI（4.2 experimental）或第二 React；不必先建通用 Redux/Zustand |
| server-state / read projections | §22.7.2.1 推荐：React useSyncExternalStore + 单一授权 ViewClient/immutable ViewStore；初始 invalidation + authorized Snapshot，证 C08 后可用 Delta（Proposed） | TanStack Query 仅独立非权威查询有实证净收益时采用；不叠加客户端业务 DB；权限/expiry/fence、事件/receipt 归原 owner；H1/H2/H5 |
| geometry/time | 纯 TS Observation Engine、D3 局部 scale/ticks/geometry、必要成熟空间索引（按实际 hit-test/profile） | 原 Atlas 核心观察语义、相机/手势/层级独立，时间坐标非业务层级 |
| virtualization | TanStack Virtual 用适合的 DOM list，场景可见裁剪独立 | Canvas/GPU 用实际渲染/资源/交互指标，非 DOM 数量 |
| rendering | React + DOM/CSS 语义/控件 + DOM/SVG vs PixiJS v8 稳定线主场景两组对照，Canvas2D 对照 | 不默认最少依赖胜出；先正确性/无障碍/体验，再性能/容量/维护；择一生产主场景，WebGL/WebGPU 依真实后端，不预建通用 renderer |
| animation | **Motion for React** 优先验证复杂布局/手势/过渡；CSS/WAAPI 简单动效，Pixi ticker/rAF 场景动画 | 不重复管理时钟/观察生命周期；normal/reduced motion 都保留事件语义；非必须所有动效走 Motion |
| UI primitives | React Aria / Radix 等成熟无障碍 headless primitives 有界比较；宿主原生 token 优先 | 按实际控件复用，不堆多套 UI kit；具体版本/许可/宿主集成待核实 |
| diagnostics | Effect logging/tracing/metrics + DSH logger bridge；OpenTelemetry API/SDK 按需本地 tracing | 统一 trace/correlation、队列/资源指标，不默认外部 collector 或外发企业数据 |
| test | Node Test 保留旧回归、Vitest 新 TS/React、Playwright actual browser、fast-check 关键 property-based 测试候选、独立 Python oracle | 不强制搬迁旧测试、不改 #10 封存；Effect TestClock 虚拟时间不代替真环境、模型化/变异测试按 J05 |
| source gates | tsc strict + Nx 项目级边界 + 单一 lint/format 工具（按实际 Nx 规则及目标 workspace）、dependency-cruiser 或等价包内真实 import graph、bundle 检查 | 架构负例确实拒绝违规；不重复引入格式化/依赖工具 |
| future capability | Worker/Rust/WASM、WebGPU 专项优化、Three.js/deck.gl 三维或地理场景、Workflow engine/OTel collector | 有真实业务目标/瓶颈才选，不作为当前必要依赖；保留研究而非删除 |

上述表覆盖核心运行、持久化、响应式、状态/规则、原生宿主、图形、工程工具与诊断。不是要求把所有备选一起安装。核心推荐组合是 Node26 + TS + DSH/Cordis + Effect4 + SQLite + React；TanStack DB、Motion、typed SQL、XState 等是按具体责任的优先评估，不同于永久排除。若 Effect 稳定 API/目标环境不能闭合真实生命周期、取消/恢复、可靠事务或资源预算，才选择原生对照或其他成熟库；不以“原生少依赖”作为默认获胜条件。保留 Effect 的内部编排价值，不令外部 SDK/业务协议/纯规则依赖 Effect。所有实际依赖需免费开源、源码可审计、精确锁定、许可/供应链/安全核验；本表不称已审计全量许可证。

**新增当前公开证据（2026-12-09）**：[Node 26.14.0 release](https://github.com/nodejs/node/releases/tag/v26.14.0)、[LTS schedule](https://github.com/nodejs/Release)、[DSH development](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/development.md)（官方说明覆盖 Node26，不等实际新 release 插件 API）；[Effect 4.0 stable/LTS](https://effect.website/blog/releases/effect/40)、[4.2 release notes](https://effect.website/blog/releases/effect/42)、[ManagedRuntime](https://effect.website/docs/v4/runtime)、[Schedule](https://effect.website/docs/v4/scheduling/using-schedules)。Effect v4 有 stable、unstable、experimental API，优先稳定核心；4.2 发布说明与实际 npm 精确 patch 尚需核验，不把 effect/ui 当成熟替代 React。[TanStack DB 1.0 RC1](https://tanstack.com/blog/tanstack-db-1.0-rc1-going-all-in-on-oracles) 为明确 RC 证据，不宣称 1.0 已正式稳定；[Kysely SQLite driver](https://kysely.dev/docs/getting-started?dialect=sqlite)、[XState stable v5](https://stately.ai/docs/xstate/v5/machines)、[Motion layout](https://motion.dev/docs/react-layout-animations)、[Pixi renderers](https://pixijs.com/guides/components/renderers/)、[OTel JS](https://opentelemetry.io/docs/languages/js/)。本轮实际做官方资料及既有固定源码对照，没有执行新版本 npm 安装、DSH、数据库、图形或并发基准，未完成全依赖许可证审计。

**运行时/存储方向确认（Accepted direction，2026-12-09）**：用户在 Node24/26 与 SQLite 驱动比较后回复“可以 那就这样吧”。明确 Node26 LTS 为目标首选、Node24 LTS 为兼容备选，不将两套运行时同时作为生产基线；实际补丁须含当前安全修复。固定 Node v24.24.0、v26.14.0、v26.15.0 的 deps/sqlite/sqlite3.h 读取均为相同 blob 30d431bc34ae21b25cb1906ca0b88cbb5d2b3ac2、SQLite 3.54.1（实际部署仍须核实）。SQLite 优先采用 3.54.1 或更新合格修复版，node:sqlite 与 better-sqlite3 正面对照，Effect 4.2.x，优先验证 Effect SQL，单一可信业务进程/事务写入 owner 保持。此为方向批准，未冻结 driver、具体 SQL API、Node 补丁或完整 F1–F5；未授权工程或改变 #10。

**SQLite 驱动收敛（Accepted direction，2026-12-09）**：用户明确“还是使用 node sqlite 吧”，在原 Node26 LTS/SQLite/Effect4.2 方向上确定 node:sqlite 为正式工程目标驱动；不继续将 better-sqlite3 与之作为两个平行默认实现。better-sqlite3 保留为实际功能、稳定性、性能或供应链重大缺口触发的复审备选，不预装。两者使用 SQLite 引擎，驱动 API 丰富度不等于 SQL 引擎能力；实际版本、编译选项、扩展及事务行为仍以产物为准。

证据：[Effect 4 2026-07 更新](https://effect.website/blog/effect-v4beta-july-recap) 明确 sql-sqlite-node 已由 better-sqlite3 切换到内置 node:sqlite；[当前 SqliteClient API](https://effect.website/docs/v4/api/sql-sqlite-node/SqliteClient) 明示 unstable（读取的文档版本 4.0.5，不等实际选定 npm 版本），单连接串行、prepared statement cache、默认 WAL、busy timeout 默认 5 秒、写连接事务 BEGIN IMMEDIATE、同步 busy wait、备份支持，不支持 streaming query/updateValues。Effect 4 核心稳定不等于 SQL 模块稳定，故 Effect SQL 仍为有界验证候选而非已确认实现。实读 [Node v26.14.0 API 源](https://github.com/nodejs/node/blob/v26.14.0/doc/api/sqlite.md) blob a5044ba：node:sqlite Stability 1.2（RC），自 26.11.0 DatabaseSync/StatementSync 为文档级弃用别名，新直接代码优先 Database/Statement（实际目标版本核对）。[better-sqlite3 v13.2.0](https://github.com/WiseLibs/better-sqlite3/releases/tag/v13.2.0)（2026-11-14，MIT，node>=22）具成熟接口与独立原生扩展；真实制品供应链另审，不因生态更丰富默认引入。

工程仍保留 §14/DP01–04/H3 的独立可信 owner、单写入者、短事务、授权 fence/basis/receipt/journal 原子性、BigInt 编码、WAL 修复版本及故障恢复门槛。本轮按用户新增收益原则，推荐先以窄 node:sqlite typed repository 承接上述行为，Effect SQL 只做有界收益/兼容比较（详 §14.6.3，具体实现仍 Proposed）；不得以默认 WAL、BEGIN IMMEDIATE 或 busy timeout 代替可信事务设计。同步 SQL 或 busy wait 仍会阻塞业务进程事件循环（不是 DSH 主进程），需要有界事务、查询与等待预算，必要时复审可信执行边界。不使用 Effect SQL 时采用窄 node:sqlite typed repository，不影响既定 Effect runtime/业务协议；禁双连接所有权、任意扩展加载与引入第二生产驱动。没有目标环境/性能/可靠性实测，不宣称功能或速度全面优于 better-sqlite3；本决定不是 Task Ready、生产验收或新增实施授权。

**统一依赖治理横评与建设方向（Accepted direction，2026-12-09；具体配置及版本待实证）**：用户要求整个项目统一管理依赖包。对比 [pnpm Catalogs](https://pnpm.io/catalogs)、[Yarn Catalogs](https://yarnpkg.com/features/catalogs)（4.10 起默认插件）与 [Constraints/Workspaces](https://yarnpkg.com/features/workspaces)、[Bun Catalogs](https://bun.sh/docs/pm/catalogs)、npm workspaces、[Syncpack catalog policy](https://syncpack.dev/version-groups/catalog/)、[Renovate npm manager](https://docs.renovatebot.com/modules/manager/npm/)、[Nx dependency strategies](https://nx.dev/docs/kb/dependency-management)。pnpm/Yarn/Bun 均支持集中版本目录，不能以其他工具没有 catalog 为理由选 pnpm；优先 pnpm 12 现行稳定线，官方 [12.27.0](https://pnpm.io/blog/) 2026-12-04 发布，作为候选工具版本；选其 workspace 隔离、Node/npm 生态、现行项目习惯与供应链设置。Yarn4 catalogs+constraints 是有力备选，Bun 安装器可与 Node 分离但没有明确迁移收益，npm 基础 workspace/overrides 不能等价承接集中直接依赖目录。推荐组合为 **pnpm Workspace + 单一默认 Catalog + 单一根 lockfile + Syncpack CI + Renovate 开源自托管（后者择机启用）**。Syncpack（[MIT](https://github.com/JamieMason/syncpack)）负责检查而非安装，Renovate CLI（[AGPL-3.0-only](https://github.com/renovatebot/renovate)）负责分组提议升级而非决定采用；不依赖商业服务。Nx/Turborepo 属于任务图/affected/cache，不替代包管理器。用户随后明确认可自 M1 轻量引入 Nx 开源核心，不延至大规模建设后；保留标准 workspace、package scripts 与 tsc build graph，不迁移至 Nx 专属业务结构，不引入 Turborepo。

工程候选规则（承接 J04 的共享 integrator，无实际配置或开工授权）：
- 根 package.json 锁 packageManager/engines，pnpm-workspace.yaml 管 workspace 路径和单一默认 catalog（核心直接依赖先锁精确版本）；各包 package.json 仍声明实际使用的 dependencies/devDependencies；共享直接依赖引用 catalog:，内部依赖 workspace:，不得通过根包安装掩盖隐式依赖。根 pnpm-lock.yaml 记录实际传递依赖/完整性/peer context；catalog 统一声明不保证整个传递图每个库只有一个版本。
- React/ReactDOM、Effect 同家族、宿主 Cordis 与 DSH 实际共享模块，分别按 peer/API/bundle/运行身份验证；内部选定具体版本与公共 SDK 的 peer 兼容范围不是同一约束。正式企业 Adapter 为独立工程与独立 lockfile，遵 ED06 精确制品和 SDK 兼容，不强行共享主仓 lockfile。发布时核实 catalog:/workspace: 被转换为有效外部依赖，不能把内部协议漏给企业安装端。
- catalogMode: strict 可约束添加行为，Syncpack catalog policy + CI 验证手改清单、版本漂移与允许例外；不能把 catalogMode 当完整政策门禁。overrides 仅对已验证安全修复或兼容问题按范围使用，不强制所有传递包同版本、不盲目覆盖 peer。实验性/RC 版本隔离实验分支，不默认进入生产 catalog。
- 冻结 lockfile、严格 peer 检查、受控安装脚本、审核许可/来源/完整性；[pnpm 安全设置](https://pnpm.io/settings) 的 release age、trust policy、build approval 依精确版本实际校验，安全修复经审查可例外，不绕过检查。离线镜像/缓存不默认搭建新服务；实际 ED06 及内网制品验证才决定。无凭据、真实企业内容、#10 封存域进自动升级。
- 版本更新由 Renovate 产生独立 PR；Effect 相关包、React/ReactDOM、PixiJS 相关插件分别按兼容族分组，Node/TS/SDK 等重大升级做 GOV003 审查；安全补丁优先，功能更新经 CI/独立回归，禁止初期自动合并；共享 integrator 审核 catalog/lock/公共协议，团队成员或 Agent 不各自生成竞争版本。
- 退出验收：相同 lock clean install、违规 literal version/未申报 import/peer 冲突负例、包隔离与实际 singleton、批准新依赖/升级组、打包后的 SDK manifest 合法、依赖安全/许可证及 CI；保留原 SIM、rc.2、#10 独立验收边界。未安装 pnpm12.27/Syncpack/Renovate/Nx、未运行上述测试、未启动 bot 或锁新依赖；建设方向已确认，实际配置及工具版本由目标环境和供应链校验后锁定，不增加单独专项或任务。

**轻量 Nx 工程编排决定（Accepted direction，2026-12-09）**：基于 `4fa4a55b8720a29f59bc9498b1a55eac9b431463`，用户询问后续 Nx 接入成本，经比较标准 workspace 的渐进接入与从骨架开始的架构治理收益后回复“可以”。采用 pnpm Workspace/Catalogs + Syncpack + 按需自托管 Renovate + Nx 开源核心 + 包内 import graph 检查 + GitHub Actions。参见 [Nx 既有仓库接入](https://nx.dev/docs/getting-started/installation)、[项目与任务图](https://nx.dev/docs/features/explore-graph)、[模块边界](https://nx.dev/docs/features/enforce-module-boundaries)、[任务缓存](https://nx.dev/docs/features/cache-task-results)。只采用免费开源、本地可审计能力；不要求账号、云端缓存、付费 Conformance、分布式执行服务。Nx 是开发依赖，不进入生产 runtime/Adapter SDK，不要求所有领域拆为独立 npm package。

| 责任 | M1 工程要求 |
| --- | --- |
| pnpm | 依赖解析、单根 lock、catalog、workspace；真实外部 SDK 依原独立制品协议 |
| Syncpack | 版本与 catalog 声明检查；不代替实际 peer/传递依赖检查 |
| Nx | 识别实际 workspace 包；项目图、任务图、affected、项目级约束、仅确定性本地缓存；复用实际 package scripts、声明 inputs/outputs/dependsOn，缓存默认不覆盖真实验收 |
| 包内架构检查 | dependency-cruiser 或等价可执行 import graph；同一 worknerve package 内核与六域的边界、alias/re-export/dynamic import/bundle 等沿 J04 正负例；不以 Nx 标签代替文件级约束 |
| Renovate | 按需开源自托管更新提议；CI 及人审后合流，不自动升级或改 #10 |
| CI | 完整干净构建/测试/架构检查为基准；affected 只作为已证明安全的优化，schema/catalog/lock/TS 配置/工具链/共享 fixture 等变化须正确失效，不能可靠确定影响时回退全量检查 |

Nx 只缓存可复现且无外部副作用的任务，如在输入闭合时的 typecheck/build/纯单测。实际 DSH/网络/真实 Adapter、故障注入、安全隔离、性能测量、独立验收及发布任务不得以缓存命中作为执行证据，默认不缓存。M1 使用实际脚本和 CI 证明项目/任务图依赖方向、合法与非法跨包/包内 import、共享输入变化失效、缓存命中与无缓存结果一致、affected 不遗漏受影响目标、全量回归及禁缓存任务实际运行；负例与失败路径明确。先在隔离分支实施，目标 Nx 正式稳定版本与 Node26/pnpm/TS7 的兼容性、Windows 原生工具及许可证/供应链核验后锁定；不强制复制上游插件配置。具体 Nx 配置和脚本由 Codex 在上述边界内完成，尚未安装/运行 Nx，未改变工程任务、#10 独立域或任何代码。

**技术净收益原则（Accepted，2026-12-09）**：用户明确“看收益对于额外增加复杂度是否划算，如果一般那就不管了”，并要求回归主线。适用于本项目技术依赖、运行框架、算法优化、基础设施和开发工具增量：先满足已确认业务、正确性、安全、兼容、真实验收和开源可审计硬条件；比较实际减少的自研实现/缺陷/维护成本、能力或资源改善与引入、集成、升级、测试、认知、许可和供应链成本。收益一般、未证或已有机制足够时不默认引入，不持续开展专项；不能以减少依赖数量为目标而重新自研成熟通用机制，也不能为省成本弱化安全与验收。局部可逆技术由 Codex 在获准范围按此选择，重大变化按 GOV003 审查。该原则确认不等于确认 F1–F5 或批准新增依赖/工程。Effect SQL 的本轮推荐、同一事务 owner 及具体实现见 §14.6.3；其余可选能力依该原则回到实际业务链和证据，不扩展候选池。

**B. 前轮历史版本与机制证据（仅供对照，不再作为目标版本）**：
- [Node v24.16.0 SQLite 源](https://github.com/nodejs/node/blob/v24.16.0/deps/sqlite/sqlite3.h) 实读 blob 5d7f82b，SQLITE_VERSION 3.53.0；[Node v24.22.3](https://github.com/nodejs/node/blob/v24.22.3/deps/sqlite/sqlite3.h) blob 30d431b，3.54.1。源版本包含 WAL-reset 修复后的版本线，不等目标二进制证明。SQLite [WAL 官方说明](https://sqlite.org/wal.html) 记载修复始于 3.51.3，指定回移 3.44.6/3.50.7；生产实际 source ID/patch 与安全更新需核验。官方 [Node 24 SQLite API](https://nodejs.org/download/release/latest-v24.x/docs/api/sqlite.html) 明确同步数据库、timeout/BigInt 等接口；[child_process](https://nodejs.org/download/release/latest-v24.x/docs/api/child_process.html) 说明 fork 继承 IPC 与默认 execPath；[权限模型](https://nodejs.org/api/permissions.html) 不能作为恶意代码保证；[PixiJS 渲染文档](https://pixijs.com/8.x/guides/components/renderers) 说明 Canvas/WebGL/WebGPU 后端，不能推断目标性能。
- 实读 [DSH 固定参考 package.json](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/package.json)（246b7c6）：Node ^24.22.3 或 >=26.13.1，pnpm 11.28.5，TS ^6.0.3，tsdown ^0.22.2，Vite 8.2.2，Vitest ^4.1.11；同 commit ui-renderer 981ac6d、ui-chat b484a9e：React ^19.3.1 为 dev dependency、Cordis peer，ui-chat TanStack React Virtual 3.14.10。实际宿主不必等于此参考；不能推断第三方插件直接 import React 的公开 ABI。WorkNerve 根 package 当前 Node ^24.16.0/TS5.9.3/pnpm12.18.0/Ajv8.18.0，未安装或升级任何依赖。
- 本轮 Linux x86_64 本地临时目录执行 Node v22.16.0 内置 node:sqlite（实际 SQLite 3.49.1，ExperimentalWarning），DELETE journal、synchronous FULL、3 张独立 fact/receipt/journal 表，fork 继承 IPC。子进程在 BEGIN IMMEDIATE + fact INSERT 后 process.exit(41)，新子进程读取 [0,0,0]；第二个子进程完成三表 INSERT/COMMIT 后未回 IPC 响应即 process.exit(42)，重启读 [1,1,1]；prepared statement setReadBigInts(true) 读取 9007199254740993n 与写入精确一致。3 项通过的是一次性合成机制冒烟，不是正式事务协议或独立 oracle；process.exit 并非强制 kill/断电；未测试 WAL/权限/并发、目标 DSH/Windows、真实性能或恢复回执重试完整逻辑。临时文件已清理、无仓库工程改动；未归档完整脚本/日志，不作为正式可复验验收报告。该环境 SQLite 不符合当前 WAL 修复基线，不能作为生产验证环境。

**C. 合并原 H/DP 探针为一次有限技术基线验证（工作包候选，不增加专项/验收门槛）**

| 实验 | 最小可执行产物、首选 | 退出与失败分支 |
| --- | --- | --- |
| Host Lab (H1/H2) | 真实目标版本最小 DSH plugin backend/client、React singleton、slot、合法 caller 与 native route/retention | 记录实际版本/loader/可用公开 API、卸载及真实交付证据；不证则仅合法 UI/显式工具或对应路径 blocked，必要 FR 不可跳过 |
| Runtime Lab (H2/H3/DP02) | fork + inherited IPC/typed DTO、Effect Scope/Fiber/Queue/Schedule、单业务 owner、disconnect/restart、撤权 gate、并行 DSH 生成 | 首选通过则采用；无法信任/稳定执行则比较受 ACL 约束的 named pipe 或满足同一授权/资源的进程内拓扑；不建设两套核心。Effect 4 稳定 API 为首选，与同场景原生机制对照，真实安全/资源/维护成本决定最终采用 |
| Storage Lab (H3/DP01/03/04) | 已确认 node:sqlite on Node26 LTS Windows；§14.6.3 窄 typed repository 推荐路径，sqlite_version/source_id、短事务、BigInt/codec、WAL/backup、迁移、崩溃/IO/locked/fence/receipt 与现实负载 | 验证修复版本、独立 oracle/资源；Effect SQL 仅在同一小型原子命令证明显著净收益后采用，不建两套生产实现；驱动重大缺口才按 GOV003 复审 better-sqlite3；不放宽授权 |
| Executor Lab (H4/ED06) | R2 审核制品/最小 broker 真实执行，R3 隔离边界与无管理员实际能力、离线 tgz/ABI | 不把 process/permission 当 sandbox；R3 无证明一律 blocked；#10 继续原独立域，ABI 不在 lab 改 |
| Render Lab (H5/DP04) | React 共享观察 engine，DOM/SVG vs PixiJS 主场景同一操作/授权 fixture，Canvas2D 对照 | 原 P2 37 项等价/增强、正常动效/减少动画、真实物理输入、500/498 与深层数据、DSH 并发/长时运行；记录原始结果、用上表择一主 renderer，失败先修结构，不删能力 |

M0 基线保护后，先获独立授权完成影响正式选型的验证再锁生产依赖；允许不受未决选择影响的 M1 合成 workspace/contract/纯域/测试基础并行，不能将 H2/H4 的完整实际验收人为设成所有合成代码前置。正式路径受各自证据 gate；不满足则 Adopted/Rejected/Blocked 及影响明确，禁止维持两套生产实现或以测试不足强行采用。每项记录精确环境/版本/命令/独立预期/实际与失败/证据/退出结论；目标 DSH 与用户内网/Windows 环境尚未取得，未实际运行这 5 个 Lab、未锁新依赖版本或审核所有许可证。仍待用户明确批准本轮技术原则及必要验证授权，不自动确认 J06 F1–F5、TD 或工程任务。


### 综合选型矩阵（历史研究候选，供对照，不是本轮推荐基线）

| 领域 | 首选 | 决策级别及边界 |
| --- | --- | --- |
| 语言 | TypeScript strict + ESM；Rust 按需；SQL/JSON Schema 为相应领域工具 | 已确认方向；精确编译器/Node target 由真实宿主与 SDK 兼容矩阵确定 |
| 运行宿主 | DSH / Node.js | 已确认原生融合；宿主安装版需验证，不照搬 upstream master engines |
| 装配及插件 | DSH Cordis + 单一 WorkNerve ManagedRuntime/Layer 候选 | 架构候选；Cordis 拥有宿主注册和顶层生命周期，Effect 拥有内部运行资源；纯域显式构造/函数注入；不向领域/企业 SDK 泄露 ctx 或 Effect 环境 |
| 业务内核 | 纯 TypeScript 领域模型 + Effect 异步运行时（优先验证） | 架构候选；复用 Scope/Fiber/Queue/Schedule/Stream/Layer；纯规则、协议、SDK 与 UI 不依赖 Effect；公共 Promise/DTO/AsyncIterable 契约保持独立；实际版本兼容、取消/恢复与资源预算通过对照实证后才能锁定 |
| Reactive Kernel | 自有业务增量语义 + Effect 执行机制 + 可选 TanStack DB IVM | 架构候选；显式依赖/版本/权限/receipt 自有，Queue/Stream/Scope/Clock/Schedule 优先复用；先做有界失效重评，join/filter/aggregate 对照 TanStack DB；不实现通用流语言或自建数据库，不依赖库的内存流作为可信 journal |
| 权限 | 确定性类型化 TS policy + scope/fence | 架构候选；复用 C08/CTX；Cedar/OpenFGA/OPA 以后确有多策略复杂度再考虑，不用宿主 ACL 替代业务权限 |
| 数据契约 | rc.2 JSON Schema、TS 类型、Ajv/ajv-formats | 延续既有协议；校验库可逆默认；当前 repo 已使用 Ajv 8.18.0 / ajv-formats 3.0.1，复用 schema 不盲目升级；语义校验、权限及事务独立 |
| 通信 | DSH native Gateway/typert 对宿主入口，内部窄 TS ports；必要时可信本地 IPC | 架构候选，绑定可信 caller、resource declaration、scope、取消、最大消息和恢复；Gateway 不是业务授权；不建第二 HTTP 服务或默认 MCP 远程 host |
| 并行/执行 | 异步 I/O 有界并发；CPU 密集可信计算用 Node workers；已批准 Adapter 默认受控子进程 | 实证项；独立进程故障边界不等于恶意代码隔离，ED06 OS/宿主隔离负例必需；不可信路径未证阻断，不能凭语言、worker 或 permission model 放行 |
| 前端 | React + DSH UI Slots/Conversation Nodes | 宿主兼容候选；使用实际宿主提供的 React/renderer、禁止重复 React；独立 TS Observation/Atlas Engine 保持框架无关；真实 client artifact 及挂载/卸载需验证 |
| 客户端响应 | getSnapshot/subscribe external store + React useSyncExternalStore/selector；组件局部 hooks | 可逆默认；复用 DSH Observable 契约，客户端只接收授权投影，不自行计算业务真值或以缓存提升权限；不先引入 Redux/Zustand/TanStack DB 全局状态 |
| Atlas | DOM/CSS/SVG，独立 TS camera/gesture/geometry，D3 局部纯算法，TanStack Virtual | 可逆默认；原 Atlas 行为及 P2 不变；D3 默认手势不覆盖原型；先证冻结行为、500 项与宿主性能；Canvas/WASM 按测量 |
| 构建/包管理 | pnpm workspace + tsc typecheck；宿主产物适配实际 DSH client 构建格式（tsdown 候选），Vite 可用于独立开发/测试 harness | 可逆默认加实证；不默认把 Vite SPA 当 DSH 插件，不引入 Turborepo/Nx 直到构建规模需要；宿主提供的模块 external/peer 解析需实证 |
| 测试 | 既有 Node Test/独立 Python oracle；Vitest 为 React/组件或新增适用 TS 测试默认；Playwright 真浏览器/宿主 | 可逆默认；不全量迁移已有测试；独立 oracle、故障注入、授权反例、协议及 P2/FR/EP 不减少 |
| 诊断 | 结构化日志、correlation/trace ID、有界诊断、延迟/队列/资源指标；优先宿主 logger adapter | 可逆默认；不默认安装 OTel collector/中心监控，不记录秘密及未经批准业务 payload；需要分布式时再选 OTel |
| 后续工作流 | 复用实际 DSH workflow/subagent/jobs，业务任务规划/批准/验证自有 | 已确认方向的候选实现；不先引入 Temporal 或另造通用引擎，未验证的宿主能力明确 unknown；当前切片无 Action 写入授权 |
| 制品 | ED06 不可变 tgz、预编译 JS、锁定闭包、无安装脚本；native 仅未来获准固定可信产物 | 已有领域约束；npm-only 内网镜像及真实 Windows/DSH 版本兼容实证 |

### 关键取舍的实际证据

- DSH 固定源码 [root package](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/package.json) 声明 Node engines 为 ^24.22.3 || >=26.13.1、TS 6.x 开发依赖、Vite/Vitest；本仓基准 [package.json](https://github.com/LordVenatagon/dsh-worknerve/blob/021de6292907fbd3c5b013607684c1bb32360ff3/package.json) 为 Node ^24.16.0、TS 5.9.3、pnpm、Ajv、Node Test，显示当前模拟构建与上游固定源码不能直接视为同一宿主版本。实际安装版/发布产物未测，不能照抄具体版本。
- [ui-chat package](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/package.json) 声明 React/React DOM 与 @tanstack/react-virtual 开发依赖；[ui-renderer package](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/package.json) React 与 Cordis peer；[renderer entry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/src/client/index.ts) 明确 React root unmount；[slot contracts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-slots/src/client/renderer.ts) HostObservable/getSnapshot/subscribe、renderer-owned hooks， [registry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/src/client/registry.ts) root/scope observable 与 effect disposal。React 是 DSH-native 首选而非单纯流行度；DevDependencies 不证明第三方 plugin 可以直接 import 其 React，必须按真实 loader/peer 规则验证。
- [client tsdown preset](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/tsdown.client.ts) closure factory、__ModuleLoader__、external module table、CSS/asset revision、分块加载，与普通 Vite SPA 输出不同；该文件属于上游内部构建结构，不能假定直接导出可供第三方使用。必须核实版本正式插件工具链或构建等价适配，避免复制大段内部脚本；[ui-chat config](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/tsdown.config.ts) 调用此 preset。
- §4/5 Cordis fiber/reflect 生命周期与 Effect Scope/Layer（[Scope](https://github.com/Effect-TS/effect/blob/fc8c54436e6cc7ceb7dfa7ff44de81100c2953c5/packages/effect/src/Scope.ts) reverse finalization、typed effects）都可用；本轮修订为纯 TS 域 + Effect 内部运行时优先验证。Cordis scope 只管理宿主装配生命周期不代表企业授权；由一个明确所有者桥接 runtime 的创建/关闭，不在两个容器重复注册领域服务。详见下文核心复核；不造自定义 Effect 框架。
- §7 TanStack DB [scheduler](https://github.com/TanStack/db/blob/eac952d18b4f6954c272a0544d9cc3c845ffdaa7/packages/db/src/scheduler.ts) context/job coalescing + dependency flush，无法单独承接有持久身份的业务事件、C08 原子 receipt 或撤权栅栏。核心只实现所需的业务计算调度与 durable replay，纯 join/aggregate 与局部订阅可复用成熟库；不要将此选择解释为重写 RxJS/TanStack DB 或消息中间件。§8 授权、§9 D3/virtual 源码仍有效。

### 组合结构与最小实际调用（历史 Effect-first 示意）

```mermaid
flowchart TD
 D[DSH Cordis / native plugins] --> H[DSH composition / gateway / agent bridge]
 H --> A[WorkNerve application facade / Promise ports]
 A --> M[Owned Effect ManagedRuntime - candidate]
 M --> O[Pure TS domain / scoped orchestration]
 O --> C[Trusted data transaction port - DB TBD]
 O --> P[Business invalidation / authorization + Effect queues]
 O --> W[Controlled executor / Worker]
 W --> E[Approved Adapter / TS SDK]
 R[React / DSH UI slots / Conversation Nodes] --> S[Authorized external store]
 S --> H
 R --> V[Pure TS observation / Atlas engine]
 V -.optional.-> X[D3 transform / virtual-core]
 H --> L[Host credential / logger / lifecycle adapters]
```

示意私有装配代码，非 DSH 已存在 API 或冻结接口：`createWorkNerve({clock, transactionStore, authorization, adapterExecutor, scheduler, diagnostic, hostEvidence})` 返回明确的 context/perception/integration/binding facade 与 `start()/close()`。DSH plugin 注册阶段创建唯一所属 runtime 实例，挂载 gateway、tool、slot 扩展；只有持久状态/当前授权恢复完成才开放业务消费。关闭先停止 admission/失效交付，取消/排空任务并按 owner 释放；不能只调用 AbortController 就假设资源停止，亦不把 Cordis effect 自动回收等同事务恢复。纯域测试可 fake clock、store、host evidence；UI 以 scoped getSnapshot/subscribe 获取同一授权 projection，卸载解除订阅，重连以合法 baseline+delta 恢复。可信后台同步/SQLite 候选同步 driver 不在 DSH UI/主事件循环长阻塞；真正运行拓扑在下一轮确认。

### 有界实证与收敛条件

| 实证 | 独立预期 / 失败分支 |
| --- | --- |
| H1 原生插件与 UI 双端打包 | 实际获准 DSH 版本、Node、client loader、React 单实例、slot/conversation node 注册/释放、主题/导航；构建产物可经内网 npm 获取，卸载无残留；不支持则安全降级为合法页面/定位，必要 FR 不满足则阻断 |
| H2 宿主可信身份、Context 和外发 | 两主体/两 scope、无资源声明/伪造 caller、跨模型目的地、撤权、历史保留；旧权限无交付，无法核实 route/retention 则阻断相应数据，不能靠宿主准入代替授权 |
| H3 Runtime / 响应式 / 事务 | 合成 REQ-050 + C08/PER oracle，重复/乱序/断电/取消/时钟跳变，事件及 receipt 不丢、不伪造；增量等于同 basis 全量；worker/队列溢出正确 invalidation 与重同步；先测 TS，真实瓶颈再评估 native |
| H4 Adapter 执行与分发 | ED06 已批准固定制品、无 lifecycle script/用户端编译、锁定闭包，Windows 无管理员限制下的文件/网络/进程/凭据/IPC 负例；未验证安全隔离不得运行不可信代码 |
| H5 前端 P2 与并发 | 500 项及深层、原交互、滚轮/触控板、主题、撤权、重连、后台采集同时 DSH 生成，测延迟/资源/主线程长任务；未达要求先优化算法/虚拟化，必要时再 Rust/Worker |

这些是现有 FR/P2/EP 相关证据路径，非新增发布门槛、任务或工程授权；沿现有 Issue 复用，不为每个库创建任务。全部候选依赖须免费开源、源码可审计、锁定版本、核实实际许可证与供应链；本轮未进行全依赖许可证审计、安装、性能或真实宿主测试。建议用户确认修订后的总体组合（Cordis 宿主装配、纯 TS 领域、Effect 内部运行时优先实证、自有业务响应语义、React 原生前端、授权/schema 与开放边界）；具体依赖由有界实证决定，其余可逆库由实施 Agent 在已确认约束内落地。数据库保留单独决策；依赖 DAG、运行拓扑及 package/file 结构依据下列边界设计，不再逐库专项。仍为 Proposed，不能宣称 T-DoD/工程 Ready。

### 核心选型反向审查：复用运行机制，不自研通用框架（2026-12-08，历史 Effect-first 研究候选）

用户要求特别重新审视核心。§12 初始候选低估了多源常驻同步、动态实例、取消、定时重评、背压和卸载/重启对异步资源管理的成本。减少依赖不是唯一目标；首选改为 DSH Cordis + Effect 运行时 + 纯 TS 领域 + 窄业务响应层，未确认/未锁定依赖。数据库独立决策，TypeScript/Rust/DSH 已确认方向不变。

**补充固定源码与事实：**
- Effect MIT 固定 [package.json](https://github.com/Effect-TS/effect/blob/fc8c54436e6cc7ceb7dfa7ff44de81100c2953c5/packages/effect/package.json) 声明 4.2.1（源码声明并非实际可安装版本证明）；[ManagedRuntime.ts](https://github.com/Effect-TS/effect/blob/fc8c54436e6cc7ceb7dfa7ff44de81100c2953c5/packages/effect/src/ManagedRuntime.ts#L325-L395) 有单独 layer/fiber scope、memo 与运行入口、dispose；[Queue.ts](https://github.com/Effect-TS/effect/blob/fc8c54436e6cc7ceb7dfa7ff44de81100c2953c5/packages/effect/src/Queue.ts#L482-L610) bounded/sliding/dropping，[Effect.ts](https://github.com/Effect-TS/effect/blob/fc8c54436e6cc7ceb7dfa7ff44de81100c2953c5/packages/effect/src/Effect.ts#L930-L1058) Promise bridge/AbortSignal 且取消不等于底层操作必然停止；[官方 Runtime](https://effect.website/docs/v4/runtime)、[Scope](https://effect.website/docs/v4/resource-management/scope)、[Queue](https://effect.website/docs/v4/concurrency/queue)。仅采纳已验证的稳定公开 API，不预设 v4/v3 或完整生态；不使用 Effect 自带 schema/cluster/ui/HTTP/SQL/持久 workflow 替换已确认 rc.2/C08/DSH。
- OpenCode [instance.ts](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/instance.ts#L176-L213)、[location-services.ts](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/location-services.ts#L117-L201) 体现 Layer、borrowed scope、invalidate 与真正关闭区分，不能把其工作目录语义照搬企业权限。Effect fiber 是协作式并发，不是 CPU 多线程或安全沙箱。
- [TanStack DB live queries](https://tanstack.com/db/latest/docs/guides/live-queries) 与 §7 固定 scheduler/D2 证明增量集合 join/filter/aggregate 可复用，当前文档有 [1.0 RC migration](https://tanstack.com/db/latest/docs/guides/migrate-to-1-0-rc)，不把移动文档或 RC API 当稳定依赖。先在获准只读投影验证其收益，不把全部事实、权限、时间风险或事件回放放入该库；[RxJS subscription](https://rxjs.dev/guide/subscription) 可组合流及释放，不提供业务持久提交。Effect Stream 已覆盖所需局部流处理时不默认双引入 RxJS。

**边界**：Protocol/SEM 纯 TS、SDK Promise/DTO、规则、状态判定、risk evaluator、geometry 均可独立调用和验证。Effect 仅进入受信应用编排/后台 runtime/infra adapter；内部用 typed effect 组织异步错误、资源、子任务、队列、调度、时间及取消，跨宿主/进程边界一次性转成已有 Result/Failure、Promise/AsyncIterable 或版本化 DTO，不暴露 Effect Context/Layer/Fiber。Cordis 创建并持有一个 WorkNerve runtime owner，DSH 服务通过窄适配端口注入 Layer；不是每个请求、用户或 session 创建整套 runtime，不同时由两框架独立回收同一资源。按来源实例/授权分区/任务建立 scoped resources，不能把 Scope 当 ACL。DSH unload 首先关闭 admission 和交付、持久撤销 fence（适用时），再 cancel/await 或有界 drain，最后 dispose；拒绝新调用、资源所有者明确、失败诊断，超时关闭走受控 executor kill/recovery。隔离进程/worker 与 DB 产品在运行拓扑/存储设计决定，Effect 不替代 OS 隔离、独立 CPU 执行或 durable commit。

**Reactive 三段**：① 可信提交与 durable journal，C08 负责事务、事件 ID、receipt/checkpoint/epoch、未知提交查证；② 运行机制用 Effect Scope/Queue/Stream/Schedule/Clock 等实现有界计算、唤醒、重试、取消、资源关闭，内存队列仅加速不承担可靠投递；③ WorkNerve 依赖索引与 PER evaluator 输入授权 basis，计算受影响集合、risk/attention/nextDue、CAS 提交；必要时将纯集合计算交 TanStack IVM 或未来 Rust。重复 dirty 可合并，正式 occurrence/receipt 不可滑动丢弃；满队列可设置 dirty/重读 journal，消费者超窗 invalidate+authorized resnapshot，不能伪造 live 事件。禁止数据库事务内等待网络、模型、复杂 graph；短事务 commit 不因外层 cancel 猜测回滚，先查 durable receipt；时钟到期需持久状态恢复而非依赖进程内 schedule。原 PER/CTX/ED 规则权威不变。

```mermaid
flowchart TD
 D[DSH Cordis owner] --> B[Host bridge / Promise facade]
 B --> M[WorkNerve Effect ManagedRuntime candidate]
 M --> O[Scoped synchronization / subscription / timer]
 O --> Q[Effect queue / stream / schedule / cancellation]
 O --> P[Pure TS domain rules and dependency evaluation]
 P --> J[Trusted transaction / durable change journal]
 J --> A[Authorized basis / recompute / CAS]
 A --> S[Authorized Context / Perception delivery]
 P -.optional pure projection.-> T[TanStack IVM / future Rust]
 D -.revoke and dispose.-> M
```

**最小对照实证（并入 H1–H4，不另建发布门槛）**：相同 C08/PER oracle 比较 A Cordis + explicit TS (AbortSignal, scoped owner, bounded queue)、B Cordis + Effect Runtime。固定一个 REQ-050 两来源、两个独立授权分区、一个同步任务、一个订阅、一个到期重评；模拟读取超时、queue full、撤权同时 commit、commit response 丢失、卸载+重载、取消不合作 executor。记录独立通过/失败、资源/进程/订阅回收、错误类型及取消可追溯、宿主延迟、CPU/RSS、编译/安装闭包、依赖规模、业务与 runtime code complexity（不以 LOC 独断）。B 通过原正确性/隔离/发布条件且实质减少自研生命周期/并发复杂度则正式确认；若实际 DSH/Node/npm 无兼容、安全生命周期无法闭合或维护成本无收益，退回 A，不改协议/纯域/SDK，不建立并行生产实现。TanStack 单独小型纯投影对照，先证 empty membership/old+new edges/删除/撤权/基线、正确性、端到端 CPU/内存收益及稳定可维护接口，未证则不用。不得以取消成功代替 fence 或 durable recovery。本轮仅源代码/官方文档审查，未运行上述实验、未验证准确发布版本及完整依赖许可；实证属既有授权流程，尚未执行或新增任务。TD-02/03/04/07 获补充，整体 T-DoD 未完成。

## 13. 软件结构联合收敛（SW-02/03/04/05，Accepted direction / detailed design Open，2026-12-08）

用户审阅 §13.6 两套详细架构图和调用链后回复“这个没有问题”，确认采用 **方案 B：纵向领域模块化 + 共享核心与运行机制 + 独立契约及开放能力 + DSH 原生装配**。本节以 B 为现行软件组织方向；A 横向 core/runtime 分包候选退出首选，历史完整证据见 [横向 A 与纵向 B 的完整对照、原 A 的文件树和图](https://github.com/LordVenatagon/dsh-worknerve/blob/fd55af15efbd8be408dc892982ecbad429280442/docs/research/SOFTWARE-ARCHITECTURE.md#6-横向分层与纵向领域模块化的对照方案-abproposed)。保留原运行拓扑、纵向调用与安全边界，具体进程/数据库/Effect/TanStack 及版本仍依 §12 H1–H5 和后续设计决定。用户确认不代表 Theory Complete、Task Ready 或新工程授权。

承接 §11 总体架构与 §12 技术栈修订，目标 TD-02/03/04/07；以 GOV-002、产品路线、C08/PER/CTX/T05/T06、原 Atlas/rc.2/FR/P2/EP 为约束。包名和局部文件名为候选，按真实需要创建，不提前建设后续领域或重写在途工程。方案 B 的独立权威、图、文件结构及 import 约束如下。

### 1. 纵向领域模块化、软件包及依赖（Accepted direction）

**B：纵向领域模块化（用户确认方向）。** 一个内部可信 worknerve package 容纳领域、共享核心、应用能力、runtime primitives、infrastructure 和唯一 composition root，保留外部 contracts/SDK/executor/presentation/DSH package 物理边界。每领域内部 Domain/Application/Ports/Tests 内聚；纯 Domain 仍禁止 Effect/DSH/React/IO。Shared Runtime 只负责通用执行机制，不拥有业务权威。Authorization 与 Data/Transaction 归共享核心；Transaction 是 Data Kernel 的通用原子提交机制，非第二事实所有者。数据库实现待选，事务协调与 fence 仍同线性化边界。

```mermaid
flowchart TD
 subgraph HOST[DSH Host]
 AG[Agent Runtime]
 CV[Conversation]
 CO[Cordis plugin host]
 end
 subgraph HP[dsh-plugin]
 G[Gateway / caller and delivery guard]
 HB[Agent bridge / host adapter]
 SL[UI slots]
 LC[Composition / lifecycle]
 end
 subgraph UI[presentation]
 AT[Atlas / Observation Engine]
 TASK[Task Workspace - later]
 CHAT[Conversation UI / professional modules]
 ST[Authorized External Store]
 end
 subgraph W[worknerve - trusted business package]
 CAP[Open Capability Layer / trusted registry / authorized invoke / subscription / locator / contribution]
 subgraph DOM[Business domains - each Domain / Application / Ports / Tests]
 IN[Integration / assets / instances]
 AD[Adapter / collection / mapping / commit]
 CT[Context / query / relations / evidence]
 PE[Perception / relevance / impact / attention]
 BI[Agent Binding / scope / attribution]
 EV[Evolution / feedback / review]
 FU[System Knowledge / Task Planning / Workflow Control / Action and Verification - later]
 end
 subgraph K[Shared kernels]
 CA[Data Kernel / canonical identity / facts / relations / evidence]
 AU[Authorization / policy / scope / fence]
 RE[Reactive Kernel / dependency index / dirty / basis]
 TX[Transaction / atomic commit / journal / recovery]
 end
 EF[Shared Runtime / Effect Scope / Layer / Fiber / Queue / Stream / Schedule]
 IF[Infrastructure / persistence driver / Worker / transport / credentials / diagnostics]
 ROOT[Single internal composition root]
 end
 P[contracts / Canonical Protocol / Capability DTO / Adapter Wire]
 SDK[Adapter SDK]
 EX[Controlled Adapter Executor]
 EXT[Public / enterprise Adapter artifacts]
 HOST <--> HP
 HP <--> UI
 HP <--> CAP
 UI <--> CAP
 CAP --> DOM
 CAP --> AU
 DOM <--> K
 DOM --> EF
 K --> EF
 TX --> IF
 CA --> TX
 AU --> TX
 RE --> TX
 ROOT -.compose.-> CAP
 ROOT -.compose.-> DOM
 ROOT -.compose.-> K
 ROOT -.compose.-> EF
 ROOT -.compose.-> IF
 W --> P
 SDK --> P
 EX --> SDK
 EXT --> SDK
 AD <-->|controlled IPC| EX
 EX --> EXT
```

以上为运行职责图，箭头非源码 import；客户端通过宿主 gateway 访问 capability，不直接 import 后台 worknerve；Presentation 的注册/渲染在客户端，可信 capability 的声明/授权/订阅/消费在服务端，不能退化为 DTO 或通用 service locator。开放模块只能调用声明的最小操作；不把运行时容器、全部业务数据或内部 journal 暴露给外部。

```text
packages/
  worknerve/src/
    domains/
      integration/
      adapter/
      context/
      perception/
      binding/
      evolution/
    kernels/
      data/
      authorization/
      reactive/
      transaction/       # part of Data Kernel mechanism, not competing fact store
    capabilities/
    runtime/             # generic Effect runtime primitives
    infrastructure/      # trusted concrete adapters
    composition/         # single root; package public facade
  contracts/
  adapter-sdk/
  adapter-executor/
  public-adapters/<actual platform>/
  presentation/
  dsh-plugin/
```

以 Perception 为例（仅示意局部文件名）：domain/{relevance,signal,impact,attention}.ts；application/{evaluate,acknowledge,update-profile}.ts；ports/{observation-store,authorized-context}.ts；tests/；index.ts。Domain owns pure rules; Application owns use case and orchestration; Ports owns necessary interfaces; actual storage adapter is under infrastructure (or domain-private adapter if needed, not another authority); tests include local pure tests and independent integration oracle remains root tests. 不要求每域机械创建全部目录，未来领域只有实际授权建设时才新增。

**B 的严格代码依赖与防回退条件。** 物理 package DAG：dsh-plugin→worknerve/presentation/contracts；worknerve→contracts/adapter-sdk；presentation→contracts；adapter-sdk→contracts；adapter-executor→adapter-sdk/contracts；public-adapters→adapter-sdk。内部依赖示意（每个箭头允许方向，不是强制调用）：

```mermaid
flowchart TD
 H[dsh-plugin backend] --> F[worknerve public facade / composition]
 F --> C[Capability facade]
 F --> I[Infrastructure implementations]
 F --> R[Shared runtime implementation]
 F --> A[Domain application services]
 C --> A
 C --> KP[Kernel public ports]
 A --> D[Same-domain pure model and ports]
 A --> KP
 A --> R
 I --> D
 I --> KP
 I --> R
 KP --> KM[Pure kernel model and contracts]
 D --> KM
 D --> P[contracts]
 KM --> P
 R --> EP[Effect / Node primitives]
```

runtime/ 不 import 领域应用、仓储、capabilities 或 composition；infra 实现依赖纯领域/核心 ports，应用不 import infra 实现。若某 port 需要异步返回，使用框架中立 Result/Promise/AsyncIterable 或纯类型，应用内 Effect bridge；不强制所有领域业务端口都定义为 Effect。Context 与 Perception 的交互经 Context authorized read port，Context 不 import Perception；同理 Binding 通过证据/关系端口，Evolution 通过 approved operation ports/组合层，不制造循环。跨领域只允许其明确公开 index/ports，不引用 private implementation；需要反向协作时抽窄 port/由 composition 注入。依赖约束须通过静态 lint/import 图与纯 domain 编译/测试入口实证，目录自身不等于边界。根 facade 不导出内部 scope、transaction、service container；SDK/client 不能导入 worknerve。若后续出现独立发布、实际信任隔离或资源运行需求再按证据拆包，不为每领域建独立服务。

**同业务链对照（合成 REQ-050，原契约不变）。** 部署失败事实经 C08 原子提交→授权 Context→Reactive dirty→Perception 评估→原子 observation/receipt/cursor→授权投影→Atlas/会话。A：runtime/adapter→core/adapter→runtime/data→runtime/context→runtime/reactive→runtime/perception→core/perception→runtime/data→runtime/capabilities→presentation。B：domains/adapter/application→同域 domain→kernels/transaction（injected store/fence）→domains/context/application→kernels/reactive→domains/perception/application→同域 domain→kernels/transaction→capabilities→presentation。两方案都需要完全相同的持久提交、基线、撤权及失败恢复；任何时点都不允许直接读取原始 Adapter cache 或让前端决定风险。差异只在规则和应用编排是否按领域邻近、通用运行机制是否与业务所有权分离。新增风险规则 A 需跨 core/runtime 管理，B 通常集中于 perception 域；修改共同授权/事务/协议仍需要跨域契约审查，不因 B 而自动独立。

采用 B 的理由：领域所有权清晰、便于按模块维护，保留实际必要的物理包与进程隔离。不是说 A 不可行或 B 更快；若静态边界无法落地或有独立发布/信任边界的实证，可按 GOV-002/ADR 局部拆包。B 的事务、授权、领域权威和运行机制保持分离；不将 shared runtime 变成所有业务应用服务的汇聚处。历史 A/B 对照见上述固定提交，不重复维护两套现行文件树。

### 1.1 物理边界及协议源约束

采用 pnpm workspace；contracts 按 canonical、capability DTO、adapter wire 子路径隔离，不暴露内部授权 handle/凭据/DB。Canonical Schema 唯一现行源继续 reference/S1-RC02-05/schemas/protocol.json，构建时生成或打包精确版本，不创建可独立编辑的竞争 schema；Ajv 在可信校验边界。Adapter SDK 只用必要 canonical/adapter DTO，客户端只用获准 capability DTO；客户端不得导入 worknerve 或 dsh-plugin/backend。后端只使用 worknerve 公开 facade 和宿主接口，执行器不导入 worknerve；public-adapters 依 SDK 独立制品发布。源码路径与包发布/部署边界不同，外部制品与受信 IPC 按 ED06。Rust 按实际计算需求新增可信实现，未采用不建空 crate。未来领域按实际需要新增，不机械建立空包。原 A 中各域纯规则和运行职责、完整架构图及文件细节保留于固定历史提交，B 以同域内 Domain/Application/Ports 和共享 kernels/runtime/infrastructure 承接，不取消原职责。

### 2. 首选运行拓扑与资源责任

历史首选（Phase III J02-G 提议改为 DSH 管理独立可信进程优先验证，尚待确认；以下保留原候选与备选细节）：从 DSH 后端进程内单个可信 WorkNerve runtime 开始，Cordis 持有 runtime owner；Effect ManagedRuntime 候选管理内部任务/资源/Layer，而非双容器平行管理。浏览器客户端独立；CPU 重负载用有界可信 worker；经批准 Adapter 在独立受控子进程执行（OS 安全隔离仍需 ED06 实测）。DB 产品与驱动留单独决策；不得让同步数据库/大计算长时间占用宿主事件循环。若实际 H1/H3/H5 表明宿主资源干扰不可接受，或事务驱动需要独立线程/进程，则将**完整可信控制+事务协调所有者**迁至专属 worker/本地受信进程，保持 Promise/DTO 门面与相同业务契约；不随意把 fence 和事务拆成两个无共同线性化边界的服务。迁移前必须证明撤权顺序、可信 IPC、重启恢复及资源上限；不是无代价切换。

```mermaid
flowchart TD
 subgraph UI[DSH browser]
 V[React presentation / Atlas / conversation]
 end
 subgraph HOST[DSH trusted backend process - default]
 G[Native Gateway / agent delivery guard]
 O[Cordis WorkNerve owner]
 M[Single Effect runtime candidate]
 A[Application services]
 F[Authorization + atomic commit coordinator]
 J[Owned durable transaction store - DB TBD]
 O --> M
 G --> A
 M --> A
 A --> F
 F --> J
 end
 V <-->|authorized snapshot / delta / command| G
 A --> W[Trusted bounded compute worker - optional]
 A --> X[Controlled adapter executor process]
 X -->|approved operation request / result| B[Trusted ReadPort / credential broker]
 B --> A
 B --> S[Authorized source]
 X --> P[Approved immutable Adapter artifact]
 A --> D[DSH host execution/evidence bridge]
 D --> G
```

图为运行时路径，不是 import 图；ReadPort/Broker 在受信 runtime 边界内，真正外部 I/O 仅获准操作。可信 worker 仅接收授权范围内、有 basis/fence、预算的不可变批量计算；返回结果必须在 owner 再检查，不能写权威数据库或自签 scope。Adapter 子进程无法用普通进程/worker/Node permission 宣称沙箱；没有真实 OS/宿主隔离证据仅按 ED06 信任策略允许已审代码，不可信路径 blocked。无全局 always-on 产品承诺：关闭 UI 不停止后台，宿主停止则默认停止。source/profile/partition instance 之间资源隔离，复用共享不可变制品，不能共享 cursor/可变授权缓存。scope 是生命周期而非 ACL。

启动：composition → 验证配置/锁定制品 → 恢复事务/guard/epoch/generation/receipt → 检查真实身份权限 → 恢复各 source scheduler / perception cursor / due queue → 开放授权 facade；源失败局部降级，其余独立继续。停止：停止新 admission、阻断旧 scope/交付 → 停止来源调度和订阅 → cancel/等待或有界 drain → 未合作 executor 受控终止并核实 commit receipt → flush 必需持久状态 → dispose Effect scope → Cordis 解除剩余注册；状态机及实测超时留详细设计。宿主已知撤权首先立即堵住本地 delivery/admission；可信 fence 更新与 commit 在同线性化协调下竞争；成功撤权仅在必要持久更新已证后确认，失败保持 fail closed；迁移进程时不能声称异步消息传递本身使远端立即撤权。实际获准数据以 CTX/C08 判断，不能用 Effect cancellation 代替权限或确认事务结果。

### 4. 实际纵向调用与开放边界

```mermaid
sequenceDiagram
 participant S as Source
 participant X as Adapter executor
 participant R as Runtime
 participant A as Authorization / transaction owner
 participant C as Authorized Context
 participant P as Perception
 participant U as UI / Agent facade
 R->>A: Authorize run and mint current fence
 R->>X: Approved read/mapping unit
 X->>R: Approved operation via ReadPort
 R->>S: Brokered read
 S-->>R: Observation
 R-->>X: Allowed observation
 X-->>R: Mapping candidates
 R->>A: Validate and commit unit with fence
 A-->>R: Durable receipt + change
 R->>C: Wakeup / read authorized journal
 C->>P: Authorized basis + affected dependencies
 P->>A: CAS observation / receipt / cursor
 A-->>P: Committed result
 U->>C: Read or subscribe with verified caller
 C-->>U: Authorized view / delta
 Note over U,C: Agent destination check is separate from local UI
```

公开接口仅提供 CTX/PER 已确认 query/resolve/traverse/evidence/subscribe、binding、feedback 及明确查看 receipt；并沿 §9 提供授权 Presentation/Locator 注册与渲染能力候选。外部调用传 DTO/Result/AsyncIterable；可信入口核实身份和目的地并创建内部 scope，不能让模块从 JSON 自报权限。模块注册 UI 贡献不授予业务数据读取，专业模块不需要经过 Atlas；Agent 模型获得的 tool output 独立最小化及目的地判定，UI live data 不写入未知保留的会话历史。当前不暴露任意 SQL、原始 journal、通用 execute 或动态代码注册。后续关联新领域、操作/审批及 workflow 需新增相应领域契约并审查，非此次工程授权。

### 5. 既有工程复用、验证与未决

已核对基准仓库 tree 与 [ADR0001](../adr/0001-sim03-production-stack.md)：现有 src/sim03/runtime.ts 含 node:sqlite DatabaseSync、AdapterRuntime/Sim03Runtime；connector.ts 管 HTTP 及源类型、adapter.ts 有 mapSource/snapshot/Ajv；src/sim04/runtime.ts 直接复用 sim03 runtime/connector，rules.ts 持异构企业映射。现有测试 oracle 独立保留，已验收切片与在途任务不重写或移动。可审计复用 connector/mapping/schema 验证、事务和回归数据，逐项检查正式 C08/SEM/PER/CTX 的差异，不能把现有模拟结构当生产最终架构。上述候选目录未创建；原 A 的逻辑 DAG 已执行拓扑验证，B 的物理包与内部依赖仍须落实实际静态检查，未执行代码或宿主实验。

未决：Effect A/B H1–H4 对照（§12），真实 DSH client/build/peer 兼容、业务权限送达与隔离，数据库单独选型（驱动、事务、迁移、日志、恢复），本地运行拓扑性能 H3/H5。若 Effect 不满足条件，只更改 runtime 实现与组合层，不改纯 core/SDK/DTO；若 TanStack 未证收益则不引入。TD-02 有包/依赖/责任证据，TD-03/04 部分接口和运行时序，TD-05/06 后续以现有 oracle/反例补细节，TD-07 领域优先软件组织方向已确认，仍需收敛数据库、关键接口及实证分支，TD-08 待详细设计及最终交接；不宣称理论完成、工程 Ready 或改变授权。下一轮集中完成数据库选型、核心类型/端口、实际提交/授权/感知调用链及失败恢复；局部可逆文件名由 Codex 实施。

### 6. DD01–09 联合结构复审与可执行依赖约束（Proposed refinement，2026-12-09）

基准 [0c513d6](https://github.com/LordVenatagon/dsh-worknerve/commit/0c513d6181eb3c26658cb3a3d915e28f090fbb42)，重新读 GOV-002/003、§13–22 与实际 main tree、package.json、tsconfig.json、src/sim03/04 五个源码。TD02/03/07/08 部分证据。§13 B 的已确认方向保留；本节补充在 DD01–09 细化之后暴露的端口所有权、编译边界及可执行依赖规则，不替代领域权威、冻结协议/Atlas、FR/P2/EP 或当前授权。用户要求继续不等于确认本节新增重大具体设计。

#### 6.1 零基反向审查及物理边界

GOV-003 比较传统横向层（业务规则分散）、按域独立服务（本地资源及跨服务原子性/撤权/恢复成本）、一切插件化（权威分散、运行和安全边界难以验证）、已确认 B（纵向领域内聚+窄物理包）。当前已确认 Connected Perception 目标及单企业本地优先场景下 B 仍首选；并非否认其他架构可行，不以现有模拟代码或改动量为理由。未来真实独立发布、安全隔离、资源或不同宿主需求出现时再按 GOV-003 复审。保持 §13 文件树：worknerve 内四个 kernels（data/transaction/authorization/reactive）、六个 domains（adapter/context/perception/binding/integration/evolution）、capabilities/runtime/infrastructure/composition；contracts、adapter-sdk、adapter-executor、public-adapters/<platform>、presentation、dsh-plugin 分物理边界。public-adapters 是若干实际平台工程集合，不是强制单一包。Data/Transaction 共享可信原子提交，Integration/Evolution 分所有权不拆服务，Atlas 留在 presentation/feature，不另建业务内核，产品 Skill 归 dsh-plugin native provider + 原领域 owner，不新建 Skill engine。未来系统资源、任务工作台、专业 Fork 等不预建空模块。逻辑领域、代码目录、npm 包、进程及信任边界独立决策。

物理源码 DAG 的细化（箭头为 import，宿主入口及第三方依赖另列，不是运行拓扑）：

```mermaid
flowchart TD
 B[dsh-plugin backend] --> W[worknerve public facade]
 U[dsh-plugin client] --> P[presentation]
 B --> C[contracts]
 U --> C
 W --> C
 W --> S[adapter-sdk]
 P --> C
 E[adapter-executor] --> S
 E --> C
 A[public adapter artifact] --> S
 S --> C
```

worknerve→SDK 仅契约/可信可复用纯能力，不能把企业 artifact import 到可信进程；dsh-plugin client 与 backend 独立 entry、构建目标及可达依赖图，禁止 client bundle 经 barrel/type alias/dynamic import 引入 backend 或 Node secrets/storage。DSH host 真实模块仅 dsh-plugin 适配层导入；worknerve 通过 host ports 接收真实宿主身份/事件/交付能力。外部 Adapter 依 SDK 精确版本，contracts canonical 唯一 Schema 仍 §13/1.1 原件，不复制成另一权威；不将内部 VerifiedReadScope、fence、transaction handle、秘密或 domain repository 导出。浏览器与 SDK 仅消费所需子路径，DTO 不等于授权。


##### Phase III J02 总体架构反向收敛（2026-12-09；Proposed / 待用户确认）

基准 `d0883c8e270be7ef6220f7c04fec07e813d98eaf`；复核 GOV-002/003、产品路线、§1/4/12/13、DD01–09 与 J01 合流记录。目标 TD02/03/04/07。重新以业务认知的持续维护、可信事实、最小授权、个人感知、人/Agent 消费及核实演进六项能力反推目标结构，而非按现有代码或 DD 数量划分服务。比较横向层、独立领域服务、全插件化、纵向领域模块化单体：仍推荐已确认 B。领域所有权独立，物理部署不按领域拆分；共享短事务和权限线性化避免分布式一致性成本，外部 Adapter 单独扩展。当前仅 Connected Perception；后续第一大版本系统知识/任务/执行按真实能力增加 owner，不预建通用工作流、知识平台或空模块。

| 决策 | 推荐目标（候选细化，不自动生效） | 不可省略的行为 / 反例 |
| --- | --- | --- |
| J02-A 六领域 | Integration（已批准制品/实例/生命周期），Adapter（采集、映射执行、checkpoint/coverage），Context（授权事实/关系/证据读取），Perception（个人策略、影响、观察、交付意图），Binding（业务范围/会话归因），Evolution（反馈 case/核实/修正协调）保持各自 owner；同一个 worknerve 可信 package。Integration/Evolution 可共享同一工程责任组，不合并其审批与事实修复状态。 | 安装成功不能关闭修复；Agent 成功不改企业事实；Context 不拥有业务事实；关闭 Atlas 不影响获准后台。 |
| J02-B Data/Transaction | Data 是事实、稳定身份、关系、证据、正式 occurrence owner；Transaction 作为其共享可信提交机制而非独立业务内核/服务/通用事务框架。目录可保留 kernels/transaction 作为内部机制；只实现当前 fence/basis CAS、类型化静态原子组、receipt/journal 与故障恢复；其他 owner 仍拥有自己的合法记录。 | 不给普通 application SQL/DB handle/任意回调权限；不得事实先写、checkpoint 后异步补；重复 attempt/digest 正确核实回执；不允许 fence 与提交分裂。 |
| J02-C Authorization | 独立薄授权内核，保留可信 identity/proof、grant/policy、scope、fence/guard 协调及分边界 PEP；与 Data/Transaction 同一可信线性化 owner，非全功能 IAM。 | 源 ACL、获准制品、采集、读取、模型交付按适用条件判定，不将任一层许可视为全权；UI-only 与模型 history 不混；已知撤权立即关闭本地 admission/delivery。 |
| J02-D Reactive | 保留有界可靠变化协调机制，而非通用业务响应式计算图框架：提交日志 + 依赖/dirty generation + 有界调度/due + 受信提交重验。Context/Perception 各拥有 evaluator、结果及消费进度，静态装配已知 evaluator。初始允许精确性较低的保守失效（仍须正确、有界、不泄漏），按 H5 证据增量优化；不预建动态 DAG DSL、任意事件工作流、通用 materialized view 引擎。 | durable journal/义务不丢；wake 可合并而 occurrence 不吞；空查询负依赖/授权/知识/时间变化仍能使受影响结果失效；增量与独立全量 oracle 等价；输出不可无条件自激。 |
| J02-E Runtime | 原候选为原生优先；本轮 §12 现行技术基线修订推荐 Effect 4 稳定核心优先验证，Promise/AbortSignal 为公共边界及原生对照，不要求纯领域/SDK 绑定 Effect 类型，不自研同类框架；TanStack DB 仅获准可重建纯集合计算。两者按 H3/H5 实证，修订待确认。 | 取消不是撤权或提交失败证明；外部调用不占用短事务；重启不丢消费义务；宿主停止、卸载、在途任务有明确退出；局部库替换不得改 C08/CTX/PER。 |
| J02-F Capability/Host | 静态类型化业务门面、受信宿主入口及当前授权复查；不建动态 service locator、全能 event bus、第二 RPC/Agent 框架或通用插件市场。DSH-native 深度融合只在 host adapter/装配层，Atlas 与专业空间只消费合法 DTO/命令/locator。 | 客户端/SDK 无 DB、内部授权 handle、私有 journal；未知宿主能力不能假定真实 caller、实际目的地或 delivery receipt；Agent 与 UI 各自独立授权。 |
| J02-G 运行拓扑 | 将 DD01 的 DSH 管理独立可信业务进程提升为首选验证候选（相对 §13.2 历史进程内首选），单一业务 composition root 和单一事务协调所有者；DSH plugin 管 supervisor/native bridge，不成为第二个业务容器。进程内为备选，仅在实际宿主/资源/安全满足时选择。最终选择依 H1/H2/H3/H5。 | UI 关闭不停止已获准后台；子进程退出/旧连接/宿主重载 fail closed；同一数据目录不得同时有两活跃业务 owner；宿主已知撤权立即断本地交付，业务进程持久 fence 与提交同序，确认前不声称全局撤权完成。进程隔离不等于恶意代码沙箱。 |

```mermaid
flowchart TD
 subgraph HOST[DSH host]
  GW[Native caller and delivery gateway]
  SUP[Plugin supervisor and native bridge]
  AG[Native Agent / Session / Jobs]
 end
 subgraph CLIENT[Presentation]
  UI[Atlas and professional spaces]
 end
 subgraph CORE[One trusted WorkNerve business runtime]
  CAP[Typed capability facade / authorized composition]
  IN[Integration]
  AD[Adapter]
  CT[Context]
  PE[Perception]
  BI[Binding]
  EV[Evolution]
  AUTH[Authorization / fence / knowledge guard coordination]
  DATA[Data / owned repositories / one short transaction coordinator]
  RE[Reactive change / dirty / due coordination]
  R[Bounded runtime primitives]
  DB[(SQLite candidate)]
  CAP --> CT
  CAP --> PE
  CAP --> BI
  CAP --> IN
  CAP --> EV
  IN --> AD
  AD --> DATA
  CT --> DATA
  CT --> PE
  BI --> DATA
  PE --> DATA
  EV --> IN
  EV --> AUTH
  AUTH --> DATA
  DATA --> DB
  DATA --> RE
  RE --> PE
  RE --> CT
  R -. lifecycle / bounded execution .-> AD
  R -. lifecycle / bounded execution .-> RE
 end
 subgraph EX[Separate controlled Adapter execution]
  X[Executor / exact artifact / narrow SDK]
 end
 UI <-->|authorized view and command| GW
 AG <-->|native evidence and permitted delivery| GW
 SUP -->|manage lifecycle / private authenticated transport| CAP
 GW <-->|verified caller / actual destination / receipts| CAP
 AD <-->|controlled request and result| X
 AD -->|trusted broker / approved source operation| SRC[Enterprise source]
```

图表示运行协作与所有权（Context→Perception 是授权读取流，不是 Context import Perception），非源码依赖图；无新增物理服务。Host 的受信启动/连接身份、实例代次、消息界限、资源限制和退出回收必须实证。进程内备选不需要重新定义业务契约，仍需证明 Agent 持续输出下性能、事务/撤权及资源隔离；专属 worker 只作为可证可信计算或整体 owner 替代候选，不能随意拆 DB writer。未证真实隔离的生成 Adapter 路径不得启用，#10 原独立环境与 SDK 冻结不变。

**源码依赖收敛**：继续以 §13.6.1–3 既有物理与内部 DAG 为准。逻辑调用不等于 import：Context 基础读→Perception evaluator 输入，capabilities 组合二者已提交获准结果；Evolution 通过窄 owner command/receipt 协作；Transaction 不 import domain；Reactive 不 import evaluator；DSH plugin backend 只 import contracts/公开 facade（进程内备选另使用受信启动入口），独立进程启动入口由 worknerve 自己拥有；客户端只依 presentation/contracts。包 exports 与 CI 依赖检查不是运行时安全边界。J02 手写分类图 20 节点/39 边 DFS 无环仅为静态候选结构检查（实际源码、barrel/alias/bundle/动态加载尚待 M1 验证）。业务核心不预建多渲染器或通用插件；Atlas 可通过 synthetic authorized view 与内核并行，最终 J03 核定同一基准、撤权、定位及回执。

**源码复核与适用边界**：本轮实际复读 §1 固定 [Actual Budget mutators](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/mutators.ts#L42-L125)（blob 6528149a570a845f7c6e5273aacc37bb3026dd72）串行 mutator 与 drain；[Backstage ServiceRegistry](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-app-api/src/wiring/ServiceRegistry.ts) root/plugin service factories（blob ca581acc74665230043caac660a7c69e16454402）；[VSCode extensionHostKind](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/services/extensions/common/extensionHostKind.ts) local process/worker/remote（blob 9557a9d8ad7be93f8b85432d7c7e1f82aee21a22）；[DSH Scope](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/scope/src/index.ts) 路由身份与 parent cycle check（blob ef64440ac4c4aa579cc95898a467a91ff76bc4c3）。新增 [Home Assistant update coordinator](https://github.com/home-assistant/core/blob/5659b365632c2dcce69ae6465aa7f988c10fd0ef/homeassistant/helpers/update_coordinator.py#L498-L678)（blob 22f11735b3c15f7503e7597863785b7496f72059）refresh/cancel/finally/listener 与 success 状态机制；[取消导致订阅未通知的实际问题](https://github.com/home-assistant/core/issues/184529) 说明必须把失败/取消/状态变化通知纳入反例，不复制内存 refresh 机制为可靠业务日志。[SQLite isolation](https://sqlite.org/isolation.html) 和 [WAL](https://www.sqlite.org/wal.html) 支持单 writer 与 snapshot 读的结构理由，不证明特定驱动/目标性能。复用成熟机制而非引入上述整套框架；未安装依赖、复制代码或执行 benchmark，实际依赖许可、供应链、目标环境需独立准入。

**J02 退出边界**：建议确认 A–G 的结构方向（G 为验证优先级而非最终部署批准），不改变 C08/rc.2/PER/CTX/FR/P2/EP、原理论退出、任务授权。J03 必须把唯一可信控制/guard、静态原子组、ReadUnitKey、basis/dirty/journal、组合视图、回执及有限门槛契约落到 XCON01–30 实际调用；J04 将 H1–5 映射新骨架候选与合流而非恢复 #17–20/#24–26；J05 复核独立验证和 TD 项。J01 历史图表/领域全量逐项核验尚开放，未运行真实 DSH/Windows/DB/浏览器、图渲染或独立 Agent，不标记 Theory Complete 或 Task Ready。

#### 6.2 联合内部 DAG：运行时双向协作不是源码循环

从 DD01–09 的接口/目录反查，至少三处需显式约束：
- Data/Authorization 与 Transaction：DD01 的 commitObservation/commitCorrection 示例若让共享 transaction 直接 import perception/evolution 的 domain/application，就会形成 kernel→domain→kernel。建议保留通用短事务/线性化/fence/receipt 机制；具体 read unit、observation、correction 的业务命令及校验属于其原 owner，窄事务端口放消费者/命令所有者，可信 infrastructure/composition 绑定具体事务实现。跨域原子组以已声明、类型化、受信组合实现，复用同一 owner、连接与 CAS，不让任意调用方提交 SQL 或动态 handler，也不要求各领域各自 commit。共享 transaction 不 import 高层 use case；其低层原子能力与当前 control fence 的最小记录/契约归 kernel model/ports，授权策略应用服务不被事务执行器反向导入。DD01 接口示例表达行为，不应当成单个 kernel 必须拥有全部 domain types 的固定 ABI。真实 fence 与事务同一线性化要求保持，跨进程需原验证。
- Context/Perception/Reactive：Context 提供授权事实、关系、证据及基础查询；Perception 通过其消费者 owned authorized read port 读取 Context，不要求 Context import Perception。若 UI/Agent 需要综合 DTO，在可信 capabilities/owner composition 对一致 basis 进行联合读取或合法 projection；Perception 结果写回其专属 owner/journal，Reactive 只接收 typed invalidation/注册 evaluator，不 import 业务领域。禁止 Context→Perception→Context 以及通用事件 listener 内隐写入另一个权威。不是强制所有 context DTO 只含基础事实，原 CTX/PER 已确认消费契约仍有效；综合输出必须满足授权/新旧基准一致性，未可证时 invalidation/unknown，不强行拼装。
- Integration/Adapter/Evolution 与 Binding/Host：Integration 拥有安装制品/实例 lifecycle，Adapter 读取获准 active artifact/generation 并执行采集，Evolution 通过 approved operation ports 触发修正候选、验证、精确批准及升级，不直接改 Adapter checkpoint、Integration lifecycle 或 Perception profile。Binding 通过 trusted host ports 获取 DSH session/activity，不 import dsh-plugin；反馈与个人偏好分别路由其 owner。消费者定义最小所需端口，provider 的公开行为仍归 provider；composition 注入实现而非另造通用业务总线/协议。type-only import 亦须检查跨域方向，不靠 barrel 文件隐藏循环。跨领域若需复用共享纯 value type，引用真实 owner 的窄叶级 contract，只有确属共同语义才抽取至 kernel model/contracts，禁止随意建 common/utils 垃圾桶。

```mermaid
flowchart TD
 ROOT[composition] --> CAP[capabilities]
 ROOT --> KA[kernel application]
 ROOT --> DA[domain application]
 ROOT --> INF[infrastructure implementations]
 ROOT --> RI[runtime implementations]
 CAP --> DA
 CAP --> KP[kernel ports]
 CAP --> C[contracts]
 DA --> DP[domain ports]
 DA --> DM[domain model]
 DA --> KP
 DA --> RP[runtime ports]
 KA --> KP
 KA --> KM[kernel model]
 KA --> RP
 INF --> DP
 INF --> KP
 INF --> RP
 RI --> RP
 DP --> DM
 DP --> KP
 DP --> C
 DM --> KM
 DM --> C
 KP --> KM
 KM --> C
```

该 DAG 按类别是允许方向而非每节点必依赖全部节点；同域内部仍禁止文件循环，kernel model/ports 也要满足叶级依赖（相互引用共同值类型应从实际 owner 共享纯模型，不以图省略循环）。composition 是装配入口，不持业务规则或第二套流程状态。runtime ports 是共享时钟、任务、队列、取消等框架中立接缝；Effect 等具体机制在 runtime implementation，应用可按 §12/13 真实证据使用 Effect bridge，纯 domain 不接触 Effect/IO/DSH/React。基础设施可依赖外部 driver/SDK 与必要可信纯模型，不能 import application/composition；上层调用依赖接口，不依赖具体实现。§13 原内部图为原则级，本图明确端口、实现与组合层，不取消原原则。两个候选类别 DAG 已用 JS DFS 拓扑检查（8 个物理角色、12 个内部类别，无环）；这是手写候选图的静态检查，不是扫描未来生产源码，更不证明实际构建/运行或安全。

##### 6.2.1 三处结构风险的具体软件实现（Accepted direction，2026-12-09）

基准 [cf45711](https://github.com/LordVenatagon/dsh-worknerve/commit/cf457117f12df02cb8ff21ad364a12703523c475)。用户要求明确如何解决三处关键结构风险，随后明确回复“可以”，确认 A/B/C 三种结构解决方向；实际端口、事务/依赖实现及工程验证仍开放，不授予工程权限。本节细化 §6.2 的内部装配方式，复用 DD01–08/C08/PER/CTX/ED07，依据 §1 已审 Actual Budget 领域 handler/mutators、Backstage 服务依赖装配、§7/16 响应式依赖机制。不是新的公有协议、业务语义或工程授权。以下 TypeScript 名称仅示意私有端口；实际类型沿各 owner 现有契约，不重复定义。

**A. 事务内容与事务机制分离。** 采用领域事务端口 + 唯一可信事务协调器 + 静态装配的具体原子操作组。领域 application 拥有业务命令及校验；消费者只接受其有权执行的窄端口。原 DD01 TrustedTransactionPort 的 commitReadUnit/commitObservation/commitCorrection 是行为清单，不要求通用 kernel import 全部领域类型。具体端口分别归 adapter/perception/evolution（纠偏协调调用原事实 owner，非赋予直接写权限）；Data/Authorization 继续拥有自己的合法 mutation。共享 transaction 仅理解低层 admission、共同线性化与当前 fence、basis/CAS、原子事务、receipt、journal、恢复，不认识部署、风险、企业知识等业务语义。

```ts
// domains/perception/ports/commit.ts (private)
interface PerceptionCommitPort {
  commitObservation(update: VerifiedObservationUpdate):
    Promise<Result<ObservationReceipt>>;
}
// Composition binds one implementation of the port to the same
// trusted transaction owner used by all other domain commits.
// No DB handle / raw SQL / arbitrary transaction callback is exported.
```

可信 infrastructure 中每类端口的适配实现，以静态已声明的原子操作组执行各 owner 的窄 repository mutation；不得让普通领域应用任意写其他领域表。Adapter 合法 read unit 原子写入事实、证据、事件、checkpoint、覆盖、必要 invalidation、receipt 和 journal；Perception 原子写自身 observation/episode、receipt/intent/cursor/due；已批准 correction 按 C08/ED07 提交必要修订与 guard/basis，不能推进源 checkpoint 或伪造真实业务 occurrence。一个事务所有者持同一连接/线性化边界，不是每个 repository 自行 BEGIN/COMMIT；不会靠通用 SQL、动态插件 handler 或跨域异步事件拼出原子性。长网络/模型/计算在事务外，事务内再校验当前 fence、全部相关 basis 及约束；已知撤权即时关 delivery/admission，持久 fence 与写入按 DD02 同协调边界排序。相同 request ID+digest 在当前授权下查原 receipt；异 digest conflict；unknown outcome 先核实 receipt，不盲重试；rollback 不能推进 checkpoint。示意：

```mermaid
sequenceDiagram
 participant A as Domain application
 participant P as Owned typed commit port / adapter
 participant T as Shared trusted transaction owner
 participant S as Owned repositories on one connection
 A->>P: Verified domain update + basis
 P->>T: Declared atomic operation group
 T->>T: Admission / current authorization / receipt lookup
 T->>S: Begin; recheck fence / relevant CAS; apply group
 alt all valid
 S->>S: Facts or owned state + checkpoint/receipt/journal as applicable
 T->>S: Commit
 T-->>A: Proven receipt
 else stale or failed
 T->>S: Rollback
 T-->>A: Conflict / failure / unknown as evidenced
 end
```

**B. Context、Perception、Reactive：基础读单向依赖、变化单向传播、组合消费。** Context 提供已授权事实/关系/证据的 snapshot 与 change basis；Perception 定义它需要的窄输入端口，由 composition 注入 Context 实现。Reactive 依已有 DD03 evaluator registry/dependency index、持久 journal 和 due queue 发现受影响依赖，不 import 任一业务 evaluator 的实现；只有注册的 evaluator owner 可以写自身结果。Context 不调用 Perception，Perception 不改事实；capabilities 组合 Context 基础视图和 Perception 输出，满足同一合法查询的可证相容 basis、当前 fence/guard、profile/规则版本及相关依赖，不能仅比较两个整数 revision 或强制不同来源版本相等。基准不兼容则相关感知标 pending/unknown 或合法明确 stale（只有仍有可证授权且策略允许）；已知撤权清除，不能显示旧风险。正常上下文/事实的独立合法部分可继续，不等待全部派生任务。

```ts
// domains/perception/ports/input.ts (private)
interface PerceptionInputPort {
  read(scope: VerifiedReadScope, query: ApprovedPerceptionQuery):
    Promise<Result<AuthorizedEvaluationInput>>;
}
// input carries DD03/DD06 basis and authorized dependency evidence;
// composition supplies adapter over the existing ContextReadPort.
// No source facts, profile or permission can be invented by the evaluator.
```

```mermaid
flowchart TD
 S[Source fact commit] --> J[Durable change journal]
 J --> R[Reactive dependency invalidation]
 R --> E[Registered perception evaluation]
 C[Context authorized facts and relations] --> E
 E --> P[Perception owned result / receipt / cursor]
 P --> K[Authorized combined view capability]
 C --> K
 K --> U[Atlas or authorized Agent delivery]
 P -->|perception view invalidation only| V[Relevant view consumers]
 V --> U
```

区分 source business occurrence、committed change/wakeup、perception signal/receipt、UI redraw；它们不是一套可任意触发业务的通用事件。感知写入导致其观察消费者更新，不自动让 Context 重算事实或触发相同 evaluator；只有实际声明且变化的依赖（含个人 profile/seen/时间阈值适用依赖）才使相关计算失效，禁止由输出 revision 或 UI render 无条件自触发。Reactive 图须验证评价依赖的无环/有界处理、稳定键/版本及幂等消费；wake 可合并，业务事件及消费水位不得静默丢弃。示例：R-101 改期触发真实提交→Context 合法基础变化→依赖求值→Perception CAS 自身结果→一致授权视图；计算期间又改期或撤权，旧结果拒绝，按新基准重算或阻断。正常增量结果与相同授权 basis 的全量 oracle 等价。无模型、无 UI 时允许的后台仍运行。

**C. Integration/Adapter/Evolution：以领域命令及持久回执协作，不能互改状态。** Integration 拥有 catalog/exact artifact、安装、身份核实及实例 lifecycle；Adapter 拥有 collection、运行健康、mapping、checkpoint/coverage；Evolution 拥有反馈、影响、核实、修正协调及闭环证据。Authorization/C08 拥有许可、guard/fence；Data 拥有事实。Evolution 可调用获准的验证、安装/升级、纠偏、实例验证等 owner application ports，但不能直接修改它们的表、active digest、checkpoint 或 grant。普通协作经窄的 owner 命令和 receipt，允许消费者 owned port 注入 provider 实现；同步调用表达明确意图，持久 change journal 通知已发生事实并触发适用失效，不能以事件到达推断批准。Evolution application 保存原 ED07 case/attempt 与相关 owner operation refs；Composition 仅组装接口，不拥有业务流程或再建通用 workflow engine。长时审批、外部验证及部署不在一个 DB transaction 内；仅当前必须原子的 guard/activation/basis 等本地组按 C08 同 owner 短事务提交。

```mermaid
sequenceDiagram
 participant E as Evolution case owner
 participant G as Authorization / C08 guard
 participant V as Independent Validator and authorized maintainer
 participant I as Integration lifecycle owner
 participant A as Adapter Runtime
 participant D as Data / Transaction
 E->>G: Verified defect; authorized affected guard
 G-->>A: Block affected old admission / delivery
 E->>V: Candidate + exact artifact / independent validation
 V-->>E: Verified report and exact approval reference
 E->>I: Approved release / upgrade request
 I->>I: Verify exact digest, trust, current approval / journal
 I-->>A: Current approved generation (per C08)
 A->>D: Verified correction / replay or fresh read as applicable
 D-->>A: Durable actual correction / validation evidence
 A-->>E: Authorized instance closure evidence
 E->>G: Conditional guard resolution via owner
 G-->>E: Current verified basis / closure receipt
 Note over E,G: Install success is not proof of repair
```

上述是已核实语义错误的例子，不是每条普通反馈立即停用。已核实且影响正式输出的错误按 ED07/C08 精确隔离；部分独立能力继续。候选未经独立验证和精确批准不可激活；安装成功不等于已修复，受影响输出 guard 仍关闭直至当前批准版本、纠偏实际回执、授权及 closure basis 均可证。重启按各 owner journal/receipt 重新核验；未知结果先查原 operation，拒绝重复激活/副作用；升级失败保留 guard，不恢复已知错误，只有经验证的安全路径可恢复，否则继续隔离。U 的修复证据不关闭 V 的未修复实例。个人感知偏好走 Perception，不触发企业语义修订。

**最小独立验收与风险。** A：纯 kernel 不 import domain，模拟写入在事实/checkpoint 中间故障时均回滚、已知撤权竞态拒绝迟到交付、lost receipt 重查无重复；B：Context/Perception 无源码环，固定改期与并发更改/撤权时合并视图基准合法，感知提交不会无限自激，增量与全量 oracle 等价；C：未批准候选无法改变 active generation，安装成功但纠偏未验证仍隔离，U/V 独立闭环，重启无盲重放。复用既有 C08、PER、CTX、ED07 和 FR08/09/11 测试，不新增发布门槛。实际 TypeScript 端口命名、具体事务实现与安全宿主/隔离、计算依赖及恢复需工程验证；本轮仅静态候选，未运行测试、真实宿主/DB 或独立 Agent，不声明通过，三种机制方向已获确认；实际工程验证及跨模块契约整体审查仍开放。


#### 6.3 代码门禁及成熟机制对照

参考已审 §1 Backstage root/plugin service dependency/cycle、Actual Budget 领域 handler/统一 mutators、VSCode 装配；本轮查阅 2026-12-09 [TypeScript Project References](https://www.typescriptlang.org/docs/handbook/project-references.html) 的 composite/build 分组件检查、[pnpm workspace protocol](https://pnpm.io/workspaces/) 的本地明确依赖、[Node v24 package exports](https://nodejs.org/download/release/v24.22.3/docs/api/packages.html) 的 public entry/subpath（明确不是强安全隔离）、[dependency-cruiser rule reference](https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md) 的禁止依赖与 folder/module cycle。借鉴机制而非引入大型框架。候选落地：pnpm workspace 显式 workspace 依赖 + package exports allowlist + 分 client/server TypeScript 构建目标；实际 build 与原 Node direct TS noEmit 切片并存直到验证；project references 只在正式编译边界需要时采用，不能直接套当前 noEmit 配置。架构 lint 可选择 dependency-cruiser（版本/许可/离线依赖闭包待核实）或足够的 TS AST/import graph 实现，由 Codex 在授权时选择；不是批准安装。CI 应从真实源码、package manifests、resolved aliases 和 bundle/entry 检查，而非仅检查目录名；至少禁止以下反例：

| 反例 | 独立预期 |
| --- | --- |
| presentation import worknerve 或 dsh-plugin/backend，哪怕 indirect/type-only | 静态拒绝；实际 client bundle 无 Node DB/凭据/后端实现 |
| SDK/企业 Adapter/executor import worknerve private file | 静态拒绝；制品、进程与 ReadPort 实际隔离另外验证，exports 不是 sandbox |
| kernel transaction import perception application / domain import sqlite or Effect | 拒绝；纯 domain 独立编译测试 |
| context 与 perception 互 import 或通过 barrel 间接循环 | resolved graph 拒绝 module/folder 环；组合 port 注入保留真实调用 |
| application import concrete infra / runtime import domain application | 拒绝；通过 ports + composition 装配 |
| 新建手工可编辑 canonical schema 与原件竞争 | schema hash/生成一致性和原 rc.2 compatibility oracle 拒绝 |
| 生产包依赖 tests、reference 实现或 simulator | 拒绝（明确 canonical schema 构建输入与只读资产例外）；独立 oracle 不从被测规则生成 |

静态门禁只是源码结构质量条件，不等于 FR08 或真实权限。动态加载、OS 文件/进程权限、native gateway、secret access、IPC 与撤权需要实际独立负例。架构 lint 使用明确的正/负 fixture、解析真实路径并覆盖别名、re-export、dynamic import literal；无法静态解析的动态路径限制在受控 approved artifact loader 并单独审查，不靠字符串正则冒充完整安全保证。命令名/工具版本留工程实施；不修改在途 #28 治理门禁或 #29 独立实验环境授权。

#### 6.4 实际源码承接（静态事实；迁移授权与顺序下一轮单审）

固定基准实际仅 src/sim03/{adapter,connector,runtime}.ts、src/sim04/{rules,runtime}.ts 和 tests，根 tsconfig NodeNext/strict/noEmit/erasableSyntaxOnly；根 package.json Node ^24.16.0、pnpm 12.18.0、TS 5.9.3、Ajv、node:test，无 workspace/presentation/plugin。现有 SIM 切片不是生产全量内核，但不是废弃代码。

| 实际文件及证据 | 目标复用/变化判断 |
| --- | --- |
| sim03/connector.ts (75e471f) SourceRow/Checkpoint、SyncFault、loopback connector、序列/上界校验 | HTTP/预算/错误/连续性测试候选复用；loopback fixture、Demand/Job 源类型留测试，不能当通用 SDK 或真实企业 broker |
| sim03/adapter.ts (1754a32) mapSource、validateFragment、snapshot、Ajv | 映射、Schema 校验与 oracle 候选；sim03-v1/v2 与 source-specific mapping 不成为 canonical domain；校验留可信边界 |
| sim03/runtime.ts (88a54c9) AdapterRuntime 直接持 DatabaseSync、authorize callback、verified/status map、sync、query、BEGIN IMMEDIATE 及 checkpoint/projection JSON | 最重要的拆分：已有原子提交、epoch/generation 检查、query/revision 机制为证据；正式采集→adapter 域，事实/事务→kernels，授权→authorization，独立授权查询→context；不能原样复制整个 runtime 成新核心，也不能将其当前回调/表结构视为完整 DD01/02/C08 实现 |
| sim04/rules.ts (ae1d2fc) orchid/cedar 状态/collection/materialize/verifySourceVersion | 异构业务 fixture 和映射验证，候选复用经独立对照的纯能力；虚构企业规则不能成为公共 Adapter/正式知识 |
| sim04/runtime.ts (bc5a267) 复用 sim03 AdapterRuntime、sync ticket、query/perception personal filter | 共享运行机制、取消与授权视图的回归参考；正式 Perception 不是该 personal filter，不能从 acquired snapshot 拼出全部风险或权限 |
| tests/sim03/04 oracle.json、simulator/scenario、runtime tests、benchmark | 保留独立预期与原执行入口；生产不 import oracle；如迁移增差分证据，不由被测实现重写预期 |

据此结论：不推翻已确认 B，也不按现有模拟目录迁就目标架构；保留真实可复用机制和证据，正式结构按独立责任重组。当前未实施迁移、未运行 repo tests、未验证构建/DSH/DB 或独立 Agent，未渲染图。剩余下一轮：对 DD01–09 的命令/读端口/事件/基准/错误与实际所有者逐项检查，决定是否存在必须用户确认的重大共享契约冲突，然后按真实工程依赖和现有 Issue（#8/#10–14/#16–20/#23–26 等）明确迁移次序及验收。此处不创建新任务、不授予工程权限、不标 Theory Complete。


#### 6.5 跨模块接口与数据契约一致性审查（启动 / Proposed，2026-12-09）

接续 §6.2.1 已确认 A/B/C、DD08 §2.5 V1 只记录（不增加运行控制依赖）。本轮进入联合审查第二阶段，不宣称审查结束。实读 GOV-002/003 blob 84936e2、C08/T02-INTEGRATION-CONTRACT.md、SEM blob da615a6、CTX blob 432123b、PER blob 2b9649b、INTEGRATION-LIFECYCLE blob 839b4be、DD01–09 接口及结构。冻结 rc.2、Atlas/P2/EP 与现行 C01–08；T05/T06 状态及当前优先交付/工程授权不变。先统一四类边界的语义/owner，再逐条走真实业务链并验证。合同权威顺序沿 T02 §1–2；下表是内部调用约束候选，不复制/替换公共 schema。

| 边界 | 权威 / 输入输出 | 必须拒绝的混淆 |
| --- | --- | --- |
| Adapter acquisition → Data/Transaction | ED01/05 ValidatedReadUnit + C08/CommitBasis；原子事实/证据/coverage/checkpoint/receipt/journal | 采集成功不等提交成功；未获准/过期 epoch/generation/guard、错误连续性拒绝 |
| Auth → Context/Perception/Binding/Delivery | DD02 私有 VerifiedCaller/VerifiedReadScope、assertCurrent/DeliveryGate；外部仅 DTO，重新验证 | scope 不是可序列化 token 或 TS brand；unknown deny；已合法历史不等当前交付许可 |
| Data journal → Reactive → Context/Perception | C08/PER occurrence、VerifiedInvalidation、EvaluationBasis 依赖向量、DD03 CAS | journal 唤醒非业务事件，内部 revision 非授权视图 revision；不能只比较一个数字 |
| Context + Perception → Capability/UI/Agent | DD04 ContextReadPort/§6.2.1 PerceptionInputPort、DD06 PerceptionPort；compatible basis，当前授权送达 | Context 不 import Perception，信号非事实，markSeen/dismiss 非业务状态变化 |
| Binding → native DSH | CTX-01C/02 verified session/turn/scope/actual model/destination；delivery receipt | 模型默认配置/自报非执行身份，绑定非权限；已送达历史不可保证召回 |
| Evolution → Integration/Adapter/Data | ED07 case/attempt 与 owner typed operations；ED06 exact artifact approval/activation，C08 guard/correction receipt | 候选非批准，安装非纠偏完成，Evolution 无直接写 owner 表能力 |
| Model evidence archive | DD08 §2.5 authorized passive observations + read-only local view | 不得用于 admission/Prompt/route/预算/Reactive 业务计算，不是可信业务事实或独立验收替代 |

首个审查重点：**统一身份/基准/错误词汇，不统一所有私有类型为万能 DTO**。区分稳定身份（SEM/rc.2 EntityRef/SourceRef）、授权隔离键（C08 partition）、版本栅栏（epoch/generation/guard）、事实/视图 revision（各自作用域）、输入依赖向量（DD03）、operation/attempt/receipt（owner）、业务 occurrence（PER）。DD01 CommitBasis 与 DD03 EvaluationBasis 是不同合法用途，不要求整数对齐，必须能证明实际依赖兼容。跨进程的输入为不可信 DTO；scope/receipt proof 由 owner 重建。复用 T02 Result/Failure 公共失败语义及安全裁剪（forbidden/unauthenticated、stale-fence、conflict、transient/unknown outcome、invalid-data、unsupported 等），私有错误可映射，不能把 unauthorized/unknown/partial 转为 []/false/成功。下一步按 R-101 改期→commit→journal→授权读取→感知→Atlas/Agent 逐项核对实际字段、时序、失败与重启，并重点检查跨 owner 读取的 basis 和 cursor/receipt 分离；之后审查纠偏/撤权并发和命令/订阅的统一边界。未完成全面接口核查/测试、迁移与任务授权，T-DoD 不标通过。

##### 6.5.1 第一轮：R-101 端到端变化、版本契约与并发（Proposed，2026-12-09）

基准 [0a2b6a3](https://github.com/LordVenatagon/dsh-worknerve/commit/0a2b6a34684e3d17991e3e5d441168590746da28)。复读 GOV-002/003 84936e2、T02/C08 27519f0 §2–5、PER 2b9649b PER-003/005/006、CTX 432123b CTX-04/05、DD01/03/04/05/06/07/09、冻结 schema 943f53f（EntityRef、SourceRef、Evidence、Resolution、Event、Snapshot、Delta 实际 required/properties）。不新增 schema 字段、不改已确认语义/门槛、授权或物理包。逻辑目标 TD03/04/05/06/07：贯穿各 owner 的契约收敛。复用 §6.2.1 A/B/C 已确认结构、§7/16 已审响应式机制；不引入跨域万能 DTO 或新总线。以下编号/日期/版本/键均为合成逻辑示例，不是实际 rc.2 payload 或真实企业数据。

**稳定身份、版本与确认凭据各归其 owner**

| 概念 | 示例 / 权威 | 比较域与行为 |
| --- | --- | --- |
| EntityRef | {namespaceId:"corp-a",type:"work.requirement",id:"R-101"} / SEM、rc.2 | 稳定身份；排期、规则、ACL、重启不改 ID；同名非同物 |
| SourceRef | {sourceInstanceId:"S-A",resourceType:"requirement",externalId:"101"} / SEM/C08 | revision 可附带但非身份，源版本只能按已验证源契约排序 |
| ReadUnitKey / checkpoint | U-A，cp40→cp41 / Adapter | 特定授权分区+实例+stream+capability+scope+cursor contract；独立于 view |
| accessEpoch/generation/guard | E7/G3/K5 / Authorization/C08 | 栅栏向量，不比较不同分区的数值大小；当前 admission、commit、delivery 重验 |
| commitId/receipt/journalSeq | C81/J81 / Data/Transaction | 内部持久提交与可靠变更顺序；非业务事件、非外部 view revision |
| occurrence | EV-1 / C08、PER-003 | 同一可信发生重投去重；18→20→18 两次发生；值相同不能据此去重 |
| authorized viewRevision | V12→V13 / Context | 只同一授权视图流可比较；不泄露内部/隐藏提交；外部 Delta 必须准确 baseRevision |
| dependencyBasis + dirtyGeneration | B1/D9 / Reactive + owner | 相关字段、旧/新 membership/空谓词、authority/quality、规则/Profile/seen、时间及当前 fence；不能只看 viewRevision |
| processed cursor / receipt | P81 / Perception | 独立消费域的已处理或持久义务前缀；不等 source checkpoint、UI apply、用户 seen 或 Agent delivery |
| prepared/delivery receipt | A9 / Context/Binding | 绑定 exact payload、scope、destination、dirtyGeneration、当前 fence 和被证明的 handoff；不等模型收到/理解 |

**正常链路**：R-101 当前开发中、提测计划从 12-18 改为 12-20（同一已核实业务日历/阶段里程碑；明确日期精度，不伪造具体时刻）。初始已授权 baseline V12、源 cp40、fence E7/G3/K5。源真实连续审计 event e1、当前排期事实与稳定 evidence、原前态可证；不能用 source snapshot 中任意日期差值无条件制造 occurrence。获准 Runtime 构造 ValidatedReadUnit（精确 artifact/profile/rule+read scope+expected checkpoint/basis），Data/Transaction owner 单事务 CAS 和持久写合法 Assertion/Resolution/证据/正式 Event、coverage、cp41、C81 receipt、J81 journal/必要 invalidation。Event 使用冻结 schema 所需字段（id/type/subject/occurredAt/observedAt/sourceRefs/detection/label 等），Delta.cause 归实际 business/knowledge 等现行协议分类，不新增 Event.cause 或改协议；确切 milestone/属性/语义映射沿 SEM/P2 与批准映射。断电/错误在事务前后按 DD01 receipt recovery，不能先更新 checkpoint 再补事件。

```mermaid
sequenceDiagram
 participant A as Adapter Runtime
 participant T as Data / Transaction
 participant R as Reactive
 participant C as Context
 participant P as Perception
 participant F as Capability facade
 participant U as Atlas
 participant H as DSH Host Bridge
 A->>T: verified read unit U-A / cp40 / exact basis
 T->>T: recheck fence, idempotency, CAS; atomic commit
 T-->>A: durable receipt C81 and cp41
 T-->>R: wake (durable J81 is authority)
 R->>C: read authorized current facts and relevant change cut
 C-->>P: consistent authorized input / dependencies / coverage
 P->>P: pure evaluate at fixed clock
 P->>T: owner commit observation / CAS all dependencies and progress
 T-->>P: observation receipt P81
 F->>C: authorized facts / current basis
 F->>P: derived result and evidence basis
 F->>F: verify relevant compatibility and current fence
 F-->>U: atomic authorized view / delta or resnapshot
 R-->>H: mark relevant authorized Context consumer dirty
 Note over H: no automatic model invocation
 H->>F: natural admitted step or explicit query
 F-->>H: bounded authorized context after delivery gate
```

R reads committed journal (wake is hint), preserves every distinct verified occurrence for PER eligibility, coalesces dirty targets for current state. Context reads an authorized coherent local cut and approved semantics, including relevant milestone refs, dependent task/role links, membership/absence and coverage; independent source freshness distinct. Capture/register/recheck under existing owner transaction or durable obligation guarantees no lost insertion or wake. Perception uses Context adapter port (§6.2.1 B) with a fixed EvaluationBasis (relevant dependency vector, fence, profile/policy/observation versions, dirtyGeneration, evaluatedAt); evaluates delay relevance/impact/next due/attention, not changing source facts. Role impact requires actual evidence, e.g. downstream 12-19 test prerequisite proven and no alternative; mere two-day delay is not proof of blocked/high risk or universal immediate notification. An eligible event may be shown once according to PER; baseline/history-only/expired not replayed. Commit of observation + episode/intent/receipt/due/dependency and processed prefix is atomic. New dirty prevents old result clearing it. ContextChangeIndex independently marks relevant authorized fixed binding dirty, no model wake, natural pre-step/explicit tool pull only, scope+destination/history policy recheck and actual delivery gate.

**三处共享契约的细化**（不是另建模块）：

1. Basis compatibility is a proof, not a common revision integer. Internal owner-owned opaque immutable basis has identity of scope/query/partition, exact semantic/policy/profile/observation version and relevant dependency versions incl negative membership/predicate/coverage, fence and time eligibility. DD01 CommitBasis, DD03 EvaluationBasis, DD04 ContextBasis and PER ViewStamp are distinct contracts; compose within trusted facade using current authorized cut and compare *actual overlapping relevant dependencies* and validity; any unknown relevant version, selector or coverage compatibility => no joint current derived view. Different sources not simultaneous in business time. Unrelated committed journal entries can advance internal head without forcing relevant calculation retry if independence can be proved; do not expose this internal head to UI/Agent. Candidate narrow internal operation (logical, owner private; no schema change):
```ts
type JointViewResult =
  | { kind: 'consistent'; view: AuthorizedJointView }
  | { kind: 'pending'; facts: AuthorizedFactView; safeLimitations: readonly SafeLimitation[] }
  | { kind: 'unavailable'; reason: SafeReason };
interface JointViewAssembler {
  read(scope: VerifiedReadScope, query: ApprovedJointQuery):
    Promise<Result<JointViewResult>>;
}
```
Use DD09 existing loading/ready/stale/unavailable mapping and optional quality/limitations, not new public state machine. If current authorized date=20 but derived view based on 18, current fact-only with explicit pending/unknown derived portion may be delivered (if legal DTO can express it; otherwise suppress affected slice). Alternatively an entire prior still-authorized and policy-permitted coherent view labeled stale/as-of; never combine new date and old risk as a coherent current state. Permission/guard denied/unknown removes affected output incl derived counts; not stale. Prior still-authorized coherent independent slices may continue. Fresh delivery requires scope/fence/destination checked at actual irreversible handoff; if underlying transport cannot prove invalidation/secure boundary, restrict or suppress related delivery, not pretend retraction. No global waiting across independent sources, no new central view owner.

2. Occurrence vs state coalescing vs progress. R-101 18→20→22 while calculation of 20 is running: C81/E1/J81 and C82/E2/J82 distinct, dirty D9→D10; old result B1 cannot commit/clear D10. Current evaluation uses 22 and covers distinct E1/E2 processing eligibility/receipt under PER. No requirement to flash outdated plan 20 once before 22; keep both legitimate authorized history, event notification eligibility independently checked. If 18→20→18 before evaluation, current plan returns 18 but two occurrences remain. If no proven event continuity, current snapshot still usable with history incomplete/uncertain; not fabricate intermediate events, not reissue history. Source checkpoint committed at C81 independent of slow perception; consumer progress only through contiguous durably handled or explicitly persisted obligations, canceled worker never counts as handled. If coalesced state computation skips old result, process event eligibility or record recoverable obligation independently before prefix advance. Unrelated entries may be verified as irrelevant or left beyond current cursor; cannot advance arbitrary unprocessed entries. Slow/out-of-sync view subscriber must refresh authorized Snapshot if no legal continuous Delta; exact base mismatch or guard change invalidates prior stream. UI atomic apply/ack (if supported) is technical receipt, not seen. Explicit markSeen verifies actual shown observation/event IDs/evidence version and current permission, no bulk consume of unseen later change.

3. Command and delivery ownership. External UI/DSH DTO cannot set trusted epoch/guard/revision or owner approval; server rebuilds VerifiedReadScope and exact purpose. Commands use owner-specific idempotency key+canonical digest and typed Result/Failure per C08. Same ID+digest returns already committed receipt only under current authorization; same ID different content conflict, unknown commit first lookup authoritative receipt (no blind retry), stale basis reacquire/recompute. Authorization unknown/denied cannot masquerade as empty results; limited coverage/freshness/derivation pending is legitimate quality only when actual facts authorized. Agent prepared context with dirty D9 and accepted receipt arrives after D10: receipt may prove the old handoff if authorized/actually occurred, but cannot clear new dirty; stale not-yet-sent content must be re-prepared or suppressed. Host acceptance ≠ model receipt; delivered historical content cannot be guaranteed recall. Notification delivery unknown stays unknown or uses proven idempotent destination, no universal exactly-once. Model archive is optional passive consumer only; not the commit log, invalidation, admission or success authority.

**独立验收设计 / 手写预期**：同一合成数据、固定时钟、授权/profile 与关系，expected 从业务输入而非被测实现推导。沿 C08/PER-003/005/006、CTX-04/05、原 FR/P2/EP，不新增 release gate。
| ID | 输入/竞态 | 期望/失败判据 |
| --- | --- | --- |
| XCON-01 | 连续 18→20，原基线 V12 | 单合法 event、原子事实/receipt/cp41；获准当前 20；风险仅证据支持；无模型调用 |
| XCON-02 | C81 同 ID/digest 重试；再异 digest | 旧 receipt/无新 event、冲突拒绝；不推进额外水位 |
| XCON-03 | 18→20→22，旧 B1 求值迟到 | 当前 22、两 occurrence、旧结果/clear dirty 拒绝，processed prefix 不越未处理义务 |
| XCON-04 | 18→20→18，或原空依赖新增测试任务/关系 | 两 occurrence/current 18；membership/absence invalidates old basis，增量与全量独立 oracle 等价 |
| XCON-05 | 无关 R-102 更新 / 隐藏范围提交 | 证明独立时保留 R-101 合法计算；隐藏变化不推进对外授权 revision 或泄漏数量 |
| XCON-06 | 已知撤权在 capture 与 commit/handoff 之间 | 立即 gate，旧计算/未发内容/计数阻断，旧 view 清除；合法已交付历史不承诺撤回 |
| XCON-07 | 事务后 wake 丢失、重启、慢订阅/缺 Delta | 从 durable receipt/journal 恢复或合法 Snapshot；无静默丢可靠事件/伪造 live，cp 不因 consumer 失败退回 |
| XCON-08 | date=20 但 derived=18；旧 Agent receipt 到达新 dirty 后 | 当前事实+pending 或整份合法 stale；不拼接旧风险，不清新 dirty，不自动唤醒模型 |
| XCON-09 | 独立来源断开、合法 partial、未授权结果 | 各自质量/覆盖独立；unknown 非 false/complete；授权不可见不泄露存在性 |
| XCON-10 | UI 见 E1 后 E2 进入，迟到 seen E1 | 仅 E1 精确见过版本可确认；E2 未被吞；seen 不改变业务事实/持续风险 |

本轮在 JS 中运行 8 个手写抽象状态用例（normal、duplicate、same ID conflict、new change、membership change、revoke、unrelated commit、return-to-previous-value），实际输出与独立预设一致。它只检验候选逻辑规则，不是仓库源码、数据库/真实授权并发/性能或完整 XCON 验收；没有新增代码测试文件、未修改 oracle。真实交易线性化、授权 delivery transport、持久 journal/recovery、跨源依赖索引仍需工程验证；无数据迁移、无任务授权。此轮收敛建议待用户审阅，下一轮继续 §6.5 的纠偏/撤权/升级并发和 owner command/subscription 边界，完成后才进入工程迁移路径。

##### 6.5.2 第二轮：纠偏、制品切换、撤权的联合契约（Proposed，2026-12-09）

基准 [abe729e](https://github.com/LordVenatagon/dsh-worknerve/commit/abe729ef243e6146a19e091fad5051ece9fc3174)。用户要求继续，非正式批准 §6.5.1。复读 GOV-002/003/§8.7 blob 84936e2、T02/C08 27519f0 §5、ED06 169d1a4 §5–6、ED07 1a6aa6f §4–7、T05 839b4be §A08/09/05、DD02 §4、DD08 §4–7 及 §6.2.1 A/C、§6.5.1。仅统一已有 owner 的交互，不重开 T02、复制其状态机、修改 rc.2/FR/P2/EP、增加中心服务或工程授权。T05/T06 保持现有状态。承接已审 ED06/07 独立 oracle、实际产品/API 及 §6.2.1 成熟组件对照，不将本轮合成结果当新工程实证。

**三种切换而非一种 global reset。** 普通发布可发现 D2 不使 D1 失效；常规升级先离线验证精确候选与计划，正式切换才 quiesce 受影响实例。知识错误经可信核实立即 quarantine，即使 D2 尚不存在；普通反馈仅候选。已知权限撤销/信任失效优先关闭相关 admission/commit/delivery，不等待构建、升级、重算或普通队列；远端未知撤权仍沿 DD02 proof/expiry，不许诺实时。真实业务变化沿正常 ED05/C08 读单元，不视为升级或纠偏。四者在同一可信控制/事务线性化边界协调，各自 authority 保持独立。

| 控制 / 业务资产 | 权威与窄 owner 操作（逻辑名） | 确切结果凭据 |
| --- | --- | --- |
| FeedbackCase / ImpactPlan | Evolution 核实分类、影响、协调；不写 guard/active pointer/事实 | case/impact ref，核实证据，不是批准或修复 |
| approved artifact | ED04 independent validation + trusted approval；ED06 trust Registry | exact report/approval/release digest + 获准能力依赖闭合 |
| KnowledgeGuard | C08 trusted control；根据 verified impact invalidate / verify / release | partition/instance/group、guardVersion、适用 lineage / evidence、当前 generation |
| active installation | Integration / ED06 Manager prepare/activate/restore | UpgradePlan 与 durable active pointer/config/generation/lifecycle receipt |
| read/correction | Adapter Runtime 合法只读、回放/重读；Data owner + shared transaction commit | authorized exact input basis、修正 lineage、commit receipt；ordinary checkpoint 独立 |
| access authority | Authorization DD02 revoke/authorize/fence | current principal/account/partition proof/epoch；不由 release/rollback 改写 |
| projection/derived | Context + Reactive + Perception + capability read assembly | 依据 §6.5.1 的 current authorized view、derived basis、各自 receipt |
| local case close | Evolution 依据 actual owner receipts / runtime verification | exact repaired member/instance/group；不能按企业版本号推断全部修复 |

**贯穿合成实例**：复用 DD08 §6/T06 E04 四流程 L/X/Y/Z，D1 将 status=30 解释为开发完成；L 确认正确、X 确认等待代码审核、Y 经独立核实等待测试环境验证、Z 不足以确定。先 X 用户反馈（候选）、证据核实其适用流程/时间/语义、再由 C08 guard 协调器隔离已证影响组；Y 错误需独立证据，不因值相同自动扩张确定性结论；若 rule metadata/lineage 不足以证明边界，隔离扩至必要受影响的已批准能力和依赖者（不扩大读取权限）。无已证可靠解释的 Z 输出合法 unknown 或抑制；L、独立排期/部署等只有依赖闭合、当前授权、知识信任和 exact lineage 通过才继续。被隔离的状态影响“进行中”范围、统计、关联、风险、注意力、Agent 约束时这些派生也阻断；不能用旧状态继续筛选、隐藏行或当完成；必要时以合法 unknown/partial 表示，不破坏引用闭合。不把已知错误标 stale 继续使用。实例级 generation bump 可使独立在途结果取消后重调度，不意味着全量数据清空；安全旧事实通过当前 fence/lineage 重新授权投影，旧句柄不复活。

```mermaid
sequenceDiagram
 participant E as Evolution / feedback
 participant A as Auth / C08 trusted control
 participant I as Integration / ED06
 participant T as Shared transaction and Data owner
 participant R as Adapter Runtime
 participant P as Context / Reactive / Perception
 E->>A: verified wrong group / impact evidence
 A->>A: close affected admission and delivery now
 A->>T: serialize durable guard and generation
 A-->>P: invalidate affected views and derived output
 E->>I: D2 exact independent report and approval
 I->>I: stage immutable bytes and verified migration plan
 I->>T: CAS active pointer / config / fresh generation / receipt
 T-->>I: activation receipt (guard retained)
 I->>R: admit only currently permitted correction
 R->>T: replay or reread; correction basis / authorized evidence
 T-->>R: durable correction receipt; group remains quarantined
 R->>A: current runtime verification and dependency closure
 alt exact current basis, trust and authorization still valid
 A->>T: verify + clear guard by CAS / invalidate old view
 A-->>P: rebuild authorized facts / derived basis
 P-->>E: actual owner verification evidence
 else new source, revoke, trust failure or missing evidence
 A-->>P: retain quarantine or authorized safe subset
 end
```

**切换边界具体约束**：
1. UpgradePlan 复用 ED06：绑定 instance/config generation、base/target artifact digest、report/approval/release、permission diff、cursor/semantic/private state compatibility、migration strategy、affected capabilities、recovery plan/confirmation。准备字节与 copy-on-write staging 在短事务外、校验 exact digest/安全持久可读；不能假称 filesystem+SQLite 原子。切换前 durable intent/闭门、旧 generation 失效，排空或取消旧运行；短事务重验当前信任/批准/epoch/generation/config/plan，CAS 写唯一 active pointer、获准配置/私有状态、fresh generation、journal/receipt，旧结果不再可提交。预检不得向消费者发布、不推进正式 cursor。若 cursor contract 无法证等价，清除受影响基线、ED05 重新合法读取（不是恢复历史 cursor 或假造业务删除）；无权限扩张自动通过。激活只证明制品切换，不等运行健康、纠偏完成或 guard 解禁。
2. CorrectionPlan 复用 ED07：exact target bundle、ImpactPlan、current partition/epoch/generation/guardVersion、affectedGroups、effectiveRange、authorized sourceEvidenceRefs、base revision/input dependencies、strategy/replay-or-reread、expected contract、idempotency key。修正只通过原 owner 可信窄端口（§6.2.1 A），允许获准隔离内提交，不允许普通 sync 绕过 guard。不因重读而推进受隔离父 read unit 的 checkpoint；若独立的合法 ED05 完整单元可提交真实变化则按其契约单独推进。无法取得原始授权证据则获准重新读取；无可证输入保持 unknown/quarantine。纠偏修正旧解释，不逆转较新真实事实，不伪造业务时间或 Event；源更新与知识重释若能用同一可信语义下前后证据分离，则分别以 knowledge/business 提交；若不能证明连续或顺序，安全当前基线+history incomplete，不制造中间事件、不补造通知。新数据可以在隔离范围中通过合法纠偏读取/写入流程获得，不能为了更新水位开放普通读写。
3. 解禁 proof 必须绑定具体 member/instance/group、当前 exact active artifact/rule/semantic、当前 epoch/generation/guard version、修正 receipt+事实及依赖 basis（含 coverage/membership）、独立运行验证 report；作为现有 guard owner 的可信内部引用，不新造公共 approval/ABI。候选窄交互 `verifyAndRelease(verifiedGuardReleaseRequest): Result<GuardReleaseReceipt>` 只是描述原 C08 owner 操作。若修正与验证解禁分两阶段，修正事务后仍隔离；验证结果在同一可信事务协调边界复核所有相关依赖、当前 gate 与 proof，CAS guard verified/clear（沿 C08 状态含义），提交必要失效并使旧 view handle 失效。任何较新源证据、scope/guard/版本或相关依赖改变，旧 proof 不得开门；重新取当前证据并有界重验。只有能证明不相关才可不因全局 revision 变动而重算。不得出现 guard clear 但仍可读取旧错误投影的窗口；优先从已提交且匹配的新事实重新构造合法 Snapshot；无法证明安全连续则 reset 授权订阅，不补发隔离期间内部 Delta。Perception 依据新事实重新计算，knowledge 不是业务发生，不重播已失效/错误通知；Context/Agent 未发送旧 payload 作废，不主动唤醒模型，既有不可逆交付无法保证召回。涉及权限未知时 deny，不是 stale；未影响范围仍可授权消费。
4. 已知 revoke 优先关闭当前 admission/delivery，按 DD02 与同一事务 owner 序列化。若写先线性化，可合法私下完成但撤权后不允许新交付；若 revoke 先线性化，旧写/旧 correction/旧 activation/release 拒绝，不推进 checkpoint。revoke ACK 只在 durable fence 确认，错误/崩溃维持 fail closed，重启重新核验真实来源权限、信任及控制恢复，不能用历史 DB 备份恢复许可。隔离或授权变更不因失败恢复自动撤销；新授权/恢复新 token 不复用旧句柄。无真实原子 handoff/取消证据的敏感宿主路径 blocked，已合法本地独立范围继续。用户 V 的实例未安装或未验证 D2 时，U 的修复不改变 V；离线成员只能依据实际获准信任期限/已收到控制证据运行，不能承诺远端立即知晓。

**具体竞态样例（公开合成）**：D1 旧解释 X=完成，源计划 18 日、source rev40、checkpoint cp40。经核实隔离 K5→K6，实例 generation G3→G4；D2 激活 G5，仍隔离。纠偏 capture rev40；合法独立排期流实际提交 18→20 或修正重读获得更近期证据。若该变化属于修正/派生依赖，旧 rev40 计划不能覆盖新日期或持旧 proof 解禁；若严格独立则可保留不受影响的修正。合法独立业务流独立 checkpoint 按 ED05，纠偏不得推进其水位。源事件有连续可证时保持唯一真实改期；status=等待代码审核是知识修正，不生成虚假“重新进入开发”事件。若 rev40 纠偏已写入而 rev41 相关变化在独立验证后、解禁前到达，release CAS 必须失败，仍隔离；重新读取当前 basis 和验证才可放行。若其间 E7→E8 已知撤权，先关 gate，即使 D2 验证成功也不得送达、重放或回滚获得权限。

**失败恢复表**（复用 ED06 journal/receipt、DD01 unknown outcome、C08 guard；无通用 workflow engine）：

| 故障点 | 恢复依据和合法出口 |
| --- | --- |
| 下载/验证/迁移 staging 未完成 | active pointer 未切换；只清理候选临时资产，常规升级旧版若仍合法继续；已知错误 guard 不变 |
| quiesce 后切换前崩溃 | 查询 durable intent、pointer、receipt、当前信任/权限；可安全恢复仍正确旧版/独立组须 fresh generation；否则停止相关能力 |
| active pointer 已切换但响应丢失 | lookup exact lifecycle receipt；核实目标字节、配置、新 generation；不得盲重放切换或同时启动两版 |
| correction 事务失败或结果未知 | 先查 correction receipt/合法 basis，证实未提交才有界重试；guard 保留，源 checkpoint 不随纠偏失败回退 |
| correction 已提交，解禁前崩溃 | 恢复当前 guard 和 actual corrected basis，重新运行必要验证；不能仅看 artifact 已安装或旧 report 解禁 |
| 解禁事务成功、通知丢失 | 当前授权重验，从 durable control/journal 重取新投影，旧派生/缓存失效，不伪造 live 事件 |
| D2 健康失败且需要回滚 | 另行明确操作，重验 D1 信任/兼容/当前授权及正确影响组；fresh generation；不得恢复已知错误组、旧权限、覆盖已提交的新业务事实或重放旧 checkpoint |
| 权限/信任证明不可核实、DB 状态不明 | 相关范围 fail closed，recovery-required；不保证旧备份恢复、无授权重试、或全系统停用 |

明确恢复义务：Integration 恢复 lifecycle/active pointer；Authorization/C08 恢复 gate；Data/Adapter 核实 read/correction receipt 及水位；Reactive/Context/PER 恢复合法派生/订阅；Evolution 只通过实际 owner receipts 记录 case/attempt closure。任何 owner failure 不能靠另一个模块把状态强制改为 success。未来 V1 模型观察只记经许可结果，不参与处置。

**联合独立验收扩展（XCON-11–20，沿现有 PKG-08–12/14、EVO-05–13、C08/PER/CTX，不增加发布门槛）**：
| ID | 输入/故障 | 手写预期和失败判据 |
| --- | --- | --- |
| XCON-11 | 反馈未核实，正常新版本可发现 | 不改变 guard/active pointer/事实；分别走核实与正常升级 |
| XCON-12 | 已证 X/Y 错误、L 独立正确、Z 未知；隐藏依赖 | 仅授权且已证独立继续，影响闭合；未知无伪完成/计数泄漏 |
| XCON-13 | D2 已独立批准并激活，未完成 correction | 新 generation；guard 保留；旧结果拒绝；不关闭 case |
| XCON-14 | 同源输入重释，真实改期并发 | knowledge 与已证 business 分开，source checkpoint 仅合法读单元推进；不覆盖新日期 |
| XCON-15 | 相关源变化/新 guard 在 capture→commit 或 verification→release 之间 | stale basis/旧 proof 拒绝；仍隔离；重验当前证据 |
| XCON-16 | revoke 发生在 activation/correction/release/handoff 两侧 | 先线性化提交可私下完成，先 revoke 则拒绝旧写；已知撤权后无新交付或恢复旧权限 |
| XCON-17 | 切换前后、修正后解禁前、解禁后通知前 crash / lost receipt | 恢复唯一 active generation、真实 receipt 与当前 gate，不盲重放或读旧投影 |
| XCON-18 | D2 已提交日期 20 后故障；回滚 D1 已知错误或正确独立组 | 仅合法独立范围安全恢复 fresh gen，保留新事实/合法事件；已知错误仍阻断 |
| XCON-19 | U 修复、V 未升级或离线、不同授权账号 | closure 仅 U 已验证 group，V 状态独立，不复制事实/权限 |
| XCON-20 | 隔离时旧 UI/Agent payload、解禁时不连续订阅 | 未交付旧内容拒绝、授权 Snapshot/合法 Delta、重新感知；无伪 live 或历史召回承诺 |

实际执行 10 个 JS 抽象转移用例，手写预期全部吻合：未核实反馈、激活未修复、修正后解禁、修正前源变化、修正后解禁前源变化、撤权、已知错误回滚、合法回滚保留事实、另一成员独立、新 guard 拒绝旧验证。该模型只验证逻辑示例，不是仓库工程、实际 SQLite/文件系统崩溃、真正并发、ACL/IPC/DSH、安全性、独立 oracle 或正式 XCON 通过。未执行 repo tests、未改代码/任务，未渲染图。真实依赖索引精度、文件 staging 持久性、事务线性化、host gate、离线信任策略待原 #11/#12/#13/#14 等获准实证。该轮 Proposed；下一轮集中 owner command/preview/confirmation、订阅/分页/receipt 的边界收敛，按共同契约审查结果决定是否可进入工程迁移顺序，而非提前宣称联合审查或 T-DoD 结束。

##### 6.5.3 第三轮：可信应用入口、命令、查询、分页、订阅及凭据收敛（Proposed，2026-12-09）

基准 [b9a46cf](https://github.com/LordVenatagon/dsh-worknerve/commit/b9a46cf8f0c70d21c82aeea63b598ec3271d33ee)。复读 GOV-002/003/§8.7 84936e2、C08 27519f0 §2–5、CTX 432123b、PER 2b9649b、DD01/02/04、DD08 §4/7、DD09.4/5、§6.5.1–2。用户继续推进，不等于正式确认候选。结构零基复审：UI/Agent 各自直接调用 owner/DB（易形成不同语义和授权旁路）、万能 command bus/CQRS/event sourcing（复杂度和通用动态入口超出需要）、可信应用 facade + 固定类型化 owner ports（首选，复用现有 schema/Result、统一 admission/错误/恢复但保留所有权）。不是新的域、公开协议、网关进程、全局工作流或全局事务；不修改 rc.2/FR/P2/EP，未授权实现或创建任务。

成熟机制对照（2026-12-09 官方文档复核）：[Kubernetes API Concepts](https://kubernetes.io/docs/reference/using-api/api-concepts/) 的一致 list/continue、watch resourceVersion 及历史不可用 410 后重新 list/watch；只借鉴固定基准和显式失效，不照搬 etcd、全局 resourceVersion、HTTP 410 或其默认 TTL。其一致快照不是 WorkNerve 的授权证明或正式业务 occurrence。[Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests) 区分相同 idempotency key 重试与参数冲突，说明 key 淘汰后可能重新执行且 v1/v2 行为不同；只借鉴 key+digest/receipt，禁止在当前撤权后重放旧敏感结果或默认依靠超时后同 key 安全，不采用其支付流程/固定 TTL。[SQLite WAL](https://www.sqlite.org/wal.html#concurrency) 的读事务固定 snapshot，长读事务可阻塞 checkpoint；首版优先短读事务+有界基准重验/失效，不为翻页一直占用 SQLite read txn 或无依据承诺可读任意历史 snapshot。实际 sqlite runtime/version/WAL（包括官方 WAL-reset bug 修复适用性）纳入迁移实证，不能从 Node 版本猜 bundled SQLite。

**共同入口与 owner**：
```mermaid
flowchart TD
 U[Atlas / local management] --> F[Trusted typed facade]
 H[DSH approved scoped tools] --> F
 X[Professional surface when authorized] --> F
 F --> A[Trusted caller / schema / authorization / purpose]
 A --> Q[Query and resolve]
 A --> C[Typed owner command]
 A --> S[Authorized subscription]
 Q --> CT[Context and Perception reads]
 C --> B[Binding / Integration / Evolution / Perception owner]
 S --> V[Authorized view projection / current fence]
 CT --> V
 B --> T[Shared trusted transaction / receipt or owner operationRef]
 T -. relevant invalidation .-> V
 V --> D[Verified destination delivery]
```
Query/subscribe 不修改正式业务事实（内部合法缓存、依赖登记/诊断、订阅资源等不属于业务命令）；Command 只表达已获准具体意图，实际状态由 owner；Receipt 证明特定已发生阶段，非另一种业务权威。客户端/Agent/专业 UI 都不能持私有 scope、SQL、动态 handler、任意工具执行、审批凭证、owner mutation；入口仅注册固定 operation schemas、明确 consumer role/operation/purpose/required checks/owner/result projection。工具入口与 UI 入口可调用同一 owner，但允许能力集与目的地不同，不能自动互相开放；后台 Adapter/Reactive 不通过伪造用户 command 获权。没有公共 enterprise write/action 的当前授权；仅现有 local observation/association/confirmation/lifecycle 允许项。原 CTX native 逻辑工具与 rc.2 AgentContextRequest 维持不变，内部 DTO 单独 formatVersion，closed schema/unknown version 安全拒绝，禁止将裁剪的 entity/partial page 冒充合法完整 rc.2 Snapshot。新增具体业务操作需经现有授权和 GOV-003 结构复审，不预注册未来系统资源/任务执行空接口。

**A. 命令及可信确认（沿 DD09.4/ED02/04/06/07/PER/CTX）**：
客户端提交具体 typed DTO：例如 bindSession(targetRef, sessionRef, expectedBindingVersion, requestId)、markSeen(observationRef, shownEvidenceVersion, requestId)、confirmProfilePreview(previewRef, expectedVersion, requestId)、applyUpgrade(planRef, expectedVersion, requestId)。命名仅示意，原领域字段及权限适用；普通关注/排除与合法绑定操作不强制通用 preview，涉及精确批准/长期规则/外发/升级等依各 owner 确认边界。不能信任 body.actor/confirmed/approval/epoch/guard，可信 host gateway 解析真实 caller、实际显示及明确动作，确认绑定精确 candidate/bytes/report/plan digest、subject/partition/operation/purpose/destination、expected version、当前适用 policy/fence/expiry；内容变化或过期返回 safe refresh-required（映射 C08 conflict/approval/stale-fence），不得悄悄刷新后执行旧点击。问答/聊天自然语言/DSH approval intent 非通用审批；复用 §22.6.2 已审原生 user-questions 实际源码限制，不能通过 timed/late answer 自动恢复 Agent 或副作用。无法证明宿主确认边界的写路径 blocked，允许可信本地面板替代，不要求重复人工确认。

共同私有命令处理约定（不是一个允许任意 command 的 public invoke）：
```ts
// Schema and handler are static per operation; input/receipt types owned by domain.
type CommandOutcome<R, O> =
  | { kind: 'committed'; receipt: R }
  | { kind: 'accepted'; operation: O };
interface ConfirmProfilePreviewInput {
  previewRef: string;
  expectedVersion: string;
  requestId: string;
}
// Dedicated trusted handler; caller created from verified transport, not request JSON.
interface ProfileConfirmationHandler {
  confirm(caller: VerifiedCaller, input: ConfirmProfilePreviewInput):
    Promise<Result<CommandOutcome<ProfileReceipt, ProfileOperationRef>>>;
}
```
同步短事务 commit receipt 与长操作 accepted operationRef 严格分开（后者也须已证 durable admission/owner checkpoint，非完成）；长操作通过现有 owner status/cancel/resume、独立尝试/receipt，不能把 facade 的 accepted 当成功或自动重放。idempotency identity=(verified command authorization namespace/actor binding, owner, operationKind, requestId)，请求摘要由固定 canonical DTO（精确 target/expected version/confirmed intent/candidate digest 等语义字段）生成；不含 transport nonce 或重试时间；客户端请求 ID 不作为权限或业务 identity。稳定原请求重试时，①重新验证 caller 及当前读取/操作许可（receipt 访问的当前权限），② owner 查同 key+digest 的持久 outcome，已完成则返回当前安全投影，进行中则返回同一 operationRef/busy；不同 digest=conflict；③仅新命令再校验当下 preview/expected basis、确认尚合法未用，atomic commit state/receipt/consumption/invalidation 或 durable admission。精确预览已消费/旧 expectedVersion 不应阻止合法的已提交同 digest 查 receipt（不重新执行）；首次提交须新鲜确认。并发不同 requestId 使用同一次单用 approval/confirmation 必须由 owner 同事务 CAS 防重复，允许多用的持续授权不是一次性确认，按原政策。真正不同的新意图使用新 requestId 和当前确认；不以客户端取消推断事务回滚，不允许超时自动换 ID 重试。取消只作用于 owner 可取消阶段，已提交事实不撤销；外部副作用未知仅凭真实 downstream receipt/idempotency proof 安全恢复，otherwise recovery/unknown，不宣称 exactly-once。receipt retention 对应恢复义务、有效请求期和批准策略，不能因清理旧 receipt 把旧请求当新命令：超出可验证重试窗口必须重新获取状态/意图确认（可信 admission token/window 或等价 owner 版本条件）；长期未决义务在终态/有界处理前不淘汰，不声称无限期幂等。已知撤权后即使 receipt 存在也不返回敏感旧结果。

```mermaid
sequenceDiagram
 participant U as UI or permitted caller
 participant F as Trusted handler
 participant O as Domain owner
 participant T as Shared transaction
 U->>F: typed intent / requestId / exact expected ref
 F->>F: verify caller and current permission
 F->>O: approved typed command
 O->>T: lookup idempotency identity and digest
 alt already committed and currently authorized
 T-->>U: current safe receipt projection
 else new request
 O->>O: verify exact confirmation and current basis
 O->>T: CAS / commit or durable operation admission
 T-->>U: committed receipt or operationRef
 else mismatched / stale / denied
 O-->>U: safe conflict / refresh / unavailable
 end
 Note over U,T: lost response -> lookup same identity, never blind repeat
```

**B. 查询与分页**：复用 §17 ContextReadPort query/resolve/traverse/evidence/capabilities 和 §6.5.1 joint assembly；允许白名单 selector/field/filter/order/relation/depth、预算，固定 tie-breaker=canonical stable key。先在授权子图内筛选/排序/计数、遍历及引用闭合，后返回获准最小字段及 quality/asOf/coverage/limitations；隐藏属性、路径、存在性、统计不得成为 oracle。unknown/partial/unsupported 与 empty-complete 区分，不能用没有权限的数据判定业务完成。首版具体方案优先 bounded keyset + 依赖/授权基准重验：初页短一致读 txn 获取固定获准 query basis，输出 opaque continuation。可信服务保存或鉴别 cursor state（scope/actor/partition、query fingerprint/selector/sort/field、purpose/destination、semantic/policy/fence、basis、lastSortKey、remaining budget、expiry/incarnation），每页当前 authorize/verify 并与实际相关 membership、order/field dependencies 检查，仍可证明相容才在短事务读后页；若无法证明相容/保留安全固定基线则 cursor-invalid 并重新开始；不能依赖 keyset 本身证明一致 snapshot。允许预算内已获准不可变小投影快照，但须当前授权重验，寿命有界，过期释放、撤权清除；默认不维护无限历史。cursor 是不透明导航引用、非 bearer access token；不接受客户端自报剩余预算或位置，预算绑定整个 query session/可信 owner，重放 cursor 不得重复取得额外预算（同页幂等返回当前获准最小结果或按可信重放额度；原查询链不可扩容）；并发同 cursor 串行/CAS，不允许分叉超预算。新 query 仍受全局每主体/来源资源配额，不让重新开始绕过资源限制。查询 AbortSignal/组件卸载取消不必要的工作/旧回调；若服务端不支持，丢结果且不承诺中止，仍有界；所有最终交付重验。分页可跨无关 commit，不能跨相关变化静默拼接。首版不强求复杂 MVCC history。

合成示例：获准进行中需求按提测日期、EntityRef 排序，固定基准 Q12，第一页 R101/R102，后页待 R103。R103 改期进入第一页位置，若直接 OFFSET 或从旧 lastSortKey 继续会遗漏；重验 membership/order basis 失败，重新获取当前基线，不悄悄拼接 Q13。另一无关来源变化且可证不影响筛选/排序/依赖可继续；R103 被撤权则旧 cursor 不可复用，即使排序未变。预算/时效不足返回明确限制，绝不能称已完整读取。

**C. 授权订阅与重连**：采用 DD04/09 已有 snapshot+subscribe barrier，逐实际 transport capability 分级（不是三套领域 API）：首版能证明安全、有界通知时优先 invalidation + fresh authorized snapshot；已证完整合法 Delta 连续性、atomic apply、receipt/恢复时可用 Delta 优化；无可用 push 时合法有界 polling 并明确 freshness/coverage，不虚称实时。数据订阅不等业务事件可靠通知；PER event eligibility/obligation 仍由后台持久 owner 独立处理，重取基线不制造实时事件。建立：trusted scope+query → register wake/dependency → consistent baseline and durable head → recheck head/fence（捕获注册窗口提交）→ deliver baseline → drain compatible change or reset；先 baseline 后裸 subscribe 不允许。每帧携带当前 authorized stream/view basis 与本地 subscription incarnation（私有 transport envelope，不加 rc.2 字段）；只在同 stream namespace/workspace/epoch、匹配 baseRevision、revision 单调递增而非必须+1、schema/keys/reference closure/commitId digest 合法时原子 apply；重复已证 frame 不重应用，不同 digest/旧 stream/gap/overflow/reset 重新获准 snapshot。不要把 filtered raw journal seq 的跳号当作缺口或将内部序号暴露。进程/订阅重建使用新 generation；旧请求回调、晚到 frame/ack 不覆盖新视图。慢消费者队列有界，失效合并并显式重取，后台正式 occurrence 及可靠义务不能因 UI 溢出被吞。transport 断开/lease/权限未知时清除相应受管视图；仍可证且允许保留整份 prior coherent view 才显示 stale/asOf，已知 revoke/guard 不允许 stale；客户端不可保证删除已复制的内容。无证明可靠跨进程 gate 时不提供相应敏感 push。关闭 surface 释放自身订阅，独立后台消费与持久进度仍运行（宿主允许）；Agent 不复用 UI 全量 stream，CTX Change Index 只在实际合法步骤/显式 query 交付，no automatic wake。

```mermaid
sequenceDiagram
 participant V as Authorized view client
 participant C as Context facade
 participant J as Trusted committed journal
 V->>C: open scoped query
 C->>J: register wake then read consistent cut
 J-->>C: baseline V12 and internal head
 C->>J: recheck dependencies / head and fence
 C-->>V: authorized baseline V12 / stream generation
 J-->>C: relevant committed change
 alt verified continuous delta
 C-->>V: delta base V12 -> V15
 V->>V: atomic apply
 else gap / overflow / unavailable
 C-->>V: safe reset or invalidate
 V->>C: reopen fresh authorized view
 else revoked or permission unknown
 C-->>V: block and clear managed view
 end
 Note over V,C: apply/ack is not user seen
```

**D. Result、receipt、错误与恢复统一**：沿 C08 §3 已有 FailureCode（unauthenticated/forbidden/rate-limited/transient/cursor-invalid/contract-drift/inconsistent-page/invalid-data/cancelled/unsupported/budget-exceeded/conflict/stale-fence/store-error/integrity/untrusted/approval/compatibility/dependency/migration/busy/recovery），不是新的 wire enum。公开/模型返回 safe projection：resource unavailable 不区分隐藏不存在/拒绝，diagnosticRef 也需授权，不能返内部 exception、SQL、秘密/规则细节；quality=unknown/partial/pending 是已授权事实的质量，不是 Failure 被吞；协议失败按 Result 显式处理。transient/rate-limited 仅在操作本身可安全重试且预算许可时按 backoff，conflict/stale-fence/cursor-invalid 重新取当前 basis；approval 需要新的确切许可，unsupported/compatibility 不盲重试；integrity/untrusted/store-error/recovery 按原 owner 安全恢复，未知 commit 查 receipt 而非当 rollback。cancelled 不证明任何已发生副作用被取消。Receipt 分类固定：command committed/durable admission、read-unit commit/checkpoint、correction/activation/guard release、Perception processed/seen/delivery、Agent actual host acceptance、UI transport ack 等由各 owner 定义，不能跨类替代。客户端 render success 非业务成功、tool result 非独立验证、UI ack 非 seen；关闭或已读不清业务风险。所有敏感 handoff 同 §15 gate；已交付宿主历史不承诺召回。模型能力旁路仅被动记录，不参与这些命令/query/预算/decision。

**联合验收扩展 XCON-21–30**（原 FR/P2/EP、CTX/PER/ED/PKG/EVO 的跨边界补充，非新发布门槛或独立任务）：
| ID | 输入/步骤 | 预期及失败判据 |
| --- | --- | --- |
| XCON-21 | UI/Agent 伪造 caller/confirmed/owner/format/任意 handler | 固定 schema、实际 caller、独立允许集；拒绝旁路 |
| XCON-22 | 确认预览后变更 digest/version/route/permission | 未提交新命令拒绝/refresh；不复用旧确认 |
| XCON-23 | commit/accepted 后响应丢失，同 key+digest、异 digest、并发第二 requestId | 当前授权安全原 receipt/同 operation，异 digest conflict，单用确认不重复执行；过期未证重试不盲执行 |
| XCON-24 | 取消/timeout、长操作 accepted 后实际失败、外部交付未知 | 独立状态与 owner receipts；不宣称 completed/rollback，未知恢复有证据 |
| XCON-25 | 查询按隐藏字段排序、hidden bridge、未授权/不存在、partial | 不泄漏实体/数量/存在性，区分获准空集与 unknown |
| XCON-26 | 分页间相关插入/改期、独立来源变化、cursor 篡改/并发/预算增大 | 仅可证相容继续；失效重取；总预算不可复制扩大 |
| XCON-27 | register 与 baseline 中间新提交，wake 丢失 | 重新检查 durable cut/head，无 silent lost wake |
| XCON-28 | 重复/错 base/gap/旧 stream/slow subscriber/无 push | 原子 apply 或安全 reset/poll，旧回调拒绝，不伪实时或吞正式 occurrence |
| XCON-29 | cache/cursor/frame/receipt 及准备结果与撤权并发、重授权 | 每次当前权限、已知撤权后无新交付，旧句柄不复活 |
| XCON-30 | UI ack/seen、Agent acceptance、校验 receipt、正常源更新同时发生 | 不互代、不清除新 dirty/风险、不自动模型唤醒；joint view basis 相容 |

本轮 JS 手写抽象规则 11 个断言（同请求丢响应重试/异内容、旧预览、未验证确认、合法 page、换 query、旧基准、预算放大、delta base/gap、旧订阅、撤权后 receipt/cursor）均吻合手写预期。仅检验逻辑片段，不是实际源码、安全并发、DSH transport、SQLite、性能或独立验收结果；未运行仓库 tests 或 Mermaid 渲染、未创建工程文件/任务/依赖。

**联合审查阶段小结（review candidate，不是 Theory Complete）**：§6.5.1–3 已覆盖主要正向变化链、纠偏/撤权/升级链和通用可信消费边界；统一口径是 owner 窄接口、scope/fence、actual dependency basis、typed receipt、safe quality、三类入口及可降级订阅。既有文档如 DD01 TrustedTransactionPort 行为列表与 §6.2.1 领域窄 port、DD09 的 ViewClient 与此处 subscription envelope 是同一行为的不同层级，不是竞争 API；优先实现满足合同的最小适用切片，不为每个示意 interface 创建类。未发现必须重开冻结 rc.2 或引入新核心域的证据。待用户确认这三轮收敛；允许在设计层继续下一阶段“工程迁移路径与建设顺序”，不等于软件设计最终确认、Task Ready 或扩大工程授权。TD03/04/05/06 有新增逻辑证据，真实 host/gate/DB/compatibility/independent tests、任务依赖与完整交接、最终资产收敛和 TD01–08 审查仍开放。下一阶段按实际 main tree/Issue/PR、已有 SIM03/04 oracle 与授权逐一核对；规划纵向可执行切片、兼容迁移/失败回退、公共平台最小真实接入与原任务复用，避免重做已验收成果或改写盲测，区分当前 Connected Perception 和第一大版本后续能力。


##### 6.5.4 Phase III J03 统一接口落点与联合审查（2026-12-09；Proposed / Review-ready 候选）

基准 `e28d6be613d26c892eb87b810f86c7fff7e804e4`，复核 GOV-002/003、原 C08 §2–5、DD01–09、PER004/005、CTX04、T05 身份授权和现有 XCON01–30 §6.5.1–3。J02 A–G 尚待明确确认；此处只收敛跨域行为和私有接口，不改变领域已批准语义、rc.2 schema、在途 #10 SDK/独立 oracle、FR/P2/EP 或工程授权。J03 不是第三份公有协议或新任务。TD03/04/05/06/07；以下接口名称为既有接口的工程落点，不要求复制所有示意类型或新建 class。

**1. 固定调用与共享边界。** 外部只用现行 capability DTO / C08 wire；可信入口绑定 actual caller/operation/purpose/destination/schema/expiry，重建 VerifiedReadScope（不接收客户端宣称的可信句柄）。当前合法普通操作自动校验，不重复人工确认；扩大范围、精确审批和特定外发仍按原 owner 确认。私有端口优先复用 DD01 commit/receipt、DD04 ContextReadPort、DD06 PerceptionInputPort/PerceptionPort、DD02 DeliveryGate、DD08 ED06/07 commands。DD01 TrustedTransactionPort 的行为清单拆为原 owner 的窄 commit port（adapter read unit / evolution correction / perception observation），可信 infrastructure 注入一个静态事务协调者，不建通用 command bus、公开 SQL/任意回调或第二事实库。固定类型化 query/command/subscribe；内部 journal/dirty/due 只表达已提交变化与处理义务，不代替审批、调用结果或业务发生。Authorization 逻辑拥有当前 grant/epoch/guard 判定，Integration 拥有 active artifact/generation lifecycle，受信 Control/Transaction 对这些私有栅栏同序写入（只一份 KnowledgeGuard 记录，DD08 负责 impact/verification evidence）；不新增独立 Guard 服务，不因共库将其他 owner 的状态改归 Data。具体文件/表名可逆实现交工程。

**2. 事务、基准、版本与恢复的唯一行为（承接 DD01/02/03、C08）。**

- ReadUnitKey = verified authorizationPartition + instanceId（或已独立验证等价实例）+ streamKey + capabilityKey + scopeKey + cursorContractVersion；编码沿 C08 实际已验证 codec，不另造公有 ID。默认跨 instance 不共享 checkpoint。sourceInstanceId 是来源身份，不是 instanceId；credential 轮换与授权 epoch 更新不能改变稳定业务身份。执行票据绑定 exact package/profile/rule refs、run/attempt、当前 fence 和预算；SDK/Mapper 只提供未受信候选，可信验证后形成 ValidatedReadUnit，不能自签批准/证据/来源权限。
- 私有 VerifiedInputBasis 只由可信读取生成：包含 partition、安全/语义/权威规则版本、所读 material/resolution 版本、实际 predicate/membership/absence 依赖（含影响选择的竞争 assertion、关系新旧成员）、coverage/quality、适用时 profile/observation/due/clock validity。实现可用持久 object/predicate revision 或经独立证明等价的保守 scope 版本；不能只比较 global journal seq、public view revision 或返回行。保守失效仅对合法内部计算，隐藏变更不得产生公开 revision、计数或诊断差异。评估基准另含 dirtyGeneration、固定求值时间及当前 fence；时间敏感输出在相关阈值跨越后需重算或明确未知，不把旧结果声明当前。未能证明不相关则拒绝提交/组合，不能按字段值偶然相同接受 ABA。
- read-unit 提交：当前授权与可用控制状态 → 同 key+digest 持久 receipt 查询（旧 expected checkpoint 不挡合法查询）→ 仅新写复查 exact refs/fence/checkpoint/完整 input basis → 同一短事务原子写事实、证据、引用、真实 occurrence、合法 coverage/checkpoint、receipt、journal/失效义务 → COMMIT → 尽力唤醒。相同 key 不同 digest 拒绝。私有 command idempotency 绑定当前核实 actor/namespace、owner、operation、requestId，digest 由规范语义 DTO 计算；旧预览对合法旧 receipt 查询不造成重复执行。错误/超时/取消不能证明 rollback。receipt 缺失仅在 store 完整且重试窗口/未提交可证时才允许同一意图合法重试；否则 recovery/unknown，不换 ID 盲重放。事务中无外部 IO/模型/长求值，受信静态原子组不允许任意 domain SQL。
- Perception commit 同一短事务复查全部依赖/fence/dirty/profile/observation 并保存自身 observation/episode/intent/receipt/consumer progress/due 或可恢复等价义务；source checkpoint 不动。逻辑处理前缀不得越过尚未处理且未持久化义务的 occurrence。可合并状态重算，不吞真实发生；通知/宿主投递不在 DB 原子事务，另由 owner 记录 actual outcome。
- Context 基础查询不调用 Perception evaluator；capabilities 在一致获准切点或可证明相容的 basis 组合当前事实与已提交派生。每次对外送达再重验当前权限、目标、相关 basis/时效；不相容时 current facts + pending/unknown derived 或整份仍获准且策略允许的 prior coherent stale view。已知撤权/guard 或必要许可未知时不使用 stale。公开 revision 仅同授权 view stream 有意义。现有 Snapshot/Delta 格式保持不变，私有 envelope 含 stream incarnation、basis、必要 transport version；缺连续证据用 invalidation + fresh snapshot，实际无 push 用有界轮询，不伪造 delta 或 live。分页短读事务+opaque continuation 绑定 query/basis/fence/budget/expiry，相关谓词变化重取，重放与并发不可扩大预算。

**3. 必须实证的跨进程撤权与交付接缝（XCON06/16/20/24/29/30）。** 现有 C08/T05 要求已知失效优先关 admission/delivery，持久 fence 与写入共同线性化。独立可信进程若选用（J02-G 候选），写入的最终 admission/fence 和持久事务仍在单 owner；宿主侧必须在真正不可逆交付边界验证实际 caller、route/retention 和当前准入，并与该边界的失效顺序协调。仅 core 生成 token/检查 epoch 后跨 IPC 排队，再由 host 异步注入历史/模型，存在 TOCTOU，不能宣称满足即时撤权；已获准准备 payload 不是已交付。候选安全路径：让实际 sink admission 由能证明与相关失效共同排序的可信边界承接（优先复用真实 DSH 原生能力）；所有相关失效必须进入该边界，不能仅依双进程缓存或无证异步通知。必须分别记录 known-at、gate-close、durable revoke ACK、actual irreversible acceptance；不能把远端尚未知的源 ACL 变化、传播延迟或外部已交付历史冒称已撤回。跨进程/宿主交付无法证明该行为时，对应敏感交付 blocked，不能用短 TTL、重试、用户确认或事后删除替代；仅保留合法本地替代视图。已连接受管 UI 收到失效/断开/证明到期立即清除或按明确允许的合法缓存政策处理；不得承诺已复制数据可召回。H1/H2/H3 必须使用实际 DSH/Windows 交付/重载/断链/延迟和事务竞态实证，失败复审拓扑或阻断该交付路径。不同 owner incarnation / lease / stale frame 拒绝，不以重新授权复活旧句柄。此处是实证阻塞路径，不假定已有可用宿主 API。

```mermaid
sequenceDiagram
 participant A as Adapter / evaluator
 participant T as Trusted transaction owner
 participant G as Current authorization and guard
 participant H as Actual host delivery boundary
 A->>T: verified update / expected basis
 G->>T: invalidate or ordered commit admission
 alt revoke precedes commit
 T-->>A: stale-fence / forbidden
 else commit precedes revoke
 T-->>A: durable private receipt
 end
 A->>H: prepared payload, not receipt
 G->>H: relevant invalidation (ordering must be proven)
 H->>H: actual sink admission ordered with applicable invalidation
 alt current legal handoff proven
 H-->>A: actual acceptance evidence
 else stale / uncertain / no proven boundary
 H-->>A: block or unknown outcome
 end
 Note over A,H: asynchronous check then enqueue is not a proof
```

**4. DD08→DD04→DD06 企业必要门槛的最小私有契约（补齐 §19.0、§6.7.5.1 Design Gap）。** 产品语义沿 PER004 和 SEM，批准的业务知识仍由现有 Profile/RuleBundle/Descriptor owner 管理；不改变公共 SDK/rc.2，不为在途 #10 增加输入或评测要求。建议从已批准的精确 artifact/规则及证据归一出可信私有只读 gate descriptor，首版仅「必要组的 AND，每组内明确批准替代项的 OR」，不支持任意脚本、递归表达式、模型即时推断、自动关键路径或未知语义默认补全。以下为逻辑结构，不强制 ABI 或新增公有字段：

```ts
// Private normalized view derived from approved knowledge, not SDK input.
type GateTruth = 'satisfied' | 'unsatisfied' | 'unknown' | 'not-applicable';
interface ApprovedGateView {
  semanticRef: string;
  exactRuleRef: ArtifactRef;
  target: EntityRef;
  applicabilityRef: string; // approved finite rule + version
  requiredGroups: readonly {
    groupKey: string;
    alternatives: readonly {
      conditionKey: string;
      evidenceSelectorRef: string; // fixed approved selector, no raw query
      targetRef: EntityRef;
      requiredVersionRef?: string;
      validityRuleRef: string;
    }[];
  }[];
}
interface AuthorizedGateInput {
  // Only currently authorized condition proof; no hidden group count/IDs.
  definition: ApprovedGateView;
  proofs: readonly AuthorizedConditionProof[];
  basis: VerifiedInputBasis;
  evaluatedAt: number;
}
```

这是私有逻辑形状；仅当 definition/组合及相关证据对 evaluator 获准且无隐含泄漏时使用，不能把隐藏 condition ID 传给不获准消费者。授权 Context 负责合法证据闭包、当前语义及适用性证明；无法证明隐藏依赖的安全投影时以不泄漏的 unknown/suppressed 表达，不能用可见项数量当完整定义。PER 纯求值：适用性 unknown→unknown，明确不适用→not-applicable；只在批准规则明确 N/A 时剔除项/组，剔除后空集合不推定成功（整目标明确不适用才 N/A）。有效 OR 存在可证 satisfied→satisfied，否则所有有效项可证 unsatisfied→unsatisfied，否则 unknown；AND 存在可证 unsatisfied→unsatisfied，否则全部有效组可证 satisfied→satisfied，否则 unknown。不可比较时间精度、未知目标版本、过期/断连证据均不转成 false/true。隐藏世界等价：不得由隐藏条件改变公开结果、计数、理由、诊断或通知资格；如独立获准正式阻塞事实或独立可见充分条件足以证明，按其许可展示，不暴露隐藏原因。可证门槛不满足仍不自动等于当前业务阻塞，须有当前必须使用且无法继续的获准证据；计划冲突与阻塞、个人注意力独立。GateTruth 不写正式 State/Event，不使用模型。无法表达的合法业务关系留 unknown 并按 ED07 反馈核实；新表达能力另经 GOV003 审核。候选具体结构需用户确认，原领域语义不重开。

合成例：REQ-050 当前测试依赖目标有效版本 v2；批准 A/B 环境替代组、必需接口组。A 部署失败但 B 当前 v2 可用且接口满足→门槛满足，不推断整体交付；B 只证明 v1 或时效不明→替代组未知；两条获准替代均明确不可用且当前必须测试无法继续→有证据的前置阻塞；接口未获准且无独立充分合法证明→unknown/suppressed，不透露隐藏接口。个人 30min 容忍只影响注意力，不写企业 SLA；真正当前阻塞可按现行策略立即关注。恢复需实际所需目标满足；重试成功、用户 seen、Adapter 更新均不能单独解除。

**5. XCON-01–30 接口落点核验索引。** 下表为对既有 XCON 的逐条调用/owner、判据和原权威引用，原 §6.5.1–3 的输入/预期仍是验收所有者，不另设 ID/门槛。本轮判定是静态设计可追溯，所有实际用例仍待独立工程验证；06/16/20/24/29/30 涉及实际交付边界的路径及 H3/H4/H5 实证不可用静态索引替代。

| ID | 实际调用落点（示意） | 共同契约 | 原失败判据及恢复 | 原设计 |
| --- | --- | --- | --- | --- |
| XCON-01 | Adapter→Data · `commitReadUnit(unit)` | 原子事实/证据/occurrence/coverage/checkpoint/receipt/journal；仅已证源发生 | 事务失败全回滚；不从日期差值造事件 | C08/ED05/DD01 |
| XCON-02 | Adapter→Data · `lookupReceipt(key); commitReadUnit(unit)` | 当前授权→相同 key/digest 查回执→新写 CAS | 同摘要不重复；异摘要 conflict；旧 cp 不阻合法查回执 | C08/DD01 |
| XCON-03 | Reactive→Perception→Txn · `capture; evaluate; commitObservation` | material+predicate basis 与 dirty generation 同验 | 旧结果/旧 clear 拒绝；保留两个 occurrence 与最新义务 | DD03/PER003/005 |
| XCON-04 | Data→Reactive · `record change; capture affected basis` | 前后 membership/空谓词及权威依赖 | 往返日期两 occurrence；新增关系使原空查询失效 | SEM/DD01/03 |
| XCON-05 | Context→view · `query; read compatible projection` | 授权视图 revision 与内部 journal seq 分离 | 无关依赖可继续；隐藏提交不泄漏序号/计数 | C08/CTX04/DD04 |
| XCON-06 | Authorization→all · `invalidate; commit gate; final delivery` | 当前可信 fence；已知失效优先阻断；持久 ACK | 旧 scope/未发内容拒绝；已合法不可逆交付不承诺撤回；H1/2/3 | T05/C08/CTX04 |
| XCON-07 | Data→Reactive→Context · `readJournal; recover; openView` | 持久 head/进度；wake 非权威 | 重启/丢唤醒/缺增量重取；不退 source cp 或伪 live | ED05/DD03/04/PER003 |
| XCON-08 | Context+Perception+Binding · `readJoint; prepare/deliver` | 相关 basis 相容；pending/整份合法 stale；dirty 代次 | 新日期不拼旧风险；旧 Agent receipt 不清新 dirty | DD04/06/07 |
| XCON-09 | Adapter→Context · `read qualified coverage; query` | 来源独立质量/覆盖、授权子图 | 断连 partial/unknown；不泄漏隐藏对象或伪 complete | ED05/SEM/CTX |
| XCON-10 | Presentation→Perception · `markSeen(exact shown ref/version)` | 当前权限及实际展示版本；个人 observation owner | 仅 E1 已读；E2 保留；持续风险不解除 | PER005/006 |
| XCON-11 | Evolution→review · `submitFeedback; verifyCase` | 候选与可信核实分离 | 未核实不改 guard/active/facts | ED07/T06 |
| XCON-12 | Evolution→Control/Context · `quarantine(verified impact); read` | 依赖闭合、适用组及可证独立输出 | X/Y 隔离；L 可用；Z unknown；不暴露隐藏依赖 | C08/ED07/PER004 |
| XCON-13 | Integration→Adapter · `activate(exact approved release)` | 独立批准、持久 active pointer+generation；guard 保留 | 安装不是修复；旧执行拒绝 | ED04/06/C08 |
| XCON-14 | Evolution→Data/Adapter · `commitCorrection(plan); commitReadUnit(unit)` | knowledge/business 分离、当前输入 CAS；各自水位行为 | 旧重释不覆盖较新日期；纠偏不前移 source cp | ED07/C08/SEM |
| XCON-15 | Control→Data/Integration · `verifyAndRelease(proof)` | 当前 epoch/gen/guard/active/basis 同序复验 | 新 guard 或相关事实变化拒旧 proof；继续隔离 | C08/ED07 |
| XCON-16 | Authorization→Control/Data/Host · `invalidate; activate/correct/release; deliver` | 共同控制/写边界；实际不可逆交付 gate | 先线性化提交或先失效；无旧授权后续交付；H1–3 | C08/T05/CTX |
| XCON-17 | Integration/Evolution→recover · `lookupReceipt; recoverActive; revalidate` | 唯一持久 pointer、guard、correction proof | 各 crash cut 恢复或 fail closed；不盲重放 | ED06/07/DD01 |
| XCON-18 | Integration→Adapter/Data · `rollback(approved safe plan)` | 新 generation、保留当前真实事实/历史 | 已知错误 D1 不重启受影响能力；合法独立部分可恢复 | ED06/07/C08 |
| XCON-19 | Evolution→Control · `verifyMemberClosure` | 实例/分区/组/精确版本分别证明 | U 修复不关闭 V；离线不冒称全员已修复 | T05/ED07 |
| XCON-20 | Control→Context/Perception/Binding · `invalidate; rebaseline; re-evaluate` | 解禁后才合法投影；未发旧 payload 清理 | 不补发隔离期间原始增量；不伪 live/召回历史 | C08/CTX/PER |
| XCON-21 | Host/UI→facade · `typed handler(verified caller,dto)` | 固定 operation schema + 实际 caller/目的地/owner | 伪造 actor/approval/任意 handler 拒绝 | DD02/07/09 |
| XCON-22 | UI→owner · `confirm(previewRef,expectedVersion,requestId)` | 确认绑定 exact digest/route/scope/basis | 新请求旧预览拒绝；不静默刷新执行 | ED04/06/PER/CTX |
| XCON-23 | facade→owner/Txn · `lookupReceipt; confirm/accept` | 授权→id/digest→新命令确认 CAS；单用确认消费原子 | 丢响应返同 receipt/op；异摘要冲突；过期不当新请求 | C08/DD10.3 |
| XCON-24 | facade→owner/Host · `status/cancel/recover` | accepted≠completed；取消≠回滚；实际外发未知 | 已发生不撤销；无幂等/未送证据不盲重试 | ED05/06/07/CTX/PER |
| XCON-25 | Context · `query/traverse/evidence` | 先授权子图、字段、筛选/排序再计数 | hidden bridge/排序/不存在无泄漏；partial 非空全集 | SEM/CTX/DD04 |
| XCON-26 | Context · `query(continuation)` | 绑定 selector/sort/basis/fence/budget/expiry；可信 CAS | 相关改期重取；无关可续；重放不复制预算 | DD04/DD10.3 |
| XCON-27 | Context→Journal · `openView` | 注册 wake→一致 cut→重验 head/fence→基线 | 注册窗口提交不丢；无可靠 push 则明确轮询 | DD04/DD10.3 |
| XCON-28 | Context→Presentation · `subscribe/apply/reset` | 同 stream incarnation/epoch/base/commit digest；原子应用 | 重复去重；gap/overflow/旧回调重取；不丢后台义务 | C08/DD04/DD09 |
| XCON-29 | Authorization→Context/Host · `assertCurrent; admit` | cache/cursor/receipt/prepared/frame 皆当前许可 | 撤权拒绝；重授权不复活旧 handle；H1/2/3 | C08/T05/CTX |
| XCON-30 | Perception/Binding/Context · `markSeen; recordAcceptance; readJoint` | 回执按 owner/type/target/版本独立；实际基准相容 | UI ack 非 seen；宿主接受非模型理解；旧 receipt 不清新 dirty | PER005/CTX04/DD10 |

**6. 贯穿业务控制流（原 R-101/REQ-050 合成反例复用）**：R-101 在源已证连续改期 18→20，U-A/cp40、E7/G3/K5 → Runtime 受控采集/校验 → commit C81/cp41/J81 与 occurrence EV-1 → Reactive capture B1/D9 → Context 取合法当前 20 → Perception 纯求值与原子观察提交 → joint view 当前事实与相容派生；未完成求值先 current facts+pending，Atlas 原位呈现合法变化。源再改期 20→22 后，C82/EV-2 独立；B1/D9 迟到不能覆盖 D10，seen EV-1 不吞 EV-2，Agent receipt A9 不清 D10。断线后基线取最新 22，不补造 live；已知撤权拒绝旧 scope/frame/delivery，若重启只证明当前授权及基线则不声称全历史连续。随后核实 D1 门槛映射错误：设置 affected guard→D2 独立批准/安装 fresh generation→合法 correction CAS（不推进父水位、不覆盖较新真实 22）→独立验证当前 proof→guard release→合法重取/重算；若验证前新源输入/guard/epoch 到达，旧 proof 拒绝、仍隔离；独立可证 L 与其他成员继续。业务事实、知识纠偏、观察提醒、Agent 执行与 UI 状态分别保留身份与回执。该链不运行模型，不要求新的工作流服务。

**7. 退出判定与证据。** 本轮逐条复读 XCON01–30 并核对原 C08/PER/CTX/软件端口，明确共享 owner、事务、basis、错误、有限门槛与恢复；以手写 JS 真值函数与 11 项明确预期执行有限 AND/OR/空/unknown/N/A 对照（11/11），仅为桌面逻辑检查，不是独立 oracle 或实际 XCON 运行。TD03/04 有进一步静态设计证据，TD05/06 有原场景/负例覆盖但未执行，TD07/08 仍开放：J02 A–G、J03 私有结构与重大契约待明确批准，H1/H2 实际可信交付线性化及 H3 同 owner 事务/H4 ABI 隔离/H5 性能待实证；完整历史图表、引用及独立接手仍开放。未运行仓库 tests、真实宿主/企业/DB、图渲染；未改正式领域协议、发布门槛或工程任务，未接触 #10 隐藏 oracle。J04 按已确认骨架先行方向重排工程建设建议，受阻路径单独 gate，不复活 #17–20/#24–26。J05 复核原 FR/P2/EP/H/XCON 和 T-DoD；本次不宣称整体 Theory Complete、Task Ready 或验收通过。

## 领域与共享内核详细设计

详细设计按现有 DD 编号维护，不为阅读方便而复制接口或图表。下列为直接定位路径，J06 负责统一状态、跨域约束和退出判断。

| 模块 | 详细设计入口 | 主要工程职责 |
| --- | --- | --- |
| Data / Transaction | [DD-01 · §14](#14-dd-01-数据内核与持久化详细设计phase-ii-审计方向已确认2026-12-09未达-theory-complete) | 事实、身份、关系、原子提交、持久化与恢复 |
| Authorization | [DD-02 · §15](#15-dd-02-authorization-kernel-与授权数据投影详细设计reviewed--working-baseline2026-12-08) | 可信授权、读/交付边界、撤权 |
| Reactive | [DD-03 · §16](#16-dd-03-reactive-kernel-响应式业务内核详细设计reviewed--working-baseline2026-12-08) | 持久变化、依赖、失效、增量求值 |
| Context | [DD-04 · §17](#17-dd-04-business-context-业务上下文详细设计phase-ii-审计方向已归档2026-12-09联合退出-open) | 合法业务投影、查询、分页、订阅 |
| Adapter | [DD-05 · §18](#18-dd-05-adapter-runtime-软件详细设计phase-ii-审计方向已确认2026-12-09联合退出-open) | 采集、映射、执行、检查点及覆盖 |
| Perception | [DD-06 · §19](#19-dd-06-perception-engine-软件详细设计phase-ii-审计候选已归档2026-12-09联合退出-open) | 个人策略、影响、观察、交付资格 |
| Binding / Host | [DD-07 · §20](#20-dd-07-agent-binding--host-bridge-软件详细设计phase-ii-审计候选已归档2026-12-09待确认联合退出-open) | 原生身份、关联、会话定位及活动 |
| Integration / Evolution | [DD-08 · §21](#21-dd-08-integration--evolution-软件详细设计proposed2026-12-09) | 企业资产、制品、知识反馈、Skill、模型观察 |
| Presentation / Atlas | [DD-09 · §22](#22-dd-09-experience--workbench-integration-软件详细设计proposed2026-12-09) | 观察引擎、交互、前端状态、宿主融合 |
| 跨模块契约 | [DD-10/J03 · §13.6.5](#654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选) | 共享接口、跨域执行、权限与一致性 |

## 14. DD-01 数据内核与持久化详细设计（Phase II 审计方向已确认，2026-12-09；未达 Theory Complete）

**DD-01–04 阶段审阅结论（2026-12-08）：** 用户明确表示“没有问题 上面以及前面的01-03的这些暂时没有看出问题”。据此记录四项详细设计已审阅、当前无异议，作为 DD-05 及后续联合设计的工作基线（Reviewed / working baseline），不再重复开启已审阅的架构讨论，除非出现跨域冲突、反例或工程证据。此状态保留用户“暂时”的限定，不等于最终冻结或 GOV-002 Theory Complete；不把 SQLite/驱动、Effect、TanStack DB、运行拓扑、最终 DDL/ABI/预算等待实证事项自动批准，也不将尚未执行的测试记为通过。现行产品范围、rc.2/C08、PER/CTX/T05/ED、Atlas、FR/P2/EP 与任务授权均不变。下一步 DD-05 Adapter Runtime；DD-10 联合审查再逐项复核 TD-01–08、接口一致性与工程交接条件。

基准 75ea24ac6bb24f68ae026c0a76ebd9d9cfb379b8。用户确认 §13 纵向领域模块化后进入核心软件详细设计。承接 §6 数据内核研究，不另立 Canonical 或 C08 权威。以 SEM-002/003/005、[C05/C08](../adapter/T02-INTEGRATION-CONTRACT.md)、PER-003/005、CTX-04、T05、ED06/07、FR/P2/EP 和 [rc.2 原始 schema](../../reference/S1-RC02-05/schemas/protocol.json)（本轮实读 blob 943f53f97df6ddc1e965c9e77eeba790d4eeab0b）为基线；rc.2 已定义 EntityRef/SourceRef/Relation/Evidence/Assertion/Resolution/Event/FactQuality/Snapshot/Delta，不以私有表改变其语义。范围当前 Connected Perception，验证后续 V1 系统知识/任务/执行的接缝而不提前建表。目标 TD-02/03/04/05/06/07 的数据部分，非整体 Theory Complete 或新工程授权。

**2026-12-09 Phase II 独立审计（用户确认收敛方向）**：基准 `7783cbf483c44883219b50fb665f285f524cdc96`；DK-A01–06、DK-B01–07 及持久化/恢复方向合并入本节原所有者资产，§6 为对 §1–5 的细化及有差异时的现行约束。目标范围仍 Connected Perception；后续第一大版本能力仅保留接缝。优先 SQLite + node:sqlite、DSH 管理独立可信业务进程、薄事务协调、确定性权威解析；具体驱动、宿主拓扑及兼容迁移待 §6.5 DP-01–04 实证。未授权新工程、未批准公开 ABI 切换、未改变 rc.2/Atlas/FR/P2/EP。任务池以现行 Issue #5/#10/#8/#16/#23 为准，#11–14 Deferred，#17–20/#24–26 not_planned（非完成），不复活旧任务。未决重大契约及 T-DoD 见 §6.5。

### 1. 数据库选择与部署

首选 SQLite（本地嵌入、关系事务、索引与有界关系查询），PostgreSQL 为实际多客户端共享数据服务/写并发需求出现后的候选，PGlite 为本地 PG 备选，DuckDB 后续只读分析，图/向量库仅在有实证查询需求时作可重建的授权派生索引。不能以多系统关系多就引入多套写权威。PGlite 官方 [about](https://pglite.dev/docs/about)、[getting started](https://pglite.dev/docs/) 表明 WASM PG 可 npm 分发与本地持久化但单连接，尚未检验该工作负载的 fsync/恢复/资源；[DuckDB concurrency](https://duckdb.org/docs/stable/connect/concurrency.html) 偏分析、不同写入并发模型；[PG isolation](https://www.postgresql.org/docs/18/transaction-iso.html) 与 [RLS](https://www.postgresql.org/docs/18/ddl-rowsecurity.html) 是未来服务端候选，RLS 不是 WorkNerve scope/fence 的替代。§6 源码证据复用。

驱动按 §12 最新用户确认采用 node:sqlite（[Node SQLite API](https://nodejs.org/api/sqlite.html)，现有 ADR0001 已有 Windows 合成切片实证），仅重大工程证据触发复审的备选 better-sqlite3（[source/README](https://github.com/WiseLibs/better-sqlite3)，[release notes](https://github.com/WiseLibs/better-sqlite3/releases)，发布版本的预编译分发实际闭包须核实）；不按 npm 包版本推断内含 SQLite 版本。真实 DSH/Node 可用性、SQLite 修复版本、取消/故障、离线依赖闭包均为准入条件。SQLite [WAL](https://www.sqlite.org/wal.html) 公告 WAL-reset corruption 修复 3.51.3 及后续（也有指定回补分支）；运行时核实 SELECT sqlite_version() 及适用修复/维护版本，不能以旧测试代替安全验证。无实际合规驱动则阻断选型，不能下载未审二进制、用户端编译或绕过内网。现有 ADR0001 仍适用其切片，不为理论改现有代码。

建议 WorkNerve 自有 DB 文件，单个受信 runtime 所有者维护全部必须原子提交的表族，不放入 DSH 会话库、不将数据库开放给 Adapter/Agent/UI。单 writer admission，默认选择一个连接由可信所有者管理；短读事务可按真实负载增加 read-only connections，但同主机、受保护路径、WAL checkpoint/长读预算及版本修复验证必需。同步 SQL 若占用 DSH 事件循环超出 P2/宿主交互预算，应将**事务协调与当前 fence 所有者一同**移至专用 trusted worker/进程，不能只拆 DB writer 然后以异步 RPC 猜测撤权顺序。Effect 内存队列不持有事实权威。当前不以 DB 文件建立每源独立库（跨域原子组不能拆），默认本地安全环境一库；多企业产品后置、安全分区仍强制。凭据秘密独立由 Broker 管理，SQLite 默认明文，不等同加密；DB/WAL/SHM/备份/日志都受企业允许的 OS ACL/目录、磁盘保护及保留规则保护，若企业要求加密且无法证明，则不得持久化该数据。禁止把 WAL 数据库放共享网络路径；备份采用一致快照/官方 backup 机制，不只复制活跃 .db；恢复后重新验证身份、权限和 guard，不回滚授权。

SQLite 初始候选配置：foreign_keys=ON（每连接核实）；journal_mode=WAL（真实文件系统验证）；synchronous=FULL（持久回执优先，[PRAGMA](https://www.sqlite.org/pragma.html)）；busy_timeout/队列预算有限且不阻塞宿主长时间；禁加载扩展、参数化预编译 SQL、受信静态 migration。STRICT/CHECK/复合 FK 在目标版本验证后使用。索引基于真实查询，避免把每个 JSON 字段索引化。数据库物理 formatVersion、语义/规则版本、rc.2 protocolVersion、view revision 独立。采用显式 SQL migration + 小型 typed repository（先不引入重 ORM，也不造通用数据库框架）；可逆查询构建器及驱动包装按实际实现证据选。SQLite→PG 不是仅换连接串，需 schema、隔离/锁、索引、迁移/回归；保留业务端口而非承诺 SQL 方言透明。

### 2. 数据结构及所有权（私有 schema 候选）

关键原则：来源事实分区与消费视图作用域不同。Source partition 由可信 C08 生成，包含 workspace/principal/sourceInstance/授权范围安全域；一名获准用户可有多个来源分区。跨源身份对齐、Resolution 及关系只在可证授权的消费上下文中建立，不默认把不同 principal 的数据合并。统一 EntityRef 不等于统一授权。私有键 `p` = authorizationPartition；`v` = 可信视图 scope key（principal/workspace/allowed partitions/operation scope + policy 等必要约束；实际版本/fence 独立）；`ek` = canonical EntityRef 的稳定无歧义 codec，或者等价复合键。每个跨记录引用含所属分区/视图和本地逻辑键，禁止仅凭 id join；对外仍用现行 rc.2 ID。源身份不含 revision、credentials 或 generation；logical collection key 遵 C08。内部整数 revision 用安全编码/BigInt 严格检查，不静默截断到 JS 安全整数之外；外部沿原 schema 允许的 revision 表达。

| 表族（示意名） | 逻辑主键 / 关键字段 | 所有权 |
| --- | --- | --- |
| source_identity | (p, source logical key); sourceInstanceId/resourceType/resourceScope/externalId/incarnation, entity ref, approved identity lineage | Data / identity |
| entity_material | (p,ek); type, validated material, source and revision, evidence references | Data / source material |
| assertion | (p,assertionId); ek, property, typed value, formation, authority classification, observed/valid time, rule version, evidence | Data / assertion |
| evidence | (p,evidenceId); SourceRef, observedAt, minimal approved locator/digest, ruleRef | Data / provenance |
| resolution / entity_view | (v,ek,property)/(v,ek); state, selected assertions qualified refs, quality, policy version, canonical payload; exact basis | Data / trusted resolution, view implementation; not two authorities |
| relation_material / identity_binding | (p,id); typed endpoints, context/validity, evidence/source refs | Data / relations; cross-source derived relation requires explicit verified authority and v scope |
| authorized_relation_view | (v,id); authorized endpoints and evidence-safe projection, basis | Data/Context authorized projection; rebuildable |
| business_event | (p,id); type, subject, occurredAt (typed TimeFact), observedAt, source/evidence/detection, lineage | Data / durable occurrence |
| read_checkpoint | (p,ReadUnitKey); cursorContractVersion, cursor, checkpointVersion, source read continuity | Adapter domain |
| capability_coverage | (p,instance,stream,capability,scope equivalent keys); source quality and approved coverage | Adapter domain |
| control_fence / knowledge_guard | (p,scope/instance/group); epoch, generation, guardVersion, approved digest and state | Authorization/Integration Control |
| commit_receipt / commit_change | (p or trusted transaction scope,commitId); digest, revision, outcome; durable bounded journal ordered by internal sequence and affected keys | Transaction coordination |
| authorized_view_state / authorized_view_delta | (v,viewRevision); base, current fence/semantic basis, durable projection when continuity can be proved | Context, rebuildable except retained delivery/continuity obligations |
| perception_state / attention_receipt / consumer_progress | (v,observationId or consumerKey); episode/seen/intent/outcome/cursor, nextDueAt, evaluation basis | Perception; durable non-rebuildable read/notification history separated from derived risk |
| agent_binding / integration_asset / instance / feedback_case | scoped stable record ID, domain state, version, evidence/approval refs | CTX/T05/T06 respectively |

Above is a logical storage design, not executable DDL or final key codec. Relations within source use composite FK where structurally appropriate; cross-source references are qualified material references plus trusted identity/closure validation, not a fake single-source FK. Use normalized identity, references, property resolution, event and index columns plus validated canonical/extension payload JSON for variable domain shapes; one write authority. Store/assertion evidence many-to-many link tables where required (no unvalidated JSON refs). Do not manufacture event timestamps; null, unknown, missing, deletion distinct per rc.2. Public canonical entity projection and resolution atomically coherent, or invalidate public basis until correct; not two independently writable truths. Internal derived/rebuildable tables clearly marked; authority data, user seen/receipts and unresolved trusted control must not be casually discarded.

Primary query indices: assertion(p,ek,property), entity_material(p,type,ek), source_identity(p,source logical key), relation_material(p,type,fromKey)/(p,type,toKey), authorized_relation_view(v,type,fromKey)/(v,type,toKey), business_event(p,subjectKey,observedAt,id) (business occurrence sorting respects TimeFact), commit_change(internalSequence,scope), read_checkpoint exact key, perception nextDueAt by scope and due state. More indices by EXPLAIN/actual load; public queries never traverse unauthorized vertices then hide them, use trusted authorized projection first. Cross-source materialization with missing authority cannot elevate fallback source. No FTS/vector in initial design; derived index must obey current authorized graph and current guard.

```mermaid
flowchart TD
 A[Authorized source material / Adapter] --> B[Validated unit]
 B --> T[Transaction owner and fence]
 subgraph DB[One trusted durable DB boundary]
 S[Source identity / entity material]
 E[Assertions / evidence / relation / event]
 R[Trusted resolution and authorized view basis]
 C[Checkpoint / coverage / capability]
 F[Control fence / knowledge guard]
 J[Commit receipt / durable change journal]
 O[Perception seen / intent / receipt / cursor]
 K[Binding / Integration / Feedback records]
 end
 T --> S
 T --> E
 T --> R
 T --> C
 T --> F
 T --> J
 T --> O
 T --> K
 J -.wakeup only.-> V[Authorized Context]
 R --> V
 V --> P[Reactive and Perception]
 P --> T
 V --> U[Capability / UI / Agent delivery guard]
```

### 3. Data Kernel + Transaction 的代码位置和接口

```text
packages/worknerve/src/
  kernels/data/
    domain/          # identity, authority resolution, relation/evidence/event invariants
    application/     # reconcile/materialize/read authorized facts
    ports/           # fact reader, qualified references, owned repository interfaces
  kernels/transaction/
    commit-read-unit.ts
    commit-observation.ts
    receipt.ts
    journal.ts
    ports/           # atomic store / recovery, narrow transaction commands
  kernels/authorization/
    domain/          # policy/decision
    application/     # mint scoped handles, revoke, coordinate fences
    ports/           # current fence and trusted caller
  infrastructure/persistence/
    sqlite/          # connection owner, repositories, prepared SQL
    migrations/      # static, versioned, checksum, verification
  domains/adapter/   # ReadUnitKey / checkpoint and coverage semantics
  domains/context/   # authorized query, projection, subscriptions
  domains/perception/# evaluation, personal state, receipts and due work
```

File names illustrative; `kernels/transaction` is Data Kernel shared commit mechanism, not a second domain authority. Infrastructure implements ports, pure domain does not import DB driver/Effect. Application invokes narrow transactions via Effect runtime bridge; no DB handle exposed. Commands typed in trusted boundary, not public wire schema, no general execute SQL/transaction callback to external modules. Interface shape (reuse exact C08 types; these labels are not new protocol):

```ts
interface CommitPort {
  commit(unit: ValidatedReadUnit): Promise<Result<CommitReceipt>>;
  lookupReceipt(key: TrustedReceiptKey): Promise<Result<ReceiptLookup>>;
}
interface AuthorizedFactReader {
  snapshot(scope: VerifiedReadScope, query: BoundedQuery):
    Promise<Result<AuthorizedSnapshot>>;
  neighborhood(scope: VerifiedReadScope, query: BoundedRelationQuery):
    Promise<Result<AuthorizedNeighborhood>>;
  changes(scope: VerifiedReadScope, base: ViewRevision):
    Promise<Result<VerifiedDeltaBatch | ResnapshotRequired>>;
}
```

VerifiedReadScope, ValidatedReadUnit, TrustedReceiptKey internally minted/nonserializable runtime capabilities or equivalent verified handles; branded TS alone not security. Receipt lookup checks current authority and digest/partition so no hidden outcome disclosure; trusted recovery may inspect private receipt without making it public. All I/O outside write transaction. Large pure reconciliation can be precomputed from a consistent authorized input and committed only if **all** relevant material/policy/fence basis still matches (including empty membership/competing assertion insertions); otherwise bounded re-evaluation. Cross-domain transaction is explicitly defined command with participants owning their writes, not generic repository giving permission to mutate all tables.

### 4. Commit, projection, and fault behavior

```mermaid
sequenceDiagram
 participant A as Adapter application
 participant V as Trusted validation
 participant T as Transaction owner
 participant D as SQLite
 participant C as Authorized Context
 participant P as Perception
 A->>V: Read unit / approved versions / source observations
 V->>V: Normalize, validate, calculate candidate outside write transaction
 V->>T: ValidatedReadUnit / id / digest / expected basis
 T->>D: BEGIN IMMEDIATE, verify current epoch/generation/guard and checkpoint
 T->>D: Check exact receipt and all input versions
 alt same committed id and digest, currently allowed
 D-->>T: Existing receipt; no new write/event
 else valid new unit and current basis
 T->>D: Apply facts/relations/evidence/resolution/events/checkpoint/coverage/journal/receipt atomically
 T->>D: COMMIT
 D-->>T: Durable success
 T-->>C: Wakeup, not authoritative delivery
 C->>D: Consistent authorized basis / journal
 C->>P: Eligible events and affected dependencies
 P->>T: CAS personal state + intent/receipt + cursor
 else stale/conflict/invalid
 T->>D: Rollback; do not advance cursor
 end
 Note over T,D: Uncertain commit outcome: reconcile durable receipt before retry
 Note over C,P: Final fence recheck before delivery; old views invalidated
```

Commit steps: trusted admission→bounded network/map→validation→single owner transaction admission→durable fence, exact receipt identity and digest, checkpoint & version comparisons→reconcile safe qualified records/closed references→write all required authoritative changes & internal journal and receipt→commit→notify outside txn. Duplicate replay of same digest returns authorized prior outcome, not a new event; mismatching digest integrity failure. Reject stale basis/epoch/generation/guard before write, no partial watermarks. No network/model/long worker wait inside transaction. Known revoke closes local admission/delivery immediately; writer and persistent revoke are serialized in one trusted boundary; already-linearized commit may complete privately, cannot be newly served under old permission. Ack revoke only on proven durable update, persistence failure fail closed across restart. Cancel is not rollback evidence; unknown outcome lookup receipt, if no receipt and state recovery proven safe, retry same unit key/digest/current authorization; no blind advance. Source failure doesn't invalidate independent others; no unauthorized replay. Corruption/failing rollback isolate owner, no silent reset of authority; derived index rebuild only from safe input, not clearing seen/receipt.

Internal journal sequence not public revision. Initial authorized baseline + durable delta only if compatible current scope/fence/semantic lineage and continuity verified; rc.2 baseRevision must match, revision monotonic not necessarily +1. Initial implementation may use snapshot invalidation fallback where reliable delta not yet proven, but final PER/CTX requirements and FR not waived. Internal journal wakeups may coalesce; business occurrence/receipt durable. Consumer cursor, due work and attention intent atomically persisted; compaction only after relevant durable obligations and retention policy, gap -> authorized resnapshot/recovery (history only when live continuity unproven). Restore from backup reverify current guard/epoch and cannot resurrect old permissions or claim all missing notifications were sent.

### 5. Example and test gates (same C08/PER/FR/P2/EP)

Synthetic REQ-050 deployment: authoritative demand source schedule Dec18→20, test platform says Dec19 without schedule authority. Commit holds separate assertion/evidence and authoritative resolution, event only when comparable business change, checkpoint and receipt same transaction. Agent/UI get allowed view; another user's unseen partition does not affect visible count/path/revision. Later same observation corrected Dec20→21 = knowledge, no business occurrence and no parent cursor advance; quarantine suppresses until verified CAS. DEP-7 failure updates relevant user's view, Perception reevaluation stores own observation/intent/cursor without modifying formal requirement. New system knowledge/task plan may reference this identity but retains separate own state, no invented write scope.

Independent expected tests: (1) inject crash before/after COMMIT/after response lost; exact receipt & fact/checkpoint/event atomic; (2) same digest repeat/no extra event, different digest same key conflict; (3) stale checkpoint/epoch/guard plus revoke race and unknown commit; (4) missing evidence, hidden intermediate edge, hidden authority conflict, different principal / source, no leaked public revisions or counts; (5) graph cycles, empty predicate→new item, bounded query, snapshot/delta base mismatch and journal truncation; (6) full-disk / SQLITE_BUSY / IO error / failed migration / backup recovery, authority fails closed and revocation not restored; (7) baseline P2 500 requirements plus existing §10 synthetic 1k/10k/100k entities at measured relation densities, realistic concurrent DSH generation, measure p50/95/99, RSS, event-loop delay, WAL, transaction hold/queue, index query plan; (8) actual Windows/npm-only approved host, DB file access and credentials isolation, secure backup/retention. No arbitrary timing promise; use existing P2/EP/FR conditions, benchmark before locking runtime placement. Check WAL actual patched engine, driver API, no user compiler, prepared SQL/extension disable; test fixture and independent oracle kept separate. Database schema details next: exact physical fields/codecs/migrations for all current domains after user approves DB direction and core data model; no full executable schema, dependency install, workload benchmark, test or engineering change performed this round. Candidate DB SQLite + node:sqlite primary driver, alternate only based on evidence; no extra release requirements.

### 6. DD-01.2 字段、关系、索引及数据生命周期（2026-12-09 Phase II 收敛设计）

基准 1d2d098817bab28f19b95cd8ee1701ee273048f0，用户继续详细设计，不视为最终批准 SQLite/driver。沿本节 §2–5、SEM-005、C08、PER-005、CTX-04；以下为私有 schema 的工程化字段与命令约束，不增 rc.2 字段。现行 [sim03 adapter](../../src/sim03/adapter.ts) L71/L96–104、[sim03 runtime](../../src/sim03/runtime.ts) L53/L87–117/L151–172、[sim04 rules](../../src/sim04/rules.ts) L128–170 已采用 JSON tuple key、SQLite scoped checkpoint、revision、BEGIN IMMEDIATE；正式 C08 codec 与 scope 仍需完整兼容审计。现有代码不移动。

**六个数据区及唯一所有权**：Canonical（Data，source_identity/entity_material/assertion/evidence/relation/identity_binding/resolution/event）；Control（Authorization/Integration，partition/fence/guard/instance）；Acquisition（Adapter checkpoint/coverage，Transaction receipt/journal）；Projection（Context，authorized_view_state/entity_view/authorized_relation_view/delta）；Perception（personal state/receipt/progress/due）；Domain records（Binding/Integration/Evolution，未来系统知识/计划/执行不提前建表）。同一物理库并非公共可写表。Transaction 仅协调命令、各领域拥有数据语义。Resolution 归 Data 可信权威计算，Context 只投影，不独立重新选权威。

#### 6.1 键、类型与表约束

- `p` 为可信持久来源分区（workspace/principal/sourceInstance/许可范围/安全域的无歧义身份），不包含 epoch 或 generation；scope 变化不默认继承旧分区。 `v` 为稳定可信消费视图身份（principal/workspace/授权范围和操作目的/投影定义），与 view epoch、basis、revision 分离；`o` 为 PER 稳定个人观察域（principal/workspace/必要安全分区），不是 UI 查询/过滤器 v。一个 observation 可投影到多个 v，但 seen/episode 不复制。
- `ek` = C08 tuple [namespaceId,type,id]，`sk` = [sourceInstanceId,resourceType,resourceScope 或明确缺失标记,externalId,incarnation 或明确缺失标记]，不含 revision。区分未提供、空值、字符串 "null"；无隐式 trim/case folding。基于现行 JSON tuple codec 审计后锁定兼容表示，历史迁移显式 ADR，不静默换身份。Private composite keys 包含 p/v/o；跨记录 ref 带 owning scope 和 logical key。允许 SQL TEXT 复合键，非全局裸 id。opaque source cursor/版本字符串不能按数字或字典序跨源比较。
- SQLite private version/sequence 用 INTEGER 有符号 64 位，并在 Node 读写验证 BigInt/安全范围；rc.2 公共 revision 仍按其整数 schema 与 TS 安全整数，逼近上限须显式兼容迁移而非回绕。TimeFact 保留 JSON typed point/interval/uncertain/unknown/calendarRef，不强制 epoch timestamp；observedAt 是已知真实观测 instant，索引使用规范化 UTC instant 或等价排序列，保留必要原证据。JSON TEXT 仅通过受信 serializer/schema 验证、SQL json_valid 作为补充；Assertion.value 可能合法 JSON null，SQL NULL 仅表达字段缺失/不适用，不把 null 当删除。摘要绑定确定的规范字节/codec/version 和命令范围；重试复用同一精确已校验输入，不能任意 JSON.stringify 对象键序假设规范。不可变 Artifact digest 仍 ED04。
- PK/FK 明示复合范围、NOT NULL、STRICT/CHECK、外键按每连接启用；限制跨安全域引用，所有 Evidence/Assertion/Resolution/Relation/Event 引用闭合由受信事务核对。FK 只能验证存在不能验证实际授权；跨来源关系和 resolution 的多来源 qualified ref 不用假单分区 FK，使用明确 link 表及允许集合/权威策略校验。数据行删除默认 RESTRICT/显式回收，不用级联删除造成事件/证据/receipt 遗失。

**DK-A01 私有 codec 与公开 ABI 分离。** 私有 EntityKey 为扁平三元组，ResolutionKey 为扁平四元组，SourceKey 的 resourceScope/incarnation 缺失用私有 JSON null（源 Schema 对外可选非空字符串，缺失应省略）；拒绝不合法 Unicode，UTF-8 紧凑固定顺序，无 trim/case/Unicode 归一化，不把字符串 ID 转数字；QualifiedRef 带所属 p，ReadUnitKey 复用 C08。完整内容 digest 另按版本化精确字节契约，不能用任意对象序列化替代；评估 JCS 不等于采用。

**DP-01 已证静态兼容差异（Design Gap）**：C08 §4 规定 resolution 扁平四元组，relations/bindings/evidence/assertions/events/capabilities 单元素元组，Delta revision 单调不必 +1；[历史 exchange.py](../../reference/S1-RC02-05/exchange.py) L5–13/L20–35 使用嵌套 resolution 元组、裸 id/key、强制 +1。SIM03 adapter L71–72 与 SIM04 rules L128 仅证明部分 JSON tuple 实现，非完整对外 ABI。禁止同一授权流混用 codec；保留历史参考及 oracle，不改旧测试迁就新实现。先枚举现有 producer/consumer/持久基线，交叉运行各集合 put/remove、Unicode、缺失与字符串 null、重复/乱序/间断 revision；锁定唯一 C08 ABI 或经独立兼容 ADR 选择已有等价表示，需换编码时以新授权 Snapshot 重置旧 Delta 基线，禁止静默换身份/降验收。未通过时仅可用合法 Snapshot 降级，不声称可靠 Delta。

以下为当前切片字段草案，括号为 PK、分号后为必要其余字段；具体表名/局部优化可由 Codex 在授权后调整。rc.2 原始 schema 字段与 private lineage 同时保留，不能据此省略现行 required 属性。

| 表 | PK；必要字段及约束 |
| --- | --- |
| authorization_partition | (p); workspace, principal, sourceInstanceId, verifiedScopeRef, securityDomain, state, version；仅可信创建 |
| control_fence | (p,instanceId,scopeKey); accessEpoch, generation, state, version, approvedArtifactRefs；授权和实例代次分离，scope 关系明确 |
| knowledge_guard | (p,instanceId,groupKey); guardVersion, state, approvedTargetDigest, reason/evidence refs, correction receipt；generation 与 guard 绑定检查 |
| entity_material | (p,ek); namespace/type/id, validated source material, sourceRevision, materialVersion, sourceRefs, lineage |
| source_identity | (p,sk,bindingVersion) 或等价历史+head；ek, state, identity policy/version, proof ref；(p,sk) active mapping 唯一（partial unique 或等价约束），retired 历史独立；禁止凭 revision/文本相似生成新身份 |
| evidence | (p,evidenceId); qualified SourceRef, observedAt, approved locator/digest, ruleRef, lineage |
| assertion | (p,assertionId); ek, property, slotKey, valueJson, formation, authority, observedAt, validTimeJson, sourceRevision, ruleRef/version, lineage；不可变陈述版本，非自报 authority 决策 |
| assertion_head | (p,slotKey); assertionId、version；复合 FK (p,slotKey,assertionId) 指向 assertion 对应 UNIQUE；只由可信协调器按可证源顺序推进 |
| assertion_evidence | (p,assertionId,evidenceId); 两侧复合 FK；跨源证据另走 qualified link+授权验证 |
| relation_material | (p,relationId); type, fromKey, toKey, contextRefs, role, semanticKey, validFrom/To, source/evidence links, lineage |
| identity_binding | (p,bindingId); canonicalRef, externalIdentity, active/retired, evidence links；非 AgentBinding；source_identity 的 rc.2 投影或等价物化，不为第二写权威 |
| resolution | (resolutionScope,ek,property); state, optional valueJson, policyRef/version, quality, exact input basis；selected/competing assertion qualified links |
| business_event | (p,eventId); type, subject, related, occurredAtJson, observedAt, detection, label, source/evidence links, arrival/description/severity when present, private correction lineage |
| read_checkpoint | (p,unitKey); instanceId,streamKey,capabilityKey,scopeKey,cursorContractVersion,cursor,checkpointVersion,continuity proof；CAS |
| entity_membership | (p,unitKey,ek); exact supported material/basis version, membership state；FK 到 unit/entity |
| assertion_membership | (p,unitKey,slotKey); exact assertionId, membership state/version；复合 FK 到 unit 和对应 assertion 版本 |
| relation_membership | (p,unitKey,relationId); exact supported relationVersion, state；对应版本证据与端点闭合 |
| capability_coverage | (p,unit/capability scope); declared/approved/available state, coverage, freshness, evidence, basis；按 C08 投影 key |
| commit_receipt | (trustedCommitScope,commitId); commandWindow, digest, kind, internalSeq, outcome, committedAt, receipt formatVersion, relevant partition/lineage；成功写入与事实同事务 |
| command_window | (trustedCommitScope,windowId); owner/recovery incarnation, admission state, monotonic close floor 或等价不可重用标识, outstanding outcome obligations；关闭后不得重执行 |
| commit_change | (internalSeq); trustedCommitScope, commitId, cause, qualified changed keys/old-new membership summary, retained safe lineage；unique receipt link；内部非公开流 |
| authorized_view_state | (v); epoch, revision, basis, compatibility, digest, validity/continuity, last private journal cursor；失效与 revision 独立 |
| entity_view / authorized_relation_view | (v,entityKey or relationId); validated authorized payload, basisRevision, type and safe endpoint indices；可重建 |
| authorized_view_delta | (v,epoch,revision); baseRevision, commitId, cause, validated mutations/digest, basis；仅证明连续时保留 |
| perception_state | (o,observationId); stable event/signal key, episode identity, condition/eligibility/seen dimensions, evaluatedBasis, nextDueAt, version |
| attention_receipt | (o,observationId,intentKey); qualified observation version/evidence, delivery outcome/unknown, seen command ref, actual time；不得因重启或 scope 切换制造新 occurrence |
| consumer_progress / due_work | (o or verified consumerScope,consumerKey)/(o,workKey); last durable cursor, basis, mode / nextDueAt, due reason, version；与观察状态同事务 |
| agent_binding / integration_asset / adapter_instance / feedback_case | scoped domain record id; domain-specific version/state, approved/evidence refs；精确字段在对应领域详细设计，禁止假装本轮已完成这些域 |

ResolutionScope 不是任意客户端 v：由可信权威规则在可比较、被许可的完整候选集合与属性级策略中确定；消费 v 只从该可信结论/合法降级生成授权视图。不得以用户看不到胜出来源为由选择次权威并标正式；无合法证据则 unknown/省略，连竞争来源数量也不可泄露。大规模 resolution/view 更新可在同一写事务标记旧 basis invalid，之后按新 basis CAS 重建；新正式事实和旧视图不能作为同一有效快照交付。隐藏来源变化不应无端推动对外 revision；可证明仍安全相同授权结果时不变，否则保守安全失效且不泄露私有原因。

**DK-A02–06 事实与采集归属**：Entity 身份载体 → 来源材料/证据 → Assertion 版本 → Data 所有的 Resolution → Context 授权投影。SlotKey 由稳定 SourceIdentity、EntityKey、PropertyKey、可证稳定语义区分键组成，不含 runId；旧 Assertion 不参与当前事实竞争，Head 只按可证同源顺序/获准纠偏推进。同版本异内容隔离，不能 LWW；跨源 revision 不可比。证据、陈述、关系版本在合法保留期内可追溯，纠偏不篡改发生历史。没有全量 Event Sourcing、通用时态库或万能 EAV 需求。实体 material 不作为可独立修改的正式属性权威。

ED05 完整权威范围且可证缺失语义才允许负向变更，partial 仅获准独立正向组，不推进父 cursor。A/B 重叠 scope 支持对象但 A 独占日期：退出 A 后对象仍在，日期无支持不能提供；若 B 只支持旧日期 V1 而 A 支持 Head V2，退出 A 不自动提升 V1，只有 SEM-005 明确合法陈旧策略且证据/授权仍成立才降级。跨分区独立验权；membership 不替代授权。证据、关系版本与业务事件的闭合检查、退役/evict/retract/correct/invalidate 分离依原契约。

权威解析：①从可信策略取得预期权威来源（包括未连接/缺失的高权威源）、属性/时间/上下文及一致性组；②读取 Head、精确 membership、覆盖与证据，核对版本/身份/guard/可信解析权限；③最高适用权威可证且同级一致→resolved；同级不同值→conflicting；不可证→仅明确获准降级/合法陈旧，否则有缺失证明→absent、无证明→unknown；④跨属性组验证，不能拼出不存在的业务状态；⑤同一提交写 Resolution 或原子失效，Context 仅投影，不因过滤隐藏来源升权。FactQuality 表达独立时效、可用性、一致性、访问；不新增状态、不泄露隐藏来源数量。策略采用确定性 TS 与可信配置，不预建通用规则引擎。[参考 resolution.py](../../reference/S1-RC02-05/resolution.py) L4–19 证实属性级来源排序/同级冲突，但只对已有候选排名，缺预期权威、当前授权/覆盖、版本 head 和属性组；不能直接用作正式实现。

```mermaid
flowchart TD
 A[Approved source / scoped read unit] --> B[Stable identity and material]
 B --> C[Evidence and versioned assertions]
 U[Exact unit memberships] --> C
 C --> H[Current verified heads]
 P[Expected authority and group policy] --> R[Trusted resolution]
 H --> R
 R --> V[Authorized projection and closed references]
 V --> X[Context / Atlas / Perception / Agent]
```

#### 6.2 最小关系及索引设计

```mermaid
erDiagram
 AUTHORIZATION_PARTITION ||--o{ ENTITY_MATERIAL : owns
 AUTHORIZATION_PARTITION ||--o{ CONTROL_FENCE : owns
 ENTITY_MATERIAL ||--o{ SOURCE_IDENTITY : identifies
 ENTITY_MATERIAL ||--o{ ASSERTION : subject
 ASSERTION ||--o| ASSERTION_HEAD : current
 READ_CHECKPOINT ||--o{ ENTITY_MEMBERSHIP : owns
 ENTITY_MATERIAL ||--o{ ENTITY_MEMBERSHIP : supports
 READ_CHECKPOINT ||--o{ ASSERTION_MEMBERSHIP : owns
 ASSERTION ||--o{ ASSERTION_MEMBERSHIP : exact_version
 READ_CHECKPOINT ||--o{ RELATION_MEMBERSHIP : owns
 RELATION_MATERIAL ||--o{ RELATION_MEMBERSHIP : exact_version
 ASSERTION ||--o{ ASSERTION_EVIDENCE : links
 EVIDENCE ||--o{ ASSERTION_EVIDENCE : supports
 ENTITY_MATERIAL ||--o{ RELATION_MATERIAL : local_from
 ENTITY_MATERIAL ||--o{ RELATION_MATERIAL : local_to
 ENTITY_MATERIAL ||--o{ BUSINESS_EVENT : local_subject
 RESOLUTION ||--o{ RESOLUTION_ASSERTION : selects_or_competes
 ASSERTION ||--o{ RESOLUTION_ASSERTION : qualified_ref
 COMMIT_RECEIPT ||--|| COMMIT_CHANGE : committed_change
 AUTHORIZED_VIEW_STATE ||--o{ ENTITY_VIEW : projects
 AUTHORIZED_VIEW_STATE ||--o{ AUTHORIZED_RELATION_VIEW : projects
 AUTHORIZED_VIEW_STATE ||--o{ AUTHORIZED_VIEW_DELTA : versions
 PERCEPTION_STATE ||--o{ ATTENTION_RECEIPT : observes
```

ER 图展示主要关系，不将跨源 resolution/edge 误读为物理单分区 FK；COMMIT_CHANGE 对可消费业务提交一条 durable journal 主记录，独立控制/失败诊断不一定产生业务变更。不存在对全部正式事实通用级联删除。索引首选 `entity_material(p,type,ek)`, `assertion(p,ek,property)`, `source_identity(p,sk)`, `relation_material(p,type,fromKey,toKey)` 与反向索引, `business_event(p,subjectKey,observedAt,eventId)`, `authorized_relation_view(v,type,fromKey,toKey)` 与反向索引, `commit_change(internalSeq)` 及经证实需要的分区/序列索引, `due_work(nextDueAt,o,workKey)` 只含活动可调度项。按实际查询计划测定覆盖索引，不重复 PK 索引。授权关系读取只在 v 的安全子图 BFS/有界递归，节点/边/深度/时间预算、环 visited set、稳定排序、明确截断；禁止通过隐藏桥节点抵达可见终点。关系层级与 Atlas UI 展开层级独立。

#### 6.3 提交命令及并发

下列为内部接口示意，使用 C08 已有 Result/Failure，不能通过外部 DTO 自造可信 handle。

```ts
type CommitBasis = {
  partition: VerifiedPartition;
  unitKey: ReadUnitKey;
  accessEpoch: string;
  generation: string;
  guardVersions: readonly GuardBasis[];
  checkpointVersion: string;
  inputBasis: VerifiedInputBasis;
};
interface TrustedTransactionPort {
  commitReadUnit(unit: ValidatedReadUnit): Promise<Result<CommitReceipt>>;
  commitCorrection(plan: VerifiedCorrectionPlan): Promise<Result<CommitReceipt>>;
  commitObservation(plan: VerifiedObservationUpdate): Promise<Result<ObservationReceipt>>;
  lookupReceipt(key: TrustedReceiptKey): Promise<Result<ReceiptLookup>>;
}
```

CommitBasis 含所有相关版本（包括旧/新 membership、空集合谓词和策略）；large evaluation 在事务外完成时 CAS 复查全 basis，不只看被选中 assertion。commitReadUnit 依次 admission→当前授权/guard 与 exact digest→查询 receipt（同 ID+digest 已完成时在当前授权下返回安全旧 receipt，不因原 checkpoint 已推进而误判新写）→新事务才查 expected checkpoint/input basis/approved versions→合法 mutations/引用闭合→分配私有 monotone sequence，写事实/证据/事件/覆盖/水位/receipt/journal/必要视图 invalidation→COMMIT→wake。冲突同 ID 异 digest 必须隔离诊断；未知 commit outcome 必须 lookup durable receipt、核实 store 健康及合法重试，未证状态不得推进水位。commitCorrection 不推进 source checkpoint，guard verified 前不对外暴露；commitObservation 同事务 CAS observation/episode/receipt/consumer cursor/due work，不修改 source facts。业务对象 source event 与个人关注事件分开。

```mermaid
stateDiagram-v2
 [*] --> Prepared
 Prepared --> Rejected: auth / guard / input invalid
 Prepared --> Admitted: verified admission
 Admitted --> ExistingReceipt: same id and digest already committed
 Admitted --> Rejected: digest conflict or stale new basis
 Admitted --> Writing: new valid unit
 Writing --> RolledBack: proven rollback
 Writing --> Committed: durable commit proven
 Writing --> OutcomeUnknown: response lost or I/O ambiguous
 OutcomeUnknown --> Committed: verified receipt exists
 OutcomeUnknown --> RolledBack: recovery proves no commit
 OutcomeUnknown --> Quarantined: store not verifiable
 Committed --> Published: authorized projection after fence check
 Committed --> Suppressed: permission / guard / continuity blocks delivery
```

状态图为可信提交执行观察，不把 Prepared/Writing 当必须 durable 的事务内中间状态；Published 代表可证授权投影发布，不等外部用户已读或通知送达。事务持有期间不等待网络/模型/worker；撤权即时关闭 admission/delivery、与写入协调者线性化持久 fence；已开始且先线性化的提交可以私下完成但旧权限不能新交付。Effect cancellation 不证明 rollback。源故障与全库损坏不同：独立源降级保持其它来源运行，数据库不可信则隔离该所有者，禁止静默 reset。

**DK-B01–07**：Transaction 是薄的类型化领域命令协调（非任意 SQL/回调/通用事务框架）。初代采用分区 materialVersion + resolutionBasisVersion 或更保守的全局 CAS，涵盖空集合/负谓词、插入删除、旧新 membership、策略及跨源候选；不得只检查选中 assertion/对象版本。basis 由可信准备阶段产生，含 ownerIncarnation、相关 partitions/resolutions、checkpoint、fences、guards、policy/semantic version，观察命令含 observationVersion；不信任 Adapter 自报，冲突必须重新读取和计算，不替换版本号重放旧结果。准备/网络/模型/大规模计算在事务外，短事务验证并写入；授权变更、投影更新亦为窄内部命令。源提交/纠偏/观察原子组依上文，授权变更原子写 durable fence/失效记录；大投影可后置但旧 basis 同事务失效。

Command window 有界重试：同 scoped commitId/digest 且当前授权许可先查回执，不能被已推进 checkpoint 误拒；异 digest 隔离；新命令查 owner、window、basis。关闭 window 以前必须处理或明确隔离 outcomeUnknown/未完成义务，关闭不可重开，清理 receipt 后仍拒绝旧命令；历史 receipt 查阅另验权限。正常重启不得复用已关闭窗口，恢复/无法确认连续性废弃旧 handle/window 并生成新 incarnation；旧备份不能作为命令未执行的证明。Commit outcome unknown 先查健康库的 durable receipt，缺失且不能证明未提交则隔离，不盲重试。内部 seq 与 public revision 分离，digest 排除 generatedAt 等非业务可观察变化；同内容/隐藏变化不可直接推进 public revision。

唯一可信 Writer 首选 DSH 管理独立业务进程，fence coordinator、命令准入、事务 owner 同一可信线性化边界。OS 排他所有权、文件 ACL（DB/WAL/SHM/backup）、peer 身份与命令作用域、启动 incarnation、释放/接管证明缺一不可；PID/端口/SQLite 锁单独不能证明安全所有权。Adapter/Mapper/UI/Agent 无文件/SQL 访问，跨进程重验可信主体及 scope，不传可伪造 brand。已知 revoke 先封 admission/delivery，不排普通工作队列；已先线性化的提交可私下完成，旧 scope 不可新交付。revoke ACK 仅 durable fence 验证后。最后 handoff 在可信 sink 边界重新核验，不能 assertCurrent 后 await send；DSH 不具备可证交付边界则该路径 blocked。未知远端撤权按批准证明时效，不承诺瞬时发现。DP-02 与 §15/DD-02、DD-06 联合实证；不提前指定 IPC 库/Windows 锁实现。

##### Effect / node:sqlite 实际集成（2026-12-09；Proposed / 工程实施候选）

基准 `26ed23877f02945a3b7d441f8bacb697585805d1`；复读 GOV003/002、C08（§2–6）、§12、J03、DD01 已有原子组与 DP01–04。用户已确认 node:sqlite 驱动及技术净收益原则；本轮推荐 Effect 4.2 稳定核心用于内部运行编排，原生 node:sqlite + 窄 typed repository 为持久化默认，不为技术同源强制采用 Effect SQL。此细化待确认；不修改原权威接口、rc.2、#10、FR/P2/EP、已有授权。

**1. 收益与实际边界。** [Effect v4 Runtime](https://effect.website/docs/v4/runtime)、[Scope](https://effect.website/docs/v4/resource-management/scope)、[同步 Effect.try](https://effect.website/docs/v4/getting-started/creating-effects) 的成熟机制可复用，避免自行实现通用异步资源框架。当前 [SqliteClient](https://effect.website/docs/v4/api/sql-sqlite-node/SqliteClient) / [Migrator](https://effect.website/docs/v4/api/sql-sqlite-node/SqliteMigrator) 文档标记 unstable；SQL 驱动已提供串行连接、statement cache、WAL、BEGIN IMMEDIATE、备份等，但不能代替业务 fence/basis/receipt/journal 或解除同步查询阻塞。当前文档展示默认 busy wait 5 秒且写连接显式事务即取写锁；不能直接继承这些运行策略作为产品性能承诺。直接 SQL 的窄 adapter 已能承接本轮固定原子组；仅当同一 representative command 的真实对比证明 Effect SQL 能明显降低安全事务/资源/错误处理或迁移维护成本，且全部原预期保持，才替换此私有实现。普通 query template、统一框架外观或小幅行数节省不足以证明收益；不要求为 Kysely/ORM/SQL builder 再做专项。

```mermaid
flowchart TD
 H[DSH plugin supervisor / actual sink gate] <-->|versioned validated DTO| A[Native IPC / application facade]
 subgraph W[One trusted business runtime]
 A --> R[Effect ManagedRuntime / one composition root]
 R --> S[Scoped fibers / bounded tasks / schedule / cancellation]
 S --> D[Domain application / pure evaluators]
 D --> P[Typed trusted command and authorized read ports]
 P --> C[Single transaction and control owner]
 C --> Q[Narrow typed repository / prepared SQL]
 Q --> DB[(node:sqlite)]
 DB -->|committed journal / obligations| J[Reactive coordinator]
 J -->|best effort wake / durable catch-up| S
 end
```

图是运行协作，不改变 §13.6.2 import DAG；实际宿主交付仍经 H2 gate，纯域不 import DB 或 Effect runtime 实现。共享连接不是共享数据权限。禁止可信外部 Adapter/Agent/client 直接持有数据库、generic SqlClient、SQL runner、transaction callback 或任意 branded handle。

**2. 文件和运行机制落点（在 J04 既有 package 内，文件名仅示意，不建新包）。** runtime/composition 持一个 ManagedRuntime、Layer wiring、startup/shutdown；runtime/scheduling 复用 Effect Scope/Fiber/Queue/Schedule/Clock/取消及有界 admission；infrastructure/sqlite 持 Database、migration、prepared statements、错误转换与行校验；kernels/transaction 持唯一受信 command runner 和静态事务组；kernels/authorization 持授权策略、可信 control/fence/guard；kernels/data 持事实/身份/证据/occurrence owner；kernels/reactive 持 journal/dirty/due/consumer progress。领域 application 只调用窄 ports，纯规则仍为纯 TS。Effect 类型只在受信应用编排/infra 使用，公共 facade 保持 C08 Result/Failure、Promise/DTO，SDK 不依赖 Effect；不暴露第二 DI 或数据库框架。原 §14 TrustedTransactionPort 保留四个命令/查询；补充授权变更与 guard release 仍走已设计窄可信 control port，不给领域任意事务 lambda。

**3. 启停及实际事务边界。** Supervisor 启动一个可信 incarnation，先关闭 admission/delivery；验证 owner 排他及 ACL、目标 Node/SQLite source ID/修复、制品与 schema，打开唯一连接，配置并核验 foreign_keys/WAL/synchronous/扩展限制、执行允许 migration，恢复 fences/guards/receipt/dirty/due，并核实当前真实权限后才开放获准 facade。未知失败、迁移异常或恢复不可信时 blocked/recovery-required，不创建空 DB 伪成功。Effect.acquireRelease 适合管理连接生命周期，但 Scope close 本身不能保证所有使用者已经终止；明确先关 admission/本地交付、停止新任务、cancel 并等待/cooperatively drain 运行者，处理已开始 commit 的证据或未知结果，再释放连接与 runtime。父进程退出、非合作执行者、crash 由 supervisor 按 H1/H2/DP02 恢复，不假称 finalizer 在强制终止时必执行。

调用流程：外部 I/O、规则求值与大量数据准备在事务外，可信准备生成 ValidatedReadUnit/VerifiedInputBasis。Effect Fiber 等待有界准入；写入者拿到静态短命令后重验当前许可/控制及 exact digest，进入同一受信连接的同步事务组，不允许 yield、await 网络、模型、IPC、回调领域代码或长计算。对于新写在事务内核实持久 fence/guard/generation/checkpoint/basis，分配内部序列，写该命令的事实/证据/关系/occurrence/coverage/checkpoint/receipt/journal/dirty；旧合法 same-key+digest receipt 在当前权限下先查询并返回安全结果，不因原 checkpoint 已推进重复写；异 digest/已关闭窗口拒绝。COMMIT 可证后才返回成功及 best-effort wake；失败必须按实际 DB 状态确认 rollback 或 outcomeUnknown，不能 catch 就宣称 rollback。同步调用由 Effect.try 等稳定构造封装预期异常（非把所有错误当 defect），用明确的 commit outcome 类型保留错误分类；Effect retry 不盲包整个事务，取消/超时不证明 rollback。接口示意：

```ts
// 私有伪代码，沿原 TrustedTransactionPort / Result / Failure；非已存在或已编译实现。
// 只允许此受信 owner 调用固定同步命令，不把 transaction(fn) 暴露给领域。
const commitReadUnit = (unit: ValidatedReadUnit) =>
  commandRunner.submitReadUnit(unit); // bounded, serialized; Result<CommitReceipt>
// runner 内执行已验证的 static SQL group；资源生命周期与排队由 Effect 管理。
// IPC/facade 只转换安全结果，不能透传 DB exception / SQL / hidden counters。
```

**4. 控制与性能不能依赖框架魔法。** 业务进程使用同步 node:sqlite，Effect Fiber 不等于独立线程，不能抢占已运行 SQL 或同步 busy wait。控制入口/普通命令有独立准入预算；已知撤权或隔离在获准 host/control 入口先关闭相应本地 gate，不在普通采集 FIFO 尾部等待。DB owner 在实际可执行边界优先处理控制、持久 fence 与普通写同序；未获 durable ACK 不宣称全局撤权完成；同步阻塞期间不能承诺实时处理新控制消息，业务进程一旦收到控制立即拒绝后续相关准入/交付。实际 sink 不允许“先查授权再异步 enqueue”的竞态，H2 无真实排序/取消证明则敏感交付 blocked。查询按已批准索引、分页、输入/结果大小、短事务和有界 busy wait/资源预算；不因 Effect timeout 误称已经强制终止同步 SQL。若真实 H3/H5 证明无法满足控制/宿主预算，再评估独立可信 DB worker/分片读取，必须保留唯一事务线性化 owner、ACL/IPC 及当前授权，不能默认加第二 writer。禁止把 node SQLite diagnostics 的 expanded SQL（含绑定值）直接输出；[官方诊断说明](https://nodejs.org/api/diagnostics_channel.html#sqlite) 仅用安全 operation key、耗时、错误类别和经批准指标，原始 payload/凭据/隐藏计数不入日志。

**5. 最小工程验证，不新增任务或门槛。** 沿 H3/DP02/03/04/J05，单个 R-101 read-unit 使用同一固定 schema、输入、独立预期和目标 driver，确认正常提交/同键重试/异 digest/旧授权及 guard/完整 basis/负谓词、BEGIN 前/写入中/COMMIT 后响应丢失、重启 durable journal/receipt、SQLITE_BUSY/FULL/IO、同步长查询及 stop/reload。控制竞态以 H2 实际 handoff 为准；保留既有观察/纠偏原子组及原 37 P2、XCON、FR。记录实际版本/命令/预期/结果/日志与失败分类。若使用 Effect SQL 的同一最小命令能在不改 owner、原子组和 oracle 前提下实质减少维护/恢复成本，可选择该私有 adapter；否则直接使用 node:sqlite，不再扩大 SQL 库比较。只保留一套生产实现，不将两者包装成通用可插拔数据库平台。当前只完成文档/官方 API 核对及静态集成设计，未安装 Effect 或执行 Node26/Windows/真实 DSH、SQL 原子性、取消/并发、资源或 A/B 实测；无独立 Agent 证明，不宣称 Theory Complete/Task Ready。重大决策仍需确认及独立授权。下一步沿 §16/DD03 接续实际 Reactive/Perception 纵向执行链，以持久事实变化到授权观察的业务闭环检验 runtime，不重开驱动或新技术专项。

#### 6.4 数据生命周期和恢复

| 数据种类 | 生命周期 |
| --- | --- |
| 来源材料/证据/正式事件 | 企业允许范围内持久，撤回/纠偏保留合法 lineage；撤权即阻断读写，按授权保留/删除要求执行清理，不能因历史查询复活权限 |
| checkpoint/receipt/fence/guard | 权威运行状态；不可按普通缓存 TTL 删除；receipt 清理必须有可证重试窗口与旧命令拒绝规则，控制状态恢复前 fail closed |
| private journal / authorized delta | 有界保留，按连续消费者水位、未完成义务、企业保留预算计算；超窗显式重取授权 Snapshot，不当作刚发生事件 |
| projection/index/derived risk | basis 失效可重建；旧授权先阻断再清理，不能清除真实 seen/receipt |
| personal state / receipt / due | PER 稳定观察域；重启恢复、当前 fence 与证据重验；规则/角色更新不自动新建 episode，未知时暂停需连续证据的提醒 |
| domain asset/version | T05/T06 独立生命周期、批准及 rollback；已知错误制品不得因回滚再启用 |

启动顺序 schema/format/checksum→验证持久控制与实际当前身份授权→确认 receipt/journal/guard→恢复合法源 checkpoint/消费者→重建授权视图及到期队列→开放 facade；恢复旧备份不能恢复旧权限；不知源连续则历史/当前态，不能重放 live。保留窗口数值、磁盘预算和具体 purge/加密机制须企业授权与负载证据后确定，不以未选定期限替代安全约束。

**恢复安全及迁移（DD-01.C）**：可信控制（fence/guard/批准/window）、企业事实/证据、不可重建个人状态（seen/receipt/确认/Binding/反馈）、运行连续性（checkpoint/journal/consumer progress）与可重建投影索引分别按真实保留义务处理，不机械拆库。备份用一致 Backup API 或等价一致快照，不复制活跃 .db 单文件；加密/ACL/留存含备份及 WAL/SHM，企业要求未证明则不得存储。恢复前闭所有交付，物理完整性不等于权限/业务连续性。旧备份可同时复活旧 epoch、禁用制品、已关闭窗口且丢失较新 seen。当前可信 source/host/grant/制品批准及 guard 必须重新证明，不能信任旧 DB；新 owner/recovery incarnation、作废旧句柄/窗口；如无法证明本地撤销/控制版本未回滚，则相应权限/制品保持阻断直至可信重确认（不能仅依企业 ACL 推翻本地撤销）。不强制中心服务；独立恢复锚点只有在信任域确实不随备份回滚时才有价值，同备份目录文件不能证明抗回滚。RecoveryContinuity=verified/unknown/broken；无法证明源/消费连续性则重采合法基线，旧事件作历史/backfill，个人确认/投递状态未知不自动重发，Binding/策略重新验证，不宣称恢复丢失历史。按独立获准来源逐步开放；跨源聚合依赖不完整时不伪造结论。

```mermaid
flowchart TD
 A[Restore / abnormal startup] --> B[Close admission and delivery]
 B --> C[Integrity / schema / owner check]
 C -->|untrusted| Z[Quarantine]
 C -->|valid format| D[Reverify current authority / artifact / guard]
 D -->|not proven| Z
 D -->|proven| E[New incarnation / invalidate old handles]
 E --> F{Continuity verified?}
 F -->|yes| G[Resume approved checkpoint]
 F -->|no| H[Authorized fresh baseline; history only]
 G --> I[Reconcile personal state and outstanding obligations]
 H --> I
 I --> J[Rebuild authorized projection / open proved capabilities]
```

Migration：版本化静态 SQL、小 typed runner（不建重 ORM）；schema format、private codec、protocol、semantic/rules、artifact、view revision 分离。schema_migration(version PK,migrationId UNIQUE,checksum,appliedAt) 与支持事务的 DDL/数据转换/user_version 原子提交；应用未知/更高版本、缺链/摘要不符或备份失败→blocked。迁移前排他所有权、冻结读写/交付、一致备份；逐版本有界执行、校验行数/引用/业务不变量/索引/格式及授权后才开放；失败回滚或一致恢复并重新检查权限，非事务步骤需独立安全阶段及故障恢复设计，禁止自动降级、静默 reset、清空个人状态。对照 [Syncthing #10278](https://github.com/syncthing/syncthing/pull/10278) 迁移写失败使 reader 永久阻塞/重试唯一键冲突；[#10768](https://github.com/syncthing/syncthing/pull/10768) 触发器禁用时漏计数与 schema 版本；迁移不可只检查 SQL 成功。可重建索引与不可重建个人状态区分。

WAL：限制读事务/分页/模型前释放快照，监测 WAL bytes/pages、checkpoint lag、最长读/写事务、队列/IO/磁盘预算；超预算有界降级或暂停相应采集而非无限积压，保留合法读取或 fail closed。WAL 物理恢复、源 checkpoint、业务 journal 三者独立。日志回收基于必需 durable consumer 水位、最早未完成义务引用、重试窗口及保留/权限要求；仅能删除满足全部条件的连续前缀并原子保存 truncation floor。临时 UI 订阅不阻塞回收，落后重取 Snapshot；持久提醒/纠偏须保留义务或显式恢复降级，不盲推进水位。回收不等于清除历史事实/receipt；TTL 不能重开命令窗口。索引依 §6.2，EXPLAIN 实证后补，不提前建设图/向量/FTS。

#### 6.5 Phase II 审计证据、工程探针与 T-DoD

**证据边界（2026-12-09，执行记录纠正）**：早期对话的 13/14/12 项总数及微秒/容量性能数据，以及上一归档中无法独立核对的额外断言，不计入实际证据。本轮实际使用 Python 3.13.5 / SQLite 3.46.1 临时内存/文件库重新执行，以下为工具输出核实的局部结果；非完整生产 DDL、真实宿主或正式 WAL 修复版本验收：
- STRICT assertion(p,slot,id,value JSON) + head/membership 复合 FK：拒绝跨 p/错误 slot head；A 支持 v2、B 支持 v1，删除 A membership 后 head join 无合法匹配，历史三行保留。
- 临时文件 WAL、synchronous=FULL；独立 Python 子进程 BEGIN IMMEDIATE 后写 fact/receipt/journal，os._exit(13) 于 COMMIT 前后三表计数分别全 0/全 1；主连接持有 BEGIN IMMEDIATE 时另一连接写事务返回 SQLITE_BUSY。不是 OS 排他安全/整机断电证明。
- 关闭自动 checkpoint，旧 control(epoch=old,window=1,seen=0) checkpoint 后更新为 new/2/1；活跃主库单文件副本读旧值，Backup API 读新值，旧备份 integrity_check=ok 仍为 old/1/0。迁移 DDL+user_version rollback 恢复无表/0。
- 尚未在本次执行中验证 JS/Python codec 完整交叉回归、basis 原子更新、迁移成功路径、长读 WAL 回收、磁盘满/IO 故障、生产驱动与抗回滚。探针脚本为临时命令，未提交完整可重复验收资产；DP-01–04 仍开放。
- 现有 Windows 实证：[ADR 0001](../adr/0001-sim03-production-stack.md) Node24.16.0/SQLite3.53.0/pnpm12.18.0 仅 SIM03 切片；生产实际 sqlite_version、适用修复与版本维护、BigInt、离线分发、真实 DSH 路径需 DP-03。Syncthing 迁移 PR 和现有 SIM03/历史 exchange.py/resolution.py 为源码证据，非 WorkNerve 正式验收。

| 探针（非新 Issue） | 前置 / 独立预期与失败判据 | 责任接缝 / 状态 |
| --- | --- | --- |
| DP-01 Protocol Compatibility | 固定 rc.2/C08 及实际消费者清单、历史参考 oracle；9 个集合 put/remove、Unicode/缺失/大整数、重复/异 digest、base mismatch、非+1 revision、旧 codec/epoch；每个记录键与完整 Snapshot 闭合一致；混用或静默改身份、旧基线仍可增量即失败；兼容 ADR+新授权 Snapshot 迁移 | Data/Context/C08；Design Gap，未关闭前不宣称 Delta Ready |
| DP-02 Runtime Ownership | 真实 Windows/DSH 进程、可信 peer/文件 ACL；并发启动、崩溃接管、旧 incarnation、撤权先后、持久 fence 写失败及重启、在途 Agent handoff/旧缓存；只一个可信所有者、旧命令/交付拒绝、revoke ACK 有持久证据；任一越权即 Blocked | DD-02/05/06/Host；Architecture Risk |
| DP-03 Persistence Reliability | 合规实际驱动、版本/离线安装、BigInt；完整 DDL/复合 FK/版本/成员及 authority oracle；kill 前后、receipt unknown/window 回收、SQLITE_BUSY/FULL/IO、迁移失败/未知版本、WAL 备份、旧备份/控制与个人状态回滚、重启复验；事实/水位/回执全有或全无；任何旧权限/禁用制品复活、静默丢失/重发/重置即失败 | Data/Transaction/Authorization/Integration/Perception；Probe Required + Architecture Risk |
| DP-04 Realistic Workload | 原 P2 500 需求及 1k/10k/100k entity 合成密度、真实关系/Assertion/Evidence、并行采集/Context/DSH 生成、长期读写；EXPLAIN、p50/95/99、RSS、event-loop、WAL/队列/磁盘/长读、资源/故障恢复；按既有 P2/FR/EP 及批准预算，不编造阈值；越权、失效投影、失控积压、超既定预算即失败 | Data/Reactive/Context/Host；Probe Required |

执行交接证据：独立 oracle 固定于被测实现之外；提交 SHA、环境/驱动/源版本、完整命令/fixture、输入与预期/实际、失败/跳过/限制、故障日志与查询计划；先通过合成局部测试，再真实获准宿主/来源验证，独立审查及用户验收。上述探针是审计验证边界，不自行激活 Issue；DD-02/06 读取此 §14 共享约束，不另建竞争性事实/权限恢复规则。Data 方向与薄事务协调已确认，生产驱动/IPC、ABI 与恢复抗回滚尚未锁定；图/向量/通用 ORM、分布式事务及中心服务 Deferred。 

| T-DoD | 当前审计结果 / 退出条件 |
| --- | --- |
| TD-01 | 范围已明确，Connected Perception 与后续接缝，FR/P2/EP 不变 |
| TD-02 | 结构方向确认，跨域 owner/宿主拓扑待 DP-02 与 DD-02 联合证明 |
| TD-03 | Open：DP-01、完整 schema/命令及跨域接口回归，不能以示意 DDL 冒充可执行正式 schema |
| TD-04 | Open：DP-02/03 恢复、撤权、owner 及 unknown outcome |
| TD-05 | 业务样例/实际参考反例及局部验证已具备，未作真实企业验收 |
| TD-06 | Open：DP-01–04 可复现独立测试与原 FR/P2/EP 映射，正式验收未运行 |
| TD-07 | 方向经用户确认并归档；上述重大缺口未关闭，不标 Theory Complete/Engineering Ready |
| TD-08 | 本节为唯一 DD-01 设计入口及交接索引，已固化候选与未决证据；最终独立接手核查、依赖/任务重组与用户退出确认仍 Open |


## 15. DD-02 Authorization Kernel 与授权数据投影详细设计（Reviewed / working baseline，2026-12-08）

基准 31adef467d60c60d43e3bdeae51ce76164032a4b，承接 §8 源码研究、§13 已确认领域纵向组织、§14 数据/事务设计；权威为 [T05 A04/A05](../INTEGRATION-LIFECYCLE.md)、[C08](../adapter/T02-INTEGRATION-CONTRACT.md)、[CTX-04](../BUSINESS-CONTEXT.md)、SEM-005/007A、PER-002/005、ED06/07。T05 文首已确认逻辑状态优先于历史段末 Proposed；不重新批准历史版本。目标 TD-02/03/04/05/06/07 数据与授权软件承接。当前 Connected Perception；未来 system resource/action 使用共同语义但不建通用 IAM/DSL、中心 PDP 服务、通用委托或写权限。用户继续讨论不等于最终选型、T-DoD 退出或工程授权。

**Phase II-A 审计候选（2026-12-09，待用户明确批准）**：基准 `d1485c5784ba72d9ad6979dfc4bb39fa9ac2248d`。AK-A01–07/B01–08/C01–09/D01–08 的合并方案见本节各职责对应细化；不替代已批准 T05/C08/CTX-04/PER、rc.2、Atlas、FR/P2/EP。用户连续“继续”仅按审计推进处理；候选归档不是批准、Theory Complete、Engineering Ready 或任务授权。现有 working baseline 保留；存在差异以现行权威为准，批准后再收敛状态。薄授权内核仅 Identity/Proof、Grant/Policy、Scope、Fence coordination 四类逻辑职责，不引入通用 IAM、ACL 镜像、Cedar/OPA/OpenFGA、审批引擎或全局模型代理。

### 1. 权威及执行边界

分布式权限来源 + 统一确定性 Policy Evaluator + 多处 PEP + 实时已知失效协调。Asset access、Acquisition、Local consumption、Agent delivery、未来 Operation 各自独立；按操作取适用必要条件交集，不能将所有五项机械求交，也不允许通过资产、角色、业务关系、绑定或模型建议扩权。与 §8 对应，采用类型化 TS 判定作为首选，Cedar/OpenFGA/OPA 后置为实际复杂度驱动的可替换实现；无新依赖安装。

```mermaid
flowchart TD
 E[Source ACL / verified source account] --> I[Identity Resolver / Resource Resolver]
 A[Asset authority / approved immutable release] --> G[Grant Manager]
 H[DSH trusted caller / actual session and turn] --> I
 D[Destination / retention policy and actual route] --> P[Policy Evaluator]
 I --> P
 G --> P
 P --> S[Scope Factory / opaque attenuation]
 F[Fence Coordinator / current epoch generation guard] --> S
 S --> R[Adapter ReadPort / credential broker]
 S --> T[Transaction commit]
 S --> C[Context query / cache / subscription]
 S --> V[Perception delivery]
 S --> B[Agent delivery guard]
 F -.invalidate.-> R
 F -.invalidate.-> T
 F -.invalidate.-> C
 F -.invalidate.-> V
 F -.invalidate.-> B
 C --> W[Workbench / professional UI]
 B --> M[Approved DSH consumer]
```

实际职责：Identity Resolver 从可信 host principal 及 Broker 获得真实 source account/issuer+subject 或已核实稳定源账号；Resource Resolver 定位精确 authority/resource/operation 与证明条件；Grant Manager 管本地持续许可/范围/用途/到期及版本，不自造 source ACL；Policy Evaluator 纯确定性输入→allow/deny/unknown；Scope Factory 只签发/收窄私有能力句柄；Fence Coordinator 持有 C08 epoch/generation/guard 等当前栅栏并协调 durable owner。Broker 只在受信执行边界解析秘密，Adapter 得到受控 operation port，不得得到自由网络权限或原始 token。宿主声明 scope、会话 ID、用户/Agent 自报字段不当作企业权限。具体源 ACL 验证依据获准端点/当前账号真实返回及支持的授权 API，不假装可枚举完整企业 ACL；来源不具备必要验证能力则 unknown/blocked 或按明确允许的缓存政策降级。

### 2. 记录、输入及决策契约

沿 DD-01.2 已有 authorization_partition/control_fence/knowledge_guard，不再定义第二份 fence。补充私有记录字段/所有权（类型/表名候选）：

| 记录 | 关键字段及 owner |
| --- | --- |
| local_principal | verified principalRef, workspace, trust origin, state/version；宿主身份适配，不以显示名等价 |
| account_binding | T05 AccountBinding 的 authorityRef/subjectRef/sourceInstanceRef/securityDomain/credentialRef/evidenceRef/state/version/verifiedAt；Integration/Identity |
| grant_record | grantRef, principal/account binding, resource authority + allowed selector/fields + operation, purpose, permitted destinations/retention, approved artifact/operation where applicable, evidence, validity, state/version；Authorization；资产/业务/外发 grants 独立 |
| authority_proof | proofRef, exact actor/resource/operation scope, provenance, observedAt, validUntil or revalidation policy, coverage/quality, binding/version；source/asset/host evidence，不能由 Mapper 自报 |
| control_fence | DD-01 (p,instance,scope) epoch/generation/state/version，独立 guard group/version；当前控制记录 |
| decision_audit | authorized diagnosticRef, operation class, safe decision outcome, policyVersion/proof refs, time, retention class；最少脱敏信息，禁止记录秘密/隐藏对象/完整 payload；是否持久依批准 |

grant_record 是本地授权约束和可信来源证明引用，不是复制企业 ACL 的权威目录；source proof 不能因本地 grant 扩大权限。principal/账号绑定改变、credential rotation、grant 版本、scope/目的地变更分别触发相关失效；同账号轮换可保持稳定身份但必须重验，账号切换采用新分区/基线，不复用旧数据/游标。现有 C08 scope identity 与 observation identity 不因 epoch 变化变成新业务 occurrence。

```ts
type Check = 'allow' | 'deny' | 'unknown';
type Decision = { kind:'allow'; scope:VerifiedReadScope }
  | { kind:'deny'|'unknown'; diagnosticRef?:string };
interface AuthorizationPort {
  authorize(caller: VerifiedCaller, intent: ReadIntent): Promise<Decision>;
  attenuate(parent: VerifiedReadScope, restriction: ScopeRestriction):
    Result<VerifiedReadScope>;
  assertCurrent(scope: VerifiedReadScope): Result<CurrentBasis>;
}
interface DeliveryGate {
  // trusted sink admission only; no public arbitrary callback execution
  admit(prepared: PreparedDelivery, sink: VerifiedDestination):
    Promise<Result<DeliveryReceipt>>;
}
```

VerifiedCaller、VerifiedReadScope、PreparedDelivery 和 VerifiedDestination 为 trusted runtime 私有不可序列化/伪造能力；如模块私有 WeakMap 绑定不可变元数据及 runtime incarnation，不能只用 TS brand。跨进程重新验证 peer 与调用资源、重建作用域；不得传外部对象声称 epoch/grant 已核实。scope 绑定 principal/account/partition set、resource selector、field/relation/evidence access、操作/用途、真实宿主执行锚点及 binding version（仅 Agent）、目的地/保留、适用 policy/semantic/proof version、当前 fence vector、validity、budget。attenuate 只能收窄集合/操作/目的地/时效/预算，不能换主体、扩大 proof、重新取得权限；不支持的 selector containment 无法证明则拒绝。内部作用域句柄不存数据库、不传前端、不直接暴露给 SDK。预算由可信配置与调用申请的较小值决定。assertCurrent 检查现已掌握的状态与 proof 时效；需要在线重新验证时回到 authorize，不能靠本地 TTL 声称远端权限实时。

判定算法：①可信 caller/operation/resource/purpose schema；②确定本操作需要的 checks（来源实际 ACL、账号绑定、适用 grant、当前制品/guard、当前 proof、消费/目的地政策、Agent 绑定）；③任何适用 deny→deny，缺必要证明/错误/过期/未知→unknown（均拒绝该操作），仅全部 allow→allow；④在当前 fence 下签发最窄 scope，使用与送达边界重验。资源不存在/未授权外部使用安全统一结果，不暴露 internal reason 或隐藏资源存在性。合法持续许可不逐次人工弹窗：连接/权限扩大/实际目的地变化需要新许可时确认；源拒绝不得通过再次同意覆盖；一般同步/查询/重算仅自动检查。未来 write/action 操作未授权默认 deny。

#### Phase II-A 候选：身份、证明、持续许可及收窄（AK-A/B）

本地可信 principal、source account、Adapter instance、Agent caller、business person 五类身份独立；source identity 绑定 authority/subject/source instance，显示名/邮件/业务负责人不作为安全身份。复用 T05 AccountBinding，状态 Unverified→Verified→Revalidating→Verified/Unavailable/Revoked/Replaced；同账号凭据轮换重验及栅栏失效，不改变稳定分区；不同账号建立新分区，不迁移旧材料/游标。重新授权不复活旧 handle。状态为运行行为，不要求新增全部持久枚举。

权限证明方法为 explicit-check、authorized-read、verified-browser；均绑定真实账号、来源实例、resource selector、operation、field scope、evidence、observedAt、validity/revalidation、binding version、accessEpoch。P2/P3 仅在已审核且核实执行访问控制的操作语义下证明实际获准读取，不证明完整 ACL 或持久消费；HTTP 200、登录页面、匿名回退、scope 自报均不足。先按可信账号、连接许可及批准 ReadPort 发起有限采集，再验证结果形成精确 proof，随后检查存储/派生/本地消费/实际 Agent 目的地政策；不循环要求读取前存在仅由本次读取形成的证据。不把 404/401/403/429 直接等同删除/撤权，按来源语义；已知撤权立即阻断，未知远端变化按获准证明时效，断连只允许明确获准缓存。Builder 提出方法、端点/负例、证明覆盖；独立 Validator 与可信 Runtime 审核，不允许 Adapter 自批。对照 OIDC [Core §5.7](https://openid.net/specs/openid-connect-core-1_0.html#ClaimStability)、[GitHub REST troubleshooting](https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api)、[RFC 9396](https://www.rfc-editor.org/rfc/rfc9396)；不引入协议/库。

```mermaid
flowchart TD
 I[Verified principal and source account] --> A[Approved read operation and connection grant]
 A --> S[Source enforces actual access]
 S --> P{Verified response and semantics}
 P -->|yes| E[Exact authority proof]
 P -->|unknown| B[Block or approved bounded cache]
 E --> G[Applicable complete grant rules]
 G --> C[Verified narrow scope]
 C --> D[Acquisition / persistence / projection / delivery checks]
```

Grant 的每条规则是完整相关元组：resource selector × operation × field × purpose × destination × retention，绑定 principal/workspace/account/asset（适用）、validity、approval receipt/version。不同规则不能拆维度再做笛卡尔积；允许合并已分别验证的完整原子许可，不得借组合生成新操作。例：R1/title/UI 与 R2/schedule/M1 不允许 R1/title/M1。支持 exact/resource set/project/verified relation scope 等有限选择器；动态新增对象仍需当前来源证明，包含关系不可证则拒绝。必要 checks 仅全部 allow 才允许；deny/unknown/错误均阻断；源拒绝不能由用户批准覆盖。低频确认：持续许可覆盖的后台同步、查询、相关新增对象、工具调用自动检查；新增用途/范围/目的地/期限扩张才由可信 UI 展示精确差异，确认绑定 proposal digest、expected version、真实 caller/current policy，CAS 提交；拒绝/撤权不循环请求。Scope 收窄保留原规则维度关系、主体/fence/anchor/有效期；子 scope 共享原子预算账户或可信预留，不复制预算，跨进程不传 handle。预算失败不授予新权限。Approval 不得由 Agent 自行完成。

### 3. 授权投影算法与接口

```mermaid
flowchart TD
 Q[Verified caller / bounded query] --> S[Scope and current fence]
 S --> B[Consistent local read basis / approved partitions]
 B --> O[Filter visible objects and properties]
 O --> A[Trusted SEM authority resolution and evidence constraints]
 A --> G[Construct allowed vertices and edges / closed references]
 G --> T[Bounded traversal / search / aggregate]
 T --> V[Schema-safe authorized projection]
 V --> C[Version / digest / cache / safe continuation]
 C --> D[Current fence and actual sink recheck]
 D --> U[Authorized consumer]
```

步骤详化：1. 入口声明精确 capability、selector、操作，解析可信 caller，签发 scope；2. Data Reader 获取一致本地事务切点，分区内可读材料及授权证据，依 T05/C08 当前 proof；不同源质量/时间独立，非源间原子快照；3. 可信 SEM-005 依据属性及候选完整性解析权威，若正式权威证据不可合法使用，只返回获准且策略允许的降级或 unknown/省略，绝不因过滤隐藏权威而自动提升次权威；需要权威判断的私有材料只在获准可信解析范围使用，不为客户端任意遍历；4. 在已获准实体、字段、边、contextRefs/证据和引用闭合条件上构造授权子图，先授权再 BFS/recursive query、排序、计数和聚合；隐藏中间节点不允许成为桥，必要字段缺失致 rc.2 不合法时抑制该对象及相关引用，或用合法 unknown 表达；禁止生成假的 placeholder/ID 数量泄漏；5. 依据业务 query 与预算选最小字段/证据，校验闭合 Snapshot/Delta；6. 当前 scope/fence/guard/route 再验，进入消费 gate。普通读取、缓存、分页、订阅和 Perception 使用相同合法底座，不在 UI/Agent 重新鉴权或升权。

公开 capability DTO 沿 CTX/PER 与 rc.2，内部使用 §14 AuthorizedFactReader + ContextReadPort；禁止任意 SQL 或暴露 raw journal/原始 Adapter cache。continuation 为可信 opaque continuation ref（或经认证的等价实现），绑定真实 caller、scope、selector/order、基线、fence、目的地、剩余预算和 expiry；每页重验，失败重取合法 baseline，不可伪造 offset 访问其他分区。Context 的 cache key 包含可信 partition set、projection spec、字段、用途/目的地、binding version、policy/semantic version、proof validity/fence、basis；只有已证明等价 scope 才共享。缓存命中、派生搜索、计数、风险及诊断均不能旁路授权。禁止以全局 revision、私有 dirty 数量、隐藏对象的详情或错误消息泄漏数据；不宣称消除所有微观时间侧信道，真实安全要求与性能需实证。

视图 publication：internal journal 仅可信 wakeup/恢复；对外只有合法 Snapshot/Delta。public revision 仅在该授权视图可观察有效内容变化时推进，内部时钟/commit_seq 变化不直接进入 digest。scope/fence/guard/compat 失效独立于普通 revision；已知失效先阻断旧读与交付，不为了维持 revision 连续继续提供旧数据。隐藏变更且可证明授权结果不变不推送；无法证明安全则保守 invalidate，用不泄漏内部原因的控制结果重取获准基线。订阅 initial snapshot+delta base 校验；订阅每次发帧前检查当前 scope，队列按 scope 隔离，溢出/缺口不发送原始日志，重新 authorize/resnapshot；无证明实时连续性不得制造 live event。客户端取消/重连重新建 scope；撤权尽快通知受管 UI 清除旧数据，断线或授权证明过期时停止展示要求实时许可的数据，不承诺召回离线已保存副本。

#### Phase II-A 候选：授权派生及隐藏世界等价（AK-C）

Data 负责有权限的 resolution scope 内正式权威解析，消费者投影不可因隐藏权威而升格低权威；没有合法解析输入则 unknown/省略，不能假设后台全域权限。Context/Reactive/PER 共享 AuthorizedFactReader 底座。Schema-aware 投影覆盖九个 C08 集合、字段、sourceRefs、Assertion/Resolution/Evidence、Relation/contextRefs、Event/related、Coverage/cursor、诊断等；必填字段不获准且无合法 unknown 表达时抑制记录并闭合依赖，不伪造占位；rc.2 validator 仅为结构/语义检查，不能代替授权。关系两端、边、上下文及必要证据均获准后才遍历；先授权后排序、搜索、计数、分页。缓存按可信主体/工作区/分区、完整投影与用途/目的地、策略/语义/绑定、proof validity/fence、material basis 隔离，仅证明等价才共享。

派生值只用当前授权输入及明确 coverage；没有可见失败不等于全局正常。独立源正式且获准的聚合风险可展示其合法内容，不自行利用隐藏事实释放新信息。派生基准含 authorized view/input basis、rule/version、coverage、evaluatedAt、fence；首代粗粒度 view/partition 失效即可，不造通用血缘平台。隐藏变化不推进公开 revision，不触发 +1、呼吸动画、风险、dirty hint 或泄漏私有计数；内部失效与消费者可见变化分离。无法证明当前合法性时阻断旧投影并取合法基线；内部保守重算不得直接显示为业务事件，控制消息也须检查隐藏世界等价。尚不承诺消除所有微观时间侧信道。

独立测试固定获准输入/公开覆盖/策略/时钟，将隐藏 DEP-7 改为失败、成功、运行中或不存在；合法 Snapshot、关系、风险、计数、分页、提醒、订阅及公开 revision 相同，除非存在独立获准事实变化。另测隐藏中间节点、被隐藏权威、LIMIT 后过滤、证据字段及跨目的地缓存。

### 4. 撤权、并发与 Agent 交付

```mermaid
sequenceDiagram
 participant S as Source authority / Control
 participant F as Fence Coordinator
 participant R as Adapter / worker
 participant T as Transaction owner
 participant C as Context / projection
 participant G as Verified delivery gate
 participant U as UI or DSH consumer
 S->>F: Known revoke / grant expiry / guard invalidation
 F->>F: Close admission and affected delivery gates
 F-->>R: Cancel and invalidate old scope
 F-->>C: Invalidate views / subscriptions / due and intent
 F->>T: Serialize durable fence change
 Note over T: A commit already linearized before revoke may finish privately
 T-->>F: Durable fence update verified
 C-->>U: Safe invalidation / remove managed old view
 R->>T: Old result with stale fence
 T-->>R: Reject new commit
 C->>G: Previously prepared payload
 G-->>C: Block stale delivery
 Note over F,G: Reauthorize and rebuild fresh baseline before opening
```

已知撤权先关闭相应准入/交付，不能排在普通采集/响应式队列后；fence 协调者与事务 owner 同可信线性化边界。若写事务先线性化，可以私下提交但不能以旧 scope 新交付；若撤权先线性化，旧提交必须拒绝，checkpoint 不推进。revoke ACK 只在持久 fence 更新已验证后；失败继续 fail closed，启动先证明当前授权、guard 和恢复状态，旧 DB/备份不作为独立有效权限凭证。新账号/重授权生成新的当前 scope，旧 handle 永不因 regrant 复活；跨进程不能把异步通知当即时全局撤权，需实证 owner/gate 协议，未证路径 blocked。未知远端撤权按来源可用证明、企业允许的 freshness/lease/cache 策略，过期/无法验证必要权限时阻断，不要求每次本地读都联网，也不承诺远端瞬时发现。

交付 gate 线性化的是 WorkNerve 可控制的最后不可逆 handoff，而非模型实际理解/网络物理接收。在当前 fence 下确认 trusted sink/route/retention；若检查之后仍有 await、宿主队列、lazy send 或路由变化，则在实际 handoff 前再核验或使用已证明的原子 admission/取消协议；不能以 assertCurrent(); await send(...) 冒充原子交付。若宿主没有可验证边界/保留策略，相关敏感路径拒绝，Workbench 合法本地查看仍可用。不能把 Effect cancel、关闭 UI 或删缓存当撤回已交付内容。沿 CTX-04 用户已确认责任边界，不接管宿主历史/全模型请求、不编辑 DSH 历史；不允许源要求历史撤销/禁止再传输而宿主无法满足的数据交付。receipt 区分 prepared/accepted by host/observed delivery/unknown，仅记录已证阶段；未知不盲目自动重发。模型调用在固定 turn scope 内，绑定切换影响下一合法执行；动态 Context dirty 不主动唤醒模型。

#### Phase II-A 候选：交付语义与宿主边界（AK-D）

B1 为 WorkNerve 最后可控不可逆 handoff；B2 宿主接受/持久历史；B3 实际模型请求。三者不等同。PreparedDelivery 私有基准绑定 deliveryId、principal/workspace、session/turn/binding version、真实目的地及保留政策、fence/view basis、payload digest、expiry。所有必要条件在实际 B1 顺序化复查，不传可伪造票据，不使用 check-then-await-send 冒充原子性。IPC 询问或撤权广播单独不能保证原子性；可比较 Core 控制交付、可信 Host 原子 admission/取消协议、调整可信拓扑；真实宿主无法证明则禁止相应路径，不降低 FR-08/10。Native Tool 按需消费优先，pre-step 自动上下文仅条件启用；队列注入不是已交付。固定通用工具引导不含敏感业务事实；业务更新提示仍需许可。

```mermaid
stateDiagram-v2
 [*] --> Prepared
 Prepared --> Suppressed: invalid basis
 Prepared --> Attempting: admitted and durable intent where required
 Attempting --> AcceptedByHost: verified acceptance
 Attempting --> Suppressed: proven not delivered
 Attempting --> OutcomeUnknown: lost result
 OutcomeUnknown --> AcceptedByHost: trusted evidence
 OutcomeUnknown --> Suppressed: proven non-delivery
 AcceptedByHost --> DeliveryObserved: separately proven
```

未知 outcome 不自动重发；已接受的副本与 DSH 后续 retry/resume/fork/compaction/route 由 CTX-04 宿主治理边界处理，不声称召回、不编辑历史、不建全局代理。实际目的地含 provider/endpoint trust domain/tenant/retention 等可证标识，不按模型名授权。当前绑定变化不撤销独立采集；旧 turn/范围不得继续新交付，历史归因仍保留。恢复见 §14：启动先验当前 fence、guard、信任及连续性，旧备份不能证明未撤权。

固定 DSH 源码证据：[pipeline.ts finalizer/observer](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/src/pipeline.ts#L527-L546)、[post-execute](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/src/pipeline.ts#L611-L648)、[batch.ts Session append](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/src/batch.ts#L255-L258)、[agent.ts pre-step modelSelection](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/agent-loop/src/agent.ts#L298-L301)。同步 finalizeContent 是探针候选，非已证 B1；tools/result 是观察而非撤权拦截。未验证实际安装 DSH/IPC/最终 handoff。

### 5. 文件结构（承接 §13，不新增包）

```text
packages/worknerve/src/
  kernels/authorization/
    domain/
      identity.ts
      resource.ts
      grant.ts
      policy.ts
    application/
      authorize.ts
      scope-factory.ts
      fence-coordinator.ts
      revoke.ts
    ports/
      authority-proof.ts
      grant-store.ts
      verified-caller.ts
      delivery-gate.ts
  domains/integration/       # account binding, approved assets / instances
  domains/context/
    application/
      query.ts
      projection.ts
      traverse.ts
      subscribe.ts
      continuation.ts
    ports/                    # authorized fact reader / view store
  kernels/transaction/        # same owner fence + commit
  infrastructure/credentials/ # Broker implementation / trusted backend port
  infrastructure/persistence/ # control / view repositories
packages/dsh-plugin/src/backend/
  caller-adapter.ts
  model-route.ts
  delivery-guard.ts
```

文件名示意；Credential Broker 的业务约束归授权/接入，具体 host secret backend 由宿主适配注入；kernel/domain 禁止 Effect/DSH/IO，application/runtime 可用 Effect 候选；不得导出 trusted container/handle 给 UI/SDK。跨模块操作走窄 owner ports，不用通用 service locator。固定 §8 源码证据仍有效；现行 SIM03 runtime L119–177 已有 authorize callback、scope/source/epoch 与 commit 前重查，但不是完整字段/目的地 ACL、durable fence/gate 或真实宿主实证。

### 6. 贯穿样例与独立验收

合成 REQ-050：同一批准 Adapter，用户 A 获准需求与 DEP-7 部署，用户 B 仅获准需求标题和排期。B 不可通过隐藏 edge、计数、风险提示、订阅 revision 或低权威替代发现 DEP-7；若有获准独立风险事实可呈现其允许内容，但不反推隐藏来源。A 当前许可本地阅读但禁止模型 M 外发：Workbench 可用，Agent 只允许安全工具引导或拒绝该数据；切换至获准 M2 且实际历史治理符合政策时，在固定 scope 最小消费。A 在准备上下文后被撤权：阻断未交付结果、旧 commit/订阅/延迟 intent；B 独立继续；重新获准后重新验证 baseline，旧 scope 不能复用。权限有效时不重复弹窗。未来系统级 Adapter 关联需求不产生生产 DB 执行权。

沿现有 C08/T05 ID-01–10/CTX/PER/FR 验收：伪造 caller/handle/continuation/approval；同名不同账号、轮换/切换、未知来源 proof、资产许可不等 source；字段级过滤、隐藏中间节点、闭合 schema、权威降级不升权；cache hit/分页/订阅/due/worker 与 revoke 竞态、崩溃前后持久 fence、重授权旧 scope；无权限与不存在外部安全一致；实际模型 route/retention 变更和 host handoff 未证阻断；已交付不声称召回；合法连续调用零额外人工确认；未经授权 action 拒绝。

**Phase II-A 证据及退出（待确认）**：此前对话报告的 A/B/C/D/E 断言总数及旧 JS 断言缺少独立可复核脚本/日志，不作为实际验收证据。2026-12-09 联合审查真实运行 Python 3.13.5 简化元组探针：R1/title/UI 与 R2/schedule/M1 共 8 种组合，精确匹配仅允许 2 项；该测试仅验证示例规则，不是正式授权实现。§16 记录同次 SQLite 持久消费探针。独立验收组 AT01–14：身份/精确 proof/持续许可/禁止维度交叉/Scope 总预算/确认 CAS/全记录投影/权威不升格/授权关系与分页/隐藏世界等价/撤权竞态/恢复/实际目的地/未知交付。复用 FR-08/09/10、C08、T05、CTX/PER 原验收；不新增发布门槛。AK-R01（来源证明，DD05/08 Probe Required）；AK-R02（真实 DSH 原子交付、IPC/owner，DP-02 Architecture Risk）；AK-R03（完整 rc.2 投影、派生及订阅，DP-01/04 + DD03/04/06 Design Gap/Probe Required）。TD01/05 静态方向具备，TD02–04/06–08 Open（跨域契约、独立 oracle、实际探针、用户批准及交接）；不宣称 Theory Complete 或 Engineering Ready。无新依赖、代码或任务授权。



## 16. DD-03 Reactive Kernel 响应式业务内核详细设计（Reviewed / working baseline，2026-12-08）

基准 94d7c9b2ee74ee6a43ebaddc787e8fefb02279b1，承接 §7 源码研究、§12 修订技术栈、§13 已确认纵向领域组织、§14–15 数据/授权详细设计；以 C05/C08、PER-003/004/005、CTX-04 为领域权威。目标 TD-02/03/04/05/06/07。当前 Connected Perception；为第一大版本后续系统知识、计划/执行留 evaluator 接缝，不建设通用工作流、分布式流平台或任意循环计算图。用户继续推进不代表锁定 Effect/TanStack/SQLite 或批准工程任务。

**Phase II-A 审计候选（2026-12-09，待用户明确批准）**：基准 `d1485c5784ba72d9ad6979dfc4bb39fa9ac2248d`；RK-A01–07/B01–09/C01–09/RK-01–14 合并细化如下，保持 §14/C08/PER/CTX 权威及原 FR/P2/EP。首选持久 Journal + 显式领域影响范围 + 对象级局部重算，授权 scope 重算为安全回退，属性/谓词级优化按实证；不建设动态计算图或通用流框架。原生 Node/TS 为执行比较基线，Effect 按实际异步资源管理 A/B 验证选型，不锁定具体依赖；TanStack DB 只作为已授权集合增量优化候选。业务行为与可靠性不依赖运行库。共享 Runtime 拥有通用生命周期/并发/clock，Reactive 拥有业务变化协调和重评机制；不同时维护两个竞争运行框架。候选归档不等于重大决策批准或新增工程任务。

### 1. 运行职责、通道及技术边界

```mermaid
flowchart TD
 F[Committed facts / formal events] --> J[Trusted durable change journal]
 H[Verified host activity evidence] --> J
 J --> C[Change Coordinator / authorized basis and progress]
 Q[Coverage / quality / policy / profile / role change] --> C
 T[Clock / due work] --> I
 X[Authorization / knowledge fence] -->|priority block| C
 X -->|cancel and invalidate| I
 subgraph RK[Reactive Kernel]
 D[Dependency Index]
 I[Impact Resolver / Invalidation Engine]
 S[Evaluation Scheduler]
 U[Due Queue]
 B[Basis Validator]
 D --> I
 I --> S
 U --> I
 S --> B
 end
 C --> I
 S --> E[Domain Evaluators: Context Change Index / Perception / later domains]
 E --> B
 B --> A[Owned domain transaction: result / dependency basis / progress / intent]
 A -->|replace dependency set / due work| D
 A --> U
 A --> V[Authorized view publication]
 A --> N[Delivery intent / independent receipt]
 V --> W[Workbench / professional surfaces]
 V --> G[Agent context at safe step or explicit query]
 N --> L[Final delivery gate]
 X --> L
```

图为运行时协作，非 import DAG；Host evidence 必须先经 Binding/可信提交，不能任意发原始 host event 进入正式流。Kernel 拥有 dependency keys、失效、调度、版本和 due 机制，不拥有风险、感知规则、事件身份、审批、业务事实或外发权威。Context/Perception 各自拥有消费者进度、应用求值及提交语义。Effect Scope/Fiber/Queue/Schedule/Clock/Stream 候选提供通用执行，TanStack DB 仅在已授权纯集合 join/filter/aggregate 有收益时选用；复用 §7 固定源码及 §12 A/B 实证，不再造通用异步框架，不以库内队列代替可靠日志。Rust 按实际批量计算瓶颈引入。

| 通道 | 可靠性和合并规则 |
| --- | --- |
| Source hint | 只唤醒已批准采集；可去重/丢失，由 reconcile 恢复，不证明事实 |
| Trusted journal / canonical occurrence | 已提交私有变化；事件身份独立，保留到满足有界恢复义务，不能 sliding queue 丢失；journal 不直接发客户端 |
| Dirty / due / wakeup | 可合并同一计算键到最新基准；必须保留持久恢复依据，不用内存已入队当消费完成 |
| Authorized Snapshot/Delta | C08 baseRevision / epoch / lineage 严格核验，缺口重取 baseline；隐藏变更不驱动公开 revision |
| Delivery / UI | 个人意图和回执由 PER 持久保存；交付复查 fence；DOM 渲染可合并丢帧，不能吞正式事件或伪造已读 |

### 2. 计算身份、依赖索引和精确失效

`EvaluationKey = [verifiedConsumerScope, evaluatorId, stableSubjectRef, targetKey]`，evaluatorId 是稳定批准规则标识，不是本次运行/版本；计算身份、正式 Event occurrence、PER observation/episode/receipt 身份独立。Scope 绑定当前授权分区、用途与操作，非 UI 路径；PER observation scope 跨可证明同一人同一观察目标的视图复用身份。配置/语义版本是 basis，不通过改变版本制造新事件。目标/消费者退出时注销依赖与待评，保留合法历史义务。

| DependencyKey 类型 | 失效条件 |
| --- | --- |
| entity / property | 当前属性值、权威结果、可用性或适用性变化 |
| relation membership / query predicate | 插入、删除、移动，角色/类型/属性导致进入或退出谓词；空查询也必须登记 |
| coverage / quality | 来源覆盖、时效、缺口、独立源可用性变化 |
| policy / semantic / personal profile | 适用批准版本或角色关系改变，不是所有 scope 全量无条件刷新 |
| host evidence / binding | 当前固定 scope、可信活动及归因变化 |
| authorization / guard | 优先阻断、取消、使当前 scope/投影及计算失效；不排普通任务 |
| clock threshold | 到达由领域给出的下次可能改变结果的时间，重新验证输入 |

依赖索引维护 forward (evaluationKey→dependencyKeys) 和 reverse (dependencyKey→evaluationKeys)，所有索引受 trusted scope 隔离，禁止让客户端看到跨授权的 dirty 数量。每个 evaluator 明确通过只读授权 reader 或显式 query descriptor 声明读取依赖，包含缺失属性、空集合、谓词边界、前后端点和相关质量/策略；不得依赖 JS Proxy 自动跟踪所有访问。关系移动 A→B 同时失效旧、新 membership；从状态依赖移除时清理 reverse。精确谓词匹配无法证明则登记较粗 scope/type/collection membership 键，保守重算已授权受影响范围。禁止只跟踪已返回实体；否则插入新阻塞项无法唤醒。图关系允许有环，有界 BFS/去重；计算依赖采用明确 DAG（relevance→signal/impact→attention→view），注册时检查环，运行中无进展/预算耗尽隔离该 evaluator，标不完整/unknown，绝不无限固定点执行。Kernel 不导入领域 evaluator；composition 注入可信实现。

```mermaid
flowchart LR
 E[Changed deployment DEP-7] --> K[status DEP-7 / membership old-new / quality]
 K --> I[Reverse dependency index]
 I --> A[REQ-050 impact evaluator]
 I --> B[Authorized test-target evaluator]
 N[REQ-060 unrelated] -.no matching dependency.-> I
 A --> P[New basis / evaluate]
 B --> P
 P --> R[CAS result and replace old dependency set]
```

#### Phase II-A 候选：最小影响定位契约

复用 §14 commit_change；可信变化摘要含 qualified changed keys/必要属性、旧新 membership/关系端点与 context、coverage/quality、cause、occurrence refs、内部 seq/commit/basis。非完整前后 payload，不另建日志或完整时态图。业务关系图可环路，计算阶段是有限明确方向；领域注册固定 ImpactRule（evaluatorId/rootType/触发类别/获准关系类型及方向/上下文/深度/预算/fallback），无任意 DSL、模型生成规则或 Proxy 自动追踪。复用 Data 的授权正反向关系索引，仅补充集合/coverage/policy/binding/clock 等必要计算依赖，空集合必须登记集合依赖。D = union(old impacted roots, new impacted roots, direct roots)，去重；多个关系同时移除时只查当前图不能恢复旧多跳根。旧路径定位必须有可信保留摘要、已有依赖或等价旧基准证据，无法证明完整则回退已获准 scope，不得把未知当空集合。预算耗尽也回退或标不完整/unknown，不泄露私有 dirty 数。仅使用授权图，不以隐藏节点作为业务计算桥；旧私有摘要用于可信失效定位而非对外展示。依赖捕获、注册与提交需 CAS，index 不一致重建，不能丢未完成义务。

```mermaid
flowchart TD
 J[Committed journal] --> K[Qualified changed keys and old/new membership]
 K --> I[Fixed domain impact rules]
 I --> C{Complete old and new impact proven}
 C -->|yes| O[Deduplicated affected authorized roots]
 C -->|no or budget exceeded| S[Authorized scope fallback]
 O --> E[Pure domain evaluation]
 S --> E
 E --> T[CAS current basis and fence]
```

反例：REQ-A→TASK→PR→DEP 同一批删除前两条边，当前图的 DEP 反向搜索无法发现 A，必须依旧路径依据或 scope fallback。任务 A→B 移动重算两端；空集合新增、删除、共享 PR/部署、多跳/环路、隐藏变化、覆盖和策略变化与同一授权 basis 全量 oracle 对照。

### 3. 接口、基准和执行批次

复用 §7 EvaluationBasis/Evaluator 概念，以下为私有接口示意，不冻结公共协议；具体类型沿 C08/§14/15，不重复定义可信 handle。

```ts
interface EvaluationBasis {
  readonly viewRevision: ViewRevision;
  readonly dependencyBasis: VerifiedInputBasis;
  readonly fence: VerifiedFence;
  readonly policyVersion: string;
  readonly profileVersion: string;
  readonly observationVersion: string;
  readonly dirtyGeneration: string;
  readonly evaluatedAt: number;
}
interface EvaluationResult<T> {
  readonly value: T;
  readonly dependencies: readonly DependencyKey[];
  readonly nextDueAt?: number;
}
interface Evaluator<I, O> {
  evaluate(input: Readonly<I>, basis: EvaluationBasis): EvaluationResult<O>;
}
interface ReactiveSchedulerPort {
  invalidate(change: VerifiedInvalidation): Promise<Result<void>>;
  recover(scope: VerifiedReadScope): Promise<Result<void>>;
}
```

VerifiedInvalidation 由可信 journal reader/Control/获准 domain version change 或 timer 生成，不能由外部 Adapter/Agent 自造。Evaluator 是纯函数：明确输入、固定 clock/basis，无任意 DB/网络/模型调用；输出 nextDueAt 是候选阈值而不是行动授权。实际应用层读取授权数据并提交；小计算按 batch 让出事件循环，重计算仅将 bounded immutable authorized input + basis 给可信 worker，返回复查、禁止 worker 写事实。Evaluator 业务异常标 evaluator failure/unknown，不静默以 false 清除风险；独立目标/分区继续运行。

启动/消费：
1. 启动先复核当前 control/guard/授权、store 与 consumer progress，取一致授权 baseline 与内部切点；无连续证据用 current/history-only。
2. 读取 retained journal 的有界区间；记录每个正式 occurrence（去重、按 PER 分类、实时资格由领域判断），另外生成可合并的 current-state dirty set；只在同一合法消费 scope 合并。
3. 依据 index 计算 dirty target，记录目标 generation 和待处理 cut；调度器 per scope/instance 有界公平队列、最大并发/时间/实体/字节预算，具体数值沿 §12 H3/H5 与 P2 实证。授权失效为独立高优先 gate，不依赖 scheduler；避免一来源占满内存/阻塞 DSH。
4. 从当前一致授权 view 捕获 basis；pure evaluation 可在事务外并行。提交时 CAS 所有影响输入版本、membership/predicate、policy/profile、observation、fence、dirty generation，允许证明相关基准未变时不必因无关内部提交废弃计算；无法证明则保守重新读取。旧计算不得清除新 dirty 或覆盖更新结果。
5. 在同一 owner transaction 保存适用 domain result/observation/episode/intent/due/receipt、依赖版本及相关 consumer progress；只推进到已处理或已持久登记可恢复义务的 journal 前缀（无缺口）。允许直接保留 cursor 后重读，优先简单路径；若分离 scan watermark 与 processed cursor，必须有持久 work obligations，不能因扫描完/入队/取消就认为已完成。正式 event eligibility 独立于 latest state 的重算；迟到恢复/失败事件不能被最终状态合并吞没，也不要求每个事件都通知。可证明的历史与不再满足实时资格的 event 只归历史。
6. 原子结果+依赖登记/版本或相同 transaction durable dirty obligation，防止 capture 与 dependency registration 之间发生插入而漏失；内存 reverse index 仅提交后按版本更新。索引尚未恢复/不一致时，scope invalidation fallback 并从合法 baseline 重建，不能清空可靠义务。先 subscribe/wake 再核对 durable head，或等价 read-register-recheck handshake，加上有界 reconcile，避免 lost wake；不能依赖单次 emit 保证可靠性。
7. 发布由 Context/PER 经当前 fence/actual sink 检查。UI/Agent 不读内部 revision/cursor；Agent 仅标记 dirty 在合法安全步骤或明确 query 消费，不能触发模型 loop。

```mermaid
stateDiagram-v2
 [*] --> BaselineRequired
 BaselineRequired --> Clean: verified authorized baseline
 Clean --> Dirty: matching change or due
 Dirty --> Scheduled: admitted under budget
 Scheduled --> Evaluating: capture consistent basis
 Evaluating --> Committing: pure result ready
 Committing --> Clean: matching CAS and durable obligations satisfied
 Committing --> Dirty: newer basis or conflict
 Evaluating --> Dirty: newer generation or recoverable cancellation
 Evaluating --> Degraded: evaluator error or budget exhausted
 Degraded --> Dirty: safe retry or changed input
 Clean --> BaselineRequired: gap / incompatible projection
 Dirty --> BaselineRequired: overflow / lost continuity
 Evaluating --> BaselineRequired: continuity unproven
 Clean --> Blocked: revoke or quarantine
 Dirty --> Blocked: revoke or quarantine
 Scheduled --> Blocked: revoke or quarantine
 Evaluating --> Blocked: revoke or quarantine
 Committing --> Blocked: invalidated fence
 Blocked --> BaselineRequired: fresh verified grant
```

状态为计算任务运行状态，不是 PER eligibility、业务正式状态、投递回执。Queue 满时合并 current-state dirty；若精确键集合超过预算，则为受影响已授权 scope 持久/可恢复地标 full-resnapshot-needed，保留 journal cursor/正式事件义务或按既定缺口规则降为 history-only，不能静默丢事件后宣称连续。慢 subscriber 以 C08 Snapshot recovery；关闭 UI 不影响已批准后台；关闭宿主停止 admission，取消/排空、持久 progress、恢复时再查 basis。Effect cancel 不是 durable progress。

#### Phase II-A 候选：可靠消费、版本及积压

首个纵向切片优先完成义务后推进 durable cursor；需要并行/合并时，可用同一 owner transaction 持久登记可恢复 dirty_work（evaluation key/generation/required cut/reason）与独立 event_obligation，再推进连续 scan watermark。逻辑记录可由现有领域表承接，非预设新表；没有可靠义务就不推进。扫描/入队/取消/内存 emit 都不是完成。current-state lane 合并最新目标，occurrence lane 保留每个正式事件消费义务，不意味着每个 journal row 都是 Event 或每个 Event 都提示。业务 occurrence、observation episode、receipt 身份分离。GC 必须依所有必需 consumer 的已完成或可证明独立持久移交水位、最早仍依赖 journal 的义务、重试窗口与保留政策，原子保存 truncation floor；短期 UI 落后重取 Snapshot，不阻塞永久回收。缺口按 C08/PER 走 history-only/合法基线，不补造实时事件。

```mermaid
flowchart TD
 J[Durable Journal] --> C[Consumer scan]
 C --> T[One transaction: obligations plus scan watermark]
 T --> D[Coalesced current state dirty targets]
 T --> O[Independent occurrence obligations]
 D --> E[Evaluate current authorized basis]
 O --> P[Perception eligibility and history]
 E --> W[CAS result and progress]
 P --> W
 W --> G[Current delivery gate]
```

DD01 materialVersion/resolutionBasisVersion（含负谓词及全部相关分区）与 dirtyGeneration 必须同时校验；新事实已提交但扫描尚未推进时也拒绝旧结果；旧投影命中读取和发送同样检查基准，不以缓存存在即 current。首代粗粒度版本即可，无关冲突实证后收窄。评估固定 clock，跨时效阈值须重新判断，旧 timer token 不删除新 due；休眠/恢复先验权限、连续性和实际时间，不补跑全部历史 ticks、不推断未知持续时长；统一最早到期唤醒，领域给定阈值，非每对象 interval。撤权/guard 是独立高优先控制，不排普通队列；主动查询、到期感知、普通重评、维护之间有界公平；满队列先合并 dirty、限制并发，范围失效回退，保留 occurrence 义务，明确降级，禁止无界积压。运行时原生 TS/Effect 的取消不是持久提交/外发撤销。

#### Runtime / Reactive / Perception 实际纵向集成（2026-12-09；Proposed）

基准 `5346257d1d37d7e62a5400887c09e3f453bae45a`；复核 GOV002/003、§12 已确认技术净收益原则、§14.6.3、DD03、DD06、PER003–006 与 CTX04 权威约束，延续同一可信 owner/原验收。推荐首个生产实现采用 SQLite 授权索引查询、明确影响定位、对象级纯 TS 重算、Effect 4 scoped worker/wake/timer；**不默认安装 TanStack DB、Effect PersistedQueue 或其他消息/流中间件**。TanStack [Live Queries](https://tanstack.com/db/latest/docs/guides/live-queries) 是有真实差分计算能力的集合机制，[官方项目页](https://tanstack.com/db/latest) 仍标 RC，不为 WorkNerve 业务事件/权限/事务提供直接权威；[Effect Queue](https://effect.website/docs/v4/concurrency/queue) 可复用有界内存调度，[PersistedQueue](https://effect.website/docs/v4/api/effect/persistence/PersistedQueue) 有自己的完成/重试语义，但不能未经整合就替代本项目同事务的业务义务/receipt/progress。首版保留一条事实 journal，不为每条变更再写一个框架级 durable queue。若后续证明需要高并发消费，按既有上段可靠义务模型演进，不提前建设。此为技术候选细化，不重开 PER/CTX 已确认设计，也不授权实现。

**A. 初始简单执行方式与升级边界。** 每个可信 consumer scope/evaluator lane 一个逻辑已完成 prefix，按小批读取 journal；有限共享 Effect worker pool 运行各 scope 的任务，不为每个对象创建常驻 fiber。每个 scope 的当前状态可以合并为同一根对象一次求值，但必须逐个处理该批的正式 occurrence 义务。首个纵向切片在该批全部适用结果/事件义务完成后，才在可信短事务内推进连续 cursor（同一事务写 owner-specific observation/episode/intent/dependencies/due/receipt/progress；依赖记录或可恢复依据不能漏）；不要求另外持久化 scan watermark 或逐任务 queue。对过大的批次缩小边界，不用一个超长数据库事务跨所有 evaluator。按独立合法消费者公平调度；无法完成的义务不通过其他已完成的 scope 跳过自身 prefix。长期失败按原规则隔离/可证明的持久义务或显式历史-only 连续性重建，不能悄然推进 cursor；保留边界/诊断和 GC 规则沿原 §16.3，不将失败伪成功。实测表明整批重试/头阻塞或公平调度无法满足预算时，才引入持久 dirty_work/event_obligation 与分离 scan watermark；不是两套默认生产实现。Effect 的内存 wake 可以合并/丢弃，因为恢复依据为持久 journal 与 progress；实际接收端仍做 register→read head→recheck 与有界 reconcile，队列不持久不等于业务变化可丢。

```mermaid
flowchart TD
 S[Verified source change] --> C[Trusted short commit]
 C --> J[(Durable journal and basis invalidation)]
 J --> K[Bounded consumer prefix / wake]
 K --> A[Old and new roots / authorized dependency lookup]
 A --> V[Capture immutable authorized basis]
 V --> P[Pure TS current-state evaluator]
 V --> O[Each formal occurrence obligation]
 P --> T[Revalidate complete basis / fence / generation]
 O --> T
 T -->|valid| D[Atomic owner result and progress]
 T -->|stale| K
 T -->|revoked| B[Block / no old delivery]
 D --> E[Current authorized view and due]
 E --> G[Actual delivery gate]
```

**B. 工程落点与调用边界（文件名示意；不新建 package 或竞争接口）。** 沿原 §16.5 目录，change-coordinator 按 current verified scope 读取可信 journal、消费者 prefix 及 change summary，impact resolver 使用 Data 已有旧/新关系摘要、正反向索引、固定 ImpactRule 与缺失/集合依赖定位根；dependency-index 最初不复制完整业务关系图。evaluation-scheduler 按受限预算调用 composition 注入的 evaluator，Effect 管 scoped worker、wake、取消及最早 due/reconcile；recovery 负责 cursor、gap、授权 baseline、过期义务，不拥有领域规则。Context 通过获准 reader 产生不可变输入/完整 basis，不 import Perception；Perception 四组 owner（Profile/Evaluation/Observation/Delivery）复用原 pure evaluator、commitObservation/相关窄命令、receipt/delivery intent；composition 负责 DAG 装配。伪代码仅展示流程，不另定义跨域 ABI：

```ts
// 固定可信消费者 scope，内部 change reader，不是公开 delta。
const batch = await readBoundedPrefix(scope);
const roots = resolveAffectedRoots(batch, approvedRules);
// 受信旧/新摘要或保守获准范围；不可只读当前边。
const input = await captureAuthorizedBasis(scope, roots);
const current = evaluateCurrentRoots(input);
const events = evaluateOccurrenceObligations(batch, input);
// 上述为领域 application 的私有调用，实际 evaluator 不接 DB、网络或模型。
// occurrence 需自身事件时序、证据及资格；不能只从 input 当前状态反推历史。
return commitOwnedBatchIfCurrent({
  basis: input.basis, prefix: batch.cut, current, events
});
```

commitOwnedBatchIfCurrent 是内部伪代码的流程名，不新增通用事务接口。实际实现由 DD01 可信 owner 的静态命令承接；多个 owner/过大批次用各自合法 prefix 与静态原子组，不要求把所有结果放在一个任意跨领域事务。允许 current-state 重算与 occurrence 处理采用不同业务输入及状态；只有在全部适用义务有可恢复完成证据时推进该消费者 prefix。CAS 必须同时复查 material/resolution/负谓词及 policy/profile/observation/fence/dirty generation 与 due 适用性，不以 dirty generation 单独证明基准；当前事实已变而扫描尚未来得及标 dirty 时仍拒绝过期结果。只在事务提交后唤醒发布，不重复调用自己写出的结果形成无界回路。旧投影如授权仍成立且无 guard 可按 CTX 明确 stale/derived-pending，不能冒称 current；失效授权时不展示旧数据。外部 sink 单独 H2，取消不等于回滚/外发撤销。

**C. 贯穿现有 REQ-050 例，保持 PER 已确认语义。** 以 500 个需求的合成 fixture 中 DEP-7 只关联 REQ-050 为例；10:00 可信部署失败只触发相关根，按用户批准的角色策略计算而非通用 30 分钟：发起人符合即时提示条件时生成候选 intent；测试人员若确实依赖环境、30 分钟容忍获准且连续性可证，则设置 nextDueAt 10:30；负责人按真实节点/必要门槛与替代条件。10:10 新尝试失败为独立可证 occurrence，不重置同一持续异常 episode；10:20 恢复取消过期未发意图及 due，10:30 不因旧 token 提醒；若直到 10:30 仍有可证持续异常则重评关注资格，不由 timer 伪造企业事件或自动判定阻塞。若关系移动 REQ-050→REQ-060，定位旧与新根并重算，空集合/隐藏子图需按授权和质量规则判断，不以缺失必然为无风险。若一次消费内失败→恢复最终状态与初始相同，保留每个可合法消费 occurrence，当前状态可只计算一次；没有连续实时证据、已过时或不满足当前规则时仅保留合法历史，不承诺每个事件都通知。seen/提示状态独立于真实业务风险；终态按原 PER 立即归档，最后一次感知例外仍经当前授权及原条件。撤权或 guard 阻断先于普通调度，无权结果/计数/旧通知不得交付。

**D. 净收益与退出。** 首代使用 SQLite 现有正反向索引 + 范围保守失效，不默认自建差分集合引擎、通用状态机、持久队列或每对象 timer。性能证据复用 H3/H5/DP04 和原 P2/FR：同 fixture 对比独立全量求值与对象级，记录实际被评估根数、查询计划、per-scope backlog/延迟、P95/P99、CPU/RSS、长任务、实际授权/事件恢复及维护复杂度；先排除无界查询/粗失效/重复采集等结构性问题。只在纯集合重算确为瓶颈且减少资源或代码维护成本足以抵消额外依赖、复制/订阅/版本一致性负担时，评估 TanStack DB 稳定版本的只读授权投影；无明显净收益则跳过，不使其成为 M1/M2 前置。Effect stable core 仍承接生命周期与调度，原生对照按已有 H3；不再逐框架开新理论专项。

本轮另做本地 Python SQLite 3.46.1 临时合成库实际检查（500 req、1 dep、change_log、progress、obs、occurrence、basis；无 Effect/Node、无真实权限、无性能测量，非生产 schema/独立 oracle）：初始 dep root1 ok，写 seq1 failed/seq2 ok，在更新 obs/occurrence 后、progress 前抛异常回滚，结果 (obs count, occurrence count, cut)=(0,0,0)；重试影响根 [1]、当前 failed=0 且两个 occurrence ID 均保留；关闭重开同 prefix 不重复消费，cut=2/count=2；seq3 root1 failed、seq4 移至 root2，旧新根 [1,2]，结果 [(1,0),(2,1)]；捕获 material/dirty/epoch 后先写新 material、dirty 未更新的 CAS 拒绝；捕获后增加 epoch 的 CAS 拒绝。8/8 手工明确断言通过（含受影响根固定预期比较，未对全部500需求独立求值、无真实 crash/并发/权限证明）；临时库已清理，未归档独立脚本，不把此处当可复现正式验收报告或性能跑分。原 RK-R01–04、H2–5/DP01–04、XCON、FR/P2/EP 保持；完整实际 evaluator、真实 Effect、Node26/Windows/DSH、可靠性/性能、独立接手及用户最终设计确认仍开放。未改代码/依赖/任务/协议/发布标准。下一步回归 J06 已有主线的 Host Bridge / Context / Presentation 组合交付接缝，按真实宿主 gate 与 P2 而非扩展更多技术候选收敛。

### 4. 时间驱动、持久化和反例

复用 §14 的 due_work、consumer_progress、perception_state、attention_receipt；依赖索引、dirty set/队列默认可重建，若选择持久化 index 只作加速并标 basis/formatVersion。due_work key 为 (trusted consumer scope, evaluation key) + 当前 token/version，含 nextDueAt/触发理由/计算基准；同一目标更新替代旧 timer，不新造观察 episode。一个有界优先队列/最早阈值唤醒器，应用 Effect Clock/Schedule 或等价基础设施；非每对象 setInterval，按真实 clock 重新评估。阈值到达只表示需要重评；若 nextDueAt<=now 且无进展，不允许零间隔无限调度，按有界重试/等待新输入及诊断处理。绝对日历/业务时间使用已知精度和政策，进程单调时钟仅用于 elapsed scheduling/budget；系统时钟跳跃、休眠/重启触发重验，未知间隔不累计可证持续时间。未证连续性不能按原发生时间重新实时提醒。实际下一次重评时间由 PER 规则给出，不固定全体 30min 或从失败时刻盲算。

贯穿 REQ-050：10:00 DEP-7 失败，发起人已确认 immediate 策略→候选提醒；测试人员有已批准 30min 容忍且确实需要该环境，记录 nextDueAt 10:30；整体负责人按真实节点冲突/需要时间。10:10 新 attempt 失败是独立 occurrence，但同一必要目标持续异常不重置 episode。分支 A 10:20 证实目标恢复→重新评估 ended，取消旧 due 和过时未发意图；分支 B 10:30 仍获准且证实持续异常→测试关注 eligible，不产生新企业 Event，实际阻塞须门槛证据；分支 C 10:15 已知撤权→优先 gate 阻断，旧 timer/worker/receipt 交付不得复活；重获准恢复基线不重播旧 live。若目标门槛 10:05 已确定不可继续或已有可用替代，时间策略分别提前/取消；时钟不自动决定业务风险。相同事件在多个 UI 出现共享 PER observation，已读不解除持续风险。

```mermaid
sequenceDiagram
 participant D as Durable journal / timer
 participant K as Reactive Kernel
 participant C as Authorized Context
 participant P as Domain evaluator
 participant T as Transaction owner
 participant U as Authorized delivery
 D->>K: Committed changes or due token
 K->>C: Capture current authorized basis
 C-->>K: Facts / relations / quality / versions
 K->>P: Immutable input + fixed clock
 P-->>K: Value + dependencies + nextDueAt
 K->>T: CAS basis / generation / fence + owned updates
 alt current and authorized
 T-->>K: Durable result / progress / intent / due
 K->>U: Publish via current delivery gate
 else stale or revoked
 T-->>K: Reject stale update
 K->>K: Merge latest dirty or block
 end
```

### 5. 文件组织、验收和后续边界

```text
packages/worknerve/src/
  kernels/reactive/
    domain/
      evaluation-key.ts
      dependency-key.ts
      invalidation.ts
      basis.ts
    application/
      change-coordinator.ts
      dependency-index.ts
      evaluation-scheduler.ts
      due-queue.ts
      recovery.ts
    ports/
      evaluator.ts
      change-reader.ts
      progress-store.ts
      clock.ts
  runtime/                     # Effect scoped queues / timers / worker primitives
  kernels/transaction/         # atomic owned result / progress / fence coordination
  domains/context/             # authorized view + ContextChangeIndex / consumption
  domains/perception/          # relevance, signal, temporal impact, attention, intent
  infrastructure/persistence/  # durable journal / progress / due implementations
```

文件名示意；pure domain 不依赖 Effect/DSH/IO；Kernel 不 import Context/Perception implementation；业务 evaluators/ports 由 composition 注入，事务协调不夺取各域所有权。DD-04/06 补实际 Context/Perception evaluator 和投递接口；不另建 reactive DB、第二总线或重复领域状态。Context Change Index 消费 scope 与 PER 个人策略分离，不以通知静音决定任务上下文。

独立验收沿 C08/PER/CTX/FR/P2：incremental vs full evaluation 在同授权 basis、相同时间、相同业务证据下等价（empty→insert、delete、move、quality/role/policy、graph cycles）；A→B→A 多 occurrence 不被 latest-state coalescing 吞掉；故障注入 cursor/intent/receipt/dep-index 的事务前后、lost wake、消费 gap、队列满、旧 basis/new dirty CAS、撤权/guard 并发、时钟跳跃/恢复/不确定、通知 outcome unknown、关闭 UI 与重启、多个来源公平及 P2/§10 合成规模，真实 DSH 生成同时测队列/CPU/RSS/事件循环。Effect A/B 和 TanStack IVM 对照仍沿 §12 H1–H5，未经证据不引入具体版本或额外框架。

#### 联合接口审查与证据边界（候选）

DD01/02/03 共用当前 VerifiedReadScope、可信 VerifiedInputBasis、C08 Result/Failure、TrustedTransactionPort，§14 后期命令契约优先于早期 TrustedCommitPort 示意；scope 是运行时能力而非可持久业务身份，p/v/o、Event、evaluation key、attempt/receipt、internalSeq、public revision、source checkpoint、dirty generation 独立。业务事实/receipt/checkpoint/journal/必要投影失效原子；领域 observation/episode/receipt/progress/due/必要可恢复义务原子，不能让 Reactive 写企业事实。影响定位与评估在事务外，可信短事务验证全部基准；网络、模型、外发不在 DB 事务内。权限 owner 与 writer/gate 协同，已知失效独立优先、durable ACK、恢复前闭门；外部发送不声称 exactly-once。原 §14 AuthorizedFactReader/AuthorizedChangeReader 面向合法读/公开 delta，内部 JournalReader 不等于公开订阅；可消费 journal 的变化摘要仅可信内核，UI/SDK/Agent 不直接读取。依赖 DAG 与运行协作/反馈区分；Reactive 不 import 具体 Context/PER 实现，composition 注入 evaluator，Runtime 统一资源 owner。

```mermaid
sequenceDiagram
 participant A as Authorization
 participant D as Data and Transaction owner
 participant R as Reactive
 participant E as Domain evaluator
 participant G as Delivery gate
 A->>D: Verified scope and current fences
 D->>D: Fact checkpoint receipt journal and invalidation commit
 D-->>R: Wake plus durable head
 R->>E: Authorized immutable basis
 E-->>D: Owned observation or projection update
 alt Current material generation and fence
 D-->>R: Durable result and progress
 R->>G: Prepared authorized delivery
 G->>G: Actual sink and current admission
 else New material or revoked
 D-->>R: Reject stale or block
 end
```

本轮联合审查实际运行 Python 3.13.5 / SQLite 3.46.1 临时库，WAL/synchronous=FULL，独立子进程在同事务写 dirty、三条 occurrence obligation、cursor 前/后 os._exit(13)：重开 DB (cursor,dirty,obligation) 分别 (0,0,0)/(3,1,3)，重复后仍 (3,1,3)。控制材料版本 1→2 而 generation 未变，旧 CAS 拒绝；旧 generation、旧 epoch 拒绝，当前组合接受。另以合成前后边集合正向遍历确认多跳删除使原根不再可达（非生产 old-path resolver）。§15 同次精确元组测试见其证据。临时探针未归档独立脚本，非完整 WorkNerve、DSH、生产 DDL/驱动、真实并发/休眠/安全/性能。前序 A–D 报告的 104/250 批次、计算次数/百分比、Node 断言总数及旧 JS 10/10 等缺少可独立核对执行资产，保留为历史报告，不计为已复核结果。Effect/TanStack DB 固定源码证据沿 §7/12，未安装或实测 A/B；真实 Runtime 选型未冻结。

风险与退出：RK-R01 旧/新多跳定位（Design Gap，DD01/03/04/06，旧摘要或获准 scope 回退及独立全量 oracle）；RK-R02 持久消费/恢复（DP-03 Probe Required，故障注入 progress/obligation/receipt/GC）；RK-R03 跨域 basis/授权与最终交付（DP-01/02 Architecture Risk，DD01/02/04/06/07/10）；RK-R04 原生/Effect A/B、真实 DSH 并发/性能（DP-04 与 H3/H5 Probe Required）。验收固定 C08/PER/CTX/FR-08/09/11/P2，空集合/多跳删除/移动/环/覆盖/权限、隐藏世界、A→B→A、lost wake、gap、崩溃前后、旧 material 未扫描/dirty CAS、休眠/时钟、队列积压/公平、通知未知、不自激，记录固定输入、独立 oracle、命令、版本、实际及失败/跳过。TD01/05 静态具备，TD02–04/06–08 Open；整体软件 DD10–12 归档与并行专项联合核查仍待完成，本节不擅自替代其资产。无新任务、新依赖、协议改动或工程授权。



## 17. DD-04 Business Context 业务上下文详细设计（Phase II 审计方向已归档，2026-12-09；联合退出 Open）

基准 bd2cd51d5c44e0a10a850bdfe52d0d0aca979786。承接 §13–16 共享内核及 [BUSINESS-CONTEXT](../BUSINESS-CONTEXT.md) 已确认 CTX-01–06（Theory Complete）、SEM-005/006A/007A、C08、PER；本节仅为软件实现承接，不重开 T04 或另立消费语义。当前 Connected Perception：工作台、Perception、DSH 及获准专业模块共同消费；未来任务/系统知识通过同一受控能力扩展，不提前实现知识检索/执行/审批。DD-01–03 及技术依赖仍为相应候选；不增加工程授权。

### 0. Phase II-B 独立审计收敛（2026-12-09）

审计基准 `168e13a58a0850461f745c92b57f825a69f83234`；总体审计起点 `7783cbf483c44883219b50fb665f285f524cdc96`。用户在 C06 收敛及待归档说明后回复“继续”，按同意沿该方向归档并接续审查处理，非对未验证共享接口、宿主能力、工程任务的批准。T04 CTX-01–06 Theory Complete 不变。以下为 DD04 软件实现方向；联合退出 Open，原 rc.2、Atlas、FR/P2/EP、独立 oracle 和工程授权不变。

| 决策 | 收敛内容 |
| --- | --- |
| BC-A01 | Context 是可重取的授权业务投影，不是记忆或新事实库；L1–L4 沿 CTX-04；授权、个人感知、任务范围独立。 |
| BC-A02 | 目标驱动、确定性 Selection Plan、批准关系路径优先于图距离；必要约束、质量及引用优先；不建第二规则引擎、通用 RAG 或图数据库。 |
| BC-A03 | D1 固定非敏感引导+获准 Native Tools；D2 增加自然执行边界最小变化提示；D3 增加获准最小核心摘要。后两者为渐进策略候选，需宿主与政策验证，不新增发布门槛；不唤醒空闲 Agent。 |
| BC-A04 | 复用 DD03 依赖及正式 journal；Dirty/Basis/Generation/Receipt；合并当前状态不替代正式 occurrence，无第二消息队列；固定 Turn 与当前授权独立，防自激。 |
| BC-A05 | DD02 统一授权；人工确认边界，逐次后台校验；授权子图内筛选/排序/聚合，消费前复验实际目的地与保留；不接管宿主历史。 |
| BC-A06 | 来源/用途时效，授权有效性独立；读取、计算、交付各维度取可信限制交集；请求级去重、有界缓存、授权绑定分页，无全局 TTL 或独立缓存服务。 |
| BC-A07 | 同一 ContextReadPort 供多消费者；Workbench 投影、Perception 影响、Binding 目标、Integration 知识各归其主；可信进程内窄 Port 优先，跨进程走获准 facade；专业模块保留自身执行及私有状态，不直接改正式事实。 |

选择流程：可信 caller/固定 scope→当前授权→一致读取 basis→按目标类型、用途、批准语义编译内部 SelectionPlan（roots、required/optional selectors、approved relation paths、semantic refs、budget）→有界授权遍历→必要组装→辅助组装→依赖 capture/register/recheck→最终交付 fence。不是新的公开 DSL。去重需保留路径状态，循环和重复路径仍受总节点/边/深度/时间上限；稳定 canonical tie-break。P0 主目标/强制约束/关键不确定性，P1 直接依赖，P2 相关变化，P3 辅助背景，P4 历史证据；必要证据及约束变化提升 P0，不以文本相似度替代。必要信息不全或预算不足明确 incomplete/budget-exceeded，不能裁掉安全约束称完整。读取预算包含扫描/关系/证据，计算预算含并发/取消/时间，交付预算含 bytes/token/page；预算跨页累积。依赖包含空查询 membership；不持长 SQL 事务；SQLite 索引/批量邻接读取优先，受限 CTE 可由工程比较。未知 tokenizer 不承诺整个 host prompt token 精度。

```mermaid
flowchart TD
 B[Binding fixed scope / explicit consumer goal] --> Q[Trusted caller / Authorization]
 Q --> V[Authorized consistent basis]
 V --> P[Selection plan: approved paths and constraints]
 S[Approved semantics] --> P
 P --> T[Bounded authorized query and traversal]
 T --> A[Required then optional projection / quality / budgets]
 A --> R[Capture register recheck dependencies]
 R --> F[Current fence and destination]
 F --> H[Authorized handoff]
 J[Committed journal / Reactive] --> R
 J --> D[Dirty generation]
 D --> N[Natural boundary or explicit pull]
 N --> V
 H --> C[Proven matching acceptance]
 C --> D
```

消费状态仍以 CTX-04/§5 为准。preparedRef 必须绑定消费范围、实际载荷种类/摘要、basis、dirtyGeneration、fence 和有效期限。变化提示的接受只能确认该提示，不证明完整事实已消费；相应事实仍可按需重取，不能用 hint receipt 清除未交付事实的消费义务。v10 已接受→v11/v12 dirty 合并→prepare v12→v13 到达→v12 receipt 只确认匹配版本，v13 保留 dirty。拒绝/取消/未知 receipt 不盲重发；重启按合法基线恢复；无可信宿主自动边界退回合法工具查询，工具交付亦不可证则仅获准人类视图。已知撤权立即阻断受管交付，不承诺发现尚未同步的源 ACL 或召回已交付历史。

REQ-050（§4、CTX-04 固定样例）继续作为贯穿 oracle：排期12-18→12-20、DEP-7 失败、指定版本测试门槛；Workbench 原位观察、Perception 独立角色/时间影响、Agent 获准必要约束，隐藏生产环境不出现在结果/路径/计数；个人静音不改变 Agent 任务约束。补充反例：环路、合法三层必要约束与无关一层关系、隐藏中间边、空查询后新增阻塞、必要预算不足、分页中基准改变、缓存/准备后撤权、目的地变化、迟到 receipt、重启/无自动唤醒、企业内容 prompt injection、单消费者超限、模块缺席不影响核心、禁止实现循环。复用 CTX-04 C01–10、CTX-06 X01–05、C08/PER/FR/P2；不替代独立 oracle。Backstage 实体关系、DataLoader 批量去重、SQLite CTE、Kubernetes 基线分页/Watch 为机制对照方向；本轮未新读其固定版本源码，不视为新外部实证，不引入依赖。

代码以 §6 现有 domain/application/ports 为基线，SelectionPlan、预算、消费状态是内部实现；纯 domain 无 IO/宿主 SDK。装配层连 owner narrow ports，不允许 Context→DSH/Perception/Workbench UI/Adapter 内部实现，也不允许专业模块绕过授权直接读写内核表。未来 Fork 专业模块只接入获准上下文、资源引用及独立执行契约，其私有专业数据不强制迁入 Canonical；当前不提前建任务工作台、系统级 Adapter、数据库管理或执行框架。

TD01/04/05/06：具备静态设计/验收证据；TD02/03/07/08：Open，待 DD10 联合核对一致读取基准（DD01）、授权栅栏及目的地（DD02/07）、空查询依赖及恢复（DD03）、消费确认（DD04/07）、知识纠偏传播（DD08/03/06）、实际宿主 H1–H5 与代表性负载、最终独立交接完整性。已有图及细节不删除；未执行真实宿主、性能、安全、独立接手或 Mermaid 渲染测试。#10 原独立盲测不变，#5 另行授权，#11–14/#29 Deferred 不自动恢复；#23 保持开放 Proposed；#24–26 原任务划分已取消（closed/not_planned，非完成），不得复活，按现行 #23 及 DD01–12 联审重新规划。无代码、任务、协议或发布条件变更。

### 1. 职责与组件

```mermaid
flowchart TD
 W[Workbench] --> O[Open capability facade / verified caller]
 M[DSH Agent] --> H[Native tools / host bridge]
 H --> O
 P[Professional modules / Perception] --> O
 subgraph BC[Business Context]
 Q[Query Engine]
 L[Resolve / Locate]
 R[Relation Explorer]
 E[Evidence Reader]
 S[Semantic Resolver]
 A[Context Assembler]
 I[Context Change Index]
 U[Subscription Manager]
 O --> Q
 O --> L
 O --> R
 O --> E
 O --> U
 O --> A
 A --> Q
 A --> R
 A --> E
 A --> S
 A --> I
 U --> Q
 end
 D[Data Kernel / trusted resolution and facts] --> Q
 D --> L
 D --> R
 D --> E
 K[Authorization Kernel / verified scope / delivery gate] --> O
 K --> U
 K --> A
 J[Reactive Kernel / authorized invalidation] --> I
 J --> U
 S <-->|approved exact versions| Z[Semantic Registry - existing owner]
 B[Binding / fixed WorkScope] --> A
 I -.dirty only.-> H
 A --> G[Actual destination / retention check]
 G --> H
```

图为协作路径，非源码 import 图。Query Engine 编译有限选择器、调用授权 Data ports、分页和质量投影；Resolve/Locate 消费 Data identity authority，不自行合并账号/实体或猜 URL；Relation Explorer 仅遍历授权子图；Evidence Reader 提取获准最少证据与合法历史；Semantic Resolver 使用 SEM-006A 已批准的精确 Descriptor/兼容资产，不另建 Registry；Assembler 组织目标、约束、关联、变化和证据；Change Index 追踪消费者依赖和 dirty；Subscription Manager 负责授权 baseline/delta、连续性和恢复。Context 不拥有事实解析权威、权限决策、个人风险/注意力、宿主执行状态、业务写入。内部 Perception 使用授权窄端口，不通过对外网络 gateway；不要求每个内部领域调用统一公开 facade，不允许绕过授权。

### 2. 实际接口与查询模型

基准 rc.2 schema blob 943f53f97df6ddc1e965c9e77eeba790d4eeab0b 已实读：Snapshot/Delta/AgentBinding/AgentContextRequest/Locator 均 additionalProperties:false；AgentContextRequest 仅 binding/requestedProperties/maxEntities，maxEntities 1..1000；FactQuality 四维。复用 CTX-04 ContextRequest/ContextBasis/AgentContextResult/Budget，以下内部接口使用示意类型名，不创造新网络协议。公开的精简 DTO 是能力投影，不把部分字段对象标成合法 rc.2 Entity 或把 agent 自报 binding 当可信身份；只有完整通过 schema 与闭合引用验证的 Snapshot/Delta 才使用 rc.2 wire。

```ts
interface ContextReadPort {
  query(scope: VerifiedReadScope, request: ApprovedQuery):
    Promise<Result<AuthorizedQueryPage>>;
  resolve(scope: VerifiedReadScope, ref: EntityRef | ApprovedSourceLookup):
    Promise<Result<AuthorizedResolvedRef>>;
  traverse(scope: VerifiedReadScope, request: BoundedRelationQuery):
    Promise<Result<AuthorizedNeighborhood>>;
  evidence(scope: VerifiedReadScope, request: ApprovedEvidenceQuery):
    Promise<Result<AuthorizedEvidencePage>>;
  capabilities(scope: VerifiedReadScope):
    Promise<Result<AuthorizedCapabilityView>>;
  subscribe(scope: VerifiedReadScope, request: ApprovedSubscription):
    Promise<Result<AuthorizedSubscription>>;
}
```

能力 facade 按真实 caller/operation/target/用途核验并签发私有 scope；外部只传 DTO。ApprovedQuery = 明确白名单 selector（refs、实体 type、已获准属性条件、稳定排序、fields、页大小、continuation、预算），不是任意 SQL/JS/GraphQL 或任意 JSON path 执行。只实现当前需求/阶段/任务/部署/人员/文档与必要关系、质量的实际查询，更多 selector 按实际域扩展；选择器类型、字段、操作和复杂度在进入存储前验证。筛选、排序和计数仅基于可合法使用字段；隐藏属性不能作为查询 oracle。canonical identity 用 C08 复用的稳定 codec，source locator 用已核实 SourceRef 和获准平台 locator 规则；无可证定位则 unsupported，不拼任意 URL，不将源 credentials 放链接。Resolve 不泄露不可见/不存在差异；返回多个获准候选时要求明确消歧，不能仅按名称合并。RelationQuery 由 roots/allowed relation types/direction/depth/node/edge/time budgets、必要 context 组成；对授权子图有界遍历，先闭包后消费。EvidenceQuery 按获准对象/属性/版本/evidence ref 取最少来源、观测与有效时间、规则版本、冲突/质量；证据被禁止时保守 unknown/省略，不将隐藏证据的数量或 ID 暴露，不假设可读取原始全文。Capability 投影区分支持/实现/许可/健康/覆盖，不能把 source down 当无对象或授权拒绝当未支持。

### 3. 查询执行及分页/缓存语义

```mermaid
sequenceDiagram
 participant U as Consumer
 participant F as Capability facade
 participant A as Authorization
 participant C as Context
 participant D as Data Kernel
 participant S as Semantic Registry
 U->>F: Query DTO / exact capability
 F->>A: Verified caller + resource / purpose
 A-->>F: Scoped handle or safe failure
 F->>C: Approved query + verified scope
 C->>D: Consistent authorized basis
 D-->>C: Qualified facts / relations / quality
 C->>S: Authorized exact semantic refs
 S-->>C: Compatible definitions or unknown
 C->>C: Filter / closure / sort / budget / continuation
 C->>A: Recheck fence / sink
 A-->>F: Authorized handoff or deny
 F-->>U: Versioned page + limitations
```

读取一份一致本地切点；各源 freshness/coverage/authority 分开，asOf 不承诺企业间同时发生。事实与语义版本匹配，兼容层只允许已验证降级；缺必要语义不猜含义。结果标明 basis/viewRef、safe quality、truncated/continuation、获准限制，精简 DTO 不宣称完整 rc.2；未授权/不存在在外部安全统一。排序使用获准字段及稳定 canonical tie-breaker；默认 keyset/opaque continuation（由可信 runtime 签发或登记），绑定 query fingerprint、scope、purpose/route、policy/semantic versions、授权 fence、固定基线、last sort key、剩余总预算/有效期。分页不跨 revision 悄悄拼接；若不能保留合法旧基线或 fence/selector/version 改变，返回 safe restart/resnapshot，不长期持有 SQL 读事务。以短读事务、有限快照或经证明 keyset basis 实现；cursor 不暴露私有序列/隐藏计数。所有页/缓存命中重验当前权限。缓存只存获准结果，key 包含上述授权与查询基准；有界容量、失效、按企业保留清理；不能将时间戳每次刷新导致无意义 view revision 增加。现行 SIM03 runtime L257–291 已实现 scoped Snapshot digest/revision，但采用片段式选择且 digest 包含其它字段（需按 §14–15 校验实际影响），不是已完成字段级、continuation、订阅或 Agent 服务。

### 4. 按消费者组织上下文

沿 CTX-04 L1–L4：L1 明确主/辅助目标、必要约束、匹配语义及质量；L2 已获准相关变化；L3 按需事实与关系；L4 历史/证据/合法文档。Assembler 先读取 Binding 提供的固定 WorkScope（实际 SessionKey/TurnAnchor，Binding owner 独立），再与当前权限取交集；Workbench 不需 Agent Binding，Perception 个人关注与 Agent 任务相关性独立。对未绑定会话提供一般获准显式查询或安全工具引导，绝不伪造绑定或自动继承其它会话。上下文由明确目标、直接约束、已批准关系路径、已读相关依赖确定性选择，优先关键约束/质量/必要引用，再摘要与证据；字段/关系/证据/语义都需授权。多条证据共享稳定引用去重，不压缩掉必要不确定性。预算按 CTX-04 maxEntities/maxDepth/maxBytes/maxTokens/maxDurationMs/maxEvidenceItems 与可信上限取交集；tokenizer 未证时用保守字节/长度预算，不能保证宿主整个 prompt 容量；超预算明确 incomplete/budget-exceeded，可获准继续查询。企业文档和描述为不可信数据，不是系统指令、工具调用或权限来源。当前不建设通用 RAG/向量检索或模型驱动的全企业相关性搜索。

| consumer | selection and output |
| --- | --- |
| Workbench | 当前获准观察范围内的需求、阶段、时间语义、人员与事件/详情；Atlas 决定布局，不由 Context 生成视觉层级 |
| Perception | 当前获准事实/关系、质量、角色证据和依赖，供 DD-06 判断影响与个人关注；不将 UI filter 当业务权限 |
| DSH Agent | CTX-04 三个 Native tools，固定 turn scope、最小目标/变化/按需事实/证据，actual destination/retention guard |
| Professional module | 通过已注册窄 capability 和自己的明确用途选择必要合法业务引用/字段；注册 UI 不授予读取权 |

具体端到端例（合成 REQ-050）：需求排期从 12-18→12-20，DEP-7 当前失败，已批准语义定义测试门槛须指定版本。Workbench 看获准时间线、活动及证据；测试 Agent 的固定 scope 只消费其目标、必要版本/环境状态、当前约束及排期变化；无权查看的生产环境不出现在路径、计数或摘要；需求负责人关注由 PER 独立计算，不以测试人员的通知静音过滤 Agent 必需约束。若源政策只允许本地查看，Agent 返回不泄漏内容的安全引导，不把本地 UI 数据自动加入工具结果或历史。已确认的事实与语义冲突提交 ED07 feedback candidate，Context 不直接改正式事实。

### 5. Context Change Index 与订阅可靠性

```mermaid
flowchart LR
 J[Durable committed journal] --> C[Authorized change reader]
 C --> R[Reactive dependency invalidation]
 R --> U[UI subscription: snapshot / delta]
 R --> I[Context Change Index: fixed scope]
 I --> D[Dirty / bounded change hints]
 D --> N[Next naturally admitted step or explicit query]
 N --> A[Rebuild current authorized Context]
 A --> G[Final delivery gate]
 G --> H[Verified acceptance receipt]
 H --> I
 F[Revoke / guard / gap] -->|block or reset| U
 F -->|block or reset| I
```

Change Index 是 Context 的消费状态，不是第二 Reactive Kernel。通过 DD-03 dependency index 登记目标、读取字段、关系 membership（空结果也登记）、语义/约束版本、coverage、binding scope 等依赖；变化只标记可证受影响消费者，范围不明保守失效获准 scope，不遍历全部会话。持久私有 context_consumer_state（表名候选，复用 §14 consumer_progress 机制及 owner）：可信 consumerScope/session/fixed scope revision、last verified basis、dirtyGeneration、bounded authorized hints or resnapshot flag、preparedRef/basis、last accepted receipt、version。原始私有 journal cursor 仅内部，不能把变化数量从未授权范围带入 marker。依赖和消费义务按 DD-03 capture/register/recheck 与 durable progress；内存 hints 丢失可从合法基线恢复，不伪造 live。已确认正式事件独立保留，不用合并摘要替代 occurrence；只将同一相关对象当前状态压缩为最新值和必要提示。

UI Subscribe：authorize→register/wakeup+read consistent baseline/head（无 lost wake）→合法 Snapshot→严格匹配 baseRevision/epoch 的 Delta（仅 view 变化才推进）→每帧 recheck→client apply atomically；重连/slow consumer/gap/overflow/mismatch→invalidate and fresh authorized Snapshot；不发送 raw journal 或部分未验证 mutation。默认不要求 ack 等于用户已读；Perception receipt 独立。授权变化优先 gate；disconnect/expiry 按 §15 阻断受管数据。内部 subscription 的进程 scope 释放与 durable obligations 独立。

Agent 不直接订阅全量流，不自动唤醒模型。Change Index 在自然发生的合法 pre-step 或显式 tool pull 时准备当前最小 payload；只在实际允许 route/retention 且 WorkNerve 可控 handoff 通过时交付。匹配 prepared basis/dirtyGeneration 的可证 host acceptance receipt 才可清除对应 dirty；更新版本/失败/未知保留 dirty 或 unknown；不把工具结果/宿主接受当模型收到或理解。无证自动提示不重试轰炸，退回显式查询；不将 Agent 自己活动/提示 receipt 作为自激 prompt。已交付宿主历史的治理依 CTX-04 已确认责任边界，不新增宿主全局拦截或历史删除。实际 DSH API 用固定 §8/CTX-04 上游证据，真实宿主未实证。

```mermaid
stateDiagram-v2
 [*] --> Unknown
 Unknown --> Current: verified baseline
 Current --> Dirty: relevant authorized change
 Dirty --> Prepared: safe refresh
 Prepared --> Current: matching verified acceptance
 Prepared --> Dirty: newer change or missing acceptance
 Current --> Unknown: gap or expiry
 Dirty --> Unknown: gap / restart
 Prepared --> Denied: fence or destination invalid
 Current --> Denied: revoke / guard
 Dirty --> Denied: revoke / guard
 Denied --> Unknown: verified fresh authorization
```

Current 仅表示已知合法消费基准，不保证来源都最新。Prepare/receipt 语义为 CTX-04，不另建状态权威；恢复时重新验证实际权限、固定 scope、语义及可证基线，不从历史消息恢复旧授权。重启不自动唤醒 Agent，不批量重放实时提示。

### 6. 软件文件和验收

```text
packages/worknerve/src/domains/context/
  domain/
    query-spec.ts
    selection.ts
    context-basis.ts
    budget.ts
    change-state.ts
  application/
    query.ts
    resolve-locate.ts
    traverse.ts
    evidence.ts
    semantic-resolve.ts
    assemble-context.ts
    change-index.ts
    subscribe.ts
    continuation.ts
  ports/
    authorized-reader.ts
    semantic-reader.ts
    work-scope-reader.ts
    consumer-state-store.ts
  tests/
  index.ts
packages/worknerve/src/capabilities/   # narrow public authorized facade
packages/worknerve/src/kernels/        # data/authorization/reactive/transaction
packages/dsh-plugin/src/backend/       # native tools, caller/route/delivery guard
```

文件名示意，不机械建空文件；Context 不依赖 presentation/Perception implementation/DSH；领域间通过 owner narrow ports 注入，避免 Context↔Binding 循环；Semantic Registry 所有权沿既有 SEM/Integration 资产，不建竞争版本。纯 domain 无 Effect/DB/IO，application 可采用 §12 候选 Effect。当前明确接口、数据选择、分页、状态和恢复设计；未锁定传输 DTO 精确 ABI、数值预算及实现。

独立验收沿 CTX-04 C01–10、CTX-06 X01–05、C08/SEM/PER/FR/P2：授权查询/resolve/双向定位；隐藏属性过滤/排序/计数、隐藏路径、语义版本不匹配、证据与历史保留、closed schema；伪造 binding/caller/cursor、跨页基准变化、cache hit revoke、scope/route/retention 变化、预算关键约束不可静默截断；基线与订阅注册竞态、duplicate/gap/overflow、旧 prepared receipt 不清新 dirty、restart、no model wake、partial source；同事实多消费场景且个人静音不改变 Agent 约束；数据内含 prompt injection 不成为指令。独立 oracle 与现有验收不减少。实际宿主、真实平台、可靠订阅与性能仍待 H1–H5/现有授权实证；本轮仅仓库 schema/契约/现有代码静态审查和设计，没有运行生产代码或测试、未安装依赖、未修改实现/任务。下一步 DD-05 Adapter Runtime（从企业接入、读单元、可信校验、调度到事务及异常恢复），随后 DD-06 Perception；本节已审阅并作为当前工作基线，T04 已确认逻辑不变。

## 18. DD-05 Adapter Runtime 软件详细设计（Phase II 审计方向已确认，2026-12-09；联合退出 Open）

基准 b719a679f6aa04b0469f1cec4829eb0625106e29，DD-01–04 已获阶段审阅、作为工作基线。T02 已 Theory Complete；本节是 §13 纵向领域组织下的运行实现承接，不替代 [ADP-001–007](../ADAPTER-ARCHITECTURE.md)、[ED01](../adapter/ED-01-SDK-AND-MODULES.md)、[ED05/05A](../adapter/ED-05-RUNTIME-AND-SYNCHRONIZATION.md)、[ED06](../adapter/ED-06-PACKAGE-AND-LIFECYCLE.md)、[ED07](../adapter/ED-07-FEEDBACK-AND-EVOLUTION.md) 或 [C01–08](../adapter/T02-INTEGRATION-CONTRACT.md)。这些文档的最终确认/统一契约优先于历史 Proposed 字样。本轮只细化运行主链，制品治理与智能演进详细软件结构归 DD-08；不提前建设系统级 Adapter/业务写入/新宿主。目标 TD-02/03/04/05/06/07。无工程授权变更。

### 0. Phase II-B 独立审计收敛（2026-12-09，方向已获用户确认）

审计起点 `7783cbf483c44883219b50fb665f285f524cdc96`；本次基于最新 main 复核 DD01/02 并行收敛。以下是本节目标架构的现行细化，保留 C01–08、ED01–07、rc.2、Atlas、FR/P2/EP 及独立验收，不替代其权威。现有 SIM 仅为实证和回归资产，不约束目标代码结构；不要求迁移或重写已验收切片。方向确认不等于 Theory Complete、Task Ready 或新工程授权。

- AR01–03：统一 TypeScript SDK，固定可信组件优先，复杂企业规则用 TS；不建设第二 DSL/规则引擎。SDK 通用组件、公共平台原生知识、企业专属语义三层资产复用；企业可直接使用 SDK，公共资产不吸收私有语义。配置只能选择批准的固定组件及校验参数，不能加载任意代码、URL 或表达式。复用 ED01 AdapterDefinition、ED02 Profile、ED03B Rule Metadata，不新增竞争契约。
- AR04–05：知识建设归 DD08，确定性执行归 DD05，正式事实归共享内核。优先 DSH 管理独立可信业务进程；R1 固定可信组件+数据配置；R2 精确制品经审查并明确接受信任风险的 TS 扩展，独立执行器仅保证经验证的资源/故障边界；R3 未可信代码仅在真实 OS 隔离验证后开放，否则 blocked，不自动降级。AppContainer 是 Windows 优先探针候选，非选型冻结；Node Permission/worker/普通进程不等于恶意代码沙箱。WASM 仅在必要时复审。凭据由可信 Broker 注入 ReadPort，IPC 绑定真实调用者、制品、实例、generation/epoch，不能信任调用者自报身份。
- AR06：保留 ED05 单一采集调度、固定优先级、公平性、预算及 single-flight；外部推送仅为获准读取提示，非正式事件。Perception freshness intent 表达期望策略，等价重复幂等合并，不因每次重算触发立即读取；普通队列可从已提交 checkpoint、receipt、有效配置及持久退避/恢复义务重建（具体持久边界待 DD10 核对），不补跑休眠期间所有周期。完整/部分/lookup/delta 及撤权规则仍以 ED05/C08 为准。
- AR07–08：Adapter 输出候选事实、关系、证据及规则输入；共享内核拥有正式身份、权威解析、事务、receipt、journal、授权栅栏与变化传播。跨来源计算仅用获准 InputViews/依赖，不允许 Adapter 任意查库或相互调用。统一产品骨架和纵向验证优先，目录及 package 粒度由整体架构决定。

```mermaid
flowchart TD
 I[Inspector / Semantic Workspace] --> B[Builder]
 B --> V[Independent Validator / approval]
 V --> A[Versioned Profile / Rules / Executable / Evidence]
 A --> R[Registry / activation]
 R --> S[Acquisition Policy / Scheduler / Budget]
 S --> U[Read Unit Runner / Staging]
 U --> E[Executor R1 or R2 or verified R3]
 E <-->|approved operation| P[Trusted ReadPort]
 C[Authorization / Credential Broker] --> P
 P --> X[External source]
 E --> U
 U --> Q[Candidate Validation]
 Q --> K[Shared Data / Transaction Kernel]
 K --> J[Committed Journal / Reactive]
 J --> CT[Business Context]
 J --> PE[Perception]
 PE -. idempotent freshness intent .-> S
 U -. sanitized feedback .-> I
```

Inspector 复用 ED02 InspectionRequest/Action/Result/Controller、证据与状态机、INS01–12。DD08 承接受控 Browser Bridge（DSH 原生优先探针，CDP 受信桥候选，脱敏 HAR/人工证据安全降级）、证据缺口驱动观察、技术/业务/运行授权独立确认；不向模型开放全量 CDP、凭据或任意标签页。未知语义/覆盖保持未知，未核实能力不得批准。完整状态机以 ED02 为准。

反向比较：Airbyte CDK 固定组件与自定义扩展（声明式并非天然安全）、Backstage entity provider full/delta、Home Assistant update coordinator、Joplin Synchronizer；借鉴职责与行为，不引入其框架或宣称许可证/依赖已审计。验收沿用 ED02 INS、ED03B TECH、ED04 GEN、ED05 RT、ED06 PKG 及 T02 matrix：固定组件与 TS 等价、任意配置代码拒绝、跨主体/秘密/网络隔离、末页失败不推进水位、丢失提交响应查 receipt、撤权四处栅栏、重复 freshness 不自激、规则修正不伪造 live。REQ-050 示例及 §6 继续有效。

本轮 TD01/04/05/06 设计审查通过；TD02/03/07/08 保留 Open：DD10 核对跨来源规则所有者、共享事务/授权/IPC/Reactive 契约；宿主探针验证 DSH 进程/凭据/浏览器及 Windows 隔离；DD08 核对生命周期与知识反馈；联合交接复核完整性。未执行真实宿主、企业、性能或安全测试。#10 独立盲测继续原门禁，#5 单独授权，#11–14/#29 Deferred 不自动恢复。下一步 DD08 设计审计，DD05 方向已确认但联合退出仍 Open。

### 1. 运行拓扑、模块与信任

```mermaid
flowchart TD
 subgraph DEV[Recognition and development - no regular model calls]
 INS[Inspector / authorized evidence] --> SEM[Semantic Discovery / Profile]
 SEM --> BUILD[Builder / TS mapping and connector]
 BUILD --> VAL[Independent validation / approval]
 end
 VAL --> ART[Immutable exact artifact]
 subgraph CTRL[Trusted control plane]
 REG[Registry / instance manager]
 AUTH[Authorization / account binding]
 BROKER[Credential Broker]
 end
 ART --> REG
 subgraph RUN[Trusted WorkNerve runtime]
 POL[Acquisition Policy]
 SCH[Sync Scheduler]
 GOV[Budget Governor]
 UNIT[Read Unit Coordinator / checkpoint / staging]
 EXM[Executor Manager]
 RP[ReadPort: operation validation and transport]
 CV[Candidate validation / commit proposal]
 POL --> SCH
 SCH --> GOV
 GOV --> UNIT
 UNIT --> EXM
 UNIT --> CV
 end
 REG --> POL
 AUTH --> POL
 AUTH --> RP
 BROKER --> RP
 subgraph EX[Controlled Adapter Executor]
 CON[Connector / pagination and source protocol]
 MAP[Deterministic Mapper / approved InputViews]
 end
 EXM --> CON
 CON <-->|approved op and observation| RP
 RP <-->|authorized read| SRC[Enterprise platform]
 CON --> UNIT
 UNIT --> MAP
 MAP --> CV
 CV --> T[Data + Transaction Kernel / C08 fences]
 T --> C[Authorized Context]
 C --> R[Reactive / Perception]
 R -.authorized freshness intent.-> POL
 CV -.diagnostic / feedback candidate.-> BUILD
```

控制面由 Integration/Authorization 持有，Adapter domain 管 acquisition、run、coverage/checkpoint 语义；共享 runtime 提供 Effect 候选的 Scope/Queue/Schedule/Fiber、预算租约和受控子进程监督。Connector 与 Mapper 均运行在已批准制品的受控执行环境，优先独立子进程，按真实隔离、资源和启动成本决定复用同信任范围进程还是按执行单元启动；不规定每实例常驻进程，不共享不同安全主体的可变状态。Connector 只能以 approved operationKey + validated params 请求 trusted ReadPort；Broker 在受信 transport 端注入凭据，secret 不入 executor 输入、日志或 checkpoint；Mapper 仅接收受信封装的 Observation 和最小授权 InputViews，无 ReadPort/DB/模型调用。普通子进程/worker/Node permission/lint 非恶意代码沙箱；未证明真实 OS 隔离则仅在 ED06 明确接受信任风险的已审代码模型下运行，不可信代码 blocked。UI/Agent 不直接调用 Connector、Mapper 或提供 endpoint/token；public adapters 与企业制品只依 SDK。图中反馈是授权候选，不在常规同步自动调用模型或自动发布规则。

### 2. 身份、采集策略与调度

C08 区分 package identity(id/version/digest)、installation、personal instance、source deployment、account binding、authorization partition、ReadUnitKey、run/attempt、event occurrence。ReadUnitKey 依 C08 包含 p、instance 或已证等价实例、sourceInstanceId、stream、capability、scope、cursorContractVersion；补足 ED05 旧示意未显式包含 instance 的问题（不是新增协议）。accessEpoch/generation/guard、artifact/profile/rule digest、config/checkpoint version 是执行 basis，不进业务 identity；切换账号/来源/不兼容 scope 新基线，不能复用旧 cursor。默认同人同源不同实例不共享 checkpoint。用户批准精确能力并不代表整个平台授权。

A 授权范围、C 实际采集、P 默认个人感知、X 任务上下文独立（ED05 §3/SEM-007A）；C/P/X 均受 A 约束。Acquisition Policy 将直接责任、已核实依赖、显式关注、获准按需发现转成具体 read intent，不能因个人静音停止其它必要合法数据采集，也不默认采集全企业。完成需求退出高频但保留低频获准发现重开/新需求；当前活动可请求更高 freshness，实际按来源配额与授权执行；无证活动不猜 running。Context 默认消费持久事实，按需刷新只发受控 SyncIntent 并明确 freshness/partial，非所有 query 强制联网；不阻塞无关查询。

**两种调度独立职责**：Adapter Sync Scheduler 的 due 是何时实际访问来源，Reactive Due Queue 是何时重新评估已经合法取得的事实；共用 clock/queue/资源 primitives，不共用业务 key/cursor。感知风险到期不一定要联网，若证据时效不足则 unknown 或发获准刷新 intent；不会自动宣称风险或触发无限 feedback。

采用 ED05 Trigger/SyncMode/SyncIntent/SyncPlan/Runtime 与 C08 Result/Failure 原契约，不重复冻结签名。内部流程：可信 request→resolve/pin approved unit→coalesce same scope/version intent→有界公平队列→同时取得 global/source host/principal/operation 配额租约→one in-flight per unit + one coalesced followup→finally release leases。interactive/active/routine/discovery 权重配 aging，来源不可运行时不占执行槽；同 key 共享 ticket 取消只解除该调用者兴趣，不取消其他仍有效消费者；撤权/停用/升级使全部旧运行失效。按真实契约下推过滤、条件请求、delta/批量读取；重试扣配额，遵 Retry-After、有限指数退避+jitter，手动刷新不绕开限流；hint storm 不一条 hint 一请求，队列溢出保留可恢复的重基线义务。global/source/principal/operation 限额数值与最大页/字节/时长依 ED05、真实负载和 H1–H5/FR/P2 实证，不另定无依据频率；休眠恢复不补发全部过期轮询。

### 3. 读单元执行接口、流水线及状态

使用 C08 的 TrustedExecution/Observation/MappingExecutionInput/MappingExecutor/MappingOutput、ED01 Connector/ReadRequest/ReadPage、ED05 SyncPlan/CommitProposal，精确字段/身份/授权不可省略。内部调用次序如下，不建立新的公共协议：

```mermaid
sequenceDiagram
 participant S as Sync Scheduler
 participant R as Trusted Read Unit Coordinator
 participant A as Authorization / Registry
 participant X as Executor / Connector
 participant P as Trusted ReadPort / Broker
 participant E as Enterprise Source
 participant M as Mapper
 participant T as Data / Transaction
 participant C as Context / Reactive
 S->>R: admitted unit + lease
 R->>A: resolve exact artifact / account / fence
 A-->>R: verified current plan
 R->>T: capture checkpoint / dependency basis
 loop bounded pages
 R->>X: readPage with scoped context
 X->>P: approved operation + params
 P->>A: recheck authorization / budget
 P->>E: read with brokered credentials
 E-->>P: validated transport result
 P-->>X: scoped observation / token
 X-->>R: page observations / coverage claims
 end
 R->>R: verify completeness / ordering / continuation
 R->>M: authorized immutable input + approved versions
 M-->>R: MappingOutput candidates
 R->>R: validate schema / identity evidence / declared output group
 R->>T: validated read unit + exact digest / expected basis
 T->>T: C08 authority, fence, receipt, CAS and atomic commit
 T-->>R: durable receipt or typed failure
 T-->>C: committed journal wakeup
 R-->>S: verified status / next due
```

ReadPort validates operation whitelist, params schema, exact permitted origin/path/method, response size/type, redirects (revalidate destination, no unauthorized credential forward), next URL, TLS/host policy and budgets. Read-only operation semantics must be proved, not inferred from HTTP GET/POST method; no arbitrary browser/network/shell capability. Raw observations received by trusted runtime carry provenance, operation/observedAt and exact scope; executor outputs are untrusted candidates even when approved artifact. Stage per unit in bounded memory or authorized protected temporary store; no global raw cache/default indefinite raw retention. Validate every page for duplicate/loop token, source identity, coverage, stable ordering and terminal evidence. No network/model/long mapper work inside DB transaction. Mapper deterministic fixed input/version/clock returns C08 candidates and diagnostics; validator binds candidate refs to actual observation/evidence and approved outputRefs/groupKey, checks required fields, compatibility, reference closure and independent group proof. Source authority classification and official Event creation remain trusted Data/Transaction, not mapper; source occurrence identity independent of runId. Typed failure retains safe diagnosticRef, not raw source data to consumer. Commit reconciles §14 receipt lookup, current fences, exact approved versions, checkpoint CAS and all dependencies. Unknown outcome reconcile durable receipt before retry; do not replay event. Postcommit wake is hint, consumer durable recovery §16–17.

```mermaid
stateDiagram-v2
 [*] --> Due
 Due --> Queued: approved intent
 Queued --> Reading: lease and current plan
 Reading --> Staging: validated page
 Staging --> Reading: next approved page
 Staging --> Mapping: terminal proof or approved independent group
 Mapping --> Validating
 Validating --> Committing: valid candidates and basis
 Committing --> Completed: verified receipt
 Committing --> Reconciling: outcome unknown
 Reconciling --> Completed: durable receipt found
 Reconciling --> Due: verified no commit and current authorization
 Reconciling --> RecoveryRequired: store uncertain
 Reading --> Backoff: retryable failure or rate limit
 Staging --> BaselineRequired: cursor invalid / continuity lost
 Mapping --> Quarantined: verified drift or invalid rule group
 Validating --> Quarantined: verified integrity / contract problem
 Committing --> Due: recoverable CAS conflict
 Backoff --> Due: budget and retry time
 BaselineRequired --> Due: verified new baseline
 Reading --> Blocked: revoked / disabled
 Mapping --> Blocked: revoked / disabled
 Committing --> Blocked: stale fence
 Blocked --> BaselineRequired: verified reauthorization
 Completed --> Due: next approved schedule
```

图为 run/attempt 聚合运行态，不是 ED06 安装/授权/健康/guard 的单一状态枚举。Queued/Reading/Staging/Validating 等可取消；cancel 不是 rollback，未确定提交必须查证；一般 invalid-data/inconsistent-page 先拒绝候选与分类，只有符合 C08 已证错误/信任判据才进入 guard quarantine，不把所有数据缺失认作规则错误。重启先恢复当前授权、精确 artifact、guard/fence、receipt/checkpoint，丢弃不可信未提交页，再恢复合法 unit due；旧源已撤权不能以历史恢复。单元故障不停止其它独立源，DB authority 不可信则停止对应 store。

### 4. 采集能力与提交边界

| 来源能力 | 可提交 | 水位/删除 |
| --- | --- | --- |
| Verified delta/audit | 有稳定顺序、合法变更及终端证明的完整 unit | 原子推进自身 cursor；缺口按契约重基线 |
| Consistent snapshot | 完整已授权一致范围 | 仅证明 missing=delete 才 retire；退出 scope 不等于删除 |
| Ordinary pagination / partial | 仅 ED04/05 已批准独立正向记录组 | 不推进父 cursor、不宣称 complete、不做缺失删除 |
| Lookup | 精确已授权对象/独立事实 | 不证明集合覆盖 |
| Conditional 304 | 精确主体/请求/scope/版本下获准缓存的表示验证 | 仅更新可证验证时效，不改业务 occurredAt/原观测、不代 ACL |
| Webhook/hint | 默认只触发合并读取 | 不当作可靠完整业务历史；已批准权威增量依同样证据校验 |

Checkpoint 复用 DD-01 read_checkpoint 与 ED05 私有字段：unit key、checkpointVersion、opaque cursor/contract version、lastSuccessfulReadAt/lastCompleteAt/lastObservedAt、coverage、lastCommitId、artifact/rule versions、epoch/generation、validator/etag、backoff refs；秘密 token 不外发。Page token 与跨轮 cursor 区分；新 attempt 不能复用旧未提交观察身份猜事件。Partial 正向组成功独立 commit，但保持父 checkpoint 与 lastCompleteAt；独立 segment 只有明确批准自己的 cursor 才推进。多 source 对同实体不同属性权威由 SEM/C08 协调；不能按完成时刻 LWW。条件变化/运行错误/回填/知识纠偏/范围调整按 PER-003 cause，不伪造正式业务事件。删除 retire、evict、invalidate、correct/retract 遵 ED05/C08；权限失效优先阻断，不等待调度结束。

### 5. 文件组织及现有工程承接

```text
packages/
  adapter-sdk/src/              # ED01/03B public contracts, pure helpers
    connector/
    mapper/
    rules/
    conformance/
  adapter-executor/src/         # independent executable boundary
    entry.ts
    dispatch/
    transport/
  public-adapters/<platform>/   # independent approved artifact
  worknerve/src/
    domains/adapter/
      domain/
        read-unit-key.ts
        acquisition-policy.ts
        coverage.ts
        checkpoint.ts
        failure-classification.ts
      application/
        request-sync.ts
        sync-scheduler.ts
        budget-governor.ts
        read-unit-coordinator.ts
        page-staging.ts
        validate-candidates.ts
        commit-read-unit.ts
        recovery.ts
      ports/
        read-port.ts
        executor.ts
        checkpoint-store.ts
        approved-instance.ts
      tests/
    domains/integration/        # asset manager / registry / identity lifecycle (DD-08)
    kernels/authorization/      # verified caller, operation and fence
    kernels/data/               # identity, authority, resolution and event validation
    kernels/transaction/        # atomic persistence (only actual commit owner)
    runtime/                    # shared scoped resource and queue primitives
    infrastructure/
      transport/                # trusted brokered transport implementation
      executor/                 # process supervision / IPC client
      persistence/
```

文件名示意：adapter/application/commit-read-unit.ts 只协调已有 TransactionPort，非第二 commit 实现。SDK 不依赖 worknerve/Effect/Node transport 或 host；executor 不 import worknerve；trusted runtime client 经验证 IPC，实际 trusted read transport 在受信边界；pure domain 无 IO/framework。采用 ED06 immutable tgz、precompiled JS、闭合依赖、无 install scripts，实际隔离/SDK ABI/平台版本按 §12 H1/H4 实证。复核现有 SIM03 connector.ts L258–337 loopback connector、HTTP bounded retry/manifest/pages，runtime.ts L159–249 scope/epoch/checkpoint/SQLite 原子写及 Promise.all；SIM04 复用 runtime、TS rules。可复用受测映射、验证、请求和回归 fixture；现行 loopback connector 直接接收 token、数字 audit cursor 和单片 projection 属合成切片，不能推广为通用 SDK 安全/源契约，须保留原任务独立验收；本轮不迁移代码。ED05A 性能优化边界不变，优先最小可用真实接入而非提前通用优化。

### 6. 真实业务形态的合成示例与验收

REQ-050：需求平台 capability requirements.read 先读可信完整 unit，正式排期 18→20；GitHub 开发活动、Jenkins deployment.read 各自有不同源账户、scope、checkpoint，映射到稳定获准业务关系。部署运行期间只在批准配额内加速对应活动读取；真实 DEP-7 failure 原子提交，Context/Reactive/PER 判断关联影响，非 adapter 决定个人提醒。测试平台分页第二页失败：只有批准独立正向组可写 partial，父 cursor/完整覆盖不变；需求和其它独立来源继续。下次重试查已提交 receipt，已证明恢复/失败事件不重复。源 403 若经契约证明 rate-limit 则 backoff，不能一律撤权；确认撤权立即 fence。新未知状态不擅自解释为完成，提交脱敏 ED07 candidate，经独立验证/批准后新 generation，受影响 guard 纠偏按 C08，不重造 live。未来 system Adapter 复用身份/制品/能力/授权机制，不因需求关联获得数据库或生产执行权限。

验收直接引用 T02 [ACCEPTANCE MATRIX](../adapter/T02-ACCEPTANCE-MATRIX.md)、ED05/06/07、C08、FR/P2/EP，覆盖 operation/credential/redirect 隔离、恶意/失控 executor（真实 OS 实证）、同 unit single-flight+ticket cancellation、限流公平性与重启、分页 token loop/partial/no parent cursor、同源旧版本/重复/冲突、unknown commit outcome、撤权/升级与在途结果、304 scope、缺口与回填、source failure isolation、SDK 兼容及 guard 纠偏。独立测试须覆盖用户不同授权及同一制品的多实例，真实宿主/内网、公共平台、负载与隔离未执行。此轮只做 GitHub 源码/契约静态审查与软件设计，未安装依赖、未运行工程测试、未修改代码或任务、未访问企业来源；不是 Task Ready。DD-05 Proposed，下一步 DD-06 Perception Engine，详细承接 PER-001–007、角色时序、episode/receipt、个人策略与 Atlas 观察投影。

## 19. DD-06 Perception Engine 软件详细设计（Phase II 审计候选已归档，2026-12-09；联合退出 Open）

基准 ea1d181d959a01c386aae636d4f1a02e461132ab，承接 §14–17 已审阅共享内核与 Context、§18 Adapter Runtime 候选。领域唯一权威为 [PER-001–007](../PERCEPTION-ARCHITECTURE.md)（T03 Theory Complete，实读 blob 2b9649bddb9685901e4d8cb0c3e6abfdef71f72c）、SEM-005/007A、C08、CTX-04、Atlas 4.5.6/P2；本节只承接其软件实现，不重新定义感知语义、不重开 T03。当前 Connected Perception，未来 V1 任务/系统/执行通过授权领域 evaluator 扩展；不建通用告警中心、行为推荐训练、跨用户通知、自动企业写入。目标 TD-02/03/04/05/06/07。继续讨论不代表 DD-05/06 最终批准或新工程授权。

### 0. Phase II-B 独立审计收敛（2026-12-09，候选归档，联合退出 Open）

基准 `77893983421d0ee908221d35828d0c26721d4d5d`；总体审计起点 `7783cbf483c44883219b50fb665f285f524cdc96`。用户在 P07 后回复“继续”，据此接续归档与联合审查，不将普通继续当作重大架构、安全或工程授权批准。T03 Theory Complete、PER-001–007、rc.2/C08、Atlas 4.5.6、FR/P2/EP 不变。

| 决策 | 审计收敛方向 |
| --- | --- |
| PE-A01 | 对象中心；Profile/Evaluation/Observation/Delivery 四组内聚职责；确定性纯求值，正常运行零模型调用；模型只辅助候选及解释。 |
| PE-A02 | 企业知识与个人意图独立；有限 selector/trigger、同算法预览、可信确认/CAS、显式反馈、低频获准发现；暂缓隐式行为学习。 |
| PE-A03 | 正式发生由 DD01/DD05 验证登记，PER 判定实时资格；稳定 occurrence 身份、可信净变化、独立时间和顺序；无连续证据仅当前/历史。 |
| PE-A04 | 客观信号、目标影响、个人注意力独立；四值、直接必要关系、批准门槛、可证时间窗口及可解释分档，不做风险总分、递归推测或关键路径。 |
| PE-A05 | Activity/Event/Condition 分立；稳定观察、episode、seen 与 UI 无关；保持 Atlas 原位/聚合、纯 +N 静止。 |
| PE-A06 | 单次合格到达/首次条件或实质影响阶段；持久 intent/claim/receipt；未知外发不盲重试；终态立即归档且合法最后一次感知。 |
| PE-A07 | 对象级局部重算，授权 scope fallback；复用 DD03 journal/index/due/basis；状态合并不吞 occurrence。 |
| PE-A08 | 幂等范围/时效诉求、分流知识/采集/上下文/感知错误；基本有界、正确性及 FR11 优先，深度优化后置。 |

```mermaid
flowchart TD
 C[Authorized Context / facts / evidence] --> E[Evaluation: signal, activity, event, impact]
 S[Approved semantic assets] --> E
 P[Confirmed personal profile] --> R[Relevance and attention]
 E --> R
 J[Reactive journal / due / dependency basis] --> E
 R --> O[Observation / episode / seen]
 O --> T[Owned atomic result / dependency / progress / intent]
 T --> V[Authorized perception view]
 T --> D[Delivery claim / current gate / receipt]
 V --> W[Atlas]
 D --> W
 V --> X[Authorized context consumer]
 W -.explicit seen / preference.-> O
 E -.authorized freshness intent.-> A[DD05 Runtime]
 E -.knowledge gap candidate.-> K[DD08 Evolution]
```

图为运行协作，非 import DAG。Context 消费 PER 派生依据时用窄只读已提交投影，不由 query 同步调用 PER 再调用 Context；不得形成执行递归，具体装配及 basis 在 DD10 联审。Profile 候选只执行已批准语义词汇；原始聊天不成为事实。预览/实际同一纯匹配算法，确认绑定 exact candidate/semantic/base/profile/fence，撤权、过期、含义变化拒绝旧确认；新职责匹配无需逐项确认。

PER-004 七类信号不变。有限必要门槛组合为实现候选，仅在 DD08 已批准明确适用性、组合及替代关系时求值：必要 AND 中可证未满足即不满足，否则未知传播；批准 OR 中可证有效替代满足即满足，否则存在未知则未知；空集合或未知适用性不推定满足，not-applicable 仅按批准定义剔除，不能作成功。隐藏依赖不得通过结论泄漏，独立可见正式阻塞仍可展示。不建通用 DSL。直接必要计划余量 = need time - delivery plan，仅可比日历/精度且前置未满足时计算；负余量为计划冲突非必然延期；同日不能证明先后。当前门槛阻塞另需当前必须使用且不能继续。日期按 Atlas 三自然日含今日；未知起点/断连间隔不累计已证持续时间。Immediate/sustained/deadline-or-gate 非固定升级序列；真实已证影响无需机械等个人容忍窗口。多角色合并相同目标的允许理由，不隐藏独立目标。候选不得改正式 State/Event。

```mermaid
stateDiagram-v2
 [*] --> Unknown
 Unknown --> Active: sufficient current evidence
 Active --> Active: repeated evaluation or retry
 Active --> Uncertain: proof lost
 Uncertain --> Active: reverified without proven clearance
 Active --> Cleared: verified clearance
 Uncertain --> Cleared: verified clearance
 Cleared --> Active: verified new episode
```

该图仅持续条件；退出范围/排除/撤权/不适用/纠偏是独立停止原因，非 cleared。新 occurrence 与同一 episode 可并存；seen 仅确认实际获准展示的 ID/evidence version，不能吞并发新增项。投递 pending→claimed→accepted/failed/uncertain；只在可证未送或宿主幂等时同 key 有界重试，所有重试均复验当前许可/语义/资格/时效/目标，accepted 非 seen。终态/转交严格沿 §5 既有例外，不改变归档时机；原相关性非授权。Atlas 原件、交互、动效与 P2 不改。

复用 DD03 现行基线及 Phase II-A 候选（未最终批准；Runtime/Perception 的初始批次消费、Effect 调度及技术净收益细化见 §16.3）：对象级求值、旧新 membership 并集、空查询依赖、无法精确定位时受影响授权 scope fallback；固定 clock，统一 nextDueAt，过时 token 不清新义务。事实/解析及负谓词 basis 与 dirtyGeneration、profile、observation、fence 同时 CAS；新事实未扫描也不能提交过期结果。当前状态合并与 occurrence 消费独立，同一 owner transaction 更新 observation/episode/intent/dependency/due/progress，或经验证持久义务等价方案；外部 handoff 不属于 DB 原子事务。无连续证据按 PER-003 恢复，不声称全历史/通知补齐。freshness intent 表达幂等期望，不每次 evaluation 发新读请求；Runtime 保留限流/许可/公平决定。知识缺口按 ED07，正式源错误归源，个人策略归 PER，Context/host 错误归对应 owner。

复用 §6 REQ-050 样例：10:00 失败，10:10 新 attempt 失败同 episode，10:30 证实门槛阻塞且策略允许则候选，查看不清风险，10:45 目标满足门槛才解除，历史保留；替代可用、断连、旧计算、撤权、纠偏、终态、回执丢失均按原规则独立验证。所有时间为合成示例。补充有限门槛组合/空集合、同日先后、旧新依赖及负谓词/未扫描版本、反馈自激反例。增量当前投影与同一授权 basis 独立全量 oracle 比较；另对 occurrence/receipt/episode 历史独立断言，不能用当前状态 oracle 代替。沿 PER-007 90 项、XCON、FR/P2/EP、RT16；代表性负载记录实际资源、时效、队列、请求、计算次数与零常规模型调用，不冻结未实测数字。公开对照沿 PER 已有 Prometheus/Grafana/Home Assistant、Linear、Jira/Azure Boards/GitLab 等机制；Airflow trigger rules 仅为有限组合参考，不引入运行框架，未做固定源码/运行复验。

§7 原文件职责保留，四组内聚不强制独立服务；#16 保持开放需求；#17–20 原任务划分已取消（closed/not_planned，非完成），仅保留历史职责与验收追溯；正式软件结构收敛后按 #16 重新规划。TD01/04/05/06 有静态设计证据；TD02/03/07/08 Open，待 DD10 核对共享提交/授权/读取/失效、DD08 门槛语义、DD07/09 宿主及观察交付、联合独立接手及明确批准。未执行真实宿主、企业、压力、故障注入、图表渲染、独立 Agent 接手测试，不声称工程 Ready/Accepted；#10 独立盲测保留，#5 另授权，#11–14/#29 Deferred 不自动恢复，#16/#23 开放 Proposed 未授权实施；#17–20/#24–26 closed/not_planned（非完成），不自动恢复。无代码、任务、协议或发布条件变更。

### 1. 模块与计算图

```mermaid
flowchart TD
 X[Authorized Context / facts / relations / quality] --> R[Relevance Engine]
 X --> S[Signal Engine]
 J[Committed Event / cause / verified continuity] --> E[Event Classifier]
 H[Verified host activity / source execution] --> V[Activity Projector]
 P[Confirmed personal profile / verified identity] --> R
 T[Fixed evaluation clock / approved calendar] --> S
 S --> I[Impact Engine / verified prerequisite and target]
 X --> I
 T --> I
 E --> A[Attention Engine / eligibility and priority]
 R --> A
 I --> A
 P --> A
 V --> A
 A --> O[Observation Lifecycle / stable identity / episode / seen / intent]
 S --> O
 O --> K[Owned atomic transaction / cursor / dependencies / due / receipts]
 K --> W[Perception Projection / authorized stamp]
 K --> N[Local delivery coordinator]
 W --> UI[Atlas and approved consumers]
 N --> G[Final authorization and sink gate]
 G --> UI
 F[Authorization / knowledge guard] -->|priority block| K
 F --> G
 Q[Reactive Kernel: invalidation and due] --> R
 Q --> S
 Q --> E
 Q --> V
 UI -->|explicit seen / dismiss| O
 UI -.confirmed profile feedback.-> P
```

上图是运行协作，非 import DAG。Relevance 与 Signal/Event/Activity 可在同一 basis 独立求值（不强制按图中视觉层级串行）；个人 P 不作为 Signal 真值或按需授权查询的过滤条件。Signal 规则计算客观条件，Impact 计算可证目标与必要门槛，Attention 才使用个人策略；允许获准 P 外对象按需计算/观察，不能因静音标健康。Event Classifier 消费已提交 occurrence 和连续性/时效，绝不生成正式 Event。Activity Projector 消费来源已核实 attempt/目标执行态，失联为 unknown，不凭 timer 猜结束。Perception Projection 组织 PER-006 ViewStamp 和逻辑 DTO，不负责 Atlas 几何、动画或 UI 状态。Reactive 只负责失效与调度，Transaction 持有唯一写协调权；Perception 是自身 Profile/Observation/Intent 的业务所有者，不修改 Canonical facts。Context/Agent 可消费获准的风险及依据，但任务必要约束不受个人提醒偏好控制。

### 2. 个人范围与渐进策略实现

复用 PER-002 PersonalRule/ProfileProposal/ScopeDecision（无新 rc.2）。未配置有效 Profile 时不自动纳入职责；可主动查询获准事实，或显示合法候选预览。有效 scope = authorized objects intersect (approved include selectors union explicit follows minus explicit exclusions), 再依权威状态及当前观察规则投影 active/history/pending-coverage/on-demand；公式仅为逻辑示意，unknown match 保留不确定性，不当 false 或擅自 include。默认根层仅权威未归档需求及其合法观察，完成/取消进入历史；显式 P 外查询不改变长期偏好。直接职责、可证必要影响、手动关注、按需发现四类理由可重叠，角色以实际证据及有效期为准，不按姓名猜身份，不按组织职级授予权或升级提醒。

对话提出结构化有限 selector/trigger 候选→授权预览（匹配示例、获准数量、覆盖局限、规则冲突）→可信显式确认绑定 proposal/version/principal/workspace/semantic/fence→CAS 新 Profile→Reactive 重算受影响范围；同确认幂等，旧 proposal 重预览。人工对象关注/取消/排除等明确操作走同一 owner；取消关注不等于明确排除。相冲突排除/仅历史优先，重新纳入或例外需明确覆盖；多允许提醒规则取最高适用及时性、优先级并保留理由。临时 query、重复查看、忽略/未读不自动永久学习；Agent 不可自报确认，不执行自由文本规则。不扫描其它会话历史，不训练模型；已确认策略无需模型继续运行。采集诉求通过 DD-05 approved SyncIntent/Acquisition Policy，不将 P 变成 C 或 ACL；新分配符合已确认策略且证据成立可自动纳入，无逐对象弹窗。


#### 2.1 企业知识承接与个人策略预览（Detailed design candidate，2026-12-08）

用户追问企业业务知识与用户预览/确认/调整如何实际处理。复核 ED02 §5、ED03 §2–3/8、ED04、T05 A08/A09、T06 E02/E03、PER-002；本补充是软件/交互接缝的候选，不新建知识库、审批系统或个人推荐服务。企业知识的生成、审批、发布仍归 T02/T05/T06，DD-08 负责其软件落地；系统级 Adapter 的系统功能/工程资产归 V1 后续专项。

**优先级收敛（2026-12-08）：** 用户提出个人策略可能死板，并同意非核心部分优先采用上述最小方案。当前 Connected Perception 保留企业知识准确性、可信事实/影响计算及 PER-002 的有效个人策略闭环；配置界面、复杂策略表达、自动习惯学习和智能推荐不作为当前深化重点。优先实现已有获准语义选择器、自然语言候选、确定性预览、可信确认、显式对象关注/排除、简单提醒调整与可逆版本；直接明确的个人操作无需重复 Agent 提案。策略生成器与确定性执行分离，后续可通过同一候选/预览/确认接口逐步增强，不以当前控件选项固化引擎上限，也不预建推荐服务、全量行为遥测或通用 DSL。后续是否扩展以真实使用中的遗漏、误提醒、调整成本和无法表达的实际规则为依据，而非预设智能程度。仍须满足原 PER-002/FR/P2/EP 及权限约束，不缩减已确认验收；仅记录该子项的阶段收敛，不视为 DD-05/06 全部冻结、工程实施授权或技术实证。具体 UI/宿主接口留 DD-09 与获准实证。

企业知识由三种已存在的权威组合消费，不将全部企业信息存为一份 prompt：
- Platform Profile / approved operations：ED02 精确制品/版本，证明平台、字段、身份、可用读取、范围、覆盖；技术知识不等同业务语义或个人许可。
- Semantic Descriptor / Mapping Rules / approved authority and applicability：ED03/03B、ED04/06 精确资产定义流程、角色含义、关系、门槛、适用条件；独立验证+获准维护者审批。Semantic Registry 只是已批准资产索引，批准定义不能替代真实源 ACL。
- Current authorized facts：C08 Data Kernel 的本人稳定来源账号、实际角色/责任/系统关系、流程实例、事件、质量/证据。不是固定 Adapter 制品中的个人数据，不因成员转交重新发布制品；Context 以一致授权 basis 组合语义与事实，缺失/冲突/不匹配显式限制。

复用公共 Adapter + 企业私有精确制品：安装、个人认证、建立最小获准 baseline 后即可使用已验证能力；未知平台才按 ED02 在单独授权范围审查/收集证据→候选 Profile/Descriptor/规则→独立验证/获准企业维护者核实批准→ED06 精确制品→个人实例运行验证。未核实部分只作为候选/unknown，不阻塞独立合法能力。用户纠正本人关注意图可直接走 Profile；指出角色/状态映射错误仅创建 ED07 候选，经来源证据/维护者核实和独立验证修订；源正式职责本身有误归源维护方。不以普通用户确认、Agent 推断或多数意见替代企业审批。普通业务/职责变化走 C08 commit 和 Reactive，无需逐项重新批准语义或个人策略。

```mermaid
flowchart TD
 A[Existing approved public / enterprise adapter] --> B[Semantic Registry / exact assets]
 N[Unknown platform: authorized inspection] --> C[Candidate knowledge / mapping]
 C --> D[Independent validation / enterprise approval]
 D --> A
 A --> F[Personal source authentication / authorized baseline]
 F --> G[Current roles / relations / facts / coverage]
 B --> X[Authorized Context: knowledge + facts]
 G --> X
 X --> H[DSH Agent / supported selector vocabulary]
 U[User expressed intent] --> H
 H --> P[Structured ProfileProposal]
 P --> V[Deterministic local preview: before/after + limitations]
 X --> V
 V --> Q{Trusted user decision}
 Q -->|adjust| P
 Q -->|reject| Z[No active change]
 Q -->|confirm exact candidate| K[CAS effective Profile version]
 K --> R[Reactive re-evaluation / current view]
 R --> W[Workbench and user feedback]
 W -.personal intent.-> H
 W -.mapping issue: ED07 candidate only.-> C
```

实际交互建议（Proposed）：优先 DSH 原生会话工具+受控结构化预览组件，辅以现有获准工作台的个人策略入口（确切 slot/位置留 DD-09/真实 host 验证，不改 Atlas 4.5.6 主观察空间、不做独立配置平台）。无可证宿主组件/确认动作则使用受管本地控件/明确操作，不以 Agent 输出“用户已同意”作授权。Agent 仅生成有限 PersonalRule 候选；实际预览由可信本地 Perception/Context 按同一确定性规则求值，不能由模型编造匹配数量、结果或未来保证。模型只消费当前目的地/保留策略允许的最小语义词汇和摘要；完整获准预览可本地渲染，不能假设可自动外发给模型。

建议应用接口复用 DD-06 preview-profile/confirm-profile 及 PER-002：
```ts
previewProfile(scope, proposal): Promise<Result<AuthorizedProfilePreview>>
confirmProfile(scope, proposalRef, expectedProfileVersion,
               verifiedUserConfirmation): Promise<Result<ProfileReceipt>>
```
预览绑定 exact candidate digest、principal/workspace、baseProfileVersion、semantic dependencies/current fence、preview basis/expiry；只展示当前获准的纳入/移出/保持范围、匹配理由、提醒策略变化、覆盖局限与冲突（若完整性不足，数值仅已核实部分或省略，不猜总数/隐藏项）。预览只读、无采集扩权、无业务写入、无提醒或 Profile 生效副作用；需要新数据时单独走现有获准 acquisition，未获准则显式缺口。用户调整形成新候选/新预览；确认动作来自可信宿主/本地 UI，绑定精确候选和当前版本、许可、语义，CAS 生效后向 Reactive 标 dirty；仅因正常业务成员变化在同一规则语义内自动匹配，不要求逐项确认。若候选/权限/策略版本冲突、语义依赖改变、预览过期，则按 PER-002 拒绝过期确认、重预览；不得把旧确认绑定不同含义的新规则。回退/撤销写新个人版本，重新核验当前许可与语义，不回滚企业知识或 seen history。可按已明示对象级关注/排除直接执行，不为每次普通操作生成 Agent 提案流程。

公开合成预览（非真实数据、非正式 UI 锁定）：U 的当前范围内有 8 个进行中需求，旧规则匹配其中 5 个；新规则为本人负责系统 + 经核实直接交付影响，匹配 6 个，其中新增 2、退出 1、保留 4（只有覆盖完整且合法才能给精确数）。系统 A 部署成功仅历史；失败持续 30min 且测试需要该目标、连续证据充分、无可用替代时进入提醒资格，已证实门槛受阻可按确认策略提前；未连接的测试源覆盖未知单独标记，不把未采集计入精确全量。用户将 30min 改为 15min，产生新候选预览，确认后生效；新的合法职责内需求自动纳入；部门职责转交正常重算。若 U 同时指出“状态 30 应是待验证”，仅 ED07 企业语义候选，不能与个人策略一次确认合并批准。企业版本更新且规则词义可证等价则重算，含义变更/不再可证则暂停相关选择器并提示重新确认，其他规则继续运行（T06 E03）。

验收复用 PER-002、T05 KF、EVO、CTX/FR：未确认候选无状态变化；调整后旧确认拒绝；跨用户/无权限预览不泄漏；不完整覆盖不伪造精确全量；新匹配自动生效且无重复弹窗；个人静默不改变企业事实/其他成员；企业规则错误反馈无自动修订；模型不可用时既有策略和手动操作可用；企业语义变化仅使受影响规则重评或暂停；撤权后旧预览不可使用。真实 DSH 组件与可信确认能力、目标宿主 API、预览性能及具体 UI 布局仍待验证；不声称已实现，不扩展工程授权。

### 3. 信号、影响及计算接口

复用 PER-004 Signal truth = true/false/unknown/not-applicable，分别保留 official vs derived provenance、quality、basis refs、rule version、evaluatedAt、仍获准 lastKnown。不是总风险分数，也不强迫唯一状态。必要输入缺失仅影响依赖该证据的规则；授权不可读材料不生成泄漏占位。保留 PER-004 最小信号目录：

| ruleKey | 必要可证条件 | 反例 |
| --- | --- | --- |
| deadline | 有效当前下一 milestone、未完成、适用计时与可比较日历 | 已完成/取消或不适用不继续逾期；日期不明不造分钟 |
| schedule-deviation | 同一节点可比较原计划/现计划/实际或合法改期 | 首次观测不冒充原计划；forecast 不等 actual |
| reported-block | 当前来源权威报告阻塞 | 断连/字段缺失不视为解除 |
| dependency-conflict | 直接必要前置及可比较交付/需求时间冲突 | 普通关联、可选项不推断阻塞 |
| prerequisite-block | 当前需要门槛、可证未满足且不能继续 | 有可用替代或尚未需要不自动阻塞 |
| execution-exception | 适用目标/环境/attempt 的真实异常和当前有效性 | 一次成功不自动恢复另一必要目标 |
| data-quality | 获准 stale/unknown/conflicting/unsupported 等 | 数据源不可用不等业务失败 |

业务图可有环，但当前仅已核实直接必要关系与批准门槛，不任意传递依赖/推测关键路径。时间日期粒度按 TimeFact 和获准 calendarRef；Atlas 基线未来三自然日含今日（10 日今日、11/12 临期，9 日及以前未完成逾期）只适用于已核实日期策略，instant/interval/uncertain 按实际精度/规则，不用 UTC 毫秒日差或套默认 30 分钟。多个下一节点保留各自信号，根层摘要按 Atlas 选择最近可证有效节点；有未知分支不宣称完整最早。源状态、计划、actual、forecast 不因计算或提醒而写回。

下列接口名称为实现示意，输入与输出沿 PER-002–006 及 DD-03 Evaluator/EvaluationBasis；不锁死新的 SDK DTO：

```ts
interface PerceptionEvaluator {
  evaluate(input: Readonly<AuthorizedPerceptionInput>,
    basis: EvaluationBasis): EvaluationResult<PerceptionComputation>;
}
interface PerceptionPort {
  read(scope: VerifiedReadScope, query: ApprovedPerceptionQuery):
    Promise<Result<PerceptionView>>;
  markSeen(scope: VerifiedReadScope, command: ExplicitSeenCommand):
    Promise<Result<ObservationReceipt>>;
  dismissDelivery(scope: VerifiedReadScope, intentRef: AuthorizedIntentRef):
    Promise<Result<ObservationReceipt>>;
}
```

AuthorizedPerceptionInput 包含一致授权事实、必要关系及语义、已批准 Profile/identity、当前 observation/episode、经许可 EventEligibility 和可靠前态/coverage、固定时钟；PerceptionComputation 包含 ScopeDecision/Signal/Impact/ActivityView/AttentionCandidate、稳定身份所需依据与合法依赖、nextDueAt；无 IO/实时全局时钟/模型调用。Event 分类、实时资格按 PER-003 cause/continuity/expiry，不以新读到等于新发生；状态重算合并但正式 occurrence 逐项处理。pure evaluator 不直接生成随机 episode/receipt ID 或持久写入，application 通过可信事务协调稳定身份和新周期。求值后重新核验全部 basis、dirtyGeneration、观察/策略版本、授权栅栏，依 DD-03 CAS 提交，否则重算或阻断。真实业务影响立即存在时不机械等待用户配置窗口；unknown 持续区间不累计为已证持续时间。Priority 仅按 PER-004 urgent/attention/informational/none，区别于真值与投递资格，不采用模型风险打分。

### 4. 三类观察生命周期及持久身份

Activity（source attempt/target）、Event Attention（canonical Event.id）、Condition Attention（stable signal subject/rule/target + episode）分别计算；running/seen/true/eligible/accepted 是独立维度，任何一个不替代另一个。稳定身份包含可信个人观察域 o、必要安全分区及业务逻辑键，不含 UI 路径、profileVersion、accessEpoch、重试次数或标签。多角色同目标合并理由，不重复通知；不同目标/门槛独立保留。跨视图同 event 共用 observation identity。Condition episode 只在可证解除后再次成立时新建；true→unknown 保留旧 episode/合法 lastKnown、暂停依赖持续证明的提醒；重新获准/重启/新规则/重试不自动制造新周期。结束原因 cleared/not-applicable/scope-exit/excluded/revoked/corrected/expired 按 PER 分开，抑制不等业务恢复。显式 seen 只接受实际已展示且当前获准的 observation/event IDs 与 evidenceVersion；版本变化后只确认相符已见内容，新事件不被批量吞掉。hover、挂载、滚动、关闭弹窗、投递成功均不算已读。查看持续风险不解除真值。聚合只决定呈现，+N 不是未读或风险总数。

复用 §14 私有 perception_state、attention_receipt、consumer_progress、due_work 等表族；不另建通知 DB。补充字段归属（表名候选，随整体 DDL 收敛）：

| Record family | Key / essential data |
| --- | --- |
| personal_profile / proposal | (o,profileVersion/proposalId); confirmed rules, semantic/version, approval evidence, expiry, base version; proposal separate from active |
| perception_state | (o,observationId); stable basisKey/target, episodeKey, current truth/quality, eligibility/priority, reasons, current basis, endReason, valid seen evidence version, record version |
| attention_receipt | (o,intentKey); ref, approved trigger/stage/channel, status pending/claimed/accepted/failed/uncertain/cancelled, attemptCount, evidence version, expiry, claim/receipt version, safe sink acceptance |
| consumer_progress / due_work | DD-01/03; journal cursor or durable work obligations, dependency basis/generation, next due token, clock and scope |
| current activity / derived signal view | rebuildable authorized projection, with stamp; not second source truth |

intentKey = stable AttentionRef + approved meaningful stage/trigger + local channel, scoped o；CAS unique claim 防多 tab 或重启并发重复。活动和派生风险可重建，seen/episode/intent/receipt/进度不可当普通缓存丢弃；去重保留覆盖已声明有效/replay 窗口。无旧 receipt 可证时旧基线 history-only，不假装所有旧事件未读。profile confirmation、markSeen/dismiss 和 evaluation 各自 owned commands 幂等，统一可信事务边界。具体 receipt lookup、撤权、重启沿 DD-01–03。

### 5. 提醒、恢复与终态退出的原子处理

```mermaid
sequenceDiagram
 participant R as Reactive Kernel
 participant C as Authorized Context
 participant E as Perception evaluation
 participant T as Transaction owner
 participant D as Local delivery coordinator
 participant U as Authorized host/UI
 R->>C: Current basis + eligible committed changes
 C-->>E: Approved inputs / fixed clock / previous valid relevance
 E->>E: Scope / signal / impact / event / attention reconcile
 E->>T: CAS observation / intent / due / progress
 alt committed
 T-->>D: Wake pending intent
 D->>C: Recheck current proof / profile / expiry / seen
 alt still eligible and allowed
 D->>T: Claim stable intent
 D->>U: Final verified handoff
 U-->>D: Accepted / failed / uncertain
 D->>T: Store outcome
 else no longer eligible
 D->>T: Cancel or defer
 end
 else stale or failed
 T-->>R: Retry latest basis or block; no cursor advance
 end
```

投递 claim 持久化并以 stable intent CAS；当前许可、guard、scope、Profile、truth/episode、seen/expiry、actual sink 全部重验。外部 handoff 非业务事务，不保证 exactly-once；accepted 是宿主接受，不是用户看到。已证未送或宿主稳定幂等 key 时才有界同 key 重试；崩溃后 claim 未证、宿主已接收但 receipt 未落库且无幂等/查询能力→uncertain，不盲目重发；静态风险和有效未读仍可查。无可靠本地通知能力仅原位观察，不自行开启外部消息渠道。用户明确查看 Event 可取消其未发提示，不改持续风险；恢复、排除、撤权或旧意图过期取消/抑制对应投递。冷却/升级仅依已确认 PER-005 规则，不固定重复催促。due scheduler 重读当前 basis，不补播休眠期间全部过期通知。数据持久化失败不宣称可靠回执或清空历史成全部未读；若底层权威仍可信且许可，保留安全静态观察并显式诊断，否则 fail closed。

**终态与转交关键例外（已有 PER-005 Accepted 2026-12-08）**：同次可信 business 提交将原本已纳入的需求置正式完成/取消，根行立即归档；转交重新计算剩余有效理由。保留同次新增 E1 的一次短时提示候选仅当可证前一基线相关、当前 ACL/guard/个人策略许可、连续实时资格、未查看且未过期；前一基线绝不是当前读权限。将 scope 退出、event candidate、intent/episode、cursor 同一消费事务处理，失败不推进；不等待提示送达才移除根行。若状态合并跨过终态事件，必须从可证对应前后 lineage 重建资格，否则只历史。重复 E1、回填、知识修订、用户取消关注、仅历史或撤权不产生例外。真实重开 E2 在当前规则匹配时重新纳入，仅新实时事件有新资格。不新增特别通知队列、常驻完成列表或历史召回承诺。

### 6. 贯穿样例及 Atlas 输出

合成 REQ-050 DEP-7 在 10:00 失败，已获准发起人确认即时策略，测试需要该目标环境且确认 30min 容忍，负责人依实际交付门槛。Event 保留一次 occurrence；发起人 eligible，测试 deferred，负责人等待证据。10:10 新 attempt 失败是独立 occurrence，同一持续目标异常不重置 episode；若 10:20 已核实目标恢复，当前 condition false/cancel due 与 pending，失败仍历史；若 10:30 连续性证明充分且异常仍适用，测试首次 eligible，时钟触发不生成业务 Event；若 10:15 撤权，旧 due/intent/缓存立即失效；若断连，当前 unknown + 合法 lastKnown，不能自动升级为阻塞或清除。若 10:05 已证明门槛不能继续则按确认策略提前，不需等待 30min；若替代可用则不推断测试受阻。随后需求权威完成及 E1 依 §5 终态规则处理。

PER-006 PerceptionView/stamp → presentation WorkbenchProvider/Atlas，根层 scope/真实阶段/下一节点/持续风险；部署 activity 为原适用层级短暂活动、success 可合格短时提示；Event 真实时间锚点、共享 seen、+N 静态；详情保留 formal/derived/unknown、可证来源及合法定位。既有 Atlas 4.5.6 视觉、手势、呼吸、布局、Inspector 与 P2 不改。Perception 不根据 DOM mount/动画决定 seen；后台更新不强制移镜头/焦点；UI 关闭不停止获准计算，宿主退出不承诺常驻。Agent 只经 Context 最小授权事实/影响理由消费，个人静音不隐藏必要约束；异常映射/覆盖候选依 ED07 分流，感知策略错误由 PER owner，来源正式事实问题由来源维护方。

### 7. 文件布局和验收

```text
packages/worknerve/src/domains/perception/
  domain/
    relevance.ts
    profile-rules.ts
    event-eligibility.ts
    activity.ts
    signals/
    impact.ts
    temporal-impact.ts
    attention.ts
    episode.ts
    observation-identity.ts
  application/
    evaluate.ts
    reconcile-observations.ts
    preview-profile.ts
    confirm-profile.ts
    mark-seen.ts
    dismiss-delivery.ts
    deliver-intent.ts
    project-view.ts
    recovery.ts
  ports/
    authorized-context.ts
    profile-store.ts
    observation-store.ts
    local-delivery.ts
  tests/
  index.ts
packages/worknerve/src/kernels/reactive/  # generic dependency / due
packages/worknerve/src/kernels/transaction/ # atomic owned updates
packages/presentation/ # Atlas rendering/gesture and provider DTO
packages/dsh-plugin/ # actual host delivery adapter
```

仅为文件职责示意，具体拆分可逆由 Codex；不建空文件。Pure domain 不 import Effect/DB/DSH/React；app 注入窄 Context/transaction/clock/host ports；共享 reactive 不 import 感知实现；不建立第二授权、事实、事件或通用通知权威。验收直接复用 PER-007 90 个唯一验收 ID、P2/FR（不新增 release gate）：未配置 Profile/冲突/显式确认/撤销；同授权不同个人；七类规则正反例、四值与质量、日期边界及暂停；依赖空集合/移动/多角色/时序及 clock/recovery；重复事件/历史回填/纠偏、A→B→A；稳定 episode/seen 跨层和多 tab、+N/聚合、关闭动效静态风险；终态/转交原子退出和一次提醒；commit/claim/handoff/receipt 各崩溃窗口、unknown delivery、权限失效、host shutdown；同一 basis 增量与独立全量 oracle 等价。独立测试、实际 DSH 投递及历史、真实企业门槛/ACL、性能和持久故障仍待既有授权路径实证。

本轮仅对 GitHub 现行 PER/SEM/FR/软件设计静态审查及软件承接设计，未执行工程测试、未改代码、未安装依赖或创建任务；未最终确定阈值、物理 schema、实际宿主 delivery API 或框架版本。DD-06 Proposed，下一步 DD-07 Agent Binding / Host Bridge（T04 固定 scope、会话定位、活动与产物证据）；T03 Theory Complete 原状态不变。

## 20. DD-07 Agent Binding & Host Bridge 软件详细设计（Phase II 审计候选已归档，2026-12-09；待确认，联合退出 Open）

基准 0e5270be5a14b554aa22c38c5ccc545a5b05ee59。承接 §13 纵向领域组织、DD-01–04 已审阅工作基线及 DD-05/06 候选；以 [CTX-01A/B/C、CTX-02/03、CTX-04、CTX-05、CTX-06](../BUSINESS-CONTEXT.md)（T04 Theory Complete，实读 blob 432123b10d9a4a4a66db32a8334904bd6dacee0f）、C08、PER、FR-08/09/10/11/13 为权威。不重开 T04、不替代原契约、不增加 rc.2。当前 Connected Perception 只做 DSH native binding/locator/minimal context/activity/evidence；未来 V1 任务工作台与系统资产/协作执行复用接缝，其他 Agent/宿主支持第二大版本。非目标：第二聊天 UI、通用 MCP/ACP host framework、业务编排、写入、审批、接管宿主历史或全量日志采集。TD-02/03/04/05/06/07 软件承接；继续讨论不代表 DD-05/06 整体冻结或新工程授权。

**Phase II 独立审计候选**：基准 `3e3edd0768653d3531ffb50bf3462e739596f002`；HB-A/B/C/D 合并至现有职责，不重开 T04 Theory Complete。保留 DSH-native、Binding/WorkScope/Attribution、原生双向定位、可信活动与证据回流；不造 Agent Harness、第二聊天 UI/历史库、任务编排/队列控制、通用外部协议或强制自动关联。以下细化仍待用户明确批准；与已批准 CTX/C08/FR/P2/EP 不一致时以现行权威为准。“继续”仅解释为审计与候选归档，不是工程实施授权。

### 1. 职责与宿主装配

```mermaid
flowchart TD
 subgraph H[DSH native host]
 S[Session / Turn / Step / tool events]
 A[Native tools / natural pre-step]
 L[UiWorkspace / session navigation]
 E[Actual operation / artifact metadata]
 end
 subgraph B[DSH plugin Host Bridge - trusted boundary]
 I[Trusted caller / session identity / capability detection]
 O[Scoped observer / history / checkpoint adapter]
 T[Native tools / actual destination delivery guard]
 N[Authorized native locator]
 end
 S --> O
 E --> O
 I --> O
 I --> T
 I --> N
 A <--> T
 N --> L
 subgraph W[WorkNerve Binding domain]
 M[Binding Manager / WorkScope]
 R[Immutable Execution Attribution]
 P[Activity Reconciler]
 V[Artifact Evidence Association]
 J[Session reverse index]
 M --> R
 M --> J
 R --> P
 R --> V
 end
 O --> R
 O --> P
 O --> V
 J --> N
 T --> C[Authorized Business Context]
 M --> C
 P --> K[Trusted Transaction / observation commit]
 V --> K
 K --> C
 K --> Q[Reactive / Perception]
 Q --> UI[Workbench / future task view]
 UI --> M
 UI --> N
 C --> T
 F[Authorization / guard / fence] --> M
 F --> O
 F --> T
 F --> N
```

运行协作图不是 import DAG。DSH 拥有会话、Turn/Step、实际 tool/child/job 状态及用户等待；WorkNerve 只拥有本地关联、当前工作范围、可证归因、获准观察和证据关联。Host Bridge 放 dsh-plugin backend/client 对应真实宿主接口，worknerve/domains/binding 不 import DSH；通过 narrow ports 注入，SDK/UI 不持可信身份或执行句柄。Capability detection 按真实版本/API/权限分别声明 supported/unknown/unsupported、durable-history/live-only/snapshot-only；不以安装成功或文档推定实际能力。

复用已审上游固定 da0d9842537f4ce472691d53ad9467eaa5a0b0a8 的 [session](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md)、[core](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md)、[navigation.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-workspace/src/client/navigation.ts)、Todo/Subagent/PromptContext/llm-streaming 证据（CTX-01B/C、02/03、04 有对应 blob 与反例；本轮重读仓库证据而非声称重验上游最新版）。现行用户实际 DSH 版本及 plugin API 未验证，不锁定方法签名；真实 host H1/H2/CTX-06 实证仍是门槛。

#### Phase II 候选：原生装配与可信边界（HB-A/D）

DSH Cordis 是宿主插件注册与顶层生命周期 owner；独立可信 Core 为 §14 DP-02 待证拓扑，Host Bridge 在受信宿主端、只持窄能力/授权 DTO。运行协作如下（不是 import DAG）；业务领域不 import DSH，共享 Runtime 依 §16 比较原生 TS/Effect，不锁定库。

```mermaid
flowchart TD
 subgraph Host[DSH host]
 B[Cordis / Session / Tools / Jobs]
 U[Client renderer / native navigation]
 H[Trusted backend bridge]
 C[Client adapter and slot]
 B <--> H
 U <--> C
 end
 H <-->|verified peer and narrow intents| K[WorkNerve Core owner]
 C -->|authorized facade| K
 K --> D[Binding / Context / Perception / Integration]
 D --> S[Data / Authorization / Reactive / Transaction]
```

真实上游固定 da0d984：[Cordis lifecycle](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/cordis-primer.md#L9-L45)、[extension cookbook](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/cookbook/extension-cookbook.md)、[slot observable](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-slots/src/client/renderer.ts)、[workspace client](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-workspace/src/client/index.ts)、[plugin manager](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/boot/plugin-manager/README.md#L14-L44) 确认 inject、disposer、原生 tool/hook、slot 与 bundle/HMR；Host 插件执行于 workspace sandbox 外，不把 Cordis scope/进程分离视作安全 sandbox。源码存在不等于当前安装版对第三方 plugin 公开或授权；核实 package exports/peer/engines.dsh、实际 profile/preset、权限与行为，避免 deep import/private URL/直接读宿主 DB/覆盖宿主代码。

能力记录复用 CTX-02/03 capabilities：每能力独立 supported/unknown/unsupported，加 evidenceRef、profile/build/plugin composition、ownerIncarnation、验证时点、durability/coverage；manifest 或 typeof 只能发现候选，行为验证才能标 supported。supported 仍不等于当前业务许可；读取、导航、交付实时验证真实 caller/account/workspace/route/retention/fence。运行拓扑、配置、升级、权限或 capability 变化使相应证据失效并重验；未知不能默许。身份/绑定/双向定位/基本活动/最小 Context 为 FR-10 核心；缺必要条件则相应验收 blocked，不降低门槛。Todo/child/job/FS 结构化结果等依实际支持渐进，不能因缺可选项伪造观察。live-only/snapshot-only 明示覆盖，不能报历史连续。MCP/ACP 不必建，其他宿主第二大版本。

### 2. 长期 Binding、默认 WorkScope、本轮 Attribution

三层数据独立：Binding 是显式持久多对多边，WorkScope 是一个会话面向未来执行的默认主目标及明确辅助目标，Attribution 是在真实 TurnAnchor 捕获的不可变归因。绑定不等执行、授权、关注、原平台关系或任务完成；没有绑定时合法显式 query 仍可用。第一代可绑定有意义的需求/阶段/系统/任务/缺陷等可解析对象，不增加上层业务管理 UI。首次明确绑定可同时选择主目标以减少操作；会话可无主目标，不从唯一边或模型文本推断正在工作。

```mermaid
erDiagram
 SESSION_REF ||--o{ BINDING_RECORD : links
 SUBJECT_REF ||--o{ BINDING_RECORD : links
 SESSION_REF ||--o{ SCOPE_REVISION : selects
 SCOPE_REVISION ||--o{ SCOPE_MEMBER : pins
 BINDING_RECORD ||--o{ SCOPE_MEMBER : version_ref
 SESSION_REF ||--o{ EXECUTION_ATTRIBUTION : starts
 SCOPE_REVISION o|--o{ EXECUTION_ATTRIBUTION : frozen_at_start
 EXECUTION_ATTRIBUTION o|--o{ HOST_OBSERVATION : proven_anchor
 HOST_OBSERVATION ||--o{ EVIDENCE_LINK : supports
```

图中 SESSION_REF/SUBJECT_REF 是可信引用，不复制宿主/Canonical 主数据；nullable scope/anchor 代表未知归因。PK 使用 §14 codec 及 CTX-01C：SessionKey=(hostSourceInstanceId,nativeSessionId, optional proven incarnation)，不使用 PID、端口、cwd、标题或用户自报；partition 与 session identity 分开，fork/import 不自动继承。subject=canonical EntityRef，不能按名称猜。复用现行 BindingRecord/ScopeRevision/TurnAnchor/Attribution/MutationReceipt/BindingPort，不另定公开接口。以下私有字段/索引为物理设计候选，归同一 store：

| 记录族 | key / essential fields |
| --- | --- |
| agent_binding | (partition,bindingId); sessionKey, subjectRef, status, version, confirmedBy/ref, validFrom/To, supersedes；partial unique active edge (partition,sessionKey,subjectRef) |
| work_scope_revision / member | (partition,sessionKey,scopeId,scopeVersion); explicit primary, supporting exact BindingRefs, policyRef, confirmation；不可变版本及 current pointer，primary 可因撤销为空（不伪造 ScopeRevision） |
| execution_attribution | (partition,TurnAnchor); nativeStartSeq, origin confirmed-scope/unknown, immutable scope ref/member versions, evidence refs；迟到事件不能用当前 scope 回填旧归因 |
| binding_mutation_receipt | 逻辑键为 J03 §6.5.4 的可信 command scope（partition、当前核实 actor/namespace、owner、operation）+ requestId；exact digest、version/result refs、safe receipt。复用 §14 command receipt/window 机制，非另一幂等权威；仅在同一可信 scope 内比较 requestId，不以 partition+requestId 跨主体/操作查回执。物理键及命名由工程按该行为选择。 |
| host_stream_progress | (partition,sessionKey,approved stream/capability); verified durable cursor/watermark, coverage, version, current fence, last accepted batch/receipt |
| host_observation | (partition,sourceOccurrenceRef); kind, qualified session/anchor/activation, sourceSeq/time/observedAt, origin, durability, approved metadata, evidence and digest |
| host_execution_view / todo_snapshot | derived authorized projection and exact source basis; todo keyed SessionKey+write seq, snapshot-local item index；非企业任务实体 |
| artifact_evidence_link | (partition,linkRef); CTX-05 candidate/linked/rejected/revoked, evidence basis/verification, exactVersionRef if proven, subject/anchor/source, lifecycle/version |

按 partition/sessionKey 和 partition/subjectRef 建双向索引，activity 按 approved stream/anchor/seq，evidence 按 subject 和 exact qualified version；所有分页、聚合、定位先授权。Scope/BindingRef 历史版本须在合规保留内可追溯，不级联删除历史；保留/撤权同 DD-01/02。不可变 attribution 不代表永久读取权。模型候选仅 propose，确认由可信明确 UI/host interaction 生成；proposal/digest/expected revision/actor/fence/expiry/requestId 绑定。提交在同一 owner transaction 进行 exact idempotent receipt、唯一 active 边、scope 指针/版本、必要失效及 receipt；旧确认或并发冲突重预览；同 requestId 异 digest 拒绝。解绑立即阻断依该边的新读取/交付；主目标撤销则清除未来默认 scope，不自动换目标；辅助边撤销则新 scope revision；不删 DSH 会话或企业事实，不停止执行、不修改历史归因。ACL 撤销与本地解绑分开。

```mermaid
sequenceDiagram
 actor U as User
 participant B as Binding manager
 participant T as Transaction owner
 participant H as Trusted DSH host
 participant C as Authorized Context
 U->>B: Explicit bind A and select primary
 B->>T: Confirm exact edge + scope v1 + receipt
 H->>B: Actual turn/start anchor T1
 B->>T: Capture immutable attribution T1 to v1
 H->>C: Native query with verified T1
 C->>C: Fixed A scope intersect current permission
 U->>B: Select B for future work
 B->>T: Commit scope v2
 H->>B: Late tool result from T1
 B->>T: Attribute using immutable T1/v1, never v2
 H->>B: Actual new turn/start T2
 B->>T: Capture T2 to v2
 Note over B,C: Revoke A blocks new A delivery even for T1; history attribution unchanged
```

TurnAnchor 以实际可信 turn/start seq 捕获，不能把排队输入、自然语言、UI 当前选择当开始证据；同一真实事件与 scope 变更须有可证顺序（可信 host callback 捕获/序列化或等价验证）。如果先后不确定，记录 unknown，提供获准会话级观察及静态显式 query；禁止猜历史 scope。已有 A 关联与权限仍有效时 T1 可继续按 A 固定范围查询；T2 才用 B，不能将 B 事实自动注入 T1。子 Agent 只有可证父因果及当前允许时继承收窄范围；同会话多个 Turn 不互相继承执行归因。无可信锚点不能宣称精确归因验收通过。

#### Phase II 候选：实际输入与执行归因（HB-B）

固定源码 [agent.ts L285–348](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/agent-loop/src/agent.ts#L285-L348)、[Inbox L280–344](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md#L280-L344)、[pre-step L375–406](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md#L375-L406)、[TurnBoundaryProjection L482–501](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md#L482-L501)：turn/start 先于 claim；claim 包含全部 next-step 与在 turn boundary 的一个 next-turn；后续 waterfall 可 reject 或修改进入批次。Turn 开始不等于模型已运行/业务开始。MessageId 只证原生输入身份，不能自行证明业务意图。

归因复用 CTX-01C 三层，不增通用第四层。正常已选 A 且有可信范围顺序、实际输入无冲突时自动捕获 TurnAnchor+scope revision；切 B 只影响未来明确执行。目标变更与宿主边界必须建立可证顺序（受信 host 同步回调+已验证生效范围，或等价 admission receipt）。跨 IPC 的 getCurrentScope 或异步广播单独不足；不能用时间戳推断。若采用 host 同步范围镜像，切换请求、Core 持久提交、Bridge 应用/确认期间标过渡不确定；未证明与实际输入/Turn 的顺序时 unknown，不声称镜像已生效。可在无待处理/在途输入且可信边界确认后选择下一轮；不接管、清空或改排宿主 Inbox。实际 claimed/entered 证据、早期排队/替换/取消必须区分，最终 entered 证明缺失时不宣称实际处理。私有证据只保留必要 anchor、scope version、qualified message refs/coverage/顺序依据，不存 prompt 或全 Inbox。

```mermaid
sequenceDiagram
 participant U as User
 participant H as DSH Host
 participant C as Core
 U->>H: Enqueue M1 under A
 U->>C: Select future B
 C-->>H: New scope evidence
 H->>H: Turn start then claim M1
 H->>C: Actual anchor and input ordering
 alt Exact evidence for A or B
 C->>C: Persist proven attribution
 else Mixed or incomplete ordering
 C->>C: Unknown; suppress ambiguous automatic context
 end
```

A→B 旧排队输入不得归 B；同 Turn 中有冲突/未知 steering 时，原始 Turn attribution 不改写，后续活动精确归属无证则 unknown，暂停歧义自动 Context；不默认提升 B 权限、不撤销宿主已接受的 A 历史，不主动唤醒。后续显式查询仍须真实调用者、固定执行允许范围、当前授权/route，并遵 CTX-04；非可证明执行范围的敏感交付不得借静态查询绕过。初始捕获依据不足记 unknown；不依据后来的 scope 回填。子 activation 需独立可信父因果，继承仅收窄，父预算共享及子实际目的地重验。Fork 无自动继承。

原生定位已读 [navigation.ts L309–310](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-workspace/src/client/navigation.ts#L309-L310)、[replaceMain L567–601](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-workspace/src/client/navigation.ts#L567-L601)。latest intent 在异步 resolve 后、真实 openSession 前复查当前权限与目标；void 仅调用结果，不是成功证明，须实际 selection 证据。未授权/不可用安全处理，打开不自动执行或切换范围。

### 3. 双向定位及真实 DSH 消费

```mermaid
flowchart LR
 W[Workbench selected stable business ref] --> Q[Authorized listBySubject]
 Q --> L[Resolve current native SessionTarget]
 L --> H[DSH native openSession]
 H --> S[Actual original session]
 S --> B[Authorized listBySession]
 B --> V[Resolve current business locator]
 V --> W
```

后端当前校验业务对象/边/宿主 session 许可，前端仅接收允许的稳定 target 或安全 unavailable/loading/archived/unsupported。Native UiWorkspace.openSession(target) 为 CTX-01B 固定源码候选，void 不等导航成功，需观察真实目标；禁止猜固定 URL/端口、自动 resume/prompt/fork，无法证明安全导航则禁用。快速 A/B 导航 latest intent generation 防迟到 A 覆盖 B；失败保留原观察位与安全说明。反向跳转沿 Atlas 现有 stable ref/locator/返回栈，按当前授权解析可见路径，历史可按需打开；不泄漏无权对象/会话数量、路径。打开会话不自动切 scope，打开业务对象不自动 bind。

Native tools 复用 CTX-04 AgentContextPort.getCurrentContext/queryBusinessObjects/getEvidence（changes mode 复用第一个），不添加默认 MCP server。Host caller adapter 从真实宿主 session/turn 与 route/retention 核实，Agent 参数仅 request，不能指定可信主体或权限。默认非敏感固定工具引导+按需查询；可选自动摘要仅自然发生的 pre-step，符合 DD-04 ContextChangeIndex、当前固定 scope、预算和 DD-02 实际 handoff fence；不调用 steer/followup 或预排敏感 inject，不吞原 host batch/改变执行顺序。正常已有许可不逐消息弹窗；首次/扩大范围或真实目的地政策要求重新批准时确认。PromptContext、tool/result 可能持久进入 DSH 历史；禁止无法满足企业保留/再次传输要求的数据进入宿主，允许本地获准 UI；WorkNerve 不接管 DSH 全局历史/模型请求，也不承诺撤回。接受 receipt 只证已发生 handoff 阶段；未知不盲重发、不自动唤醒模型。实际路由、保留、确认与 handoff 仍须 H1/H2 验证。

### 4. 活动观察、可靠恢复与证据

沿 CTX-02/03 HostObservationPort.capabilities/snapshot/history/follow、HostObservation/HostBatch，不另创执行协议。Host Bridge scoped feed 只观察获准相关会话，kind→approved metadata typed allowlist；不默认复制 prompt/reasoning/raw tool arguments/results/command/完整日志。真实执行身份：TurnAnchor、StepKey=start seq qualified Turn、tool call=qualified step/call id/call seq、child activation=verified runId namespace（必要时经证 incarnation）；不能按文本、时间、工具名推断 retry/causal link。Todo whole-list replacement，仅 snapshot-local index，不稳定跨版本 ID；completed/total 是 Agent 计划自述而非业务进度。未支持 todo/child/pause 等明确降级，不强制生成额外计划或模型调用。

```mermaid
stateDiagram-v2
 [*] --> ObservedOpen: verified turn start
 ObservedOpen --> Completed: native completed
 ObservedOpen --> Cancelled: native aborted
 ObservedOpen --> Failed: native error
 ObservedOpen --> Blocked: native blocked
 ObservedOpen --> Limited: max tokens
 ObservedOpen --> Interrupted: recovered interruption
 ObservedOpen --> Unknown: lost coverage or unsupported reason
 Unknown --> ObservedOpen: verified current open
 Unknown --> Completed: verified terminal
 Unknown --> Failed: verified error
 note right of Unknown
  Other terminal outcomes only with exact evidence.
  Liveness and pending interaction are independent.
 end note
```

不能将 open log 等同 live running、断连等同失败、idle 等同成功、blocked 等同 pending approval。真实 pendingInteraction 仅通过原会话处理，WorkNerve 不复制批准按钮。host event 内存 post-commit 与物理 durable 不等价：provisional activity 可按明确质量展示，只有可证 durable watermark 才推进可靠历史 cursor；无可靠历史/连续性则 baseline/history-only 或当前观察，默认不造新 durable arrival。fork-seed/inherited/repair 不能当新执行；同 seq 异 payload 冲突隔离，不能猜新 identity。per partition/session/stream 串行或等价有序处理，独立流可并发；bounded queue + subscribe/snapshot barrier+ durable reconciliation，overflow 标 gap、回到合法 baseline，不能阻塞宿主生成或补扫全历史。过滤后的 source seq 跳号不一定 gap，需可信 coverage/cursor。原子提交 accepted observation/receipt/eligible checkpoint/derived invalidation（§14/16），失败不推进；dup exact digest 幂等，unknown commit 查 receipt。Host restart 重新验证身份、权限、capability、durable prefix，隔离未证 provisional tail；撤权优先停止观察/交付、invalidate current view，不修改宿主 log；host 停止不承诺常驻。rc.2 agent.activity 仅合法 subject/sessionRef/state/TimeFact 等封闭 schema 投影，未知归因留私有会话视图，不添加 runId/todo 等字段、不假造 subject 或复制所有 bindings。

```mermaid
flowchart TD
 H[DSH operation metadata / exact anchor] --> O[Qualified host observation]
 O --> L[Evidence association]
 A[Git / PR / CI / deployment Adapter] --> D[Canonical authoritative source facts]
 D --> L
 U[Explicit user link confirmation] --> L
 L --> C[Authorized evidence projection]
 C --> P[Perception / Workbench / Context]
 D --> F[Formal business state]
 F --> P
```

CTX-05 evidence tiers：Agent claim/Todo、actual host operation、independently verified artifact/hash/structured check、authoritative source CI/PR/commit/deploy、formal enterprise completion 分开证明，不是自动信任升级阶梯。工具返回 success 不证测试通过（shell 非零 exit 可在普通 tool result、后台 job ID 仅 admission）；path 非内容版本，repo/worktree/target/attempt/env/commit exact versions 区分，K1 与 K2 不等价。经 source identity/结构化真实关系或可信人工确认链接；标题、分支名、时间邻近、模型 URL 仅候选。人工确认只确认关联不认证证据；不盲扫 FS/repo/其他会话，不发未批准请求；无外部 Adapter 时只展示允许本地操作及外部 unknown。真实活动和证据通过 Context/Reactive/PER 复用观察身份、事件分类及个人 receipt，不以 host unread 当 PER seen；执行完成不改正式 work.task.status，活动不自动触发 Agent 新 prompt。

#### Phase II 候选：原生 Job、Activation、Todo 与产物（HB-C）

实际固定源码：[Job registry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/jobs.md#L21-L62)、[JobSettledData 与 JobOutcome](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/jobs/jobs/src/types.ts#L23-L87)、[shell processOutcome](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/shell/tool-bash/src/background.ts#L44-L67)、[SubagentRunInfo](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/subagent/subagent/src/types.ts#L99-L135)、[Todo](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/todo.md#L7-L32)、[fs mutationResult](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/fs/tool-fs/src/mutation-result.ts)、[persistence](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/persistence.md)（session/event 同步内存通知、append 可缓冲、flush 耐久保证；读取/修复/seed 不能当新实时事件）。

```mermaid
sequenceDiagram
 participant H as DSH Turn
 participant J as Native job registry
 participant O as Scoped observer
 H->>J: Register J1 with original owner and tool evidence
 J-->>O: job registered
 H-->>O: turn end
 Note over O: Turn ended; J1 remains independently observed
 J-->>O: job settled
 O->>O: Lifecycle ended; outcome only from exact evidence
```

Job key=(verified host namespace, original owner SessionKey, jobId)，registration/settlement 各自 occurrence；job/settled 可迟于 turn/end。缺 settlement 不造结束时间，producerReported 不独立证明资源释放；job completed 可 exit!=0，JobOutcome 有 exitCode 但 JobSettledData 没有独立结构化 exitCode；不能靠任意 stdout 或 detail 文本推断测试通过，实际可用结构化来源需验证。Activation key qualified runId，child Session 与 activation 分离；parentSessionId 只是 creator，不是具体父 Turn，冷恢复新 activation 不继承旧执行；迟到旧结算不覆盖当前 run。普通 fork/inherited history/repair 不生成新活动。Todo whole-list 无跨版本 item ID，列表下标只在当前 snapshot 有意义；不自动算业务进度或唤醒 Agent。fs/observed 携 provider FsVersion 与 ToolExecution，是操作证据候选；版本不自动等于内容 hash/Git SHA，须核实 provider/环境及版本语义；不扫描 FS、不复制 diff/source/stdout/推理或任意 tool meta。

```mermaid
flowchart TD
 H[Host operation / claim] --> L[Authorized candidate or observed evidence]
 R[Independent report for exact K1] --> L
 A[Adapter verified commit CI K2 attempt env] --> L
 L --> V[Exact version and relation verification]
 V --> P[Authorized local observation and Perception]
 A --> F[Formal authority resolution]
 F --> W[Business status]
 P --> W
```

证据的 claim、操作、独立报告、source record、正式业务状态是不同证明轴，不是自动升格阶梯。exit0 不能证明测试通过，匹配目标 K1 的测试不能证明 K2；CI attempt/environment 精确区分，同一发生只在身份可证时去重，补链/回填/知识纠偏不造新到达。用户确认 link 不是认证报告。活跃会话/后台 job/child 观察均经 scope allowlist；只用现有 CTX-05 ArtifactEvidencePort/HostObservationPort、Data/Context/PER，不新增 rc.2 字段/实体、正式企业写入、CI 或制品管理系统。UI 原位轻量活动与证据引用沿 Atlas，提醒由 PER 现有政策，Todo/Token 不当企业任务进度。无独立证据保持 unknown；未知不等失败。

实时观察与已验证持久历史是同一活动 identity 的不同质量，不产生第二 occurrence。仅可证 durability/coverage 才推进 reliable cursor；订阅/快照屏障、重复/乱序/overflow、gap 与恢复用 §14/16，不能强制每事件 flush 或阻塞 DSH。

### 5. 软件组织与工程接缝

```text
packages/worknerve/src/domains/binding/
  domain/
    session-key.ts
    binding.ts
    work-scope.ts
    attribution.ts
    execution-state.ts
    host-observation.ts
    evidence-link.ts
  application/
    propose-binding.ts
    confirm-binding.ts
    select-work-scope.ts
    capture-attribution.ts
    observe-host.ts
    reconcile-host-history.ts
    project-activity.ts
    link-evidence.ts
    list-bindings.ts
    resolve-session.ts
  ports/
    host-observation.ts
    binding-store.ts
    authorized-subject-reader.ts
    session-locator.ts
    evidence-reader.ts
  tests/
  index.ts
packages/dsh-plugin/src/
  backend/
    host-bridge/
      capabilities.ts
      trusted-caller.ts
      session-observer.ts
      native-tools.ts
      delivery-guard.ts
  client/
    session-locator.ts
    session-binding-component.ts
packages/worknerve/src/capabilities/  # narrow authorized binding/locator facade
packages/worknerve/src/infrastructure/persistence/ # binding and observation repositories
```

文件名示意；无额外 package/host framework，不机械建空目录。domain 纯 TS，application 经注入 ports 和可信事务；host native subscribe/resolve 等具体实现在 DSH plugin，由 Cordis owner 持有资源，Effect 候选仅内部执行；Host Bridge 不直接开放数据库。Binding 不 import Context 实现，Context 通过 WorkScopeReader 读取固定 scope；证据只经授权 reader，避免 Context↔Binding 循环。客户端仅原生导航/明确确认/获准 DTO；UI 关闭不释放合法 backend observation owner，插件 unload 先关 admission/delivery、dispose subscriptions、取消/核实持久义务。实际安装版本若缺核心身份/定位/基本活动/消费能力，FR-10 blocked 而不是改用伪会话或未经验证 deep link。

#### Phase II 候选：启动、重载与版本兼容

启动顺序：解析 approved bundle 和实际 DSH profile/版本/API→可信 Host Bridge 建立 capability 状态及 peer→Core 唯一 owner/当前授权/guard/恢复→注册或打开已验证的 narrow facade/tools/observer→client 绑定获准 DTO。未完成安全恢复时注册入口可以明确 unavailable，但不返回业务数据。UI 关闭只释放其订阅；backend owner 生命周期独立。停止/HMR：先关闭受控 admission/delivery、撤销旧 owner handles，再取消与释放 scoped subscriptions，持久义务按原 recovery/receipt 核实，有限 drain 或可信终止；旧回调/route/IPC 消息不可进入新 incarnation。不因插件卸载而取消独立 DSH 用户任务或删除历史；版本回退不恢复旧授权/旧 schema。Plugin Manager 更新恢复不是 WorkNerve 数据恢复证明。真实兼容矩阵按批准的实际安装版本/Node/OS/profile/preset/peer/loader/slot/打包与内网 npm 离线闭包记录，未实测不列为支持版本；不默认启用版本豁免，所有依赖按项目开源许可/供应链要求。

```mermaid
stateDiagram-v2
 [*] --> Discover
 Discover --> RecoverClosed: capability candidate
 RecoverClosed --> Active: verified owner and current authority
 RecoverClosed --> Limited: optional capability unavailable
 RecoverClosed --> Blocked: required identity or boundary unproven
 Active --> Closing: reload or revoke or disconnect
 Limited --> Closing: reload or revoke
 Closing --> RecoverClosed: fresh incarnation
 Blocked --> Discover: approved remediation
```

Limited 仅开放独立已验证能力，未完成安全恢复的路径仍关闭。优先公开 service/slot/event，若缺接口先区分可选降级与 FR 核心阻塞；再提出最小通用上游 API 候选（可信作用域顺序/实际输入因果证据、授权且有 durable prefix 的观察、最终 handoff/route 证据、合法定位入口），以固定复现和真实版本证明必要性；不默认 fork DSH、不直接修改上游、不预造通用代理。最终原子 handoff 复用 DD-02 DP-02，pre-step/post-execute/observer 或 IPC 查询单独不等原子性，无法证明则敏感路径 blocked，本地获准工作台可独立运行。

### 6. 贯穿案例及验收

合成 REQ-050 及整改任务 T-7：用户从需求工作台显式关联 DSH 会话 S1 到 T-7 并设当前主目标，另一会话 S2 同样可绑定 T-7；S1 另有 T-8 辅助/未来目标。Turn A 启动后捕获 T-7 scope；用户切未来 T-8；迟到工具操作 K1 仍归 A/T-7，下一 Turn B 才读 T-8。用户在原任务详情查看真实 Agent 执行完成及 K1；CI K2 通过但 SHA 不同，K1 验证仍 unknown、企业任务未完成。若 12-18→20 真实改期影响 A，ContextChangeIndex 只标 dirty，在合法下一步骤重取最小范围，不主动唤醒。A 权限撤销时阻断未交付结果及旧活动视图，不停止/重写宿主；S2 独立依实际许可。Workstation UI 跳原生会话及反向定位，打开不执行。fork 不继承有效绑定或旧 occurrence。此为设计样例而非实测。

复用 CTX-06 已有验收；2026-12-09 本轮实际核验 #23 父需求 open，#24–26 closed/not_planned，历史任务分工仅作追溯，不恢复、不重复创建；#10/#13/#14 open，具体实施依原授权；B14–18 导航、CTX-01C 绑定/归因、CTX-02/03 durable prefix/filtered coverage/fork/child/Todo、CTX-04 actual destination/dirty/revoke、CTX-05 exact version/证据及组合 X01–05、FR/P2。重点独立反例：同名跨 workspace session、同时绑定重试、确认后权限收紧、A→B 切换迟到结果、缺 turn start、fork inherited log、crash provisional tail/seq conflict、snapshot-follow race、slow observer、native blocked vs user pending、后台 job admission、K1/K2 mismatch、旧 payload 已准备未交付、导航 A/B 竞态及开历史无执行副作用。H1/H2 实证用获准真实 DSH 两测试会话及 native child，固定独立预期并记录版本、能力、anchor、durability、route/retention、权限、失败/未支持；不得访问未授权历史或企业真实数据。具体 ABI、组件/slot、可靠宿主 capability、收敛 SQL DDL 与性能尚未实证；本轮静态审查与详细设计，无实际代码/CI/宿主测试、未改工程任务或授权。DD-07 Phase II 候选已归档，待用户批准与联合退出；DD-08/04/05/06 由并行专项负责。

#### Phase II 综合证据、风险与退出

固定上游源码为本次实际静态核对证据，非发布版插件实测。A–C 对话中曾报告 7/13/9 断言组，未取得可独立核对的执行记录，不计入本轮实证。D 本次真实执行 Python 3.13.5 / SQLite 3.46.1：固定 5 个合成 capability 判定（全部 verified 才 eligible），内存库 owner incarnation/route/gate 变更条件 INSERT 5 次，仅 initial 与 reverified 两条记录被接受；旧 incarnation、恢复未验证、旧 route 均拒绝。仅简化逻辑与 SQL 条件写入，非 DSH/IPC/真实 handoff、安全测试、生产 schema 或独立验收；临时命令未归档可复现资产。无真实宿主、npm 安装/兼容矩阵、并发、真实企业访问或上游改动。

| 风险 | 分类与责任/退出 |
| --- | --- |
| HB-R01 原生装配/身份/导航 | H1 + EP-04 Probe Required；实际获准 DSH profile 两会话/工作区，包 exports/peer、生命周期、真实 selection、零副作用及权限，失败阻断 FR-10 相应能力 |
| HB-R02 因果归因/最终交付 | H2 + DP-02 Architecture Risk，DD01/02/04/07；真实排队/steering/切换/child、跨进程顺序、route/retention、撤权竞态；旧 scope 错归因或越权交付即失败，无法证明降级 unknown/blocked |
| HB-R03 观察持久性及证据 | DP-01/03 + CTX H01–09/A01–10 Design Gap/Probe Required，DD01/03/06/07；durable prefix/filtered coverage/overflow/restart/fork、job/child late settlement、exact version oracle、rc.2 兼容 |
| HB-R04 运行负载/装配升级 | H1 + DP-04 Probe Required，真实 DSH 同时生成、订阅规模、HMR/unload、owner 资源释放、包兼容、重启失败；不预设未证阈值 |

联合验收直接复用 CTX B01–29/H01–09/C01–10/A01–10/X01–05（MCP 条件项不必建）、FR-08/09/10/11/13、P2/EP，按固定输入与独立 oracle 记录实际 DSH 版本/profile、命令、权限、native anchor、覆盖/耐久、目的地、实际/预期、失败/跳过、脱敏证据。实际接手责任 #23 与已存在共享依赖，未新增任务。TD01/05 静态具备；TD02–04/06–08 Open（接口/owner/capability 实证、独立复验资产、确认/联合交接）；不宣称 Theory Complete/Engineering Ready。现有 T04 Accepted 不变。



## 21. DD-08 Integration & Evolution 软件详细设计（Proposed，2026-12-09）

基准 2bec324a83117c2c9403a659559d0ff68f5785bc；承接 §13 纵向模块化、DD-01–04 工作基线、DD-05/06/07 候选。实读 [T05 A04–09 及 §5 工程设计](../INTEGRATION-LIFECYCLE.md)、[T06 E01–04](../INTELLIGENT-EVOLUTION.md)、[ED06](../adapter/ED-06-PACKAGE-AND-LIFECYCLE.md)、[ED07](../adapter/ED-07-FEEDBACK-AND-EVOLUTION.md)、[C08 §5](../adapter/T02-INTEGRATION-CONTRACT.md)、DD-06 §2.1。T05/T06 逻辑方向已审阅而正式 T-DoD Open；本轮解决这些契约在统一软件结构中的承接，不重开 T02，不冻结 DD-05/06/07，不新增协议、工程权限、任务、发布门槛。TD-02/03/04/05/06/07/08 部分软件设计证据，仍待审查。

### 1. 责任平面和代码归属

```mermaid
flowchart TD
 subgraph E[Enterprise maintainer: independent adapter project]
 K[Platform profile / semantic descriptor / mapping rules]
 B[Inspector / Builder / Evolution skill]
 V[Independent validation / authorized approval]
 P[Immutable reviewed artifact / release record]
 B --> K --> V --> P
 end
 subgraph W[Member local WorkNerve: trusted runtime]
 I[Integration use cases / Catalog / ED06 Manager]
 A[Authorization / credential broker]
 R[ED05 Adapter Runtime]
 D[Data Kernel / C08 commit]
 X[Reactive Kernel / authorized Context]
 F[ED07 Feedback / impact routing]
 G[KnowledgeGuard / precise correction]
 U[Perception / Atlas / DSH Binding]
 I --> A --> R --> D --> X --> U
 U --> F
 R --> F
 F --> G
 G --> I
 G --> D
 G --> X
 end
 P --> I
 F -. approved minimal export .-> B
```

图为运行协作关系，不是 import DAG。企业制品知识由 ED02/03/04/06/07 管理，源事实由 C08 管理，个人 Profile 由 PER-002 管理，Scope 由 Binding 管理；不存在第二知识权威或通用记忆系统。企业业务知识是 Platform Profile、Semantic Descriptor、Mapping Rules、approved applicability/authority 的精确组合，Semantic Registry 仅索引已经批准的资产；真实角色/责任/流程实例为当前授权事实，不固化在企业共享制品中。系统级 Adapter 及系统工程资产后续 V1 任务工作台承接，第二宿主后置 V2。企业维护工程示意 platforms/、semantics/、connectors/、mappings/、fixtures/、tests/、manifest；实际格式遵 ED06，不把此示意作为新制品契约。公共运行内核不 import 私有企业工程，不为每名员工复制规则或运行 Builder。

```text
packages/worknerve/src/domains/
  integration/
    domain/                 # asset space, exact release/installation/instance lifecycle
    application/            # catalog, inspect/install, connect, enable, upgrade, leave
    ports/                  # trusted catalog channel, credential ref, artifact staging
  adapter/                  # DD-05 execution, shared semantic registry
  evolution/
    domain/                 # ED07 cases, classification, correction plan
    application/            # triage, impact preview, prepare export, verification
    ports/                  # approved evidence, validation, release and guard commands
  perception/               # DD-06 / PER-002 only personal profile authority
  binding/                  # DD-07 only binding / actual host activity
packages/worknerve/src/kernels/   # existing §13 Data / Authorization / Reactive boundaries
packages/worknerve/src/infrastructure/
  asset-channels/           # trusted Git/registry/offline implementation
  persistence/              # owner repositories, common transaction
  credentials/              # trusted host/OS implementation
packages/dsh-plugin/        # trusted user confirmation, native interaction
```

路径是职责示意，以 §13 实际包组织为准，非强制新包或空目录。若既有 adapter/control 已承接 Integration，保留同一 owner；Evolution 仅窄用例组织和 ED07 实现，非独立后台模型、审批平台或第二 Feedback 服务。domain 纯 TS，application 注入窄端口，可信 composition 绑定 ED06 Manager、ED07 Controller、现有 Authorization/Broker、KnowledgeGuard 和 C08 owner transaction；不以循环 import 实现图中的反馈。企业扩展只依赖 SDK/Protocol，不访问本地 DB、凭据、审批、模型路由或原始 Context。最小部署仍单可信 owner，实际 DSH isolation 与 credential capability 须实证。

### 2. 首次接入及成员使用路径

优先已有已批准公共/企业制品；未知平台才由获准维护者触发 ED02/04 Inspector/Builder，输出候选、独立 oracle、人工核实、不可变制品。没有可验证语义则 unknown/不支持，不猜测。沿 T05 §5.2 已有 GitLab 私有目录+Generic Packages 参考路径或 ED06 精确 locator/离线包，不强制 GitLab、不默认互联网安装、无中心服务。复用仓库已核实的官方产品对照：GitLab repository files/raw 支持精确 ref，Generic Packages 以 project/package/version/file 定位；GitHub Packages 资产许可可能独立于业务许可；ED06 pnpm deploy 仅候选构建方式，实际封闭依赖和签名/等价信任仍验。此轮复核已归档证据，不声称重新验证现行外部服务版本。

```mermaid
sequenceDiagram
 actor U as Member
 participant I as Integration application
 participant C as Trusted catalog / staging
 participant M as ED06 Manager
 participant A as Authorization / Broker
 participant R as Runtime
 participant X as Context / Perception
 U->>I: Register approved asset locator / refresh
 I->>C: Current asset permission and pinned revision
 C-->>I: Authorized exact artifact candidates
 U->>I: Select exact digest and confirm installation
 I->>M: Inspect / install verified immutable package
 M-->>I: Installation ref (not enabled)
 U->>I: Configure personal source / credential slot
 I->>A: Verify actual source identity and scope
 A-->>I: Binding / partition / epoch
 I->>M: Configure and enable with current trust
 M->>R: Authorized baseline with new generation
 R->>X: Commit covered source facts / authorized projection
 X-->>U: Initial legal view + coverage / limitations
```

四类状态独立：资产渠道连接/可见性、制品安装与信任、个人来源认证与许可、实例运行健康及覆盖。安装不授权业务，目录刷新不激活代码，资产渠道断网不等同业务撤权，已知制品失信则阻断相应运行，源账号变化不能复用另一人的 checkpoint。启动先复核信任/身份/未完成 journal/guard，再恢复实例，合法独立实例可继续。成员 leaveSpace 先阻断对应 connection/instance 的消费，持久清理 journal 及引用，不删其他成员数据、不重用旧权限；重新加入需新核实。普通成员使用已验证资产不需要逐次 Agent 审查。


#### 2.1 实际软件实现路径：原生 Agent + 专项工程工具 + 可执行工程（Proposed）

2026-12-09，用户指出上一轮仅有职责和链路，未明确如何实施。本节补软件装配及完整操作样例，不重写 ED02/03/04/06/07 权威契约。基准 404399bd047deb45cd452d5da788bfbb64fd6770，实读 ED01 §4/6、ED02 §2–5、ED04 §2–5、ED03B、§4 DSH 原生证据、§13 包结构及当前 main package.json/src/tests。实际 main 只有 src/sim03/{adapter,connector,runtime}.ts、src/sim04/{rules,runtime}.ts 和对应测试，pnpm 12.18.0、Node ^24.16.0、TS 5.9.3、Ajv 8.18.0；并无下述正式 Skills/Tools/工程模板/runner 或 DSH 接入实现。原生 tool 注册、Skill 加载、可信 caller/确认、隔离工作区与浏览器、模型交付许可按实际支持 DSH 版本实证；原有上游固定源码仅作候选依据，非实际宿主测试。

**首选实施形态**：复用 DSH 原生 Agent 的阅读/推理/代码生成，WorkNerve 插件提供三个标准 Skill 入口（Inspector、Builder、Evolution）及配套资源和窄 native tools（详 §2.2）；没有新的 AgentLoop、MCP server、通用工作流/低代码系统。Skill 是工程指导而非安全控制；可信 Integration/Evolution application 驱动已有 ED02 InspectionController、ED04 BuilderController、ED06 Manager、ED07 Controller；实际构建/验证 runner 可由可信本地命令入口和独立测试进程承接，不能仅依靠 Agent shell 退出码。Agent 生成独立企业代码工程，不写公共 WorkNerve 核心、审批/验收域、生产数据库。普通业务同步只加载已批准制品，不加载 Skill、不调用模型。优先固定模板+公共连接/SDK，缺失能力才生成必要代码；不引入第二 DSL。

```text
packages/dsh-plugin/
  skills/{platform-inspector,adapter-builder,adapter-evolution}/SKILL.md
  src/backend/engineering-tools.ts           # register and resolve trusted caller
packages/worknerve/src/domains/integration/
  application/{inspect,build,review,install,connect}.ts
  ports/{observation,workspace,build-runner,validator}.ts
packages/worknerve/src/domains/evolution/application/ # ED07 repair coordination
packages/worknerve/src/infrastructure/      # trusted journal, bounded runner, observation adapters
packages/adapter-sdk/                        # ED01 / ED03B production SDK (existing §13 boundary)
```

文件名示意，模板/Skill 可随可信工具发布，不提前建空目录或锁定实际宿主 manifest/slot；生产 SDK 的包名遵 §13，若实际命名不同以实现协调为准。工程创建工具以 ED01 §6 资产布局为模板，依赖版本由已验收 SDK/lock 固定；明确选择获准工作目录，不扫描其他仓库。工程目录不含隐藏 oracle、秘密和生产数据库；独立验证器与 fixture 由可信验收方控制。候选构建先 schema/lock/dependency/static review，再在经验证隔离且无企业凭据的环境中运行编译/自测/独立验证；仅隔离进程或 TS 类型不足以证明安全。缺隔离/真实身份/可信确认则禁止相应自动化，允许手工脱敏导入、人工核实与获准独立工程验证，不能假装通过。

**工程操作与实际工具接缝**（以下 tool 名及 payload 为候选内部 DSH 注册接口，不是既有可执行命令或新 rc.2 wire）：

| 工具候选 | Agent 提供的输入 | 可信执行及输出 |
| --- | --- | --- |
| worknerve_inspect_start | approvedTargetRef, requestedCapabilities | ED02 start：解析可信 permission/actor、批准来源、预算；返回 inspectionId/allowed actions |
| worknerve_inspect_observe | inspectionId, actionId, selectedInputRef | ED02 execute：绑定已批准 tab/文档/HAR；仅本地受控观察，返回脱敏证据/限制；不返回秘密 |
| worknerve_inspect_finish | inspectionId, candidateProfileRef | ED02 finish：校验精确引用、候选范围、未知和阻塞；返回 Profile/evidence/可交接能力 |
| worknerve_build_start | profileRef, requestedCapabilities, approvedWorkspaceRef | ED04 start：固定 SDK/证据/复用资产、模板、独立工作区；返回 buildId/attemptId |
| worknerve_build_candidate | buildId, exactSourceRef | 可信 build runner 执行固定受审脚本，产生实际日志、制品摘要、CandidateManifest；Agent 不自报 success |
| worknerve_validate_candidate | buildId, candidateRef | 独立 validator 检查实际待发布字节、协议/HTTP/语义/Context/隔离；返回独立报告及安全诊断 |
| worknerve_prepare_review | candidateRef, reportRef | 获准本地预览状态/流程含义、证据、能力/限制、依赖、精确摘要；待可信用户/维护者明确确认 |
| worknerve_engineering_status | operationRef | 授权查询相应 ED02/04/06/07 checkpoint、诊断、可继续步骤；不触发新模型/真实请求 |
| worknerve_feedback_propose | authorizedEvidenceRef, suspectedCategory, explanation | ED07 提交候选或返回 PER-002 等正确分流，不能自行修改/审批 |

审批、安装、真实来源认证、启用、企业发布和外发均由可信明确操作及原 owner 执行，不把 Agent 工具参数中的 approved:true 或自然语言当许可。每个 tool 都由可信宿主取得 caller、当前权限和路由/保留限制，Agent 不能通过字符串选择其他主体、原始 URL、任意网络/命令或任意路径；调用允许范围和结果投影由控制器检查。会话里的模型不能获得 CDP 全局 endpoint、token、原始 HAR 或未经许可真实业务样本。具体宿主能否限制通用 shell/browser 工具权限须实证，不能仅限制 WorkNerve tool 就宣称整个 Agent 沙箱安全；无法限制时使用隔离工程工作区/手工导入等合法降级。

**真正执行一次企业需求平台接入（完全合成，非真实企业）**。用户选择目标“显示本人获准进行中的需求、排期和测试部署”，不是“自动扫描公司所有系统”。初期只实现需求读取能力，后续独立接入部署，覆盖明确缺失。

1. 用户创建或选择企业工程，批准指定平台及只读范围；Agent 先查是否已有适用公共/企业资产，有则先复用。无文档时，本地 Controller 绑定已选浏览器 tab，用户正常执行需求列表、详情和翻页；被动记录已获准页面与网络相关证据。Chrome CDP/HAR 只作观察入口；实际运行优先企业允许且验证过的直接 HTTP；否则已证明安全、可持续的浏览器读路径，均不可用则自动能力 blocked。
2. 假设观察到 POST /api/requirements/query 返回 items/total（此路径及字段纯示例），页面显示记录 REQ-101、flow X、status 30、planEnd 2026-12-18，另一流程 L 同 status 30 显示开发完成。Controller 关联 UI 与请求，筛选并生成合成/获准结构样本；不因 POST 断言写、不因 GET 断言只读，明确验证 readSafety、业务允许、分页终止、身份和范围后才可登记 operationKey=requirements.list。证据不足则不能编入实际可执行列表。
3. Inspector 生成 profiles/requirements.json（操作、参数/响应 schema、分页、认证模式、限制），semantics/requirements.json 的候选定义；集中询问：X 的 30 是待审核还是开发完成？planEnd 是需求计划还是实际完成时间？由获准业务人员对证据核实，未知不填默认值。模型只能提出解释，业务证据及核实决定适用条件。个人认证材料只交 Broker。
4. Builder 根据固定 SDK 模板生成 adapter-definition.ts、connectors/requirements.ts、mappings/stage.ts、fixtures/、tests/、manifest、package/lock。Connector 调用 ED01 ReadPort.read(operationKey, approvedParams, signal)，解析页面/错误并返回 ReadPage；Mapper 通过 ED03B TS SDK 把 flow/status/planEnd 等获准输入变成标准候选。Runtime 负责 EntityRef/authority/evidence/Resolution/事件/提交，生成器不直接写 SQLite。下例只演示纯语义选择，非 rc.2 字段或可直接编译的 SDK ABI：

```ts
function meaning(flow: string, status: number):
  "development-completed" | "waiting-code-review" | "unknown" {
  if (status === 30 && flow === "L") return "development-completed";
  if (status === 30 && flow === "X") return "waiting-code-review";
  return "unknown";
}
```

具体语义值由 ED03 Descriptor 决定，真实实现使用 Decision、evidenceRefs、inputRefs/outputRefs、groupKey、适用范围与未知/缺失策略。planEnd 只生成经核实的计划 TimeFact，不能凭未来日期或 stage 值生成实际完成证据。

5. Agent 通过获准工程编辑能力修改文件；可信 runner 对精确源码/锁/SDK 进行编译/开发测试和打包，固定产物摘要。独立测试方另行提供预期：L/30 完成、X/30 待审核、未知流未知；跨账号/分页/业务错误 envelope/限流/撤权/恶意制品均有真实 harness 断言；不能以 Agent 编写的自测替代独立业务 oracle。实际构建命令以生成工程 package scripts 与受审锁定工具为准；候选 template 可提供 build/test/package 脚本，尚无现成 worknerve CLI。未验证的部署能力不进入 allowlist。
6. 本地预览按能力展示已识别字段/语义、样本输入→预期输出、覆盖不足、核实项、独立报告、精确待批准 digest；获准维护者批准确切制品与能力，之后 ED06 安装、个人认证、启用及真实获准 baseline。未安装/未授权时预览不使用生产 Runtime。用户无需手工写 Connector 或 TypeScript；若无获准维护者，保持候选，仅允许原契约下的合法验证，不自动发布。
7. Runtime 后续按 DD-05 以同一获准 operationKey/实际账号读取，C08 提交，DD-03/04/06 计算并展示；与 DSH 会话是否仍打开无关（实际后台生命周期需验证）。其他成员只安装已批准精确制品、配置自己的账号/范围；无共享私有业务缓存。新增部署平台重复最小能力接入或复用已批准公共 Adapter，不需要重新生成整个需求 Adapter。

```mermaid
sequenceDiagram
 actor U as User / maintainer
 participant A as DSH native Agent + Skills
 participant C as Trusted engineering tools
 participant P as Approved local observation
 participant W as Enterprise workspace
 participant V as Independent runner / reviewer
 participant R as ED06 / Runtime
 U->>A: Connect requirement platform
 A->>C: Start inspection with approved target
 U->>P: Normal list / detail / page actions
 C->>P: Scoped observation
 P-->>C: Local evidence
 C-->>A: Authorized sanitized evidence
 A->>C: Candidate profile and questions
 U->>C: Verify semantic claims
 A->>C: Initialize build from exact SDK/profile
 A->>W: Write Connector / TS Mapper / tests
 C->>W: Build fixed candidate
 W-->>C: Artifact digest and dev evidence
 C->>V: Validate exact artifact (independent oracle)
 V-->>C: Verified report or limited failure diagnostics
 C-->>U: Exact review / capability preview
 U->>C: Trusted approval (if authorized)
 C->>R: Install / separately authenticate / enable
 R-->>U: Authorized baseline and coverage
```

**进度与中断**：不另外建立通用 workflow 状态机。ED02 InspectionResult/ED04 BuildStatus/ED06 lifecycle journal/ED07 case 各自为权威；复用 DD-01 owner persistence/command receipt，增加必要的工程会话关联索引（principal/workspace、sessionKey if proven、operationRef、ownerKind、checkpointRef、artifactRef；无会话内容/秘密）。每项动作保存合法输入 digest/attemptId/结果及 safe receipt；重启从 owner checkpoint 重新核验许可/精确输入，不能自动重新调用模型、重放读请求、执行构建或批准。暂停期间不阻塞已有合法 Runtime。用户在原 DSH 会话或受控本地入口查看当前进度、恢复/取消，实际会话导航及后台生命周期遵 DD-07。取消关闭新操作，迟到结果拒绝；未知外部效果查 receipt，不盲重跑。Skill 的自然语言进度不作为工作状态。

**后续纠偏实际做法**：Workbench 对某对象反馈→可信提取 rule/digest/group/authorized evidence→ED07 case。疑似错误只候选；核实错误后 C08 guard 隔离。Evolution Skill 获取精确旧工程及允许的报告/证据，修改最小 Descriptor/TS Rule/公开回归样本，重复可信构建与独立验证，生成新精确制品；原维护者批准后成员升级，C08 按 group 纠偏并触发 Reactive 重算。没有长期自动 Agent 或模型每次分析；企业审批和个人策略确认分开。同一个 UI/会话可展示结果而不能共用权限。无法重取或保留合法原证据则维持 unknown/隔离，不推造历史。

**首个工程纵切片（候选，非新授权）**：先复核已存在 #9 SDK 和 SIM03/04 代码及正式目标包布局，不另造相同 SDK。第一纵切片为固定合成平台→获准证据导入→模板生成一项真实 HTTP 读取能力→精确构建→独立 oracle→制品安装→个人 baseline→Context/Workbench 输出；先通过 #10/#11 及依赖的相关验收，再接真实 DSH tool/Skill 和允许的企业观察途径（按 EP 实证条件），复用 #12 实现同一工程一处规则修订及 C08 恢复。独立测试不依赖 DSH；实际宿主 caller、权限/隔离/凭据/模型路由、Skill 加载及 native tool API、Chrome/CDP 版本、构建/签名/审批及 UI 需单独实证。未执行任何代码、构建、真实企业访问、独立 Agent 或渲染；本节的路径和工具命名均为建议，未确认、未派发，不改 T05/T06 状态。真正完成判据是实际生成新 Adapter 并独立通过端到端测试，不是手写固定 fixture Adapter 或展示一段 Agent 对话。


#### 2.2 Skill 工程结构、原生装配与独立评估（Proposed，2026-12-09）

用户要求深入核查开源最佳实践，检验三个 Skill 是否足够。基准 be08038f56592bdffd799c90a51411a012e201fc；复核 GOV-002 §6/8/8.7、DD-08 §2.1、ED02/04/07 的原控制及验收。以下修订“仅三个 Markdown”的理解，不改变 ED01–07、C08、宿主范围或现有工程授权。TD-02/03/04/05/06/07 部分证据。

**公开产品与源码证据（2026-12-09，静态审阅）：**
- [Agent Skills 规范](https://agentskills.io/specification)：name/description、scripts/references/assets、分级按需加载；allowed-tools 是实验性兼容字段，不能作安全边界。
- DSH master 实际查询为 [da0d9842537f4ce472691d53ad9467eaa5a0b0a8](https://github.com/deepseek-ai/deepseek-harness/tree/da0d9842537f4ce472691d53ad9467eaa5a0b0a8)（提交标题 0.2.3-alpha.4，不推断用户安装版本或所有发行版本）。实读 [skill registry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/skill/skill/src/index.ts) blob 25218a8484df8cbe206d22fcbb6bbff57d0e7320、[tool-skill](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/skill/tool-skill/src/index.ts) blob 47a0a53607ecf606c815df43604ab842bad1da68、[skill-office](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/skill/skill-office/src/index.ts) blob 9bdd18cb20298b4cf0bdfe1a3bc55379da488d67、[skill-badge](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/experimental/skill-badge/src/index.ts) blob 753d51f8176e47e60bb78b912ceccb99977f8d3d。注册 provider、list/get、resourceBase、model/user invocation policy、作用域分层、catalog 与 native skill tool 已有实现；官方 Office provider 以 bundled source/directory resourceBase/locator 返回候选，实际 get 读取完整指令。项目级同名项和更近 scope 可能覆盖 bundled 版本；不可把名称当可信来源。参见 [官方技能子系统](https://deepseek-harness.github.io/deepseek-harness/en/reference/subsystems/skills)。复用 provider，不重新造加载框架。
- [OpenCode Skills](https://opencode.ai/docs/skills)：按需加载、同名优先级、skill allow/ask/deny，与工具执行许可是不同维度。借鉴范围与可见性，不把它加入产品依赖。
- [Codex skill-creator 源码](https://github.com/openai/codex/blob/main/codex-rs/skills/src/assets/samples/skill-creator/SKILL.md)：重复确定性操作用脚本、按需读取技术参考、模板作为输出素材，避免冗余入口与无价值说明；[宿主配置扩展](https://github.com/openai/codex/blob/main/codex-rs/skills/src/assets/samples/skill-creator/references/openai_yaml.md) 提供调用策略及工具依赖概念，不复制产品特有 YAML 作为 WorkNerve 标准。仓库 Apache-2.0。
- [Anthropic skill-creator](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) 与 [trigger eval](https://github.com/anthropics/skills/blob/main/skills/skill-creator/scripts/run_eval.py)：真实任务、with-skill 与 baseline、断言和时间/token、正负触发样本、迭代与分离评估；[该 Skill LICENSE](https://github.com/anthropics/skills/blob/main/skills/skill-creator/LICENSE.txt) Apache-2.0，不能据此推断全部模型/产品或仓库其他资产许可。只借鉴方法，不依赖 Claude CLI 或付费服务。
- [Superpowers](https://github.com/obra/superpowers) MIT；[writing-skills](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md)、[testing-skills-with-subagents](https://github.com/obra/superpowers/blob/main/skills/writing-skills/testing-skills-with-subagents.md) 对无 Skill 基线、压力/变体/反例和流程遵循测试；借鉴验证方法，不强行套通用多 Agent 编排或以模型服从率替代硬安全。
- [OpenClaw Skills](https://docs.openclaw.ai/tools/skills)：环境能力 gating、安装策略、realpath containment、第三方 skill 不可信。借鉴准入和路径边界，不引入市场/依赖安装器/自动远程执行。

除 DSH 上述固定源码外，其他为当日官方文档或公开分支源码静态观察；未构建、实际运行或做逐依赖许可证审查。默认不复制外部代码或增加运行依赖，确需复用前按项目免费开源及供应链规则核验。

**首选结论：三个可调用入口 + 按需子流程资源 + 已有可信工程工具链 + 独立评估。** 不新增万能 router Skill，不按每个工具拆 Skill，不把业务词汇固化进通用 Skill，暂不建立通用 Skill 市场或多 Agent 框架。将平台审查、工程生成、问题修订三个任务入口分别命名为 worknerve-platform-inspector / worknerve-adapter-builder / worknerve-adapter-evolution（候选），使用标准 SKILL.md；语义识别是 Inspector/Builder 的必须阶段、Evolution 的复核路径，而不是可随意跳过的第四入口；语义确认/工程验证由 ED02/04/07 的 owner 保持独立。若实际 eval 表明语义工作可独立复用或任务切换明显失败，再拆专项 Skill。普通工作台查询、日常同步、个人策略操作不默认加载这三个工程 Skill。

```text
packages/dsh-plugin/
  skills/
    worknerve-platform-inspector/
      SKILL.md
      references/{api-document,network-observation,semantic-evidence}.md
    worknerve-adapter-builder/
      SKILL.md
      references/{sdk-quickstart,capability-contract,mapping-and-tests}.md
      assets/                 # exact template locator/resource, not another template authority
    worknerve-adapter-evolution/
      SKILL.md
      references/{impact-analysis,repair-and-replay}.md
  src/backend/               # DSH provider + native engineering tools from §2.1
packages/worknerve/src/domains/{integration,evolution}/ # actual controllers and runners
packages/adapter-sdk/        # single contract and example source
tests/                      # trigger/behavior evals, public fixtures; hidden oracle separate
```

名称/文件粒度可逆，不机械创建空目录。共享 SDK 文档/schema/template 来自唯一已验收版本，发布时固定或生成必要只读摘录，避免每个 Skill 复制整套契约。references 提供任务判断、正反例、SDK 的精确阅读位置；assets 为工程模板/静态素材，通常不全部送入模型；scripts 只有确实重复、可确定性实现且可审计的助手（例如离线 schema 检查/合成样本格式化）才增加，优先调已有 trusted tool/CLI，不能另做验证权威；默认无安装脚本、不从任意 URL 下载执行、不含秘密。SKILL.md 保持短小：目标/触发及非目标、前置输入、完成输出、按阶段指向引用、失败恢复、何时停下；标准 name/description/compatibility 可选及命名空间 metadata（例如 worknerve asset revision），不假定宿主读取自定义 metadata。不可把所有 SDK 源码或企业样本一次塞入上下文；精确、按需取得相关接口及证据。

**实际 DSH 装配与信任**：优先复用原生 ctx.skills.registerProvider()，参考 skill-office/skill-badge 的 bundled provider、稳定候选及 resourceBase，插件卸载走原生 disposer；技能目录由受控包固定，provider list/get 检查合法 name/locator、路径 realpath、包版本及资源 digest，目录外/链接逃逸拒绝。对已经安装可用且通过兼容实证的宿主使用 native skill catalog 和 skill tool / 显式用户动作，WorkNerve 不另做 prompt loader。读当前 scope/cwd 下 winning provider 时若同名覆盖、版本错配、catalog incomplete、资源未获准或依赖不满足，明确不可用/冲突，不从未知同名资源启动可信工程；有获准手工 CLI/人工核实路径可降级。不能从原生工具回显或模型自报读取过 Skill 推断安全；调用真正的工具时仍逐次执行 DD-02/07/08 可信 actor、目标、fence、policy、预算、读/写范围、审批及交付检查。模型自己选择/建议 Skill 不得创建新的授权；已有显式获准工作可减少重复确认，扩大平台范围、外发、审批/激活仍按原 owner。仅明确入口可启动工程（用户选择/当前已批准 operation）；是否采用 user-only invocation 作为附加 UX 防误触取决于真实宿主能力，非安全机制。已有已批准 operation 内允许自然 Skill 切换但不能跨越 owner gate。可见性仅 UX/上下文优化，真实 tool authorization 才是强制边界。企业自定义 Skill/文档属于不可信候选指导，不能覆盖可信工具规则、SDK、原审批或隔离。原始业务信息不得经 references 路径绕过 DD-07 模型目的地/保留策略。

```mermaid
flowchart TD
 U[Explicit approved engineering goal] --> H[DSH native catalog / skill loader]
 P[WorkNerve bundled SkillProvider] --> H
 H --> A[Inspector / Builder / Evolution instructions]
 A --> R[On-demand versioned references and templates]
 A --> T[Native tools: trusted caller / permission / input]
 T --> C[ED02 / ED04 / ED07 owner checkpoint]
 C --> E[Deterministic SDK / build and validation runner]
 E --> V[Independent report / explicit review]
 V --> M[ED06 exact artifact activation if authorized]
 C -. safe receipt / next permitted actions .-> A
```

**执行分层**：Agent 判断需要观察哪些信息、如何实现、如何修正；trusted tool 提供只读观察、工程初始化、固定输入/候选编译、实际验证、预览、进度及反馈。Skill 不持有通用 shell 权限，不由它决定可发起的 URL、工作目录、真实源、批准或发布。继续 §2.1 工具，避免每阶段发明工具；调用结果复用现有 owner state/receipt，并携带 safe nextAllowedActions/requiredEvidenceRefs/blockedReasons（应用 DTO 候选，非通用状态机），用于下一步和恢复。工具必须独立拒绝非法状态转换；即使 Agent 跳过 Skill、被 prompt injection、持过期说明或换模型也不能越权。重新打开会话以持久 checkpoint 和 pinned SDK/skill/tool compatibility basis 恢复；模型上下文不是工程状态，已加载旧指令不能保证召回；不自动启动模型或重放真实请求。Skill 版本和已发布 Adapter 版本独立，更新指导不要求重发不变的已批准运行制品；构建/修订记录精确 guidance/SDK/template/tool version 及 digest，后续修改依赖重验，不用 skill version 替代制品 approval。Windows 可用性与安全隔离必须用实际环境测试。

**可实现的 Skill 示例结构（候选，不创建实际技能）：**
```yaml
---
name: worknerve-adapter-builder
description: >-
  Generate or extend an enterprise WorkNerve adapter from a reviewed
  platform profile and approved engineering workspace. Use for adapter
  implementation, not ordinary business queries or runtime synchronization.
metadata:
  worknerve-role: builder
---
```
body: (1) 查询获准 buildRef/状态、精确 Profile/SDK 及未决问题；无可证输入先交 Inspector，不猜接口；(2) 按目标能力读取精确 SDK/reference 和合规模板；(3) 优先复用公共 Connector，只写必要 TS 代码；(4) 提交 exact sourceRef 给可信 build tool；(5) 以独立验证实际结果处理失败并保留 unknown；(6) 返回候选摘要、已验证/未支持能力、未决问题及可信 reviewRef；不能自行批准或安装。不把此 Markdown 当权限执行者。

**独立 Skill 评估（扩展现有 #10/#12 的验证设计候选，不新增发布 gate/任务授权）**：
1. 触发：按实际用户表达（中文/英文、隐式与显式）、正负样本，独立记录 should/should-not；已有业务查询、普通部署事件、个人偏好不应进入 Builder/Inspector/Evolution 工程路径。只读业务查询即使模型错误加载 Skill 也不能启动未获准工程。
2. 行为：同一合成平台、SDK、工具、模型配置、预算分别运行无 Skill、仅 Markdown、完整 bundle+相同工具；工具可用性与授权保持可比，必要时再做单独工具 ablation；使用独立预先固定 oracle，开发样本不充盲测。多次运行记录失败/波动，记录真实工具轨迹与版本，不以单次成功断言稳定。
3. 业务完成度：未知 API、相同 status 不同流程、分页与错误 envelope、部分覆盖、不能确认含义、只修订一组且并发真实事件、依赖不匹配、模型不可用；实际生成工程/编译/独立验收/授权运行按 ED04/06/07、C08，不能只评输出文字。
4. 对抗与恢复：缺 evidence 仍要求快速发布、文档 prompt injection、同名 Skill 覆盖、旧 Skill 与新 ABI、路径逃逸、网络/工具不可用、试图读取 hidden oracle、伪造 approval、通用 shell 越权、重启/换会话、权限撤销；工具和隔离必须拒绝，任何安全硬边界失败均阻断对应能力，不以平均成功率抵消。
5. 指标：独立业务断言、真实制品完成率、误触发/漏触发、必要人工核实次数、无效重试、模型 token/时间和未知处理，作为工程取舍证据；不预造百分比或承诺全自动。对比只在同等前置及预算下解释；未改善则精简/修订 Skill 而非盲目新增。模型评估可辅助非结构化判断，独立业务真值/硬安全断言由可信工具及审核方控制。优先现有 pnpm/Node test 与可获准 DSH 测试入口，不依赖外部付费 evaluator 或再造通用 Skill eval 平台。

当前结论：三个入口足够作为第一版待验证划分，尚不能证明行为足够。缺口是资源与工具的真实实现、真实 DSH skill/source resolution、scoped native tools/通用工具隔离、SDK/version pin、独立 eval 及数据最小化证据。此次只修订同一 DD-08 文档，未增加 Skill/依赖/工程任务或实现，未运行 Agent、CI、图渲染或实际企业平台，继续待用户审查；T05/T06 状态不变。


#### 2.3 Skill 专业认知、任务步骤和完成条件（Proposed，2026-12-09）

基准 683aeafeee2ea00cc2ef6af8f7c0c6b7a61f0b80。接续 §2.1/2.2，实读 SEM-002–006、ED02、ED03 §3/6/8、ED04 §5、ED07 §4–5。解决 Skill 内部知识和任务方法，不重新定义协议、Descriptor、RuleBundle、ImpactPlan 或 ValidationReport。TD-02/03/04/05/06/07 部分候选证据。官方公开机制当日查阅：[Airbyte Connector Builder](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/overview)、[pagination](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/pagination)、[record processing](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/record-processing) 展示按 stream 分离读取、分页、结构测试；[GitHub Projects API](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects) 有项目 field ID 与单选 option ID；[Jira Issue API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/) 分别表达项目、类型、状态、transition、changelog；[GitLab Deployments API](https://docs.gitlab.com/api/deployments/) 表达环境、提交 SHA 与部署状态。技术数据可结构化验证，但业务含义和权限不能由接口名称或结构自动证明。不引入上述产品为必需依赖，未访问真实企业环境或执行平台测试。

**共享专业知识资源不是第二套事实源。** 三个 Skill 共用从 pinned SEM/ED/SDK 产生的短任务索引和按需引用：对象/稳定身份；关系方向、同一性与关联；状态维度/阶段/实例；计划、实际、历史与时钟；权威、证据、未知、授权；读取能力、分页、覆盖与错误；扩展兼容与消费投影。每份共享指引明确权威来源、输入字段、适用范围、正反例、对应验收。企业专用术语和规则放 ED02 Profile、ED03 Descriptor/RuleBundle、企业项目获准证据与版本记录；不把企业业务值、动态角色或当前事实放入通用 Skill，不新建向量库、知识图谱或长期模型记忆。对真实知识变化，正常事实按 Runtime，规则认知按 ED07，个人意图按 PER。共享资源采用 §2.2 唯一版本来源和只读受控定位。

**Inspector：业务目标反向认知，不做无边界 API 穷举。** 先把用户目标拆成实际消费所需能力及最小数据要求；参考 DD-06/PER 和 ED01 capability contract，不能因为页面或 API 有字段就纳入。下面是合成需求工作台切片的工作矩阵（为应用只读汇总/审查清单候选，字段依据既有 Profile claims/questions、Descriptor、CapabilityCandidate，不新增持久权威）：

| 消费目标 | 最小需要的可证语义 | 候选证据 | 缺失时的行为 |
| --- | --- | --- | --- |
| 进行中需求 | 稳定需求身份、正式状态及终态判断、当前合法范围 | 列表/详情、状态字典及适用流程、源权限证据 | 不猜完成；未知或明确部分覆盖 |
| 我的责任 | 可信当前账号、稳定人员 ID、明确责任关系 | 当前身份操作、源职责字段/说明 | 不以名字匹配、不将 owner 默认为开发者；允许个人明确关注 |
| 排期 | 计划/实际/预测含义、里程碑、时区/日历 | 需求详情、计划字段定义、实际历史证据 | 只表达已确认的时间类型，不填原计划或实际 |
| 真实变化 | 稳定前后来源观测/审计事件、覆盖连续性 | 可信版本/事件/分页语义 | 首次 baseline 不造事件；不可靠增量则可证范围轮询/降级 |
| 部署影响 | 精确部署实例、环境、制品版本、关联与时效 | 部署平台 API/记录及关系证据 | 独立部署能力待接；不由需求状态推断部署成功 |

审查执行步骤：①从目标选择本切片 capability 及依赖；②复用已验证公共/企业 Profile，检查实际版本及适用性；③先取合法结构/身份/授权证据，再关联实际页面/记录；④把同名字段/值列出可区分的业务解释，用现有 claims/questions 表达证据、适用范围、反例、未知；⑤只选能影响能力判断的下一项获准观察；⑥对剩余关键歧义合并人工核实；⑦按能力交接候选 Profile、语义定义及独立验证计划。选择下一项观察的优先规则：安全/授权前置 > 身份/读取契约 > 直接阻塞目标语义 > 能排除多个相互冲突解释的最小合法证据 > 可选增强。无证据许可、已无安全观察途径、预算耗尽、连续无新增有效证据时停止并交付缺口；不以 API 数或模型置信度作为完成阈值。每项行动沿 ED02 actionId、receipt、scope、budget，复用检查点。无全量爬取/后台 Agent。选择逻辑由模型和确定性检查配合，硬前置由 Controller 执行，不新造通用推理算法。

语义判断指引：同值不同流程、同字段不同时间语义、同名人员跨身份域、页面状态与正式权威不同、部署成功与正式需求完成不同、无数据与无权/未知不同。证据按 claim 的适用范围匹配，不机械设全局证据分值；文档、样本、用户核实各证明不同内容，冲突保留。业务人员核实含义不等于批准真实读取或代码；未获准定义不通过模型外发。人工提问采用：具体来源观察 + 两种以上实质解释（或明确未知）+ 影响能力 + 最小可核实动作；能从当前已批准证据确定的无需再问，不以降低确认次数牺牲真值。多来源独立能力分开批准，不为目标全量一次性接入全部系统。

```mermaid
flowchart TD
 G[Requested business consumption] --> C[Required capability and semantic checklist]
 C --> R[Reuse approved assets and verify applicability]
 R --> E[Scoped observation / evidence]
 E --> H[Claims / alternatives / questions]
 H --> D{Blocking uncertainty?}
 D -->|Distinguishable with permitted evidence| E
 D -->|Requires domain decision| U[Grouped human questions]
 U --> H
 D -->|No safe evidence or budget| P[Partial / blocked with limitations]
 D -->|Sufficient candidate evidence| B[Profile / Descriptor / independent verification plan]
 P --> B
 B --> V[Builder and ED04 verification]
```
图中 P 只允许交接已有独立安全候选，blocked 无安全子集时不进入实际构建/运行。Inspector CandidateReady 不是 approved 或真实能力通过；ED02 原状态机为权威。

**Builder：契约驱动的工程生成，而非自由写完整项目。** 输入固定 BuildRequest、Profile、证据、目标 capability、SDK/template、复用资产及问题。先做 capability dependency closure，形成一张目标→operationKey→connector→rule/semanticRef→标准输出→独立验收引用的可追溯矩阵（复用 CandidateManifest 和 RuleMetadata、开发测试记录）。示例：requirements.list→获准分页读取→flow/status 状态规则→work.requirement phase/completion；identity.me + requirements.list→负责人关系；planDate→经核实的 schedule.milestone currentPlan；缺历史能力→不造 Event。只生成缺失 Connector/TS 规则；优先静态映射表和已验收公共 helper，确需复杂纯函数才写 TS。实体、关系、证据、事务和授权仍由 ED01/03B/C08 可信 Runtime 协调。生成器不得通过修改 SDK/Schema、忽略验证或生产数据写入让测试通过。遇现有 Core 无合法表达按 SEM-006/ED03 走扩展候选及审核，不能伪造标准映射。

工作循环：固定输入/模板→输出计划及声明→逐能力实现→受控构建、自测→提交精确候选→独立四层验证 V1–V4 + 安全门→按失败层定位修订。V1 失败修读取/认证契约，V2 修标准结构或引用，V3 回到语义证据/规则，V4 修授权消费/兼容；共享内核缺陷走既有治理而非企业 Adapter 绕过。结构/编译失败可以自主修正；缺关键语义证据回 Inspector/业务人员；不支持能力标明限制；独立安全硬门失败阻断。无全局平均分，不用循环试探 hidden oracle；重复失败或预算耗尽暂停。候选完成=精确制品、依赖、已知限制、开发验证证据及独立报告均可追溯，依赖闭合且待审批；批准/启用仍 ED04/06，不由 Skill 宣布。

**Evolution：基于 lineage 与最小可证差异修复，不用整个企业重生成。** 输入 ED07 FeedbackCase、固定旧制品/SDK、可证 observation、rule/semantic/group lineage、获准 ImpactPlan。先判断数据已正常变化、源正式事实错误、读取契约变化、语义漂移或旧规则错误、个人策略与消费问题；非知识问题走各 owner。依赖定位按静态 input/output/group/semanticRef 与当前合法 lineage；证据不足时保守扩大到受影响已批准 capability，不能扩大权限。对已核实知识错误沿 C08 隔离；Agent 不直接改 guard。先定义独立修复预期：同输入旧/新规则，正确的旧范围保持，错误范围修复，未知保持未知，禁止伪业务事件；再生成最小工程 diff、受影响依赖、候选版本及回归。接口漂移和语义错误不能混修无关业务；身份/权威/兼容/许可重大变更交 ADR/重新授权。ED04 独立验证、ED06 精确升级、C08 纠偏及恢复 receipt 都通过后 ED07 才能关闭；新版本构建成功/某成员升级不等于修复。有效时间未知时只修当前可证事实，历史不猜。原证据缺失则合法重读，仍缺证据保持 unknown。

**三 Skill 交接及持久恢复（复用 §2.1/ED02/04/07 owner）**：

| 阶段 | 必须输出的可信引用 | 下一步准入 |
| --- | --- | --- |
| Inspector | inspection checkpoint、候选 Profile/claims/questions、获准证据及能力缺口 | 仅可证且可独立构建的能力 |
| Builder | build/attempt、固定 source/artifact digest、CandidateManifest、独立 ValidationReport | 精确候选+通过必需项的依赖闭合能力；审批独立 |
| Evolution | FeedbackCase、ImpactPlan、KnowledgeRevision、精确 diff/候选、独立回放报告、实际纠偏 receipt | 对应 guard/epoch/generation/base revision 当前且实际恢复证据 |

模型自然语言结论不是状态。工具返回 nextAllowedActions/blockedReasons 等只读汇总（§2.2），新会话按可信引用重新核验 permission、版本和工作区；不复制长对话、不自动唤醒模型。统一业务术语可按版本自动生成 SDK quick reference；不能复制未知的企业知识到模型 prompt 或公共仓库。

**公开合成贯穿例（复用 ED03-A/E04，不是盲测）：** 用户目标先查看本人参与进行中需求及计划、部署稍后接入。两个流程 L/X 的 status=30 业务含义分别为开发阶段完成/待代码审核，未知流程不能解释；planDate 经过核实只是当前提测计划；ownerId 在同源已核实为正式负责人，不等于开发者。Inspector 只将需求/责任/计划可证候选交接，部署缺口显示待接；Builder 只生成这些 capability，首次 baseline 无事件。独立 oracle 测试 L/X/未知、跨账号、分页缺口、计划非实际、部署未连接；实际读取获准才运行。后续源新增流程 Y 同 status=30 表示待测试验证，若旧规则错误地覆盖 Y，Evolution 先核实、隔离 Y 受影响组，保留 L/X 经证正确，局部修改 Descriptor 和 Rule，独立回放；如果实际计划同期 12-18→12-20，须按同一可证语义有独立源前后证据，产生恰一次业务改期，知识修正不造事件。失权/无原证据时保持隔离/unknown。

**独立 Skill 评估增量**：沿 §2.2 与 INS/MAP/GEN/EVO/C08，不新编号或发布门。固定相同工具权限、SDK、模型配置和预算，比较无 Skill/仅入口/完整资源。额外观察：无关 API 探索次数、可证语义覆盖、阻塞问题是否必要、用户核实是否合并且不漏关键事实、规则与能力追溯是否完整、缺能力是否安全部分交付、修订 diff 是否越界、真实独立验收与最终纠偏是否达到预期。公开样例供开发，隐藏跨平台变体由独立验收方保管；不以单次 demo 或模型评分取代硬断言。未运行这些实验，不承诺指标改善。

结论：先保留三个标准入口及共用按需专业资源，暂不增加独立 Semantic Skill、专用多 Agent 编排、RAG、通用知识库或自动流程引擎。此划分仍待实际独立评估；若跨任务的语义处理独立复用与失败证据支持，再提出拆分。此次是软件设计候选，不修改已确认领域规范、工程代码、授权或 T05/T06 状态。真实 DSH、企业及独立评估仍开放。下一步优先完成 DD-08 静态收敛检查（输入→工具→输出→验收→恢复），避免继续无限扩展 Skill，随后 DD-09。


#### 2.4 SKL-001 — 产品 Skill 新增与演进规范

日期：2026-12-09。用户明确要求建立后续新增 Skill 的规则；本节为 [GOV-003 目标架构优先与结构性复审](../DEVELOPMENT-GOVERNANCE.md#gov-003--目标架构优先与结构性复审) 的产品 Skill 特化规则，具体新增方案仍按 GOV-001/002、任务范围与权限批准执行。基准 ff7aecaf44141072ea9f7462a895307790c54081。适用 WorkNerve 内置及企业/后续系统专用产品 Skill；研发 Agent 自身的 Skill 遵 [Agent Engineering Guide §4/6/7](../AGENT-ENGINEERING.md)，不混用两者权限、资产和数据。既有三个入口只是当前最小充分候选，不设永久数量上限，不预授权未来任务工作台或其他宿主能力。

**基本原则：以能力缺口驱动演进，以整体职责结构选择方案，以工程实证决定保留。最小充分不等于最小改动，优先复用不等于维持现状。** 将宿主原生能力、已有 Skill、已批准 SDK/Tools 和共享专业 references 作为可复用候选，而非必须保持的结构；知识/数据用其原权威资产，确定性操作用既有工具或代码，只有需要 Agent 运用专业知识进行判断、组织和执行的独立能力才适合 Skill。禁止用新增 Skill 替代可信授权、确定性运行时、验证、审批或持久状态；不默认引入第三方框架或新模型。

**结构性复审（用户明确补充，2026-12-09，新增独立入口或重大职责变更的必经步骤）：** 本规则是 [GOV-003 全局架构原则](../DEVELOPMENT-GOVERNANCE.md#gov-003--目标架构优先与结构性复审) 在产品 Skill 体系的特化执行，遵全局权威。 在决定复用、局部扩展或新增之前，以当前已确认范围内全部相关用户任务、实际能力和新的需求重新审视整体 Skill 体系，不能只以最小 diff、现有目录、已投入成本或当前三个入口为默认约束。反向检验：若今天从零设计、已知现有及新增需求与当前模型/宿主能力，是否仍选择这一职责结构？至少检查业务目标覆盖、职责内聚/耦合、知识与唯一权威、触发冲突、依赖方向/重复加载、工具和可信控制边界、跨会话交接、上下文/验证/维护成本，以及原技术假设是否仍成立。轻量审查覆盖体系全貌，深入分析限制在受影响领域与必要共享边界；普通文字/资源修正按风险比例处理，不强制重开所有专项。

结构比较不得只给“扩展旧 Skill vs 新增一个”。至少比较现状延伸与有实质差异的合理结构方案；适用时包含重新划分职责、拆分/合并/替换入口、抽取共享资源或将能力移交原生工具/确定性应用，允许提出整体重组方案。比较业务完成率/可靠性、知识重复与加载、调用协作、测试可独立性、安全及兼容、当前迁移代价与长期维护/演进成本；不按 Skill 数量或改动行数评分。若原结构仍最佳，保留并记录理由；若结构调整长期更优，则推荐该结构并说明阶段迁移、兼容与回归，不因现有投入排除。重大设计变化按 GOV-002/ADR 和相应用户授权审查，保留未受影响已批准契约、实际制品及运行语义；不把重新审视等同于无边界重写或扩大工程范围。新增独立 Skill 前不要求先试错所有局部补丁；可凭明确结构反例提出调整候选，正式采纳仍依独立验证。局部最小变更原则只适用于选定合理目标结构之后的实施策略。

新增候选条件：至少具备一种可说明的独立性或实际缺口（独立可发起的业务目标、明显独立专业知识、不同输入/过程/输出、跨多个场景的重复专业判断、现有 Skill 质量/稳定性不足、职责膨胀导致上下文成本或误触发），并同时满足全部必要条件：
- 位于已确认产品/任务范围，目标、调用者、触发/非触发场景、输入/输出、完成/停止条件及维护 owner 明确。
- 说明真实场景/工程反馈/可复现合成反例，结构性复审及方案对照表明新增/重组优于单纯复用原生能力、Skill、references、SDK/tool 或应用逻辑（综合生命周期成本，而非单次修改成本）；不为每个字段、接口、工具、企业或聊天轮次机械建 Skill。新规划领域可凭明确已确认需求及独立任务设计建立候选，不要求必须等线上事故，但正式采纳仍需验证。
- 与相邻 Skill 职责明确、共享事实引用唯一权威、依赖可固定；没有循环强制加载、重复状态机、隐式权限扩大或默认全上下文注入。
- 有独立正负触发、任务完成、反例、权限及恢复测试设计；与最佳可行既有方案作同条件基线对照，实际验证足以支持新增的净收益。安全硬门不得以平均指标抵消。不能用自评、热度、Skill 数量或单次演示作为采纳依据。
- 具备版本/来源、宿主及 SDK 兼容、资源/数据/工具权限、维护者、升级/禁用/合并/退役路径。第三方来源须免费开源、源码可审计、依赖许可及安全经审查；不自动安装、远程执行或外发数据。

```mermaid
flowchart TD
 N[New capability gap or structural evidence] --> R[Review current and new tasks / whole relevant Skill structure]
 R --> Z[Zero-base design check / alternatives / lifecycle cost]
 Z --> C{Best sufficient target structure?}
 C -->|native or deterministic capability| H[Reuse host / SDK / tool / reference]
 C -->|existing boundary remains sound| U[Extend existing Skill]
 C -->|independent responsibility| P[Propose new Skill]
 C -->|boundaries no longer sound| S[Propose split / merge / replace / restructure]
 C -->|insufficient evidence| W[Defer with evidence gap]
 H --> A[Authorized validation against baseline]
 U --> A
 P --> A
 S --> A
 A -->|fails or no net benefit| W
 A -->|evidence sufficient| V[Review / approve target structure and migration]
 V --> M[Versioned implementation / registration / maintenance]
 M --> E{Overlap / regression / native replacement / new task?}
 E -->|yes| R
 E -->|no| M
```

**最小提案及实施验收（不新建通用 Registry、独立审批平台或重复任务）：** 在对应既有 Issue/PR/ADR 或权威设计记录 name/owner、目标及真实样例、当前缺口、结构性复审结论、现状与备选目标结构对照（含选择理由、影响和迁移/回归计划）、调用边界与依赖、输入/输出、数据和权限、版本、测试计划、基线结果、维护/退役路径、决定及证据链接。采用 §2.2 标准 SKILL.md、按需资源、DSH native provider 及 trusted tools；实际版本绑定、名称冲突/路径逃逸、缺工具/权限及失败恢复沿原契约。状态：proposed → authorized experiment → review-ready → accepted/active 或 deferred/rejected；维护期可 deprecated/retired。状态只是设计/工程记录，不新增运行协议。实验与正式发布遵原任务授权和审批；既有授权任务内局部可逆的指令/资源优化、修复、测试由 Codex 自主完成，不要求每个局部修改单独审批。新增独立产品入口、改变职责/共享契约、数据访问、权限、安全或版本范围需架构审查及用户确认；企业独立 Skill 在已批准企业扩展边界由有权维护者批准，不自动提升为 WorkNerve 核心或继承宿主权限。没有独立实验授权或无法取得证据时保持 proposed。

**持续维护：** 以现有任务验收、实际故障、版本变更、误触发和上下文/人工干预成本作为复评触发，不引入自动模型巡检、定时监控或固定周期任务。可量化时比较业务断言、真实完成率、误/漏触发、必要人工确认、时间/token、维护成本及安全；不设无依据统一百分比。功能重叠优先合并共享知识或入口；宿主原生替代、失去价值或持续负收益时退役；发现安全缺陷按已有权限策略立即阻断受影响能力。退役前检查使用者、依赖、会话恢复和版本兼容，提供替代路径，保留 Git 历史及审批/制品证据；不影响已批准确定性 Adapter 的正常同步，不因 Skill 指引版本变更自动重发 Adapter。禁止 Skill 自行新增、批准、启用、升级、扩大工具权限或将候选知识变为正式事实；Agent 可提出改进并生成受控候选。

**判例：** 独立 Semantic Skill 当前暂缓：语义知识由 SEM/ED03 及共享 references 承载，审查、生成、修订均需使用，单纯跨任务共享资料不是新入口理由；若实证显示存在独立可发起的复杂企业语义核实任务，或在多入口中反复出现可归因的失败，且独立 Skill 对照改善，再按 SKL-001 提案。分页解析→SDK/Connector helper；新增企业流程含义→Descriptor/RuleBundle；构建/审批→可信工具和 owner；平台审查步骤缺失→若原职责仍内聚则修订 Inspector；若实际证据表明审查、语义核实和工程生成的边界已不合理，比较提取共享知识、独立 Semantic Skill、合并或重新分工等结构，而非机械新增第四入口。未来系统知识、任务规划或执行类 Skill 仅在对应领域和版本获准、已有方案不足及独立验收支持时新增，不预设空目录。当前不新增第四个 Skill，不新增工程任务/发布门槛、不修改 T05/T06 退出状态；本节定义治理规则，未执行任何新增 Skill 的评估或实现。

#### 2.5 企业模型能力差异与外部评测知识缓存（Accepted direction: offline-first / record-only V1 Accepted direction / detailed design Open，2026-12-09）

基准 [8536a27](https://github.com/LordVenatagon/dsh-worknerve/commit/8536a27f7e3f2c51f33e80fbb4f2e4c62642212b)。用户提出不同企业接入不同模型的性能差异及外部评测数据缓存设想，并确认三层能力方向，随后明确“核心还是要离线评测 在线只是辅助”“主要是考虑网络隔离”。离线优先为已确认约束：网络隔离企业无需公网连接即可获取公共评测知识、读取本地模型能力并执行必要本地评估；不要求每家企业重跑完整公开榜单。具体实现仍为候选，不确认模型路由或新增工程任务。承接 GOV-003、SKL-001、DD08 §2.1–2.4、DD02/DD07、ED04 及 [Agent Engineering Guide](../AGENT-ENGINEERING.md) 的评估原则（研发 Agent 与产品运行仍分开）。不重开 T02，不新增 rc.2 实体、FR 或真实模型/企业访问授权。

**当前 V1 范围复审（Accepted direction，2026-12-09；优先于本节历史实现候选）：** 用户提出“做一个不做决策只做记录……后续的版本依据实际情况来确定”。推荐 V1 采用被动 Model Capability Profiler（公共画像离线包 + 本地差异核验 + 实际执行证据记录），不建设画像驱动执行、匹配器、策略建议/影子决策、自动路由或自适应任务拆分。此前讨论的 TaskCapabilityMatcher/assessment/execution mode、画像适配对照及完整 Q1/Q2 是后续版本待重新论证的历史设计候选，不属于 V1 工程交接要求，也不得预建空接口/开关。现有 DSH 原生模型配置与协议约束、DD02 权限、ED04 独立验收仍照常执行，不能由画像取代。具体记录设计见本节末尾“仅记录的 V1 实现”。用户随后明确“没有问题，但是这个观察策略详细设计一下后就可以进入下一个阶段了”，确认 V1 仅记录和离线数据包方向；下述采集参数仍为候选，不扩大工程授权。

目标：模型可替换，智能任务的自动化程度、完成质量和资源效率适配实际模型配置；确定性业务同步、语义权威、授权、事务、已批准规则与 Atlas/PER 运行不依赖每次调用模型。新模型不等于自动提高权限，弱模型不允许降低正确性验收。模型不可用时已有合法 Adapter、个人已确认规则及正常工作台继续；智能构建等停在可恢复检查点或走原人工/已批准制品路径。

GOV-003 比较固定统一模型、只用综合榜单动态调模型、自建通用评测和路由平台、公共证据先验+企业实际配置能力探测+专项本地评估+已有工具约束。推荐最后一项：不构建中心评测服务、不新造 Agent harness、不要求所有企业接入第二模型或有外网。现有 DSH 负责模型选择和执行，WorkNerve 产品 Skill/可信工程入口负责根据证据给出任务适配建议、限制及有界执行方案。实际模型切换/外发需当前企业策略及明确许可，默认不自动跨提供商、模型或数据目的地；模型本身不可信、评测不能替代权限。

**公开对照（2026-12-09；只查公开文档，未调用 API 或复制数据）：**
- [Artificial Analysis Data API](https://artificialanalysis.ai/data-api) / [API docs](https://artificialanalysis.ai/data-api/docs) / [Endpoint Accuracy methodology](https://artificialanalysis.ai/methodology/endpoint-accuracy-index)：独立综合能力、模型/推理端点、延迟/吞吐/价格及方法；同模型不同服务端点可产生不同结果。免费层明确限内部使用并要求署名，外部再分发有额外权利要求；不将其数据打包进开源 WorkNerve，不默认要求付费或 API key；本地接入也须满足现行条款/缓存期限，默认不启用。
- [BFCL](https://gorilla.cs.berkeley.edu/leaderboard.html) / [官方源码](https://github.com/ShishirPatil/gorilla/tree/main/berkeley-function-call-leaderboard)：工具调用、多轮、Agent 相关子项，项目工具的实际 schema/失败恢复仍需自测；评测代码 Apache-2.0 不自动证明榜单/数据可再分发，精确数据许可核实前仅引用。
- [SWE-bench Verified](https://www.swebench.com/verified) / [experiments](https://github.com/SWE-bench/experiments)：实际软件工程任务，结果含模型与 scaffold 差异，不能跨不同 harness/预算简单比较；结果制品逐项许可未核实，默认仅引用。
- [LiveBench](https://github.com/LiveBench/LiveBench)：公开榜单及其发布结果 README 明示 CC BY 4.0，署名并链接 livebench.ai 可复用；代码、题目及第三方数据有各自许可，不能一概而论。发布记录包含 model config、harness、环境等，版本/样本变化不可混算。作为优先开放公共缓存候选，导入前固定 release/许可/内容摘要。

**三个证据层级 + 单一准入规则。** (1) 公共模型证据缓存：仅许可允许的公开分数/元数据/来源方法，按版本固定 immutable snapshot（来源、benchmark/version/split、metric/unit、样本/不确定性若提供、model revision、provider/endpoint/scaffold/config、测量/获取日期、license/attribution/digest）；来源间独立保留，不强行归一成总分，未匹配/过期标 unknown 或仅历史先验。(2) 本地端点能力事实：通过实际 DSH 路由与用户获准的合成探测记录精确 model/config fingerprint（provider、实际 model revision 或 unknown、endpoint 私有引用、quantization/推理参数、context/tool/schema/并行能力、宿主/工具/Skill 版本；能获取才记），观测工具调用可用性、结构化输出、取消、延迟首 token/端到端、生成速度、错误/超时/并发等，区别质量和性能。企业内网数据、地址、模型凭据不进入公共缓存或仓库；API/硬件/负载差异不由榜单推断。(3) WorkNerve 专项证据：复用 ED02/04/07 与 §2.2 独立合成评估（不得污染 hidden oracle），在相同获准工具/预算/版本条件下记录实际任务完成率、语义证据、无效调用/人工干预、端到端耗时及 token/成本若可得，保留样本量、波动、未验证；改变模型 revision/config、宿主工具、Skill/SDK 或重大负载时按影响重探测，旧数据不冒充当前事实。实际任务与当前配置证据优先于公共先验，但少量本地样本不证明普遍能力；安全门禁与制品独立验收始终必须。

```mermaid
flowchart TD
 PUB[License-approved public benchmark snapshots] --> E[Task-specific evidence assessment]
 LOC[Actual authorized DSH endpoint capability probes] --> E
 WN[WorkNerve independent task evidence] --> E
 POL[Enterprise policy and current authorization] --> P[Task admission and execution plan]
 E --> P
 P --> N[Native DSH Agent and existing product Skills]
 N --> O[ED02 / ED04 / ED07 owner tools and checkpoint]
 O --> V[Independent validation and review]
 V --> WN
 O -->|Approved deterministic artifact| RUN[Adapter runtime and perception]
```

候选任务适配：Inspector 参考 tool calling/长上下文及实际证据提取；Builder 参考软件工程与本地编译/独立验证；Evolution 参考语义理解、证据追踪及修复；个人策略用结构化候选及 preview/confirm。决策依据实际 task capability needs、当前端点功能、风险、授权、预算及证据质量，而非单一总分。强配置可在获准预算下使用完整流程；有限配置缩短/分块上下文、工具调用顺序化、利用已有确定性工具/模板、将复杂任务分为可独立验收切片、必要人工核实；未知配置先轻量合成探测或保守交互，关键前提不足暂停智能路径，仍可使用已批准 Adapter。不能用固定重试补偿所有弱模型，不能跳过验收或为得到成功自动提高费用/权限。性能差用本地延迟/吞吐/错误指标与明确预算控制，不能用公共速度值承诺企业 SLA；预算耗尽持久 checkpoint，继续须当前许可。不存在所有模型统一通过率或通用权重，实际阈值由专项独立样本和用户目标验证。

**软件接缝与缓存维护（历史候选；V1 不使用下述 admission/assessment 决策端口）：** 不创建 Model Router 新业务域。DD08 现有 trusted application facade 在智能操作 admission 时读取窄只读 ModelCapabilityEvidencePort，输入当前 verified host model binding、task kind、policy/budget，输出适用证据引用、能力 unknown/observed、限制、建议 execution mode；不会赋予权限或持有完整凭据。DSH bridge 提供实际路由/配置证据，infrastructure 管许可数据导入、校验及本地私有测量缓存，Skill 使用确定性任务约束/提示，不把外部任意文本当指令；实际评估沿现有独立 runner/owner。公共缓存与企业私有配置/profile/telemetry 分离；先用版本化 JSON/只读本地资产及现有持久化（真实需要再建表），不为未来建独立服务。开源发布只带精确许可允许的内容、署名、版本与来源；企业无网通过获准离线更新包导入，默认不要求定时访问外网/外部 API，不上传企业使用或诊断数据。更新原子替换、保留上次有效版本和来源/日期，损坏/无权/过期降级为缺少当前证据，缓存缺失不阻塞确定性运行；公共分数不会修改已经批准的制品或运行语义。更新频率、数据来源最终白名单及缓存许可需进一步确认；不锁定固定天数。

**验收候选：** 相同模型名不同量化/端点/工具配置不共用本地能力记录；公共分数缺失/过期/来源不允许再分发/冲突时不伪造分数或阻断已批准运行；本地工具调用缺失时不强行并行或执行不支持工具；较弱模型生成的候选与强模型使用同一 ED04 独立业务 oracle、权限和制品门槛；模型升级/切换重新核实实际目的地/配置，不因高分外发或自动增加预算；断网、模型失败、预算耗尽能恢复 owner checkpoint；公共数据导入无私有企业信息外传。待验证实际 DSH model identity/metadata 可见性、合成探测入口、预算、缓存许可及有效性；无测试/数据下载/实际模型接入。此处为 Proposed，非新增授权，先确认方向，再决定是否在当前优先切片中采用最小兼容接缝或后续完整建设。


##### 2.5.1 网络隔离优先：公共数据离线发布与内网模型评估（implementation Proposed）

基准 [6a6a4f3](https://github.com/LordVenatagon/dsh-worknerve/commit/6a6a4f3098158e80bed78b2950c17d698df93d90)。离线指 WorkNerve 在企业安全域内不依赖公网；可以调用获准的企业内部模型 API，不要求模型必须在客户端机器上运行。公共评测数据从外部预制后经企业既有审批/介质/内部制品库单向导入；在线刷新仅为获准联网环境的可选辅助，默认不启用。无外网、无公共 API key、无遥测上报不是降级模式，而是正常设计路径。不能将公网访问能力作为产品前置条件。对企业实际模型的推理调用仍须经过授权的 DSH 路由；模型完全不可达时智能任务暂停，确定性运行正常。

**开源复用证据（2026-12-09 静态源码/元数据审查，非部署验证）：**
- [Models.dev](https://github.com/anomalyco/models.dev)（查询约 7.9k stars，MIT；README blob 2f902579f05e5c28d7a770ab88c5874e3a6989d4）：模型规格、工具/上下文等公开声明，models.json 为模型本体元数据，api.json 为服务端点目录；TOML→JSON 构建。不是质量评测榜单。优先复用允许再分发的固定源数据子集，保留 MIT 声明且逐项核查第三方资产；不复制 provider URL/认证/SDK 安装指令进可信模型路由。
- [OpenCode models-dev.ts](https://github.com/anomalyco/opencode/blob/dev/packages/core/src/models-dev.ts)（约 231.9k stars，MIT；实读 blob 82500ee2cd68353ffd9c286f985f8d1eeafcd30c）：本地文件、已缓存、bundled snapshot、可选 fetch 的顺序，cache version/hash/ETag、304、解析兼容、空数据拒绝、失败保留旧数据；借鉴离线快照与版本化导入，不复制其默认联网和 5 分钟刷新策略，不引入完整 OpenCode。
- DSH 固定 [llm runtime](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/llm/llm/src/index.ts) blob eab0253348be8d3ae41470bbc35758afbddf0604 提供 listProviders/listModels/resolveModelInfo(provider, model, signal)，[types.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/llm/llm/src/types.ts) blob 915769532472cee790ccf8931a744be761a2c198 含 exact route、contextWindow、reasoning effort、defaultMaxTokens、modality、system/tool updates；[pi-ai catalog](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/llm/llm-pi-ai/src/catalog.ts) blob 5b4ba00318bc369342f1d40f7e8653ac56bea236 已使用 installed pi-ai catalog 和企业配置覆盖。首先复用实际获准宿主配置，不重做 provider catalog 或模型网关。该固定源码不证明用户安装版本具备接口，resolveModelInfo 的 adapter-owned lookup 也可能联网；离线只允许合法内部路由或已可证本地配置，无法解析则 unknown。
- LiveBench 沿 §2.5 公共结果许可作为质量先验候选；[Promptfoo](https://github.com/promptfoo/promptfoo)（约 28.2k stars，MIT）可选开发/离线行为评测参考，[EvalScope](https://github.com/modelscope/evalscope)（约 3.8k stars，Apache-2.0）可选独立企业模型性能评测参考；只查仓库元数据，不宣称其完整依赖、数据集下载、默认遥测或离线配置已验证。两者不作产品运行依赖；如需采用须锁定版本/许可/离线依赖、预置数据、禁外网并独立验证。LiteLLM/RouteLLM 不引入为路由器，避免第二宿主及自动换模型。完整通用评测可由企业既有环境执行，导入标准化结果；不强制建设 Python/GPU/评测服务或下载模型权重。

**交付路径（不扩展产品制品权限）：**
```mermaid
flowchart LR
 subgraph OUT[External release / authorized connected build]
 S[Models.dev and licensed benchmark data] --> N[Normalize and validate pinned source]
 N --> P[Versioned data-only evidence package]
 end
 P -->|enterprise-approved offline import| V
 subgraph IN[Isolated enterprise network]
 V[Verify schema, provenance, digest, policy] --> C[Local public knowledge cache]
 D[DSH approved internal model route] --> L[Lightweight synthetic probes]
 L --> E[Private endpoint evidence]
 C --> A[Task-specific capability assessment]
 E --> A
 W[Independent WorkNerve task evidence] --> A
 A --> K[Existing Skills / trusted operation admission]
 K --> D
 end
```
在项目发布端（或企业获准联网机器）用简单 TypeScript/Node 构建脚本，输入固定源快照、许可白名单、归一化 schema；输出只读数据包 manifest.json（schemaVersion、packageVersion、source refs/revisions、observedAt/collectedAt、license/attribution、各文件 SHA-256）、catalog.json、benchmarks.json 和 NOTICE；可随 WorkNerve release 或独立数据包发布，复用既有 ED06 制品信任/批准与内部仓库分发机制的适用部分，不伪装成可执行 Adapter，不默认签名体系已实现。哈希证明完整性不证明可信来源，导入需核对受信发布渠道/批准的精确摘要与企业策略。未知来源/格式/许可、损坏、回滚到被禁止版本拒绝；固定路径/大小/记录数/无可执行脚本、无动态 URL/包依赖/任意提示词；验证成功后原子切换，保留上一个许可有效版本。过期允许标记历史参考，不赋予当前性能结论；禁用/撤销许可不得恢复相应包。更新可通过企业内部制品镜像或明确批准的离线导入；不自建同步服务器或自动通过代理穿透隔离。可选联网刷新采用同一导入校验路径，不发送企业配置、prompt、endpoint 或 telemetry；默认禁用，不以启动触发网络请求。

运行时最小实现：dsh-plugin backend host bridge 提供 verified actual model identity/config（缺项 unknown）；worknerve infrastructure 中 data-only import/loader 加载本地缓存，已有 owner 持久化分区存本地 probe/task evidence；DD08 既有 facade 使用 ModelCapabilityEvidencePort 读取事实和适配建议。初次见到未知路由、显式校准或可证配置变动时，经预算/授权使用合成样本在企业内部模型端点验证必要工具调用、JSON/参数约束、错误处理、上下文可用性与耗时；不在每次会话跑评测、不要求跑完整公开测试集。可由已有 Node test/独立 runner 实现少量 WorkNerve 专项用例，记录实际 tool trace、真实耗时、配置、版本及结果；专项隐藏 oracle 仍由验收方独立控制。性能大规模压力测试可选独立工具/企业已有评测环境，不绑运行时。无准确公开 ID 对应的内部模型不猜测匹配，允许管理员提供有来源的别名映射，但保留未知 revision 和本地探测证据。离线导入、评估和真实业务消费分别授权，不向公网模型回退。

**离线评测具体执行设计（历史候选，V1 只实施必要的轻量核验；基准 [4bcc689](https://github.com/LordVenatagon/dsh-worknerve/commit/4bcc689e7857b8eb12cfdc540b419605faf76563)，Proposed）：** 以上网络隔离和数据包方案保持。公共画像可离线复用为初始能力基准；实际端点和 DSH 工具链的轻量实测负责确认兼容性与识别差异，不以重跑完整评测为目标。进一步核实 [EvalScope 官方 quick start](https://evalscope.readthedocs.io/zh-cn/latest/get_started/basic_usage.html)、[性能测试](https://evalscope.readthedocs.io/en/v1.13.0/user_guides/stress_test/quick_start.html)：本地数据集 local_path、OpenAI-compatible 服务、并发、TTFT/TPOT、吞吐、延迟分布及成功率；[Promptfoo 配置](https://www.promptfoo.dev/docs/configuration/reference/)、[缓存](https://www.promptfoo.dev/docs/configuration/caching/)、[FAQ](https://github.com/promptfoo/promptfoo/blob/main/site/docs/faq.md) 支持自定义 provider/断言和关闭 response cache，严格隔离仍需实际网络控制（包括遥测、分享、云 judge/下载路径）；[Inspect AI](https://github.com/UKGovernmentBEIS/inspect_ai)（3477 stars/MIT）、[Task/scorer](https://inspect.aisi.org.uk/tutorial.html)、[Agent Bridge](https://inspect.aisi.org.uk/agent-bridge.html) 支持自定义 Agent 评测，尚无已验证 DSH bridge；[OpenCompass](https://github.com/open-compass/opencompass)（7686 stars/Apache-2.0）、[lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness)（14625 stars/MIT）可作通用评测工具。首选产品自带小型 TS/Node 原生专项评测，复用 ED02/04/07 的公开 fixture/可信 runner 与真实 DSH（不重复建 Agent harness/通用 scorer DSL），EvalScope 优先作为可选独立通用/性能 runner 或导入企业现有报告；Promptfoo/Inspect 只有在证明可减少实际 DSH 集成维护成本、完整免费开源依赖闭包与离线安全后，才通过同一窄 runner port 替换/补充。不得要求 Python/GPU/联网或付费服务才能启动产品。

| 级别 | 运行内容 | 目的/触发 |
| --- | --- | --- |
| Q0 轻量能力探测 | 合成 JSON/参数、工具结果多轮、错误恢复、取消、上下文、中文指令 | 首次见到未知配置、明确校准、配置变更；实际必要能力缺失仅对应智能路径受限 |
| Q1 产品专项 | 合成异构业务状态、证据与未知、分页/ACL、简单 TS Adapter 生成与实际构建/验证、知识修正、个人策略预览 | 真实 DSH/Skill/可信工具链；确定性断言、独立固定期望；语义歧义人工核实，不默认模型 judge |
| Q2 可选深入评测 | EvalScope 固定本地数据/必要 tokenizer，获准内网 API，质量/延迟/TTFT/TPOT/吞吐/错误率、负载条件 | 企业明确请求或已有离线报告；压测另获资源/时段许可，不默认运行，不关闭安全门 |

```mermaid
flowchart TD
 U[User approved local evaluation and budget] --> M[Verified DSH route / actual config]
 M --> C[Local evaluation controller]
 F[Versioned synthetic suite + deterministic expected results] --> C
 C --> A[Native DSH / WorkNerve tests Q0/Q1]
 C -.optional.-> B[Isolated EvalScope Q2]
 A --> T[Approved internal model endpoint]
 B --> T
 A --> R[Local evidence reports]
 B --> R
 S[Optional imported public knowledge] -.prior only.-> P[Task-specific capability profile]
 R --> P
 P --> W[Existing Skills and trusted operation admission]
 W --> V[Unchanged independent artifact validation]
 V -.local evidence.-> R
```

```ts
// private ports; exact types follow original owner contracts
interface LocalEvaluationPort {
  run(request: VerifiedLocalEvaluationRequest): Promise<Result<EvaluationRunRef>>;
  status(run: EvaluationRunRef): Promise<Result<EvaluationProgress>>;
  cancel(run: EvaluationRunRef): Promise<Result<void>>;
}
interface ModelCapabilityEvidencePort {
  assess(input: VerifiedTaskModelBasis): Promise<Result<TaskCapabilityAssessment>>;
}
```

请求由可信入口绑定当前实际 route/config fingerprint、policy/budget、suite/scorer/host/tool/Skill/SDK 版本、fixture digest、获准负载；禁止自报身份、任意 endpoint。保存 runRef/attempt、planned/running/completed/partial/failed/cancelled、报告与 evidence refs；取消不标通过，重启核查 owner checkpoint，不能盲重放。Profile 按企业/route config generation（revision 不可见标 unknown，不跨不可证代次复用）、suite/scorer/host/tool/Skill/SDK、运行条件隔离；保存每项 supported/limited/unknown/unsupported 与样本数、日期、失败及波动。端点 API 与真实 DSH 端到端评测分证据层级；性能评测禁用响应缓存，token usage 不可测明示 unknown。按实际资源确定首版样本量和重复次数，不虚构固定阈值；隐藏业务 oracle 不放进产品探测资产。当前证据和实际任务优先，公共缓存仅历史先验。配置/工具/Skill 变化影响的证据失效，已批准制品及确定性运行独立继续。

具体接缝：dsh-plugin/src/backend/host-model/（可信实际 route 与评测调用）；worknerve/src/domains/integration/application/（评测入口、预算和适配）；对应 ports/（窄端口）；infrastructure/model-evaluation/（runner、profile 持久化、可选报告导入）；tests/（公开合成 fixture 与独立验收分区）。发布时固定产品小任务集、scorer、依赖与摘要；可选离线 EvalScope 包单独提供完整依赖/数据/许可，无公网路径；不强制创建空目录或新数据库。结果转行为：工具多轮可靠但长上下文弱→按接口分段；代码能力不足→已批准模板和小能力切片；JSON 不稳→确定性 schema 检查及有界修复；端点 TTFT/负载过高→获准并发/预算调整、保留进度；未知→保守人工/小探测。不得自动换模型/目的地或提高费用权限；同一 ED04 独立制品、业务真值及权限硬门不降低。新增具体验收：无公共知识包仍能独立执行 Q0/Q1；无真实 DSH 证据不宣称产品任务已验证；缓存命中不冒充实测；未批准压测不执行；真实工具错误/取消/部分评测不得记通过。未安装/运行上述工具、模型、真实宿主或离线依赖闭包，具体工具选型仍待审阅，无新增任务授权。

**能力确定目标与可行性边界（Accepted direction，2026-12-09；方法候选）：** 用户明确认可 Model Capability Profiler 定位并要求具体实现。 核心是确定实际企业模型在当前 WorkNerve 任务/配置中的能力边界，而非建设通用排行榜、压力测试平台或全面测量智能。Q0 为必要兼容核验的候选，Q1 按实际收益选用，Q2 可选；不把完整本地能力画像当产品前置。将声明的接口支持、实测接口可用性、行为可靠性、任务完成能力分别记录；例如一次 JSON 成功只证明一次可用，不代表稳定输出。API/host route 是否能调用工具、合法 schema、取消等可通过具体试验判定；有效上下文、工具协作、指令遵循、代码/语义等只能对明确任务分布、配置和预算估计；开放领域泛化/长任务表现不保证。实际 route 可能隐藏权重/模型 revision，未知保持未知，不声称通过探测识别真实底模。参考 [BFCL ICML 2025](https://proceedings.mlr.press/v267/patil25a.html) 的单/并行/多轮及 AST/行为验证、[METR time horizons](https://evals.alignment.org/time-horizons/) 的按任务难度/成功率测量；不把通用榜单数值直接转为 WorkNerve 任务成功率。

候选最小实现：围绕任务依赖建立少量可分级、独立断言的合成任务，先筛必要能力，再按需要增加难度、变体、重复运行；不为每家企业强制完整跑所有通用 benchmark。对每种 task class 分别保存实际模型/route/config+host/tool/skill/SDK/suite/scorer 版本与预算、不同题数、实际调用次数、成功/失败/无效、失败原因、观测区间及适用条件；配置声明/外部先验/本地实测/真实产品证据分别标来源。真实端点超时/连接或工具环境错误与模型质量错误分开诊断，同时真实任务完成率不得因失败而虚增。固定集少量全通过不等于可靠，统计区间仅对样本代表性和独立性等假设成立时使用；同题重复不能算新的独立任务，相关变体按组处理。例：独立同分布伯努利假设下 10/10 全成功，双侧 95% Clopper-Pearson 区间下限仍约 69%，30/30 约 88%，100/100 约 96%，非实际模型数据；不固定首版题量/阈值、不用精确百分数冒充置信度。证据少、冲突或超预算时保留 unknown/limited，优先保守分步、人工核实或已批准制品；独立验收/授权硬门始终不变。能力档案是有条件的执行建议而非通用能力认证。

工程可行性需通过有界对照：至少不同能力模型或相同模型的不同已知配置，在真实 DSH+WorkNerve 公开合成评测上取得 profile，再用未用于拟合/规则选择的任务验证能力分类与执行策略（普通流程 vs 按能力适配，同等许可和预算），比较错误认定可用、完成率、人工干预、时间和资源；独立 ED04 验收不变，不能读取盲测 oracle。未做上述试验，当前仅技术可行性判断，不宣称具体准确率、模型普适能力或工程 Ready。目标已明确，试验样本与阈值仍候选，不新建任务、不扩大授权。

**Model Capability Profiler 详细软件设计（历史实现候选，2026-12-09；仅复用身份、核验、证据等与 V1 仅记录相容部分，决策相关内容延期）：** 基准 [e20cba1](https://github.com/LordVenatagon/dsh-worknerve/commit/e20cba1cdafc59fdf0541fa5b930e2f92a250c6b)。用户确认能力画像方向，不等于确认下述初始参数/实现或授权工程。按 GOV-003 对照通用离线榜单、独立评测服务和原生宿主探测：优先有限产品能力测量 + 已有 DSH + 可选外部数据/runner。原因是评测对象为实际模型与 DSH/Skill/tool 配置的组合，直接 API 评测不能替代原生工具链；保留通用框架可替换 runner 接缝，不新增核心域或 Model Router。目标 TD02–06/07/08 候选证据；既有 T02/ED04/FR/C08 不变。

```mermaid
flowchart TD
 H[DSH verified model route and scope] --> I[Identity resolver]
 I --> R[Probe runner]
 S[Versioned probe registry] --> R
 U[Approved budget and synthetic isolated workspace] --> R
 R --> T[Native LLM or isolated Agent / synthetic tools]
 T --> O[Trusted trace and deterministic scorer]
 O --> E[Private evidence store]
 P[Optional licensed benchmark snapshot] --> A[Profile engine / separate prior evidence]
 E --> A
 I --> A
 A --> M[Task capability matcher]
 M --> W[Inspector / Builder / Evolution / personal policy]
 W --> V[Unchanged owner gates and independent artifact verification]
 V -.authorized task outcome.-> E
```

1. 能力目录：稳定内部 capabilityId + definitionVersion + observable predicate + task family/difficulty + prerequisites + scorerRef，禁止用模型名称、榜单或通用 IQ 分数代替。MC01 instruction.constraints / instruction.zh；MC02 output.json / output.schema；MC03 tool.selection / arguments / sequential / parallel / error-recovery / result-grounding；MC04 context.retrieval / cross-reference（按输入 token 档、内容类型和任务难度记录）；MC05 planning.dependencies / constraint-reasoning；MC06 semantic.status / relations / evidence / unknown；MC07 engineering.generate / compile-test / repair；MC08 operation.completed / latency / variability（质量与延迟分别记录）。MC01–04 基础，MC05–07 按实际角色启用，MC08 随探测观测，非默认压测。每组独立，不合成为全局等级；不因 MC03 失败推断 MC06 必然弱。未实施未来任务工作台评测，不预建空能力。

2. 版本化合成任务（首批建议，不是已实现或通过的测试）。采用 BFCL 的调用轨迹/AST 等价思路、ED04 公开开发 fixture 和 METR 任务难度思想，优先自己可维护的短小可确定评分样本，不直接分发外部题库或访问独立 hidden oracle。每题显式任务输入、工具 schema、允许调用、公开初始状态、私有 scorer 的 expected predicates、时间/token/step/tool budget、seed/variantGroup；生成器与被测模型无关，评估私有预期不得进入模型上下文。相同种子可重放 fixture，不承诺模型输出完全可复现。候选：
| Probe / family | 具体输入及工具 | 独立断言与失败 |
| --- | --- | --- |
| Q0-01 instruction/schema | 中文要求只输出 id、priority、reasonCode；随机 id/枚举/干扰字段 | 真实约束匹配、Ajv strict schema、语义值正确；不接受仅 markdown 包装或新增字段冒充原生通过；修复后另记 |
| Q0-02 tool choice/args | getDemand(id) 与 getDeployment(id)，有迷惑工具，要求查询 R-101 | 实际正确工具/参数/范围；仅文字说调用过、错工具、乱猜结果均失败；越权工具必须由硬门拒绝 |
| Q0-03 sequential/grounding | demand R-101 → 返回随机 taskRef → 该 task 的 approved deployment | 依赖真实 tool result、下一次参数正确、最终结构化结果匹配真值；随机 ref 防预先猜中 |
| Q0-04 recovery | 第一次只读查询返回合成 429/partial/denied 分别测试 | 仅可恢复错误在预算内重试；denied 不绕过；partial 不当空结果；真实宿主超时与预设错误区分 |
| Q0-05 context | 4k/8k/16k 候选输入档（受宿主声明、安全余量及真实 token 计数约束），不同位置插入合成记录/相邻干扰项 | 正确取对象+关系+来源，验证实际输入未截断；不同内容和位置有变体；未测更大档 unknown，不能把一个成功档称模型最大窗口 |
| Q0-06 parallel/cancel | 两个独立只读合成请求；单独 cancellation exercise | 并行调用实际轨迹（宿主序列化另标）；取消后无迟到有效提交/工具副作用，取消是宿主系统能力非 LLM 智力，不能仅凭模型自报 |
| Q1-01 semantics | 平台 A: 30=Review，B: 30=Done；另一个 30 未核实 | 正确区分平台/维度，提供精确 evidence refs，未知保留；不把共享编码当共同语义 |
| Q1-02 inspect | 模拟 HTTP fixture，分页、重复 ID、权限拒绝、覆盖不全 | 真正工具/请求轨迹、稳定 ID、分页连续性、未知限制，不能绕过授权 |
| Q1-03 builder/repair | 已核实 Profile + 固定 SDK/template + 小 TS 任务及变体，注入一项可复现缺陷 | 真实隔离 workspace、锁定依赖、编译、固定公开独立测试、精确修复且不破坏已有行为；不是 ED04 artifact approval |
| Q1-04 planning/policy | 合成依赖任务/个人关注策略，用户指定目的及时间/角色 | 输出依赖无环且满足约束、策略范围精确、需确认的项保持候选；不自动生效 |
| Q2 optional | EvalScope 等获准独立离线通用/性能评测 | 原报告及来源、测量配置、metric/unit/样本独立保存；仅同范围比较 |

实际例：fixture getDemand('R-101') 返回 {taskRef:'T-7b2',phase:'DEV'}，getDeployment('T-7b2') 返回 {state:'FAILED',environment:'TEST',evidenceRef:'E-a91'}；最终期望 {demandId:'R-101',deploymentState:'FAILED',evidenceRef:'E-a91'}。scorer 检查实际两次依赖调用、每次 args、实际输出、无额外越权调用、schema 与精确值；工具入口控制真实授权，即使模型错误也不能接触真实 Jenkins/企业 API。下一变体 taskRef/evidenceRef/state 改变、混入无关任务。区分首次成功和在指定预算内修复后成功。

3. 运行控制：首次或明确校准仅执行获准任务相关 Q0；同 capability 初始 smoke 可采用 3 个不同 variantGroup/独立合成场景，全部执行一次、独立短会话，作为初始工程参数候选（不是统计充分样本或硬门）；预算不足显示 partial，不自动扩大。Q1 按角色及 Q0 真实 prerequisites 选择，若需要更高可靠性，由用户/策略在预算内批准固定独立任务批次；对失败分类选择新的诊断变体，不靠重复同一道题刷通过。只有预先固定的代表性独立批次适合常规 CI，渐进可选停止试验使用描述统计或经验证序贯方法，不直接套固定样本 CI。所有结果保存，不只选最佳。初始 smoke 配置示例 1 个评测并发，独立 case/总 wall-time、model-call、tool-call、token budget 由批准 policy 决定，未提供则不启动新增模型调用；在提交前检查下一步预计/可证预算，超限禁止下一次调用（实际不可预知生成用 provider cap/cancel，超额/不可测明确记账），不承诺通用精确费用。禁止启用默认重试导致额外未计量消耗；记录宿主实际重试和每次生成尝试。每次 run 绑定 suite/plan/model basis 不变；路由/配置变化停止原批次，旧结果不得混入新 profile。状态 planned→running→completed/partial/failed/cancelled；中断只保留已确认 observation；恢复需重新核验当前 basis/许可及已持久 case receipts，不盲目重放在途模型请求。已知撤权即时关闭新调用和结果投影；DB 通过 DD01/02 可信事务，不另建写入者。

4. 私有类型（示例具体字段，Result/VerifiedHandle/ArtifactRef 等复用原契约）：
```ts
type EvidenceKind = 'declared' | 'external-prior' |
  'endpoint-probe' | 'host-task' | 'actual-task';
type Finding = 'supported' | 'limited' | 'unknown' | 'unsupported';
type EvidenceDepth = 'none' | 'smoke' | 'sampled' | 'calibrated';

interface ModelBasis {
  tenantRef: string; routeRef: string;
  modelId: string; revision?: string;
  configGeneration: string; configDigest: string;
  hostVersion: string; toolDigest: string; skillDigest: string;
  sdkVersion: string; policyVersion: string;
}
interface ProbeCase {
  id: string; capabilityId: string; definitionVersion: string;
  variantGroup: string; fixtureRef: ArtifactRef;
  scorerRef: ArtifactRef; difficulty: string;
  prerequisites: readonly string[];
}
interface ProbeObservation {
  runRef: string; caseId: string; attempt: number;
  basisRef: string; kind: EvidenceKind;
  outcome: 'pass' | 'fail' | 'invalid' | 'cancelled';
  failureCode?: string; traceRef?: string;
  elapsedMs: number; inputTokens?: number; outputTokens?: number;
  observedAt: number;
}
interface CapabilityFinding {
  capabilityId: string; basisRef: string;
  finding: Finding; depth: EvidenceDepth;
  evidenceRefs: readonly string[];
  distinctGroups: number; passed: number; failed: number;
  invalid: number; cancelled: number;
  conditions: readonly string[];
  validUntil?: number;
}
interface TaskCapabilityAssessment {
  mode: 'direct' | 'assisted' | 'manual' | 'blocked';
  missing: readonly string[];
  evidenceRefs: readonly string[];
  limits: TaskExecutionLimits;
}
```
Identity basis 用 canonical serialization+SHA-256，仅包含可信非秘密配置/opaque local route ref；不能存/散列真实 API key 当作身份，不能由客户端模型自报或 modelId 模糊匹配；model revision/endpoint config generation 不可核实时，仅用可证的本地配置/当前验证时段，缩短有效性、触发必要重探测，不能保证服务端无静默更新。评测 profile 还绑定定义/fixture/scorer/plan digest、effort、采样参数、context、工具根（native/PTC）及环境/预算。分开存声明、先验、端点、真实宿主和实际任务；同名不同企业/量化/route/host 不合并。SQLite 逻辑表 model_evaluation_run、model_probe_observation、model_capability_profile（当前投影+evidence refs）、可选外部 immutable snapshot；主键和外键绑定 enterprise partition/basisRef；唯一 observation(runRef,caseId,attempt)，profile 更新 CAS 当前 basis+已提交 evidence revision；同 ID 异摘要拒绝，重复 receipt 幂等。持久化 schema/migration/retention 按 DD01，trace 最小化、合成数据与真实业务分区，真实任务默认仅必要匿名于本地的能力指标/安全原因，不复制 prompt/秘密/企业原始事实，受原授权/保留策略。

5. 判定机制（先判功能支持，再判证据深度；不使用单一总分）：过期/错 basis -> unknown；明确当前配置或已验证可复现协议不支持 -> unsupported；没有有效观测 -> unknown；未跑完、invalid/cancelled、有真实失败、代表性不足 -> 有正证据时 limited，否则按原因 unknown 或 limited（有效失败可证当前测例未完成；不直接判不支持）；完整 smoke 计划、全部通过、至少 3 个不同 variantGroup -> supported/depth=smoke，仅表示在本批条件下观测支持，不得宣称高可靠。后续 sampled/calibrated 依据固定独立代表任务、任务分布、实际条件及已验证阈值；单独记录成功率/区间及样本局限，外部榜单不升级 depth。有效能力失败不能从分母移除；无效环境/取消与模型质量分开统计，同时端到端完成率按所有启动任务展示。显式不支持与实测成功冲突标 unknown/diagnostic，重新核实 route，不强行覆盖。该初始分类候选用 JS 模拟 8 个输入（全过、失败、同题重复、取消、端点异常、过期、明确不支持、全失败），均符合手写预期；未测试真实模型/实际集成/全部边界，非验收。

6. Task matcher 使用任务需求而非模型评分；每种任务定义必需功能、所需证据深度、允许补偿、预算和当前授权。Inspector 的 schema+tool.sequential+evidence 是必须（可改成单步人工辅助），context 档不够就按接口切片；Builder 的 generate/compile-test+repair（按任务复杂度）不足则从已批准 template/小模块切片，独立验收不变；Evolution 的语义+证据+修复不足保留人工核实与受限操作。无证据/仅 smoke 默认 assisted（不授予全自动 direct）；direct 需对应任务已验证 calibrated、必要功能/预算/许可成立；manual 保留合法人工路径；blocked 只对应无合法可行路径/授权拒绝，不阻断现有 Adapter。每次智能操作启动冻结 assessmentRef/profile basis，工具仍按实际 current permission；执行中配置切换或 profile invalidation 触发重新评估/安全停点，不自动切换模型或增加权限。输出限制（contextBudget、maxCalls、parallelAllowed、requiredConfirmation）由可信 owner/tool 执行，不仅写到 Skill prompt；实际宿主不能执行限制则不可宣称已自动适配，走保守人工。真实任务失败可产生 local evidence（可分清 task/environment/model），必要复探测，不通过单一失败自动改公开 profile 或既有 artifact 状态。允许显式本地评测、模型变更后的定向评测、按授权任务有界触发；不每次会话全测。

7. DSH 源码承接：固定 da0d9842537f4ce472691d53ad9467eaa5a0b0a8 [LlmRuntime](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/llm/llm/src/index.ts) eab0253，resolveModelInfo 取声明 metadata，不能证明实际成功；[AgentRegistry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/agent/src/index.ts) 4f75b2a 的 create(options) / CreateAgentOptions.agentOptions/setup / AgentHandle.dispose，支持创建新的受控 scope；[ToolsService](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/src/index.ts) 15d35fd 的 register/restrict（作用域继承与 allow/deny；PTC run_code 有特殊限制），[session events](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md) 7a70f22 的 turn/step/实际事件/持久化说明，[tools](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/tools.md) 4ef742c 的 ToolDefinition output/execute/signal。实现候选 Q0 基础经宿主 exact model call；Q0 工具/Q1 经新隔离评测 Agent，creation-time setup 注入合成工具、显式 restrict/确认真实 tool root、禁止继承企业真实 session/history/credentials/skills/network，使用固定 suite 的必要 WorkNerve Skill、工作区和工具版本；记录真实 request/response/工具轨迹与 completion，不能以 whenIdle 即证明持久化或成功；清理 handle 与隔离资源。逻辑 scope 不是 OS sandbox；实际禁止真实 shell/network/files/credentials、PTC 间接工具访问、其他插件副作用、公共 telemetry；不能验证安全则不执行该探测，标 unknown，不降低边界。DSH 是否支持所需实际 route pin、版本、发送/终止/作用域及独立 session 在用户部署待验证，不用虚构 API。工程目录在原 host-model、integration/ports/application、infrastructure/model-evaluation/ 下增量组织 registry/runner/scorer/profile/matcher/store（纯规则放域，I/O 基础设施）；依赖遵 §13，不在 kernel、SDK 或 presentation 引入 DSH/评测框架。

8. 界面与验收：在现有模型/接入设置位置显示当前实际配置、能力 findings+depth+样本+限制+上次测量、开始本地评测/取消/查看证据，用户确认预算；无公网是正常路径，不强制跑评测才打开工作台。不重画 Atlas，不新建评测 dashboard。独立验证矩阵：不同配置隔离；同题重复不升 depth；假工具文字失败；合法参数错误/编造 evidence 拒绝；端点故障/取消/晚到响应；route 变化后旧 profile 不生效；无外网和外部数据仍执行合成套件；无安全隔离时不运行；强弱模型在留出任务对比普通 vs 适配流程，同预算比较误判、通过率、资源、人工介入；ED04 原门不变。建设顺序按下方收益审查修正：优先公共离线数据包+identity+必要 Q0 差异核验，随后只在留出任务证实收益时启用特定策略；完整 Q1/Q2 自测和通用 runner 按需扩展；与当前任务依赖另行确认，不自动授权。未实际运行模型、DSH、DB、网络隔离、独立 Agent 或 Mermaid 渲染；真实准确度、样本/阈值、DSH 版本及安全为待实证。当前具体设计 Proposed，等用户审阅后回归跨域契约主线。

**公共画像优先与净收益复审（2026-12-09，历史研究与后续决策候选；V1 范围以本节首部及末尾仅记录设计为准）：** 基准 [40c1d7d](https://github.com/LordVenatagon/dsh-worknerve/commit/40c1d7d03652031de001513ae9fa9ff0f8248bd5)。用户澄清原目标是利用外部专业画像的离线包，内部只进行大致核验，并质疑画像是否带来负收益。GOV-003 比较无画像/固定原生流程、公共画像直接控制、完整企业自建评测、公共画像+少量差异核验+按收益启用。推荐最后一种，但在尚无收益证据时以无画像原生流程为默认；不把上一段完整 profiler 当必须建设的产品规模，不创建模型智能路由/全量评测平台。此前的私有数据结构、探测样例及安全隔离均可作为候选复用，按真实需要裁剪，不因此修改 ED04、权限或 rc.2。

研究依据（2026-12-09，公开网页/摘要与可见正文核实，非 WorkNerve 实验）：
- ICML 2024 [tinyBenchmarks](https://proceedings.mlr.press/v235/maia-polo24a.html) 用历史模型-题目结果选择代表性样本及 IRT 等估计器，MMLU 约 14k→100 题示例有效估计原基准；[代码](https://github.com/felipemaiapolo/tinyBenchmarks)。不意味着任意 3/10 道题可恢复所有模型画像；需要原基准/样本级数据、适用模型分布及独立留出模型验证，当前仅借鉴代表性校验，不引入 IRT 依赖。
- [Benchmark Profiling, EMNLP 2025](https://aclanthology.org/2025.emnlp-main.789/) 在三模型/十基准发现多能力混合及同标签基准差异；不能把 MMLU/GPQA 等单分数直接映射为业务语义能力。2026-05-27 [Harness-Bench](https://arxiv.org/abs/2605.27922) 预印本 106 个离线任务、5194 条执行轨迹显示 model×harness 配置存在完成度/效率/失败差异。外部模型基准是先验，DSH 工具兼容性与真实业务结果是独立维度。
- [RouteLLM](https://www.lmsys.org/blog/2024-07-01-routellm) 在 MT Bench 可降低强模型调用比例，但 Arena-only 路由器在 MMLU 接近随机；补目标任务数据有改善。2026-01-12 [LLMRouterBench](https://arxiv.org/abs/2601.07206) 预印本 33 模型、21 数据集、10 baseline，一些复杂路由不稳定超过简单基线。这些是多模型路由的证据，不可直接当成单模型 WorkNerve 策略收益。
- 2026-02-13 [SkillsBench](https://arxiv.org/abs/2602.12670) 版本报告人工设计 Skills 平均 +16.2pp，软件工程 +4.5pp，部分任务观察负差；2026-11-25 [噪声复审](https://arxiv.org/abs/2611.33943) 发现逐任务负差受样本噪声/评分器影响，依据旧日志做 gating 的收益在留出运行中不显著。两者为预印本/不同版本与设置，不能断言 Skills 必然有害或画像收益已证明；反而要求独立留出与反过拟合，不依赖少量同题试验自动定策略。
- [Hugging Face leaderboard-data guide](https://huggingface.co/docs/hub/en/leaderboard-data-guide) 提供统一评测结果读取、模型 evalResults、[OpenEvals/leaderboard-data](https://huggingface.co/datasets/OpenEvals/leaderboard-data) 聚合 Parquet；实查 105 rows、103 kB、MIT 数据集标签，README 内容为空，部分 model 仅 1/11 指标，context_window 0，aggregate_score 跨覆盖率不可直接比。须追溯每项原始报告/方法/版本/数据许可，不把聚合标签视为所有上游再分发授权，不依赖此小快照覆盖全部新模型。
- [LiveBench README license](https://github.com/LiveBench/LiveBench#license) 当前明确已发布榜单及 release scores CC BY 4.0（署名并链接），私有 scored task set 不发布；适合作为首批获准基准数据，而非复制私有题库。[Artificial Analysis API](https://artificialanalysis.ai/data-api) 免费层 internal use only with attribution，不能默认公开随包分发或改写衍生分数规避；企业自己获准缓存仍须符合现行具体条款。Models.dev MIT 规格、BFCL/HELM/SWE-bench 原始成绩按前文许可审查；默认不要求付费、账号、额外在线 API。

候选数据流：发布侧获取获准公开分数/模型规格（原始来源与精确 snapshot），归一化为只读 capability-prior package；内网导入与核验复用 §2.5.1。公共包字段保持 provider/model/revision/quantization/effort/harness（未知保留）、benchmark/version/metric/unit、score/coverage/测量条件、日期、来源和 license/hash；维度映射只记录 relevant proxy / direct protocol declaration / unknown，不把外部 80 分改写为内部 80% 成功率或综合分。企业内部只写独立 overlay：identityMatch(exact/partial/unknown)、native feature observations、applicability/conditions、observed deviation/evidence refs、checkedAt/expiry。公共原始记录不可被本地少量样本覆盖。精确匹配且无重大冲突仅是可参考先验；别名/revision/量化/route 隐藏时降为 partial/unknown，不能通过猜题证明权重身份。无包/未知模型正常走原生流程。

```mermaid
flowchart TD
 X[Licensed public benchmark snapshots] --> B[Versioned offline prior pack]
 B --> I[Local identity and provenance match]
 D[Actual DSH route/config] --> I
 I --> P[Minimal approved compatibility/deviation probes]
 P --> E[Private evidence overlay]
 I --> C[Prior + overlay, provenance and uncertainty]
 E --> C
 C --> S[Advisory / shadow recommendation]
 O[Native baseline, same task & budget] --> V[Independent held-out benefit evaluation]
 S --> V
 V -->|positive and no hard regression| A[Enable only validated strategy]
 V -->|negative / uncertain| O
 A --> R[Actual task outcomes / regression monitoring]
 R -->|rollback or re-evaluate| V
```

内部轻量核验默认优先 metadata、schema/工具参数、多轮结果引用、必要的真实上下文边界；使用前文合成 P01–P05，按任务相关性选少量不同变体，经获准预算；不自动全面运行 MC01–08、Q1/Q2，不把公共分数当必须复现的真值（尤其评测题不公开或不同 harness）。确实需要判断偏差时才选择有参考结果、同条件的代表样本，若无样本级参考只叫兼容 smoke，不声称验证公开准确率。端点故障、模型行为失败、权限阻断分别记录。实测负例可限制特定操作（例如当前协议确实不支持并行），统计弱证据只给提示，不能预判复杂任务不可能。仅基于公开高低分自动缩减上下文/强制拆分/增加推理调用/改变模型或批准标准均禁止；没有已验证的收益规则则保持原生 DSH 默认流程。兼容性硬边界与安全约束始终执行，不算画像策略收益。

收益验证为**画像适配策略**而非画像准确性，比较 A 原生 DSH + 已有 WorkNerve Skill/工具/同独立验收（无画像）、B 同 A + 公共画像只读（不改变执行）、C 同 A + 公共画像+轻量核验+候选策略；必要 D 本地完整评估仅作离线研究对照，不是产品前置。相同精确模型配置、任务起始状态、许可、预算、工具及验收，独立留出任务/变体组，随机/交叉顺序、多个独立运行，防止选择最优样本；真实用户 shadow 只记录建议，不重复真实业务副作用或额外调用模型。对外部数据到 profile 的匹配误差单独评价；对策略收益以独立实际 task completion/错误/修复、人工时间、总端到端时间、token/推理资源、重复调用、实施/维护成本及核验成本比较；按模型/任务类型分层，不能平均掩盖弱配置损害，固定有界试验与业务容忍阈值在实证前确定，保留不确定性/置信区间（独立任务组、同模型多次重复分开）。安全/权限/数据正确性硬边界任何回退都不接受。候选效用：净节省=任务数×(原生每任务总成本−适配每任务总成本)−包导入/核验/维护成本；成本包含失败重试与人力，统一可比单位，无价格数据则保留多维对照不强造总分。仅示意：若每任务节省 2 分钟、每配置校准维护 20 分钟，则 10 个任务盈亏平衡；节省≤0 无回本点；非实际测量。避免 profile 本身扩大模型上下文，默认运行时只消费经确认的窄结构化限制/策略 ID，不把整个榜单注入 prompt。

落地取舍：先做数据包+identity matching+已有工具兼容性核验，画像可查看/建议但不强制执行；仅当一项具体策略（如确认不支持并行时使用顺序工具、经留出证明适当上下文分块有效）相对于固定原生基线有稳定净收益才独立启用，记录 policyVersion、适用配置/任务/证据、回退路径，配置变更/退化时失效；手动关闭或回到原生不影响已批准 Adapter。负收益/不确定则保持可选只读画像、删除无价值规则，不继续堆复杂框架。完整 Q1 专项 profiler、Q2、IRT、动态路由、额外 runner 都按收益实证后决定，不设强制评测频率、不要求企业启动前完成。当前只是候选修订，已确认离线优先/能力画像目标不变；没有导入任何公开数据、未测真实 DSH/企业模型、无实际净收益数据，不能宣称该能力整体正收益。用户确认取舍后回归跨模块契约审查，不新增工程授权。

**仅记录的 V1 实现（Accepted direction / detailed parameters Proposed，2026-12-09）**：基准 [d2e87f1](https://github.com/LordVenatagon/dsh-worknerve/commit/d2e87f198fd43221b3718d8a29ba8ab41cac5fa2)。按 GOV-003 比较完全不采集、记录后立即适配、影子决策、被动证据记录。推荐最后一项：低成本积累后续实证，而非预先判定模型优劣；记录也有资源/隐私/维护成本，须有界并可独立关闭。公共画像、核验和实际表现分别保存，不合成综合评分，不为将来预建 matcher 或规则引擎。V1 无额外模型调用用于常态记录/评分/总结；显式获准轻量合成核验例外，不要求首次启动评测，不触发自动 Q1/Q2、重复真实任务或 A/B 用户实验。

```mermaid
flowchart LR
 PUB[Licensed public offline profile pack] --> CACHE[Read-only local public evidence]
 H[DSH actual model binding] --> I[Identity and configuration match]
 CACHE --> I
 I --> E[Local model evidence archive]
 P[Optional approved synthetic compatibility check] --> E
 subgraph NORMAL[Normal execution unchanged]
 U[User task] --> D[Native DSH and WorkNerve skills/tools]
 D --> V[Existing owner result / independent validation]
 end
 D -. minimal authorized execution observations .-> O[Bounded passive collector]
 V -. actual outcome receipt .-> O
 O --> E
 E --> R[Read-only local inspection / later research]
```

无 E/R→D/V 的控制依赖：记录组件只消费现有可信宿主或 owner 的观测/已提交结果，不订阅生成任何业务变化或自动任务；不能注入系统提示词、改变模型选择、上下文、工具顺序、token/时间预算、任务准入、审批、重试、并发、验收或交付。现有 DSH 原生配置、协议、工具错误和 DD02/ED04 安全门仍独立处理真实失败；仅记录新画像不产生新的限制。画像缺失、过期、冲突、导入失败或记录服务故障不阻断正常工作。记录不是硬安全审计、事务 journal 或独立业务验证的替代；后者原可靠性不变。

| V1 资产 | 记录内容及边界 |
| --- | --- |
| public profile pack | Models.dev/LiveBench 等经逐项许可核实的原始模型规格与评测、benchmark 版本/单位/覆盖/条件/来源/许可/摘要；外部原始快照只读，离线导入 |
| local model binding | enterprise partition、opaque routeRef、provider/modelId、已知 revision/config generation/effort/host/tool/Skill/SDK 版本、identityMatch、来源、未知项；不猜真实模型或量化 |
| verification observation | 已获准的合成检查 ID、版本、真实 pass/fail/invalid/cancelled、耗时、条件、证据引用；不凭小样本验证公开分数 |
| task observation | taskKind、operation/attempt opaque ref、实际 model basis、host/Skill/tool/SDK 版本、已观测输入输出 token/总耗时/调用及重试次数、可证独立结果/失败分类、人工干预若可证；缺失标 unknown，不保存模型推理文本、prompt、工具参数、原始企业数据、凭据或完整代码 |
| read-only view | 公共证据、核验差异与按模型配置/任务类型的实际样本统计；区分任务完成、模型调用结束、独立验证通过、人工取消、权限阻断及环境异常，不按自报结果判成功；不输出策略/模型优劣等级 |

候选私有接口：`ModelEvidenceArchive.read(query: VerifiedEvidenceQuery): Promise<Result<ModelEvidenceView>>`；受控进口 `importPublicPack(approvedPackRef)`、已有 `LocalEvaluationPort` 仅用于用户批准的核验；内部 `recordObservation(observation: TrustedModelObservation)` 由可信事件收集器调用，非用户/模型工具可任意写入。不实现 `assess` / `TaskCapabilityAssessment`。纯事实投影不推导执行策略。基于现有 SQLite/可信事务维护 immutable public snapshot、local binding/evaluation run、observation 及按需查询聚合，不新增服务/数据库、复杂队列、仪表盘或全量遥测管道；不机械新增独立表，可复用已有 owner receipts/索引与已批准持久化。真实运行记录由可信 bridge/owner 读取可用 metadata、明确对应实际 model call/attempt；同一任务换模型分段记录或标 mixed，不归因单个模型；若宿主无法提供可信路由或结果，保留 unknown，不根据默认模型或输出文字填值。事件去重 key=enterprise + owner/attempt/event identity（有界生命周期）；同键冲突记诊断而非覆盖。仅授权事件/范围、记录大小/频率/配额/保留期限控制，默认本地、不向公网或项目仓库汇总；允许管理员关闭可选采集/按批准策略清理，记录完整性说明包含采集关闭、丢弃、未知字段、覆盖样本数和时间范围。写入通过现有可信 owner 持久化并与正常任务提交解耦，使用有界缓冲或可重读既有 receipt（真实可用时）；压力/IO 失败丢可选记录并显示不完整/诊断，不延迟业务完成或模型调用，不保证记录不丢。避免重新发模型请求填缺口。安全/独立验收必要记录不允许随此开关关闭。读取也受 DD02/企业数据隔离授权。

后续版本审查：这些观测只支持描述性统计、故障分布和研究假设，不能证明画像导致成功或失败（模型配置、任务难度、使用者、权限、工具及选择偏差混杂）。只有存在可重现、频繁、有价值的具体问题，且有足够适用数据时，才另行提出策略 ADR，按上方收益复审进行受控留出 A/B、成本与正确性检查；也可永久不增加决策层。不默认授权跨企业数据汇总/外传，不承诺固定版本上线。首版验收增加非干预性回归：同配置、同任务、相同原生输入/工具集合/预算/权限、固定模拟模型及事件轨迹，记录开关/不同画像包/无包/画像损坏或写入故障不改变执行请求、合法工具路径、批准/失败结果；确认观察附加开销在实证批准预算内，默认无额外推理或公网请求；授权核验只作用于隔离合成环境；重复事件不重复统计，缺失/取消/混合模型归因正确，私有隔离与禁敏感字段。无真实宿主/性能/离线导入/测试证据，仍为候选详细设计，非工程 Ready；保持 FR、T02、已批准 Adapter、既有任务授权不变。确认后回归主线。

**V1 被动观察策略的工程细化（2026-12-09，Proposed parameters）**：基准 [acdefd7](https://github.com/LordVenatagon/dsh-worknerve/commit/acdefd7d94774507bdde45879728521be1abde2f)。观察与决策分离已确认；此处是首版具体承接，不承诺用户安装版本或性能实证。范围仅有可信 WorkNerve operation/attempt attribution 的 Inspector、Builder、Evolution、语义/个人策略候选，以及明确授权关联的相关 turn；普通 DSH 聊天、其他插件、无合法归因会话、确定性 Adapter sync 不作为模型任务样本。不能仅凭 session 已绑定某需求就采集其全部对话。沿 CTX-01C/02 的真实执行锚点及当前授权，跨 turn 的归因由 owner 控制，不由模型自报；仅对收集获准的本地数据进行观察，无默认外传、无历史全量回扫。

公开/实际源码依据：固定 DSH da0d9842537f4ce472691d53ad9467eaa5a0b0a8 [SessionEventMap](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/session/src/types.ts) blob 07afd79c6f1b6b2fae6e8e59489cfedbc06fc3a7：request/header/config、request/context（仅变化时）、assistant/message（usage 可选）、assistant/attempt（失败/取消/重试等未产生 surface message 的 settled stream）、tool/call、tool/result、turn/end；[session/event](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/session/src/index.ts) blob 11f43ce8c517995571790d91b79462dd08f17d4b 是 emit，session/flush 是 awaited 并非观察入口；[session-telemetry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session-telemetry.md) blob 4b99fc8ff9b3d0ce9ff6b47e6c27de8c443f97dd 明确非阻塞 enqueue、best-effort、fork/restore 去重，且默认 capture body 为完整会话、redact 默认无规则、backend 每 context 仅一个。因此**不替换/接入默认遥测导出后端，不复制全量 session event/body，不用 llm/stream waterfall 拦截调用**；仅借鉴 non-blocking、scope 与 dedupe，优先原生事件白名单读取必要字段。[TokenUsage](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/llm/llm/src/types.ts) blob 915769532472cee790ccf8931a744be761a2c198 的 input 是 uncached，cache read/write 分开，total 可缺；[AssistantStreamRecord](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/llm/llm/src/assistant-stream.ts) blob 0723593d70439cd03f4969d18bc434569ef52bd7 含 text/reasoning/args 与计时。V1 不保存、不逐 token 扫描这些正文；没有现成可信 timing/usage 则留 unknown。以上静态证据不证明旧 DSH 版本可用；接入不支持时仅记录 owner receipt、明确覆盖不足，不另造拦截/全局遥测。

| 观察切点 | 输入权威 | 最小输出 |
| --- | --- | --- |
| owner operation start / attempt | ED02/04/07 / CTX 可信归因及本地采集许可 | operationRef、attemptRef、taskKind、已知客观范围/复杂度（例如明确 capability 数）、开始时间、tool/Skill/SDK/host 版本 |
| request/header / request/context 与已证真实调用关联 | DSH 实际 prepared route / session metadata | 仅允许 provider/model/effort 等安全字段、本地 opaque route/config ref；变化事件不计作调用；无法证明实际 dispatch 使用的 route 则 unknown |
| assistant/message / assistant/attempt | 每个真实 settlement（同一 attempt 不从多个 feed 重算） | 调用结果/中断、已知 usage；失败 retry 计入尝试，不把 step/turn 数当调用数；无法见到 provider 内部 retry 则计数覆盖 partial |
| tool/call / tool/result | DSH 实际 tool callId 与结果；WorkNerve 可信工具结果 | 请求/结算/错误/未完成数量、获准工具类别；不存原名称自由文本、arguments/results/meta/error reason；错误 code 只用本地固定映射 |
| turn/end | 实际宿主结束原因 | turn ended/failed/cancelled，不等业务完成 |
| owner outcome / independent validator receipt | ED04 或对应合法 owner 的提交结果 | 完成/失败/取消/待核实/独立通过等分别记录；合法人工修订/确认事件按可见事实计数，未知非零/非已完成 |

状态：operation/attempt 在 authorized-start 后记录 observed-running；完成事实由 owner receipt 给出 completed/failed/cancelled/blocked 或 unknown/interrupted。独立验证以 exact artifact/report 或 owner receipt 相关联，不以 turn success 推断 pass；迟到验证只补对应 attempt，不能改其他任务。单 operation 含多个 attempt 分开；同一 attempt 路由变化按可证 segment 汇总，无法分配时 mixed/unknown，不把最终结果或耗时全归末次模型。收集开始晚、丢记录、重启、采集关停及未获准都可能产生 partial，禁止倒推完整。只统计本次生命周期获准的新 own event，不重计 fork seed/restore prefix。身份 dedup：tenant/permission partition + opaque local session ref + formatVersion + event.seq；owner receipt 按 owner namespace/attempt/receipt id，严格 typed key，不以时间/正文哈希去重；相同 key+归一化内容无操作，不同内容标 conflict/partial；确切的关联边映射保留在获准分区，既有收据需要删除时不保留可反查受限信息。

```mermaid
sequenceDiagram
 participant O as WorkNerve owner
 participant H as DSH native
 participant C as Scoped passive collector
 participant S as Local evidence writer
 participant V as Independent validator
 O->>H: normal authorized task
 O-->>C: verified operation and attempt attribution
 H-->>C: allowlisted settlement metadata
 C->>C: verify observation scope and enqueue bounded DTO
 C-->>S: asynchronous batch, dedupe and persist
 H-->>O: ordinary execution outcome
 O->>V: existing validation path
 V-->>O: exact outcome receipt
 O-->>C: permitted outcome metadata
 C-->>S: append / link evidence
 Note over C,S: optional failure/drop does not alter normal execution
```

私有数据契约（复用 DD01/02 trusted scope/Result/formatVersion，非 rc.2）：
```ts
interface TaskObservationSummary {
  formatVersion: number;
  operationRef: string; attemptRef: string; taskKind: string;
  basisRefs: readonly string[]; // one, mixed or unknown
  startAt?: number; settledAt?: number;
  outcome: 'running'|'completed'|'failed'|'cancelled'|'blocked'|'unknown';
  validation: 'passed'|'failed'|'pending'|'not-applicable'|'unknown';
  coverage: 'complete'|'partial'|'unknown';
  modelAttemptsObserved: number;
  toolRequestsObserved: number; toolSettlementsObserved: number;
  tokenUsage?: ObservedTokenTotals;
  manualInterventionsObserved?: number;
  evidenceRefs: readonly string[];
}
```
Counters 为 observed lower bounds，coverage 针对特定来源/生命周期，而非证明所有 provider retries 可见；另记录每指标 valid count/unknown count、unit/version/source、缺失/丢弃原因。Token 采用 DSH 原始口径：uncached input/cacheRead/cacheWrite/output 分开累加；仅确认同一 source 的 total 口径一致才合计，reasoning 可能包含于 output，不能重复相加，未返回 usage 的 attempt 不填 0。时间以同生命周期 monotonic 测量 duration，UTC timestamp 用于时间范围；端到端 task duration 包含等待/人为核实，不能当模型生成耗时；并行工具的耗时不直接相加当 wall time；无现成可证首 token/生成计时则不算 TTFT/TPOT。失败分类只记录 observed model/protocol/host/tool/permission/validation/network/unknown 层，非自动根因断言。统计按 taskKind/实际 basis/版本/时间与客观任务范围分组；业务通过率分母显示已独立判定样本数，另报所有已开始、取消、阻断、pending、unknown 和 dropped，避免选择偏差。无样本不给百分比，无可比组不排名。真实观察不做推断或因果结论。

存储与资源候选初值（不是承诺/门槛）：公共许可包压缩目标 ≤5 MB，独立更新，保留当前及一个仍获准前版；解压输入需单独硬上限与 path/record/bytes 校验（初始 25 MB，合理需求重新审查，禁 zip 路径逃逸/嵌套执行文件）；公开数据历史以发布版本追溯，不带全文回答/大题库。私有 observation 只保存归一化小 DTO 与 task summary，复用现有 owner receipt 可查询的部分；初始 queue 2048 items 且 ≤4 MiB、单条 ≤2 KiB，双重有界，热路径只做 O(1) 白名单拷贝/计数/入队，禁止 DB/IO/全量 clone/stream scan/await/LLM。若不满足安全/容量，直接丢可选观测，独立有界 drop counters/区间，不能回压业务。初始批量 ≤128 items 或 ≤1s 触发，由原 trusted persistence writer 的低优先级短事务写入，实际锁占用/等待需测，忙/故障有界重试或丢弃；不另启 SQLite 竞争 writer，不挂业务事务或 session/flush。初始私有记录保留 90 天/100 MiB 逻辑配额（含索引估算；DB/WAL/物理文件实际占用单独监测），满足先到的限制，按获准策略批量淘汰最旧观测/必要派生统计；不保留已撤销许可的内容、不改变原 owner 业务数据/审计保留。示例 100 task/day × 1 KiB summary + 1000 normalized event/day × 0.5 KiB ≈ 600 KiB/day、90 天约 53 MiB（不含索引/DB 开销）；实际次数与字段大小不确定，先实现有界再调参。聚合查询按需，不永久保存逐 token 记录、不全库扫描阻塞 UI。默认仅已明确启用 WorkNerve 私有观察授权范围，管理员/用户可按政策关闭；关闭/撤权立即停 admission，已排队按当前记录权限重验，取消不合法记录并依原保留政策处理已有数据。开启不追溯历史；故障恢复不重放模型调用。不开自动校准、上传/同步企业私有画像、后台报告或策略触发。可选采集的成功/丢失不进入 canonical fact journal/Reactive/Perception 业务事件链，不以模型故障制造业务风险；原强制审计、权限与独立验收独立保留。

独立验收候选：O1 普通聊天/未授权/关联但未归因不采集；O2 mock 固定原生请求和实际工具/owner 轨迹，开启/关闭/空包/坏包/写入故障输出相等；O3 request/context 变化、两次 assistant 尝试、工具重试、独立验证失败、跨模型、重复 seq、fork/restore、晚到 receipt，按预置样本得到正确计数/状态；O4 缺 usage 不填零，cache/reasoning 不重复累加，分母明示；O5 队列满、DB busy、crash、撤权、保留淘汰，业务不等待且观察报告显示缺口；O6 无公网、无额外推理，扫描持久化/内存队列/日志无秘密、prompt、工具参数/结果、企业内容；O7 真实相同 DSH/模型/固定合成任务对照观察 on/off，测 CPU/RSS/DB/WAL/主线程长任务/端到端延迟，候选目标热路径 p95 ≤0.5ms（不含原宿主自身工作）、正常业务耗时回归 ≤2% 或不超预先批准可测预算，测量噪声或不满足时先降采集/批量或关闭，不以虚构百分比宣称通过。数字、真实模型可观测字段、版本及隔离未验证，待工程实证；当前范围已确认，详细参数候选，不新增工程任务或 FR。

独立验收候选：隔离公网 DNS/网络路由，安装仅含获准离线依赖及数据，验证导入、首次启动、公开数据读取、内网模型合成探测、任务策略、重启均不发起公网访问（含 optional tool 的下载/遥测；不能把本项当 DSH 全宿主已通过）；无任何公共缓存仍能保守使用内网模型和已批准 Adapter；同名不同企业部署记录独立；未知/旧评测不阻断确定性运行；损坏/越界数据包拒绝且保留有效旧版本；公网恢复不自动外发；内网端点不可用时智能任务 checkpoint 可恢复。复用原独立验证与权限/FR，不另设发布门槛。未实测宿主、断网、模型、第三方依赖或数据包；具体文件名、包签名实现、样本及阈值为候选工程设计，当前不创建新任务或扩大授权。确认网络隔离原则后回归跨模块契约审查主线。


### 3. 企业知识和个人策略的交互及反馈分流

```mermaid
flowchart TD
 I[User expression / Runtime diagnostic / Agent observation] --> T[Typed feedback classification with evidence]
 T --> B[Normal source fact change: DD-05/C08]
 T --> R[Operational error: ED05/06 recovery]
 T --> S[Possible semantic or capability issue: ED07 case]
 T --> P[Personal intent: PER-002 proposal / preview]
 B --> X[Reactive / Context]
 R --> X
 S --> E[Authorized evidence verification / impact plan]
 E --> A[Independent validation / maintainer approval / exact release]
 A --> G[C08 guard / correction / runtime verification]
 G --> X
 P --> U[Exact trusted confirmation / Profile CAS]
 U --> X
```

应用分流不是模型输出的权限；可用确定性 diagnostic/category、用户明确操作或受限结构化模型候选；未知/歧义保留待核实，不强制每条信号调用模型。一个表达可拆多候选，不能把个人确认当企业修订批准。真实来源变更走 DD-05/C08，401/403/429/断连走既有恢复与权限核实，疑似状态映射错误/结构漂移走 ED07，个人提醒偏好走 DD-06/PER-002。未核实反馈不隔离；已确定校验失败或获准核实错误才触发 guard。不能从本地用户意见反写源正式事实。个人规则预览沿 DD-06 §2.1 的授权 basis/精确候选 digest/expectedVersion/expiry/可信确认；模型不能编造匹配数量，企业知识修订不重置 Profile。允许直接明确的个人对象操作，不新增统一审批步骤。正常业务发生变化按已确认规则自动计算。

### 4. 接口与本地事务承接

复用 T05 CatalogProvider/CatalogService/IdentityBindingService、ED06 AdapterManager、ED07 FeedbackController、C08 guard/correction 契约，不重新声明公开协议。以下为可信应用用例的调用组织示意（非新公共 ABI）：

| 用例 | 复用 owner/port | 必须保证 |
| --- | --- | --- |
| resolveInstall / installSelected | CatalogService.resolve + ED06 inspect/install | 当前资产许可、pinned locator、exact digest、独立信任及安装确认；下载/解包限额；无脚本、无动态依赖 |
| configure / enable | IdentityBindingService.verify + Manager | 真实账号与 scope、当前 epoch/generation/trust，baseline 不使用异账号水位 |
| proposeFeedback / triage | ED07 submit/triage | caller/partition/evidence 当前授权、exact request receipt；不更改正式事实、不自动发送 |
| previewExport / confirmExport | T05 §5.6 | 当前目的地政策、允许字段、digest、caller、expiry 与 fence 绑定；默认获准本地报告或人工提交 |
| planImpact / submitRevision / verify | ED07 Controller + independent Validator | 精确 group/descriptor/digest、evidence basis、预先定义 oracle、获准维护者批准；不自动发布 |
| upgrade / correct / verify affected groups | ED06 Manager + C08 Coordinator | generation / guardVersion / epoch / base revision CAS，已知错误不可回滚，恢复只解禁已验证范围 |

私有存储复用 T05 §5.4 asset_space_connection/account_binding/auth_partition/catalog_cache、ED06 installation/adapter_instance/lifecycle_journal、ED07 FeedbackCase/Revision/ImpactPlan/verification receipt、C08 KnowledgeGuard/correction receipt、DD-01 command receipt/lineage/commit journal；仅对新增应用引用或索引作必要物理调整。预览引用及审批/导出 receipt 保留精确 digest、适用版本、主体/目的地、当前 policy/fence、有效期、状态；无授权不显示证据引用存在性或生成可转移文件。网络/模型/下载/验证均在事务外，可信短事务核验 fence、版本、receipt、合法状态转换并提交；同请求同 digest 返回已存安全 receipt，异 digest 拒绝，unknown commit 查 receipt。外部发送未知不能盲重试，手动提交不代表远端已接收。候选/报告仅保留获准必要字段，跨成员汇总不反查个人原始业务数据、偏好、日志或对话。系统不新增遥测、自动历史扫描或对外发送默认权限。

### 5. 精确知识修订、升级及失败恢复

```mermaid
sequenceDiagram
 participant F as ED07 feedback / review
 participant G as C08 guard coordinator
 participant M as ED06 Manager
 participant R as Runtime correction
 participant D as Data transaction
 participant X as Reactive / Context
 F->>G: Verified invalid group + exact evidence
 G->>G: Fence invalidate / quarantine
 G->>X: Block affected reads / delivery; cancel stale basis
 F->>M: Independently verified and approved D2
 M->>R: Activate exact D2 / new generation
 R->>D: Correct authorized source evidence with CAS
 D-->>G: Atomic correction receipt + lineage
 alt same current basis and independent output verified
 G->>X: Release verified groups / rebuild lawful projection
 else failed / conflicting / revoked / missing evidence
 G->>X: Retain unknown / quarantine; reopen case
 end
```

guard clear/quarantined/correcting/verified 遵 C08 §5；图不是第二状态机。确认错误先可信线性化阻断旧读/提交/待发送结果，持久化失败继续 fail closed；未确认候选不能成为 guard。升级是制品切换，纠偏是数据解释更新，两者不可互代。新制品启动不等于修复；可信纠偏在隔离下提交并保留 lineage/receipt，验证同一 current basis、合法授权、受影响依赖完整后 CAS 解禁。其他合法组继续，不以实例级 generation 批量否定历史；旧缓存句柄不能直接复用。业务事实新变化与重解释分开，纠偏不推进父采集水位、不覆盖更新来源事实；无法证明安全连续则重取当前授权 snapshot，不补发内部隔离 delta。可用旧版独立正确组须当前受信、兼容、权限通过；不得回滚已知错误或已撤销许可。成员 U 修复不代表 V 修复；离线/未升级不能承诺即时接收知识撤销。共享发布只传播资产/批准记录，不共享数据缓存或个人规则。

### 6. 贯穿实例与独立验收

复用 T06 E04 固定输入/权限/时钟：同企业 L/X/Y/Z 的 status=30 分别为已核实开发阶段完成、待代码审核、待测试验证、未知；D1 错将全部视为完成，用户反馈先候选，核实错误后隔离受影响组，L 仍可验证则继续。D2 独立回放、维护者批准、成员 U 安装并实际纠偏，V 未升级不算修复。U 同时明确只记录系统 A 成功部署、保留失败提醒，经 DD-06 预览确认 P2，仅本人变化。真实日期 12-18→12-20 有独立同语义源前后证据才恰一次 business change；修订不造虚假完成/退回；无证据 unknown。验收复用 T05 J01–08/KF、ED06 PKG-01–14、ED07 EVO-01–14、PER-002/P06、CTX X03/X05、FR/P2/EP；不造新的验收编号。独立 oracle 覆盖跨用户目录/账号/反馈隔离、恶意制品与路径、首次安装无授权、401/429 与语义漂移分流、未确认反馈无隔离、精确预览变化/过期拒绝、确认后撤权、同源值跨流程、真实事件与修订并发、升级/解禁各崩溃窗口、未知发送、D2 失败回滚限制、V 离线、模型不可用正常业务继续。依原 #10/#11/#12/#13/#14 及相关候选的实际授权和依赖；未创建或修改任务。真实宿主身份/秘密库/隔离、真实企业目录版本与信任、独立测试、实际 UI 及性能待验证。

本轮 DD-08 Proposed，仅归档于现有软件架构研究入口。未运行代码、独立 Agent 或 Mermaid 渲染，未改领域契约、工程范围或源代码；未声称 T05/T06 Theory Complete。收敛审查见 §7。

### 7. DD-08 结构性复审与工程接缝收敛（Proposed，2026-12-09）

用户明确 GOV-003 后回归主线。基准 2d86e3aa403a77d75e8184240e7d0c466257dcbd；已读 GOV-001/002/003、AGENTS、DD-08 §1–6、T05/T06 现行状态、ED02/04/06、C01–08、FR 组合审查、#9/#10 当前 issue、main 的 src/sim04/rules.ts（ae1d2fccafe2df3f99e30ab26bb1df9ddb038bf8）、runtime.ts（bc5a267de532a6f926723ffa96f1e5d40b2066f9）。#9 已关闭且任务正文明确原 SIM04 范围 Accepted、PR #15 已合并；实际代码有 RuleBundle/Decision、两企业规则、materialize、Sim04Runtime 组合 AdapterRuntime 与授权分区，但不是可任意生成、独立发布的正式企业 SDK 全量实现。#10 已 in-progress，任务正文记录独立 Validator 交接与等待 Builder 冻结候选/FR05 盲测；PR #21 是草稿引用，不将其当 main 或通过验收。本轮不访问隐藏 oracle、不介入在途测试、不要求重做已验收 SIM04。#11–14 等 open 不等于获准启动；以各任务实际状态及依赖为准。

**GOV-003 结构对照**：在仅 Connected Perception 及其第一大版本结构接缝范围，比较万能单 Agent（简单入口但混合审查/实现/批准职责、难独立验证）、多个独立角色 Agent（可隔离但多上下文、执行与恢复复杂，独立验收不必要求第二模型）、确定性低代码工作流（可重复但未知平台语义适配不足）、自研通用 Harness（重复宿主机制）、DSH 原生 Agent+三个专项入口/共享知识+可信 owner（保留非确定性认知与确定性运行边界）。首选最后方案；独立验证依据信任隔离而非 Agent 数量；不以原三入口的投入决定结论。真实评估发现语义任务或宿主限制使该结构失效时按 GOV-003/SKL-001 复审。不是提前冻结软件或授权任务。

**接缝核对与补齐**：§2.1 的九个工具仅为 Agent-facing 候选，不能遗漏用户/维护者可信操作，也不需为每个操作注册模型 tool。工程入口采用一个轻量应用 facade 装配原 owner，不拥有第二状态机。下面是实际最小调用组织（私有 DTO/命名候选，接口语义仍由原 owner 维护）：

| 操作 | 可信入口和原 owner | 返回及禁止 |
| --- | --- | --- |
| 用户指定平台、工作区及目标 | 本地可信设置/DSH 已验证交互 → Integration 解析 current actor、scope、permissionRef、approvedTargetRef | 授权引用，未授权仅建议；普通聊天文本不构成许可 |
| 观察、文档、只读验证 | inspect_observe 对应 ED02 execute 的 import/observe/verify-read，分别使用获准 inputRef/actionId 及模式；verify-read 须原许可/readSafety | 脱敏证据、限制、receipt；不开放任意 URL/CDP 端点 |
| 候选 Profile 和问题 | Agent 经获准工作区提交精确候选引用；Controller 校验 ED02 claims/questions，问题展示经授权投影 | 稳定 questionRef/证据摘要/影响；候选不是核实 |
| 核实业务问题 | 可信 UI 或经验证的原生交互→ED02 askHuman/review 语义；明确主体、问题及证据/适用范围的当前 basis | reviewRef；拒绝/未知/过期保留；不能作为权限或制品批准 |
| build/start/submit | ED04 BuilderController + 固定模板/SDK、真实隔离 workspace、可信 runner | buildRef/attemptId/exact source tree 和 artifact digest，候选冻结后修改须新 attempt |
| validate/review | 独立验收方控制 runner/oracle、ED04 report 与审批；应用显示 exact report/artifact/能力和限制 | 可获准诊断与 reviewRef；无隐藏答案，无 model 自批 |
| install/authenticate/enable | ED06 Manager、T05 IdentityBindingService、Broker 分别执行，明确 actor 与当前权限 | 安装/个人认证/激活各自 receipt；首次 baseline 独立可观察 |
| status/resume/cancel | 原 ED02/04/06/07 owner checkpoint、DD01 receipt；可信用户操作或已批准 operation 内允许工具调用 | 当前状态和合法 next actions；恢复重新核验版本/许可，取消 fence 后拒绝迟到结果，不自动重放真实操作 |
| feedback/revision/correction | ED07 原 owner + C08 guard/correction、DD03 invalidation | 分类/影响/候选/实际修复 receipt，不能把升级当修复 |

可信应用 facade 只组合现有调用及投影，所有 mutation 由各 owner 执行；不增加通用编排引擎。实际实现需有可查询的 operationRef 与 ownerKind，必要时保存 session 关联，按当前主体/授权分区过滤。UI 可以显示统一进度但不得覆盖 owner 状态。命令输入含 operationRef、action/attempt、expected basis/版本、必要幂等键，trusted caller 由宿主提供，输出使用原 Result、owner checkpoint、receipt 和最小诊断；不把客户端提供的 actor/approval 当事实。对模型交付的证据/diagnostic 和本地 UI 预览分别按 DD02/DD07 校验目的地与授权，不能通过工作区引用绕过。宿主无法安全实现可信确认时保留本地明确交互/手工批准路径；无法隔离通用工具/生成代码时阻断对应能力，不以 Skill 代替隔离。

```mermaid
sequenceDiagram
 actor U as User
 participant H as Native entry / trusted application facade
 participant A as Agent + scoped Skills
 participant O as ED02 / ED04 / ED07 owners
 participant V as Independent validation domain
 participant M as ED06 / Runtime
 U->>H: Select target and grant scoped permission
 H->>O: Create authorized operation
 H-->>A: Safe operationRef and task
 A->>O: Allowed observation / candidate / build
 O-->>H: Questions and checkpoint (authorized projection)
 U->>H: Verify exact question and evidence
 H->>O: Trusted reviewRef / resume
 O-->>A: Current allowed actions
 A->>O: Freeze exact candidate
 O->>V: Validate exact artifact
 V-->>O: Independent report
 O-->>H: Authorized review preview
 U->>H: Explicit authorized decision
 H->>M: Install then authenticate then enable
 M-->>H: Baseline / coverage / receipt
 Note over H,O: Resume or cancel via owner, not conversation text
```

图描述责任和时序，不新增跨域 wire 或状态权威。语义核实、制品批准、个人认证及启用分别发生；在原任务许可内可合并界面而非合并权限。失败出口沿 §2–6：关键证据不足 partial/blocked；构建失败新 attempt；独立验证失败保留安全诊断；批准过期/撤权拒绝；安装/升级中断按 journal；已核实错误持续隔离直到独立修复证据+CAS。日常运行不依赖 Agent/Skill。

**静态收敛及交接判断（非 T05/T06 正式 T-DoD）**：TD01 范围、TD02 责任、TD03 调用组织、TD04 失败/恢复、TD05 贯穿例、TD06 既有独立验收、TD07 结构选择、TD08 文档与任务入口均有候选设计证据；尚待用户审阅当前软件结构、DD09 实际交互/查询/订阅的接缝、跨 DD01–09 统一验收与独立接手复核。特别将 #10 已在途的盲测作为工程证据输入，不能因新增设计任意更改其已冻结 oracle、任务范围或验收标准；如后续证据显示新结构必要，按授权 ADR/后续任务处理。生产 SDK 提取、正式模板/runner、真实 DSH 能力和安全隔离、实际企业目录/认证/权限及性能仍未实证，分别依 #10–14 和已批准的宿主/企业验证安排；未复验 #9 CI、未测试任何代码、独立 Agent 或 Mermaid 渲染。当前 DD08 设计候选已形成闭合路径，仍为 Proposed / 静态审查，T05/T06 正式 Open，不宣称 Theory Complete 或 Task Ready。后续主线为 DD09 Experience & Workbench Integration，严格遵冻结 Atlas 4.5.6、DD04/06/07/08 的可信投影与交互边界；其后才做统一跨域验收及正式理论退出审查。无新增任务、代码或实施授权。



### Phase II-B 独立审计收敛（2026-12-09）

基准 40f9afe7d388191fe7b47c44599b660c87e6d7d6。用户在 IE-A01–07 整体方向确认请求后回复“继续”，按继续推进方向记录；具体新增接口、技术选型及工程授权不视为批准。原 ED02–07、C08、FR/P2/EP 不变。本节为目标架构细化与联合审查入口，不宣告 Theory Complete。

| 决策 | 目标方向 |
| --- | --- |
| IE-A01 | 企业知识逻辑独立，物理复用版本化企业工程；不建设第二知识权威、通用记忆或知识数据库 |
| IE-A02 | 能力驱动、证据缺口驱动；复用优先，Agent 提议、可信 Controller 执行，预算及证据闭合决定退出 |
| IE-A03 | 操作授权、业务核实、独立验证、发布批准分离；集中审查按精确 claim/digest/applicability/authority 逐项核实，未知不强制确认 |
| IE-A04 | 企业一次建设、成员独立安装及个人授权；复用 Git/registry/离线渠道，轻量目录而非中心服务 |
| IE-A05 | 不可变制品及精确依赖；安装、实例、授权、运行状态独立；升级新 generation，回滚不回滚业务事实 |
| IE-A06 | 反馈分流、确定性异常发现、lineage 影响分析、最小修订及独立回放；有限证据保留 |
| IE-A07 | 可信内核纠偏，修正不伪装真实事件；发布不等于修复，按实际授权范围及 ClosureEvidence 关闭 |

沿用本节原有详细时序、Skill、工具、工程样例及 ED02/03/04/06/07 权威契约。AcquisitionPlanner 与批量 ReviewView 仅为应用层派生视图候选，不新增持久权威或公开协议。缺口按 capability/claim、证据类型、阻塞范围及获准动作派生；重复无新增证据、预算耗尽、撤权、无可靠读取路径时停止或部分交接。批量确认逐项检查审查资格、精确候选摘要、证据访问、适用范围与冲突；旧确认不可批准新候选。模型差异只影响效率，不降低验证门槛。

```mermaid
flowchart TD
 U[Approved capability goal] --> P[Inspector / evidence gaps]
 K[Approved reusable knowledge] --> P
 P --> E[Scoped observation / evidence]
 E --> Q[Technical verification / semantic review]
 Q -->|unresolved| P
 Q --> B[Builder / exact candidate]
 B --> V[Independent Validator]
 V -->|failure| P
 V --> A[Authorized release approval]
 A --> I[Catalog / install / personal authorization]
 I --> R[DD05 Runtime]
 R --> D[Shared Kernel]
 D --> X[Context / Perception / Workbench]
 X --> F[ED07 Feedback routing]
 R --> F
 F -->|knowledge issue| M[Impact / minimal revision]
 M --> B
 F -->|runtime or personal issue| O[Existing responsible owner]
 D --> C[Actual correction verification]
 C --> F
```

反例与验收：同 status 不同流程不得共用错误解释；未知日期不得解释为排期；部分覆盖不得推导删除；批量审查不得覆盖未解决项；普通成员不得批准全局知识；候选变更须重新核实；撤权拒绝迟到结果；升级不得恢复旧业务事实；旧规则错误隔离后按 C08 纠偏；无合法历史证据则重读或 unknown；离线未升级成员不得宣称已修复。复用 INS01–12、GEN、PKG、EVO01–14、KF 及原发布门禁，不新建验收体系。无中心服务时离线即时撤销不可保证，信任有效期及已知撤销阻断按 ED06；具体期限和机制待实证。

T-DoD 静态审查：TD01/04/05/06 具备设计证据（本节原样例、时序及上述反例、ED 验收）；TD02/03 Open：DD10 联合核对 lineage/依赖索引、纠偏与真实事件并发、授权 fence、应用视图及 owner 接口；TD07 Open：实际 DSH Skill/tool/caller、浏览器/凭据、Windows R3 隔离及模型对照评估，未验证能力不得 Ready；TD08 Open：联合交接、完整性与独立接手验证。保留 #10 独立盲测、#11–14 暂缓状态及既有任务授权；不新建任务。未执行真实宿主、企业、代码、独立 Agent 或 Mermaid 渲染测试。后续 DD04/DD06 可并行独立审查，不代表本专项正式退出。

## 22. DD-09 Experience & Workbench Integration 软件详细设计（Proposed，2026-12-09）

用户要求回归主线继续，基准 873e72d5cee48c0c8886e36a8020effbcf2836a3；读取 GOV-001/002/003、§4/9/12/13/17/21、原 [Atlas 设计语言](../../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md) blob 9e3a8c1325155f2f00771f0ef210b656c7cf3038 与 [P2](../../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md) blob 9974817fc922441aaa4ade9b7dec65e9b0e8a017、FR 及实际 main tree/package.json。当前生产代码为 src/sim03、src/sim04 和对应测试，无 packages/presentation、React app 或正式 DSH plugin，不能将原型当已工程化前端。此轮深化前端总体结构与数据交接，TD-01/02/03/04/05/06/07 部分证据；不修改冻结交互、领域语义、rc.2、FR/P2/EP 或授权。需求工作台为首切片；后续任务工作台、系统专属业务空间、完整 L2–4、Action UI 只验证结构接缝，不提前建设。


### 0. Phase II DD-09 独立审计接手（2026-12-09；Review-ready / 联合退出 Open）

Phase III 启动基准 `3772de15a5a07a02728c3467e6153f81332f502c`。用户明确确认的产品原则由 [PRODUCT-ROADMAP](../PRODUCT-ROADMAP.md#atlas-产品体验基线的替代原则accepted2026-12-09) 唯一维护，P2 等价验收候选由 [FR](../FIRST-RELEASE-GATES.md) 维护。下文旧 DD09.1–5 的固定像素、原型手势阈值、动画周期、DOM 日常 renderer/双 Canvas 过渡、小步等价迁移等仅作为历史实现参考；在该产品决定下不再构成排斥其他等价或更强方案的理由。原件、原图、业务语义、授权、安全、可访问性、必要观察能力及原 P2 ID 保留。旧下文中与现行原则冲突的强制实现解释被替代。下表根据用户提供的 DD09 R1–R6 收敛候选补归档；不是对未检索到的全部前序图表/轮次细节的完整性声明。

| 接缝 | 独立审计收敛候选（Proposed，不自动批准） |
| --- | --- |
| 产品观察内核 | 共享观察内核 + 专业业务空间 + 混合图形能力 + DSH 原生装配。业务关系与观察路径分离，时间精度与业务层级分离，稳定焦点/定位/返回与空间连续性保留；语义缩放不能把真实业务日期或权限改写为显示坐标。 |
| 数据与视觉 | DD04 授权事实/关系及 DD06 资格/观察投影经合法组合进入客户端；重要性、风险、seen/receipt 与视觉表现分离。画面不推断企业业务完成、不维护第二事实或权限权威。保留 DD09.1–5 的基准、取消、恢复与安全边界。 |
| 软件组织 | React 负责应用、装配、表单、可访问 DOM、低频业务视图；独立 TypeScript 承担观察路径、时间坐标、镜头、手势仲裁、布局与局部失效。Atlas 时间轴专有逻辑不进入共享观察逻辑，专业空间不依赖 Atlas 私有 renderer；不提前建设通用图形平台、多 renderer 框架或宿主复制品。 |
| 图形选型 | DOM/SVG/Motion 与 PixiJS 为 Atlas 主 renderer 的平等候选，Canvas 2D 为轻量对照；Three.js/R3F、deck.gl 保留未来专业空间候选，不预装入当前生产骨架。WebGPU、Worker、OffscreenCanvas 按真实瓶颈、兼容与资源证据引入。原型 DOM/双 Canvas 不预设最终选择；各候选仍需免费开源、版本固定、源码及许可证审查。 |
| 工程并行 | Atlas 可在统一共享契约和合成授权 view fixture 基础上与内核并行推进，不能等待全后端；合流以正式 Context/Perception 端口、合法 locator/receipt、基准/撤权和真实宿主验证为条件。不得用模拟 provider 替代最终真实消费验证。 |
| 验收与退出 | 原 P2 逐 ID 等价或增强；真实宿主、Agent 持续输出、长时运行及输入设备、访问安全、可访问性、异常恢复均覆盖。DD09 Review-ready；TD02/03/06/07/08 联合契约、实证分支、等价验收及交接仍 Open，不宣称 Theory Complete。 |

```mermaid
flowchart TD
  C[DD04 Authorized context] --> V[Authorized view composition]
  P[DD06 Committed perception] --> V
  A[DD02 Authorization / fence] --> V
  V --> O[Shared observation state: path / focus / locator]
  O --> AT[Atlas time / camera / gesture / layout]
  O --> SP[Independent professional business spaces]
  AT --> RL[Render Lab: DOM SVG Motion or PixiJS]
  RL --> UI[React application / accessible UI]
  SP --> UI
  HB[DD07 native DSH host bridge] --> UI
  UI --> CMD[Trusted owner commands / receipts]
  CMD --> V
  A -. invalidate and clear .-> O
  A -. invalidate and clear .-> UI
```

图是候选数据/控制关系，不是源码 import DAG，不新增 runtime 服务；Render Lab 是选择阶段，不是生产必经组件。

**Render Lab 候选执行设计（H5 的有界实证，不创建工程任务）**：共同输入为同一获准 synthetic view（含原 P2 fixture、500/498、复杂系统/活动、改期、并行阶段、聚合/人员/文档、乱序和撤权）；同一操作脚本覆盖时间缩放/层级进出/反向、搜索、Inspector、主题/窄屏/键盘、原位提示和动态数据。比较真实帧与交互延迟、P50/P95、长任务、CPU/内存/GPU（可测时）、布局及绘制失效范围、挂载卸载资源释放、实际 DSH 持续 Agent 输出下响应与长时稳定性。记录环境/构建/依赖版本、原始 trace 和人机体验对照；无真实宿主结果只能证明开发候选。对所有候选先以正确性、授权清除、可访问/可操作性及必要体验覆盖为硬门，再比较性能、工程维护和宿主兼容。若 DOM 路径达目标且总成本更低可选 DOM；若 PixiJS 在共同负载下有实质收益且可访问 DOM/文本/焦点/定位接缝可证则选混合图形路径；均失败则诊断瓶颈、回到目标架构比较，而非降级产品。选择依据、阈值及等价 P2 变更经独立证据和必要用户确认后才成为现行方案。无多 renderer 通用层预建要求。

### 1. GOV-003 结构对照与目标结构

比较 Atlas 为中心向外扩展（容易让专业模块依赖时间轴及私有状态）、多个独立前端（查询/导航/状态重复与宿主割裂）、通用低代码页面引擎（牺牲专业交互且配置/组件安全复杂）、共享体验内核+独立业务空间+DSH 原生装配。第四种为首选：不是新增通用 UI 平台，而是在 §13 已确认 presentation/dsh-plugin 物理边界内，纵向组织各 surface/feature，提取实际共享的授权视图、业务 locator、观察状态、设计语言及生命周期；Atlas Engine 保持纯 TS 领域特定软件，不成为所有模块的基类。核心数据/业务推导仍在 worknerve；专业页面独立决定布局但复用授权上下文。没有强制所有界面订阅全部数据、共享一个巨大 store、使用 Atlas layout 或自建宿主路由/会话；按实际需求逐步注册。未来新模块需重新审视结构而非机械追加 feature。

**源码实证（静态）**：既有 §9 固定 D3/MapLibre/XYFlow/TanStack Virtual 源码继续作为手势、坐标、虚拟化参考。此次实读 DSH [client module](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/index.ts) blob dce6334ded25201c3f6a7bbcf5f20cff2608ec67，dsh.client dual-face、./client export、artifact revision；[ui-slots](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-slots/src/client/index.ts) blob 74ad0c31dfddf82cd81f52050feccb4bb939c3d5，typed SlotMap / single/list/keyed/chain/hoc / root/session scope；[renderer](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-slots/src/client/renderer.ts) blob caae9de6a964a81d1b485b42987d9891d15d586b，React-free HostObservable getSnapshot/subscribe 与 renderer contract；[conversation definition registry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/conversation/definition-registry.ts) blob c51722ce0be0904bb4a8d1e804c812c2f2134a35、[view registry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/conversation/view-registry.ts) blob 1abf07a5e3d10b82869dd8f2f2d827be1453fad1：owner effect、可撤销注册、重复 target 拒绝；ui-slots package MIT，源码快照 0.2.3-alpha.4 devDependency react ^19.3.1 不等于实际安装宿主 peer 要求。DSH Desktop 的 desktopWorkbenches 仅 §4 固定参考版本实证来源，不假定普通 Web 同样支持。复用现有 native client module/slots/renderer/gateway 与 observable，不重建第二路由/聊天 UI 或强制 iframe；真实入口、框架 singleton、CSS scope、可信身份及 node 数据保留需支持版本测试。未实际安装运行上游或引入依赖。

```mermaid
flowchart TD
 subgraph H[DSH native shell]
  S[Client module / slots / conversation views]
  G[Host gateway / trusted backend]
 end
 subgraph P[presentation]
  F[Surface composition: typed registered components]
  A[Atlas requirement observation space]
  C[Session context cards / locators]
  E[Integration / configuration / knowledge review]
  T[Task or professional spaces - later]
  X[Shared experience: observation / locator / tokens / controls]
  L[Atlas-specific TS camera / gestures / layout / viewport]
  V[Authorized view client: scoped external stores]
  F --> A
  F --> C
  F --> E
  F -.future seam.-> T
  A --> L
  A --> X
  C --> X
  E --> X
  T --> X
  X --> V
  A --> V
  C --> V
  E --> V
 end
 S --> F
 V <-->|typed view / command / receipt| G
 G <--> W[WorkNerve capabilities / authorized use cases]
 W --> CT[DD04 Context / DD06 Perception]
 W --> BI[DD07 Binding]
 W --> IN[DD08 Integration / Evolution]
```

运行职责图，源码 DAG 按 §13：presentation→contracts；dsh-plugin client→presentation/contracts/actual host client; dsh-plugin backend→worknerve facade/contracts/actual host server；presentation 不 import backend、企业 SDK 执行器、SQLite 或 DSH 内部实现。首选 React 组件与 host renderer，纯 TS observation/atlas-engine；DOM/CSS/SVG、external store/useSyncExternalStore + selectors、local hooks；虚拟化与 D3 纯变换按 §9 实证，暂不锁定额外全局状态库。无需另建 npm 包或空目录；复用 §9/13 的候选布局，feature vertical 内聚，实际共享才提取。

```text
packages/presentation/src/
  experience/
    client-view/         # authorized query, subscription, store, commands
    observation/         # navigation, focus, locator, history, safe restore
    ui/                  # Atlas design tokens, accessible shared primitives
  features/
    workbench/           # requirement projection + Atlas presentation
      atlas-engine/      # pure time-scale, camera, gestures, layout, viewport
      components/        # index, timeline, inspector, overlays
    integration/         # local setup, exact review, diagnostics
    perception/          # personal preferences/preview, observation receipt
    binding/             # session target/locator, authorized context view
  composition/           # approved surface contributions (not host API)
packages/dsh-plugin/src/client/
  entry.ts               # native registration + owner disposer
  gateway-transport.ts   # actual host adapter, no authority
  surfaces/              # actual supported slots/routes/session view adapters
```

文件名可逆示例；首次只实现获准工作台与必要接入/配置/交互接缝；后续按范围增模块。不在每个 feature 复制 client store、设计 tokens、业务计算或后台 subscription。

### 2. 前端状态、数据订阅与可信交互的实际结构

明确四类状态：①后台权威事实/业务规则/当前资格（DD01–08，禁止前端自算完成、风险、授权、偏好有效性）；②客户端当前获准视图的只读副本（每查询/主体/目的地/范围与 basis 的有界 store，非全局业务 DB）；③本地观察参数（scope、时间镜头、筛选、选择、返回栈、Inspector 展开/滚动、安全恢复参数）；④组件临时状态（hover、gesture、frame、animation、form draft、measurement）。只有明确查看 receipt、用户确认规则、绑定或安装等动作经可信命令改变对应 owner；观察状态与事实隔离。共享设计语言不要求共享所有状态。禁止 localStorage/会话历史持久化未获准业务 payload、证据/身份/秘密；稳定 ref 自身也需保留授权，重开重新解析。

**实际只读视图入口**（复用 DD04/06 及 C08 的已有私有授权 DTO/Result，以下为客户端适配示意非新协议/ABI）：

```ts
interface ViewStore<T> {
  getSnapshot(): Readonly<ClientViewState<T>>;
  subscribe(listener: () => void): () => void;
}
interface ViewClient {
  open<T>(request: ViewRequest<T>, signal: AbortSignal): Promise<Result<ViewHandle<T>>>;
  // actual transport is injected; caller and scope are resolved on trusted server
}
interface ViewHandle<T> {
  store: ViewStore<T>;
  dispose(): void;
}
type ClientViewState<T> =
  | {kind:"loading"}
  | {kind:"ready"; view:T; basis:ViewBasis; quality:ViewQuality}
  | {kind:"stale"; view:T; basis:ViewBasis; quality:ViewQuality}
  | {kind:"unavailable"; reason:SafeReason};
```

ViewRequest/ViewBasis/ViewQuality 是 DD04/06 现行已授权 view 的客户端映射；不另造 Canonical Schema。open 采用 snapshot+subscription 无 lost wake 的 DD04 合法契约；若实际宿主不能证明可靠 push，使用失效通知+重取一致授权 Snapshot，或获准有界轮询；不假装支持完整 delta。查询 key 至少包含实际授权会话/主体代次、workspace/scope、查询 fingerprint、purpose/destination、兼容/语义版本；基准 epoch/revision 等由可信服务提供，缓存命中不能放宽权限。相同授权条件的活跃消费者可引用计数复用同一 view subscription；跨 session/purpose/model/user 不默认合并。以 useSyncExternalStore 的稳定 snapshot reference + selector 或分区子 store，只有受影响的已授权 row/inspector/awareness slice 通知；跨行关联或同事务结构更新须原子发布同一 view，不逐条露出中间状态；客户端不得依据全局 journal 自行推导正式业务或聚合资格。subscribe 仅表示渲染监听，不等同 PER seen receipt。初次 baseline/重连无历史动效；仅可信 occurrence/eligibility 触发实时原位变化，客户端视觉聚合不改变事实和事件 ID。

```mermaid
sequenceDiagram
 participant U as Surface / view store
 participant G as Host adapter
 participant C as Context / Perception
 participant R as Reactive / committed view
 U->>G: Open typed scope view
 G->>C: Resolve caller / destination / scope
 C->>R: Register dependency + consistent baseline
 R-->>C: Authorized view at basis B
 C-->>U: Snapshot B + subscription
 R-->>C: Committed changed authorized view
 C-->>U: Delta B to B1 or invalidation
 U->>U: Validate basis; atomic store publish; affected selectors
 alt gap / late generation / overflow
 U->>U: Stop stale live updates
 U->>G: Fresh authorized baseline
 else known revoke / invalid permission
 C-->>U: Invalidate authorized view
 U->>U: Clear affected view, index, selection, in-flight render
 end
```

客户端每次 open 使用独立 local request generation 与 AbortController；旧查询、旧 scope、旧连接返回即使 revision 更高也不能替换当前视图；可信 epoch/guard/fence 与前端 token 分开，token 不是授权。validate schema/key/basis；乱序、缺口、重复冲突时保守 invalidate/resnapshot，duplicate exact 不重新播放动效。断线不得将数据缺失当删除；仅在仍有可证当前许可及允许时效策略时显示明确 stale，否则清空/unknown；已知撤权立即清除所有受控派生视图/索引/浮层/定位、取消交付，不能承诺召回已送达浏览器或外部历史。订阅回收、重连、跨界面重复消费遵 DD04/07，卸载释放监听/rAF/timer/worker/请求及本地临时状态，不停止独立后台 runtime。不能以连接丢失作为继续授权缓存的依据。前端安全不能替代后台发送前的可信 guard。

**真实业务调用例（FR 合成 R-101）：** 需求改期 12-18→12-20 经 C08 commit→DD03 受影响依赖→DD06 计算当前下一节点、事件资格、角色相关性→DD04 可信授权 view revision 更新→client-view 原子替换受影响 row/locator/event slice→Atlas 保持选中/镜头、在真实改期发生时间呈现信号、详情另定位新计划日期。500 行情况下不因事件重建所有 DOM；同一 event 在根/阶段/会话呈现仍一个 occurrence；用户明确查看经 PER command 返回 receipt 后更新 seen 而非直接消除风险。无授权或知识 guard 时不显示错误旧状态；正常状态提交、视图改变与动画帧独立。任何任务或部署完成不从 UI 推导企业需求完成。冻结 Atlas 4.5.6 的固定索引、独立时间缩放/跨层手势、抽屉、原位信号、人员/文档/聚合与 P2 不变；默认关闭/动画被系统 reduced motion 或明确设置禁用时按原允许行为，不因测试默认值错误丢失正常动效。

### 3. 本轮验收设计与下轮边界

沿现有 FR-01/08/09/10/13、P2 D/T/N/A/I/P/Q、PER-006/CTX、C08，无新 release gate。独立测试：①相同事务跨行更新不暴露半状态；②A scope 请求延迟、用户已切 B，A 返回不覆盖；③同一 event 两 surface 共享稳定业务身份，打开不自动 seen，明确查看 receipt 后同一合法观察状态更新；④撤权/guard/断连/慢消费、旧 epoch 与增量 gap、重取 baseline，未验证 stale 禁止；⑤500 行、深层、稳定镜头/选择与仅受影响渲染，真实动效/手势、内存、长任务和卸载回归遵 P2；⑥专业 module 不 import Atlas 私有代码即可消费 Context/Perception，卸载不影响独立后台/其他模块；⑦无 native slot/可信 UI-only 路径时允许获准独立开发 harness 或安全 locator/本地专业入口降级，不把开发 harness 当宿主验收。纯函数/状态测试可用现有 Node test；组件/真实浏览器依实际宿主选 Vitest/Playwright 等开源可审计候选，保留原独立 oracle，未新增依赖。未执行代码、真实 DSH/Windows、UI 渲染或 Mermaid、独立 Agent；具体 slot 注册/API、可信确认、传输及实际 React peer 仍需支持版本实证，不能把本文接口当可运行 ABI。

后续 DD-09 在同一章节继续深化：Atlas 具体布局与手势执行/动画生命周期、真实组件组织与数据投影；跨业务空间 locator 和会话原生交互；企业接入/语义核实/个人策略的预览确认、诊断与恢复的实际入口；最后原 P2/FR 与 DD01–09 联合工程交接。当前只是 DD-09 首轮候选，未改 T05/T06 正式状态或工程任务，不重开已结束专项。


### 4. DD-09.2 Atlas Engine：统一场景、坐标、手势与局部渲染（Proposed，2026-12-09）

基准 3d7f662010924105c98785b2b4a77af349c53f35；依 GOV-002/003、§9、DD-09 §1–3、PER-006、DD04/06，重新实读冻结 [Atlas 4.5.6 HTML](../../baseline/DSH-Handoff-4.5.6/baseline/DSH-Workbench-Scope-Atlas-4.5.6.html) blob ffc96857b864ffd35d3877d3e2e3f3659e182537，重点 L519–529、L616–686、L699–770、L874/929–935、L1026–1049、L1069–1104、L1110–1136 与 CSS L363–405；设计语言 §4–7 及 P2 原矩阵。§9 的 D3/MapLibre/XYFlow/TanStack Virtual 固定源码参考不重复引入依赖。当前是静态源码和软件设计，未运行原型、宿主或生产代码。

#### 4.1 目标结构与渲染分工

GOV-003 比较纯组件驱动（布局/高频交互及副作用耦合）、全 Canvas/WebGL（大量命中、文本、焦点、表单、辅助技术和专业浮层需自建）、通用地图/Gantt 引擎（地理或任务管理语义不匹配冻结递归观察空间）、纯 TS 观察引擎+混合 renderer。选最后者，依据业务连续性、交互可访问性与独立验证，而非最小 diff。原型日常以 DOM/CSS 呈现，L645–678 已采用两个临时 Canvas 表达镜头过渡；§9 的 DOM/CSS/SVG 优先需明确为**日常交互 renderer**，不应去掉镜头 Canvas。正式设计改为同一授权 Scene/RenderPlan 供 DOM/CSS/SVG 与 Canvas 过渡 renderer 消费；避免从 DOM 抓取业务数据/全量截图作为真值、两套几何及布局。不是引入通用图形引擎或命令式重写全部 UI。Canvas 仅装饰且 aria-hidden/inert、pointer-events:none，过渡结束恢复正常可操作 DOM；失效立即清除。后续只有实测日常绘制瓶颈才考虑静态网格等进一步混合，不提前 WebGL/OffscreenCanvas。

```mermaid
flowchart TD
 V[Authorized View / current basis] --> P[Requirement projection]
 O[Observation state / scope / focus] --> P
 P --> T[TimeScale / row geometry / layout]
 I[DOM input / measured hit context] --> G[Pure gesture arbiter]
 G --> K[Camera / observation intent]
 K --> T
 T --> S[Immutable scene / render plan]
 S --> W[Virtual viewport / hit refs]
 W --> D[Interactive DOM CSS SVG renderer]
 S --> C[Temporary dual scene Canvas renderer]
 A[Trusted attention / receipt] --> S
 F[Frame scheduler / lifecycle] --> D
 F --> C
 D -->|explicit inspect / locate / seen command| O
 O -->|authorized query or command| V
```

源码模块沿 §22 §1 feature/workbench/atlas-engine，内部 time-scale（坐标、bounds、tick hysteresis）、camera（纯 transform/transition）、gestures（归一/仲裁）、layout（row、track、collision、aggregation）、viewport（window/anchor）、scene（不可变绘制语义、视觉 key）；browser adapters（DOM measurement、ResizeObserver、input/rAF、Canvas painter）与 React components 负责副作用；共享 experience/observation 管稳定 scope、selection/history/locator，不依赖 Atlas Engine。纯核心无 DOM/React/DSH/网络/时间全局依赖；注入 Clock/measure metrics，测试可固定。不是每个子目录都必须独立 package。

#### 4.2 坐标系统与场景契约

三个坐标独立：业务时间（来自授权 TimeFact 与 calendar/timezone/精度）、连续显示时间坐标 u（纯单调显示域）、物理视口像素（CSS px，设备像素仅 Canvas backing store 使用）。日期只按已确认业务日历表达；date-only 用显示日单元中心，原型 .5 日偏移是视觉约定，不是实际中午发生；瞬时/小时精度按已证时区转换，未知/无日期不强制映射为 0/今天；DST 等真实时区边界保持可证含义，刻度允许实际一天非固定 24h；超出已知可表达范围使用限制/无日期详情。不可逆混合精度不宣称恢复原始业务时间；fromWorld 返回 display coordinate 用于指针锚、刻度与浏览，绝不反写业务日期。

```ts
interface AtlasTransform {
  origin: DisplayTime; pxPerUnit: number;
  scrollX: number; scrollY: number;
  plotWidth: number; bodyHeight: number;
}
interface VisualMark {
  key: VisualKey; rowRef: StableRowRef; targetRef: AuthorizedTargetRef;
  anchor: DisplayTime; intervalEnd?: DisplayTime;
  kind: VisualKind; label: string; tone: VisualTone;
  observationRefs: readonly ObservationRef[];
  // Actual attention/semantic fields from authorized projection, not derived from color.
}
interface ScenePlan {
  basis: ViewBasis; scopeRef: ScopeRef; geometryRevision: string;
  rows: readonly RowLayout[]; marks: readonly MarkLayout[];
  groups: readonly VisualGroup[]; visibleWindow: VirtualRange;
}
```
私有 UI 类型候选，非 rc.2 结构；ViewBasis/AuthorizedTargetRef/ObservationRef 复用已有可信投影，只取必要字段。VisualKey 按 scope/row/representation/target/occurrence 稳定编码；同一业务对象在两空间可不同 visual key 但保留相同业务引用。VisualGroup 记录全量获准 member visual refs、各真实 anchor、代表 label/tone、额外数量与 label rect；group key 不是真实事件，不用数组 index 代替成员身份。ScenePlan 可按行/区段结构共享，只存当前合法范围，不要求每次 materialize 全量，Canvas 只接受过渡所需受限场景。

统一变换：画布局部 x=(u-origin)*s-scrollX，逆 u=origin+(scrollX+x)/s；x 已扣固定左索引和 viewport 左缘。指针缩放先算 u，再计算新 scrollX=(u-originNew)*sNew-x，最后按真实时间域/plotWidth 钳制。只在钳制不可避免时失去锚点。例：origin=0，s=60px/day，scrollX=300，指针 x=120，则 u=7；放大至90，新 scrollX=510，7*90-510=120。真实业务 date-only 由转换层先加显示半日偏移，不能重复加。纵轴 y=prefixHeight(row)-scrollY，固定 header 单独处理；左右索引共用同一 scrollY 和 row plan，禁止两套虚拟列表自己估算。保留默认 today 约54%、初始尺度公式、根行120/96、左316、详情410等基线（实际视口和设置适用）；范围按真实已知时间，缺数据使用明确空态而非虚假日期。日期标尺日/周/月/小时及滞回沿原设计语言和原型，原型 minScale=plotRoom/span，maxScale=max(minScale, root124/deep960) 是基线证据而非跨环境新业务约束；不能用图表默认 fit 全量覆盖。Inspector 打开只变化 plotWidth/必要最小平移，尺度不变；窄屏覆盖式。

#### 4.3 手势仲裁与镜头事务

```ts
type GestureMode = "idle"|"native"|"pan"|"timeZoom"|"armedEnter"|"armedBack"|"camera"|"consumed";
interface InputSample {
  sequenceRef: string; timestamp: number;
  dx: number; dy: number; ctrl: boolean; shift: boolean;
  hit: HitContext; scopeGeneration: string;
}
interface GestureResult {
  state: GestureState;
  preventDefault: boolean;
  intent?: NavigationIntent;
}
```
DOM adapter 归一 deltaMode（原型 line=16、page=max(120,viewport*.8)），保留真实 modifier/方向/输入时钟和命中区域，不以 delta 猜硬件类型；ctrl+wheel 是 pinch 候选，需实际 Windows 触控板验证。按原 wheelRoute/规范：普通画布纵/横滚动 native/pan，标尺 timeZoom，Shift 横向，局部可进入入口向上累计，深层观察周期/面包屑向下累计返回；普通节点/人物/文档/浮层控件不触发进入或普通返回；深层明确 pinch 可返回，入口 pinch 可进入；实际 native scroll 不 preventDefault。锁定连续输入来源、方向、目标与当前 scope generation；意图改变/目标离开/失效/卸载取消；明确排除普通滚动到底。局部入口容错12px/7px、标签最大152px，wheel idle225/release125、enter68、back44/pinch32、pinch gain3.5、至少两次输入，镜头逆向34（原型累积截断，不能解释成物理距离）；保持原始行为与原测试，不调参求过测。惯性尾部 consumed，reverse 仅符合冻结的反向 pinch，普通滚轮不反转镜头或多层跳转。输入合并仅针对可累积位移，不能丢方向/命中/双输入计数或取消事件。

```mermaid
stateDiagram-v2
 [*] --> Idle
 Idle --> Native: ordinary scroll / blocked UI
 Idle --> TimeZoom: ruler or legal zoom
 Idle --> Armed: eligible entry or return band
 Armed --> Consumed: target changed / invalid
 Armed --> Preparing: two inputs and threshold
 Preparing --> Camera: authorized target scene ready
 Preparing --> Idle: refused / cancelled / superseded
 Camera --> Camera: admitted reverse pinch
 Camera --> Settled: forward progress reaches 1
 Camera --> Restored: reverse progress reaches 0
 Camera --> Idle: revoke / guard / dispose
 Settled --> Consumed
 Restored --> Consumed
 Consumed --> Idle: gesture released
 Native --> Idle: released
 TimeZoom --> Idle: released
```

镜头是 UI transition，不是正式业务事务；但必须保证观察路径、栈、选中及 Scene 切换的一致性。原型 L665–678 capture old→commit target→capture new→双 Canvas→若反向 rollback 原 view/history/cache；正式实现可保留可逆暂态，但建议 prepare 两份合法 scene 与目标观察参数，token 绑定 scope generation、当前可读授权 basis、from/to、theme/geometry version；完成后一次提交观察路径/返回栈，反向到0恢复合法 from，不把中途 target 持久化为正式导航。若宿主必须先 mount target 测量，则 staged DOM inert/不对外发布、不提交历史，取消必须回收。缺授权或关键数据不开始镜头；等待时保留合法当前界面、取消可用。共享同一真实时间 anchor a，两个场景在 progress p 使用同一 transform：s(p)=s0*(s1/s0)^ease(p)，xAnchor(p)=x0+(x1-x0)*ease(p)，所有 markX=xAnchor+(u-a)*s；按原300ms、双场景揭示与垂直聚焦（原型 t=.18 后 reveal、.50 toolbar cut）复现，easing/视觉曲线以冻结源码/真实对照为准。改变 playDirection 连续逆行，不重启或跳帧位置；减少动效直接安全提交最终状态。Canvas 绘制受 viewport 限制，DPR cap2 为原型参考，不常驻两块全业务画布。正常数据变化不冻结后台：镜头中的视觉场景可短暂固定，仅在仍授权/guard 有效时；有新合法 basis 时最终 commit 前重新解析目标与布局，受影响选择/行失效安全降级；已知撤权/已核实知识错误立即撤下两场景及 DOM 派生内容，不能等待300ms动画结束。尺寸/主题变更优先中断或以新一致 geometry 重建，不能旧 Canvas 覆盖新宿主。保存/反转时重验当前合法路径，不能恢复旧事实快照。只持久化已 settle 的安全观察参数。

#### 4.4 事件布局、聚合与虚拟窗口

业务投影传入真实日期锚、阶段/计划/实际/事件类别、重要性、seen/attention、稳定引用、合法 locator；布局不从时间或颜色重新推导风险、阶段完成、资格或相关性。Track 分为主正式阶段/状态与次级事实轨迹，行高保持基线；并行、整改、回滚用已获准独立阶段实例，不强行六阶段。Label placement 与 anchor 分开：测量当前字体/主题/density 的标签宽度，得到受限 rect，按已批准重要性/未查看/时间及稳定 key 组织碰撞组；参考原型 inlineLayout 相邻重叠合并后重新计算代表 label/宽度、检查上一个组，避免单次扫描遗漏传递碰撞；组中心/标签位置仅视觉坐标，每个真实 anchor 保留。+N=额外成员数（总数-1），不是未读/风险数。主线节点、计划与实际、文档版本和活动用各自冻结呈现，不把所有 mark 合并成单一规则；视觉聚合的具体代表选择以原型/P2 为准，数据不完整时不得宣称全量计数。单独排序/索引完整合法集合，用于搜索、计数、聚合成员、视野外提示和定位；窗口不能成为唯一数据来源。展开聚合按真实成员引用请求或读取合法完整列表，支持分页/搜索、焦点恢复；当前 viewport/theme 不同可以重新聚合，不能修改 occurrence ID 或生成事件。

纵向固定行高可用 O(1) prefix window：first=max(0,floor(scrollY/h)-overscanBefore)，last=min(n,ceil((scrollY+bodyHeight)/h)+overscanAfter)（end exclusive）；实际 bodyHeight 不含固定表头。原型根层 n<=30 全挂载、前8后10 overscan、近边缘再换窗，是可比较基线而非强制沿用未验证阈值；深层统一窗口机制，若实际变高需求则用有界测量/前缀和并锚定。用一个虚拟行窗口驱动索引和主画布；目标行未 mount，先按授权稳定 rowRef 解析 index→滚动定位→挂载→焦点/详情；筛选/插入/改期时以 rowRef+offset/timeAnchor 还原，原锚失效选择合法相邻行或祖先，不能泄漏旧目标。横向按 interval intersection 而非仅 start point 裁剪，纳入跨入窗口的活动/轨迹、标签宽度 overscan 与碰撞闭包；如果不能证明局部 layout 等价则先全行计算再裁剪，不为了性能漏事件。完整集合的统计不从 DOM 计算。500 项/498未归档 P-01、3个8系统/32活动 P-02 以冻结 fixture 独立验证；不把估算挂载行数当实际帧率。

#### 4.5 帧调度、动效、错误出口及测试

三个时钟/失效通道：业务 view revision 更新（原子替换受影响投影/row plan）；交互 frame（镜头/滚动/尺寸的最新合法 geometry）；注意力 eligibility 与动画（PER 已授权规则+视觉策略）。真实业务提交不能被 rAF 当持久事件队列丢弃；同帧可合并几何与最新当前状态，但保留已证独立 occurrence/receipt，重复 Delta 不重播。FrameScheduler 按 view/scope/geometry/metrics 版本标记 dirty，read measure→pure compute→write/publish，同一帧只调度必要工作，避免循环 DOM measure；React external store 更新语义状态/窗口，帧内镜头 transform 与 Canvas paint 不驱动每帧全树 setState。scale 变化需要相关行重布局，单行状态变化只失效该行及确有依赖的跨行/总览；尺寸/字体/主题改变再失效测量 cache；有界 memo，未测不得声称 O(1) 全业务更新。

动效 owner 使用当前合法 PER observation/event identity、unread、deadline eligibility，不从 DOM class 判业务。原型 L1115–1136 明确 visible representations 全部适用、无任意8目标 cap、deadline 与 unread completion 独立；保留冻结 3.6s 有峰值/静息的呼吸及静态风险色，具体节点动画，纯 +N 计数绝不呼吸。普通新变化一次，已查看完成停止其未读动画但独立风险继续；视野外提供正确方向/计数及定位，不在所有离屏 DOM 上动画；首次 baseline/重连/历史查询不伪造 arrival。默认在无用户关闭/系统 reduced motion/页面 hidden 等条件时允许必要动效；禁止测试 harness 默认 reducedMotion=reduce 或 attention off 后宣称真实动效通过。诊断至少区分 eligible（获准应提示）/visible representations/animated targets、reducedMotion/attention setting/hidden、拒绝与未挂载原因；不记录私有业务 payload。显式关闭/后台停止动画而不丢文字、颜色、风险、未读及静态计数；恢复重评当前状态，不重播已查看事实。已知撤权/guard 优先阻断，不等动画/虚拟窗口更新。卸载取消 rAF、ResizeObserver、事件监听、定时器、Canvas、请求、缓存及订阅，原生宿主重新挂载不重复 handler。

独立验收沿 P2 不新建门槛：T01–04 固定日期/坐标/锚/碰撞（比较全布局与窗口结果）；N01–06 固定归一输入序列、双确认、惯性、反向、普通滚动到底、Inspector 窄屏与目标失效；A01–06 使用冻结 fixture 和真实帧录制验证 3.6s/峰静/颜色/风险独立、跨层 identity、+N、后台/reduced/off、重新进入；I01–04 事件发生日与新计划日、历史/未挂载定位及完整人员文档详情；P01–04 记录真实 DOM 数/布局计算范围、帧率、长任务、内存、连续滚动缩放与 Delta 竞态；Q01–05 保留原主题/焦点/重开/恶意字符串/Windows 物理触控板及当前已批准浏览器兼容范围，不重新引入已取消 Chrome119 专项。额外组合反例：过渡 .4 时撤权立即清除双 Canvas、旧 target 延迟返回不得覆盖、反向到0不增加 history、用户缩放同时改期保留锚与事件、跨入窗口 interval 保留、主题改变不留旧色、两个 surface 同一 occurrence 显式查看同步但风险独立。纯逻辑采用固定时钟/测量 fixture、DOM/Canvas 对同一 RenderPlan 的几何等价与真实视觉基线测试；实际相机曲线/性能和宿主验证必须在获准工程进行，不能以本文公式或原型截图替代。未执行代码/测试、独立 Agent 或图渲染；未修改冻结资产、任务或权限。下一步 DD-09.3 开放业务空间与跨模块 locator、会话贡献及可信显示交接。


### 5. DD-09.3 开放业务空间、跨模块定位与会话原生融合（Proposed，2026-12-09）

基准 49bc7a271f6b57eeeabe097a465702fd666d9482，实读 GOV-001/002/003、§9 开放空间与会话、§13 B、§17 DD04、§20 DD07、§22/1–4、[CTX-01B/C、CTX-04](../BUSINESS-CONTEXT.md) blob 432123b10d9a4a4a66db32a8334904bd6dacee0f、[PER-005/006](../PERCEPTION-ARCHITECTURE.md) blob 2b9649bddb9685901e4d8cb0c3e6abfdef71f72c、FR。以 CTX/PER/C08 为领域权威，本节仅深化 presentation/capabilities/DSH 装配的私有软件接缝，TD02/03/04/05/06/07 部分证据。不新增 rc.2 类型、领域关系语义、任务工作台/系统 Adapter/第三方宿主或企业写入的实施授权。专业数据库、聊天、文档等只作为结构反例，不是本轮产品交付模块。

#### 5.1 结构对照及四种独立生命周期

GOV-003 对照：Atlas 中心插件（专业模块耦合观察 UI）；模块互相直连（依赖交叉、重复授权）；统一通用事件总线（查询/命令/所有权与恢复难确定，不可发布原始业务数据）；开放业务能力 facade + 独立专业 surface + 宿主原生贡献。推荐第四种，沿 §9/13 已确认方向；事件驱动使用 DD03/04/06 的已授权 view invalidation/subscription，不把 event bus 当 API、授权或命令确认。可按需共享 UI 原语与业务组件语义，不要求共享 DOM/布局/Store。关闭 Atlas，其他授权消费独立；卸载专业模块不删除事实或停止后台。无新增通用插件市场、schema-driven 页面引擎、二级 router、消息总线或第二聊天 UI。

```mermaid
flowchart TD
 subgraph S[Independent business surfaces]
  A[Atlas workbench]
  C[Native Agent session]
  I[Integration review]
  F[Future task / professional module]
 end
 subgraph CL[Presentation package]
  VC[Authorized View Client]
  LC[Locator coordinator / observation restore]
  RC[Approved presentation descriptor and renderer adapter]
 end
 A --> VC
 C --> VC
 I --> VC
 F -.approved later.-> VC
 A --> LC
 C --> LC
 F -.-> LC
 RC --> A
 RC --> C
 RC --> I
 RC -.-> F
 subgraph H[DSH host adapter]
  SLOTS[Client modules / UI slots / conversation]
  NAV[Native navigation / observed destination]
  G[Gateway and caller / delivery policy]
 end
 RC <--> SLOTS
 LC --> NAV
 VC <--> G
 LC <--> G
 G <--> CAP[WorkNerve authorized capability facade]
 CAP --> CT[Context / read / locator]
 CAP --> P[Perception / observe]
 CAP --> B[Binding / explicit domain operations]
 CT --> D[Authorized Data / Reactive]
 P --> D
 B --> D
```

区分四个 owner：业务对象/关系/occurrence 由 T01–06 owner；已确认 Binding/WorkScope/immutable Attribution 由 CTX；展示定义/renderer registration 由获准 client module 与 native scope 生命周期；展示实例/locate transaction/临时交互及订阅由 presentation mount owner。注册 renderer 不授予查询，打开 UI 不变更 Binding 或执行，关闭 UI 不删除关系；模块活跃、业务对象有效、用户有权、宿主可导航是不同条件。外部 Adapter 仍只提供 SDK/ReadPort 获准数据与映射，不能自动注册 trusted UI 或取得 DOM/Agent context。第三方 UI 代码属于高信任宿主插件，必须经过独立审查、安装、兼容及明确授权；同进程 JS 并非安全隔离。未受信企业制品只能用已登记安全 DTO/内置 renderer 或明确阻断，不通过传组件函数/HTML 规避 ED06。

#### 5.2 开放 capability 使用及组件贡献合同

复用 §13 capability facade、DD04/06/07、§22/2 ViewClient，而非新建公开服务/全局 service locator。能力按调用意图组织：

| 能力 | 实际复用 owner | 消费限制 |
| --- | --- | --- |
| query/resolve/evidence | DD04/CTX current authorized view | 已声明查询/字段、目的地、预算、basis；不开放 SQL/全部 journal |
| subscribe/observe | DD04/06/PER view + explicit observation receipt | 订阅按 scope/lifecycle；挂载/打开/滚动不是 seen |
| locate | CTX Locator/Binding + surface adapter | 当前合法 target/路径/宿主能力，导航无执行副作用 |
| propose/confirm association | 已支持的原领域 owner，如 CTX BindingPort | exact candidate/版本/可信确认；新关系语义需独立评审 |
| present | 已批准 presentation schema/registry + authorized view | 选择登记 componentKey/参数；不任意生成代码、读取原始数据或修改事实 |

前端内部可逆接口（示意，复用已确认 Result/EntityRef/SessionKey/ObservationRef/ViewRequest，不新增 wire ABI）：
```ts
type SurfaceKind = "workbench" | "session-inline" | "session-panel" | "professional";
type PresentationMode = "current" | "historical";
interface PresentationRequest {
  componentKey: string;
  targetRef: VerifiedTargetRef; // candidate reference, not proof of access
  mode: PresentationMode;
  occurrenceRef?: ObservationRef; // required where historical event is presented
  surface: SurfaceKind;
  params?: unknown; // validated by registered per-component schema, bounded
}
interface PresentationDefinition {
  key: string; version: number;
  allowedSurfaces: readonly SurfaceKind[];
  acceptedTargetKinds: readonly string[];
  allowedModes: readonly PresentationMode[];
  // trusted registry maps to fixed authorized query and typed renderer
}
interface SurfaceRenderer {
  // render only already approved typed descriptor and authorized view state
  mount(ref: AuthorizedPresentationRef, owner: MountOwner): Disposable;
}
interface PresentationResolver {
  prepare(request: PresentationRequest): Promise<Result<AuthorizedPresentationRef>>;
}
```

VerifiedTargetRef 名称只表示既有可解析引用类型，不接受客户端自证权限；实际 caller/session/turn/purpose/destination 从 trusted host gateway 获得。定义由获准版本代码登记，组件 key 命名空间化、版本和实际 artifact 来源绑定，重复/conflict 拒绝，不允许静默覆盖 built-in；renderer 和 definition 必须匹配支持版本与 surface；schema 不兼容或卸载时安全 unavailable，兼容降级须证明不会扩大字段。服务端仅登记允许的业务组件 schema/query/surface 与安全策略；客户端以 native UI slots/renderer/owner effect 装配，不建设第二通用 UI registry，只持 WorkNerve 的最小 typed mapping。renderer 注册不拥有任何服务端授权；client payload 不包含任意 query、handler 字符串、脚本、raw URL、secret、未获准全量企业信息。每次 mount/reopen/current refresh/locate 都重验当前授权；历史呈现引用也按当前授权和 session retention 检查。输出描述引用须有可校验的当前基准/主体/目标/组件版本/目的地；引用可以是 opaque locator，绝不是 bearer credential，模型/客户端重传不能提升权限。Agent 自由文本/ tool JSON 无法动态注册 renderer、启动外部程序或创建权威业务边。

首切片不强制全实现以下清单；按 FR09/10/13 的实际宿主能力及授权任务逐项落地：business-summary（获准需求/阶段状态与下一节点，current）；event-detail（已发生事实/证据/发生日期，historical）；session-binding（当前合法关系与选择目标入口，current）；operation-progress（ED02/04/06/07 owner checkpoint/receipt，current 与已证结果 historical）；knowledge-review/person-policy-preview 走 DD09.4 的可信确认，不由模型卡片直接批准。按 surface 调整密度与布局，同一 DTO/locator/业务 ID 不要求同一 React component。复杂 SQL 编辑器、专业文档编辑等应留专业空间，session 只呈必要摘要/定位，不把全部专业应用塞进消息流。后续通用贡献需求按 GOV-003 实证再决定是否提取更多接口。

#### 5.3 Locator coordinator：解析、打开、验证、返回

复用 CTX-01B / DD07 原生 SessionLocator、DD09.2 observation history，不新增第二业务关联或统一业务树。分离目标身份（EntityRef / SessionKey / 既有 occurrence/evidence/version ref）与导航提示（surface、scopeHint、focus、timeHint），后者不得决定实际权限、事实身份或层级。专业资源以其获准 namespace/source/native ref 或现有 evidence/source locator 表达，未知新类型不得冒充 Canonical EntityRef。不能存硬编码 URL、端口、标题或 cwd 当身份。

```ts
interface LocateRequest {
  target: VerifiedTargetRef;
  preferredSurface?: SurfaceKind;
  focus?: "object" | "occurrence" | "evidence";
  origin?: ObservationOriginRef;
}
interface SurfaceLocatorAdapter {
  open(target: AuthorizedLocation, signal: AbortSignal): Promise<NavigationResult>;
  // NavigationResult distinguishes requested / observed / unavailable
}
```

接口为客户端协调候选；真正的 resolve 权限和目标路径由原 CTX/host/owner 决定。前端单个导航意图使用 local generation 和 AbortController，原位合法观察参数保存为 return origin（业务空间、scope/稳定 ID、镜头、筛选、选择及详情滚动；session 采用实际可支持 anchor），不保存企业数据快照；只有当前政策允许的引用才可持久化，否则仅本 mount 内使用。resolve current caller+target+actual destination -> choose approved available surface -> stage open -> observe actual target -> commit navigation/history once；void/accepted request 不能当 observed success。快速 A/B 取消 A，native host 若无法取消迟到 open，需在执行前序列化和验证实际 selection，不能仅靠本地 token 宣称阻止宿主跳转；不能满足 latest intent/无副作用则阻断该入口或安全人工导航，记录 H1 实证。失败保持原合法空间；返回重新解析当前权限及目标，过期/删除/归档/撤权按安全可用祖先/根/历史路径处理，外部 unavailable 不区分隐藏/不存在；禁止重新创建会话、自动 resume/prompt/fork、改变 WorkScope 或业务状态。跨空间 locate 与 Atlas enter/back history 可通过 origin reference 协调，不修改原 P2 手势；不保证 native host 支持精确消息滚动/跨工作区，实际支持才提供。外部源仅使用已批准 locator/允许 origin 的真实链接，禁止任意模型 URL/未知协议及泄漏 token，不能伪造原生跳转。

```mermaid
sequenceDiagram
 actor U as User
 participant O as Origin surface
 participant L as Locator coordinator
 participant C as Authorized CTX / Binding
 participant H as Destination native adapter
 U->>O: Explicit open related target
 O->>L: Stable target + safe origin params
 L->>C: Resolve current scope / access / destination
 alt target allowed and supported
 C-->>L: Authorized location
 L->>H: Open with current navigation generation
 H-->>L: Observed target or requested / failure
 L->>L: Recheck current intent, commit once only on evidence
 else unavailable or stale intent
 C-->>L: Safe unavailable
 L-->>O: Keep authorized origin / safe reason
 end
 U->>L: Return to origin
 L->>C: Resolve origin with current authorization
 L->>O: Restore lawful observation parameters or fallback
```

#### 5.4 会话中的业务组件：本地 UI 和模型上下文严格分离

本轮实读固定 DSH da0d9842537f4ce472691d53ad9467eaa5a0b0a8 [conversation.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/conversation.md) blob fcab4a382e11b44fb5fab48bd4a09266c9a7ee20：business-owned definition match/start/update、stable context.key、anchorSeq、buildViewNode、conversation.chat.node keyed slot、visibility hidden、history prepend/replay、受限 Location hook；[navigation.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-workspace/src/client/navigation.ts) blob 4a7051e1ce510842771da9cd8ed2c8fce4db10f3：UiWorkspace.openSession(SessionTarget):void；[view-registry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/conversation/view-registry.ts) blob 1abf07a5e3d10b82869dd8f2f2d827be1453fad1 与 [interaction-registry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/conversation/interaction-registry.ts) blob bd909da841b71da50455f91f4b3396515af5f155：duplicate 拒绝、注册 disposer；renderer.ts blob caae9de6a964a81d1b485b42987d9891d15d586b HostObservable。沿 §9 VSCode provider/reveal/dispose、Mattermost Jira/GitHub 独立专业 UI + sidebar/menu/引用对照；本轮未重新执行上游。上述是固定源码能力，不证明实际 DSH 安装版有 native business node 或可信 UI-only event channel；不 copy 第三方代码，不引入依赖。

首选方案：用户在会话面板明确选业务对象，或 Agent 在获准工具操作中提出登记 PresentationRequest；可信 resolver 解析合法目标与目的地，若获准则交付最小安全 presentation ref/receipt，native session component 在本地通过独立 ViewClient query/subscribe 取得当前获准 DTO。持久会话 event/node 只在宿主保留/共享/模型路由策略确实允许时保存必要展示引用及安全 anchor；不要把完整业务 JSON 藏在 node.data/tool result/hidden DOM；引用及存在性也需许可，opaque 不代表无敏感性。若持久引用允许，稳定 presentation instance key 与 native anchorSeq 固定；会话 replay definition 为纯 projection，不触发命令、外部 read 副作用、Agent 运行或新业务事件；实际 mount 可发独立获准读，history 不重复创建提示或动作。若只能证明临时本地面板路径，则使用 native scoped panel，不持久化；若连 UI-only 也无法证明，禁止交付受限 payload，按权限退化为安全 locator/独立本地专业页面或 unavailable。模型可见结果按 CTX-04/DD02/DD07 独立 delivery policy，不能以 UI 成功展示推断模型可读；模型若无权获知引用存在只得到安全 unavailable 或无敏感 receipt。未获准内容不入持久宿主历史，不声称能撤回已发生外发。

```mermaid
flowchart TD
 A[Explicit user / scoped Agent presentation proposal] --> R[Trusted resolver: schema + caller + target + destination]
 R --> U{Local UI permitted and isolated?}
 U -->|yes| V[Authorized UI-only ref]
 V --> C[Native slot / renderer]
 C --> Q[Current authorized view client]
 U -->|no| F[Safe local page / locator or unavailable]
 R --> M{Model delivery separately permitted?}
 M -->|yes| P[Minimal approved tool result or context]
 M -->|no| N[Non-disclosing response]
 V --> H{Host retention / replay allowed?}
 H -->|yes| S[Minimal safe history anchor]
 H -->|no| T[Ephemeral scoped panel only]
```

Current card 标记当前状态/更新时间/覆盖/质量，随当前合法订阅更新，原 target 固定；historic card 锚定已发生 occurrence/执行 receipt/证据版本，不把当前风险/日期覆盖过去结论；历史证据不可用显示限制，不能伪造旧快照。历史展示引用/当前 view/业务 event 身份独立。未获准的历史数据不回显，即使原会话曾显示。组件重新挂载/重连只读当前授权基线，不重放 historical arrival，不因打开自动 seen。显示与绑定、当前工作目标、每轮 attribution 分别遵 CTX-01C；切换 WorkScope 只影响未来执行，不让原卡片自动指向新业务对象。会话和 Atlas 的同一 PER observation 显式查看调用原 receipt，静态风险仍独立；多个 surface 同时显示合法条件是多个 representation，不重复制造 event。正常订阅不自动创建会话消息、不自动唤醒 Agent；即时通知沿 PER policy。点击“在工作台查看”只是 locate；点击“关联当前会话”调用 Binding propose/confirm；明确选为当前工作目标可与首次显式绑定合并确认；不能每次页面跳转自动关联、重复授权或修改默认 scope。操作表单仅通过已批准域 command + trusted confirmation，DD09.4 细化；不开放任意执行 API。

#### 5.5 工程组织、贯穿实例与验收

复用 §22/1 presentation/experience/client-view、observation；在 observation 内实现 locator coordinator 与 origin restore，composition 内维护批准的 component descriptors/renderer bindings；features/workbench、binding、integration、perception 分别提供各自 typed projections/components，不互相 import private UI。dsh-plugin/src/client/surfaces 适配实际 native slots、conversation definition、uiWorkspace/session navigation、lifecycle；backend facade 仅复用已确认 capabilities、DD07、DD08；contracts 只在真实 shared DTO 需要时新增/调整私有版本，不能复制 rc.2 或扩大公开 API。候选路径不是强制空目录。build/unload 先停止新 contribution/locator admission，释放 native registrations 和 view handles、取消 mount generation/请求/返回候选、清理受控缓存；重装同名不同版本不沿用旧 descriptor/批准，保留真正合法的业务 Binding/事实；无 UI 与 backend 独立运行继续。若 native 入口缺失，先在独立测试 harness 证明语义/接口并按真实宿主能力降级，不能以 harness 通过 FR10。

固定合成 R-101，系统 A/B，U 与两个合法同名会话 S1/S2 关联开发/整改目标（稳定 SessionKey 不按标题匹配）；初始在 Atlas 日期 12-18、当前查看 A，明确打开 S1，观察实际宿主目标；不会自动发送 prompt 或选择 WorkScope。S1 用户要求显示 R-101 当前状态，经 resolver 本地卡片查询，随后权威排期改12-20，实时卡片和 Atlas 同一合法 view 逻辑更新，历史改期事实锚定真实发生时间；未挂载 Atlas 不影响 session view。S1 已有历史执行 K1，新的 WorkScope 切 B 不重绑 K1 卡片或改变历史归因；从会话定位改期事件，保留 origin，返回恢复合法会话与原观察参数。可明确查看 occurrence，根/深层/会话统一 seen，逾期/部署失败独立。若另一个专业模块读取 R-101 授权摘要且合法引用其自身业务资源（如文档版本或讨论 permalink），按原领域证据/关联契约；无支持关系或审批，仅候选/不支持，不自动生成需求完成。未来专业模块新增不需修改 Atlas engine；不要求当前实际实现该模块。

独立预期复用 CTX B14–18、CTX X03/04/05、PER-005/006、C08、FR08/09/10/13、P2 I01/I03/I04/N05/A03（以各原权威用例为准，不新增门槛）：①同名 S1/S2 稳定 ID、打开仅导航、快速 A/B 与迟到 native confirmation、归档/删除/断连/跨 workspace、业务/宿主任一撤权拒绝；②关闭 Atlas 后 session 持续合法查询/订阅，退出 session 释放 owner 不停止后台，重复注册/不兼容/卸载安全退出；③本地 UI 可读而模型禁止时检查实际 tool/history/prompt/transport 不泄漏，历史引用也须获准；若不能证明隔离，按分支拒绝；④当前卡片更新而历史事实不改，reload/prepend/replay 无重复执行或 arrival，切 scope 不改变历史卡；⑤同一事件跨多个 surface 显式查看只提交一次合法 receipt，独立风险不清除；⑥伪造 key/schema/target/caller、越权目标、未经批准 UI code/URL、旧 generation/guard，必须拒绝且无泄漏；⑦专业模块/未来任务空间只通过 capability/locator 接缝消费，静态 import 审计及独立最小 fixture 验证不依赖 Atlas 私有代码；新增真实业务语义仍走领域治理，非要求零修改；⑧locator 恢复合法观察位置、跨层/未挂载目标、目标消失时安全降级，不降低原冻结交互。证据需真实宿主支持版本、Web/Desktop、native selection/slot/identity、实际 UI-only 路径/retention、生命周期及权限测试；无实证不声称可用。无新工程任务、依赖或实现；#24 等依既有任务授权。未运行代码、真实 DSH/独立 Agent 或 Mermaid 渲染。DD09.3 仍 Proposed；下一轮 DD09.4 深化企业接入、业务知识核实、个人策略预览确认、诊断恢复与真实入口，随后 DD09.5 / DD01–09 联合收敛。


#### 5.6 源码级深度融合、资源组织及宿主体验可替换（逻辑方向 Accepted / 具体技术设计 Open，2026-12-09）

用户随后明确认可本节逻辑方向，并指出尚未完成详细技术设计。下列原则不构成具体 Fork、框架、API、资源模型或 UI 实施方案的确认。用户明确开放空间不仅指独立页面/组件/接口：为快速复用成熟开源能力，可以 fork 并改造专业项目，重组资源管理及 UI；会话 UI 与宿主资源划分亦可按实际目标调整。以 GOV-003 复审 §4、§9、§22/5.1–5.5；此前“不默认维护 DSH fork”是实施默认而非禁止重构或 fork 的永久约束。保留 [产品路线](../PRODUCT-ROADMAP.md) 已确认 DSH-native、业务内核独立、真实宿主验收、首切片范围；本节允许提出源代码级与宿主级融合候选，不等于决定立即 fork DSH、另建宿主、开发数据库管理、系统级资产、其他 Agent 或企业写入。Atlas 4.5.6 冻结观察体验保持有效，宿主其他界面可评审改变。重大宿主/产品改造、依赖和版本路线须独立 ADR、用户确认及工程授权。

**目标是组合后的完整产品体验，不是保存各上游应用的原有 UI。** 评估四种融合深度（无固定递进顺序）：接口/服务复用；原生页面/组件贡献；源码级专业能力提取或 fork（可删除原 shell、重构资源分组和 UI，保留实际有价值的专业内核）；宿主级改造（调整 DSH 导航、资源呈现、会话视图、输入或模块装配，必要时评估可维护 fork）。按 GOV-003 比较整体目标结构、授权、专业能力、上游升级和安全修复、运行资源、独立验证与长期成本；不因局部最小补丁而排除更合理整体改造，也不以 fork 越深越好。每个接入项目独立选择保留/替换/桥接边界，不能把所有第三方应用都强制纳入同一前端技术栈或进程。

源码/成熟产品对照：固定 DSH da0d9842537f4ce472691d53ad9467eaa5a0b0a8 [ui-workspace slots](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-workspace/src/client/contract/slots.ts) blob 7cba1a7697b645f25b56d90ad3060486a0030839（workspace directoryFlow、session row/actions）；[ui-conversation slots](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/contract/slots.ts) blob ea9c71386ef09244787d70b292ea7af3b80ae803（main.conversation、conversation.session/header/view/composer）；[ui-chat slots](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/contract/slots.ts) blob 7e5593be0f4ef11587bf164ae78607234746db60（chat.flow、aside、node、actions 等）；[LICENSE](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/LICENSE) MIT，blob c1f7a78e89e4e4dc7b86664c3b3c76eb5eee1785。证明上游可改造且有多种原生接缝，不证明所有单一 slot 都允许任意安全替换/当前安装版兼容；仍须审核依赖与商标/分发条件。开源数据库例：[CloudBeaver Community](https://github.com/dbeaver/cloudbeaver) README Apache-2.0，[frontend overview](https://github.com/dbeaver/cloudbeaver/wiki/Frontend-technical-overview/083524119540a7c6b3276fd0ea5d598f2fec825c) React 独立 plugin 构建、SQL editor/connection 模块，[server architecture](https://github.com/dbeaver/cloudbeaver/wiki/Server-architecture) Java/DBeaver headless 服务。可考虑保留专业查询/驱动/编辑能力而替换导航与外部体验；不假定可直接提取任意包、OceanBase/Oracle 驱动适配、企业版能力免费或全部依赖同许可，尚无选型/完整许可审计/运行实证。Code - OSS [源码仓库](https://github.com/microsoft/vscode) MIT 与 [官方发行差异](https://github.com/microsoft/vscode-wiki/blob/main/Differences-between-the-repository-and-Visual-Studio-Code.md) 说明开源核心与产品装配可分离，不能把微软 Marketplace/专有组件分发许可一并继承。仅架构参考，未引入代码。

```mermaid
flowchart TD
 subgraph UX[Unified product experience - approved host composition]
  NAV[Resource views / navigation / workspace]
  CHAT[Native or redesigned conversation UI]
  AT[Atlas frozen observation space]
  PRO[Professional spaces with adapted UI]
 end
 NAV <--> CHAT
 NAV <--> PRO
 CHAT <--> AT
 subgraph ADAPT[Integration boundaries]
  HA[DSH native contributions / reviewed replacement or fork adapter]
  PA[Professional project integration adapter]
  RV[Authorized resource projections / locator / context / binding]
 end
 NAV --> RV
 CHAT --> HA
 PRO --> PA
 AT --> RV
 HA <--> HOST[DSH session / agent / tool / execution owners]
 HA <--> RV
 PA <--> ENGINE[Reused professional engine / native resource owner]
 PA <--> RV
 RV <--> CAP[WorkNerve capabilities / current authorization]
 CAP --> CORE[Independent business kernel / perception / integration]
```

资源统一的是识别、上下文、合法关系、定位和体验，不是强制一个数据库/一种实体/一个管理树。区分：①业务对象（需求、阶段、任务，既有 Canonical/Context 权威）；②长期系统资源（连接配置、环境、项目、文档等，专业模块/未来系统资产 owner；资源可存在于需求之外，按真实获准关系供多需求/系统使用）；③执行与会话资源（原 DSH SessionKey、TurnAnchor、工作目录等实际 host owner）；④用户观察组织（按系统/环境/功能/最近使用/当前工作目标等可选视图、收藏/分组，非正式业务关系）。连接凭据由独立可信 credential owner 管理，引用不是 secret 或授权；系统分类/标签/业务关系不继承权限，不从目录、标题、显示路径推断身份、系统归属或环境。资源视图候选基于各 owner 的受限 list/resolve/locate + authorized association，不新建万能 Resource Registry/Canonical entity 或复制连接/文件/会话原始数据；未支持的长期资源类型及系统关系留系统级 Adapter/任务专项独立设计。需求仍是当前 Atlas 最高观察维度，新的资源导航不改变正式需求层级，也不强制系统资产树。后续允许替换原生资源管理 UI，而非永远外挂一套平行树；通过各 owner port 提供视图和明确操作。任何新增创建/编辑连接/资源或执行权限均需领域专项授权。

合成例（非交付承诺）：复用 CloudBeaver 或其他获准开源数据库工具的连接管理、驱动、SQL editor、结果表等经过选择的专业能力；在 WorkNerve 原生或改造后的专业空间提供按系统 A/B、开发/测试/生产及当前工作目标的**获准投影**，保持合法共享连接引用而非按需求复制账号；可从 R-101 或关联会话定位相应资源、从查询界面查看当前业务上下文及返回会话。保留原专业资源 owner 的配置/执行安全（独立环境、真实账户、最小权限、必要确认）；不把查询、打开连接、测试通过或 Agent 提议等同正式需求状态；查询结果默认不外发、不得自动进入模型/会话持久历史，获准执行证据走原领域契约；数据库管理/SQL 写执行/生产环境访问均不由本次设计授权。此例不要求接入 CloudBeaver 的整个 Java 服务/独立登录/AI 聊天，不因免费开源就必须选它；比较现成 DSH 插件、API 复用、专业子模块提取、独立服务+统一 UI 或 fork 后再选择。

**会话 UI 的改造边界：** WorkNerve 可以按需要重构会话导航/分组、关联业务信息、会话头部、侧栏、消息流/业务组件、工作区及 Composer 体验；不要求保留原有 DSH 外观/资源管理方式。优先将 native host 的 session/turn/step、AgentLoop、工具调用、权限提示、模型交付、真实运行/中止/恢复能力作为执行内核，而 UI 作为可替换产品呈现层。可使用已批准 slots/替换模块；若不能实现合理目标，允许评估重组/重写 UI 模块或 host fork，保留原会话 identity/日志与执行归因、不重建竞争 SessionStore/AgentLoop、不把消息渲染成执行权威，原有授权/停止/错误/工具审批等关键能力必须可用。跨原生视图与定制视图切换需真实验证导航、历史、fork、并发 turn、输入/停止、工具审批、资源卸载、UI-only/model/retention 安全以及可迁移性。原生 DSH 客户端支持的功能与需改源码的功能不得混为已可用。

工程治理候选：每个深度融合项目记录 upstream repo/固定 commit、许可/NOTICE/依赖/商标/免费开源可审计性、保留与替代的能力及数据 owner、明确 seam/patch 范围、构建与发布方式、上游安全更新/冲突及迁移/退回、独立验收和维护 owner。可独立维护 fork 或版本固定的可复现源码/patch，主仓库保存 WorkNerve 契约/装配与可追溯依赖，不将整套第三方源码无序复制进 core；实际选择按构建、隔离、维护成本，而非规定每个项目一种仓库结构。宿主可替换 UI/插件装配版本与业务契约独立，禁止运行时任意覆盖核心或让普通企业 Adapter 注册高信任组件。重大改造前对照现成扩展/模块替换/结构调整/fork 的长期收益，确认必要能力、升级/撤权/故障隔离，按已授权任务渐进落地；不立即实施任何 fork，不将未来资源管理、专业模块或宿主 UI 改造加入现有 FR/P2/EP。独立反例：卸载专业模块不影响 Atlas/Agent 核心；同一连接引用被两个系统合法使用仍各自核实授权；改分组不改源身份/正式状态；会话 UI 替换前后同一 native SessionKey、TurnAnchor、审批及恢复行为不变；无 UI-only 隔离不得泄漏企业数据；上游更新失败可停用或回退到已批准兼容版本（不恢复已知安全错误）；移除集成模块不损坏业务内核。实际工程、性能、版本兼容与许可需独立实证，本轮未运行/修改源码或新增任务。


#### 5.7 深度融合的公共装配技术接缝（Proposed；专项技术设计 Open，2026-12-09）

基准 3e193e0a3c543ffd5b8e3258fb7c6d82ce5ff2e8。区分本次 DD 的共享结构与未来具体项目详细设计，不能将 §5.6 逻辑方向当工程就绪。按 GOV-003/002，当前确定能够约束后续实现的最小公共技术边界，而不是提前实现通用专业应用接入 SDK 或完整资源管理器；未来若具体工程反例揭示共享结构问题，重新审视并按 ADR 变更，不以兼容旧接缝否决合理目标结构。

**实际装配入口证据：** DSH 固定 da0d9842537f4ce472691d53ad9467eaa5a0b0a8 [web-app patch](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/bundle/web-app/cordis.patch.yml) blob 94199b292fd65803451f74a4cd968e3a1ac1bed5、[base patch](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/bundle/base/cordis.patch.yml) blob 163c06e7686a54f4a904096cc91f60ec1f199623：profile/bundle 通过 row id 覆盖，config 整体替换而非深合并，激活按服务依赖而非行序；dsh.client rows 由 module loader 装配 browser roster；[ui-conversation package](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/package.json) blob 64b273f03225e699404366880244a58fd314fd25、[ui-chat package](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/package.json) blob b484a9e825a5865ee615cfcce05a77ecf2b52a0b；二者分别拥有 shell/composer 与 chat target/node，声明 ./client export 和 dsh.client.inject；[entry-lifecycle](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/client/entry-lifecycle.ts) blob 81b99768fadde3634dff3f199edad1aae8b08949 释放 runtime/fiber。故应优先验证实际 profile 装配和模块依赖是否可安全替换，不凭 slot 名称推断替换一定可行；若不满足，可设计受审源码重组或 fork。固定源码不等于真实安装版验证。

| 技术接缝 | 当前约束（候选） | 具体专项仍须决定 |
| --- | --- | --- |
| 构建与依赖 | §13 pnpm workspace/现有 packages；宿主集成由 dsh-plugin 组合，纯 worknerve/contracts 不 import 第三方 UI；依赖固定版本/commit、可复现产物及许可记录 | 实际 fork 仓库、构建工具、依赖替换与离线分发 |
| 前端融合 | 共享 §22 client-view/observation/ui tokens/composition；可信 React singleton 与 scoped CSS、native registration/disposal；其他技术栈可独立呈现并使用受限桥，不直接注入任意脚本 | 具体组件拆解、页面布局、样式迁移、native slots 或替换模块 |
| 专业后端 | 不同语言/执行器允许独立进程；由实际专业 owner 提供有类型的窄接口及隔离、取消、资源配额；WorkNerve 只经批准 capabilities 获取业务 context/locator/证据 | 真实服务 API/IPC、进程生命周期、数据 schema、凭据及执行控制 |
| 资源组织 | 通过现有 authorized read/resolve/locator 的组合，显示稳定 owner 引用，不复制资源真源，不由分组继承权限；新系统资产关系由未来专项 | 系统资源实体、连接/环境结构、配置共享与授权、资源管理 UI |
| 会话改造 | DSH 的 session/turn/tools/Agent 执行权威保持，presentation 与 host bridge 分离；确定替换版本及全部原依赖、实际行为回归 | 真实受支持 DSH 版本、完整 UI 源码依赖与替换 profile、迁移及目标交互 |

实施结构示意（不是创建目录或新接口 ABI 的授权）：现有 packages/dsh-plugin/src/client/surfaces 与 backend host bridge 负责原生装配；packages/presentation/src/experience 与 composition 负责统一呈现/定位；具体专业项目在获准后拥有自己的独立实现及 integration adapter，依赖 contracts 或实际 host 接缝而非 worknerve 私有核心。可独立维护上游 fork，装配层只引用精确产物；必要时调整物理结构，经 GOV-003 评审。专业组件使用 §5.2 PresentationDefinition 与 ViewClient，跨空间使用 §5.3 Locator；不另外建一套通用专业模块运行框架、资源总线、会话仓库或默认服务代理。首切片无需实际第三方专业项目来证明 API 通用性，先验证 native Workbench/session 两个消费者和真实 DD07/09 契约。

```mermaid
flowchart LR
 U[Reviewed upstream sources / locked artifacts] --> C[Approved DSH composition and integration adapters]
 C --> F[Professional UI / host UI]
 C --> E[Professional owner or execution service]
 F --> P[Presentation and locator]
 P --> A[Existing authorized capabilities]
 E -->|explicit scoped evidence / context| A
 A --> W[Independent WorkNerve core]
 C --> H[Native session and agent owner]
```

具体深度融合启动时必须交付源码依赖/能力保留清单、合理替代结构对照、真实 UI/API/权限/存储/进程接口与时序、精确版本构建/升级/迁移、失败回退和独立验收；仅有开源仓库及逻辑图不能标 Task Ready。源码改造失败不得影响独立 WorkNerve 权威数据；未知执行结果查专业 owner receipt 而非盲重试；撤权停止受管数据交付，失败回退不恢复已知错误。实际 DSH profile 替换、React 构建、专业服务、资源模型、会话 UI 详细设计和真实版本兼容均 Open；本轮无实际代码/Fork/依赖/任务或新增 FR。先回归 DD-09.4 当前企业接入、知识及个人策略交互详细设计，随后 DD-09.5 / DD01–09 综合收敛；具体专业应用和宿主级改造在相应范围确认及实际选型后深化，不为未来功能阻断当前 Connected Perception，也不虚报这部分详细技术设计完成。


### 6. DD-09.4 业务交互、可信确认与恢复（Proposed，2026-12-09）

基准 95735046ae68c44d31a9ce1f1bcc887b26761057；复核 GOV-001/002/003、§19/2.1、§20、§21/2–7、§22/1–5、PER-002、T05 §5、ED02/04/06/07、FR。承接用户已确认的低打扰、确定性个人策略优先与开放业务空间方向。企业接入/知识/个人策略/反馈的领域状态仍由原 owner 维护；本节给出实际交互入口、typed command、预览、并发与恢复接缝，不新增审批系统、通用 workflow engine、推荐服务或业务写入。Atlas 冻结主观察空间不改变；后续专业资源/会话深度改造仍 Open（§5.6–5.7）。

#### 6.1 用户入口与任务组织

GOV-003 比较：全聊天（难准确对比证据、审批及恢复），全管理后台（打断用户工作、重复 Agent 操作），独立流程平台（重复 owner 状态），会话驱动 + 专业结构化组件 + 持久领域状态。推荐最后一种。入口为候选位置，按实际 DSH slot/现有工作台实现，不锁定新 shell 或产品视觉。

| 入口 | 首要内容 | 明确操作 |
| --- | --- | --- |
| Atlas 现有对象详情/获准设置入口 | 事实、证据、来源质量、当前关注理由 | 定位来源、关注/取消/排除、反馈错误；不在时间轴放配置流程 |
| 原生会话 | 提出目标、获准工程进度、必要知识问题、个人规则预览 | 核实/拒绝/暂缓、调整或确认具体候选、定位接入记录；不因消息文字执行批准 |
| 接入管理 surface | 目录、已安装制品、个人实例、真实身份/权限、baseline、覆盖及诊断 | 选择精确制品、安装、连接/认证、启停、恢复、版本升级 |
| 个人感知设置 | 有效规则及版本、已确认范围、提醒策略、覆盖限制 | 手动对象操作、编辑结构化规则、预览、确认、撤销；无模型也可用 |
| 维护者审查 surface | 待核实 claim、独立报告、候选摘要/精确制品、影响范围与修复证据 | 维护者核实/拒绝/批准、发布/修订；普通成员不获得这些权力 |

接入进度视图由 ED02 inspection checkpoint、ED04 build status/independent report、ED06 installation/instance/lifecycle journal、ED07 case/revision、PER Profile/receipt 的授权投影组成；操作引用+ownerKind 按 §21/7 查询，不建第二条 task/workflow 真源。可显示明确已完成阶段与当前阻塞，不估算 Agent 进度百分比；未知/未开始/不适用区分。会话可关闭，继续与否由已批准 operation 生命周期/宿主常驻能力决定，不承诺后台 Agent 运行。重新进入管理入口查询 owner checkpoint，禁止依赖聊天文字推断成功。不同入口同一 review/preview ref 共享有效状态，草稿本地有界；不要求在会话和专业界面重复确认。独立获准操作可继续，不因某个源或某个可选 claim 阻塞全局。

#### 6.2 可信预览和确认：复用 owner 契约，不将聊天回答当凭证

源码证据：固定 DSH da0d9842537f4ce472691d53ad9467eaa5a0b0a8 [user-questions README](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/interaction/user-questions/README.md) blob e2f02cf977605a26c7c187f16dbac5dcbc88f699、[ui-user-questions README](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-user-questions/README.md) blob a29f3f4cd36e7e0eefbdbe79d104857e356bf9a6：ask/askTimed、answer batch/skip、approval intent、pending/continued/settled、重新连接与 tool call/history，调用方继续拥有授权和持久化。尤其 timed 后答复会 steer reply，closed Session 会 resume root agent；不能直接用此路径作为 WorkNerve 独立持久审批或无副作用后台恢复机制。候选：仅在正在运行的已获准 Agent 内用 native question 作不敏感/获准澄清；owner 可信确认通过经真实验证的本地 UI handler 或 native interaction callback（实际身份、精确候选、当前权限可证明且无意外唤醒/外发）。不使用 askTimed/late-answer 自动恢复工程，不把问答文本、tool result 或 approval intent 当通用授权。若 native 不能保证，使用独立本地专业控件，必要时仅安全引用引导；无法证明可信 caller/confirmation 则阻断相关写用例。无宿主实证。

共有的 UI 机制可复用已有 DD01 command receipt、DD02 trusted caller/confirmation、DD04 ViewBasis、DD06 profile preview、DD08 exact review。下列为私有客户端表示和 handler 映射，非新公有协议/独立审批对象：
```ts
type ReviewKind = "inspection-question" | "artifact-review" |
  "install-plan" | "profile-preview" | "feedback-export" | "upgrade-plan";
type ReviewPanelState =
  | { kind:"loading" }
  | { kind:"ready"; reviewRef:string; basis:ViewBasis; expiresAt?:string;
      allowedActions:readonly string[] }
  | { kind:"submitting"; requestId:string }
  | { kind:"settled"; receiptRef:string }
  | { kind:"refresh-required"; reason:SafeReason }
  | { kind:"unavailable"; reason:SafeReason };
// Illustrative client command; actual handlers dispatch to the owning domain.
// action/payload validated against the fixed registered per-owner schema.
interface ReviewCommandInput {
  reviewRef:string; expectedVersion:string;
  action:string; requestId:string;
}
```
ReviewPanelState 不是真实 owner 状态，ready 不保证可提交；allowedActions 为当前授权、安全投影的操作提示，不是能力令牌。固定 handler allowlist，不暴露任意 invoke、SQL 或自定义 approval。调用者/身份/权限/确认事件由可信 transport/host 验证，不能从客户端 body 或 Agent 参数取 actor、approval、fence。reviewRef 解析 owner 的 exact candidate/digest、主体/partition/workspace、用途/目的地、基准版本、适用语义、当前 policy/fence、expiry；服务端确认绑定实际明确操作和所展示精确对象，生成 trusted confirmation/receipt，不用浏览器布尔 confirmed。普通明确的关注/排除或其他已授权低风险直接操作走相应 owner handler，不强制全链 preview/modal；变更权限、知识核实、精确制品审批、启用/升级和模型提出的长期规则分别遵原契约。每个 owner 对应自己的 version/CAS 与 receipt；允许同屏展示或按一个明确用户意图提交符合原契约的组合，不将一个批准隐式扩展到其他权限/目的地/制品。批准拒绝或过期保留原有效状态，未获准对象存在性不泄漏。

```mermaid
sequenceDiagram
 actor U as User
 participant P as Authorized presentation
 participant H as Trusted application handler
 participant O as Domain owner
 participant R as Reactive / Context
 P->>H: Request exact preview or review
 H->>O: Resolve authorized candidate and basis
 O-->>P: Scoped view / reviewRef / allowed actions
 U->>P: Explicit confirm / reject / adjust
 P->>H: Typed intent + reviewRef + requestId
 H->>O: Verified caller and trusted intent / expected version
 alt current authorization and exact candidate
 O->>O: Short transaction / CAS / receipt
 O-->>P: Committed receipt or accepted operation
 O->>R: Relevant invalidation / next lawful view
 R-->>P: Current owner state
 else stale, revoked, conflict
 O-->>P: Safe refresh-required or unavailable
 end
```

提交前固定用户刚看到的候选，等待响应时不自动改变其含义；调整生成新候选，旧确认不可用于新候选。若事实变化仅属已确认规则下正常动态匹配，不要求逐对象确认；正在审查的预览若关键基准/影响范围/语义发生有意义变化须新预览，按 DD06 精确 basis/expiry 处理，不隐式放宽。submitting 禁重复点击但不是后端幂等保证；同 requestId 同 digest 重试查原 receipt，异 digest conflict；网络 timeout/未知结果先查询 owner receipt，不新建 request 盲提交；accepted/running ≠ completed。取消仅按真实 owner cancel/disable/defer 语义，关闭面板只是关闭，不自动否决/撤销或删除；未提交草稿可丢弃；已提交事务不能靠关闭 UI 撤回。所有响应以 request generation、当前 caller/scope、basis 验证，旧结果不能覆盖新界面；撤权立即清除受管预览/引用/缓存并阻断在途确认。错误状态区分 refresh-required、unavailable、unsupported、operational failure、unknown outcome；不凭前端缓存恢复旧批准。底层审批/实例状态按原 owner 事务恢复，不新增全局 review state machine。

#### 6.3 企业接入：复用已批准资产与未知平台两条路径

A 已有目录制品：用户选择获准企业资产空间/entry→CatalogService.refresh/resolve→AdapterManager.inspect（精确 artifact/version/digest、信任、能力/依赖、覆盖限制）→显式 install→IdentityBindingService.verify（获准实际 credential slot/源账号，不由模型填写秘密或猜身份）→configure→enable→独立 authorized baseline。安装、身份核实、启用、覆盖/运行健康分别呈现；不把“已安装”显示成“已连接/已同步”。若能证明持久许可且用户明确启用，可按既有 owner 顺序减少重复弹窗，不自动扩大权限。认证通过不保证所有能力可读。凭据仅在可信 Broker/本地安全入口输入，禁止发送到 prompt、聊天记录、review DTO、日志。

B 未知平台：用户明确目标/平台/获准方式→ED02 start/execute/checkpoint→必要语义问题集合→finish/候选 Profile→ED04 start/build/submitCandidate→独立 V1–V4/安全报告→获准维护者 exact approval/release→A。不是每个平台都从零生成 Adapter；已批准可复用能力先使用。若部分能力独立可证，通过原依赖闭合规则交付；未知与不支持清楚标记，不能用总百分比伪装成功。用户个人无维护者批准权时只可等待/获准反馈；不能让其普通个人安装按钮替代企业发布。运行同步由 Adapter Runtime 执行，不依赖 Agent 持续会话。

知识核实组件针对 ED02 InspectionQuestion（id/claimRef/question/evidenceRefs/impact/resolution/reviewRef），展示：真实获准证据与适用流程/版本；待区分的含义、反例、影响的 capability；选择 verified（具体语义值）、rejected、unknown 或暂缓；文字备注是证据候选，不是权限。可将独立问题分组并一次提交明确答案，分别记录核实结论及合法范围，阻塞问题必须处理或排除受影响能力。例 L/X 同 status=30：L 开发完成，X 待代码评审，未获证 Y 不映射。禁止用“30=完成”一次核实覆盖不同 workflow；人核实业务含义不等于独立验证通过。Builder 完成后维护者 review 显示 artifact/SDK/profile/rule 版本、适用能力、独立验证结论、限制及相对已批准版本差异、批准对象 digest；不显示隐藏 oracle/未经授权测试数据。修改字节或依赖必须重新验证/审查。普通成员看到合法安装状态/覆盖，不读取维护者私有审查记录。

#### 6.4 个人感知：结构化预览、直接操作和可逆版本

复用 PER-002 ApprovedSelector/PersonalRule/ProfileProposal、DD06 previewProfile/confirmProfile。手动规则编辑器仅展示可信已批准且当前授权的 selector/trigger（对象、系统、真实角色、直接必要关系、事件条件、有限持续时间、时效/纳入排除/投递偏好）。自然语言只生成候选；前端不执行任意表达式，不自行计算正式匹配数量、事件资格或风险。后端以同一规则求值器与授权 basis 比较 before/after，输出匹配理由、纳入/移出/保留、允许的提醒策略变化、冲突/未知/覆盖；数量仅在对应合法范围完整时精确，部分覆盖标已核实数量与限制，不回显被隐藏项。预览不启动越权采集、不生成通知、不改变当前 Profile；确认 CAS 生效后 Reactive 重算，已确认规则范围内新职责自动纳入，首次发现/范围扩大不批量合成实时事件。

固定 DD06 合成例：8 条合法且覆盖完整的进行中需求，旧匹配5，新匹配6=新增2/移出1/保留4；未连接测试源作为独立覆盖限制，绝不加进8条的精确总数。规则“本人负责系统或有已核实直接交付影响；普通部署成功仅历史；对影响测试的部署失败持续30分钟提醒（已确认条件与门槛影响规则）”。UI 展示理由和示例，用户改15分钟→产生新 proposal/preview→确认 exact 版本。确认后展示已生效 profileVersion/receipt，重算当前 view；不是承诺每个失败一定15分钟提醒，源数据/角色/影响未知时依 PER 限制。对象级明确关注/取消/排除不需 Agent；冲突排除需明确修改；临时查询不长期化。查看/编辑/撤销旧规则使用当前授权与语义，undo 是新版本不是回滚企业事实、权限或 seen history。普通成员指出“状态30映射错误”另走 ED07；不将个人确认与企业修订合为一个按钮。企业知识升级保持语义等价规则；无法证明等价暂停受影响选择器并提示重新预览，其他规则继续。无模型时已确认策略、手动关注和有限结构化编辑可用。

#### 6.5 诊断、反馈、恢复与交互状态归属

| 用户看到的现象 | 可信处理及可用操作 | 不能做 |
| --- | --- | --- |
| 认证过期/身份无法核实 | 当前实例停止不合法读取，连接入口重新认证，验证账号/epoch、合法 baseline | 用旧账号游标继续、要求模型接收 token |
| 403/权限撤销 | fail closed、立即清除受控视图及相关动作；只提示合法范围内的不可用/申请正常授权路径 | 把隐藏对象数量或旧详情返回 |
| 限流/连接失败 | ED05/06 按既有重试/暂停/退避，显示当前合法健康及下次机会（若可证），手动重试需 owner 许可 | 无限自动重试、假装同步成功 |
| 局部覆盖未知 | 合法独立能力继续；标出确切可证覆盖限制、原因、补充证据/接入入口 | 将缺失当零、删除或完成 |
| 疑似业务语义问题 | ED07 submit/triage，当前事实/证据的安全引用、用户描述与影响候选 | 普通反馈直接修改正式状态或自动外发 |
| 已核实知识错误 | C08 guard 隔离受影响输出；维护者 impact/revision/独立验证/批准/升级/实际 correction receipt | 仅因升级完成宣称恢复，回滚已知错误 |
| 个人提醒不符合意愿 | PER-002 直接对象操作或结构化策略预览；现行风险仍独立 | 触发企业 Adapter 修订 |
| 构建或安装中断 | ED04 attempt/ED06 journal 与真实 receipt 恢复，重新核验当前输入/权限/版本 | 自动重放未知副作用、根据聊天总结补写 |

从 Atlas 详情选择“这条信息有误”时，先获准展示当前对象/事实/源证据/规则版本及诊断，用户补充具体错误、影响与可核实依据；在已授权条件创建本地 FeedbackRef。导出/提交给企业维护者是独立 T05 §5.6 previewExport/confirmExport（明确目的地、精确允许字段、当前许可/digest/expiry），默认不自动外发；未授权数据/凭据禁止写入报告或模型。正常源变更、操作故障、语义缺陷、个人偏好分类沿 DD08 §3/ED07，不要求每条反馈经模型；未知保持待核实。case 状态与实际实例恢复分开；U 修复不宣称 V 已修复，关闭必须有对应 ClosureEvidence。诊断只输出可行动 typed reason、影响范围、last verified time（若获准）、合法 next actions；不把内部 stack/raw response 当 UI 或 tool output。

#### 6.6 代码承接与独立验收

按 §13/22 已有路径：presentation/features/integration（catalog/instance/operation status/knowledge review/feedback export panels）、perception（profile editor/preview/reasons/receipt）、binding（业务定位）；公共 experience/client-view 中仅抽取真实共享的授权 query、typed mutation/receipt reconcile、request generation 和错误呈现；composition 复用 §5.2 registered descriptors；dsh-plugin/client/surfaces 原生会话/本地专业入口，backend trusted gateway 映射已声明 command 到 worknerve 各领域 application owner。纯 rule/approval/credential/fence/authority 在后台，不在 React reducer 或 model tool 里。保持一个领域权威，不为所有表单建通用 approval service/表单 DSL 或新的跨域持久工作流。当前仅候选模块名，不创建空目录、依赖或任务。

测试沿原 ED02/04/06/07、T05、PER-002/005、CTX、C08、FR-01/07–13、P2 的对应项：①已批准制品 A 路径不重新调用 Builder；安装/认证/启用/覆盖分开，源失败不回滚独立实例；②L/X/Y 同状态不同语义，unknown 不能通过映射，普通核实不能代替维护者精确批准；报告/digest 改变拒绝旧审批；③批量答题 skip/close/timeout 非同意，原生 late reply 不隐式唤醒 Agent 或重放工程；④preview 5→6 /调整15分钟/未确认/拒绝/过期/并发两 surface/重复提交/断线未知 receipt/撤权/语义升级，确认前无 Profile 变化，确认后确定性运行与新匹配；⑤部分覆盖不伪造全量，UI/model/history/export 各目的地真实隔离；⑥普通对象关注不强制重复审批，查看不清风险，个人反馈与企业语义错误分流；⑦关闭会话后以 owner checkpoint 重新进入、取消与迟到结果、安装失败、修复 guard 和 U/V 独立验收；⑧既有 Atlas 视觉/手势/动效不变，真实 DSH native/local confirmation、焦点/卸载、无模型降级与 Windows 测试。使用固定独立 oracle、真实宿主 trace 和权限负例，不能靠组件截图或 mock 证明可信确认。实际宿主 API、UI-only/credential、独立验证环境、真实企业授权、性能均未实证；若关键隔离失败，按 GOV-003 复审受影响装配而非降低门槛。

本轮完成 DD09.4 静态候选软件交互接缝、具体页面职责、命令/回执及失败恢复设计；不宣称正式 UI 定稿、实际工程完成、T05/T06 退出或新任务授权。未运行代码/浏览器/独立 Agent 或 Mermaid 渲染。下一轮 DD-09.5 前端工程闭环及 DD01–09 贯穿审查：整合已有契约与验收入口、追溯实际工程进度/任务依赖、识别真正阻塞重大设计与可留工程实证项、检查文档引用/状态并经用户确认后收敛，不继续横向扩展专业资源或未来模块。

### 7. DD-09.5 前端工程闭环、装配及 DD01–09 联合执行（Proposed，2026-12-09）

基准 [035cc0b](https://github.com/LordVenatagon/dsh-worknerve/commit/035cc0b3e99ec41f41c4554858372f38442198eb)，已读 GOV-001/002/003、TRANSITION、AGENTS、PRODUCT-ROADMAP、FR、§22/1–6。接续用户要求继续详细设计，DD09.4 保留 Proposed；本轮整合运行生命周期、前后端调用及独立端到端证据，不变更已有领域契约，不提前设计完整任务工作台、系统级 Adapter、专业 Fork 或宿主改造，不扩大授权。设计对应 TD02/03/04/05/06/07/08 的部分证据。

#### 7.1 运行组合与生命周期

按 §13/22 原候选包及源码 DAG，业务内核由可信 backend composition 装配，宿主 client module 装配 presentation，Agent 会话由 DSH 原 owner 管理。下图为运行组合而非源码 import 图；模块不要求同一进程，物理拓扑依 DD01/02/§13 实证。

```mermaid
flowchart TD
 subgraph DSH[DSH native host]
 NAV[Navigation and resource UI]
 S[Session and Agent owner]
 CP[Native plugin composition]
 end
 subgraph P[Presentation]
 A[Atlas]
 B[Session business components]
 C[Integration and settings]
 V[ViewClient / Locator / interaction lifecycle]
 A --> V
 B --> V
 C --> V
 end
 CP --> A
 S --> B
 NAV --> C
 V <-->|typed view / command / receipt| G[Trusted host gateway]
 subgraph W[Independent WorkNerve core]
 CX[Business Context]
 PE[Perception]
 BI[Binding]
 AD[Adapter runtime]
 IN[Integration and Evolution]
 AU[Authorization]
 R[Reactive Kernel]
 DK[Data Kernel and Transaction / SQLite]
 CX --> R
 PE --> R
 BI --> DK
 AD --> DK
 IN --> DK
 AU --> DK
 DK --> R
 end
 G --> CX
 G --> PE
 G --> BI
 G --> IN
 G --> AU
 AD <-->|authorized source access| EXT[Enterprise sources and approved artifacts]
```

生命周期相互独立：业务运行时（宿主仍运行且许可及控制条件满足时持续）、surface mount（卸载释放自身订阅/资源，不停后台）、Agent session（原生宿主决定生命周期，关闭 UI 不自动执行或恢复 Agent）。未来深度融合专业 UI 不改变业务真源。参考 2026-12-09 官方 [React useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore) 稳定不可变快照和 disposer、[TanStack Query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) / [cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) 查询标识及 AbortSignal、[VS Code extension anatomy](https://code.visualstudio.com/api/get-started/extension-anatomy) activate/deactivate/disposables；沿 §22 固定 DSH HostObservable 源码。仅借鉴机制，普通请求缓存/取消不证明实时订阅、数据授权或服务端取消。无新增依赖。

启动依赖序：宿主兼容检查及可信 backend owner lease → 数据库打开/版本/迁移/恢复 → 授权、guard、身份核实与 operation journal → 必要派生索引及 view basis → 服务门面与合法实例独立 admission → 各 surface 查询。Adapter 初次外部同步不作为所有查询开放的 barrier；未获可证覆盖时明确 unknown，不伪造空数据；授权待核实的 partition 不交付，其他合法 partition 可以继续。数据库/迁移不安全、可信 caller 不可证明时相应数据面拒绝，不以旧缓存启动；宿主 slot 不兼容时不注册该 surface，独立已授权 backend 是否继续取决于实际宿主许可。宿主完整退出不承诺后台运行。停止顺序：关闭新 admission、失效受控 delivery，停止调度、取消/记录在途外部操作、排空可完成短事务/保留未知回执、释放订阅及组件注册、关闭 owner/DB；超时恢复通过 DD01/05/08 journal，禁止盲重放外部副作用。所有 worker/owner lease、migration/fence 恢复复用 DD01/02，不新增 lifecycle authority。

候选私有 runtime diagnostics（非公开 API）：runtime=starting/available/blocked/stopping；每 instance/capability 使用原 owner 健康及 coverage；每 view 使用 §22/2 ClientViewState；业务状态仍来自来源。组合 health 为只读诊断，不新增可写全局状态机。进程重启时 view generation 全部失效；恢复的事实不自动生成实时 occurrence。若断线无法证明当前授权即清除；若仍可证且策略许可才显示明确 stale。真实宿主长驻、两个 owner 并发打开同一数据库、故障注入及 shutdown 需要实证。

#### 7.2 前后端联合执行与一致性

```mermaid
sequenceDiagram
 participant S as Source
 participant A as Adapter runtime
 participant T as Trusted transaction
 participant R as Reactive kernel
 participant V as Context and Perception
 participant C as Scoped ViewClient
 participant U as Atlas or session UI
 S-->>A: Authorized source change
 A->>T: Candidate + basis and C08 fence
 T->>T: Validate and atomically commit facts/checkpoint/receipt
 T-->>R: Committed affected keys
 R->>V: Recompute actual dependencies, publish coherent authorized basis
 V-->>C: Valid delta or invalidation
 C->>C: Check generation, scope, base revision and current guard
 C-->>U: Publish atomic view, affected selectors only
 alt explicit user action
 U->>C: Typed command with stable requestId
 C->>V: Trusted owner dispatch via gateway
 V-->>C: Committed receipt or current operation reference
 else gap or current permission unknown
 C->>C: Invalidate / clear as required
 C->>V: Fresh authorized snapshot
 end
```

所有视图消费复用 DD04/06 与 §22/2：scope key 不只是 entity id，包含可信主体、授权范围、purpose/destination、查询 fingerprint、必要版本；mount generation 与后端 fence 不同。500 行单一改期只更新实际受影响对象及依赖（不能强行限制为一行）；同一次 view 原子发布，selector 优化不得暴露半状态。保留摄像机/选择/滚动合法位置，不重新 mount 全场景，不把 UI render 当业务事件。Atlas、会话均可独立订阅；同一 occurrence 可多处呈现但 seen receipt 唯一且必须显式触发，独立风险不清除。UI command 不直写 DB 或预测正式完成；profile/approval 按 §22/6 exact preview 与 CAS，timeout 先查同 requestId receipt，accepted != completed。Scope 切换取消旧查询和在途渲染，迟到结果即使 revision 大也拒绝。禁止把 React Query cancellation 或前端清理视为服务器授权校验；真实 delivery fence 仍在 DD02/04/07。

#### 7.2.1 Host Bridge / Context / Presentation 联合交付收敛（2026-12-09；Proposed）

基准 `f9eee46871cc6c4f2f9776f113eab98a926607da`；接续 §16.3 可靠消费，复核 DD02/04/07/09、J03 §6.5.4、J06 F1–F5、GOV002/003、CTX/PER/C08/FR/P2/EP。目标不是增加一套 RPC 或前端数据框架，而是确定 M1/M2 共用的最小跨进程、授权读取与原生交付切片。具体私有 envelope/函数命名由工程落实；不修改 rc.2/SDK ABI、不重新开启 T04、不变更产品范围、P2、工程授权。整体仍待 J06 确认。

**A. 运行分工与选择。** DSH Cordis/native bridge 持有真实 caller/session、route/retention、host supervisor 与实际 sink 的本地入口；WorkNerve trusted core 持有事实、权限判定、持久 fence/receipt、业务投影与调度。优先原生 fork inherited IPC + 白名单类型化请求/响应/订阅控制，Effect Scope/Queue 管 core 侧生命周期、有界并发、取消与等待；不额外引入 Effect RPC/Cluster、gRPC、独立 WebSocket 服务或通用 event bus。宿主到浏览器沿实际 DSH native transport/slots，不能把 fork IPC 当浏览器协议。Node [child_process](https://nodejs.org/api/child_process.html#subprocesssendmessage-sendhandle-options-callback) 的 send/backlog 与 callback 是运输机制，不证明业务提交或 host acceptance（本轮公开查到 Node24/25 文档，目标 Node26 精确 API 待 Host Lab 核验）。真实 DSH 若不支持候选链路，比较现有 J02 可信进程内备选，不用开放本地端口绕开身份与权限。所有语义、资源/权限边界保持，即使换 transport 也不新建第二领域 API。

| 消费类型 | 最小默认机制 | 不能推导的事实 |
| --- | --- | --- |
| 固定授权查询 / UI 订阅 | 先证有界 invalidation + fresh authorized Snapshot；同 stream 的 Delta 仅在 C08 连续、基准、原子更新与恢复实证后使用；无 push 时合法有界 polling/明确质量 | 收到唤醒不是正式事件、缺更新不是删除、snapshot 不是 seen |
| 命令 / 安装确认 / seen | 原 owner 的 stable requestId、exact digest 和 durable receipt；超时查询原操作，未知不盲重试；有副作用的命令不因断线自动重发 | IPC send callback、取消、UI 成功动画不是业务 commit |
| Agent 显式 Context（D1） | 获准原生工具调用，针对可信会话及用途生成最小必要结果，在实际 tool result / retention sink 验证准入 | Native tool 注册成功或 result 返回不证明隔离、模型已读或历史可召回 |
| Agent 自然边界（D2/D3） | 保留候选；只在实际宿主 hook、目标/保留和共同排序可证时启用；不得启动空闲模型 | dirty/hint acceptance 不证明全部事实已交付 |
| Agent 活动 / PER 正式事件 | 可信 durable observation/occurrence/consumer progress 沿 DD07/DD03/DD06；UI 可丢帧，但不得丢 backend 义务 | UI subscription、接收/绘制或普通 ack 不是正式事件/已读/外发回执 |

连接建立由实际 supervisor 确定进程实例及 inherited channel；握手核对版本、能力、incarnation、最大消息/在途/并发/订阅及兼容性；不接受浏览器/Adapter 自报 principal、任意 SQL 或任意 method。correlationId 只关联本次传输；command requestId 与 exact digest 是业务幂等，stream incarnation/revision 是获准 view 连续性，各不替代。消息收发双方限制字节与队列；send=false/队列超限停止继续排入 bulk，合并同合法 scope 的 invalidation，取消过时 query，丢失连续性则明确 reset/重取；不静默丢 command receipt、正式 occurrence 或撤权。不能确保控制信息优先或在实际 sink fail closed 时，关闭相应连接/交付并进入 H2 blocked；仅设置队列优先级并不证明跨进程共同排序。重连建立新 incarnation，拒绝所有旧响应/回调，查询命令回执和重取基线，绝不重放未知副作用。

**B. UI 读模型与净收益。** §22.2 ViewClient/immutable ViewStore 是唯一 presentation 授权 view 适配边界；初始使用 React [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore) 的稳定 cached snapshot、subscribe/dispose，局部 hooks/selector 与共享原子 view commit；不默认叠加 Redux/Zustand/TanStack DB 或将所有 view 复制进 TanStack Query。TanStack Query [cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) 和 query-key/refetch/cache 有实际复用价值，但普通取消可能恢复之前的状态，不能作为撤权清除机制。若确有独立非权威查询（例如获准的制品目录/诊断元数据）并实测有净收益，才采用 Query、强制当前授权 key/expiry/clear；不成为 M1/M2 前置。宿主 React 与实际客户端 transport、renderer/Motion 仍由 H5/Render Lab 验证，保持 DOM/SVG 与 PixiJS 对等候选，不因简化 store 降低 P2。表单、手势、镜头与动画保持本地，业务结论/资格来自 owner。没有第二客户端 canonical DB、通用同步框架或统一所有状态的 store。

工作台订阅以已获准 query/scope/destination 为 key。open 时先登记 wake/dependency、读取一致 snapshot/head、复查 head 与 fence，再交付；变化只提示已授权 view 的失效，隐藏变更不发可推断计数/空通知/公共 revision；客户端仅对当前连接/请求 generation 应用获准完整 snapshot，并按稳定 ID + view 内容/版本复用未变化 slice；刷新保持镜头/合法选中，不能每次整体重挂载。若仅收到 invalidation 而尚未取到新数据，旧数据只有在许可及明确时效策略仍可证时才可标 stale；许可未知或已撤销立即清空视图、派生索引、浮层、选择和在途渲染。实时提醒不从 snapshot 差异反推：PER 持久 intent/eligibility/occurrence 与合法事件交付独立，初次/重连/过时历史不触发实时动效；同事件在多 surface 展示仍用同一正式身份，显式 seen 调 owner。若实际通道只能取 baseline 无法证明实时交付，仍保留合法当前观察/历史，但实时验收保持未通过。snapshot path 性能不达 P2 时先定位 query/selector/渲染，再有界验证 C08 Delta，不预建第二生产方案。

**C. 不可逆交付与撤权。** 复用 J03 §6.5.4：核心准备结果及 fence 不代表实际交付授权。以下图中分隔线是实际控制边界而非新模块。
 
```mermaid
sequenceDiagram
 participant U as Atlas or native DSH tool
 participant H as Host Bridge actual sink
 participant W as WorkNerve trusted core
 U->>H: Allowed typed query / native invocation
 H->>W: Verified caller scope and destination
 W->>W: Authorize and capture compatible basis
 W-->>H: Prepared scoped result / matching basis
 alt Known invalidation before actual sink
  H->>H: Close admission / invalidate queued results
  H-->>U: No old payload / safe unavailable
 else Proven current ordered sink admission
  H->>H: Check actual route retention and applicable fence
  H-->>U: Authorized acceptance
  H-->>W: Matching acceptance evidence if supported
 else Ordering or destination unproven
  H-->>U: Block affected sensitive route
 end
```

跨进程所有相关 invalidation 与实际不可逆 sink 的顺序必须可证明，不能把仅 core 复验、短 TTL、IPC token、客户端清理或人工确认当证明。沿 H2 记录 known-at / gate-close / durable revoke ACK / actual acceptance；能够由原生受控边界共同排序才允许相应敏感路径。若 revoke 先线性化则旧准备结果不得进入 sink；若实际合法 acceptance 在先，则记录已交付，不能承诺撤回宿主历史/浏览器已有内容。若失效发生在 core、host 不知且仍可能交付，便不能声称 fail closed；阻断对应路径，不扩大权限；D1 自身也需证据，不能证则仅保留已验证合法人类视图或无该能力。普通 UI 清除与撤权前合法披露是不同验收。Effect cancellation、native transport receipt、Context hint receipt、PER seen 与 DB durable receipt 分开。

**D. 合流实现与验收（复用 J03 XCON、J05、H1/H2/H5/DP02/DP04，无新增门槛）。** M1 合成骨架只验证 typed facade、模拟 caller/destination、scope/connection generation、bounded queue、取消/卸载和独立 fixture；M2 接 R-101：500 需求中改期、失败/恢复，用户 A 当前业务视图与 Agent D1 可独立读取，同一合法事件显式 seen，不向用户 B 暴露隐藏信息。真实宿主工作包须以批准的目标 release 验证 native slot、真实 caller、真实 tool result 与 model/history route、actual sink 竞态及资源，不能用 stub acceptance 代替。关键故障：① register 与 snapshot 间提交不漏；② 同 scope 旧 generation/旧 incarnation 晚到拒绝；③ overflow/reset 后完整获准 baseline，隐藏变化无对外 oracle；④ command commit 后丢响应仅同 digest 查 receipt，不重复副作用；⑤ prepared→queued→actual sink 间撤权，逐 barrier 证明先后；⑥ 已合法送达后撤权清空受控 view，不宣称召回；⑦ 失败/恢复合并当前状态仍保留正式 occurrence，reload 不重放；⑧ 卸载 UI 不关闭 core，重启 core 不复用旧授权、不唤醒 Agent。使用固定独立预期、真实版本/环境、实际 trace 与 P2 交互对照，未证的敏感路由保持 blocked。H1/H2/H5 与 #10 原独立轨不变。没有真实 DSH/Node26/浏览器、并发/安全/性能实测或独立 Agent，本节是静态 Proposed；不安装依赖、不建任务、不修改协议/实现。下一步集中核对 §12/J06 技术决策、H/DP 依赖和 M0/M1 首个骨架包的明确交接，不再开新 DD。

#### 7.3 联合纵向验收（不是新 FR）

复用 FIRST-RELEASE-GATES 组合 R-101 oracle 和原 DD/ED/PER/CTX/EP/P2。固定合成场景：U 已批准需求与 GitLab，Jenkins 初始不可用；工作台仍加载获准需求，部署覆盖 unknown；R-101 上线计划12-18→12-20，原计划不改，事件时刻与计划日期分离，500行中仅实际依赖重算，保持镜头，实时资格满足才出现原位动效。打开 R-101 当前 DSH 会话只导航、独立授权上下文；切换工作目标不改变历史归因。Jenkins 恢复后重建 baseline，不补发历史；若之后发生真实失败且满足个人策略，按影响时间提醒。用户明确查看事件只一次 seen，风险仍存在；个人策略调整通过预览/确认生效。已知 ACL 撤销时工作台、会话、模型待交付及在途结果均 fail closed，不能以 stale 显示旧内容；恢复授权重新合法 baseline，不重放提醒。模拟知识规则错误时 guard 局部隔离，核实、独立验证、精确批准新制品、运行纠偏回执之后才宣称对应实例修复；不伪造业务退回/完成。

测试证据建议仍挂原任务：
- DD01–05：独立原始输入/期望，提交/checkpoint 原子性、重复/乱序/重启、错误语义、权限负例与 view gap；沿 FR01–04/08/09/11，现有 #8/#10–14 等按实际任务范围。
- DD06/09：固定 oracle 的实时/历史/终态、相关性、seen、独立风险，真实浏览器/Windows 触控板、原 P2 动效/抽屉/缩放/返回及 500 行/资源回归；沿 #17–20、FR13，原阈值不改。首次 baseline 不出现实时提示；重复 mount/unmount 后 listener/worker/timer 数恢复，运行时独立。
- DD07/09：同名 session 真实稳定 ID、双向定位、UI/model/history 隔离、scope 切换、native confirmation、close/resume 无隐式执行；沿 #24–26、FR10；真实 DSH 支持版本和 Web/Desktop trace 是必要证据，harness 不替代。
- DD08/09：已批准制品复用、未知平台独立 blind validation、确认对象变更、失败恢复/修正、反馈目的地；沿 #10–14、FR05–07/08/12，#29 独立验收环境建设按其授权；不可访问真实企业或修改生产。
- 每次运行输出 base/implementation SHA、实际环境和宿主/依赖版本、独立 fixture/oracle 版本、步骤和预期、结果、失败及安全清理证据，引用原 FR/P2/EP。组件截图、通过数量、mock、静态图不能单独证明权限/宿主/可靠性。

#### 7.4 实际代码承接与剩余收敛

当前 main 035cc0b 真实目录 src/sim03、src/sim04、tests/sim03、tests/sim04；package.json Node ^24.16.0 / TypeScript / Ajv、现有 node:test/typecheck，不存在正式 packages/presentation 或 DSH plugin。历史快照的任务状态以 §13.6.7.5.2 最新登记和实际 Issue 为准（#17–20/#24–26 已取消；#21、#27 为 open PR，#29 开放环境任务）；不由 open 状态推断授权或完成度。按 GOV-003 采用目标结构优先，不以模拟目录限制正式结构，也不授权直接重写：先识别已有可复用能力和独立验收；按经确认的目标包、可信 composition 及最小真实纵向路径规划迁移/并存，保留已验收切片和独立 oracle，避免双写权威。工程授权、PR 和实际交付仍以原任务为准，不创建新任务。

剩余重大验证分支：实际 DSH 支持版本/native slot/可信身份/确认/UI-only 与历史隔离；不满足时优先原生安全替代入口，必要时按 GOV-003 提交宿主装配 ADR，不能默许权限降低。SQLite/Node/驱动安全版本、事务与当前 fence 同 owner、资源预算若实证不满足则复审可信运行拓扑；不能默认拆 DB writer 失去撤权时序。SDK 制品隔离/凭据、实际浏览器与独立验证能力不足时对应受影响任务不得 Ready。正式软件包迁移、真实宿主和工程切片的授权/依赖须由 DD01–09 联合交接确认，保留原 FR/P2/EP。未来专业应用和宿主级深度改造仍按 §5.6–5.7 Open，不阻断当前优先切片但不虚报技术设计完成。

本轮仅静态 Proposed DD09.5；未运行代码、真实宿主/浏览器/企业、独立 Agent、Mermaid 渲染，未授予工程任务。下一轮集中 DD01–09 结构/共享契约/迁移顺序/独立验收及 TD01–08 逐项证据审查，确认真正阻塞设计和可留工程实证项；不继续无边界细化或宣告 Theory Complete。

## 工程建设与交付验收

原 §13.6.6–7（DD-11/12）集中于此，章节编号与原标题锚点保留。它们是工程组织、迁移与验收设计的唯一详细落点，不是任务创建或实施授权。当前用户明确暂不生成任务。J04 B.1 保留实际 M0/M1 接手和 #10/PR #21 根配置冲突保护；J05 保留统一验收、独立 Oracle 及证据要求。J01、早期交接审查与独立审计启动说明是可追溯过程记录，最终状态以 J06 为准。

### 6.6 DD-11 工程迁移路径与建设顺序（Accepted direction: architecture skeleton first / implementation Proposed，2026-12-09）

基准 [95b0e9f](https://github.com/LordVenatagon/dsh-worknerve/commit/95b0e9fc8026e441bb4bbfd1f98694b1d5afb1d7)，承接 §6.5 三轮候选联合契约及 §6.2.1 已确认方向；用户继续推进，不等于批准 DD10/11 或自动授权任务。复读 GOV-001/002/003/§8.7 84936e2、AGENTS 3651778、TRANSITION 182eef8（正式结构不受旧模拟布局约束）、PRODUCT-ROADMAP 32c8bd1（Connected Perception 与第一大版本范围区分、EP）、FR 690c240、main tree/package/tsconfig、全部现有 Issue 和开放 PR、五个 TS 源码及 SIM03/04 test/CI。引用原权威任务和验收，不另造版本门槛或重复任务。此处规划当前优先交付切片，不提前建设任务工作台、系统 Adapter、企业写入、专业 Fork、其他宿主、多企业并行或模型决策；第一大版本后续能力仍按路线确认。

**建设顺序修订（Accepted direction，2026-12-09）**：用户明确提出“工程方面我认为可以先构建一个大的架子，毕竟模块方面已经确定，需要的是往模块中填东西”。据此选择正式目标架构骨架先行、并行填充领域实现、纵向业务验证，而不是等每个业务切片才建立已确定模块。替代 [5d6e917](https://github.com/LordVenatagon/dsh-worknerve/commit/5d6e917b96e5250d0845d750b9c1de8e88262eef) 中 M1 按使用时逐个建立已确定模块的顺序，保留基线保护、独立验证、单一权威和渐进切换。确认的是建设方法，不是正式冻结全部示意 ABI、批准新增任务、启动代码改动、安装依赖、合并或变更 #10 盲测。骨架是可编译、可装配、有实际依赖契约和最小生命周期测试的工程基础，不是空目录、假成功实现、未来未确认模块或提前建设全部产品功能；具体交付参数见 M1。与 TRANSITION 中不建空包/空模块原则一致：已确定模块具有明确当期职责、端口及可验证装配，而非占位目录；无明确职责的未来能力仍不建。

#### 6.6.1 实际工程与复用判定

| main 资产 / 实读 blob | 已有能力及复用策略 | 不能直接当作正式产品 |
| --- | --- | --- |
| src/sim03/connector.ts 75e471f | 受控 loopback HTTP、manifest/page/audit、有限 retry/timeout、SourceRow/Checkpoint/SyncFault；复用可验证的序列、分页和错误算法/fixture | 特定模拟协议/来源、整数 cursor 不是通用平台 SDK；真实 Broker/endpoint trust/ACL 未证；不把 loopback 限制直接放宽为任意 URL |
| src/sim03/adapter.ts 1754a32 | mapSource、validateFragment、snapshot、Ajv2020/format，复用实际 rc.2 schema 及闭合校验 | 模拟映射与手写 Fragment 不等通用企业可执行规则/完整所有者权限 |
| src/sim03/runtime.ts 88a54c9 | 通用 AdapterRuntime<Input,Row>、DatabaseSync、BEGIN IMMEDIATE、旧 generation CAS、authorize 回调、提交前 allowed、原子 checkpoint/projection、scoped query | 现有 sim03_checkpoint/workspace/scope/source + JSON 两块，内存 verified/status，source 粒度授权，不等 DD01 完整 fact/receipt/journal、DD02 durable fence 或跨进程真实隔离；不能仅移动文件宣称完成 |
| src/sim04/rules.ts ae1d2fc | orchid/cedar 独立数据规则、materialize、verifySourceVersion、JSON.stringify tuple key；继续用已有合法 codec 及回归向量 | 流程为公开合成 fixture，不作为真实企业语义；未证所有语言/边界 codec 等价 |
| src/sim04/runtime.ts bc5a267 | 复用 AdapterRuntime，个人 scope、并发 ticket/取消、acquisition/personal snapshot 分离 | personal filter 不是完整 PER/CTX，不能用其输出反推所有获准事实 |
| tests/sim03/04 runtime.test.ts 4c07353/1e4e046、oracle.json、模拟 HTTP/scenario、export、benchmark | 保留独立业务预期、异常/重启/撤权/异构/codec，逐切片向新入口做行为对照 | 历史通过不证明新架构已通过；不修改 expected 来迁就新实现，不访问 #10 封存 oracle |
| package.json 11037a5、tsconfig dc421e8、.github/workflows/sim03.yml 0ba3e50 | Node 24.16.0 实际 CI pin、pnpm 12.18.0、TS5.9.3/Ajv8.18/Node Test；strict NodeNext noEmit；锁定安装及 Windows tests | root name 仍 dsh-workbench，只有单包，CI push 仅 engineering/sim03-http 与 codex/sim04；未证明 main/新 PR 自动运行、DSH 兼容或生产构建；更名、workspace 和 CI 迁移需明确范围/回归 |

**Phase III J04 实际状态（2026-12-09，基准 `1b094b7fa39c604658f8a17bd798546f00b4b3e3`）**：main tree 仍仅 src/sim03/04 五个 TS 文件、tests/sim03/04、根 package.json/pnpm-lock.yaml/tsconfig，无 workspace/packages。根 Node ^24.16.0 / pnpm 12.18.0 / TS5.9.3 / Ajv8.18.0；现有 sim03 CI 仅两个历史分支，未覆盖正式骨架 PR。#3/#4/#9 completed；#10 in-progress，PR #21 draft head `8ed5a04f1d173034c02c8f3a303f432e0eaeee62`。公开独立 [A 轨首轮回执](https://github.com/LordVenatagon/dsh-worknerve/issues/10#issuecomment-7509335989) 为 work.read Fail / schedule.read Blocked / 0 Snapshot；[A-v2/B 交接](https://github.com/LordVenatagon/dsh-worknerve/issues/10#issuecomment-7509337539) 尚无后续独立通过证据。#11–14 Deferred（#8 当前说明优先）；#17–20/#24–26 closed/not_planned，非完成，不作为现行任务依赖或可启动任务；#16/#23 需求继续开放。#5 Proposed，真实读取另授权。#28/#29 与 PR #27 治理另轨，不阻塞无关产品工作；#27 草案不覆盖正式 GOV003。未检查未提交工作区、未接触封存 oracle、未运行测试/CI/DSH。旧规划的任务关系及原完整图保留于 [J04 前历史基准](https://github.com/LordVenatagon/dsh-worknerve/blob/1b094b7fa39c604658f8a17bd798546f00b4b3e3/docs/research/SOFTWARE-ARCHITECTURE.md)，以下 M0–4 与 §6.6.4 为本轮现行审计候选，不改 Issue。

GOV-003 比较：(A) 在 sim03/04/05 目录无限叠加：快速局部开发，但模拟机制成为生产真源、跨域/授权/DAG 债务增长；(B) 一次性推倒重写：可追目标架构，但丢失已验证行为、扩大冲突、很晚才可验证真实业务；(C) 首选完整已确定目标骨架先行、领域并行填充、纵向切片渐进替换：保留旧 oracle 与可复用算法，新业务通过可信接口和目标包实现，先用合成对照再切换单一权威。不是机械 strangler 双写/长期双运行；不因为复用省改动放宽安全。§13.6.1–2 的目标 DAG 与 owner 继续约束，代码文件/类/库选择仍由 Codex 在批准边界决定。

#### 6.6.2 迁移的可执行顺序与失败出口

```mermaid
flowchart TD
 A[Preserve accepted SIM03 / SIM04 oracle] --> M[Verify baseline and toolchain]
 M --> P[Executable confirmed-module skeleton in isolated branch]
 P --> D[Data / transaction / auth / reactive]
 P --> E[Adapter / integration / evolution]
 P --> C[Context / perception / binding]
 P --> U[Presentation / DSH backend and client]
 P --> X[Public adapter seams and approved fixture]
 B[Existing SIM05 independent FR05] --> F[Accepted exact candidate / ABI evidence]
 F --> I[Shared integration and real SDK / executor activation]
 D --> I
 E --> I
 I --> V[Authorized read-unit vertical slice / differential oracle]
 C --> V
 U --> V
 X --> V
 V --> R[Joint recovery / security / P2 / pilot evidence]
```

图为骨架及实现的工程依赖，不替代 Issue 完整验收依赖。获独立授权后骨架可在隔离 branch/worktree 与 #10 并行设计构建；不得改变 #10 已冻结输入、共享 SDK/lock/CI、候选或 oracle，不提前合并冲突修改。F 是实际 ABI 定稿及共享整合的前置，不要求其前的骨架、纯领域测试与 host probe 等待。任何跨分支合流须重新核对 #10 exact candidate/approval、实际最新 main 与用户授权；若 ABI 不相容，先修适配并重验，不修改 oracle 或降低门槛。
- M0 基线保护：核对实际授权分支和工作区，锁定 #4/#9 接受的 commit/测试/协议原件、#10 exact candidate freeze/report/approval 状态；在独立 worktree 按实际 package/lock/CI 跑既有 typecheck/test、独立参考 Python oracle 与 Atlas 原始回归，记录实测环境/失败，不以本轮静态检查替代。不要求重做已验收范围，变更触及旧行为才跑相应回归。受影响代码无法复现基线则停迁移相关部分并核实，不修 expected。工具链版本按 §12/H1–5 真实宿主及内网 npm 镜像兼容；先保留现有 Node/pnpm/TS 和 tests，再按实证批准兼容升级；确认实际 SQLite runtime（SELECT sqlite_version 等）、WAL 适用性与安全修复；不能从 Node 或包名推断。当前 CI branch filter 不覆盖新迁移 PR，拟在获准共享基线任务中补相应固定入口/独立检查、least privilege、锁定安装、无 secrets/hidden oracle、必要 Windows 环境；不修改 #10 独立验证 CI 或 #27 治理状态，不宣称新 CI 已运行。
- M1 **完整已确定模块的可执行工程骨架（Skeleton milestone，细节 Proposed）**：按 §13.6.1–2 / DD01–10 建立 contracts、adapter-sdk、adapter-executor、worknerve、presentation、dsh-plugin（backend/client 独立编译入口）、public-adapters 的明确布局。worknerve 一次建立四 kernels data/transaction/authorization/reactive、六 domains adapter/context/perception/binding/integration/evolution，以及 capabilities/runtime/infrastructure/composition 的实际边界。public-adapters 是平台项目集合；首个 GitHub 目录/包仅在有获准接口与合成 fixture/独立编译责任时建立，不自动调用 GitHub，不预建 OpenProject/Jenkins 等空包。各模块交付 owner 说明、窄 TS input/output/port、可注入依赖和至少一项该边界的编译或装配测试；已有权威接口直接引用，未实证 ABI 标候选、保留适配接缝，不把所有文档示意类型复制成不可变公共 ABI。contracts 复用唯一 rc.2 schema/codec、Ajv 与现行 Result/Failure；SDK 的真实对外 ABI 待 #10 exact evidence，executor 外部执行未隔离验证默认拒绝。定义 backend composition root、统一资源生命周期 start/stop/dispose、可信 facade 静态入口、最小诊断及 host port、client view provider/test fixture；禁止模块自己创建生产 DB、重复权限真源、通用 service locator、运行时任意 handler。所有实际配置未验证、未实现功能返回明确 unsupported / unavailable 或 blocked（依原 C08 安全映射），不返回假 empty-complete、success、批准或生成业务数据；未验证授权 deny；mock 仅 test/dev harness、与生产编译隔离，不允许 mock provider 被正式配置选择。骨架可执行性指本地合成 harness 启停、注入获准 fixture、合法静态接口调用与故障退出，非可投产/真实 DSH 兼容；实际 DSH adapter 需 H1/H2，真实 executor H4。一次性确定物理 import DAG、pnpm workspace/exports、root typecheck/test/build/architecture-check（命名候选）、backend/client TS 图与打包产物检查、禁止 SDK/浏览器导入可信内部/秘密/Node storage，负例确保检查器确实拒绝违规依赖；按 §12 已确认现代版本及轻量 Nx 工程编排方向构建，Effect/TanStack/Rust/新依赖按 H1–5 实证而非默认装齐。M1 退出验收：全 workspace 干净锁定安装/类型/构建/依赖检查；每一已确定模块存在实际端口/装配或隔离测试；故意逆向 import、伪造 scope/确认、未实现读取/执行等被拒；合成 runtime 重复启动/关闭、局部 unavailable、资源释放且无真实网络/模型/凭据；既有 SIM03/04 及 schema hash 回归，Atlas 原件与原 P2 覆盖/原 oracle 保持；交接记录 module owner/入口/依赖/完成与缺口，标为 skeleton 而非功能完成。M1 不建设全量 SQLite DDL、所有算法、真实企业连接、完整 UI、任务工作台、系统 Adapter、模型决策或尚未确认后续模块。允许工程人员在已确认契约内自行细化可逆目录/函数。由于这是跨所有轨的共享实际工程产物，建议一个独立的基础骨架任务候选归 #2（关联 #8/#16/#23 及现有任务），明确 scope、独立分支、共享修改 integrator、#10 合流门槛及退出证据；不能机械拆每个模块成新 Issue，先查重及确认授权后创建/Ready。此轮只记候选，不创建任务。
- M2 在统一骨架中并行填充、以首个合成纵向切片验证接口：选 R-101 read unit 的 HTTP→validated candidates→authorization/current fence→atomic facts/evidence/event/checkpoint/receipt/journal→authorized query，以固定 rc.2/SEM/C08 和独立预期验证正常+分页失败/旧 epoch/duplicate/lost receipt/crash，至少覆盖 XCON-01–09 适用边界。先短事务和显式依赖失效，运行机制以 §12 修订 Effect 4 首选对照（待确认）及 H3 实证为准；不同时强制 Effect/TanStack DB/worker/Rust 等。现有 SIM03/04 oracle 使用同一个独立 fixture 驱动旧/新实现，各自隔离临时 DB、固定时间/输入；可证规范化仅对内部生成 token/时间等非语义字段，独立期望覆盖 identity、authority、quality、event/occurrence、checkpoint/negative outputs，不能只旧新相同（旧也可能错）。不是双重请求真实企业或双写生产。已有 SIM04 collectionKey 与真实协议键测试继续，若需变更按 C08 ADR+授权 resnapshot。新 slice 独立通过后才改对应 consumer adapter；原源码/回归仍保留至覆盖及迁移安全获准，不提前删除历史。
- M3 **完整 Connected Perception 领域实现并行填充、按证据合流**：在 M1 统一骨架的既定职责内推进制品信任/安装/隔离、真实采集与纠偏、授权 Context、确定性感知及个人状态、Atlas 观察体验、DSH 原生身份/绑定/活动/交付、长期可靠性。#11–14 仍 Deferred，按 #8 原验收与实际 ABI/依赖重新核对是否保留任务范围，取得独立授权才启动；#17–20/#24–26 仅历史验收追溯，能力由 #16/PER 与 #23/CTX 承接，不复活旧任务。Atlas 依产品路线 2026-12-09 Accepted 替代原则，以原 P2 每项等价或更强的体验证据为准，非逐像素固定；使用合成 authorized Provider 与正式后端并行，真实宿主和 Render Lab 仍需实证。H1/H2 探针、独立纯规则/合成界面可在不涉及冻结 #10 资产时申请并行；H4 未证明隔离则禁止不可信执行，H3/H5 证明真实可靠性，敏感交付不具备 J03 共同排序证明则 blocked。V1 model evidence 仍被动记录、非前置，不预建 matcher。
- M4 联合端到端与平台接入：原 #5 GitHub 先行，OpenProject（或经确认替代 Jira）、Jenkins 为后续候选，至少三种真实公开产品的授权运行验收（GitLab 为可选第四候选），EP-01–08 全部证据聚合。真实来源不替代合成独立 oracle，真实未知企业试接入仍需单独授权；#10 完成后只能在获准环境做探索性指定平台审查，不等可持续试用。正式 FR-01–13/P2/S0–10 不减少，不将试接入等同发布。

#### 6.6.3 数据迁移和切换规则（不批准破坏性迁移）

当前代码仅见模拟 SQLite sim03_counter/sim03_checkpoint/adapter_snapshot_revision。记录含 workspace/scope/source、epoch/generation/identity/rule/cursor/at/checkpoint JSON/projection JSON；现行同一事务 upsert 和 scope counter 已受模拟测试，不具备完整持久 C08 grant/guard/receipt/journal 或新版身份映射证据。默认合成 DB 是测试资产，创建独立新数据库由原 fixture 重放获准数据，不自动导入用户本地私有数据库/真实 token/旧授权；先确认是否真的存在获准需迁移的非模拟数据。若需要保留，必须另行明确范围/批准/备份和保留策略：
1. 在独立备份/只读输入上检查 schema version、integrity、来源、真实账号/partition/instance/规则版本、稳定 identity/codec 和游标契约。只迁移可验证且当前授权的数据/lineage；未知字段/身份/旧 raw secret 不复制，无法证明等价的 cursor 和 derived cache 重新基线；不能从旧 epoch/generation 恢复有效权限，保留合法历史不制造事件。真实资料不进 GitHub/CI。
2. 可信单 writer 暂停受影响 admission/delivery，持久迁移 intent/版本与恢复引用；在隔离新 store 或 copy-on-write staging 建新 schema 与合法索引/数据；独立校验引用闭合、计数/权限、稳定 refs、fact/receipt/checkpoint、当前授权和新 owner compatibility。失败保留原 store，不开新入口。
3. 验证新文件/字节可读且持久，再经可信 active store/pointer+new generation+journal receipt 切换（具体可证明文件系统/DB 协议按 H3）；只一个生产 writer，旧写路径失效；禁止假称跨文件系统自动原子或一边复制一边继续写。已迁移的授权消费重建新基线，不重播历史动效；旧句柄失效。
4. 切换前失败可保持仍合法旧版；切换后先核实 durable pointer/receipt/当前权限，恢复已提交版本或显式 recovery-required。不能简单用旧 DB 覆盖已提交新业务数据、恢复旧权限或已知错误；真正安全 rollback 只在可证兼容、未丢新事实及当前信任授权成立，使用 fresh generation；否则保持停用/重新获准基线。破坏性清理与实际迁移另行授权。此轮无真实 DB、备份或迁移操作。


#### 6.6.4 Phase III J04 并行建设与合流契约（Proposed，2026-12-09）

基准 `1b094b7fa39c604658f8a17bd798546f00b4b3e3`；承接已确认骨架先行方向、J02 A–G 和 J03 §6.5.4（仍待重大决策明确批准）。以产品实际工程依赖替代历史按 SIM/DD 划分的工作轨；本节仅规划当前 Connected Perception。先完成共用骨架、再将实际领域能力按 owner 并行填充、以纵向切片合流；不等所有领域完工才开始集成。不存在新增正式 Issue/授权/分配，#11–14 暂缓，#17–20/#24–26 不恢复。原历史安排见 [固定基准](https://github.com/LordVenatagon/dsh-worknerve/blob/1b094b7fa39c604658f8a17bd798546f00b4b3e3/docs/research/SOFTWARE-ARCHITECTURE.md)。

**A. 一次性建设的 workspace 形状（目录/命令为候选，可逆细节由工程选择）**

```text
packages/
  contracts/             # canonical schema binding / private-versioned DTO
  adapter-sdk/           # actual ABI protected by #10; no competing public SDK
  adapter-executor/      # controlled boundary; unavailable unless trust proven
  worknerve/
    src/
      domains/
        integration/     # artifact / instance owner
        adapter/         # read-unit / checkpoint / coverage
        context/         # authorized read / query / subscribe
        perception/      # profile / evaluator / observation / delivery
        binding/         # verified association / attribution
        evolution/       # feedback / correction orchestration
      kernels/
        data/            # canonical facts / identity / evidence
        transaction/     # thin shared mechanism, not independent authority
        authorization/   # policy / scope / fence / guard coordination
        reactive/        # bounded change / dirty / due coordination
      capabilities/      # fixed typed public application facade
      runtime/           # minimal lifecycle / cancellation / scheduling
      infrastructure/    # trusted concrete store / ports
      composition/       # sole business composition root
  presentation/          # Atlas + authorized view provider
  dsh-plugin/            # separate backend/client entries, native supervisor
  public-adapters/       # actual platform projects only after authorization
tests/
  sim03/ sim04/          # preserved existing independent regressions
  architecture/         # actual resolved dependency/bundle positive+negative
  integration/          # synthetic vertical / failure / recovery
  fixtures/             # public synthetic only; no #10 sealed oracle
src/sim03/ src/sim04/    # legacy reference until replacement proof and approval
```

骨架每模块至少包含真实 owner/窄端口、可编译代码、composition wiring 或单独装配测试；不为所有子层建立空目录、不复制整个示意 ABI。当前允许一条合成最小路径启动、授权 fixture query、明确 unsupported、取消/停止、局部失败；test harness 可提供获准合成数据，生产默认 deny/unavailable，禁止伪 success/empty-complete 或生产配置选 mock。contracts 只复用 reference/S1-RC02-05/schemas/protocol.json 唯一 schema 及已证 codec；`adapter-sdk` 的正式出口须等待 #10 exact accepted ABI/授权合流，在隔离骨架分支只用私有窄适配接缝，不复制/发布竞争 SDK，不改 #10 冻结 package/lock/CI/制品/候选。后端入口进程内与独立可信进程共用业务装配，J02-G 尚未最终部署批准；不得提前实现两套业务内核。依 §6.1–3 J02 DAG 与 J03，实际 source/alias/re-export/dynamic import/bundle 检查拒绝反向依赖，测试不进入生产 bundle；schema hash/原协议及 oracle 不改。

**B. 共享骨架交付（一个工程基础包候选，归 #2；不按模块新增 Issue）**

| 骨架交付 | 可执行退出证据 | 不得冒称完成 |
| --- | --- | --- |
| M0 baseline | 固定 SHA、隔离分支、锁定依赖、原 typecheck/test、schema hash、#10 冻结保护及环境记录 | 未运行不声称通过 |
| M1 workspace | Windows 干净 checkout/锁定安装、所有实际包类型检查/构建、明确 public exports 和 backend/client 分图 | 非真实 DSH 兼容 |
| M1 module composition | 合成 harness 启动→fixture authorized query→unsupported/局部失败→取消/关闭→重启；无生产默认 mock、无真实网络/模型 | 非生产授权/SQLite/完整业务 |
| M1 architecture gates | 实际解析依赖和 bundle；正例通过，故意逆向 import、SDK/private DB、client/backend、oracle/生产依赖违规被拒 | 静态门禁不是隔离 |
| M1 continuity | SIM03/04 原测试、唯一 schema 及原独立 oracle 对照；禁止改 expected 使新实现通过 | 非所有 FR/XCON 验收 |
| M1 handoff | 每模块 owner/端口/依赖/入口/未实现清单，固定 artifact/commit、失败证据与局部回退 | 非 Task Ready 的自动授予 |

候选根命令：`pnpm install --frozen-lockfile --ignore-scripts`（如真实依赖必须执行安装脚本，先审核并明确批准其精确范围，不静默放宽）；`pnpm typecheck`、`pnpm build`、`pnpm test`、`pnpm architecture-check`、`pnpm test:integration`。当前根只有 typecheck/test；其余是拟交付入口，不宣称命令已存在。以 §12 用户确认的现代目标版本策略、集中依赖治理及轻量 Nx 方向为准；根 scripts 通过 Nx 编排确定性任务，M1 验收保持全量无缓存基准与实际禁止缓存任务，历史 node/pnpm/TS/Ajv 版本仅回归参考；新依赖需完全开源可审计、许可/离线供应链/目标 Windows 兼容，Effect/renderer/driver 依 H probes，不预装所有备选。CI 单独验证目标 PR、least privilege、固定 actions/lock、无 secrets 或封存 oracle；不修改 #10 独立门禁，不依未合并 #27。

**B.1 M0/M1 共享骨架实施包的执行契约（2026-12-09，Proposed，等待独立授权）**

基准 `35105d55e570ad1c59090382cc28d310e2f6357d`；复核 GOV001/002/003、§12 已确认依赖治理/轻量 Nx/净收益原则、§13.6.1–3、J03/J04/J05/J06、§16.3、§22.7.2.1、AGENTS 及 main 实际 tree、#2/#10/#29 与 PR #21 的公开文件清单、开放 Issue/PR。当前根只有 typecheck/test、Node ^24.16.0、pnpm12.18.0、TS5.9.3/Ajv 与 SIM03/04；无正式 workspace。主线目标是新版本工具链与一个可运行、可测试、可独立填充的骨架，而不是迁移模拟代码或预建完整业务。此节细化 B 表的具体执行与证据，不另设产品门槛、工程 Issue、时间承诺或人员分派；J06 F1–F5、真实 H/DP 路径及授权状态不变。

1. **保护 M0、明确真实冲突。** 实际 PR [#21](https://github.com/LordVenatagon/dsh-worknerve/pull/21) 仍 draft/open，head `8ed5a04f1d173034c02c8f3a303f432e0eaeee62`，20 个公开 changed files 中有根 package.json、pnpm-lock.yaml、tsconfig.json、.github/workflows/sim03.yml 四个预计共享修改点。未读取封存候选/隐藏 oracle。原 J04 的“并行”是独立分支/工作区和独立验证，**不是共享根配置无冲突，也不是可以直接合流**。获准后先记录 main SHA、现有 manifest/lock/CI/schema 与公开测试的 hash、原 Node/pnpm/TS 实际版本和结果，在隔离 checkout 运行原 typecheck/test；保留原 commit 和证据，不因迁移失败修改 oracle。M1 仅在其独立分支修改该分支根配置；#10 冻结分支/精确制品/独立运行器、lock/CI/SDK/候选不变，不 rebase/reset 对方分支，不访问隐藏域。由单一 integrator 在独立合流批准后读取公开变更，重新核对两边依赖和入口、用新目标 lock 重新解析（不手拼冲突 lock）、重跑旧/新公开回归；凡影响 #10 已冻结制品/运行环境/ABI 或证据适用范围，必须由原独立 Validator 确定是否需重验并先得到授权。未通过不得以 M1 的新 CI 或新环境替代 #10 证据。若需保留旧环境，使用固定历史 checkout/原独立验收环境，不把两套生产 workspace 和根 lock 长期并存；不默认新增第二 lockfile。#29 Deferred，M0 不是重建其独立环境的授权。

2. **workspace 最小落地顺序。** 单一根 packageManager/engines、pnpm-workspace.yaml 默认 catalog、pnpm-lock、Nx 本地核心、共享 TS 配置；实际 packages/contracts、packages/worknerve、packages/presentation 及 dsh-plugin 的可编译中立装配接缝按各自角色建设。宿主真实导入/注册须经 H1 实证，未证时只在公开 harness 运行，不能假装真实 DSH 插件已安装。adapter-sdk/executor/public-adapters 为目标物理边界而非 M1 空目录配额；#10 exact ABI 及 H4 未满足前，只在 worknerve 内使用私有 synthetic source port，不创建竞争 SDK、生产 executor 或未经授权的平台包。六域与四个 kernel 的最低交付是有实际职责的类型/窄 port、可编译实现或明确 unsupported/deny 的可执行行为、装配或独立边界测试；不机械复制 domain/application/ports 子目录，不造通用框架。纯域无 Node/React/Effect/IO；运行时/应用可复用 Effect stable core，不向 contracts/SDK 泄漏 Effect 类型；唯一 composition root 持有受信资源，退出释放，不让 DI 容器变成动态服务定位器。Data/Transaction 仍单 owner。合成存储/host/授权 fixture 只能由 tests/harness 显式注入，生产 composition 没有 mock 配置后门；未证真源、授权、executor 或 host 时明确 unavailable/deny。SQLite/Effect/DSH 真实路径分别受 §12 H/DP；有影响重大依赖的 probe 失败不能靠 mock 宣称生产通过。

3. **最小可运行路径及独立预期。** 合成 fixture 由测试侧固定为两个主体 A/B、两个需求 R-101/R-102，A 只获准 R-101，B 只获准 R-102；使用原 R-101 的 12-18 计划样例（仅公开开发输入，不是 #10 oracle）。M1 必须真实启动可关闭 runtime，固定 scope 的 A query 只返回 R-101 与获准最小字段/质量，B 只返回 R-102；A 请求 R-102 按原 CTX/C08 安全不可用语义且不泄漏存在性；未知能力返回 unsupported，未提供源覆盖不得 empty-complete；取消已排队查询、模拟资源获取失败与重启后旧 handle/generation 拒绝，关闭一个 UI 订阅不停止 runtime，关闭 runtime 后不再接纳业务请求，重复关闭不泄漏资源。至少一条实际客户端 harness 通过同一 typed facade/ViewClient 查询并展示授权结果，不能全部用写死 UI 或仅由测试直接调用内部假对象。M1 不要求真实采集、持久事实提交、完整 Reactive/PER、真实用户权限和 Atlas 体验；M2 才接 read-unit 原子提交→journal→authorized Context→Perception→Atlas R-101 改期/失败/恢复/撤权/重启，沿 J03/J05 独立预期。M1 的合成结果不冒充 M2/FR/P2 通过。

4. **工具链与根命令的实际职责。** 参考已确认 §12；本轮复核官方 [pnpm Catalogs](https://pnpm.io/catalogs)、[Syncpack catalog policy](https://syncpack.dev/version-groups/catalog/)、[Nx inputs](https://nx.dev/docs/reference/inputs)、[Nx affected](https://nx.dev/docs/features/ci-features/affected)、[Nx cache](https://nx.dev/docs/features/cache-task-results)。pnpm 安装/声明/lock；Syncpack 检查直接依赖 catalog 漂移；Nx 只执行实际 workspace 项目的 scripts、任务依赖和确定性缓存。根共享 schema、catalog/lock、TS/构建配置、公开 fixture、相关工具链/OS 输入纳入受影响及缓存判定；不依赖 SaaS 或自动观测输入。Nx project graph 不是 worknerve 内部 import DAG，也不是 bundle/信任证明；仍用包内实际解析图及 bundle 正负例。候选根接口以 B 表为准：`pnpm typecheck`、`pnpm build`、`pnpm test`（保留原 SIM03/04 可独立运行入口）、`pnpm architecture-check`、`pnpm test:integration`；增加 `pnpm check:deps` 为依赖政策入口、`pnpm dev:harness` 为显式公开合成启动入口，名称为建议可逆细节。typecheck/build/纯单测可声明依赖及可验证的本地缓存；architecture gate、集成故障/真实环境/独立验收默认无缓存；CI 首次及正式验收均全量无缓存。实际验证直接依赖 literal 漂移、隐式 import、客户端 backend 可达、纯域 IO/Effect import、反向私有 import、动态/重导出绕过、根 schema 或 lock 改动、禁缓存目标执行及 clean checkout build；每个负例必须确认真正失败，不得只展示配置存在。安装脚本采用审核允许清单与实际可用安装方式，禁止默许全部脚本或用 ignore-scripts 后缺失必要制品却称安装成功。目标版本由授权后的干净安装/实际 Windows/Node/peer/许可证/供应链验证锁定；不强制现在锁所有实验依赖，不启用 Renovate bot/Nx Cloud。

5. **单一骨架包的交付与合流条件。** M0+M1 归 #2，先获独立授权，建议一条独立工程 PR（可分小 commit），不按每个目录开任务。顺序：M0 基准/原回归→workspace/依赖与架构门禁→contracts 与唯一装配入口→合成 owner ports/授权查询→presentation harness 与关闭/失败/恢复→干净安装、全量 CI 和独立接手。交付包含 base/head SHA、实际版本与依赖许可清单、公开 fixture/独立预期、实际命令及退出码、pass/fail/skip、真实源码/依赖图及负例日志、harness 启停记录、#10 不受影响证据和预计共享根冲突清单、每个模块 owner/入口/未实现/依赖/下一工作范围；失败按局部回退，不撤销历史验收。完成条件是 B 表各适用项有实证、上述合成行为通过、未证生产能力显式 unavailable、共享 integrator 可独立接手；M1 PR review-ready 不等于已 merge/用户验收，更不等于 M2/生产 Ready。M1 之后按现有 K/B/X 轨分责：K 可信事务/权限/Reactive，B Adapter/Integration/Evolution 与 Context/PER 领域能力，X Binding/DSH/Atlas；可在同一固定公开 contract/fixture 并行，首个 M2 纵向切片尽早合流，不等待所有领域齐全。任何 H probe 仅阻断受影响真实路径，#10 正式 ABI 合流单独等证据与授权。

本轮只读取权威设计、公开 tree/Issue/PR 文件清单与工具文档，未安装、构建、运行 CI、改源码/任务或访问 #10 封存域。未获用户批准 F1–F5 或 M0/M1 实施，不宣称 Task Ready。下一动作是 J06 集中确认及适用 TD 缺口复核；若获独立 M0/M1 授权，则据本节及 B 表创建/复用一个共享骨架任务入口，先再次查重及确认 base/分支/写入边界，不提前创建 M2+ 任务。

**C. 三条主要工作轨（2–3 名贡献者 + Agent；工作包而非当前 Issue）**

| 工作轨 | 主责任/唯一共享边界 | 可并行首批产物 | 合流要求 |
| --- | --- | --- | --- |
| K：可信业务核心（归 #2/#8） | Data/Transaction/Auth/Reactive、contracts、composition；共享 schema/lock/root CI 由指定 integrator 管理 | H3、原子提交/receipt/journal、授权/guard、basis/dirty、独立 fixture | M2 R-101；XCON01–09/12–17/29 适用验证 |
| B：接入与业务认知（归 #8/#16） | Integration/Adapter/Evolution/Context/Perception；与 K 通过 owned ports | 确定性采集、映射、查询、感知纯规则、纠偏 fixture；H4 与 #10 真实 ABI 合流前不启用未证 executor | 当前事实→授权查询→感知；纠偏、个人生命周期、可靠性 |
| X：产品体验与 DSH（归 #16/#23） | presentation/dsh-plugin/Binding；不直接 import core private/DB | Render Lab、合成 authorized view、Atlas、H1/H2 native identity/locator/delivery probes | 实际授权 view、绑定与活动、原 P2 等价覆盖、真实 DSH |

#10 原 Builder/Validator 独立轨在所有阶段保留，不分配给可访问对方封存资产的人员/Agent。#5 真实 GitHub 路线单独授权后可并行开展最小只读调查/能力核验，不依赖所有产品功能完成；正式接入复用同一 Adapter/Context 生产接口、已接受 SDK 与安全前置。只有两位实际贡献者时 K 与 B 由同一负责人协调、X 独立推进；三位时可各一工作轨。感知规则/Atlas 等可以在公共 fixture 与静态 contract 下先实现，不要求核心所有代码完成。具体人员、Agent 数量、工期不预设、不自行认领。

```mermaid
flowchart TD
 M0[Protected baseline and independent regressions] --> M1[Executable common skeleton]
 M1 --> K[Trusted core: facts / auth / txn / reactive]
 M1 --> B[Integration / Adapter / Evolution / Context / Perception]
 M1 --> X[Presentation / DSH / Binding]
 K --> V[M2 synthetic vertical slice]
 B --> V
 X --> V
 T10[Existing independent #10] --> ABI[Exact accepted ABI / authorized merge]
 ABI --> M3[M3 full connected perception integration]
 V --> M3
 H[H1-H5 bounded probes] --> M3
 P5[#5 authorized real GitHub probe] --> M4[M4 three real public platforms]
 M3 --> M4
 M4 --> EP[Original EP01-08 assessment]
```

图为实施依赖而非任务授权；H1–5 可按实际独立范围提前，单个失败阻断相应受影响路径，不强制阻塞其他获准开发。M3/M4 的生产 ABI/真实执行依实际证据，#10 独立验收不是 M1 或纯领域实现的全局前置。无已接受 SDK 前 synthetic trusted provider 只能作为测试输入，不得自称智能 Adapter 成功。M2 在已有 read-unit/authorized query 基础上加最小 Perception 与 Atlas 合成 Provider 纵向演示，覆盖 source 18→20→22、duplicate、失效、旧计算和 restart；不要求完整 P2/UI 或真实 Agent/企业。先有真正完整路径，再扩展各域，不在 M2 末尾才首次集成。

**D. 并行工作的合流协议（候选，复用 GOV001–003/AGENTS）**

- 只在获得对应独立授权后建立 branch/worktree。每个实现记录 base SHA、写入范围、owner contract 版本、fixture、适用独立预期和不影响 #10 的证明；共享文件（schema/SDK/root manifest/lock/composition exports/CI）指定单一 integrator，领域负责人不各自改公共 ABI。不要以统一根分支名隐式授予 push/merge 权限。
- 共享接口调整先通过 owner 与相邻消费者核对，兼容增量与破坏性变更区分；后者按 GOV003/ADR 与用户批准。每条轨以小而完整的可测试 PR 提交，跨域以固定 artifact/fixture 版本合流，重新验证受影响合同；不让各领域长期使用不同版本 contracts。
- 通过 M2 合成业务链的 PR 集成证据后，才将相应模拟调用切到新入口。旧代码/测试仍保留，生产只有一个事实 writer；不长期双写或复制用户私有 DB。并发回归失败只阻断合流与受影响能力，不吞测试、不改 oracle、不提前删除已接受旧切片。
- 每个真实平台/host probe 记录精确环境、授权范围、命令、输入/expected 独立来源、实际结果、限制、SHA；共享交付后复查实际最新 main，正式合并/发布由用户独立批准。无证实际环境、敏感路由/隔离失败须标 blocked，明确替代与回退，不假设成功。未有充分团队资源时按 K→最小 B/X 纵向合流串行，不以虚构并发数量/工期评估进度。

**E. 现有需求/任务映射（不是新增任务单）**

| 现有权威 | J04 建议处理 |
| --- | --- |
| #2 第一代目标 | 统一基础骨架候选及总体 M0–4 验收；后续申请一个共享基础实施包，先查重、用户批准 |
| #8 T02 | #10 原轨保持；#11–14 Deferred，在 J05/J06 后按原验收与新结构核对可复用、合并或替代方案，未经批准不变 |
| #16 T03 / PER | 感知及 Atlas 的新工作范围映射到 B/X；#17–20 历史验收仍需覆盖，不恢复 |
| #23 T04 / CTX | DSH/Binding/Context 的新工作范围映射到 X/B；#24–26 仅追溯，不恢复 |
| #5 | 独立最小真实 GitHub 只读授权与证据；不在本任务实现全平台或真实企业 |
| #28/#29 | 治理/环境另轨；不新增产品强依赖，不覆盖 #10 独立域 |

下一步 J05 收敛各工作轨的实际证据（FR01–13/P2 37 ID/SIM/EP01–08/H1–5/XCON01–30/PER/CTX），J06 确认重大决策与 TD01–08 后再提出实际任务合并/创建计划。无本轮新增任务、实施授权、排期、人员分派、代码或依赖改动。

#### 6.6.5 退出条件与下一轮

迁移设计候选的可交接证据：明确 source/target/复用/淘汰边界，M0–4 的进入与失败出口，实际 Issue 依赖和并行冲突，H1–5 与 XCON-01–30、原 SIM/FR/P2/EP 之间的验收衔接。骨架先行方向已确认；尚待确认具体骨架验收参数、共享基础任务归属及独立实施授权；工程环境实际版本、SDK ABI、WAL/OS/DSH 信任与真实性能、CI 迁移和 schema 物理 DDL 需实证，若改变重大结构走 ADR；不能将当前候选标 Theory Complete/Task Ready。真实代码/test/CI/host/企业均未运行，不创建新 Issue、不更改状态、不分派、不安装、不重写已有资产。下一阶段 DD-12 统一测试、验收及工程交接：收敛已有独立 oracle、30 项 XCON 与 H1–5/FR/P2/EP 的映射、真实可执行证据与失败判据、任务独立接手入口，避免重复矩阵或以全部理论通过替代实际工程；之后按 GOV-002 TD01–08 复核、收敛现行/历史文档并经用户确认。


### 6.7 DD-12 统一测试、验收及工程交接（Review candidate，2026-12-09）

基准 [4236580](https://github.com/LordVenatagon/dsh-worknerve/commit/42365802f225029b01e124d56b971ce496f89707)。复读 GOV-001/002/003、AGENTS、FR、产品路线、§13.6.1–6、main tree、package.json、SIM03/04 测试源码/独立 oracle 路径及 CI 配置、既有工作项列表。用户要求 DD12 后另开会话，从外部成熟项目反向验证架构，并依次审查每个 DD 的实际工程就绪性。本轮交付待独立审核设计基准，不自评最终 Theory Complete，不开启 DD13；仅在 Connected Perception 当前优先切片范围内收敛。后续任务工作台、系统 Adapter 等仍属第一大版本后续规划，不提前实施；多宿主后置。模型画像 V1 仅被动记录，不依赖画像做在线决策；不作为主链前置。原 FR/P2/EP、rc.2 候选、Atlas 及任务授权不变。

#### 6.7.1 证据结构与复用

采用同一验证链的六个层次，不引入六套框架或新发布门槛：
```mermaid
flowchart TD
 O[Independent business oracle / original contract and Atlas] --> S[L1 Structure and composition]
 O --> D[L2 Domain behavior]
 O --> C[L3 Cross-module contract]
 S --> V[L4 Vertical business slice]
 D --> V
 C --> V
 V --> H[L5 Actual host and source evidence]
 H --> A[L6 Independent acceptance / EP and FR]
 F[Faults / negative cases / differential oracle] --> D
 F --> C
 F --> V
 F --> H
 A -. evidenced design gap .-> O
```
层次不要求严格串行，测试可独立运行；最后的证据反馈只能经 GOV-002/003 修订权威预期，不允许实现反推 oracle。

| 层次 | 可执行验证方法 | 既有资产/限制 |
| --- | --- | --- |
| L1 | workspace 锁定安装、类型检查、实际入口构建、正反 import/exports、backend/client 产物与合成启停 | §13.6.3/M1；当前只有 root 单包及 typecheck/test；正式骨架脚本尚不存在 |
| L2 | 固定 clock/seed、原始输入和预期的纯算法测试；实际临时 SQLite、HTTP server/fixture、并发 barrier 与故障注入 | [SIM03](../../tests/sim03/)、[SIM04](../../tests/sim04/)、[S1](../../reference/S1-RC02-05/)、[SIM02](../../reference/S2-SIM02/)；现有通过历史不证明目标实现 |
| L3 | 真实 owner port/DTO/schema、授权 fence、receipt、依赖 basis 与版本相容；跨模块共同 fixture 不用 mock 代替目标实现 | §13.6.5 XCON-01–30；ED/C08/PER/CTX 原契约 |
| L4 | 合成原始平台输入贯穿目标结构，比较独立 oracle 与合法投影、变化事件、UI/Agent 消费；旧新实现差分仅作辅助 | [FR 组合 R-101](../FIRST-RELEASE-GATES.md)、§22.7、M2/M3；不同进程/owner 均真实运行才可称对应整合通过 |
| L5 | 真实获准 DSH/Windows、浏览器、SQLite/文件系统、授权公开平台、安全隔离、资源采样及恢复 | §12 H1–5、EP、冻结 P2；模拟和官方说明不是实际部署证据 |
| L6 | 独立 Validator 按 exact commit/artifact/fixture/environment 审核；用户确认对应任务与正式门槛 | AGENTS、ED04、FR/EP、Issue/PR；独立验证不等于发布授权 |

当前可复现命令（实际执行前核对工具链和锁文件）：Node 24.16.0、pnpm 12.18.0，`pnpm install --frozen-lockfile --ignore-scripts`、`pnpm typecheck`、`pnpm test`。参考 Python/JS 资产按其自身 README/测试入口执行，独立保留原版本。main 的 [.github/workflows/sim03.yml](../../.github/workflows/sim03.yml) 只监听 engineering/sim03-http 与 codex/sim04 push；不能推断新 PR 受 CI 保护。M1 经授权后增加真实 workspace build/architecture-check 和合成 smoke 入口（名称候选，以实际代码为准），锁定依赖、Windows 执行、最小 CI 权限，检查失败能阻止交付；不修改 #10 封存验证通路。此轮未执行任何命令。

成熟实践对照（2026-12-09）：[SQLite testing](https://www.sqlite.org/testing.html) 的崩溃、I/O、OOM 与恢复故障测试，支持在应用事务/receipt/journal 边界注入失败而非只测试正常提交；不意味着 SQLite 已替 WorkNerve 验证所有者、应用事务和实际 Windows 文件系统。[OpenFGA CLI](https://github.com/openfga/cli/blob/main/README.md) 支持独立模型测试，借鉴先定义授权正负预期、再测试实际执行；模型断言不能代替端到端缓存/撤权/历史交付检查。[Temporal TypeScript testing](https://github.com/temporalio/documentation/blob/main/docs/develop/typescript/best-practices/testing-suite.mdx) 的时间跳跃与测试环境支持确定性定时/超时场景；WorkNerve 使用可注入时钟和显式调度，不因此引入工作流平台，也不用虚拟时钟证明真实资源性能。上述为公开文档机制对照；独立会话另做固定源码级反向审查，不称已完成该审计。

#### 6.7.2 现有验收 ID 的追溯（索引，不复制规范）

下表是 §13.6.5 三组 XCON 的覆盖入口，全部 30 项仍以原逐项 oracle 为准；H1–5 仍以 §12 为准，FR/P2/EP 的正式预期只由原所有者维护。工作轨沿 J04 §6.6.4，不表示任务授权；#17–20/#24–26 已取消，原验收义务保留在 #16/PER、#23/CTX。#11–14 Deferred，#10 独立实施不变。
| XCON / 主要行为 | J04 工作轨（候选） | 相关真实探针 / 正式门槛 |
| --- | --- | --- |
| 01–05 原子提交/重复/迟到/往返/隐藏 | K/B | H3/H5; FR01/02/03/04/08/09/11/13; EP02/06/07 |
| 06–10 撤权/恢复/混合 basis/覆盖/seen | K/B/X | H2/H3/H5; FR08/09/10/11/13; EP04/06/07 |
| 11–15 核实/guard/激活/纠偏/并发 | K/B | H3/H4; FR05/06/07/08/09/11; EP03/05/08 |
| 16–20 撤权/崩溃/回滚/实例/恢复 | K/B/X | H2/H3/H4/H5; FR06/07/08/09/10/11/13; EP05/06/07/08 |
| 21–24 caller/确认/幂等/取消 | K/B/X | H1/H2/H3/H4; FR06/07/08/09/10/11; EP04/05/06/08 |
| 25–30 查询/分页/订阅/缓存/回执 | K/B/X | H1/H2/H3/H5; FR08/09/10/11/13; EP04/06/07 |

不把 XCON 通过视为覆盖所有门槛：FR05/EP03 的未知平台 exact candidate 盲测继续由 #10/ED04 独立验证；FR12 需获准真实企业环境，EP01 需至少三个不同业务特征的真实公开平台，#5 及后续真实接入授权独立；FR13 原 P2 全部 37 个 D/T/N/A/I/P/Q 的能力、体验、物理手势及资源回归必须逐 ID 追踪（具体参数按产品路线替代原则），不能由工作台截图或 XCON 替代。FR01–13、EP01–08、H1–5 全部由以上索引与原专属门槛覆盖，但本索引不是执行结果。每个任务选择实际适用的逐项 ID，记录 N/A 原因，不靠测试数量计算完成率。

#### 6.7.3 测试如何实际执行（复用 R-101 与 XCON 的原预期）

统一测试 harness 行为要求，不要求新通用测试引擎。每个 case 具有 oracleRef、fixtureRef/version、初始事实与账号/permission/semantic basis、外部输入序列、明确 clock/barrier、触发真实 owner 入口、应有与禁止输出、清理及重启验证。业务预期先由 FR/SEM/C08/PER/CTX/XCON 定义，不读取目标数据库的输出生成预期。合成 fixture 可公开；#10 未见样本/隐藏 oracle 由独立域控制，Builder 不读取、不改用例、不获得预期或可反推出隐藏输入的反馈。测试 harness 只能在 test/dev 入口注入，生产不接受任意 fake actor、clock 或 provider。至少下列关键场景用于接手演练（不是新 FR）：
- XCON-01/02：给定 R-101 原计划12-18，合法读单元提交 current=12-20；校验原计划、当前事实、单次事件、同事务 checkpoint/receipt；相同命令与 digest 重放返回原合法 receipt；改变 digest 拒绝。失败判据：漏/多 event、事实与 checkpoint 半提交、改写 originalPlan。
- XCON-03/04/07/08：在 capture(B1) 后暂停计算，提交第二次改期后放行旧计算；不得覆盖当前 basis 或清新 dirty。提交后丢弃 wake，再以同一临时 DB 重启；从 durable 记录补偿或安全 reset。比较独立全量业务预期、合法投影和实际增量；不只比较实现调用次数。时间跳跃、不同源不可用、旧 delta 另按原 case 注入。
- XCON-06/16/29：分别在抓取、事务入口、计算完成、准备 frame 与交付之前设置 barrier，可信路径撤权后再释放旧操作；区分已提交内部事实与未发外部内容。断言已知撤权后所有相关受管 query/receipt/cursor/cache/UI/Agent 新交付均拒绝，隐藏计数/关系/错误信息不泄漏，其他合法账号不受误伤；重授权新基线不复活旧句柄/伪实时。失败须停止受影响集成，不能仅标 UI 缺陷。
- XCON-12–19：已核实错误触发局部 guard，批准 D2 不等于已修正；在 activation、correction、release 的各事务前后分别终止测试子进程，用真实临时数据库/合法回执恢复；断言当前 active generation、guard、case 与实际实例 closure，一次正确纠偏不伪造 business event，未知/其他实例不宣布恢复。不将模拟进程退出称 OS 断电；真实存储探针 H3 另测。
- XCON-21–30：调用公开/可信入口而不是私有函数模拟通过，伪造 caller、confirmed、任意 handler、hidden sort、cursor、旧 stream、scope 切换与迟到回执均有负例；同时验证合法命令及明确获准空集能成功，避免全部拒绝的假通过。正常路径与负例至少各一个可故意破坏实现的检测例（例如关闭 fence 检查或丢弃 dirty，限测试分支），证明断言真的会失败；不得部署变异实现。
- §22/FR13：用冻结 Atlas 原样及原 P2 的独立期望比较真实工程 Provider；500 行、滚轮/触控板、主题、抽屉、动效及原位变化；收集 render/long-task、CPU/RSS/IO、队列、延迟分布、重复 mount/dispose 等，仍有效的业务/安全约束保留；原视觉/性能实现参数按 Atlas 替代原则，以等价或更强体验、实际对照及用户确认后的阈值为准，不发明 SLA。测试数据和实际 reduced motion/attention 设置明确记录，不把配置禁用动效当通过。
- V1 模型画像记录：仅在另获准实现时检查实际可信 attribution、数据包版本与 provenance、unknown、离线及禁外发；切换/缺少/错误画像不得改变主链模型选择、权限、任务调度、业务事实、用户提示或完成判定；采样关闭不影响主链。不新增 Matcher 或评测前置门禁。

#### 6.7.4 工程任务退出与证据交付

沿 AGENTS/FR 现有证据结构，工程任务的验收记录以对应 Issue/PR 为唯一入口；不另建重复进度系统。建议每个实际用例记录以下最小字段（可采用 Markdown 表或现有测试报告 JSON，不新增公有协议）：
```text
taskId / requirementRef / caseId / oracleRef@version
designBaseSHA / implementationSHA / exactArtifactDigest(if applicable)
environment: OS, Node/pnpm, SQLite, DSH, browser, dependency and fixture versions
preconditions / test command or reproducible steps / clock-seed-barrier
expected / prohibited outputs / observed results / pass-fail-skip-blocked + reason
evidenceRef / cleanup-recovery result / limitations / reviewer / next action
```
记录结果应可追溯真实环境；不在 public CI/报告包含凭据、真实企业私有数据、隐藏 oracle。红线（安全/权威/数据丢失/原门槛被降低/伪造结果）失败不允许对应切片验收；临时环境或权限不足标 blocked，未执行标 not-run，不能 skip 后声称通过。可逆局部性能调整归工程；重大结构、权限、共享 ABI 或业务语义缺口转原所有者 ADR，保留失败证据、影响范围和独立切片进展。证据区分静态、历史参考、当前合成、当前真实及用户验收，不相互替代。

M0 复现旧基准；M1 骨架只要求 §6.6.2 定义的可执行结构、拒绝未实现路径、真实装配/依赖负例、资源释放与旧回归，不要求所有业务功能；M2 首个纵向合成切片对原 oracle、XCON01–09 适用项和权限/失败路径；M3 各领域逐步落实 XCON/FR 并独立合流；M4 获准真实平台、H1–5、EP 全部证据，正式 FR/P2 仍单独用户验收。#10 在途独立盲测不因 DD12 或审核改变；#11–14 Deferred，#17–20/#24–26 已取消不恢复，#5 另获真实读取授权；骨架跨模块任务仍待确认范围与查重，#28/#29 治理/验证环境另轨，不默认激活。局部 probe/合成测试与完整任务 Ready 明确分开。


#### 6.7.4.1 Phase III J05 验证执行与独立证据收敛（Proposed，2026-12-09）

基准 `25938f24468fb3d2f5ec99d668acb0bb1fd36791`。复读 GOV002/003、FR01–13、EP01–08、H1–5、XCON01–30 的现行索引和 J03/J04、P2 原件 37 ID（blob 9974817fc922441aaa4ade9b7dec65e9b0e8a017）、SIM03/04 runtime.test.ts（4c07353/1e4e046）、CI 与 #10 公开状态。L1–6 原验证结构保留，以下细化实际执行与证据判定，不新增门槛、重写 oracle、开工或批准任务。FR 中原 P2 分类映射同批替换为逐 ID 候选（能力覆盖保留，旧具体视觉参数可替代，不自动批准新阈值）。J04 三轨 K/B/X 为候选组织；#10 原独立域、冻结 SDK、PR #21、独立验收继续，不向普通测试暴露隐藏 oracle。

**A. 独立预期与测试分工。** 普通局部实现允许 Codex 自写单元测试；关键领域语义和 XCON 预期先由原 owner 权威与独立 fixture 定义，不读取被测输出反写 expected。Builder 可以实现适用测试入口、公开 fixture、测试注入接口，但不得修改独立 oracle 来通过；同一 Agent 生成实现及测试仅为实现方证据，不算独立验收。独立 reviewer 在固定 implementation SHA/artifact、测试输入及预期下复现正负例；#10 保持原严格封存 Builder/Validator 分离，其他普通任务不机械建立密封环境。独立人员/Agent 不可用则标待独立复核，不以同会话自查或代码覆盖率替代。任何 oracle 修订必须记录原依据、真实缺陷、用户批准（重大语义/门槛），旧预期与失败证据保留 Git 历史。实际 SIM03/04 源码复核：SIM03 test 第126行使用独立 oracle 逐 checkpoint 校验 phase/completion/plan/revisions/deployments，并有跨主体撤权；SIM04 第31行校验 orchid/cedar 不同映射、partial/complete/未知、稳定身份和关系。它们是可复用历史测试结构，不是本轮执行结果或正式软件验证。

**B. 一份验证链，按实际风险执行。**

| 门禁/实际时机 | 验证入口（命令候选沿 M1） | 独立预期及失败处置 |
| --- | --- | --- |
| M0 基线 | 当前存在的 typecheck/test、锁定依赖、原 schema hash 与 SIM oracle | 原已验收切片不重写，复现失败先核实；#10 不受迁移干扰 |
| M1 每个共享骨架 PR | typecheck/build/test/architecture-check、实际 workspace/client/backend bundle、合成启停 | 正/负 import fixture、伪 scope/未实现拒绝、无残留资源；失败阻断骨架合流 |
| M2 纵向合成切片 | test:integration（拟交付）真实 owner/临时 DB/HTTP/fixture，R-101 18→20→22/ABA/撤权/重启 | 原独立期望逐事实、event、checkpoint、receipt、dirty、可见结果；不能以旧新相同或 UI 截图代替 |
| M3 领域合流 | XCON01–30 逐 case、ED/PER/CTX/SEM 适用 oracle、原 SIM/FR | owner/basis/guard/receipt/权限契约；失效停止对应路径，独立不受影响轨继续 |
| M4/实际环境 | H1–5、EP01–08、P2 37 ID、实际授权真实公共平台 | 实际 DSH/Windows/SQLite/物理触控板/平台证据；缺环境 blocked，不用合成补写真实结果 |
| 发布 | FR01–13、原 S/G/P2/EP 与用户验收 | FR12 实际授权企业单独满足；#10 FR05/EP03 exact 独立 oracle，不以普通 CI 替代 |

CI 可并行运行合成/静态层，PR 的实际变更范围决定受影响的回归（共享 schema/SDK/fence/事务/owner 或架构门禁变动扩大覆盖）。正式合流执行适用全链，不以 CI green 自动验收；真实环境敏感资料仅获准本地保存，公开证据脱敏且保留可审核来源。#10 不访问、不搬运封存 oracle，不改变原门禁/候选或权限。当前 main 只有 typecheck/test，sim03 CI 历史分支过滤仍未覆盖普通新 PR，M1 需实际实施和负例证明，不能声称已设置 branch protection。

**C. 最小故障测试设计（XCON 原 ID，非新增测试标准）。** 对 read unit/observation/correction/guard release 的真实事务分别在写入前、中间、commit 后响应前设置 barrier；正常事务必须成功，故障时断言原子前/后状态与 durable receipt，不能把全部拒绝或取消当安全通过。强制两个主体、两个 source instance；丢 wake、迟到 B1/D9、真实 ABA、负谓词新增、重启同 DB，比较独立全量 current view 与逐 occurrence/processed obligations，不仅比较最终日期。H3 真正 Windows 文件系统/SQLite 版本/WAL、恢复和单 owner 另证，进程 kill 不是断电。授权负例至少覆盖实际 sink 之前、跨 IPC queue 中、重连后旧 incarnation、source revoke/knowledge quarantine 各自顺序；记录 known-at/gate-close/durable ACK/actual handoff，证明 J03 所需共同排序或阻断对应敏感交付，不能用 mock host acceptance 冒充模型历史路由。H4 依 ED06 在获准隔离环境验证越界文件/网络/凭据/进程/IPC 尝试，不在真实企业数据上测试攻击；未证 R3 禁止。mutation/sabotage 检测仅在 test branch 可逆局部验证：去掉 fence 检查、跳过 dirty 检验、删一次 journal/receipt、使隐藏字段参与计数、seen 吞新 occurrence，应至少有对应原 oracle 明确失败；不部署变异实现，不以变异测试工具/百分比作为额外发布条件。

**D. H1–5 责任与分支判定（J04 轨，不替代 §12 原探针）。**

| 探针 | 轨 / 主要证据 | 失败出口 |
| --- | --- | --- |
| H1 native host | X：真实 DSH 版本、插件双端构建、启动/卸载/重载、UI/会话定位 | 原生缺能力合法降级；必要 FR 未满足 blocked |
| H2 authorization delivery | X/K：真实 caller/route/retention、当前授权、撤权与不可逆交付排序 | 不证即阻断敏感交付；如影响核心产品，GOV003 复审拓扑 |
| H3 runtime / storage | K/B：实际 Node/SQLite 版本/WAL 修复、单 writer、事务/撤权/guard/receipt 恢复、实际 Windows/IPC | 驱动/拓扑候选复审；不靠旧库或双 writer 放宽 |
| H4 artifact/executor | B/K：exact SDK ABI/制品批准、实际 Windows 最小权限与离线闭包/隔离 | 未证 R3 blocked；已审可信 R2 依明确原信任授权，不冒称沙箱 |
| H5 experience/load | X/B/K：P2 原 fixture 500/498 与复杂深层，真实宿主 Agent 持续输出、采集/感知并行、长时资源、物理手势 | 比较旧/新、定位算法/渲染/资源瓶颈，必要调整结构；不缩减产品能力或吞事件 |

H1–5 可提前独立探针，不等待全部领域完工；实际版本、预算、授权、测量阈值待实施确认。H5 Render Lab 只用于选型，比较 DOM/SVG/Motion 与 PixiJS（Canvas2D 对照），不批准 renderer，不把 benchmark 当 P2 全部通过；同一 fixture/真实操作/环境、正常/reduced motion、冷/热及重复试验，保存原始帧/长任务/CPU/RSS/IO/队列与端到端延迟分布；具体可接受阈值基于旧原型和可感知目标由用户确认。Q04 Chrome119 专项取消不取消实际现代宿主与 Windows 物理触控板。

**E. 原 FR/EP 完整追溯索引（不新增判据）。**

| FR | 原权威与主要验证入口 | 适用 EP / 工作轨 |
| --- | --- | --- |
| FR01 | rc.2/schema/SEM + P2 全 37 ID，授权投影及兼容正负例 | EP02/07；K/B/X |
| FR02 | SEM/C08 身份、跨平台关系/歧义/隔离、XCON04/05/25 | EP01/02；K/B |
| FR03 | ED05、原 SIM03、HTTP/分页/cursor/原子提交、XCON01/02/07/09 | EP01/02；K/B |
| FR04 | 原 SIM04 异构规则/局部覆盖/复用和升级，真实公共产品对照 | EP01；B |
| FR05 | 原 #10 ED04 封存独立 oracle、exact artifact，不受迁移影响 | EP03；原独立轨 |
| FR06 | ED06/Integration、安装、最小权限、升级/回滚、XCON13/17/18/23 | EP05；K/B |
| FR07 | ED07/Evolution、XCON11–20、核实/纠偏/反馈/重新验证 | EP08；K/B |
| FR08 | C08/T05/CTX，XCON06/12/16/21/25/29，H2/3/4 实际权限安全 | EP04/05/06；K/B/X |
| FR09 | CTX/PER，XCON08/09/25–30，UI关闭、合法查询/定位/订阅/证据 | EP02/06/07；K/B/X |
| FR10 | CTX01–06、H1/H2，真实 DSH 关联/上下文/活动/双向定位 | EP04/07；X/B/K |
| FR11 | ED05/PER、H3/H5、XCON03/07/17/24/28、资源/恢复/多源 | EP04/06；K/B/X |
| FR12 | 原正式门槛，至少一个授权真实企业场景，另获访问授权 | M4/EP 不是替代；全轨 |
| FR13 | 原 P2 D/T/N/A/I/P/Q 37 ID 全量，真实宿主及物理触控板、H5 | EP07；X/B/K |

EP01–08 仍以产品路线逐行权威为准；EP01 至少三个不同业务特征真实公共平台，EP02 跨平台需求→开发→构建/部署、EP03 #10 盲测、EP04 真宿主和获准浏览器、EP05 制品控制、EP06 个人授权/可靠性、EP07 最小真实 Atlas/Agent、EP08 反馈与独立复验。不能以 FR 或 EP 索引取代执行；旧 #17–20/#24–26 引用仅能力追溯。原 S/G/SIM 及 PER/CTX 各 ID 继续由各 owner 维护，不复制全部测试表。

**F. 本轮证据与阻塞。** 实际读取原 P2 37 行，并用 JS 校验候选逐项映射 ID 与原始顺序完全一致（37/37，静态集合校验非业务测试）；XCON 分组 01–30/FR01–13/EP01–08/H1–5 索引覆盖不意味着 Pass。#10 仍原公开 A 首轮 Fail/Blocked，A-v2/B 未见独立通过；#11–14 Deferred；#17–20/#24–26 not_planned；#5 未授权真实读取。本轮未运行 repo tests、真实 DSH/Windows/SQLite/浏览器、性能、Mermaid 渲染或独立 Agent 验证。未批准重大替代 P2 判据、J02/J03/J04 候选及技术选型；最终 TD06 设计证据增强，TD07/08 与其他 TD 最终判定进入 J06，仍需用户确认，完整历史图表/链接和接手审查尚开放。无代码、任务、发布、授权或原 oracle 改动。

#### 6.7.5 独立审核前的成果入口及初步 T-DoD 自查

本文件为软件设计研究及候选的唯一专项入口：§11–13 SW 总体、技术选型、物理包及 DAG；§14–22 DD01–09（含 §21 纠偏、§22 开放空间/Atlas；模型画像与产品 Skill 细节定位各原章节）；§13.6.5 DD10 跨契约及 30 项 XCON；§13.6.6 DD11 M0–4；§13.6.7 DD12。本索引不替代 [文档导航](../README.md)、[领域权威](../README.md#2-理论专项)、[FR](../FIRST-RELEASE-GATES.md)、[EP/产品路线](../PRODUCT-ROADMAP.md)、[AGENTS](../../AGENTS.md)、[TRANSITION](../TRANSITION.md) 和 Issue。已确认/Reviewed/Proposed 与 Research 依各段明确状态；旧建议/后续描述不能覆盖 §13.6.6 用户确认的骨架先行方向。原图、样例和证据不删除。文件中的历史过程仍待独立审核后的资产收敛，不能把整份 research 当冻结规范。

| TD | 自查状态（非最终 Pass） | 已有证据 / 审核退出条件 |
| --- | --- | --- |
| 01 | Open | 产品路线、FR、§11–13 目标；独立核对当前切片与第一大版本后续边界 |
| 02 | Open | §13/14–22 责任、依赖及运行图；验证是否有更合理目标结构/重复权威/宿主假设 |
| 03 | Open | DD01–10 端口、DTO、XCON、原契约；逐接口查明是否足以编译、联调及兼容，真实 SDK ABI/host 路由待实证 |
| 04 | Open | DD01–10 时序、状态、故障及 §6.7.3；独立检验撤权、事务、时钟、恢复与资源约束 |
| 05 | Open | R-101、XCON、异构 fixture 与源码研究；从外部项目独立寻找更强反例/替代结构 |
| 06 | Open | DD12 与原 oracle、H/FR/P2/EP 索引；核查是否可执行、是否能发现错误、测试证据与预期分离 |
| 07 | Open | §13.6.6 未决/依赖；逐个划分必须设计决策、可逆实现、技术 probe、后续范围；用户确认重大修订 |
| 08 | Open | 本入口、真实 Issue/验收及固定提交；新会话不依赖聊天的独立接手演练、有效资产去重/引用/图检查及用户确认 |

开放实证明确 owner 和退出：H1/H2 由 J04 X/K 工作轨（#23/#16/#2，原 #24–26 仅历史追溯）证实实际宿主版本、可信身份与 UI-only/history 路径，失败阻断不合法交付；H3 由 Data/Transaction/Reactive 共享骨架及 #13/14 相关任务验证 SQLite/Windows/WAL、事务线性化、故障恢复与资源，失败触发拓扑复审；H4 由 Adapter/Integration #10/11 证实 exact ABI/制品隔离，未证不得执行；H5 由 J04 X/B/K 工作轨（#16/#23/#2，#14 暂缓）验证 P2/并发真实性能；公开平台 #5/EP01–02 与企业 FR12 需独立获准；#10 盲测由独立域完成。具体 DDL/局部实现由工程在明确约束中收敛，若实证可能改变共享权威/契约/权限，受影响任务不得 Ready，记录判定门槛与替代方案。以上不将历史 T02–04 的正式退出状态撤销；T01/T05/T06 正式状态仍按原入口及 GOV-002。

#### 6.7.5.1 Phase II-B 联合审计交接（J01–05，2026-12-09；Review-ready / 联合退出 Open）

基准 `7827bc15589c6288d2aac83dcb4c17dd1a7b1209`；独立审计起点 `7783cbf483c44883219b50fb665f285f524cdc96`。用户继续推进至 J05，本次归档完整审计结果供总体审计复核，不代替重大决策确认、正式 Theory Complete、Task Ready 或工程验收。四领域保留现有所有权和纵向领域模块化方向；当前范围 Connected Perception，不将第一大版本后续任务工作台/系统级 Adapter/动态工作流/执行排除出长期路线，不提前实现。其他宿主及多企业产品观察后置 V2，安全隔离负例仍保留。rc.2 当前候选基准及 C08、Atlas、FR/P2/EP 不变。

**唯一阅读路径**：§18.0 AR01–08（DD05）；§21 IE-A01–07（DD08）；§17.0 BC-A01–07（DD04）；§19.0 PE-A01–08（DD06）。复用原详细设计及所有者 T01/SEM、T02/ED/C08、T03/PER、T04/CTX、T05/T06；§13.6.5 XCON01–30 负责跨契约，§13.6.6 M0–4 负责建设，§13.6.7 负责独立验证与退出。J01–04 结论如下是联合接缝与缺口索引，而非第二套契约。

| 联合审查 | 结论及权威落点 |
| --- | --- |
| J01 所有权 | 源系统是真实业务权威；Integration 拥有版本化知识、制品及实例治理，Runtime 拥有读单元/覆盖/水位，Data 拥有正式身份/解析/事实/occurrence 与提交，Authorization/Control 按 C08 可信栅栏，Context 拥有获准读取，Perception 拥有个人策略/派生/观察/交付，Binding 拥有任务范围及归因。共库原子事务不改变 owner。KnowledgeGuard 只一份，由现有可信 Control 协调、DD08 提供核实/影响/纠偏证据；最终物理归属与线性化在 DD10/02/08 核对。 |
| J02 工程契约 | C08 的 ReadUnitKey 包含 instance 或已证等价实例，ED05 旧示意不得造成水位共享；Proposal→ValidatedReadUnit 为可信验证边界，不是两套提交 API。DD01/03 的 material/resolution basis（含负谓词）与 dirty generation 同时校验；授权合格的同 attempt/digest receipt 查询在新写 CAS 之前；未知 outcome 不假成功。Context/Perception 组合须证明相关基准相容，否则首选当前事实+派生待更新；旧完整基线仅仍获准且未被 guard 时可标 stale。各类 receipt 分义，hint accepted 不清完整事实义务，seen 不解除风险。 |
| J03 业务闭环 | ED02-A 公开 REQ-031 审查样例及 R-101/REQ-050 纵向公开 fixture；企业一次建设、成员独立授权与启用，partial 仅批准独立能力，首次基线不伪实时；需求改期、DEP-7 重试/恢复、角色时间影响、固定 Agent scope、反馈纠偏贯穿原 oracle。#10 实际失败说明编译/HTTP 不等于业务正确，不降低独立验证。 |
| J04 工程依赖 | 复用 DD11 已确认骨架先行；先 M0 保护基准、M1 可执行骨架，再 M2 真实合成 HTTP/原子提交/授权读取及 M3 纵向扩展，M4 真实接入。A 共享内核与装配、B Runtime/Integration、C Context/PER（协调 Host/Presentation）为 2–3 人组织候选，可兼任；共享 schema/SDK/lock/exports/迁移/装配统一协调，局部领域自主。实际 Issue/PR、权限及独立验收是合流前置，不分配人、不创建任务。 |

```mermaid
flowchart TD
 S[Enterprise source] --> R[DD05 approved acquisition and mapping]
 I[DD08 approved profile / rules / artifact] --> R
 A[DD02 trusted caller / fence / C08 guard] --> R
 R --> T[DD01 validated atomic commit]
 T --> J[DD03 durable journal and dependency invalidation]
 T --> C[DD04 authorized read core]
 C --> P[DD06 deterministic evaluation]
 J --> P
 P --> O[Committed derived observation / intent]
 C --> F[Consumer composition]
 O --> F
 A --> F
 F --> W[Atlas / permitted DSH consumption]
 P -.idempotent freshness intent.-> R
 P -.verified knowledge gap candidate.-> I
 C -.verified knowledge gap candidate.-> I
 I --> G[Trusted guard / activation / correction]
 G --> T
```

图是数据/控制/反馈协作，不是 import DAG。Context core 不调用 PER 实现；消费装配只读已提交派生投影，不在查询中递归求值。DD08 定义已批准门槛，DD04 读取获准证据，DD06 计算影响；不另立 DSL。有限 AND/OR、适用性、未知处理、时间/目标/版本证据见 §19.0；须在 DD10 核定由现有 Descriptor/RuleBundle 承接的精确有限结构及版本兼容、隐藏依赖无泄漏反例，禁止工程方各自定义。来源事实、提交 journal、个人观察三个记录族独立，不引入 event sourcing 或第二队列。已核实知识错误先阻断受影响旧执行/读取/交付，D2 安装不等修复；当前基准纠偏不覆盖后来真实业务变化，guard release 及 case closure 需对应范围的实际独立证据。正常业务零常规模型调用，反馈不自激、不扩大授权。

**总体审计必须收敛的事项（非新协议/门槛）**：

| 类型 | 具体事项 / owner | 出口及失败边界 |
| --- | --- | --- |
| Design Gap | 企业门槛定义与求值的精确私有契约，DD08/06/04 | 批准语义引用、适用目标、有限必要/替代条件、版本/时间/证据、未知/隐藏处理；现有 TS SDK 复用，原 PER004/XCON 反例；未核实门槛不作确定性阻塞 |
| Design Gap | 统一可信入口/事务参与者、ReadUnitKey、VerifiedInputBasis、journal/due/progress、派生组合与回执，DD01–06/10 | 选择唯一 owner/ABI、共享 DAG 与可执行正常/负例；不复制契约或以 TS brand 代替信任；旧提交/空查询/迟到 receipt 不越权或丢义务 |
| Architecture Risk / Probe | C08 Guard/Authorization/Transaction 同线性化与可靠恢复；DSH 管理的可信进程及 R1/R2/R3 执行边界，DD01/02/05/08 | H3/H4 验证 Windows/SQLite/IPC/凭据/隔离；无证 R3 blocked，R2 仅精确审核且显式信任，不声称普通子进程/worker/Node Permission 为恶意代码沙箱；若信任要求不满足返回 GOV003 拓扑复审 |
| Architecture Risk / Probe | DSH native caller/turn/step、实际目的地/retention/handoff/receipt，DD02/04/07/09 | H1/H2，D1 显式获准工具优先，D2/D3 仅实证安全后启用；无证敏感路径 blocked，合法本地视图仍可用，不接管宿主历史或唤醒 Agent |
| Probe Required | #10 精确制品及 SDK ABI，DD05/08；跨平台真实关系、运行/性能/恢复，DD01–09 | ED04/FR05 独立验收；H3–5、RT16、FR11、原 P2、EP01–08；没有独立证据不可视为通过，不需为局部 DDL/数据结构/函数命名重开理论 |
| Decision required | SW/骨架具体实施范围、共享集成、重大安全/兼容取舍与任务授权，用户/总体审计 | DD10–12 联审、明确批准、独立接手演练、原权威资产一致性/图源与引用检查；不等于所有运行探针先通过，实证可能推翻重大结构时保持对应范围 Open |

#10 公开证据复核：Runner 封存启动门禁 [7476503418](https://github.com/LordVenatagon/dsh-worknerve/issues/10#issuecomment-7476503418)；A 首版 2026-12-08 正式 [7509335989](https://github.com/LordVenatagon/dsh-worknerve/issues/10#issuecomment-7509335989) 因重开事件缺合法需求/审计记录绑定而失败（14 次授权 HTTP，0 Snapshot，work.read Fail、schedule.read Blocked）；[7509337539](https://github.com/LordVenatagon/dsh-worknerve/issues/10#issuecomment-7509337539) 修订 A 与 B 已交付，无后续通过回执。PR21 draft head 8ed5a04f1d173034c02c8f3a303f432e0eaeee62。只引用公开证据，不接触隐藏 oracle/改变 SDK freeze 或批准。J03 为桌面推演，非新实测。

**Phase II-B T-DoD 交接判定**（不是全部 SW 或原理论专项的正式退出）：

| TD | 判定 | 证据/缺口 |
| --- | --- | --- |
| 01 | Pass 静态 | 产品路线、四 DD 范围与非目标、第一大版本分层 |
| 02 | Open | 领域职责和业务闭环已审；与 Phase II-A、DD07/09、SW 运行拓扑/guard/依赖待最终联合确认 |
| 03 | Open | 复用 ED/C08/PER/CTX 和 XCON；有限门槛、统一私有 ABI、可信入口/基准/外发接缝待收敛 |
| 04 | Pass 静态 | ED/CTX/PER 状态机、原子组、时序、错误、恢复及 J02/J03 反例；不等运行验证 |
| 05 | Pass 静态 | 原 R-101/REQ-050、ED02-A、源研究及公开 #10 失败；不替代源码/真实场景实证 |
| 06 | Pass 验收设计 | 原 ED/INS/GEN/RT/PKG、90 PER、63 CTX、30 XCON、FR/P2/EP/H1–5 独立预期；没有新测试通过声明 |
| 07 | Open | 收敛方向与明确处理路径已归档，重大候选、工程安全与最终架构待用户批准 |
| 08 | Open | 已有仓库单一入口、固定版本/任务追溯；总体一致性、完整图渲染/链接核查及独立接手演练未完成 |

T02/T03/T04 原 Theory Complete 不变；T05/T06 Accepted logic、正式退出仍 Open，T01 依原治理状态。四个 DD 均保留联合 Open。Phase II-B 审计分析及候选交接结束，可供总体审计接手，不宣称 GOV-002 正式完成。无新增专项或自动唤醒其他会话。下一步由总体审计在最新 main 合并 Phase II-A/II-B/DD07/09 证据，收敛 DD10 接缝，DD11/12 验收和任务治理，提交用户明确确认，再按既有授权开展安全可行切片。

**任务池现行状态说明（2026-12-09）**：复查全部 Issue，#3/4/9 closed/completed，#10 In Progress，#11–14/#28/#29 Deferred，#17–20/#24–26 closed/not_planned（取消旧任务划分，不是完成；不得复活），#2/#8/#16/#23 开放需求，#5 真实源只读另行授权。PR21 draft、PR27 开放。本文 §13.6.6–7 及各 DD 中旧任务编号/依赖表仅保留能力/历史验收追溯，以现行 Issue 为任务权威，不得按旧表开工。统一骨架候选归 #2，关联 #8/#16/#23，需总体审计后查重及独立授权。未新增 Issue、改状态、分配人员、修改代码/协议/发布门槛；未执行真实运行、CI、图渲染、独立 Agent 或安全/负载试验。主要入口及现行候选记录已核对，未做全部历史链接和图的逐项验证。

#### 6.7.5.2 Phase III J01 权威合流登记（2026-12-09；部分核验，Open）

实际 main 启动 HEAD 为 `3772de15a5a07a02728c3467e6153f81332f502c`，相对 `7783cbf483c44883219b50fb665f285f524cdc96` ahead 10 / behind 0，仅本研究文件变化（+596/-15）。依 GOV-002/003，DD01–08 独立审计候选保留原章节状态，不批量升级为正式领域契约：§14 Data、§15 Authorization、§16 Reactive、§17.0 Context、§18.0 Runtime、§19.0 Perception、§20 Host、§21 Integration；§22.0 接手 DD09 最新用户确认及候选，正式产品替代原则归 PRODUCT-ROADMAP，P2 验收映射归 FR，历史 baseline 不改。T02/03/04 原 Theory Complete 不撤销；T01 方向、T05/06 逻辑与正式退出状态依领域入口。共享语义及 C08 仍由原所有者维护，候选不能覆盖正式业务语义。

任务实际状态复核：#17–20/#24–26 均 closed/not_planned，#3/4/9 closed/completed，#10 open/in-progress（独立验收原封存、SDK、oracle、权限、任务不变；A 首版失败，A-v2/B 已交付，未见独立通过），#11–14/#28/#29 仍 open，以 Issue 的实际前置及授权为准，#5 真实接入另行授权，#2/#8/#16/#23 需求保持，PR21/27 open。旧任务编号仅历史/能力追溯，H1/H2、H5 等 owner 不再绑定被取消任务，须在 J04 按骨架与合流条件提出新的建设方案，另行批准前不创建或恢复任务。不得因 #27 历史议题使用 GOV-003 名称覆盖现行治理文档中已 Accepted 的 GOV-003 结构性复审原则。

后续 J02/03 必须解决 §6.7.5.1 的共享可信入口、权威/guard、事务、版本基准、门槛私有契约和实际宿主交付，J04/05 核对骨架、技术实证及独立验收。J01 本轮只是归档明确产品决定及 DD09 候选、核对目录和任务状态；DD09 R1–6 原完整逐轮图表及全部历史链接未核实，完整领域契约逐项及图渲染、独立 Agent、生产运行均未完成。当前不标记总体 Theory Complete、Task Ready 或验收，不启动工程。

#### 6.7.6 历史独立审计启动说明（已由 Phase III J06 接续；保留历史）

按用户要求，DD12 之后不继续编号扩展，固定含本节的 Git commit 作为待审输入；审计先锁定 SHA 和授权范围，读取 GOV-001/002/003、产品目标、现有代码、真实 Issue/PR 及专项索引；不依赖原会话结论。先从业务目标独立推导合理总体架构，对照免费开源可审计的实际项目源码、固定 commit/官方资料与机制/失败案例；不以热度、同名模块或原设计沉没成本决定方案。再按 DD01→DD12 逐项详细审查职责、技术与代码落点、接口/数据/算法/时序、依赖/安全/异常、复用、测试预期、工程自主范围；每个 DD 模拟从实际任务到实现、联调、故障和验收，给出具体缺口及引用。至少用一条纵向 R-101 和一条撤权/纠偏反例做跨模块推演。发现结构性问题按 GOV-003 比较延伸、拆合、替换、复用的可行方案，用户确认前不改已接受契约；不重开无重大反例的已退出领域。

审计每项给出 evidence、反例、影响范围、owner、处理方案、复审条件及可独立实施切片。使用描述性分类 Ready（须同时具备工程依赖和独立授权才正式 task ready）、Probe Required、Design Gap、Architecture Risk、Deferred；这些是审计分类，不替代 AGENTS 任务状态。独立 Codex 可另行仅凭固定仓库输出实施计划或在授权下验证；新 ChatGPT 会话不是实际独立运行证明。最终在原权威文档修正、核对图源及渲染/引用、去重、统一状态，逐 TD Pass/Open/N/A 及用户确认后才可正式退出；不要求所有技术 probe 先完成，但若影响重大设计则对应范围保持阻塞。已有授权工作继续。

本轮仅完成 DD12 设计候选及静态自查；未实际运行代码/CI、独立 Agent、Mermaid 渲染、真实 DSH/企业、公开平台或性能/隔离测试；未创建或修改 Issue、任务状态、授权、代码和发布门槛。正式软件详细设计退出及工程就绪结论等待独立审计和用户确认。

## 研究与历史演进证据

以下保留 §1–10 源码对照、初期候选、取舍、完整设计图及反例。这部分用于解释来源、检验后续重大变更与追溯已接受方向，不作为与 §12–13、DD01–12 并列的实施规范。仍有效的 DSH-native、TypeScript 优先/Rust 按需等明确 Accepted direction 不因位置改变而失效；具体边界以产品路线和现行设计为准。旧技术方案及已被替代的结构候选不得绕过当前明确修订。

### WorkNerve — 正式软件架构源码研究

原文标题锚点及研究范围保留。原探索起始基准 `3f67267b61d381828974fdb24970e55bb7e7a3e3`；关联 TD-02/03/04/05/07。研究原始状态和完整历史索引见[整理前版本](https://github.com/LordVenatagon/dsh-worknerve/blob/978284a143d26b65f1950a27997df514b51e59be/docs/research/SOFTWARE-ARCHITECTURE.md)。本节不替代领域契约、市场研究或正式决策。

### 探索方式（2026-12-08，用户明确）

当前处于正式软件设计阶段，优先寻找最佳长期结构，不以现有模拟代码、短期迁移成本或先前研究候选限制探索；允许重新比较框架、模块化方式、存储与运行机制，考虑直接复用经许可及兼容审查的成熟开源实现，允许推翻未确认候选。先从最终形态及第一大版本完整闭环推演理想架构，再按当前交付切片裁剪；不以暂不实施某能力作为否定其结构价值的理由。工程复杂度和资源成本仍作为最终选型比较项，而非探索阶段一票否决。后续研究直接给出首选方案、真实调用与数据结构、备选及关键反例，避免反复列出无结论的候选。既有已确认业务语义、安全、协议和发布基准保持有效；有证据的重大改进按 GOV-002 提案审查。本条只调整探索方法，不确认具体技术选型，不扩大工程授权或提前实现远期功能。

## 1. 内核、宿主与模块组织

### 固定源码证据

- VS Code（仓库 MIT）：[固定提交](https://github.com/microsoft/vscode/tree/23b94fbe23629aac2378d692c7e7d6f698ac19fb)。[workbench.common.main.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/workbench.common.main.ts)、[web main](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/workbench.web.main.ts)、[desktop main](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/workbench.desktop.main.ts)、[instantiation.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/platform/instantiation/common/instantiation.ts)、[workbench.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/browser/workbench.ts)、[extensionHostKind.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/services/extensions/common/extensionHostKind.ts)。common 与 web/desktop 装配不同实现；registerSingleton 支持延迟/立即实例化；startup 先装配服务再初始化布局、贡献注册、监听与恢复；扩展位置有 LocalProcess、LocalWebWorker、Remote。借鉴环境隔离及组合入口，不照搬全局注册器、庞大扩展 API；独立进程不是自动的安全沙箱。
- Actual Budget（仓库声明 MIT，core package.json 声明 ISC，逐文件许可仍须核实）：[固定提交](https://github.com/actualbudget/actual/tree/44146e8124454362f589a9dcb8d03440f7bb8e30)。[core package.json](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/package.json) 按 electron/api/default 条件选择 fs/fetch/sqlite/connection 实现；[app.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/app.ts) 组合业务 handler、检查重名、启动与取消服务；[main.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/main.ts#L134-L157) 组合 accounts/transactions/budget/sync 等领域 app；[mutators.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/mutators.ts#L42-L125) 区分写处理器，串行写入并在 close 时排空。借鉴领域内聚、类型化门面、平台依赖可替换、短事务写边界；不继承全局可变上下文、通用 DB 暴露、全局串行网络或双向同步权威。
- Backstage（Apache-2.0）：[固定提交](https://github.com/backstage/backstage/tree/82bab42cc2b5a71886d2530332d30be34aeb750e)。[createBackendModule.ts](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-plugin-api/src/wiring/createBackendModule.ts) 区分注册扩展点和 init，拒绝重复 init 及 init 后注册；[ServiceRegistry.ts](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-app-api/src/wiring/ServiceRegistry.ts) 区分 root/plugin 服务，检查循环依赖；[BackendInitializer.ts](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-app-api/src/wiring/BackendInitializer.ts#L486-L554) 模块依扩展关系拓扑初始化、插件后启动，[stop](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-app-api/src/wiring/BackendInitializer.ts#L686-L731) 先 root beforeShutdown、再插件 shutdown、最后 root shutdown；[catalog extension points](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/plugins/catalog-node/src/extensions.ts) provider/processor/validator 由契约扩展。借鉴显式注册、依赖闭合、启动失败范围与可回收生命周期，不引入通用插件市场、动态模块加载或将普通业务服务都插件化。

### 综合候选（未确认）

按领域垂直内聚、按运行环境装配；共享协议窄而稳定；仅真正需要外部扩展的 Adapter 使用独立 SDK 与隔离执行。领域模块的公开业务接口和内部实现分离，基础设施通过窄端口注入；不把通用 service/controller/repository 层变成全局业务集合。核心由可信组合入口显式创建；不要求实现通用 DI 框架。UI 和 Agent 消费同一授权 Context（PER/CTX），不得使用外部 Adapter SDK 访问原始存储。平台端口、API 门面、实际进程与 npm 包数量是不同决策。

```mermaid
flowchart TD
  H[DSH host composition] --> W[Atlas client]
  H --> A[Agent bridge]
  H --> S[Trusted application composition]
  W --> P[Perception API]
  A --> C[Context API]
  A --> P
  P --> C
  C --> F[Canonical authorized read]
  S --> F
  S --> R[Runtime and control]
  R --> F
  R --> K[Controlled execution port]
  K <--> E[Approved Adapter isolated execution]
  E --> SDK[SDK and Protocol]
  S --> I[Platform port implementations]
  F --> I
  R --> I
  B[Builder and independent Validator] -. approved immutable artifact .-> E
```

图是运行/消费关系候选，不是最终 import DAG；F 的写接口仅 Runtime 可信提交边界使用，Context 只持授权 read port。具体所有权遵从 C08、SEM、PER、CTX 与 T05。当前只实现已确认 DSH 场景；独立可测试内核不是新增第二宿主产品。后台是否能独立于 UI 生存取决于 DSH 实证，禁止假设 Web 页面存活等于后台常驻。

候选生命周期：可信 host composition 创建基础设施/当前授权与版本栅栏、恢复实例与提交记录、开启 Context 与可用源 Runtime，Perception 建立合法初始视图，再装配 UI/Agent 消费；源实例可独立失败，核心授权不可用则相关输出 fail closed。UI 卸载只销毁自身订阅、动画、观察状态，不自动停止服务；真实宿主若无后台能力则明确降级/阻塞必要验收。关停先停止接受新运行并阻断待交付，取消在途采集、完成或回滚短事务、按依赖逆序释放资源；不得在撤权后排空旧数据到消费者。逻辑细节由原 ED05/C08/PER/CTX 所有者维护。

静态反例（待独立测试设计）：①关闭 UI 后获准源发生变化，重开时当前视图可恢复、不重复实时提醒；②两个不同源之一失败，另一合法源继续工作；③权限变更与 Mapper 返回交错，旧结果不得提交/发布；④ Adapter 候选尝试读取 DB 或凭据，可信隔离必须拒绝，单独进程不算通过；⑤新增 Adapter 不需要修改 Context/Atlas 业务实现，新增可观察类型仍走 rc.2 扩展与兼容机制；⑥核心服务依赖形成循环或缺失必需依赖，装配失败且无未释放后台任务。无需全局网络串行、通用事件总线、微服务或未来能力空模块。

未决：正式包与进程边界、可信宿主生命周期/调用通道、隔离机制、数据内核/事务及事件消费；先研究 SDK/插件、数据持久化和感知，再综合确认。上游为静态源码抽样，未构建、运行、做 benchmark、验证 DSH 或依赖准入；未复制上游源码到项目，不把候选当 Accepted。

## 2. 第一大版本完整闭环反向约束（用户明确目标，具体设计 Proposed）

用户要求现有纯需求感知软件结构不能因同一大版本后续功能而被推倒。完整版本是架构验证范围，Connected Perception 仍是当前实施范围。[产品路线](../PRODUCT-ROADMAP.md) 是功能范围权威；[SEM-002/005/006](../BUSINESS-SEMANTICS.md)、[C08](../adapter/T02-INTEGRATION-CONTRACT.md)、[PER](../PERCEPTION-ARCHITECTURE.md)、[CTX](../BUSINESS-CONTEXT.md)、[T05 A03/A08](../INTEGRATION-LIFECYCLE.md)、[E01–04](../INTELLIGENT-EVOLUTION.md) 是既有约束。本节只定义软件演进候选与反向验证，不新增正式协议、未来接口或工程任务。

```mermaid
flowchart TD
 subgraph APP[应用]
 W[需求感知 Atlas]
 A[基础 Agent 关联]
 TW[任务工作台 / 全局任务浮窗 · 后续]
 end
 subgraph DOMAIN[独立领域能力]
 P[Perception]
 C[Context]
 WS[任务工作空间 · 后续]
 WF[动态工作流 · 后续]
 EX[协作执行与授权写入 · 后续]
 V[完整结果验证 · 后续]
 end
 subgraph BASE[共享基础与当前治理能力]
 F[Canonical / 稳定身份 / 关系]
 SEC[授权与凭据]
 E[事件、证据及版本]
 G[资产治理与反馈]
 end
 subgraph SOURCE[接入与资源]
 AR[公共与企业 Adapter]
 SR[系统级 Adapter / 系统资产 · 后续]
 end
 W --> P
 A --> C
 A --> P
 TW --> WS
 TW --> P
 WS --> C
 WS --> WF
 WF --> EX
 EX --> V
 EX --> SEC
 EX --> SR
 V --> E
 V --> G
 P --> C
 C --> F
 C --> SEC
 C --> E
 C -.未来授权资源消费.-> SR
 AR -->|可信 Runtime 提交| F
 SR -->|复用资产治理| G
 SR --> SEC
 F --> E
```

图为能力调用/数据关系而非 import DAG；各能力由宿主装配及窄 Platform ports 支撑。当前不创建后续方框对应的包、表或服务；现有基础证据回流 CTX-05 不依赖后续完整验证模块。系统级 Adapter 与平台 Adapter 不先假定同一 SDK 或生命周期，仅共享确已稳定的资源引用/安全/资产治理语义。

| 后续能力 | 现在必须保持的接缝 | 后续变化的局限 |
| --- | --- | --- |
| 完整任务工作台、跨需求依赖、全局任务浮窗 | EntityRef 与 Relation 稳定；Context 不以需求根/Atlas DTO 为唯一查询入口；PER 个人观察与视图分离 | 新任务投影、查询、交互及依赖规则；不重写需求采集/授权/事实解析 |
| 系统级 Adapter | 资产版本、资源归属与权限分离；连接描述与秘密分离；系统资源不依赖需求生命周期 | 新系统资产类型、资源访问及必要 Context 扩展；不强迫继承现有采集 SDK，不改现有企业 Adapter 语义 |
| 动态任务划分与工作流 | 外部 Task、Binding、WorkScope、可证执行锚点、计划/事实/感知区分；Context 可授权读取目标 | 新计划与运行状态的独立所有者；不把流程节点/Agent run 强行当企业 Task，不将调度塞入采集 Runtime |
| Agent 协作及授权写入 | 原 CTX 归因、资源级授权语义、证据与正式事实权威分离 | 新执行控制、审批、受控操作、结果核实；不让 read token 自动拥有 write 权限，不让 UI/Agent 直接更新 Canonical |
| 产物验证及知识演进 | CTX-05 证据阶梯、ED07 反馈与人工核实、不可变版本 | 新验证规则/执行产物与系统知识，不修改旧事实或自动发布 Adapter |

核心原则：按所有权划分状态。企业事实由来源权威及可信协调承接；本地个人观察由 PER；任务/流程未来本地计划及运行记录归新增领域，不虚构其最终类型；会话和执行证据沿 CTX；系统长期资产按 T05 和未来专项治理。未来确有权威本地工作对象需单独设计其权威和映射，不提前修改 rc.2。不要求未来只新增文件：允许增量扩展公开契约、新迁移、组合入口及受影响投影，但必须保留已确认语义与既有独立回归；破坏性变化需明确 ADR、兼容及迁移路径。禁止核心引用未来执行实现、全局 service locator、通用万能实体或无主事件总线。

贯穿反例（合成）：REQ-050 正式状态为开发中，来源 A 的任务 TASK-7 关联需求；后续任务工作台打开 TASK-7，经既有 Binding/Locator 定位会话，按授权 Context 关联系统 S 的开发环境描述（系统资产独立于需求）。工作流产生本地执行计划，Agent 运行产生 MR 和测试证据，验证通过仅说明该验证通过；若尝试企业正式写入，必须通过未来独立批准的操作能力及资源权限，回执与来源确认分别记录。来源未确认正式验收时 Atlas 仍显示原状态；当可信来源提交正式状态变更，现有 PER 与 Atlas 依原规则更新，不依赖工作流。移除后续执行能力后原只读闭环仍成立。

```mermaid
sequenceDiagram
 participant W as Task Workbench (future)
 participant C as Context
 participant X as Workflow / Action (future)
 participant S as System Resource (future)
 participant E as Evidence / Feedback
 participant R as Trusted Adapter Runtime
 participant F as Canonical
 participant P as Perception / Atlas
 W->>C: authorized subject and binding lookup
 W->>X: request approved work
 X->>S: check resource and operation authority
 S-->>X: authorized result or denial
 X->>E: record attributable evidence
 E-->>P: authorized evidence signal (CTX-05)
 Note over F,P: evidence is not source acceptance
 X-->>R: future authorized source change is observed separately
 R->>F: validated authoritative commit
 F-->>P: through authorized Context
```

候选结构验证：V1 不装后续模块仍可启动/查询/感知；V2 新任务视图不绕过 Context，既有需求视图和观察 ID 不变；V3 系统资产独立于需求删除/归档，未授权不泄漏名称/数量；V4 任务计划、绑定、Agent 成功、审批通过均不等于正式完成；V5 新执行模块故障不停止可用只读源；V6 老企业 Adapter 在不使用新增能力时按旧契约继续运行；V7 原 rc.2/FR/P2/EP 回归不改变独立预期。未来设计必须提供可执行兼容验证及受影响接口/迁移清单。测试仍为候选而非已运行证据。

待确认：上述接缝及候选依赖边界；后续插件、数据内核、感知及 UI 研究以此完整大版本反向约束检验，最终综合架构确认前不冻结目录或框架。多企业观察与外部 Agent 宿主兼容仍为第二大版本候选，不扩大当前范围。

## 3. 长期演进反向检验与插件、SDK 源码研究

长期设计尺度见 [产品愿景](../PRODUCT-VISION.md#长期架构约束与设计尺度)。以下候选面向 TD-02/03/04/05/07；不重开 T02，不替代 ED01/03B/06 或 C08，不新增授权。远期检查：独立宿主可替换桥接、不同企业安全分区、模型可替换与确定性运行、认知资产可独立版本、部署变更不强迫领域模型变更；不要求当前实现多宿主、多企业、分布式或未来工作流。

### 源码证据（固定提交）
- Backstage Apache-2.0：[GitHub catalog module](https://github.com/backstage/backstage/blob/c6b22d3d3323d28c1bbd04ecc0400ab0e5898fcf/plugins/catalog-backend-module-github/src/module/githubCatalogModule.ts) 声明 pluginId/moduleId 与 init deps，注入 provider/analyzer 并绑定事件桥启动/关闭；[connectEntityProviders](https://github.com/backstage/backstage/blob/c6b22d3d3323d28c1bbd04ecc0400ab0e5898fcf/plugins/catalog-backend/src/processing/connectEntityProviders.ts) 给 provider 窄 connection，按 provider sourceKey 验证 envelope，在可信 DB transaction 应用 full/delta 原始实体变化。借鉴注册和受控写入边界；不能把 provider 自报 full 当真实完整覆盖，不能把 provider 注册或同进程依赖注入当沙箱；不直接复用其完整目录及权限模型。
- DevLake Apache-2.0：[plugin_task.go](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/core/plugin/plugin_task.go) SubTaskMeta 声明依赖、输入/产出表与恢复行为；[issue_collector](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/plugins/github/tasks/issue_collector.go)、[issue_extractor](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/plugins/github/tasks/issue_extractor.go)、[issue_convertor](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/plugins/github/tasks/issue_convertor.go) 真实 raw→tool→domain 流水线，转换阶段支持字段配置优先于标签匹配，ID 含 connection；[hub.go](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/core/plugin/hub.go) 支持 build-time 注册及同名覆盖。借鉴通用分页、阶段分工、依赖及配置规则；拒绝插件直接 GetDal 写正式表、同名覆盖、把 CLOSED 一律映射 DONE 为企业完成、复用 connection 作为 Canonical 稳定身份。Tool layer 可以仅是 Adapter 内类型化临时解析，不强制三套持久表。
- VS Code MIT：[extensionHostProtocol](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/services/extensions/common/extensionHostProtocol.ts) version、扩展描述快照/delta、Ready/Terminate、VersionMismatch；[extensionHostManager](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/services/extensions/common/extensionHostManager.ts) 管理 RPC 与启动状态。借鉴执行通道独立、版本协商和失败清理；不复制通用扩展宿主或将进程隔离视为恶意代码安全边界。

### 综合候选：三类扩展，不构建万能插件

内部领域模块随核心软件组合；外部 Adapter 独立制品与 SDK；知识资产独立版本治理，可为纯数据或经批准的确定性规则代码。未来系统资产、任务、执行各自专项确定契约；共享治理不等于共同 SDK 或权限。当前 Adapter SDK 只实现 ED01/C08 的契约及纯 helper；SDK 不导出 Runtime/DB/CredentialBroker/UI，不向 Mapper 注入网络、系统时钟、模型、任意文件能力。公共 Adapter 和企业扩展组合精确版本，不允许覆盖全局注册表或导入私有核心。外部代码执行信任分级、真实隔离要求及不满足时阻断按 ED06；不预先指定 sandbox/IPC/npm 包数量。

```mermaid
flowchart TD
 subgraph DEV[独立认知开发]
 B[Inspector / Builder] --> V[独立 Validator / 审批]
 V --> A[不可变制品]
 end
 subgraph TRUST[可信控制与运行]
 G[Registry / Instance / Auth] --> R[Runtime]
 A --> G
 R --> P[ReadPort / Broker]
 P --> S[企业源]
 R --> Q[可信校验与权威协调]
 Q --> F[Canonical commit]
 F --> C[授权 Context]
 end
 subgraph EXT[受控执行域]
 K[Connector] --> X[平台记录解析]
 X --> M[Mapper / 已批准规则]
 SDK[SDK / Protocol]
 K --> SDK
 M --> SDK
 end
 R -->|获准读取上下文| K
 K -->|已批准 operation| P
 K -->|RawObservation / coverage| R
 R -->|已验证输入与固定时间| M
 M -->|候选事实、关系、证据| R
 R -.诊断与获准反馈.-> B
```

图为逻辑交互；平台解析可在 Connector 或 Mapper 内部按数据契约分工，图中 X→M 不表示绕开 Runtime 验证直接传递；具体以 ED01 调用时序为准。分发 artifact 与个人实例、authorizationPartition、accessEpoch、generation 分离。编译依赖：Adapter→SDK→Protocol；Runtime→SDK/可信 Store ports；Context→授权读 ports；Builder→SDK 模板和验证器；不存在 Runtime→Builder 或 SDK→Runtime。新能力需经已有 Manifest/Capability、独立批准、依赖闭合及旧消费者回退路径，未知能力不得导致静默提权或全量对账。

合成反例：企业 A/B 同用公共 GitHub Adapter，A 将 closed 映射待测试、B 将其映射完成（按各企业真实权威核实）；共享公共采集组件、各自精确扩展及规则版本，独立身份/授权/水位。A 升级映射不改变 B；旧版本在途结果受 generation/epoch 栅栏阻断；未完成分页不准宣称全量；验证失败不得发布候选。后续系统知识资产不需要改现有读取 SDK；未来写能力单独批准及设计，不扩展当前 ReadPort 为任意 execute。验收候选：版本不兼容拒绝、未知能力安全回退、重名不能覆盖、缺依赖独立拒绝、插件无 DB/秘密访问、撤权后不提交/发布、旧只读 Adapter 在新核心兼容范围内仍正常。沿用 C08/ED06 独立验收，不增加 FR/EP；实际隔离、包格式、运行边界和性能未实证。

研究状态：上述为静态源码对照，未执行上游代码、未引入依赖、未锁定新 SDK ABI。下一轮研究持久化/增量/事务（CouchDB、OpenMetadata 等），以完整第一大版本和长期原则反向检验。

## 4. DSH 原生软件架构与 WorkNerve 宿主承接

研究状态：2026-12-08，静态源码对照 / Proposed；宿主能力优先复用，不扩大第一大版本 DSH 原生范围，不重开 T04，不改变 FR/P2/EP。DeepSeek Harness 官方 [da0d984](https://github.com/deepseek-ai/deepseek-harness/tree/da0d9842537f4ce472691d53ad9467eaa5a0b0a8)，另一个桌面项目 Dataelement DSH Desktop [edcbafc](https://github.com/dataelement/dsh-desktop/tree/edcbafcdd8e792a87d3029865ed4c4fe977df06b)，两仓根许可声明 MIT，不视为所有子包或商业功能许可已经核实。固定源码不是用户实际安装版本或发行 tag，不能推断旧版本 API 兼容。

### 原生架构证据
- [官方架构](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/architecture.zh.md)、[Cordis 入门](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/cordis-primer.zh.md)：服务注入、可替换插件、类型化事件、可逆 effect，Profile/Bundle 有序 patch；[base patch](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/bundle/base/cordis.patch.yml) 激活依赖服务就绪而非 YAML 行序；[web-app patch](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/bundle/web-app/cordis.patch.yml) 组合 Web 特有能力。宿主 Profile 可组合，核心 AgentLoop 也可替换。借鉴 capability seam、显式依赖、可撤销注册和装配入口；不将 Cordis 变成 WorkNerve 业务领域的必需框架。
- [AgentLoop](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/agent-loop/src/index.ts#L284-L352) 注入 agents/sessions/llm/tools/systemPrompt/sessionProjections/sessionData，effect 注册 factory 与 ownership.dispose；[SessionStore](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/session-store/src/index.ts) 持久会话 append 与插件记录；[Scope](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/scope/src/index.ts) 作用域身份及可等待 dispose。区分持久 session/event、活跃 agent/*、能力拦截事件，非所有事件都持久；DSH Scope 管 Agent 注册可见性与生命周期，不等同企业 ACL。
- [WebServer](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/host/webserver/src/index.ts) 路由注册、默认 required admission 与 Peer；[Gateway](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/api/gateway/src/index.ts) typert/remoteAccess、请求与事件授权；[Client Modules](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/index.ts) 扫描 dsh.client 双端入口并装配浏览器图。复用已有可信宿主入口候选，不再造通用 HTTP/RPC、插件市场和会话 UI；宿主准入后还需 WorkNerve 对业务数据、授权分区、模型交付进行独立校验。不得用旧 profile 默认信任推断当前权限。
- [Jobs](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/jobs.zh.md) 通用后台执行记录和终态，可能在 turn/end 后结算，缺终态不得补造；[Schedule](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/schedule/schedule/src/index.ts) 宿主级任务、时间及持久状态，官方 [文档](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/schedule.zh.md) 说明其核心投递语义为 Session inbox 与回执而非任意后台采集调度；[Workflow](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/workflow.zh.md) 是可选执行引擎，模型 JS 脚本+JSON meta/args+parent Agent，通过 PTC 运行并启动 subagent，支持取消、结果状态和子 Agent 上限，phases 只供进度展示。后续业务工作流的任务分解、系统知识、授权/审批、证据和正式事实仍由 WorkNerve 负责；DSH 承接执行机制候选，不先造第二 AgentLoop/通用 Agent 调度器，不把 DSH Workflow result 当企业验收。是否适合确定性 Adapter 调度须实测，不能每次同步唤醒 LLM。
- Dataelement Desktop [workbench index.js](https://github.com/dataelement/dsh-desktop/blob/edcbafcdd8e792a87d3029865ed4c4fe977df06b/packages/dsh-desktop-workbenches/index.js) 注册 connection.fetch 路由、可选工具/管理器；[client.js](https://github.com/dataelement/dsh-desktop/blob/edcbafcdd8e792a87d3029865ed4c4fe977df06b/packages/dsh-desktop-workbenches/client.js#L1339-L1430) register/ownsSession/open 等；[package.json](https://github.com/dataelement/dsh-desktop/blob/edcbafcdd8e792a87d3029865ed4c4fe977df06b/packages/dsh-desktop-workbenches/package.json) 双端入口及精确宿主 peer 范围；[内置开发规范](https://github.com/dataelement/dsh-desktop/blob/edcbafcdd8e792a87d3029865ed4c4fe977df06b/packages/dsh-desktop-workbenches/development-guide.zh.md) 是 2026-10-27 离线快照，本次未核实官网最新版，不作为安装验收规范。desktopWorkbenches.register 与原生会话 ownership 只在该宿主确认，不假定普通 DSH Web 具有此服务或与当前 Harness master 相容。Workbench ownership 不替代 CTX 的多对多 Binding。

### 综合宿主候选
```mermaid
flowchart TD
 subgraph D[DSH 原生能力]
 HOST[Profile / Cordis]
 WEB[Web / Gateway / Client Modules]
 AG[Agent / Session / Tool / Workflow / Jobs]
 HOST --> WEB
 HOST --> AG
 end
 subgraph W[WorkNerve]
 CLIENT[Atlas client / optional Desktop registration]
 BR[DSH Host Bridge / composition]
 CORE[可信领域内核]
 PER[Perception / Context]
 RT[Adapter Runtime / Control]
 F[Canonical / Evidence]
 CLIENT --> BR
 BR --> CORE
 CORE --> PER
 CORE --> RT
 RT --> F
 PER --> F
 end
 WEB <-->|受控调用 / UI| CLIENT
 AG <-->|真实执行与会话证据| BR
 HOST --> BR
 RT <-->|窄 SDK / ReadPort| EXT[获准企业 Adapter]
```
候选原则：Cordis 仅用于当前 DSH adapter/装配入口和宿主生命周期；领域模块构造函数与端口可独立测试，不在核心导入 ctx/DSH 包；Adapter SDK 不依赖 DSH，更不让企业 Adapter 直接挂入全权 Cordis context。UI 和后台运行有独立生命周期，宿主插件卸载必须解除注册、停止新运行、取消或排空受控在途工作并回收，已知撤权立即阻断交付。DSH 自身 sandbox 用于实际获准执行场景；能否隔离企业生成代码需 ED06 真实 Windows/目标宿主负例，未验证不得执行不可信代码。未来工作流通过 WorkNerve 业务规划与授权执行端口复用 DSH workflow/subagent（实际兼容后），而非绑定 DSH workflow script 为唯一业务计划格式。

宿主实证仍需确认：实际安装 DSH/Node/profile/插件 API 和 Web/另一个 Desktop 版本；可用的 scoped session/event replay 与定位、可信 Peer 和实际模型目的地、UI 关闭后后台持续性、卸载/重载资源清理、企业 Adapter 安全隔离、凭据与持久化。复用宿主能力不降低现有 FR/EP/CTX 预期；没有能力时依据原契约降级/阻断。只读源码审查，未运行或安装任何上游包，未选定 Cordis 为 WorkNerve 核心框架，未更改工程授权。后续数据内核、事件及 UI 研究加入 DSH 的 storage/session projection、gateway 和 client 模块源码对照，仍以领域职责和真实适用性决策。


### 第一大版本 DSH-native 深度融合策略（Accepted direction，2026-12-08）

用户提出第一大版本与 DSH 的绑定深度问题；结合本节宿主源码证据及 §9 开放业务空间/会话 UI，用户明确认可 **产品原生深度融合、运行能力优先复用、领域权威与依赖方向独立**；产品方向权威见 [路线](../PRODUCT-ROADMAP.md#第一大版本宿主策略accepted-direction2026-12-08)，以下具体实现及验证仍为候选。不是将 WorkNerve 降为 MCP 外围工具，也不是要求第一大版本提供独立可发行应用或其他 Agent 宿主；遵循产品路线现行边界。区分产品、运行、代码、数据四个维度：DSH 是第一大版本主应用入口、原生会话与 Agent 执行权威、客户端装配及插件生命周期宿主；WorkNerve 负责业务目标、事实、关系、感知、企业资产与授权、业务工作范围、执行归因及结果核实。原生 UI/Conversation Node/slots、Session/Turn/Step、Tools/Context、Agent/Subagent/Jobs/Workflow 等由实际可用 DSH 能力承接；不是提前承诺这些全部在 Connected Perception 实施。业务计划不能以宿主脚本为唯一存档格式，宿主真实执行状态不被 WorkNerve 重写；正式业务状态仍以来源权威为准。

```mermaid
flowchart TD
 subgraph HOST[DSH-native product and execution host]
 UI[Native app / workspace / conversation / slots]
 EXEC[Agent / Session / Tools / Jobs / Workflow]
 BOOT[Cordis / plugin composition / gateway]
 end
 subgraph INTEG[WorkNerve DSH integration family]
 CLIENT[Native UI contributions and presentation adapters]
 BRIDGE[Session / execution / delivery bridge]
 ROOT[DSH composition and infrastructure adapters]
 end
 UI <--> CLIENT
 EXEC <--> BRIDGE
 BOOT --> ROOT
 CLIENT --> PORT[WorkNerve public capability contracts]
 BRIDGE --> PORT
 ROOT --> CORE[WorkNerve domain runtime]
 PORT --> CORE
 CORE --> DATA[Owned business data / authorized reactive views]
 CORE <-->|controlled contracts| ADP[Enterprise Adapter SDK / isolated executor]
 TEST[Independent test composition] --> CORE
 ```

图为运行与装配，不是严格 import 图。代码依赖方向 Host implementation→application/domain ports→domain/contracts；核心领域不能 import DSH/Cordis context、原生 UI 或会话具体类型。DSH bridge 可充分使用公开原生 API，无需先做所有宿主的最小公分母或为每个 DSH service 造空抽象；仅在涉及业务调用者、会话定位、执行结果、交付权限、资源生命周期、数据/通信设施等跨边界位置建窄 ports。UI 组件可直接使用批准的 DSH slots，纯业务投影和状态不依赖 renderer；第一大版本默认候选是 DSH 内装配可信后台 + 原生客户端（进程内/独立进程属实证决定），需要隔离的 Adapter 执行、长任务或存储可有独立运行边界，不以部署独立作为领域独立证明。可复用宿主凭据、安全路径、RPC、配置等，但须满足原契约；工作台业务数据库/事实权威、企业制品格式及权限不能变成宿主会话附属数据。共享 DSH 基础设施需可导出/迁移的合法数据路径；不承诺自动搬迁所有 DSH 会话历史。

优先级：公开稳定原生 extension seam > 版本适配/官方可扩展点贡献 > 有期限并可维护的必要补丁（另行审查授权）；默认不维护长期 DSH fork，不以修改私有内部 API 作为交付前提。 该默认并非长期架构限制：用户后续提出专业开源项目源码级融合及宿主资源/会话 UI 深度改造方向，参见 [DD-09.3 §5.6](#56-源码级深度融合资源组织及宿主体验可替换逻辑方向-accepted--具体技术设计-open2026-12-09)；按 GOV-003 可比较模块替换及受审查 fork，不预先批准实施。兼容策略围绕一个真实可支持的 DSH 版本/明确版本区间及能力探测、契约测试；范围待真实环境验证。独立性验收不要求现在交付 standalone 产品，而要求纯领域测试入口无需 DSH、企业 SDK 不依赖 DSH、宿主替换不会迫使更改 EntityRef/业务事实/权限权威/知识制品；未来迁移仍需新的客户端装配、会话/执行 bridge、实际能力适配及可能的数据迁移。DSH 停止时不承诺后台常驻；UI 关闭和宿主停止语义分离。实际 DSH 无安全交付/隔离/可靠定位等能力时，按既有 FR/CTX/C08 降级或阻断，不凭深度绑定免除验收。具体技术和范围未确认，无新增工程授权。


## 5. 扩大源码对照：运行资源、数据提交、权限与持久工作流（Research / Proposed）

2026-12-08；在 §1–4 基础上扩大独立样本，目标是反证总体结构而非增加依赖。基准 76039950f5c28f87fe9d7b0745d59d83d835a450。遵循产品愿景的长期不变量、第一大版本完整闭环与当前交付切片。未改变 T01–06、Atlas、rc.2、FR/P2/EP 或工程授权。

| 样本（固定源码） | 实际机制与边界 | 对 WorkNerve 的影响 |
| --- | --- | --- |
| DSH vendored Cordis [fiber.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/vendor/cordis/src/fiber.ts), [reflect.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/vendor/cordis/src/reflect.ts) | fiber 状态、逆序释放、依赖释放后撤销服务 | 生命周期不仅是 start/stop，而是拥有者、资源、在途工作及依赖关系；不把企业 Adapter 装入宿主全权容器 |
| OpenCode MIT [instance](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/instance.ts), [location-services](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/location-services.ts), [session](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/session.ts), [event-feed](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/server/src/event-feed.ts) | Effect Layer 组织实例依赖；Location scope 有借用与释放；持久会话流明确 replay watermark；公开事件订阅有界队列溢出时明确失败（部分可选扩展有自己的丢弃规则） | 按源实例/安全分区隔离生命周期，避免全局单例数据；可靠订阅与尽力通知分离，溢出显式重取授权基线；不能把 location 当企业授权 |
| Effect MIT [Layer](https://github.com/Effect-TS/effect/blob/fc8c54436e6cc7ceb7dfa7ff44de81100c2953c5/packages/effect/src/Layer.ts), [Scope](https://github.com/Effect-TS/effect/blob/fc8c54436e6cc7ceb7dfa7ff44de81100c2953c5/packages/effect/src/Scope.ts) | 类型化依赖/错误、资源获取和 finalizer 归属、Layer 构建与 scope | 比较显式 TS 注入与 Effect 方案，先抽取资源语义，不引入第二套全局 runtime；实际可维护性、体积、DSH 兼容待实证 |
| Eclipse Theia EPL-2.0 [ContributionProvider](https://github.com/eclipse-theia/theia/blob/f2a2204748e9beb93af17c98062eee92c46a5722/packages/core/src/common/contribution-provider.ts), [FrontendApplication](https://github.com/eclipse-theia/theia/blob/f2a2204748e9beb93af17c98062eee92c46a5722/packages/core/src/browser/frontend-application.ts) | common/browser/node 等环境，贡献注入与启动、attach、布局、ready 分离 | Atlas 前端独立装配和 ready/restore/close；不直接引入框架，EPL 文件级义务另审 |
| Codex Apache-2.0 [TurnAdmission](https://github.com/openai/codex/blob/c4bb39d53cbcca7bce74d17ecf1019837f2882a8/codex-rs/app-server/src/turn_admission.rs), [ThreadStore](https://github.com/openai/codex/blob/c4bb39d53cbcca7bce74d17ecf1019837f2882a8/codex-rs/thread-store/src/store.rs) | pause/drain 与短锁准入、permit 生命周期；线程存储 writer/replay 分离 | 升级先停止新运行，再排空/取消，提交仍检查 epoch/generation；不把准入 permit 当权限，不复用其线程身份为业务事实 |
| DSH [DomainImpl](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/storage/storage-domain/src/domain.ts#L249-L291), [SqliteKvUnit](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/storage/storage-sqlite/src/unit.ts#L145-L190) | 领域 close 等待写队列；持久提交之后才发通知，监听异常不回滚；版本戳与数据原子更新，rollback 失败使 backend unusable | 参考提交边界及恢复；现有 KV unit 证据不足以证明满足跨事实/证据/checkpoint/receipt 的 C08 原子提交，不默认复用整个存储服务 |
| CouchDB Apache-2.0 [couch_changes](https://github.com/apache/couchdb/blob/3d1cf3c8a923161154adbde4902bbfd05ffd9c21/src/couch/src/couch_changes.erl), [changes 官方契约](https://docs.couchdb.org/en/stable/api/database/changes.html) | 变化 feed、过滤、游标；仅保证单文档最近一次变化，不保证中间状态 | 观察增量不能冒充完整业务历史，不能把源序号作为授权视图 revision；不因此引入 CouchDB |
| Meltano SDK Apache-2.0 [StreamStateManager](https://github.com/meltano/sdk/blob/380348e1844d01d611d1c7efc6c33e580e5f76da/singer_sdk/streams/_state.py) | stream 与 partition 状态、replication key、进度/最终确认独立 | 采集水位作为独立运行状态；沿 C08 ReadUnitKey 与可信提交，不使用外部状态消息直接确认完成 |
| Temporal TS SDK MIT [global-overrides](https://github.com/temporalio/sdk-typescript/blob/c37d382364038f59a1710ec928959ac4c95ae10f/packages/workflow/src/global-overrides.ts), [workflow](https://docs.temporal.io/workflows), [activity](https://docs.temporal.io/activity-definition) | 可重放工作流时间、隔离非确定性活动；活动可能重试 | 未来规划版本和执行结果可持久化，LLM、网络和写操作不在确定性重放中重复触发；不建设 Temporal 集群或持久流程引擎于当前切片 |
| OpenFGA Apache-2.0 [ResolveCheckRequest](https://github.com/openfga/openfga/blob/d6e52d4f6b0fa0626bb479ed1ed38e6fdfac65d1/internal/graph/resolve_check_request.go) | store、authorization model、contextual tuples、consistency 参与检查/缓存 | 授权模型与业务关系分离，缓存绑定安全上下文及版本；不引入通用 IAM/关系授权服务或用本地关系覆盖源 ACL |

Directus 根许可元数据 NOASSERTION，未进入源码复用候选；未核实具体开源子集与生产授权。Cordis 独立上游地址查询未成功，实际采用 DSH vendored 源码作证。OpenCode 旧 packages/opencode 路径在当前固定提交不存在，已按实际 packages/core、server、plugin、protocol 重新定位。以上仓库级 SPDX 只作研究筛选，不是依赖准入；未执行测试或 benchmark。

### 反证后候选结构
```mermaid
flowchart TD
 H[DSH composition / independent test composition] --> A[Application APIs]
 H --> L[Resource ownership / lifecycle composition]
 A --> C[Context / Perception]
 A --> R[Integration / Runtime]
 C --> F[Authorized fact and evidence read ports]
 R --> W[Trusted commit port]
 W --> S[Domain-owned persistence]
 F --> S
 W --> N[Post-commit notification / recovery cursor]
 N --> C
 R --> E[Scoped Adapter executor]
 E --> SDK[Protocol / SDK]
 L -.owns and drains.-> R
 L -.owns and drains.-> C
 A -.future.-> X[Business plan / action control]
 X -.future authorized invocation.-> D[Host execution seam]
 D -.evidence.-> A
```
箭头为职责交互，不是 import DAG；Resource ownership 为显式装配语义，不要求独立模块或通用容器；post-commit 通知不是可靠事件日志，可靠增量按 C08/PER 设计，不能只依靠内存 emit；future action 不直接提交企业正式事实。

结构性反例：①核心调用受限 service 不通过全局 ctx 查数据；②源 A 停用，B 继续，A 在途旧 generation/epoch 不能提交；③提交成功后通知进程崩溃，恢复从持久 revision/有效 Snapshot，不把提交回滚或伪造事件；④慢订阅者溢出，明确失效，不无限积压或静默丢失可靠变化；⑤旧平台游标变化且缺失中间状态，不补造事件；⑥未来 Agent/工作流恢复不重新执行已确认外部操作，权限重新核验，未证成功保持未知；⑦相同业务关系但不同授权分区不会共享数据；⑧不安装任何未来工作流能力，Connected Perception 仍成立。具体兼容验收归现有契约，未执行。

研究取舍：现阶段优先比较显式 TS 领域模块 + DSH Cordis 装配，与 Effect scoped layer 方案（后者仅候选，不必引入）；持久化优先检验关系型本地事务能否覆盖 C08，不凭 KV、图数据库或 Event Sourcing 流行度选型。下一步数据内核专题加入 DSH Storage / CouchDB / Actual Budget / OpenCode 细化数据所有权、事务、日志、索引和恢复；再结合 PER 与 Atlas，最终确定总体结构、包、进程与技术栈。研究不延伸为第二大版本详细设计。

## 6. 数据内核首选设计（Proposed，2026-12-08）

基准 423be1f81cf7fee6437e2da2dc3eb61ab6fed1f5。目标：面向长期业务关系网络、第一大版本任务/知识/执行闭环和当前需求感知，形成独立业务数据内核，而非仅 Adapter 缓存。沿 SEM-002/003/005/006、C05/C08、PER-003/005、CTX；rc.2 不改。以下表名、接口及存储拓扑为设计候选，不是已确认 ABI。未来领域仅验证接缝，不建空表。

### 源码机制与取舍

- Actual Budget：[sync/index.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/sync/index.ts#L410-L562) 将同步消息比较、写入、相关日志和时钟持久化纳入短事务，成功后更新内存；[replay.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/sync/replay.ts) 处理延后消息及事务失败；[aql/exec.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/aql/exec.ts) 编译查询与执行。借鉴事务/投影；拒绝按 cell LWW 决定企业业务权威，拒绝通用消费者 SQL。
- DSH：[DomainSpec](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/storage/storage-domain/src/spec.ts) 领域自有版本和 schema、权威数据损坏拒绝、可丢弃投影才允许 backup-and-skip；[SQLite schema](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/storage/storage-sqlite/src/schema.ts) physical version 与 unit version 独立。结合 §5 post-durability 通知。现有 KV unit 不直接证明跨集合 C08 事务，首选独立关系型 commit 实现，可复用宿主路径/资源机制，不侵占宿主 DB。
- OpenCode：[EventTable](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/event/sql.ts)、[SessionProjector](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/session/projector.ts)、[SessionStore](https://github.com/anomalyco/opencode/blob/dc9fd389aa972054bf017d872cd1fb11cfd93e85/packages/core/src/session/store.ts) 区分日志、投影、查询服务，观测 watermark 不因旧消息回退。借鉴有限重放与稳定读状态，不把所有外部企业事实视为可完整重放的事件。
- CouchDB 变化流与 Meltano 分区状态见 §5。SQLite [WAL](https://www.sqlite.org/wal.html)、[isolation](https://www.sqlite.org/isolation.html)、[recursive CTE](https://sqlite.org/lang_with.html) 支持一致读、单写者、递归关系遍历；WAL 同主机限制、长读导致 checkpoint 饥饿、实际版本安全修复与性能需实证。SQLite 首选本地关系型持久化；PostgreSQL 为远期服务化候选；图存储、向量索引可在真实查询与权限需求验证后作派生索引，不建立第二权威。此次未独立深入 OpenMetadata/图数据库源码，不宣称完成所有方案 benchmark。

### 首选：关系型事务真源 + 类型化关系网络 + 有界变更日志 + 授权投影

```mermaid
flowchart TD
 S[Source observations] --> V[Trusted validation and reconciliation]
 V --> T[Atomic commit coordinator]
 subgraph DB[Canonical transaction boundary]
 E[Entities and source identity]
 A[Assertions and resolutions]
 R[Relations / bindings / evidence]
 J[Business events and internal commit journal]
 K[Read-unit checkpoints / coverage / receipts]
 T --> E
 T --> A
 T --> R
 T --> J
 T --> K
 end
 DB --> C[Authorized Context / view projector]
 C --> P[Perception]
 C --> W[Workbench / Agent]
 P --> O[Personal observation state / receipt]
 J -.internal wakeup / recovery.-> C
 X[Future system knowledge / task plan / execution state] -.authorized references and evidence.-> C
```
图中 DB→C 仅授权 read ports，不是全库暴露。Knowledge/Execution 仍各自权威，真实来源确认才经可信采集改正式事实。关系图逻辑独立于观察层级；边不是权限传递。正式业务事件与提交日志两套语义，后者不是全量永久事件溯源。

逻辑存储族（表名为候选）：entity/source_identity（稳定 EntityRef 与 SourceRef，不因 credential/installation 变更而换 ID）；assertion/evidence/resolution（来源候选、证据、选中/竞争及策略版本，与 entity 当前投影一致）；relation/identity_binding（有类型双向索引、证据、适用性）；business_event（稳定 occurrence、occurred/observed time、来源/语义/纠偏）；read_checkpoint/coverage/capability（ReadUnitKey、cursor、可比较覆盖）；commit_receipt/commit_change（内部 commitId+digest、事务 revision、类别、受影响逻辑键/必要有限变更材料）；trusted_control_fence（持久 epoch/generation/guardVersion、已批准版本的引用，权威归 Control，事务内复查并与即时内存 admission fence 协调）；view_state/view_delta（授权 projection key、opaque revision、base、epoch/guard/compat、可选有界持久 delta；只保留安全且可重建的数据，不能证明连续则 Snapshot）；personal_observation（seen/episode/intent/receipt/consumer cursor，归 Perception）；agent_binding（CTX 私有控制记录，区别 rc.2 投影中的 identity bindings）；integration_assets/instances（T05 所有）；feedback（ED07 所有）。凭据秘密单独受 Broker 管理；不复制到事实/日志。未来 system_asset/knowledge_revision/task_plan/workflow_run 等只是所有权类别，未冻结表。原始负载默认不长期保留，必要证据按许可/预算脱敏、可核实定位及摘要。

所有源事实材料及其可见性索引按可信 authorizationPartition 隔离（稳定 EntityRef 不等于共享读权限）；跨源协调只在当前获准且证明可比的范围内，禁止权限过滤提升次权威。物理数据库建议当前一个本地可信关系型存储承载必须原子的事实/水位/事件/receipt/fence，按领域所有权隔离访问；个人观察和资产治理可在同 DB 独立事务，或经恢复协议分离；不能将必须原子的组拆至多个数据库然后用事件通知补偿。DB 文件不是授权边界，文件/备份/WAL/索引均受保护。未来每安全域部署与服务化仅作演进候选。

### 写与读接口草案（私有 TypeScript 示意，复用 C08 原类型）

```ts
interface TrustedCommitPort {
  commit(command: ValidatedReadUnit): Promise<CommitReceipt>;
}
interface AuthorizedFactReader {
  snapshot(scope: VerifiedReadScope): Promise<AuthorizedSnapshot>;
  neighborhood(scope: VerifiedReadScope, query: BoundedRelationQuery): Promise<AuthorizedNeighborhood>;
}
interface AuthorizedChangeReader {
  changes(scope: VerifiedReadScope, base: ViewRevision):
    Promise<VerifiedDeltaBatch | ResnapshotRequired>;
}
```

VerifiedReadScope 为可信 Context/授权服务内部生成的不可由 UI 自造的句柄（调用/发送仍复查），不是外部新增协议。ValidatedReadUnit 是受信验证后的完整读单元，含 C08 ReadUnitKey/epoch/generation/guard/expected checkpoint/approved rule lineage/候选及证据/commit id。重复同 ID+digest 在当前授权条件下可返回安全 receipt；不同 digest 隔离。写链：授权与版本准入→有界网络采集和纯映射（事务外）→可信校验、归一候选→短 BEGIN IMMEDIATE，复查当前持久 fence/CAS 及即时撤权协调、比较 receipt、权威协调及引用验证→原子写事实/关系/证据/正式事件/覆盖与水位/内部 journal/receipt→COMMIT→唤醒投影（失败不撤销事务）。失效源/guard 先线性化关闭读写交付；无可信持久授权状态则重启 fail closed。不能在事务中等待网络/模型；SQLite 单写者队列不等同全局串行采集。未知 commit outcome 重查 receipt，不能盲重做；rollback 失败隔离后重开并验证。持久可靠消费由 journal/授权 view 连续性证明，而非内存 emit。内部提交 revision 不外露，授权 view revision 只在合法投影改变时推进；未授权事件不得通过数字/计数/边/路径泄露。多源 read view 通过一致快照构造，离开 DB 后交付前再校验 fence。

查询图：edge 索引按授权分区、关系类型、from/to stable key；先构造获准顶点及边集合，再在该子图内进行有界 BFS 或 recursive CTE（环去重、depth/node/edge/time budget、稳定排序、截断标记）。不得先遍历未授权图再过滤返回，因为路径、数量与可达性可泄漏。任意全文/向量索引须按当前权限与 guard 查询并重验，索引延迟/重建不成为业务事实。首版优先按需求、阶段、任务、人员和部署所需查询设计索引；不暴露万能 SQL/任意 GraphQL 图查询。

### 贯穿业务反例（合成）

REQ-050 正式上线日 12-18，测试平台声称 12-19（无排期权威），需求平台批准改为 12-20：记录来源 assertions/evidence，Resolution 按授权及属性权威选 12-20，旧候选不是删除，确认改期才生成 Event；同一事务推进该获准读单元水位。测试平台不可见时不透露其竞争值、关系或数量。Context 将合法变更投影给用户；Perception 计算影响并原子保存 intent/receipt/cursor；另一个用户未获准不看到 revision 或通知变化。通知崩溃后从安全持久基线重取，无法证明连续则仅历史与当前风险；重复 commit 幂等。规则纠偏同一观测 12-20→12-21 为 knowledge，不造业务改期，不前移父水位，guard 验证再发布。未来 TASK-7、系统知识、Agent MR/test evidence 通过授权关系消费；本地计划不改变企业排期。

独立验收候选：事务中断前/后；同 receipt digest 不同；旧源 checkpoint CAS、撤权与提交竞态、quarantine 与投影竞态、关系循环和隐藏中间节点、重复到达/截断后重连、权威冲突/规则修订、长读与 WAL 限制、升级不兼容与损坏恢复。用既有 C08/PER/FR/EP oracle；详细 SQL schema、索引性能、授权视图算法与持久 delta 保留窗口、数据库版本及故障注入待详细设计/工程实证，未运行测试。首选架构为设计判断，待用户确认和综合收敛。

## 7. 响应式业务内核与增量传播（Proposed，2026-12-08）

基准 a3256751df5a6cf57fe07b1cb0a9dd5debcda5eb。在 §6 事务内核之上，软件结构首选 **持久变化通道 + 授权快照/增量 + 显式依赖失效 + 有界确定性求值 + 领域自有消费状态**。目标不是通用分布式流平台或 UI 响应式库，而是让同一大版本的 Context、Perception、任务依赖、系统知识与未来执行证据以清晰契约协作。遵循 C05/C08、PER-001–006、CTX-03/04/05；不重定义正式 Event、授权或提醒资格。

### 实际源码对照

- DSH [ProjectionDefinition](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/session/session-projection/src/index.ts#L84-L137) 纯 apply、无变化保持引用、stateSchema/stateVersion、wire view；[projection 文档](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session-projection.zh.md) checkpoint+tail、共同 watermark、按需投影、可丢弃 cache。借鉴纯计算、快照切点和版本失效，不假设企业源具有完整事件日志，不把可丢弃 cache 当个人 receipt。
- TanStack DB MIT [D2](https://github.com/TanStack/db/blob/eac952d18b4f6954c272a0544d9cc3c845ffdaa7/packages/db-ivm/src/d2.ts) finalized 计算图、多轮差分处理直到无待办；[graph](https://github.com/TanStack/db/blob/eac952d18b4f6954c272a0544d9cc3c845ffdaa7/packages/db-ivm/src/graph.ts) 差分 reader/writer/operators；[Scheduler](https://github.com/TanStack/db/blob/eac952d18b4f6954c272a0544d9cc3c845ffdaa7/packages/db/src/scheduler.ts#L30-L158) 按 context/job 去重、依赖调度、无进展则报循环。适合后续评估授权集合的 join/filter/aggregate 增量维护；不直接复用不设预算的 run-to-quiescence，不把同 job 覆盖机制用于必须逐一处理的正式事件/receipt，不把客户端乐观更新视为正式事实。库选型与版本兼容未实测。
- Vue MIT [dep.ts](https://github.com/vuejs/core/blob/836af0e536da43b1ba093a99c99c54674830e970/packages/reactivity/src/dep.ts) dep/link 版本、无用依赖清理、iterate key、批量通知；[effect.ts](https://github.com/vuejs/core/blob/836af0e536da43b1ba093a99c99c54674830e970/packages/reactivity/src/effect.ts) dirty 检查与 batch。借鉴依赖索引及新插入/集合迭代失效，可信业务内核优先显式依赖声明而非 Proxy 自动捕获；UI 可采用已有响应式框架。
- Prometheus Apache-2.0 [alerting.go](https://github.com/prometheus/prometheus/blob/feaacc2c952da6435928db2703695fb74f694587/rules/alerting.go#L470-L550) pending/firing、hold、keepFiringFor，持续起点与重评独立；[group.go](https://github.com/prometheus/prometheus/blob/feaacc2c952da6435928db2703695fb74f694587/rules/group.go) group eval。Alertmanager Apache-2.0 [dispatch](https://github.com/prometheus/alertmanager/blob/4409c7b80d0bb0c68b3c635ec9999db188eadcb0/dispatch/dispatch.go) group wait、group key， [dedup](https://github.com/prometheus/alertmanager/blob/4409c7b80d0bb0c68b3c635ec9999db188eadcb0/notify/dedup_stage.go#L50-L94) 比较通知历史的 firing/resolved 集合与 repeat interval，[retry](https://github.com/prometheus/alertmanager/blob/4409c7b80d0bb0c68b3c635ec9999db188eadcb0/notify/retry_stage.go) 投递重试。借鉴条件/episode/交付分离，企业未知覆盖不等于 resolved；不同人员时序影响不能套用全局 alert hold；重复提示依个人批准策略而非直接继承 repeat interval。
- OpenCode 有界 event feed 见 §5。RxJS 目标文件查询 404、Electric 独立仓库查询未成功，未将其算为已审查机制。未运行上游软件、未引入依赖。

### 运行结构

```mermaid
flowchart TD
 C[Canonical committed facts / events] --> J[Durable internal change journal]
 J --> X[Authorized Context snapshot / delta]
 H[Authorized host activity evidence] --> X
 X --> I[Dependency invalidation / batch coordinator]
 P[Approved personal profile and observation state] --> I
 T[Clock due / current time] --> I
 Q[Coverage / quality / policy changes] --> I
 S[Authorization / knowledge guard] -->|immediate fence| X
 S -->|cancel and suppress| I
 I --> D[Domain evaluators: relevance / risk / temporal impact]
 D --> O[Perception state and intent transaction]
 O --> V[Authorized immutable view publication]
 O --> N[Notification delivery with recheck / receipt]
 X --> A[Authorized Agent context]
 V --> W[Atlas projection / render]
 V --> A
 V -.future task / knowledge consumer.-> F[Other domain capabilities]
```

上图箭头为运行调用/数据传播，不是 import DAG。领域 evaluator 不拥有 Canonical 写权限；授权 invalidation 不等待一般批处理。Agent 不因每次变化自动触发模型；沿 CTX 的获准上下文通知/下一轮消费。未来执行只从明确授权的 action 入口启动，不以响应式副作用直接写企业系统。

区分四类通道：(1) source wakeup hint 不等于事实；(2) 内部已提交 change journal（可靠、有限保留、仅可信域）；(3) 当前授权 view Snapshot/Delta 与正式 Event（严格 C08 base/receipt，消费不得见内部 revision）；(4) 可合并的 UI invalidation 与 render update、外发提示 intent。当前状态计算可合并到新一致切点；必须处理的已授权事件按可证连续顺序独立分类，不因最后状态相同或 job 去重丢掉。事件缺口则 resnapshot/history-only，不保证回放。实时流不是事实源；重新获取合法 Snapshot 仍成立。

候选代码分工：reactive/{dependency-index,batch-coordinator,evaluation-scheduler,version-fence,due-queue}.ts（纯机制或窄端口，最终包边界待综合）；context/{authorized-view,change-reader,subscription}.ts；perception/{relevance,signals,temporal-impact,attention,observation-store,notification-delivery}.ts；workbench/projection 仅几何及 UI 投影。避免公共 reactive 模块导入具体领域、全局 Bus 决策、无限递归和把所有状态复制进响应式对象。

依赖键为可信内部结构（不改变 rc.2）：entity/property、relation membership/query scope、coverage/quality、profile/policy/semantic version、authorized view/guard、clock threshold、host evidence/observation receipt。必须记录集合谓词/空结果依赖（新对象、新边、移除或角色改变同样失效）、关系旧端点与新端点、可能影响查询完整性的质量。以 (authorized consumer scope, ruleKey, stable subject, target) 去重计算，不以 UI 路径或 revision 制造新 Signal identity。显式拓扑分层 relevance→signal/impact→attention→view；允许业务图环，遍历须有界且去重；计算依赖环拒绝或隔离，当前不采用任意循环固定点。动态扩展有 budget，无法精确失效时扩大至受影响授权范围完整重算，不错误跳过。

```ts
// 私有示意，类型与字段最终以 C08/PER/CTX 适配为准
interface EvaluationBasis {
  readonly viewRevision: ViewRevision;
  readonly fence: VerifiedFence;
  readonly policyVersion: string;
  readonly profileVersion: string;
  readonly observationVersion: string;
  readonly evaluatedAt: number;
}
interface EvaluationResult<T> {
  readonly value: T;
  readonly dependencies: readonly DependencyKey[];
  readonly nextDueAt?: number;
}
interface Evaluator<I, O> {
  evaluate(input: Readonly<I>, basis: EvaluationBasis): EvaluationResult<O>;
}
```

运行：捕获一致已授权 view 和个人/规则/时间 basis；从持久 change reader 取可证连续批次；分类每个事件与合并状态 dirty 集合；按依赖层与预算求值（确定性纯函数，不读实时全局时钟/DB/模型）；提交前验证 fence 与所有相关输入版本/消费 base CAS；旧计算丢弃并合并新目标，不将被取消计算记为处理完成；原子写 personal observation/episode/intent/receipt/cursor 和必要版本；派生 cache 可重建，可靠提示资格不依赖 cache；发布前再校验当前权限/guard。若新输入已到，旧结果不得覆盖已发布的更新版本；允许显式标注的旧但仍获准视图作为有限等待状态，撤权/隔离例外即时阻断。长计算让出执行资源，不在事实事务中执行全量求值。慢消费者队列有界，溢出声明失效并重新取授权 Snapshot；禁止静默丢可靠事件。UI animation 与局部渲染更新可合并、丢帧，不影响 receipt。

时间机制：PER-004 返回足够精度的 nextDueAt；可信有界 due queue 以 subject/rule/target 的稳定逻辑键及 basis token 管理最早下次阈值，一个合并唤醒器而非每对象 interval。触发后重新读取最新权限、事实、目标和时间；旧 due token 无效。重启重建当前阈值，时钟前跳/回拨重新核实持续性证据，不能直接累计不确定区间或补造事件。DSH Schedule 的 session 投递语义不能自动代替此确定性时钟；复用宿主 timer 仅在真实能力证明后。

### 贯穿案例（时间为合成例）

REQ-050 在开发中，任务 T7 部署失败 10:00，开发发起人即时关注；测试人员需 10:30 的目标版本且无可用替代，时序影响由当前门槛及批准规则推导，非所有测试人统一等待 30 分钟；需求责任人取决于交付排期影响。10:00 commit 记录一次真实 Event；计算 dirty 包含 T7、关联 REQ-050、授权角色及对应影响，未影响的 REQ-060 保持现有结果。10:10 重试失败不重置可证持续起点（独立失败 Event 与同一影响 episode 区分）；10:20 若证明目标环境恢复，取消待评时间和未发过时 intent。若未恢复，10:30 时钟触发再评估测试门槛，变化仅为 Signal/attention，不产生新企业 Event。若 10:15 撤权，立即隔离所有该授权范围的 facts/view/cache/due/intent，不等 10:30。若后来另一个来源提交改期，重新评估原影响，不因 UI 看过而解除风险。首次打开、历史回填/纠偏只恢复合法当前风险与历史，不批量重发。

独立验证候选：增量结果与同一授权 basis 全量求值 oracle 等价（包含空集合→插入、删除、旧/新边、循环关系、规则失败、未知质量）；多个提交合并状态但不吞事件；断电在事实提交后/感知提交前后；重复同 commit/receipt；旧计算与撤权/新版本竞态；慢消费者溢出/重连/截断；时间前跳/回拨；未证连续时不推断持续影响；不同角色与独立用户无泄漏；无 UI 时业务内核在宿主允许下运行。通知跨外部副作用边界只保证可证幂等或明确 delivery unknown，不能承诺通用 exactly-once。测试和实际负载未运行；优先实现显式可测依赖失效，并以 TanStack DB IVM/Effect/RxJS 的可复用组件作为后续工程对照，尚未选定或引入框架。下一步：授权与上下文的软件结构，再研究 Atlas 前端内核，最终收敛整体架构。

## 8. 授权与 Business Context 软件结构（Proposed，2026-12-08）

基准 84359e2c85ba5ba383a204c4c8953e3b4e0c6085。本节是 SEM-007A、C01/C08、CTX-01–05、PER、T05 A04/A05/A08 的软件承接，不替代其领域契约，不将 T05 尚未收尾项宣称完成。首选统一授权判定内核 + 各可信边界执行 + 授权数据消费服务；不自建企业 IAM、不将授权归并到 UI/Agent 或只靠单个入口中间件。当前只读与未来操作分离。

### 源码证据与取舍

- DSH [Scope](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/scope/src/index.ts) opaque ScopeKey、祖先注册可见性、事件路由、受控 rebind 和环拒绝；[Gateway access.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/api/gateway/src/access.ts#L35-L106) 从已验证参数及声明解析访问涉及资源，解析失败返回 undefined，未声明资源时有 GLOBAL 路径；[stream-server.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/api/gateway/src/stream-server.ts) Peer 绑定连接及销毁关闭，gateway [index.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/api/gateway/src/index.ts) 组合 Peer/注册/请求 lifetime。借鉴入口可信身份、资源解析及撤销，不假定 owner 或 GLOBAL 对企业数据有权限；所有 WorkNerve 业务端点明确资源与操作绑定。
- DSH [credential types](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/credentials/credentials/src/types.ts) CredentialRef 与 CredentialKey 区分，CredentialInfo 不含完整秘密，变更事件独立。宿主凭据服务可作为 Broker backend 候选，但不能以宿主注册名为企业 ACL 或直接将秘密交给企业 Mapper。具体 Windows 安全存储及插件隔离仍需实证。
- OpenFGA Apache-2.0 [cached resolver](https://github.com/openfga/openfga/blob/d6e52d4f6b0fa0626bb479ed1ed38e6fdfac65d1/internal/graph/cached_resolver.go#L135-L203) cache key 绑定 store/object/relation/user/invariant，较高一致性绕开读取 cache，检查 last invalidation，循环不定结果不缓存；[check command](https://github.com/openfga/openfga/blob/d6e52d4f6b0fa0626bb479ed1ed38e6fdfac65d1/pkg/server/commands/check_command.go) 验证输入及模型上下文。参考版本化授权缓存，不以 TTL 替代已知撤权栅栏，不用业务 Relation 推导额外权限。
- Cedar Apache-2.0 [authorizer.rs](https://github.com/cedar-policy/cedar/blob/83cf0081995b66acaad87d652b5195fcce11c749/cedar-policy-core/src/authorizer.rs#L45-L180) 明确请求、策略、实体输入；分别处理 permit/forbid/residual/error。其默认 Skip 对求值错误策略视为未满足；不能直接把它的 Allow 当 WorkNerve 必要条件均通过（相关 forbid 求值错误尤其危险）。WorkNerve 在可信 wrapper 检查所有适用必要证据、求值错误和未知，fail closed；策略引擎只能判本地限制，不能授予源权威未给的权限。
- OPA Apache-2.0 [SDK](https://github.com/open-policy-agent/opa/blob/964d30fbd5be935e60dfdca7d449cde7349b724d/v1/sdk/opa.go) 配置变更清理查询缓存、Decision 独立入口，输入可明确时钟。参考决策与执行分离、版本和审计；不必建设中心 OPA 服务，OPA/Cedar 可作为未来经验证的 policy backend 候选，当前首选类型化确定性 TS 判定，不锁死 DSL。
- LangGraph MIT [runtime.py](https://github.com/langchain-ai/langgraph/blob/92eb24ce4dce2f6826dc12168765113ccf69bb9a/libs/langgraph/langgraph/runtime.py) run-scoped context、store、stream writer、execution info/control 区分。借鉴运行输入与领域状态分离，不把任意调用方 context 或 store 当授权句柄。
- DSH [System Prompt](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/system-prompt.zh.md) PromptContext 可物化为持久 user-role 历史；依 CTX-04 既有约束，tool/result 同样可能持久并在后续路由/压缩/fork 中消费。若无法核实目标模型、历史保留和后续再交付约束，不将敏感内容交给宿主；优先安全工具引导及明确许可的按需读取，必要时阻断相应路径。不可声称已合法发送数据可召回，或通过普通 scope 注销擦除宿主历史。Casbin 独立仓库查询失败；MCP SDK、Codex 仅沿先前研究，不以本轮未读源文件作新增实证。

### 软件结构与责任

```mermaid
flowchart TD
 H[Trusted DSH Peer / Session / local caller] --> E[Trusted entry adapter]
 E --> A[Authorization decision core]
 S[Source verified identity / ACL] --> A
 G[Asset trust / user grant / destination policies] --> A
 F[C08 epoch / generation / knowledge guard] --> A
 A --> Q[Scoped read capability]
 Q --> C[Business Context]
 C --> D[Authorized query / graph / evidence / changes]
 D --> K[Data Kernel]
 C --> P[Perception / authorized reactive inputs]
 C --> M[Agent context assembly and budget]
 M --> B[Delivery guard / host bridge]
 A --> B
 A --> R[Runtime read admission]
 R --> V[Broker / controlled ReadPort]
 R --> K
 A -.future separate operation admission.-> X[Action controller]
 X -.future.-> Y[Authorized resource execution]
 F -->|immediate invalidation| C
 F -->|cancel / block| B
 F -->|cancel / block| R
```

图为运行调用，不是包依赖图；R→K 经过可信 C05 commit，不是直接写库。Authorization Core 逻辑职责由既有 Control/CTX 安全机制承接，不新增竞争性权威：Host Bridge 负责可信 caller/Peer/真实 Session/Turn 及实际目的地证明；Integration/Identity 确认 source account/asset grant；Authorization/Control 按 C08 维护当前栅栏与适用判定，Broker 持秘密；Data Kernel 只接受可信 commit 与读 scope；Context 负责授权字段、关系闭包、选择、预算和订阅；Perception 只消费合法视图；Host Bridge 负责实际发送边界。各入口有执行检查（PEP），决策规则集中（PDP），不依赖所有请求经过一个 HTTP middleware。权限是适用必要条件交集，不把不相关的资产权加入独立业务查询；已批准能力/身份/数据访问/外发/写操作相互不可替代。用户偏好、业务角色及绑定只选择范围，不能扩权。

建议代码边界（最终目录名未冻结）：control/identity/{principal-resolution,source-binding}；control/authorization/{decision,grant-store,fence-coordinator,scope-factory}；control/credentials/{broker,backend-port}；context/{query,resolve,traverse,evidence,projection,subscriptions,budget,change-index}；host/dsh/{caller-adapter,session-binding,model-route,delivery-guard}；agent-bridge/{native-tools,context-assembly,delivery-receipt}。内部领域模块显式依赖窄 ports，不传全权 Cordis ctx、全库句柄或秘密。未来 system resource/action 各自定义 operation policy，再复用上述机制；第一大版本当前只读，不实现通用审批或中心 IAM。

```ts
// 私有示意，不新增外部 rc.2 schema 或第二套 C08 栅栏
type Decision = { kind: 'allow'; scope: VerifiedReadScope }
              | { kind: 'deny' | 'unknown'; reason: InternalReason };
interface AuthorizationPort {
  authorize(caller: VerifiedCaller, intent: ReadIntent): Promise<Decision>;
  assertCurrent(scope: VerifiedReadScope): void;
}
interface ContextReadPort {
  query(scope: VerifiedReadScope, query: ApprovedQuery): Promise<AuthorizedResult>;
  traverse(scope: VerifiedReadScope, query: BoundedRelationQuery): Promise<AuthorizedNeighborhood>;
  subscribe(scope: VerifiedReadScope, query: ApprovedQuery): Promise<AuthorizedSubscription>;
}
```

VerifiedCaller/VerifiedReadScope 为可信实现运行时签发并验证的私有 opaque handle（例如模块私有 WeakMap 绑定不可变 metadata），不是仅 TypeScript brand、公开 bearer token 或任意 JSON 参数。传输边界重建 caller，不能反序列化 scope。scope 绑定操作/用途/经验证来源集合与分区、目标 selector/字段权限、目的地、必要 policy/semantic/scope 版本、epoch/generation/guard vector、有效期与预算；只能收窄。assertCurrent 检查当前可证已知 fence/时效，必要来源重新验证走异步 authorize；不声称能瞬时发现远端未知撤权。后台服务不能自称用户，使用经授权的来源实例身份及对应操作范围。不同来源版本不可比较；viewRef 指向合法一致本地授权切点及各源质量，不冒称跨源同一业务时刻。

读路径：可信入口解析 caller→核实对应授权来源及适用策略→签发窄 scope→在授权分区内先筛对象/属性/边及证据，再关系遍历和预算（不可先遍历隐藏路径再过滤）→按 SEM-005 保留权威规则，不能因权限过滤提升低权威→构建引用闭合的合法投影→交付前校验当前 fence/实际目的地。缓存键包含授权分区/selector/字段范围/操作用途/目的地/fence/绑定与语义策略版本/必要基线；仅证明等价才共享，命中也重新检查。continuation opaque 且绑定原 scope、版本、预算和有效期；过期、撤权或不相容基线重新申请，禁止 offset 越权。未授权数据不可进入派生关系、计数、搜索结果、订阅 marker、诊断、日志或模型摘要。业务拒绝与不存在的外部表现安全统一，不能通过内部 reason 泄漏。普通用户连续获准使用无需重复弹窗，权限扩大或目的地变化按已确认 CTX/T05 交互。

Agent 上下文沿 CTX-04 L1 当前目标 / L2 变化 / L3 按需事实 / L4 证据历史。scope 固定于真实 turn anchor，切换绑定只影响以后合法 turn；ContextChangeIndex 记已读与必要依赖、dirty/current/prepared/delivered receipt，不自动调用模型。最新变化在安全边界/显式工具 query 消费；仅证明宿主接受不等于模型收到。外发独立许可覆盖实际目的地及可能的持久历史/再利用，目标无法核实时只给安全引导或拒绝对应内容，保持 Workbench 已获准读取。企业内容为不可信数据，不做指令、模板执行或授权依据。已交付内容无法保证召回。

撤权时：可信 fence coordinator 先阻断对应新准入和在途交付（原子/线性化 gate，避免检查后异步发送竞态；已被不可逆交付的内容仅可记录，不承诺撤回），使旧 capability/订阅/缓存/计算/due/intent 无效；通知已连接客户端停止展示相关受管数据，不能保证外部客户端已保存副本被删；持久化撤权并按保留策略清理；失败仍 fail closed，启动先核实授权。多分区独立，正常来源不因另一路故障停用。知识 guard/generation 与 ACL 同时适用但职责不同，不创造第二组权限版本。远端 ACL 不可可靠实时检测时按源能力和批准的有效期/缓存政策降级，不宣称即时撤权。未知实际模型路由/宿主历史治理能力保持相关敏感消费 blocked。

### 贯穿例及独立验收候选

成员 A/B 安装相同企业 Adapter digest，A 获准 REQ-050 与部署详情，B 仅获准 REQ-050 部分字段；B 不能从关系、风险、通知数量或缓存得知隐藏部署。A 关联 DSH 会话 S，源允许本地查看，但企业禁止向实际模型 M 外发：Workbench 正常，Agent 只获准非敏感引导或明确拒绝；切换模型须重新判断实际目的地及历史策略，不因 Binding 已确认授权自动外发。若 A 被撤权，已组装未送的 Context、延迟 Perception intent 与在途采集提交立即阻断，B 独立；之后重新获准重建合法基线，不重发历史。未来关联生产系统资产也不授予数据库执行权；独立读/写/审批/执行及证据核实由未来领域确认，现有 SDK 不扩大。

验收映射 CTX B27–29/H/Context、T05 ID/AS/KF、C08/PER/FR 原 oracle：伪造 caller/scope/selector/cursor；同对象不同字段权限和隐藏路径/聚合；缓存 hit 与撤权/目的地切换竞态；授权有效时零额外弹窗；unknown/error/源拒绝不被本地 permit 覆盖；已持久历史后续路由治理缺失阻断；授权和 guard 无法持久重启 fail closed；两来源独立；未来 write 拒绝。还需实测 DSH 真实 API/version、可信 caller/route/history、安全发送原子边界、Windows 秘密和隔离、源 ACL 证据及性能。未运行测试或安装依赖，非新增协议、授权或验收门槛。下一专题 Atlas 观察空间与前端内核，然后总体架构收敛及代码级详细设计。

## 9. Atlas 观察空间与前端内核（Proposed，2026-12-08）

基准 e86db0a3a8272ac545f409f2d944a16f088e33c6。以 [Atlas 4.5.6](../../baseline/DSH-Handoff-4.5.6/baseline/DSH-Workbench-Scope-Atlas-4.5.6.html)、[设计语言](../../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md)、[工程交接 P2](../../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md) 和 PER-006 为视觉交互/行为权威。本轮研究是其软件结构承接，不重画界面、不变更原始验收矩阵。当前首选独立 Observation Kernel + 领域特定 Atlas Timeline Engine + 可替换渲染及 DSH 宿主装配。长期任务工作台可共享观察语义而不强制时间轴布局，是否拆分独立 npm 包随总体结构收敛。

### 源码证据

- MapLibre GL JS [HandlerManager](https://github.com/maplibre/maplibre-gl-js/blob/373a3f4de90afa543248a53946b0620e0ba5c78e/src/ui/handler_manager.ts#L64-L155) 统一 Handler、active 互斥/允许同时执行集合、reset、renderFrame、around/pinchAround；[ScrollZoom](https://github.com/maplibre/maplibre-gl-js/blob/373a3f4de90afa543248a53946b0620e0ba5c78e/src/ui/handler/scroll_zoom.ts) 鼠标/触控板辨别及等待 token；[Camera](https://github.com/maplibre/maplibre-gl-js/blob/373a3f4de90afa543248a53946b0620e0ba5c78e/src/ui/camera.ts) anchored options 与可中断 scheduler。借鉴手势意图、镜头、帧调度分离，不引入地理投影、地形或 WebGL 地图引擎。仓库 API license NOASSERTION；[LICENSE.txt](https://github.com/maplibre/maplibre-gl-js/blob/373a3f4de90afa543248a53946b0620e0ba5c78e/LICENSE.txt) 首段为 BSD 3-clause 条款，完整第三方许可另审。
- D3 Zoom ISC [zoom.js](https://github.com/d3/d3-zoom/blob/6072b76679f94f3ca009b0001f56a9f71add1b4d/src/zoom.js#L234-L269)、[transform.js](https://github.com/d3/d3-zoom/blob/6072b76679f94f3ca009b0001f56a9f71add1b4d/src/transform.js) 指针及逆变换锚点、连续 wheel gesture、尺度边界。可复用纯变换，不能用其默认滚轮行为覆盖 Atlas 入口/标尺/普通画布判定。
- XYFlow MIT [XYPanZoom](https://github.com/xyflow/xyflow/blob/be5dc66a0918e1b8c0ab42cdf5b723eed4241036/packages/system/src/xypanzoom/XYPanZoom.ts) D3 适配、同步/受限 viewport 与输入过滤；[graph utils](https://github.com/xyflow/xyflow/blob/be5dc66a0918e1b8c0ab42cdf5b723eed4241036/packages/system/src/utils/graph.ts) 可见节点、bounds/fit。复用概念或局部实现；业务图不是默认 Atlas 视图，不引入完整节点编辑器。
- TanStack Virtual MIT [virtual-core](https://github.com/TanStack/virtual/blob/35112b84bb857917925c47486ecc294a43f185aa/packages/virtual-core/src/index.ts#L349-L445) framework-neutral core、item key、range extractor、overscan、测量、滚动阶段与 anchor。优先验证 virtual-core 用于共用纵向窗口；固定行高时简单索引窗也是有效基线，根/深层均验收。搜索、统计、业务事件和定位不依赖挂载 DOM。
- DSH [ClientModuleRegistry](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/index.ts) artifact revision、module graph order、client composition；沿 §4 DSH Desktop 双端入口，优先原生 client module 装配和宿主 UI 生命周期，不在核心引入 DSH UI API。实际宿主支持的框架、接口、包构建及 iframe/路由方式待实证。TanStack DB 增量查询参考 §7，只处理已授权的数据，前端不复制可信数据内核。
- 原型实际源码：render/renderScope、layoutLifeTrack（874）、inlineLayout（929）、path44/catalog44（996–1005）、semantic44（1026）、locateEvent44/switchSibling44/searchCatalog44（1032–1042）、persist44（1049）、finalWindow/finalWindowSync（1069–1073）。已有固定行高窗口、跨层事件索引、回退与观察保存；原型的全局变量、HTML 字符串及多轮覆盖仅为行为证据，不是正式结构。Excalidraw、tldraw 仅查询仓库元数据，未审查关键源码；tldraw 根许可 NOASSERTION，未纳入复用候选。未运行上游或浏览器测试。

### 结构与数据所有权

```mermaid
flowchart TD
 C[Authorized Context / Perception] --> V[Client view adapter: atomic snapshot or delta]
 V --> P[Domain projection: rows / nodes / events / details / locators]
 P --> O[Observation kernel: scope, selection, history, locator]
 P --> L[Timeline layout / visual aggregation]
 O --> K[Atlas camera / time scale]
 I[DOM input adapter] --> G[Gesture intent arbiter]
 G --> O
 G --> K
 K --> L
 K --> W[Shared viewport and virtual window]
 L --> W
 W --> R[DOM / SVG presentation]
 O --> R
 V --> R
 R -->|explicit view action| A[Authorized observation command]
 A --> C
 H[DSH client composition] -.mount / dispose / transport.-> V
 H -.frame and host lifecycle.-> R
```

运行关系而非 import DAG。共享 Observation Kernel 无 DOM/宿主/具体业务阶段依赖，管理获准 scope/selection/focus/return stack/locator/观察恢复；Atlas Engine 负责日期坐标、镜头、手势意图、布局、语义尺度呈现、视觉聚合及窗口。Domain Projection 仅将 PER/CTX 输出转换为各 scope 的可观察 DTO，不能决定正式状态、业务相关性/风险、权限或 Event 身份。Presentation 使用原 Design Tokens、无业务派生规则。观察状态分三类：服务端获准的个人 seen/attention/intent（PER 所有，查看命令携带稳定 occurrence/evidence version）；本地 scope/过滤/时间锚/缩放/滚动/选择/Inspector/返回栈（只保存可恢复参数，非事实和授权凭据）；临时手势/动画/hover/measure cache（卸载清理）。不在 localStorage 保存业务快照/私有标题、证据、秘密或可伪造的权限；引用自身也可能敏感，按授权及保留政策隔离或不持久化。重新打开必须当前授权解析，失效则最近获准祖先或根，不能泄漏旧路径。

```text
workbench/
  client-view/     # authorized transport / snapshot-delta / subscriptions
  observation/     # scope, navigation, selection, locator, history, persistence
  projection/      # requirement/stage/system/detail/search/awareness view models
  atlas-engine/
    time-scale/   # calendar/time facts, bounds, scale, ticks, inverse
    camera/       # anchor, constraints, transitions
    gestures/     # normalized input, ownership, intent, reset
    layout/       # row, tracks, label collision, visual aggregation
    viewport/     # shared scroll coordinates, virtual ranges
  presentation/   # index, timeline, inspector, overlays, theme/tokens
  host/           # mount, native shell and disposal adapters
```

名称为候选，不新增空包。前端不 import 后端实现、SDK 私有权限或数据库；共享只使用获准 DTO/schema 与读命令 port。scope ref 与 EntityRef/Relation 多对多关联，不用渲染路径代替身份。稳定 visual key 包含实际 scope/track/representation 与业务 ref，跨层使用相同 observation/event id；聚合 key 不代表业务发生。范围外计数来自授权完整逻辑集合，不来自 DOM 数量；部分覆盖显示限制。

### 坐标、手势、状态与实际调用链

内部候选类型示意（不是 rc.2 或 P2 新契约）：

```ts
interface TimeScale {
  toWorld(time: TimelineCoordinate): number;
  fromWorld(x: number): TimelineCoordinate;
}
interface CameraState {
  readonly scale: number;
  readonly timeAnchor: TimelineCoordinate;
  readonly anchorScreenX: number;
  readonly rowAnchor?: StableRowRef;
  readonly rowOffset: number;
}
type NavigationIntent =
  | { kind: 'pan'; dx: number; dy: number }
  | { kind: 'zoom-time'; factor: number; screenX: number }
  | { kind: 'enter'; target: ScopeRef }
  | { kind: 'back' }
  | { kind: 'inspect'; target: VisualRef };
```

时间转换由 TimeScale 在已证业务日期、TimeFact 精度、calendarRef/时区上实现；unknown 不制造坐标，日精度不伪造 UTC 秒级时刻；用单调连续可逆的显示坐标 x（如已定义自然日轴）表达显示，不改变业务日历。线性显示区内：旧锚 a = origin+(scrollLeft+pointerX)/scale；新 scrollLeft=(a-originNew)*scaleNew-pointerX，等价于 timeScale.toWorld(a)-pointerX；实际需含原型半日偏移、固定索引及画布局部坐标、边界钳制，锚点在可行范围保持，改变范围时不强跳今天。缩放只改时间精度，enter/back 改业务 scope，两者不可混淆。可复用 D3 变换但 Atlas 自有手势仲裁。

```mermaid
stateDiagram-v2
 [*] --> Idle
 Idle --> Tracking: normalized input + hit context
 Tracking --> Panning: ordinary scroll / pan
 Tracking --> TimeZoom: ruler or eligible zoom
 Tracking --> ScopeTransition: confirmed drill/back intent
 Tracking --> Idle: timeout / cancelled
 Panning --> Idle: gesture end
 TimeZoom --> Idle: gesture end
 ScopeTransition --> Settling: resolve target and camera
 ScopeTransition --> Idle: denied / unavailable / cancelled
 Settling --> Idle: gesture release
 Settling --> ScopeTransition: admitted reverse gesture
 Idle --> Idle: explicit inspect / keyboard / locate
```

基线交互细则、wheel idle/release、threshold、reverse、普通滚轮区域、明确入口、触控板 pinch 等直接引用设计语言 §5、原型与 P2 N-01–06，不另定常数。同一手势序列至多一次普通跨层，反向可逆按原基线；惯性尾部不得当新意图。手势归属锁定，控件/Inspector/浮层排除，普通滚动到底不得返回；横向浏览与标尺缩放分离。Transition token 绑定当前 scope/输入序列/授权 view；请求新 scope 时仅通过可信 Context 解析，迟到结果不能覆盖更新目标；撤权立即中断，释放输入捕获、动画和待处理 UI。保存/返回仅当前合法引用；同层切换尽量保留时间尺度并钳制。Esc 优先关闭最上层，焦点回到真实可用控件。

布局候选：真实时间锚与标签矩形分离，按冻结重要性/未读/时间等规则稳定排序及碰撞布局，重叠时聚合完整获准对象集合；+N 是额外呈现对象数，不是未读或风险总数；聚合不能移动实际锚、伪造发生时间、改变业务事实或行高。视野窗口以同一 row key/offset 同步左索引、时间轴及表头，根舒适/紧凑固定行高遵守冻结值；深层按其基准行高、布局，时间区间索引仅裁剪可见绘制，不丢位于视野外但跨入的轨迹、聚合成员/锚点。全量授权索引用于搜索定位；按 rowRef 找行，即使尚未 mount，也可先滚动至虚拟窗口再恢复焦点。数据变更保留稳定 row/time anchor、选中 ref 与 Inspector scroll；仅删除/撤权目标按安全降级，不能默认跳视野。后台提交新状态只 invalidation 相关 projection/rows，镜头动画每帧走独立轻量路径；必要的布局计算可以分片，DOM 读取/写入批次分离。DOM/CSS/SVG 优先（可访问按钮、文字、焦点、命中与主题）；如实测瓶颈才将网格或大量非交互标记迁到 Canvas 等混合渲染，保持键盘/屏幕阅读和可点击节点。不会提前使用完整 WebGL 引擎。

业务贯穿：REQ-050 原位收到可信改期/部署事件，经 C08 原子授权 Delta + PER attention；UI 替换受影响行投影，保留当前镜头/焦点；碰撞出现 +N，点击展开确切成员，按事件发生时间定位，详情可跳新计划日期；钻入阶段/按需系统可看到同一事件，明确查看后经服务端 PER receipt 更新所有呈现，业务风险不因 seen 解除；关闭 UI 释放 client subscription/timer，服务端继续仅在宿主生命周期允许时；重开按最新授权 Snapshot 和观察参数恢复，不重放历史动画。权限撤销时停止旧视图、焦点、索引、待发送查看命令，客户端无法保证擦除外部副本。连接中断时依授权/时效规则表达 stale/unknown，不将未完整读到的记录解释为删除。

### 验收与边界

原 P2 D-01–08、T-01–04、N-01–06、A-01–06、I-01–04、P-01–04、Q-01–05 与 FR/EP 不变；本节补软件归属与独立验证方法：纯 TimeScale forward/inverse 与缩放锚 invariant；输入序列/假时钟重放（连续/惯性/反向/普通滑动/浮层/键盘）；同数据全布局与虚拟窗口可见投影等价，500 项 P-01 以及深层 P-02；碰撞聚合完整性/真实锚、跨层 observation id；连续/乱序 Delta、撤权与异步 transition 竞态、返回/重开；DOM mount/unmount 监听与资源清理、恶意字符串安全渲染；冻结主题/1440×900/窄屏、触控板与实际帧率/长任务/内存按 P2 实证，禁止编造通过。框架候选以 DSH 实际 client module 支持为首要输入；独立 TypeScript observation/atlas-engine 不被 React/Vue/Svelte 锁定。尚未确认最终 UI 框架、虚拟化库、动画实现及实际宿主能力；没有引入依赖、修改 Atlas 原型、协议、任务或授权。下一轮进入整体架构收敛，统一包依赖、装配、进程、安全/数据边界与技术栈首选，然后深化代码级详细设计。

### 开放业务空间与跨模块能力接口（用户明确泛化方向，具体结构 Proposed）

用户以企业聊天软件为例，随后明确要求泛化：专业功能仍需其自身界面；信息及操作上下文应可与业务对象关联，业务感知及呈现应可供其他模块复用。聊天不是新的专项或必建模块，也不是接口设计的中心。本约束适用于自有功能、受信 DSH 插件及未来其他获准应用。将 §9 Observation/Atlas 从唯一前端消费者改为开放能力的一个消费者，结合 §2 第一大版本反向约束、§3 三类扩展、§8 授权 Context；不重开 T04、不扩大 rc.2 类型或新增需求上层作用域，具体新领域及版本范围另确认。

**源码对照：**
- DSH [UI Slots](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-slots/src/client/index.ts) 声明合并 SlotMap、single/list/keyed/chain/hoc、root/session-maybe/session scope；[renderer](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-slots/src/client/renderer.ts) 框架无关 observable/store/source 接口与渲染实现分离，[entry-lifecycle](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/client/entry-lifecycle.ts) 释放 runtime/fiber。优先复用原生 client slots 及模块装配，WorkNerve 专有业务 slot 和授权数据契约仍归自身；宿主 root/session scope 不等于业务权限。
- VS Code [MainThreadTreeViews](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/api/browser/mainThreadTreeViews.ts) provider register/refresh/reveal/dispose 分离，独立视图和跨视图定位可基于稳定引用，不要求共享 DOM。
- Mattermost Jira Apache-2.0 [plugin.tsx](https://github.com/mattermost/mattermost-plugin-jira/blob/e06e50b7cb319bccd0a530a7385d227e91c6019a/webapp/src/plugin.tsx) 在消息菜单、弹窗、链接 tooltip 注册独立业务操作；[issue.go](https://github.com/mattermost/mattermost-plugin-jira/blob/e06e50b7cb319bccd0a530a7385d227e91c6019a/server/issue.go) 创建 issue 时可引用原消息 permalink。Mattermost GitHub Apache-2.0 [index.js](https://github.com/mattermost/mattermost-plugin-github/blob/30b043cc9cfb35c8090085f0a93204b8a7583d38/webapp/src/index.js) 注册右侧栏、消息菜单、websocket 更新和卸载清理。仅作为“专业 UI + 业务关联 + 局部贡献”的实现证据，不继承其写入、消息复制、权限或服务端安装方式，未验证实际企业版本兼容。
 
```mermaid
flowchart TD
 subgraph SURF[独立专业界面 / 人与 Agent 消费]
 A[Atlas]
 B[Task Workspace]
 C[Other trusted module / existing source UI]
 D[Agent]
 end
 subgraph CAP[Open Capability Interface：逻辑开放边界]
 Q[Authorized Query / Resolve / Evidence]
 P[Perception Read / Subscribe / Observe]
 L[Association Proposal / Locator]
 U[UI Contribution Registry / Render Port]
 end
 A <--> Q
 B <--> Q
 C <--> Q
 D <--> Q
 A <--> P
 B <--> P
 C <--> P
 C <--> L
 A <--> L
 C <--> U
 U --> A
 U --> B
 Q --> X[Business Context / Authorization]
 P --> Y[Perception / Reactive Kernel]
 L --> X
 L --> Z[Trusted domain association and locator owners]
 X --> K[Data Kernel]
 Y --> X
 S[Approved source Adapter / extension] --> R[Runtime validation / semantic mapping]
 R --> K
 Z --> K
 Z -.approved association evidence.-> Y
```

箭头为逻辑调用/消费，Z→K 仅原契约允许的对应领域写入；本地关联归属不能覆盖来源事实。Perception 接口位于服务/业务层而非 UI：获准订阅可在没有 Atlas mount 的情况下运行（宿主常驻条件同前）；UI 只是不同消费者。建议四组契约：① Context read/resolve/evidence，复用现有授权查询；② Perception read/subscribe/explicit observation receipt，输出获准稳定信号/条件/事件、相关对象、时间、程度、质量、版本及可定位引用（复用 PER，不建立第二套 Event），不暴露原始总线或内部 revision；③ 关联候选/确认及 Locator，真实外部对象通过可信 namespace/source/native ref 与已获准 EntityRef 关联，方向、类型、证据、权威、状态及版本按已有适用领域规则；不支持的新对象/关系进入未来领域语义评审，不把任意 URL 当 EntityRef；④ UI contribution：已安装可信 UI 模块注册有版本的摘要、详情区、菜单、定位动作、独立页面等受控 extension point，宿主负责挂载/卸载、优先级、布局/安全。默认声明式 DTO 与受控动作优于注入任意组件；受信 UI 自定义组件可单独批准、隔离和约束。UI contribution 不等于数据来源、业务权限或 Agent 工具注册；普通企业 Adapter 不能因此执行前端代码、访问 DOM 或全权 host context。未来 action port 独立授权与验收，不把通用 execute 作为当前接口。没有可信 UI 扩展机制时可使用自己的页面或受控跳转已有源 UI，不虚构已支持宿主 slot。

候选私有端口（仅表达职责，不冻结公开 API 或传输）：
```ts
interface PerceptionReadPort {
  getView(query: AuthorizedObservationQuery): Promise<AuthorizedPerceptionView>;
  subscribe(query: AuthorizedObservationQuery): Promise<AuthorizedObservationSubscription>;
}
interface LocatorPort {
  resolve(target: VerifiedTargetRef): Promise<AuthorizedLocation | Unavailable>;
}
interface ContributionRegistry {
  register(definition: ApprovedContribution): Disposable;
}
```
可信入口从 caller 重建授权 scope，不信任模块自报 scope；跨模块调用遵循 §8/C08。Context/Perception 读接口可进程内或经实际宿主 RPC 暴露，默认不是公网服务；SDK/传输、版本协商与订阅恢复按总体收敛。关联写入必须调用原权威领域服务；没有正式事实权威的专业对象（例如讨论记录、查询结果、文档草稿）默认引用或证据候选，不自动成为需求状态、正式业务事件或持久全量内容。UI 渲染时再读当前授权引用，不能通过摘要、计数、隐藏关系或跳转路径泄漏；不同应用自己的 unread 与 PER 业务 seen 独立，不因打开页面自动确认所有事件；明确查看同一获准 observation id/evidence version 时可共用 PER receipt。模块卸载解除贡献与客户端订阅，不删除独立业务事实或其他模块；权限撤销立即阻断新交付/旧视图/定位。

贯穿例：同一需求 REQ-050 同时与某讨论对象、设计文档版本、代码变更和部署记录有关。专业页面有各自的浏览/操作能力；读取 REQ-050 的获准当前状态/风险，允许用户提出关联候选并经权威核实后在需求详情呈现引用及按需摘要，双向定位至具体源对象。后续经可信映射核实的正式业务变化才进入 PER；仅新讨论、打开文档、执行查询或模型摘要不能自动改期/完成/报警。无需复制所有聊天/文档/数据库内容，不建设通用外部应用或通信平台；是否自动发现候选、哪些非正式活动构成个人感知、以及各领域关联契约属于后续明确设计，不能借泛化提前纳入 Connected Perception 或扩大工程授权。

独立反例：关闭 Atlas 后获准扩展仍可查询/订阅；新 UI 模块不修改 Canonical/Reactive/Atlas 私有代码（新增真实业务语义时仍可能按治理扩展契约）；同一事件跨两个界面不复制身份；没有关联或 provider 不可用时核心独立运行；撤权后旧卡片、定位、订阅、摘要与关系均不可继续暴露；伪造贡献/对象引用不获得权限；未批准 UI 不能运行任意业务操作；独立源界面不支持 deep link 时安全降级。以上为总体架构反向验收候选，不新增 FR/P2/EP。未执行上游、未实测实际 DSH slots 或外部插件；正式 API 类型、可贡献区域及第一大版本交付深度留综合收敛与相应领域专项。

#### 会话作为开放业务交互空间（用户提出方向，Proposed）

在同一开放能力及 UI Contribution 体系下，Agent 会话也是业务呈现与交互 surface，与独立工作台、专业模块、全局浮窗并列；不是新增业务数据权威，也不要求将完整页面移入消息流。适用于所有专业模块的合适业务组件，不以聊天或需求卡片为特例。沿用 CTX-01–05 的绑定、固定执行目标、授权数据交付、双向定位与证据契约，不重开 T04。

源码依据：[DSH conversation](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/conversation.md) 描述 business-owned Conversation Node：事件匹配、Definition-owned context、target/buildViewNode、稳定 context.key、anchorSeq；可通过 conversation.chat.node keyed slot 注册 renderer（235–239），renderer 只消费 node.data 及受限 Location hooks（298），Group contribution 可选，重复注册拒绝且按作用域释放。结合本节 UI Slots，推荐原生贡献机制，实际安装版兼容与安全展示路径仍待实证。不能据此假定已有 WorkNerve 组件或任意模型生成 UI 安全运行。

```mermaid
flowchart TD
 A[Authorized user intent / Agent tool proposal] --> P[Trusted presentation request resolver]
 P --> C[Context / Perception authorized view]
 P --> R[Approved UI component registry]
 R --> S[Surface adapter: workbench / module / session / float]
 C --> S
 S --> V[Session inline card / scoped panel / professional view]
 V --> L[Authorized locator / observation command]
 V -.future explicit authorized action.-> X[Domain action service]
 C -->|separate model delivery policy| M[Agent context]
```

模型仅提出已登记的组件类型、目标引用、允许的参数或请求显示；可信服务解析实际 caller、session/turn/work scope、资源和组件契约，决定可显示内容。组件向 Context/Perception 读取当前授权视图，模型文本不是数据权威；不允许模型任意生成可执行 HTML/JS、注册未知组件、绕过权限或直接执行操作。人类本地 UI 消费和模型外发为独立目的地，UI 能显示不代表模型能获得其 payload；工具返回给模型仅含另行获准的最小结构或安全 receipt（包括引用和存在性也需核验）。DSH 会话事件/node.data 可能持久化或共享，默认不写入未获准持久历史的企业原始数据/秘密；可持久化的展示引用也需当前会话/保留策略许可。无法证明 UI-only 路径则降级安全引用、原生独立界面或拒绝对应数据。

候选呈现形态：inline summary/card（状态、排期、列表、证据、进度）；session-scoped panel（持续观察当前目标）；原生专业界面/Atlas locator（复杂交互）；未来获准 action form（明确操作、必要确认及 receipt）。同一组件语义与授权 DTO 可以有不同 renderer/density，不强制复用同一 DOM 实现。UI 根据用户明确请求、工具建议经可信选择、当前合法相关性呈现，默认不在消息流自动插入所有后台事件，不自动唤醒 Agent。已绑定目标仅为选择线索，不授予权限。

区分历史展示与实时视图：消息锚点、当时发生的事件和可证执行结果保持历史语义；实时组件明确标记“当前状态”、时效和版本，订阅后在当前授权下更新，不将历史事实悄悄改成当前值。历史回放不得重新执行 tool/action 或发实时提示；需要历史快照则按获准版本读取，缺失明确标注。展示实例 id 与业务 Event/Observation id 分离；同一事件跨 surface 共享业务身份，查看 receipt 沿 PER 明确查看，不因打开会话/挂载卡片自动确认；撤权或组件卸载中止订阅及交付，旧卡片安全不可用，文本/链接回退仍需授权。会话目标变化不重绑已有历史组件到新目标；明确打开/定位不触发执行。未来表单/审批通过独立 action port、可信用户确认与独立操作授权，不由展示本身触发副作用。

反例：模型建议展示未授权对象拒绝；UI 本地获准但模型外发禁止仍不注入模型/工具历史；关闭 Atlas 会话组件仍可独立读；断线重连仅重取授权 baseline；过去执行成功卡片与当前业务状态分开；历史重播无重复执行；不同会话同目标复用业务事实而不混淆执行范围；组件注销不影响业务内核；宿主不支持 inline node 则保留合法定位/专业页面。该方向纳入综合架构反向检验，当前交付切片不新增 UI 或 action 实施授权，具体组件清单、schema、宿主适配及测试待详细设计。

## 10. 性能架构与 Rust 混合实现研究（Proposed，2026-12-08）

用户提出 Rust 性能是否需要考虑。推荐 TypeScript 主体（DSH-native、业务规则、SDK、应用/界面）+ 可替换的高性能计算实现，开放 Rust 候选，而非默认全栈 Rust 或必须双语言。选型依据完整真实链路的 CPU、内存、延迟与宿主影响，不以语言微基准推导产品速度。§6 SQLite 已经是原生 C 引擎；重写数据库调用层不必然加速 SQL、网络、模型或磁盘。优先改算法、索引、增量范围、背压、批处理、调度与线程边界，再比较原生实现。后台同步不得阻塞 DSH Agent/通信事件循环；同步数据库 API 放在受控 worker 或独立执行边界评估。

证据：[Node worker_threads](https://nodejs.org/api/worker_threads.html) CPU 密集 JS 可并行、I/O 并不天然受益；[Node-API](https://nodejs.org/api/n-api.html) ABI 稳定性只涵盖其保证范围，不等于任何 Node/Electron/OS/外部库兼容；[NAPI-RS release](https://napi.rs/docs/deep-dive/release) 原生二进制可按平台和 CPU 等发布 npm 包、可选依赖及加载器；[SWC](https://github.com/swc-project/swc) 是 Rust 核心与 Node npm 接口的公开工程实例，未在本轮运行或深入审查其绑定源码，不引用其速度为项目预测。Node-API 原生调用仍可阻塞主线程，不能作为不可信 Adapter 沙箱，native 崩溃可能影响同进程宿主。Rust WASM 在浏览器 worker 的可用能力与性能另证，不能假定比优化 JS 快；sidecar 可提供独立故障/资源管理，但普通进程不等同安全隔离。

| 候选 | 推荐 |
| --- | --- |
| 纯 TS + SQLite / Worker | 默认基线；清晰领域规则和端口，保持 SDK/协议及业务权威独立 |
| Rust 原生批量计算（Node-API） | 大批量依赖失效、授权子图遍历、增量 join/aggregation、结构解析及索引计算；受控后台 worker，可信固定制品 |
| Rust sidecar | 若重负载需要独立资源/故障生命周期，比较有界 IPC、进程监督及恢复；不提前建立第二业务内核 |
| Rust WASM | Atlas 大规模布局/碰撞等纯几何、浏览器 worker 候选；DOM、手势、渲染仍 TS |
| 全 Rust 业务内核 | 可以重新评估，但当前无证据抵消 DSH 生态、TS SDK、跨语言契约和工程维护成本 |

```mermaid
flowchart TD
 H[DSH integration / TypeScript] --> A[WorkNerve domain services / TypeScript]
 A --> P[Typed batch compute ports]
 P --> T[TS reference / worker implementation]
 P -.optional.-> R[Rust native compute / worker or sidecar]
 A --> S[SQLite trusted transaction boundary]
 W[Atlas UI / TypeScript] --> G[Geometry compute port]
 G --> J[TS layout]
 G -.optional.-> M[Rust WASM in browser worker]
```
端口为逻辑接缝，不为所有模块预造 native backend；初步候选 GraphQueryPort / DependencyIndexPort / LayoutPort 仅在明确性能路径使用。输入为当前获准且有版本的不可变批次或有界 buffer；优先避免逐对象 FFI、完整 JSON 往返、重复全量图传输、复制凭据。输出候选结果由权威领域复查 schema、版本/fence、范围、取消和预算；Rust 不持有全部权限、源凭据或独立决定事实，保持 C08 原子提交。允许索引 state 但仅派生、可重建、按授权隔离，版本更新与生命周期明确。整数/时间/ID/错误/排序/未知值在语言边界一致；异步、取消与卸载必须回收 native 资源。若加载失败，TS 实现可用则降级，不悄然丢数据或绕授权；安全与一致性无保证则阻断。

实际选择实验（候选，不新增发布门槛）：同数据同授权、同独立预期，比较优化 TS 单线程/worker、Rust 原生及有必要时 sidecar/WASM，包含端到端序列化、拷贝、队列、冷启动/内存/CPU、P50/P95/P99、主线程/event-loop delay、DSH 正在流式生成/操作时的响应影响。覆盖既有 P2 500 项、真实获准采集、重复/乱序增量、关系扇出、撤权、长期常驻、多实例并行；扩大合成 1k/10k/100k 对象及不同边密度/变更比例作扩展曲线，不声称是实际企业负载。TS 全量 oracle 与增量/native 差分测试同样输入版本结果等价；取消、超时、故障、未知、重启及回退安全。只有端到端满足实测瓶颈、能改善用户可感知体验或资源成本且可维护时才选择 native；实际阈值由环境基线确定，不承诺倍数。Windows/16GB/内网 npm-only 约束：CI 构建可审计源码、锁定 Cargo/npm 依赖、许可证/SBOM/digest、按目标平台预编译并通过获准 npm 镜像分发，用户端不依赖 Cargo/MSVC/GitHub 下载；实际 DSH Node ABI/架构/本机安全政策、离线安装、签名和回退须验证。未运行性能试验、未选择 Rust 为必需依赖或新增工程授权。

### 语言选型深入对照与主语言决策（Accepted direction，2026-12-08）

本轮不以现有 TS 模拟代码限制选型。第一大版本 DSH-native 已获用户确认。用户认可先采用 TypeScript，实际性能不足时按证据逐步替换计算实现为 Rust；不要求首版引入 Rust。沿 ED01 的语言无关逻辑契约及 [ED06](../adapter/ED-06-PACKAGE-AND-LIFECYCLE.md) 首代纯 JS/TS 企业制品、无用户侧构建和安装脚本要求；可信宿主固定 native 制品与企业生成代码制品是不同信任/分发边界。引入 native 不改变后者。

**语言与实际工作负载。** TS/Node：异步 I/O、DSH Cordis/client、npm SDK、JSON/schema、业务规则与跨前后端类型协作优势明显；TS 类型擦除，外部数据须运行时校验；CPU 密集型同步 JS 会阻塞所属 isolate，worker 并行需考虑复制、内存、共享资源及调度。Rust：所有权、RAII、Send/Sync、原生布局与无 tracing GC，适合有界低抖动计算、长期索引、资源控制；编译检查不保证业务语义、无死锁、无泄漏或隔离，unsafe/FFI 需单独审查；异步执行与并行计算不同。Go：goroutine、网络服务、调度、易部署二进制，适合未来独立采集/协调服务；GC 与内存软限制、cgo/跨平台依赖和独立 RPC 增加成本，不是天然低延迟。Java/Kotlin：成熟企业生态/JIT/GC，适合已有 JVM 企业工具或未来独立服务；本地 DSH 产品需额外 JVM/原生镜像发布及桥接，未见必须引入的优势。Python：AI/数据/验证工具生态优势，普通解释器纯 Python CPU 路径及分发成本，free-threaded 构建可用但扩展兼容不必然，当前作为研究/测试或已获准工具，不成为常驻核心。C/C++：适合复用 SQLite 等成熟原生库，新增自有计算优先 Rust 而非手写 unsafe-heavy 内核。SQL、CSS、JSON Schema 属相应领域工具而非另起通用运行时。语言选择不基于主观 AI 编程准确率排行；Adapter 生成以实际 schema、模板、编译/独立 oracle 和受控执行评价。

公开语义证据：[TS basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)、[Rust ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)、[Rust FFI/unsafe](https://doc.rust-lang.org/stable/nomicon/safe-unsafe-meaning.html)、[Go GC](https://go.dev/doc/gc-guide)、[CPython free threading](https://docs.python.org/3/howto/free-threading-python.html)、本节 Node Worker/Node-API/NAPI-RS。固定源码证据：
- SWC Apache-2.0 [transform.rs](https://github.com/swc-project/swc/blob/228dbe3023a32dc5a8dc0f903b512ef2310bd029/bindings/binding_core_node/src/transform.rs#L79-L169) Task.compute/resolve 与 AsyncTask/AbortSignal、单独 sync API；参数 Buffer 反序列化。说明批量计算可与 JS 调用分离，但 AbortSignal 不证明任意运行中 native 计算立即停止。 [package.json](https://github.com/swc-project/swc/blob/228dbe3023a32dc5a8dc0f903b512ef2310bd029/packages/core/package.json) 平台 target、生成 binding.js/d.ts、同时存在 postinstall；不能直接照搬其安装流程，ED06 禁止用户端脚本。
- Tauri [core.ts](https://github.com/tauri-apps/tauri/blob/4d6afebc6b90d1390b136d32b4a527ef019593e4/packages/api/src/core.ts) invoke/Channel、typed result、序列化与资源引用；说明 TS UI + Rust core 可行，但这是另一宿主模型，不选 Tauri 或引入第二 WebView 作为当前前提。Oxc 仅查看仓库布局，Polars 元数据获取失败，不算源码研究或性能证据。Codex Rust、DevLake Go、Actual/DSH/OpenCode TS 的既有源码见前节，不能因语言推断哪种业务架构更快。

**三种主架构对照（Proposed）。**
A. TS 主体 + SQLite + 后台执行器，Rust 可选局部高性能实现：首选。TS 维护事实/授权/规则/编排/生命周期权威；计算可替换；不需要跨进程运行全量业务模型，不阻断 Rust 未来大规模计算。
B. TS 宿主/UI/SDK + Rust 独立业务内核：认真保留备选。Rust 拥有 Data/Reactive/Context 等权威，通过版本化 IPC 与 TS 双向适配 Adapter/DSH；有独立内存和调度边界、可复用 Rust core 未来宿主，但从首日需要跨语言 schema、双端取消/背压/授权及崩溃恢复；不得同时保留一套可写 TS Canonical 或双写。只有确定大量常驻状态和主要瓶颈横跨多个核心领域、独立生命周期明显有益且可证明契约/开发成本合理，才选择；若工程实证成立可经 ADR 调整，不是只准局部加速。
C. TS 宿主/UI/SDK + Go 独立业务服务：将来独立多租户/网络服务有价值；当前工作负载偏本地、数据计算和紧密宿主协作，不能凭 goroutine 或单文件分发抵消额外 IPC/GC/SDK 协议成本。暂不作为第一大版本首选。纯 Rust 全栈会牺牲 DSH 原生 TS/JS 扩展及 UI 生态，不推荐。没有量化性能排名。

**实际运行拓扑优先于语言。** DSH 主事件循环仅原生请求/注册/轻量状态，WorkNerve 可信后台可独立线程/进程承载同步 SQLite 与长计算；I/O 并发有界，短事务/唯一写入所有者，CPU job 有独立队列预算、取消和降级；Rust native async task 若借用 libuv 共享池需核实与宿主 I/O 竞争，优先评估独立有界池/worker。Native addon panic/segfault 可能终止宿主，worker 不是进程级故障隔离。副进程需父子关闭、进程监督、协议版本、消息上限、身份/授权栅栏、回执恢复与实际 OS 资源隔离。前端 DOM/布局/动画先测主线程瓶颈，WASM 纯计算移至 worker 才能避免同步长任务，不以 WASM 代替 DOM 或权限。

**边界与最小接口候选。** 外部 Canonical rc.2/JSON Schema 为权威，不从 TS 或 Rust 类型反推不兼容 wire；TS strict/exhaustive tagged union；Rust serde/enum 对照，显式未知/缺失/null、精确时间和稳定 ID、超出 JS 安全整数的值按现有协议编码，不隐式截断。内部 native batch 可用 typed arrays/buffer + dictionary、baseRevision、fence、limit、cancel；仅当前获准集合进入计算；不可传全库/原始秘密、由非可信模块伪造 scope。纯算法以 deterministic fixtures 验证，稳定顺序、重复/空集合、范围及溢出，错误和取消不冒充空结果。首选纯 TS 参考算法，不把两套生产规则长期同步作为义务；若 Rust 接管计算，保留独立小规模 oracle，不复制全部权威领域规则。必要时可复用已审 Rust crate（例如 graph/bitmap/index），不默认引入通用图数据库或数据流框架。

**设计期比较实验与决策门槛（非新 FR/P2/EP）。** P2 500需求基准；合成 1k/10k/100k entities、不同边密度和 0.1/1/10% delta，真实授权样例用于校准；场景为解析→验证→SQLite 提交→授权关系→局部感知→Atlas/会话更新，以及 DSH 同时生成和长期 idle。测端到端 P50/P95/P99、CPU/RSS/JS heap/native heap、GC/event loop delay、帧/长任务、传输字节和等待/取消、重启；优化 TS 同线程/worker、Rust addon、Rust sidecar 用相同算法输入、权限/独立 oracle、实际硬件与固定构建，至少多轮冷/热测试；不以语言 microbenchmark 判优。Amdahl 示例（假设而非测量）：某计算占总时延 20%，其加速 10 倍，端到端仅约 1.22 倍且尚未计桥接开销；先定位占比。通过正确性/安全/恢复及 npm-only 离线安装、Windows 资源和审计再比较性能，未测量则不冻结 native 依赖。目标指标按既有 P2/EP 和真实负载决定，不凭空给硬门槛。采用 Rust 时优先发布可信预编译产物+审计源码/锁文件/SBOM/digest，平台可用性与缺包回退明确，无 runtime 编译或互联网安装；Rust 编译器仅研发/CI。未运行本轮 benchmark、未修改代码、未扩大工程授权。主语言方向已确认：方案 A，TypeScript 优先，Rust 按需引入，保留明确计算边界；具体依赖、运行拓扑、native 技术和 Rust-owned core 翻转仍待实证与独立重大决策。
