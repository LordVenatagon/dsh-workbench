# T02 — 统一工程交接契约（收敛版）

日期：2026-12-06；状态：Accepted design，2026-12-06。用户在审阅 T02 关键设计节点报告后明确回复“理论方面全部认可”，C01–08 全部批准为详细行为设计基线。本确认不代表工程实现、实证或授权，用户随后明确确认图表归档及已披露限制并同意正式收尾。理论退出记录见 [最终交接审查](T02-HANDOFF-REVIEW.md) §9。依据 GOV-002 blob 3303b7003af350fcc8a65413cec8d93f43a7be38、[专项索引](../ADAPTER-ENGINEERING-DESIGN.md)、[首次审查](T02-HANDOFF-REVIEW.md)。适用 #9–14，#4 仍按原 CODEX-TASK-01；T03 为后续独立理论专项，本文件不授权其工程实施。非新的第八轮产品设计、非生产 SDK 实现、非 Task Ready。

## 1. 权威顺序与范围

GOV/Architecture/SEM/FR/rc.2 为上位，用户批准的 ADR 与本文件已确认的明确收敛条款解释各 ED 示例差异；各 ED 的详细约束仍有效，不能以本文件摘要降低原门槛。若冲突不能由本文件解决，提交 ADR，不由工程 Agent 任意选取。仅实现第一代 Connected Perception 的指定平台、授权只读、需求/任务/相关活动/Agent 消费、企业 Adapter 生成与个人运行。公共依赖不引用私有企业工程；源系统是正式业务权限与事实权威；不建通用上层域、独立中心服务、市场、自动业务写入、复杂调优、通用 DSL。TS 为唯一常规规则实现，JSON Pointer、固定字典/rc.2 Mapping 可复用；运行阶段不调用模型。性能沿 ED05A。

## 2. 权威类型及所有权

下列为逻辑契约，允许真实 SDK 同义签名/序列化；关键字段、语义、校验与可观察行为不可省略。复用 ED01/02/03B/04/05/06/07，不要求逐字复制全部伪 TS。私有持久资产有独立 formatVersion；Canonical 不增加字段。

| 类型/接口 | 唯一权威及补充 |
| --- | --- |
| EntityRef / SourceRef / Snapshot / Delta / Manifest / Capability / Coverage | rc.2 schema + 现有 validate.py 业务约束；SourceRef.revision 不是身份组成；严格闭合引用、独立权限投影 |
| ArtifactRef | ED04 id/version/digest；精确字节 SHA-256，digest 建议固定为 sha256:加小写64位hex（已有等价 codec 可兼容）；id 在资产类型/命名空间中唯一；发布与审批另行可信校验 |
| Profile / Operation | ED02 §5；operationKey 在精确 Profile 内唯一，ReadPort 只允许该获准操作、参数、目标与授权；候选不可运行 |
| RuleBundle / RuleDefinition / Decision / Field | ED03B §3；唯一常规 TS SDK；ED03 §4 的早期有限匹配仅作为内置固定表 |
| RunContext / ReadRequest / ReadPage / Connector | ED01 §4，ED05 §3–5 补充实际预算、读单元、提交及游标语义 |
| MappingInput / MappingOutput | ED01 §4、ED03 §5、ED03B §3；以受控异步执行器跨边界；详见下节 |
| BuildRequest / CandidateManifest / ValidationReport / ApprovalRecord | ED04；候选、独立 report 和可信审批分开；ED06 ReleaseRecord 精确绑定最终归档字节与报告/审批 |
| AdapterInstance / UpgradePlan / LifecycleReceipt | ED06；安装与实例、授权、知识版本、健康独立；版本/迁移/恢复 journal 持久化 |
| FeedbackCase / ImpactPlan / CorrectionPlan | ED07；反馈不是事实；下文统一知识隔离及解禁行为 |
| Context | BUSINESS-CONTEXT + ED03 §8 + ED05 §7 + ED07 §6；仅消费授权且匹配版本的标准数据，禁止读取私有原始缓存及凭据 |

身份：packageId + version + digest 标识不可变资产；installationId 标识实际安装；instanceId 标识个人配置（同源可多实例）；sourceInstanceId 标识实际源部署，不随 URL 别名、账号、升级或凭据轮换改变；未经核实不合并来源。authorizationPartition 是可信 Runtime 生成的隔离键，至少含 workspace、经核实 principal、sourceInstanceId、许可范围/安全域；不得由外部输入自定。ReadUnitKey 额外绑定 instance 或经过验证的等价实例、stream、capability、scope、cursorContractVersion。默认不跨 instance 共用 checkpoint，即便同人同源；只有经独立证明配置/权限/查询契约完全等价才允许共享。accessEpoch 是当前授权栅栏；generation 是实例执行版本栅栏，升级、停用、纠偏隔离可使旧运行失效，两者均非业务身份。

## 3. 最小调用链和候选类型

```ts
type Result<T> = { ok:true; value:T } | { ok:false; error:Failure };
type FailureCode = 'unauthenticated'|'forbidden'|'rate-limited'
 |'transient'|'cursor-invalid'|'contract-drift'|'inconsistent-page'
 |'invalid-data'|'cancelled'|'unsupported'|'budget-exceeded'
 |'conflict'|'stale-fence'|'store-error'|'integrity'|'untrusted'
 |'approval'|'compatibility'|'dependency'|'migration'|'busy'|'recovery';
interface Failure {
 code: FailureCode;
 retryAfterMs?: number; diagnosticRef?: string;
}
interface TrustedExecution {
 instanceId:string; sourceInstanceId:string;
 authorizationPartition:string; accessEpoch:string; generation:string;
 packageRef:ArtifactRef; profileRef:ArtifactRef; ruleBundleRef:ArtifactRef;
 scopeKey:string; capabilityKey:string; streamKey:string;
 runId:string; attemptId:string; observedAt:string;
 budgetRef:string; baseRevision:number; checkpointVersion:string;
}
interface Observation {
 observationRef:string; source:SourceRef; operationKey:string;
 observedAt:string; raw:unknown; evidenceLocatorRef?:string;
}
interface MappingExecutionInput {
 execution:TrustedExecution;
 observations:readonly Observation[];
 // Runtime-produced, approved field projections; same auth and fixed versions.
 views:Readonly<Record<string,InputView<unknown>>>;
}
type CandidateRef =
 | {kind:'local'; handle:string}
 | {kind:'existing'; ref:EntityRef};
interface CandidateOrigin {
 ruleRef:string; ruleVersion:string; semanticRef:string;
 policyRef:string; groupKey:string; observationRefs:readonly string[];
 evidenceRefs:readonly string[];
}
interface PropertyCandidate extends CandidateOrigin {
 subject:CandidateRef; property:string;
 decision:Decision<unknown>;
 formation:'observed'|'mapped'|'derived'|'inferred';
}
interface EntityCandidate extends CandidateOrigin {
 handle:string; type:string; sourceRefs:readonly SourceRef[];
 // Actual source identity, or approved derived child key; never both.
 identity:{kind:'source'; source:SourceRef}
  |{kind:'derived'; parent:CandidateRef; semanticKey:string; childKey:string};
}
interface RelationCandidate extends CandidateOrigin {
 from:CandidateRef; to:CandidateRef;
 type:Relation['type']; role?:string; semanticKey?:string;
 context?:readonly CandidateRef[];
}
interface MappingOutput {
 entities:readonly EntityCandidate[];
 assertions:readonly PropertyCandidate[];
 relations:readonly RelationCandidate[];
 bindings:readonly BindingCandidate[];
 evidence:readonly EvidenceCandidate[];
 diagnostics:readonly Diagnostic[];
}
interface MappingExecutor {
 execute(plan:CompiledMappingPlan,input:MappingExecutionInput,
  signal:AbortSignal):Promise<Result<MappingOutput>>;
}
```

BindingCandidate = actual SourceRef + canonical CandidateRef + binding evidence + CandidateOrigin，不能把派生子实体登记为独立外部身份。EvidenceCandidate = authorized observationRef + 已验证 locator/path + observedAt + CandidateOrigin，可信层产生正式 evidence id；规则不持有外部请求或 Store 权限。关系的有效时间候选经时间规则和证据校验，非自动从 observedAt 推断。EntityCandidate 属性由同组 PropertyCandidate 生成；没有必填/可靠身份时隔离，不能直接从 mapper 传完整 Snapshot。ED01 RawObservation.record 与本 Observation.raw 为同义；operationKey/observedAt 必须由真实受控读取绑定，固定时钟用于规则而不是凭空生成源业务时间。ED03 的 proposed status 映射为 Decision.kind=value，no-match 是规则不适用，不等同 false/absent；冲突/未知用合法 Resolution，未解决属性从实体省略。Rule metadata 精确绑定 outputRefs/groupKey；不能仅凭候选自报 authority、evidence 或批准。所有私有消息运行边界严格验证，隔离错误组时仍遵守已验证独立提交契约。Failure 是逻辑分类，不直接塞 rc.2 Diagnostic；错误细节保留在授权私有状态，401/403/429 区分以已验证源契约为准。不可重试错误不自动重试，重试有界；同一 attempt 重试有 receipt；新输入产生新 attempt。

## 4. 集合键、能力切片和 Delta 一致性

保留 rc.2 不改变 schema。先检查 #4/SIM03 实际生产 codec；若已经存在与下列逻辑键等价且无碰撞、可逆、已测试的规范，继续复用并记录 ABI。如果没有，则统一推荐无歧义 JSON 字符串元组编码（UTF-8、固定字段顺序、紧凑 JSON、无隐式大小写/Unicode 转换；用规范序列化，跨语言一致性测试）。collection 单独提供，不拼接不转义分隔符。禁止同一投影混用两种 codec；若需要更换，明确兼容 ADR、清除旧增量基线，重新给授权 Snapshot，不静默切换。

| collection | 逻辑键（示例） |
| --- | --- |
| entities | [namespaceId,type,id] |
| relations / bindings / evidence / assertions / events | [id] |
| resolutions | [subject.namespaceId,subject.type,subject.id,property] |
| capabilities | [key] |
| coverage | [sourceInstanceId,scope] |

put 必须有完整合法目标记录且键与记录匹配；remove 不携带新值，只对指定逻辑键；空值不代表删除。所有 mutations 在同一合法授权 revision 原子应用并验证引用/唯一性，禁止消费者在中间状态读取；重复 commitId+相同摘要幂等，冲突内容拒绝；baseRevision 必须匹配当前 revision，revision 单调增加（不强制+1，缺失则按 baseRevision 判定）；namespace/workspace/accessEpoch 不匹配重新取授权 Snapshot。workspace 对外 revision 独立于内部 checkpoint。无已验证持久 delta 可回退 Snapshot，不声称可靠订阅。实际源 tombstone 与移出范围、撤权、知识纠偏分开，依 ED05。

能力命名：Profile/Manifest/approval 使用局部 capabilityKey（如 requirements.read），运行单元由实例及 scope 限定；不同实例的能力和覆盖不得碰撞合并。rc.2 Snapshot 要求 Capability.key 唯一且 Coverage (sourceInstanceId,scope) 唯一。在多实例对外投影，优先已证实的全局注册键，若无则使用命名空间化无歧义实例+局部能力键（例如 codec 产生的字符串），Coverage.scope 使用授权投影内稳定且不含秘密的 scope token，必要时包含实例/stream/能力区分；Capability.coverage 关联其获准覆盖描述/标识，不能暴露 token 或隐藏对象。局部声明到投影键由可信 Registry 维护，消费者不得解析字符串猜权限或认为所有实例同样可用。旧消费者只有已证明单实例等价时保留旧 key，不能混用同一 Snapshot；正式 codec 由 #9 在 #4 复用审计后固定并 #13 回归。部分能力的批准和启用分别是精确制品+scope+dependency closure；至少 identity 等必要前置具备；已批准记录独立正向提交才允许 partial upsert，不升 complete 或推进父集合 cursor。
 
**P01 实施准入补充（2026-12-10，用户 Accepted，基准 `027c509308912062ded31f2124e95e8c701418c3`）。** 本节仍为九集合逻辑键及 Delta 语义唯一所有者；[DD01 DP01 最终设计准入](../architecture/software/KERNELS.md#dd-01) 管其工程消费、编码/摘要、generatedAt、原子校验及兼容迁移的已批准细化，未修改 rc.2 Schema、原 C01–08 或 #10 的冻结制品。该细化不等于实际 ABI/生产 Delta 验收；未证路径只允许合法 Snapshot/invalidation。T02 原 Theory Complete 保持，工程反例按 GOV-001/002/003 局部复审。

## 5. 统一知识隔离、切换和纠偏

采用可信控制记录 KnowledgeGuard（私有、按授权分区/实例/受影响 group、基准 digest 和语义版本），状态 clear / quarantined / correcting / verified；记录 guardVersion、reason/evidenceRefs、impactPlanRef、approved target digest、current generation、correction receipts。用户提交未核实反馈只创建候选；确定性校验或授权审核确认错误才进入隔离。权限和真实业务权威优先于 guard。可保守隔离整个能力；不能因追求精确性暴露已知错误事实。无需新服务。

```mermaid
sequenceDiagram
 participant F as Feedback / Reviewer
 participant G as Trusted Guard / Manager
 participant R as Runtime / Scheduler
 participant S as Store / Commit
 participant C as Context
 F->>G: confirmed invalid rule group, impact and evidence
 G->>G: invalidate affected guard and generation
 G->>R: cancel / reject old runs
 G->>C: block old affected projections and in-flight sends
 G->>S: durable quarantine record
 Note over G,C: persistence failure stays fail closed; recheck on restart
 F->>G: exact D2 approval + installation plan
 G->>R: ED06 activation, fresh generation
 R->>S: authorized correction plan + current guards / CAS
 alt independent correction and runtime verification pass
 S-->>G: atomic correction receipt / lineage / revision
 G->>G: verify same guard and approved digest, clear proven groups
 G-->>C: fresh authorized projection / resubscribe
 else missing evidence, newer source change, revoked or failed
 S-->>G: reject / rollback / unknown
 G->>C: retain quarantine or verified safe subset only
 end
```

Guard invalidation 由可信协调器线性化，立即阻断受影响读取/提交/Context 发送，不等待普通事务；采用实例 generation bump 或等价细粒度 fence（不降低行为）。若使用实例级 generation，其他独立能力重新调度，不被错误长期阻断。generation 是在途执行/投影句柄栅栏而非所有历史事实的统一有效期；旧 generation 产生的已提交事实在当前权限、知识 guard、精确语义 lineage 及兼容性仍通过时可重新投影，不机械清空独立可信历史。所有旧缓存/订阅句柄仍需当前 fence 检查。隔离状态持久化失败须持续 fail closed；重启在确认有效 guard、当前授权、制品信任前不开放旧投影。旧规则仍可用于经核实不受影响的历史/独立组，不能继续解释当前已知错误范围。D2 已批准/安装不等于 guard cleared。纠偏计划绑定 current epoch/generation/guardVersion、base revision、exact digest、授权输入和 group；普通同步不得绕过 quarantine；可信纠偏写入可在隔离中进行但结果未验证不对外作为可靠事实。修正事务仅在授权及 CAS 成立时原子更新事实/引用/lineage/receipt/必要 Delta，保留 guard，验证受影响组的当前输出及依赖完整后以 CAS 解禁并发布；可采用同事务验证+解禁或两阶段可信提交，禁止出现“已解禁但仍读旧投影”的窗口。未验证组保持 unknown/隔离；必要时输出合法 unknown Resolution 或抑制必填不合法实体。内部修正事务中的 mutations/receipt 不是可直接发送的授权 Delta：对外增量须经过当前 guard/epoch 的投影，隔离中的候选值不得进入 Delta、订阅、索引或计数；解禁后如无法证明与消费者旧基线连续且安全，则失效旧基线并重取当前获准 Snapshot，禁止补发曾隔离的原始内部增量。已生成未发送 Context/订阅在发送边界再次检查 epoch/generation/guard；旧版本缓存无权复用。知悉撤权时授权优先，任何修正或回滚均不能解除它。已送达外部 Context 无法保证召回。

业务变化与修订：同源观测重新解释为 knowledge；可信同语义源前后变化才是 business；不可分离不制造事件。纠偏不推进父水位，不覆盖更新真实业务事实。D2 失败不能回滚到已知错误解释，只有仍受信任且兼容的旧版独立组/经验证替代可恢复，否则停用或 unknown。详见 ED07 §5–6 与公开 fixture。

## 6. 已确认主要决策（C01–08）

| 决策 | 已确认设计基线（2026-12-06） |
| --- | --- |
| C01 ED01 | Connector 受控只读端口；Mapper 仅候选；可信 Runtime 独占权威与提交；个人授权分区 |
| C02 ED02 | 指定平台授权观察与证据；正式 API→获准观察 API→授权浏览器/页面→明确不可自动化，不绕过访问限制 |
| C03 ED03/03B | 版本化 Descriptor、TS 规则元数据及公共领域函数；完整数据转换/关联/覆盖、未知和反例；不建设 CEL/DSL |
| C04 ED04 | Builder Skill、隔离独立验收域、精确制品报告和人工批准、部分能力依赖闭合；已确认 |
| C05 ED05/05A | 基础公平调度、有界预算、默认完整单元/经批准独立正向例外、事实+水位+lineage+事件+receipt 原子、撤权独立；性能后置 |
| C06 ED06 | 不可变已编译 npm 风格离线可验证制品、可信外置审批、个人实例、原子切换和安全恢复；签名优先企业现有机制，Ed25519 仅等价候选 |
| C07 ED07 | 反馈不写正式事实、保守影响分析、精确版本修订/发布、knowledge 纠偏、运行验证关闭；已确认 |
| C08 本文件 | 统一私有类型/权威、集合键逻辑及 codec 兼容、能力与实例投影区分、KnowledgeGuard 与授权/代次协调 |

不冻结局部函数名、物理模块、数据库、索引、队列/worker 算法、具体依赖版本、签名工具或数值预算；这些属于工程自主或有界实证。安全及共享契约的变化不得由 Codex 单方决定。

## 7. 实证分支与失败出口

| 不确定性 | 负责/判定 | 不通过 |
| --- | --- | --- |
| SIM03 实际基线、SDK 与 codec | #4 用户验收后，#9 对照实际代码、锁文件、回归及兼容 | 复用等价行为，不重写；重大冲突 ADR，#9 受影响范围 blocked |
| TS 与真实宿主隔离 | #9 TECH05，#10 GEN08，#11 PKG13，验证秘密/文件/网络/进程及取消；经企业信任政策接受的审查代码路径与真正不可信代码路径分开 | 无有效隔离禁止执行不可信代码；企业不接受信任模型则该接入 blocked；不得改用 CEL 或降低安全门 |
| 无文档接入、认证和浏览器桥 | #10 INS/GEN，获准正常操作，独立真值，真实模拟 HTTP；实际企业 FR12 另授权 | 已确认只读 API 或授权浏览器/手动证据；无可靠运行途径标 unsupported/unknown；不称自动审查已通过 |
| 独立 oracle | #10 独立验收者固定并封存，验证工具实际权限 | 无法隔离只能称开发验证，FR05 blind blocked |
| 离线制品/签名/升级 | #11 PKG，精确制品、离线依赖与信任、真实恢复 | 不可信或不兼容拒绝激活；无安全恢复停用；重大替代 ADR |
| 宿主 Agent/Context | #13 FR09/10 对应切片，真实能力及版本投影 | 能力缺失如实说明；不得伪造会话活动或突破权限 |
| 基础资源与可靠性 | #9/#14 TECH07/RT16/FR11，代表性负载及有界性 | 基础可用不满足先修正明显问题；规模/时效限制需确认，深度优化后置 |

工程验证未运行，非通过证据。以上分支明确已有设计范围与可阻塞切片；设计已确认，仍需按依赖、环境和授权逐项 Ready。关联 [验收矩阵](T02-ACCEPTANCE-MATRIX.md)、[图表索引](T02-DIAGRAM-INDEX.md)、[交接审查](T02-HANDOFF-REVIEW.md)。
