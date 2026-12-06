# ED-07 — 反馈、语义修订及端到端纠偏详细设计

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Accepted direction，2026-12-06（用户确认 ED07 方向并同意进入最终工程交接收敛；跨模块统一契约仍待最终确认，非工程验收）。基准：[GOV-002](../DEVELOPMENT-GOVERNANCE.md) blob 3303b7003af350fcc8a65413cec8d93f43a7be38、[ADP-007](../ADAPTER-ARCHITECTURE.md) blob fee48b99f22c4c85426ea215a4e361c53e977fd9、[ED03 §8](ED-03-SEMANTICS-AND-MAPPING.md) blob 4852edb9993bc9627151801d88876f0ac5fd8df6、[ED03B](ED-03B-MAPPING-ENGINE-ADR.md)、[ED04](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) blob 6a1d24fe0b4b35757fca48244fdc1531a13219f3、[ED05/05A](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) blob 95293113569d8382ab45c85debdb19c30dfa9214、[ED06](ED-06-PACKAGE-AND-LIFECYCLE.md) blob 1082afff943d3cdb6e721c9802b132c941de183a。前序未确认的具体契约仍为工作候选。主任务 #12，依赖 #10/#11；#13 验证消费传播，#14 复验可靠性。TD02–08；#4 不变，T03 暂停。

## 1. 范围与复用

目标：人工/Runtime/Agent 发现问题→归类并定位影响→最小差异候选→独立回放及批准→不可变制品升级→授权事实与解释纠偏→实际运行验证并关闭或重开。复用 Inspector/Builder/Validator、Registry、Runtime、Context、生命周期；Evolution 是企业维护 Skill 和既有工程流程，不新造模型、工单系统、自动训练平台、全量历史仓库或跨企业中心服务。运行时自动重试/确定性安全降级不需要 Agent；模型、重新审查、外发、发布均需对应授权。性能遵循 ED05A。

rc.2 schema blob 943f53f97df6ddc1e965c9e77eeba790d4eeab0b：Feedback 已有 id/origin(human/runtime/agent)/adapterRef/adapterVersion/subjects/category/description/evidenceRefs/createdAt；KnowledgeRevision 有 id/previousVersion/nextVersion/feedbackRefs/evidenceRefs/review(candidate/approved/rejected)；Diagnostic 有 unknown-state/conflict/source-error/capability-gap/schema-drift。复用为基础交换记录，不在封闭对象中塞入私有状态。Snapshot/Delta 的 collections 不含 Feedback/KnowledgeRevision/Diagnostic，不能假定已有反馈订阅或存储；通过私有控制记录/Context 反馈入口管理，非 Canonical business fact。修正提交复用 Delta cause=knowledge、reason=correct/retract/invalidate，绝不新增枚举。

公开对照（2026-12-06 查阅）：[Airbyte schema change management](https://docs.airbyte.com/platform/using-airbyte/schema-change-management) 对破坏性结构变化暂停人工复核，不能检测所有同结构语义错误；[GitHub issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue) / [duplicates](https://docs.github.com/en/issues/tracking-your-work-with-issues/administering-issues/marking-issues-or-pull-requests-as-a-duplicate) 结构化报告及重复关联，不要求外部 GitHub 存储企业内容；[Google SRE data processing](https://sre.google/workbook/data-processing/) / [canarying](https://sre.google/workbook/canarying-releases/) 区分发布和受影响数据修复、受控验证，不照搬大规模灰度设施。静态参考，未实际运行产品。

## 2. 职责与反馈闭环

```mermaid
flowchart TB
 H["Human · 主动发现/核实"] --> F["Feedback intake"]
 R["Runtime · 确定性诊断"] --> F
 A["Agent · 上下文缺失/冲突候选"] --> F
 F --> P["授权、最小化、分区、去重"]
 P --> T["Triage · 分类与证据核实"]
 T -->|"正常业务变化"| R
 T -->|"技术故障"| REC["ED05 retry / recovery"]
 T -->|"个人偏好"| PREF["个人配置；不修改企业语义"]
 T -->|"不充分/重复/拒绝"| HOLD["待核实 / 关联 / 关闭原因"]
 T -->|"已核实知识问题"| I["Impact Planner · lineage + rule metadata"]
 I --> S["受影响能力安全隔离"]
 I --> E["Evolution Skill · Inspector/Builder 差异候选"]
 E --> V["Independent Validator · old/new replay"]
 V -->|"失败/证据不足"| E
 V -->|"通过"| AP["人工核实与精确批准"]
 AP -->|"拒绝"| HOLD
 AP -->|"批准"| PKG["ED06 新版本发布/安装"]
 PKG --> C["ED05 correction commit · current authorization"]
 C --> CTX["Context / Workbench / Agent 后续消费"]
 C --> CHECK["运行验证 · 影响范围与未解决项"]
 CHECK -->|"通过"| CLOSE["关闭 / 归档回归"]
 CHECK -->|"失败"| F
```

普通用户可提交反馈、查看本人获准状态；企业维护者可核实规则、组织独立测试及发布候选；Reviewer 按 ED04 批准；Registry/Manager 执行受信任制品切换；Runtime 仅在当前授权下修正正式事实。反馈文本、模型推断不能自授事实权威、权限、发布权或执行指令。企业维护者不因维护角色自动获得其他用户原始记录。首代允许本地保存及用户主动导出最小脱敏报告至获准企业私有工程；不自动上传公网/公共 GitHub，不把用户偏好作为企业缺陷。

## 3. 分类、记录和生命周期

| 类别 | 初始行为 | 解决路径 |
| --- | --- | --- |
| 真实业务变化 | 正常源读取与证据验证 | ED05 business 事务；非知识修订 |
| 认证/网络/限流/存储故障 | Runtime 诊断及有界恢复 | ED05；持续故障再反馈 |
| 接口结构漂移 | 隔离受影响解析/读取 | Profile/Connector 或规则修正 |
| 同结构语义漂移 | 人工/Agent 证据候选；不保证自动检测 | 核实定义与生效范围后修订 Descriptor/Rules |
| 既有映射/关系错误 | 受影响结果标为争议或隔离 | 定位 rule/semantic/identity，独立回放 |
| 缺失能力 | 记录实际 support/access/implementation/coverage | 仅现版范围内按已授权任务处理，否则待后续 |
| 个人关注偏好 | 更新本人配置 | 不生成企业语义修订 |

FeedbackCase 私有 envelope：id、feedbackRefs(rc.2 Feedback)、authorizationPartition、instanceRef/sourceInstanceId/capabilityKey、packageDigest、ruleRefs/semanticRefs、subject/propertyOrRelationRefs、expected/observed（最小可核实差异）、evidenceRefs、classification、status、ownerRef、caseVersion、duplicateOf、createdAt/updatedAt、reviewRef、impactPlanRef、revisionRef、closureEvidenceRefs。origin 由可信入口绑定，不能由任意 payload 冒充。实际来源/对象不存在性不向未授权者泄露；没有可保留敏感值时记录脱敏结构及限制，人工可现场核实。反馈证据必须保留观察时间及来源，独立业务解释另存核实证据。去重按授权域、来源、能力、受影响版本、rule/subject/property 及问题指纹；不同主体仅能经获准的非敏感问题指纹汇总，不合并私密样本或泄漏数量；指纹碰撞/不同时间观测不盲合并。重复记录保留引用及独立观察。状态转移 CAS caseVersion，幂等提交，审计操作人、时间、理由。Feedback 不支持写入正式事实，不能以描述执行命令。

```ts
interface FeedbackController {
  submit(input: AuthorizedFeedbackInput): Promise<Result<FeedbackRef>>;
  triage(ref: FeedbackRef, decision: TriageDecision): Promise<Result<CaseRef>>;
  planImpact(ref: CaseRef): Promise<Result<ImpactPlan>>;
  submitRevision(ref: CaseRef, candidate: ArtifactRef): Promise<Result<RevisionRef>>;
  recordVerification(ref: RevisionRef, report: ArtifactRef): Promise<Result<CaseRef>>;
  close(ref: CaseRef, evidence: ClosureEvidence): Promise<Result<CaseRef>>;
}
```

AuthorizedFeedbackInput 复用 rc.2 Feedback + 可信会话/版本/差异引用；TriageDecision 含 classification、scope、evidence、nextAction、reason，只有角色和许可满足才允许变更；Candidate/Report/Approval 复用 ED04，不新建审批体系。ClosureEvidence 含 release digest、实例/能力范围（授权）、校正 receipt、运行验证结果、仍未解决覆盖、核实人及时间。接口为本地逻辑契约，实际组织复用宿主工具。

```mermaid
stateDiagram-v2
 [*] --> Recorded
 Recorded --> Triaging
 Triaging --> WaitingEvidence
 WaitingEvidence --> Triaging: new authorized evidence
 Triaging --> Duplicate
 Triaging --> Rejected
 Triaging --> Deferred
 Triaging --> ResolvedOperational: verified retry or preference
 Triaging --> Confirmed: domain evidence and scope
 Confirmed --> ImpactPlanned
 ImpactPlanned --> Revising
 Revising --> Validating: frozen new candidate
 Revising --> Deferred: cancelled / budget exhausted
 Validating --> Revising: failed, bounded repair
 Validating --> Reviewing: independent report
 Validating --> Deferred: cancelled / budget exhausted
 Reviewing --> Revising: candidate rejected; issue remains
 Reviewing --> Rejected: issue rejected with reason
 Reviewing --> WaitingEvidence: unresolved semantics
 Reviewing --> Approved: exact approval
 Approved --> Released: authorized release
 Released --> VerifyingRuntime: installed in target scope
 Released --> Deferred: installation not authorized or pending
 VerifyingRuntime --> Closed: correction and verification passed
 VerifyingRuntime --> Reopened: failed or incomplete
 Reopened --> Triaging
 Deferred --> Triaging: explicit resume / recheck current versions
 Closed --> Reopened: new evidence / recurrence
 ResolvedOperational --> Closed
 Duplicate --> [*]
 Rejected --> [*]
```

拒绝某个候选不必拒绝原问题：记录候选 rejection，原 case 回到 Revising/WaitingEvidence/Deferred 或在理由明确时 Rejected；不以审批替代运行验证。取消/预算耗尽保存检查点并 Deferred，停止新操作及迟到结果；撤权立即隔离并不向无权人保留可消费证据，状态仅在仍获准范围可见。新证据可创建关联 case 重开已拒绝问题。未安装的用户不算已修复；首代不建设全企业遥测/强制升级，关闭以明确目标验证范围为准，其他安装版本状态 unknown/pending。

## 4. 影响分析和最小修订

```mermaid
flowchart TD
 A["已核实问题与适用时间/范围"] --> B["定位旧 package / profile / rule / semantic"]
 B --> C["静态 metadata：inputs / outputs / group / dependency"]
 B --> D["运行 lineage：授权分区 / subject / property / relation / evidence"]
 C --> E["影响集合及依赖闭合"]
 D --> E
 E --> F{"证据与索引充分？"}
 F -->|是| G["精确受影响组及授权重算"]
 F -->|否| H["保守扩大至已批准能力/范围<br/>不能扩大读取权限"]
 G --> I["独立 replay plan + forbidden outputs"]
 H --> I
 I --> J["最小差异候选及安全隔离计划"]
```

ImpactPlan = id/version、basePackageDigest、source/capability/scope、affectedRuleRefs/semanticRefs/contractRefs、affectedGroups（属性/关系/身份/派生聚合）、dependentCapabilities、impactCompleteness(exact/conservative/unknown)、effectiveRange（经核实有效时间或 unknown）、evidenceAvailability(replay/re-read/insufficient)、consumerInvalidationRefs、quarantineMode、replayCases、requiredApprovals、limits。实际对象 ID/计数留授权本地；企业开发者可接收获准抽象规则影响，不自动读取所有个人 Store。使用 ED03B 静态规则元数据及 ED03 lineage；对无法证明依赖的动态代码，保守将整个规则组/能力/依赖者纳入，不能假称精确 AST 影响分析。优先现有索引或有界查询，不要求全量历史追溯平台。若权限、身份、权威或业务语义受影响且无法隔离，阻断整个受影响能力，不影响独立通过能力。

Triage 区分三类修订：仅 Connector/API 契约（读取变更、相同业务含义）、语义/映射修订（字段含义或错误解释）、兼容/权限/身份重大变更（必须 ADR/人工确认及重新授权；身份变更不能自动合并/重建）。同形语义漂移可能是源在某生效日真实修改定义，也可能是旧规则一直错误；必须记录核实的适用范围及有效时间，不能把新定义追溯应用全部旧事实。若有效时间未知，仅修正当前经核实结果，旧历史标不确定，不臆造切换日。

安全降级：Runtime 可依既有批准策略自动标 unknown、抑制错误解释、隔离能力或拒绝新输入；不能自动发布新映射/扩大授权。人工反馈本身未经核实，仅争议候选；可信证据或确定性校验确认错误后，停止将已知错误值作为可靠事实消费。过渡期若仅可用旧事实且仍可信/授权才显示 stale；已知错误不能以 stale 标签继续当正确结果。无证据不能伪造修正。

## 5. 修订、回放及正式纠偏提交

```mermaid
sequenceDiagram
 actor U as User / maintainer
 participant F as Feedback / Impact
 participant B as Evolution / Builder
 participant V as Independent Validator
 participant M as Registry / Manager
 participant R as Runtime / Store
 participant C as Context
 U->>F: observed discrepancy + evidence
 F->>F: verify / classify / impact plan
 F->>R: authorized quarantine of affected result
 F->>B: pinned old assets + authorized change evidence
 B->>V: new immutable candidate + replay plan
 V->>V: independent old/new expectations + regression
 alt passed
 V->>M: report bound to exact digest
 U->>M: domain confirmation / approval
 M->>R: ED06 activation with fresh generation
 R->>R: verify current authorization / evidence / CAS
 R->>R: correction commit cause knowledge + lineage
 R-->>C: committed revision / invalidation
 C->>R: fresh authorized projection
 R-->>F: receipts / runtime verification
 else failed or missing evidence
 V-->>F: limited diagnostics; no release
 F->>R: retain safe quarantine / trusted unaffected facts
 end
```

Evolution 输入为已批准旧 bundle、ImpactPlan、获准新证据、目标能力和版本；输出新 Profile/Descriptor/TS Rules 或 Connector 最小 diff、静态 metadata、KnowledgeRevision(candidate)、独立开发回归例、迁移/重算计划及新制品。KnowledgeRevision.previousVersion/nextVersion 与私有 revision envelope 的 artifact/semantic/rule digest 精确绑定，避免仅版本字符串冲突；review=approved 仅来自 ED04 外置可信批准。独立回放固定同一获准输入、观察时钟及旧/新版本，独立 oracle 明确旧正确/错误、新期望、禁止输出、其他能力不变；不能仅比较新旧一致即判正确，原隐藏 oracle 不提供 Builder。已知错误旧结果应作为反例，不将错误写成正确回归预期。修订后使用 ED06 版本化制品，不现场改安装目录、不让用户直接修改业务值。

CorrectionPlan = revisionRef、targetBundleDigest、impactPlanRef、authorizationPartition、sourceEvidenceRefs、baseRevision、accessEpoch、generation、strategy(replay/re-read/unknown)、affectedGroups、effectiveRange、expectedOutputContract、idempotencyKey。可信 Runtime 创建，规则无事务接口。原始记录仍授权且保存完整必要证据才可重放；若没有、已清理或不能安全读取，优先获准重新读取，仍无证据则 unresolved/unknown 或隔离；不要求保留所有原始响应。不跨用户复制样本、不恢复撤权数据。重放只做语义修正，不重复执行真实业务/源写操作。

修正与业务变化必须区分：
- 旧输入不变、规则/定义改变：cause=knowledge，修正属性/关系及依赖 Resolution、lineage；旧错误 Assertion/关系退出有效投影，保留获准审计痕迹；不生成业务完成/改期事件。
- 当前重新读取发现真实业务也改变：优先按同一可信语义比较可验证的前后源观测，能分离则分别提交 knowledge 和 business；不能可靠分离则保守更新当前事实并明确不确定，无伪造事件。
- 历史事件若由错误规则误导产生，核实后可在 knowledge Delta 中 retract 对应错误 Event（保留受控审计），或 correct 经证实标签/含义；真实源事件不因解释修正删除。现有 rc.2 不含通用事件撤回通知契约，T03 处理消费者语义，本轮只规定数据层与失效边界。
- Assertion.observedAt 仍是源观察时间；validTime 仅来源能证明时填写；修正时间及旧/新关联由私有 revision/lineage/commit receipt 保存。不得用修正时间填真实业务 occurredAt。
- correction 不推进无关源 cursor，不覆盖更新的源版本；CAS 检查 baseRevision/依赖、epoch、generation、目标 bundle，发生真实业务并发更新则基于当前获准证据重新协调，重试有界。原子保存受影响事实/关系/Resolution、证据、lineage、修正 receipt、消费 Delta 与必要事件撤回；失败回滚本次单元，已知错误保持隔离；独立组逐步提交时明确未修正覆盖，不能宣称全量修复。
- 回滚沿 ED06，不自动恢复已被证明错误的规则解释/不可信版本/撤权数据；保留已核实业务事实和修正证据，无安全旧解释则保持 unknown/停用。

## 6. 消费者修正与业务样例

```mermaid
flowchart LR
 A["Correction receipt · knowledge Delta"] --> B["Context invalidate<br/>revision/semantic bundle/epoch"]
 B --> C["Workbench：当前事实/关系/解释"]
 B --> D["Agent：后续授权 Context"]
 B --> E["Perception：修正信号，不是业务事件"]
 E -.-> F["T03 通知修正策略 · 后续专项"]
 D -.-> G["已外发历史 Context 不承诺召回"]
 B --> H["匹配版本 + 覆盖不足标记"]
```

按 ED03 §8/ED05 §7 失效旧缓存及订阅；消费者只读当前授权、匹配语义定义与 revision，Delta 缺口重取 Snapshot；不支持扩展时安全降级。Workbench 纠正当前状态及排期/关系，Agent 后续查询得到修正事实与证据。已有会话中已交付内容不可保证召回，支持宿主能力时提供获准的失效提示/重新查询；不自动编辑外部会话或业务系统。T03 决定通知/风险/显示策略，T04 决定 Agent 上下文组织，本轮不新增功能。权限撤销优先于所有修正及通知。

公开合成场景（非盲测）：ED03-A REQ-031 / U1008 / status=30 / planDate=2026-12-15，旧规则 D1 已确认在 flow-a-v1 表示等待代码审核、提测计划。新增来源证据 M07：企业在 2026-12-18 切换 flow-a-v2，同 status=30 表示等待测试环境验证，仍 not-complete；字段 planDate 在新流程表示测试环境验证计划。平台 API 字段结构不变，需由来源流程版本或已核实实例配置确认，不能由 status 自猜。另一个错误分支：维护者核实旧 ownerId 字段仅代表创建者（与原 M03 不同的独立反例世界，不能篡改原样例 oracle），原 responsible_for 边应撤回或重新核实，不推断新负责人。
| 阶段 | 独立预期 |
| --- | --- |
| t0 D1 / flow-a-v1 | phase=implementation、completion=not-complete，提测计划 12-15；保留身份与原规则 |
| t1 flow-a-v2 已启用但 API 同形 | 若流程版本可见且未匹配则 unknown；若不可见则可能漏检，不宣称自动检测 |
| t2 用户报告页面差异、核实 M07 | 隔离旧错误解释；定位该流程范围，不影响另一企业 B 或 v1 历史 |
| t3 新制品 D2 独立批准 | 同一 v2 原始观察重放，phase=verification、completion=not-complete；日期归属按 v2 定义；不造实际日期 |
| t4 激活与修正 | cause=knowledge，稳定需求 ID 不变，版本关联与证据匹配；旧提测计划若属有效历史保留，若只是误解释则退出有效投影 |
| t5 真正业务改期 12-20 | 仅经同一语义的源前后证据验证后才记录 business 变化 |
| t6 U1008 撤权/原始证据缺失 | 旧 epoch 修正拒绝；无权限则不重放/消费；仍授权但缺证据时重新读取或 unknown |
| t7 D2 部分安装或运行失败 | 未验证实例不算关闭；安全恢复不重新呈现已知错误，受影响能力保持隔离；其他独立能力继续 |

示例 v2 semanticKey 使用注册的独立里程碑定义，不直接修改旧 milestone 的业务身份使其变成另一种计划；新语义类型若对应不同真实里程碑应生成稳定新子标识，旧记录按真实历史/错误更正分别保留或撤回。无需补造旧数据；实际时间语义由 M07/独立 oracle 核实。修正的精确 rc.2 Delta key 由现有协议键函数/真实 SDK 决定，以下仅逻辑示意：put entities REQ-031 reason correct；put assertion/resolution state.phase=verification；remove 错误活动/关系 reason retract（仅已证明错误）；events 不新增业务事件；commitId、baseRevision、revision、accessEpoch 完整，相关引用闭合。不假定 rc.2 支持自定义 correction 字段。

具体可读取的公开输入与预期见 [ED07 纠偏样例](ED-07-example-correction.json)（合成测试设计，非 Canonical Delta、非隐藏 oracle）；对应 EVO03/08/09/10/11。专项整体缺口见 [T02 交接审查](T02-HANDOFF-REVIEW.md)。

## 7. 独立验收 EVO-01–14

复用 INS/MAP/GEN/RT/PKG 的已验证实现与独立 oracle，实际走反馈→候选→独立回放→批准→安装→Runtime→Context；公开场景不作隐藏答案。未运行。
| ID | 前置/动作 | 期望与失败判据 |
| --- | --- | --- |
| EVO-01 | 人工未有系统报警即报告错误、Agent 提出冲突 | 可记录/核实，不能直接覆盖正式事实或扩大授权 |
| EVO-02 | 结构漂移 vs 401/429 vs 用户偏好 vs 真实业务改期 | 分类、确定性恢复和知识修订分离；不自动调用模型或改规则 |
| EVO-03 | 同字段 status=30 不同流程版本 | 仅核实适用范围修订，旧有效历史及其他企业不受影响；未知不得猜 |
| EVO-04 | 重复反馈、不同主体及不同时间样本 | 同域幂等关联，独立观察保留；无跨域样本/计数泄漏 |
| EVO-05 | 依赖 lineage 完整/缺失、跨属性组 | 精确或保守影响闭合；无伪精确性、无越权扩大读取 |
| EVO-06 | 修订候选回放、错误旧值、隐藏反例及未受影响数据 | 独立预期和禁止输出；保留正确能力，失败不批准 |
| EVO-07 | 错误关系、错误聚合、错误推断完成 | retract/correct 及依赖投影原子一致，不猜新关系、不传递权限 |
| EVO-08 | 新旧规则重放同原始值；并发真实改期 | knowledge 不造 business 事件；真实变化有证据、无旧值覆盖 |
| EVO-09 | 缺原始证据、未知生效日、已删除历史 | 当前授权重读或 unknown；不补造历史、日期和事件 |
| EVO-10 | 撤权与修正/缓存/发送竞态、旧 generation | 旧结果拒绝；当前权限优先，不能回滚恢复访问 |
| EVO-11 | 制品审批失败、升级中断、旧版已知错误或不可信 | 安全隔离/恢复，禁止旧错误重新成为可信事实 |
| EVO-12 | 旧消费者、Context 缓存及已有 Agent 会话 | 当前授权匹配版本、缺口重取；不声称召回已外发内容 |
| EVO-13 | 多实例部分升级、验证失败/成功/再次出现 | 关闭范围及证据明确，未安装不算修复；失败重开，有界重试 |
| EVO-14 | 反馈带秘密/不可信文本、诊断风暴、取消与恢复 | 脱敏与预算、无自动外发/执行指令、迟到结果拒绝；其他能力可用 |

证据：case/impact/revision 版本及引用、独立业务定义与 oracle 版本、实际候选 diff 和精确 build/report/approval/release digests、运行授权/epoch/generation、修正前后事实/关系/lineage/cursor/事件/Context、receipt、命令环境及通过失败跳过、FR07/08/09/10 对应。#12 主闭环及运行纠偏；#13 独立消费者/宿主验证；#14 多源恢复/资源有界；不新增任务，不降低 FR12 实证。

## 8. 决策与 T-DoD

已确认方向：① 反馈是建议/诊断而非正式事实；② 本地优先、授权最小化及独立维护审批；③ 基于静态 metadata 与 lineage 的保守影响分析；④ 复用 ED04/06 生成、验证、发布；⑤ correction 事务与真实业务变化分离，证据不足 unknown；⑥ 按明确安装验证范围关闭，不假设全企业已修复。具体反馈存储/队列、索引、UI、工具、测试实现由 Codex 在约束内决定。宿主/独立 oracle/信任与隔离仍须前置任务实证，若不满足则受影响任务 blocked/proposed，不降门槛。T01/03/04 的业务语义及消费者完整设计不在此扩展。

TD01 Open（终审）；TD02 Open（§2/4/6）；TD03 Open（§3/4/5 私有契约）；TD04 Open（§3/5/6 时序、状态、失败、竞态）；TD05 Open（§1/6 对照及样例）；TD06 Open（§7 EVO01–14 未执行）；TD07 Open（候选决策及前置实证）；TD08 Open（五张 Mermaid 源及索引/任务，专项交接审查另记）。未验证实际渲染；未达到 Theory Complete，不激活 #9–14，不进入 T03。统一的跨模块纠偏栅栏候选见 [T02 统一工程交接契约](T02-INTEGRATION-CONTRACT.md) §5；与本文件配合实施，不替代独立验证。
