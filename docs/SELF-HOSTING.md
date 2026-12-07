# Self-hosting / 项目自举与真实研发流程

This guide defines the operating rules for the private **DSH Workbench Development** Project. Its existing title remains the provisioning lookup key. [Issue #3](https://github.com/LordVenatagon/dsh-worknerve/issues/3) records the actual Project URL, verification evidence, capability limits, review and acceptance.

## 1. Authority / 权威边界

- DSH WorkNerve uses its own GitHub development activity as a Living Reference Environment. GitHub supplies repository-specific facts. The project protocol defines the Canonical Business Model uniformly across sources, including identities, relations, times, evidence and unknowns.
- SIM-01–SIM-08 cover controlled synthetic business scenarios, reproducible faults and recovery. GitHub captures real development and collaboration over time. Separately authorized enterprise environments verify heterogeneous platforms, enterprise permissions and authoritative semantics for real integration acceptance.
- Adapters operate independently of the UI and enable verified perception capabilities incrementally under the current channel's grants. Keep unavailable capabilities, data and history unknown. Future authorized operations require explicit grants, approvals and audit. Atlas 4.5.6 governs visual and interaction acceptance, while product capabilities follow the roadmap.
- [CODEX-TASK-01](CODEX-TASK-01.md) remains the authoritative specification for #4. ChatGPT defines and archives requirements, architecture and task boundaries, then reviews engineering evidence independently. Codex implements, tests and reports within the approved scope. The user decides scope changes, merges and acceptance. GitHub is shared evidence. Each side starts its work separately and links authorized session references when available.
- Keep this Project private, restrict it to the named repository, and keep credentials and enterprise data out of its code, logs and comments. Real enterprise integrations remain separately authorized.

## 2. Setup / 初始化

Use the authenticated owner account and Python 3.10+. If GitHub CLI is available, check its credentials and user-level access. Refresh scopes only when GitHub reports missing authorization. [GitHub CLI project commands](https://cli.github.com/manual/gh_project)

```sh
gh auth status
gh project list --owner @me
# Run only when GitHub reports missing Projects OAuth scope.
gh auth refresh -h github.com -s project
```

Preview the proposed configuration on the branch containing the provisioning script, inspect the live target, then apply after reviewing the proposed changes. The script uses GitHub CLI credentials when available, an existing Git Credential Manager credential, or `GH_TOKEN` injected directly by an approved local credential store. Project operations require the repository grant and the necessary Projects grant. Keep credential values out of commands, configuration, logs and chat.

```sh
python -B scripts/bootstrap_project.py
python -B scripts/bootstrap_project.py --inspect
python -B scripts/bootstrap_project.py --apply
```

Use a single writer. The setup verifies the owner, private repository, private open Project and seed Issues, links the repository, creates missing fields or items, preserves populated values and verifies native relationships. Use `--project-number N` to reuse an already verified match explicitly. If several Projects share the title, resolve the ambiguity with the owner. After partial failure, inspect live state, resolve the specific error and rerun against the same Project. Keep unconfirmed dates, responsibilities and health unknown. For #3 and #4, provide `--actual-start YYYY-MM-DD` only when the confirmed date matches the recorded start evidence. For native Issue relationships independent of Project permission, use `--inspect --relations-only` and `--apply --relations-only`.

### Fields and native relationships

| Field | Type and options |
| --- | --- |
| Business Type | Single select: Requirement, Task, Defect, Research |
| Stage | Single select: Intake, Analysis, Design, Review, Planning, Development, Verification, Delivery, Acceptance |
| Execution | Single select: Proposed, Ready, In Progress, Blocked, Review Ready, Accepted, Superseded |
| Health | Single select: Normal, At Risk, Blocked, Unknown |
| Priority | Single select: P0, P1, P2, P3 |
| Module | Single select: Governance, Adapter, Core, UI, Skill, Agent |
| Executor | Single select: Human, ChatGPT, Codex, DSH, Multiple |
| Planned Start / Planned End | Two date fields for confirmed planned bounds |
| Actual Start / Actual End | Two date fields for evidenced actual bounds. Record the underlying event's timestamp and timezone in its activity. |

Use GitHub's native assignees, milestones, sub-issues and dependencies. `Executor` describes the work role and grants no privileges. The approved graph is #1 → #3, #5 and #2 → #4, with #5 blocked by #3 and #4. Before correcting a difference, confirm the latest business decision and record the reason on the affected Issue. [Sub-issues API](https://docs.github.com/en/rest/issues/sub-issues) · [Dependencies API](https://docs.github.com/en/rest/issues/issue-dependencies)

### Native views

Open the Project link from #3 and check that it is Private. Reuse views created by provisioning. For each missing or incomplete view, select **New view** or the existing tab, then **View** → **Layout**. Configure its fields and filter, then select **Save** by the filter or **View** → **Save view**, then confirm the prompt. Choose custom field names via filter autocomplete. Commas separate alternative values of one field. Inspect completed work by temporarily clearing the active-work filter without saving. [Managing views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/managing-your-views) · [Filtering Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects)

| View | Layout and filter | Configuration |
| --- | --- | --- |
| Requirements | Table. `business-type:Requirement -execution:Accepted,Superseded` | Show Stage, Execution, Health, Priority, all four date fields, Assignees and Milestone. |
| Execution | Board. `business-type:Task,Defect -execution:Accepted,Superseded` | Set **Column by** to Execution. Show Stage, Health, Priority, Executor and Assignees on cards. |
| Roadmap | Roadmap. `business-type:Requirement -execution:Accepted,Superseded` | Set **Date fields** → **Start date** to Planned Start and **Target date** to Planned End. Leave unknown dates blank. |
| Agent Queue | Table. `executor:ChatGPT,Codex,DSH,Multiple execution:Ready,"In Progress",Blocked,"Review Ready"` | Show Executor, Stage, Execution, Health and Priority. The queue gives visibility. Work still requires approval under the task's scope. |
| Acceptance | Table. `execution:"Review Ready",Accepted` | Group by Execution. Show Stage, Actual End and linked PRs where available. The Issue holds evidence and the final decision. |
| Attention | Table. `label:attention -execution:Accepted,Superseded` | Show Health, Execution, Stage, Priority and Assignees. Mark an actual risk, pending decision or blocker with the repo's `attention` label and an evidence comment. |

The Attention label provides one shared filter because GitHub Projects supports OR within a field. Keep Health and Execution independent. Clear the label when the actual attention condition resolves. Hide native Status in the six views. Use the Acceptance view, a temporary `execution:Accepted,Superseded` filter, or supported API queries to find historical work. [Board column settings](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout) · [Roadmap date settings](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-roadmap-layout)

### Native workflows and audit

1. Open the Project's top-right menu → **Workflows** → **Default workflows**. Open **Auto-add to project**, select **Edit**, choose only `LordVenatagon/dsh-worknerve`, enter `is:issue`, then **Save and turn on workflow**. Provision existing Issues explicitly. Verify the next genuine new Issue enters the Project. [Auto-add configuration](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/adding-items-automatically)
2. Use **Item added to project** → **Status: Todo** if a technical intake default is needed. The task template declares **Proposed**. During triage set empty custom Execution to **Proposed** and record who classified it. Only an authorized decision advances it to **Ready**. Create new Issues from the repository templates or an unfiltered view. Adding from a filtered view can populate fields implicitly. [Built-in workflows](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-built-in-automations) · [Filter behavior](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects)
3. Turn off **Item closed**, **Pull request merged**, **Auto-close issue**, and any rule that accepts, closes or archives work based on a merge or CI. In **Statuses** → **Sync with issue status**, verify that the toggle is off. Inspect **Pull request linked to issue** and **Item reopened** before enabling either. Keep automated archival disabled until the user approves an explicit acceptance-based rule. Disable **Auto-add sub-issues to project** so related items never import from another repository through this rule. [Workflow defaults and status sync](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-built-in-automations)
4. Link delivery PRs and Issues both ways. Use `Refs #N` and omit auto-closing keywords from delivery PRs. Record Actions run URL, head SHA and result on the task. Reproducible local evidence may carry **CI Not Run**. For schedule changes record old and new dates, decision, reason and observed time on the affected Issue.
5. Reopen each view and workflow to confirm saved state. Read back exposed configuration via supported APIs. Record remaining settings, unobserved trigger behavior and unavailable history on #3. Configuration, capability discovery and observed execution each require their own evidence.

Keep custom automation in versioned scripts or GitHub Actions. CI should run tests and expose run evidence with only the repository permissions it needs. Projects mutations require a separately scoped authorized credential. Keep custom automation out of acceptance, closure, publication and merge decisions.

## 3. Business model / 业务结构

- Business Type, Stage, Execution and Health describe independent dimensions. A development-stage requirement can have failed CI, a blocked child or unknown health.
- Stage follows Intake → Analysis → Design → Review → Planning → Development → Verification → Delivery → Acceptance. Record the reason and evidence for rework, redesign or retest. Execution follows Proposed → Ready → In Progress → Review Ready → Accepted, with explicit Blocked and resumption transitions. The user confirms acceptance and supersession. Record a replacement or reason for Superseded.
- Planned and actual bounds come from approved plans and observed work. A missing value or missing history is Unknown. Track Agent execution, code commit, PR merge, CI conclusion, task acceptance and requirement completion as distinct activities or decisions.

## 4. Operating loop / 执行闭环

1. ChatGPT records the requirement or task with its stable ID, parent and related work, authoritative specification, baseline commit, objective, allowed scope and exclusions, dependencies, executor and acceptance criteria. Keep one authoritative specification and link to it from tracking records. Record Ready and Stage after the user confirms scope.
2. Codex checks the latest Issue, AGENTS, task specification and existing branches and PRs. Record observed start and In Progress, then work on an authorized branch. Link the authorized session ID or URL if available, otherwise use Unknown. A session can serve multiple tasks and a task can span sessions.
3. Codex records substantive checkpoints, blockers, local test results and delivery links. Use a new Issue for independently managed, assigned or accepted work. Leave individual tool calls and session steps in their session.
4. Codex sets Review Ready after the task's delivery conditions are evidenced. ChatGPT independently reviews the actual diff and evidence. Record the review recommendation or requested rework, including failed checks, open blockers and checks marked Not Run.
5. The user decides merge and acceptance separately. Record the explicit decision before setting Execution=Accepted, filling an observed end date or closing the approved Issue. Obtain separate acceptance for the parent requirement.
6. The future read-only GitHub Adapter in #5 captures available fields, relationships, PR/CI and supported history after separate authorization. Preserve source IDs, evidence and unknowns. File a defect with raw evidence, intended semantics and an independently verified correction when needed.

### Standing authorization for acceptance sync / 验收状态同步默认授权

The repository owner approved this standing authorization on 2026-12-07 for [DSH Workbench Development, Project #1](https://github.com/users/LordVenatagon/projects/1) and its existing items from `LordVenatagon/dsh-worknerve`. After an Issue records the owner's explicit acceptance, Codex may set that item's custom `Execution` field to `Accepted` and read it back without asking again. Verify the repository, Project, stable work item ID and acceptance record first. [WB-TASK-004 / Issue #9](https://github.com/LordVenatagon/dsh-worknerve/issues/9) is the first verified example.

Use a currently authorized owner channel. The signed-in GitHub web session is a fallback when the available API or credential lacks Projects access. GitHub CLI's [`project` OAuth scope](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes) grants read and write access to user and organization Projects. The default operational authorization here is restricted to Project #1 and the single field above. Changes to credentials or grants, acceptance decisions, dependent task activation, Issue closure, merging, publishing and access changes retain their separate authorization requirements.

### Activity comment format

```text
Task ID: WB-TASK-002 / #4
Actor: ChatGPT | Codex | Human | DSH
Activity Type: started | checkpoint | blocked | review-ready | review | acceptance | schedule-change | semantic-feedback
Observed At: ISO-8601 timestamp or Unknown
Session Reference: authorized stable ID/link or Unknown
Evidence Reference: commit / PR / CI / report URL or Unknown
Result: factual summary and actual test result
Next Action: responsible actor and next step
```

Record the actor and time of the observed event. GitHub separately records the comment author and creation time. For schedule changes add old date, new date, reason and affected item. Comments provide explicit operational evidence alongside whatever native history the channel supports.

## 5. Capability discovery

Record host, channel, identity, grant, operation, observed response and prerequisites. Distinguish platform gaps, channel gaps, missing grants, available but unverified operations, and operations verified by actual input and readback. Record historical coverage limits separately. Repository administration and user Project grants are checked independently. Schema discovery establishes operation availability, with successful live readback establishing execution for the tested scope. Capture these findings for #5 in the governance record.

## 6. Acceptance / 验证

- [ ] Private Project and repository association are readable. All 11 fields, imported Issues and native parent and dependency links match the approved state.
- [ ] Six views and workflow settings are saved and inspected. New item intake is verified on a real Issue when observed.
- [ ] Re-run bootstrap and verify counts and existing non-empty values. Check safe failure when authorization is insufficient.
- [ ] Verify that supported APIs return Project state and available activity evidence, and record partial history coverage.
- [ ] Use #3 as the first real governance lifecycle record. Link start, execution, delivery, independent review and the user's eventual acceptance decision to the actual Project, verified configuration, commits and PR.
- [ ] Use #4 for the real SIM-03 execution and evidence. Label controlled failures as synthetic. Reserve #5 for separately authorized reference Adapter testing.

Seed records: [#1](https://github.com/LordVenatagon/dsh-worknerve/issues/1), [#2](https://github.com/LordVenatagon/dsh-worknerve/issues/2), [#3](https://github.com/LordVenatagon/dsh-worknerve/issues/3), [#4](https://github.com/LordVenatagon/dsh-worknerve/issues/4), [#5](https://github.com/LordVenatagon/dsh-worknerve/issues/5).

## 7. 多人协作与 Development Lab

以下为 TEAM-AGENDA-01 共同评审后方可启用的配置及环境候选，不替代现行自举授权。依据 [GOV-003](DEVELOPMENT-GOVERNANCE.md#9-gov-003--共同理论建设与多参与者工程治理)，扩展现有私有 Project 而非另建任务数据库。2026-12-07 仓库元数据为 Public，Project 仍按私有设计管理，实际成员权限须独立读取验证。历史 bootstrap 的私有仓库前置断言需审查后调整为明确校验目标仓库及私有 Project，禁止自动改仓库可见性、复制 Project 或重置已有字段。未适配前不要盲目执行 --apply。

### 7.1 配置与操作

复用 Business Type / Stage / Execution / Module / Executor / Assignees；RFC 用现有 Research 类型、Design/Review Stage，PR/ADR 为决策权威，Execution Accepted 仅在实际确认后更新。建议保存 Architecture Review（Research + Design/Review）、Task Pool（Task/Defect + Ready，未领取）、Verification（Review Ready/Blocked/Accepted）视图。现有 Execution、Acceptance 若能满足则调整/复用，不重复创建。由获准 Project 管理者先 inspect、再配置并读回；同步单写者，保留真实已有值。Issue 的人类批准及依赖为任务权威，Project 是投影；自动化不得仅因 PR 合并、CI 成功或状态拖动就 Accepted/关闭。

main 保护建议：PR 必须、禁止直接/强推、至少一名非作者批准、重大变更重新批准、必需 CI、解决 review threads；关键路径 CODEOWNERS 待真实名册确定。治理文件、审批名册、CI 定义和安全策略为关键路径。所有者检查并授权实际 Ruleset；避免 bootstrap 时锁死单人维护者。组织迁移为后续选项，不在本轮执行。

确定性 governance-check 先 advisory；在可信 base 版本或受保护独立执行域读取实际 PR/Issue 状态、真实批准者身份与当前 head SHA，验证级别、名册、唯一领取、就绪授权、依赖、验收证据与 required checks。PR 自述、可任意编辑的 label/字段或 Agent 文本不能单独充当授权。不得在有管理凭据的上下文 checkout/执行不可信 PR；若用 pull_request_target，仅处理 metadata，严格不执行 PR 内容，输出脱敏，最小 token。检查缺失/失败 fail closed（正式启用后）；先测试自我批准、旧 SHA、未授权账号、缺失依赖、篡改政策、重复领取与 blocked，验证通过后再开启 required。当前未启用。

### 7.2 统一环境（候选部署拓扑，未实证）

共享环境定义、服务与验证能力，而非共享成员电脑、管理员密码或个人 Agent 的本地目录。优先 pnpm 锁定、容器化公开开发服务、可重复初始化/重置的任务级实例、GitHub 托管 CI；无需 Kubernetes。按业务验证需求逐步部署 GitLab/OpenProject/Jenkins，优先复用已有场景；真实平台访问另行授权。开发资源选用免费开源组件，不预设付费云或机器。公开 repo 存部署定义和合成公开样例；隐藏 oracle、seed、私钥、内部地址和敏感日志不进入公开 repo/CI，独立受限存储由验收方管理。

```mermaid
flowchart LR
  D[成员与各自 Agent] --> G[公开 GitHub: 代码和任务]
  G --> C[托管 CI: 公开回归]
  D --> P[隔离实例: 公开模拟/业务 API]
  D --> B[冻结候选及摘要]
  B --> I[验收方受控入口]
  subgraph V[独立验收控制域]
    O[封存 Oracle/Seed/控制面] --> R[可信 Runner]
    I --> S[低权限候选沙箱]
    R --> S
    R --> E[脱敏结果与证据]
  end
  E --> G
```

### 7.3 #10 首个试点

复用 [#10](https://github.com/LordVenatagon/dsh-worknerve/issues/10)、[PR #21](https://github.com/LordVenatagon/dsh-worknerve/pull/21) 与 ED04，按最新 Issue 状态及独立性实证推进（本候选不改变现行状态）。验收人员管理独立 VM/机器或等效远端隔离环境（Builder 无宿主/控制面/私有仓库凭据），只暴露授权合成业务入口。可信 runner 与不可信候选执行域分隔；候选执行无秘密、无宿主挂载/Docker socket、最小权限、有限网络、资源/时间/输出配额、可销毁实例，不能通过共享 root 管理。私有场景、oracle、seed、runner 与版本摘要在正式观察/生成前封存；同一验收轮次不泄露隐藏答案；冻结候选按精确字节摘要交接，记录实际运行证据。公开托管 CI 只跑公开回归，不把隐藏测试或持久化自托管 runner 暴露给任意公开 PR。

启用验收：① 列明受信身份与资源所有者；② 从独立实例访问获准业务 API；③ 验证 Builder 不能访问隐藏答案、管理端点、文件/密钥及控制面；④ 可信 runner 验证候选沙箱逃逸防护、资源约束及网络限制；⑤ 记录候选和环境/runner/oracle 封存摘要、测试结果、失败判据；⑥ 测试重置与可重复执行；⑦ 按 ED04、FR05 独立盲测，由非实施方报告并由用户验收。无实际资源/权限或任一隔离项失败则对应验收 Blocked。不能由公共测试、不同会话或换模型替代。

实际主机来源、网络、账号、成员名单、成本、部署与 readback 仍待确认；禁止在仓库记录秘密。环境配置试点需基于真实资源与获准权限，不自动激活 #11 或其他现有任务。
