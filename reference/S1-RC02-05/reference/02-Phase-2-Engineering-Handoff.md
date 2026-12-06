# DSH Workbench · 阶段二工程化启动与交接说明

**交接版本：1.0 / 2026-12-04**  
**冻结原型：Atlas 4.5.6 · Quiet Aggregation**  
**当前状态：阶段一产品与交互设计已收敛；阶段二尚未开始正式工程化。**

本文是给新会话和本地开发 Agent 的独立上下文。不要假设新会话能读取旧会话的全部历史。必须同时使用冻结原型和《DSH Frontend Design Language 1.0》；两者均包含在交接包中。

## 0. 新会话启动方式（直接复制以下提示词）

```text
# DSH Workbench — 阶段二：工作台工程化

这是 dsh-workbench 项目的第二阶段。阶段一已经完成产品设计与交互原型迭代，正式冻结 Atlas 4.5.6。请读取我上传的工程交接包，重点是：
- 01-Frontend-Design-Language.md（整个项目的长期前端设计语言）
- 02-Phase-2-Engineering-Handoff.md（本阶段边界、工程路线与验收标准）
- baseline/DSH-Workbench-Scope-Atlas-4.5.6.html（唯一冻结交互原型，必须实际打开并检查源码）
- references/（冻结版及历史实测截图，注意版本区别）

产品目标：业务需求感知，而不是替代企业需求管理系统。保留地图式时间观察、递归业务空间、自适应 Inspector、多层变化感知、人员头像浮层、文档时间锚点、统一事件轨迹、查询定位、观察恢复及虚拟渲染。必须保留已确认的4.4.2导航体验及4.5.6最终动效规则，不得重新设计或简化成普通甘特图、看板、固定项目树或通用后台。

本阶段只做需求工作台工程化，不新增产品模块，不正式接入企业数据，不建设跨需求依赖、个人任务浮窗、Agent会话联动或智能Adapter。仅建立可供这些后续模块使用的稳定接口和标准业务事实契约。

技术约束：优先复用我现有本地项目与宿主框架；依赖须完全免费、开源、源码可审计，考虑Windows、16GB环境、pnpm、内网仅npm可用、Chrome 119兼容目标。若仓库未提供，不能假设其目录、框架、已有实现或DSH插件API；先从可获得的源码进行工程审查，并标明需要本地确认的项目事实。不要擅自安装商业组件、切换框架、访问不允许的外部服务或依赖外网CDN。

工作方法：
1. 先执行P2.0基线复核与本地仓库审计，实际检查原型最终有效CSS/JS、数据、状态、手势、动画和测试路径；区分已经实现、历史验证、待验证、建议设计。
2. 输出完整工程化差距、模块依赖、迁移方案、数据契约草案、风险及每个阶段的验收门槛；不得只给泛泛的架构图或不结合实际源码的代码。
3. 采用小步替换与行为对等策略。先建立可运行和可测试的冻结基线，再拆分纯业务模型、观察状态、投影/几何、组件和宿主接口。每轮必须有可执行成果、回归测试、明确差异和未完成事项。
4. 除非我明确要求变更设计，不得擅自修改冻结规则。性能/兼容性/无障碍的必要修复应保留观察意图，给出前后对照和证据。
5. 保持原版可运行。所有测试结果必须是真实执行的结果，不允许将模拟场景通过写成生产级验收通过，不允许虚构已访问本地仓库或已运行代码。

当前先完成 P2.0，不提前开始大规模重写。若已有足够源码及本地环境，直接执行审计与基线验证；如缺少仓库/宿主信息，先交付所有能完成的检查，列出具体阻塞及本地Codex需要执行的命令。完成后给出可以进入P2.1的明确交付物及验收条件。
```

建议在同一项目中新建会话，标题为 `DSH Workbench · P2 工程化`，上传完整 ZIP（或解压后的两份 Markdown + HTML），粘贴以上提示词。新会话首先确认能读到实际文件，而不是沿用记忆中的旧版本。若新会话没有本地仓库访问能力，由它生成审计指令供本地 Codex 运行，再回传结果。本文不假设已具有本地 IDE、Git 仓库或 DSH 安装环境的控制权。

## 1. 项目背景和已冻结的决定

### 1.1 目标

从企业各业务系统中感知需求从提出到交付的全部过程，聚合生命周期、任务、文档、人员、系统、缺陷、部署、异常和变化。核心是让用户以很低的认知成本完成观察、发现、聚焦、深入、理解、返回，而不是在 DSH 中重复创建、编辑、分配和审批正式需求。

### 1.2 已认可的观察体验

| 核心 | 冻结决定 |
|---|---|
| 根空间 | 默认一条未归档需求一行，已完成/取消默认隐藏但可查历史 |
| 时间 | 真实业务边界；计划、实际、预测和历史事件独立；日期连续缩放 |
| 空间 | 需求→阶段→系统→活动/缺陷按需深入，非固定强制树 |
| 左侧 | 需求名称、当前状态、ID、头像、变化、下一节点倒计时；不单独增加距上线 |
| Inspector | 选中对象决定首要事实；变化焦点独立于已查看状态 |
| 文档 | 本系统与公共交付物优先，版本及时间锚点；具体版本可阅读 |
| 人员 | 多角色、多责任人、头像摘要、人员浮层；历史操作人与当前责任人不同 |
| 动态 | 原位感知为主、列表为补充；事件ID跨层共享；读状态独立于风险 |
| 轨迹 | 主生命周期 + 一条根层次级轨迹；重叠聚合，纯+N静态 |
| 导航 | 4.4.2宽容返回，局部滚轮深入、双指平移不退出、捏合/镜头可逆 |
| 规模 | 根层固定行高120/96，虚拟窗口、搜索不受挂载行数影响 |
| 设计 | 采用第一份设计语言，浅深色一致、拒绝通用后台模板 |

### 1.3 用户明确决定延后建设的能力

- 跨需求依赖、风险传播和跨需求关联图谱：下一扩展阶段处理。本阶段可以保证稳定业务 ID 和关系扩展点，不能实现新的依赖视图。
- 「与我相关」：未来是独立的全局个人任务浮窗，不是强行加入工作台的个人筛选页。可查看与本人相关的所有任务，跳转需求/活动，也可跳转实际执行的 DSH 会话。本阶段仅预留稳定定位接口。
- 智能 Adapter：未来结合大模型和确定性规则，快速清洗不同企业来源，分别提供工作台结构化事实和标准化给模型的业务上下文。当前只定义数据消费契约、验证、模拟 Provider 和扩展接口，不实现 LLM 清洗、企业特定映射、实时外部采集。
- Agent 主动分析、会话绑定、跨系统写入及自动化：后续。不要为这些未来能力新增常驻 AI 面板。

## 2. 现有交付物与证据

| 文件 | 用途 |
|---|---|
| `baseline/DSH-Workbench-Scope-Atlas-4.5.6.html` | 完整单文件原型，可在浏览器打开；作为行为参考，不作为未来工程组织结构 |
| `01-Frontend-Design-Language.md` | 前端语义、视觉、交互、运动及参考规范 |
| `02-Phase-2-Engineering-Handoff.md` | 本文，阶段二启动、计划、契约、验收 |
| `references/DSH-Atlas456-Baseline.png` | 本轮重新运行4.5.6的1440×900启动截图（减少动效模式用于稳定截图） |
| `references/DSH-Atlas456-Aggregation.png` | 4.5.6聚合徽标历史修复截图 |
| `references/DSH-Atlas455-Pulse-Comparison.png` | 4.5.5主线呼吸静息/峰值历史截图，4.5.6保留该视觉机制 |
| `references/DSH-Atlas45-500.png` | 4.5大规模演练历史截图 |
| `references/DSH-Atlas45-Complex.png` | 4.5复杂系统活动历史截图 |
| `references/DSH-Atlas45-Dark.png` | 4.5深色历史截图 |
| `references/DSH-Atlas45-Narrow.png` | 4.5窄屏历史截图 |
| `SHA256SUMS.txt` | 包内文件校验值 |

原型 SHA-256：`3dce24f37082b4c2e38b795dea30bea021af0d713421f3d57905adbe5d982f44`。原件 354727 bytes、1150 行（大量长行）。初始模拟日期为2026-12-03（`base=Date.UTC(2026,10,21), now=12`），`ownSystem='auth'`。默认14项未归档、2项历史；500项演练含498未归档。历史4.5测试包含2753条业务事件、3个8系统复杂需求、单系统32活动。曾测试100项时 DOM 数从12156降至3122、同步处理1084ms降至250ms，仅为一次旧测试测量值，不可当作正式性能 SLA。

本次重新运行4.5.6在当前 Chromium 1440×900中启动正常，无捕获到 JS 页面错误，并提取有效计算样式。未重跑全部原有回归、未接触真实物理触控板、未访问用户本地仓库、未验证目标 Chrome 119 或正式 DSH 宿主。历史测试结果需在工程项目复现，不作无条件承诺。

## 3. P2.0：基线复核与实际工程审计

**首个必须完成的阶段。** 当前未提供正式应用仓库源码、宿主 API 和依赖清单，不预设已有架构。先识别事实，再决定怎样实现。

### 3.1 审计内容

1. 校验冻结 HTML 哈希，保存只读版本；读取完整源码，使用浏览器逐场景复现。由于历史 CSS 及函数覆盖较多，必须确认最终生效的 render、事件处理、状态管理、样式，不能按第一次声明迁移。
2. 在本地仓库实际检查 README、AGENTS.md、package.json、pnpm-lock.yaml、构建配置、TS/JS框架、已有 UI 组件/路由/状态/插件接口、Git 状态。优先复用已有技术栈；若仓库暂无前端，再提议最小依赖方案。记录版本、许可、内网 npm 可用性、兼容目标，不根据印象假定最新版本。
3. 确认目标 DSH 宿主集成点：安装方式、前端挂载、主题/导航/生命周期、用户身份、持久化、消息通道、资源路径、权限以及退出清理。未能从源码/官方文档确认的 API 只能作为候选，不写死到实现。
4. 记录真实启动方式、构建命令、浏览器版本、设备、屏幕、操作系统、测试框架是否可用。基线用本地 HTTP 服务隔离 file:// 存储差异；真正嵌入宿主后再测试实际 origin 与持久化。
5. 形成当前实现矩阵，明确：保持、迁移、修复、延后、未知。风险优先级为数据错误、导航错误、真实用户操作阻断、性能退化、视觉漂移。

### 3.2 原型源码导航地图（基于已读文件）

| 线索 | 职责 / 迁移提示 |
|---|---|
| `data`, `original`, `normalOriginal`, `makeStress` | 模拟需求数据与多规模 fixture，抽取到独立测试模块 |
| `scopeCatalog`, `scopeParent`, `path44` | 业务空间及父/子定位；目前部分依赖对象、字符串路径 |
| `artifacts`, `peopleDirectory`, `contextDocs`, `scopeDocs` | 交付物、人员与权限范围；模拟组织及本系统固定值需改为显式输入 |
| `stageDue`, `deadline`, `nextMilestone`, `matchesFilter` | 期限及筛选，提取为纯函数，统一业务语义 |
| `businessBounds`, `scopeBounds`, `initialScale`, `scopeFitGeometry`, `zoomAt`, `applyZoom` | 业务边界、坐标、缩放与锚点 |
| `render`, `renderScope`, `layoutLabels`, `layoutDocTrack` | 轨迹渲染、布局与碰撞；清理旧版本覆盖，分离投影与布局 |
| `finalRows`, `finalWindow`, `finalSpacer`, `finalNeedsWindow` | 根层虚拟渲染；不能由 DOM 推导全量业务状态 |
| `pointerContext`, `WHEEL_IDLE`, `DRILL_THRESHOLD`, `navigateCamera` | 当前导航手势及镜头状态机；先锁行为测试，再改内部组织 |
| `saveView`, `restoreView`, `historyScopes`, `scopeCache`, `obsKey` | 观察状态、层级与跨空间恢复；目前混合对象与可序列化数据 |
| `catalog44`, `changeEvents`, `isNewChange`, `markChange`, `projectInlineChanges` | 多层事件投影与已查看状态；目前部分深层事件ID依赖对象 identity/派生方式 |
| `syncAttention451`, `attentionSet451`, `milestone-halo455`, `.cluster` | 最终呼吸规则与聚合例外；独立风险/查看/动效控制 |
| `insIdentity`, `insDocs`, `insEventList`, `detailRender`, `renderScopeDetail`, `paintFocus434` | 上下文 Inspector；拆分对象类型模板与共享属性组件 |
| `avatarGroup`, `personIndex`, `people41`/人员浮层 | 头像、角色和名单；按稳定personId建立关系 |
| `showArtifact`/文档组件、部署演练 | 现阶段示例内容，不等同真实文档预览或真实部署执行 |

注意：原型中一些较早函数已被重赋值、覆盖或包装；清单仅为查找线索，不应作为完整的静态调用图。P2.0 必须产出最终有效路径清单。特别注意业务事实与 UI 状态目前混杂、模拟日期和角色固定、HTML 字符串拼接及重复重渲染。

### 3.3 P2.0 出口条件

- 原型基线可运行、确定版本、记录截图及基本操作录像/帧对照（无需上传大型视频）。
- 有实际仓库审计报告或准确的阻塞清单；技术选择有证据而非推断。
- 回归测试计划对照第8节的可复现编号；冻结规则与工程缺陷分开。
- 下一阶段切分到具体模块/文件、依赖关系、验证命令和可回滚路径。未取得本地仓库时不可虚构已完成工程化。

## 4. 阶段二建议架构（非现有仓库事实）

### 4.1 分层与依赖

```text
Future Intelligent Adapter / Mock Provider / Host Provider
             │ validated snapshots + deltas
             ▼
    Contracts + Normalized Domain Store
             │
             ├── Query / Event Catalog / Deadline & Status Selectors
             │
             ▼
    Observation Engine ── Observation State + History / Navigation
             │
             ▼
    Projection Engine (Scope, Timeline, Awareness, Inspector, Search)
             │
             ▼
    Layout Engine (coordinate, tick, label collision, cluster, virtual window)
             │
             ▼
    Presentation Components + Motion / Camera + Overlay Manager
             │
             ▼
    Workbench Shell / Host Bridge
```

建议把接口置于稳定边界，纯域层不依赖浏览器 DOM、UI 框架或宿主。投影层负责业务事实到可视对象的转换，布局层负责像素坐标与碰撞。组件不直接从来源原始 JSON 推算业务含义。DOM/Canvas 是可替换实现，观察规则属于领域及交互模型。Host Bridge 与数据 Provider 通过端口接入，而不是在业务组件内 scattered SDK calls。图中是职责结构，不是规定必须用微服务或独立 npm 包；阶段二优先模块化单前端，避免过度设计。

### 4.2 候选模块目录（根据实际仓库调整）

```text
src/workbench/
  contracts/        # types/schema/version/validation
  domain/           # normalized store, selectors, clocks, identity, facts
  observation/      # scope state, filters, selection, history, bookmarks
  navigation/       # wheel intent, camera lifecycle, locator
  projection/       # timeline/awareness/inspector/search view models
  layout/           # time coordinate, ticks, collision, cluster, virtualization
  ui/               # Shell, Toolbar, Index, Timeline, Inspector, Search
  overlays/         # people/events popover, tooltip, reader, dialog
  motion/           # tokens, attention rules/presentation, reduced motion
  theme/            # semantic tokens, CSS variables, typography
  providers/        # provider interface, mock data; future adapter port
  host/             # host integration ports, settings, persistence
  fixtures/         # normal, abnormal, stress, regression fixtures
  tests/            # unit, integration, browser, visual, performance
```

实际仓库可能采用 feature-based 或 package-based 结构，允许合并，不要求目录一一对应。核心是依赖方向及可测性。框架、虚拟列表库、状态库、图标库和测试工具需 P2.0 审计后决策；优先使用现有框架和 CSS/SVG/Canvas，不因成熟产品用了某库就引入它。用户只接受完全免费、开源且源码可审计的运行时/研发依赖，内网优先 npm 可用与离线构建。候选库需验证许可证、体积、API、目标浏览器支持及维护风险。不要直接选择商业甘特图或付费组件。

## 5. 标准数据契约：本阶段要做什么

目标是形成工作台消费的**标准业务事实**，不实现智能 Adapter。以下是 P2.1 草案，必须结合原型与企业数据能力调整，不声称原型已经具有这些完整类型。

### 5.1 实体、身份与时间

| 实体 | 核心字段/规则 |
|---|---|
| Requirement | 稳定ID、来源引用、名称、组织/系统关系、生命周期当前状态、可选描述；ID不等于展示编号 |
| StageInstance | instanceId、requirementId、标准语义key、实际状态、可选起止、轮次/父关联；允许多实例、并行、退回、跳过 |
| Milestone | milestoneId、所属阶段实例、类型、原计划/当前计划/实际/预测（各自独立）、状态 |
| Activity | activityId、scope/requirement/stage/system关联、任务或缺陷类型、状态周期、来源；不限固定层级 |
| Scope | scopeId、parentId（可选）、对象引用、可进入子空间、显示类型；业务关系与导航投影分离，防循环 |
| System | systemId、名称、团队/归属；本系统由上下文设置，不硬编码 auth |
| Person | personId、可访问名称、头像、团队；允许身份未映射及同名人员 |
| Responsibility | subjectId、personId/teamId、role、有效区间、来源；同角色可多值，角色与历史actor独立 |
| Artifact / Version | artifactId、版本稳定ID、类型、所属阶段/系统、来源引用、正式发生时间、阅读权限 |
| BusinessEvent | eventId、类型、objectRef、occurredAt、observedAt、业务前后值、actorRef（可空）、来源、严重程度、明确关联 |
| SourceState | sourceId、资源覆盖范围、同步时间、状态、权限/可用性/冲突信息 |

使用稳定的 namespaced ID，避免展示编号冲突：同一个外部对象从不同团队/来源读到时不能仅凭名称合并。正式事件尽量由来源提供稳定唯一 ID；无 ID 的来源需 adapter 确定性合成并记录版本/来源，而不是每次刷新随机 UUID。时间区分：实际事件 timestamp（含时区或UTC）、计划 date-only（业务日历和时区明确）、区间、未知、未来预测。不要将 date-only 直接转本地午夜造成跨天；模拟日期通过 Clock 注入，运行时使用真实时钟及明确的业务时区。时间精度不足时不擅自补秒、分钟。模型无事实时用 null/explicit status，不用 NaN/0/虚构日期。

### 5.2 示例 TypeScript 契约草案

```ts
// 示例仅用于约束语义，P2.1 需结合实际仓库确定 schema 与版本策略。
type Id = string;
type EntityKind = 'requirement'|'stage'|'milestone'|'system'|'activity'|'artifact'|'person'|'event';
type EntityRef = { kind: EntityKind; id: Id };
type SourceRef = { sourceId: Id; externalId: string; revision?: string; url?: string };
type TimeFact =
  | { kind: 'instant'; value: string } // ISO 8601 with offset
  | { kind: 'date'; value: string; calendarId: Id }
  | { kind: 'unknown'; reason: 'notProvided'|'notSynced'|'forbidden'|'unsupported' };
type Availability = 'ready'|'empty'|'partial'|'stale'|'forbidden'|'unsupported'|'error'|'conflict';
type Fact<T> = { value: T; sources: SourceRef[]; observedAt: string; provenance: 'source'|'mapped'|'inferred' };
interface BusinessEvent {
  id: Id;
  subject: EntityRef;
  requirementId: Id;
  type: string;                       // stage.completed, milestone.rescheduled, deployment.failed, ...
  occurredAt: TimeFact;
  observedAt: string;
  severity: 'info'|'attention'|'critical';
  before?: unknown;
  after?: unknown;
  actor?: EntityRef;
  sources: SourceRef[];
  related?: EntityRef[];
}
interface ObservationState {
  version: number;
  scopeId: Id | null;
  filters: Record<string, unknown>;
  viewport: { anchor: TimeFact; pixelsPerDay: number; topObjectId?: Id; rowOffset?: number };
  selected?: EntityRef;
  focusedEventId?: Id;
  inspector: { open: boolean; scrollTop: number; expandedKeys: string[] };
  density: 'comfortable'|'compact';
  indexWidth: number;
}
interface WorkbenchProvider {
  getSnapshot(signal?: AbortSignal): Promise<BusinessSnapshot>;
  // 实现可选；定义版本、序列、水位与恢复策略后使用。
  subscribe?(onDelta: (delta: BusinessDelta) => void): () => void;
}
interface WorkbenchLocator {
  locate(ref: EntityRef, opts?: { scopeHint?: Id; preserveOrigin?: boolean }): Promise<LocateResult>;
}
// BusinessSnapshot / BusinessDelta / LocateResult 由P2.1进一步定义：
// schemaVersion, source scope, revision, validated upserts/deletes, explicit result status.
```

这不是可直接编译的完整接口文件（未定义类型是待设计契约），更不是要求一开始实现所有扩展能力。设计 locator 供未来个人任务浮窗定位业务对象；预留可选会话关联端口即可，不创建会话映射实现。外部 URL 只允许经验证、经权限校验的来源地址。未授权事实不得进入前端搜索索引、浮层、日志或缓存；前端隐藏不是安全控制。Adapter 将来可以产生推断类信息，但必须携带来源/推断标识，UI 不得自动升级为正式业务事实。

### 5.3 派生规则及数据更新

- `deadline`、`nextMilestone`、`isArchived`、`activeStageInstances`、`riskSummary`、`unreadCounts` 统一纯函数；上层汇总与下层详情共用事实。已完成且未查看、新的异常、期限风险分别计算，避免把新完成当风险或把读状态当业务解除。
- 近期变化初始化策略当前为模拟最近3自然日（`now-2`），正式版应定义首次启动/工作区水位/多用户读状态；运行期事实具有稳定 ID，后续重复同步不能重复计数。`seen` 与 `resolved` 分开存储，按用户/工作区隔离。
- 增量更新具备 revision 或 sequence、幂等、去重、乱序保护、可重放；冲突保留来源证据，禁止最后一个到达的低版本记录覆盖新事实。接收 delta 后更新必要投影，不强制改变筛选、选中、行高或当前日期。对象在查看期间归档/删除/撤权时，以明确状态提示并安全清理不可访问内容。
- 上层投影只引用相同 eventId，不为摘要生成新事件。若无真实日期，不在时间轴创建伪锚点，仍可在详情/来源状态展示。
- 模拟 Provider 必须能给出确定性快照与增量流，用于测试改期、完成、部署、撤权、重复/乱序、来源延迟、历史查询。真实企业连接器不在本阶段。

## 6. 工程化推进顺序与门槛

阶段编号 P2.0–P2.6 是建议组织方式，不是必须按版本发布。每一轮保留原始 HTML、可运行工程与回归结果，不进入无法运行的大规模重构。若本地已有实现可复用，缩短对应阶段，但不能跳过验收。

| 阶段 | 核心工作 | 必须交付与退出条件 |
|---|---|---|
| P2.0 基线/环境审计 | 当前文件、实际仓库、目标宿主、技术方案、风险 | 本地启动记录、行为基线、截图、迁移任务清单 |
| P2.1 数据与领域 | 标准 schema、fixture、纯 selector、Provider/Clock | 校验错误、日期、阶段实例、下一节点、归档、去重单测；旧数据适配桥 |
| P2.2 观察内核 | Scope、ObservationState、定位器、返回栈、持久化接口 | 选择/过滤/跨空间返回/同层切换/撤权恢复可自动回归 |
| P2.3 时间与导航 | 坐标、刻度、事件聚合、虚拟行、手势状态机、连续镜头 | 行高/锚点/标签碰撞/500项/物理手势可测试；保持4.4.2行为 |
| P2.4 UI 组件工程 | Shell、Index、Timeline、Inspector、人员、文档、搜索、动态、主题 | 对照设计语言视觉与交互回归，4.5.6动效与计数规则无退化 |
| P2.5 宿主与运行健壮性 | Host Bridge、持久化、来源状态、安全边界、兼容性 | 独立运行及宿主挂载卸载、无外网依赖、目标浏览器/实际设备验证 |
| P2.6 验收收敛 | 压测、视觉、可访问性、长期运行、构建与维护文档 | 可部署可测试工程，明确通过/未通过项和环境、回滚方案 |

### 6.1 迁移策略

先冻结原型测试，然后把纯逻辑提取到可测试模块，在旧 UI 与新 domain 之间用临时桥接，逐步替换投影、布局和组件。不要先把整份 HTML 塞进框架组件中就宣布工程化，也不要一次性删掉旧行为后重写。允许把原型拆成独立静态测试 harness；先让新领域模型通过同一批 fixture 的输出对比，再替换渲染。每次迁移记录：原型函数/行为 → 新模块 → 测试 → 差异 → 删除的历史覆盖/兼容代码。需要重构手势时先做事件序列测试，不能靠看起来顺滑代替误触测试。

### 6.2 设计令牌和组件管理

将实际生效 token 收敛到单一源（如 CSS variables + 类型化语义名称）；浅深主题/状态/动效统一。样式层级明确，避免多轮 `!important` 覆盖（必要例外如 reduced-motion 记录理由）。自定义时间轴不套传统 Gantt 内部模型。UI 组件只消费 view model；复杂布局测量集中执行。所有图标、字体、静态资源可内网构建；文档阅读先保留示例接口，不在 P2 引入需要外部服务的格式转换。组件库建议只用于可复用原语，不能自动替换现有视觉；独立样例页/组件测试可验证真实状态矩阵，但无需额外造管理页面。

## 7. 工程风险与必要的验证

| 风险 | 处理要求 |
|---|---|
| Chrome 119 / Windows | 对 color-mix、dvh、ResizeObserver、structuredClone、dialog、CSS/JS新特性逐项检查；真实目标内核跑回归，必要时提供可维护 fallback。不能仅靠浏览器 user agent 模拟宣称兼容。 |
| 物理手势 | wheel.deltaMode归一、触控板捏合常表现为Ctrl+wheel；不能可靠识别硬件类型。真实设备验证，不使用滚动边界退出。 |
| 镜头性能 | 两场景Canvas连续过渡、反向操作、取消；虚拟窗口变更时目标快照需稳定，禁止强制锁定用户长时间操作。 |
| 事件覆盖 | UI 多层表示必须共用 ID；已读仅清除观察提示；未读事件到达不反复播放；静态风险不依赖动效开关。 |
| 大规模 | 全量事实索引与可见渲染分离；深层密集活动也需评估虚拟化；避免读取全部DOM进行每帧计算。 |
| 时间 | date-only / timestamp、时区、日期差、跨年/DST、模拟时钟切换、暂停规则；未知与非法日期必须可测试。 |
| 观察恢复 | storage 版本化、校验、按用户/工作区、过期/丢失对象；跨浏览器/关闭重开实际测试；禁止将旧事实快照当实时事实。 |
| 安全 | 原型含innerHTML与字符串拼接；所有外部输入必须编码/安全绑定、URL校验、CSP与宿主权限；审计资源访问和日志。 |
| 异步与权限 | 局部来源失败、旧数据、未授权、冲突独立；增量乱序及离线重连；不自动创建假业务事实。 |
| 资源清理 | mount/unmount 对称取消订阅、RAF、timeout、observer、全局监听；避免切换模块时持续动效/内存泄漏。 |
| 视觉漂移 | 组件库默认样式/全局 CSS 不得覆盖冻结语义，回归截图+真实交互验证。 |

## 8. 验收测试矩阵（P2必须形成自动化和人工证据）

以下为待执行测试计划。不能把表格本身标为通过。建议使用仓库已有测试框架；浏览器可用 Playwright 等免费开源工具，版本与依赖在 P2.0 验证。截图比较必须允许合理字体/平台抗锯齿差异；针对动效使用固定时间/帧和局部像素变化，不能只查 CSS class。

| ID | 场景 | 预期 |
|---|---|---|
| D-01 | 默认16需求fixture | 14未归档、2历史；无历史需求出现在默认列表；统计与过滤一致 |
| D-02 | REQ-031逾期测试 | 下一节点测试完成；查看不解除逾期，风险与倒计时一致 |
| D-03 | 未排期/暂停/取消/跳过 | 不虚构日期；不生成不应有的期限风险；历史保留 |
| D-04 | REQ-056测试退回 | 首次开发完成保留，新增整改实例，下一节点为整改完成 |
| D-05 | 并行设计开发 | 多活跃实例，选择最近已知有效下一期限，不覆盖实际历史 |
| D-06 | REQ-050分批上线/回滚场景 | 部署成功≠业务交付；回滚保留原上线并重新观察 |
| D-07 | 多来源未知/过期/未授权/空/冲突 | 分开显示，不当作0或无记录；搜索不泄露未授权内容 |
| D-08 | 同名人员/多人/责任转交 | 稳定身份去重，完整名单，历史actor不随当前负责人变化 |
| T-01 | 默认1440×900 | 今日约54%位置、日期约66px/day、行高120/96、左索引316px、详情410px（具体值按视口/设置） |
| T-02 | 连续缩放/跨月/小时 | 指针锚点稳定，刻度滞回，业务边界有限，不丢失关键节点 |
| T-03 | 事件重叠与聚合 | 主线和次级轨迹不重叠，保留真实锚点，+N展开全部对象，缩放重聚合 |
| T-04 | 改期发生日期与新日期 | 默认定位变更发生时间，可从详情另跳转新计划日期 |
| N-01 | 局部滚轮深入 | 连续两次输入进入一个层级；普通节点点击详情，普通滚动不深入 |
| N-02 | 深层普通双指滑动 | 画布即使不足一屏/到底也不返回 |
| N-03 | 宽容返回 | 观察周期左/右空白、面包屑、捏合可返回；排除控件误触 |
| N-04 | 惯性/反向镜头 | 不连续跨层；反向捏合可逆；恢复一致的选择和观察位置 |
| N-05 | 同层切换 | 日期尺度尽可能保持，目标时间边界不足时合理钳制 |
| N-06 | 打开Inspector/窄屏抽屉 | 不擅自改变时间精度；必要时最小平移；关闭恢复焦点 |
| A-01 | 未查看阶段完成 REQ-050 | 测试完成绿色呼吸3.6s，峰值/静息可辨；查看后停止，上线临期独立保持 |
| A-02 | REQ-031受阻旁+1 | 纯计数绝不呼吸；风险静态色，具体测试逾期节点继续呼吸；展开可查隐藏上线 |
| A-03 | 重要变化跨层 | 同一eventId，在深层查看同步更新根层计数，不重复事件 |
| A-04 | 普通变化/新完成/风险 | 普通一次，完成绿色持续，风险按状态持续；无语义冲突 |
| A-05 | 动效关闭/reduced-motion/后台 | 停止持续动画，文字/状态色/风险/计数不丢失；恢复不反复播放已查看事实 |
| A-06 | 大量变化及视野外 | 横纵方向提示准确，原位更新不改变行高/滚动，列表支持分页搜索，通知可定位 |
| I-01 | 改期→其他事件→返回 | 原变化焦点、日期、缩放、详情展开和滚动均恢复 |
| I-02 | 多人头像 | 单/多/8+人、重名、缺失、悬停、搜索、个人卡片返回名单，不撑高原布局 |
| I-03 | 文档版本 | 变化入口先展示版本事实，阅读对应版本；本系统+公共，其他系统按权限深入 |
| I-04 | 搜索已归档/未挂载/深层 | Ctrl+K，能直接定位历史/最后一项/缺陷；返回原观察 |
| P-01 | 500项/498未归档 | 全量统计、筛选、搜索正确；视野+缓冲行窗口，不挂载所有需求 |
| P-02 | 3个8系统、单系统32活动 | 进入/返回、人员/事件/交付物布局与操作一致 |
| P-03 | 连续滚动、缩放、快速主题切换 | 无明显卡顿和泄漏；记录真实帧率/长任务/内存，不编造结果 |
| P-04 | 运行中重复/乱序 delta | 幂等、正确归并、风险更新、选中/视野稳定 |
| Q-01 | 深浅主题/长标题/780px窄屏 | 布局、可读性、弹层边界、滚动和抽屉行为符合设计 |
| Q-02 | 键盘、焦点、减少动画 | Ctrl+K、Esc、焦点恢复、可访问名称、实际操作和对比度 |
| Q-03 | 持久化重开 | 实际浏览器/宿主退出重开恢复观察状态与已读，最新事实而非旧快照 |
| Q-04 | Chrome119及物理触控板 | 实机无关键行为退化；记录真实操作系统/浏览器/硬件 |
| Q-05 | 宿主反复挂载卸载/恶意字符串 | 无多余监听/定时器，安全呈现输入、权限隔离、断网可恢复 |

性能目标建议（待 P2.0 在实际环境建立可复现基线）：在500项固定行高场景中，挂载行数应与视野和缓冲量相关，而非总行数；关键交互避免连续主线程长任务（浏览器50ms长任务为观测指标）；60Hz显示设备尽量接近16.7ms帧预算，不能保证所有设备60fps；测量首屏、搜索、筛选、滚动、缩放、打开Inspector、镜头进入/退出的P50/P95，冷/热启动分开。记录设备、构建模式、数据量、运行次数和原始数据。长时间演练（建议至少30分钟）重复挂载、切层、搜索与动效，比较内存趋势；门槛经实际环境确认，不把历史单次250ms当硬性通用目标。

## 9. 完成定义与阶段边界

阶段二结束应形成：

1. 可独立启动且可以按已确认方式集成 DSH 的工作台前端工程，锁定依赖、可重复构建，离线/内网约束清楚。
2. 统一且可验证的业务事实契约、纯派生逻辑、模拟 Provider、时钟与数据状态表达；后续 Adapter 有明确接入点。
3. 保留4.5.6视觉及交互行为的模块化实现、设计 token 和组件职责，所有新增差异记录原因与证据。
4. 可持久化观察状态、统一事件读状态、跨空间定位、实际宿主接口、安全和资源释放策略。
5. 自动化与人工验收报告、性能数据、真实目标浏览器与触控板测试、已知问题与限制。若目标环境无法取得，必须列阻塞，不得把阶段标记为生产验收完成。
6. 完整工程文档、测试/运行命令、许可依赖清单、版本及回滚方式。新 Agent 可仅凭仓库与文档继续工作。

当前阶段的成功不是把页面重写成另一种美观界面，也不是提前完成智能 Adapter。成功是：**冻结的观察体验在可维护、可测试、可扩展的真实工程中完整保留，能够稳定消费未来的标准化业务事实。**

## 10. 每轮工作回报模板

```text
阶段/任务：
本轮完成（真实修改文件及对应行为）：
冻结基线保持情况：
实际执行的命令/测试/环境：
通过/失败/未运行的验收ID：
关键截图或性能数据（如适用）：
设计/架构取舍与理由：
尚存问题、风险和阻塞：
是否满足当前阶段出口条件：
下一轮的具体任务（不承诺后台执行）：
```

新会话应按照这套原则推进，不能仅给一份漂亮架构图、不断生成新原型，或声称尚未执行的测试通过。可以先执行独立基线复核，待实际仓库提供后再确认最终技术方案。
