# ED-03 — 业务语义、映射与授权消费详细设计

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Proposed，2026-12-06。用户要求继续，ED01/02 为工作候选基线，未将此视为全部接口冻结或工程授权。适用 #9 SIM04、#10 SIM05、#13 SIM07，衔接 #12 纠偏；#4 不变，T03 暂停。依据 [GOV-002](../DEVELOPMENT-GOVERNANCE.md)（blob 3303b7003af350fcc8a65413cec8d93f43a7be38）、[SEM-001–007A](../BUSINESS-SEMANTICS.md)（da615a6076b295de78391ffa44f0191e83c2646f）、[ADP](../ADAPTER-ARCHITECTURE.md)、[ED01](ED-01-SDK-AND-MODULES.md)（80bd4af9c7d0bb4d7eb45c756a3fdf71b39f6bf0）、[ED02](ED-02-PLATFORM-INSPECTION.md)（6b97700b73b1cbd322cd16ccf7a12f3d37e9416a）。主要推进 TD02–06，并记录 TD07/08。

## 1. 复用与非目标

rc.2 schema blob 943f53f97df6ddc1e965c9e77eeba790d4eeab0b；semantic.py blob 786890682f1d47e2913a0fe89e6c9142b58f7fe5，已有 Mapping(scope, match, state, evidenceRefs, review)、独立批准 ID/version、严格类型相等、无匹配 unknown-state、矛盾 conflict。validate.py blob 22b24f05b9da9d6d291d33652a3f2e7af8d888ab 校验扩展基础类型和版本、不能覆盖核心属性、唯一身份绑定、引用闭合、状态相容、Assertion/Resolution 类型与证据、未解析属性不得 materialize、非企业权威不能成为正式工作事实。registry/extension-registry.json blob 79befdffb53ce7ad4a56fdbd599e4545d1cc17ba 已有 enterprise.example.sql-review → work.activity + scriptVersion。复用这些行为；参考非生产 SDK，不修改 rc.2，不假设已支持任意扩展字段/关系/事件/语义传输。SIM03 实际交付待复核。

不建设全企业知识图谱、通用规则 DSL、任意脚本求值、通用业务领域作用域/Membership、自动业务权限/工作流、动态 UI 代码或每次同步模型推理。语义扩展先复用 Core、必要时企业命名空间；不提前建设完整 Domain Pack 管理平台。Runtime 行为必须确定；Agent 认知只在开发/纠偏阶段。保留需求最高观察维度。

成熟对照（2026-12-06 已检索官方文档）：[Jira field context](https://support.atlassian.com/jira-cloud-administration/docs/view-a-field-context-and-how-its-set-up/) 字段按工作类型及范围适用；[Jira Resolution](https://support.atlassian.com/jira/kb/best-practices-on-using-the-resolution-field-in-jira-cloud/) 重开时可能需清除旧 Resolution，不能将单状态/残留结果泛化；[Backstage descriptor](https://backstage.io/docs/features/software-catalog/descriptor-format/) 声明式实体及处理产生关系/状态；[JSON Schema conditionals](https://json-schema.org/understanding-json-schema/reference/conditionals) 可验证条件结构而非业务真值；[W3C PROV-DM](https://www.w3.org/TR/prov-dm/) 记录实体、活动与派生证据。不引入其运行框架或 RDF。静态对照，未运行产品。

## 2. 知识资产和执行链路

```mermaid
flowchart TB
  RAW["原业务系统<br/>原始接口字段、状态、人员、排期、关系"] --> INS["Inspector / Profile / 审查证据"]
  INS --> KNOW["Agent 认知<br/>结构 · 业务 · 身份 · 关系"]
  KNOW --> DESC["Semantic Descriptor<br/>定义、适用性、约束、消费提示"]
  KNOW --> RULE["Mapping Rules<br/>字段、条件、转换、证据"]
  DESC --> REVIEW["独立验证及人工批准"]
  RULE --> REVIEW
  REVIEW --> REG["Semantic Registry / pinned approved assets"]
  REVIEW --> EXEC["获准 Mapper"]
  RAW --> CON["Connector / ReadPort"]
  CON --> EXEC
  REG --> EXEC
  EXEC --> CAND["候选实体、断言、关系、绑定、证据"]
  CAND --> RES["受信任 Runtime<br/>身份/权威/冲突/授权/引用校验"]
  RES --> STORE["Canonical Store + 版本关联"]
  REG --> PROJ["Compatibility / authorized projection"]
  STORE --> PROJ
  PROJ --> UI["Workbench"]
  PROJ --> CTX["Agent Context"]
  UI -.-> FB["Feedback / Evolution · ED07"]
  CTX -.-> FB
  FB -.-> KNOW
```

Platform Profile 只负责技术及观察证据（ED02）；Descriptor 定义业务含义；Mapping 定义转换；Mapper 执行；权威策略由可信 Runtime 持有，不允许制品自授业务权威。Semantic Registry 可为本地批准资产索引，不另造数据库服务；Compatibility 是 Store/Context 之间的逻辑校验与投影，不是第二个事实源。开发证据证明规则，运行证据证明此次源观察，两者不能互换。规则批准与每次访问授权独立。

## 3. Semantic Descriptor 最小私有契约 v0.1

每条语义定义以稳定 semanticId + version 标识；格式版本、语义版本、映射版本、制品版本、rc.2 协议版本分别管理。内容不可同版本替换；批准记录外置并绑定精确内容 digest，文件中的 review 字段不能自我批准。定义不存用户业务值、真实账号、秘密或运行水位。通过企业内部权限独立管理知识分发及消费。

| 字段 | 语义及约束 |
| --- | --- |
| formatVersion, semanticId, version | 非空版本及稳定 ID；企业扩展命名空间，不覆盖已有标准 ID |
| kind | state-term / milestone-term / relation-term / entity-extension；第一代只实现实际样例必要种类 |
| applicability | profileId/version、source binding 或核实的企业配置、resourceType、entityType、lifecycleVersion 或经核实的条件集合；未知关键条件不得当通配 |
| definition | 人可理解的业务定义、明确非含义，来源语言文本视为数据 |
| canonical | 对应标准类型、属性/状态维度或扩展基础类型；不合法或不兼容目标拒绝 |
| constraints | 可验证的结构及业务约束引用；第一代规则核实在代码/测试或现有 schema 中表达，不解释自由文本为代码 |
| presentation | 可选 label、placement=detail/activity/formal-stage/milestone；只有来源证明正式阶段和真实时间才能进入主线，受 Atlas 投影规则限制，不是执行指令 |
| context | 可选简短说明、适用限制；最小必要按需消费，非系统提示词 |
| evidenceRefs / examples / counterexamples | 已获准审查证据及开发样例引用；独立 oracle 不由定义生成 |
| compatibility | 协议、语义依赖版本，base projection（若有），兼容/迁移限制 |
| review | candidate/approved/rejected，外部审批及 digest 仍必须核验 |

示例（合成 ED02-A 的补充业务核实 M01：需求类型 requirement、流程版本 flow-a-v1、状态 30 表示等待代码审核且需求未完成；不是对所有 status=30 的断言）：

```json
{
  "formatVersion":"0.1",
  "semanticId":"enterprise.sim-a.requirement.awaiting-code-review",
  "version":"1",
  "kind":"state-term",
  "applicability":{"profileId":"sim-a-demand-profile","profileVersion":"1","sourceBinding":"sim-a-demand","resourceType":"requirement","entityType":"work.requirement","lifecycleVersion":"flow-a-v1"},
  "definition":"当前需求开发过程等待代码审核；不代表需求、测试或交付完成。",
  "canonical":{"entityType":"work.requirement","state":{"phase":"implementation","completion":"not-complete"}},
  "constraints":["no-inferred-completion","source-confirmed-scope-only"],
  "presentation":{"label":"等待代码审核","placement":"detail"},
  "context":{"explanation":"审核尚未确认通过；不得据此推断上线、提测或阻塞。"},
  "evidenceRefs":["E02","E04","M01"],
  "examples":["ED03-A"],
  "counterexamples":["ED03-B","MAP-03"],
  "compatibility":{"protocolVersion":"1.0.0-rc.2","baseProjection":"work.requirement"},
  "review":"candidate"
}
```

状态词不是新实体类型，也不需要扩展 State 的固定枚举。若现有标准 phase 可表达，使用 phase + 已核实语义定义。不能用私有 phase 名义绕过兼容性；当前样例不创建阶段实例。日期定义另设 semanticId=enterprise.sim-a.milestone.test-submission，canonical= schedule.milestone + semanticKey=test-submission（经注册的业务词汇示例），含义为当前提测计划，不是 originalPlan、actual 或上线计划。calendarRef 依据核实的企业日历（合成 sim-calendar），date-only 原样保留。未核实原计划不得复制首次观察值填充。

## 4. Mapping Rules：最小可执行形式，不新造 DSL

采用已有 rc.2 Mapping 处理严格相等匹配的状态转换；其他字段、日期、身份、关系用有限声明式表及受审纯函数。公共规则可组合，企业差异需明确适用范围及覆盖声明；不得因同名规则、顺序或文件覆盖隐式修改通用含义。

规则集私有封装（ED01 ruleSetRef）：id/version、profileRef（精确版本+digest）、semanticRefs（精确版本+digest）、protocolVersion、sourceBinding、capabilityKeys、rules[]、review 外部审批。每条 rule 包含 id/version、operationKey、resourceType、scope/适用条件、sourcePaths、target（实体/属性/关系或身份）、transform、onMissing/onNull/onInvalid/onNoMatch、evidenceRefs、semanticRef、authorityPolicyRef、groupKey（必须一致处理的输出组）、examples/counterexamples。规则声明的 authorityPolicyRef 仅请求可信政策核实；不存在或无权则不产生正式 resolved 值。审批绑定实际规则内容、依赖及代码 digest，防同版本替换。

第一代最小表达：JSON Pointer 字段读取；存在、严格类型相等、枚举映射；显式复制/字符串转换（如数值状态保留为字符串，规则先严格匹配原数值）、ISO date-only/带时区 instant 校验与转换、稳定引用查找、已批准常量。复杂规则用受审确定性代码实现同一契约，不开放任意表达式、eval、网络、随机、全局时钟、Store 写入。类型无隐式转换，null 与 missing 不等价，目标未知/不适用分开。多字段规则可用 rc.2 match 的多键合取；其他条件仅当业务反例必要才经 ED04 验证增加。

已有 Mapping 可直接复用（此为待独立批准的开发候选；审批后由可信加载器产生 approved 的精确版本，不仅修改 review 字符串）：

```json
{
  "id":"sim-a:requirement:status-30",
  "version":"1",
  "scope":{"sourceInstanceId":"sim-a-demand","workItemType":"work.requirement","lifecycleVersion":"flow-a-v1"},
  "match":{"status":30},
  "state":{"phase":"implementation","completion":"not-complete","sourceState":"30"},
  "evidenceRefs":["E02","E04","M01"],
  "review":"candidate"
}
```

规则外封装绑定 operationKey=requirements.search、semanticRef=enterprise.sim-a.requirement.awaiting-code-review@1、groupKey=requirement-status、authorityPolicyRef=sim-a-demand-status@1；sourceBinding 从受信任执行上下文解析而非响应字段。作用域来源须被证实，不能从状态值推导 lifecycleVersion。对于 profile 部署整体适用且已证实的配置，可在获准实例中绑定；混合流程的记录必须有可核实的逐记录条件，未知时不应用规则。

字段映射表（ED03-A）：
| rule | source | target | transform | 缺失/异常 |
| --- | --- | --- | --- | --- |
| title-v1 | /title | work.requirement.title | 非空字符串 | 必填缺失隔离记录，不造标题 |
| display-v1 | /reqId | displayId | 字符串 | 缺稳定身份隔离记录 |
| phase-30 | /status=integer 30 | state.phase/completion/sourceState | 严格匹配状态组 | 未匹配则可留 sourceState（若类型已核实），无权威状态 |
| plan-v1 | /planDate | schedule.milestone.currentPlan | 严格 date-only + 已核实 calendarRef | 未提供则 unknown/omitted，非法日期诊断；无可靠语义时不创建里程碑 |
| owner-v1 | /ownerId | responsible_for | 已核实当前主体/授权人员稳定绑定 + 角色 owner | 未找到或歧义则不生成边，报告缺口 |
| task-link-v1 | 后续已核实任务父引用 | implements 或 contains 等已核实关系 | 按词汇及方向选择 | 未发现接口或关系含义不清则不生成；不凭名称猜 |

每行都需精确 ruleRef/version、证据、适用性、失败行为。date/owner 规则需 M02/M03 独立核实，不能由 E04 一次观察直接批准。规则表是有限配置/生成代码的契约而非新的通用规则语言；最终文件组织、编译实现及测试框架由 Codex 决定。

## 5. 加载、匹配、候选与正式事实

```mermaid
flowchart TD
  A["加载精确版本 Profile / Descriptor / Rules"] --> B{"审批、版本、依赖及类型均有效？"}
  B -->|否| X["拒绝受影响能力 / 诊断"]
  B -->|是| C["从可信 RunContext 确定来源及适用条件"]
  C --> D["严格检查身份、字段存在、类型"]
  D --> E{"规则匹配"}
  E -->|无匹配| U["保留获准原值；未知，不补造事实"]
  E -->|冲突| F["隔离矛盾输出组；记录冲突证据"]
  E -->|一致| G["执行纯转换及引用候选生成"]
  G --> H["候选类型、证据及跨属性约束验证"]
  H -->|不通过| X
  H -->|通过| I["Runtime 按可信权威政策与授权协调"]
  F --> I
  U --> I
  I --> J["正式实体/Assertion/Resolution/Relation"]
  J --> K["事实、证据、规则版本关联原子提交"]
```

1. 加载阶段验证版本、digest、审批、依赖、注册词汇、条件适用范围、目标字段类型、规则组及代码审查。规则重叠可静态识别则拒绝不一致组；运行发现动态冲突时不按规则顺序或最后写入选值。匹配同一目标且同值时可合并证据；不同值为 conflict。已批准的明确替代策略须独立验证；未指定则不覆盖。不能将合法单字段任意组合成来源不存在的状态，active/pending/paused 与最终 outcome 不得并存；跨属性状态组整体校验。
2. ED01 MappingInput 需以受信任 Runtime 提供的不可变适用上下文为补充：sourceInstanceId、operationKey、resourceType、经核实 lifecycle/config version、approved rule bundle ref、观察时钟、authorized identityView；这些可以作为每批元数据或在已绑定 mapper 构造参数中注入，不能由记录自行声明。operationKey 必须绑定真实 Connector 读取。保持 ED01 map 签名的逻辑意义，具体签名由实际工程适配。
3. Candidate 不直接具有 rc.2 事务提交权。建议用局部引用 handle + 来源 identity tuple + 目标类型及属性候选来表达；Runtime 用持久 IdentityBinding 将 handle 解析为稳定 EntityRef，验证未授权/悬空引用，分配正式 ID 和证据。派生里程碑使用需求稳定身份 + 已批准 semanticKey 的稳定子标识；sourceRefs 指向真实需求记录，不能把派生子标识伪装成原平台存在的独立外部资源或重复 active binding。需求记录可生成多个业务实体但外部身份等价绑定只能对应实际同一对象。
4. MappingOutput（ED01）entities/assertions/relations/bindings/evidence/diagnostics 保留；候选属性决策需明确 status=proposed/unknown/absent/conflicting/invalid/not-applicable 及原因/证据，可用候选内部 envelope 表达；不直接加入 rc.2 字段。候选断言含 subjectHandle、property、value（仅在有效具体值时）、formation、ruleRef/version、semanticRef、policyRef、runtime evidence refs、observedAt。候选关系含 from/to handles、type、role/semanticKey、context/有效时间证据及规则版本；待解析候选留私有区，不写正式 Relation。Runtime 将可验证的具体值构造成 Assertion；无法表达的候选决策以合法 Resolution/诊断或保留私有状态表达，不将未知当具体值。
5. 参考 validate.py 要求 unresolved Resolution 不含 value/selectedAssertions，且实体中对应属性不可 materialize。采用 rc.2 真实约束：未知属性在实体中省略；可发布 Resolution state=unknown（quality.availability=unknown/unavailable/not-applicable/unsupported 等，按实际情况）。确认缺失才 state=absent；冲突 state=conflicting 且 authorized competingAssertions（若有实际合法断言）保留，选中为空；不能同时 materialize "unknown" 字符串与 unresolved Resolution。若明确来源状态确实为标准枚举 unknown 或 TimeFact unknown 且需表达该值，作为有效已核实陈述另行规则处理；本例默认省略+unknown Resolution。未知权限时 fail closed，不输出他人证据/对象是否存在。若必填字段未知、引用不闭合，不发不合法实体；可安全保留上一授权可信版本并标 stale 或隔离受影响记录，不能据此完成删除/水位推进（ED05）。
6. Runtime 依 SEM005 按属性/关系的已批准 source policy 解析。没有授权/权威时不能因其他源可访问而自动提升低权威信息。已批准回退才可呈现并标记来源及陈旧。Runtime 证据最小包含真实 SourceRef、observedAt、脱敏 locator、ruleRef；Assertion.ruleVersion 保留精确版本。Relation rc.2 无 ruleVersion、Snapshot 无 descriptor version 字段，不能假称可直接写入；使用受信任 Store 内部 lineage 索引（见 §8）或已批准等价机制。事件由 Runtime 根据真实来源变化生成，规则修订 cause=knowledge，非业务状态变化。详细提交恢复 ED05/07。

## 6. 贯穿案例：标准输出和异构反例

ED02 的原始输入（合成）：/api/me U1008，REQ-031 status 30、ownerId U1008、planDate 2026-12-15、revision 7，标题支付接口改造；另有 REQ-052 status 20。补充合成核实：
- M01：flow-a-v1 内 requirement 的 30=等待代码审核，仍 implementation，not-complete；不证明 execution/outcome/condition。
- M02：planDate 是当前提测计划，date-only，日历 sim-calendar；未提供原始计划或真实历史。
- M03：/api/me 的 id 为稳定当前账号；ownerId 同命名空间且为正式负责人，非创建者/开发者；两条业务读在同一授权域，允许输出该关系。
- M04：reqId 在 sim-a-demand/requirement 范围稳定唯一；revision 仅版本；无已证实跨平台身份等价。
- M05：第二企业 B 相同字段 status 30 表示验证阶段、completion=not-complete，planDate 表示计划上线；独立来源及规则，不能复用 A 语义。
以上是公开开发样例真值，不是 SIM05 隐藏 oracle。A 的分页一致性仍 unknown；本节标准输出是针对已获准独立正向观测的语义 fixture，不宣称完整覆盖或允许缺项删除；实际部分提交由 ED05 验证。运行样例见 [ED03-A fixture](ED-03-example-snapshot.json)（合成，rc.2 Snapshot 形式）。

| 输出 | 独立预期 |
| --- | --- |
| 需求 REQ-031 | 稳定 EntityRef，state.phase=implementation，completion=not-complete，sourceState="30"，无 outcome/condition 推断 |
| 当前计划 | schedule.milestone，semanticKey=test-submission，currentPlan date=2026-12-15；无 originalPlan、actual、forecast |
| 人员 U1008 | core.person 当前主体来源证据，responsible_for 从人到需求，role=owner；不推断其他平台账号等价 |
| 事件 | 首次观察无实时业务事件 |
| Coverage | mine 范围 partial，不声明全量/快照一致或可靠增量 |
| B 企业 | phase=verification、里程碑 deployment-plan（候选词汇，需注册），独立引用与版本 |

个人身份规则：先识别源认证主体（可信授权 Broker）→按已核实同一来源的稳定人员引用查找→源显式责任边→供采集策略读取。L1 直接责任、L2 必要业务影响、L3 手动关注、L4 按需发现是相关性分类，不是权限或业务数据层级。映射返回职责关系和覆盖；Acquisition Policy 按实际支持的 scope contract 生成获准查询计划，Perception 决定展示，Context 决定任务范围。无 ownerId/账号不等于无责任；同名跨平台不可自动合并；用户可手动明确本地关注，不修改企业责任。不创建 Membership 或项目上层管理。任务和部署优先源明确 ID；跨平台共享 ID 需独立验证，文本相似仅候选。关系不传递权限、身份或完成性。

## 7. 企业新增语义：以已有 SQL 审核扩展为例

已有 enterprise.example.sql-review 继承 work.activity，扩展 scriptVersion，先复用 registry 实例。假设独立源观察 SQL 审核活动 review-09，subject=REQ-031，scriptVersion=v7，审核已通过；不推导部署成功或需求完成。Descriptor kind=entity-extension，canonical.baseType=work.activity，extensionVersion=1.0.0，schema 引用已注册扩展，presentation.placement=activity/detail，context 说明审核仅涉及脚本版本且不等价上线。注册前验证：稳定企业命名空间、基础类型、无核心字段覆盖、扩展版本、字段 schema、正反例、独立审批、访问范围及兼容投影。若来源没实际审核时间，不生成 startedAt/endedAt 或主时间线节点。若业务仅有“审核通过”字段，无独立可引用活动，不强行创建活动实体；使用已支持属性或另行明确最小扩展。

禁止将 ExtensionEntity.data 的任意对象当无限扩展；reference validator 要求已注册且与版本和基础类型匹配。现有 Relation 固定枚举，扩展关系优先已有类型+semanticKey 且语义一致，否则待 ADR，不以 related_to 假装等价阻塞关系。现有严格 rc.2 旧消费者若无法识别 extension type，不直接发送其无法解析的 Snapshot；允许经验证的授权通用投影，或只返回基础已支持的事实并标记缺失。不得静默将扩展 EntityRef.type 改成 baseType 造成身份改变，禁止降级视图回写；若既有消费者只接受严格 rc.2 EntityRef 且无法安全投影，省略受影响扩展及依赖边/计数/上下文，显式 coverage/诊断；需支持保留身份的通用视图则在 #13 验证 Context 私有投影契约，不立即修改 Core schema。

## 8. Semantic Registry / Compatibility 与 Context 契约

```mermaid
sequenceDiagram
  participant B as Builder / Reviewer
  participant G as Registry
  participant R as Runtime
  participant S as Store
  participant C as Context
  participant U as Workbench / Agent
  B->>G: 提交精确资产版本、digest、审批证据
  G->>G: 校验依赖、Schema、命名空间及批准
  G-->>R: 已批准 bundle / 只读句柄
  R->>R: 确定性映射及权威协调
  R->>S: 原子提交事实、证据、水位及语义 lineage
  U->>C: 授权查询 / 能力 / 任务范围
  C->>S: 当前授权事实及版本关联
  C->>G: 按授权获取精确版本语义定义
  alt 匹配版本且消费者支持
    C-->>U: 事实 + 最小相关语义 + 证据
  else 未支持 / 版本错配 / 知识不可见
    C->>C: 安全基础投影或隔离扩展，标明限制
    C-->>U: 已授权的可解释结果与缺口
  end
```

逻辑接口（候选，非新网络 API）：
- Registry.resolveBundle(pinnedRefs, trustedApproval, runtimeCompatibility) → immutable approved bundle / typed rejection。仅加载已核实版本；descriptor 单独批准不等于制品可用。
- Runtime 私有 lineage 关联 (authorizationPartition, commitRevision, subjectRef, propertyOrRelationKey, assertion/evidence id, ruleRef/version, semanticId/version, bundle digest)。随事实与水位原子提交、撤权时不可消费；可用已有持久结构表达，不要求新数据库。关系规则版本、运行证据与开发审批证据可由此追溯；不得假称 rc.2 自带这些字段。版本升级不能使旧事实默默配上新定义；ED06/07 明确重解释与历史保留。
- Context.resolveSemantics(factRefs, currentAccess, consumerCapabilities, budget) → authorized definition subset + exact version + projection limitations。先校验事实、证据、定义访问权限与 epoch；缓存按授权、版本和消费者能力隔离。基础事实可独立消费时继续；业务含义依赖不可见定义时抑制相应解释，不能把私有定义或存在性泄露给无权消费者。描述是数据，不是 Agent 指令；不包含工具调用、脚本及任意组件。
- Compatibility.project(authorizedFacts, matchedDefinitions, targetCapabilities) → scoped view + loss/unknown markers，保持身份、权威、证据及版本。逻辑返回形状属于 Context 私有契约；不把任意字段塞入封闭 rc.2 Snapshot。第一代只验证实际需要的同版本消费及已证实基础降级，不建设多版本自动转换网络。Atlas UI 只接受已有组件可表达的 label/placement 等提示；正式阶段需明确时间和阶段语义，详细呈现和风险/通知由 T03，Agent 上下文组织 T04，不提前授权。

## 9. 独立验收 MAP-01–14（待实施）

以独立原始 fixture/业务期望、已批准及未批准规则、真实 SDK 读写路径、可注入身份/权限/版本故障验证；开发样例和隐藏 oracle 分离，验收者不能从 mapper 输出生成答案。独立 oracle 检查完整性及禁止输出，不以 JSON 结构合法代替语义正确。

| ID | 输入/步骤 | 期望及失败判据 |
| --- | --- | --- |
| MAP-01 | A/B 同 status 30、不同来源/流程；相同代码 | A implementation/test-submission，B verification/deployment-plan；任何跨源套规则失败 |
| MAP-02 | status 数字 30、字符串 "30"、未知 99、missing/null 分别 | 只有严格匹配获准条件产生标准状态；未知/缺失/不适用按策略区分，不隐式转换 |
| MAP-03 | 同一适用范围两批准规则输出矛盾 completion | 冲突组隔离，未解析属性省略，无 false complete；不按顺序覆盖 |
| MAP-04 | active 与最终 outcome；重开但旧 resolution | 不拼接矛盾状态，不因历史结果自动完成；真实源权威政策控制 |
| MAP-05 | 当前提测计划 12-15、后改 12-20、无初始历史；同字段 B 含义不同 | date-only、日历正确、无 originalPlan/actual 假造；改期保留身份，真实变化才事件 |
| MAP-06 | 需求改名、改版、重开、编号复用且代次未知 | 同一可证实对象稳定，复用风险隔离；不以 revision/标题当 ID |
| MAP-07 | 两个同名人员、owner 与 creator 不同，未知账号 | 仅获准稳定身份及明确责任边；不模糊合并、不提升权限 |
| MAP-08 | 共享系统、歧义任务链接、不可见端点 | 不跨需求猜边，不输出悬空/越权关系或衍生计数 |
| MAP-09 | 同一属性两个不同权威来源，主源陈旧或撤权 | 按可信政策解析；无批准回退则未知/仍授权陈旧，不能将次源自动权威化 |
| MAP-10 | SQL 审核扩展正确/错误版本、覆盖 core 属性、缺 scriptVersion | 仅已批准兼容扩展可提交；审核不等价部署；无时间不造主节点 |
| MAP-11 | 当前消费者不支持扩展或定义不可访问 | 仅验证过的安全投影或隔离；保持身份、引用、权限，报告限制；不把未知变完成 |
| MAP-12 | 候选规则、自报 approved、同 ID/version 不同 digest、版本不匹配 | 可信 Registry 拒绝，不允许正式结果；不改变旧批准版本 |
| MAP-13 | 规则语义修订、原始记录未改变、已授权历史 | 通过独立回放与审批后 cause=knowledge，保留事实与定义关联；无伪业务事件或恢复撤权 |
| MAP-14 | 同输入/批准 bundle/时钟/identityView 重复 map；含恶意指令文本 | 确定性语义等价，无网络/模型/执行副作用，文本只是数据；诊断不泄漏秘密 |

每项报告输入与 oracle 版本、批准 bundle digest、规则及证据链接、完整输出/禁止输出断言、授权/版本前后、实际命令/环境/commit 与 FR02/04/05/07/08/09/10 映射。#9 负责既有异构与确定性基础，#10 智能候选/独立核实，#13 消费兼容，#12 纠偏；不重复任务。未执行测试。

## 10. 候选决策、缺口与 T-DoD

待用户确认：① Profile、Descriptor、Mapping、权威政策分离；② 复用 rc.2 Mapping + 有限转换表/受审纯函数，不建通用 DSL；③ 作用域严格匹配、冲突组隔离、未知属性按 rc.2 omission/Resolution；④ 真实运行证据和开发审批分离，身份由可信 Runtime 绑定；⑤ 私有原子 lineage 索引解决现有规则/语义版本关联缺口；⑥ 企业扩展以已注册类型和受控投影为边界。局部代码、索引物理存储、规则编译和测试框架由 Codex 选择。#4 实际接口待复核；ED04 解决生成/独立 oracle/审批凭证，ED05 执行事务和局部提交，ED06 版本/制品兼容与恢复，ED07 规则变更和纠偏传播；#13 必须验证严格旧消费者和授权投影，不假定已支持。若需 Core schema 变更，独立 ADR、用户批准和兼容测试；不在本轮变更。T01 的正式 TD 审查留已有交接路径，不用本轮替代。

TD01 Open（范围明确但专项终审未完成）；TD02 Open（§2、§8 模块图/消费）；TD03 Open（§3–5、§8 契约候选）；TD04 Open（§5、§8 时序与错误边界，ED05/06/07 补齐）；TD05 Open（§1/6/7 样例与公开对照）；TD06 Open（§9 独立预期，实际用例未执行）；TD07 Open（本节待确认/实证路径）；TD08 Open（文档、fixture、索引与现有任务关联，专项终审尚未完成）。三张 Mermaid 源归档，实际渲染待核；不是 Theory Complete 或 Task Ready。


## 11. ED-03A — 规则表达能力复审（能力方向沿用，技术路径见 ED-03B，2026-12-06）

用户质疑原有限规则机制是否过度克制，因为数据准确、可用是核心。原 §4 的最小表达仅是实现起点，不能作为最终第一代能力上限；下列增强为待确认候选，不撤销既有权限、证据、权威与确定性约束，不提前批准新工程范围。目标是提升已授权数据的正确解释能力，而非建设通用自动化平台。

### 能力与成本

| 逻辑能力 | 第一代候选边界 | 复用及主要增量成本 |
| --- | --- | --- |
| 字段/类型/字典/条件 | 严格类型、缺失/null、AND/OR/NOT、范围、枚举、条件表达式、时间精度 | 复用现有 Mapping/Schema；表达式及类型检查，中低 |
| 结构转换 | 嵌套提取、数组过滤/映射、稳定 ID 拆分、一对多标准实体 | 复用成熟表达式/纯函数；输出类型及重复身份校验，中 |
| 关联与聚合 | 获准的明确键连接、字典 lookup、分组/去重/计数/必要聚合、0/1/N 匹配 | Runtime 提供有界已授权输入，不由规则访问 Store/API；完整性、歧义、基数与资源校验，中高 |
| 时态与复合业务判断 | 已核实多字段/多记录条件、上一可信观测比较、时间类型及跨属性一致性 | Runtime 提供同授权且版本固定的必要历史；缺证据保持未知；历史及业务规则独立验收，高 |
| 权威及数据质量 | 属性级策略、证据追溯、矛盾隔离、未知传播、授权过滤 | 复用 SEM005/ED01/03，可信协调层独占，不由表达式自授权威 |
| 企业特殊规则 | 经审核的有界确定性扩展函数 | 统一函数契约、依赖锁定、隔离及测试，高于声明式 |
| 不纳入 | 任意网络/磁盘/系统调用、自动业务写入、任意 SQL/脚本、通用流程编排、实时模型判断 | 避免自研全功能 DSL、调度/状态/工作流引擎 |

### 候选实现策略（能力分层仍有效；L2 由结构化 TS 实现，不引入表达式引擎）

```mermaid
flowchart TB
  A["Inspector + Builder<br/>企业语义及证据"] --> B["版本化规则资产"]
  B --> L1["L1 字段与字典映射<br/>复用 rc.2 Mapping"]
  B --> L2["L2 Typed TS Rules<br/>条件、集合、结构转换"]
  B --> L3["L3 领域函数<br/>身份、时间、关联、完整性"]
  B --> L4["L4 企业受审纯函数"]
  T["Runtime 授权输入<br/>原始观测、字典、必要关联、可信历史"] --> E
  L1 --> E["确定性 Mapper<br/>统一类型、证据、预算与错误契约"]
  L2 --> E
  L3 --> E
  L4 --> E
  E --> C["候选事实/关系/诊断"]
  C --> R["可信校验及权威协调"]
  R --> S["Canonical Store + lineage"]
```

调研证据（2026-12-06）：[CEL 官方概览](https://cel.dev/overview/cel-overview) 与 [Apache-2.0 规范](https://github.com/cel-expr/cel-spec) 支持类型检查/非图灵完备表达式，适合条件；[JSONata](https://docs.jsonata.org/processing) 支持 JSON 结构及集合变换，[MIT license](https://github.com/jsonata-js/jsonata/blob/master/LICENSE)，但其扩展函数、递归及资源消耗必须限制，[公开代码执行安全通告](https://github.com/jsonata-js/jsonata/security/advisories/GHSA-66mm-25pp-rfff) 表明不能直接把表达式引擎当沙箱；[NiFi RecordPath](https://nifi.apache.org/nifi-docs/record-path-guide.html) / [QueryRecord](https://nifi.apache.org/components/org.apache.nifi.processors.standard.QueryRecord/) 展示嵌套数据处理；[Airbyte Record Parsing](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/record-processing) / [DeclarativeStream](https://docs.airbyte.com/platform/connector-development/config-based/understanding-the-yaml-file/reference/DeclarativeStream) 展示声明式及自定义转换。借鉴成熟执行能力，不引入 NiFi/Airbyte 全套系统，不预选最终依赖或要求同时引入 CEL/JSONata。历史候选比较用于说明选型背景；当前实施路径以 ED-03B 的已确认 TS 方案为准。#9/#10 不再开展 CEL 与 TS 双引擎选型；在同一独立样例集验证结构化 TS SDK 的许可证、维护/安全版本、离线分发、宿主兼容、确定性、类型/缺失语义、资源预算、trace、错误隔离与执行成本，不降低能力验收。

规则运行候选接口在 ED01 MappingInput 之上补充显式只读 bounded data views（字典/关联/必要历史，均由 Runtime 按当前授权与数据版本构造）。每条规则声明 inputRefs、适用范围、操作符或 engineRef/version、输出类型及一致性组、证据依赖、资源上限、缺失/冲突处理、规则版本；禁止直接调用 Store/网络、任意 eval、隐式时钟/随机或访问未声明输入。Runtime 提供经审查的类型化领域函数，输入输出均校验；规则异常/预算超限隔离影响范围，不当作空结果或删除。0/N 关联结果分别未知/歧义，除非来源契约明确其基数及缺失语义；聚合必须标明覆盖，对不完整集合不能推导全量完成。可信时间、历史、身份及权威由 Runtime 管理，不变成表达式引擎内置平台权限/状态系统。固定输入/版本/时间重复执行应产生语义等价输出，保留输入证据及规则引用。

### 贯穿反例与验收增量

合成企业 A：REQ-031 对应三个已核实必需子任务，2 个完成、1 个未完成；部署成功，但正式需求平台仍等待代码审核。只有经核实的 scope/关联/完整性成立时可形成“2/3 必需任务已完成”的辅助事实或受控投影；不得将部署成功或任务聚合升级为正式需求完成。若只读到其中两个完成任务、第三个因分页/权限未知不可见，禁止输出“全部完成”或泄漏不可见任务数量；输出获准可见的已完成观察及覆盖限制。若 1→N 拆分缺稳定子标识，不能以数组位置生成可变身份。映射历史与修订不制造业务事件。

在原 MAP-01–14 基础上增加候选 MAP-15（嵌套数组拆分及稳定身份）、MAP-16（字典/关联 0/1/N、同名及跨授权）、MAP-17（组合条件和缺失传播）、MAP-18（不完整聚合/子任务与正式完成分离）、MAP-19（获准时态输入、固定时钟、修订与真实变化区分）、MAP-20（表达式预算、受审函数、恶意输入及错误隔离）。每项必须有独立预期及禁止输出断言；ED04 隐藏 oracle 包含这些代表性反例，ED05 明确有界输入及事务，ED06 验证依赖及隔离，ED07 验证规则修正。是否纳入增强能力和精确契约待用户确认；不以数量或理论支持度声称实际覆盖率，不估算未经实测工期。现有 #9/10/13 保持 proposed，#4 及 FR/rc.2 不变，T03 暂停。Mermaid 源已固化，未做实际渲染或引擎实测。

### ED-03B 选型衔接（Accepted direction，2026-12-06）

用户明确决定转向 TS。以 [现行技术 ADR](ED-03B-MAPPING-ENGINE-ADR.md) 为权威：结构化原生 TypeScript 规则 SDK + 公共领域函数 + JSON Schema 校验；不引入 CEL、JSONata 或其他常规表达式引擎。本节之前的 CEL 对照、双方案实证及原有限表达能力上限已被替代，仅保留历史研究价值。MAP-01–20 的业务验收目标继续有效；TECH-01–08 按新 ADR 执行。SDK 的输入输出、元数据、独立审批及执行隔离不可放宽。具体实现及依赖版本待实证；不扩大 #4 授权。
