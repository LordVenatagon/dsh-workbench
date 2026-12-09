# DSH WorkNerve — T03 感知与事件体系

状态：2026-12-07 **Theory Complete / 理论完成**。PER-001–006 为已确认的第一代设计基线；[PER-007](#per-007最终反向验证与工程交接final--theory-complete) 为最终 T-DoD、成果索引与工程交接入口。用户认可理论及路线，并授权在细化充分时正式退出；静态交接复核无新增阻塞设计缺口。T01 总体方向、T02 Theory Complete 不变。工程候选 [#16](https://github.com/LordVenatagon/dsh-worknerve/issues/16) 保持 Proposed、未授权实施；#17–20 于 2026-12-09 取消（not_planned，非完成），原 PER/FR/P2 验收义务保留；#9 已完成，PR #15 已合并。历史任务/验收记录保留。实际工程状态以 Issue 为准；不改变协议、Atlas、FR 或既有授权。

## 启动边界与复用基准

以 [GOV-002 §8](DEVELOPMENT-GOVERNANCE.md#8-gov-002--理论建设完成标准theory-definition-of-done--t-dod)（含 §8.7）、[文档导航](README.md)、[产品路线](PRODUCT-ROADMAP.md)、[FR](FIRST-RELEASE-GATES.md) 为约束，启动前读取 main [7024db5](https://github.com/LordVenatagon/dsh-worknerve/commit/7024db5a7eda42507de9d036cfe77cf7cd240655)。本页为 T03 唯一入口；现行状态以 PER-007 为准。旧启动与审查过程可通过 [审查基准 51c8578](https://github.com/LordVenatagon/dsh-worknerve/blob/51c8578a274d0983e7049f444301060c239aae4a/docs/PERCEPTION-ARCHITECTURE.md) 追溯。优先更新本页及已有权威资产，必要独立资产须按 §8.7 登记；不按轮次新建文件。

目标：把可信授权业务事实变成个人可持续观察的状态、真实变化和必要关注事项；在冻结 Atlas 交互与需求最高观察维度内，服务需求、任务和相关活动。第一代覆盖确定性个人范围、业务事件辨识、重要性及影响、排期/风险/阻塞观察、短暂活动与长期关注生命周期、已读/聚合/通知、Atlas 与既有授权 Agent 消费一致性。非目标：全历史重建、智能行为预测、自动业务执行、通用告警中心、团队共享观察、上层业务管理、T04 会话/子任务设计、新中心服务或全新 UI。无新的 FR 门槛、schema 或工程权限；工程候选及依赖见 PER-007。

| 复用权威 | T03 边界 |
| --- | --- |
| [SEM-001–003](BUSINESS-SEMANTICS.md) | 稳定对象/事件身份、关系与授权；不重定义实体或关系 |
| SEM-004/005/006/006A | 正式状态维度、权威与证据、扩展语义及版本；观察推导不能回写正式事实 |
| SEM-007/007A | 授权范围、个人感知范围、任务上下文分离；责任、影响、关注、按需发现 |
| [T02 C01–08](adapter/T02-INTEGRATION-CONTRACT.md) | 可信 Runtime 负责提交，复用逻辑键、revision、epoch、generation、KnowledgeGuard、事务与纠偏；不另做源采集或业务事实库 |
| [Business Context](BUSINESS-CONTEXT.md) | 授权消费及反馈；感知输出同样检查授权及失效，不提前定义 T04 |
| rc.2 / Atlas 4.5.6 / FR | 复用 Event、Delta、TimeFact、State、Resolution、Coverage、FactQuality；保持交互与验收基准，缺口须实证/ADR |

历史启动时工程反馈（2026-12-06，当前状态见 PER-007）：[#4 / PR #7](https://github.com/LordVenatagon/dsh-worknerve/pull/7) 未合并，head [07bbacb](https://github.com/LordVenatagon/dsh-worknerve/commit/07bbacb3f5c660488dada6a01b0b0a35f666b711)。[交付报告](https://github.com/LordVenatagon/dsh-worknerve/blob/07bbacb3f5c660488dada6a01b0b0a35f666b711/docs/reports/WB-TASK-002.md) 报告 17/17 HTTP、12/12 独立投影、526/55/40 参考回归及 [Windows CI](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/47661569682) 成功。静态读取报告、runtime.ts 与 rc.2 schema，未自行复跑。留存缺口矛盾 before 被拒绝，旧水位/事实/事件不变；合法缺口仍为 backfill 且历史不完整。T03.3 必须保留此独立反例，不能将回填当实时提醒。SIM03 只是两源回环 HTTP，未验证可靠订阅、宿主、真实 ACL、生产负载或个人感知。独立复验、用户验收待完成。PR #6 未合并，Project 实际配置未核验，不作为真实感知闭环证据。#4 原授权不变，#9–14 不自动激活，#5 真实来源另行授权。

## T03 建设顺序（历史推进索引）

| 轮次 | 关键问题及退出证据 | 主要 TD |
| --- | --- | --- |
| T03.1 | 感知分层、五类信息、事实/事件/状态/展示职责及所有权；确认最小闭环和依赖图 | 01/02/07 |
| T03.2 | 个人身份、直接责任/影响/关注/按需发现、范围变化与权限隔离；规则正反例及接口 | 02/03/04/05 |
| T03.3 | 事件身份、时间、顺序、差分、回放和纠错；输入/输出、幂等、重连、缺口与独立 oracle | 03/04/05/06 |
| T03.4 | 重要性、业务影响、风险与状态推导；可解释规则、证据不足、时钟触发、反例 | 03/04/05/06 |
| T03.5 | 短暂活动及长期关注生命周期、聚合、通知与已读；状态机、持久/恢复、去重及撤权 | 03/04/05/06 |
| T03.6 | Atlas 时间线/详情/提示与 Agent 授权消费一致性；投影契约、原 P2 验收、降级和无泄漏 | 02/03/04/06 |
| T03.7 | 异构贯穿场景、独立验收矩阵、复用审查、任务依赖及 T-DoD 最终审查 | 05/06/07/08 |

以上为理论推进顺序而非工程任务拆分；依赖及已获授权的工作以 Issue 为准。各轮记录为历史设计推进证据；现行 TD 判定与工程依赖见 PER-007，以证据及用户确认退出，不以轮数判定。

## PER-001：感知分层与职责（Accepted design）

目的不是收集尽可能多的事件，而是持续理解个人当前需求、任务及关联业务的真实变化、当前状态和必要关注事项。复用 Canonical 和 Business Context，不再造第二套业务事实源。

```mermaid
flowchart TB
  S["来源 · Adapter Runtime"] --> C["Canonical Store / Resolution<br/>可信事实、关系、业务变化、证据"]
  C --> X["Business Context<br/>授权查询与订阅"]
  X --> P["Perception Engine<br/>确定性相关性、变化识别、影响及呈现策略"]
  I["Business Identity + confirmed Profile<br/>职责证据、关联、已确认关注规则"] --> P
  P --> L["持续观察<br/>状态、阶段、排期、阻塞"]
  P --> T["短暂感知<br/>进行中活动、完成或变化提示"]
  L --> U["Atlas Workbench"]
  T --> U
  X --> A["Agent · 按当前绑定消费事实与语义"]
  P -.->|"授权相关感知摘要（候选）"| A
  P -.->|"采集范围及时效提示"| S
  U --> F["反馈与个人观察状态"]
  A --> F
  F --> P
  F -.->|"语义问题，经核实后进入 ADP-007"| S
```

- 源事实/当前状态回答“现在是什么”；业务事件回答“发生了什么变化”；感知项回答“对我有什么影响、是否需要关注”；呈现/通知回答“如何告知”；运行诊断回答“当前数据是否可靠”。各自生命周期、权威和时效分离。感知项是逻辑投影，不预设新实体/schema/持久化模块；需要持久的个人已读/关注与业务事实分离。
- 来源事件可为提示或权威增量，取决于已核实来源契约；重复交付、迟到、回填及首次观测不能被当成新的实时业务变化。Adapter 提供标准事实与证据，Store/Resolution 在授权范围内统一协调，Perception 消费已提交结果，不依赖源 API、不重复计算正式事实；感知策略只影响观察，不改企业完成性。
- 例：Jenkins 测试部署启动/结束是关联活动而非正式需求阶段；进行时显示短暂活动提示，成功时移除运行标识并按相关性提示一次结果，持续保留有证据的历史活动；失败可成为待关注事项但不自动阻塞需求，除非核实业务规则支持。部署成功不等于需求完成，回滚不重写历史。连接断开不等于部署失败，未知状态不假装正常。
- 个人已读/忽略、取消关注、通知消失与风险消除、业务完成、历史删除独立。默认已完成需求隐藏但保留重开发现或按需查询。主时间线保持 Atlas 基线，暂不引入新 UI 设计；真实时间证据不足不得造节点。模型不逐次参与正常同步/判断；复杂智能推理后续演进。
- rc.2 静态审查：Event 有 id/type/subject/related/occurredAt/observedAt/sourceRefs/evidenceRefs/detection/arrival/severity；Delta 有 cause（business/backfill/knowledge/operational/scope/migration）及提交版本。已有区分业务变更与其他原因的基础；尚不能宣称已有持久差分登记、个人已读、活动生命周期、重要性策略及通知幂等实现。Event.severity 不直接等价个人重要性。后续按 T03.2–7 验证，避免重复创建协议。

公开对照（2026-12-06）：[GitHub webhook best practices](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks) 说明重投递与交付标识，[troubleshooting](https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/troubleshooting-webhooks) 说明乱序；[GitLab deployments](https://docs.gitlab.com/ci/environments/deployments/) 区分环境、部署与回滚，[deployment safety](https://docs.gitlab.com/ci/environments/deployment_safety/) 说明并行部署；[Prometheus alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) 体现条件持续性和防抖，不把短暂观测直接当持久告警。借鉴行为，不引入其基础设施或强制延迟所有业务提示。理论对照、rc.2 静态审查，未执行测试。

### 启动架构细化（历史图，按 PER-002–006 解释）

在原 PER-001 分层内细化逻辑职责，不替代原图，不另建服务或协议：

```mermaid
flowchart TB
  R["T02 Adapter Runtime"] --> C["T01 Canonical Store / Resolution"]
  C --> X["Business Context: authorized committed facts / events"]
  subgraph P["T03 Perception Engine"]
    I["Personal relevance: verified identity / role / relation + confirmed Profile"]
    E["Change perception: event identity / time / replay"]
    V["Impact: importance / risk / observational status"]
    N["Attention: aggregation / lifecycle / read / delivery"]
    O["Authorized perception projection"]
    I --> V
    E --> V
    V --> N
    N --> O
  end
  X --> I
  X --> E
  X --> V
  O --> U["Atlas: timeline / details / attention"]
  O -.-> A["Agent: authorized summary candidate"]
  X --> A
  U --> F["Personal observation / feedback"]
  A --> F
  F --> I
  F --> N
  F -.->|verified semantic feedback| R
```

业务感知关注项不是正式状态、不是必然持久化的新业务实体；事件/事实的权威与事务仍归 T01/T02。风险可因已获授权排期与当前时钟变化而派生，不要求来源生成新业务事件；时效不足则显式 unknown/stale。重要性不是 Event.severity 的直接映射。通知是交付尝试而非风险状态，已读不解决风险。以上仅候选，详细触发、优先级、事件与关注项键、保存与恢复、UI 投影及授权发送行为留后续设计；不得预设可靠订阅或持久通知实现。

贯穿候选样例（合成，不是验收 oracle）：开发阶段需求原计划 12-10 上线，已核实改为 12-12，随后测试部署启动、成功。改期产生真实变化且保留原计划，部署活动短暂显示，完成只提示一次（重投不重复），需求不自动完成。临期时钟推进可使风险变化但不制造源事件；历史缺口补发仅作为回填，知识纠偏不冒充新业务变化；来源断连显示 stale/unknown，不判部署失败；撤权使相应事实、历史、计数、缓存及待发提示失效。关注已读与真实状态独立。

新增公开对照（2026-12-06，官方文档，非平台实测）：[Linear Inbox](https://linear.app/docs/inbox)、[Linear Notifications](https://linear.app/docs/notifications) 区分订阅及 snooze，作为个人注意力与业务状态独立的证据；[GitHub Inbox](https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox) 的 read/done/saved 是通知处理，不等同 issue 状态；[Prometheus rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) 的 pending/firing 与持续条件用于分析风险抖动；[GitLab deployment safety](https://docs.gitlab.com/ci/environments/deployment_safety/) 的并发及过期部署约束用于反例。不引入上述产品的通知中心、告警服务、固定阈值或工作流。实际适用规则、缺口与反例由对应轮次细化。

### PER-001 详细职责与最小行为闭环

基准 [096f91a](https://github.com/LordVenatagon/dsh-worknerve/commit/096f91a51bb4f32a1e0b625f7db20e0c443037c6)，已复读 GOV-002 §8/8.7、SEM-004/005/007A、C08 §4–5、Business Context、[冻结前端设计语言](../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md)。本轮目标 TD-01/02/07，补充 TD-03/04/05/06 的基础约束，非确认、非新增工程授权。

**业务对象是观察中心，事件只是驱动之一。** 五种触发：业务事实/事件、时间推进、业务关系、个人职责/关注、可见事实的可信度/授权变化。授权及知识隔离是硬栅栏而非普通优先级触发；用户偏好只能改变授权内观察。关系变更可以同时是上游业务事件，但不重复计数。内部触发不等于 rc.2 Event。

| 逻辑信息 | 所有者及语义 | 生命周期 |
| --- | --- | --- |
| Fact | T01/T02，已解析的授权业务属性 | 当前有效值与来源历史 |
| State | Fact 的业务状态维度，复用 SEM-004 | 源权威改变；不得由通知或 T03 覆盖 |
| Event | T01/T02 已验证业务变化，rc.2 Event | 有证据历史，可依法/按契约撤回、纠正或移出授权范围；不因已读删除 |
| Signal | T03 从授权事实/事件/时钟/策略派生的解释（例如临期、疑似风险） | 按输入重评，成立、不成立、未知/不适用；不写回 State/Event |
| Attention | T03 个人相关的变化或持续条件 | 对应事件或条件、个人观察状态独立；风险未解除不因已读消失 |
| Notification | T03 投递策略，Atlas 负责呈现 | 通道/尝试与个人已读、风险状态独立；不能保证外部恰好一次交付 |
| Diagnostic | Runtime/Context，覆盖/质量/运行可靠性；T03 只作授权影响解释 | 故障恢复、陈旧、冲突、不可用；不等于业务失败 |

Signal 是逻辑细分，非新标准实体；Attention 可按需派生，个人观察与必要防重复记录需具备恢复语义，物理存储/键与保留策略留 T03.5。Diagnostic 不得暴露内部凭据、隐藏对象或未经许可的来源。持续关注可引用条件，事件关注可引用 Event；二者不强制一一对应，聚合仅为呈现。

```mermaid
flowchart TB
  C["Business Context: authorized committed view"] --> G["Check epoch / guard / coverage"]
  T["Time / clock"] --> Q["Re-evaluate affected scope"]
  I["Identity / responsibility / confirmed Profile"] --> Q
  G --> Q
  Q --> E["Classify authorized business events"]
  Q --> S["Derive observational signals"]
  E --> A["Personal attention selection"]
  S --> A
  I --> A
  O["Personal read / follow state"] --> A
  A --> P["Authorized perception projection"]
  G --> P
  P --> U["Atlas: state / history / attention"]
  P -.-> AG["Optional authorized Agent summary"]
  C --> AG
  U --> O
  P --> N["Eligible delivery intent"]
  N --> F["Recheck current access and validity before send"]
  F --> D["In-place emphasis / transient delivery"]
```

逻辑处理合同（不是 SDK 定稿）：输入为一次一致的授权视图（Snapshot 或已验证连续 Delta）、当前权限/知识栅栏、覆盖质量、经批准语义/策略版本、个人观察配置和明确的评估时钟；输出包含当前业务对象引用、原状态引用、相关事件引用、派生信号及依据、个人关注投影和允许的提示意图。关联引用与依据只来自当前获准输入；同一输入及策略、时钟、个人状态应得同一逻辑评估，重试不应制造新事件/关注。内部投影的版本依赖还包括个人配置和评估时间，不把 Canonical revision 当所有变化的唯一版本。具体类型、信号键、有效期和增量协议留对应轮次；不直接暴露私有缓存。

```mermaid
sequenceDiagram
  participant C as Business Context
  participant P as Perception
  participant U as Atlas / authorized consumer
  C->>P: committed authorized view / invalidation
  P->>P: validate current fences and view continuity
  alt revoked / quarantined / incompatible
    P->>P: invalidate affected derived views and pending delivery
    P-->>U: safe authorized subset / unknown
  else baseline missing or delta not verified
    P->>C: current authorized Snapshot
    C-->>P: fresh baseline with coverage
    P->>P: rebuild current observations, no synthetic live history
    P-->>U: current authorized view
  else usable view
    P->>P: evaluate relevance, signals and event eligibility
    P->>P: reconcile personal state and check fences again
    P-->>U: authorized observation and eligible attention
  end
  Note over P,U: read changes attention only; source writes remain prohibited
```

关键约束：有连续已验证 Delta 时复用 C08；没有则取 Snapshot，当前态仍可用，不能宣称连续事件或可靠通知恢复。首次加载/恢复/知识修订/新关注不把已有历史批量当实时事件；仍可显示当前成立的风险或活动，提示是否升级由后续策略确定。业务变更与诊断/个人输入交错时重新检查有效视图与当前栅栏，防止旧计算覆盖最新结果；无证据不推断消除风险或业务完成。已知撤权/隔离须即时阻断派生读取、计数和未发送提示，已合法外发不可保证召回。范围及时效建议仅通过 T02 获准控制边界，不直接调用源端，不授予权限。

**静态工程核对**：PR #7 [07bbacb](https://github.com/LordVenatagon/dsh-worknerve/commit/07bbacb3f5c660488dada6a01b0b0a35f666b711) 未合并，当前 head 未变。其 [adapter.ts](https://github.com/LordVenatagon/dsh-worknerve/blob/07bbacb3f5c660488dada6a01b0b0a35f666b711/src/sim03/adapter.ts#L190-L209) 以来源审计序号和类型生成 Event，区分 live/backfill；[runtime.ts](https://github.com/LordVenatagon/dsh-worknerve/blob/07bbacb3f5c660488dada6a01b0b0a35f666b711/src/sim03/runtime.ts#L232-L274) 提供授权 Snapshot query，coverage 与 revision 不是同一概念。故本轮不假定每次健康变化必有新 revision，也不假定具备持久订阅/通知。未来可靠增量须按 C08 实证；不能直接把合成源序号编码推广为所有平台事件身份。

独立预期候选（合成输入，不由实现反推）：

| ID | 前置与输入 | 期望及失败判据 |
| --- | --- | --- |
| P01-01 | REQ 开发中，已知有效下一节点日期；仅推进评估时钟至 Atlas 临期边界 | 临期信号出现；无新业务 Event；修改正式 State 或伪造 Event 则失败 |
| P01-02 | 已授权部署启动/成功，重复读取同一已提交 Event | 活动结束，历史保留，需求不自动完成；重复提示或新业务节点则失败 |
| P01-03 | 持续逾期且存在未读改期事件，用户查看改期 | 未读观察变化停止强调；仍逾期条件独立保留；+N 静态；已读消除风险则失败 |
| P01-04 | 连接故障/审计缺口，后续取得回填或知识修订 | stale/unknown 或安全子集；不批量生成实时通知、失败状态或推测时间；合法历史可查 |
| P01-05 | 已计算关注摘要但发送前撤权/隔离 | 抑制受影响读取、计数、待发提示；无权内容或存在性泄漏则失败 |
| P01-06 | 同 revision 下个人关注或获准质量变化；无可靠 Delta，重取 Snapshot | 重新评估且不制造历史事件，风险/质量按证据表达；仅因 revision 相同跳过变化则失败 |

P01-01/03 复用冻结 Atlas 的倒计时和动效语义（模拟临期阈值 3 个自然日含今天，真实企业日历/停计规则另核实，不在本轮改变）。P01-03 对应原 REQ-050/031 视觉反例，不改变纯 +N 静态规则。验收关联 FR-01/03/08/09/13，后续 T03.3–7 细化独立用例、命令与证据；无新增发布门槛。

官方资料重新检索（2026-12-06）：[Prometheus alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) 的 pending/firing 与 keep_firing_for 证明条件与交付可分，借鉴条件持续性而不强制所有信号防抖；[Linear Inbox](https://linear.app/docs/inbox) / [Notifications](https://linear.app/docs/notifications) 的 snooze、未读与延迟邮件体现注意力及交付独立；[GitHub Inbox](https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox) 的 read/done/saved 不代表 Issue 完成；[GitLab deployment safety](https://docs.gitlab.com/ci/environments/deployment_safety/) 的防旧部署与并发控制说明执行结果、环境现况与业务状态不可混用。仅文档对照，未运行外部产品。

现行决策：对象中心、五驱动、七类逻辑信息及单向权威边界已接受；详细行为依 PER-002–006，最终退出见 PER-007。

PER-001 保持 Proposed，待明确确认。

## PER-002：个人业务感知范围与偏好策略（Accepted design）

基准 [40ea9e1](https://github.com/LordVenatagon/dsh-worknerve/commit/40ea9e10671f8540eb92eec36f5c989b6b56e089)。复读 GOV-002 §8/8.7、SEM-007A、ED03 个人身份规则、ED05 §3 与 C01/C05/C08、Business Context。目标 TD-02/03/04/05/06，补 TD-07 候选。PR #7 已合并，merge [bbf4e45](https://github.com/LordVenatagon/dsh-worknerve/commit/bbf4e450d1898d5293f853741345b676b9f6cb95) 记载用户确认原 WB-TASK-002 范围及独立复审 6211308180，最终集成验证仍待核实；#4 仍 open，#9 proposed。并行 PR #6 合并后核对本页、GOV、SEM、C08 blob 未变；Project 原生登记仍待检查。旧启动记录的未合并为历史。无新增工程授权，本轮未复跑。

用户于 2026-12-06 对 Agent 是否能确定个人意愿提出反例，并确认对话式渐进感知及分阶段演进（“没有问题”）。现行方向：**个人意图由用户决定，Agent 建议并协助表达，Perception 确定性执行。** 原自动纳入职责/依赖的候选由本节替代；历史见 [PER-002 原设计](https://github.com/LordVenatagon/dsh-worknerve/blob/fda0f95c23c12d790b9ee1880615a208c2357519/docs/PERCEPTION-ARCHITECTURE.md#per-002个人业务感知范围proposed)。该次方向确认的范围仅为个人策略；2026-12-07 整体退出确认见 PER-007。SEM-007A、T02 C01/C05/C08 的权限、身份、角色证据与 Runtime 调度保持有效；不重开 T02，不改 #9 原授权候选范围。第一代对话式策略配置作为已有个人感知的实现方式，不新增 FR 门槛；完整行为学习/推荐留 Intelligent Perception。宿主对话接入尚待验证，不预建 T04。

### 范围及权威

复用 A（源端及本地授权）、C（Runtime 采集计划及实际覆盖）、P（个人默认感知目标）、X（任务上下文）。C/P/X 均不得越 A，但不互相等价。P 由用户已确认的 Personal Perception Profile 及明确的对象级操作确定，而非职责事实直接等同意愿。P 目标可能尚未完整采集；实际展示只使用当前获准且通过质量/知识栅栏的事实。X 可在 P 之外按需访问授权事实，不自动扩大 P。A 不必可枚举，查询本身也须获准，未知许可 fail closed；源许可不等于模型外发许可。

```mermaid
flowchart TB
  A["A · trusted authorization / fences"] --> C["C · acquisition plan / actual coverage"]
  A --> P["P · personal perception intent"]
  A --> X["X · bounded task context"]
  C --> F["Authorized committed facts / relations / coverage"]
  F -->|verified facts for matching confirmed rules| P
  F --> X
  F --> K["Agent: candidate relevance rules / evidence"]
  K --> U0["User: review / adjust / exclude"]
  U0 --> PP["Confirmed personal perception profile"]
  PP --> P
  P --> V["Actual default view: supported authorized facts"]
  P -.->|bounded scope / freshness hints| C
  X -.->|authorized on-demand lookup| C
  V --> U["Atlas"]
  X --> AG["Existing authorized Agent consumer"]
```

### 相关性和身份规则

| 类别 | 纳入依据 | 默认观察行为 |
| --- | --- | --- |
| L1 直接责任 | 当前经核实主体有有效、获准、语义明确的责任/参与角色，由批准的领域/企业策略定义 | 候选规则；用户确认且匹配后持续观察；任务参与沿已验证归属定位需求，不声称负责整个需求 |
| L2 业务影响 | 从活动的已确认 L1/L3 目标沿获准、有效、有方向的直接必要依赖，以及必要关联活动 | 候选规则；确认后按最小事实表达影响，不创建额外根层级 |
| L3 主动关注 | 当前获准稳定对象的本地显式关注；源订阅仅在已批准映射下作为兴趣证据 | 明确关注直接表达对象意图；取消关注只去对应理由，显式排除则可覆盖已确认的自动纳入规则 |
| L4 按需发现 | 明确搜索/定位或当前获准任务需要；低频发现新分配/重开 | 不自动订阅；显式关注转 L3；不默认全量同步 |

主体由可信认证取得，依稳定 SourceRef、IdentityBinding 及证据核实；禁止按同名/邮箱/部门字符串跨平台合并。角色依据责任关系 role/semanticKey、证据、有效期及批准语义；创建、评论、被提及、历史操作、同团队不默认当前职责。身份未核实不猜 L1，不全量兜底；合法显式关注/按需仍可用。角色缺失或部分覆盖不等于无责任，人工核实走现有反馈而非改写源事实。

L2 首代建议仅直接必要影响，归属路径仅用于定位；depends_on/blocked_by 检查方向和适用语义，related_to、同项目/系统/人员不自动扩大范围，依赖的依赖不自动纳入。去重、防环，受 Context 深度/实体/时间预算约束。共享依赖保留多条获准理由而非复制实体。隐藏端点不得通过数量、路径、风险原因泄漏；可见目标已有获准正式阻塞事实可独立展示，不猜隐藏原因。复杂传播留后续。L1–L4 可重叠，不是优先级分数；重要性留 T03.4。

### Personal Perception Profile：对话式渐进感知（方向已确认）

企业业务知识（Adapter Knowledge：身份、流程、语义、关系、证据）与个人感知知识（Personal Perception Profile：用户想观察什么、如何获知）分别所有、独立版本化。角色/关系是候选规则的事实依据，不是用户意愿。Agent 解释企业可用能力，提出候选规则及匹配范围；用户通过对话或显式控件确认、修改、排除、撤销；Perception Engine 只执行已确认、可确定性求值的规则，正常同步/风险重评不调用模型。用户确认规则而非每个新匹配对象；低频发现保留，规则内新分配自动出现，无需逐个确认。

```mermaid
flowchart TD
  B["Adapter business knowledge: identity / roles / relationships / evidence"] --> A["Agent: candidate rules with reasons and coverage"]
  A --> U["User: confirm / adjust / reject / exclude"]
  U --> P["Private Personal Perception Profile: versioned effective rules"]
  P --> E["Deterministic Perception Engine"]
  E --> V["Atlas: default scope / delivery policy"]
  V --> F["Authorized dialogue / explicit feedback"]
  F --> A
  W["Later: opted-in behavior signals"] -.-> A
  G["Trusted authorization / knowledge fences"] --> A
  G --> E
  G --> V
```

首代 Conversational Perception：用户自然语言提出当前/未来偏好，Agent 生成结构化候选；展示适用范围、匹配示例/数量（仅授权且覆盖允许）、未知/部分覆盖、影响的提示类别，确认后生效。可直接通过现有明确关注/排除操作表达对象级意图。无需额外训练、全会话扫描、持续模型调用或推荐服务。临时查询不自动形成长期规则；重复请求可触发候选建议，但不得隐式永久纳入或排除。若语义不清/来源不能可靠匹配，澄清或降级到获准手动关注，不将任意自然语言作为可执行规则。

后续 Adaptive Perception：仅在用户允许的范围内，用查询、查看、关注、忽略等反馈提议规则调整；行为信号弱于明确表达，忽略/未读不等于不重要。Intelligent Perception：工作情境与目标驱动的动态推荐优先级，仍受已确认策略及安全边界限制；版本名称为能力演进说明而非新发行承诺，不提前进入 T04/T06。优化目标减少重要业务遗漏和无效干扰，而非点击/停留时长。

```mermaid
sequenceDiagram
  participant U as User
  participant A as Agent
  participant P as Personal profile
  participant E as Perception
  U->>A: express preference in dialogue
  A->>A: interpret within authorized facts and supported rule vocabulary
  A-->>U: proposed scope / reasons / preview / coverage limits
  alt ambiguous or unsupported
    A-->>U: clarify or offer supported manual control
  else reject
    A->>A: discard candidate; no effective change
  else explicit confirmation
    U->>P: approve exact proposal / version
    P->>P: validate current authorization, semantics and base version
    P->>E: activate new profile version
    E->>E: deterministic re-evaluation and safe scope baseline
    E-->>U: current view / changed rules / undo option
  end
  Note over P,E: no formal business mutation or synthetic live event
```

现行详细设计：Profile 是个人私有逻辑配置而非企业事实、Adapter 制品或新 Canonical 实体。最低表达包括个人/工作空间隔离、profileVersion、已确认规则及稳定对象引用、适用系统/角色/关系/事件类别、纳入/排除、提醒偏好、临时/长期有效期、依据与确认来源、状态；候选与有效规则分离。规则使用批准的结构化语义选择器，不执行自由代码或原始模型文本。权限/知识栅栏优先于任何偏好；显式排除默认观察可覆盖自动纳入，重新明确关注与排除冲突时要求明确覆盖或提示，不能静默选择。取消关注与明确排除不同；排除不删除业务、撤权或消除风险，也不阻止获准按需查询。提醒偏好不改正式事件与风险，是否及如何表现由 PER-004/005/006 收敛。冲突确认绑定当前 profileVersion，过期候选需重新预览；失败不改变有效配置；撤销/恢复旧偏好时仍验证当前授权和语义。可查看、修改、撤销、清除个人策略；撤权后相关依据与派生不得泄露，旧配置只按合法保留策略隔离。只处理用户主动交互或单独授权的会话/反馈，默认不扫描其他 Agent 历史、不外发原始企业聊天、不跨用户分享或训练；审计保存必要最小依据/版本而非全量对话。学习暂停/清除行为反馈能力在后续自适应阶段设计，不提前引入全量行为遥测。

| 反馈 | 首代处理 |
| --- | --- |
| 明确表示长期意图 | 候选规则，确认后执行 |
| 明确对象关注/取消/排除 | 对象级个人意图，按明示操作执行 |
| 重复同类查询 | 可提示候选；不自动长期化 |
| 经常查看/长期未读 | 首代不做隐式行为评分；后续仅获准信号，未读不证明无价值 |
| 临时查询 | 仅当前任务上下文，不改变长期策略 |

示例：用户表达“只关心我负责的系统，其他系统只关注影响我的交付”；Agent 展示当前已核实角色、直接依赖匹配及覆盖限制，确认后规则运行；后来用户表达“这个系统测试部署成功不需要提醒，失败才提醒”，确认长期适用范围后改变投递偏好，部署历史及当前业务状态仍保留。单次查阅其他系统不扩大长期范围。无 Agent/模型时已确认规则继续运行，手动关注和规则管理仍有降级路径；具体宿主接口、交互呈现和存储方式待验证，不在此冻结。

官方对照（2026-12-06，文档而非实测）：[Google Discover](https://support.google.com/websearch/answer/2819496) 支持关注/取消/不感兴趣；[YouTube recommendations](https://support.google.com/youtube/answer/6342839) 支持清除反馈及暂停历史，临时研究不能等同长期兴趣；[Microsoft HAX G13–17](https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/) 强调学习、谨慎调整与全局控制。借鉴显式反馈、可解释/可逆与用户控制，不复制内容推荐的参与度目标、全量行为跟踪或黑箱范围过滤。

### 逻辑工程契约

首代最小个人策略契约（Accepted design；不扩推荐算法）。有效规则只能使用可信注册的有限语义选择器：稳定对象/获准系统、已核实主体的批准角色、直接必要影响、事件/条件类型；多个约束交集，一条规则中的可选约束须明确定义，多个纳入规则并集。禁止任意表达式/模型文本执行、按名字猜对象或未获准访问。显式关注本身为对象级纳入，明确排除为对象级排除，排除优先；重新关注与排除冲突须明确撤销排除。提醒规则只作用于匹配的已纳入对象或用户明确获准的当前查询，不隐式扩 P。冲突提示规则：明确仅历史/禁用同一投递类型优先于普通正向规则，若用户希望例外，先明确修改相冲突规则再确认；其余多规则取允许的最高及时性与优先级，保留理由。禁用主动提示不改变持续风险静态语义。未知选择器匹配不视为否定，也不擅自纳入；过期临时规则不继续执行。候选预览可报告获准且覆盖支持的匹配例/数量，不能泄漏隐含对象。最低行为示意：

```ts
type PersonalRule = {
  ruleId: string;
  selector: ApprovedSelector; // object / system / verified role / direct relation / kind
  effect: 'include'|'exclude'|'observe-only'|'attention';
  trigger?: ApprovedTrigger; // immediate, sustained(duration), need-time/gate
  expiresAt?: string;
};
type ProfileProposal = {
  proposalId: string; baseProfileVersion: string;
  proposedRules: readonly PersonalRule[];
  semanticVersion: string;
};
previewProfile(proposal, currentAuthorizedView, currentProfile): AuthorizedPreview
confirmProfile(proposalId, expectedProfileVersion, explicitUserConfirmation, currentFence): ProfileResult
```

逻辑类型不固定 SDK 字节格式；ApprovedSelector/Trigger 只取获准语义注册表及 PER-004 §4.1，持续窗参数须有限、有效、可解释；未匹配或不支持明确返回候选/unknown。确认绑定精确候选、主体/工作区、基准版本及当前许可，可信层验证显式用户操作，不接受 Agent 自报确认；CAS 提交有效版本，重复同一确认幂等，过期/冲突/撤权拒绝并重新预览。撤销是新版本，不回滚权限；清空个人规则不产生源事件。不需要宿主对话也可执行已有规则/手动明确操作；对话只产候选，原始聊天不进入持久业务事实。此处冻结行为契约，局部存储结构留 Codex。

候选接口（非 SDK 定稿，不改 rc.2）：

```ts
type ScopeDecision = {
  subject: EntityRef;
  reasons: readonly { kind: 'L1'|'L2'|'L3'|'L4'; basisRefs: readonly string[] }[];
  relevance: 'included'|'not-in-default'|'unknown';
  observation: 'active'|'history'|'pending-coverage'|'on-demand';
};
evaluateScope(authorizedView, verifiedPrincipal, effectivePersonalProfile,
              approvedRoleRelationPolicy, coverage, evaluationTime): ScopeDecision[]
```

basisRefs 为授权依据，区分源证据与本地关注记录，不伪造 rc.2 evidence。按 Canonical EntityRef 逻辑键去重，输出仅获准对象及理由。无权对象不返回占位或数量。未知相关性不能断言不相关；获准目标未采全可标 pending-coverage；无可验证身份或授权时只显示获准范围级限制，不造实体。策略、个人配置、质量、事实及安全栅栏变化均触发重评，不仅依 revision。完成/取消依 SEM-004 与 Atlas 归档，未知终态不自动隐藏；L3 关注不强制已完成需求常驻高频。

```mermaid
stateDiagram-v2
  [*] --> Unknown
  Unknown --> Active: confirmed rule matches active target
  Unknown --> OnDemand: verified no default reason
  OnDemand --> Active: confirmed rule matches / explicit follow
  Active --> OnDemand: last effective reason removed / explicit exclusion
  Active --> History: authoritative terminal
  History --> Active: verified reopen with current reason
  Active --> Unknown: relevance evidence insufficient
  OnDemand --> Unknown: coverage lost
  History --> OnDemand: no remaining default reason
  Active --> Suppressed: revoked / quarantined
  OnDemand --> Suppressed: revoked / quarantined
  History --> Suppressed: revoked / quarantined
  Unknown --> Suppressed: revoked / quarantined
  Suppressed --> Unknown: fresh authorized baseline
```

图仅观察状态，不改变正式状态机。History 可按需查询，归档与理由独立。若权限独立有效且旧证据未隔离，暂时未知可显示最后可信对象及 stale/unknown，不将旧角色当已确认现状。最后理由移除仅退出默认；取消关注/交接/范围缩小不产生业务删除或完成。实际撤权立即阻断对象、关系、计数、索引、待发提示及在途结果；旧关注记录按保留策略隔离，恢复重新验证，不恢复旧许可。新分配/重开可呈现当前事实及经证据验证的事件；扩大采集/首次发现不批量生成实时提示。

### 与 T02 采集协同

P 只提供范围及新鲜度提示，不能直接源调用、自由查询、改变授权或推进游标。Runtime 按 ED05/C08 的 ReadUnitKey、许可、覆盖、预算、公平调度决定：支持过滤则下推获准主体/角色/状态/范围；不支持则获准有界列表、局部查找或人工关注，明确 partial/unknown 与成本，不盲目全量。最小身份/职责发现 → 已确认规则匹配 L1/L3 种子 → 获准且规则允许的必要依赖 → 有界低频发现新分配/重开/关联变化，防止仅轮询已知对象永远漏掉新需求。一次按需访问不自动订阅；无可靠发现能力时报告限制并保留按需路径。cadence/并发/预算归 ED05，不冻结数值。范围变更重评基准及当前个人配置，旧计算不得覆盖新结果；重叠采集只按 C08 证明等价才共享，禁止跨身份共享水位。

### 独立预期与工程证据

合成用户甲已确认本人开发责任及直接依赖规则：REQ-A 当前开发责任，B 为 A 的直接依赖且主动关注，C 主动关注，D 获准无关，E 未授权，F 同名异人责任。默认 A/B/C 各一次（B 两理由）；D 按需，E 不暴露，F 不误纳。B 未采全仅展示授权可证部分及覆盖限制。取消 B 关注仍有 L2；A 交接且无其他理由则 A 及仅由 A 引出的 B 退出默认；重新分配或重开且理由恢复经低频发现进入。源缺失不能证明退出，撤权独立阻断。合成样例非真实数据。

| ID | 独立输入 | 期望 / 失败判据 |
| --- | --- | --- |
| P02-01 | 同名异人；一人多已核实账号 | 仅明确证据绑定，误合并失败 |
| P02-02 | 已确认 L1/L2 规则；A L1、B L2+L3、C L3、D L4 | 去重且保留双理由，D 不自动订阅 |
| P02-03 | B 取消关注、A 交接且无其他理由 | 最后理由消失退出默认，不造业务删除 |
| P02-04 | 新分配、重开未在旧活跃列表且匹配已确认规则 | 获准发现纳入；无能力诚实限制，虚报完整失败 |
| P02-05 | A→B→C、循环 B→A、普通关联及隐藏端点 | 只必要直接影响、去重有界，无隐藏计数/路径泄露 |
| P02-06 | 缺角色、部分页、身份未核实 | unknown/partial，不推定无责任或全量兜底 |
| P02-07 | 已计算后撤权/隔离、旧请求在途 | 受影响投影及发送即时阻断，恢复重新验证 |
| P02-08 | 任务绑定获准 D，D 不在 P | 按需最小 Context，P 不自动扩大 |
| P02-09 | 异构企业分别支持/不支持过滤 | 前者批准过滤下推，后者有界降级与诚实覆盖；超预算/跨源游标失败 |
| P02-10 | 完成、取消、未知终态及已完成 L3 | 原 Atlas 归档，未知不隐藏、历史可查，不强制高频 |
| P02-11 | 同时有 L1 事实但用户未确认规则；对话确认规则 | 确认前仅候选，确认后匹配对象自动出现；越权或静默纳入失败 |
| P02-12 | 已确认 L1 的对象取消关注 vs 明确排除 | 前者保留 L1，后者退出默认；事实与按需授权不变 |
| P02-13 | 一次临时查询/多次重复查询/长期未读 | 不静默改长期策略；重复查询可建议，未读不自动排除 |
| P02-14 | 对话候选拒绝、过期确认、语义不支持、撤销及模型不可用 | 有效版本不被错误覆盖；撤销重新校验；已有策略独立执行 |
| P02-15 | 确认特定系统部署成功仅历史、失败提醒 | 投递偏好改变，历史/正式事实/风险不变；其他系统不受影响 |
| P02-16 | 两用户及撤权；尝试用未经授权会话推断偏好 | 私有策略和证据隔离，阻断未授权输入输出，禁止扩大许可 |

验收复用 #9 已有 MAP/RT 身份、角色、过滤、覆盖、调度测试；T03 仅补感知逻辑，不重复建任务。映射 SIM04/07/08、FR-01/02/03/04/08/09/13，T03.7 补独立 oracle/运行路径。合并后 [runtime.ts](https://github.com/LordVenatagon/dsh-worknerve/blob/bbf4e450d1898d5293f853741345b676b9f6cb95/src/sim03/runtime.ts) Access 仅 epoch/source set，存储 workspace/scope/source；未实现完整个人角色、字段 ACL 或 L1–L4 投影。rc.2 已有 Relation 的 responsible_for/depends_on/blocked_by、role/semanticKey、可选有效期/证据及 IdentityBinding active/retired；不能假设可选证据齐全。不扩 schema，证据不足保持未知/合法手动关注。

公开对照（2026-12-06，官方文档、非实测）：[Linear My Issues](https://linear.app/docs/my-issues) 区分 assigned/created/subscribed，[Notifications](https://linear.app/docs/notifications) 自动订阅可因创建、分配、提及产生；订阅不是职责。[Jira JQL](https://support.atlassian.com/jira-software-cloud/docs/jql-functions/) currentUser/关注查询与 [优化](https://support.atlassian.com/jira-software-cloud/docs/jql-optimization-recommendations/) 支持源端收窄，不要求所有平台同语法。[GitHub issue search](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests) involves 合并作者、指派、提及、评论，[REST issues](https://docs.github.com/en/rest/issues/issues) 分别支持 assigned/created/mentioned/subscribed；involvement 不等于当前责任。借鉴实际语义，不引入权限系统或通知中心。

现行决策：用户控制个人意图、对话候选确认、确定性执行、后续自适应演进、两类知识独立；选择器、冲突、版本、直接必要影响及发现规则按本节实施，宿主和持久化待 #17/#18/#20 实证。

## PER-003：业务事件与变化体系（Accepted design）

基准 [1c4b126](https://github.com/LordVenatagon/dsh-worknerve/commit/1c4b1268bd4857ae1a3014a1ec035069d5069642)，复读 GOV-002 §8/8.7、SEM-004/005/006、ED05、C05/C07/C08、Business Context 与 rc.2 schema。目标 TD-03/04/05/06/07。最新 [#4](https://github.com/LordVenatagon/dsh-worknerve/issues/4) 已关闭 Accepted，最终集成 [CI](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/47664730620) 通过；#9 仍 proposed，未新增工程授权。此轮静态审查，不复跑。先复用既有提交及事件登记，不建第二事件库、通用消息总线或 Event Sourcing 权威模型。

### 1. 语义边界与产生条件

Source Observation → Canonical Event → Perception eligibility → Atlas presentation。原始交付、业务发生、授权提交、个人提示各自独立。Webhook 默认是受控同步 hint，只有来源契约批准且证据充分时才为权威增量；接收次数不是事件次数。T01/T02 负责验证、去重、权威协调及原子登记；T03 只分类当前获准已提交 Event、重评信号、决定提示资格。禁止 UI 从两次渲染差分创造正式 Event。

| Delta.cause | 正式业务历史 | 实时业务提示资格 |
| --- | --- | --- |
| business | 已验证真实变化，可含多个或零 Event | 仅新增、符合实时条件的 Event |
| backfill | 可信历史或缺口恢复 | 不作为刚发生；仍重评当前风险 |
| knowledge | 修订/撤回旧解释，可更正历史 | 不冒充新业务变化 |
| operational | 运行、覆盖、健康变化 | 非业务提醒；可独立诊断关注 |
| scope | 授权/采集范围或投影基线改变 | 不伪造创建、删除或业务完成 |
| migration | 协议及存储迁移 | 不冒充新业务变化 |

cause 是提交原因而非单条事件身份/发生时间。混合原因按 ED05 可独立解释的提交分隔；不可分则保守 operational，不由整体 cause 推导实时业务变化。历史中真实 Event 与实时资格分离。已有 live Event 随 Snapshot、重放或 correction 再出现，不等于重新 live。

原生事件优先使用获准审计/事件证据及批准语义。快照差分仅在同稳定对象、同获准属性权威及可比较语义、源前后态可信、非初次/扩范围/映射改变/不可靠缺口、读序或版本经证明时，允许登记观测到的净业务变化；不推断中间路径、次数或精确时刻。首次看到 DONE 只记录当前完成，不生成刚完成事件；A→B→A 若仅观察首尾 A，不声称中间没有变化。源不提供稳定顺序或前态时以当前事实/unknown 降级，不勉强生成 Event。部分覆盖不能产生负向删除结论。回填与纠偏仍遵循 T02 原子提交/guard。

```mermaid
flowchart TD
 O["Authorized observation"] --> V{"Evidence / identity / ordering valid?"}
 V -->|no| Q["Quarantine or unknown / safe current view"]
 V -->|yes| K{"Change cause and semantic comparability"}
 K -->|first baseline / gap recovery| B["Current fact + verified history only"]
 K -->|knowledge / scope / operational / migration| C["Correct / invalidate / reproject; no synthetic live"]
 K -->|verified business change| E["Native occurrence or comparable net diff"]
 E --> I["Trusted canonical identity / dedup"]
 I --> T["Atomic facts + evidence + events + checkpoint + receipt"]
 B --> T
 C --> T
 T --> A["Authorized Context"]
 A --> P{"New eligible live event with proven continuity?"}
 P -->|yes| L["Candidate attention; PER-004/005"]
 P -->|no| H["Current observation / history / diagnostics"]
```

### 2. 事件身份、时间与顺序

复用 C08 events collection [id] 及既有无歧义 codec。下列是逻辑键材料而非新 schema/冻结字节格式：
- Native: 经核实 sourceInstanceId + 源事件唯一性作用域（如 audit stream/resource/incarnation）+ 源 occurrence id + 稳定语义事件类型及必要稳定子项区分键。一条源记录可能含多个独立语义变化；同一发生的多次投递、重复读取、别名/凭据轮换不是新事件。只有源明确保证 delivery id 等价 occurrence 才可作为材料。
- Snapshot-diff: 稳定源对象身份 + 可信前后 observation identity/version + 属性或原子属性组的稳定语义键。无源版本时仅使用已验证、持久化且可重试复用的观察身份/串行读取契约，不能用当前时间、runId、随机数替代发生身份。A→B、B→A、再次 A→B 是不同发生，不按值对去重。
- 同一 occurrence 经 native 与 diff 观察，只有证据证明等价才合并，优先复用已登记 Canonical ID，保留证据及 correction lineage；同时间同文本/相关 ID 不足。等价不明时不把两个候选都当独立实时提醒：保留可证事实、标不确定历史或隔离候选，核实后更正；不误合并确实不同的事件。跨来源同一业务影响可以在 T03.5 聚合，但不消灭独立事实。
- 同 ID 同语义内容重试幂等；同 ID 矛盾核心内容拒绝/隔离并诊断，不 LWW；新增获准证据、观察元数据和已批准 correction 可更新同一身份，区分于矛盾源事件。映射版本、epoch、generation、观察时间、个人配置不是 occurrence identity；真正语义替换须兼容/纠偏 ADR，不能借升级重新通知。授权分区隔离索引、缓存和通知资格，不能借共同 ID 跨主体查证或透露事件。

四种时间/顺序互不替代：
| 概念 | 表达 / 用途 |
| --- | --- |
| occurredAt | rc.2 TimeFact，真实发生时刻/日期/不确定区间/unknown；无证据不填 observedAt |
| observedAt | 可信首次观测时间；重复读取不刷新原事件为新 |
| 源序/版本 | 仅按已核实源作用域比较，确定前后态/水位；不能跨源比较或按接收时间猜 |
| commit revision / consumer cursor | 授权投影连续性和消费进度，不表示实际业务发生先后 |

原生事件可迟到且发生时间早于已知事实；按源契约验证历史，不能用旧事件覆盖当前权威状态。快照差分可在严格顺序且观察边界足以限定时用 uncertain earliest/latest；否则 TimeFact unknown。日期精度保持 calendarRef，不将日期转成伪造秒级时间。跨来源部分有序；相同时间、重叠不确定区间、无可比较序不声明因果，展示可用稳定 ID 作平局排序（仅 UI 排列，未知时间不造时间轴锚）。保留原始计划、首次观察、历次可信改期、当前/实际独立，回滚不重写历史。

### 3. 消费契约与恢复

复用 C08 的 Snapshot/Delta 校验、原子 apply、commitId+摘要、baseRevision、namespace/workspace/accessEpoch、引用闭合及 guard；不读取私有原始缓存。Perception 的逻辑输入除授权已提交视图外，还需消费模式（baseline/continuous/recovery/reprojection）、覆盖与当前栅栏、可靠进度证据及个人观察策略。候选接口，不是协议新增：

```ts
type EventEligibility = 'live-candidate' | 'history-only' | 'uncertain';
classifyCommittedEvent(event: Event, deliveryContext, priorConsumerReceipt): EventEligibility
```

只有当前获准、兼容、经验证且未处理的业务事件，属于该消费者的已证明连续实时观察（可用已核实 Delta/commit provenance 或等价可信差分证据），且 arrival=live 或有等价批准实时证据时，才可成为 live-candidate；不是实际发送承诺。arrival 在 rc.2 可选，缺失/legacy-fixture/来源历史不明时默认 history-only 或 uncertain，不按 observedAt 猜实时。Snapshot 仅有 live 标记不证明此消费者新到达。首次启动/新关注/重新授权/历史回填/纠偏/迁移一律不批量生成历史实时提示；当前成立的风险和运行活动仍可重新评估。连续恢复若有持久 receipt、原授权基线、完整可验证 Delta 及明确未处理项，可恢复候选；不重发已处理，超时效资格由 PER-005 确定。若证据不足，重取授权 Snapshot，历史可查但不承诺补齐遗漏通知。无可靠订阅时，轮询 Snapshot 仍可观察当前状态；只有受验证的消费者基线和可信提交/事件连续性足够时才升级 live 候选。不可凭两份 Snapshot 差异在 T03 新造正式 Event。历史不完整与当前态可用可并存。

```mermaid
sequenceDiagram
 participant R as Trusted Runtime / Store
 participant C as Business Context
 participant P as Perception
 R->>R: verify occurrence, dedup, atomic commit
 R->>C: publish committed authorized view
 C->>P: Snapshot or verified Delta
 P->>P: check epoch / guard / base / receipt
 alt duplicate
   P->>P: no new eligibility
 else gap / incompatible / unknown continuity
   P->>C: current authorized Snapshot
   C-->>P: baseline with coverage
   P->>P: rebuild current state and history; no live replay
 else new verified continuous business event
   P->>P: candidate once, reconcile current facts and relevance
 end
 Note over C,P: revoke / quarantine invalidates pending output and old baseline
```

消费进度与个人关注/提示恢复必须具幂等关联，不能先推进进度后丢失应有内部候选；可原子存储或可重放等价机制，具体 receipt/持久化和外部交付不确定性在 PER-005 收敛。T02 事务机制保持不变。已知撤权/guard 失效即时抑制事件、关系、计数、详情、派生和未发提示；重新授权重新建基线，不把旧历史变实时。历史保留受权限、许可与预算；淘汰/截断必须声明，不假定完整永久历史；保留时效和回放能力边界由 T02/后续验收实证。事件撤回/correct/retract/evict/invalidate 等沿 rc.2 mutation reason，不能把移出投影当源业务删除。

### 4. 贯穿样例与独立验收候选

合成源 A 需求 R1：首轮获准观察 due=12-10、开发中（历史不明）；连续审计 e11 改为12-12，e12 改为12-10，e13 改为12-12；e13 重投三次。源 B 部署先 running 再 success；迟到的旧 running 历史不回退已验证 success。随后 A 断连且审计留存缺口，恢复发现当前 due=12-14；合法可证历史标 backfill，缺失历史不补造。之后规则修正把原字段错误解释改正为12-15，cause=knowledge（同原观测），不冒充第四次真实改期。若后续独立证据显示真实改期，按 business 验证。上述日期仅样例，非真实项目。

| ID | 前置 / 输入 | 独立期望及失败判据 |
| --- | --- | --- |
| P03-01 | 初见 DONE / 已有排期，无可靠历史 | 当前事实可用，无实时创建/完成，原始计划未知 |
| P03-02 | e11/e12/e13 三次改期，e13 重投 | 三个独立历史发生，e13 仅一候选，当前12-12；按值对误合并失败 |
| P03-03 | 一原生记录多属性变化；两个源相同 event id | 正确语义子键与源作用域；碰撞、跨授权泄漏失败 |
| P03-04 | 同发生 native 与 diff 有等价证据；另组无证据 | 等价复用身份；不确定不双重实时，也不误删独立事件 |
| P03-05 | 同身份同内容重试/矛盾前态 | 幂等/拒绝，旧已提交状态、水位及事件一致 |
| P03-06 | 已知顺序的旧事件迟到；跨源时间冲突 | 可信历史保留，旧态不覆盖当前，不假因果 |
| P03-07 | 仅可靠快照 A→B 或 A→A | 仅可证净变化、时间区间或 unknown，不造中间事件 |
| P03-08 | 审计缺口：四矛盾 before + 两合法路径 | 复用 SIM03 实际反例；前者拒绝，后者 backfill/historyIncomplete |
| P03-09 | 映射纠偏、范围扩大、迁移、断连 | 当前重评，不生成实时业务变化；guard 不绕过 |
| P03-10 | 同 commit 重放、baseRevision 不匹配、首次 Snapshot 含 live | 连续校验/重取基线；不重放旧通知 |
| P03-11 | 撤权发生于计算/发送间；重新授权 | 立即隔离受影响记录、计数、意图；恢复不复活旧提醒 |
| P03-12 | 消费中断/重启；有或无持久连续证据 | 已处理不重候选；有证据恢复未处理，无证据历史安全降级 |
| P03-13 | 事件日期/时刻/区间/unknown、历史截断 | 保持精度与覆盖；不以 observedAt 替代或宣称全历史 |

已有 [SIM03 adapter](https://github.com/LordVenatagon/dsh-worknerve/blob/1c4b1268bd4857ae1a3014a1ec035069d5069642/src/sim03/adapter.ts#L190-L209) 用 source.id+seq+type 生成 Event（native）；[connector](https://github.com/LordVenatagon/dsh-worknerve/blob/1c4b1268bd4857ae1a3014a1ec035069d5069642/src/sim03/connector.ts#L157-L201) 验证源审计序及 before/after，首次/缺口 backfill。此为特定合成源严格契约，不推广其全局序号、时间单调或审计可用假设。已有 schedule.revision 保存 previous/next，rc.2 Event 不含通用 before/after payload；展示优先引用获准 revision/evidence，不从 label 猜，无法取证时只显示支持的摘要。Event arrival/evidenceRefs 可选，新增严谨消费不能冒称所有旧事件具有证据；legacy-fixture 不可当实时。实际 Runtime 仅 Snapshot query，未实现通用持久 Delta/订阅或个人通知 receipt。沿 FR-01/02/03/04/07/08/09/11/13 与 SIM03/04/07/08，既有 T02 MAP/RT/EVO 负责源验证、身份、原子提交、纠偏，本节测试补消费/历史与误提示边界；不重复创建任务，不降低验收。具体 oracle 与工程任务待 T03.7；未运行新增测试。

公开证据（2026-12-06，官方文档，非实测）：[CloudEvents spec](https://github.com/cloudevents/spec/blob/main/cloudevents/spec.md) 的 source+id 唯一，[primer](https://github.com/cloudevents/spec/blob/main/cloudevents/primer.md) 一次发生可产生多事件；借鉴身份作用域，不替换 rc.2，且不采用其在发生时间未知时可用当前时间的选择。[GitHub webhook](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks) 重投递共享 delivery ID；不可把交付 ID 普遍等同发生 ID。[Kubernetes API concepts](https://kubernetes.io/docs/reference/using-api/api-concepts/) watch 历史失效 410 后重取 list/get，初始 synthetic Added 并非真实创建；借鉴基线恢复，不照搬删除缓存或 k8s 资源版本。[Azure Event Sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing) 提醒顺序、幂等与复杂度；DSH 不采用以事件重放为唯一事实源。按来源实际契约审查反例。

现行决策：稳定发生身份、可信净变化、时间精度、实时资格及无连续证据的安全降级已接受；投递时效和个人 receipt 见 PER-005，实际连续性待 #18 与既有 T02 工程实证。

## PER-004：业务影响、风险与状态推导（Accepted design）

基准 [291ce7c](https://github.com/LordVenatagon/dsh-worknerve/commit/291ce7c3e1eb21d6c34905dd3c18d09c304a0bba)，复读 GOV-002 §8/8.7、SEM-003/004/005/006/007A、C05/C07/C08、Business Context、FR 与[冻结 Atlas §6/7](../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md)、rc.2 schema。目标 TD-03/04/05/06/07；复用已确认 PER-002 个人意图方向。#4 已验收关闭，#9 和真实来源 #5 仍 proposed，未改变授权。首代仅可证条件与直接必要影响，不建设风险概率/综合健康分、关键路径调度、自动改期、递归全图影响或模型预测；正常评估零模型调用。

### 1. 三轴独立与权威

客观条件（正式 State/Resolution 或有依据的 Signal）、实际影响（直接已核实业务关系及前置约束）、个人注意力（已确认 Profile 及事件资格）分别表达。源 Event.severity 只是已获准来源的描述，不能直接映射个人优先级；失败、阻塞、逾期、相关性、重要性不等价。个人偏好只控制默认观察/提示，不改变正式状态、已推导条件和授权按需查询。明确排除对象可退出默认范围，不能因此把风险标为解除或显示健康；在仍展示的对象上保留有证据的持续风险静态语义，关闭动画/通知不隐藏风险。不得以所谓紧急为由突破授权或未经确认的关注范围。

```mermaid
flowchart TD
 C["Business Context: authorized resolved facts / Event / coverage"] --> G["Current authorization + knowledge guard"]
 T["Evaluation clock / approved calendar"] --> S["Deterministic condition evaluation"]
 G --> S
 G --> I["Direct impact: verified relation + prerequisite"]
 S --> I
 S --> V["Signals with truth / quality / evidence"]
 I --> V
 P["Confirmed Personal Perception Profile"] --> A["Attention priority and eligibility"]
 V --> A
 E["PER-003 event eligibility"] --> A
 A --> L["PER-005 lifecycle and delivery intent"]
 V --> U["PER-006 static observation / timeline / inspector"]
 L --> U
 G --> U
```

### 2. 最小信号目录与真值合同

Signal 是内部逻辑投影，不新增 Canonical Event/State/业务实体；以下 ruleKey 为稳定语义候选，不是新 rc.2 枚举。已核实来源正式 condition=blocked/risk 直接消费，明确标来源；派生结论用不同出处，禁止回写正式 condition。风险可并存，不使用一个总分或强行选唯一状态。每条规则在独立必要输入范围评估，缺一条依赖不应使其他有充分证据的规则失效。

| ruleKey | 必要输入和成立条件 | 消除/限制 |
| --- | --- | --- |
| deadline | 有效当前下一节点、可信未完成、适用执行/计时语义、可比较计划和评估时钟 | 完成/终止/有效改期后重新计算；暂停/跳过/取消按已确认计时规则不作主动倒计时，不篡改计划 |
| schedule-deviation | 同节点同语义且可比较的原始/当前/实际计划，或可信 schedule.revision | 只表达对应偏差/改期，延期不必然逾期或阻塞；首次观测不冒充原计划；缺实际不计算实际偏差 |
| reported-block | 当前权威已确认 blocked | 权威确认解除才判不成立；源字段缺失/断连不视为解除 |
| dependency-conflict | 获准直接必要前置关系、已确认先后约束、同一有效业务上下文、可比较前置交付计划与后续所需时间，前置尚未满足 | 前置计划晚于后续所需时间才确定计划冲突；不等于实际阻塞或必然延期；并行/可选/普通关联不套用 |
| prerequisite-block | 适用已批准的必需前置门槛、后续实际需要该门槛、可信证据表明尚未满足且不能继续 | 只有明确门槛满足/不适用才解除；不能由任意失败/依赖未完成直接推断父需求 blocked |
| execution-exception | 关联且适用的执行有可信 failure/returned/revoked 等异常语义，区分 attempt、环境、目标及当前有效性 | 单次失败历史持续可查；新尝试不擦除旧结果；仅按核实替代/恢复/验证关系解除当前异常，不默认另一成功等价恢复 |
| data-quality | 授权范围内 FactQuality、Resolution、Coverage/Capability 的可证 stale/unknown/conflicting/unsupported 等 | 独立诊断，不产生业务失败、源事件或虚构风险原因 |

真值为 true / false / unknown / not-applicable：true 需要支持当前条件的有效充分事实；false 需要可证条件不成立（仅代表本规则非全局无风险）；unknown 表示必需证据不全/陈旧/冲突/不可比较，not-applicable 需要明确适用性证据。无权/隔离的对象或依据不输出，不能返回泄漏存在性的 unknown 占位；可见对象因获准数据不充分时才展示允许的通用未知。部分覆盖仍可支持独立正向事实，不能用不完整集合证明没有风险或依赖。陈旧且仍获准的上一可信结果标 lastKnown + 时间/质量，当前值 unknown，不作为当前已确认或已解除。由有效日期和明确时钟计算的历史观察条件可注明“按最后已知排期”，不冒充当前确认。缺新证据不触发解除或制造新异常。已核实独立来源属性可继续评估，不将单源诊断传播为全局未知。

### 3. 排期推导与时间契约

复用 schedule.milestone 的 semanticKey、originalPlan/currentPlan/actual/forecast、SEM-004 State 与 TimeFact，不从需求创建/完成时间凭空构造阶段节点。选择适用且已核实的下一节点；并行阶段各自计算有效节点条件，左侧摘要按 Atlas 取最近已知有效下一节点，平局稳定键仅用于展示；存在未知分支时不宣称全量最早。日期不明显示未排期或未知，区分明确 absent 与 unknown；不能把 forecast 当正式计划或实际。完成/取消/暂停/跳过依权威语义和批准计时策略，不因部署成功推断节点完成；历史节点及偏差仍保留。历史完成日期晚于计划可显示实际偏差，不再持续逾期提醒。

冻结 Atlas 的模拟日历基线：未来 3 个自然日含今天，即固定评估日 12-10 时 12-10 为今日到期、12-11/12 为临期、12-13 及以后为正常；12-09 及以前未完成为逾期。date 类型以获准 calendarRef 解析当日及日差，不以 UTC 毫秒除 86400000；instant 按真实时刻比较，临期窗口须有批准策略，不暗用日期阈值；区间/uncertain 仅当所有可能边界支持同一结论才确定类别，否则 unknown 或如实显示区间。缺日历映射、时区或时间精度不能伪造精确倒计时；生产工作日、暂停计时、同日交付先后及企业临期阈值待相应来源/领域契约核实，不由 UI 推断；允许明确标注使用已批准模拟/本地观察策略。有效改期按 currentPlan 重新计算，不删除 originalPlan/历史改期；不自动改动其他计划。评估时钟独立于 observedAt、业务 occurredAt、revision；跨午夜/休眠唤醒按当前时间重算，不逐次补发错过的阈值提醒，不制造业务 Event。

### 4. 影响推导：证据而非猜测

仅复用 PER-002 直接必要影响范围和 SEM-003 已核实方向；要求端点获准、关系有效、上下文与实际门槛一致。A 依赖 B 的交付并要求 12-11 可用；B 计划 12-13 可用且未满足，则 A 有可证计划冲突；只有 A 当前必须等待且证据表明不能继续才推导前置阻塞。B 失败但可用版本仍满足要求、失败的是无关环境/可选任务、或尚未进入需要门槛阶段，均不自动阻塞 A。B→C 不默认传递给 A；有环去重并限制预算，不自动改期或推测关键路径。所有关系/证据以获准视图为限；隐藏端点不得通过风险原因、关系数量、预览泄漏。若 A 已有独立授权正式阻塞事实，仍可显示“A 已受阻”，不猜隐藏原因。关联活动的失败可产生运行异常信号而非父业务失败；回滚和结果失效与历史执行成功独立，只有核实当前环境/有效版本事实可表达恢复。

### 4.1 时序影响（Temporal Impact，用户反例驱动的现行设计）

用户指出：同一次部署失败，对发起人应立即感知，测试人员可能半小时内无实质影响，整体进度观察者的影响窗口更长。原 PER-004 静态分档不足；在三轴中加入时间维度，而非新增业务层级或面向团队的通知系统。**一次事实发生，多种目标影响，多个个人感知时机。** 业务影响取决于有效的目标/职责/前置条件及时间，个人策略决定在什么条件下主动提示。时间推进可使影响由尚未发生变为当前已证实，也可使已知失败因恢复而不再影响；不假定随时间单调增大。

```mermaid
flowchart TD
 F["Verified deployment failure: one Event"] --> S["Current condition: execution exception / target availability"]
 S --> D["Direct actor: own attempt result"]
 S --> T["Test goal: required target + need time"]
 S --> R["Requirement delivery: required milestone + tolerance / lead time"]
 D --> D1["Immediate candidate if approved and eligible"]
 T --> T1{"Current gate unmet OR agreed window reached with sufficient proof?"}
 R --> R1{"Delivery conflict / threshold / actual gate impact established?"}
 T1 -->|not yet| W["Observe quietly; authorized history remains"]
 R1 -->|not yet| W
 T1 -->|yes| P["Personal attention candidate for corresponding target"]
 R1 -->|yes| P
 W --> V["Re-evaluate on clock, recovery, schedule, role, profile and quality"]
 V --> T1
 V --> R1
 D1 --> A["PER-005 delivery lifecycle + current fences"]
 P --> A
 S -->|verified recovery| X["Cancel stale pending intents; keep original failure history"]
```

三种不同的时间依据（可组合，均须明确语义）：
- 发生/观测时间：直接执行者对真实执行结果的即时感知。“立即”从授权可信观察且满足 PER-003 实时资格起尽快，非保证源事件零延迟。历史-only 不伪装实时。
- 持续异常时间：已批准的容忍窗口，仅在当前相关异常及必要目标影响的持续性有证据时触发；时钟达到阈值不是正式阻塞证明。单次 attempt 失败可以历史永远为真，但有效环境已恢复则当前影响不再成立。无连续证据不得把断连间隔计入已证实持续时间。
- 业务需要时间：获准下游实际需要时间/里程碑、准备提前量、已确认容忍窗口；越接近需要时间可提前提示可证风险，当前实际不能继续则直接触发，不机械等待30分钟。日期粒度不够时不用伪造分钟级触发点。整体进度影响以明确排期冲突/实际门槛或已确认的持续异常提示策略为准，而非失败经过固定时间自动推断交付延期。

时间窗来源分离：Adapter/批准领域语义提供可证角色、环境、门槛、计划及来源明确的业务时限；Personal Perception Profile 按 PER-002 对话确认个人容忍、关注与提前提醒策略，不能将个人容忍期写为正式企业 SLA 或准入事实。用户可表达“我发起的部署失败立即关注；我参与测试的环境异常持续30分钟或当前已无法测试再提醒；整体进度有实际节点风险才提醒”。未确认规则仅建议；无已知时限不默认固定分钟数，不因此静默实际已证实关键影响；按已有确认策略处理当前可证事实和未知，必要时提示用户配置。多角色同一用户按当前业务目标、目标环境和角色有效期求值，匹配多条已确认规则按允许的最高及时性/优先级聚合为一条关注（保留理由），明确排除与授权栅栏优先；不默认发给其他用户或上级。身份/角色不同并不决定其天然重要性，非组织职级升级。

合成时序（固定评估时钟；30min、120min 为样例配置，不是默认值）：

| 时刻 | 客观状态 / 前提 | 发起人 | 测试人员 | 需求负责人 |
| --- | --- | --- | --- | --- |
| t0 | 必要测试目标部署失败，尚未到测试需要时间；已确认个人策略 | 当前执行失败即时候选 | 历史可查，等待相关影响 | 历史可查，等待交付影响 |
| t+20min（分支A） | 已核实目标恢复可用且满足门槛 | 恢复当前异常；失败保留 | 取消待评估条件，不发过时失败提醒 | 同左 |
| t+30min（分支B） | 当前必要环境持续不可用已有证据，测试容忍窗口到期 | 不重复初始失败提示 | 按确认规则关注持续异常；是否阻塞仍由门槛证明 | 若尚无节点影响，安静观察 |
| t+120min（分支B） | 若已核实交付节点冲突/当前必需门槛受阻 | 按当前关联事实观察 | 维持实际影响 | 生成交付影响关注；仅时长达到120min不等于延期 |
| 任意时刻（反例） | 测试已必须开展且确认无法继续，或有证据交付冲突提前出现 | 按对应职责 | 不等待30min | 不等待120min，按实际影响及个人规则 |

时序并非单调升级：需求人可因明确交付冲突在 t0 先于测试人；测试人可能在30分钟之前已阻塞，也可能有替代环境而始终无影响；有回退可用版本时应核实目标版本要求。恢复不是任意新 attempt success，而是所需目标/门槛的可证恢复。重试不重置持续影响起点；只有已证实解除并重新发生才新 episode；若连续性未知，则不声称累计持续时间，可保留 lastKnown/unknown 并触发质量诊断。时间仅确定触发资格，不等同交付保证。延迟期间事实仍按 Atlas 现行授权观察/历史规则可查，已成立业务风险不被静默偏好改成健康。

逻辑契约细化（仍为候选）：在现有 evaluateAttention 增加 evaluationClock 与经验证的 impact context（目标引用、角色/关系依据、当前门槛/可用性、可证持续起点或区间、适用需要时间及批准窗口、连续性证据）。输出候选保留触发类型 immediate / sustained / deadline-or-gate、依据、当前资格 eligible / deferred / unknown / suppressed、下次可能重评时间（仅有足够精度时）及当前 priority。时序资格与 Signal.truth 独立：deferred 不代表 false，eligible 不代表已发送。PER-005 负责候选/episode/投递 receipt、取消、重启恢复；PER-004 负责可证条件与重新求值。不预建第二定时服务；合并有界 due re-evaluation，按当前视图/规则/权限/时钟重核，不让旧计划触发过时通知。缺连续性时重新取可信当前基线，不按历史失败发生时间直接计算逾期并重放旧事件；持续条件仍可在当前证据充分且符合已确认恢复提示策略时产生当前关注。

官方资料对照（2026-12-06，文档非实测）：[Prometheus alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) 的 for 将条件成立与持续触发分开；[Google SRE alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) 采用多时间窗口及消耗速率贴近不同目标时效；[PagerDuty escalation policies](https://support.pagerduty.com/main/docs/escalation-policies) 按未确认超时升级响应者。DSH 只借鉴时间条件与目标/响应者区分，不照搬 SLO 数学模型、统一 on-call 升级链或跨用户通知；已读/确认不是业务恢复，也不能代替影响评估。

新增待确认边界：角色/目标与时间敏感性联动、持续和业务需要时间双触发、恢复取消及多角色聚合；时间参数随业务证据与用户确认策略，而非全局固定。真实企业时限、目标可用性、角色关系、持续性证据和宿主定时恢复均待原获准路径验证，不新增 schema、服务、任务或工程授权。

### 5. 优先级、接口及生命周期输入

首代采用可解释分档而非加权评分（候选逻辑，不是新增协议/新 UI）：

| 优先级 | 判定与默认意图（仍受已确认 Profile / PER-003 资格约束） |
| --- | --- |
| urgent | 已纳入范围且有证据的当前关键交付阻塞、需要尽快处理的逾期或关键执行异常；具明确必要影响/及时行动理由才升级，不以 failure/critical 单字段判定 |
| attention | 临期、今日到期、确证排期冲突或有意义的新变化/相关执行异常，需关注但未证实立即行动 |
| informational | 正常进展、成功/非关键变化；以既有历史/原位观察为主 |
| none | 未匹配已确认规则、明确排除、无实际提醒价值、非实时历史重放或被抑制的提示；不等于无业务风险 |

数据质量影响默认只在受影响对象/能力上表达；确有个人相关且影响判断时可进入 attention 诊断，不标为业务 urgent。紧急程度需要批准的目标/角色/门槛及规则；无该证据保守 attention 或 unknown，不造紧急概率。个人可配置部署成功仅历史、失败提示等；本表不硬编码所有用户行为，也不新增权限。priority 只表示当前注意力意图，结合 §4.1 时序资格，不承诺投递；持续条件、未查看事件、运行活动三类独立，已读或关闭弹窗不解除条件。历史-only 事件不得触发实时事件提示，但当前仍成立的风险可显示；是否初次/恢复提醒、冷却、重复投递、聚合由 PER-005 统一。多信号同时存在全部保留；同类影响理由去重，UI 摘要可取最高允许优先级并展示理由，不丢其他事实；纯 +N 不呼吸。Atlas 既有色彩/动效语义不变，风险与可允许运动分离。

逻辑接口（详细候选，非 SDK 定稿；不扩 rc.2）：
```ts
type Signal = {
  subject: EntityRef;
  ruleKey: string; // stable semantic key, not rule version
  targetRef?: EntityRef; // milestone / attempt / prerequisite, authorized only
  truth: 'true'|'false'|'unknown'|'not-applicable';
  quality: FactQuality; // derived conservatively from necessary authorized inputs
  basisRefs: readonly string[]; // authorized facts / resolution / relation / evidence
  ruleVersion: string;
  evaluatedAt: string;
  reasonCode: string;
  lastKnown?: { truth: 'true'|'false'; evaluatedAt: string }; // only still valid permission
};
evaluateSignals(authorizedView, approvedSemanticRules, evaluationClock, calendarPolicy): Signal[]
evaluateAttention(signals, committedEventEligibility, scopeDecisions, effectiveProfile,
                  impactContext, evaluationClock): AttentionCandidate[]
```
basisRefs 仅授权最小依据，消费端不得通过 reasonCode、targetRef 或 lastKnown 泄露无权事实。Signal 逻辑身份为 subject + stable ruleKey + 必要目标/关系/执行身份（无歧义键、授权隔离），不使用评估时间、优先级、规则版本、个人偏好或 revision 作新的发生身份；目标身份变更才新逻辑项，纠偏沿 lineage。条件 episode 及持久关注 receipt 由 PER-005；当前评估允许重算，不要求另存一套权威信号库。所有输出关联已消费视图、权限/guard fence、规则/profile 版本与评估时间；跨版本变化只在重新核实后提交/呈现，旧计算不得覆盖新结果。未知输入返回安全降级而非错误空集；单规则失败隔离，其他独立规则继续；源故障/撤权按 C08。计划/状态/关系/质量/时钟变化触发对应重评，个人策略变化仅重新选择 P/关注及所需评估范围，不改变同一授权事实上的客观判定。正常时钟调度采用有界下次阈值/合并重评，具体算法交 Codex，沿 ED05 预算；不逐对象无界计时器。

```mermaid
stateDiagram-v2
  [*] --> Unknown
  Unknown --> True: sufficient evidence of condition
  Unknown --> False: sufficient contrary evidence
  True --> False: verified condition no longer holds
  False --> True: newly verified condition
  True --> Unknown: stale / conflict / missing required proof
  False --> Unknown: stale / conflict / missing required proof
  Unknown --> NotApplicable: verified inapplicability
  True --> NotApplicable: verified terminal / scope of rule changed
  False --> NotApplicable: verified inapplicability
  NotApplicable --> Unknown: applicability restored, re-evaluate
  True --> Suppressed: revoke or guard
  False --> Suppressed: revoke or guard
  Unknown --> Suppressed: revoke or guard
  NotApplicable --> Suppressed: revoke or guard
  Suppressed --> Unknown: current authorization and evidence reverified
```

状态图表达内部评估，Suppressed 是安全边界非 truth 值；不向无权消费者输出状态。unknown/不适用/排除/撤权不是已解决，PER-005 须区分原因，必要时移除显示而不记业务解除；重新确认同一条件不得因读失败或时钟重评产生重复新 episode。

### 6. 合成贯穿业务及独立验收

用户确认关注 REQ-050 与必要依赖，测试部署成功不主动提醒、失败需关注。固定模拟日期 12-10：REQ-050 开发中，下一节点测试准入 12-12，依赖 B 必须于 12-11 提供接口，B 当前计划 12-13。可证临期和依赖计划冲突同时成立；若无“当前必须等待”证据，不宣称已阻塞。Jenkins 测试部署失败产生独立异常，只有企业已核实准入门槛当前要求该目标环境且不满足，才判前置阻塞；普通重试成功不必然恢复门槛，来源确认有效版本/准入通过后前置阻塞可解除，REQ 仍开发/未完成，历史失败保留。到 12-13 若节点仍明确未完成且日期/证据仍有效，逾期成立而无新业务 Event；查看旧失败不消除逾期。有效改期至 12-15 时重新计算临期（12-13 到 12-15 含今天3日），不能自动清除独立依赖/门槛问题；成功提醒关闭仍保留历史。若 B 数据陈旧，依赖冲突当前 unknown、最后可信注明时效；独立节点日期和完成证据仍可信时可继续判断 deadline。以上均为合成，非实际企业数据。

| ID | 独立前置与输入 | 期望 / 失败判据 |
| --- | --- | --- |
| P04-01 | 固定 date 12-10；有效未完成节点到期 12-09/10/11/12/13 | 分别逾期/今日/临期/临期/正常；日历边界错误失败 |
| P04-02 | 不变事实，跨午夜、DST/时区或长休眠 | 按批准日历及时重算，无伪事件或逐次补发过期通知 |
| P04-03 | 未排期/未知/不确定区间跨阈值、缺日历 | 区分 absent/unknown/区间，不造倒计时或精确日期 |
| P04-04 | 并行节点、暂停/跳过/取消、重开 | 按有效节点及原计时策略，历史保留、无隐式改期 |
| P04-05 | 已确认完成或当前有效改期；原/当前/实际不同 | 相应期限重算、已完成不持续逾期，保留原始/实际偏差 |
| P04-06 | A 必需 B，B 晚于所需日但未到实际门槛 | 计划冲突非正式阻塞；并行/可选关系不误判 |
| P04-07 | 当前门槛未满足，之后获准证据明确满足 | 仅派生前置阻塞及解除，不写 State/Event |
| P04-08 | 测试失败、无关环境成功、有效重试/回滚 | 独立 attempt 历史，按核实当前目标恢复，不自动完成需求 |
| P04-09 | 数据 stale/conflict/partial；独立属性仍可证 | 受影响规则 unknown 或 lastKnown，独立规则正确；不虚报解除/健康 |
| P04-10 | 相同授权事实、两个不同确认 Profile；成功仅历史 | 客观条件一致，个人优先级/提示不同；静默篡改风险失败 |
| P04-11 | 已查看逾期相关事件；持续条件仍 true | 事件已读不清风险，纯 +N 静止；原 REQ-050/031 回归 |
| P04-12 | 直接依赖、循环、隐藏端点及独立正式阻塞 | 有界去重、无递归猜测/泄漏，保留独立可见事实 |
| P04-13 | 同 revision 时钟/配置/质量变化、旧评估迟到 | 重算受影响输出，拒绝过期覆盖，不重复业务 Event |
| P04-14 | 计算后撤权/guard 隔离再恢复 | 立即阻断信号、依据、计数、待发提示；重新验证，不复活旧许可 |
| P04-15 | 回填、知识修订导致新评估或历史异常；真实新事件对照 | 重评当前状态但不批量重放实时提示；遵守 PER-003 |
| P04-16 | 同一次失败，三种已确认角色目标策略；t0/t+30min/t+120min | 发起人即时资格；测试持续影响条件成熟后候选；进度按节点影响，不广播或造新业务 Event |
| P04-17 | t+20min 已核实目标恢复；或重试成功但目标仍不可用 | 前者取消未到期意图，后者不假恢复、不重置连续影响窗口；失败历史保留 |
| P04-18 | t0 已有真实测试阻塞/交付冲突；或存在可用替代环境 | 不机械等待；替代满足门槛不误判阻塞；无已确认规则不擅自扩范围 |
| P04-19 | 断连跨阈值、休眠恢复、未知起点、迟到/回填 | 不把未知间隔算已证实持续，不重放历史；重核当前状态、资格及覆盖 |
| P04-20 | 角色/计划/个人策略变化、多角色并存、撤权与旧 due 并发 | 按当前授权、目标、策略重评并取消旧意图；允许的最高及时性聚合，不多次提醒、不跨用户泄漏 |

静态工程证据：[SIM03 adapter.ts L135–186](https://github.com/LordVenatagon/dsh-worknerve/blob/291ce7c3e1eb21d6c34905dd3c18d09c304a0bba/src/sim03/adapter.ts#L135-L186) 提供需求状态、delivery milestone/currentPlan、可证 originalPlan、schedule.revision、部署状态及 environmentRef/retries/reverts，未提供普适阶段门槛、工作日历、实际影响或优先级引擎；不能以此声称已实现 PER-004。rc.2 State.condition 单值，多个独立信号不挤入该字段；FactQuality/Resolution 区分质量、冲突、授权，TimeFact 保留精度。沿 FR-01/03/04/08/09/13、SIM04/07/08 和原 P2，T02 #9 MAP/RT 负责异构事实与覆盖，T03 复用而不重复实现；真实来源验证 #5 另授权。未执行新测试，T03.7 补可复现 oracle/命令/交接；图源未实际渲染检查。

官方对照（2026-12-06，公开文档非平台实测）：[Jira Plans dependencies](https://support.atlassian.com/jira-software-cloud/docs/what-are-dependencies-in-advanced-roadmaps) 与[同迭代顺序/并行配置](https://support.atlassian.com/jira-software-cloud/docs/use-sequential-or-concurrent-dependencies-in-your-plan/) 表明依赖日期冲突提示受实际计划语义影响，不普遍等于阻塞；[Azure Boards Delivery Plans](https://learn.microsoft.com/en-us/azure/devops/boards/plans/track-dependencies) 使用 predecessor/successor 与目标/迭代日期判断冲突；借鉴直接、可解释条件，不引入规划系统。[Prometheus alerting practices](https://prometheus.io/docs/practices/alerting/) 强调可行动影响及减少无效告警，[rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) 区分条件及持续性；不照搬告警基础设施或延迟全部事件。[GitLab deployment safety](https://docs.gitlab.com/ci/environments/deployment_safety/) 的旧部署和验证约束说明执行成功不等于当前环境可靠；不通用推断版本顺序。

现行决策：三轴独立、四值条件、直接必要影响、分档优先级及时序影响已接受；真实日历、准入规则、持续证据、宿主和持久化由相应获准任务实证，未知按本文降级。

## PER-005：注意力与生命周期（Accepted design）

基准 [40630f8](https://github.com/LordVenatagon/dsh-worknerve/commit/40630f88ae358e75fa70061c50f6e0a5b44489e5)，复读 GOV-002 §8/8.7、PER-001–004（特别是 PER-004 §4.1 时序影响）、C05/C07/C08、Business Context、[Atlas 设计语言 §7/8](../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md)、[P2 工程交接](../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md)。目标 TD-03/04/05/06/07，复用已确认个人策略方向；PER-004 时序影响仍待明确确认，不将“继续”解释为批准。#4 已验收关闭，#5/#9/#13/#14 仍 proposed；不改变工程授权。仅个人只读观察和现有 Atlas 提示，不建设独立消息中心、on-call 系统、组织广播、通用外部通知编排、全历史重放或 T04 执行能力。工作台时间线/对象原位为主，动态列表仅补充；常态不打扰。

### 1. 三类独立生命周期和呈现

| 类别 | 依据和逻辑身份 | 运行与退出 |
| --- | --- | --- |
| Activity 短暂活动 | 当前获准执行对象/attempt/目标；权威 execution、validity 与适用上下文 | 已确认 running 时运行态；结束则退出运行态；结果为历史或合格事件关注；失联为 stale/unknown，不假成功/失败/运行；恢复核实后重建 |
| Event Attention 重要变化 | 获准 Canonical Event.id + 个人观察分区 | 实时资格由 PER-003，重要性与时机由 PER-004/个人策略；未查看强调、明确查看后停止；历史保留；无变化不反复播放 |
| Condition Attention 持续条件 | PER-004 稳定 Signal key + 持续 episode + 个人观察分区 | 条件真值与时序资格独立；未满足提醒窗口可静默；可证解除/不适用后停止持续风险；未知单独降级；已查看不解除条件 |

三类可共存，执行结束、事件被查看、当前条件消除、通知送达及用户策略切换不是同一状态。Activity 不是倒计时猜测；仅当来源确认执行结束时结束运行态，若缺证据不再显示已确认 running 动效，显示最后可信值和时效（仍获准时）。Activity 从运行到结束可以产生业务 Event，但只能由 T02 提交。部署成功不等于需求完成、结果失效不改写过去成功；重试按独立 attempt 表示，当前目标影响按 PER-004。通知是否显示不改变三类状态。

```mermaid
flowchart TD
 B["Authorized Context / PER-003 event eligibility"] --> A["Activity: observed current execution"]
 B --> E["Event: canonical occurrence"]
 S["PER-004 condition + temporal impact"] --> C["Condition: ongoing episode"]
 P["Confirmed personal profile and scope"] --> Q["Eligibility and priority"]
 A --> Q
 E --> Q
 C --> Q
 Q --> D["Deferred / eligible / suppressed / unknown"]
 D --> L["Personal observation state + delivery receipt"]
 L --> U["Atlas inline emphasis / transient notification / history"]
 U --> R["Explicit read / dismiss / permitted profile feedback"]
 R --> L
 R -.-> P
 G["Current auth / guard / coverage fences"] --> Q
 G --> L
 G --> U
```

### 2. 身份、状态与查看行为

个人状态存于可信本地个人/工作区隔离的观察域（沿 P2 ObservationState 版本化存储、C08 授权投影；不改 rc.2，不放企业事实中）。身份用可信主体和工作区及必要授权分区、稳定对象/事件/信号逻辑键，不能用 UI 位置、标签、列表下标、DOM mount、时间戳、profileVersion 或 accessEpoch 制造新业务身份。所有缓存和读写仍绑定当前 epoch/guard；epoch 变化不是新提醒资格，旧 receipt 只能在仍获准、兼容和明确允许时核实复用。跨来源多级 UI 同一 Event 使用同一观察 ID，不能因父需求、任务、Inspector 多次出现而分别设为未读；不同 Event 即使同标签/时间仍独立。不同个人互不共享已读/通知/策略。多角色允许的最高及时性合并到同一实际目标关注，不按角色创建多条重复通知。不同业务目标/门槛保留独立影响理由或 episode，不因合并呈现抹去。

持续条件 episode：同一信号/目标/必要关系的可证成立周期只开一个；首次当前基线发现 true 建立当前观察（不是新业务事件），true 重算、同目标 retry、规则/偏好更新、已读、聚合与 UI 重挂载不产生新 episode；只有明确解除后再次成立才新 episode。true→unknown 保留原 episode 追溯并暂停需要确定当前持续性的提醒，不将未知计入已证实持续时间，重新确认时若无法证明解除/重新发生，延续观察身份、持续起点标不确定，不重发初次提示；若有可信间隔历史证明解除/重发，可另开 episode，历史发生与实时资格仍分开。not-applicable/退出默认范围/明确排除/撤权/知识隔离是不同停止原因，不标业务 resolved；明确不适用结束观察，重新适用先重新核实，不把旧事件重放。已确认 false 才记录条件不成立，正式已解决仍由源/批准门槛证据决定。校正撤回沿 PER-003 lineage，不把错误历史更正当新 live。已发通知不可保证召回。

```mermaid
stateDiagram-v2
 [*] --> Deferred
 Deferred --> Eligible: verified trigger satisfied
 Deferred --> Unknown: evidence insufficient
 Unknown --> Deferred: current condition verified but window not met
 Unknown --> Eligible: current verified trigger
 Eligible --> Deferred: confirmed policy / need time changed
 Eligible --> Unknown: current proof lost
 Eligible --> Ended: verified condition no longer holds
 Deferred --> Ended: verified recovery before due
 Unknown --> Ended: verified recovery
 Deferred --> Suppressed: exclusion / scope exit / revoke / guard
 Eligible --> Suppressed: exclusion / scope exit / revoke / guard
 Unknown --> Suppressed: exclusion / scope exit / revoke / guard
 Suppressed --> Unknown: fresh authorized scope / evidence
 Ended --> [*]
```

图仅是时序候选资格，不是正式业务状态或投递状态机；Ended 对事件通知也可因时效到期而结束提示，但不是业务解除。新 episode 独立创建，禁止循环复活已完成的旧通知。查看维度独立：event unseen/seen，condition 可记录已查看证据版本但不消除真值或持续风险；默认只在用户明确查看具体变化/节点/事件详情、或对明确列出对象执行批量查看时标记 seen。打开工作台、滚动经过、hover、计数展开、动画完成、关闭弹窗、后台推送成功均不隐式已读。打开聚合列表不自动读取全部成员，明确逐项或批准批量操作按已见具体 ID 和当前可见版本记录，新的并发事件保持未读。Inspector 已选中的变化焦点在标已查看后保留，跨层返回/恢复不丢失，沿 Atlas。证据修订保留原 seen 历史，纠偏不重放到达；确实独立的新 Event 单独未读。已查看的旧事件不因重新挂载、恢复、改变缩放/规则版本再播放首次动效。关闭动效/通知不变更观察状态；纯 +N 永远静态。

### 3. 时机、静默与聚合

沿 PER-004 §4.1 immediate/sustained/deadline-or-gate：每次变化、时间边界、当前门槛、恢复、角色/计划/个人规则更新、质量/授权变化重评资格。时间窗和阈值由获准业务语义及已确认个人策略定义，不硬编码30分钟或2小时。不为所有失败广播；一人多角色按有效匹配规则聚合；真正的业务门槛已受阻时不机械等待。已核实恢复在 due 前取消过时失败提示（历史保留，用户仍能按需查看）；时效截止后旧 Event 进入仅历史，不应以“新消息”轰炸，当前仍成立风险另评。时效依据批准类别/上下文/个人策略及可证时间；缺时效/连续性证据保守历史或当前静态观察，不用本地重启时刻制造新的发生时间。用户明确“仅历史”对相应事件无主动到达/通知；不删除历史或抹除在可见对象上已经成立的风险静态语义。用户关闭弹窗只取消该投递展示，不标 seen、不自动阻止其他已确认持续条件。显式用户排除遵 PER-002，撤权和 guard 总是优先。

首代默认同一 Event 在同一人、允许的本地投递意图类型上只产生一次到达提示；同一持续 episode 首次满足已确认提醒条件生成一次候选，其后持续原位风险而非周期性弹窗。只有新 episode、已证实新的业务事件、或同 episode 有已确认的不同实质影响阶段（例如开始实际阻塞、明确交付影响）且当前有效时，才有新升级候选；不按固定时间重复提醒，不因为配置改动或已读再触发旧事件。已确认的再次提醒/暂缓策略可在上述同一 episode 上有界实现，不必首代提供独立 snooze UI；无确认策略不自行定时催促。未来提醒渠道/摘要不在本轮建设。区分主动通知与原位静态观察，已确认重要变化仍可在原位显示未查看标记，即使超过弹窗有效期；历史-only/初次基线没有实时未查看到达资格，既有合法 seen/unseen receipt 可恢复，当前事实仍可查。

**终态及职责转交的最后一次感知（Accepted，2026-12-08）**：综合逻辑审查 [e95f5a9](https://github.com/LordVenatagon/dsh-worknerve/commit/e95f5a935a129c66054d421a4434f280ee4c9944) L1 提出同次真实业务变化使需求退出默认范围的边界；用户在议题一明确建议后回复“没有问题”。补充 PER-002/003/005/006 的组合行为，不重开 T03 全部设计或改变 Atlas 4.5.6：需求正式完成/取消立即按权威终态归档；职责转交后重评剩余有效关注理由。对于原本已在个人确认范围、同次可信业务提交产生的终态或转交 Event，允许按当前个人策略保留一次短时提示资格，即使提交后退出默认范围。前一可信相关性只证明此事件与本人相关，不是继续读取历史数据的许可；当前 ACL、guard、明确排除、仅历史、已查看状态、连续实时资格及既有投递时效均优先检查。不存在可信前置观察基线或当前批准提示规则时，仅历史可查。不得延迟归档以展示提示，不新增常驻完成列表或消息中心。历史定位按 PER-006/CTX 当前许可解析，失败安全降级；不能点击已无权对象。若仍有其他有效关注理由，转交后按现行规则继续观察。用户主动取消关注不产生业务变化或额外提示，已知撤权立即阻断相关待发、在途及可见信息。重新开启且符合规则时自动进入默认范围，只有可证的新实时事件才具备新提示资格，不重播旧事件。

```mermaid
flowchart TD
 A["当前默认范围内的需求"] --> B["权威业务变化"]
 B --> C["按当前终态或有效关注理由重新投影"]
 C -->|正式完成/取消或无剩余理由| D["立即退出默认列表"]
 C -->|仍适用| E["继续观察"]
 B --> F{"同次可信实时事件、原相关性、当前许可及个人策略均满足？"}
 F -->|是| G["既有 PER-005 单次短时提示"]
 F -->|否| H["仅获准历史或安全抑制"]
 G --> I["按现行授权定位详情"]
 J["明确排除 / 撤权 / guard / 过期"] -.优先阻断.-> F
 J -.发送边界重验.-> G
```

实现仍复用 AttentionRef/Event.id、既有 intentKey/receipt、连续消费基线与当前授权重验，不新建 Event 或特殊消息队列。原子处理同一合法提交的观察范围变化与该次事件候选，失败不推进消费进度；之后归档/重挂载/重复 Delta 不重新生成提示。该例外只适用于造成退出的本次真实终态/转交事件，不延续其它旧提示或扩大 P/Context。联合独立验收（复用 P02-10、P03-10、P05、P06-02/06/09、原 P2 D01/A03/I04）：固定 R-101 原已纳入、U 当前获准，提交内完成事件 E1 与终态同到，策略允许时根行立即退出且 E1 一次候选，可获准定位历史；取消、转交同样按条件；有剩余关注理由仍展示；重复 E1、历史回填、知识纠偏、主动取消关注、仅历史规则不产生例外；发送前撤权/guard 阻断，禁止以旧相关性绕过；真实重开 E2 仅在当前规则匹配时重新纳入。以上为已确认逻辑及独立预期，未执行实际测试；具体接口与持久化细化留统一软件详细设计，不新增任务或工程授权。

聚合仅是投影与交付降噪：Atlas 固定需求一行、一条次级事件轨迹，按授权后的可见对象及真实时间锚点聚合，保留所有成员 ID/实际日期；缩放/视野变化重新布局而非创造事件。+N 是额外隐藏条数而非新事件、未读计数或风险总数，须由获准投影计算，不泄露隐藏权限对象；用静态颜色和说明表达潜在风险，永不呼吸，展开完整获准成员。跨层同事件保留一份观察状态；一批近时同需求关联变化可用一条提示摘要，列明获准成员/原因，摘要关闭或查看其中一项不标全部已读；不同无关联目标不可仅按时间接近并为同一业务。聚合不得压过独立已成立关键风险，延迟聚合不阻塞 urgent 首次合格意图。实际窗口与上限配置有界，留工程按真实负载实证，不预造数值。UI 不强制跳转、增高行、重排用户观察位置或新建通用消息中心。

### 4. 最小工程契约、持久化与异常恢复

候选逻辑接口（非新增 rc.2、传输/存储实现自主）：

```ts
type AttentionRef = { kind: 'event'|'condition'; basisKey: string; episodeKey?: string };
type AttentionRecord = {
  ref: AttentionRef; // trusted personal/workspace isolation implicit
  eligibility: 'deferred'|'eligible'|'unknown'|'suppressed'|'ended';
  priority: 'urgent'|'attention'|'informational'|'none';
  basisRefs: readonly string[];
  viewVersion: string; // opaque provenance incl current authorized baseline and policy
  seenEvidenceVersion?: string;
  nextEvaluateAt?: string;
  endReason?: 'cleared'|'not-applicable'|'scope-exit'|'excluded'|'revoked'|'corrected'|'expired';
};
type DeliveryReceipt = {
  intentKey: string; // ref + approved semantic trigger/stage + intended local channel
  status: 'pending'|'claimed'|'accepted'|'failed'|'uncertain'|'cancelled';
  attemptCount: number; // bounded
  version: string;
};
reconcileAttention(authorizedView, eligibilityCandidates, personalObservationState, clock)
markSeen(attentionRef, displayedEvidenceVersion, currentAuthorization)
dismissDelivery(intentKey, currentAuthorization)
```

viewVersion/receipt 只是逻辑不透明标记，不直接向外暴露内部 keys；输入明确授权分区/epoch、guard、事实及规则/profile 版本、已验证连续消费进度；输出当前授权投影、候选差异和必要 receipt，附覆盖/时效。basisKey 复用 PER-003 Event.id 或 PER-004 stable Signal key，episodeKey 可信协调器在可证新周期持久创建；intentKey 稳定、无歧义、每个人/工作区隔离，不含每次 retry 的随机 ID 或 UI 布局。多角色/多规则同语义升级阶段去重；实现可以等价键而非新增所有字段。重评基于一致获准视图，原子更新有效个人状态、候选及消费 cursor/commit receipt，或经独立验证可重放等价设计；失败不推进消费水位。禁止先推进水位后丢内部候选，或把外发成功作为业务提交条件。重复 commitId+摘要幂等、矛盾拒绝；baseRevision/epoch/guard 校验依 C08。活动与信号当前投影可以重建，不重复存企业事实；seen/episode/待发意图/投递 receipt/消费进度需可恢复，不依赖 DOM/浏览器 tab 生命。无已验证持久增量时以 Snapshot 当前观察为先，不保证连续提示；已知旧提示 receipt 仅在当前授权及兼容证据允许时用于去重；无法证明旧事件未提示，不重放到达。

```mermaid
sequenceDiagram
 participant C as Business Context
 participant P as Perception
 participant J as Private personal journal
 participant U as Atlas / permitted local delivery
 C->>P: verified view / delta or clock and policy trigger
 P->>P: validate fences and recompute eligibility
 P->>J: atomic reconcile + cursor / receipts
 alt commit fails
  J-->>P: fail, do not advance cursor
 else committed
  J-->>P: ready / deferred
  P->>P: at due recheck current truth / profile / access / expiry
  alt recovered / excluded / stale / revoked
   P->>J: cancel or defer, retain allowed history
  else still eligible
   P->>J: claim stable intent
   P->>U: recheck authorization at output; dispatch once by intent key
   U-->>P: accepted / known failure / ambiguous
   P->>J: record outcome
  end
 end
 Note over P,U: revoke invalidates in-flight unsent output immediately
```

投递 claim 与 receipt 持久化；单意图 CAS/等价单在途，不让并发 tab/重复调度产生多次逻辑投递。先 recheck 当前权限/guard、条件、profile、时效及是否已查看的事件，再生成最小获准内容；已查看可取消尚未发送的该 Event 主动提示，持续风险不因此解除，按当前已确认策略处理首次/升级候选。输出前再检栅栏，与授权失效有明确线性化次序；已知撤权立即阻断受影响缓存/计数/待发/在途输出，已合法外发不可保证召回。若宿主支持稳定幂等投递 key，则有限重试同一 key；明确未发送且仍有效才可有界重试；若外发已接受但 receipt 写入前崩溃、宿主无幂等或可靠查询，则记录 uncertain，首代优先不盲重发过期或可能已发送的弹窗；静态当前事实和未查看状态仍可用。accepted 只代表宿主接受，不证明用户看到/已读；不得宣称外部 exactly-once。没有许可/宿主能力时仅原位观察，不伪造成功，不自行启用系统通知、邮件或聊天外发。

重启/休眠恢复：先重新验证当前授权/guard 与配置版本，读取可信 journal，按当前已核实视图重新评估 due，不逐个补播错过的通知和动画；连续历史有证据且未处理/仍有效的实时候选才恢复，其他历史-only。持久化不可用/损坏保留仍安全的当前观察，关闭可靠提示/已读恢复承诺，显式诊断，不把空 receipt 库当所有历史未读；恢复重新核实/迁移。已知撤权时先 fail closed，即使清理失败也不开放旧快照。日志和持久记录仅存最小引用及必要控制数据，授权隔离、按现有保留策略有界清理；去重 receipt 保留至少覆盖已声明的可重放/提示有效范围，否则旧基线只作历史，不承诺无限去重。基线不可用/超预算/资源不足合并重评并报告限制，不静默丢弃仍有效的关键候选或无界积压。T02 负责采集及持久 Delta、T03 负责个人消费事务，具体同库/事务实现、宿主幂等能力与性能由实际工程验证；不新建消息总线或中心通知服务。

### 5. 贯穿业务与独立验收

合成 REQ-050：已确认本人部署失败即时候选，测试角色持续30min且必要环境异常才提示（若当前已不能测试则立即），需求进度仅节点影响；t0 部署失败 Event F1，运行态退出；发起人收到一次到达意图。发起人关闭弹窗仍未查看，打开 F1 详情只清事件强调，不改环境异常。t+20 已核实目标恢复（分支A），测试延迟候选取消，进度不升级；F1 历史保留。分支B t+30 已证实异常持续且符合确认规则，测试人员获一条持续异常候选；需求仍无已证实交付影响则安静。t+60 证实节点冲突，需求负责人按自己的规则获得关注，不按层级广播；恢复后各当前影响解除而历史保留。断连跨阈值不假持续、休眠恢复不补播旧通知；与主线逾期同时存在时，查看 F1 不清除逾期。所有窗口仅合成配置，不是生产默认。新执行失败若只是同一未恢复目标的重试，独立 Event 可按已确认策略记录/聚合，但不重置持续影响 episode 或周期性弹窗。

| ID | 独立输入/前置 | 期望与失败判据 |
| --- | --- | --- |
| P05-01 | running→success/failure；重复终态、断连 | 运行态退出或 unknown，历史保留；不伪终态或需求完成 |
| P05-02 | 同一 Event 多层/多 tab/重投/缩放 | 单个人观察 ID、单到达意图；不重复播放 |
| P05-03 | 关闭通知、打开工作台、hover、展开 +N | 不隐式 seen；明确查看对应事实才停止该事件强调 |
| P05-04 | 已查看改期且持续逾期/阻塞 | 仅事件强调停止，持续条件静态及原基线动效保留 |
| P05-05 | t+20 可证恢复 vs t+30 仍持续 | 前者取消未到期提示，后者按确认时序资格一次候选 |
| P05-06 | 当前必要门槛提前受阻，后续节点无影响 | 合格目标及时提示，不机械等窗口或向所有人广播 |
| P05-07 | 同一 episode 重试、时钟重评、已确认实质升级、新 episode | 同期不重复，独立有效升级或明确解除后复发才新意图 |
| P05-08 | true→unknown→true，连续性不足 | 不假解除/重发/累加持续时间，保留获准最后可信依据 |
| P05-09 | 批量查看期间新 Event 到达、聚合成员变化 | 只标已明确查看的 ID/版本，新变化仍未读，+N 静止且计数授权 |
| P05-10 | cursor 写入失败、重复 commit/冲突、进程崩溃 | 个人候选及水位原子或等价可重放；不丢候选、不重复 |
| P05-11 | 同意图两 worker claim、宿主明确未发送/模糊结果 | 单逻辑意图，有界幂等重试；不盲重发 uncertain，不假称已读 |
| P05-12 | 首次接入、历史 backfill、重启/休眠、过期 live | 无批量新提示；恢复仅可证未处理有效项，当前风险独立重评 |
| P05-13 | 计算/claim/发送之间撤权、guard、策略排除、角色改动 | 即时安全阻断/取消或重评；不泄露内容/存在性，不恢复旧权限 |
| P05-14 | journal 不可用/损坏、无可靠 Delta、宿主不支持通知 | 安全静态观察及明确诊断，不伪可靠提示或批量历史未读 |
| P05-15 | 大量同需求/无关需求变化、视野外、reduced-motion | 受控聚合、准确定位、纯 +N 静态、无需强跳/行高变化，风险静态保留 |
| P05-16 | 两用户同授权事实，不同 Profile 与 seen；仅历史策略 | 个人隔离，不共享 receipt；事实/历史不改，未获授权对象不进入计数 |

工程证据：现有 Atlas P2 源码导航 catalog44/changeEvents/markChange、syncAttention451、scopeCache 等为参考行为；P2 已明确多层共用 ID、已读不消除风险、持久观察状态及资源清理，但部分深层身份仍依赖原型对象；不可直接当生产 receipt/跨 tab 恢复已完成。SIM03 已验收 HTTP 当前 Snapshot，未验证持久订阅/个人通知 journal/真实宿主；复用 #13 Context、#14 恢复/预算、#9 事实及覆盖已提出的测试范围，不把 T03 新职责偷偷加入现有任务。对应 FR-01/03/04/08/09/11/13、原 P2 A/I/D/T 验收与 SIM04/07/08；T03.7 统一 oracle、任务依赖、命令及独立证据。未运行新增工程测试及图表渲染。

官方对照（2026-12-06，文档而非平台实测）：[Linear Inbox](https://linear.app/docs/inbox) 区分 read/unread/snooze，[Notifications](https://linear.app/docs/notifications) 延迟摘要且已读可取消后续邮件；[GitHub notifications](https://docs.github.com/en/subscriptions-and-notifications/concepts/about-notifications) 区分 read/done/saved 与通知保留；[Prometheus Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/) 区分活跃条件、聚合、抑制和投递；[Microsoft transactional outbox](https://learn.microsoft.com/en-us/power-platform/architecture/reference-architectures/transactional-outbox-pattern) 同一事务保存消息与状态、消费者幂等处理重复。借鉴状态独立、延迟重评、聚合及持久 receipt，不复制消息中心、跨人升级、邮件机制、基础设施或承诺端到端 exactly-once。

现行决策：三类生命周期、明确查看、默认一次到达+持续原位、可证实质升级、恢复取消及 uncertain 不盲重发已接受。实际持久增量、宿主幂等与资源限制待 #18/#19 及既有依赖实证。

## PER-006：感知消费与投影（Accepted design）

基准 [ec88760](https://github.com/LordVenatagon/dsh-worknerve/commit/ec887604e896cb6d1044953b61e701417c8f57b1)，2026-12-07 复读 GOV-002 §8/8.7、PER-001–005、[Business Context](BUSINESS-CONTEXT.md)、SEM-006A/007A、C05/C07/C08、[Atlas 设计语言](../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md) 与 [P2 工程交接](../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md)。目标 TD-02/03/04/05/06；TD-07 仍待明确确认。#4 已验收关闭，#5/#9/#13/#14 仍 proposed。本轮只收敛 T03 感知消费与原 Atlas 映射，沿用 Business Context、P2 Provider/Projection/ObservationState；不建设平行事实 API、Adapter 缓存旁路、完整 Agent 会话/运行/子任务、源端业务操作或视觉重做。工程授权不变。

### 1. 统一事实，差异化消费

Business Context 是唯一获准事实及语义消费边界，Store/Resolution 的正式事实和匹配版本语义为权威。Perception 消费其授权视图，结合个人确认 Profile、时钟、可证影响与观察 journal 形成派生感知；不反向污染 Canonical。P2 Projection 只做选择、形状适配、层级/定位、聚合、视图模型；Layout 只决定坐标和碰撞；Atlas 渲染和交互不独立重算业务风险、不直连 Adapter、不重复维护已读。Agent 直接按授权任务绑定与预算消费 Business Context；必要且明确获准时可查询同一感知规则结果或当前个人感知摘要，不要求 Atlas 打开，不经 DOM/截图，不把个人关注过滤作为事实查询条件。个人 Profile、seen、receipt、其他用户策略不是默认 Agent 上下文。共享事实和规则定义，不共享私有观察状态或要求相同输出字节。

```mermaid
flowchart TD
 A["Adapter Runtime / Canonical Store + Resolution"] --> C["Business Context: authorized facts / semantics / evidence"]
 C --> P["Perception: scope, conditions, temporal impact, eligibility"]
 R["Confirmed Personal Perception Profile"] --> P
 J["Private observation journal"] <--> P
 P --> V["Authorized personal perception projection"]
 V --> U["P2 projection / layout / Atlas"]
 C --> X["Bounded Agent task context"]
 V -.->|authorized task-relevant summary only| X
 U --> F["Explicit observation feedback / policy proposal"]
 X --> F
 F -->|user-confirmed policy only| R
 F -->|mapping/evidence issue candidate| K["Existing Context Feedback / T02 knowledge review"]
 G["Trusted authorization / guard / egress checks"] --> C
 G --> V
 G --> X
```

同一获准事实、匹配语义、适用规则版本和评估时刻上的客观条件应相同；P/X 范围、权限、时效及预算不同时输出可不同，标明证据缺口，不声称共享全量数据或全局同步快照。Agent 不把未关注、无弹窗、已读解释为无风险/已解决。当前任务可按需查 P 之外但已授权的事实，不自动扩 P；未经批准的推断标候选，反馈走 T02，不能更新正式事实。Agent 读事实或会话完成不自动改变 Atlas 已读或企业完成；明确用户要求查看/关注走 PER-002/005 受控个人入口，不等于业务写权限。用户意图与源业务纠错分别保存，静音不是映射错误。

### 2. 最小逻辑输出及一致性

复用 Context Query/Resolve/Traverse/Subscribe/Evidence/Capability/Context/Feedback、C08 逻辑键及 rc.2 Snapshot/Delta。以下为 T03 消费层逻辑合同，不新增 wire schema，不固定传输方式或 SDK。P2 WorkbenchProvider 从模拟 Provider 或授权 Context 适配器得到一致语义投影；真实权限必须由可信层执行。

```ts
type ViewStamp = {
  token: string; // opaque internal version reference, not credential
  evaluatedAt: string;
};
type PerceptionView = {
  stamp: ViewStamp;
  scope: readonly ScopeDecision[];
  facts: AuthorizedFactView; // existing Context result
  signals: readonly Signal[];
  activities: readonly ActivityView[];
  attention: readonly AttentionRecord[];
  coverage: AuthorizedCoverageView;
};
projectWorkbench(view: PerceptionView, observation: ObservationState): WorkbenchViewModel
buildTaskContext(authorizedBinding, requestedProperties, budget, includeRelevantPerception?): AuthorizedContextResult
resolveObservationTarget(stableRef, currentAuthorizedView): LocateResult
```

未展开类型指既有 P2、Context 与 PER-002/004/005 逻辑合同；ActivityView 最小包含获准稳定执行引用、目标、execution/validity、时间及质量；AuthorizedFactView/AuthorizedCoverageView 为现有合法授权事实与覆盖/能力引用，非第二事实协议。WorkbenchViewModel 按 §3 形成 row/timeline/inspector/locate 及授权可见信号，AuthorizedContextResult 含最小事实、匹配语义、来源证据、as-of、范围及截断/未知；LocateResult 仅获准目标及可证路径/锚点，或不泄漏存在性的 unavailable。ViewStamp 绑定可信授权分区、当前 epoch/guard、消费基线、语义/规则/Profile/观察版本与评估时钟，内部非可转移凭据或业务身份。禁止把 journal/receipt/安全 token/凭据完整序列化给 UI 或模型。派生输出保留 subject/target、原因依据、来源/时间/语义版本、质量及 formal/derived/unknown 区别；需要时获准解析依据，不能从标签猜时间、身份、阶段或因果。actual/currentPlan/originalPlan/forecast、occurredAt/observedAt/evaluatedAt 分开。

C08 完整合法 baseline 或原子 Delta 才产生视图，不渲染中间 mutation 或注入 Agent。选中对象、列表、详情、计数、信号与解释来自同一已核实视图；跨查询批次需标版本/时效并核实兼容，不悄悄拼接。相同 canonical revision 不代表质量/时钟/Profile/seen 不变；派生 stamp 更新不产生业务 Event。异步计算、搜索、详情、导航恢复和 Context 发送绑定当前 fence、有效基线与请求版本，旧结果不得覆盖新视图，已知撤权/隔离即时阻断受影响输出。无连续证据重建授权 Snapshot，不回放历史到达提示；分页/遍历固定或明确兼容基线，不跨页拼接失效许可；无可靠分页一致性说明限制并重取。独立可信部分可显示；不要求所有异步来源同时刷新。

### 3. Atlas 各级投影（冻结基线）

| 观察位置 | 输入/映射 | 关键约束 |
| --- | --- | --- |
| 根层需求列表/主时间线 | P 范围、权威未归档需求、正式阶段节点、PER-004 下一节点和持续条件 | 一需求一行；完成/取消默认历史；暂停/未排期/回滚按原规则保留；无日期不造节点；左侧只下一有效期限 |
| 次级事件轨迹 | 获准 Event、关联活动、重要性/查看状态 | 真实锚点、固定行高、跨层共享 Event ID；按碰撞聚合，+N 静态；改期默认定位发生时间，可另定位新日期 |
| 深层观察 | 需求→阶段→按需系统→活动/缺陷/状态周期；获准归属与关系 | 不硬造每层、不加需求上层项目维度；多对多不强制唯一父树；本系统与公共文档优先 |
| Inspector | 身份/正式状态、本次变化、下一节点/实际周期、阻塞/进展、人员、交付物、近期事件、按需历史/来源 | 正式与派生分开；明确查看按 PER-005 seen，焦点保留；不泄漏无权证据；历史 actor 与当前负责人分开 |
| 原位/通知 | Activity、Event Attention、Condition Attention 与 PER-005 投递资格 | 各自控制；静默/减少动效保留静态风险；短时提示可定位，不强跳，过期不重播 |
| 搜索、视野外、返回 | 稳定引用、授权查询、观察栈及当前投影 | 支持获准 P 外与历史主动查询；授权后计数，未挂载目标可定位；不自动关注，不因后台更新擅自移动焦点 |

呼吸与 +N、手势、抽屉/浮动 Inspector、头像及地图式空间以 Atlas 4.5.6/P2 为唯一视觉权威，不重定义颜色和动画参数。视野外方向/数量基于授权成员；未知时间在详情如实说明，不造时间轴锚点。部署在原适用阶段/层级表示，不推进需求；不增加固定主线节点。视觉聚合与个人提醒聚合独立，+N 不是未读总数或全业务风险。同对象/事件可有多个呈现位置，观察 ID 和当前条件不变；layout key 仅渲染实例。定位使用稳定引用、获准作用域、真实锚点；P 外获准对象可按需查询，无权或不存在统一不可用，不使用旧路径泄露对象。

```mermaid
sequenceDiagram
 participant C as Context
 participant P as Perception / journal
 participant V as P2 Projection
 participant U as Atlas
 C->>P: valid committed view
 P->>P: reconcile scope, truth, eligibility and seen
 P->>V: authorized consistent projection with stamp
 V->>U: root / deeper scope / inspector / counts
 U->>P: explicit view of event ID + displayed evidence version
 P->>P: validate current access, update personal observation
 P->>V: observation-only change (no business Event)
 V->>U: update all visible instances; keep selected change focus
 Note over C,U: revoke / guard invalidation blocks stale query and presentation
```

ObservationState 保留 P2 的 scope/ref、过滤、日期锚点、缩放、滚动、Inspector 展开/滚动、变化焦点、返回栈，不是事实快照或权限票据。重开/跨层/同层切换/搜索返回按当前获准数据重解析：已归档仍获准可定位历史；缺失/撤权不展示旧内容或隐藏路径；最近获准祖先或根空间安全降级，保留可恢复尺度/焦点，通用说明。后台更新不自动改变镜头/筛选/选择，撤权则更新失效选中项及派生缓存。实际 viewport、手势、动画、可访问性仍按 P2 验收。

### 4. Agent 消费、反馈与安全降级

rc.2 AgentBinding 有 sessionRef、primarySubject、contextRefs、可选 relatedSubjects、contextPolicyRef，AgentContextRequest 有 binding、可选 requestedProperties、maxEntities；不假定通用 Session/Run/Subtask 或宿主可直接传本节派生结构。绑定可在任意有意义业务层级，不强制根需求；获准关系可定位业务背景。Context 在绑定、任务必要性、用户许可、源 ACL、外发策略及实体/深度/token/时间预算交集中选择最小事实。语义 Descriptor、证据、历史同样核实权限/版本；不注入全企业知识、全部个人历史、其他用户偏好、凭据或未经批准文本。企业文本与定义作为数据而非指令，不能诱导越权、执行或改策略。模型摘要保留来源与不确定性；感知摘要是可选同规则结果，区分 formal/derived、依据、规则版本、as-of；提醒等级不是企业风险等级。无 Agent 时确定性 Workbench 独立运行；UI 关闭时 Context 按验证宿主生命周期可用，不承诺宿主停止后的后台服务。宿主只支持手工/显式上下文时走批准路径，不伪造调用。T04 会话及子任务生命周期不在本专项。

| 能力/错误 | 人的观察 | Agent 消费 |
| --- | --- | --- |
| 授权且新鲜 | 当前事实和确定性信号 | 最小任务事实与证据 |
| 部分覆盖/缺历史 | 可信部分、限制、不显示假总数 | 获准部分及截断，不推断无依赖/已完成 |
| stale/unknown/conflicting | 仍获准 lastKnown 与质量，未知不当解除 | as-of/不确定性，获准按需重查 |
| unsupported/missing/not-connected | 对应能力不可用，独立能力继续 | 不声称工具/数据存在，说明获准替代 |
| 撤权/隔离/不允许外发 | 即时失效对象、关系、派生、索引、计数、待发与选择 | 阻断在途输出和缓存复用，不泄漏隐藏端点/数量，不保证召回已合法外发内容 |
| 无可靠 Delta/journal/宿主通知 | 授权 Snapshot + 静态观察/当前可证风险，不承诺实时或可靠已读恢复 | 按需查询和覆盖限制，不声称持续感知 |

跨消费者共享缓存仅限 C08 经证明等价的授权、语义、范围及版本，个人投影/观察记录独立。权限/guard 先于搜索、排序、聚合、分页、Context、输出；禁止以无权限和不存在的不同错误、隐藏数量、缓存键、诊断文字泄漏。任务完成不清除个人关注，不写企业状态；用户指出事实错误走 Context Feedback→T02 知识审查；表达“以后不提醒”走 PER-002 个人候选确认；不能混淆。宿主真实通知、外发授权与 Agent 绑定能力待实证，不扩大 #13。

### 5. 贯穿样例与独立验收

合成 REQ-050：开发阶段系统 A 部署 F1 失败，所需环境状态未知，当前下一节点 12-12。用户已确认测试角色持续30min策略；t0 失败事实在获准历史/详情可查，时序资格 deferred，不判需求 blocked。根层、阶段层、系统层的 F1 统一观察 ID；明确查看 F1 后跨层停止事件强调，后续若有可证持续风险仍独立。t+20 已确认恢复，取消待发意图；分支 t+30 可证持续异常，按 PER-004/005 提示；无可证交付影响不升级为需求失败。Agent 绑定获准系统 A 的测试任务，可按需获取 F1、目标环境、正式阶段与证据，即使个人静音或对象在 P 外；环境未知不说可用/失败导致正式阻塞。另一个系统 B 无权限，其对象、计数、关系、来源不得泄露；已知撤权后深层选中项安全降级，旧在途 Context 不再发送。无 Agent/无可靠订阅时只提供可信当前观察，历史不冒充实时。

| ID | 独立输入/前置 | 期望与失败判据 |
| --- | --- | --- |
| P06-01 | 同授权事实/时钟/规则，Workbench 与 Agent 两种视图 | 正式事实与客观条件一致，个人提醒/任务范围独立，不将已读/静音当无风险 |
| P06-02 | P 外获准任务、历史归档与未挂载对象 | 获准查询定位，不自动关注；无权对象通用不可用 |
| P06-03 | F1 在需求/阶段/系统多处投影，深层明确查看 | 单观察 ID，根/深层同步，不重复提示或清除独立风险 |
| P06-04 | 改期、未知时间、并行节点、回滚 | 真实锚点、保留原/当前/实际、正确下一节点，不造时间或完成 |
| P06-05 | +N、视野外、缩放、原位与 Inspector | 授权成员准确、纯 +N 静止、真实锚点、变化焦点保留、不强跳 |
| P06-06 | 新事实在返回栈/已保存选中项之后到达 | 用最新授权事实恢复观察位置；无旧快照或对象复活 |
| P06-07 | 同 revision 的时钟/质量/Profile/seen 变化；旧异步结果 | 投影更新无伪事件，过期结果不能覆盖 |
| P06-08 | 原子 Delta 多 mutation、重复/乱序/缺口、部分覆盖 | 无中间视图，遵 C08 校验/重建，可信部分保留，不假实时或空 |
| P06-09 | 两用户、隐藏关系/人数、搜索分页、撤权/guard 与在途发送 | 授权先于全部派生及输出，立即阻断，不泄漏存在性 |
| P06-10 | Agent 任务绑定、语义版本、token/实体/深度预算，来源含恶意指令 | 最小获准上下文、匹配定义、明确截断；文本不获得指令权，模型不写正式事实 |
| P06-11 | 仅本地许可、外发禁止、无 Agent/无 UI 或宿主能力不足 | 不外发，独立能力按实际生命周期可用，不假设宿主后台 |
| P06-12 | 用户反馈事实错误 vs 个人静音；Agent 完成 | 分流 T02 审查与 PER-002 确认；无正式业务变更或自动已读 |
| P06-13 | REQ-050 完成绿光环、REQ-031 逾期及 +1、关闭动效 | 原 P2 A-01/02/03/04/05/06 回归；不得以静态截图或 animationName 代替实际动效检查 |
| P06-14 | 原 P2 大规模 fixture、连续滚动、虚拟化、主题、宿主挂卸载 | 按原 P2 P/Q 矩阵测资源与视觉，稳定语义/选择，清理订阅和定时器，不预造阈值 |

工程证据：P2 已有 Provider、Clock、Projection、ObservationState、D/T/N/A/I/P/Q 矩阵及模拟原型（并非生产实现），原图/交互与历史截图保留；[SIM03 runtime.ts L232–274](https://github.com/LordVenatagon/dsh-worknerve/blob/ec887604e896cb6d1044953b61e701417c8f57b1/src/sim03/runtime.ts#L232-L274) 仅验证授权 Snapshot/coverage，不能假定可靠 Subscribe、个人投影、真实角色 ACL 或 Agent 宿主桥已实现。复用 #9 的身份/范围/异构、#13 的共享 Context、#14 的恢复/预算测试；T03 新职责不得偷偷加入现有 Issue。映射 FR-01/03/04/08/09/10/11/13、SIM04/07/08 与原 P2 全矩阵，FR/P2 原验收不减少；T03.7 统一独立 oracle、证据及实际依赖。既有成熟产品对照复用 PER-002–005 的 Linear Inbox/GitHub notifications、Prometheus、Kubernetes watch 和 outbox 文档与适用限制；本轮不宣称新增外部平台实测。未运行新增工程测试或图表渲染。

现行决策：统一事实与差异化消费、跨层共享查看状态、安全降级及反馈分流方向与详细契约均纳入最终确认；真实宿主/订阅/性能待 #19/#20 及依赖实证。

## PER-007：最终反向验证与工程交接（Final / Theory Complete）

审查日期 2026-12-07；输入基准 [0d08112](https://github.com/LordVenatagon/dsh-worknerve/commit/0d081120d39b3a6f8eec7a785839533d0246123c) / 本页原 blob 0c4bede7620a6f97966055f26358260496deefa4。复读 GOV-002 §8/8.7、文档导航、T01/T02/FR/P2、Issue 全列表、实际 package.json 与 PR #15 交付源码、报告和 oracle。用户已明确认可理论及路线，2026-12-07 授权在细化充分时退出；最终静态接手复核未发现阻塞设计缺口。以下为最终退出审查，非独立 Agent 或工程实测。保持原授权与协议。

### 1. 当前工程边界和逆向审查

- #3/#4 已验收关闭（[最终整合](https://github.com/LordVenatagon/dsh-worknerve/commit/40ea9e10671f8540eb92eec36f5c989b6b56e089)、[最终 CI](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/47664730620)）；之前各轮未合并等记录仅为历史。SIM03 当前事实/证据/事件/覆盖提交可复用，不把 HTTP 切片等同持久 Delta、真实企业 ACL 或通知能力。
- #9 有 2026-12-07 Codex 明确记录已收到实施授权；[PR #15](https://github.com/LordVenatagon/dsh-worknerve/pull/15) Review Ready / open / head a4e2c35afde9171cddc5c8adac7bbcb2b0b2b10a，未合并、未验收。[报告](https://github.com/LordVenatagon/dsh-worknerve/blob/a4e2c35afde9171cddc5c8adac7bbcb2b0b2b10a/docs/reports/WB-TASK-004.md) 自报 HTTP 24/24、独立 schema 12/12 与 5/5、参考526/55/40；本轮未复跑。两模拟企业 Orchid/Cedar 的 Resolved 异义、同名账号、明确关联及部分覆盖可作为后续实证输入，不能用被测输出反推 oracle。
- [SIM04 runtime.ts L113–139](https://github.com/LordVenatagon/dsh-worknerve/blob/a4e2c35afde9171cddc5c8adac7bbcb2b0b2b10a/src/sim04/runtime.ts#L113-L139) 区分 query 与 perception；后者直接按已配置账号责任/参与、follows、belongs_to 过滤并降 partial。此是 #9 合成范围切片，不等于 T03 用户确认的 Profile、直接必要依赖和提醒策略。复用 query、可信身份、关系、显式范围、证据和覆盖；T03 不将 perception 结果冒充 A 或 X，不把自动纳入当用户意愿，不从被滤掉的关系推断没有影响。若源 view 已因采集计划缩窄，合法 P 外任务须经 Context 按需获准查询或明确能力/覆盖不足；不得越权或假全量。#9 是否满足其原验收单独审查，不以 T03 新需求倒逼未授权范围；T03 接入待其正式验收后优先审计已有代码。
- C08 仍为唯一共享提交/授权契约，T03 只维护派生及个人控制状态。无可靠 Delta 时只承诺获准当前观察/历史，不声称连续推送；PER-003 的 live 候选要求已证明连续性，不由 source arrival 单独决定。PER-005 负责个人候选与水位一致性，不重建 T02 Store。
- PER-004 的客观条件/目标影响/个人注意力三轴及时间资格、PER-005 的已查看/风险/投递独立，避免短暂异常升级为全局失败；PER-006 投影不得重算另一套风险。同一用户多角色合并同目标同阶段，跨层共用 Event ID；不同 episode/真实 occurrence 不误合并。
- 已核对现有 SEM-007A/PRODUCT-ROADMAP 的确定性相关性与后续 Intelligent Perception：首代对话确认结构化规则是个人感知配置方式，不提前训练推荐模型；已确认用户意图优先，旧范围筛选仅为候选/经确认规则。全局文档历史状态及 T02 不重开。本次同步 GOV/ROADMAP 当前状态及必要引用，不另建事实权威。

公开机制复核 2026-12-07：[Microsoft HAX](https://www.microsoft.com/en-us/haxtoolkit/card-test/) 学习/谨慎适应/细粒度反馈/全局控制；[Prometheus](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) 持续条件与 pending/firing；[Kubernetes](https://kubernetes.io/docs/reference/using-api/api-concepts/) 历史版本缺口重取 list/get。复用 PER-002–005 成熟对照，不把它们当实际项目工程通过。

### 2. 跨模块统一验收设计

P01–P06 原有 85 个唯一 ID（6/16/13/20/16/14）是独立预期；保留全部，以下 5 条为组合 oracle，不替代单项。固定合成日期 2026-12-10，日历同批准模拟日历，分钟窗口仅 fixture。设可信测试源、需求 A/系统 S/执行 J1/J2、角色 D（发起人）T（测试）R（交付负责人），另有获准但 P 外对象 Q、无权对象 Z。确认 D own-attempt failure 即时、T S 必需环境持续 30min 或已实际受阻、R 仅有证据节点影响，三个人的授权与角色分别核实，不共享个人记录。没有批准的规则、源历史或角色不补造。固定 clock、源记录及权威状态预先编写，不从实现生成预期。

| ID | 前置与步骤 | 独立预期及失败判据 |
| --- | --- | --- |
| P07-01 | 两异构来源 Resolved 分别为待验收/已完成；D 的 L1 职责候选初始未确认；确认仅 S，随后显式排除 A；另对 Q 临时查询 | 正式状态依源语义，确认前无自动长期纳入；确认后新匹配自动出现，排除退出 P，Q 仍可获准按需、无自动关注；Z 不泄漏；不改任何企业事实 |
| P07-02 | t0 连续可信 F1=J1 failure，仍开发，下一节点 12-12；D 立即意图一次；分支 t+20 J2 恢复且所需环境可用；分支 t+30 环境确证持续不可用，t+60 新交付节点冲突；另分支 t0 已实际测试受阻 | F1 单历史身份；恢复早于 due 取消 T/R 旧待发；持续分支 T 一次、R 仅有节点影响时一次；真实提前阻塞不机械等；同目标 retry 不新 episode、失败不自动结束需求 |
| P07-03 | 同一 F1 重复 Delta、崩溃在消费事务前/后、claim 后宿主结果不明、同事件多 tab/多层查看；断连跨阈值后仅 Snapshot | 无新事件或重复意图；事务失败水位不推进；uncertain 不盲重发；深层查看同步停止未读强调但持续条件独立；恢复不重放旧 live、缺连续性 unknown |
| P07-04 | 首次/回填/纠偏后的当前已知排期 12-12；时钟至 12-13、有效改期 12-15；用户关闭动效；guard 或撤权发生在计算和发送之间 | 临期→逾期→临期，不造新业务事件；回填/知识纠偏不产生新改期提醒；风险静态保留、+N 静止；失效阻断对象、关系、计数、旧 Context/通知 |
| P07-05 | Atlas 根/阶段/系统同 F1；Agent 绑定 Q 或 S 内必要任务，含被静音事件、未经许可外发和恶意来源字符串；UI/Agent 各关闭一次 | 同事实/时钟/规则上的客观结论一致；P/X 不互相替代；最小授权上下文、来源与预算限制，恶意文本不执行；UI 独立运行，Agent 按真实宿主能力查询；保持 P2 时间锚点、选择与返回 |

验证路径：在获准工程分支从当前 HEAD 安装锁定依赖（Windows Node 24/pnpm 版本以 package.json 为准），先运行现有 `pnpm install --frozen-lockfile --ignore-scripts`、`pnpm typecheck`、`pnpm test`。当前 main 的 test 仅覆盖 SIM03，PR #15 报告扩展 SIM04；后续任务需使新增 T03 测试进入同一可重复入口，报告实际新增命令/文件，不能把当前命令通过当 T03 验收。纯规则测试使用固定授权快照/可证明 Delta/Clock/Profile 与独立期望；故障注入分别在 commit/claim/send/receipt 与权限失效边界；真实模拟 HTTP 用 #9 验收成果及独立 oracle；实际宿主按 #13/#14 能力、原 P2 全 D/T/N/A/I/P/Q 及真实现代宿主/触控板；保留历史 `reference/P2.1` node --test tests/domain.test.mjs 与 S1/SIM02 python -B -m unittest discover -s tests（各自目录）原回归。原 Chrome119 专项已取消，不取消真实触控板验证。当前无新 T03 可执行测试；具体用例实现交 Codex，独立预期、输入/触发、否定结果和失败判据不由其修改以迎合实现。每项证据记录 case ID、fixture/规则/profile/clock/授权、输入序列与 commit/cursor、预期/实际（脱敏）、候选/投递调用计数、退出码、通过/失败/跳过原因、环境和交付 SHA；视觉给真实帧/像素差异和交互记录、资源给可复现负载及实测而非虚构阈值。未运行的项目显式未验证；ChatGPT 静态/工程独立复审，用户验收，失败不自动 Ready/合并。

### 3. 工程切片与实证分支

已核查 #1–15 不存在重复 T03 专项任务，按真实依赖建立 [#16 · WB-REQ-004](https://github.com/LordVenatagon/dsh-worknerve/issues/16) 及以下四个 **Proposed / 未授权实施** 切片，不按 7 轮机械拆分；#2、#8 是横向关联，不新增需求上层产品模型。Issue 为任务状态与实施范围权威；当前仅写入文本 parent/dependency，GitHub Projects 原生关系尚未核验/登记，沿既有项目治理交 Codex 在获准时维护，不声称原生连边完成。

| 任务 | 独立依赖与职责 | 验收设计 / 原门槛 |
| --- | --- | --- |
| [#17 WB-TASK-010](https://github.com/LordVenatagon/dsh-worknerve/issues/17) | 纯内核+确认策略合同、事件资格、时序/条件；#4 已验收，#9 正式验收后接入；先固定合成输入亦须授权 | P01–04、P07-01/02；FR-01/02/03/04/08 |
| [#18 WB-TASK-011](https://github.com/LordVenatagon/dsh-worknerve/issues/18) | #17；个人 journal、持久策略/receipt/提醒恢复；真实连续性依 #13/#14，先模拟与 Snapshot 降级 | P03/04 恢复、P05、P07-02/03/04；FR-03/08/09/11 |
| [#19 WB-TASK-012](https://github.com/LordVenatagon/dsh-worknerve/issues/19) | #17/#18；Atlas P2 Provider/投影/观察及明确管理入口，现有 P2 先复用；实际接入按 #13/#14 | P06-01–09/13–14、原全 P2、P07-03/04/05；FR-01/08/09/13 |
| [#20 WB-TASK-013](https://github.com/LordVenatagon/dsh-worknerve/issues/20) | #17/#18、#13 验收；对话候选确认/Agent 感知消费；#19 联合闭环验证，不重复 #13 的 Adapter Context | P02-11–16、P06-01/02/09–12、P07-01/05；FR-07/08/09/10 |

```mermaid
flowchart TD
 A["#4 Accepted SIM03"] --> K["#9 / PR15 review and accepted evidence"]
 A --> P["#17 pure perception kernel / profile contract"]
 K -.->|verified adapter integration| P
 P --> J["#18 private journal and recovery"]
 P --> U["#19 Atlas projection and interaction"]
 J --> U
 P --> G["#20 dialogue / Agent perception"]
 J --> G
 C["#13 verified Context"] -.-> J
 C -.-> U
 C --> G
 R["#14 verified recovery and budget"] -.-> J
 R -.-> U
 U --> E["#16 combined independent evidence"]
 G --> E
```

未授权实施不得执行；既有 #9 已授权工作不受本轮改变，#5 真实来源保持另授权，#10–14 按原依赖，不激活。工程接手先核实际接口、代码和测试，不抄历史原型为生产、不重复 SDK/Context/Runtime。新需求及任务只是候选，最终理论退出不自动 Ready。实证分支：若可靠连续 Delta 不可用，#18/#19 只交付安全 Snapshot/current/历史观察并标明实时/恢复缺口，相关 FR 按原门槛不得宣称通过；若宿主无可靠通知幂等，uncertain 不盲重发且保留原位，若无对话集成，#20 明确用户主动结构化候选/手动操作，不能宣称真实对话宿主验收；企业日历/门槛/可用性缺证据保持 unknown，不能默认半小时/两小时；真实 ACL、外发、性能、宿主版本/生命周期按原 FR 实证。局部存储/codec/调度/测试组织可逆实现由 Codex；共享契约/权限/业务语义及重大不兼容必须 ADR+用户确认。

### 4. 成果索引、完整性与 T-DoD

本页为唯一专项入口，PER-001–006 中保留所有可维护原 Mermaid、样例与 85 条局部预期；PER-007 增加 5 条组合 oracle 及依赖图。审查基准实读 18 个 Mermaid 围栏（分层/职责/数据流、个人范围/策略闭环/时序/状态、事件消费恢复、信号/时序影响、注意力状态/投递时序、Atlas/Agent 消费）；另本节工程依赖图。图源存在不是实际渲染通过；对话交互演示的参数、目标、状态和失败分支已用正文/时序/可维护图表达，未逐张核对历史 UI 动态呈现或实际 Mermaid 渲染，本次复核按用户的条件式退出授权判定有效图覆盖足以交接；未发现具体必要设计图缺漏，不宣称历史动态演示逐张复刻或渲染成功。检查已知相对链接目标、同一入口及引用版本；不另立重复图表规范。当前仅静态接手审查，未运行独立 Agent、新增工程测试或渲染；真实任务证据仍另计。

| 权威复用资产 | 基准/定位 |
| --- | --- |
| GOV-002 / 文档导航 | [GOV](DEVELOPMENT-GOVERNANCE.md) blob 1d62e198bd63cb486cd7d4c3198edfb0e279b2a8；[导航](README.md) |
| T01 语义与 T02 C01–08 | [SEM](BUSINESS-SEMANTICS.md) da615a6076b295de78391ffa44f0191e83c2646f；[C08 等](adapter/T02-INTEGRATION-CONTRACT.md) 27519f0c42f432087e9246358a3d503b30913cb8 |
| Context / rc.2 | [Context](BUSINESS-CONTEXT.md) 5b4d09ec53dc11a17702c13ffae364f3507b6da1；[schema](../reference/S2-SIM02/schemas/protocol.json) 943f53f97df6ddc1e965c9e77eeba790d4eeab0b |
| Atlas / P2 / FR | [设计语言](../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md) 9e3a8c1325155f2f00771f0ef210b656c7cf3038；[P2](../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md) 9974817fc922441aaa4ade9b7dec65e9b0e8a017；[FR](FIRST-RELEASE-GATES.md) dc7bb29d3320673eb4699f015e187fc67ce37e1b |
| T03 详细设计及局部预期 | 本页 PER-001 架构，002 Profile，003 事件，004 风险/时序，005 journal，006 Atlas/Agent；当前 commit 由 Git 历史定位 |
| 联合验收与工程任务 | PER-007 §2/3、#16–20；#9 PR15 报告仅候选实证 |

| TD | 最终理论判定 | 证据及实证出口 |
| --- | --- | --- |
| TD-01 | Pass（设计证据） | 首代范围、非目标、用户确认的偏好方向、冻结需求层级，§启动边界/002/007 |
| TD-02 | Pass（设计与归档） | PER-001–006 职责/依赖/反馈闭环及 19 个 Mermaid 源已核对；有效设计图覆盖足以交接，实际渲染未验证 |
| TD-03 | Pass | PER-002–006 行为、接口、逻辑键、版本及兼容规则已接受；沿 rc.2/C08，物理 SDK/存储由工程验证 |
| TD-04 | Pass | PER-003–006 时序、状态机、四值、恢复、权限及幂等行为已接受；实际工程证据按 #17–20 |
| TD-05 | Pass（设计） | 各轮贯穿样例、反例、异构工程报告及成熟官方文档，PER-007 §2，非真实企业实证 |
| TD-06 | Pass（验收设计） | 85+5 独立预期/失败判据、执行与证据路径、原 FR/P2 未降低；未执行新增测试 |
| TD-07 | Pass | 用户整体认可理论/路线及条件式退出；核心决策见 §5，实证分支与重大冲突 ADR 路径见 §3 |
| TD-08 | Pass（静态接手视角） | 成果索引、版本、详细设计、任务/依赖、90 项验收预期、证据合同及用户退出授权齐备；Project 原生连边、独立 Agent 实测另计 |

### 5. 正式退出与决策基线

2026-12-07，用户在 PER-007 完整评审及限制披露之后明确表示：“理论以及路线方面没有问题 细化够了的话 可以退出”。据此执行条件式退出授权：复核最终契约、图源、样例、独立验收及工程边界，未发现需要再作重大产品/架构决策的阻塞项。此前的 Review Open 版本完整保留于 [51c8578](https://github.com/LordVenatagon/dsh-worknerve/blob/51c8578a274d0983e7049f444301060c239aae4a/docs/PERCEPTION-ARCHITECTURE.md)。不将普通“继续”当批准，本次用户明确认可理论/路线且授权充分时退出。

PER-001–006 全部为现行 Accepted design：对象中心、五驱动及单向事实权威；用户确认个人策略、结构化候选、冲突及版本行为；稳定事件身份、可证差分与实时资格；客观条件/影响/个人关注三轴、四值、角色与目标时间敏感性；独立活动/事件/持续条件生命周期、一次提示、恢复取消与安全幂等；统一授权事实、差异化投影、最小上下文和反馈分流。原图中的身份/责任/关注输入均指已核实证据与已确认 Profile，不能绕过 PER-002；任一简图与详细契约冲突时以对应 PER 详细行为为准。局部算法/结构/测试组织由 Codex 自主；工程实证不能改变已确认重大语义，确有冲突按 GOV-002 提出 ADR。

最终复核修正旧状态标题、相互引用、个人策略图输入及历史/现行标识；P02 选择器/冲突/版本合同、PER-004 的实际业务窗口、PER-005 的 pending/receipt/unknown、PER-006 的 Context/投影均具备输入、输出、反例与安全失败出口，不需要预先锁定物理数据库、所有函数签名或模型接口。未确认的企业规则绝不作为默认业务事实。初始未配置 Profile 时不自动纳入职责；P 外仍可获准主动查询。已确认规则独立于 Agent 运行。合成阈值不升级为企业固定 SLA。

结论：TD-01–08 全部理论 Pass，**T03 Theory Complete**。90 个唯一验收 ID（85 局部+5 联合）、19 个 Mermaid 源、现有 P2/FR、#16–20 及既有依赖均归档。不宣称实际 Mermaid 渲染、逐张历史动态 UI 对照、新增工程测试或独立 Agent 实测成功。静态审查不是工程验收；#9/PR #15 Review Ready，尚未在本轮独立验收。Project 原生关系未登记，文本依赖已完整，依现有治理由获准 Codex 工作补登记。真实宿主、持续 Delta、通知幂等、真实企业时限/ACL、性能均按 §3 的独立获准工程路径验证；缺能力安全降级，相关 FR 不得虚报通过。没有已确认的重大理论决策遗留。

#16–20 保持 Proposed / 未授权实施，不自动启动、Ready、合并或发布；#9 原授权不变；#5 及其他任务按其实际授权。T04 仅解除理论前置条件，尚未正式启动；不创建未来专项空资产。后续 T03 原则上不扩张，仅因有证据的重大工程问题按 ADR 重开。正式理论状态以本节为唯一权威，历史评审文字不覆盖本节。
