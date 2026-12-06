# DSH Workbench — T03 感知与事件体系

状态：2026-12-06 **正式启动 / Exploring / Proposed**。用户明确启动 T03；[T02 已正式理论收尾](adapter/T02-HANDOFF-REVIEW.md)。下述启动范围、逻辑架构与推进顺序为待审查候选，PER-001 尚未获确认；不自动授予工程实施权限。T01 总体方向已确认，T02 Theory Complete，工程验证保持开放；T02 工程化需求 [#8](https://github.com/LordVenatagon/dsh-workbench/issues/8)，当前 Codex 入口仍为 #4/CODEX-TASK-01。沿用 Architecture Baseline 1.0、SEM-001–007A、ADP-001–007、Atlas 4.5.6。需求是第一代最高观察维度；不建设上层项目管理、业务流程执行引擎、通用告警平台或新的中心服务。

## 启动边界与复用基准

以 [GOV-002 §8](DEVELOPMENT-GOVERNANCE.md#8-gov-002--理论建设完成标准theory-definition-of-done--t-dod)（含 §8.7）、[文档导航](README.md)、[产品路线](PRODUCT-ROADMAP.md)、[FR](FIRST-RELEASE-GATES.md) 为约束，启动前读取 main [7024db5](https://github.com/LordVenatagon/dsh-workbench/commit/7024db5a7eda42507de9d036cfe77cf7cd240655)。本页为 T03 唯一入口，路线与治理中的原暂停/待启动表述是启动前历史，不作为现行状态。优先更新本页及已有权威资产，必要独立资产须按 §8.7 登记；不按轮次新建文件。

目标：把可信授权业务事实变成个人可持续观察的状态、真实变化和必要关注事项；在冻结 Atlas 交互与需求最高观察维度内，服务需求、任务和相关活动。第一代覆盖确定性个人范围、业务事件辨识、重要性及影响、排期/风险/阻塞观察、短暂活动与长期关注生命周期、已读/聚合/通知、Atlas 与既有授权 Agent 消费一致性。非目标：全历史重建、智能行为预测、自动业务执行、通用告警中心、团队共享观察、上层业务管理、T04 会话/子任务设计、新中心服务或全新 UI。无新的 FR 门槛、schema、工程权限或工程任务。

| 复用权威 | T03 边界 |
| --- | --- |
| [SEM-001–003](BUSINESS-SEMANTICS.md) | 稳定对象/事件身份、关系与授权；不重定义实体或关系 |
| SEM-004/005/006/006A | 正式状态维度、权威与证据、扩展语义及版本；观察推导不能回写正式事实 |
| SEM-007/007A | 授权范围、个人感知范围、任务上下文分离；责任、影响、关注、按需发现 |
| [T02 C01–08](adapter/T02-INTEGRATION-CONTRACT.md) | 可信 Runtime 负责提交，复用逻辑键、revision、epoch、generation、KnowledgeGuard、事务与纠偏；不另做源采集或业务事实库 |
| [Business Context](BUSINESS-CONTEXT.md) | 授权消费及反馈；感知输出同样检查授权及失效，不提前定义 T04 |
| rc.2 / Atlas 4.5.6 / FR | 复用 Event、Delta、TimeFact、State、Resolution、Coverage、FactQuality；保持交互与验收基准，缺口须实证/ADR |

工程反馈（2026-12-06）：[#4 / PR #7](https://github.com/LordVenatagon/dsh-workbench/pull/7) 未合并，head [07bbacb](https://github.com/LordVenatagon/dsh-workbench/commit/07bbacb3f5c660488dada6a01b0b0a35f666b711)。[交付报告](https://github.com/LordVenatagon/dsh-workbench/blob/07bbacb3f5c660488dada6a01b0b0a35f666b711/docs/reports/WB-TASK-002.md) 报告 17/17 HTTP、12/12 独立投影、526/55/40 参考回归及 [Windows CI](https://github.com/LordVenatagon/dsh-workbench/actions/runs/47661569682) 成功。静态读取报告、runtime.ts 与 rc.2 schema，未自行复跑。留存缺口矛盾 before 被拒绝，旧水位/事实/事件不变；合法缺口仍为 backfill 且历史不完整。T03.3 必须保留此独立反例，不能将回填当实时提醒。SIM03 只是两源回环 HTTP，未验证可靠订阅、宿主、真实 ACL、生产负载或个人感知。独立复验、用户验收待完成。PR #6 未合并，Project 实际配置未核验，不作为真实感知闭环证据。#4 原授权不变，#9–14 不自动激活，#5 真实来源另行授权。

## T03 建设顺序（候选）

| 轮次 | 关键问题及退出证据 | 主要 TD |
| --- | --- | --- |
| T03.1 | 感知分层、五类信息、事实/事件/状态/展示职责及所有权；确认最小闭环和依赖图 | 01/02/07 |
| T03.2 | 个人身份、直接责任/影响/关注/按需发现、范围变化与权限隔离；规则正反例及接口 | 02/03/04/05 |
| T03.3 | 事件身份、时间、顺序、差分、回放和纠错；输入/输出、幂等、重连、缺口与独立 oracle | 03/04/05/06 |
| T03.4 | 重要性、业务影响、风险与状态推导；可解释规则、证据不足、时钟触发、反例 | 03/04/05/06 |
| T03.5 | 短暂活动及长期关注生命周期、聚合、通知与已读；状态机、持久/恢复、去重及撤权 | 03/04/05/06 |
| T03.6 | Atlas 时间线/详情/提示与 Agent 授权消费一致性；投影契约、原 P2 验收、降级和无泄漏 | 02/03/04/06 |
| T03.7 | 异构贯穿场景、独立验收矩阵、复用审查、任务依赖及 T-DoD 最终审查 | 05/06/07/08 |

以上为理论推进顺序而非工程任务拆分；依赖及已获授权的工作以 Issue 为准。TD-01/02 有启动候选证据但未通过，TD-03–08 均开放。各轮持续补齐相关 TD；最终以证据、资产归档及用户确认退出，不以轮数判定。

## PER-001：感知分层与职责（Proposed）

目的不是收集尽可能多的事件，而是持续理解个人当前需求、任务及关联业务的真实变化、当前状态和必要关注事项。复用 Canonical 和 Business Context，不再造第二套业务事实源。

```mermaid
flowchart TB
  S["来源 · Adapter Runtime"] --> C["Canonical Store / Resolution<br/>可信事实、关系、业务变化、证据"]
  C --> X["Business Context<br/>授权查询与订阅"]
  X --> P["Perception Engine<br/>确定性相关性、变化识别、影响及呈现策略"]
  I["Business Identity<br/>职责、关联、主动关注"] --> P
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

### 启动架构细化（Proposed）

在原 PER-001 分层内细化逻辑职责，不替代原图，不另建服务或协议：

```mermaid
flowchart TB
  R["T02 Adapter Runtime"] --> C["T01 Canonical Store / Resolution"]
  C --> X["Business Context: authorized committed facts / events"]
  subgraph P["T03 Perception Engine"]
    I["Personal relevance: identity / role / relation / follow"]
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

当前候选仅为 T03 启动与 T03.1；T03.2–7 顺序推进。沿用 SIM03/04/07/08 与原 FR/P2 验证；不改变现有工程任务、协议或发布门槛。待用户确认后固化 PER-001。
