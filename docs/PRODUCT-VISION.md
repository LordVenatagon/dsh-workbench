# DSH WorkNerve — 产品愿景

**现行产品定位：** 用户已确认总体方向。产品范围及第一大版本渐进交付由 [PRODUCT-ROADMAP](PRODUCT-ROADMAP.md) 维护；正式软件设计由 [J06](architecture/software/README.md#j06) 导航，具体接口和实证仍待完成。本文只定义产品目标与边界，不修改冻结资产。

## 产品定位

**面向人与智能体的开放式、自适应业务感知基础设施。**

Open, adaptive business awareness infrastructure for humans and agents.

**品牌理念** · Connect. Understand. Perceive. Collaborate.

DSH WorkNerve 连接企业已有系统，以可信业务事实为基础，逐步连接业务目标、实际工作和执行结果。WorkNerve 借用神经系统的隐喻，表达业务连接、理解、感知、响应及持续演进。Workbench 是面向人的业务感知工作空间。项目以感知优先，未来授权操作沿用既有权限、审批和审计边界。

### 项目发展方向

2026-12-07 用户确认 DSH WorkNerve 为当前完整项目品牌，取代 DSH Workbench。GitHub 仓库原地迁移至 [LordVenatagon/dsh-worknerve](https://github.com/LordVenatagon/dsh-worknerve)，工程标识、冻结原件和历史证据沿用原版本。

当前继续依托 DSH 宿主和插件架构，在真实授权企业场景中积累工程及使用证据。**WorkNerve** 是长期独立品牌方向。待证据充分，可另行确认是否建立独立项目，提取成熟的宿主无关能力。当前范围沿用 [产品路线](PRODUCT-ROADMAP.md#长期品牌方向)，独立项目及其他 Agent 宿主能力须另行决策和授权。

2026-12-06 用户确认开源发展意图，许可证及正式公开发布须另行确认。企业定制与相关服务属于初步商业化候选，依据与待验证建议见 [MR-002](research/market/2026-12-06-open-source-and-services.md)。

## 多层级工作空间

| 观察维度 | 核心问题 | 长期能力 |
| --- | --- | --- |
| L1 需求 | 业务进展如何？ | 阶段、排期、风险、系统、交付及变化 |
| L2 任务 | 还有什么工作？ | 责任、依赖、阻塞、任务与需求关联 |
| L3 会话 | Agent 在做什么？ | DSH 会话、目标、工作区、活动、交付物与人工介入 |
| L4 会话内子任务 | 执行到哪一步？ | 计划、子任务、执行状态、验证与失败证据 |

L1 已有 Atlas 4.5.6 视觉交互基线；L2–L4 是确认的产品方向，不是已验收的页面设计。未来扩展遵守现有设计语言，独立评审设计差异，不修改冻结 HTML。

## 双向闭环

向下：从需求定位任务，再定位相关会话与执行细节。向上：执行证据与交付物关联任务，结合 Git、构建、部署、测试及企业正式状态形成需求观察。Agent 完成不是任务或需求正式完成；各来源权威按属性确定，推断明确标识。

观察层级不是强制数据树。需求、任务、系统、会话和交付物通过稳定身份和有类型关系形成网络；允许多对多、独立任务以及会话直接关联任意有意义业务对象。投影防循环，授权过滤先于聚合。未知、未支持、无权限、过期与冲突分别表达。

## 产品能力分工

- Adaptive Adapter：理解并连接异构企业业务平台，持续演进适配知识。
- Canonical Protocol / Store：可扩展业务事实、关系、事件、证据与权限。
- Business Context：独立于 UI 的授权查询、订阅、定位及反馈。
- Perception Engine：生成面向人的业务观察与变化感知。
- Agent Activity Bridge：依据实际宿主能力记录会话、执行及交付物；不伪造状态。
- Workbench：多层级观察及未来授权协作入口。

第一代优先建立连接式业务感知，任务、会话和子任务的完整专属 UI 不作为当前发布门槛。详见 [路线](PRODUCT-ROADMAP.md) 与 [Adapter 架构](ADAPTER-ARCHITECTURE.md)。

## 长期架构约束与设计尺度

长期愿景约束架构，第一大版本决定总体结构，当前交付切片决定代码级实现与验收。沿用 [Architecture Baseline 1.0 §2](../baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md#2-长期原则) 及后续权威领域设计：业务认知与 UI、宿主、模型解耦；可信事实独立于推断；关系网络独立于观察树；权限不因关联、协作或推理而扩张；事实、知识、个人感知、执行状态各有权威；反馈与纠偏沿证据和版本治理；感知不以未来执行服务可用为前提。长期保持可替换、可降级和可重新组合的能力，不承诺任意未来部署拓扑无需迁移。上述为既有原则的收敛，不新增远期产品能力或变更领域契约。

按 [产品路线](PRODUCT-ROADMAP.md) 对第一大版本整体结构反向检验，当前 Connected Perception 的代码级详细设计处于 Review-ready（F1–F5 与适用 T-DoD 尚待关闭）；同大版本后续能力先明确接缝，远期以不阻断演进为限，不提前冻结接口、模型、部署或空模块。具体新设计候选及反例统一维护于 [现行软件设计 / J06](architecture/software/README.md#j06)，经用户确认及 GOV-002 后才能成为实施契约。远期多企业观察、其他宿主、独立品牌和进一步智能协作保持既有路线状态，不因长期推演提前授权。2026-12-08 继续推进该设计方法，具体架构选择仍 Proposed。

## 七层逻辑架构

| 层 | 职责 |
| --- | --- |
| 07 Experience | 需求、任务、会话、子任务、配置及未来协作 |
| 06 Intelligence & Collaboration | 感知投影、Agent 协作、未来授权行动 |
| 05 Business Context | 授权查询、关系、订阅、定位、证据、上下文和反馈 |
| 04 Canonical Data | 协议、事实、身份、关系、事件、证据与解析 |
| 03 Adaptive Adapter | 认知、知识、执行、控制平面；当前建设重点 |
| 02 Source & Host Integration | 企业平台、宿主 Activity Bridge、本地辅助来源 |
| 01 Engineering Foundation | 安全、存储、调度、日志、测试、制品及运行治理 |

这是职责图，不是强制调用链、部署结构或七个服务。Protocol 独立于 UI、宿主、平台及模型；Adapter 不依赖 UI，Context 以授权接口隔离底层存储。Agent Bridge/Local Source 是独立事实来源，不强制经过企业 Adapter。基础设施横切各层。

未来 Session / Execution Run / Subtask / Activity / Artifact 的独立身份和关系在 [Business Context](BUSINESS-CONTEXT.md) 中定义验证方向，不修改 rc.2 或提前锁定 UI。完整企业接入、业务认知、智能演进及运行治理闭环见 [Adapter](ADAPTER-ARCHITECTURE.md) 和 [接入生命周期](INTEGRATION-LIFECYCLE.md)，第一代统一验收见 [发布门槛](FIRST-RELEASE-GATES.md)。
