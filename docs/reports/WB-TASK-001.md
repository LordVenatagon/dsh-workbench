# WB-TASK-001 · GitHub 工程治理证据

| 项目 | 记录 |
| --- | --- |
| 权威规范 | [SELF-HOSTING](../SELF-HOSTING.md)，[Issue #3](https://github.com/LordVenatagon/dsh-workbench/issues/3) 跟踪验收 |
| 私有项目 | [DSH Workbench Development](https://github.com/users/LordVenatagon/projects/1)，已关联 `LordVenatagon/dsh-workbench` |
| 分支与评审 | `governance/self-hosting-bootstrap` · [PR #6](https://github.com/LordVenatagon/dsh-workbench/pull/6) |
| 输入提交 | 首轮 `main` 为 `c6c1cb663c48cf8f529ebebb6d7084f6f62ac110`，PR #6 开始于 `7a7e088c72f32232f65c9a6dc1318989ddbd30cf`。复验纳入 `main` 的 `096f91a51bb4f32a1e0b625f7db20e0c443037c6`。 |
| 活动开始 | 2026-12-06T05:22:02Z；Codex；Session Reference Unknown。[开始记录](https://github.com/LordVenatagon/dsh-workbench/issues/3#issuecomment-7452228769) |
| 审查 | 已响应 [ChatGPT 静态审查](https://github.com/LordVenatagon/dsh-workbench/pull/6#pullrequestreview-6211184938)。见下方复验证据，独立复验及用户验收待完成。 |

## G0 · 能力及授权

| 能力 | 实测渠道与结果 |
| --- | --- |
| 本地 GitHub CLI | Windows PowerShell 找不到 `gh`，因此 `gh auth status` 和 `gh project list --owner @me` 未执行。使用 Git Credential Manager 和用户确认的 GitHub CLI OAuth 设备授权，调用 GitHub 公开 API。 |
| 身份、仓库读、写、管理 | 首轮 REST `GET /user`、`GET /repos/{owner}/{repo}` 返回 200，GraphQL `viewerPermission=ADMIN`。首轮读取仓库为私有，read/push/admin 权限存在。活动评论、受控分支推送和 PR #7 已实测。后续可见性漂移及恢复见复验记录。 |
| 用户 Projects 读取、创建 | 原凭据仅有 `gist, repo, workflow`，GraphQL 返回 `INSUFFICIENT_SCOPES`。浏览器授权后返回 `project, repo`，列表起始为 0，随后创建私有 Project #1。 |
| Project 字段、条目、关联 | 公开 GraphQL 创建并读回，`viewerCanUpdate=true`。检查所需单选项存在、日期类型正确、仓库关联及五条条目均可读。 |
| 子任务与依赖 | 公开 Issues REST 读写实测。所有五条原生关系读取并交叉核对，未改动 Issue 正文中的业务决策。 |
| Project 视图 | 公开 GraphQL 实测创建 table、board、roadmap 及更新过滤器。Roadmap 带可见字段配置时返回 `UNPROCESSABLE`，移除该参数后创建成功。浏览器验证 `business-type:` 可正确限制结果，设置列、分组、排期字段及默认入口。 |
| Project 工作流 | 公开 GraphQL 可读已保存工作流及启用状态，当前公开 schema 未发现适用的启用/编辑 mutation。通过授权浏览器配置并读回。 |
| Actions 执行与读取 | REST 读取仓库 Actions 设定、历史运行和工作流列表。只读仓库权限的 SIM-03 Workflow 由真实分支 push 触发并成功完成。[Actions 运行](https://github.com/LordVenatagon/dsh-workbench/actions/runs/47613766659) |
| 活动与历史 | 私有 Issue 活动评论、原生 Issue 关系、当前 Project 字段、工作流和 Actions 结果均可通过公开接口读取。完整 Project 字段变更历史与未记录的过去时间保持未知。 |

来源：[Projects GraphQL](https://docs.github.com/en/graphql/reference/projects) · [原生子任务](https://docs.github.com/en/rest/issues/sub-issues) · [Issue 依赖](https://docs.github.com/en/rest/issues/issue-dependencies) · [原生工作流](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-built-in-automations)

## G1–G5 · 配置、交付和验证

- 已验证 11 个独立字段和 5 个既有 Issue，使用日期字段记录 #3/#4 的实际开始。未知计划日期、实际结束、负责人及健康度留空。原生关系为 #1 → #3/#5，#2 → #4，#5 依赖 #3/#4。#5 的 `attention` 指向这两个真实依赖。
- 已保存 Requirements、Execution、Roadmap、Agent Queue、Acceptance 和 Attention。Requirements 成为首个视图。默认执行范围排除 Accepted/Superseded，并保留原全量视图。Execution 列和 Acceptance 分组均使用 Execution，Roadmap 使用 Planned Start/Planned End。浏览器实测 Requirements 包含两项需求、Execution 包含三项任务。
- GitHub 默认有六条启用的 Project 工作流。已停用 Auto-close issue、Pull request merged、Item closed、Pull request linked to issue、Auto-add sub-issues to project。原生 Issue 状态同步和 Auto-archive 保持关闭。启用 Auto-add to project，限定本仓库 `is:issue`。保留 Item added → Todo 作为技术初始标记，新任务模板给出 Proposed，经分流后写业务字段。
- 已验证 PR #7 与 Issue #4 的双向交付引用，以及托管 CI outcome。采用不触发关闭的引用，验收由人单独记录。首轮只导入既有 Issues，随后在 #8–#14 核实自动导入。排期历史制度已归档，本次复验未发现这些条目的计划日期。
- `python -B scripts/bootstrap_project.py` 只看本地预览；`--inspect` 查询实际状态；`--apply --project-number 1 --actual-start 2026-12-06` 复用目标。首次写入后遇到 Project 列表读回延迟，已修复为有界读回，写入失败不会自动重试。Roadmap 参数不兼容后继续复用已创建项目和条目。成功应用后再次执行，返回 `mutations: {}`，原有五个 Issue、所有视图和原生关系保持，#4 的 Delivery / Review Ready 仍保留。缺少 scope 的原 Git 凭据运行 `--apply` 已在写入前拒绝。
- `python -B -m unittest discover -s scripts/tests -v` 运行 10 项，全部通过。覆盖预览、作用域失败、非空值保护、归档保留、类型/选项、冲突父关系、项目标题歧义、部分失败恢复、延迟读回和 Roadmap 参数。说明及测试源均随提交维护。
- [SELF-HOSTING](../SELF-HOSTING.md)、双语 README、AGENTS、路线图、三个 Issue 模板和 PR 模板定义 GitHub 事实承接、权威规范、审查与人工验收。GitHub 参考环境与合成 SIM、授权企业环境互补。GitHub Adapter 留待 #5，当前未接触企业系统。

## PR #6 审查整改与复验

审查基于 `ed37f8a`。随后 `90dd37f` 已解决产品路线图冲突，保留两侧的 GOV-002、T02 更新及项目自举。复验将 `main` 更新至 `096f91a`，该提交提供 T03 权威理论资产。最新基准整合无冲突，理论资产与 `main` 字节一致。保留 `AGENTS.md`、双语 README 和路线图中的上游更新及本 PR 的治理增量。当前清单以 Git blob 复核 157/157，历史清单和冻结资产保留。最终候选 SHA 及合并状态记录于 [PR #6](https://github.com/LordVenatagon/dsh-workbench/pull/6)。

### 仓库与 Project 可见性

2026-12-06 所有者 REST 读取确认仓库一度为 `visibility=public`、`private=false`，匿名读取返回 HTTP 200。Project #1 由独立的所有者 GraphQL 查询确认 `public=false`，仍关联该仓库。收到用户明确授权后，仅对目标仓库写入 `private=true`。22:38（UTC+8）复验得到 `visibility=private`、`private=true`，匿名读取返回 HTTP 404。变更前 API 显示零 forks、零 stars、零订阅者和无 Pages 站点。公开状态的起点和访问历史未知。脚本的私有仓库校验沿用原实现。[GitHub 可见性说明](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)

变更前后 Project 的 12 条条目、归档状态、字段值、可读取的原生关系、工作流启用项及仓库关联读回一致。变更后复核 11 个自定义字段、六个业务视图、五条初始原生关系以及 `Auto-add to project` 启用、`Auto-close issue` 和 `Pull request merged` 停用。`run(..., apply=False, project_number=1)` 返回 `mutations: {}`。10 项单元测试通过，隔离的模拟公共元数据检查确认在读取 Issue 或执行写操作之前被拒绝。

### #8–#14 实际导入

Project 条目、Issue 时间线与仓库 Issue API 相互核对，7/7 都已导入。每个 Issue 均有 `github-project-automation` 归因的 `AddedToProjectV2Event`，紧接着出现同一机器人的原生 Status 从空变 `Todo` 的事件。GraphQL 同时为这两类事件返回 `wasAutomated=false`，保留该原始值。导入及初始化的证据来自机器人归因、条目读回和事件顺序。可读历史不覆盖完整的自定义字段审计。[GitHub Projects GraphQL](https://docs.github.com/en/graphql/reference/projects)

| Issue | 导入时间（UTC） | 正文所列父项 / 前置 | 原生父项 / `blockedBy` |
| --- | --- | --- | --- |
| #8 · WB-REQ-003 | 07:54:29 | 横向关联 #2，前置 #4 | 空 / 空 |
| #9 · WB-TASK-004 | 07:55:09 | #8 / #4 | 空 / 空 |
| #10 · WB-TASK-005 | 07:55:11 | #8 / #9 | 空 / 空 |
| #11 · WB-TASK-006 | 07:55:12 | #8 / #10 | 空 / 空 |
| #12 · WB-TASK-007 | 07:55:16 | #8 / #10、#11 | 空 / 空 |
| #13 · WB-TASK-008 | 07:55:17 | #8 / #9、#10、#11、#12 | 空 / 空 |
| #14 · WB-TASK-009 | 07:55:19 | #8 / #9、#11、#12、#13 | 空 / 空 |

7 项均开放且未归档，正文工程状态为 Proposed，Project 的 `Execution`、`Stage`、`Executor` 及四个计划和实际日期字段均为空。可读时间线只显示技术性 `Todo`。未观察到自动进入 Ready 或 Accepted 的记录。#8 的原生子任务列表为空。正文关系仍为现行记录，原生同步差异交复验，未改写既有业务数据或激活任务。

## E1 与冻结资产

[WB-TASK-002 的工程交付](https://github.com/LordVenatagon/dsh-workbench/pull/7) 在独立分支完成。Windows 实际运行 P2.1 526/526、S1 55/55、SIM02 40/40、SIM-03 12/12，12 个 HTTP 投影通过独立校验。S1 初始缺少 jsonschema，随后缺格式依赖导致 54/55，安装与历史一致的 `jsonschema[format]==4.26.0` 后通过。基准 Git blob 的当前清单 145/145、Atlas 10/10、S1 41/41、SIM02 22/22；原 Atlas HTML 与 Architecture Baseline 文档均与其原归档一致。Windows 工作区 CRLF 由 Git 转换，按版本化原字节核对。治理交付当前清单 154/154。历史过渡清单原样保留，对原导入提交 `4791e4b` 复核为 108/109，差异为原导入同时更新的 `README.md`。

下一步由 ChatGPT 审查 PR #6 和 #7，用户分别确认合并与业务验收。#5 等待 #3/#4 的用户验收和独立接入授权。第一代发布门槛继续按既有 SIM-03–SIM-08 和 S0–S10 验证。
