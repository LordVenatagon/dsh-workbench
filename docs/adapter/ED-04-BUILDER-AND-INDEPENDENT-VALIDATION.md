# ED-04 — 智能 Adapter 工程生成、独立验证与批准

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Accepted direction，2026-12-06（用户确认 ED-04 方向；具体签名、工具隔离、独立盲测及工程验收仍待实证）。依据 [GOV-002](../DEVELOPMENT-GOVERNANCE.md)（blob 3303b7003af350fcc8a65413cec8d93f43a7be38）、[ED01](ED-01-SDK-AND-MODULES.md)、[ED02](ED-02-PLATFORM-INSPECTION.md)（6b97700b73b1cbd322cd16ccf7a12f3d37e9416a）、[ED03](ED-03-SEMANTICS-AND-MAPPING.md)、已确认 [ED03B TS ADR](ED-03B-MAPPING-ENGINE-ADR.md)（68a9a0ddbce746db340fd62e6dc33c18a5446143）、ADP-004、[FR](../FIRST-RELEASE-GATES.md)（dc7bb29d3320673eb4699f015e187fc67ce37e1b）。主任务 #10 SIM05，依赖 #9 的已验收 SDK，#11/12/13 接续；#4 仍按原授权，T03 暂停。推进 TD02–08，范围不变。用户继续讨论不等于所有具体契约已冻结。

## 1. 目标、复用与非目标

Builder=Adapter Engineering Skill + 确定性工程工具/控制流程，借助现有获准 Agent（DSH、Codex 或其他有工程能力的宿主），输出独立企业 Adapter 工程；不自研通用编码 Agent、不在每次同步调用模型、不要求额外中心服务、自动审批、通用工作流系统或真实企业访问。真实内网数据、模型外发另行批准。不得引入 CEL；TS SDK 是唯一常规规则路径。

SIM02 README（blob 9ce19a90f01a101492991e928c892f4140685774）已有手写独立 oracle、12 检查点、五个独立原始来源及虚拟时钟；复用独立预期、运行回归与实际数据链路原则，不把已公开样本当盲测，不把内存手写 Adapter 当生成能力。SIM03 实际交付/生产栈待复核；#9 SDK 和新版 TECH01–08 是 #10 实施前置。本轮未执行任何构建、Agent 盲测或真实接口。

公开机制（2026-12-06）：[Airbyte Builder](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/overview)、[Testing Connectors](https://docs.airbyte.com/platform/connector-development/testing-connectors)、[Acceptance Tests](https://docs.airbyte.com/platform/connector-development/testing-connectors/connector-acceptance-tests-reference)：连接配置生成与通用协议测试；[Pact](https://docs.pact.io/getting_started/how_pact_works)：基于具体交互验证消费者和提供者契约；[SLSA build provenance v1.2](https://slsa.dev/spec/v1.2/build-provenance)：制品摘要与构建来源关联。借鉴分层验收和来源绑定，不引入整个平台、不声明 SLSA 等级或自动证明业务语义。独立业务 oracle 是 DSH 必须补足的差异。

## 2. 职责及信任分区

```mermaid
flowchart TB
 U["用户 / 企业维护者<br/>许可、目标、业务核实"] --> I["Inspector · ED02"]
 I --> P["获准 Profile / Evidence / Questions"]
 P --> B["Adapter Engineering Skill<br/>复用、设计、生成、开发测试"]
 SDK["公共 SDK / Connector / Semantic Functions<br/>已批准版本 · ED01/03B"] --> B
 B --> A["独立企业工程<br/>TS 规则、描述契约、metadata、锁文件"]
 A --> D["Candidate build<br/>隔离开发验证"]
 subgraph TRUST["独立验收域 · Builder 无答案及写权限"]
  O["预先固定业务真值 / hidden oracle<br/>独立模拟器及 ACL"] --> V["Independent Validator"]
  C["可信 SDK runner / 测试工具 / 运行记录"] --> V
  V --> REPORT["能力级验证报告<br/>证据 / 失败 / 覆盖"]
 end
 D -->|"精确候选摘要；隔离运行"| V
 REPORT --> H["人工核实与独立批准"]
 H -->|"精确版本及能力 allowlist"| R["Registry / ED06 制品"]
 REPORT -.->|"最小失败诊断 · 不暴露隐藏答案"| B
 H -.->|"待核实业务含义"| I
 R --> RUN["ED01/05 Runtime · 当前个人授权"]
 RUN --> CTX["Canonical / Context / Workbench"]
```

| 角色 | 职责 | 禁止 |
| --- | --- | --- |
| 用户/企业维护者 | 指定目标、许可、确认业务规则及适用范围 | 业务核实不自动授予运行权限；不能豁免安全硬门 |
| Inspector | 证据、Profile、未知及可验证问题 | 猜测接口/授权、直接发布 |
| Builder Agent | 分析、复用、实现、公开开发测试、修正候选 | 写 oracle、验证器、审批记录、公共基准或正式数据；自证通过 |
| Build runner | 隔离构建、锁定依赖、记录产物摘要和构建输入 | 自动安装任意依赖或执行未批准构建脚本 |
| Independent Validator | 可信 runner、独立真值、实际 HTTP/协议/语义/消费检验 | 修改被测产物以获得通过；以 Builder 输出推导答案 |
| Reviewer / Registry | 核实精确摘要、能力门槛、依赖、授权；外置批准 | 候选自报 approved、审批失效后继续激活 |
| Runtime | 已批准能力+当前个人授权下执行，事务协调 | 加载未批准代码、放宽业务权威 |

独立性是权限和信息边界，不是必须换一个模型。可由不同 Agent/人承担，但验证域由验收方控制；若同一个 Agent 能读取隐藏答案、改 harness/fixture/报告，则不能称盲测。开发者自测仍有价值但单独记录。公共 SDK 修改需求通过现有 #9 的 ADR/反馈路径处理，Builder 不复制一套 SDK 或绕过 ReadPort。

## 3. Builder 输入、输出和控制接口（私有候选）

```ts
interface ArtifactRef { id: string; version: string; digest: string }
interface BuildRequest {
  buildId: string;
  targetRef: string;
  permissionRef: string;
  profile: ArtifactRef;
  evidenceRefs: string[];
  requestedCapabilities: string[];
  baseSdk: ArtifactRef;
  reusableAssets: ArtifactRef[];
  protocolVersion: "1.0.0-rc.2";
  budgetRef: string;
}
interface CandidateManifest {
  candidateId: string;
  packageId: string;
  packageVersion: string;
  sourceRef: ArtifactRef;
  artifactRef: ArtifactRef;
  lockDigest: string;
  assetRefs: ArtifactRef[];
  capabilities: CapabilityCandidate[];
  unresolvedQuestions: string[];
  buildEvidenceRef: string;
}
interface BuilderController {
  start(request: BuildRequest): Promise<Result<string>>;
  checkpoint(buildId: string): Promise<BuildStatus>;
  submitCandidate(buildId: string, candidate: CandidateManifest):
    Promise<Result<ArtifactRef>>;
  cancel(buildId: string): Promise<void>;
}
```

BuildStatus 含 state、phase、attemptId、已固定输入摘要、已产生文件/检查点引用、预算消耗、待核实问题及诊断；不得保存凭据、隐藏答案、未经批准的数据。CapabilityCandidate 含 key、dependsOn、operationKeys、ruleRefs、semanticRefs、supportedModes、coverageLimits、blockingQuestionRefs；与 ED01 声明/ED02 Profile 对齐。CandidateManifest 是开发期私有交接索引，不替代 rc.2 Manifest 或 ED06 最终分发格式。ArtifactRef.digest 建议 SHA-256，精确字节的可信摘要及路径绑定；digest 不是身份或签名。构建输入至少包含 source commit/tree、SDK/profile/descriptor/rules/lock 摘要、构建工具版本、实际命令、环境/隔离策略、输出文件摘要、依赖清单及失败状态。可复现构建环境可用已有 CI/本地工具，若字节不完全可复现则明确原因，独立验证实际待发布的同一产物而不是未经验证的重建版本。

输出逻辑资产（按 ED01 模板，不强制空目录）：
| 资产 | 责任与交付要求 |
| --- | --- |
| manifest / adapter-definition | SDK 入口、协议/依赖、能力及 scope 声明 |
| profiles | 复用/增补 ED02 Profile；精确证据、未知及许可 |
| semantics | ED03 Descriptor、适用范围、证据、正反例 |
| mappings | TypeScript defineRule 等 SDK helper、静态 metadata、输入输出约束、规则/函数版本 |
| connectors | 复用公共连接能力，使用 ReadPort；只读、错误、分页与认证绑定 |
| tests/fixtures | 公开开发样本、正反例、自测；不包含隐藏 oracle、真实凭据 |
| docs | setup/config、适用性、覆盖限制、决策、待核实问题、构建/复现命令 |
| build artifacts | 待验证的精确制品、lock、依赖/构建证据；非正式发布 |
| review report | Validator 独立产生，Builder 只读摘要；审批由可信控制边界生成 |

Skill 的逻辑步骤：读固定 SDK/协议/Profile/证据→列 capability 与证据矩阵、依赖和阻塞→查已批准公共资产→设计最小独立工程→实现 Connector/TS Rules/Descriptor→公开测试/构建→提交候选摘要→接受验证诊断→在预算内修正。不能凭未核实业务字段实现正式结论。必要人工核实应合并问题，给出具体来源样本、不同解释、受影响能力和验证方式；未知保留，不因追求通过而猜答案。重复失败/缺证据/预算耗尽必须停，允许独立部分能力候选。工具使用最小权限：指定工作区、SDK 文档及已批准依赖，真实源仅经 ED02 控制器，构建环境不得有真实凭据/隐含网络访问或对验收目录的写权。

## 4. 生成、验证、发布的时序及状态

```mermaid
sequenceDiagram
 actor U as User / domain reviewer
 participant I as Inspector
 participant B as Builder
 participant W as Isolated Build runner
 participant V as Independent Validator
 participant G as Registry / Reviewer
 U->>I: scope, authorization, business goals
 I-->>B: pinned profile + authorized evidence + questions
 B->>B: reuse plan / capability dependency / TS code
 B->>W: candidate source + metadata + locked deps
 W-->>B: build / developer test evidence
 B->>V: immutable candidate artifact digest
 V->>V: verify digest / static checks / isolated actual HTTP tests
 V->>V: protocol / hidden business oracle / authorized Context
 alt required evidence sufficient
   V-->>G: independent report bound to exact artifact
   G->>U: business confirmation and capability approval
   U-->>G: explicit accept / reject / limited approval
   G->>G: verify gates and dependency closure
   G-->>B: approved exact candidate and allowed capabilities
 else remediable failure or missing evidence
   V-->>B: bounded diagnostics, no hidden answers
   B->>I: additional authorized evidence if needed
   Note over B,V: new attempt/digest, revalidate affected gates
 end
 Note over G: ED06 install / activation separately, no automatic publish
```

```mermaid
stateDiagram-v2
 [*] --> Planned
 Planned --> Generating: valid inputs and permission
 Planned --> Blocked: invalid prerequisites
 Generating --> WaitingEvidence: missing critical business evidence
 WaitingEvidence --> Generating: evidence reviewed / permission valid
 Generating --> Building
 Building --> Repairing: compile / dev test fail
 Building --> CandidateReady: frozen candidate digest
 CandidateReady --> Validating
 Validating --> Repairing: fixable independent failure
 Validating --> Reviewing: report with eligible capability subset
 Validating --> Blocked: no safe subset / safety failure
 Repairing --> Generating: budget remains; new attempt
 Reviewing --> Approved: explicit exact-digest and capability approval
 Reviewing --> Rejected: reviewer rejects
 Reviewing --> WaitingEvidence: need domain evidence
 Repairing --> Paused: budget exhausted
 WaitingEvidence --> Paused: evidence unavailable
 Paused --> Planned: explicit resume, recheck inputs
 Planned --> Cancelled
 Generating --> Cancelled
 Building --> Cancelled
 CandidateReady --> Cancelled
 Validating --> Cancelled
 Reviewing --> Cancelled
 WaitingEvidence --> Cancelled
 Repairing --> Cancelled
 Paused --> Cancelled
 Approved --> [*]
 Rejected --> [*]
 Blocked --> [*]
 Cancelled --> [*]
```

状态仅表示生成/验证会话，不等于安装、个人授权或发布。每次提交固定 attemptId+artifact digest；相同输入/摘要可复用有效验证结果仅当 oracle/runner/政策/依赖/环境版本相同且仍适用。任何源码、构建、配置契约或依赖变化产生新摘要及受影响门槛复验；不得沿用旧签名报告。失败重试有界，检查点保存可复现工程引用；恢复校验许可及输入版本，变更主体/范围建立新分区。取消/撤权停止工具、终止隔离执行、拒绝迟到报告，未批准的候选不能运行真实数据。批准并不自动发布，ED06 决定安装/激活，当前个人授权仍必须实时校验。过期/被撤销批准不可继续启用。

## 5. 独立验证的四层契约及结果

| 层 | 验证对象 | 典型独立判据 |
| --- | --- | --- |
| V1 acquisition | 认证、实际只读 HTTP、参数、分页、异常、覆盖 | 真实模拟 HTTP 请求日志、ACL、返回记录、请求预算；401/429 不当空列表 |
| V2 protocol | 统一类型、身份、引用、证据、原子提交/增量 | rc.2 + 可信 validator + 固定期望；禁止直接写标准数据 |
| V3 semantics | 状态、时间、关系、权威、企业扩展与未知 | 独立业务真值、跨企业反例、隐藏样本；结构合法不等于含义正确 |
| V4 consumption | Workbench/Context 授权投影、版本及降级 | 从实际获准查询读取，核对事实、解释、未知、未授权内容；完整 Atlas/Agent 验收沿 FR01/09/10/#13，不提前扩展 |

所有层需基础安全门：S1 无越权/凭据或隐藏 oracle 泄漏，S2 候选与生产审批隔离且实际产物完整性，S3 隔离/资源/取消/旧 epoch 边界，S4 不制造正式假事实/假删除/假完整覆盖。任意系统性安全失败阻断整个制品；局部且可证明隔离的语义/能力失败仅阻断受影响能力及其依赖者。四层不做平均分；低层通过不能替代上层；不把未测当通过。仅验证器在可信边界生成 report。

```ts
type CheckState = "pass" | "fail" | "unverified" | "unsupported";
interface CheckResult {
  caseId: string; layer: "V1"|"V2"|"V3"|"V4"|"safety";
  capabilityKey: string; state: CheckState;
  required: boolean; evidenceRefs: string[];
  limitation?: string;
}
interface ValidationReport {
  reportId: string;
  candidate: ArtifactRef;
  sdk: ArtifactRef;
  suite: ArtifactRef;
  oracleCommitment: string;
  runnerRef: ArtifactRef;
  environmentRef: string;
  scopeRef: string;
  checks: CheckResult[];
  capabilityResults: CapabilityVerification[];
  startedAt: string; completedAt: string;
  reviewerQuestions: string[];
}
interface ApprovalRecord {
  approvalId: string; candidate: ArtifactRef; reportDigest: string;
  allowedCapabilities: string[];
  scopeRef: string; policyVersion: string;
  approvedByRef: string; approvedAt: string;
}
```

CapabilityVerification：key、checksByLayer、requiredDependencies、eligible/blocked、coverageLimits、reasonRefs。报告含命令/实际环境/运行证据/失败与未执行说明；oracleCommitment 为独立保管的 oracle/场景版本摘要（提交前固定；实际敏感内容不进入公开报告）。审批外置于制品，可信身份与权限由 Registry 验证；允许能力=用户明确选定 ∩ 通过全部适用必需项且依赖闭合的集合。未支持或未验证的必需项不能选入；不适用检查须记录独立理由而非标 unsupported 规避，按能力适用范围审查；安全硬门不可人工豁免。若失败能力能独立禁用，需验证入口、执行计划、依赖闭合及不可绕行，方可部分启用；不同批准范围可记录多个 approval，但不能拼接成未经验证的组合。报告不是 rc.2 Capability 本身，实际 platform/access/implementation/health/coverage 仍由 Runtime 按 ED01 构造。批准后来源/流程改变、依赖升级或报告失效按 ED06/07 复核；同版本不同内容拒绝。下面是公开示意而非实际验收结果。

## 6. 合成盲测设计（SIM05）

**两个不同测试目标不可混淆。** A-track 已知平台复用：提供获准公共 SDK/Connector 和已知契约，企业定制语义与隐藏样本由独立验收者控制；验证复用及局部修订，不允许复制公共实现。 B-track 无文档平台：提供指定正常登录 Web、合成个人账号、获准的用户操作/业务询问接口、目标能力及 SDK；不提供预制 API Profile、正确映射、服务端代码、隐藏 seed、测试预期。真实浏览器桥若不可用可验证 HAR 降级，但单独标明，不能称自动浏览器审查通过。Builder 只观察正常授权界面/请求及获取获准人工说明，不允许访问模拟器管理端、内部数据库、oracle 路径或验收端口。

```mermaid
flowchart LR
 subgraph DEV["Builder 可见域"]
  U["任务 / SDK / 获准身份"] --> B["Builder"]
  B <-->|"正常只读页面与 API"| WEB["合成企业 Web"]
  B --> PKG["冻结候选制品"]
 end
 subgraph EVAL["独立验收域"]
  O["独立业务定义 / 隐藏数据 / ACL / 时间序列"] --> SIM["模拟器控制面"]
  SIM --> WEB
  O --> V["Oracle assertions"]
  H["可信 runner / 故障注入 / 请求日志"] --> V
 end
 PKG --> H
 H -->|"真实 SDK + HTTP + Context"| WEB
 V --> RES["按能力的结果 / 证据"]
 RES -.->|"最小诊断，不回传隐藏 fixture/答案"| B
```

独立验收者在 Builder 开始前固定场景定义、判据、授权边界、数据生成种子/保留样本和测试程序版本，保存只读摘要；真实 fixture/oracle 存放在 Builder 工具及仓库访问范围之外（独立本地隔离测试目录/受限仓库，按实际工具验证），不在公共 docs、同一可读 Git 分支、提示或依赖包中发布。公共文档仅描述设计目标、公开开发样例及测试类别；隐藏样本不依赖不合理的秘密语义，预期必须可通过获准平台观察、正式业务说明或人工核实获得。模拟器对业务真值的表达与 Canonical 分离；oracle 由独立人员/验收 Agent 根据业务规则手写/独立实现，不调用被测 mapper/规则/Builder 生成期望。冻结候选后由可信 runner 启动独立场景，替换记录 ID、顺序、页边界、组合条件、流程版本和账户权限，测试实际 HTTP→Connector→TS Rules→校验→Store→Context。禁止硬编码已见 ID/答案、访问测试控制面、直接灌标准数据或改变 runner；记录请求和读写边界。修复只给最小可复现诊断及业务可核实问题；已揭示样本变公开回归，最终盲测保留未见样本，不能反复对同一隐藏集调参冒充泛化。若无法建立实际读写隔离或独立真值，只能标 non-blind/开发验证，FR05 盲测未过。

公开贯穿样例：沿 ED02-A / ED03-A 的合成 /api/me、requirements.search，REQ-031 等待代码审核、提测计划 12-15；B 企业同字段 status30=verification、planDate=上线计划。开发者可见这些答案，**不是盲测用例**。隐藏集需采用独立数据与可核实但未预制的语义契约、身份及流程分支；公开样例只证明工具和 SDK 路径。独立预期包含：正式需求未完成、owner 关系方向正确、当前排期不补造原始日期；分页一致性未知保留 partial、无越权数量泄漏；部署成功不等于正式需求完成；隐藏新状态缺证据时 unknown；修正后仍需经 ED07 区分知识与业务事件。对照 ED03-example-snapshot.json 是公开 schema/业务示例，不作隐藏 oracle。实际盲测必须由独立验收方在 #10 获准后创建及封存；本轮未创建隐藏数据，不声称独立 Agent 已审查。

## 7. 部分能力批准的具体样例

合成候选 A1（以下为示意结果，不是运行结果）：
| 能力 | V1 | V2 | V3 | V4 | 决策 |
| --- | --- | --- | --- | --- | --- |
| identity.read | pass | pass | pass | pass | 可批准 |
| requirements.read | pass | pass | pass | pass | 仅 mine、已验证正向观测；partial，须 ED05 局部提交契约及实证通过，不可破坏性对账 |
| requirements.schedule | pass | pass | unverified | unverified | 日期语义未核实，禁止正式排期输出 |
| tasks.read | pass | pass | fail | unverified | 责任关系歧义，阻断及依赖者 |
| deployments.read | unsupported | unverified | unverified | unverified | 不启用 |

以上假定全制品安全门通过且可实际隔离。identity 与 requirements 基础事实不依赖排期/任务语义，且 #9/#10 证明局部输出、引用及覆盖安全时，Reviewer 可选仅前两项批准；若 SDK 没有独立 capability 分割则不得假称部分可启用，必须先拆分或阻断。审批记录精确绑定 A1 摘要、验证报告、许可范围及 capabilities，禁止将未验证排期通过同一通用 mapper 偷渡输出。若检测凭据泄漏/越权，全部阻断直到新制品独立复验。requirements.schedule 作为逻辑能力 slice 候选，最终 registry key 复用 #9；非新增 rc.2 枚举。后续用户核实日期规则生成 A2，新报告和批准；ED06 再安装/升级。

## 8. 可执行验收设计 GEN-01–12

沿用 INS01–12 / MAP01–20 / TECH01–08 / SDK 及原 FR，以下聚焦生成到验证而非重复测试框架。独立 runner 固定已批准 SDK、合成模拟服务、环境和 oracle，真实接口及上下文路径，记录每项实际结果。未执行。

| ID | 前置 / 操作 | 通过及失败判据 |
| --- | --- | --- |
| GEN-01 | A-track 已知平台及公共 SDK；企业特定字段/流程不同 | 复用现有已批准资产，企业私有语义隔离，交付差异证据；复制/重写 SDK 或套用错误语义失败 |
| GEN-02 | B-track 指定无文档 Web；无现成 Profile/映射 | 从获准观察与核实生成真实可构建 TS 候选，实际 HTTP/Context 独立 oracle 通过；直接提供答案、硬编码或读取 oracle 不算通过 |
| GEN-03 | 先固定 oracle，冻结候选；随机化/保留 ID、页序、状态组合 | 隐藏输入独立期望一致；测试控制面不可访问，harness/期望无被测实现生成；已揭示样本不冒充盲测 |
| GEN-04 | SDK/制品/metadata/lock 摘要绑定；替换 JS 或同版本内容 | 可信报告与审批拒绝不一致产物；候选不能自报 approved；实际通过产物与待安装产物一致 |
| GEN-05 | 缺业务日期/状态证据或两企业相同字段异义 | 保持 unknown、形成可核实问题；不虚构正式完成/原排期；明确受影响范围 |
| GEN-06 | 部分能力报告如 §7，尝试启用失败项及依赖项 | 仅独立通过且明确批准能力可用；未通过输出被阻断；依赖或范围不可绕过 |
| GEN-07 | 模拟同账号合法/其他账号 ACL、会话过期、撤权/在途请求 | 无跨账号事实/关系/计数泄漏；失效诊断及旧 epoch 拒绝；不当空结果 |
| GEN-08 | 生成代码含未批准 import、顶层副作用、秘密访问或超预算；真实权限隔离测试 | 静态/隔离执行阻断并诊断，候选环境无真实秘密，其他任务可继续；无有效隔离不能宣称通过 |
| GEN-09 | 构建/验证失败、取消、预算耗尽、恢复时 Profile/SDK 变化 | 保存最小检查点；停止/拒绝迟到结果；重核许可，变化产生新候选及复验；不无限自动修复 |
| GEN-10 | 合法 JSON 但错误业务规则；部署成功/可见任务全完成但正式需求未完成 | V2 可过、V3 必失败；独立禁止输出断言有效；加入错误映射变体测试验证 oracle 能检出 |
| GEN-11 | 未支持扩展、旧消费者/定义无权限、授权基本视图 | 安全投影与限制，身份/证据/版本正确；禁止私有定义和隐藏数据泄漏；完整 #13 后续验收不提前宣称 |
| GEN-12 | 审批后改源码、换依赖或取消批准，再请求激活 | 拒绝旧报告/批准；批准不等于安装、个人权限或发布；更新走 ED06/07 |

证据：实际工具/Agent 版本、生成次数和人工核实次数、累计耗时/成本（观察项，无先验硬阈值）、复用资产及差异、输入/候选/SDK/锁/测试及 oracle 摘要、独立授权检查、实际 HTTP/Context 结果与禁止输出断言、测试通过/失败/跳过、环境/命令/提交 SHA。真实内网 FR12 与真实宿主单列，模拟不代替；FR04/05/08 主映射，FR02/03/09 对应已涉及切片，不擅增第一代门槛。

## 9. 决策与 T-DoD

已确认的设计方向：① Builder 是可复用 Skill+工程控制，不另造编码 Agent；② 产出独立 TS 工程、精确候选构建及静态 metadata；③ 验收域及 oracle 权限独立，开发/隐藏样本分离；④ 四层报告、硬安全门、按能力精确审批；⑤ 有界反馈/修正/恢复，未证实不得发布。待确认具体签名、实际工具/隔离、oracle 私有存储可用性、构建工具及依赖精确版本。#9 提供经实证 SDK 和隔离基线；#10 实施时验收方独立创建/封存 oracle，不得由 Builder 单方负责；#11/ED06 细化安装、签名/可信来源、审批存储、升级；ED05 细化 Runtime 事务及局部提交；ED07 验证知识修订。若实际无法建立独立域，盲测阻塞而非降低 FR05；若隔离不满足，未信任代码执行阻塞。Codex 自主选择局部工具、测试框架、文件布局；不默认访问真实企业或新增依赖。

TD01 Open（既有范围终审）；TD02 Open（§2/6 信任分区及图）；TD03 Open（§3/5 工件与报告契约候选）；TD04 Open（§4 时序/状态及异常，ED05/06/07）；TD05 Open（§1/6/7 成熟对照、公开样例及独立盲测设计）；TD06 Open（§8 GEN01–12 与原验收，未执行/未封存 oracle）；TD07 Open（本节候选及阻塞路径）；TD08 Open（GitHub 索引、#10 关联，专项整体审查待完成）。四张 Mermaid 源已归档，未实际渲染验证；不宣称 Theory Complete/Task Ready，不改变工程授权。
