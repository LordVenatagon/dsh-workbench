# DSH WorkNerve — 文档与理论资产导航

本页是全项目文档的统一导航（documentation map），不复制正式契约、决策、验收或任务状态。各领域权威文件与 GitHub Issue 才是事实来源；[开发治理 §8](DEVELOPMENT-GOVERNANCE.md) 规定理论退出和文档维护规则。技术规范目前以中文为主；项目介绍见 [中文 README](../README.md) / [English README](../README.en.md)。

## 1. 全局规范

| 需要了解 | 唯一主要入口 |
| --- | --- |
| 产品定位与长期目标 | [PRODUCT-VISION](PRODUCT-VISION.md) |
| 产品版本、范围及工程演进 | [PRODUCT-ROADMAP](PRODUCT-ROADMAP.md) |
| 总体架构基准 | [Architecture Baseline 1.0](../baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md)；现行领域修订见下表 |
| 统一软件架构及 DD01–12 待独立审核入口 | [SOFTWARE-ARCHITECTURE §13](research/SOFTWARE-ARCHITECTURE.md#13-软件结构联合收敛accepted-direction--detailed-design-open2026-12-08)；[DD12 §13.6.7](research/SOFTWARE-ARCHITECTURE.md#67-dd-12-统一测试验收及工程交接review-candidate2026-12-09)（候选研究与交接索引，不等于正式冻结或工程授权） |
| 决策、理论工作流、T-DoD、资产治理 | [DEVELOPMENT-GOVERNANCE](DEVELOPMENT-GOVERNANCE.md) |
| 第一代发布门槛 | [FIRST-RELEASE-GATES](FIRST-RELEASE-GATES.md) |
| 共享架构图（可维护原源） | [中文](architecture/README.md) / [English](architecture/README.en.md) |
| Atlas 产品体验及历史基线 | [现行体验替代原则](PRODUCT-ROADMAP.md#atlas-产品体验基线的替代原则accepted2026-12-09)、[P2 验收映射](FIRST-RELEASE-GATES.md)；历史只读 [Atlas 4.5.6 设计语言](../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md)、[前端交接](../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md) |
| 当前协议候选及参考 | [S1 rc.2](../reference/S1-RC02-05/)、[SIM02](../reference/S2-SIM02/)；参考资产不等于生产实现 |

## 2. 理论专项

| ID | 职责与主入口 |
| --- | --- |
| T01 | [BUSINESS-SEMANTICS](BUSINESS-SEMANTICS.md)：业务语义、身份、关系、状态、权威、扩展与个人范围 |
| T02 | [ADAPTER-ENGINEERING-DESIGN](ADAPTER-ENGINEERING-DESIGN.md)：专项成果唯一导航；[ADP 总体架构](ADAPTER-ARCHITECTURE.md)；详细契约、样例、验收、图及历史均由该入口链接 |
| T03 | [PERCEPTION-ARCHITECTURE](PERCEPTION-ARCHITECTURE.md)：个人感知、事件、时序影响、注意力、Atlas/Agent 消费；PER-007 为成果索引与工程交接 |
| T04 | [BUSINESS-CONTEXT](BUSINESS-CONTEXT.md) ：授权消费边界与 T04 Agent 关联、会话及业务上下文专项入口；具体状态与设计见该文 |
| T05 | [INTEGRATION-LIFECYCLE](INTEGRATION-LIFECYCLE.md)：团队、企业资产共享、身份与授权专项入口；复用 T02 ED06、T01 权限语义 |
| T06 | [INTELLIGENT-EVOLUTION](INTELLIGENT-EVOLUTION.md)：跨认知演进的逻辑衔接，复用 ED07、PER-002、CTX 与 T05；正式退出仍按 T-DoD |

专项正式状态以 [治理 §8.5](DEVELOPMENT-GOVERNANCE.md#85-当前落地)、各专项入口及最新 T-DoD 记录为准，不在本页另维护状态表。不把既有跨专项基础重复设计或复制为未来专项。

## 3. 工程与实证（非理论规范）

| 用途 | 入口 |
| --- | --- |
| Agent 协作、授权、交付 | [AGENTS.md](../AGENTS.md) |
| 现行工程任务 | [CODEX-TASK-01](CODEX-TASK-01.md)、[GitHub Issues](https://github.com/LordVenatagon/dsh-worknerve/issues) |
| 迁移及复用边界 | [TRANSITION](TRANSITION.md) |
| 工程能力建设指导 | [AGENT-ENGINEERING](AGENT-ENGINEERING.md) |
| 历史原始交接 | [ENGINEERING-HANDOFF](ENGINEERING-HANDOFF.md)、[archives](../archives/)、[历史完整性清单](engineering-transition-1.0.SHA256SUMS.txt) |
| 测试、审计实证 | [reference](../reference/)、[evidence](../evidence/) |
| 市场/技术研究（不直接成为设计） | [research/market](research/market/README.md) |

任务状态、实施依赖、实际测试结果以相关 Issue/PR、原始证据及用户授权为准。不得从已确认理论推导自动工程授权。

## 4. 维护方式

优先更新现有权威文档，在专题主入口登记独立资产；不按对话轮次新增平行规范。共享设计在其所有者文件修订，其他专项引用；历史使用固定 Git commit 链接和 ADR，不复制一整套历史设计到新目录。具体新增、归档与收尾规则以 [GOV-002 §8.7](DEVELOPMENT-GOVERNANCE.md#87-理论资产组织与增量维护) 为准。保留原文件路径、ID、图源与冻结资产，不为目录整齐牺牲可追溯性。
