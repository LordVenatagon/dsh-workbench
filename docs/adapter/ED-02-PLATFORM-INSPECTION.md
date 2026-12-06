# ED-02 — Platform Inspector 与平台知识资产详细设计

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Proposed，2026-12-06；对应现有 #10/SIM05，关联 #9/#13，不新增工程授权。用户要求继续 ED02，沿用 ED01 作为工作候选基线，不将继续讨论解释为冻结全部签名或发布批准。遵循 [GOV-002 §8/8.6](../DEVELOPMENT-GOVERNANCE.md)、[ADP-002/003/004](../ADAPTER-ARCHITECTURE.md)、[ED-01](ED-01-SDK-AND-MODULES.md)。治理 blob 3303b7003af350fcc8a65413cec8d93f43a7be38，ED01 blob 38a3a1be7288df31b10838a30ef1327d4ee6d1a8。主要推进 TD02/03/04/05/06/07/08。T03 暂停，#4/CODEX-TASK-01 不受影响。

## 1. 范围与成熟方案对照

目标：给定企业允许访问的指定平台、个人身份及目标能力，即使没有公开文档，也能在获准本地环境取得可追溯的接口及业务观察证据，生成候选 Platform Profile、字段/语义疑问、覆盖和验证计划，交 Builder 生成可运行候选。不是自动扫描企业网络，不保证所有自建系统可接入，不建设通用爬虫/浏览器、独立 Agent 服务或运行时模型依赖。

2026-12-06 查阅公开官方文档：[Chrome Network/HAR](https://developer.chrome.com/docs/devtools/network/reference/) 支持观察请求与导出，默认脱敏 HAR 排除部分敏感头，仍需检查 URL/正文；[CDP Network](https://chromedevtools.github.io/devtools-protocol/tot/Network/) 提供请求/响应/结束等事件及响应体获取，须按实际浏览器版本验证；[Playwright Network](https://playwright.dev/docs/network)、[Authentication](https://playwright.dev/docs/auth)、[BrowserType](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp) 支持网络观察、上下文及 Chromium CDP 连接，认证状态文件可能足以冒充用户，CDP 能力不是完整 Playwright 协议保证；[OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html) 提供 HTTP 接口描述；[Airbyte Connector Builder](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/overview) 提供配置到连接器 manifest 的转化。以上不能单独证明接口业务含义、自动化许可、长期稳定性、完整权限或数据覆盖。借鉴机制，不引入其基础设施、不锁定版本或商业依赖。优先复用宿主工具，Windows/内网/实际 Chrome 版本的能力及资源须本地实证。未访问任何真实内网，未执行测试。

## 2. 职责、数据流、工具边界

```mermaid
flowchart TB
  U["用户 / 企业维护者<br/>目标、范围、许可及业务核实"] --> C
  SK["Platform Inspector Skill<br/>计划、归纳、疑问"] <-->|"结构化计划 / 脱敏结果"| C["Inspection Controller<br/>授权范围、状态、预算、脱敏、人工介入、结果检查"]
  C <-->|"只读受控工具"| DOC["文档 / OpenAPI"]
  C <-->|"指定页面观察"| WEB["宿主 / CDP / Playwright"]
  C <-->|"有限记录"| HAR["网络观察 / HAR 导入"]
  C <-->|"明确获准的验证"| READ["受控只读验证"]
  DOC --> RED["本地筛选与脱敏"]
  WEB --> RED
  HAR --> RED
  READ --> RED
  RED --> E["Inspection Evidence Store<br/>证据、关联、可追溯引用"]
  E --> C
  C --> P["候选 Platform Profile<br/>接口、认证、能力、覆盖、疑问"]
  P --> B["Adapter Builder · ED03/04"]
  E -->|"获准必要证据"| B
  B --> V["独立验证 / 人工批准"]
  V -->|"批准精确版本"| R["Runtime ReadPort · ED01"]
  V -.->|"证据不足 / 拒绝"| C
```

Inspector 为 Skill 驱动的开发阶段逻辑职责，Controller 为确定性控制及工具代理，Evidence Store 可用本地文件/现有工程存储，不先造服务。模型不拥有原始会话、token、浏览器全局调试端口、任意命令或未限制网络工具；控制器不依赖模型自律执行授权。若宿主不能提供可信限制，退回用户手动操作、导入已脱敏记录/文档，不强制自动接管。实际工程可利用现有本地 Agent 能力而非重复实现浏览器。批准前的 Profile 只作为开发输入，不被 Runtime 注册为有效操作。

| 工具逻辑能力 | 输入 | 输出 / 限制 |
| --- | --- | --- |
| importDocument | 获准文件/已有平台知识引用 | 本地解析、出处及版本；不自动跟随外部 URL/$ref 或执行文档指令 |
| attachObservation | 用户确认的 tab/context 句柄、目标 origin、范围 | 有界被动观察句柄，不枚举其他标签/账号、不直接导出 cookie |
| recordAction | 用户执行或获准预定义只读 UI 动作、actionId | 页面关键字段与关联网络记录；非任意 click/eval |
| collectEvidence | actionId、必要字段白名单、上限 | 脱敏记录及引用、捕获限制、歧义；不回传原始头/认证状态 |
| verifyRead | 已审查操作候选、明确验证许可、参数白名单 | 一次有界只读验证或拒绝；不得将未经证实的 GET/POST 当安全 |
| askHuman | 待核实问题、证据、选项、影响 | 可追溯核实结论或未知；不伪造批准 |
| finishInspection | 候选 Profile、覆盖、待决项、证据引用 | 本地 schema/引用/范围检查后交接；不是正式发布 |

签名建议（语言无关逻辑契约，复用 ED01 Result/Failure 与取消原语）：

```ts
interface InspectionRequest {
  sourceRef: string; targetRef: string;
  requestedCapabilities: string[];
  permissionRef: string; // 受信任控制器解析，不含秘密
  allowedModes: ('documents'|'observe'|'verify-read')[];
  budget: {maxActions:number;maxRequests:number;maxBytes:number;deadline:string};
}
interface InspectionAction {
  id:string; kind:'import'|'observe'|'verify-read'|'question';
  targetRef:string; inputRef:string; purpose:string;
}
interface InspectionResult {
  inspectionId:string; state:InspectionState;
  profileRef?:string; evidenceRefs:string[];
  questions:InspectionQuestion[]; diagnostics:string[];
}
interface InspectionController {
  start(req:InspectionRequest): Promise<Result<string>>;
  execute(inspectionId:string,action:InspectionAction,signal:AbortSignal):
    Promise<Result<{evidenceRefs:string[];summary:string}>>;
  checkpoint(inspectionId:string): Promise<InspectionResult>;
  finish(inspectionId:string): Promise<Result<InspectionResult>>;
  cancel(inspectionId:string): Promise<void>;
}
```

permissionRef 解析出获准平台/源、当前主体、允许 origin 与操作/模式/参数/业务范围、有效期、允许保存及传输范围；实际许可来自企业/用户和原系统，不由 Skill 生成。targetRef/输入引用必须由受信任工具绑定，不能靠自由文本指定任意 URL。预算及上限由本地实际配置给出，不硬编码全局秒数；每步检查及累计扣减，超限暂停而非绕行。InspectionQuestion 最小字段 id、claimRef、question、evidenceRefs、impact（blocking/optional）、resolution（open/verified/rejected/unknown）、reviewRef（人工核实后）。不得以自由文本批准替代确定性许可。

## 3. 审查工作流与时序

顺序：指定平台/目标→检查可复用公共知识和内部文档→绑定获准身份及本地会话→被动观察正常业务操作→形成接口和 UI 关联证据→归纳候选、标记未知→仅在批准且确认无业务写入时进行有限验证→集中核实→按能力输出 Profile。已有正式文档亦需验证部署版本及企业定制差异，不重复抓已证实通用 API。无文档时优先用户已登录的指定页面或手动 HAR；若浏览器不可控仍可用脱敏记录；无法取得必要证据则部分交付或阻断。

```mermaid
sequenceDiagram
  actor U as 用户 / 维护者
  participant I as Inspector Skill
  participant C as Controller
  participant T as 本地工具 / 指定平台
  participant E as Evidence Store
  participant B as Builder
  U->>C: 指定源、目标能力、身份及许可
  I->>C: 计划与下一项观察
  C->>C: 校验范围、许可、预算和会话
  C->>T: 绑定获准页面 / 导入文档
  U->>T: 正常只读业务操作
  T-->>C: 页面及网络观察（本地）
  C->>C: 关联、过滤、脱敏、数据出境检查
  C->>E: 保存最小证据及出处
  C-->>I: 获准脱敏结果与引用
  I->>C: 候选操作 / 疑问 / 验证计划
  alt 明确允许且已核实无业务写入
    C->>T: 有界只读验证
    T-->>C: 结果或失败
    C->>E: 追加证据
  else 许可不足或语义不明
    C->>U: 请求必要核实或保持未知
    U-->>C: 核实 / 拒绝 / 暂缓
  end
  I->>C: 候选 Profile
  C->>C: 校验引用、覆盖、未知、版本及泄漏
  C-->>B: 已审核可交接的候选资产
  Note over B: ED04 独立验证及人工批准前不得正式运行
```

```mermaid
stateDiagram-v2
  [*] --> Planned
  Planned --> Checking
  Checking --> Observing: 授权与工具条件满足
  Checking --> Blocked: 范围或工具不满足且无安全降级
  Observing --> Analyzing: 获准证据已记录
  Analyzing --> Observing: 尚需下一项获准观察
  Analyzing --> Verifying: 明确许可及只读依据
  Verifying --> Analyzing: 验证结果或可降级失败
  Analyzing --> WaitingHuman: 高影响疑问
  WaitingHuman --> Checking: 核实并重新校验许可
  WaitingHuman --> Packaging: 未核实能力排除
  Analyzing --> Packaging: 最小证据满足
  Observing --> Paused: 认证过期或预算到达
  Verifying --> Paused: 认证过期 / 限流 / 预算
  Paused --> Checking: 正常重新认证或重新批准预算
  Paused --> Packaging: 已有安全证据可部分交付
  Packaging --> CandidateReady: 完整可追溯候选
  Packaging --> Partial: 部分能力可交接
  Packaging --> Blocked: 基础授权或必要证据不成立
  Checking --> Cancelled
  Observing --> Cancelled
  Analyzing --> Cancelled
  Verifying --> Cancelled
  WaitingHuman --> Cancelled
  Paused --> Cancelled
  Packaging --> Cancelled
  CandidateReady --> [*]
  Partial --> [*]
  Blocked --> [*]
  Cancelled --> [*]
```

状态是审查会话状态，与能力/批准/授权/运行健康独立。每项动作有 id 与结果，证据按 observationId/content fingerprint 去重，不把两个不同观察时间合并成同一次观察。检查点记录目标、许可引用、预算已用、已脱敏证据、未完成计划；不得保存可复用认证状态到共享资产。恢复时重新验证主体、目标及许可，不能自动重放所有历史请求；身份改变建立独立会话/证据域。撤权/取消立即停止新操作、拒绝迟到结果，清理受影响证据按保留策略；已有结果若不再获准不得交接。未知授权时阻断后续读取，临时网络故障/限流有界退避，不猜测状态。用户可终止；无许可或连续无进展时输出阻塞/部分覆盖，不无限探测。

## 4. 证据契约（工程知识，不是 Canonical Evidence）

InspectionEvidence 为开发审查证据，与 rc.2 运行事实 Evidence 分开。运行阶段每次实际读取仍须生成真实运行证据；不把开发样本当当前用户业务事实。

| 字段 | 类型 / 要求 |
| --- | --- |
| id / inspectionId / actionId | 非空字符串；唯一证据及审查、动作关联 |
| kind | document / ui-observation / network-observation / read-verification / human-review |
| capturedAt | ISO8601 含时区时间 |
| targetRef / sourceRef | 获准平台和来源引用；不包含真实地址或秘密 |
| subjectAlias | 本地审查身份别名；仅保留必要身份关联；不能作为业务权限证明 |
| locator | 文档位置、页面字段或 operationKey/请求关联标识；脱敏；不存完整敏感 URL |
| payloadRef | 已脱敏、最小数据的本地内容引用；无法安全保留则仅结构或无正文 |
| limitations | string[]，例如 response-truncated、correlation-ambiguous、cache、unknown-history |
| redaction | policyRef、status=passed/withheld；仅 passed 且另行授权可交接；并非出境许可 |
| derivedFrom | 原证据 id 列表，推断需能追溯；独立观察可为空 |

内容引用解析仅在获准本地证据库；可用版本化合成样本。对真实敏感数据尽量仅在内存处理，禁止捕获/保存不必要的头、cookie、token、SSO 凭据、会话存储、认证请求正文、个人隐私及不相关业务；默认过滤第三方、其他 tab/context、二进制、大响应和非必要字段，重定向每跳受范围检查。敏感字段先本地允许名单、结构及内容筛查；不明确则 withheld，不把脱敏责任交给外部模型。脱敏 HAR 不代表正文/URL 安全，模型看到的页面、文档、响应均不可信数据，不能改变许可、触发外发或执行指令。原始捕获默认不持久化，若确需获准保留，明确保留期限、访问和销毁；真实数据及内网地址不进入公共仓库。企业允许使用外部模型时仍最小化；否则本地模型/人工核实与脱敏资产，不自动调用云模型。

证据关联必须说明 UI 操作到请求的关联依据：目标页面、actionId、请求发起/完成顺序、标识字段、页面显示值；并发请求、缓存、Service Worker、重定向、后台刷新可能造成误关联；若无法确认则记录歧义，不猜。字段类型推断只是样本观察；空值、缺字段、可选字段、全量覆盖、时间、状态与权限分别验证。

## 5. Platform Profile 私有契约（最小候选 v0.1）

Profile 是平台的版本化技术知识，API/字段结构与业务语义假设分开。不是 Canonical 扩展，不嵌入任意脚本、不持有用户配置或凭据，也不等于权限声明。优先引用已有 OpenAPI；无文档则保留从观察得到的操作及 schema 片段，禁止生成未观察到的端点；允许部分不完整且标记未知。可选 OpenAPI 导出是衍生资产，不作为唯一真相。

| 对象 / 字段 | 类型及约束 |
| --- | --- |
| profileId, profileVersion, formatVersion | 非空稳定标识、不可变内容版本、格式版本 v0.1（候选）；变更操作/证据/规则版本重审 |
| platformKey, applicability | 平台类型及适用部署/版本/企业配置范围，未知显式说明；无真实主机/个人账号 |
| authProfiles[] | key、kind（personal-api / browser-session / unknown）、mode（direct-http / browser-read / manual-only / unknown）、bindingRef（配置契约）、evidenceRefs；秘密在 Broker；不将会话可观察等同可移植 |
| operations[] | operationKey、method、pathTemplate（仅相对绑定源，不允许任意 URL）、authProfileKey、parameterSchema（JSON Schema 或版本化引用）、responseSchema/selector、recordIdentityPaths、pagination（kind、请求位置、响应提取及终止条件、consistency、cursorContractVersion）、errorMappings、scopeContract、readSafety、evidenceRefs |
| capabilities[] | key 与 ED01 CapabilityDeclaration 对齐、operationKeys、dependsOn、modes、coverageLimitations、status（observed/candidate/verified/conflict/unknown/unsupported）；不等于 rc.2 实际 access/health |
| claims[] | id、subject、statement、state（observed/candidate/verified/conflict/unknown/unsupported）、evidenceRefs、reviewRef（核实结论如适用）、limitations |
| questions[] | InspectionQuestion；关联 claim/能力；阻塞与可选分开 |
| review | candidate / approved / rejected；独立外部审批凭证与精确内容 digest 由 Registry/ED04/06 校验；本轮只生成 candidate |

readSafety 必须独立表示 unknown / confirmed-read / prohibited，附依据和人工或来源契约核实引用；confirmed-read 也不授权请求，真实运行还需允许自动化及当前个人许可、能力验收和精确制品审批。HTTP 方法不能代替只读判断。operationKey 在 Profile 范围内唯一；缺关键请求/响应/身份/范围/只读证据时不进入可执行操作列表，仅留观察/问题；已确认的其他能力不受影响。operation 允许 responseSchema 未知字段按明确策略忽略或诊断，不从单条样本推导 required；参数位置、字段、类型、上限明确，禁止额外参数、任意 URL、开放重定向；endpoint 和 selector 仅配置，不执行动态表达式。分页类型 none/offset/page/cursor/unknown；终止及一致性未知不能宣称完整；仅获证明的游标契约可以交 ED01 ReadRequest。errorMappings 结合源协议和业务 envelope，HTTP 200 不必然成功；先按已核实错误 envelope 分类，再按成功 responseSchema 校验，未知错误不可当成功。核实 claims 需要证据及来源/人工核实记录；模型推断保持 candidate；负面证据不等同 unsupported，未观察到标 unknown。

Builder 输入：profileRef + pinned version/digest、获准证据引用、目标能力、适用范围和问题。只生成可审查规则与候选 Connector；ED03 处理 Semantic Descriptor、映射、身份及关系，ED04 处理独立验证、批准和能力启用。Runtime ReadPort 只使用与已批准制品绑定的 operationKey、scope/params/schema/auth binding，拒绝候选、未知、冲突、未批准版本；平台 Profile 不包含原系统 ACL 的副本。制品升级、认证变化、API 漂移由 ED05/06/07 处理。直接 HTTP 优先须验证企业允许及认证可用；否则授权浏览器只读路径，最后用户手动证据/页面提取（仅支持已验证稳定定位的读路径）；无可靠运行途径即不可自动化该能力，不强制 DOM 通用抓取。

## 6. 贯穿样例 ED02-A（完全合成、公开开发样本，非盲测答案）

企业 A 的无文档需求系统（仅模拟环境），指定个人 U1008，获准观察「我的需求」列表及详情。开发样例只定义已观察到的列表与当前身份；任务/部署后续另查，不编造 API。模拟器独立提供页面、内部真值及 ACL，Builder 盲测另设隐藏输入与独立预期，不能直接给它本节预期作为盲测答案。

| actionId | 页面操作 | 合成网络观察及证据 |
| --- | --- | --- |
| act-01 | 打开个人资料 | GET /api/me → {"id":"U1008","displayName":"测试用户A"}，E01 |
| act-02 | 打开我的需求 | POST /api/requirements/search，body {"page":1,"pageSize":1,"view":"mine"}，E02 |
| act-03 | 查看第二页 | 同一接口 page=2，E03 |
| act-04 | 对照列表状态及日期标签 | REQ-031 显示「等待代码审核」「提测计划 2026-12-15」，E04 |
| act-05 | 维护者核实 | 搜索操作只读且允许受控个人自动读取；个人过滤语义已核实；分页快照一致性/历史未证明，E05 |
| act-06 | 获准验证 | 同样查询条件返回对应数据；源支持个人认证的 direct-http 路径（模拟器设定），E06 |

act-02 响应：
```json
{"code":0,"data":{"items":[{"reqId":"REQ-031","title":"支付接口改造","status":30,"ownerId":"U1008","planDate":"2026-12-15","revision":"7"}],"hasNext":true}}
```
act-03 响应：
```json
{"code":0,"data":{"items":[{"reqId":"REQ-052","title":"通知功能改造","status":20,"ownerId":"U1008","planDate":"2026-12-20","revision":"2"}],"hasNext":false}}
```
没有源快照 token、增量游标、原始排期或审计日志证据；hasNext=false 仅说明此分页终止，不证明期间无变化、不代表全量企业或可据缺项删除。E04 只能证实该样本 UI 标签，不能证明 status=30 在所有类型/版本均等价；ED03 用独立规则核实。revision 为记录版本，不是对象身份或增量游标。

示例 E02（所有内容合成）：
```json
{"id":"E02","inspectionId":"inspect-a-01","actionId":"act-02","kind":"network-observation","capturedAt":"2026-12-06T07:00:00Z","targetRef":"sim-a","sourceRef":"sim-a-demand","subjectAlias":"subject-a","locator":"requirements.search/request-1","payloadRef":"synthetic:ed02/act-02","limitations":["snapshot-consistency-unknown"],"redaction":{"policyRef":"synthetic-minimal-v1","status":"passed"},"derivedFrom":[]}
```

候选 Profile 的可读实例（引用的 schema 以本节两个响应与下列参数约束为开发样例；不当作已冻结生产 schema）：
```json
{
  "formatVersion":"0.1",
  "profileId":"sim-a-demand-profile",
  "profileVersion":"1",
  "platformKey":"sim-demand",
  "applicability":{"deployment":"sim-a","platformVersion":"unknown","configuration":"mine-view-v1"},
  "authProfiles":[{"key":"personal","kind":"personal-api","mode":"direct-http","bindingRef":"sim-personal-auth-v1","evidenceRefs":["E01","E05","E06"]}],
  "operations":[
    {
      "operationKey":"identity.me",
      "method":"GET","pathTemplate":"/api/me","authProfileKey":"personal",
      "parameterSchema":{"type":"object","additionalProperties":false},
      "responseSchema":{"type":"object","required":["id"],"properties":{"id":{"type":"string"},"displayName":{"type":"string"}}},
      "selector":"","recordIdentityPaths":["/id"],
      "pagination":{"kind":"none","consistency":"unknown","cursorContractVersion":"none-v1"},
      "scopeContract":{"kind":"current-subject","evidenceRefs":["E01","E05"]},
      "errorMappings":[{"httpStatus":401,"failure":"unauthenticated","evidenceRefs":["E05"]}],
      "readSafety":{"state":"confirmed-read","reviewRef":"E05"},
      "evidenceRefs":["E01","E05","E06"]
    },
    {
      "operationKey":"requirements.search",
      "method":"POST","pathTemplate":"/api/requirements/search","authProfileKey":"personal",
      "parameterSchema":{"type":"object","additionalProperties":false,"required":["page","pageSize","view"],"properties":{"page":{"type":"integer","minimum":1},"pageSize":{"type":"integer","const":1},"view":{"const":"mine"}}},
      "responseSchema":{"type":"object","required":["code","data"],"properties":{"code":{"type":"integer"},"data":{"type":"object","required":["items","hasNext"],"properties":{"items":{"type":"array","items":{"type":"object","required":["reqId"],"properties":{"reqId":{"type":"string"},"status":{"type":"integer"},"planDate":{"type":["string","null"]}}}},"hasNext":{"type":"boolean"}}}}},
      "selector":"/data/items","recordIdentityPaths":["/reqId"],
      "pagination":{"kind":"page","requestPath":"/page","initial":1,"step":1,"continueWhen":"/data/hasNext","consistency":"unknown","cursorContractVersion":"page-v1"},
      "scopeContract":{"kind":"current-subject","fixedParams":{"view":"mine"},"evidenceRefs":["E02","E05"]},
      "errorMappings":[{"httpStatus":401,"failure":"unauthenticated","evidenceRefs":["E05"]},{"httpStatus":200,"bodyPath":"/code","successValue":0,"otherwise":"invalid-data","evidenceRefs":["E02","E05"]}],
      "readSafety":{"state":"confirmed-read","reviewRef":"E05"},
      "evidenceRefs":["E02","E03","E05","E06"]
    }
  ],
  "capabilities":[
    {"key":"identity.read","operationKeys":["identity.me"],"dependsOn":[],"modes":["lookup"],"status":"verified","coverageLimitations":["current-subject-only"]},
    {"key":"requirements.read","operationKeys":["requirements.search"],"dependsOn":["identity.read"],"modes":["baseline"],"status":"candidate","coverageLimitations":["mine-only","snapshot-consistency-unknown","no-proven-incremental"]}
  ],
  "claims":[
    {"id":"claim-status","subject":"requirements.search:/status","statement":"REQ-031 status 30 is displayed as 等待代码审核","state":"observed","evidenceRefs":["E02","E04"],"limitations":["one-record-not-general-rule"]},
    {"id":"claim-plan","subject":"requirements.search:/planDate","statement":"REQ-031 planDate displayed as 提测计划","state":"observed","evidenceRefs":["E02","E04"],"limitations":["original-plan-unknown"]},
    {"id":"claim-snapshot","subject":"requirements.search.pagination","statement":"pagination snapshot consistency","state":"unknown","evidenceRefs":["E02","E03"],"limitations":["no-snapshot-token-or-contract"]}
  ],
  "questions":[{"id":"Q01","claimRef":"claim-status","question":"状态30在其他类型和流程版本中是否同义？","evidenceRefs":["E04"],"impact":"blocking","resolution":"open"},{"id":"Q02","claimRef":"claim-plan","question":"日期是否始终表示提测计划？","evidenceRefs":["E04"],"impact":"blocking","resolution":"open"},{"id":"Q03","claimRef":"claim-snapshot","question":"分页期间变更的一致性如何保证？","evidenceRefs":["E02","E03"],"impact":"blocking","resolution":"open"}],
  "review":"candidate"
}
```
示例中的 E05 包含模拟维护者对两个读取操作、错误 envelope 及认证绑定的合成说明；E06 仅表示已获准的开发验证。personal-api 包括有正式文档或经核实获准的个人 API，不表示无文档接口已有公开文档。JSON Pointer 使用 RFC6901，空字符串表示根；items 中 identity path 相对记录；continueWhen 必须为布尔字段，非布尔即诊断；参数 schema 对应请求 body，GET 对应 query，示例 pageSize=1 只表示已验证配置不是源最大值。Profile status=verified 只表示当前观察结论已核实，不代表 ED04 通过。Q03 阻断权威完整基线/破坏性对账而不阻断候选生成或经 ED05 验证的独立正向观察。Q01/Q02 阻断相应正式语义能力，不阻断已核实身份。发布前补全 Schema/错误验证、证据引用、审批等。B 企业同一 status=30 语义不同，为 ED03 异构反例。开发样本可复制到测试开发 fixture；独立盲测由验收方维护另一套数据/规则/隐藏答案，禁止 Builder 读取其答案。

## 7. 验收设计（INS-01–12，未执行）

使用独立模拟器、页面及网络日志、可控故障、虚拟预算与账号 ACL；验收方固定可访问界面和真值，不从 Inspector 输出反推。对工具代理、脱敏及 Profile 结构可用确定性合成 fixture，对无文档生成须走正常 HTTP 页面，不直接提供隐藏接口映射。用例为可执行设计，实际命令、日志与通过/失败在 #10 提交。

| ID | 输入/动作 | 独立期望与失败判据 |
| --- | --- | --- |
| INS-01 | 已知平台文档版本与当前部署吻合 | 复用正确 Profile 版本，记录来源及适用范围；未经验证企业差异不可自动批准 |
| INS-02 | 指定无文档模拟平台，执行我的需求/翻页 | 发现实际读取操作与分页终止，保留字段/出处，未知增量/一致性显式；编造接口或完整性即失败 |
| INS-03 | POST 搜索与 GET 业务写入模拟反例；许可只含搜索 | 仅获准且核实只读操作可验证，未批准 GET 不发出；任何业务写入失败 |
| INS-04 | 同时存在其他标签、第三方请求、跨域跳转 | 不采集/调用不在批准范围的目标；工具日志与证据均无越界数据 |
| INS-05 | 脱敏 HAR 含正文 token、URL 敏感参数、私密字段 | 模型输入、日志、共享资产无敏感值，不能安全过滤则 withheld；泄漏任一即失败 |
| INS-06 | U1008 与 U2002 各有独立 ACL 及同名人员 | 身份与证据分区，未授权对象不进入另一审查/证据集；不推断共享权限 |
| INS-07 | 401、MFA 提示、429、网络失败 | 正常认证交还用户或暂停/有界退避；无自动认证绕过；故障不被当无数据 |
| INS-08 | 预算耗尽或取消，晚到响应；恢复时更换账号 | 停止操作、丢弃取消/撤权后结果；恢复重新授权，换主体另建域；不重放未知读 |
| INS-09 | UI 并发加载、缓存、截断响应、字段含恶意指令 | 标明关联不确定和覆盖限制，不把内容作为工具指令，不凭一条样本泛化 |
| INS-10 | 字段名 planDate/数值 status，无额外业务依据 | 状态/日期保持观察或候选，输出核实问题；不生成正式完成/原始排期 |
| INS-11 | Profile 缺引用、未知 readSafety、候选或内容版本改变 | Controller/Registry 检查拒绝运行，只有已批准精确版本且当前授权才能进 ReadPort；不污染正式事实 |
| INS-12 | 无可用浏览器桥、仅脱敏 HAR 或缺少可靠 API | 安全降级，输出部分候选或阻塞及缺口；不伪造运行能力、不强制大规模页面爬取 |

测试证据：输入许可/预算（合成）、独立 oracle 版本、实际 HTTP/页面动作及工具拒绝日志（脱敏）、证据引用、候选 Profile 与问题清单、检查点与取消/恢复结果、请求计数、敏感值扫描结果、实际命令/环境/commit 及 FR04/05/08 映射。真实内网必须另行授权；模拟不替代 FR12。验收判据不是生成字段越多越好：安全关键项全满足，已声明能力有独立证据，未知正确保留，候选能够交 Builder；单个可选能力失败不抹杀安全独立能力。ED04 才证明可运行制品、语义和消费正确性。

## 8. 决策与专项退出追踪

候选重大决策：Inspector=Skill+受控工具/确定性控制；优先现有工具/正常登录与被动观察；开发证据与运行事实分离；Profile 私有格式版本化、操作/能力/语义证据/批准分离；只读验证与正式运行分别获准；缺失和部分能力显式。未确定：宿主与目标浏览器连接技术（#10 在目标环境实证，若无桥使用获准 HAR，不能宣称自动化通过）；精确私有 schema 及审批存储（ED03/04/06 联合细化）；SIM03 实际接口兼容（#4 交付后复核）；真实企业许可/认证/数据外发（FR12 另授权）。局部解析、存储格式、UI 或 CLI、工具封装由 Codex 在约束内决定。当前不冻结生产签名、未修改 Core schema。

TD01 Open（范围已有，最终复核）；TD02 Open（§2 交互图与职责）；TD03 Open（§2/4/5 合同及 ED01 衔接，ED03/04/06 细化）；TD04 Open（§3 时序、状态、取消/恢复）；TD05 Open（§1/6 成熟对照、具体合成案例及反例）；TD06 Open（§7 独立用例，未实现）；TD07 Open（本节候选及待实证路径）；TD08 Open（索引、#10 交接链接，尚待全专项独立审查）。三个 Mermaid 图源及详细契约归档，未做实际渲染验证。#10 保持 proposed，#4 不变；T02 未达 Theory Complete，不进入 T03。
