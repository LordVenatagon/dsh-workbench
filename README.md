<div align="center">

# DSH Workbench

**感知业务，连接任务与执行。**

中文 | [English](README.en.md)

A unified business perception, task collaboration and execution workspace for people and DSH agents.

连接企业已有系统，让人和 Agent 共享可信业务上下文，逐步贯通需求、任务、会话与执行。

[产品定位](#产品定位) · [快速开始](#快速开始) · [架构](#架构) · [开发路线](#开发路线) · [开发与贡献](#开发与贡献)

`Engineering Transition 1.0` · `Canonical Protocol 1.0.0-rc.2` · `Atlas 4.5.6`

</div>

![DSH Workbench — Atlas 4.5.6 需求时间轴](baseline/DSH-Handoff-4.5.6/references/DSH-Atlas456-Baseline.png)

<p align="center"><sub>Atlas 4.5.6 · 冻结视觉与交互原型 · 图中均为合成业务数据</sub></p>

> **开发状态：工程迁移阶段。** 当前仓库包含冻结 UI、协议候选及模拟运行参考实现，不是可直接部署的正式 DSH 插件。真实企业系统接入、生产 Runtime 与宿主集成仍待验证。

## 产品定位

企业业务事实往往散落在需求管理、测试、代码、部署和文档平台中。DSH Workbench 不要求企业改变既有流程，也不试图重新建设一套需求管理系统。它通过可扩展的数据标准和智能 Adapter 理解企业的真实业务语义，并将这些事实汇聚为统一观察空间。

项目面向完整多层级工作空间演进，当前优先建设智能 Adapter：

| 能力 | 设计目标 |
| --- | --- |
| **Workbench** | 需求、任务、会话及会话内子任务的多层级观察与未来授权协作。 |
| **Adaptive Adapter** | 复用公共平台适配能力，生成企业专属扩展；持续发现问题，人工核实后演进。 |
| **Business Context** | 提供独立于 UI 的业务上下文，让授权 Agent 和插件按需消费、关联活动。 |

设计原则：企业正式事实优先；未知保持未知；保留来源与证据；智能理解与确定性执行分离；企业适配资产私有，成员独立授权。

### 完整业务闭环

需求 → 任务 → DSH 会话 → 会话内子任务；执行证据、交付物和企业正式状态反向回流。观察层级不是固定数据树，允许多对多关联。Agent 执行完成不等于业务完成。Atlas 4.5.6 是需求维度的视觉交互基线，其他维度的具体 UI 尚待设计。

[产品愿景](docs/PRODUCT-VISION.md) · [产品路线](docs/PRODUCT-ROADMAP.md) · [Adapter 架构](docs/ADAPTER-ARCHITECTURE.md)

## 快速开始

### 1. 体验冻结 UI

```sh
git clone https://github.com/LordVenatagon/dsh-workbench.git
cd dsh-workbench
```

在已授权的本地工作区中，用浏览器打开：

[`baseline/DSH-Handoff-4.5.6/baseline/DSH-Workbench-Scope-Atlas-4.5.6.html`](baseline/DSH-Handoff-4.5.6/baseline/DSH-Workbench-Scope-Atlas-4.5.6.html)

该文件为独立 HTML 参考原型，无需连接企业平台；请勿直接修改冻结原件。GitHub 文件预览不等同于浏览器运行 HTML。

### 2. 运行参考工程回归

已验证环境：Node.js 22.16.0、Python 3.13.5、jsonschema 4.26.0。以下命令从仓库根目录开始，使用现有 Python 环境或按组织规则从允许的镜像安装 `jsonschema`。不需要真实企业凭据。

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

参考工程详细复现说明见 [P2.1](reference/P2.1/README.md)、[S1](reference/S1-RC02-05/README.md) 与 [SIM-02](reference/S2-SIM02/README.md)。如需重新提取浏览器数据，另需 Playwright、Chromium，并按本地环境配置路径。

### 3. 运行模拟业务时间线

```sh
# 在 SIM-02 的临时副本目录内执行
python run_trace.py
```

请先将 `reference/S2-SIM02` 复制到临时工作目录，再在该副本内执行上述 Python 命令，避免覆盖仓库历史证据。该命令运行合成企业业务场景，生成 12 个业务检查点及最终标准快照（会更新本目录的对应输出文件）。独立期望定义位于 [oracle.json](reference/S2-SIM02/fixtures/oracle.json)。

## 架构

以下图示描述已确认的目标架构，不代表全部实现。每张图只回答一个问题；箭头按各图分别表示数据流、导航、关联或生命周期，不是一套通用依赖方向。具体约束以链接的架构文档为准。

架构图采用固定布局、统一卡片式 SVG 视觉语言。[可编辑 SVG 源文件与 Mermaid 原图](docs/architecture/README.md)。

**阅读顺序：** 01–03 产品与架构总览 · 04–07 核心模块 · 08–10 运行闭环 · 11 工程路线。

### 01 · 七层逻辑架构

![01 · 七层逻辑架构](docs/architecture/zh/01-logical-layers.svg)

先理解职责分层。蓝色节点是当前核心建设方向；基础设施横切各层，不是第七个调用步骤。

### 02 · 端到端业务数据流

![02 · 端到端业务数据流](docs/architecture/zh/02-data-flow.svg)

实线表示事实或数据流向。企业平台经 Adapter 接入；宿主与本地来源独立接入标准数据层，不强制通过企业 Adapter。Protocol 是无宿主、平台、UI 或模型依赖的标准契约。

### 03 · 需求到执行的工作空间闭环

![03 · 需求到执行的工作空间闭环](docs/architecture/zh/03-workspace-loop.svg)

向下定位，向上回流证据；不代表固定父子树或自动修改企业状态。真实业务完成仍由权威来源确认。Atlas 4.5.6 是需求视图冻结基线；完整任务、会话与子任务 UI 留待后续设计。

### 04 · Adaptive Adapter 四平面

![04 · Adaptive Adapter 四平面](docs/architecture/zh/04-adapter-planes.svg)

控制平面协调生命周期但不授予业务权限；认知生成候选，知识保存经核实的规则，执行平面确定性运行。正式语义与代码须经过独立验证和人工审核。

### 05 · Adapter 制品与实例模型

![05 · Adapter 制品与实例模型](docs/architecture/zh/05-adapter-instances.svg)

同一制品可被多个环境安装，同一安装可配置多个运行实例；来源身份不随升级或账号变化。授权上下文和 Runtime 状态按来源、用户及授权范围隔离。图为逻辑关系，非数据库基数约束。

### 06 · Canonical Data 内部模块

![06 · Canonical Data 内部模块](docs/architecture/zh/06-canonical-data.svg)

标准层将来源陈述与解析结果分离，使用证据与受信任的属性级权威策略协调冲突。实体等价不等于业务关联；修正与回填不得伪造实时业务事件。以下是目标职责，rc.2 仍是候选标准。

### 07 · Business Context 消费边界

![07 · Business Context 消费边界](docs/architecture/zh/07-business-context.svg)

所有消费均经过授权检查；包括查询、计数、关系、证据、订阅与模型上下文。撤权独立于同步，拒绝旧 epoch 的在途结果。接口传输方式待工程及宿主验证。

### 08 · 企业接入与团队使用

![08 · 企业接入与团队使用](docs/architecture/zh/08-enterprise-onboarding.svg)

企业适配工程独立维护。已有企业制品的成员直接安装并独立授权，不必重复生成 Adapter。共享适配能力不等于共享业务权限；首次失败、部分能力、更新失败和回滚必须有明确状态。

### 09 · 智能 Adapter 持续演进

![09 · 智能 Adapter 持续演进](docs/architecture/zh/09-adapter-evolution.svg)

反馈不是事实写入，也不是自动批准。指定未知平台的 Builder 验证需采用独立 oracle、反例及真实运行证据；证据不足保持未知。发布后验证并支持安全回滚。

### 10 · 跨平台业务关系示例

![10 · 跨平台业务关系示例](docs/architecture/zh/10-cross-platform-relations.svg)

示例均为合成业务对象。显式关系或经核实的标识规则优先；文本匹配和 Agent 建议只能在证据与规则允许时形成候选关系。关联不代表身份合并，部署或 Agent 成功不代表需求完成。

### 11 · 当前工程重点与发布路线

![11 · 当前工程重点与发布路线](docs/architecture/zh/11-engineering-roadmap.svg)

SIM-03 是当前正式工程入口，其余为依赖导向的后续验证，不是固定串行承诺。真实企业接入需独立授权，完整未来 UI 不进入当前任务。

[产品愿景](docs/PRODUCT-VISION.md) · [Adapter 架构](docs/ADAPTER-ARCHITECTURE.md) · [Business Context](docs/BUSINESS-CONTEXT.md) · [接入生命周期](docs/INTEGRATION-LIFECYCLE.md) · [产品路线](docs/PRODUCT-ROADMAP.md) · [第一代发布验收](docs/FIRST-RELEASE-GATES.md)。

### 仓库结构

| 目录 | 内容 |
| --- | --- |
| [`baseline/`](baseline/) | 架构基准、冻结 Atlas 及前端设计规范 |
| [`reference/P2.1/`](reference/P2.1/) | 领域逻辑、原型对照及 R01 修复候选 |
| [`reference/S1-RC02-05/`](reference/S1-RC02-05/) | 当前协议候选、字段字典、数据迁移及合规验证 |
| [`reference/S2-SIM02/`](reference/S2-SIM02/) | 动态模拟平台、SDK/Runtime 与 SQLite 检查点参考 |
| [`docs/`](docs/) | 工程迁移、开发任务、原始交接记录 |
| [`evidence/`](evidence/) | 迁移前统一回归的实际运行日志 |
| [`archives/`](archives/) | 八份历史原始归档，仅用于追溯及审计 |

`reference/` 是可运行的验证资产，不是生产模块目录。生产技术栈和 Monorepo 结构需通过首轮工程任务及 ADR 确认。

## 当前进展

| 已有资产 | 验证状态 |
| --- | --- |
| Atlas 4.5.6 | 视觉交互基线已冻结；原始交接 10 个文件完整性校验通过 |
| Canonical Protocol | `1.0.0-rc.2`，60 个 Schema 定义、31 种标准实体、180 条候选字段注册 |
| Atlas 核心投影 | 516 项需求及 3,096 项阶段期限对照，所测核心结果无差异 |
| SIM-02 | 五个独立模拟来源、12 个生命周期检查点、SQLite 事务参考实现 |
| 工程迁移回归 | 526 项领域测试 + 55 项协议测试 + 40 项模拟测试，全部通过 |

[查看测试证据](evidence/) · [协议未完成项](reference/S1-RC02-05/OPEN-GATES.md) · [SIM-02 限制](reference/S2-SIM02/README.md)

上述结果为 Engineering Transition 1.0 的实际回归记录，不是实时 CI 状态，也不代表生产验收或全部 UI 等价。测试包含参数化场景及跨层回归。

## 开发路线

第一代聚焦 **Connected Perception**：统一业务感知、企业智能 Adapter、业务上下文与 Agent 双向融合。需求 UI 工程化、任务基础感知及显式会话关联属于第一代；完整任务/会话/子任务专属 UI 不作为当前发布门槛。当前主要建设 Adapter。

| 阶段 | 状态 |
| --- | --- |
| 架构基准、协议候选、动态模拟 SIM-01 / SIM-02 | 已形成参考成果 |
| 工程初始化与 SIM-03 HTTP 端到端切片 | 下一项任务 |
| 异构平台模拟、公共 Adapter 与企业扩展 | 待建设 |
| Builder / Evolution Skill、人工反馈与发布治理 | 待建设 |
| 企业 Adapter 分发、升级及 Agent Bridge | 待建设 |
| Workbench 工程化、宿主集成及第一代验收 | 待建设 |

自动理解个人业务范围、主动探索未知平台、非结构化消息理解、完整历史回溯与团队观察协作属于后续版本，不进入第一代发布门槛。

### 长期产品路线

Connected Perception → Connected Workspace → Intelligent Perception → Connected Action → Collaborative Workbench。分别建立可信连接、多层级工作空间、主动理解、授权行动及团队协作。后续阶段是方向规划，不是当前实施指令，详见 [产品路线](docs/PRODUCT-ROADMAP.md)。

### 三类验证环境

| 环境 | 验证重点 |
| --- | --- |
| SIM-01–SIM-08 | 可控、可复现的合成业务、故障与权限边界 |
| GitHub 项目自举 | DSH Workbench 自身作为长期真实参考环境（Living Reference Environment），验证需求、任务、PR、CI、人工审查与验收的持续变化 |
| 真实授权企业环境 | 异构平台、企业权限及正式业务语义，支撑实际接入验收 |

这三类证据各有用途。GitHub 是本仓库研发事实的来源，Canonical Business Model 仍由项目协议定义，并适用于各类业务环境。稳定身份、关系、未知值和证据统一按协议表达。Adapter 独立于界面，按实际渠道能力及授权渐进启用感知。未来授权操作另行验证，Atlas 4.5.6 继续作为视觉交互基线。协作及项目配置见 [项目自举](docs/SELF-HOSTING.md)。

## 开发与贡献

开始修改代码前，请阅读：

- [产品愿景](docs/PRODUCT-VISION.md)、[产品路线](docs/PRODUCT-ROADMAP.md)、[Adapter 架构](docs/ADAPTER-ARCHITECTURE.md)：总体方向及当前优先级。
- [AGENTS.md](AGENTS.md)：开发及 Agent 约束。
- [Architecture Baseline 1.0](baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md)：产品边界与架构权威基准。
- [前端设计语言](baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md) 与 [工程交接规范](baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md)：冻结视觉及交互约束。
- [工程迁移规范](docs/TRANSITION.md) 与 [首轮 Codex 任务](docs/CODEX-TASK-01.md)：正式工程入口。
- [原始交接说明](docs/ENGINEERING-HANDOFF.md)：历史资产优先级及回归环境。

通过小步提交、可复现测试与人工评审迭代。保持企业正式事实与本地辅助记录的权威边界，未经核实的语义映射不得用于正式运行。优先采用免费、开源、可审计依赖，兼顾 Windows 与企业内网 npm 环境。

### Agent 工程能力治理

以模型与宿主原生能力为底座，采用最小工程 Harness：优先增强项目知识、真实运行感知、可操作环境及确定性验证；社区能力按实际收益选择、验证和淘汰，不重复建设通用推理与编排。ChatGPT、GitHub、Codex 与用户沿用现有协作边界。详见 [Agent Engineering Guide](docs/AGENT-ENGINEERING.md)。这是一项长期工程指导，不是当前 SIM-03 的新增范围，也不绑定具体模型或插件。

### 安全与许可

私有仓库保存合成测试数据、公共工程资产及本项目经授权的真实研发记录。不得提交企业真实业务数据、内部接口地址、用户凭据、企业专属 Skill 或私有适配资产。企业适配工程独立维护，个人访问权限始终独立。

项目目前尚未指定开源许可证；仓库保持私有。未经明确授权，不进行公开发布、企业系统写入或外部数据传输。

---

<sub>冻结基线与当前参考资产完整性见 <a href="SHA256SUMS.txt">SHA256SUMS.txt</a>；原交接清单保存在 <a href="docs/engineering-transition-1.0.SHA256SUMS.txt">docs/engineering-transition-1.0.SHA256SUMS.txt</a>。原始交接清单保留历史校验值。</sub>
