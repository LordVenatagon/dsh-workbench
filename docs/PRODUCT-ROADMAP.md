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

遵循 [双轨研发与决策治理](DEVELOPMENT-GOVERNANCE.md)（GOV-001）：理论专项与已授权工程切片并行，工程反馈驱动理论修订。T01 总体架构方向已确认；T02 智能 Adapter 于 2026-12-06 Theory Complete（工程验证开放）。[T03 感知事件体系](PERCEPTION-ARCHITECTURE.md) 前置理论暂停已解除，保留草案，下一专项另行启动；GitHub 自用验证为候选场景。此机制不改变 SIM-03 当前任务、S0–S10、原 P2 或发布门槛；新增实施范围须独立确认并归档。

理论专项统一遵循 [GOV-002 / T-DoD](DEVELOPMENT-GOVERNANCE.md#8-gov-002--理论建设完成标准theory-definition-of-done--t-dod)：总体架构方向确认不等于理论完成；以独立工程交接及可验证契约为退出条件。T02 ED01–07 已归档，C01–08、图表归档及正式退出均获确认；[最终 T-DoD 审查 §9](adapter/T02-HANDOFF-REVIEW.md)（commit 193eb85219436936235ffad033c5be3d4c0ea4d8）为 Theory Complete，TD01–08 理论 Pass。[统一契约](adapter/T02-INTEGRATION-CONTRACT.md)、[验收矩阵](adapter/T02-ACCEPTANCE-MATRIX.md)、[图表索引](adapter/T02-DIAGRAM-INDEX.md) 为交接基准。工程测试、渲染及真实环境实证仍未验证；#4 原授权不变，#9–14 proposed，T03 可作为下一理论专项另行启动。

## T02 工程化需求及任务

[WB-REQ-003 / #8](https://github.com/LordVenatagon/dsh-workbench/issues/8) 为 T02 工程化需求，关联第一代目标 #2；不是新增需求上层业务模型。权威设计见 [ADP-001–007 与架构图](ADAPTER-ARCHITECTURE.md)。任务为 GitHub Issues：[#9 SIM04](https://github.com/LordVenatagon/dsh-workbench/issues/9)、[#10 SIM05](https://github.com/LordVenatagon/dsh-workbench/issues/10)、[#11 SIM06](https://github.com/LordVenatagon/dsh-workbench/issues/11)、[#12 SIM05/06 反馈](https://github.com/LordVenatagon/dsh-workbench/issues/12)、[#13 SIM07](https://github.com/LordVenatagon/dsh-workbench/issues/13)、[#14 SIM08](https://github.com/LordVenatagon/dsh-workbench/issues/14)。以 Issue 内验收和依赖为权威，不重复建立任务文档。#4/CODEX-TASK-01 仍是当前工程入口；后续按依赖逐项授权，真实来源 #5 单独授权。原生 Project/子任务及依赖关系待 #3 工程环境补齐，目前使用 Issue 互链和清单。
