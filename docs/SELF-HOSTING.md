# Self-hosting / 项目自举与真实研发流程

Status: design approved; seed Issues #1–#5 exist. Project setup and live verification remain pending until the owner runs the provisioning script and completes the checks below.

## 1. Authority / 权威边界

- GitHub Issues and Projects are the business source for **this repository only**. GitHub is not the canonical model. This is a real reference environment, not enterprise acceptance and not a replacement for SIM-03 or the existing S0–S10 roadmap.
- Existing CODEX-TASK-01 remains the authoritative implementation specification for #4. Other issues are tracking records or candidate work, not permission to widen the task.
- ChatGPT defines/archives requirements, architecture, task boundaries and independently reviews evidence; Codex implements and tests approved slices; the user confirms major decisions, merges and accepts. No automatic agent wake-up, no assumed session API.
- Atlas 4.5.6, reference assets and original acceptance gates are untouched. No public project, external enterprise access, product write-back or credentials in source or comments.

## 2. Setup / 初始化

Install free open-source GitHub CLI and Python 3.10+. Use the authenticated owner account locally, never paste a token into chat or commit it. Run from the branch containing these files:

```sh
gh auth status
gh auth refresh -h github.com -s project
python scripts/bootstrap_project.py
python scripts/bootstrap_project.py --apply
```

The first Python command is offline preview. Apply checks the repository, owner, private open Project and seed IDs, reuses the matching Project, links the repository, creates missing fields/items, fills empty fields only, creates native parent and blocking links and reads them back. If several Projects share the title, use --project-number N after confirming the correct one. On partial failure fix the specific permission or schema problem and rerun serially. Do not create a new Project to bypass a failure. Do not run parallel writers. Existing dates and statuses are preserved; absent dates and health are unknown, not fabricated. No paid service is required by the script; GitHub CLI authentication and hosted service limits still apply.

### Native UI configuration (owner; mandatory before sign-off)

Open the returned Project URL; keep visibility Private. Create:
- Requirements table: Business Type = Requirement; show Stage, Execution, Health, Priority, Planned Start/End, Actual Start/End, Assignees, Milestone.
- Execution board: group by Execution, filter Business Type = Task or Defect; default hide Accepted/Superseded.
- Roadmap: use Planned Start and Planned End; show requirements; unscheduled records stay unscheduled.
- Agent queue: filter Executor = Codex and Execution = Ready / In Progress / Blocked / Review Ready.
- Acceptance table: group by Execution, show Review Ready items and their evidence.

Projects default Status is not authoritative; hide it in custom views. In Project Workflows disable Auto-close issue, PR merge -> Done, issue-status synchronization if present, and any workflow that auto-accepts. Do not use closing keywords (Closes/Fixes/Resolves) for delivery PRs before acceptance. Auto-add only this repository's Issues (not all PRs) if desired; newly added items without custom fields are unclassified until reviewed. Native views/workflows are configured in UI; the script does not claim to set them.

## 3. Business model / 业务结构

- Business Type, Stage, Execution and Health are independent. A development-stage requirement can contain blocked tasks or failed CI.
- Native hierarchy: #1 -> #3, #5; #2 -> #4. #5 blocked by #3 and #4. A session is an independently linked activity, not a mandatory child Issue; multiple task/session links are valid. Create durable subtasks as Issues only when independently accountable.
- Stage: Intake -> Analysis -> Design -> Review -> Planning -> Development -> Verification -> Delivery -> Acceptance; allow explicit rework with a reason. Execution: Proposed -> Ready -> In Progress -> Review Ready -> Accepted; Blocked can return to an authorized prior execution state; Superseded requires replacement link/reason. User confirms acceptance and supersession. Native Issue open/closed is independent until acceptance.
- Planned and actual start/end are separate. Changes are intentional, not inferred from Issue creation or merge. No invented start or due dates. Health empty means unknown; CI failure is a source event, not automatically business blockage.

## 4. Operating loop / 执行闭环

1. ChatGPT creates requirement/task with stable ID, source commit, goal, approved scope and tests; user confirms scope; record Ready and business Stage. Use Issue templates and link any authoritative task spec.
2. Codex reads latest Issue/AGENTS/task spec and existing PRs, then records In Progress with observed timestamp and task ID, and creates a task branch if authorized. Session association is explicit; if ID/URL unavailable record unknown, not fake.
3. Codex records significant activity (test/run/decision/blocker) on the Issue; actual evidence links to a commit, PR, Actions run or reproducible local report. Use PR template; no automatic closure.
4. Codex sets Review Ready only when a delivery report is present; failed checks remain failure, with blocker and rework action if relevant. ChatGPT reviews the actual diff and test evidence, records accepted/rework recommendation, does not claim it ran unrun tests.
5. User decides merge and acceptance separately. Only after user acceptance update Execution=Accepted, actual completion if known, and close the Issue. Parent requirements require own acceptance even if every child is closed.
6. A read-only GitHub Adapter (future #5, separately authorized) captures actual source fields, relationships, PR/CI and supported history; persists source IDs and evidence, preserves unknowns and distinct event types; Workbench projects the data. If a mapping is wrong, file a Defect with original evidence, expected semantics and a human-reviewed correction. It returns through the same loop.

### Activity comment format (human or agent; do not infer actor)
```text
Activity: started | checkpoint | blocked | review-ready | review | acceptance | schedule-change | semantic-feedback
Task: WB-TASK-002 / #4
Actor: ChatGPT | Codex | Human | DSH
Observed at: ISO-8601 timestamp or unknown
Session reference: authorized stable ID/link or unknown
Evidence: commit / PR / CI / report URL or unknown
Result: factual summary; tests passed/failed/skipped when actually run
Next action: owner and next step
```
For schedule changes add previous date, new date, reason and affected work item. Comments are explicit human/agent records with author and timestamp; do not pretend they are native Project field history or full historical capture.

## 5. Acceptance / 验证

- [ ] Owner opens private Project, checks 11 custom fields and native Issue links / dependencies, verifies views and workflow settings.
- [ ] Re-run bootstrap, confirm no duplicate items or overwritten non-empty values.
- [ ] Use actual #3 provisioning as the first lifecycle event; report its real Project URL, setup outcome and checks on #3; user accepts only if verified.
- [ ] #4: use real Codex run, PR/test/issue reports, ChatGPT review, user decision. If no failure occurred, do not manufacture one. Controlled failure tests stay labelled synthetic.
- [ ] #5: demonstrate read-only source capture, checkpoint history, unknowns, authorization and cross-object relations after separately approved engineering; submit reproducible comparisons. Do not treat GitHub as the only representative platform.
- [ ] File a real feedback Issue when a gap occurs and track correction/revalidation.

Sources: [GitHub CLI project commands](https://cli.github.com/manual/gh_project), [sub-issues API](https://docs.github.com/en/rest/issues/sub-issues), [dependencies API](https://docs.github.com/en/rest/issues/issue-dependencies), [Project workflows](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project).

Seed records: [#1](https://github.com/LordVenatagon/dsh-workbench/issues/1), [#2](https://github.com/LordVenatagon/dsh-workbench/issues/2), [#3](https://github.com/LordVenatagon/dsh-workbench/issues/3), [#4](https://github.com/LordVenatagon/dsh-workbench/issues/4), [#5](https://github.com/LordVenatagon/dsh-workbench/issues/5).
