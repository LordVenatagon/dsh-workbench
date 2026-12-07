# DSH WorkNerve — Adaptive Adapter 架构

状态：2026-12-06 Theory Complete；ADP001–007 及 ED01–07/C01–08 已确认，具体局部实现与真实环境仍待工程验证。现行详细行为以 [统一契约](adapter/T02-INTEGRATION-CONTRACT.md) 及 [最终交接审查 §9](adapter/T02-HANDOFF-REVIEW.md) 为准。以 Architecture Baseline 1.0 第 5–8 节为约束，不另造平行协议。

## 职责与边界

Adapter 是面向所有授权消费者的企业业务连接基础设施，不是 Atlas 专用后端。企业正式事实来自授权来源；Agent 活动由宿主 Bridge 提供，本地辅助事实独立。统一语义不强制企业改变流程；标准可扩展，单个 Adapter 可渐进实现能力。

```mermaid
flowchart TD
  Platform[授权企业平台] --> Connector[公共 Connector / 企业扩展]
  Connector --> Runtime[确定性 Runtime]
  Runtime --> Store[Canonical Store / Resolution]
  Store --> Context[授权 Business Context]
  Context --> UI[多层 Workbench]
  Context --> Agent[Agent / 插件]
  Host[Agent Activity Bridge] --> Store
  Local[Local Source] --> Store
  Feedback[人工与运行反馈] --> Skill[Builder / Evolution Skill]
  UI --> Feedback
  Runtime --> Feedback
  Skill --> Project[企业私有适配工程]
  Project --> Review[测试 / 人工核实]
  Review --> Package[版本化制品]
  Package --> Control[Adapter Control Plane]
  Control --> Connector
  Control --> Runtime
```

## 四个逻辑平面

| 平面 | 职责 |
| --- | --- |
| 认知 | Builder/Evolution Skill 审查授权 API、认证、实体、状态、关系、权限、历史、分页、限流及变化；发现缺口并生成候选 |
| 知识 | 企业私有 Skill、语义映射、规则、证据、适用范围、版本、反例及测试 |
| 执行 | SDK/Runtime 确定性采集、归一化、校验、协调、同步及诊断；不要求模型逐次参与同步 |
| 控制 | 注册、制品信任、实例配置、授权绑定、启停、调度协调、健康、更新与回滚；不自行授予业务访问权限 |

公共 Adapter = 通用 Connector + 默认平台语义 + 平台审查 Skill；企业工程通过组合扩展，未知自研平台由通用 Builder 审查。不绕过认证。Acquisition Policy 与 Evolution Policy 独立。企业工程独立维护 manifest、依赖锁、规则、schema、fixtures、测试、迁移及变更记录。

## 数据与交换

覆盖组织/团队/项目/责任、需求与缺陷、任务及依赖、阶段与排期、技术系统、代码与部署、质量与验收、文档与交付物、变化事件及证据。Agent 会话与子任务主要由 Bridge 提供。标准需支持稳定 EntityRef、ExternalIdentity、Relation、Assertion、FactResolution；不强制所有 Adapter 提供所有字段。

沿用 Manifest、Capability、Snapshot、Delta、Evidence、Diagnostic、Locator、Feedback、KnowledgeRevision；Action/Intelligence 预留。稳定 Core、独立 Domain Pack、企业命名空间扩展；schema、语义解释、反例、合规与兼容策略共同治理。未知不可当正常，来源术语与证据保留；属性级权威、推断与事实分离。

## 运行及安全

独立来源游标与标准提交版本；原子提交、幂等、缺口恢复、部分失败安全对账、同版本冲突检测。区分 retire/revoke/evict/retract/backfill/correct/invalidate。撤权立即隔离，授权 epoch 阻止旧在途结果恢复撤权数据；授权先于输出、索引、聚合和模型上下文。凭据仅安全运行时引用，不进入制品；个人认证独立。未知状态、历史回填和映射修正不得伪造业务变化。

## 生命周期与验收

平台认知 → 资产生成 → 合规及反例测试 → 人工核实 → 版本化发布 → 安装与确定性运行 → 多消费者使用 → 人工/系统反馈 → Evolution Skill 改进候选 → 回归及再次审批。反馈不直接修改业务事实或自动发布未核实语义。

优先复用企业 npm/Git/制品仓库或离线包，格式待定。可信发布者、完整性、依赖审查、兼容、安装升级、回滚、身份和个人状态迁移均需验证；回滚不能恢复已撤权数据。企业私有样本默认不分发，不默认跨企业共享，不未经授权外发。

第一代至少验证真实授权接入、部分能力运行、异构语义映射、公共依赖升级与企业扩展、两用户隔离、失败回滚、人工反馈发布闭环及 UI 关闭后的独立消费（按宿主能力验证）。SIM-03 为下一工程切片，模拟结果不替代生产验收。

## 内部职责与依赖

以下是已确认的逻辑分工，不强制独立进程、包或微服务。具体接口在工程切片中用 ADR 验证。

| 平面 | 职责单元 | 边界 |
| --- | --- | --- |
| 认知 | Platform Inspector / Builder / Evolution / Knowledge Discovery | 授权平台审查、证据发现、候选生成与影响分析；不能批准自己生成的语义 |
| 知识 | Platform Profile / 企业映射规则 / 证据与反例 / 合规样本 | 版本化、可审查、可复用；公共与企业知识隔离 |
| 执行 | Connector / Authentication / Acquisition Scheduler | 原始协议、凭据引用、分页、轮询及事件提示；不把网络状态等同业务状态 |
| 执行 | Normalization / Identity & Relationship Resolution / Validation | 保留来源，确定性解释、身份绑定、关系候选及校验；信任策略由受信任 Runtime/Store 执行 |
| 执行 | Synchronization / Diagnostics | 原子提交、重试、持久恢复、诊断与反馈 |
| 控制 | Registry / Instance Manager / Lifecycle / Package Trust / Health | 安装配置、运行协调、权限引用、升级回滚、能力健康；不直接覆盖 Canonical 事实 |

Protocol 不依赖任何上述实现；公共 Adapter 不引用企业私有规则；Context 通过授权边界消费 Store。Connector 与 Adapter 映射分离，公共连接能力可组合复用。

### 软件包、运行实例及来源

| 对象 | 语义 |
| --- | --- |
| Adapter Package | 不可变版本化代码及知识制品，声明依赖、协议兼容、能力及运行权限 |
| Adapter Installation | 某宿主/环境实际安装的制品和版本 |
| Adapter Instance | 配置后的运行实例及采集策略；同一安装可服务多个实例 |
| Source Instance | 可持久识别的实际业务来源；身份不随制品升级或凭据轮换改变 |
| Authorization Context | 具体用户、来源、范围、权限及 epoch；不能由安装状态推导 |
| Runtime State | 按来源/授权范围分区的水位、提交版本、健康、任务及错误状态 |

一套制品可以连接多套平台实例；实际来源与连接配置并不必然一一对应，需验证共享来源、多账号及迁移时的稳定身份。不同账号绝不因复用软件包或连接地址而共享越权数据。安装/升级、认证失效、权限撤销、暂停、退役和卸载分别建模；卸载不等同企业对象删除。详见 [接入与运行生命周期](INTEGRATION-LIFECYCLE.md)。

### 跨平台关系解析

身份等价与业务关系必须分离；MR、构建、部署、测试及会话可以关联同一需求但不是同一实体。规则优先采用来源显式关系和经核实的共享标识；企业规则可解析分支、提交、文档编号等，限定来源、作用域与匹配条件。名称或文本相似不能自动合并身份。

关系记录包含端点稳定引用、类型、上下文、来源/证据、规则版本、有效时间及事实/推断/人工确认状态。模型可提出候选，不直接成为正式事实；证据不足或一对多歧义保留待确认，允许否决、修正、撤销、重算和追溯。关系重算不伪造业务事件；权限过滤覆盖端点、边、计数、查询及衍生上下文。当前 Relation 固定类型枚举及 G2/G5/G6 是验证入口，不能以本节直接宣称协议已经支持完整扩展。

## 智能生成与独立验证

Builder/Evolution 的核心验收是实际产生可运行且可审查的适配候选，而非输出文档或复述 schema。审查输入须明确授权平台、样本、接口契约及禁止范围；输出包括能力档案、映射与来源证据、未决疑问、生成代码/规则、合规测试、迁移与变更说明。

| 场景 | 独立验证重点 |
| --- | --- |
| 已知公共平台 | 复用而非重复造轮子；企业差异不污染公共资产 |
| 自定义字段/状态 | 根据证据理解上下文、条件及反例；不能将同名状态等价 |
| 指定的未知模拟平台 | 仅提供授权 API、文档和原始样本，不预置映射；独立 oracle 验证生成候选 |
| API 漂移 | 定位受影响能力与规则，旧事实安全降级、生成修复候选 |
| 人工/自动反馈 | 追溯版本与证据，回放测试，人工批准后发布 |
| 证据不足 | 标注未知或要求核实，不编造字段、状态或接口 |

独立测试集/预期不得由被测 Builder 的输出反推；保留盲测、反例和人工审核记录。平台文档及原始业务数据均视为不可信输入，不得诱导模型越权执行或外发。SIM-05 承担该验证，SIM-03 不实现完整 Builder。指定未知平台的授权接入不等于未来自动探索未指定平台。

## 长期运行与供应链

- 调度按来源、权限和业务优先级有界并发，支持取消、退避、限流、公平性；宿主启停、休眠恢复与重启不丢同步状态。
- 资源预算与测量覆盖 CPU、内存、磁盘、网络、同步延迟、数据陈旧、失败率和模型调用；数值阈值由目标宿主及实测负载决定。一个 Adapter 失败不得阻断其他授权来源。
- 制品真实性、依赖锁、许可证、完整性、运行权限声明与执行隔离必须共同审查；签名/可信发布者机制待验证，哈希不是身份认证。生成代码不得未经审核直接执行于生产。
- 最小网络/文件/进程权限、凭据保护、日志脱敏、缓存分区及保留清理；无法提供安全隔离时不得宣称可运行不可信代码。撤权独立于普通同步和回滚。
- 明确健康、来源陈旧、能力不支持与授权失效，保留最后可信事实时必须满足现行授权并标注时效；恢复失败时不默默显示为正常。
- 崩溃恢复、迁移回滚、备份/恢复、日志增长与资源泄漏须有可复现测试。优先轻量本地模块化；不预设中心服务、容器或消息中间件。

集中验收见 [第一代发布门槛](FIRST-RELEASE-GATES.md)；消费边界见 [Business Context](BUSINESS-CONTEXT.md)。

## 语义发现与兼容消费

遵循 [SEM-006A](BUSINESS-SEMANTICS.md#sem-006a语义发现与动态消费accepted-direction2026-12-06)：平台 Adapter 发现并交付业务映射及经核实的语义描述契约。Semantic Registry 与 Canonical Compatibility Layer 负责批准定义、版本及消费者投影，不新增业务权威，不要求第二套 Runtime。UI 时间线/业务层级及 Agent 上下文共享语义定义；具体契约、实现与验证仍待设计，不扩大 SIM-03。

## 来源身份与个人感知范围

遵循 [SEM-007 补充](BUSINESS-SEMANTICS.md)：Adapter 继承来源业务权限，优先使用个人授权和必要范围查询；发现可证实的个人账号、职责、参与及业务关系，提供给 Perception/Context，不复制企业 RBAC，不把角色作为授权提升依据。共享制品不共享个人数据。区分来源授权、采集覆盖、个人关注与任务上下文；过滤或关注调整不等于源删除或撤权。来源能力不足时显式声明覆盖和身份未知；已知撤权立即失效，检测延迟取决于来源能力。基础规则、复杂度及接口待 T02/T03 细化，不新增当前工程任务。




## T02 总览：已确认的架构与闭环（2026-12-06）

ADP-001–007 理论方向全部 Accepted；实现、测试和实际平台验收仍开放。用户要求进一步补足工程详细设计，见 [T02 工程准备度审查与 ED-01–07](ADAPTER-ENGINEERING-DESIGN.md)；总体架构不等于后续工程任务 ready。下图为对话中用户确认的整体架构及演进环的 GitHub 原生 Mermaid 版本。方框为逻辑职责，非独立服务或固定目录。

```mermaid
flowchart TB
  subgraph KNOW["设计与认知层 · 授权企业开发环境"]
    INS["Platform Inspector"]
    BLD["Adapter Builder"]
    SEM["Semantic Descriptor"]
    VAL["Independent Validator"]
    INS --> BLD
    BLD --> SEM
    BLD --> VAL
    SEM --> VAL
  end
  VAL -->|"人工核实 / 版本化发布"| PKG["企业 Adapter 制品<br/>连接能力 · 映射规则 · 企业业务知识"]
  SRC["原业务系统 · 个人授权"] --> RUN
  ID["Business Identity<br/>职责 · 关联 · 关注"] --> RUN
  PKG --> RUN["Adapter Runtime<br/>采集策略 · 确定性执行 · 生命周期"]
  RUN --> CAN["Canonical Protocol + Store + Compatibility Layer<br/>统一业务事实与语义"]
  CAN --> CTX["Business Context · 授权消费"]
  CTX --> UI["Workbench / Perception"]
  CTX --> AG["Agent / 其他授权消费者"]
  UI --> FB["Feedback + Evolution Skill<br/>证据 · 纠偏 · 候选"]
  AG --> FB
  RUN --> FB
  FB -->|"获准重新审查 / 局部修正"| INS
  FB -->|"差异候选"| BLD
  UI -.->|"相关性与时效提示"| RUN
```

```mermaid
flowchart LR
  A["平台认知<br/>发现接口与语义"] --> B["生成 Adapter<br/>规则、代码及知识"]
  B --> C["独立验证<br/>测试与人工核实"]
  C --> D["发布与运行<br/>企业共享制品"]
  D --> E["问题发现<br/>人工及运行反馈"]
  E --> F["认知修正<br/>Evolution Skill"]
  F --> A
  F -.-> K["持续积累<br/>经核实的企业业务认知"]
  K -.-> B
```

T02 工程任务以关联 GitHub 需求及任务 Issue 为入口，沿用既有 SIM/FR；理论确认不等于执行批准。图及 ADP 规范是工程设计依据，不改变 CODEX-TASK-01、冻结 Atlas 或协议候选。第一代不建设通用业务领域作用域、市场、中心化调度或反馈平台。

## T02 理论建设路线（Accepted direction，2026-12-06）

T01 总体架构方向已确认，按 GOV-002 另行审查既有资产，工程验证保持开放。T02 七轮已确认方向：T02.1 能力分层与资产组合；T02.2 授权平台审查与证据发现；T02.3 业务语义、个人身份和映射生成；T02.4 独立验证与部分能力发布；T02.5 采集执行、覆盖与增量；T02.6 企业制品分发、升级及兼容；T02.7 反馈演进及端到端反向验证。沿用 SIM03–08，不建立平行工程路线。

### ADP-001：能力分层与资产组合（Accepted direction，2026-12-06）

沿用四逻辑平面，不新建独立服务。区分可复用的连接能力（认证、传输、分页、增量等）、平台知识（API、平台默认数据结构和行为）、企业业务知识（需求阶段、身份、职责、关联、语义描述及权威规则）、个人配置（授权引用、关注范围、采集偏好）。公共平台 Adapter 可组合前三者中的公共部分；企业工程按需复用或补充连接、覆盖平台映射、注册私有语义，保持可审计依赖和证据。个人配置独立于分发资产，不要求为每个账号重新生成制品。Canonical Compatibility Layer 是协议/消费职责，不等同再次接入来源。优先声明式规则；难以表达时允许受控可测试代码，不先设计通用 DSL。Builder 在授权审查中生成候选资产，独立验证及人工核实后发布；Runtime 不依赖逐次模型调用。继承来源权限，不复制企业 RBAC；角色用于感知范围而非授权。当前版本仅在需求、任务及关联活动和 Agent 上下文内验证，不纳入通用领域作用域。

公开对照（2026-12-06）：[Airbyte Connector Builder](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/overview)、[custom components](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/custom-components)、[AI Assistant](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/ai-assist)：声明式连接及代码补充、AI 辅助生成，不能据此推定企业语义可自动核实；[Meltano integration](https://docs.meltano.com/guide/integration)：发现、字段选择和同步状态分离；[Backstage external integrations](https://backstage.io/docs/features/software-catalog/external-integrations/) 与 [entity lifecycle](https://backstage.io/docs/features/software-catalog/life-of-an-entity/)：采集和实体处理分工；[OpenAPI](https://swagger.io/specification/v3/)：接口描述可供机器读取，但企业特定流程与实际数据权限仍需证据。仅借鉴机制，不选定依赖，不承诺上述产品全部功能免费开源。

反例：两企业均使用 Jira 但相同状态名含义不同；平台升级改变分页而企业语义不变；个人角色/关注改变但制品无需重发；企业未暴露历史接口仍可提供当前事实；同一企业两来源共同承载需求与部署，公共连接器不应硬编码跨系统规则。SIM04/05/06 后续实证；当前仅公开文档对照及候选设计，未运行测试、未授权代码或改变 FR。

### ADP-002：授权平台审查与无公开文档接入（Accepted direction，2026-12-06；实现待验证）

企业内部自建、非公开平台是第一代智能 Adapter 的主要目标场景，不以公开 API 文档或 SDK 为前提。用户指定平台、授权身份及审查范围，优先复用企业提供的接口/文档；缺文档时可观察合法浏览器会话中的正常只读业务操作和网络请求，发现实际接口并生成独立企业适配工程。仅限企业允许的访问与自动化，不绕过认证、访问限制、MFA 或反自动化机制，不默认探测未指定接口或跨域资源。页面提取作为接口不可直接使用时的可选降级路径，不承诺通用支持。

审查输入可组合：已有公共平台知识、授权内部文档/OpenAPI、用户提供的脱敏 HAR 或网络记录、受控浏览器观察（CDP/Playwright/宿主现有能力）、页面业务术语和人工说明。优先被动观察，主动验证只针对已明确允许且确认无业务写入副作用的操作，不能仅凭 HTTP GET/POST 判断读写。只采集指定来源及必要字段；HAR 默认脱敏仍需检查 URL、请求/响应体和企业数据，凭据及认证状态仅保留在本地受控运行时，不进入模型提示、日志、测试样本、共享资产或 GitHub。内网审查在可访问的授权本地环境实施，模型外发需企业允许，否则使用本地模型或人工脱敏证据；当前 ChatGPT 不访问实际企业内网。

候选流程：限定审查目标 → 观察页面与对应请求 → 归纳接口、参数、响应结构、身份机制、分页/增量、错误及能力覆盖 → 形成可追溯 API Profile、业务语义候选与映射 → 生成 Connector/Adapter、Semantic Descriptor、独立样本及测试 → 人工核实、受控运行、版本化分发。证据分离：观测行为、推断、已核实规则、不支持/未观察到分别记录；单次请求不能证明接口稳定、历史完整、权限或业务含义。跨账号/角色差异用独立授权测试身份验证。

执行路径优先级候选：企业批准的正式 API；经批准的已观测只读内部 API（使用个人受支持认证）；必要时依赖用户授权的浏览器会话执行只读查询；再降级为授权页面提取。不能因可观察就推定可独立调用或长期自动化；会话过期/验证码/MFA需用户按正常流程重新认证；无法满足条件时声明能力缺失。发现工具与日常执行分离，优先轻量 HTTP runtime，不强制持久浏览器或每次模型调用。个人身份与关注范围优先在来源查询收敛，允许必要依赖查询。浏览器依赖、客户端版本兼容与资源预算须实际验证。

公开对照： [Chrome DevTools Network/HAR](https://developer.chrome.com/docs/devtools/network/reference/)、[CDP Network](https://chromedevtools.github.io/devtools-protocol/tot/Network/)、[Playwright Network](https://playwright.dev/docs/network)、[API testing](https://playwright.dev/docs/api-testing)、[Authentication](https://playwright.dev/docs/auth)、[Airbyte Connector Builder](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/overview)。仅借鉴观察和连接器生成机制，未选定依赖，CDP/Playwright 与实际宿主/浏览器版本待验证。

SIM05 既有独立未知平台盲测建议增加无文档路径：提供授权模拟 Web 页面及普通业务操作，不提供预制映射或接口契约；独立 oracle 验证生成制品的身份、需求/任务、状态、分页、关联、部分覆盖及会话失效。验证至少一种内部平台路径，其他能力按实际支持声明，不修改既有 FR、Schema 或当前 SIM03 授权；未实际运行平台或测试。


### ADP-003：业务语义、个人身份与映射生成（Accepted direction，2026-12-06）

以 SEM-001–007A、ADP-001/002 为约束。Builder 将授权审查证据转换为可审查、版本化、可执行的映射知识资产，而不是每次同步由模型解释原始数据。逻辑分三层：结构理解（字段、标识、类型、关联、时间精度）；业务理解（实体含义、状态维度、阶段、排期、来源权威、扩展语义）；个人业务理解（当前认证主体、来源身份绑定、职责/参与、必要关联、关注范围）。不新增需求上层管理或通用业务作用域。

证据应组合来源正式契约/字典、页面及对应 API、独立不同状态/角色/生命周期样本、用户或业务人员核实。字段名、单个样本、模型推断不单独证明业务含义。区分已观察、候选、已核实、冲突、未知/未支持；未经批准候选不成为正式映射。用户集中核实高影响语义、歧义和反例，不要求逐字段重复确认已可靠证实且适用的规则；正式发布仍需人工批准。人工说明须注明适用范围、版本和证据，不自动覆盖正式来源事实。

映射资产记录来源定位（接口/字段或页面）、目标标准语义 ID、条件及转换、缺失/未知/冲突处理、来源权威适用范围、证据、规则版本、正反例；优先已有 Core/扩展注册、声明式规则，必要时受控测试代码，不造通用 DSL。发现新语义时先检查是否可复用既有定义；不能等价则生成企业私有 Semantic Descriptor，声明基础类型、适用范围、规则约束、投影提示及上下文解释，按 SEM-006A 审批与版本化。若只能部分映射，则声明覆盖、保留经授权必要来源证据并降级，而非强制补齐或阻断其他安全能力。

个人身份由每个来源的授权当前主体及稳定引用获得，经明确绑定或可核实共享标识建立跨平台关联；同名/邮箱相似不自动合并。登录身份、业务职责、数据权限、个人关注独立。发现负责人/执行者/参与者/依赖等事实，不默认负责人等于开发者或登录角色等于实际职责。个人配置不进入共享制品；Adapter 输出关系与证据和必要查询能力，Perception 负责默认关注，Context 负责任务范围，均不能扩大授权。无可靠身份映射时允许人工核实及手动关注，标记不完整。关联优先来源显式链接、经核实的共享 ID/规则；文本相似仅候选，关联不传递权限、完成性或身份等价。

例：自建平台 status=30、devFlag=1、planDate 可能分别为开发阶段、子活动结束、提测计划；不凭名称推断完成或时间归属。企业审核扩展只在经核实规则下解释阻塞，UI 不强制加入主阶段，Agent 消费匹配版本语义及授权事实。GitHub Issue API 同时包含 PR、创建者及 assignees，不能把 API 对象类型或参与关系直接等价为需求/负责人。Backstage descriptor 与处理生成关系启发分离定义及关系处理，不采用其全域目录模型。

公开对照（2026-12-06）：[Jira resolution best practices](https://support.atlassian.com/jira/kb/best-practices-on-using-the-resolution-field-in-jira-cloud/)、[reopened resolution](https://support.atlassian.com/jira/kb/clear-the-resolution-field-when-an-issue-is-reopened-in-jira/)、[GitHub issue API](https://docs.github.com/en/rest/issues/issues)、[assignees](https://docs.github.com/en/rest/issues/assignees)、[Backstage descriptors](https://backstage.io/docs/features/software-catalog/descriptor-format/)。公开文档说明语义差异与关系生成机制，不能证明 DSH 已实现。

SIM04/05/07 候选验证：同名状态异义、数值状态无字典、缺失日期语义、状态冲突、同名人员、创建者非负责人、多职责、身份未知、误关联、扩展审核规则、部分能力、模型提示注入。独立 oracle 验证语义与预期事实，生成样本不能作为唯一验收依据。当前未运行平台、测试或变更代码/Schema/FR/SIM03。T02.4 进一步定义验证与发布机制。


### ADP-004：独立验证与渐进发布（Accepted direction，2026-12-06）

沿用 FR-01/02/03/04/05/06/07/08/09/10/12 与 SIM04–07，定义 Adapter 候选验证方法，不新增发布门槛或当前工程授权。四层验证：L1 连接/采集（授权身份、分页、重试、完整性、会话失效）；L2 协议/合规（schema、稳定身份、引用、版本、覆盖、增量和异常）；L3 业务语义（状态、时间、职责、身份及关联、权威、企业规则与扩展）；L4 消费（Atlas 需求观察、个人感知、事件及授权 Agent 上下文的一致性、未知和兼容降级）。通过低层不代表高层通过；任何权限/凭据/隔离基础缺陷不得通过部分发布规避。

Independent Validator 是逻辑职责，非必须独立模型/服务。独立 oracle 来源为模拟平台预置真值、未经 Builder 输出反推的保留测试集、来源页面与 API 同时段记录、业务人员核实及来源正式契约。Builder 可以生成开发测试，但不得编辑独立预期来迎合实现；不同模型一致不等于证据。区分独立事实与推断，页面自身也可能错误；冲突未核实不得升级为正式结论。以固定样本、规则版本、来源时间和测试身份比对，避免异步变化被误判；真实平台仅获准只读验证，不创建测试业务或擅自变更状态。独立样本按权限脱敏保留，不共享真实私密记录。

独立测试包括正反例、未见样本、时间序列/变化回放、身份与多角色、部分数据覆盖、扩展语义消费、分页和增量丢失/乱序、接口漂移、权限撤销、未知状态及历史缺失。关键误判示例：审核通过≠上线成功；首次观测排期≠原始排期；同名人员≠同一人；任务 A 结束≠需求完成；未取得数据≠删除。验证报告按能力和证据记录通过/失败/未验证/不支持、适用范围、版本、测试环境、覆盖、已知限制、依赖、复现路径；不以总分掩盖关键失败。量化阈值随实际样本确认，不假造通用准确率。

渐进发布：候选→离线合规与独立回放→人工核实歧义与批准→受控个人试运行（可选隔离影子投影，禁止候选结果污染正式事实、通知、Agent 上下文）→按能力启用→运行监测/反馈→升级或回退。影子运行优先复用同一份授权采集输入，不默认重复向源请求。新装与升级均需要声明能力及依赖；可独立且已核实的能力允许使用，未验证能力默认不作为正式事实消费，依赖未通过则关联能力不可启用。可选能力失败不阻断无关安全能力；核心身份/授权/完整性失败阻断受影响范围。不能将没有排期历史、未支持测试部署等解释为无变化或成功。部分能力是单个 Adapter 渐进成熟机制，不降低第一代整体 FR，真实试运行不能取代独立模拟/合规测试，模拟不能代替真实验收。人工审核以高影响差异、证据和覆盖报告为重点，不要求手工检查每条记录。

公开对照（2026-12-06）：[Airbyte connector testing](https://docs.airbyte.com/platform/connector-development/testing-connectors) 及 [acceptance reference](https://docs.airbyte.com/platform/connector-development/testing-connectors/connector-acceptance-tests-reference) 提供通用连接器读取、发现及增量测试；[Pact consumer tests](https://docs.pact.io/consumer) 区分契约测试与提供方功能测试；[Google SRE canarying](https://sre.google/workbook/canarying-releases/) 说明实际运行的渐进验证价值。仅借鉴机制，不引入额外服务或依赖；这些机制不证明企业业务语义正确。当前为静态研究与候选设计，未运行测试、未修改协议/代码/FR/SIM03。


### ADP-005：确定性运行、采集范围与同步（Accepted direction，2026-12-06）

遵循 SEM-007A、ADP-001–004、INTEGRATION-LIFECYCLE、FR-03/04/08/09/11。统一 Runtime 负责调度、预算、超时取消、认证引用、同步状态与提交协调；Adapter 声明来源能力、采集依赖、必要查询、增量契约及建议时效，不各自无限制常驻轮询。Perception 提供个人关注及业务活动优先级提示，Runtime 在来源许可、配额、数据时效、公平性及本地资源边界内决策；不依赖 UI 打开或逐次模型调用。统一为逻辑调度，不强制中央服务器、多进程或独立服务，宿主实际常驻能力需验证。

区分授权范围、采集覆盖、默认感知与 Agent 上下文。先发现个人身份、直接职责、参与/关注及必要依赖；源支持过滤/字段选择时下推查询；仅支持列表时按获准有限范围读取和本地过滤，明确覆盖与成本，不默认全量企业数据。关联发现保留最小低频索引/变更入口或按需查询；已完成需求不默认展示，不等同停止所有重开发现。关注变化/角色变更与删除、撤权、业务完成独立；新增范围建立同步基线，不用旧游标误判完整；缩小范围按保留策略处理，不伪造删除或通知。

采集机制按实际来源能力组合：受验证事件提示或订阅（若已有授权可用路径）→增量/变更游标→条件请求→必要范围快照；按需查询是补充路径。事件默认提示而非权威事实；验证真实性、幂等、顺序/缺口及重连，来源支持可靠权威增量才按契约提交。无公网入站或无管理员授权不强制 webhook；内网轮询是第一代正常路径。短暂活动可在已知进行期间加密查询，终态后降低频率并保留新活动发现入口；无事件或历史时不得保证捕获两个轮询间所有瞬时变化。业务时效优先级由当前任务、进行中活动、阶段与关注驱动，受每来源/账号/主机总预算、限流、并发、公平性及最长期限约束；频率初始配置及实测确定，不冻结全局秒数。显式按需刷新合并同范围在途请求，不能绕过预算。

同步状态按来源实例、授权主体/epoch、查询范围、能力及相关契约版本隔离。首次完整可验证范围基线→分页/增量→校验与权威协调→事实、水位及必要事件原子提交→订阅/消费。游标不跨范围/账号复用；不透明令牌按来源契约保留；分页未完、请求失败、快照不一致不据缺项删除；支持已证实独立范围安全提交，不盲目回滚其他能力。仅在来源明确删除或完整权威范围对账且语义已核实时移除对应事实；权限/范围/未知消失另行处理。时间戳增量若可能同时间、晚到或更新覆盖，按来源证据采用重叠窗口、稳定次序、幂等及周期对账；无法保证时标记覆盖局限。游标失效、休眠/断网重启按能力重新基线及恢复，不制造历史业务事件。

运行诊断区分能力支持、授权、采集覆盖、最近成功同步、事实观察时效、延迟、运行健康及失败原因。401/403 按来源语义区分认证/权限与限流等（不能仅凭状态码分类）；遵循 Retry-After/来源配额，有界退避和抖动，隔离单源失败；已知撤权立即阻断，未知撤权检测受来源能力约束。已授权且允许保留的最后可信事实显式标记陈旧；失败不等于业务失败，无变化不等于同步成功。控制并发、响应/分页上限、日志/缓存保留、CPU/内存/磁盘/网络和运行时长；模型调用限 Builder/Evolution 等认知阶段。轻量本地模块优先；具体调度技术、频率、存储、资源阈值按 Windows/目标宿主与实测决定。

公开对照（2026-12-06）：[GitHub REST best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api)（webhook、条件请求、限流）；[Microsoft Graph delta](https://learn.microsoft.com/en-us/graph/delta-query-overview)（推送与拉取组合、不透明分页/增量令牌、范围与有效期限制）；[subscription lifecycle](https://learn.microsoft.com/graph/change-notifications-lifecycle-events)（通知缺失及恢复）；[GitLab REST](https://docs.gitlab.com/api/rest/)（offset/keyset 依端点支持，不能假定快照一致）；[Jenkins Remote API](https://www.jenkins.io/doc/book/using/remote-access-api/)（查询深度、避免返回过量数据）。借鉴行为，不强制第三方依赖。

验证入口：SIM03 既有最小 HTTP/授权同步，SIM04 异构能力/覆盖，SIM06 生命周期，SIM08 多源并发、故障及负载；候选反例包括分页失败、同时间更新、游标过期、429/限流型403、重开、两次轮询间部署完成、范围调整、宿主休眠、多 Adapter 同一来源、UI 关闭时消费。当前只完成文档对照和理论设计，未运行测试、未改变 Schema、FR 或 CODEX-TASK-01 授权。


### ADP-006：企业制品与生命周期（Accepted direction，2026-12-06）

用户确认按 T02 现有路线依次收敛，优先本专项闭环，不横向扩展新的产品模块。遵循 ADP-001–005、SEM-006/006A/007A、INTEGRATION-LIFECYCLE、FR-06/07/08/11。企业 Adapter 为独立私有工程，依赖公共 SDK/协议及必要公共 Adapter，不修改 Workbench 主工程。开发工程含连接与映射源码、Semantic Descriptor、Platform Profile、企业认知/演进 Skill、证据与独立测试、构建与依赖锁；发布制品只含运行需要且获准分发的代码/规则/语义、配置 schema、能力与依赖清单、版本及兼容说明、完整性/发布者证明、必要迁移及验证记录。认知 Skill 可按企业授权随包或单独分发，不要求普通成员运行 Builder。真实凭据、用户配置/缓存、私有原始样本、未获准内部知识不得默认入包或公共仓库。共享制品不共享授权；个人配置与运行状态独立，稳定来源及业务身份不随版本变化。

分发优先复用企业已有 npm 私有 registry、Git/制品库或经批准的离线包，具体格式待 ADR；候选为可审计版本化 npm tarball 与可完全离线安装的制品（依赖闭包或可用本地依赖库须验证，单个 tgz 不保证离线）。允许安装指定版本、检查可用更新、明确执行升级与停用卸载；不强制自动更新，不建设独立市场/中心服务。版本不可变，禁止同 ID 同版本替换内容；依赖解析锁定并验证，制品完整性与可信发布者分别验证，哈希不等于来源真实性。避免安装时执行未审核脚本、非批准网络访问及不必要依赖，先检查后执行；兼容与执行权限变化须审查，不能静默扩大权限。公共依赖更新不自动改变已安装企业 Adapter 行为；企业制品声明适用范围、依赖/锁定解析结果、协议/Runtime/语义兼容、能力覆盖与权限需求；新组合经回归后发布。第一代支持实际已验证的版本组合，不引入完整通用转换网络或预先选择 TUF/Sigstore 等体系。

升级建议采用 prepare→verify→quiesce→migrate/rebaseline→activate→health check→commit/rollback 的事务式逻辑流程：独立下载/暂存新版本，校验发布者、完整性、依赖、权限及兼容，预检迁移/回放及当前授权；受影响实例停止旧调度并排空或取消在途工作，使用 generation/epoch 拒绝旧执行提交；保持旧制品及受控恢复点，必要时迁移状态或建立新的同步基线；切换有效制品和匹配语义版本，验证健康/基本能力后确认，否则回到仍可信且兼容现行授权的旧制品。旧版本已撤销信任、状态不可逆或安全修复不允许回退时，停用受影响能力并给出恢复诊断，不虚假承诺回滚。Runtime 状态、源游标、个人身份与偏好、Canonical 事实、已批准语义的版本/保留须分别评估；不得直接用旧快照覆盖升级后新事实或恢复撤权数据；回滚代码不等于回滚企业业务历史。若不能证明迁移可逆，优先保留旧版兼容读取或安全重新同步，明确历史和覆盖损失，审批后实施。映射/版本变化产生解释修正，不伪装实时业务事件。

安装、启用、认证、同步健康、能力覆盖、更新和知识版本各自独立。普通成员安装已批准制品、配置自己的连接与关注即可使用；不因分发共享原系统账号、权限或本地数据。安装失败不损坏旧版；更新失败隔离于其他 Adapter；进程中断/宿主重启能恢复一致状态；卸载停止调度、按保留策略清理个人状态与凭据，不产生业务删除；个人关注、显式业务绑定和稳定实体引用不因正常升级丢失。最小管理体验可沿用宿主机制/CLI/轻量配置，暂不定义新管理 UI。

公开对照（2026-12-06）：[npm ci](https://docs.npmjs.com/cli/commands/npm-ci/)（锁文件一致性与可复现依赖安装，非完整运行隔离保证）、[npm package locks](https://docs.npmjs.com/files/package-locks/)（依赖解析与完整性）、[VS Code extension marketplace](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace) 与 [CLI](https://code.visualstudio.com/docs/configure/command-line)（离线制品、指定版本、更新控制）、[TUF metadata](https://theupdateframework.org/docs/metadata/) 与 [spec](https://theupdateframework.github.io/specification/v1.0.36/)（发布者信任、元数据及防未授权回退/冻结；不照搬完整设施，区分人工批准的可用旧版恢复与恶意降级）。仅借鉴机制，尚未选定依赖或验证企业 registry/离线安装。

SIM06 候选验证：独立企业工程生成制品→两成员独立安装/认证→部分能力运行→公共依赖及企业版本升级→兼容预检→失败恢复；反例含离线缺依赖、错误发布者/篡改、同版本不同内容、权限扩大、语义版本错配、游标不兼容、迁移中断、旧执行在途、撤权后回退、旧版不再可信、卸载/重装、不同账号与来源隔离。复用 SIM04/05/08 与原 FR 验证，不改变 SIM03、协议或工程任务。当前仅理论及公开文档研究，未实际打包、安装或测试。T02.7 将收尾反馈演进与端到端反向验证。


### ADP-007：持续演进与端到端反向验证（Accepted direction，2026-12-06）

遵循 ADP-001–006、SEM-001–007A、FR-07 及已有验证矩阵；先完成 Adapter 自身闭环，不展开 T03–T06 或新增管理平台。反馈来自 human/runtime/agent：人工发现业务语义或关联错误（不要求系统先报错）；Runtime 确定性检测接口/结构/未知状态/同步异常；Agent 提出上下文缺失或冲突候选。反馈不是事实或授权，不默认触发模型调用、重新审查内网、修改代码、发布或外发。

反馈最小记录：问题类别、适用来源/能力、对象及规则/制品版本、观察时间、可核实的期望与实际差异、必要证据引用、影响范围及复现条件。沿用 Feedback、Diagnostic、KnowledgeRevision；分类区分真实来源业务变化、认证/运行故障、接口结构漂移、同结构语义漂移、映射/关联错误、能力缺口、个人关注调整。后两类不必都是缺陷；用户偏好不升级成企业通用语义。反馈去重、合并、筛选按来源及版本，不能混合不同授权主体的私密样本；证据最小化、脱敏及授权提交给企业维护者，保留本地反馈途径，不默认上传公网/GitHub。无充分证据时标记待核实，允许拒绝、重复、暂缓，不伪造修复。

闭环：发现→记录/归类→确认影响与证据→选择最小受影响范围（个人配置、连接器、映射、语义契约或公共依赖）→Evolution Skill 在获准企业开发环境读取已有知识及独立证据生成差异候选→ADP-004 独立回放/反例/消费验证→人工核实批准→ADP-006 版本化发布/升级→运行验证及反馈关闭或重新打开。维护者与普通使用者权限分离；用户可提交修正建议但不直接覆盖来源正式事实或自动改企业制品。已有足够规则的技术故障由 Runtime 按既定重试/恢复处理，不调用 Agent；确定性降级可自动执行，改变业务语义/扩大能力/权限需审核。API 形状不变的语义漂移无法保证自动发现，依靠证据和用户反馈补充。修正旧解释区分业务有效时间及发现/修正时间，必要时按授权证据重算受影响事实/关系/投影、通知和 Agent 后续上下文；不虚构业务变化，不改写真实业务历史，不承诺收回已交付外部上下文；无原始证据时标记不确定或重新采集。更新已批准企业认知资产及回归样本，保留被替代规则和原因，而非仅修改代码。

rc.2 静态检查：Feedback 已有 origin/category/adapterRef/version/subjects/description/evidenceRefs/createdAt；KnowledgeRevision 有前后版本、反馈/证据引用、candidate/approved/rejected；Diagnostic 有 schema-drift 等类别；Capability 已区分 platform/access/implementation/health/coverage。现有结构可承载基本反馈与知识修订，但尚不能宣称已实现反馈状态追踪、独立审查记录、规则级影响分析、升级后验证或纠错传播。优先企业工程记录/现有数据与控制流程，待 SIM05/06 实证后再决定最小契约变更，不另建工单系统、全量历史回放平台或自训练模型。

公开对照（2026-12-06）：[Airbyte schema change management](https://docs.airbyte.com/platform/using-airbyte/schema-change-management) 对结构变化按策略处理、破坏性变化暂停人工复核；结构检测不能替代业务语义核实。[GitHub issue forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms) 与 [duplicate issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/administering-issues/marking-issues-or-pull-requests-as-a-duplicate) 支撑结构化报告及去重思路，不要求使用外部 GitHub 存储企业反馈。[Google SRE data processing](https://sre.google/workbook/data-processing/) 与 [canarying](https://sre.google/workbook/canarying-releases/) 支撑受控发布、恢复及受影响数据修复分离。不选定第三方依赖。

#### T02 整体反向验证（理论推演，未执行）

| 场景 | 闭环要求 | 既有验证入口 |
| --- | --- | --- |
| 公共平台两企业语义不同 | 复用公共连接而独立企业映射、个人身份 | SIM04/05，FR04/05 |
| 无文档内网平台 | 授权浏览器观察→接口候选→独立验证→运行制品；无可靠接口时安全降级 | SIM05，FR05/12 |
| 部分能力与未知状态 | 已验证能力继续运行；未知不误判完成，证据可回溯 | SIM04/05，FR01/04 |
| 同一制品两个用户 | 独立身份、来源授权、关注、缓存及 Context；不共享原始数据 | SIM06/07，FR08/09/10 |
| 排期/部署变化和短暂活动 | 真实变化与断连、重启、首次观测区分；无历史时明确捕获局限 | SIM03/04/08，FR03/11 |
| 接口漂移或同结构业务语义改变 | 运行诊断或人工发现→最小差异候选→回放/批准→发布→修正投影 | SIM05/06，FR07 |
| 升级失败/撤权/旧在途结果 | 安全隔离、回滚或停用；不恢复撤权或污染历史 | SIM06/08，FR06/08/11 |
| UI 与 Agent 消费扩展语义 | 共享匹配版本的语义定义，受控投影、最小授权上下文、反馈回流 | SIM05/07，FR01/09/10/12 |

结论：逻辑链路可闭合，未发现需要新增核心产品模块的反例；不是工程通过。主要待证实：无文档接入的真实认证与宿主限制；独立语义 oracle 的质量及人工成本；匹配版本的语义消费与修正传播；内网制品的可复现安装、失败恢复及轻量常驻资源。均归入现有 SIM/FR，不增第一代范围、代码、Schema 或 CODEX-TASK-01。当前只做最小人工反馈→候选→核实→发布→运行验证；不要求自动持续学习、全域主动探索、复杂灰度或独立反馈平台。用户已确认 ADP-007 总体架构方向及 ED01–07/C01–08 全部理论设计、图表归档与正式退出。[最终 T-DoD 审查](adapter/T02-HANDOFF-REVIEW.md) §9 记录 Theory Complete，工程验证保持开放，原授权不变。
