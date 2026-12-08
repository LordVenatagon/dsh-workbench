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
