# WorkNerve — 正式软件架构源码研究

状态：Research / Proposed candidates（2026-12-08）。维护入口：[TRANSITION](../TRANSITION.md#正式软件架构重新设计2026-12-08用户确认设计方法)。本文件专门保留正式软件结构的源码对照、选型反例及候选演进证据，不替代 T01–T06 的领域契约、市场研究或正式架构决策；后续研究增量维护于本文件，不按聊天轮次新增报告。关联 TD-02/03/04/05/07，基准 3f67267b61d381828974fdb24970e55bb7e7a3e3。不得据此扩大已有工程授权；Atlas、rc.2、FR/P2/EP 保持不变。

## 1. 内核、宿主与模块组织

### 固定源码证据

- VS Code（仓库 MIT）：[固定提交](https://github.com/microsoft/vscode/tree/23b94fbe23629aac2378d692c7e7d6f698ac19fb)。[workbench.common.main.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/workbench.common.main.ts)、[web main](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/workbench.web.main.ts)、[desktop main](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/workbench.desktop.main.ts)、[instantiation.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/platform/instantiation/common/instantiation.ts)、[workbench.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/browser/workbench.ts)、[extensionHostKind.ts](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/services/extensions/common/extensionHostKind.ts)。common 与 web/desktop 装配不同实现；registerSingleton 支持延迟/立即实例化；startup 先装配服务再初始化布局、贡献注册、监听与恢复；扩展位置有 LocalProcess、LocalWebWorker、Remote。借鉴环境隔离及组合入口，不照搬全局注册器、庞大扩展 API；独立进程不是自动的安全沙箱。
- Actual Budget（仓库声明 MIT，core package.json 声明 ISC，逐文件许可仍须核实）：[固定提交](https://github.com/actualbudget/actual/tree/44146e8124454362f589a9dcb8d03440f7bb8e30)。[core package.json](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/package.json) 按 electron/api/default 条件选择 fs/fetch/sqlite/connection 实现；[app.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/app.ts) 组合业务 handler、检查重名、启动与取消服务；[main.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/main.ts#L134-L157) 组合 accounts/transactions/budget/sync 等领域 app；[mutators.ts](https://github.com/actualbudget/actual/blob/44146e8124454362f589a9dcb8d03440f7bb8e30/packages/loot-core/src/server/mutators.ts#L42-L125) 区分写处理器，串行写入并在 close 时排空。借鉴领域内聚、类型化门面、平台依赖可替换、短事务写边界；不继承全局可变上下文、通用 DB 暴露、全局串行网络或双向同步权威。
- Backstage（Apache-2.0）：[固定提交](https://github.com/backstage/backstage/tree/82bab42cc2b5a71886d2530332d30be34aeb750e)。[createBackendModule.ts](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-plugin-api/src/wiring/createBackendModule.ts) 区分注册扩展点和 init，拒绝重复 init 及 init 后注册；[ServiceRegistry.ts](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-app-api/src/wiring/ServiceRegistry.ts) 区分 root/plugin 服务，检查循环依赖；[BackendInitializer.ts](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-app-api/src/wiring/BackendInitializer.ts#L486-L554) 模块依扩展关系拓扑初始化、插件后启动，[stop](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/packages/backend-app-api/src/wiring/BackendInitializer.ts#L686-L731) 先 root beforeShutdown、再插件 shutdown、最后 root shutdown；[catalog extension points](https://github.com/backstage/backstage/blob/82bab42cc2b5a71886d2530332d30be34aeb750e/plugins/catalog-node/src/extensions.ts) provider/processor/validator 由契约扩展。借鉴显式注册、依赖闭合、启动失败范围与可回收生命周期，不引入通用插件市场、动态模块加载或将普通业务服务都插件化。

### 综合候选（未确认）

按领域垂直内聚、按运行环境装配；共享协议窄而稳定；仅真正需要外部扩展的 Adapter 使用独立 SDK 与隔离执行。领域模块的公开业务接口和内部实现分离，基础设施通过窄端口注入；不把通用 service/controller/repository 层变成全局业务集合。核心由可信组合入口显式创建；不要求实现通用 DI 框架。UI 和 Agent 消费同一授权 Context（PER/CTX），不得使用外部 Adapter SDK 访问原始存储。平台端口、API 门面、实际进程与 npm 包数量是不同决策。

```mermaid
flowchart TD
  H[DSH host composition] --> W[Atlas client]
  H --> A[Agent bridge]
  H --> S[Trusted application composition]
  W --> P[Perception API]
  A --> C[Context API]
  A --> P
  P --> C
  C --> F[Canonical authorized read]
  S --> F
  S --> R[Runtime and control]
  R --> F
  R --> K[Controlled execution port]
  K <--> E[Approved Adapter isolated execution]
  E --> SDK[SDK and Protocol]
  S --> I[Platform port implementations]
  F --> I
  R --> I
  B[Builder and independent Validator] -. approved immutable artifact .-> E
```

图是运行/消费关系候选，不是最终 import DAG；F 的写接口仅 Runtime 可信提交边界使用，Context 只持授权 read port。具体所有权遵从 C08、SEM、PER、CTX 与 T05。当前只实现已确认 DSH 场景；独立可测试内核不是新增第二宿主产品。后台是否能独立于 UI 生存取决于 DSH 实证，禁止假设 Web 页面存活等于后台常驻。

候选生命周期：可信 host composition 创建基础设施/当前授权与版本栅栏、恢复实例与提交记录、开启 Context 与可用源 Runtime，Perception 建立合法初始视图，再装配 UI/Agent 消费；源实例可独立失败，核心授权不可用则相关输出 fail closed。UI 卸载只销毁自身订阅、动画、观察状态，不自动停止服务；真实宿主若无后台能力则明确降级/阻塞必要验收。关停先停止接受新运行并阻断待交付，取消在途采集、完成或回滚短事务、按依赖逆序释放资源；不得在撤权后排空旧数据到消费者。逻辑细节由原 ED05/C08/PER/CTX 所有者维护。

静态反例（待独立测试设计）：①关闭 UI 后获准源发生变化，重开时当前视图可恢复、不重复实时提醒；②两个不同源之一失败，另一合法源继续工作；③权限变更与 Mapper 返回交错，旧结果不得提交/发布；④ Adapter 候选尝试读取 DB 或凭据，可信隔离必须拒绝，单独进程不算通过；⑤新增 Adapter 不需要修改 Context/Atlas 业务实现，新增可观察类型仍走 rc.2 扩展与兼容机制；⑥核心服务依赖形成循环或缺失必需依赖，装配失败且无未释放后台任务。无需全局网络串行、通用事件总线、微服务或未来能力空模块。

未决：正式包与进程边界、可信宿主生命周期/调用通道、隔离机制、数据内核/事务及事件消费；先研究 SDK/插件、数据持久化和感知，再综合确认。上游为静态源码抽样，未构建、运行、做 benchmark、验证 DSH 或依赖准入；未复制上游源码到项目，不把候选当 Accepted。

## 2. 第一大版本完整闭环反向约束（用户明确目标，具体设计 Proposed）

用户要求现有纯需求感知软件结构不能因同一大版本后续功能而被推倒。完整版本是架构验证范围，Connected Perception 仍是当前实施范围。[产品路线](../PRODUCT-ROADMAP.md) 是功能范围权威；[SEM-002/005/006](../BUSINESS-SEMANTICS.md)、[C08](../adapter/T02-INTEGRATION-CONTRACT.md)、[PER](../PERCEPTION-ARCHITECTURE.md)、[CTX](../BUSINESS-CONTEXT.md)、[T05 A03/A08](../INTEGRATION-LIFECYCLE.md)、[E01–04](../INTELLIGENT-EVOLUTION.md) 是既有约束。本节只定义软件演进候选与反向验证，不新增正式协议、未来接口或工程任务。

```mermaid
flowchart TD
 subgraph APP[应用]
 W[需求感知 Atlas]
 A[基础 Agent 关联]
 TW[任务工作台 / 全局任务浮窗 · 后续]
 end
 subgraph DOMAIN[独立领域能力]
 P[Perception]
 C[Context]
 WS[任务工作空间 · 后续]
 WF[动态工作流 · 后续]
 EX[协作执行与授权写入 · 后续]
 V[完整结果验证 · 后续]
 end
 subgraph BASE[共享基础与当前治理能力]
 F[Canonical / 稳定身份 / 关系]
 SEC[授权与凭据]
 E[事件、证据及版本]
 G[资产治理与反馈]
 end
 subgraph SOURCE[接入与资源]
 AR[公共与企业 Adapter]
 SR[系统级 Adapter / 系统资产 · 后续]
 end
 W --> P
 A --> C
 A --> P
 TW --> WS
 TW --> P
 WS --> C
 WS --> WF
 WF --> EX
 EX --> V
 EX --> SEC
 EX --> SR
 V --> E
 V --> G
 P --> C
 C --> F
 C --> SEC
 C --> E
 C -.未来授权资源消费.-> SR
 AR -->|可信 Runtime 提交| F
 SR -->|复用资产治理| G
 SR --> SEC
 F --> E
```

图为能力调用/数据关系而非 import DAG；各能力由宿主装配及窄 Platform ports 支撑。当前不创建后续方框对应的包、表或服务；现有基础证据回流 CTX-05 不依赖后续完整验证模块。系统级 Adapter 与平台 Adapter 不先假定同一 SDK 或生命周期，仅共享确已稳定的资源引用/安全/资产治理语义。

| 后续能力 | 现在必须保持的接缝 | 后续变化的局限 |
| --- | --- | --- |
| 完整任务工作台、跨需求依赖、全局任务浮窗 | EntityRef 与 Relation 稳定；Context 不以需求根/Atlas DTO 为唯一查询入口；PER 个人观察与视图分离 | 新任务投影、查询、交互及依赖规则；不重写需求采集/授权/事实解析 |
| 系统级 Adapter | 资产版本、资源归属与权限分离；连接描述与秘密分离；系统资源不依赖需求生命周期 | 新系统资产类型、资源访问及必要 Context 扩展；不强迫继承现有采集 SDK，不改现有企业 Adapter 语义 |
| 动态任务划分与工作流 | 外部 Task、Binding、WorkScope、可证执行锚点、计划/事实/感知区分；Context 可授权读取目标 | 新计划与运行状态的独立所有者；不把流程节点/Agent run 强行当企业 Task，不将调度塞入采集 Runtime |
| Agent 协作及授权写入 | 原 CTX 归因、资源级授权语义、证据与正式事实权威分离 | 新执行控制、审批、受控操作、结果核实；不让 read token 自动拥有 write 权限，不让 UI/Agent 直接更新 Canonical |
| 产物验证及知识演进 | CTX-05 证据阶梯、ED07 反馈与人工核实、不可变版本 | 新验证规则/执行产物与系统知识，不修改旧事实或自动发布 Adapter |

核心原则：按所有权划分状态。企业事实由来源权威及可信协调承接；本地个人观察由 PER；任务/流程未来本地计划及运行记录归新增领域，不虚构其最终类型；会话和执行证据沿 CTX；系统长期资产按 T05 和未来专项治理。未来确有权威本地工作对象需单独设计其权威和映射，不提前修改 rc.2。不要求未来只新增文件：允许增量扩展公开契约、新迁移、组合入口及受影响投影，但必须保留已确认语义与既有独立回归；破坏性变化需明确 ADR、兼容及迁移路径。禁止核心引用未来执行实现、全局 service locator、通用万能实体或无主事件总线。

贯穿反例（合成）：REQ-050 正式状态为开发中，来源 A 的任务 TASK-7 关联需求；后续任务工作台打开 TASK-7，经既有 Binding/Locator 定位会话，按授权 Context 关联系统 S 的开发环境描述（系统资产独立于需求）。工作流产生本地执行计划，Agent 运行产生 MR 和测试证据，验证通过仅说明该验证通过；若尝试企业正式写入，必须通过未来独立批准的操作能力及资源权限，回执与来源确认分别记录。来源未确认正式验收时 Atlas 仍显示原状态；当可信来源提交正式状态变更，现有 PER 与 Atlas 依原规则更新，不依赖工作流。移除后续执行能力后原只读闭环仍成立。

```mermaid
sequenceDiagram
 participant W as Task Workbench (future)
 participant C as Context
 participant X as Workflow / Action (future)
 participant S as System Resource (future)
 participant E as Evidence / Feedback
 participant R as Trusted Adapter Runtime
 participant F as Canonical
 participant P as Perception / Atlas
 W->>C: authorized subject and binding lookup
 W->>X: request approved work
 X->>S: check resource and operation authority
 S-->>X: authorized result or denial
 X->>E: record attributable evidence
 E-->>P: authorized evidence signal (CTX-05)
 Note over F,P: evidence is not source acceptance
 X-->>R: future authorized source change is observed separately
 R->>F: validated authoritative commit
 F-->>P: through authorized Context
```

候选结构验证：V1 不装后续模块仍可启动/查询/感知；V2 新任务视图不绕过 Context，既有需求视图和观察 ID 不变；V3 系统资产独立于需求删除/归档，未授权不泄漏名称/数量；V4 任务计划、绑定、Agent 成功、审批通过均不等于正式完成；V5 新执行模块故障不停止可用只读源；V6 老企业 Adapter 在不使用新增能力时按旧契约继续运行；V7 原 rc.2/FR/P2/EP 回归不改变独立预期。未来设计必须提供可执行兼容验证及受影响接口/迁移清单。测试仍为候选而非已运行证据。

待确认：上述接缝及候选依赖边界；后续插件、数据内核、感知及 UI 研究以此完整大版本反向约束检验，最终综合架构确认前不冻结目录或框架。多企业观察与外部 Agent 宿主兼容仍为第二大版本候选，不扩大当前范围。

## 3. 长期演进反向检验与插件、SDK 源码研究

长期设计尺度见 [产品愿景](../PRODUCT-VISION.md#长期架构约束与设计尺度)。以下候选面向 TD-02/03/04/05/07；不重开 T02，不替代 ED01/03B/06 或 C08，不新增授权。远期检查：独立宿主可替换桥接、不同企业安全分区、模型可替换与确定性运行、认知资产可独立版本、部署变更不强迫领域模型变更；不要求当前实现多宿主、多企业、分布式或未来工作流。

### 源码证据（固定提交）
- Backstage Apache-2.0：[GitHub catalog module](https://github.com/backstage/backstage/blob/c6b22d3d3323d28c1bbd04ecc0400ab0e5898fcf/plugins/catalog-backend-module-github/src/module/githubCatalogModule.ts) 声明 pluginId/moduleId 与 init deps，注入 provider/analyzer 并绑定事件桥启动/关闭；[connectEntityProviders](https://github.com/backstage/backstage/blob/c6b22d3d3323d28c1bbd04ecc0400ab0e5898fcf/plugins/catalog-backend/src/processing/connectEntityProviders.ts) 给 provider 窄 connection，按 provider sourceKey 验证 envelope，在可信 DB transaction 应用 full/delta 原始实体变化。借鉴注册和受控写入边界；不能把 provider 自报 full 当真实完整覆盖，不能把 provider 注册或同进程依赖注入当沙箱；不直接复用其完整目录及权限模型。
- DevLake Apache-2.0：[plugin_task.go](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/core/plugin/plugin_task.go) SubTaskMeta 声明依赖、输入/产出表与恢复行为；[issue_collector](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/plugins/github/tasks/issue_collector.go)、[issue_extractor](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/plugins/github/tasks/issue_extractor.go)、[issue_convertor](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/plugins/github/tasks/issue_convertor.go) 真实 raw→tool→domain 流水线，转换阶段支持字段配置优先于标签匹配，ID 含 connection；[hub.go](https://github.com/apache/devlake/blob/c6bc53ea0963adc4b4ad04691c28097883ba2900/backend/core/plugin/hub.go) 支持 build-time 注册及同名覆盖。借鉴通用分页、阶段分工、依赖及配置规则；拒绝插件直接 GetDal 写正式表、同名覆盖、把 CLOSED 一律映射 DONE 为企业完成、复用 connection 作为 Canonical 稳定身份。Tool layer 可以仅是 Adapter 内类型化临时解析，不强制三套持久表。
- VS Code MIT：[extensionHostProtocol](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/services/extensions/common/extensionHostProtocol.ts) version、扩展描述快照/delta、Ready/Terminate、VersionMismatch；[extensionHostManager](https://github.com/microsoft/vscode/blob/23b94fbe23629aac2378d692c7e7d6f698ac19fb/src/vs/workbench/services/extensions/common/extensionHostManager.ts) 管理 RPC 与启动状态。借鉴执行通道独立、版本协商和失败清理；不复制通用扩展宿主或将进程隔离视为恶意代码安全边界。

### 综合候选：三类扩展，不构建万能插件

内部领域模块随核心软件组合；外部 Adapter 独立制品与 SDK；知识资产独立版本治理，可为纯数据或经批准的确定性规则代码。未来系统资产、任务、执行各自专项确定契约；共享治理不等于共同 SDK 或权限。当前 Adapter SDK 只实现 ED01/C08 的契约及纯 helper；SDK 不导出 Runtime/DB/CredentialBroker/UI，不向 Mapper 注入网络、系统时钟、模型、任意文件能力。公共 Adapter 和企业扩展组合精确版本，不允许覆盖全局注册表或导入私有核心。外部代码执行信任分级、真实隔离要求及不满足时阻断按 ED06；不预先指定 sandbox/IPC/npm 包数量。

```mermaid
flowchart TD
 subgraph DEV[独立认知开发]
 B[Inspector / Builder] --> V[独立 Validator / 审批]
 V --> A[不可变制品]
 end
 subgraph TRUST[可信控制与运行]
 G[Registry / Instance / Auth] --> R[Runtime]
 A --> G
 R --> P[ReadPort / Broker]
 P --> S[企业源]
 R --> Q[可信校验与权威协调]
 Q --> F[Canonical commit]
 F --> C[授权 Context]
 end
 subgraph EXT[受控执行域]
 K[Connector] --> X[平台记录解析]
 X --> M[Mapper / 已批准规则]
 SDK[SDK / Protocol]
 K --> SDK
 M --> SDK
 end
 R -->|获准读取上下文| K
 K -->|已批准 operation| P
 K -->|RawObservation / coverage| R
 R -->|已验证输入与固定时间| M
 M -->|候选事实、关系、证据| R
 R -.诊断与获准反馈.-> B
```

图为逻辑交互；平台解析可在 Connector 或 Mapper 内部按数据契约分工，图中 X→M 不表示绕开 Runtime 验证直接传递；具体以 ED01 调用时序为准。分发 artifact 与个人实例、authorizationPartition、accessEpoch、generation 分离。编译依赖：Adapter→SDK→Protocol；Runtime→SDK/可信 Store ports；Context→授权读 ports；Builder→SDK 模板和验证器；不存在 Runtime→Builder 或 SDK→Runtime。新能力需经已有 Manifest/Capability、独立批准、依赖闭合及旧消费者回退路径，未知能力不得导致静默提权或全量对账。

合成反例：企业 A/B 同用公共 GitHub Adapter，A 将 closed 映射待测试、B 将其映射完成（按各企业真实权威核实）；共享公共采集组件、各自精确扩展及规则版本，独立身份/授权/水位。A 升级映射不改变 B；旧版本在途结果受 generation/epoch 栅栏阻断；未完成分页不准宣称全量；验证失败不得发布候选。后续系统知识资产不需要改现有读取 SDK；未来写能力单独批准及设计，不扩展当前 ReadPort 为任意 execute。验收候选：版本不兼容拒绝、未知能力安全回退、重名不能覆盖、缺依赖独立拒绝、插件无 DB/秘密访问、撤权后不提交/发布、旧只读 Adapter 在新核心兼容范围内仍正常。沿用 C08/ED06 独立验收，不增加 FR/EP；实际隔离、包格式、运行边界和性能未实证。

研究状态：上述为静态源码对照，未执行上游代码、未引入依赖、未锁定新 SDK ABI。下一轮研究持久化/增量/事务（CouchDB、OpenMetadata 等），以完整第一大版本和长期原则反向检验。
