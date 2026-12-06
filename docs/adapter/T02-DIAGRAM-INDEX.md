# T02 图表完整性索引与补充归档

日期：2026-12-06；状态：Accepted archive（2026-12-06 用户确认图表归档及已披露限制）。依据 GOV-002 §8.6、ADP001–007、ED01–07。保留原权威详细图源，索引到章节与序号，不复制并行维护的相同图。以下补充图根据已确认的 ADP 契约及可回读的对话图表节点重建，补足早期图的四类资产/四平面/实例模型及后续交互示意的关键信息；不是新的产品设计，不冻结新 UI。旧 CEL 候选图由历史 ADR 保留，不纳入现行设计。

实际完整历史的逐图原始视觉稿无法全部恢复，尚不能宣称逐张等同；需要用户确认下列保留的设计含义是否完整。如发现遗漏，以原图/节点和关系补档，不以图数充足代替。当前只做 Markdown/Mermaid 图源、引用及结构静态检查；未执行实际 Mermaid 渲染（当前可用本地环境未找到 Mermaid CLI/库，未安装新依赖），不能声称已渲染通过。

## 1. 权威图源清单

| 图号 | 文件（原图保留） | 所在章节 / 类型 | 首个节点/声明 |
| --- | --- | --- | --- |
| ADAPTER-ARCHITECTURE-1 | [../ADAPTER-ARCHITECTURE.md](../ADAPTER-ARCHITECTURE.md) | 职责与边界 / flowchart TD | Platform[授权企业平台] --> Connector[公共 Connector / 企业扩展] |
| ADAPTER-ARCHITECTURE-2 | [../ADAPTER-ARCHITECTURE.md](../ADAPTER-ARCHITECTURE.md) | T02 总览：已确认的架构与闭环（2026-12-06） / flowchart TB | subgraph KNOW["设计与认知层 · 授权企业开发环境"] |
| ADAPTER-ARCHITECTURE-3 | [../ADAPTER-ARCHITECTURE.md](../ADAPTER-ARCHITECTURE.md) | T02 总览：已确认的架构与闭环（2026-12-06） / flowchart LR | A["平台认知<br/>发现接口与语义"] --> B["生成 Adapter<br/>规则、代码及知识"] |
| ED-01-SDK-AND-MODULES-1 | [ED-01-SDK-AND-MODULES.md](ED-01-SDK-AND-MODULES.md) | 2. 模块及依赖约束 / flowchart TB | subgraph DEV["认知与开发 · 不参与常规同步"] |
| ED-01-SDK-AND-MODULES-2 | [ED-01-SDK-AND-MODULES.md](ED-01-SDK-AND-MODULES.md) | 5. 一次同步的时序与状态 / sequenceDiagram | participant P as Acquisition Policy |
| ED-01-SDK-AND-MODULES-3 | [ED-01-SDK-AND-MODULES.md](ED-01-SDK-AND-MODULES.md) | 5. 一次同步的时序与状态 / stateDiagram-v2 | [*] --> Queued |
| ED-02-PLATFORM-INSPECTION-1 | [ED-02-PLATFORM-INSPECTION.md](ED-02-PLATFORM-INSPECTION.md) | 2. 职责、数据流、工具边界 / flowchart TB | U["用户 / 企业维护者<br/>目标、范围、许可及业务核实"] --> C |
| ED-02-PLATFORM-INSPECTION-2 | [ED-02-PLATFORM-INSPECTION.md](ED-02-PLATFORM-INSPECTION.md) | 3. 审查工作流与时序 / sequenceDiagram | actor U as 用户 / 维护者 |
| ED-02-PLATFORM-INSPECTION-3 | [ED-02-PLATFORM-INSPECTION.md](ED-02-PLATFORM-INSPECTION.md) | 3. 审查工作流与时序 / stateDiagram-v2 | [*] --> Planned |
| ED-03-SEMANTICS-AND-MAPPING-1 | [ED-03-SEMANTICS-AND-MAPPING.md](ED-03-SEMANTICS-AND-MAPPING.md) | 2. 知识资产和执行链路 / flowchart TB | RAW["原业务系统<br/>原始接口字段、状态、人员、排期、关系"] --> INS["Inspector / Profile / 审查证据"] |
| ED-03-SEMANTICS-AND-MAPPING-2 | [ED-03-SEMANTICS-AND-MAPPING.md](ED-03-SEMANTICS-AND-MAPPING.md) | 5. 加载、匹配、候选与正式事实 / flowchart TD | A["加载精确版本 Profile / Descriptor / Rules"] --> B{"审批、版本、依赖及类型均有效？"} |
| ED-03-SEMANTICS-AND-MAPPING-3 | [ED-03-SEMANTICS-AND-MAPPING.md](ED-03-SEMANTICS-AND-MAPPING.md) | 8. Semantic Registry / Compatibility 与 Context 契约 / sequenceDiagram | participant B as Builder / Reviewer |
| ED-03-SEMANTICS-AND-MAPPING-4 | [ED-03-SEMANTICS-AND-MAPPING.md](ED-03-SEMANTICS-AND-MAPPING.md) | 候选实现策略（能力分层仍有效；L2 由结构化 TS 实现，不引入表达式引擎） / flowchart TB | A["Inspector + Builder<br/>企业语义及证据"] --> B["版本化规则资产"] |
| ED-03B-MAPPING-ENGINE-ADR-1 | [ED-03B-MAPPING-ENGINE-ADR.md](ED-03B-MAPPING-ENGINE-ADR.md) | 2. SDK 架构 / flowchart TB | B["Inspector / Builder<br/>语义定义与规则工程"] --> A["Rule Bundle<br/>静态 metadata + TS sources + tests + evidence"] |
| ED-03B-MAPPING-ENGINE-ADR-2 | [ED-03B-MAPPING-ENGINE-ADR.md](ED-03B-MAPPING-ENGINE-ADR.md) | 6. 构建、审批及执行安全 / sequenceDiagram | participant B as Builder |
| ED-04-BUILDER-AND-INDEPENDENT-VALIDATION-1 | [ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) | 2. 职责及信任分区 / flowchart TB | U["用户 / 企业维护者<br/>许可、目标、业务核实"] --> I["Inspector · ED02"] |
| ED-04-BUILDER-AND-INDEPENDENT-VALIDATION-2 | [ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) | 4. 生成、验证、发布的时序及状态 / sequenceDiagram | actor U as User / domain reviewer |
| ED-04-BUILDER-AND-INDEPENDENT-VALIDATION-3 | [ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) | 4. 生成、验证、发布的时序及状态 / stateDiagram-v2 | [*] --> Planned |
| ED-04-BUILDER-AND-INDEPENDENT-VALIDATION-4 | [ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) | 6. 合成盲测设计（SIM05） / flowchart LR | subgraph DEV["Builder 可见域"] |
| ED-05-RUNTIME-AND-SYNCHRONIZATION-1 | [ED-05-RUNTIME-AND-SYNCHRONIZATION.md](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) | 2. 职责及数据控制流 / flowchart TB | F["个人身份/责任/关注/必要依赖"] --> P["Acquisition Policy"] |
| ED-05-RUNTIME-AND-SYNCHRONIZATION-2 | [ED-05-RUNTIME-AND-SYNCHRONIZATION.md](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) | 3. 采集范围和调度契约 / flowchart TD | U["due / event hint / manual / Context / resume"] --> A{"当前许可、制品、能力依赖有效？"} |
| ED-05-RUNTIME-AND-SYNCHRONIZATION-3 | [ED-05-RUNTIME-AND-SYNCHRONIZATION.md](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) | 4. 同步方式、分页和提交单元 / flowchart TD | A["读取单元：精确 scope/epoch/generation"] --> B["有界分页 / 增量暂存"] |
| ED-05-RUNTIME-AND-SYNCHRONIZATION-4 | [ED-05-RUNTIME-AND-SYNCHRONIZATION.md](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) | 5. Checkpoint、事务、并发和恢复 / sequenceDiagram | participant Q as Scheduler |
| ED-05-RUNTIME-AND-SYNCHRONIZATION-5 | [ED-05-RUNTIME-AND-SYNCHRONIZATION.md](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) | 6. 状态、错误及可观测性 / stateDiagram-v2 | [*] --> Queued |
| ED-06-PACKAGE-AND-LIFECYCLE-1 | [ED-06-PACKAGE-AND-LIFECYCLE.md](ED-06-PACKAGE-AND-LIFECYCLE.md) | 2. 生命周期分层及资产所有权 / flowchart TB | PUB["公共 SDK / Protocol / Connector<br/>批准精确版本"] --> DEV["企业独立私有工程<br/>Inspector / Builder / TS Rules / Profile / Descriptor"] |
| ED-06-PACKAGE-AND-LIFECYCLE-2 | [ED-06-PACKAGE-AND-LIFECYCLE.md](ED-06-PACKAGE-AND-LIFECYCLE.md) | 4. 本地管理与个人实例契约 / stateDiagram-v2 | [*] --> Absent |
| ED-06-PACKAGE-AND-LIFECYCLE-3 | [ED-06-PACKAGE-AND-LIFECYCLE.md](ED-06-PACKAGE-AND-LIFECYCLE.md) | 6. 升级与回滚事务 / sequenceDiagram | actor U as User / maintainer |
| ED-06-PACKAGE-AND-LIFECYCLE-4 | [ED-06-PACKAGE-AND-LIFECYCLE.md](ED-06-PACKAGE-AND-LIFECYCLE.md) | 6. 升级与回滚事务 / stateDiagram-v2 | [*] --> Prepared |
| ED-07-FEEDBACK-AND-EVOLUTION-1 | [ED-07-FEEDBACK-AND-EVOLUTION.md](ED-07-FEEDBACK-AND-EVOLUTION.md) | 2. 职责与反馈闭环 / flowchart TB | H["Human · 主动发现/核实"] --> F["Feedback intake"] |
| ED-07-FEEDBACK-AND-EVOLUTION-2 | [ED-07-FEEDBACK-AND-EVOLUTION.md](ED-07-FEEDBACK-AND-EVOLUTION.md) | 3. 分类、记录和生命周期 / stateDiagram-v2 | [*] --> Recorded |
| ED-07-FEEDBACK-AND-EVOLUTION-3 | [ED-07-FEEDBACK-AND-EVOLUTION.md](ED-07-FEEDBACK-AND-EVOLUTION.md) | 4. 影响分析和最小修订 / flowchart TD | A["已核实问题与适用时间/范围"] --> B["定位旧 package / profile / rule / semantic"] |
| ED-07-FEEDBACK-AND-EVOLUTION-4 | [ED-07-FEEDBACK-AND-EVOLUTION.md](ED-07-FEEDBACK-AND-EVOLUTION.md) | 5. 修订、回放及正式纠偏提交 / sequenceDiagram | actor U as User / maintainer |
| ED-07-FEEDBACK-AND-EVOLUTION-5 | [ED-07-FEEDBACK-AND-EVOLUTION.md](ED-07-FEEDBACK-AND-EVOLUTION.md) | 6. 消费者修正与业务样例 / flowchart LR | A["Correction receipt · knowledge Delta"] --> B["Context invalidate<br/>revision/semantic bundle/epoch"] |
| T02-HANDOFF-REVIEW-1 | [T02-HANDOFF-REVIEW.md](T02-HANDOFF-REVIEW.md) | 2. 从交接者角度的权威顺序与接口闭环（候选收敛） / flowchart LR | A["获准源/ED02 证据 Profile"] --> B["ED04 Builder · ED03B TS SDK"] |
| T02-HANDOFF-REVIEW-2 | [T02-HANDOFF-REVIEW.md](T02-HANDOFF-REVIEW.md) | 4. 工程依赖与独立交接 / flowchart TD | S["#4 SIM03 · 原授权"] --> A["#9 SIM04 · SDK/异构/同步"] |
| T02-INTEGRATION-CONTRACT-1 | [T02-INTEGRATION-CONTRACT.md](T02-INTEGRATION-CONTRACT.md) | 5. 统一知识隔离、切换和纠偏 / sequenceDiagram | participant F as Feedback / Reviewer |

原权威文件内共 36 张图源（总体 3、ED 30、首次审查 2、统一契约 1）。本索引以下为补充源；均为逻辑图，不表示必须拆分服务、UI 冻结或新增功能。

## 2. 补充图 A — 四类知识资产的组合（ADP001）

```mermaid
flowchart TB
 subgraph PUBLIC["公共开源工程 · 可复用"]
  CON["Connector 能力<br/>认证引用 · 传输 · 分页 · 增量 · 异常"]
  PK["平台知识<br/>API · 默认结构/行为 · 平台审查 Skill"]
  CON --> PA["公共 Adapter / SDK"]
  PK --> PA
 end
 subgraph PRIVATE["企业私有工程 · 独立维护"]
  EK["企业业务知识<br/>流程 · 状态 · 身份 · 职责 · 关系 · 权威"]
  SI["经核实语义 / 规则 / 证据 / 反例"]
  EK --> SI
  PA --> EA["企业 Adapter · 组合/扩展/新增"]
  SI --> EA
 end
 EA --> V["独立验证 + 人工批准"]
 V --> P["精确共享制品"]
 U["个人配置<br/>授权引用 · 关注 · 采集偏好"] --> I["个人实例 / 当前授权"]
 P --> I
 I --> R["确定性 Runtime"]
 R --> C["Canonical / 授权 Context"]
```

## 3. 补充图 B — 四逻辑平面及信任边界（ADP001–007）

```mermaid
flowchart TB
 subgraph COG["Cognition 认知平面 · 获准开发环境"]
  INS["Inspector / Knowledge Discovery"] --> BL["Builder"]
  EV["Evolution"] --> INS
  BL --> VAL["Independent Validator"]
 end
 subgraph KNOW["Knowledge 知识平面"]
  PRO["Platform Profile"]
  DES["Semantic Descriptor"]
  RULE["TS Rules / 领域函数"]
  EVD["证据 / 独立反例 / 版本"]
 end
 INS --> PRO
 BL --> DES
 BL --> RULE
 EVD --> VAL
 PRO --> VAL
 DES --> VAL
 RULE --> VAL
 subgraph CTRL["Control 控制平面 · 可信"]
  REV["人工审核 / Registry / Trust"]
  MAN["安装 / 实例配置 / 启停 / 升级回滚"]
  AUTH["Authorization Broker / epoch"]
  HEALTH["Health / lifecycle journal"]
  REV --> MAN
  AUTH --> MAN
  MAN --> HEALTH
 end
 VAL --> REV
 subgraph EXEC["Execution 执行平面 · 受控"]
  ACQ["Acquisition Policy / Scheduler / Budget"] --> READ["Connector / ReadPort"]
  READ --> MAP["TS Mapper / 候选身份关系"]
  MAP --> VALID["可信 Validation / Resolution"]
  VALID --> SYNC["Commit / Checkpoint / Diagnostics"]
 end
 MAN --> ACQ
 AUTH --> READ
 AUTH --> SYNC
 SYNC --> STORE["Canonical Store / Identity / Relation / Fact / Event"]
 DES --> REG["Semantic Registry / Compatibility"]
 STORE --> CTX["Business Context"]
 REG --> CTX
 AUTH --> CTX
 CTX --> UI["Workbench / Perception / Agent"]
 UI --> FB["人工/运行/Agent 反馈"]
 SYNC --> FB
 FB --> EV
```

## 4. 补充图 C — Package、Installation、Instance、Source、授权及状态（ADP001/006）

```mermaid
flowchart LR
 P["Adapter Package<br/>id/version/digest"] --> I["Installation<br/>宿主/精确安装版本"]
 I --> A["Instance A<br/>个人配置/启用能力"]
 I --> B["Instance B<br/>个人配置/启用能力"]
 A --> SRC["Source Instance<br/>稳定真实来源"]
 B --> SRC
 A --> AA["Authorization Context A<br/>principal/scope/epoch"]
 B --> AB["Authorization Context B<br/>principal/scope/epoch"]
 AA --> RA["Runtime State A<br/>checkpoint/cache/generation"]
 AB --> RB["Runtime State B<br/>checkpoint/cache/generation"]
 RA --> CA["授权 Context A"]
 RB --> CB["授权 Context B"]
 P -.->|"共享只读代码，不共享个人状态"| I
```

## 5. 补充图 D — 三层业务认知与证据（ADP003）

```mermaid
flowchart TB
 RAW["授权平台<br/>页面/API/文档/独立样本"] --> STRUCT["结构理解<br/>字段、类型、ID、时间、分页"]
 STRUCT --> BIZ["业务理解<br/>实体、阶段、状态、排期、关系、权威"]
 BIZ --> PERSONAL["个人业务理解<br/>当前源账号、职责、参与、依赖、关注"]
 RAW --> E["来源证据 / 人工核实"]
 E --> STRUCT
 E --> BIZ
 E --> PERSONAL
 BIZ --> D["版本化 Descriptor / TS Rules"]
 PERSONAL --> D
 D --> C{"证据及适用范围充分？"}
 C -->|是| V["独立验证 / 批准"]
 C -->|否| U["候选 / unknown / conflict / 待核实"]
 V --> R["Runtime：当前个人授权、确定性映射"]
```

## 6. 补充图 E — 验证层次、部分能力与硬安全门（ED04）

```mermaid
flowchart TB
 P["冻结候选制品 / 精确 digest"] --> V1["V1 连接采集<br/>认证、HTTP、分页、错误、覆盖"]
 V1 --> V2["V2 协议<br/>类型、身份、引用、证据、事务"]
 V2 --> V3["V3 业务语义<br/>状态、排期、关系、权威、反例"]
 V3 --> V4["V4 授权消费<br/>Context、版本、兼容、投影"]
 SAFE["贯穿安全硬门<br/>权限、凭据、隔离、完整性、禁止假事实"] --> V1
 SAFE --> V2
 SAFE --> V3
 SAFE --> V4
 ORA["独立 oracle / 可信 runner<br/>Builder 无隐藏答案或修改权"] --> V1
 ORA --> V2
 ORA --> V3
 ORA --> V4
 V4 --> REPORT["能力级报告：pass/fail/unverified/unsupported"]
 REPORT --> DEP{"全部适用门槛 + 依赖闭合？"}
 DEP -->|是| H["人工核实并批准精确能力"]
 DEP -->|否| BLOCK["阻断该能力及依赖者<br/>系统性安全失败阻断制品"]
 H --> R["允许安装；仍须个人授权"]
```

## 7. 补充图 F — 个人感知、动态活动及优先级（SEM007A/ED05）

```mermaid
flowchart TB
 AUTH["来源实际授权范围 A"] --> S["已核实来源身份/职责/依赖"]
 S --> L1["L1 直接责任"]
 S --> L2["L2 业务影响"]
 S --> L3["L3 主动关注"]
 S --> L4["L4 授权按需发现"]
 L1 --> POL["Acquisition Policy"]
 L2 --> POL
 L3 --> POL
 L4 --> POL
 U["Agent/用户按需查询"] --> Q0["P0 交互"]
 D["观察到部署 running"] --> Q1["P1 活跃活动 · 临时提高频率"]
 POL --> Q2["P2 进行中需求"]
 POL --> Q3["P3 低频发现/新需求/重开"]
 Q0 --> GOV["Budget Governor<br/>全局/来源/主体/操作"]
 Q1 --> GOV
 Q2 --> GOV
 Q3 --> GOV
 GOV --> R["公平轮转/合并/退避"]
 R --> C["获准 read unit"]
 C --> TERM{"部署终态已核实？"}
 TERM -->|是| Q3
 TERM -->|否| Q1
 C --> CTX["当前授权事实及覆盖/时效"]
```

原动态采集折线图的语义：需求常规观察线保持不变；只在已观察部署活动 running 到已核实终态之间提高该活动采集频率，之后回到低频发现。短活动若在两次观察间结束且无历史，明确遗漏限制；不把图示频率当正式阈值。

## 8. 补充图 G — 独立工程及普通员工分发（ED06）

```mermaid
flowchart TB
 DEV["企业独立 TS 工程<br/>源码/Profile/Descriptor/Rules/Skill/开发证据/测试/lock"] --> B["隔离构建与独立验证"]
 B --> PKG["不可变已编译运行制品<br/>manifest/entrypoint/规则/配置 schema/依赖/迁移/LICENSE"]
 B --> AP["外置发布记录、签名及精确审批"]
 PKG --> CH["企业既有 registry / 制品库 / 离线"]
 AP --> CH
 CH --> M["本地安装管理器"]
 M --> T{"完整性、发布者、审批、依赖、兼容、权限预检"}
 T -->|失败| X["拒绝，旧版不受影响"]
 T -->|通过| I["注册安装，尚未认证"]
 I --> U["个人配置：来源/认证方式/启用能力/默认关注"]
 U --> A{"真实个人授权 + 依赖/能力通过"}
 A -->|否| DIS["保持停用 / 未知"]
 A -->|是| R["Runtime 初次基线"]
```

## 9. 补充图 H — 反馈入口、影响范围与消费者（ED07）

```mermaid
flowchart TB
 U["Human<br/>状态、排期、关联错误"] --> F["Feedback<br/>问题类别、原值/期望、版本、规则、证据"]
 R["Runtime<br/>接口漂移、未知、冲突"] --> F
 A["Agent<br/>Context 缺失或矛盾"] --> F
 F --> T{"分类与核实"}
 T -->|故障| RT["既有恢复"]
 T -->|业务变化| SYNC["正常同步"]
 T -->|个人偏好| CFG["个人配置"]
 T -->|证据不足| HOLD["等待/拒绝/重复"]
 T -->|确认认知错误| I["Impact Planner<br/>metadata + lineage"]
 I --> I1["规则及语义定义"]
 I --> I2["标准事实、关系及身份"]
 I --> I3["派生认知及消费者"]
 I1 --> E["Evolution 最小差异候选"]
 I2 --> E
 I3 --> E
 E --> V["独立验证 + 精确批准"]
 V -->|失败| E
 V -->|通过| P["新制品 + 纠偏事务"]
 P --> C["Business Context：授权、版本、缓存失效"]
 C --> W["Workbench 当前视图"]
 C --> PER["Perception：修正非业务事件"]
 C --> AG["Agent 后续授权查询"]
 P --> CHECK["运行验证：明确范围关闭或重开"]
 CHECK -->|重开| F
```

## 10. 补充图 I — T02 完整分层视图（最终交接）

```mermaid
flowchart TB
 subgraph L1["认知与工程建设"]
  INS["Inspector"] --> B["Builder"] --> V["Independent Validator"]
  E["Evolution"] --> INS
 end
 subgraph L2["版本化知识资产"]
  P["Profile"]
  D["Descriptor"]
  T["Typed Rules"]
  O["Evidence / Oracle"]
 end
 INS --> P
 B --> D
 B --> T
 O --> V
 V --> REG["Adapter Registry / Approval / Trust"]
 REG --> PM["Package Manager / Instance / Lifecycle"]
 AUTH["Authorization Broker"] --> PM
 PM --> Q["Acquisition Policy / Scheduler"]
 Q --> SRC["多来源 Connector / ReadPort"]
 SRC --> MAP["TS Semantic Mapping Engine"]
 T --> MAP
 MAP --> COM["Commit / Resolution / Recovery"]
 AUTH --> SRC
 AUTH --> COM
 COM --> STORE["Canonical Store"]
 D --> SR["Semantic Registry"]
 STORE --> CTX["Compatibility / Business Context"]
 SR --> CTX
 AUTH --> CTX
 CTX --> UI["Workbench / Perception"]
 CTX --> AG["Agent"]
 UI --> FB["Feedback"]
 AG --> FB
 COM --> FB
 FB --> E
```

## 11. 归档核对与限制

| 对话中关键图表主题 | 保留位置 |
| --- | --- |
| 四资产/四平面/模块及实例关系 | 本文 A–C；ADP001、ED01/06 的详细图仍保留 |
| 平台审查、接口证据、状态机及无文档路径 | ED02 §2–3；认知三层 D；不以总览替代详细流程 |
| 语义转换、规则四级能力及版本投影 | ED03 §2/5/8/11、ED03B §2/6；旧 CEL 图明确被 TS 取代 |
| 智能生成、隔离盲测、角色与审批/四层验证 | ED04 §2/4/6，补充 E |
| 采集频率、队列、同步事务、撤权、局部提交、恢复 | ED05 §2–6、补充 F、统一契约 §5；交互示意的时效/频率不冻结数值 |
| 企业工程/制品、共享安装、配置、信任、生命周期、回滚 | ED06 §2/4/6、补充 C/G；保留已确认流程的错误分支 |
| 反馈、状态、影响、修订、知识 vs 真实变化及消费 | ED07 §2–6、补充 H、纠偏 fixture；最终分层图 I |
| 全局闭环及任务依赖 | ADP 总览、T02-HANDOFF-REVIEW §2/4、统一契约、补充 I |

本次仅能确认上述权威源及从已有证据重建的图；此前原始对话图没有完整可核验的逐张清单，仍需最终确认是否存在遗漏。视觉交互稿属于说明，不纳入 Atlas 冻结基线；如已单独确认的具体视觉稿仍缺，则必须补档。图源实际 Mermaid 渲染尚未验证，保留原始可维护源及具体章节，后续用可用的官方 Mermaid/GitHub 渲染核验并记录失败；本次不宣称完成图表完整性验收。

## 12. 共享架构图原始资产补充索引（最终回查）

此前专项目录 45 个 Mermaid 图源不包含 README 的固定布局架构图。回读 [中文架构图原始索引](../architecture/README.md)（blob 6027d13fcd32721e95d1f431eb782ce25628a3c5）、[英文原始索引](../architecture/README.en.md)（blob 0890d70288a972a8741cf5ebc66fb7f84a86c36b），每份包含 11 个原有 Mermaid 图源及对应 SVG。下表的 22 个 SVG 均已按路径回读、核对实际 blob、svg 开闭标签和简单脚本/远程图片检查；未进行完整 XML 安全审计或浏览器逐图视觉验收。不复制或覆盖原有固定布局源。

| 主题 | 中文 SVG / blob | 英文 SVG / blob |
| --- | --- | --- |
| 七层逻辑架构 | [原始 SVG](../architecture/zh/01-logical-layers.svg) `90e545f4e27e902cda8eab9f2fb4075f7770511b` | [原始 SVG](../architecture/en/01-logical-layers.svg) `ceed4cbe4bfe952ad6557149ad487bafb5ff14c7` |
| 端到端业务数据流 | [原始 SVG](../architecture/zh/02-data-flow.svg) `c21602e85509c8dd361a0cb899d6dcb031b8784a` | [原始 SVG](../architecture/en/02-data-flow.svg) `62e0059f6eff134a81d9f96f2e0ca156fc51411f` |
| 工作空间闭环 | [原始 SVG](../architecture/zh/03-workspace-loop.svg) `7497261d793056b3b4acecfed92014dc85e42d7b` | [原始 SVG](../architecture/en/03-workspace-loop.svg) `9e810ac1cd9c91ee626902681c18f9f85a0e5fb5` |
| Adapter 四平面 | [原始 SVG](../architecture/zh/04-adapter-planes.svg) `39860f65493b590034f2a5c30e670e176145cdd0` | [原始 SVG](../architecture/en/04-adapter-planes.svg) `dbe07a42149ce90bcc1dfa15faab8f9b0891d832` |
| 制品与实例模型 | [原始 SVG](../architecture/zh/05-adapter-instances.svg) `0d6ea292e170c30342b082dce758c488aee0de32` | [原始 SVG](../architecture/en/05-adapter-instances.svg) `8c7bed1e52f89b1726e5152a901e6b04bb734dcc` |
| Canonical Data 内部模块 | [原始 SVG](../architecture/zh/06-canonical-data.svg) `d82a638e0a969d073a6d3c5622a42147c7359648` | [原始 SVG](../architecture/en/06-canonical-data.svg) `8b7cf1885d51ec80c4673ea69f3e84e69ccc326f` |
| Business Context 消费边界 | [原始 SVG](../architecture/zh/07-business-context.svg) `0c7fe4adb0b0742eb3fb4307620ef1ec83e58bc8` | [原始 SVG](../architecture/en/07-business-context.svg) `ab30d8b0aa438df09272a3824591cbff5a6d4fad` |
| 企业接入及团队使用 | [原始 SVG](../architecture/zh/08-enterprise-onboarding.svg) `f156873da861a3a8231e8dfb0f72df87e733fca8` | [原始 SVG](../architecture/en/08-enterprise-onboarding.svg) `e871204b382360313c840a62ad8a03d5eb06d280` |
| 持续演进 | [原始 SVG](../architecture/zh/09-adapter-evolution.svg) `5cd30c8c1dd7f0f7e5eba2836c560f0960f57940` | [原始 SVG](../architecture/en/09-adapter-evolution.svg) `83e42f6065948c404a9e92222e67c7e354987169` |
| 跨平台业务关系 | [原始 SVG](../architecture/zh/10-cross-platform-relations.svg) `fb3a3ba1cb8ced6cb29b6349836cdb7bdfcbae93` | [原始 SVG](../architecture/en/10-cross-platform-relations.svg) `2a9705a3521b728322bd4aab887fcf2e1903e887` |
| 历史路线概览 | [原始 SVG](../architecture/zh/11-engineering-roadmap.svg) `adfc31b5071f170fe2408486197c7bdf4adbf541` | [原始 SVG](../architecture/en/11-engineering-roadmap.svg) `992fcc1ceb641dd912488cfe145f670ce28a370a` |

图 11 的旧路线图是发布阶段概览，不是当前任务 DAG；具体 #12 反馈任务及 #13 依赖以 T02-HANDOFF-REVIEW §4、#8–14 及验收矩阵为权威。保留原有图，避免静默覆盖历史资产。跨专项图示（Atlas、Agent 等）不提前冻结 T03/T04 或扩大 T02。

## 13. 从 ED05–07 对话保留的具体示例图

以下图表为前序对话中已有的细节展示，不新增产品设计或 UI。保留具体节点、前后值及时间/权限含义。

### J · 动态采集频率

![REQ-031 动态采集频率](ED-05-acquisition-frequency.svg)

[可编辑 SVG](ED-05-acquisition-frequency.svg)（commit b1b393a1598a2522207f32b84c2a1c4bb65cb171）。需求状态常规线不变，部署活动仅在已观察运行至已核实终态间升频，之后低频发现；相对示意，不冻结数值。与 ED05 §3、补充 F 一致。

### K · 授权撤销与迟到提交

```mermaid
sequenceDiagram
 participant R as Runtime
 participant A as Authorization
 participant S as Store
 participant C as Context
 R->>A: 开始读取，epoch=7
 A->>A: 已知撤权，epoch=8
 A->>C: 阻断旧缓存、订阅及未发送结果
 R->>S: 旧在途结果返回，尝试提交 epoch=7
 S-->>R: 拒绝旧授权结果
 Note over A,C: 旧权限不能由重启或回滚恢复
```

### L · 回滚制品不回滚真实事实

```mermaid
flowchart LR
 A["v1.0 · 提测计划 12-15"] --> B["v1.1 · 观察到真实改期 12-20"]
 B --> C{"旧制品仍可信、兼容且授权有效？"}
 C -->|是| D["恢复 v1.0 代码 / fresh generation<br/>保留已核实 12-20"]
 C -->|否| E["隔离或重新基线，不恢复错误/权限"]
```

### M · 知识修正与真实业务变化分离

```mermaid
flowchart TB
 subgraph K["A · knowledge"]
  A["相同 v2 原始观察 status=30"] --> B["旧错误解释：开发阶段"]
  A --> C["新核实解释：测试阶段"]
  B --> K1["纠偏：不产生实时业务阶段事件"]
  C --> K1
 end
 subgraph BIZ["B · business"]
  D["已核实 v2 排期 12-19"] --> E["来源实际改期 12-20"]
  E --> F["独立证据成立时登记真实改期一次"]
 end
```

本组补档阶段库存（未计 §14 N–Q）：T02 专项原 45 + K/L/M 3 = 48 个 Mermaid 图源；共享项目架构中文/英文各 11 个 Mermaid 图源（11 个主题、两语言版本），共另 22 个；原有共享 22 个 SVG + J 1 个专项目录 SVG。数量不代表独立设计主题总数，也不代替实际渲染。当前从已可回读设计、现有双语源及前序对话检索未定位其他必需设计图；完整历史原稿仍无法逐张复核，需要最终用户确认设计含义覆盖。本组补档时独立 Mermaid CLI 不可用，npm registry 查询失败（EAI_AGAIN）；后续本地渲染尝试见 §15，未实际渲染。

共享图索引已补充现行任务依赖说明（不修改原始 22 个 SVG 或 22 个 Mermaid 图源）：中文最新 blob 6bf1ee31e1ec0e58780cd39f449c70245cea8600；英文最新 blob 09898e3f13a882f08925e594b813a1d7fd786f73。ED05 现行正文已链接 J 图（blob fcf64bdd3023cebe6ed293d67a98c1b3e11cf6aa）。

## 14. 最终归档补充：已展示的细节图（N–Q）

补充仅为前序对话有效细节的可维护图源，不引入新功能或新实现要求。原 ED 权威图、A–I 及 §12–13 的共享原始资产和 J–M 均保留。

### N — Builder 六类逻辑职责与复用选择（ED04 §2–3）

```mermaid
flowchart TB
 U["用户指定平台与获准目标"] --> INS["Inspector / Profile / 证据及问题"]
 PUB["公共 SDK / Connector / 公共规则 / 领域函数"] --> RES["Asset Resolver"]
 PRI["企业接口差异 / 流程 / 状态 / 业务约束"] --> RES
 INS --> RES
 RES --> PLAN["Engineering Planner"]
 PLAN --> REUSE["直接复用"]
 PLAN --> EXT["局部扩展"]
 PLAN --> NEW["新增实现"]
 REUSE --> C["Connector Builder"]
 EXT --> C
 NEW --> C
 REUSE --> S["Semantic Builder"]
 EXT --> S
 NEW --> S
 C --> T["Test Builder / 开发正反例"]
 S --> T
 T --> B["Artifact Builder / 锁定依赖 / 精确候选"]
 B --> V["Independent Validator / 外置批准"]
 V --> P["企业独立版本与维护"]
```

### O — 独立读取单元与原子提交内容（ED05 §4–5）

```mermaid
flowchart TB
 RUN["本轮同步"] --> R["需求信息 · 读取成功"]
 RUN --> T["任务列表 · 第二页失败"]
 RUN --> D["部署状态 · 读取成功"]
 R --> CHECK{"需求、部署均有独立批准且无缺失依赖？"}
 D --> CHECK
 CHECK -->|是| A["独立需求/部署单元分别提交"]
 CHECK -->|否| HOLD["依赖不闭合的组隔离"]
 T --> FAIL["任务单元保持旧水位，不删除、不伪造全量"]
 A --> TX["每个单元短原子事务"]
 TX --> FACT["实体、属性、关系、身份、Resolution"]
 TX --> EVD["来源证据与语义 lineage"]
 TX --> WM["同步水位与覆盖"]
 TX --> EVT["事件登记、消费增量与提交凭证"]
 FACT --> END["全部提交或全部回滚"]
 EVD --> END
 WM --> END
 EVT --> END
 END --> CTX["仅获准已提交投影对外消费"]
```

### P — 已知撤权与迟到响应（ED05 §5）

```mermaid
sequenceDiagram
 participant R as Runtime
 participant A as Authorization Broker
 participant S as Store / Commit
 participant C as Context / Subscription
 R->>A: authorize read at epoch 7
 A-->>R: approved current scope
 A->>A: known revoke, epoch becomes 8
 A->>C: invalidate old cache and pending sends
 A->>S: reject old authorization fence
 R->>S: late read result at epoch 7
 S-->>R: rejected, no commit or cursor advance
 C->>A: recheck before delivery
 A-->>C: deny old scope
 Note over A,C: known revoke is immediate; source discovery delay is separate
```

### Q — 真实改期、知识纠偏与代码回滚（ED06 §6–7 / ED07 §5–6）

```mermaid
flowchart TB
 subgraph K["认知修正"]
  O["同一 v2 原始观察：status 30 / planDate 12-19"]
  O --> OLD["旧错误解释：开发阶段"]
  O --> NEW["经核实规则：测试阶段 / 未完成"]
  OLD --> COR["knowledge correction"]
  NEW --> COR
  COR --> NOB["稳定需求身份 / 匹配语义 / 无伪业务事件"]
 end
 subgraph B["真实业务变化与代码恢复"]
  V1["可信旧业务计划 12-19"]
  V1 --> V2["同语义新源观测 12-20"]
  V2 --> EVT["business commit / 一次真实改期事件"]
  EVT --> RB{"新版健康失败，旧代码可安全回滚？"}
  RB -->|是| SAFE["恢复可信兼容代码 + 新 generation<br/>保留真实 12-20 事实"]
  RB -->|否| DIS["停用/隔离受影响组"]
 end
 NOB --> V1
 AUTH["当前授权、信任及知识 guard"] --> COR
 AUTH --> RB
```

Q 使用 ED07 公开纠偏样例的 12-19 → 12-20 日期；ED06 原例 12-15 → 12-20 的原则完全相同，均不回写旧事实。两个场景不混作真实数据。最终专项库存：原权威 36 + A–I 9 + K/L/M 3 + N–Q 4 = 52 个 Mermaid 图源；J 为专项 SVG。共享双语另有 22 个 Mermaid 及 22 个 SVG。合计 74 个 Mermaid 源及 23 个 SVG 文件，含双语版本、同主题细节和历史视图，不代表互异业务图数。

## 15. 最后一次图源核查

2026-12-06：对两组最终补档之前的 12 份权威文档逐份回读，统计 45 张（29 flowchart、9 sequenceDiagram、7 stateDiagram-v2），未发现 Mermaid fence 不闭合、未知图类型或 flowchart subgraph/end 数量不一致。前序对话检索未找到完整原图清单或可证实遗漏的特定节点，不能以检索结果证明逐张等同；N–Q 从当前可回读的细节图补齐职责、独立提交、撤权及知识/业务/回滚路径。图源结构检查不等于完整语法或视觉验证。

实际渲染尝试：本地已有 Gradio Mermaid bundle mermaid.core-nQedeAL4.js 与 Chromium，尝试对 ED04 第二张时序图、ED05 第三张流程图、ED06 第四张状态图运行 Mermaid parse/render；浏览器在加载本地页面时返回 ERR_BLOCKED_BY_ADMINISTRATOR，未进入 Mermaid parse/render。没有绕过访问限制或安装新依赖。全部图源实际渲染仍未验证；可在允许的 GitHub 原生 Mermaid 或本地受准 Mermaid CLI 中逐图查看，若发现语法/节点丢失按原源修复。无需新工程任务，不将渲染限制冒充功能验证。最终用户确认应针对保留的有效设计含义与上述明确限制；发现任何确实缺失的已确认设计图则先补档。


## 16. 最终归档确认

用户明确确认现有图表有效设计含义覆盖及历史原稿/实际渲染限制，并同意正式结束 T02。保留 §1–15 的详细图源、原 SVG、索引及补档记录；前文待确认表述为历史。未发现具体遗漏的必要设计图，不以确认代替渲染或完整历史逐图证明。发现必要遗漏或图形错误时按 GOV-002 §8.6 补档或修复，保留节点关系及版本；无需重启理论轮次或新增工程授权。最终退出依据 [交接审查](T02-HANDOFF-REVIEW.md) §9。
