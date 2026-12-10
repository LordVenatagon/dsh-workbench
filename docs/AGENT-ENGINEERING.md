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

以上不是立即创建三个 Skills 的授权。研发 Agent 的 Skills 与产品面向企业的 Builder/Evolution Skills 属于不同职责，不得混用授权、资产或数据。 产品 Skill 的新增、拆分、采纳及退役遵循 [DD-08 §2.4 SKL-001](architecture/software/INTEGRATION-EVOLUTION.md#24-skl-001--产品-skill-新增与演进规范)，本指南不重复定义产品规则。

## 5. 工程执行与真实反馈

按复杂度选择路径，而非强制固定流程：小改动可直接定位、修改、验证；常规需求按需要规划、实现、审查和验证；涉及核心架构、公共契约、权限或发布门槛的变更遵循现有 ADR 与人工确认机制。子 Agent、工作树和独立审查按风险使用；按实际需要复用已有工具，不要求部署 Symphony 或自建通用调度系统；运行权限仍单独控制。

让 Agent 能够在授权本地或合成环境启动应用与独立模拟来源，读取日志、诊断、请求与状态，观察真实页面，复现失败，执行测试。诊断信息需脱敏，避免记录凭据、企业内部地址或无权数据。对 Adapter 保留原始事实、独立期望、授权与撤权检查；对 UI 保留 Atlas 基线和原 P2 验收。不得以自生成期望、弱化断言、模拟批准或截图替代必要的独立验证。

以现有任务和 PR/Issue 记录需求关联、基准 commit、实际命令、环境、通过/失败/跳过、证据、风险、阻塞及下一步；详见 AGENTS.md。关键缺陷使用独立审查；可执行的架构、契约与安全约束优先用测试或 CI 表达。用户保留合并、发布、验收和重大决策权。

## 6. 社区能力：参考、试验与淘汰

具体社区工具对照及历史来源见[固定研究记录](https://github.com/LordVenatagon/dsh-worknerve/blob/806401e6f3f2e77822ce752bfed970e695c59962/docs/AGENT-ENGINEERING.md#6-社区能力参考试验与淘汰)。不把候选清单当当前工具安装要求；采用以真实缺口和可审计净收益为准。

能力治理循环：发现 → 检查实际缺口及重叠 → 审查源码、许可证、安装脚本、传递依赖、Hooks、网络/遥测、数据访问与成本 → 在授权隔离环境对照试验 → 记录决定 → 持续观察 → 原生替代或负收益时淘汰。

第三方能力须免费、开源、源码可审计，不要求付费外部服务；采用时固定来源与版本/commit，尽量项目级配置，最小权限，可卸载及回滚。不执行未经审查的远程安装脚本，不默认开启遥测、自动更新、额外模型调用或外部数据传输。不擅自修改全局配置。

## 7. 评估证据与知识积累

优先利用真实任务对照：保持起始 commit、任务与验收条件、模型及推理档位、权限和运行环境尽可能一致；隔离工作树，必要时重复试验以减小随机性。比较验收通过、回归缺陷、人工干预、耗时、Token/成本（可获得时）、维护与安全负担。无法获取指标时标明缺失，不编造数据或用小样本声称普遍收益。

通过现有 ADR、任务或工程报告记录来源/版本、预期缺口、审计结果、实验条件、证据、采纳/暂缓/拒绝/淘汰决定、适用边界和复评条件。未形成实际能力清单前不创建空白 Registry；有重复管理需求时再建立索引，避免复制事实。重要问题解决后沉淀根因、适用条件、证据及回归测试；普通改动不要求额外生成学习文档。

## 8. 自身研发闭环与范围

沿用 ChatGPT（产品架构与独立审计）、Codex（工程实施与实证）、GitHub（共享事实源）及用户（最终决策）的分工。项目真实研发活动可作为后续授权的产品 dogfooding 场景：真实 GitHub 需求与任务 → Agent 工作及交付 → PR/CI 证据 → Workbench 感知 → 发现缺口 → 反馈下一轮工程改进。区分真实研发事件、合成业务事件及人工确认状态；Agent/PR/CI 完成不自动代表业务需求完成。未授权自动化不启动，真实研发场景不替代独立模拟验证或授权真实企业验收。

当前仍执行 [CODEX-TASK-01 / SIM-03](CODEX-TASK-01.md)，原 [发布矩阵](FIRST-RELEASE-GATES.md) 不变。能力审计、专项试验、可观测性增强及产品级接入按后续授权任务安排，不为建设 Harness 而延迟当前必要交付。不强制新增插件、Skills、配置、任务管理数据库或 CI 服务。


### 8.1 Symphony 研发编排（用户选定，2026-12-10）

**Deferred（2026-12-10 用户确认暂缓）。** 此前 Symphony 选型及只读 P02 配置仅保留为可追溯参考，不再作为当前研发基础设施的必选项或开工前置，不启用 #33 的调度标签。P02 独立接手继续遵 J06，可由任一满足隔离和证据要求的工程 Agent/人工审查者完成，不要求 ChatGPT、Codex、DSH 或 Symphony。自动研发工具及多 Agent 后端的比较暂不展开，其任务编排、续轮、验证与恢复思想在后续个人任务工作台专项中按实际业务需要重新评估，见 [产品路线](PRODUCT-ROADMAP.md)。以下为历史候选方案与未验证的运行配置，恢复试点需重新确认。

**历史选型记录（2026-12-10；未部署）。** 用户明确选择直接采用 [OpenAI Symphony](https://github.com/openai/symphony)，而非先建设双定时任务或自研 Orchestrator。它是项目研发基础设施（非 WorkNerve 产品运行时），GitHub 仍为任务、设计、证据和授权权威。采用官方 Apache-2.0 Elixir 实现，参考源码固定 [be10a1b](https://github.com/openai/symphony/tree/be10a1b79df723d6d7612b5651c8522704dafb2e)，首次在独立 WSL2/Linux 环境按官方 [安装说明](https://github.com/openai/symphony/blob/be10a1b79df723d6d7612b5651c8522704dafb2e/elixir/README.md) 构建；不把 Elixir/mise 引入产品 workspace，不默认引入付费 API。当前只静态审阅 upstream GitHub adapter/client/agent_tool、配置 schema 与 Issue.routable；未完成全部依赖安全审计或实际安装。官方实现仍是 trusted-environment engineering preview。

**历史试点参考配置（暂停，不运行）：** 根 [WORKFLOW.md](../WORKFLOW.md) 是项目 Symphony 配置及执行提示词。第一轮只读 P02 独立接手（J06 §7 已登记的现有工作），不自动授予 M0/M1 或 #10 权限。明确 Github repo、open/closed、required_labels: [symphony-p02-approved]、单并发、4 turns per invocation、read-only、无模型侧网络，克隆独立 workspace；这不是累计调用/总时长硬上限。标签尚未创建或应用，需由可信 owner 确认仅对 P02 审查 Issue 应用，不能用普通 open/attention/enhancement 代替。验证未标记任务（包括 #2/#5/#10）与 PR 均不派发；撤销标签/停止进程应停止继续调度，实际取消竞态须验证。禁止读取 #10 隐藏 oracle。首轮运行建议前台、有外部进程时间上限，完成/阻塞立即停止及撤标签，防止重启重复派发。不能将运行日志当验收。

**执行闭环目标（待实际准入）：** 可信授权及依赖满足 → 任务路由/独立 workspace → Builder 实施及独立确定性测试 → 绑定 head SHA 的 Verifier 审查 → L0/L1 自动修复并复验 → L2/L3 原 Issue/PR 反馈及独立审查/用户批准 → 依据新基准恢复 → 合流/验收 → 下一已授权任务。任务/PR/CI 不自动等同验收。GitHub adapter 只提供 open/closed、标签、公开 issue 数据，不内建完整依赖图（normalized blocked_by 为空），不能默认视所有 open/带标签 issue 为 Task Ready；所有权、依赖及授权基准须另核。Symphony 启动 Codex，不自动唤醒本 ChatGPT 会话；独立设计/审核可用新的 Codex 上下文，重大决策与用户交互仍遵 GOV-001 §4.1。持久化设计反馈、已审 SHA、下一动作和阻塞原因留在 GitHub，不依赖 Symphony 内存 blocked map；重启不得盲重试。

**真实写入前门槛：** 上游 GitHub dynamic tool 支持 GET/POST/PATCH/PUT/DELETE，按配置 token 的权限调用 REST；虽移除 tracker token 环境变量，标签和提示词并非权限隔离。首轮 token 使用仅指定仓库的 fine-grained PAT（Metadata read、Issues read、Contents read、Pull requests read，按实际需要，不给写权限），Git 克隆公开代码，不让 Codex 继承既有广泛写凭据。首轮在 stdout/运行日志返回 P02 报告，人工/可信接手者归档；尚非无人值守写入闭环。后续启用写入前须明确独立 runner identity、main 与冻结资产保护、禁止自动合并/发布、授权标签不可由执行者自行取得（受控发放/必要的宿主侧工具范围限制，不能仅靠 prompt）、任务互斥及总预算/重启去重、反馈/PR 审查与 head SHA 校验；用合成负例和真实权限验证。未通过则继续只读或限定授权范围，不扩大权限。后续普通代码写入及真实工程授权仍由 GOV、获准 Issue 与用户决定；不得自动激活 #28/#29 或 #2/#10。

**历史部署方案（WSL2/Linux，暂停）：** 安装并审查 Git、Codex CLI、mise；在独立 Linux 用户环境确认 `codex --version`、`codex login status`。从上游 clone 后 checkout 固定 SHA，检查 elixir/mise.toml 后按官方说明 `mise trust`、`mise install`、`mise exec -- mix setup`、`mise exec -- mix build`。另 clone 本仓库配置，使用本地环境变量 `GITHUB_TOKEN`（勿提交或粘贴到聊天）与 `SYMPHONY_WORKSPACE_ROOT`（独立 Linux 路径），从 upstream elixir 目录执行 `mise exec -- ./bin/symphony /absolute/path/to/worknerve/WORKFLOW.md`。先无标签启动确认零派发，停机后由 owner 给 P02 审查 issue 添加唯一标签，使用前台外部时间限制运行，结束或异常撤标签并停服务。Dashboard 如启用仅本地可信环境，避免外部暴露。真实部署、登录/额度、网络、sandbox、label 撤销及 restart 负例待验证；不宣称已启用。