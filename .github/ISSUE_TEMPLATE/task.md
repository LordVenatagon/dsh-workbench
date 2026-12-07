---
name: Task / 任务
about: An independently verifiable work item
title: "[TASK] "
---
Initial execution / 初始执行状态: **Proposed**. Scope approval and Ready are recorded separately.

## Stable ID, parent and related work / 标识、父事项及关联工作
Use native sub-issues for the approved parent relationship.

## Authoritative specification and base commit / 权威规范与基准
Link the single authoritative entry point and record the baseline commit SHA.

## Objective and authorized scope / 目标及授权范围
## Exclusions / 禁止事项
## Dependencies and executor / 依赖及执行者
Link the shared engineering plan and stage objective, native blocking dependencies, provided/consumed contract versions, integration/resource dependencies and any confirmed executor. Distinguish start and completion prerequisites. Record expected outputs, read/write scopes, shared changes, affected maintainers, reviewer and integration tests. Use Unknown where evidence is unavailable.

## Readiness / 就绪核查（GOV-003 TR-01–08）
- [ ] TR-01 Accepted design / 已确认设计及基准
- [ ] TR-02 Objective, scope, exclusions / 目标、范围、非目标
- [ ] TR-03 No duplicate/conflict / 查重及冲突
- [ ] TR-04 Accepted dependencies / 前置依赖
- [ ] TR-05 Environment and access / 环境、权限、独立验证资源
- [ ] TR-06 Independent expected results and failure criteria / 独立预期及失败判据
- [ ] TR-07 Independent handoff / 独立接手
- [ ] TR-08 Explicit authorization / 实施授权
Record reviewer, Issue revision, evidence, authorization and decision separately. Checkboxes alone do not authorize work.
## Claim / 领取
Human assignee, Agent/session (Unknown if unavailable), baseline SHA, branch, write scope, coordinator confirmation. Do not start until Ready and claim confirmed.
## Acceptance and expected evidence / 验收及证据
- [ ]

## Actual delivery evidence and handoff / 实际交付证据及交接
Link the commits, PR, CI or reproducible test report and independent review when they exist. Record schedule decisions and lifecycle activities in the Issue.
