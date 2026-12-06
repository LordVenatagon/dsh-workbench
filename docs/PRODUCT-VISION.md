# DSH Workbench — 产品愿景

状态：2026-12-06 用户确认总体方向；具体后续交互、宿主接口及发行范围仍需验证。本文补充 Architecture Baseline 1.0，不修改冻结资产。

## 产品定位

面向人和 Agent 的统一业务感知、任务协作与执行工作台。连接企业已有系统而非重建其流程；以可信业务事实为基础，逐步连接业务目标、实际工作和执行结果。感知优先，不永久禁止授权操作。

### 项目发展方向（2026-12-06 用户明确）

项目以开源为发展意图，不以与大型商业平台正面竞争为目标。首选 DSH 是为了融入用户现有真实工作、持续获得反馈，并利用其插件架构；待业务能力和实际使用积累后再考虑剥离。当前不新增多宿主或独立应用建设任务；保持原有公共协议、Adapter、Context 与宿主的职责边界。仓库目前仍私有，许可证及公开发布须另行确认。企业定制与相关服务为初步商业化候选，并非已批准收费、许可变更或商业承诺。依据及待验证建议见 [MR-002](research/market/2026-12-06-open-source-and-services.md)。第一代范围及工程授权不变。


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
