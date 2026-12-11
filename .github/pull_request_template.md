## Related task / 关联任务
Refs #N

Link the authoritative task specification if it is outside the Issue. Omit auto-closing keywords from delivery PRs.

## Baseline and delivery commit / 基准与交付
## Scope, changes and ADR / 范围、修改、决策
## Test evidence / 测试证据
Record commands, passed/failed/skipped counts and log or report links. Link the Actions run and tested SHA where available. Use Not Run for checks without execution evidence.

## Acceptance criteria / 验收项
Link applicable authoritative design anchors, task criteria and actual evidence. State any omitted, deferred, unverified or changed requirement and its owner/decision; do not replace necessary tests with mock success. For changes to governance, tests or gates, link independent protected-base review and negative cases.
## Risks, blockers and unknowns / 风险、阻塞、未知
If applicable, link design feedback (GOV-001 §4.1): baseline/design ID, observed counterexample or uncertainty, L0–L3, affected paths, disposition, owner/next check, safe independent work and required design/acceptance updates. No separate report for ordinary local fixes.
## Independent review and owner decision / 独立评审与人工决定
Record independent reviewer identity/trusted evidence source, exact base/head, task/design/authorization revision and evidence references; bind final delivery/CI separately. Review design-to-implementation completeness as well as code correctness. Link the user's merge and acceptance decisions when made. Treat the PR merge, CI conclusion, task acceptance and requirement completion as separate events.
