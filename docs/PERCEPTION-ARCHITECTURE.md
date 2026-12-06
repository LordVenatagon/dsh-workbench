# DSH Workbench — T03 感知与事件体系

状态：2026-12-06 Proposed / next theory（尚未启动）。[T02 已正式理论收尾](adapter/T02-HANDOFF-REVIEW.md)；前置理论暂停解除，保留 T03.1 草案，下一专项另行按 GOV-002 启动，不自动授予工程实施权限。T01 总体方向已确认，T02 Theory Complete，工程验证保持开放；T02 工程化需求 [#8](https://github.com/LordVenatagon/dsh-workbench/issues/8)，当前 Codex 入口仍为 #4/CODEX-TASK-01。沿用 Architecture Baseline 1.0、SEM-001–007A、ADP-001–007、Atlas 4.5.6。需求是第一代最高观察维度；不建设上层项目管理、业务流程执行引擎、通用告警平台或新的中心服务。

## T03 建设顺序（候选）

| 轮次 | 目标 |
| --- | --- |
| T03.1 | 感知分层及事件/状态/展示职责 |
| T03.2 | 个人身份、责任与感知范围 |
| T03.3 | 事件身份、时间、顺序、差分、回放和纠错 |
| T03.4 | 重要性、业务影响、风险与状态推导 |
| T03.5 | 短暂活动及长期事项生命周期、通知与已读 |
| T03.6 | Atlas 时间线、详情与 Agent 消费一致性 |
| T03.7 | 异构场景反向验证和工程化闭环 |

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

当前候选仅为 T03.1；T03.2–7 顺序推进。沿用 SIM03/04/07/08 与原 FR/P2 验证；不改变现有工程任务、协议或发布门槛。待用户确认后固化 PER-001。
