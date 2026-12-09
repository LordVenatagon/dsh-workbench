<div align="center">

# DSH WorkNerve

**面向人与智能体的开放式、自适应业务感知基础设施。**

Connect. Understand. Perceive. Collaborate.

中文 | [English](README.en.md)

**[在线体验 Workbench · Atlas 4.5.6 完整动效](https://lordvenatagon.github.io/dsh-worknerve/)**

直接在浏览器体验基于冻结 Atlas 4.5.6 的完整动效交互原型。演示默认开启持续提醒，不受操作系统减少动画设置影响；冻结原件及正式产品设置不变。页面使用合成数据，无需下载、安装或登录。生产版尚未发布。

连接企业已有系统，以需求为入口感知业务进展，向下连接任务、Agent 会话和执行过程，让执行证据回到业务视角。

[为什么做](#为什么做) · [使用场景](#一个需求如何贯穿工作台) · [实现方式](#它是如何实现的) · [愿景](#从感知走向协作) · [快速开始](#快速开始)

</div>

> **当前状态：工程迁移与验证阶段。** 已有 Atlas 4.5.6 交互原型、Canonical Protocol 1.0.0-rc.2 候选协议和可运行模拟参考工程。以下产品场景展示目标能力，不是已上线功能；真实企业接入、生产 Runtime 和 DSH 宿主集成仍待验证。

## 为什么做

一个企业研发需求从提出到上线，可能经过需求管理、开发、代码评审、构建部署、测试和验收。每个环节都有自己的系统，但开发者每天需要回答的却是跨系统的问题：

- 我负责的需求现在进展到哪里？排期有没有变，哪些工作被阻塞？
- 哪些任务仍未完成？刚才的测试环境部署成功了吗？
- 我让 Agent 处理的工作属于哪个需求？它实际完成了什么，有什么证据？

传统企业系统各自管理自己的业务事实。开发者需要反复切换页面、核对状态，并在 Agent 会话中重复解释需求、技术系统、任务和企业流程。即使 Agent 已经产出代码，也未必知道这份工作对需求交付意味着什么。

DSH WorkNerve 连接企业已有系统，让分散的业务事实可感知、可关联，供人和 Agent 共同理解。Workbench 是其中面向人的业务感知工作空间。

| 原有工作方式 | Workbench 的目标体验 |
| --- | --- |
| 分别打开需求、代码、部署、测试平台 | 在需求视角看到相关事实与变化，必要时定位原系统 |
| 手动追踪排期、进度和阻塞 | 持续观察变化，突出真正影响当前工作的内容 |
| 每次开启 Agent 会话都重新介绍业务背景 | 将会话显式关联到业务对象，按授权获取相关事实及企业语义 |
| Agent 完成后手动寻找会话、提交和测试证据 | 执行活动与交付物可关联回任务及需求，但不代替正式业务验收 |
| 企业流程不同，逐个修改应用代码 | 通过可复用 Adapter 与企业语义扩展适配差异 |

## 一个需求如何贯穿工作台

假设你正在开发一个“订单查询性能优化”需求。需求来自企业需求系统，代码在 GitLab，测试环境由 Jenkins 部署，测试结果由测试平台维护；具体工作由人和多个 DSH Agent 会话完成。

![Atlas 4.5.6 需求时间线原型](baseline/DSH-Handoff-4.5.6/references/DSH-Atlas456-Baseline.png)

*Atlas 4.5.6：已冻结的需求视角视觉与交互基线。图中为合成业务数据，与下方说明案例不必逐项对应。*

| 示例业务过程（合成） | Workbench 希望如何呈现或理解 |
| --- | --- |
| 需求排期从周三改到周五 | 显示已知排期变化；若来源缺少原始计划，不伪造历史 |
| 需求关联开发任务、数据库脚本审核和测试任务 | 以任务、关系及详情呈现相关工作；审核是否是正式阶段取决于企业语义 |
| 开发者将 DSH 会话绑定到数据库查询优化任务 | Agent 按权限获取需求目标、任务范围、相关规则及证据，不必每次从零介绍 |
| Agent 完成修改，产生代码与测试证据 | 关联到会话及任务；支持向下定位执行细节、向上观察交付证据 |
| Jenkins 正在部署测试环境 | 在相关需求开发阶段呈现短暂活动；部署成功可提示，不擅自推进需求正式阶段 |
| 测试通过并由需求系统确认完成 | 以相应权威来源更新业务观察；已完成需求默认退出当前工作视野，可主动查询 |

### 人和 Agent 的共同工作空间

```mermaid
flowchart TB
    R[需求：进展、排期、风险] --> T[任务：责任、依赖、阻塞]
    T --> S[DSH 会话：目标、活动、交付物]
    S --> U[会话内子任务：执行、验证、失败]
    U -. 执行证据 .-> S
    S -. 交付物与活动 .-> T
    T -. 相关事实 .-> R
    F[企业正式业务事实] --> R
    F --> T
```

这不是强制的四级数据树：任务和会话可多对多关联，会话也可以直接绑定需求或其他有意义的业务对象。需求是当前大版本最高业务观察维度；第一代不引入需求之上的项目管理层。完整任务、会话和子任务专属界面属于后续工作空间建设，当前仅 Atlas 需求视角已有冻结设计。

## 它是什么，又不是什么

DSH WorkNerve 为企业既有系统、人和 DSH 智能体提供业务感知与协作基础设施，并通过 Workbench 提供人的工作空间。

| 对象 | 与 DSH WorkNerve 的关系 |
| --- | --- |
| Jira、禅道、自研需求系统 | 原有业务管理与正式状态的来源，不要求迁移或替换 |
| GitLab、GitHub、Jenkins、测试系统 | 提供代码、构建、部署、测试等不同业务事实，不将单一成功状态等同于需求完成 |
| DSH Agent 与会话 | 实际执行与活动来源，同时也是业务上下文消费者 |
| DSH WorkNerve | 理解并连接这些事实，按业务层级组织观察、上下文和未来授权协作 |

它不是另一个需要重复维护的需求管理系统，也不只是把接口数据放进一个看板；它不替代 DSH 执行能力，不自动取得企业系统权限。第一代以可信感知为主，未来可以在明确授权、审批与审计下逐步加入行动能力。

## 它是如何实现的

### 1. 用统一业务语义连接不同系统

同一个“测试完成”，在不同企业可能意味着测试人员已提交结果、验收已通过，或仅仅是某次测试任务结束。不能仅凭字段名称或状态颜色把它们当成同一事实。

DSH WorkNerve 采用可扩展的 Canonical Protocol：用稳定身份、实体、关系、事实、时间、事件和证据描述业务，保留原始语义、来源、权威和未知状态。核心标准、领域扩展和企业扩展分别演进，不强制所有平台具有相同字段和流程。

### 2. 智能 Adapter：理解企业，而不仅是连接 API

公共 Adapter 复用通用平台连接和默认语义；企业扩展处理本组织真实字段、状态、流程、关系及业务约束。对于指定且获授权的未知平台，Builder Skill 通过文档、API 和样本审查生成可运行的候选适配资产，并接受独立测试及人工核实。

![Adaptive Adapter 四平面](docs/architecture/zh/04-adapter-planes.svg)

认知负责理解与生成候选；知识负责版本化规则和证据；执行负责确定性同步；控制负责制品、实例及生命周期。模型不必参与每次数据采集，也不能自行批准它生成的业务解释。

例如某家企业新增“数据库脚本审核”流程：Adapter 可以发现其语义，交付经核实的映射及语义描述。只有来源确认它是正式阶段时才进入需求主时间线；否则作为相关活动或详情。Agent 也可以按授权获知审核规则、结果及其业务影响。新能力优先使用现有受控 UI 投影，不允许 Adapter 注入任意 UI 代码；语义契约的具体实现仍待验证。

![智能 Adapter 持续演进](docs/architecture/zh/09-adapter-evolution.svg)

运行或人工发现问题后，Evolution Skill 提出修正候选，经独立回归、人工核实及版本化发布再投入运行。允许部分能力 Adapter 先投入使用；企业适配工程独立维护、分发、升级和回滚。同一企业成员可以复用批准的适配制品，但每个人独立认证，仅访问实际获准的数据。

### 3. 一份可信业务事实，多种消费方式

![端到端业务数据流](docs/architecture/zh/02-data-flow.svg)

| 核心模块 | 为什么存在 |
| --- | --- |
| Adaptive Adapter / Runtime | 将异构企业平台的数据和语义持续转换为可验证的标准事实 |
| Canonical Protocol / Store | 统一身份、关系、事实、事件与证据，按权威规则协调来源冲突 |
| Business Context | 独立于 UI，为授权消费者提供查询、关联、定位、订阅、证据及上下文 |
| Perception Engine | 从可信事实提取对当前工作有意义的变化，形成时间线与业务视图 |
| Agent Activity Bridge | 基于真实宿主能力关联会话、活动和交付物；能力缺失则明确标识 |
| Workbench | 为人提供需求观察入口，逐步延展到任务、会话和执行细节 |

企业数据通过 Adapter 接入；DSH 宿主活动与本地辅助记录是独立来源。UI 和 Agent 消费同一业务事实及适用语义，但采用不同投影。Agent 不必依赖 UI 打开才能消费上下文（实际宿主能力仍待验证）。企业源系统仍保有自身业务访问权限与事实权威；DSH WorkNerve 沿用来源权限，并在缓存、查询、关系及上下文等新增消费边界防止泄露和撤权数据复用。

### 4. 更深入的架构

上面的图解释产品核心机制，而不是已实现范围或部署拓扑。全部 11 张原有架构图仍保留，按需深入：

| 想了解什么 | 架构图 |
| --- | --- |
| 全局职责与工作空间 | [七层逻辑架构](docs/architecture/zh/01-logical-layers.svg) · [业务闭环](docs/architecture/zh/03-workspace-loop.svg) |
| Adapter 如何安装及运行 | [制品与实例](docs/architecture/zh/05-adapter-instances.svg) · [企业接入与团队使用](docs/architecture/zh/08-enterprise-onboarding.svg) |
| 事实如何组织与消费 | [Canonical Data](docs/architecture/zh/06-canonical-data.svg) · [Business Context](docs/architecture/zh/07-business-context.svg) · [跨平台关系](docs/architecture/zh/10-cross-platform-relations.svg) |
| 工程如何推进 | [工程与发布路线](docs/architecture/zh/11-engineering-roadmap.svg) |

[项目文档与理论资产导航](docs/README.md) · [全部图示与可编辑源文件](docs/architecture/README.md) · [产品愿景](docs/PRODUCT-VISION.md) · [业务语义](docs/BUSINESS-SEMANTICS.md) · [Adapter 架构](docs/ADAPTER-ARCHITECTURE.md) · [Context 契约](docs/BUSINESS-CONTEXT.md) · [接入生命周期](docs/INTEGRATION-LIFECYCLE.md)

## 从感知走向协作

最终愿景是：企业继续在原有系统中工作，而人和 Agent 可以在共享的业务认知上理解目标、定位工作、感知变化、执行授权任务并追溯结果。业务执行证据回流，但正式业务结果始终由具有相应权威的来源确认。

| 产品阶段（方向，非固定发行承诺） | 用户价值 |
| --- | --- |
| **Connected Perception（第一代）** | 持续获得可信的业务事实，观察需求变化，建立基础任务感知与 Agent 关联 |
| Connected Workspace | 完整贯通需求、任务、会话、子任务的观察与双向定位 |
| Intelligent Perception | 更主动理解相关性、风险、依赖及业务变化 |
| Connected Action | 在授权、审批及审计下连接协作执行与结果验证 |
| Collaborative Workbench | 团队观察、知识共享、多 Agent 协作及企业能力生态 |

第一代优先完成智能 Adapter、可信数据和业务上下文、需求 UI 工程化及 Agent 基础融合；目标是在至少一个真实授权企业环境完成验证。完整 L2–L4 UI、企业写入、自动 Agent 调度、主动探索未指定平台及需求上层管理不属于第一代当前发布门槛。所有后续能力须独立设计确认。

## 当前进展

| 已有参考资产 | 已记录验证 |
| --- | --- |
| Atlas 4.5.6 | 冻结视觉交互基线；原始交接 10 个文件完整性校验通过 |
| Canonical Protocol 1.0.0-rc.2 | 60 个 Schema 定义、31 种标准实体、180 条候选字段注册 |
| Atlas 核心投影 | 516 项需求及 3,096 项阶段期限对照，所测核心结果无差异 |
| SIM-02 | 五个独立模拟来源、12 个生命周期检查点、SQLite 事务参考 |
| Engineering Transition 1.0 | 526 项领域测试 + 55 项协议测试 + 40 项模拟测试通过 |

上述为历史回归记录，不是实时 CI 状态或生产验收；测试包含参数化及跨层回归。[SIM-03 HTTP 最小端到端切片](docs/CODEX-TASK-01.md) 与 SIM-04 已按原范围验收；#10 保持原独立验收，正式软件建设准备见 [J06](docs/research/SOFTWARE-ARCHITECTURE.md#j06)，实际实施授权以 [GitHub Issues](https://github.com/LordVenatagon/dsh-worknerve/issues) 及用户批准为准。M0/M1 尚未授权；第一代发布仍须原 FR/P2/EP 验收。

[产品及工程路线](docs/PRODUCT-ROADMAP.md) · [第一代发布验收](docs/FIRST-RELEASE-GATES.md) · [测试证据](evidence/) · [协议未完成项](reference/S1-RC02-05/OPEN-GATES.md)


## 市场与产品研究

[市场与产品研究区](docs/research/market/README.md) 持续归档用户痛点、同类产品、行业演进、商业潜力及验证证据。首份报告：[MR-001 市场价值、竞品与潜力研究（2026-12-06）](docs/research/market/2026-12-06-market-landscape.md)。研究结论与正式产品路线、架构决策及工程授权分离。

## 快速开始

打开 [Atlas 4.5.6 完整动效演示](https://lordvenatagon.github.io/dsh-worknerve/) 即可使用 Workbench 交互原型。查看设计资产或运行参考工程时，可克隆项目仓库：

```sh
git clone https://github.com/LordVenatagon/dsh-worknerve.git
cd dsh-worknerve
```

**查看冻结设计资产：** 用浏览器打开独立的 [Atlas HTML 原型](baseline/DSH-Handoff-4.5.6/baseline/DSH-Workbench-Scope-Atlas-4.5.6.html)。无需企业凭据，不修改冻结原件；GitHub 文件预览不等于浏览器运行。

**当前 main / pre-M1：** [packages/](packages/) 是实际产品源码树，四个私有 workspace 包、六域四内核、DSH 前后端独立入口已落位。当前开发者探针不是业务实现；SDK、执行器和平台接入继续受原门槛保护。新根工程不依赖 SIM03/04；目标工具链暂定 Node 26 LTS、pnpm 12.27.0、TypeScript 7.0.2（见 [J04](docs/architecture/software/ENGINEERING.md)）。旧锁文件和 SIM03 workflow 保留在[固定历史 checkout](https://github.com/LordVenatagon/dsh-worknerve/tree/e8a00f1a1974cf487de151bd20bf9b2c45d79023)，不冒充当前有效锁。下列是获准 M1 时首次实际安装核验命令，不是已经验证的 frozen install：

```sh
pnpm install --no-frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
```

实际生成并审查 lock 后才启用冻结安装和正式 CI；Node 24 仅为必要且实证的兼容备选。未声称正式 build、Nx/Syncpack、真实 DSH、企业接入或完整 M1 已完成。

**历史 SIM03/04：** [归档源码与独立预期](verification/legacy/sim03-04/README.md)，精确运行环境由[固定历史 checkout](https://github.com/LordVenatagon/dsh-worknerve/tree/e8a00f1a1974cf487de151bd20bf9b2c45d79023)复现，不使用新根工程。

**运行参考回归：** 已验证环境为 Node.js 22.16.0、Python 3.13.5、jsonschema 4.26.0。使用现有 Python 环境或从组织允许的镜像安装 jsonschema。以下命令从根目录开始：

```sh
cd reference/P2.1
node --test tests/*.test.mjs
cd ../..
cd reference/S1-RC02-05
python -m unittest discover -s tests -v
cd ../..
cd reference/S2-SIM02
python -m unittest discover -s tests -v
cd ../..
```

**体验模拟业务：** 将 `reference/S2-SIM02` 复制到临时工作目录，在副本中执行 `python run_trace.py`，生成 12 个业务检查点和最终标准快照（会更新输出文件）。独立预期见 [oracle.json](reference/S2-SIM02/fixtures/oracle.json)。重新提取浏览器数据另需 Playwright、Chromium 与本地路径配置。

### 三类验证环境

| 环境 | 验证重点 |
| --- | --- |
| SIM-01–SIM-08 | 可控、可复现的合成业务、故障与权限边界 |
| GitHub 项目自举 | DSH WorkNerve 自身作为长期真实参考环境（Living Reference Environment），验证需求、任务、PR、CI、人工审查与验收的持续变化 |
| 真实授权企业环境 | 异构平台、企业权限及正式业务语义，支撑实际接入验收 |

这三类证据各有用途。GitHub 是本仓库研发事实的来源，Canonical Business Model 仍由项目协议定义，并适用于各类业务环境。稳定身份、关系、未知值和证据统一按协议表达。Adapter 独立于界面，按实际渠道能力及授权渐进启用感知。未来授权操作另行验证，Atlas 4.5.6 继续作为视觉交互基线。协作及项目配置见 [项目自举](docs/SELF-HOSTING.md)。

## 开发与贡献

| 目录 | 内容 |
| --- | --- |
| [baseline/](baseline/) | 架构基准、冻结 Atlas 与前端规范 |
| [reference/P2.1/](reference/P2.1/) | 领域逻辑、原型对照及 R01 修复候选 |
| [reference/S1-RC02-05/](reference/S1-RC02-05/) | 协议候选、字段字典、迁移与合规验证 |
| [reference/S2-SIM02/](reference/S2-SIM02/) | 动态模拟平台、SDK/Runtime 与 SQLite 参考 |
| [packages/](packages/) | 已具象化的目标源码结构（pre-M1，非生产就绪） |
| [tests/](tests/) | 新结构与装配测试 |
| [verification/legacy/sim03-04/](verification/legacy/sim03-04/) | 迁出正式源码的已验收历史切片和独立预期 |
| [scripts/](scripts/) · [.github/](.github/) | 研发自举、Pages 与已有自动化 |
| [docs/](docs/) | 统一导航、软件设计、领域契约及验收 |
| [evidence/](evidence/) · [archives/](archives/) | 历史证据及原始交接包，非现行代码 |

`reference/` 是验证资产，不是生产模块。目标 Monorepo 目录已经在 main 实际存在；正式依赖、接口及实现仍按 M1/J06 原门槛核验。ChatGPT 负责产品、理论、规范、任务及独立审计，Codex 负责已授权工程、测试及反馈，用户确认重大决策和验收；以 GitHub 作为共享事实来源，遵循 [开发治理](docs/DEVELOPMENT-GOVERNANCE.md)。

开发前阅读 [AGENTS.md](AGENTS.md)、[Architecture Baseline 1.0](baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md)、[前端设计语言](baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md)、[前端工程交接](baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md)、[工程迁移](docs/TRANSITION.md)、[首轮 Codex 任务](docs/CODEX-TASK-01.md)、[原始交接](docs/ENGINEERING-HANDOFF.md) 与 [Agent 工程指导](docs/AGENT-ENGINEERING.md)。优先免费、开源、可审计依赖，兼顾 Windows 和企业内网 npm；小步实施、可复现测试和人工评审。优先复用模型与宿主原生能力，按实际收益增强最小工程 Harness，不重复建设通用推理与编排。

### 安全与许可

仓库尚未选择开源许可证。仓库保存合成测试数据、公共工程资产及本项目经授权的真实研发记录。不得提交真实企业数据、内部接口地址、用户凭据、企业专属 Skill 或私有适配资产。企业适配工程独立维护，个人访问权限始终独立。未经明确授权，不公开发布、访问真实企业平台、写入企业系统或向外部传输数据。

---

[资产与完整性说明](docs/README.md#5-仓库资产与证据维护) · [历史部分校验清单（固定版本）](https://github.com/LordVenatagon/dsh-worknerve/blob/69a699ee4058cad4dc7f06c4e9936e6ea65de06c/SHA256SUMS.txt) · [初始交接校验清单（固定版本）](https://github.com/LordVenatagon/dsh-worknerve/blob/4791e4b9f9fb41379c9c772144ef841d9395079c/docs/engineering-transition-1.0.SHA256SUMS.txt)
