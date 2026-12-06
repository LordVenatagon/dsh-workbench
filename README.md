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

```mermaid
flowchart TD
    Sources[企业业务系统] --> Public[公共平台 Adapter]
    Public --> Enterprise[企业专属扩展]
    Sources --> Enterprise
    Enterprise --> Runtime[Adapter SDK / Runtime]
    Skills[Builder / Evolution Skills] -. 审查、生成、人工核实 .-> Enterprise
    Runtime --> Protocol[Canonical Business Model]
    Local[本地辅助记录] --> Protocol
    Host[DSH 宿主活动] --> Protocol
    Protocol --> Context[Business Context]
    Context --> Perception[Perception Engine]
    Perception --> UI[Workbench 多层工作空间]
    UI --> Req[需求]
    UI --> Task[任务]
    UI --> Session[会话与子任务]
    Context --> Agent[DSH Agent / 授权插件]
    UI -. 问题反馈 .-> Skills
```

这是已确认的目标逻辑架构，不代表图中所有模块均已实现。Adapter 不依赖 Workbench UI；企业正式状态与排期由企业系统确认，Agent 执行完成不代表业务完成。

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

### 七层逻辑架构

Experience → Intelligence & Collaboration → Business Context → Canonical Data → Adaptive Adapter → Source & Host Integration；Engineering Foundation 横切各层。不是固定调用链或独立服务。Adapter 四平面（认知、知识、执行、控制）支撑实例管理、跨平台关系解析、持续生成与治理。详见 [产品愿景](docs/PRODUCT-VISION.md)、[Adapter 架构](docs/ADAPTER-ARCHITECTURE.md)、[Business Context](docs/BUSINESS-CONTEXT.md)、[接入生命周期](docs/INTEGRATION-LIFECYCLE.md)、[第一代发布验收](docs/FIRST-RELEASE-GATES.md)。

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

## 开发与贡献

开始修改代码前，请阅读：

- [产品愿景](docs/PRODUCT-VISION.md)、[产品路线](docs/PRODUCT-ROADMAP.md)、[Adapter 架构](docs/ADAPTER-ARCHITECTURE.md)：总体方向及当前优先级。
- [AGENTS.md](AGENTS.md)：开发及 Agent 约束。
- [Architecture Baseline 1.0](baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md)：产品边界与架构权威基准。
- [前端设计语言](baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md) 与 [工程交接规范](baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md)：冻结视觉及交互约束。
- [工程迁移规范](docs/TRANSITION.md) 与 [首轮 Codex 任务](docs/CODEX-TASK-01.md)：正式工程入口。
- [原始交接说明](docs/ENGINEERING-HANDOFF.md)：历史资产优先级及回归环境。

通过小步提交、可复现测试与人工评审迭代。保持企业正式事实与本地辅助记录的权威边界，未经核实的语义映射不得用于正式运行。优先采用免费、开源、可审计依赖，兼顾 Windows 与企业内网 npm 环境。

### 安全与许可

当前仓库仅用于合成数据及公共工程开发。不得提交企业真实业务数据、内部接口地址、用户凭据、企业专属 Skill 或私有适配资产。企业适配工程独立维护，个人访问权限始终独立。

项目目前尚未指定开源许可证；仓库保持私有。未经明确授权，不进行公开发布、企业系统写入或外部数据传输。

---

<sub>冻结基线与当前参考资产完整性见 <a href="SHA256SUMS.txt">SHA256SUMS.txt</a>；原交接清单保存在 <a href="docs/engineering-transition-1.0.SHA256SUMS.txt">docs/engineering-transition-1.0.SHA256SUMS.txt</a>。原始交接清单保留历史校验值。</sub>
