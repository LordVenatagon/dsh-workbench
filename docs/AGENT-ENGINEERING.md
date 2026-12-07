# DSH WorkNerve — Agent Engineering Guide

状态：2026-12-06 用户确认纳入项目工程指导。适用于 ChatGPT、Codex 及后续工程 Agent。当前以 GPT-6.2 Sol / Codex 作为能力评估场景；不要求固定模型、客户端或推理档位。本指南不是实施任务、安装清单、产品协议或新的发布门槛。

## 1. 建设目标与约束层级

建立 Minimal Engineering Harness（最小充分工程执行体系）：模型负责智能判断，工程环境提供可信知识、操作能力、真实反馈与可验证结果。随着模型及宿主能力演进，持续减少重复的推理补偿和机械流程，保留必要的安全、权限、架构和验收约束。

| 层级 | 权威内容 | 使用方式 |
| --- | --- | --- |
| 产品及架构 | Architecture Baseline、Atlas 4.5.6、已确认产品路线、FR/G/P2 门槛 | 不由能力扩展改变 |
| 工程授权 | AGENTS.md、用户确认的任务、ADR、权限约束 | 必须遵守 |
| 长期指导 | 本指南 | 按任务需要选择最小充分做法 |
| 动态技术决策 | 模型能力、社区方案评估、已采用配置及证据 | 可替换、可淘汰 |

冲突按 [AGENTS.md](../AGENTS.md) 和 [迁移规范](TRANSITION.md) 处理。本指南不修改冻结资产、候选协议、第一代范围或现有任务授权。

## 2. 能力架构

| 能力 | 主要责任 | 优先建设内容 |
| --- | --- | --- |
| Intelligence | 模型理解、推理、规划、实现和判断 | 原生模型能力，不重复编排通用思考 |
| Knowledge | 项目事实与专业上下文 | 领域语言、ADR、协议、设计语言、已核实工程经验 |
| Capability | 操作实际工程环境 | 原生终端、文件、浏览器、Git、审查、工作树及必要扩展 |
| Observability | 观察实际运行与状态 | 可重现 UI、日志、网络、性能、业务事件、错误及来源证据 |
| Verification | 客观验证结果 | 独立 oracle、契约、回归、安全检查、CI 与交付证据 |

优先级：原生模型与宿主能力 → 官方扩展 → 经审计的开源社区能力 → 必要的项目自建能力。优先补齐 Knowledge、Observability、Verification，而不是默认增强通用规划、调试、代码生成和 Agent 编排。强模型也可能出错；不能因模型能力提高而降低确定性检查。

## 3. 原生能力与实际环境审计

涉及 Harness 变更时，检查当前客户端、模型、版本、授权环境、已配置的工具和项目已有实现。按已验证可用、可启用、受限、不支持、未验证记录结果。Browser/Computer Use、Plan/Goal、Subagents、Worktrees、Review、Hooks、GitHub、App Server/SDK/CLI 等均以实际环境能力为准，不能凭文档宣称已经启用。

优先用原生浏览器完成交互探查及临时验证；只有实际缺口才考虑 Playwright CLI/MCP、Chrome DevTools MCP 等额外工具。可重复的自动化浏览器测试、视觉回归、CI 和独立 oracle 属于项目测试资产，不因原生浏览器可用而删除；保留现有参考工具与复现要求。GitHub 原生能力无法满足授权字段或操作时再评估 CLI/API。App Server、Hooks 等结构化感知需单独验证会话读取、事件完整性、权限及兼容性，不能据此假定可监听所有已有会话，也不自动引入 Codex Adapter 产品范围。

## 4. 项目上下文与 Skills

AGENTS.md 保持必要约束与知识入口，不重复大段规范；长期知识沿用仓库现有 docs、baseline、reference、任务与 ADR，按任务查阅。权威概念、状态语义与设计决策保留来源、适用版本、证据与替代关系；过时知识明确标记，不建立第二套事实源。

只有存在重复、专业且不能由普通文档、脚本或测试充分表达的流程时，才创建或引入 Skill。候选方向：

- Atlas Design：冻结设计语言、交互反模式、动效与真实页面验收，不修改冻结原件。
- Platform & Adapter Engineering：授权探查、业务语义、契约、兼容及独立验证；当前真实企业访问限制不变。
- Workbench Lifecycle：需求、任务、会话、会话内子任务与证据的关联及验证，不假设固定层级树。

以上不是立即创建三个 Skills 的授权。研发 Agent 的 Skills 与产品面向企业的 Builder/Evolution Skills 属于不同职责，不得混用授权、资产或数据。

## 5. 工程执行与真实反馈

按复杂度选择路径，而非强制固定流程：小改动可直接定位、修改、验证；常规需求按需要规划、实现、审查和验证；涉及核心架构、公共契约、权限或发布门槛的变更遵循现有 ADR 与人工确认机制。子 Agent、工作树和独立审查按风险使用；不另建调度系统。

让 Agent 能够在授权本地或合成环境启动应用与独立模拟来源，读取日志、诊断、请求与状态，观察真实页面，复现失败，执行测试。诊断信息需脱敏，避免记录凭据、企业内部地址或无权数据。对 Adapter 保留原始事实、独立期望、授权与撤权检查；对 UI 保留 Atlas 基线和原 P2 验收。不得以自生成期望、弱化断言、模拟批准或截图替代必要的独立验证。

以现有任务和 PR/Issue 记录需求关联、基准 commit、实际命令、环境、通过/失败/跳过、证据、风险、阻塞及下一步；详见 AGENTS.md。关键缺陷使用独立审查；可执行的架构、契约与安全约束优先用测试或 CI 表达。用户保留合并、发布、验收和重大决策权。

## 6. 社区能力：参考、试验与淘汰

下表是当前研究候选与采纳判断，不表示已安装、已审计源码、已证明收益或永久拒绝。后续以当前版本和实际证据更新。

| 来源 | 值得采纳 | 默认处置 |
| --- | --- | --- |
| [Superpowers](https://github.com/obra/superpowers) | 系统调试、完成前验证、独立审查 | 采纳纪律，不默认安装全套 |
| [Compound Engineering](https://github.com/EveryInc/compound-engineering-plugin) | 已验证经验的复用与持续沉淀 | 融入现有项目知识 |
| [GStack](https://github.com/garrytan/gstack) | 交付凭证和运行 QA | 融入既有 PR/Issue 证据，不引入重复浏览器 |
| [Matt Pocock Skills](https://github.com/mattpocock/skills) | 领域语言、ADR、依赖拆分 | 按需参考 |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) / [Spec Kit](https://github.com/github/spec-kit) | 规范驱动、可验证变更 | 融合现有 GitHub 任务，不引入第二套管理事实源 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 设计审查、反模式和精修 | 专项候选，须服从 Atlas |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) / [Web Quality Skills](https://github.com/addyosmani/web-quality-skills) / [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills) | 特定技术栈、性能、可访问性及质量 | 按缺口选取，不整体安装 |
| [ECC](https://github.com/affaan-m/ECC) / [Beads](https://github.com/gastownhall/beads) | Harness 与任务依赖设计 | 参考，不默认接管配置或任务存储 |

参考 [OpenAI Harness Engineering](https://openai.com/index/harness-engineering/) 的环境、知识与反馈理念。社区热度或模型排行榜不足以证明本项目收益；不将其他模型的评测结果直接当作当前模型的效果。

能力治理循环：发现 → 检查实际缺口及重叠 → 审查源码、许可证、安装脚本、传递依赖、Hooks、网络/遥测、数据访问与成本 → 在授权隔离环境对照试验 → 记录决定 → 持续观察 → 原生替代或负收益时淘汰。

第三方能力须免费、开源、源码可审计，不要求付费外部服务；采用时固定来源与版本/commit，尽量项目级配置，最小权限，可卸载及回滚。不执行未经审查的远程安装脚本，不默认开启遥测、自动更新、额外模型调用或外部数据传输。不擅自修改全局配置。

## 7. 评估证据与知识积累

优先利用真实任务对照：保持起始 commit、任务与验收条件、模型及推理档位、权限和运行环境尽可能一致；隔离工作树，必要时重复试验以减小随机性。比较验收通过、回归缺陷、人工干预、耗时、Token/成本（可获得时）、维护与安全负担。无法获取指标时标明缺失，不编造数据或用小样本声称普遍收益。

通过现有 ADR、任务或工程报告记录来源/版本、预期缺口、审计结果、实验条件、证据、采纳/暂缓/拒绝/淘汰决定、适用边界和复评条件。未形成实际能力清单前不创建空白 Registry；有重复管理需求时再建立索引，避免复制事实。重要问题解决后沉淀根因、适用条件、证据及回归测试；普通改动不要求额外生成学习文档。

## 8. 自身研发闭环与范围

沿用 ChatGPT（产品架构与独立审计）、Codex（工程实施与实证）、GitHub（共享事实源）及用户（最终决策）的分工。项目真实研发活动可作为后续授权的产品 dogfooding 场景：真实 GitHub 需求与任务 → Agent 工作及交付 → PR/CI 证据 → Workbench 感知 → 发现缺口 → 反馈下一轮工程改进。区分真实研发事件、合成业务事件及人工确认状态；Agent/PR/CI 完成不自动代表业务需求完成。未授权自动化不启动，真实研发场景不替代独立模拟验证或授权真实企业验收。

当前仍执行 [CODEX-TASK-01 / SIM-03](CODEX-TASK-01.md)，原 [发布矩阵](FIRST-RELEASE-GATES.md) 不变。能力审计、专项试验、可观测性增强及产品级接入按后续授权任务安排，不为建设 Harness 而延迟当前必要交付。不强制新增插件、Skills、配置、任务管理数据库或 CI 服务。

## 9. 多人多 Agent 可复用工作流

以下为 TEAM-AGENDA-01 待评审候选，启用条件见 GOV-003 §9.0。以下是统一 Markdown 工作流入口，可由任何获准 Agent 直接使用；按 [GOV-003](DEVELOPMENT-GOVERNANCE.md#9-gov-003--共同理论建设与多参与者工程治理) 执行，不依赖特定模型或付费插件。无工具/权限时记录限制，不虚构检查；不要读取非必要历史或隐藏验收材料。只在实际授权范围写入 GitHub。

| 工作流 | 输入 | 操作与输出 |
| --- | --- | --- |
| architecture-review | RFC/Design PR、当前 main 与受影响契约 | 识别 L0–L3；独立比较方案、反例、兼容、安全、范围及 TD 缺口；逐项指出来源、风险、阻塞/非阻塞、修订条件；输出 Recommend / Changes Requested / Blocked，绑定 head SHA；不得代人批准 |
| task-readiness | Issue、最新架构、依赖、环境 | 确认共同工程计划、提供/消费契约与依赖类型；对 TR-01–08 逐项检查；查重、实际依赖状态、授权、资源隔离；输出 Ready candidate / Blocked / Proposed 建议及证据；获授权人类才可确认 Ready |
| task-execution | 已授权 Ready Issue、领取记录、基准 | 核实唯一主执行者及写入范围；独立分支或 worktree、复用现有实现、实际测试；记录证据及限制，提交 PR 与 Review Ready/Blocked 建议；不得自行验收 |
| task-verification | Issue、PR head/base、CI、独立环境 | 独立按 EV-01–04 与任务既有验收（不替代 ED04 V1–V4/S1–S4）逐项 Pass/Fail/Blocked/Not Run/N/A；区分静态/模拟/真实/盲测证据，核对实际运行 SHA、制品摘要、失败判据；输出缺陷、阻塞及验收建议，不直接改实现、合并或关闭 |

通用调用语句：读取本仓库最新 AGENTS.md、GOV-003 及对应任务权威资产，执行 <工作流名称>，目标为 <Issue/PR>，报告人类责任人、基准 SHA、证据链接、逐项结果、风险和下一步；不越权。详细验收矩阵继续引用原所有者文档，不重复建立。报告直接进入关联 Issue/PR；审查结论需由明确授权的人类本人核实、批准。Agent 输出不是人类审批记录。

#10 实施者仅读取公开开发材料；验收 Agent 仅在独立验收人员授权域内工作。避免将 oracle、seed、管理凭据或隐藏测试结果明细放入 Builder 可访问的聊天、仓库、日志、缓存或 CI artifact。详见 [Development Lab](SELF-HOSTING.md#7-多人协作与-development-lab)。
