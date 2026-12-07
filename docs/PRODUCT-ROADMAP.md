# DSH Workbench — 产品与工程路线

状态：2026-12-06 总体方向已确认。阶段名称为工作名称，非发行承诺；未来能力细节待讨论。

## 第一代：Connected Perception

目标：在至少一个真实授权企业环境中建立可信、持续、可演进的业务感知，供人和 Agent 使用。

| 能力 | 第一代交付边界 |
| --- | --- |
| 需求 | Atlas 工程化及真实业务观察，原 P2 验收有效 |
| 任务 | 标准工作对象、关系、基础感知；完整任务 UI 后续建设 |
| Agent | 任意有意义业务层级显式绑定、授权上下文、活动与会话定位 |
| 会话内子任务 | 协议具备承载与扩展路径；宿主有真实能力时基础感知，完整视图非门槛 |
| Adapter | 指定平台智能接入、公共复用、企业工程、运行、反馈、人工核实、分发升级与回滚 |
| Context | 独立授权消费、来源证据、稳定身份、增量与撤权 |
| 团队 | 共享适配资产，成员独立认证和数据权限 |

不要求全部平台同时适配；允许部分能力 Adapter。企业写入、自动 Agent 调度、完整历史回溯、主动理解未知平台及团队共享观察不作为第一代门槛。

需求为当前大版本最高业务观察维度。Adapter 领域理论可研究外部平台的多业务作用域，当前接入仅正确识别和映射必要事实；不引入需求上层管理、通用作用域化事实协议或 Membership 模型。该领域能力保留为下一大版本候选，具体范围另行确认；不改变既有组织/团队归属、来源与授权作用域、业务关系或 Agent 绑定能力。

第一代个人感知方向遵循 [SEM-007A](BUSINESS-SEMANTICS.md)：继承原系统权限，识别个人身份与职责、必要关联及手动关注，确定性收敛采集、展示与任务上下文。感知范围不等于权限，不默认全量同步；复杂角色推断与智能相关性留给 Intelligent Perception。具体实施与原验收映射待独立授权，不新增发布门槛。

## 产品演进

| 阶段 | 方向 |
| --- | --- |
| Connected Perception | 可靠连接、业务事实与基础 Agent 感知 |
| Connected Workspace | 需求—任务—会话—子任务的完整工作空间与双向定位 |
| Intelligent Perception | 个人相关性、主动风险感知、跨业务依赖与上下文推理 |
| Connected Action | 在授权、审批及审计下协作执行和结果验证 |
| Collaborative Workbench | 团队观察、知识共享、多 Agent 协作及企业能力生态 |

以上不是严格串行的版本计划；基础 Agent 关联已属于第一代，Adapter 持续贯穿各阶段。具体 UI、操作权限、编排方式及发布门槛需另行设计确认。

## 当前工程路线

继续遵循 Architecture Baseline 1.0 的 S0–S10 与原 P2 前端验收，不改变 CODEX-TASK-01 的工程入口。

| 工程阶段 | 内容 |
| --- | --- |
| S0–S1 | 基准归档、协议候选；继续异构样本和兼容验证 |
| S2–S3 | SDK、合规测试、企业模板、Runtime/Context、SIM-03 HTTP 端到端切片 |
| S4–S5 | 公共 Adapter、企业扩展、平台审查 Builder Skill |
| S6–S7 | 企业制品分发、升级回滚、反馈与人工治理 |
| S8–S9 | 真实授权接入、Workbench 与 Agent 双向融合 |
| S10 | 第一代端到端验收 |

当前核心是 Adapter 体系；早期验证宿主能力（先模拟/接口审查）、Atlas 投影及异构合成样本；真实授权最小样本在本地获准后尽早验证，避免后期结构性返工。不得以模拟测试代替真实验收。验收遵循原架构基准第 8 节；未来 UI 不混入当前工程任务。

## 验证依赖与工程切片

以下编号沿用当前任务的 SIM03–SIM08 计划，不新建平行路线；具体任务通过 GitHub 交接后实施。

| 切片 | 依赖及验收重点 |
| --- | --- |
| SIM-03（当前） | 参考回归 → 真实本地 HTTP → 最小 Adapter/Runtime/授权 Context；严格遵循 CODEX-TASK-01 |
| SIM-04 | 基于最小切片扩展独立异构模拟企业，验证跨平台关系、权威、部分能力及公共组合扩展 |
| SIM-05 | 独立预期的 Builder/Evolution 验证，已知平台复用与指定未知平台候选生成；人工确认 |
| SIM-06 | 制品信任、控制平面、安装/多实例/升级回滚及个人授权，结合 S6–S7 反馈治理 |
| SIM-07 | 宿主模拟/实际能力审查、Agent 显式关联与 Context，验证未来执行模型承载路径 |
| SIM-08 | 压力、故障隔离、宿主生命周期、资源、安全与恢复 |
| S8–S10 | 真实授权企业与宿主验证、Atlas 工程化、第一代端到端发布验收 |

依赖非机械串行；尽早用最小场景暴露身份、关系、授权及宿主限制，禁止为未来能力提前创建大量空模块。先模拟的当前决策优先；真实企业接入需单独授权。各切片以 [第一代发布验收矩阵](FIRST-RELEASE-GATES.md) 追踪，不将全部发布要求强加于当前任务。

## 并行研发与持续决策

遵循 [双轨研发与决策治理](DEVELOPMENT-GOVERNANCE.md)（GOV-001）：理论专项与已授权工程切片并行，工程反馈驱动理论修订。T01 总体架构方向已确认；T02 智能 Adapter 于 2026-12-06 Theory Complete（工程验证开放）。[T03 感知事件体系](PERCEPTION-ARCHITECTURE.md) 于 2026-12-07 Theory Complete（最终状态、验收设计与限制见 PER-007，工程验证开放）；T04 另行启动；GitHub 自用验证为候选场景。此机制不改变 SIM-03 当前任务、S0–S10、原 P2 或发布门槛；新增实施范围须独立确认并归档。

理论专项统一遵循 [GOV-002 / T-DoD](DEVELOPMENT-GOVERNANCE.md#8-gov-002--理论建设完成标准theory-definition-of-done--t-dod)。现行理论入口与资产归属见 [项目文档导航](README.md)，具体退出证据见各专项最终审查，不在产品路线重复维护历史状态、图表数量或验收清单。T02 权威交接见 [专项成果入口](ADAPTER-ENGINEERING-DESIGN.md)；工程授权及真实验收不因理论退出改变。

## T02 工程化需求及任务

[WB-REQ-003 / #8](https://github.com/LordVenatagon/dsh-workbench/issues/8) 为 T02 工程化需求，关联第一代目标 #2；不是新增需求上层业务模型。权威设计见 [ADP-001–007 与架构图](ADAPTER-ARCHITECTURE.md)。任务为 GitHub Issues：[#9 SIM04](https://github.com/LordVenatagon/dsh-workbench/issues/9)、[#10 SIM05](https://github.com/LordVenatagon/dsh-workbench/issues/10)、[#11 SIM06](https://github.com/LordVenatagon/dsh-workbench/issues/11)、[#12 SIM05/06 反馈](https://github.com/LordVenatagon/dsh-workbench/issues/12)、[#13 SIM07](https://github.com/LordVenatagon/dsh-workbench/issues/13)、[#14 SIM08](https://github.com/LordVenatagon/dsh-workbench/issues/14)。以 Issue 内验收和依赖为权威，不重复建立任务文档。[#4/CODEX-TASK-01](https://github.com/LordVenatagon/dsh-workbench/issues/4) 已验收关闭；#9 已提交 PR #15 待审，后续按依赖逐项授权，真实来源 #5 单独授权。[Issue #3](https://github.com/LordVenatagon/dsh-workbench/issues/3) 记录了私有 Project 及 #1–#5 原生关系的验证。

## 长期验证环境

| 环境 | 范围与证据 |
| --- | --- |
| SIM-01–SIM-08 | 可控合成业务、独立预期、可重复注入的故障、权限撤销及恢复 |
| DSH Workbench 自举（Living Reference Environment） | 用 GitHub 私有项目管理真实研发，验证从需求到任务、提交、PR、CI、人工验收与 Agent 交接的演进 |
| 真实授权企业环境 | 通过另行授权的接入验证异构平台、企业权限、业务权威及语义 |

自举以 [项目自举规则](SELF-HOSTING.md) 运行，使用现有 Canonical Business Model 和统一身份、关系、时间、证据及未知值语义。真实业务覆盖持续变化，合成测试提供可复现的异常和恢复证据，企业环境提供实际接入与发布验收证据。GitHub 只读 Adapter 的后续验证由 [Issue #5](https://github.com/LordVenatagon/dsh-workbench/issues/5) 跟踪，以 SIM-03 和治理能力可用为前提。现有 S0–S10、SIM-03–SIM-08 和第一代发布门槛继续适用。

Adapter 独立于 Workbench UI，逐步使用已验证的渠道能力及授权范围。缺失能力或数据保持未知。第一代以感知优先，未来业务操作继续遵循独立授权、审批和审计。Atlas 4.5.6 冻结视觉交互基线，产品能力继续按路线演进。


T03 工程化入口为 [WB-REQ-004 / #16](https://github.com/LordVenatagon/dsh-workbench/issues/16)，详细设计、任务依赖与验收见 [PER-007](PERCEPTION-ARCHITECTURE.md)。#17–20 均为 Proposed，未授予实施授权；不改变既定 FR/P2 或版本范围。
