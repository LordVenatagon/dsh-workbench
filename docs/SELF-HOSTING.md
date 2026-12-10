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

- Use branch rulesets, not overlapping classic rules. Target main and specifically authorized stage integration branches. Keep PR-only delivery, force-push/delete protection and review conversation resolution. The currently active ruleset still requires one approval and the latest-push reviewer restriction until the independent App check is proven and enforced. The target for ordinary PRs is zero human approvals, not zero independent checks. No routine bypass; an audited administrator settings change is the recovery path.
- Require the GitHub Actions `windows` check from WorkNerve foundation on up-to-date candidate branches. The same job uses an allowlisted light whitespace check for ordinary documentation-only PRs, full Windows verification for other changes or uncertainty. A required job must not be skipped; path filtering at workflow entry can leave it permanently pending. Check source is not a signature over the workflow definition. Review workflow, critical tests and selection logic against the protected base, not PR self-attestation. See [required-check behavior](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).
- CODEOWNERS is optional responsibility and review routing, not a branch gate by default and not write isolation. Do not assign unconfirmed people or require the project owner on every matching PR. Critical architecture, security, authorization and delivery-gate changes have a separate exact-version maintainer decision.
- Leave repository Auto-merge off; personal repositories cannot rely on an organization Merge Queue. [Agent Engineering §8.2.4](AGENT-ENGINEERING.md#824-多人多-agent-并发协作协议) governs separately delegated stage-only automation. Never auto-merge main or infer business acceptance from CI, merge or closure.
- Verify with synthetic changes on an isolated protected base, recording actual head/base, reviewer eligibility and check URLs. Report outcomes that require unavailable identities as Not Run; administrator success is not a non-admin permission test. Stage and acceptance decisions stay separate; M2 is not opened by this change.

Sources: [GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets), [Kubernetes OWNERS](https://www.kubernetes.dev/docs/guide/owners/) for review ownership, [Prow Tide](https://docs.prow.k8s.io/docs/components/core/tide/) for current-base integration. [Rust Bors](https://rustc-dev-guide.rust-lang.org/tests/ci.html) separates approval from exact integration CI; [Linux patch routing](https://www.kernel.org/doc/html/latest/process/submitting-patches.html) routes only relevant changes to maintainers; [uv contributing](https://docs.astral.sh/uv/reference/contributing/) keeps ordinary contributions lightweight. Reuse role separation and serial verification, not a bot fleet.

## 7.1 Independent review check / 独立审查检查

**Deployment not enabled by this PR.** Keep existing approvals until the native rule transition below. Use a distinct, private GitHub App installed only on this repository: Pull requests read, Contents read, Checks write, Metadata read. No repository administration, Contents write, PR approval/write, project or issue write. The host must have a separate OS account/runner and a trusted checkout inaccessible to implementation sessions. Keep the App private key and policy outside the checkout, with host access controls; no GitHub workflow or candidate code receives the key. Poll with one non-overlapping host timer when separately deployed; no persistent service or paid dependency is required. A loopback OpenAI-compatible endpoint supports a locally chosen self-hosted model; review data never gets sent by this script to an unapproved external endpoint. The model gets text only and no tool or credential access; assess the chosen model against representative failures before enforcement.

`node scripts/independent-review.mjs /trusted/review-policy.json --poll` reads open non-draft PRs to the exact trusted target. For a single synthetic run pass the PR number instead of `--poll`. Policy fields: `appId`, `installationId`, `keyFile`, `model`, `modelEndpoint` (loopback `/v1/chat/completions`), `target`, optional `decisions`. Each maintainer decision is an out-of-band record with `pr`, `head`, `base`, `record`, `expiresAt`; never read one from PR text. Sensitive paths automatically require this record. Complete patch required; binary/oversized/truncated patches stop for human review. In `governance/gate-sandbox-*` targets the app publishes only the pilot-named check. On `main` it publishes the production-named check, not an approval or merge. The stdout action `return-to-original-task` is a coordinator input, not permission to alter tasks; bind existing task and valid attempt from trusted admission, deduplicate by PR/head/check ID and verify exact GitHub App and conclusion before dispatch. Never retry infrastructure or duplicate failures indefinitely.

**Safe transition:** On a protected, isolated branch: (1) accept ordinary code with zero human approvals and independent clean check, (2) refuse a different publisher writing the same name, (3) fail a seeded defect and observe the original task resume once, (4) move head while reviewing and confirm no old green check counts, (5) verify critical changes require a real decision, and (6) fail closed with host/model unavailable. Store actual run/check links. Add the production check using its exact App as expected source while existing approval protections remain. Verify it reports and actually gates an ordinary production-target candidate; only then reduce required human approval to zero and remove the last-pusher approval rule. Restore the transition settings if provenance or availability fails; never bypass by disabling both independent protections. A check passing is not authorization to merge main or accept a stage.

**Options considered:** [PR-Agent](https://github.com/The-PR-Agent/pr-agent) is inspectable and can use custom models via LiteLLM; suitable as a future review engine, not by itself the trusted check publisher. [reviewdog](https://github.com/reviewdog/reviewdog) is useful for deterministic analyzer reports, not a substitute for agent-based review. Native Actions continues to run existing CI. A scoped App plus the lean independent runner avoids giving repo workflows a check-signing key and separates the check issuer from ordinary writers. Follow [GitHub Checks](https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-checks) and [trusted workflow guidance](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target).
