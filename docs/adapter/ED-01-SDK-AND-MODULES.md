# ED-01 — Adapter SDK 与工程模块详细设计

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Proposed，2026-12-06。适用 #9 / SIM04，亦为 #10–14 的依赖设计；不是当前 #4 的新增授权。上位约束：[GOV-002](../DEVELOPMENT-GOVERNANCE.md)、[ADP-001–007](../ADAPTER-ARCHITECTURE.md)、[SEM](../BUSINESS-SEMANTICS.md)、[Context](../BUSINESS-CONTEXT.md)。本轮主要贡献 TD-02/03/04，附 TD-05/06 样例和测试设计；不宣称 T02 Theory Complete。下列 TypeScript 风格签名表达语言无关的边界契约，不是已存在代码，不强制最终语言、物理目录或进程划分。

## 1. 基准及复用审计

| 资产 | blob SHA / 依据 | 复用及限制 |
| --- | --- | --- |
| SIM02 sdk.py | 47362e2c0e31c8903689398eae435e5832e0078c | Adapter.collect / make、规则批准及 SourceRef/EntityRef 辅助；采集、缓存、映射、协调耦合，非正式 SDK，不移植其固定平台判断 |
| SIM02 lifecycle.py | df0a1a5531baa1b6d284f659f9bb158621e7a83c | Runtime.sync SQLite 原子检查点、去重、连续审计校验；同步时直接调用内存源且事务覆盖读取，连续全量日志特例不推广；撤权需独立于提交 |
| rc.2 protocol.json | 943f53f97df6ddc1e965c9e77eeba790d4eeab0b | Manifest/Capability/Coverage/SourceRef/EntityRef/Assertion/Evidence/Resolution/Snapshot/Delta；保持 schema 不变 |
| CODEX-TASK-01 | 1ad0a32e5bb2289c47c11c24eb389fd268812c1c | HTTP 采集、真实分页、授权 Context 及故障边界；交付后先比对接口再适配，不重做 |
| GOV-002 | 3303b7003af350fcc8a65413cec8d93f43a7be38 | 退出及图资产规则 |

本次已读实际 Python 参考源码及 schema；默认分支根 package.json 查询 404，不能推断所有分支或 Codex 本地没有正式工程。尚无已核实 SIM03 交付 SHA/接口证据，#9 实施前复核其实际交付与迁移 ADR。本轮只做静态设计，未运行测试。公开对照（2026-12-06）：[Airbyte declarative streams](https://docs.airbyte.com/platform/connector-development/config-based/understanding-the-yaml-file/reference/DeclarativeStream) 分离读取器及分页组件；[Singer Tap](https://sdk.meltano.com/en/latest/classes/singer_sdk.Tap.html)、[stream maps](https://sdk.meltano.com/en/latest/stream_maps.html)、[stream state](https://sdk.meltano.com/en/v0.54.8/implementation/state.html) 区分配置、读取、映射、状态；[Backstage entity lifecycle](https://backstage.io/docs/features/software-catalog/life-of-an-entity/) 区分来源注入、处理及消费。借鉴职责而非引入依赖；数据集成的记录流不保证业务语义/权威，也不等同事务提交；资产目录不代表个人授权或需求生命周期。

## 2. 模块及依赖约束

```mermaid
flowchart TB
  subgraph DEV["认知与开发 · 不参与常规同步"]
    INS["Inspector"] --> PROFILE["Platform Profile / Evidence"]
    PROFILE --> BUILDER["Builder / Evolution"]
    BUILDER --> CAND["企业候选工程<br/>连接实现、规则、描述契约"]
    CAND --> VALID["独立 Validator / 人工批准"]
    VALID --> ART["不可变获准 Adapter 制品"]
  end
  subgraph CONTROL["受信任控制平面"]
    REG["Registry / Instance Manager"]
    AUTH["Authorization / Credential Broker"]
    PLAN["Acquisition Policy"]
  end
  ART --> REG
  REG --> RUN["Runtime · 调度/事务协调"]
  AUTH --> RUN
  PLAN --> RUN
  subgraph PLUGIN["获准 Adapter · SDK 契约"]
    CON["Connector · 原始协议/分页"]
    MAP["Mapper · 确定性语义转换"]
    DEF["Capability declarations / descriptor references"]
  end
  RUN --> CON
  CON -->|"原始观测页"| RUN
  RUN --> MAP
  MAP -->|"候选事实 / 关系 / 证据"| RUN
  DEF --> REG
  CON -->|"获准的只读请求"| PORT["Runtime 提供的受控传输 Port"]
  AUTH --> PORT
  PORT --> SRC["原业务系统"]
  RUN --> VAL["受信任验证 / 权威协调"]
  VAL --> STORE["Canonical Store<br/>事实、证据、检查点原子提交"]
  STORE --> CTX["授权 Business Context"]
  CTX --> UI["Workbench / Agent"]
  RUN -.->|"诊断/脱敏反馈"| BUILDER
  UI -.->|"授权反馈"| BUILDER
```

上图为控制/数据交互；编译依赖单独规定：Protocol 独立；SDK 只引用 Protocol 与纯契约；公共 Connector、企业 Adapter 依赖 SDK，不依赖 Runtime/Store/UI 内部实现；Runtime 依赖 SDK 与 Store 契约并装载获准实现；Context 只通过授权 Store/Registry 读端口；Builder 使用 SDK 模板及验证器，不成为 Runtime 的依赖；公共资产不引用企业规则。Control 可与 Runtime 同进程，不新增服务。对外 Adapter SDK 不暴露事务句柄、全量 Store、消费者缓存或凭据存储。Connector 和 Mapper 可以打包同一制品，但边界必须可单独测试。Mapper 不能发网络请求、读系统时钟/随机数、查询其他用户或调用模型；所需证据及时间由 Runtime 显式提供。审批及权威政策由受信任边界执行，插件不能用自身声明批准自身。

| 模块 | 输入 | 输出 / 所有权 |
| --- | --- | --- |
| Registry | 获准制品、配置、依赖锁、语义版本 | 已解析且不可变的有效执行版本、能力声明；不授予源权限 |
| Authorization/Broker | 当前个人认证、来源、允许范围、epoch | 有界授权句柄；秘密不写入制品、日志、映射输入；已知撤权使句柄失效 |
| Acquisition Policy | 已验证身份/责任、关注、覆盖、源能力及预算 | 每次采集计划的查询范围和优先级；不越权，不将过滤当删除 |
| Connector | 已批准操作、运行上下文、分页/增量令牌 | 原始观测、证据定位、源分页/覆盖声明；无业务结论，无提交权 |
| Mapper | 原始观测、已批准规则、确定性时间/引用辅助 | 标准候选对象/断言/关系及证据、诊断；无 Store 写权限 |
| Runtime/Validator/Resolution | 采集计划、页、映射输出、已批准权威规则 | 验证、协调、提交、恢复、诊断；持有水位/事务及事件生成边界 |
| Context | 当前授权、标准事实与匹配语义 | 授权投影；不通过插件直接读源、不读取原始检查点 |

## 3. 身份、配置、执行边界

- packageId/version 标识不可变制品；installationId 标识安装；instanceId 标识一次配置；sourceInstanceId 标识实际来源（不随账号、URL 别名、制品升级改变，需核实实际来源）。一个来源可有多配置实例；实例与来源不等价。
- authorizationPartition 是受信任 Runtime 生成的隔离键：本地 workspace/授权主体/来源/获准范围；accessEpoch 是可撤销授权版本，不是业务身份；generation 是有效执行版本的栅栏。任何请求/提交/缓存/订阅均验证授权。scopeKey 是规范化获准查询范围的稳定标识，包含过滤条件、必要字段及流类型；scopeKey 变化建立基线，旧游标不得复用。检查点至少按 workspace、principal、sourceInstanceId、capability/stream、scopeKey、契约/游标兼容版本分区，并携带 epoch/generation 以阻断旧任务；共享制品不共享数据。
- 个人配置仅保存 instanceId、sourceInstanceId、packageRef、非秘密来源配置、credentialRef、scope preferences；credentialRef 不是 token，运行时由 Broker 解析。授权主体从核实的源账号绑定取得，禁止从制品/响应任意字段自我指定。源账号未知时不推断跨平台身份。具体配置 schema 在 ED06 定稿。
- capability declaration 是已批准制品声明的能力及依赖，不等同实际可用。第一代最小逻辑能力标识可用 requirements.read、tasks.read、identity.read、deployments.read 等，最终 key 按已批准 registry，非 rc.2 新枚举。每项声明操作/stream、必要依赖、支持采集模式、查询范围能力、游标兼容版本；Runtime 合成 rc.2 Capability 的 platform/access/implementation/health/coverage。不能由 Connector 自己返回 ready 即视为批准。依赖图无循环；依赖仅在同一授权范围内满足时允许启用。部分实现独立启用，但缺失身份/授权/完整性基础能力须隔离受影响范围。

## 4. SDK 逻辑契约（ED01 提案）

以下签名描述最小边界，类型名可由实际生产工程调整。Canonical 类型直接复用 rc.2，不在 SDK 重新定义不同含义的协议；本节私有运行类型不直接作为 Snapshot/Delta 序列化。

```ts
type ScopeKey = string;
type Cursor = string; // opaque, never inferred or advanced by mapper
type Mode = 'baseline' | 'incremental' | 'lookup';
type FailureCode = 'unauthenticated' | 'forbidden' | 'rate-limited'
  | 'transient' | 'cursor-invalid' | 'contract-drift'
  | 'inconsistent-page' | 'invalid-data' | 'cancelled' | 'unsupported';
type Failure = { code: FailureCode; retryAfterMs?: number; diagnosticRef?: string };
type Result<T> = { ok: true; value: T } | { ok: false; error: Failure };
interface RunContext {
  runId: string; instanceId: string; sourceInstanceId: string;
  authorizationPartition: string; accessEpoch: string; generation: string;
  scopeKey: ScopeKey; observedAt: string; // Runtime supplied clock
  signal: AbortSignal; // or equivalent cancel/deadline primitive
}
interface CapabilityDeclaration {
  key: string; streamKey: string; dependsOn: readonly string[];
  modes: readonly Mode[]; cursorContractVersion: string;
  operationKeys: readonly string[]; scopeContractRef: string;
}
interface ReadRequest {
  capabilityKey: string; mode: Mode;
  query: Readonly<Record<string, unknown>>; // validated scope contract
  checkpoint?: Cursor; pageToken?: string;
}
interface ReadPort {
  read(operationKey: string, params: Readonly<Record<string, unknown>>,
       signal: AbortSignal): Promise<Result<unknown>>;
}
interface RawObservation {
  source: SourceRef; // Runtime binds and validates sourceInstanceId
  record: unknown; evidenceLocator?: string;
}
interface ReadPage {
  observations: readonly RawObservation[];
  nextPageToken?: string; // present only if next page exists
  snapshotToken?: string; // when source guarantees consistency
  coverage: 'complete' | 'partial' | 'unknown';
  candidateCheckpoint?: Cursor; // final page only, if supported
}
interface Connector {
  check(ctx: RunContext, port: ReadPort): Promise<Result<ConnectionReport>>;
  readPage(ctx: RunContext, req: ReadRequest,
           port: ReadPort): Promise<Result<ReadPage>>;
}
interface MappingInput {
  observations: readonly RawObservation[];
  observedAt: string; ruleSetRef: string; semanticVersionRef: string;
  // Pure identity/lookup snapshot if required, already authorized and scoped.
  // No callback to Store or live sources.
  identityView: Readonly<IdentityView>;
}
interface MappingOutput {
  entities: readonly EntityCandidate[];
  assertions: readonly AssertionCandidate[];
  relations: readonly RelationCandidate[];
  bindings: readonly IdentityBindingCandidate[];
  evidence: readonly EvidenceCandidate[];
  diagnostics: readonly Diagnostic[];
}
interface Mapper {
  map(input: Readonly<MappingInput>): Result<MappingOutput>;
}
interface AdapterDefinition {
  manifest: Manifest; // rc.2 manifest
  capabilities: readonly CapabilityDeclaration[];
  createConnector(config: Readonly<NonSecretConfig>): Connector;
  createMapper(approvedRuleSetRef: string): Mapper;
}
```

ConnectionReport：源连接可用性、经核实的主体引用（或未知）、支持的只读能力及诊断引用；不是授权批准。IdentityView：当前获准的稳定引用、已经核实的身份绑定及必要关联快照；禁止包含其他账号数据。Candidate 类型为 rc.2 对应记录的待验证形式及必要规则证据：候选引用必须可解析/校验，最终由 Runtime 受信任协调生成或确认稳定 ID、authority、Resolution、事件、Coverage、Capability、Snapshot/Delta。不得直接提交候选；不得由 Mapper 声明业务发生时间、权限或删除而跳过审核；映射规则对时间/状态含义按 ED03。源原生审计事件可作为带证据 RawObservation 输入，受信任层按照后续 ED05 及待 T03 确认的事件契约生成/提交 Event。Adapter 不需要输出整个 Snapshot；同一标准实体可来自多个来源，协调在 Runtime/Store。SourceRef/EntityRef/Assertion/Evidence 最终严格符合 rc.2。非秘密配置、报告及候选私有结构的完整字段在 ED02/03/06 细化；本轮不修改 schema。

读端口约束：operationKey 必须在批准 Profile 中登记，参数按 schema 和 scope 校验，目标源、路径及认证方式由受信任端口绑定；不接受插件任意 URL 或凭据，自身请求不可越过获准来源/读操作。Runtime 承担超时、总预算、限流、取消、脱敏；Connector 负责协议响应提取、令牌及源特定异常映射。使用真实浏览器会话的获准读路径可在同一逻辑端口背后适配，ED02 决定工具；不因提供端口就宣称具备任意生成代码隔离。第一代受审代码/依赖才允许执行；若任意进程网络/文件访问无法约束，禁止运行未信任代码，ED06 实证隔离。不需为每个来源实现 check/discover/read 以外通用复杂生命周期：Inspector/Builder 是开发流程，不是 runtime 接口；能力发现来自获准 Profile 与 check，普通同步不调用模型。

## 5. 一次同步的时序与状态

```mermaid
sequenceDiagram
  participant P as Acquisition Policy
  participant R as Runtime
  participant G as Registry / Auth
  participant C as Connector
  participant T as ReadPort / source
  participant M as Mapper
  participant S as Store / Resolution
  participant X as Context
  P->>R: sync(instance, capability, scope, mode)
  R->>G: resolve approved package, current authorization and scope
  G-->>R: version + epoch + generation or deny
  R->>S: read authorized checkpoint
  loop bounded pages
    R->>C: readPage(ctx, request, port)
    C->>T: approved read(operation, params)
    T-->>C: source response or error
    C-->>R: raw observations + page/coverage metadata
    R->>R: validate page, stage within run partition
  end
  alt complete valid read unit
    R->>M: staged observations + approved rules + fixed clock
    M-->>R: candidate facts / relations / evidence or error
    R->>S: validate / resolve / compare epoch, generation and base
    S->>S: atomic facts + evidence + checkpoint + event registration
    S-->>R: commit revision
    X->>S: authorized read / subscription
    S-->>X: committed projection
  else failed / partial / revoked / cancelled
    R->>R: discard uncommitted unit; diagnostics or retry
    Note over R,S: no cursor advancement; no absence-based deletion
  end
```

```mermaid
stateDiagram-v2
  [*] --> Queued
  Queued --> Checking
  Checking --> Reading: valid authorization and compatible version
  Checking --> Blocked: denied or unsupported
  Reading --> Reading: valid next page
  Reading --> Mapping: terminal validated read unit
  Reading --> RetryWait: transient or rate-limit
  Reading --> Rebaseline: invalid cursor
  Reading --> Failed: partial/error/drift/inconsistent page
  Mapping --> Validating: candidate
  Mapping --> Failed: invalid mapping
  Validating --> Committing: validated and fences match
  Validating --> Failed: contract/authority conflict cannot safely commit
  Committing --> Committed: atomic transaction succeeds
  Committing --> RetryWait: recoverable transaction failure
  RetryWait --> Checking: bounded retry / fresh authorization
  Rebaseline --> Checking: new approved baseline
  Reading --> Cancelled: cancellation or revoked epoch
  Mapping --> Cancelled: cancellation or revoked epoch
  Validating --> Cancelled: cancellation or revoked epoch
  Committing --> Cancelled: fence rejects stale run before commit
  Committed --> [*]
  Failed --> [*]
  Blocked --> [*]
  Cancelled --> [*]
```

行为规定：
1. 调度去重按授权分区/采集单位；查询范围重叠且会更新同一事实的任务不得并行无协调提交，Runtime 按 scope/来源冲突串行或 CAS 后重读协调；无全局持久并发要求。
2. readPage 的 nextPageToken 为页内令牌，checkpoint 为跨运行增量水位，禁止混用；令牌重复、源快照标识矛盾、无法证明完整或达到预算上限则不据缺项删除。complete 仅适用于终端读单元及已核实完整范围。无一致性保证的源即使读到末页也不能当权威完整快照；如完整性未知，可依据经过验证的独立正向观测规则非破坏性更新，不能提升覆盖或推进未获证明的水位；本轮默认整单元暂存失败即不提交事实，ED05 定义独立单元及局部提交例外。
3. 网络读取、映射在持久化事务外；提交前对标准引用、证据、授权、规则版本、来源权威、基线版本、epoch/generation 检查；事务原子保存事实、有效水位、证据及事件登记。重复同版本同内容幂等，同版本异内容隔离诊断，不猜测覆盖。仅 commit 成功后消费者可见；失败不推进 checkpoint；已提交后响应丢失由 commit identity/检查点确定，不能重复事件。
4. 已知撤权由独立授权栅栏立即阻断新读取/消费并使在途结果失效，不能等待普通同步事务完成；取消在提交前生效，提交后不撤销真实历史。临时故障按有效授权和保留政策标记陈旧；认证状态不明按 fail closed。重试按源契约和预算，429/限流型403 不简单等价撤权。未知授权不默认读缓存。完整错误分类、游标/覆盖策略、事务恢复和压力阈值在 ED05，不能由插件局部决定。

## 6. 企业工程最小资产布局（逻辑模板）

```text
enterprise-adapter/
  manifest.json              # rc.2 manifest
  package / lock             # 构建与锁定依赖（实际格式 ED06）
  adapter-definition         # SDK 入口及能力声明
  connectors/                # 组合公共连接或自建平台协议适配
  profiles/                  # 已批准 API Profile（ED02）
  mappings/                  # 确定性规则 / 必要受审代码（ED03）
  semantics/                 # 已批准语义描述契约
  skills/                    # 企业认知 / 演进知识，仅按授权分发
  fixtures/                  # 合成/获准脱敏开发样本
  tests/                     # 开发/合规测试；独立 oracle 由验收方保管
  docs/                      # 决策、覆盖、兼容、变更及运行说明
  migrations/                # 有状态迁移时才需要
```

布局不是要求创建空目录；首次最小制品只实现验证所需能力。运行发布剔除非必要、未经授权的开发资产；个人配置、凭据、运行数据库永不纳入。可声明式实现时优先复用确定性规则；复杂企业接口使用受审代码，不先造通用 DSL。公共实现与企业覆盖按版本组合，禁止通过同名覆盖未批准规则。

## 7. 贯穿合成样例 ED01-A

本例仅为 SDK 交互样本，不是已运行 API 或最终企业映射契约。A 企业指定内网需求平台，账号 U1008；独立预期已知 status=30 表示等待代码审核（仍处于 implementation，未完成），B 企业同值表示测试阶段（ED03 细化）。模拟两页读取，首条：

```json
{
  "source": {"sourceInstanceId":"sim-a-demand","resourceType":"requirement","externalId":"REQ-031","revision":"7"},
  "record":{"reqId":"REQ-031","title":"支付接口改造","status":30,"ownerId":"U1008","planDate":"2026-12-15"}
}
```

Runtime 为 scopeKey=personal-U1008-requirements-v1 创建隔离执行上下文；Connector 只提供原始数据及页标识，不判断状态。已批准 A 企业规则将 state.phase 映射为 implementation、completion 为 not-complete，保留来源状态 30，planDate 的语义必须由 ED03 经核实映射，不能凭字段名造日期；B 规则独立。示例标准 Evidence + Assertion 片段（非完整 Snapshot，最终实体/证据/规则引用由 Runtime 校验）：

```json
{
  "evidence":{"id":"sim-a-demand:e:REQ-031:7","source":{"sourceInstanceId":"sim-a-demand","resourceType":"requirement","externalId":"REQ-031","revision":"7"},"observedAt":"2026-12-06T07:00:00Z"},
  "assertion":{"id":"sim-a-demand:a:REQ-031:7:phase","subject":{"namespaceId":"sim-a","type":"work.requirement","id":"sim-a-demand:REQ-031"},"property":"state.phase","value":"implementation","formation":"mapped","authority":"enterprise","evidenceRefs":["sim-a-demand:e:REQ-031:7"],"observedAt":"2026-12-06T07:00:00Z","ruleRef":"sim-a:requirement:status-30","ruleVersion":"1"}
}
```

source identity 不含 revision；例中 ID 编码是示例，不冻结 ID 格式。第二页失败时该 read unit 不提交，保留上次可信 checkpoint 及事实（须现行授权）；完整读成功才原子提交。首次 baseline 不伪造实时变化；同一制品账号 U2002 不共享数据/游标；撤权后 U1008 在途页即使成功也不能写回。映射修订不制造业务事件。

## 8. 独立验收设计（ED01，后续 #9 / FR02/03/04/08）

验收方在被测 Mapper 外固定输入、规则、业务答案及可观测副作用；以合成 HTTP 服务和可注入故障的 Store/Runtime 测试实现，不能从映射输出反推答案。下列为待实现用例，不是测试通过记录。运行命令由 Codex 实际工程提供并记录 SHA。

| ID | 前置 / 操作 | 独立预期及失败判据 |
| --- | --- | --- |
| SDK-01 | 两企业共享 Connector、不同已核实规则；相同 status=30 | A phase=implementation，B phase=verification；任一误等价或公共依赖企业规则即失败 |
| SDK-02 | 固定原始观测、规则、identityView 和时间；重复 map | 语义等价结果；无网络/模型/Store 调用；不稳定或副作用失败 |
| SDK-03 | 两页，第二页 503；上次 checkpoint=c0 | 不提交本单元事实，不推进 c0，不据缺项删除；失败可诊断 |
| SDK-04 | 相同输入成功后模拟提交响应丢失并重试 | 同一逻辑提交/事实/事件无重复；提交前故障不能推进水位 |
| SDK-05 | 同制品同来源两个授权账号，第二账号无法读取 REQ-031；查询 Context | 第二账号无该事实、关系、计数或证据泄漏；游标/缓存隔离 |
| SDK-06 | A 发起 read 后撤权，再返回成功页 | 授权消费即时阻断、旧 epoch 不能提交；否则失败 |
| SDK-07 | 只具备 requirements.read，不支持部署能力 | 需求仍可读，部署显式不支持/未知而非成功，依赖未满足能力不能激活 |
| SDK-08 | Connector 请求未批准操作或 scope，Mapper 尝试越权输出引用 | 端口拒绝，未经授权候选不提交；无秘密日志；不宣称端口即任意代码沙箱 |
| SDK-09 | 更新 scopeKey 或契约版本、旧游标仍存在 | 不跨范围直接续跑；明确重新 baseline 或已验证迁移，旧 generation 在途不能覆盖 |
| SDK-10 | 源同版本返回不同内容、重复页或快照不一致 | 可定位诊断；不无条件覆盖或破坏性对账 |

证据至少含基准/交付 commit、实际命令/环境、oracle 版本、原始输入脱敏 fixture、标准输出或拒绝结果、checkpoint 与 epoch 前后、诊断及断言、通过/失败/跳过、FR 对应项。不要求预先固定 TS 工程文件或测试框架。#9 前置 #4 实际验收与用户授权，不能因本设计创建就启动。

## 9. 本轮决策、后续依赖与退出审查

待用户确认：① SDK 最小读/映射边界，Runtime 独占提交；② 认知开发与常规运行彻底分离；③ 能力声明+实际可用性分离；④ 授权/查询分区及 scopeKey/epoch/generation 栅栏；⑤ 受控读端口、受审确定性代码/规则组合；⑥ 逻辑企业工程模板。若 SIM03 已有等价能力则适配既有签名而非重写；若重大行为冲突则提出 ADR 复审。规则实现技术方向已由用户确认：采用 [ED-03B 结构化 TypeScript SDK](ED-03B-MAPPING-ENGINE-ADR.md)，不采用 CEL。其余模块语言、类/函数、内部表结构、并发原语、测试框架及具体物理模块仍按已授权工程基线由 Codex 决定；不据此重写 SIM03。[ED02](ED-02-PLATFORM-INSPECTION.md) 已提供 Profile/读操作/证据候选设计，待确认，ED03 完成候选数据、描述契约和映射语义，ED04 完成独立生成验证，ED05 完成执行事务与恢复、ED06 制品加载、ED07 纠偏。

| TD | 当前专项状态 | ED01 证据 / 仍缺 |
| --- | --- | --- |
| 01 | Open | 已有总体范围，本轮不扩大；专项最终复核 |
| 02 | Open | §2 依赖/责任与数据控制流；仍需其他 ED 衔接 |
| 03 | Open | §3–4 最小 SDK 契约，未确认及后续 Profile/Mapping/Package 细节 |
| 04 | Open | §5 时序/状态、失败原则；ED05/06/07 完整化 |
| 05 | Open | §1 成熟对照、§7 贯穿样例；ED02–07 补端点/完整 oracle/反例 |
| 06 | Open | §8 独立验收设计，未执行；后续完善具体样本及判定 |
| 07 | Open | 本节决策候选、SIM03 实证缺口及处理路径 |
| 08 | Open | GitHub 文档索引及 #9 关联；所有 ED 与独立交接审查未完成 |

不得据本轮声称 Theory Complete 或 Task Ready。Mermaid 源已归档；本次静态检查，未实际渲染验证；待专项成果完整性审查。
