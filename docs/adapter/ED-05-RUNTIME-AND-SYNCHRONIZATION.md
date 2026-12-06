# ED-05 — Runtime 调度、同步事务与故障恢复详细设计

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Proposed，2026-12-06。ED04 方向已由用户确认（commit 90e09ba6af99ff18072429b5d1ccae96ca6f1f8c）；本轮 ED05 待确认。依据 [GOV-002](../DEVELOPMENT-GOVERNANCE.md) blob 3303b7003af350fcc8a65413cec8d93f43a7be38、[ADP-005](../ADAPTER-ARCHITECTURE.md)、[SEM-007A](../BUSINESS-SEMANTICS.md)、[ED01](ED-01-SDK-AND-MODULES.md) blob 649fc5701668491e1df3250a43fbb9407bedb9cf、[ED03B TS ADR](ED-03B-MAPPING-ENGINE-ADR.md)、[ED04](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md)、[CODEX-TASK-01](../CODEX-TASK-01.md)。推进 TD02–08；对应既有 #9/SIM04、#14/SIM08，衔接 #11–13。#4 原授权不变，T03 暂停。未验收实际 SIM03 交付，不能假定生产 SDK 已实现或重写其成果。

## 1. 基准与范围

SIM02 lifecycle.py blob df0a1a5531baa1b6d284f659f9bb158621e7a83c 的 Runtime.sync：BEGIN IMMEDIATE 内读取内存来源，校验连续全量审计、去重，单行 SQLite 保存 source cache/audit/events/snapshot；注入提交前失败回滚；撤权与普通事务同处理。复用原子提交及独立 oracle；不推广全量审计假设、事务内网络读取、全局同步失败、单行整体重写或事务失败时延迟撤权。rc.2 blob 943f53f97df6ddc1e965c9e77eeba790d4eeab0b 不改 schema。SIM03 #4 仍 open/Ready、无已确认验收证据；实施前比对真实实现、迁移和测试。

公开参考（2026-12-06 查阅）：[Microsoft Graph delta](https://learn.microsoft.com/en-us/graph/delta-query-overview) 分页 nextLink 与跨轮 deltaLink 分离、同步重置、延迟及资源差异；[GitHub REST best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api) 条件请求、Retry-After、限制并发；[GitHub errors](https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api) 403 可能是限流而非撤权；[SQLite WAL](https://www.sqlite.org/wal.html) / [isolation](https://sqlite.org/isolation.html) 快照及读写并发、单写者/长读导致 WAL 无法及时 checkpoint；借鉴行为，不要求采用 Graph 或强制 SQLite WAL，具体数据库复用生产栈。源增量不是完整历史；缓存快照隔离不是撤权栅栏；HTTP 304 仅证明该授权请求条件下的表示未变，不保证所有关联信息、权限或事件完整。

目标：本地/宿主能力内持续同步个人获准业务空间；按需采集、多 Adapter 公平调度、确定性规则、低资源、可恢复；无常规模型调用、无 UI 依赖、无每 Adapter 独立常驻进程要求。非目标：保证所有瞬时事件捕获、企业全量同步、通用分布式调度、业务写入、全历史重建、超前 T03 通知策略或 T04 Context 产品设计。第一代轮询为一等路径，事件为可选获准提示。

## 2. 职责及数据控制流

```mermaid
flowchart TB
 F["个人身份/责任/关注/必要依赖"] --> P["Acquisition Policy"]
 H["Perception 活动提示 / Agent 授权按需查询"] --> P
 K["Registry: 已批准能力/依赖/版本"] --> P
 A["Authorization Broker: 当前许可/epoch"] --> P
 P --> Q["Scheduler: due queue / coalesce / fairness / backoff"]
 Q --> B["Budget Governor: source + principal + host"]
 B --> C["Connector / ReadPort"]
 C <-->|"获准只读 API / 条件请求 / 增量"| SRC["业务来源"]
 SRC -.->|"可验证事件提示"| Q
 C --> ST["Run staging: 分页/游标/覆盖校验"]
 ST --> M["TS Mapping Kernel: 有界授权输入"]
 M --> V["可信 Validation / Resolution"]
 V --> T["Commit Coordinator: fences + CAS + idempotence"]
 A --> T
 K --> T
 T --> S["Canonical Store: 事实/证据/lineage/水位/事件"]
 S --> X["授权 Context / Snapshot / Delta"]
 A --> X
 Q --> D["运行状态 / 资源 / 诊断"]
 T --> D
 D --> P
 D -.->|"漂移/问题，ED07"| E["Feedback / Evolution"]
```

Policy 决定目标范围和时效诉求；Scheduler 决定何时执行；Governor 持有配额/并发/资源租约；Connector 只处理获准读取和协议；Mapper 纯转换；Commit Coordinator 独占事务、水位、权威、身份及事件提交；Context 只读当前获准版本。诊断不等于业务状态，不经模型自动修正规则。分区状态、调度队列、存储可同进程实现，不要求独立微服务。每个工作区由唯一可信提交协调器（或等价可证明的并发 fencing）管理；多个 UI/Agent 消费者不启动重复采集器。

## 3. 采集范围和调度契约

授权范围 A、采集范围 C、默认感知范围 P、按任务 Context 范围 X 分离；C/P/X 均不得越过 A，P/X 不必等同 C。L1 直接责任、L2 已核实影响、L3 手动关注、L4 按需获准发现；不是权限层级。用户取消关注、需求完成、角色变化不是源删除；L4 不默认全量采集。身份未核实禁止个人范围推断。源支持过滤/字段选择则下推；不支持时只允许已批准的有界列表+本地过滤，记录实际覆盖与成本。新范围新基线；缩小范围只从默认消费移除，按保留策略处理旧授权数据，不制造业务删除。低频发现新需求/重开/新部署入口必须保留；已完成不常驻高频。

```ts
type Trigger = 'due' | 'hint' | 'manual' | 'context' | 'recovery';
type SyncMode = 'baseline' | 'incremental' | 'lookup';
interface SyncIntent {
  instanceId: string; capabilityKey: string; scopeRef: string;
  trigger: Trigger; priorityHint: 'interactive'|'active'|'routine'|'discovery';
  requestedFreshnessMs?: number;
}
interface ReadUnitKey {
  authorizationPartition: string;
  sourceInstanceId: string; streamKey: string;
  capabilityKey: string; scopeKey: string;
  cursorContractVersion: string;
}
interface SyncPlan {
  unit: ReadUnitKey; mode: SyncMode;
  packageDigest: string; ruleBundleDigest: string;
  accessEpoch: string; generation: string;
  baseRevision: number; checkpointVersion: string;
  queryRef: string; budgetRef: string; deadline: string;
}
interface Runtime {
  request(intent: SyncIntent): Promise<Result<SyncTicket>>;
  cancel(ticketId: string): Promise<void>;
  status(unitRef: string): Promise<Result<SyncStatus>>;
}
```

私有逻辑类型，ED01 Connector/ReadRequest/ReadPage 保持，ED03B MappingKernel.execute 为异步受控执行；ED01 同步 map 签名仅表达纯转换，不强制同线程运行。ScopeRef、预算、授权、package 及 fences 由可信 Runtime 解析，消费者不能用 intent 直接指定认证、URL 或 priority 绕限。scopeKey 为规范化、已批准查询/字段/过滤及覆盖语义标识，源/主体/许可/能力/游标版本均绑定分区；同 scopeKey 若实际契约变更，必须失效或经验证迁移。取消单一 ticket 不取消仍有其他订阅者的共享运行；撤权或 generation 变更取消整个受影响运行。

调度算法（行为必须，内部数据结构自主）：
- 仅维护一个有界 due queue，每个 unit 最多一在途运行及一合并后续标记；同权限/版本/范围/目标一致的请求合并，重叠但不同范围只有证明覆盖等价才共享；hint storm 置 dirty 并合并，不每条提示发请求。队列溢出合并/延后并诊断，不丢掉必要重新基线标记。
- 优先级：交互/明确按需、正在执行的短暂活动、进行中需求例行同步、低频发现；优先级只是权重，不是永久抢占。按来源/授权分区采用加权公平或等价带 aging 的轮转，预留低频发现及其他来源机会；仅在可运行且有预算情况下保证有限服务机会。限流、断网或权限阻塞时不保证 deadline，报告实际迟滞，不无限排队。
- 每次 dispatch 同时取得 global、source/host、principal、operation 类预算及并发配额；按最严格已核实来源限制执行。可用 token bucket/并发 semaphore，配置和实测决定数字，不写死全局周期。重试也扣预算；排队及退避不占执行槽。单一源故障不耗尽其他源工作槽。预算收紧先降低非必要采集、减少页/并发、合并提示；不得宣称因降低频率仍满足原时效。
- 活跃部署从已观察 running 起提高该活动的获准查询频率，终态后回归低频发现；未知活动不凭空判定运行。休眠期间不补发所有过期轮询，唤醒重新核实授权，合并为一次恢复/增量或 baseline。
- 调度计时使用单调时钟；持久化 due/backoff 用可恢复墙钟及最大等待边界，时钟变更不生成业务时间。Retry-After/来源 reset 不允许被本地 jitter 缩短；用户刷新不能绕开限流。时效配置依据来源契约、当前业务及实测，记录目标、最大可接受迟滞、请求量与资源。无可用配额时目标可降级，不制造成功。

```mermaid
flowchart TD
 U["due / event hint / manual / Context / resume"] --> A{"当前许可、制品、能力依赖有效？"}
 A -->|否| X["阻断 / 诊断 / 不读取"]
 A -->|是| S["scope normalization / coalesce"]
 S --> Q["有界队列：优先级 + aging + 公平轮转"]
 Q --> B{"满足 source/principal/host/global budgets？"}
 B -->|否| W["延后 / Retry-After / 记录 lag"]
 W --> Q
 B -->|是| R["dispatch 独立 read unit"]
 R --> D{"结果"}
 D -->|成功/已验证未变| T["更新覆盖/时效；计算下次 due"]
 D -->|暂时故障| W
 D -->|游标失效| N["清除不兼容游标；排 baseline"]
 N --> Q
 D -->|撤权/契约漂移| X
 T --> Q
```

## 4. 同步方式、分页和提交单元

| 源能力 | 行为 | 禁止 |
| --- | --- | --- |
| 可靠原生增量/审计 | 按获准契约使用不透明 cursor；检查顺序/缺口/重复；终端水位与事实原子提交 | 将序列、时间戳或普通分页 token 猜成游标 |
| 已验证事件提示 | 验证来源、去重、有界 coalesce 后触发读取；断连按基线/增量恢复 | 提示直接改正式事实，假定每条通知可靠 |
| 条件读取 | ETag/Last-Modified 绑定精确请求/主体/scope/版本；304 且缓存仍授权及有效才更新对应验证时效 | 304 当全量同步或替代 ACL 检查 |
| 时间戳增量 | 仅已证明边界/排序/晚到契约；重叠窗口、稳定二级键、幂等和周期对账 | 用本地当前时间推进水位，假定无晚到 |
| 一致快照分页 | 读取全部页并确认一致 token/契约、终止、范围及数量约束 | 中途提交缺项删除、重复 token 无限读取 |
| 普通分页无一致性证明 | 已批准独立正向观测可局部 upsert；partial/unknown | 末页等同全量、缺项删除、推进全量水位 |
| lookup | 仅获准指定 ID/必要关联；单对象证据 | 把对象查询结果当集合覆盖 |

页 token 与跨轮 cursor 分离。源返回 next URL 时只由受控 ReadPort 校验 origin、路径、批准操作及范围后使用，token 保密；不能任意跟随外部链接、跨源或泄漏日志。默认每个逻辑 read unit 内暂存全部页，所有页有效且终端证明成立才提交；失败、取消、映射错误或不一致丢弃该 unit 的未提交数据。暂存内存/有界临时文件皆可，非公开数据，不跨授权共享；退出、崩溃及撤权清理，默认从已提交 checkpoint 重读，不恢复未经验证页。

局部提交是严格例外而非“页成功就提交”：必须由已批准的 capability/scope/记录独立性契约、ED04 报告和 #9 独立验收证明，可在不依赖遗漏记录/其他页/跨属性组/必要关联时提交正向事实；稳定身份、源版本或已核实排序、权限、权威、证据与 schema 均成立。只 upsert 已观测且独立的事实/关系组，不做负向结论、不提升完整覆盖、不推进父集合 cursor；若有来源明确支持独立 segment cursor，才以该 segment 独立 unit 原子提交自身水位。无版本/顺序保证时不得覆盖矛盾旧值，诊断并保持未知或既有可信值。依赖缺失或无法分割的候选组整体隔离。该例外是 ED03-A、ED04 §7 partial 基础需求能力的必要前置；未通过则不启用该能力。一个独立 deployment unit 失败不回滚已成功的 requirement unit，但跨单元依赖不足时不伪造聚合结论。

```mermaid
flowchart TD
 A["读取单元：精确 scope/epoch/generation"] --> B["有界分页 / 增量暂存"]
 B --> C{"终端、完整性及一致性证据"}
 C -->|完整可信| D["完整单元候选 + 有效水位"]
 C -->|不完整或失败| E{"已批准独立正向单元？"}
 E -->|否| X["丢弃未提交结果；诊断"]
 E -->|是| F["仅正向独立组<br/>partial；不推进父水位"]
 D --> G["映射/校验/权威协调"]
 F --> G
 G --> H{"授权与版本栅栏、引用及 CAS"}
 H -->|失败| X
 H -->|成功| I["原子提交对应单元"]
 I --> J["Context 消费已提交投影"]
```

删除/消失决策：明确源 tombstone 且其语义为业务删除、或获准完整权威范围对账且能证明缺失=删除，才 retire 对应源事实/绑定（不必删除其他来源仍有效的实体）；源只表示移出列表/范围则 evict，撤权 invalidate/授权投影重建，规则纠偏 correct/retract，未观察到/接口失败/分页不完整不删除。重叠 scope 保留按来源/授权/覆盖成员关系，不能因退出一个 scope 删除仍由另一有效范围或来源支持的对象。源 ID 重用/代次未知隔离，不以 revision 变成新对象。过期缓存按许可及保留策略清理与业务删除区分。

## 5. Checkpoint、事务、并发和恢复

私有 SyncCheckpoint：unitKey、checkpointVersion/CAS revision、source cursor（可空）、page/validator contract versions、lastSuccessfulReadAt、lastCompleteAt、lastObservedAt、coverage、lastCommitId、bundle digest、epoch/generation、etag（若支持）、failure/backoff refs。cursor、etag 及秘密引用只在授权私有存储；rc.2 Coverage.cursor 是可选字符串，仅在不会泄露秘密且有获准可公开安全表示时才输出，默认省略真实 token。临时失败只更新运行诊断/覆盖，不推进事实水位；partial 成功单独记录 positive observation 时间，不能刷新 complete 时间或未读取事实时效。lastSuccessfulReadAt 是读取成功，不等同数据新鲜；304 仅更新已验证表示时效，原 observedAt/业务 occurredAt 不改。

```ts
interface CommitProposal {
  unit: ReadUnitKey; runId: string; unitAttemptId: string;
  accessEpoch: string; generation: string;
  baseRevision: number; expectedCheckpointVersion: string;
  packageDigest: string; ruleBundleDigest: string;
  coverage: 'complete'|'partial'|'unknown';
  checkpointCandidate?: string;
  candidates: MappingOutput;
  cause: 'business'|'backfill'|'knowledge'|'operational'|'scope'|'migration';
}
interface CommitReceipt {
  commitId: string; revision: number;
  checkpointVersion: string;
}
interface CommitCoordinator {
  commit(proposal: CommitProposal): Promise<Result<CommitReceipt>>;
}
```

proposal 仅可信 Runtime 构建，规则函数无提交接口。提交 ID/幂等键由受信任协调器按稳定逻辑 attempt + unit + 基准/内容摘要记录；重试同一 attempt 先查已提交 receipt，内容不一致拒绝。source version 相同且规范化内容相同为重复观测；同版本异内容冲突（保留诊断，不能 LWW），乱序旧版本不得覆盖新版本。无可比较版本的源用已证明的读取一致性/串行观察契约；不能以本地接收时间伪造源顺序。事件去重用稳定来源事件身份（或经验证的前后源观测身份+语义事件键），不以 runId 或当前时间生成新事件。

并发：同 unit single-flight；重叠写事实/跨来源权威协调必须串行或 CAS 冲突后重新读取授权基准并重算；独立读取可并发。第一代默认每 workspace 短事务串行提交，读/映射在事务外；CAS 检查预期 checkpointVersion/base revision、有效 package/rule bundle、epoch、generation 及 read dependencies。无关 revision 变化可在证明依赖不变后重新协调，不能盲覆盖；冲突重试有界。正式事实、证据、关系、身份、Resolution、语义 lineage、checkpoint、commit receipt、事件登记和消费 delta 原子保存，若采用 outbox 也在同一事务；禁止提交后才写事件水位。广播仅提交成功后；广播失败按 revision/commitId 重新读取/补发，消费者去重。重启时重新核对授权，读取 durable receipt/checkpoint，未提交 attempt 重读，已提交不重复事件。DB busy/磁盘满/损坏不得重置为“空企业”；停止受影响写入、保留仍授权的可信读取或 fail closed、明确恢复路径。

```mermaid
sequenceDiagram
 participant Q as Scheduler
 participant A as Auth / Registry
 participant C as Connector
 participant M as TS Mapper
 participant T as Commit Coordinator
 participant S as Durable Store
 participant X as Context
 Q->>A: resolve scope, authorization, generation
 A-->>Q: fences and pinned assets
 Q->>S: read checkpoint and base revision
 loop approved bounded pages
 Q->>C: readPage
 C-->>Q: observations / tokens / coverage
 end
 Q->>M: bounded authorized input views
 M-->>Q: candidate results
 Q->>T: proposal + base / fences / attempt
 T->>A: validate current fences
 T->>S: short atomic transaction / CAS
 alt accepted
 S-->>T: durable receipt
 T-->>X: committed revision hint
 X->>S: authorized view (recheck epoch)
 else failed / stale / revoked
 S-->>T: rollback or reject
 T-->>Q: diagnostics / bounded retry
 end
 Note over S,X: restart uses receipt; never publish uncommitted facts
```

权限竞态：已知撤权必须先在独立可信授权栅栏同步失效受影响 partition，并使 workspace 对外 accessEpoch 更新/旧订阅失效；不等待长网络或普通数据库提交。提交与撤权 fence 要有明确线性化次序（短可信协调临界区或等价原子 compare）；如果提交先于撤权，撤权之后仍须立即停止旧事实消费；如果撤权先于提交，拒绝旧结果。不能仅在事务开始前检查一次。已生成但未返回的 Context 结果/订阅消息在发送边界重核授权，旧 snapshot/delta 不再复用；已送达外部内容不能保证召回。撤权持久化失败时持续 fail closed，重启在重新核实当前主体/许可前不开放旧缓存；不允许恢复旧授权快照。未知授权同样停止受影响消费；源短暂错误但授权独立仍有效才允许按策略显示 stale。来源实际撤权发现延迟取决于源能力/检查频率，不能承诺尚未知的撤权瞬时发现。scope 缩小不是撤权；真实许可变化才提升授权 epoch。workspace rc.2 accessEpoch 为字符串，对外投影必须同 epoch 连续；内部 partition 栅栏可更细，不能将不同 epoch delta 拼接。generation 为运行制品/配置栅栏，升级及回滚不恢复撤权。

## 6. 状态、错误及可观测性

```mermaid
stateDiagram-v2
 [*] --> Queued
 Queued --> Checking
 Checking --> Reading: authorized and budgets acquired
 Checking --> Deferred: throttled or no slot
 Deferred --> Queued: due
 Checking --> Blocked: denied or unsupported
 Reading --> Reading: valid next page
 Reading --> Mapping: verified complete or independent positive unit
 Reading --> RetryWait: retryable failure
 Reading --> Rebaseline: cursor invalid
 Reading --> Failed: inconsistent or incomplete without safe unit
 Mapping --> Validating
 Mapping --> Failed: invalid or budget exceeded
 Validating --> Committing
 Validating --> Failed: invalid group
 Committing --> Committed
 Committing --> RetryWait: CAS or transient store failure
 RetryWait --> Queued: bounded retry
 Rebaseline --> Queued: fresh baseline
 Queued --> Cancelled
 Checking --> Cancelled
 Deferred --> Cancelled
 Reading --> Cancelled
 Mapping --> Cancelled
 Validating --> Cancelled
 RetryWait --> Cancelled
 Rebaseline --> Cancelled
 Committing --> Cancelled: fence rejection before commit
 Committed --> [*]
 Failed --> [*]
 Blocked --> [*]
 Cancelled --> [*]
```

| 错误/条件 | 当前行为 | 恢复 |
| --- | --- | --- |
| 401 / 会话失效 | 标记 unauthenticated/授权未知，阻断受影响读取与消费 | 正常重新认证、核实主体/许可，按版本决定基线 |
| 403 | 按已核实源错误 envelope 区分权限拒绝、限流或未知；不凭状态码猜 | 权限拒绝走撤权 fence；限流遵守等待；未知 fail closed |
| 429 / quota | rate-limited，释放槽位；遵守 Retry-After/reset | 指数退避带 jitter 且有上限/次数，不能早于服务端期限 |
| 503 / timeout / 断网 | transient；当前授权独立有效才可 stale | 有界重试，断网/休眠后合并恢复 |
| cursor invalid / gap | 废弃失效 cursor，保留获准历史 | 重新基线或已验证恢复，缺失历史不伪造 |
| schema/semantic drift | 隔离受影响组，诊断/反馈 | 经 ED07 修订验证发布；未知状态不误完成 |
| malformed page / repeated token | 停止 unit，不推水位/删数据 | 新基线或明确源契约修复 |
| 资源超限 / 死循环 | 受控执行器终止，拒绝迟到结果 | 隔离、降载、必要人工确认 |
| DB busy/磁盘满/损坏 | 不推进水位；无可靠提交则停止写入 | 有界重试/释放受控空间/恢复已核实备份及授权 |
| 用户取消 / disable / upgrade | 取消受影响运行，旧 generation 失效 | 新批准版本重新检查；提交后取消不撤销真实历史 |

SyncStatus 私有字段分离：runState、platform/access/implementation/health/coverage（映射 rc.2 枚举）、lastAttemptAt、lastSuccessfulReadAt、lastCompleteAt、lastObservedAt、targetFreshness/actualLag、nextDueAt、retryAfter、failureCode、diagnosticRef、budgetUsage。Capability.health ready/stale/error/unknown 不代表业务完成；Coverage.state complete/partial/error/forbidden/unknown；FactQuality freshness 与 availability/access 各自独立。授权未知不得通过 stale 暴露旧数据；部分结果不可刷新未验证事实。日志仅保存批准脱敏标识和计数，不能暴露完整请求、游标、凭据、私密字段；授权隔离覆盖诊断及计数。来源/授权/能力/规则版本的指标可本地观察，首代不要求独立遥测平台。

## 7. 事件、Delta 与实际感知边界

遵守现有 rc.2 Delta.cause=business/backfill/knowledge/operational/scope/migration，mutations reason=upsert/retire/retract/evict/correct/backfill/invalidate；不新造枚举。首次基线、扩大范围、失效游标恢复是 backfill/scope/operational 的适当语义，不自动制造实时创建或完成；原生历史若有可验证事件按 backfill 登记。实际来源状态/排期变化且前后证据可靠才能产生业务事件；snapshot-diff occurredAt 用可靠时间区间/unknown，不将 observedAt 当精确发生时刻。缺历史只表达当前观察与覆盖限制。规则修正 cause=knowledge，不造业务事件；授权变化/范围退出为 scope 或 operational 的失效/驱逐，不是业务删除。混合原因的投影变化按可解释独立提交分隔，无法拆分时保守标 operational 并禁止由整体 cause 推导业务事件；实际事件单独证据验证。T03 再确定业务事件语义及通知策略，本轮只限定可安全提交边界。

Context 消费 Snapshot/Delta 必须校验 protocolVersion、workspaceId、accessEpoch、baseRevision、revision/commitId、引用及授权；重复 commit 忽略，revision 缺口/epoch 切换/过期基线请求当前获准 Snapshot，不能拼接旧版本。无可靠持久 delta 能力时允许退回已验证 Snapshot 路径，不声称支持可靠增量订阅。运行状态变化不直接映射业务风险/通知。Perception 只提供活动优先级提示、不能直接调度无预算请求；Runtime 不需要 UI 在线。

## 8. 合成贯穿样例与独立预期（公开，不是盲测）

A 企业 U1008：REQ-031 等待代码审核，提测计划 12-15；需求来源与 Jenkins 模拟部署来源分离。以下虚拟时序用于验证行为，不是默认轮询间隔。

| 步骤 | 源/控制输入 | 预期事实、水位、调度与权限 |
| --- | --- | --- |
| t0 | 已授权需求基线 c0；两个来源独立 | REQ-031 未完成，原计划 unknown；首次不伪造实时事件 |
| t1 | 部署观察 running；用户打开需求 | 活动优先级提升，合并手动刷新和 due；其他发现仍有服务机会 |
| t2 | 部署 success；需求分页第二页 503 | 部署独立单元提交，需求 c0 不变；正式需求仍未完成；有效授权下显示需求 stale |
| t3 | 需求源改期 12-20，可靠增量 c1 | 原子提交当前计划及 c1；若真实前后证据成立登记改期一次 |
| t4 | commit 响应丢失、重启重试 | durable receipt/事件键去重，c1 与改期不重复 |
| t5 | 部署源 429/Retry-After；B 企业正常 | 遵守退避，不阻塞 B，低频发现仍运行 |
| t6 | A 源撤权，在途 c2 返回；U2002 同制品 | 旧 epoch 不提交、不消费，U2002 不受影响且不得获得 A 数据 |
| t7 | A 正常重认证并批准新 scope，旧 cursor 失效 | 新授权 epoch/scope baseline，旧游标不跨用；不把未观察历史当实时事件 |
| t8 | 用户取消关注 REQ-031、随后重新发现重开 | 默认视图退出而非业务删除；重新获准观察建立基线，真实重开仅有证据才登记 |

第二种无一致性 token 的 ED02 分页：正常两页读到末尾仍 coverage=partial/unknown；若且仅若 §4 独立正向契约通过，提交可核实 REQ-031 记录而不推断全量、删除其他对象或推进父水位。若第二页失败、该记录依赖跨页子任务集合，不生成聚合。与 ED03-A 的公开 Snapshot 预期兼容。短暂部署在两个轮询之间开始且结束、无历史接口时必须承认不可恢复，不能伪造运行活动时间线。

## 9. 资源边界与工程实证

配置维度：global/source/principal concurrency、每操作及周期请求预算、最大队列/页/记录/字节、单请求超时/单 unit deadline、映射输入输出/CPU/内存预算、retry 次数及累计时间、缓存及暂存/日志/事件保留、每源 freshness target。首代采用保守、可配置的基础上限，具体值由 #9 在真实栈及代表性负载下记录、#14 复验，来源许可/限流为硬上限；不追求最优频率、吞吐、延迟或资源占用，不将未核实值称为正式性能指标。普通同步模型调用次数=0；UI 关闭测试；不要求系统始终在线，宿主进程退出/休眠时报告覆盖中断。可用独立 worker 提供故障/执行时间控制，但 Node worker_threads 不是任意代码安全隔离；沿 ED03B/ED04。SQLite 若为实际栈，测短事务、长读、WAL/磁盘上限、崩溃恢复；不得将单行参考库作为生产性能证明。

验收负载至少包含单源基线、多企业多账号多能力、突发提示/手动刷新、持续运行/长休眠、限流及单源失败、持续增量与大量关系、超预算和磁盘压力；可复现 seed、输入规模及到达速率、真实 Windows/Node/宿主/硬件/网络条件、P50/P95/最大延迟、队列等待、请求/字节、CPU、RSS、磁盘/WAL/GC、事件去重、取消延迟、模型调用、覆盖及授权断言。先记录正常基准和限流限制，以目标首代代表性负载进行基础可用性与有界性复验（FR-11 不变）；详细分位数、极限吞吐、最优调度和长期资源调优作为后续迭代，非首代智能生成、核心闭环或理论退出的阻塞条件。若资源不足降低并发/采集范围或目标时效并明确限制，不能通过遗漏数据宣称高性能。

## 10. 独立验收 RT-01–16

沿用 SDK/INS/MAP/TECH/GEN 及 FR02/03/04/08/09/11，不新建任务；可信测试方固定虚拟时钟、真实本地 HTTP、独立 oracle、故障注入与实际存储重启。测试输入不得从被测 Mapper 生成期望。未执行。

| ID | 输入/动作 | 独立预期及失败判据 |
| --- | --- | --- |
| RT-01 | 同 unit 多个 due/hint/manual 请求 | 合并，单在途/有界队列；预算内读取；取消单 ticket 不误取消其他请求 |
| RT-02 | 多来源活跃任务+低频发现、资源饱和 | 可运行低优先级获服务机会；源/主体/全局预算不超；实际 lag 明确 |
| RT-03 | 可靠分页终端 c1、重复 token、第二页失败或不一致 | 仅成功完整单元推进 c1；失败不删/不推进 |
| RT-04 | 普通分页及独立正向组、有跨页依赖组 | 仅已批准正向组提交，partial，父 cursor 不变；不完整聚合失败 |
| RT-05 | 原生增量重复/乱序/gap、游标过期；时间戳相同/晚到 | 按来源契约去重/重叠/重基线；无假全量或历史事件 |
| RT-06 | 304、无缓存或 scope/epoch 已变化 | 仅匹配授权缓存时接受未变；否则重读/阻断 |
| RT-07 | 两 scope 重叠、缩小范围及真实 tombstone | 保留其他有效支持；scope evict 非删除；明确业务删除按权威处理 |
| RT-08 | 同时提交两个共享事实；CAS 失败、同版本异内容 | 无丢失更新/旧值覆盖；冲突诊断和有界重算 |
| RT-09 | 提交前崩溃、提交后响应丢失/重启/广播失败 | 事实/证据/lineage/水位/事件/receipt 原子，事件无重复；消费可补发 |
| RT-10 | 撤权与提交/Context 响应/订阅并发，持久化失败及重启 | 已知撤权即阻断；旧 fence 不提交/不发送；重启重新授权；无跨账号泄漏 |
| RT-11 | 401、权限403、限流403/429、503、timeout | 分类正确；Retry-After 不提前；未知授权 fail closed；故障非空数据 |
| RT-12 | 睡眠/断网及恢复、瞬时部署无历史 | 合并过期 due、重核权限及恢复；不伪造未捕获活动 |
| RT-13 | schema drift、unknown state、规则修订和业务改期 | 保留未知/诊断，知识修订非业务事件；改期证据正确 |
| RT-14 | 不同 workspace/epoch、重复 delta/revision gap | 严格授权投影及去重；缺口重取当前 Snapshot |
| RT-15 | 映射超时/内存/队列/磁盘满，另一个源正常 | 有界终止/隔离，无虚假成功/删除；其他源可用且无越权 |
| RT-16 | 代表性多源持续负载，UI 关闭，激活/结束活动 | 基础可用、资源有界、符合来源限流、可复现实测及资源/lag/请求预算、零常规模型调用；实际宿主常驻能力单列；极限负载及细粒度调优后置 |

证据要求：前置授权及模拟源/runner/oracle 版本、执行命令/环境/commit、实际请求及队列/预算日志（脱敏）、覆盖/事实/证据/lineage/水位/epoch/commitId 前后、故障点、实际与禁止输出断言、通过失败跳过、FR 映射。#9 复用 #4 成果优先验证 RT01–14 的适用最小异构及同步行为；#14 整合 RT01–16 多 Adapter、长时/压力与恢复，不重复重造 Runtime。真实企业/宿主验证另行授权，不以模拟代替 FR12。

## 11. 决策与 T-DoD

待确认设计：① 统一调度与多级预算、活动优先及公平性；② scope/授权/能力/版本隔离与独立 read unit；③ 默认完整单元提交、仅经验证独立正向提交例外；④ 原子事实+水位+lineage+事件+receipt，短事务和 CAS；⑤ 独立撤权栅栏、重启 fail closed；⑥ 时效/诊断/业务事件分离及不伪造历史。局部队列算法、物理表、worker 数、阈值、锁实现由 Codex 按已确认边界及实证决定。实际 SIM03 交付未核实；#9 前置验收，#14 实测，ED06 制品/升级 generation 和权限隔离，ED07 纠偏，T03 后续业务事件细化。缺可靠隔离/一致性则阻断受影响能力，不降低验收。

TD01 Open（范围已有，终审）；TD02 Open（§2/3 调度与控制图）；TD03 Open（§3/5/6 私有契约、rc.2 不变）；TD04 Open（§4–7 时序、状态、异常、权限与事务）；TD05 Open（§1/8 对照、样例和反例）；TD06 Open（§9/10 可执行验收设计未执行）；TD07 Open（本节决策/依赖/实证）；TD08 Open（本文件、图、索引与 #9/#14，整体独立交接未完成）。五张 Mermaid 图源已归档，未实际渲染；不宣称 Theory Complete、Task Ready 或工程通过。

## 12. ED-05A — 首代性能优先级调整（Accepted，2026-12-06）

用户明确要求性能优化后续迭代、降低建设优先级，只需避免明显不合理的运行成本。首代优先保证业务准确性、智能适配、权限、事务一致性、恢复及业务感知闭环。性能建设分为：

- 必须保留：有界队列、分页/输入输出/请求/缓存/日志资源限制、超时与取消、来源限流、基本公平性及单源故障隔离、代表性多 Adapter 负载下可复现的资源及可用性检查。安全及正确性验收（含 RT01–15、TECH05 的适用项）不因性能降级而削弱；FR-11 目标负载可复现压力测试不取消。常规同步零模型调用。严重资源膨胀、宿主明显失去响应、无限循环/重试、长期饥饿或不可恢复失败仍为失败，不能用“优化后置”掩盖。
- 初代简单实现：优先固定或少量可配置轮询等级、基本优先级/公平轮转、请求合并、低并发及保守配额；已有源增量/条件读优先复用。保留 ED05 的策略/调度/预算接口，不要求复杂自适应算法、动态权重最优化或多级缓存体系。调度行为契约（权限、预算、基本服务机会、数据时效明确）仍成立。
- 后续优化：更精细的自适应频率、资源画像、CPU/RSS/GC/网络/磁盘微优化、极限并发与长时规模优化，以真实使用数据触发；不为建立漂亮性能数字阻塞核心工程或 T-DoD。未运行测试不能宣称 FR11 通过。

工程验收：#9 记录实际宿主/负载下基础指标及初始可配置上限；#14 以首代代表性目标负载执行原可靠性与资源有界测试，报告命令、环境、负载、限额、资源、响应/积压、错误及恢复结果。TECH07 与 RT16 的基础部分必须有证据，深度调优不作为额外硬门槛。具体性能目标由实测后确定，不预设统一毫秒/MB/并发数字；若基础可用性不满足，先修正明显问题，必要时明确缩小支持负载并由用户确认，不能宣称未验证规模可用。

此决策仅确认性能优先级及后置优化边界，不视作 ED05 其余候选契约已全部确认，不改变 #4 授权、#9–14 proposed 状态、Core rc.2、原 FR 或 T03 暂停。局部优化由 Codex 自主择机处理，不新增独立性能专项或任务。


### 归档配图

[动态采集频率示意（SVG）](ED-05-acquisition-frequency.svg) 保留前序对话的 REQ-031 部署/需求采集两条频率线，仅为相对示意；不改变 ED05A 的性能优先级。授权竞态及其他细节见 [T02 图表索引](T02-DIAGRAM-INDEX.md) §13。
