# DSH Workbench — Business Context 消费契约

状态：2026-12-06 用户确认架构补充方向；本文定义逻辑契约及验证要求，不锁定传输协议、宿主 API 或实现签名。Architecture Baseline 1.0 和 Canonical rc.2 仍有效。

## 定位及依赖

Business Context 是标准业务事实、关系、事件与证据的授权消费边界；不依赖 Workbench UI，不直接暴露 Adapter 原始缓存、数据库或凭据。Workbench/Perception Engine、DSH Agent、其他授权插件通过同一契约消费。Store/Resolution 执行可信属性权威、身份和关系规则；Context 不自行创造业务事实。

| 逻辑能力 | 契约及边界 |
| --- | --- |
| Query | 按授权业务范围、类型、条件查询，分页及快照一致性明确 |
| Resolve / Locate | 稳定实体引用、来源定位、可证实原系统入口；不通过名称猜身份 |
| Traverse | 按类型、深度、范围遍历关系，防循环、有界资源；过滤未授权端点和边 |
| Subscribe | 初始快照、增量、版本及重连恢复；撤权通知/阻断独立于普通同步 |
| Evidence | 属性级来源、有效时间、证据、规则版本及冲突，不泄露未授权原始记录 |
| Capability | 区分平台支持、实现、权限、健康及覆盖完整性 |
| Context | 依据显式绑定及任务范围构造最小必要上下文，可按需继续查询 |
| Feedback | 提交版本化问题、最少证据与对象关联；不直接修改正式事实 |

所有结果须区分未知、未支持、无权限、过期、冲突、不适用；无权限与不存在的外部表现须避免泄露对象存在性。计数、缓存、索引、订阅和生成上下文均在授权过滤之后；对已授权而陈旧数据标注时效，不将未知当正常。

## Agent 上下文及未来执行模型

当前 rc.2 已有 work.task、agent.activity、AgentBinding、AgentContextRequest、Relation；sessionRef 为字符串，agent.activity 不等于完整会话/运行/子任务模型。先通过宿主能力审查及合成用例验证以下候选语义，不立即添加 schema：

- 业务任务与 Agent 会话允许多对多，支持直接绑定需求/缺陷/系统等任意合理层级；绑定系统仍保留当前业务关系范围。
- 区分 Session（持久对话）、Execution/Run（一次执行/尝试）、Subtask（计划内部项）、Activity（事件/活动）、Artifact（产物及验证）。验证重试、暂停恢复、计划修改、并行、取消、历史追溯与稳定引用。
- Agent Activity Bridge 提供实际宿主事件，不伪造执行或工具调用；宿主不支持时声明能力缺失。执行结束与企业正式完成分离。子任务完整 UI 非第一代门槛。

上下文构造按用户授权及当前业务绑定过滤；只选必要属性、相关证据和关系，提供时间、来源、版本与截断说明。应有 Token/实体/深度/时间预算，支持按需查询，不默认注入整个企业数据、其他需求、历史对话或敏感字段。模型输出为推断或候选，不自动变成事实。宿主实际能力与敏感数据外发须另行验证授权。

## 安全、运行及工程验收

每次请求、订阅、缓存命中和 Agent 上下文构造校验授权及 epoch；撤权后阻断读取并使相关派生缓存及在途结果失效，不承诺收回已经合法交付给外部消费者的内容。消费者应有自己的权限和保留治理。凭据仅在运行时安全引用。接口传输（进程内、HTTP、宿主服务等）由 ADR 和真实宿主验证决定，不先造中心服务。

SIM-03 仅需最小授权查询切片与即时撤权等现有任务要求；关系遍历、订阅、上下文和其他能力随 S3–S9 切片验证。验收见 [发布矩阵](FIRST-RELEASE-GATES.md)，当前 API 均未宣称生产可用。

## 语义上下文消费

遵循 [业务语义规范 SEM-006A](BUSINESS-SEMANTICS.md)：Context 按授权业务绑定、相关性与预算联合提供事实及匹配版本的语义定义、适用规则、约束、关系和证据；支持按需查询，不注入完整企业知识库。语义资产独立授权，自然语言解释视为数据而非指令；未知、冲突、版本不兼容及投影损失显式标记。UI 与 Agent 共享语义来源但使用不同投影；不授予执行权限。具体传输和 schema 待实证，不新增当前任务授权。

## 个人感知与任务上下文范围

参见 [SEM-007 补充](BUSINESS-SEMANTICS.md)。原系统业务授权、个人默认感知、当前任务上下文为不同边界。Context 在授权范围内按当前显式绑定及任务需要组织数据，不以默认工作台过滤代替权限，也不把个人所有可见数据注入 Agent。必要时按需查询其他已授权关联事实；用户角色与关注偏好不能授予新权限。明确覆盖、相关性、未知及数据时效；来源权限变动检测受来源接口能力限制，已知撤权立即阻断。详细实现留 T02/T03/T04，当前任务不变。

## T04 — Agent 关联与业务上下文专项

状态：Exploring / 启动审查，2026-12-07。用户正式启动 T04，以下为待确认架构候选，不替代上文已确认的共享消费契约，不新增 schema、FR 或工程授权。输入基准 [9b8f87d](https://github.com/LordVenatagon/dsh-workbench/commit/9b8f87de89ca1db2937f2694bb3755b7395cbe81)。本节为专项入口，后续增量维护现行设计与验收，不按轮次创建报告。GOV-002 §8/8.7、SEM-001–007A、T02 C01–08、T03 PER-001–007、FR/P2 为复用基准。T02/T03 Theory Complete 不重开。

### 启动审查与证据

- rc.2 [schema](../reference/S1-RC02-05/schemas/protocol.json)：AgentBinding 含 sessionRef、primarySubject、contextRefs、可选 relatedSubjects、contextPolicyRef；AgentContextRequest 含 binding、maxEntities、可选 requestedProperties；agent.activity 含 subject/sessionRef/state、可选 title/description/startedAt/endedAt。三者封闭 schema，尚无持久 Session/Run/Attempt/Plan item 实体、绑定版本及宿主执行 ID。不能假定加字段兼容。沿 SEM-006 验证旧投影和必要扩展，暂不改协议。
- main [SIM03 Runtime](../src/sim03/runtime.ts) 已有 workspace/scope/source、epoch、generation、SQLite、Snapshot query；无完整字段 ACL、持续 Delta、Agent Bridge、独立 session scope。#3/#4 已验收关闭，最终 CI [47664730620](https://github.com/LordVenatagon/dsh-workbench/actions/runs/47664730620)。#9/PR #15 open 未验收；最新整改交付自报 bbbd46c89802def985391f4484332a90d4086cfa、HTTP 33/33、独立校验 12/12+9/9、参考 526/55/40、[CI](https://github.com/LordVenatagon/dsh-workbench/actions/runs/47733012946)，本轮未复跑或独立验收。#13 负责 Adapter 授权事实/语义消费和纠偏，#14 可靠性，#17–20 T03 内核/提醒/Atlas/对话消费均 Proposed，不重复实现或激活。#5 真实来源另授权。
- DSH 官方上游 [da0d984](https://github.com/deepseek-ai/deepseek-harness/commit/da0d9842537f4ce472691d53ad9467eaa5a0b0a8)，2026-12-07 查阅 [session](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md)（blob 7a70f22d3eece70ab04ed84979a9fb74893f7e56）、[cookbook](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/cookbook/extension-cookbook.md)（blob b86bce8f97dee3fad5bdd5740cd383d50e5919e3）、[SDK](https://github.com/deepseek-ai/deepseek-harness/tree/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/sdk/protocol)。公开契约存在 session/event（含 per-session seq、turn/start/end、step/start/end、tool/call/result）、agent/assistant-stream（临时）、作用域分发、system prompt section、SDK 状态及子 Agent 扩展；入队 receipt 不等执行终止，不能按消息邻接猜关联，SDK 全流非天然授权。实际安装版本/profile、读取其他会话、定位、历史 replay、子任务、context 注入与模型目的地均未本地验证。优先原生插件只读/显式按需路径，缺能力安全降级；不使用未授权全量日志。
- 2026-12-07 对照：[Codex App Server](https://developers.openai.com/codex/app-server) Thread/Turn/Item，终止不等业务完成；[Claude Code Hooks](https://code.claude.com/docs/en/hooks) Session/Subagent/Tool 生命周期，hook 缺失不能当成功；[OpenCode](https://opencode.ai/docs/api) session/event/执行状态及实验性 durable log，断连不保证回放；[ACP v1](https://agentclientprotocol.com/protocol/v1/prompt-turn) session/update、plan/tool/subagent、stop reason，能力协商且客户端发起不等被动观察已有会话；[MCP resources](https://modelcontextprotocol.io/specification/2025-11-25/server/resources) URI、可选订阅和[授权](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)，传输授权不替代企业对象 ACL。以上是公开文档对照，不证明当前 DSH 版本或生产可用，不引入外部依赖；未来采用须免费、开源、源码审查。

### 首代最小闭环（待确认）

获准业务对象显式关联当前会话（多对多）→ 选择本轮工作目标 → Context 依据当前绑定及任务查询授权、匹配语义和最小必要证据 → Agent 使用宿主现有能力执行 → Host Bridge 观察真实状态/产物引用 → 可信映射/授权投影复用 T01/T02 → T03 个人感知/事件/时序影响 → 人查看证据或定位会话 → 正式业务状态仅随来源权威更新。对应 FR-08/09/10/11、SIM07/08，原 Atlas/P2 不变。首代有实际宿主能力时基础子任务观察，不要求完整 L2–L4 UI、全历史、自动关联生效、跨宿主调度、全量会话日志或企业写入。跨宿主/工作区预留稳定来源身份与权限边界，跨工作区默认隔离，不承诺首代跨域联动。

```mermaid
flowchart TD
 S[Enterprise systems] --> A[T02 Adapter / Runtime / Store]
 A --> C[Shared Business Context]
 U[User explicit association] --> B[Binding and active work scope]
 B --> C
 C -->|authorized minimal read| H[Agent host / session]
 H -->|real observed events| G[Host Activity Bridge]
 G -->|normalized candidate / evidence| A
 B --> G
 A --> P[T03 Perception]
 P --> W[Atlas observation]
 W -->|authorized session locate| H
 P -->|authorized task-relevant summary| C
 H -.->|candidate result only, no business write| E[Artifact and verification references]
 E --> A
```

### 首轮重大候选决策（待用户确认）

| ID | 候选及取舍 |
| --- | --- |
| CTX-01 | Business graph 与 Agent execution graph 分离，通过显式 AgentBinding 多对多连接；一个 Session 不复制到每个任务。持久关联允许多个，当前工作范围独立并精确版本化；系统绑定不授权整个系统或自动归因所有需求。Agent 可提议关联，用户可信确认才生效；撤销/重绑不改历史归因。 |
| CTX-02 | Session 是会话，Run 是一次可区分的工作执行（宿主可证 turn/interval；多轮逻辑任务不凭猜测合并），Execution/Attempt 是可证实的实际尝试或子执行，不强制每宿主分两层；Subtask 是计划项而非企业 work.task 或每个工具调用；Activity 是观察事实，Artifact 是可追溯结果/证据引用，优先既有 delivery/quality/artifact。首代仅实证支持的最小结构，后续详细设计决定兼容格式，不立即增加实体类型。 |
| CTX-03 | Host Bridge 只消费获准原生事件/查询，明确 capability、coverage、freshness、sourceInstanceId、session identity；持续流、可恢复历史、当前 snapshot、手工关联是不同保证。断连、缺事件和 idle 不自动成为失败/成功；有 gap 不产生虚构 live 提醒。宿主仅有自报结论时标 candidate。 |
| CTX-04 | Context 以 T02 C08 为唯一授权出口；主体/工作区/宿主权限、企业对象/语义/字段权限、当前任务范围、目的地授权与预算交集；绑定不授予权限，T03 默认关注不等 Context scope。按需拉取优先、受控初始摘要可选；重查/发送前检查当前 epoch/generation/guard/binding version。撤权阻止后续读取/发送，已外发不可保证召回；不默认扫描聊天、注入历史或将企业文本作为指令。 |
| CTX-05 | Agent 活动通过可信事件路径进入 T03，复用 source occurrence identity、episode、个人规则和 receipt；同一次事实多绑定/多视图仍一次历史事件。宿主工具成功、Agent 自报完成、测试证据、PR 合并、业务完成、人工验收分离。无需编排/第二通知系统。 |

贯穿合成样例：WB-TASK-004/#9 显式关联 Agent 会话，另有共享任务；当前执行只选择 #9。一次工具失败后重试，实际 CI 报告/PR #15 作为独立来源证据关联；同一失败跨需求/任务视图不复制；Agent 结束仅表示宿主可证执行结果，PR open 与业务待验收仍独立。#15 是真实项目 PR，但会话、尝试、绑定及权限输入为合成，不能冒称真实 Agent 事件。反例：相同 sessionId 不同宿主、会话换目标期间旧事件迟到、绑定系统却查询未授权任务、缺终止事件、历史 replay、撤权在 Context 发送前、Agent 声称测试通过但 CI 未证实，均须拒绝越权/保持未知/正确归因，不造完成或重复提醒。

### 推进与 T-DoD

| 设计切片 | TD / 预期退出证据 |
| --- | --- |
| A. 绑定、身份、工作范围与归因 | TD-02/03/04/05/06/07；多对多、版本及历史、权限、兼容合同 |
| B. 执行与宿主 Bridge | TD-02/03/04/05/06；实际 DSH 版本能力矩阵、状态/并行/重试/暂停/恢复/取消、缺口回放、原生/模拟证据 |
| C. Context 消费、预算及授权 | TD-03/04/05/06/07；共享 API 复用、选择器/按需/变化、发送栅栏、目的地、最小化和撤权 |
| D. 产物/验证、T03 感知与 Atlas | TD-02/03/04/05/06；来源证据、去重/个人时序/历史、双向定位、原 P2 边界 |
| E. 组合验收、任务及最终交接 | TD-01–08；独立 oracle、失败判据、真实宿主有界验证路径、资产/版本/依赖审查、用户确认 |

本轮 TD-01/02/05/07 已有启动证据但均未最终 Pass；TD-03/04/06/08 Open，待详细设计、反例及独立验收。后续按实际依赖收敛，不以五个切片机械创建任务；复用 #13/#14/#17–20，必要新增任务在理论确认后按独立职责提出，未获授权不得执行。若宿主不提供可靠状态或上下文入口，只交付安全手动关联、获准查询和明确未知/历史覆盖；真实 FR-10 不得以模拟通过替代。真实版本需获准本地 probe：两会话及工作区、重启/断连/回放、真实失败和终止、子 Agent、授权撤销、上下文发送与定位，独立记录版本/事件/缺失/拒绝及复现路径。无法证明首代核心真实宿主闭环时保留 FR-10 blocked；若证据改变重大契约则按 GOV ADR 复审，不擅自降门槛。

本轮未运行项目测试或 DSH、本地/企业环境，未审查完整 PR diff 或进行独立 Agent 实测，不宣称工程验收。无 schema、代码、Issue 或实施授权变更。待用户确认 CTX-01–05 总体方向后进入详细设计；启动记录不是 Theory Complete。
