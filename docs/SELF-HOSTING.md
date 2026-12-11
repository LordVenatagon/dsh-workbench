# Self-hosting / 项目自举与真实研发流程

This guide defines the operating rules for the private **DSH Workbench Development** Project. Its existing title remains the provisioning lookup key. [Issue #3](https://github.com/LordVenatagon/dsh-worknerve/issues/3) records the actual Project URL, verification evidence, capability limits, review and acceptance.

## 1. Authority / 权威边界

- DSH WorkNerve uses its own GitHub development activity as a Living Reference Environment. GitHub supplies repository-specific facts. The project protocol defines the Canonical Business Model uniformly across sources, including identities, relations, times, evidence and unknowns.
- SIM-01–SIM-08 cover controlled synthetic business scenarios, reproducible faults and recovery. GitHub captures real development and collaboration over time. Separately authorized enterprise environments verify heterogeneous platforms, enterprise permissions and authoritative semantics for real integration acceptance.
- Adapters operate independently of the UI and enable verified perception capabilities incrementally under the current channel's grants. Keep unavailable capabilities, data and history unknown. Future authorized operations require explicit grants, approvals and audit. Atlas 4.5.6 remains the immutable product-intent and experience reference; current equivalent-or-stronger acceptance follows the [roadmap](PRODUCT-ROADMAP.md) and [FR/P2](FIRST-RELEASE-GATES.md), without reducing original coverage.
- [CODEX-TASK-01](CODEX-TASK-01.md) remains the historical authoritative specification for accepted #4, not an active implementation instruction. Current authorization follows AGENTS.md, GitHub Issues and explicit approval; J06 is the formal engineering preparation entry. ChatGPT defines and archives requirements, architecture and task boundaries, then reviews engineering evidence independently. Codex implements, tests and reports within the approved scope. The user decides major scope changes, main merges, stage/product acceptance and releases. Ordinary task acceptance, issue closure and designated integration merges may be delegated under GOV-001 §3.1. GitHub is shared evidence; each task has its own implementation and independent verification context, with session references when available.
- Keep this Project private, restrict it to the named repository, and keep credentials and enterprise data out of its code, logs and comments. Real enterprise integrations remain separately authorized.

## 2. Setup / 初始化

Use the authenticated owner account and Python 3.10+. If GitHub CLI is available, check its credentials and user-level access. Refresh scopes only when GitHub reports missing authorization. [GitHub CLI project commands](https://cli.github.com/manual/gh_project)

```sh
gh auth status
gh project list --owner @me
# Run only when GitHub reports missing Projects OAuth scope.
gh auth refresh -h github.com -s project
```

Historical bootstrap only: the old script assumes a private repository and obsolete Project options. The repository is public; the existing Project remains private. Do not apply the old script to the live Project. Use the existing Project UI or separately scoped native tooling. The script uses GitHub CLI credentials when available, an existing Git Credential Manager credential, or `GH_TOKEN` injected directly by an approved local credential store. Project operations require the repository grant and the necessary Projects grant. Keep credential values out of commands, configuration, logs and chat.

```sh
python -B scripts/bootstrap_project.py
python -B scripts/bootstrap_project.py --inspect
python -B scripts/bootstrap_project.py --apply
```

Use a single writer. The setup verifies the owner, private repository, private open Project and seed Issues, links the repository, creates missing fields or items, preserves populated values and verifies native relationships. Use `--project-number N` to reuse an already verified match explicitly. If several Projects share the title, resolve the ambiguity with the owner. After partial failure, inspect live state, resolve the specific error and rerun against the same Project. Keep unconfirmed dates, responsibilities and health unknown. For #3 and #4, provide `--actual-start YYYY-MM-DD` only when the confirmed date matches the recorded start evidence. For native Issue relationships independent of Project permission, use `--inspect --relations-only` and `--apply --relations-only`.

### Fields and native relationships

| Field | Type and options |
| --- | --- |
| Business Type | Single select: Requirement, Tracking, Task, Defect, Research |
| Stage | Single select: Intake, Analysis, Design, Review, Planning, Development, Verification, Delivery, Acceptance |
| Execution | Single select: Proposed, Ready, In Progress, Blocked, Review Ready, Accepted, Superseded |
| Health | Single select: Normal, At Risk, Blocked, Unknown |
| Priority | Single select: P0, P1, P2, P3 |
| Module | Single select: F01/F02 foundations; K01–K04 kernels; B01–B05 business; X01–X03 experience/host; V01/V02 verification/governance. Legacy options are retained for history. |
| Executor | Single select: Human, ChatGPT, Codex, DSH, Multiple |
| Planned Start / Planned End | Two date fields for confirmed planned bounds |
| Actual Start / Actual End | Two date fields for evidenced actual bounds. Record the underlying event's timestamp and timezone in its activity. |

Use GitHub's native assignees, milestones, sub-issues and dependencies. `Executor` describes the work role and grants no privileges. The current relationship is #2 → #37. The original links #1 → #3, #5 and #2 → #4 are historical, with #5 blocked by #3 and #4. Before correcting a difference, confirm the latest business decision and record the reason on the affected Issue. [Sub-issues API](https://docs.github.com/en/rest/issues/sub-issues) · [Dependencies API](https://docs.github.com/en/rest/issues/issue-dependencies)

### Native views

Open the Project link from #3 and check that it is Private. Reuse views created by provisioning. For each missing or incomplete view, select **New view** or the existing tab, then **View** → **Layout**. Configure its fields and filter, then select **Save** by the filter or **View** → **Save view**, then confirm the prompt. Choose custom field names via filter autocomplete. Commas separate alternative values of one field. Inspect completed work by temporarily clearing the active-work filter without saving. [Managing views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/managing-your-views) · [Filtering Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects)

| View | Layout and filter | Configuration |
| --- | --- | --- |
| Modules | Table. `is:open business-type:Task,Defect,Research` | Group by Module; slice by Milestone, sort by Priority. |
| Requirements | Table. `is:open business-type:Requirement,Tracking` | Group by Parent Issue. |
| Execution | Board. `is:open business-type:Task,Defect` | Set **Column by** to Execution. Show Stage, Health, Priority, Executor and Assignees on cards. |
| Roadmap | Table of open work | Group by Milestone. No invented dates. |
| Agent Queue | Table. `is:open business-type:Task,Defect executor:ChatGPT,Codex,DSH,Multiple execution:Ready` | Show Executor, Stage, Execution, Health and Priority. The queue gives visibility. Work inherits the verified stage or task authorization; no duplicate approval for in-scope actions. |
| Acceptance | Table. `execution:"Review Ready",Accepted` | Group by Execution. Show Stage, Actual End and linked PRs where available. The Issue holds evidence and the final decision. |
| Attention | Table. `label:attention -execution:Accepted,Superseded` | Show Health, Execution, Stage, Priority and Assignees. Mark an actual risk, pending decision or blocker with the repo's `attention` label and an evidence comment. |

The Attention label provides one shared filter because GitHub Projects supports OR within a field. Keep Health and Execution independent. Clear the label when the actual attention condition resolves. Keep native Status distinct from the custom Execution lifecycle. Use the Acceptance view, a temporary `execution:Accepted,Superseded` filter, or supported API queries to find historical work. [Board column settings](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout) · [Roadmap date settings](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-roadmap-layout)

### Native workflows and audit

1. Open the Project's top-right menu → **Workflows** → **Default workflows**. Open **Auto-add to project**, select **Edit**, choose only `LordVenatagon/dsh-worknerve`, enter `is:issue`, then **Save and turn on workflow**. Provision existing Issues explicitly. Verify the next genuine new Issue enters the Project. [Auto-add configuration](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/adding-items-automatically)
2. Use **Item added to project** → **Status: Todo** if a technical intake default is needed. The task template declares **Proposed**. During triage set empty custom Execution to **Proposed** and record who classified it. Only an authorized decision advances it to **Ready**. Create new Issues from the repository templates or an unfiltered view. Adding from a filtered view can populate fields implicitly. [Built-in workflows](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-built-in-automations) · [Filter behavior](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects)
3. Turn off **Item closed**, **Pull request merged**, **Auto-close issue**, and any rule that accepts, closes or archives work based on a merge or CI. In **Statuses** → **Sync with issue status**, verify that the toggle is off. Inspect **Pull request linked to issue** and **Item reopened** before enabling either. Keep automated archival disabled until the user approves an explicit acceptance-based rule. Disable **Auto-add sub-issues to project** so related items never import from another repository through this rule. [Workflow defaults and status sync](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-built-in-automations)
4. Link delivery PRs and Issues both ways. Use `Refs #N` and omit auto-closing keywords from delivery PRs. Record Actions run URL, head SHA and result on the task. Reproducible local evidence may carry **CI Not Run**. For schedule changes record old and new dates, decision, reason and observed time on the affected Issue.
5. Reopen each view and workflow to confirm saved state. Read back exposed configuration via supported APIs. Record remaining settings, unobserved trigger behavior and unavailable history on #3. Configuration, capability discovery and observed execution each require their own evidence.

Keep custom automation in versioned scripts or GitHub Actions. CI should run tests and expose run evidence with only the repository permissions it needs. Projects mutations require a separately scoped authorized credential. Keep generic merge/CI-triggered automation out of acceptance and closure decisions. Explicitly delegated, independently verified ordinary task closure and designated stage integration may follow GOV-001 §3.1; no automatic main merge or publication.

## 3. Business model / 业务结构

- Business Type, Stage, Execution and Health describe independent dimensions. A development-stage requirement can have failed CI, a blocked child or unknown health.
- Stage follows Intake → Analysis → Design → Review → Planning → Development → Verification → Delivery → Acceptance. Record the reason and evidence for rework, redesign or retest. Execution follows Proposed → Ready → In Progress → Review Ready → Accepted, with explicit Blocked and resumption transitions. The user confirms stage/product acceptance and major supersession; delegated ordinary task acceptance follows GOV-001 §3.1. Record a replacement or reason for Superseded.
- Planned and actual bounds come from approved plans and observed work. A missing value or missing history is Unknown. Track Agent execution, code commit, PR merge, CI conclusion, task acceptance and requirement completion as distinct activities or decisions.

## 4. Operating loop / 执行闭环

1. ChatGPT records the requirement or task with its stable ID, parent and related work, authoritative specification, baseline commit, objective, allowed scope and exclusions, dependencies, executor and acceptance criteria. Keep one authoritative specification and link to it from tracking records. Record Ready and Stage after verifying task authorization or inherited stage authorization, scope and dependencies; do not request duplicate approval.
2. Codex checks the latest Issue, AGENTS, task specification and existing branches and PRs. Record observed start and In Progress, then work on an authorized branch. Link the authorized session ID or URL if available, otherwise use Unknown. A coordination session can reference several tasks; each implementation or independent verification session is scoped to one task. A task can span several attempts/sessions.
3. Codex records substantive checkpoints, blockers, local test results and delivery links. Use a new Issue for independently managed, assigned or accepted work. Leave individual tool calls and session steps in their session.
4. Codex sets Review Ready after the task's delivery conditions are evidenced. ChatGPT independently reviews the actual diff and evidence. Record the review recommendation or requested rework, including failed checks, open blockers and checks marked Not Run.
5. Record merge, integration and acceptance separately. For an explicitly delegated ordinary Task, the non-implementing verifier may record Accepted, update Project, set observed end and close the Issue when all predefined gates pass. Otherwise obtain the maintainer's decision. Main merge and parent/stage/product acceptance remain separate. Reconcile stale Proposed text with verified authorization/actual state. Automatically clean task-owned temporary resources and preserve evidence, then reassess the stage and create/reuse and start the next eligible task without waiting for a reminder; see Agent Engineering Guide §8.2.
6. The future read-only GitHub Adapter in #5 captures available fields, relationships, PR/CI and supported history after separate authorization. Preserve source IDs, evidence and unknowns. File a defect with raw evidence, intended semantics and an independently verified correction when needed.

### Concurrent collaboration / 并发协作

Use [Agent Engineering Guide §8.2.4](AGENT-ENGINEERING.md#824-多人多-agent-并发协作协议) as the sole execution protocol. Keep the Task ID, stage authorization revision, objective/dedup key, dependencies, accountable owner, actual executor/session, attempt, base SHA, task branch/workspace reference, write scope, consumed contract revision and evidence in the existing Issue/PR. Record claim, release, takeover, scope change and integration events as substantive activity; Project fields mirror business state, not exclusive ownership or authorization. Do not create a second issue database or treat assignees, labels or Project updates as atomic locks.

Until multi-node gates are demonstrated and authorized, use one trusted admission/claim coordinator and one implementation writer; members request assignments via that entry. Keep task-specific branches/worktrees and coordinate shared contract/root configuration writes with the designated owner/integrator. Reuse existing native dependencies and review/CI records; verify the actual combined target baseline before integration. A failed or stale attempt may not overwrite another attempt's work or clean its resources. Automatic multi-node claims, lease expiry takeover, CODEOWNERS enforcement or Merge Queue are not claimed enabled. Normal authorized coordination does not require fresh user approval; main merge, stage/product acceptance and broader grants remain governed by GOV-001.

### Standing authorization for acceptance sync / 验收状态同步默认授权

The repository owner approved this standing authorization on 2026-12-07 for [DSH Workbench Development, Project #1](https://github.com/users/LordVenatagon/projects/1) and its existing items from `LordVenatagon/dsh-worknerve`. After an Issue records the owner's explicit acceptance, Codex may set that item's custom `Execution` field to `Accepted` and read it back without asking again. Verify the repository, Project, stable work item ID and acceptance record first. [WB-TASK-004 / Issue #9](https://github.com/LordVenatagon/dsh-worknerve/issues/9) is the first verified example.

Use a currently authorized owner channel. The signed-in GitHub web session is a fallback when the available API or credential lacks Projects access. GitHub CLI's [`project` OAuth scope](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes) grants read and write access to user and organization Projects. The default operational authorization here is restricted to Project #1 and the single field above. This historical narrow standing grant is not a blanket permission. A newer verified stage authorization may cover ordinary Task acceptance, dependent task activation, Issue closure and designated stage integration under GOV-001 §3.1; credential/grant changes, main merging, publishing and access changes retain separate authorization requirements.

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


## 7. GitHub delivery gates / 交付门禁

- The active [WorkNerve delivery ruleset](https://github.com/LordVenatagon/dsh-worknerve/rules/29199429) targets the default branch (`main`). It requires a PR, resolved review discussions, and a successful `windows` check from GitHub Actions against the current target baseline. The required manual approval count is **0**; approval by someone other than the last pusher is not required. Direct pushes, force pushes and branch deletion remain blocked. The ruleset does not enable auto-merge or authorize a new stage. Add stage branch targets only after explicit authorization.
- **2026-12-11 audit / #52:** actual active ruleset 29199429 has 0 approvals and only the Actions `windows` required check; the independent-review App is not a required check. The candidate's own workflow/tests can change, so this is not independent authorization or semantic completeness proof. Before enabling a new required check, exercise a protected-base/independently controlled reviewer, complete design/task/evidence context, exact revision and source binding, and isolated positive/negative cases per [GOV §7.1](DEVELOPMENT-GOVERNANCE.md#71-github-最小充分门禁g01g30). PR #44 owns the existing App candidate; #52 coordinates integration, not a duplicate reviewer. Never switch off the existing gate before verified migration.
- Independent engineering evidence remains part of the applicable task or stage acceptance, separate from the native PR merge gate. A maintainer still decides whether to merge main and accept a stage. The Review Bot and an additional required review check are deferred; [PR #44](https://github.com/LordVenatagon/dsh-worknerve/pull/44) remains a draft. Do not treat an unset required check, CI, a merged PR or a closed Issue as independent review or acceptance.
- Require the GitHub Actions `windows` check from WorkNerve foundation on up-to-date candidate branches. The same job uses an allowlisted light whitespace check for ordinary documentation-only PRs, full Windows verification for other changes or uncertainty. A required job must not be skipped; path filtering at workflow entry can leave it permanently pending. Check source is not a signature over the workflow definition. Review workflow, critical tests and selection logic against the protected base, not PR self-attestation. See [required-check behavior](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).
- Activate path-specific CODEOWNERS only after the maintainer has named eligible owners for workflow/governance, public contracts/security and the shared engineering baseline; verify owner-authored work can get a separate eligible review. Cover CODEOWNERS itself once added. No blanket module assignments; this is review routing, not file write isolation.
- Leave repository Auto-merge off; personal repositories cannot rely on an organization Merge Queue. [Agent Engineering §8.2.4](AGENT-ENGINEERING.md#824-多人多-agent-并发协作协议) governs separately delegated stage-only automation. Never auto-merge main or infer business acceptance from CI, merge or closure.
- Verify with synthetic changes on an isolated protected base, recording actual head/base, reviewer eligibility and check URLs. Report outcomes that require unavailable identities as Not Run; administrator success is not a non-admin permission test. Stage and acceptance decisions stay separate; M2 is not opened by this change.

Sources: [GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets), [Kubernetes OWNERS](https://www.kubernetes.dev/docs/guide/owners/) for review ownership, [Prow Tide](https://docs.prow.k8s.io/docs/components/core/tide/) for current-base integration. [Rust Bors](https://rustc-dev-guide.rust-lang.org/tests/ci.html) separates approval from exact integration CI; [Linux patch routing](https://www.kernel.org/doc/html/latest/process/submitting-patches.html) routes only relevant changes to maintainers; [uv contributing](https://docs.astral.sh/uv/reference/contributing/) keeps ordinary contributions lightweight. Reuse role separation and serial verification, not a bot fleet.

## 7.1 Independent review check / 独立审查检查

**Candidate only (#44/#52); not deployed.** Existing ruleset 29199429 requires zero manual approvals, PR + resolved threads + Windows CI. It does not require this App. Keep existing protection. Deploy only after maintainer approval and isolated real positive/negative evidence; no change to main merge, task acceptance, stage exit or execution authorization.

Use a distinct private GitHub App scoped to this repository: Checks write, Pull requests read, Contents read, Issues read, Metadata read. No repository administration, Contents/Issues/PR write, Project or merge permissions. Host runner, trusted policy and private key must be inaccessible to candidate implementation sessions. Run reviewer code from an independently controlled protected checkout (not the PR head or an implementation worktree); use a loopback OpenAI-compatible model endpoint and only authorized review data. No new persistent service or paid dependency is required. App/key/model configuration and actual separation remain unverified.

`node scripts/independent-review.mjs /trusted/review-policy.json --poll` or a single PR number. The protected external policy uses `appId, installationId, keyFile, model, modelEndpoint, target, policyRevision, admissions`, optional `decisions`. Each admission is created by the existing trusted coordinator as part of normal task admission, not a new routine manual approval. It binds `pr, issue, taskId, base, branch, authorizationRevision, attempt, state, expiresAt, taskSha256, writeScope, refs`. Active state, exact base/branch/repository, open Issue body SHA-256 (UTF-8), bounded paths (exact file or directory prefix ending /), and protected-base design/acceptance refs are required. Each ref contains `kind` (design or acceptance), `path, blob` (Git blob SHA at actual base), `from, to` (inclusive 1-based line numbers). Only the trusted coordinator may update policy; PR body, candidate files, Issue edits or model responses cannot authorize work. An edited task body, changed base, revoked/expired admission, absent context or out-of-scope path prevents a passing check. Critical paths also require an external `decisions` entry with `pr, base, head, record, expiresAt`. Do not use a task admission or a model PASS as a complete stage coverage certificate.

The reviewer reads the task and exact protected-base excerpts using read-only API access; diff, references, scope, task digest, authorization revision, policy revision and attempt enter the review context digest. The model receives text only; the App signs a review check at the current head. Revalidation before reuse and publication detects observed base/head/context changes; actual write/merge actions still require a trusted latest-state guard, because any asynchronous check can become stale after publication. No claim of atomic GitHub merge fencing. Preserve historical check runs and publish a blocking new result when an observed revision changes. The check's `return-to-original-task` action is only a bounded coordinator signal, not authority to change tasks.

Before making this check required, prove the actual App identity/source, protected checkout and policy isolation, missing or changed task/design/acceptance refs, expired/paused admission, write-scope violation, diff/test weakening, changed head/base/context during reuse and before publication, same-name wrong issuer, host/model failure, current-base combination and ordinary zero-approval success in an authorized isolated environment. Also verify actual check behavior when authorization is revoked after a success but before merge. The #52 independent stage-coverage and immutable acceptance evidence are separate controls; the reviewer does not certify them. Only then may the maintainer enable the exact App required check while retaining the existing Windows gate. Do not infer permission to deploy, run background polling, merge or resume M2 from this candidate. Roll back a failed migration without removing the existing protection.

Earlier review-engine comparison remains [PR-Agent](https://github.com/The-PR-Agent/pr-agent), [reviewdog](https://github.com/reviewdog/reviewdog), and [GitHub Checks API](https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-checks); the existing lightweight runner is retained to avoid a second reviewer or paid service. Historical #44 versions are traceable via Git.

### 7.2 Trusted execution guard / 可信执行门禁（隔离候选）

#52/G-A5 extends the existing trusted coordinator, not the product runtime or a new scheduler. `scripts/execution-guard.mjs` is an operator-side CLI, not callable by an untrusted implementation session. For the first pilot it accepts only `governance/gate-sandbox-*` branches, never main or automatic merge. Use the same protected review policy; add repository, active state/expiry, maxTasks/maxSeconds, executionDir and objectStore (independently owned directories outside all implementation checkouts). Admissions also include owner, maxPublishes/maxSeconds. The trusted coordinator authenticates owner/attempt and writes the request; an Agent must not have direct access to these files, the object store's config, Git credentials, or the read token. Object import is a separate trusted operation, not a candidate script. No production credentials or state are installed by this PR.

Initialize execution-state.json explicitly once from freshState() in a protected directory; never initialize on missing/corrupt state or restart. The CLI takes trusted policy/request paths, action claim/publish/complete/resume/stop/stop-task, and matching taskId/owner/attempt/authorizationRevision; publish additionally requires the exact candidate head. The exclusive directory lock serializes coordinator operations; a stale lock or pending write requires explicit reconciliation, never timeout takeover. Claim checks actual main base and open Issue body digest, exclusive writer and budget. Publication checks every linear candidate commit's changed paths, current base/task/owner/authorization, exact old remote branch and cumulative budgets; durable intent precedes an actual Git push with exact ref lease. No non-fast-forward candidate history is admitted. A failed/ambiguous push leaves intent and blocks new writes. Complete releases only the coordinator slot, not Task Accepted, and requires actual prior native execution termination (not yet connected in CLI). The reviewer reads the same active/delivered attempt state and exact published head; missing/stopped/pending state or a head pushed outside the guard cannot give a new passing check. A successful old check is not an execution grant.

Stop uses the same lock and is durable; stop-task records a sticky local task stop and retains its writer slot until termination is proven; it stops later operations once acquired, not a guarantee of instantaneous cancellation of an already in-flight network write. The trusted operator must stop the actual native session and revoke direct write credentials as needed. The CLI refuses resume until native prior-session termination can be verified (currently not connected); recovery after crash/stop requires operator reconciliation and an explicitly approved recovery, not reset or automatic claim. Time budget is elapsed time, conservatively includes idle; no automatic replenishment. Policy edits and stop requests must use the same trusted exclusive coordination boundary; direct file edits during an operation are outside the guarantee. Git branch CAS is not atomic with main-base or external-policy changes; recheck before manual merge, and do not enable unattended merge or multiple writers. OS/credential isolation, Windows power-loss durability, trusted import, actual GitHub push, native session stop and real authorization revocation are still pilot prerequisites. Local implementation edits are not prevented by a Git publication guard; only a trusted worktree/credential boundary can enforce that. Existing authorized interactive M1 work and paused M2 remain unchanged.

## 8. Engineering Control / 工程状态与独立验收

### 8.1 权威入口与可核对的计算

- 入口：[Engineering control snapshot](https://github.com/LordVenatagon/dsh-worknerve/actions/workflows/engineering-control.yml)。读默认分支最近成功运行的 `engineering-snapshot` artifact 内的 `engineering-snapshot.json`。按 `authorityCommit` 读取同一版本的 [能力基线](architecture/engineering-control.json)，按快照链接抽查 Issue、PR、独立验收记录与对应 Windows CI。能力基线是验收口径，不是 GitHub 项目看板的工单数量。Projects 现有 Modules / Execution / Acceptance 只做观察，不生成另一份数字。
- 完整性与可信证明复审（#52）：独立区分登记范围、可信能力验收、阶段覆盖、正式阶段退出与执行授权。缺可信证明、partial、失效前置或不完整映射时不得就绪。#53 候选实现新证据校验；真实签发身份、密钥隔离、实际独立复验及运行准入尚未完成，保持 Not Operational。
- 初始口径由 Issue [#37](https://github.com/LordVenatagon/dsh-worknerve/issues/37) 的 F01 骨架验收清单约束，旧 WN-ENGINEERING-01 只锚定 M0/M1 的这一项能力；WN-ENGINEERING-02 补登记 #50 的实际阶段缺口，不撤销旧事件，两个版本不比较百分点。M2–M4 没有可核验能力分母时显示 Unknown，不编百分比，不把仓库总体宣布为 0%。原 [#38](https://github.com/LordVenatagon/dsh-worknerve/pull/38) 合并和 [Pilot 02](https://github.com/LordVenatagon/dsh-worknerve/pull/39#issuecomment-7587952352) 复验记录是原始事实，不等于 #37 正式验收或本体系试运行通过。
- **基线迁移期读法（#51/#52）：** 精确保留 #37 已记录历史验收，不自动升级为新签发证据。新基线里的登记范围 1/2 不可与旧百分比直接比较。`registeredScopeComplete` 仅表示登记范围；`coverageVerified` / `exitVerified` 为可信证明结果；`ready` 还需当前证据及依赖全部有效，不是执行授权。
- 任务、交付、能力验收分开统计。只有基线中的能力有现行的获准验收事件，并核对独立复验证据、维护者决策、产品交付合并 SHA 已被 main 包含、对应 Windows CI 成功且必要依赖仍有效，才计入已验收。Issue 关闭、合并、CI 绿灯、任务拆分、GitHub Project 字段或执行者自报均不改变分母和正式进度。按稳定能力 ID 及唯一事件 ID 去重；同 ID 不同内容应拒绝。基线增减用新版本表达；不同版本不得直接比较百分点。
- 执行者按原 Issue/PR 报告，不手填进度。原能力事件保留 `id, capability, at, issue, pr, head, delivery, decisionComment, verificationComment`；新 accepted 事件还需 `authorizationRevision, attempt, proof`，由下列可信证明规则核验。保留维护者接受/撤销评论和历史记录；撤销事件继续追加，旧 accepted 不被覆盖。
**#52 新可信证明候选（未启用真实签发）。** 复用 `engineering-control.json`，不增加第二状态数据库。公开信任根 `trust = {policyRevision, workflowBlobs, keys:[{id, principal, role, publicKey}]}` 只能由维护者按独立治理审查在 protected main 批准；role 为 verifier / maintainer，分别持有独立 Ed25519 私钥，禁止共享密钥/主体、禁止实施者持有验证密钥。当前 registry 未配置真实 key，也不生成示例生产签名。私钥及签发过程必须位于独立可信执行环境；不得提交私钥或交给 PR 工作流。可信签发记录统一为 `{keyId,payload,signature}`，payload 含 `kind,repository,policyRevision,signedAt`（UTC），使用 scripts/engineering-snapshot.mjs 导出的 evidenceBytes（递归排序对象键、保持数组序、UTF-8 JSON）以 Node crypto Ed25519 签名并 base64 编码；evidenceDigest 为同一字节的 SHA-256。不得使用模型 PASS 替代实际独立验证。

- capability-verification：payload.event 绑定事件 ID/type/at/capability/issue/pr/head/delivery/decisionComment/verificationComment/authorizationRevision/attempt，另含 baselineId、result=pass、authorizationRevision、attempt、implementer（实际 PR 作者 login）、base（实际交付首父）、taskSha256/reportSha256/decisionSha256（对应真实 UTF-8 正文）、requirements（已验证要求 ID）、authority（实际公开权威 path/blob）、requirementDigests（每个 requirements ID 对应 evidenceDigest({requirement,mapping})，绑定实际验收口径与责任，不可用旧签名通过改后的验收）、runId/jobId/runAttempt/workflowBlob。核对真实合并、main 祖先、未编辑评论、批准的 workflow blob、main push run、对应 windows job / Actions check 及完整构建测试步骤。只签实际执行并独立核对的报告；签发时冻结输入，后续任务正文或相关权威文件变更须复核。当前只支持可核对首父的 merge/squash 或等价单提交交付；多提交 rebase 需另证实际基准，不自动放行。
- stageEvidence[stageId]：scope 是 verifier 签署的 stage-scope（stage、baselineId、stageDigest、capabilitiesDigest（scopeCapabilityDigest，对稳定能力 ID/职责/任务/依赖计算，不包含日常 PR 列表）、authority、requirements）。独立要求清单先从权威设计枚举，不能从现有 capability 反推；每项有 id、phase、path、anchor、disposition(required/candidate/deferred)。M01 要分别有 M0 和 M1 必需项。机械最低覆盖由脚本 stageSourceFloor/stageAuthorityPaths 从固定权威验收组定义，不能从待审 scope 自身派生。原 ID 用完整 path#anchor；各最低行 id/path/anchor/phase/resultKind 必须一致。foundation/baseline/slice/implementation/real-validation 分开记录；disposition 是必须证明技术的明确处置（不是强制安装候选）；release-boundary 是 FR12 正式发布边界（不是 Pilot Ready 即通过 FR12）；仅原明确条件性 B09–13/18 可按实际授权候选/后置，其余最低行不能从阶段 scope 删除或改为后置。M3 implementation 指实现及适用合成/独立证据，不虚构真实 H/DP，原依赖启用前的门禁仍有效。全量 authority 必须包含原 T01–06、ED/C/验收矩阵、rc.2、G/P2/架构历史公开原件；禁止访问隐藏 oracle。阶段采集还读取上述可枚举来源的真实公开 blob 内容，验证 Git blob SHA 并按现行表格/原文编号/顺序形式核对双向集合；原文件新增或删除已识别编号且最低集合未同步时拒绝覆盖，PR 自测使用仓库原文件。解析器只覆盖已识别的原 owner 格式，不能证明新增自然语言、未知格式或语义完整性；源家族/ID 变更仍须与 owner 独立复核更新脚本，签名不能替代独立语义覆盖。mappings 与清单严格一一对应，每项 id/disposition/owner/acceptance，required 对应 capability/issue，其他项明确 reason/target/trigger。scopeDecision 是 maintainer 签署的 stage-scope-decision，subjectDigest= evidenceDigest({scope:scope.payload,mappings})，覆盖批准及明确后置；不是每个普通 PR 的新审批。
- exit 是 verifier 签署的 stage-exit（stage、baselineId、scopeDigest、delivery、events:[{id,digest}]，每个 digest 为当前已验证能力 payload 摘要、md 的 MD-01–07 各 result=pass/evidence、phaseResults 各实际阶段 result=pass/evidence）。所有 required ID 必须由相应当前签名能力证据覆盖，且其 requirement/mapping 摘要及对应权威 blob 与当前 scope 一致，旧 #37 评论证据本身不能满足新阶段退出，须在现有历史上独立补证，不能重写历史。exitDecision 是 maintainer 签署 stage-exit-decision，subjectDigest=evidenceDigest(exit.payload)。覆盖不等于完成，退出不等于授权；禁止通过删映射、修改事件时间或伪造新评论复用签名。
- 当前校验保守使用相关完整文件 blob、当前信任策略版本及能力/基线摘要；无关 README 变更不影响对应证据，相关文件或信任策略变更需明确复核；尚无自动细粒度影响分析/密钥轮换迁移。签名只证明受信主体对绑定证据作出声明，不能证明声明语义真实、清单真的没有遗漏或密钥隔离已经实证；依赖独立签发者对设计的真实反向审查和实际运行。签发身份/授权未配置、权限不足或实际来源无法读取时 fail closed，不把候选 fixture 当作真实签发。真实 stop/write guard 和 #44 App 部署仍单独验收。

- 快照由 GitHub Actions 的主线 push、Issue 事件、定时或人工触发自动生成，使用只读 GitHub 权限，不依赖 Dot、Agent 心跳或外部数据库。请求 PR 只跑计算测试，不发布权威快照。发布保留每次运行自己的快照（90 天），不用不断提交进度文件；更早的可追溯证据来自 Git 版本化能力事件、原 Issue/PR 和仍可用的 CI 记录。过期的历史快照不冒称可重建到任意时刻。真实趋势用两个以上的独立有效快照按同一分母核算，展示净增、撤销和实际耗时，样本不足不外推。
- 必须读 `generatedAt`、`authorityCommit`、`baselineId` 和 `dataHealth`。若缺产物、读取失败、部分来源缺失、存在较新的失败运行或主线已变化，必须分别报告，不显示为「正常无进展」。超过 14 小时的快照视为过期。只有证据新鲜、同基线且语义结果相同，才报告「无有效增量」。`criticalPath` 仅为已登记的最长未完成依赖链，不是工时估算。未登记范围、没有证据或受阻部分应明确标注，不能从 `ready` 推断开工授权。

独立读取命令（也可在 Actions 页面打开该运行并下载同名 artifact）：

```sh
gh run list --repo LordVenatagon/dsh-worknerve --workflow engineering-control.yml --branch main --limit 10
gh run download <run-id> --repo LordVenatagon/dsh-worknerve --name engineering-snapshot --dir ./engineering-readback
```

### 8.2 独立验收、真实试运行和交接

#52 增量反证覆盖原 V01/V03–09/V12 适用路径：独立身份及证据版本、已登记范围与设计完整性、前置阶段撤销传播、partial/缺证不得 ready。#48 原 V07 回退用例保留并复用。该复审不新增产品能力分母或改变 V11/V14 实际试运行标准。

Implemented 只表示机制实现并可运行；Verified 要求独立人员或全新 ChatGPT 会话按外部证据验证；Operational 还须通过真实持续运行，由非建设者核验并经维护者确认。禁止用测试数据、人工改快照、主观自评、历史 Pilot 完成记录或一次 CI 通过顶替真实运行。

| ID | 验收对象与可判定标准 |
| --- | --- |
| V01 | 从固定 commit 的快照复查真实 Issue、PR、Milestone、能力范围及状态；无证据的成果不计入。 |
| V02 | 后续真实任务交付后只按正常流程上报；独立观察者在 Actions 实际产物中看到自动状态变化，不手动修快照。 |
| V03 | 隔离范围提供失败或缺少独立证据的候选；确认不增加正式已验收数，且错误可见。 |
| V04 | 新增或拆分真实任务的记录不改变能力分母或已验收数；若基线本身获准变更，须显示版本变化。 |
| V05 | 重放相同事件只计一次；内容不同但 ID 相同的事件明确报错。 |
| V06 | 至少一次真实能力正式验收；独立验收者对账原决策、独立复验、合并 SHA 与 CI，模块和阶段才计入。 |
| V07 | 修改隔离依赖或撤销前置证据，未完成路径和阶段就绪随之变化；没有工期证据不显示预计日期。 |
| V08 | 用隔离撤销事件使已验收成果退出正式进度，旧证据和历史保留。 |
| V09 | 对照两个实际运行产物与原始事件还原有效增量、变动原因、基线版本和时间；过期记录明确不可完整读取。 |
| V10 | 全新独立 ChatGPT 会话仅拿仓库地址和本节，能在无上下文情况下复查并覆盖下方十个问题；答不出来如实标记。 |
| V11 | 在独立 ChatGPT Scheduled Task 中两次真实读取 Actions 产物并抽查 GitHub 原证据，记录各次时间、head、run、结果和权限限制。Dot 的自动合流检查不算。 |
| V12 | 同基线数据无变化、来源缺失、超期、部分成功和请求错误分别给出正确状态，不能把错误翻译成零进展。 |
| V13 | Dot 和外部监督者停止参与时，至少一个正常真实任务在 GitHub 侧自动产出快照；记录实际 run 和触发来源，不能用手工运行或旧运行截图代替。 |
| V14 | 至少 5 个真实任务、2 个独立模块或能力、1 次正式能力验收、1 次跨日对账；保留可复核的连续增量。样本门槛不代替 V01–V13。 |

V02、V06、V10、V11、V13、V14 必须在真实环境通过。V03–V05、V07–V08、V12 可用隔离证据验证，不能破坏正式仓库。初始验收状态：真实持续试运行尚未开始；本实现的合成测试和候选 CI 不能把任何真实场景变为 Pass。正常工程不因本专项未验收而额外停工。

**独立会话与定时任务的输入**（仅给仓库地址和本节，不给建设者的主观结论）：

> 只读 `LordVenatagon/dsh-worknerve` 的本节、权威快照及其 GitHub 原证据。报告当前真实工程进度、模块及阶段状态、最近有效增量、验收证据、关键路径与阻塞、下一阶段就绪、建设速度及趋势、偏差或风险、待维护者决定事项、更新时间与可信度。每个结论附源链接，不能核对应标 Unknown 或 Not Run。不要改仓库、调度工作或填补数据。首两次有效读取分别记录 run ID 和证据；之后仅在真实进展或异常变化时发送更新。

后续在正常交付期间保存两次读回、跨日对账、Dot 未参与的自动更新及独立验收的证据链接。没达到真实运行门槛前保持 Not Operational；不为凑样本编造工程任务。
