# DSH WorkNerve — Business Context 消费契约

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

状态：Exploring / 详细设计推进，2026-12-07。用户正式启动 T04 并同意继续细化，以下含待确认架构候选，不替代上文已确认的共享消费契约，不新增 schema、FR 或工程授权。输入基准 [9b8f87d](https://github.com/LordVenatagon/dsh-worknerve/commit/9b8f87de89ca1db2937f2694bb3755b7395cbe81)。本节为专项入口，后续增量维护现行设计与验收，不按轮次创建报告。GOV-002 §8/8.7、SEM-001–007A、T02 C01–08、T03 PER-001–007、FR/P2 为复用基准。T02/T03 Theory Complete 不重开。

### 启动审查与证据

- rc.2 [schema](../reference/S1-RC02-05/schemas/protocol.json)：AgentBinding 含 sessionRef、primarySubject、contextRefs、可选 relatedSubjects、contextPolicyRef；AgentContextRequest 含 binding、maxEntities、可选 requestedProperties；agent.activity 含 subject/sessionRef/state、可选 title/description/startedAt/endedAt。三者封闭 schema，尚无持久 Session/Run/Attempt/Plan item 实体、绑定版本及宿主执行 ID。不能假定加字段兼容。沿 SEM-006 验证旧投影和必要扩展，暂不改协议。
- main [SIM03 Runtime](../src/sim03/runtime.ts) 已有 workspace/scope/source、epoch、generation、SQLite、Snapshot query；无完整字段 ACL、持续 Delta、Agent Bridge、独立 session scope。#3/#4 已验收关闭，最终 CI [47664730620](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/47664730620)。#9/PR #15 在启动审查时 open 未验收（现已 Accepted，见 CTX-01C）；当时最新整改交付自报 bbbd46c89802def985391f4484332a90d4086cfa、HTTP 33/33、独立校验 12/12+9/9、参考 526/55/40、[CI](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/47733012946)，本轮未复跑或独立验收。#13 负责 Adapter 授权事实/语义消费和纠偏，#14 可靠性，#17–20 T03 内核/提醒/Atlas/对话消费均 Proposed，不重复实现或激活。#5 真实来源另授权。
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


### CTX-01A：Binding 建立入口与协议边界（Proposed，2026-12-07）

用户同意进入详细设计，并询问 Binding 是否通过 MCP 或 ACP 实现。记录总体方向可继续细化，不将该次询问视为对下列协议取舍、权限和详细契约的批准。目标 TD-02/03/04/05/06/07；复用 SEM-002/003、C08、PER-002/006 与上文 AgentBinding；不新增协议/schema/依赖或工程授权。

**核心所有权：** Binding 是 Workbench 私有控制记录（非企业正式事实、非 MCP transport session、非 ACP Session 本身），表达已确认的业务对象与稳定宿主会话身份关联。所有入口调用同一可信 Binding 服务；首代优先在 DSH 插件侧以本地可信服务实现，物理 SQLite 表、进程内接口等可逆选择由工程验证，不先造中心服务。Native、MCP、ACP 均为适配边界，不分别维护关联数据库。业务 Adapter 继续独立；不让 Adapter 感知会话生命周期。

| 边界 | 职责及限制 |
| --- | --- |
| DSH Native（首代推荐） | 通过获准原生 Agent/Session 标识及 scoped tools 确定调用者，插件服务建立/查询关联、消费 Context；原生 session/event 观察工作活动。作用域是调用归因线索，不替代鉴权。 |
| MCP（通用消费候选） | 同一 Context 的 tools/resources 外观；可提供查询及关联候选提交，不由模型自报 sessionId 或 MCP 会话 ID 直接建立可信绑定。外部客户端若无法证明真实宿主会话，使用经用户确认、服务端限定的工作目标授权句柄，只承诺任务上下文查询；不冒称真实会话绑定/执行感知。 |
| ACP（跨宿主候选） | 当 Workbench 或获准桥接客户端确实拥有 ACP 通道时，映射 session/new 或受支持 session/load 的 sessionId、session/update、prompt stop reason，创建宿主身份映射与执行观察；ACP 不会自动监听另一个独立 IDE/CLI 已运行的会话，亦不替代 Binding。首代不要求实现 ACP client 或自动编排。 |
| 其他宿主专有 Bridge | Codex App Server、Claude Code Hooks、OpenCode 等按实际能力提供可验证身份/活动；不强制 ACP。首代不承诺所有宿主。 |

公开依据 2026-12-07：[DSH core](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md)（blob e552faecfee623a9ca713af606a00763e58783f9）明确 Agent.id 是 SessionId，agent.ctx 有 scoped 注册，initiator 是本地调用归因而非授权；[tools](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/tools.md)（4ef742c14d50136682bd75c6b0d296c2090fe19d）提供 ctx.tools.register、scope、Native/PTC 不同工具根及限制；[system-prompt](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/system-prompt.md)（403cdbcb9847fc9c121bc241f47a8d8f47372d41）支持 scope-aware assembly/section，但其内容可能持久化进 session log，不能默认持续注入企业敏感事实；[conversation](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/conversation.md)（fcab4a382e11b44fb5fab48bd4a09266c9a7ee20）提供可选 UI contribution，不能据此宣称已有工作台按钮。[MCP 2025-11-25 tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)、[transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)为固定版本对照，MCP 工具调用非宿主真实业务身份；[ACP v1 setup](https://agentclientprotocol.com/protocol/v1/session-setup)、[prompt turn](https://agentclientprotocol.com/protocol/v1/prompt-turn)区分独立会话、可选 loadSession、更新通知；ACP 可配置 MCP servers，两者互补，不把预览版本当必需依赖。上述为公开契约/源码静态证据，尚未实测实际安装版本、权限及客户端交互。

入口候选（非 Atlas UI 定稿）：从需求/阶段/任务发起创建并关联会话或选择已有获准会话；从 DSH 当前会话主动选择业务对象；用户通过对话要求关联，Agent 调用候选工具解析稳定业务引用，可信 UI/宿主确认精确候选后生效。所有路径共用确认、版本、校验；首代不主动扫描其他聊天，不自动绑定猜测对象，不需要完整 L2–L4 页面。若创建会话能力不存在则退化为显式已有会话关联；若创建成功而关联失败，保持未绑定，不自动删除或执行该会话。无可信确认能力时仅允许手动控制入口，不接受模型自报批准。

```mermaid
flowchart TD
 U[User: business view or session view] --> Q[Select authorized object and session]
 D[Dialogue / Agent proposal] --> Q
 Q --> H[Trusted confirmation of exact candidate]
 H --> B[Workbench Binding service and local control record]
 N[DSH native scoped caller] --> B
 B --> X[Current work scope]
 X --> C[Shared authorized Business Context]
 C --> N
 C --> M[MCP tools/resources facade]
 A[ACP or host-specific bridge] --> B
 N --> O[Real host activity observations]
 A --> O
 O --> P[T03 Perception via trusted evidence path]
```

逻辑契约候选（非 wire schema）：BindingRecord 包含 bindingId、workspace/principal 安全分区、host source instance + native sessionId（仅有证据时加入复用代次）、subjectRef (现有 EntityRef)、createdAt/confirmedBy/confirmationRef、status active/revoked、version、validFrom/validTo；每条边独立确认，可多对多。ActiveWorkScope 独立包含 scopeId、sessionKey、获准 bindingRefs/version、明确主目标及可选辅助对象、scopeVersion 与实际执行锚点；首代同一会话可有一个默认工作范围，已进入执行的范围固定于可信 turn/run 开始；并行子执行仅在真实关联可证实且授权许可时继承限定范围，切换只影响未来执行，不按当前绑定重写迟到的旧活动。无可证执行锚点仅展示会话级关联，不猜具体归因。具体 Run/子任务生命周期留 B 切片。

```mermaid
sequenceDiagram
 participant U as User
 participant H as DSH host / trusted UI
 participant B as Binding service
 participant C as Business Context
 U->>H: Link current session to task A
 H->>B: verified session identity + candidate subjectRef
 B->>C: resolve authorized subject and applicable scope
 C-->>B: authorized reference or indistinguishable denial
 B-->>H: preview exact candidate and base version
 U->>H: confirm
 H->>B: trusted confirmation + expected version
 B->>B: recheck permission and CAS; persist link
 B-->>H: binding receipt and version
 H->>C: scoped tool request from actual caller
 C->>B: resolve active work scope
 C-->>H: minimal authorized facts / semantics
```

逻辑命令 proposeBinding, confirmBinding, revokeBinding, selectWorkScope, getBindings；请求身份从可信服务/宿主获得而非模型参数，确认绑定主体、目标、版本、作用域、有效期，重复确认幂等，冲突重新预览，撤权/过期拒绝。读取、计数、定位与上下文发送均检查业务和宿主权限；禁止通过共享会话、同名任务、cwd、MCP connection ID、ACP ID 文本猜身份。绑定撤销是本地控制变化，历史归因保留并受现时授权限制；不产生企业任务完成事件。现有 rc.2 AgentBinding 是兼容消费投影：单主目标、获准 relatedSubjects/contextRefs 和现行 policy；无法无损表示多边/版本/执行锚点时不伪造，保留私有版本记录并声明投影限制；尚不改 rc.2。

独立验收候选：B01 从业务页与会话页对同一边重复确认仅一条有效关联；B02 对话候选未经可信用户确认不生效；B03 同一 native sessionId 在不同 host/workspace 不误合并；B04 A→B 切换后迟到的 A 执行事件仍归 A 或 unknown；B05 伪造 sessionId/MCP connection id 不获其他会话权限；B06 ACP 不支持 loadSession 或无通道时不声称可读取现有会话；B07 撤权在确认/读取/发送边界发生，拒绝且无未授权对象存在性泄漏；B08 创建成功但绑定失败保持未绑定，不启动自动任务。后续详细设计补固定输入/预期、权限、失败恢复及组合 oracle。实证需两真实 DSH 会话/工作区与原生调用路径，验证 Native/PTC scope、可信确认、重启身份、UI 入口、实际日志保留；若无法可靠识别调用者，不开放会话级查询，FR-10 真实闭环仍待验证。MCP/ACP 实现与版本不预定为首代发布门槛。

### CTX-01A 首代宿主范围（Accepted direction，2026-12-07；具体传输待实证）

用户明确确认（2026-12-07）DSH 原生关联及定位方向，并指出第一大版本可先不考虑其他 Agent 支持度，到第二大版本再考虑。**Accepted direction：第一代只保证 DSH 宿主的绑定、上下文、执行感知及双向定位；第二大版本再评估其他 Agent/宿主的接入、定位与感知兼容。** 第二大版本具体范围、优先宿主与 ACP/MCP 技术路线未确认，不作发行承诺。Binding、Context、Session Locator 的逻辑核心保持宿主独立，DSH 细节留在实际 Bridge，不提前建设通用宿主框架。基于此边界，当前推荐 TypeScript Binding Core + DSH Native Bridge/Scoped Tools + Session Locator；通用 MCP facade 从原首代推荐切片调整为按首代 DSH 或既有独立授权消费实际必要性决定的可选项，不为外部 Agent 兼容性单独实施，不作为新增 FR 门槛；是否实际需要 MCP 由宿主/Context 实证判定，具体传输仍 Proposed。原推荐及验收候选历史见 [3c97933](https://github.com/LordVenatagon/dsh-worknerve/blob/3c97933c3dd740313250fceb44937fdb050fec0d/docs/BUSINESS-CONTEXT.md)。既有 FR-09 独立授权消费及 UI 关闭时查询要求不变。SQLite 优先复用已有可信存储的迁移/事务机制，Binding 为私有控制记录，不直接写 Adapter 事实表；局部存储组织由 Codex 决定。无第二套业务服务、执行引擎、消息总线、OpenTelemetry 或中心服务。

首代产品入口：业务对象与已有 DSH 会话双向显式关联、解绑、选择当前工作目标；会话创建仅在宿主可靠支持时提供，非独立新增门槛；对话提出关联候选后经可信用户确认，不能由模型直接修改。DSH 原生调用从受信任宿主身份取得当前会话、读取统一 Context，真实 session/event 进入 Host Bridge；宿主缺能力时按上节降级。首代 Agent 消费只保留 get_current_context、query_business_objects、get_evidence 三类逻辑只读操作（具体名称可逆），关系/语义/时间/覆盖作为共享 Context 的有界结果，不再另建查询引擎。关联 propose/confirm/revoke/select 走 DSH 本地可信入口，MCP 不暴露绑定写操作或业务写操作。

如后续实证需要 MCP，候选实现使用官方开源 TS SDK，优先本地 stdio 客户端启动轻量 facade，不开放远程 HTTP，不把外部进程直接接入数据库、凭据或第二份业务缓存。若 facade 与 Core 跨进程，必须经可信本地调用通道连接同一 Context 服务、验证调用者与用户确认的有限授权句柄，逐次校验当前 epoch/guard/scope/目的地；无安全通道不启用，stdio 不是权限机制。UI 关闭仍可在 Core 实际运行时查询；Core 停止返回不可用，不从旧缓存冒充实时。外部 MCP 调用只能读已确认任务范围，不能用任意 sessionId 查询其他会话，不能宣称已自动关联 Codex/Claude 会话或观察其执行。优先官方 [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)（当前 v2 stable 分包，2026-07-28 协议；历史 v1 维护线），依据目标客户端协商能力、许可证及传递依赖审计固定实际版本，非盲追最新；[stdio 规范](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/transports/stdio.mdx)明确客户端启动子进程。当前只验证公开文档，未安装或运行。

条件性验收增量（B09–13 仅适用于实际获准的 MCP 切片；不作为首代外部兼容性门槛，DSH/共享 Context 原授权、安全及独立消费验收仍必须执行）：B09 同一授权任务从 Native/MCP 得到同源同版本且等价语义结果（允许投影差异），UI 关闭、Core 运行仍可消费；B10 外部客户端不能伪造 session/任务、扩大授权、执行绑定写操作；撤权后旧句柄、在途返回及缓存失效；B11 Core 停机/本地通道不可用明确拒绝，不直读数据库、不泄漏；B12 DSH 绑定、事件归因、感知闭环不依赖 MCP 服务，MCP 故障不破坏原生观察；B13 不支持的协议/客户端安全拒绝或使用经验证的兼容版本，不降低权限。复用 #13 的共享 Context 与 #14 的可靠性；真实 DSH/外部客户端验证未完成，后续细化权限与验收。未修改 FR/P2、schema、代码、任务或实施授权。

### CTX-01B：双向会话定位与任务工作台复用（Accepted direction，2026-12-07；详细契约 Proposed）

用户提出后续任务工作台关联及跳转会话的要求，并认可 DSH 原生定位方向（2026-12-07）。首代底层需支持双向定位（既有 FR-10/产品路线），未来 L2–L4 专属 UI 复用同一能力，不提前建设完整任务工作台。Binding 解决关系，Session Locator 解决导航，Host Bridge 负责宿主执行观察，MCP 负责授权 Context 消费，ACP 不是导航前置依赖。推荐复用 DSH 原生客户端，不重建聊天界面、不直接构造固定 URL。

实际公开源码依据（DSH da0d984，2026-12-07 静态读取）：[ui-workspace navigation.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-workspace/src/client/navigation.ts)（blob 4a7051e1ce510842771da9cd8ed2c8fce4db10f3）公开 UiWorkspace.openSession(target: SessionTarget): void，SessionTarget 支持已知 session 或可证明的 direct-parent subagent address；[ui-schedule session-link.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-schedule/src/client/session-link.ts)（f23eb3fa9c02f1140a73d023d42cbe56e38775d2）已有定时任务原始会话引用及 available/loading/archived/unavailable 检测，使用 Host list 而非本地残留 row；[ui-session](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-session/README.md)（f3a39e7803cd2c8e4f7fa2212c85d3f1113ad14a）有会话资源级 access hooks。上游 [document-relative routes](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/.agents/notes/implemented/architecture/2026-09-14-web-document-relative-app-routes.md) 明确 deep direct loads/reloads 非入口，因此不得拼接未经验证的固定 Web deep link；dsh-session: mention 是上下文引用语法，不能直接当 OS 跳转协议。以上仅源码证据，未在用户实际版本运行，需验证插件依赖、Web/Desktop/多工作区权限及导航行为。

逻辑契约：持久 BindingRecord 仍存 host source instance + stable native session id、subjectRef、安全分区等，不存易失 URL/端口/token 或显示标题作为身份。SessionLocator 是授权、即时解析的导航能力（resolveSessionTarget(sessionKey) / openSession(target) 逻辑签名，不冻结物理 API）；Provider 返回 available/loading/archived/unavailable/unsupported 等经授权安全投影及原生目标，拒绝未授权对象存在性泄漏。导航调用前复查绑定、宿主访问权限、业务可见性、当前 epoch 与实际身份；不使用旧缓存或仅按标题/cwd 猜会话；不能验证则禁用跳转或仅显示获准引用。DSH 插件内由 ctx.uiWorkspace.openSession(target) 候选调用，使用真实 SessionTarget，跨工作区以当前宿主允许目标为准。该方法返回 void，不将调用即视为成功；验收需观察目标会话实际显示或可信状态确认。归档不自动恢复/重启，删除不重建同名会话，断连不假装可打开。打开仅导航，不发送 prompt、不 resume 执行、不自动修改当前业务目标或业务状态；若实际宿主打开历史会话存在自动执行副作用则先验证安全分支，不能满足即禁用该路径。快速连续点击仅最新导航意图可更新视图。会话定位与 Context 消费、执行权限独立。反向由 DSH 会话可信入口查询该 session 的获准 bindings，选 EntityRef 进入现有 Workbench 观察路径；保留 Atlas 原位置/缩放/选择及返回体验，不改变冻结原件，具体 UI 后续按原 P2 验收。无业务可见性则不展示关联对象。

```mermaid
flowchart LR
 W[Requirement / Stage / Task view] --> B[Binding service]
 B --> L[Authorized session locator]
 L --> N[DSH native openSession]
 N --> H[Original conversation]
 H --> R[Authorized bindings by session]
 R --> V[Workbench object locator]
 V --> W
 L -.-> X[Future host-specific locator]
 B -.-> M[MCP context only]
```

未来独立工作台的 Host Locator Provider 可解析宿主认可的 deep link 或可信 IPC/Bridge；不同宿主支持程度分别声明，不强制 ACP；仅有 MCP 工具调用的外部 Agent 无可信 session identity/locator，不声称可跳转。首代真实 DSH 双向定位必需，DSH 子任务精确锚点按宿主实际能力；外部宿主跳转及兼容性第二大版本再评估，不构成新 FR。独立验收候选 B14 两任务多会话、同名会话按稳定 id 打开准确原会话；B15 跨 workspace/权限撤销/归档/删除/断线不误跳、不自动恢复/执行；B16 从会话返回获准业务对象并保持观察位置，未授权不泄漏；B17 连续点击 A/B 不打开迟到 A，导航失败保留原位和可解释提示；B18（如实施 MCP 时适用）仅 MCP 的外部调用不能宣称真实会话定位。后续按实际 DSH 安装版本验证真实浏览器/桌面、原 P2、FR-08/10/13；若公开 API 不可用，优先寻找版本适用的官方入口，不能靠私有 URL、绕过访问控制或伪造通过降低 FR-10。未修改代码、schema、FR、Issue 或工程授权，待用户确认详细设计。

### CTX-01C：Binding 身份、生命周期、工作范围与执行归因（Proposed，2026-12-07）

输入基准 [a71e67f](https://github.com/LordVenatagon/dsh-worknerve/commit/a71e67f01d742ada8f459da7699d10f15295fefc)，GOV-002 blob 7ba117f217d5dbf532f5d4eabcf7880a13f7b82f，复核 SEM-002/003/005/007A、C08、CTX-01A/B、产品路线及 rc.2。#9 已 [Accepted / closed](https://github.com/LordVenatagon/dsh-worknerve/issues/9)，上文启动时 PR #15 待验收为历史；当前 [SIM04 runtime.ts](https://github.com/LordVenatagon/dsh-worknerve/blob/a71e67f01d742ada8f459da7699d10f15295fefc/src/sim04/runtime.ts) blob bc5a267de532a6f926723ffa96f1e5d40b2066f9 L119–124 的 acquired query 与 personal perception 分离可复用，不将缩窄后的 P 当授权事实或完整 Context。未复跑工程测试，不扩 #9 验收或任何任务授权。目标 TD-02/03/04/05/06/07。第一代 DSH-only 方向 Accepted，以下是详细行为候选；不重开 T02/T03、不增加协议 schema、远程 Agent 适配或 FR。

#### 1. 权威和身份

三层关联独立：Binding 是显式、可撤销的长久在线关系；WorkScope 是对未来执行的明确目标选择；ExecutionAttribution 是可证执行锚点固定的历史归因。UI 导航、默认个人关注、绑定、目标选择、读取授权、执行控制分别处理。绑定不建立源系统 Relation，不授予企业或宿主权限，不触发业务完成、启动/停止 Agent 或通知。T02 的 BindingCandidate 是外部身份与 Canonical 身份映射，不是这里的 AgentBinding。

```mermaid
flowchart TD
 B["Binding: persistent links to A and B"] --> W["WorkScope: selected A, optionally explicit supporting B"]
 W --> X["ExecutionAttribution: actual Turn start anchor + immutable scope version"]
 X --> O["Evidence-linked observations"]
 O --> P["T03 authorized perception"]
 W --> C["Context: current access + task scope + budget"]
 B --> L["Session Locator: current authorized native target"]
```

- Canonical SubjectRef 使用既有 EntityRef(namespaceId,type,id)，由可信 Context 解析；外部编号、名字、URL 仅用于选择/展示，不充当身份。对象迁移按 T01 已验证 identity 规则；无法证明等价不自动替换历史边。关系上下级、共享系统、同名需求不自动继承绑定或授权。
- SessionKey 由可信 Host Bridge 形成：稳定 hostSourceInstanceId + durable nativeSessionId；仅在已证明 native ID 存在复用风险且能区分时增加 incarnation。hostSourceInstanceId 代表实际持久会话命名空间，不是插件进程 ID、端口、token、cwd、agent preset 或 workspace 显示名。重新启动/Agent resume 不产生新身份；不同宿主源的同 ID 不合并。若迁移/导入、复制或重建导致命名空间或身份连续性无法证明，隔离并要求重新关联，不猜测。
- workspace/principal/security partition 属于访问及本地控制记录边界，与 SessionKey 分离；同一会话移动目录或工作区不机械改名为新会话。只有同一身份得到验证且当前目标 workspace 和业务/宿主访问均允许时，用户才可显式重新确认关系；默认不跨分区搬运旧数据、关联或个人配置。第一代不建设团队共享绑定。
- 证据：[DSH session.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md) blob 7a70f22d3eece70ab04ed84979a9fb74893f7e56 L496–497 身份从 durable header 派生，L812–824 fork 产生新 childId、继承 prefix 及 inheritedEventCount/ownEvents/isOwnSeq；[core.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md) blob e552faecfee623a9ca713af606a00763e58783f9 L24/49/62–63、491/497、718–743 提供 create/resume、turn start seq 及 initiator（非授权）。DSH fork/复制会话不继承有效绑定或历史活动身份；用户可确认新边；继承日志及合成闭合不得当新执行或新事件。具体同宿主并发、持久命名空间、插件调用与事件顺序仍需实测。成熟对照沿启动节 Codex Thread/Turn 与 DSH Schedule 原始 Session ID，ACP 仅作语义对照，不实现。
- 唯一活动边键为可信 partition + SessionKey + SubjectRef；结构化 tuple/canonical codec 不直接字符串拼接。每条确认产生不可变 bindingId，撤销后重绑是新边及 lineage，不复活旧版本；同一有效边重复提交返回同一 receipt。索引/视图按授权过滤后聚合，禁止将隐含跨分区存在性泄漏为数字或错误。

#### 2. 逻辑接口及持久状态

以下 TypeScript 为行为合同而非生产源码/固定物理表；复用 C08 Result/Failure、EntityRef、可信授权协调及存储机制。所有字段的可见性需当前授权。私有 formatVersion 独立于 rc.2，版本不支持或迁移失败安全拒绝相关功能，不破坏事实存储。

```ts
type SessionKey = { hostSourceInstanceId:string; nativeSessionId:string; incarnation?:string };
type BindingRecord = {
  formatVersion:number; bindingId:string; partition:string;
  session:SessionKey; subject:EntityRef;
  status:'active'|'revoked'; version:number;
  confirmedBy:string; confirmationRef:string; validFrom:string; validTo?:string;
  supersedes?:string;
};
type BindingRef = { bindingId:string; version:number };
type ScopeRevision = {
  scopeId:string; scopeVersion:number; session:SessionKey; partition:string;
  primary:BindingRef; supporting:readonly BindingRef[];
  policyRef:string; confirmedBy:string; confirmedAt:string;
};
type TurnAnchor = { session:SessionKey; nativeStartSeq:number };
type Attribution = {
  anchor:TurnAnchor; partition:string;
  origin:'confirmed-scope'|'unknown';
  scope?:{scopeId:string;scopeVersion:number;
    primary:BindingRef;supporting:readonly BindingRef[]};
  evidenceRefs:readonly string[];
};
type MutationReceipt = { requestId:string; revision:number; bindingRef?:BindingRef;
  scopeRef?:{scopeId:string;scopeVersion:number} };
interface BindingPort {
  propose(session:SessionKey, subject:EntityRef, intent:'link'|'revoke'|'select',
    expectedRevision:number):Promise<Result<Proposal>>;
  confirm(candidateRef:string, trustedConfirmation:ConfirmationHandle,
    requestId:string):Promise<Result<MutationReceipt>>;
  listBySession(session:SessionKey, page:BoundedPage):Promise<Result<AuthorizedPage>>;
  listBySubject(subject:EntityRef, page:BoundedPage):Promise<Result<AuthorizedPage>>;
  getScope(session:SessionKey):Promise<Result<ScopeRevision|null>>;
}
```

Proposal/ConfirmationHandle 是可信服务生成、按 partition/session/精确对象与候选操作/基准版本/到期时间绑定的不透明句柄；调用身份来自可信宿主/用户认证层，模型传入的 session 参数只能作候选，不能指定或冒充调用者。propose(select) 的明确主目标、辅助边列表及 policy 属于精确候选负载；允许等价结构化签名。确认绑定 exact candidate、用户意图、当前权限、expectedRevision 与 requestId；候选不是有效记录。撤销和切换同样通过可信确认路径（直接 UI 明确操作可生成确认，无需重复弹窗；模型提出的候选需用户可信确认）。权限策略、epoch/generation/guard 由 T02 统一协调，不能用模型自报确认、旧 token、MCP 会话 ID、scope ambient 或标题替代。查询分页受限，授权后计数及签发 cursor，当前权限变化失效。未授权/不存在对外不区分，诊断仅授权内部。

事务行为：在可信分区锁/CAS 或等价原子操作中校验候选当前版本及权限、唯一 active 边、幂等 receipt、必要 scope 变更，原子提交。相同请求及负载重试返回原 receipt（仅当前仍授权时可回显）；相同 requestId 不同负载 conflict；并发同边由唯一性及版本协调，不产生两条 active 边；不同对象的冲突保守重新预览，不静默覆盖。失败不推进 revision、不部分建立关联；重启先恢复提交/receipt、当前授权与身份，不根据 UI 缓存补写。绑定本地撤销不删企业事实、宿主会话或历史归因，也不自动取消正在运行的 Agent；立即阻断后续通过该边读取/发送，已交付内容不能召回。当前主目标撤销则清除默认 scope，不自动选择另一任务；辅助边撤销则新 scope revision 移除，历史快照不改，受影响在途读取 fail closed。业务授权/宿主授权撤销与本地解绑分离；可保留合规隔离记录但不可访问，授权恢复后按当前政策重新核验，已撤销边不能自动恢复。临时断连/归档/部分采集不是解绑、删除或完成。

```mermaid
stateDiagram-v2
 [*] --> Proposed
 Proposed --> Active: trusted confirm / CAS
 Proposed --> Rejected: deny / expiry / conflict / cancel
 Active --> Revoked: trusted unlink
 Revoked --> [*]
 Rejected --> [*]
 note right of Active
  Authorization, availability and archive
  are separate current projection axes
 end note
```

#### 3. 当前目标与不可变执行锚点

第一代推荐用户显式选择一个 primary 及零到多个已确认 supporting（不是必填；用户可明确声明同一次工作同时服务多个对象）。会话可无目标；不因唯一绑定自动认定正在执行，也不把查询其他已授权相关事实当工作归因。首次显式绑定操作可同时由用户确认设为当前目标，避免重复步骤。切换 UI 只更新未来执行的默认 WorkScope，不改已经开始的执行；不要求每条消息重复确认，已有范围持续有效直到显式切换或失效。模型可建议改目标，不从自然语言悄悄改变 scope。子 Agent/并行尝试只有已证因果及授权时使用父锚点的限定投影；后续 CTX 执行模型细化，不将所有会话子项当新业务任务。

**低频授权与无感使用（Accepted，2026-12-07，用户明确认可当前方案，具体体验在真实使用中按反馈调整；细化 CTX-01A/C，不变更 C08、企业授权或实施授权）。** 区分源系统 ACL、用户对 Agent 消费目的地/范围的持续授权、业务关联意图及每次后台校验；不将关联操作等同数据授权。首次授权在企业接入或确需启用 Agent 消费时按真实目的地、字段/对象范围与策略完成，可合并展示已有允许范围；若来源仅授权人查看而未授权模型消费，不可因 Binding 自动开放。持续有效的授权不按消息、Turn、工具调用、相关事实或子任务重复弹窗，后台按每次读取和发送校验当前 epoch/generation/guard、身份、执行 scope、目的地及预算；变化、过期或撤销立即收敛，旧授权不自动放宽。不得将用户“允许一次”扩展成永久、跨工作区或跨目的地授权。用户有可见的关联/当前目标标记、授权范围入口及撤销能力，不要求每轮主动操作。

| 场景 | 默认交互及可信条件 |
| --- | --- |
| 从需求/任务创建关联会话，或手动选择已有会话并关联 | 单次明确操作即关联意图，可原子建立边并选为主目标；不弹第二次确认。前提是当前宿主/对象权限与消费策略有效，创建失败按 CTX-01A 处理。 |
| 已关联任务之间明确切换、解绑 | 直接操作即可信意图，无重复确认；切换只影响未来锚点，当前执行不受隐式改写。 |
| 在对话明确要求关联/切换 | 若可信宿主直接取得真实用户动作并能确定唯一对象、会话及操作，可直接提交（如原生结构化命令）；普通自然语言仅由模型解析且无法独立证实精确意图时，以非打断式候选卡片一次点击确认；禁止模型自报授权。 |
| 查询已有工作范围内的需求、排期、文档、必要关联事实、执行感知 | 在既有授权、相关性、预算与可信身份边界内自动完成，零用户确认；关联事实不自动新增持久边或任务归因。 |
| 模型发现可能的新关联或多个目标歧义 | 非打断式候选，不阻塞已有合法工作；用户可忽略或一次确认，未确认不得变成有效绑定或新 scope。普通话题变化不要求确认；若无法证实执行归因则 unknown。 |
| 授权范围扩大、变更模型目的地或信任边界、原授权过期且确需重新授权 | 仅在实际策略需要时展示清晰差异、由可信授权层确认；企业 ACL 拒绝不能通过个人批准覆盖。撤权直接拒绝/停止消费，不反复请求授权，不让 Agent 自行重授权。 |

保持首代简单：已有持续授权覆盖同一工作范围时，正常连续使用应为零额外弹窗；每次明确 UI 操作最多一次用户动作即可完成关联/切换，失败或真实歧义可要求修正但不循环弹出。无新权限的语义变化不是授权事件；不建设通用审批引擎、默认自动关联或模型自行扩大 scope。未来若真实使用表明有必要，可独立评估用户预先委托 Agent 在有限已关联目标集合内选择的策略，但不纳入本轮必建。可信确认 receipt 是内部审计记录而非强制二次弹窗；沿用 CTX-01C 的 CAS/幂等/历史规则。授权频次不以人为点击次数证明安全，独立测试同时检查无打扰与不越权。现阶段结束授权交互的额外理论扩展，以 B27–29 为首代基线；真实使用后可根据实际额外弹窗、阻塞、误关联、撤权和拒绝行为的脱敏证据优化交互及局部策略，重大权限或跨模块契约变更按 GOV-002/ADR 重新审查，不以体验优化为由削弱 C08。此确认不等同 T04 Theory Complete 或工程授权。

Host Bridge 优先在可证明的 DSH turn/start（session + start event seq，不仅 turn number）边界读取并持久化当时的 scope revision 和因果来源；读取/固化必须和可信目标变更有可证顺序。不是简单监听后用“当前最新范围”补写：若异步投递、断连、重启或排序歧义无法证明 turn 开始前生效的 scope，Attribution.origin=unknown，最多展示获准会话级活动。可用宿主原生有序事件/受控 admission fence 或等价有证 causal receipt；具体方案须实际安装版本验证。Turn 是宿主执行边界，不等于产品 Run 或某条用户消息；排队/steer 可能在 scope 切换前接受、之后执行或在同一 Turn 内改变内容，不凭消息邻接推断归属。若可信 admission 能将 scope 意图与实际 turn 关联，使用该意图；否则跨切换的排队输入/混合工作只能标 unknown，或要求显式用户选择下一轮并等待已有输入/执行安全边界，不擅自改变队列、执行或追加 prompt。执行锚点证据持久化幂等，重复事件/迟到结果沿锚点归因；仅基于已保存证据恢复，历史 replay/fork seed 不造 live。不得因 scope 改变而重写历史、将旧操作归新目标、自动将每个活动同时归全部关联对象；supporting 表示该执行的上下文范围，不等同已实际修改/完成每个对象，精确结果归属需另有证据。

```mermaid
sequenceDiagram
 participant U as User
 participant B as Binding and scope service
 participant H as DSH host
 participant X as Trusted attribution
 participant P as T03
 U->>B: confirm A and B links, select A rev1
 H->>X: turn/start S:100 + proven scope ordering
 X->>B: resolve scope at admitted boundary
 B-->>X: A rev1
 X->>X: persist immutable anchor S:100
 U->>B: select B rev2 for future work
 H->>X: delayed result from S:100
 X->>P: authorized observation attributed to A rev1
 H->>X: next turn S:120 with proven B rev2
 X->>X: persist S:120 -> B rev2
 Note over H,X: if ordering/queue intent unproven, attribution unknown
```

读与归因分离：执行时固定的 scope 是上限与历史依据，Context 每次读取/发送仍取当前权限/有效绑定/guard 与目标范围交集。切换未来目标不自动给当前执行 B 的信息；若当前执行 A 的绑定仍有效且安全，可按固定 A scope 查询；撤销 A 或授权收紧则阻断旧读取，不要求自动终止宿主；已交付的模型历史不可保证删除。无可信执行锚点时，仅获准当前显式选择的静态 Context/会话级关联，不将其当具体执行归因。工作结束不撤销绑定，也不推进正式任务状态。

#### 4. 兼容及验收

rc.2 AgentBinding 是单次消费投影而非持久关系权威：sessionRef 由可信 codec/registry 形成、primarySubject 是当前明确主对象、relatedSubjects/contextRefs 仅放获准且与该 Scope 相关的引用，contextPolicyRef 是匹配版本策略，AgentContextRequest 保持 maxEntities 范围（1..1000）；不得塞入额外字段、伪造 primary 或把历史全部边自动当 Context。无法表达无目标、未知归因、版本和生命周期时不输出误导性 AgentBinding，返回明确不可用/空 scope；私有记录保存相应信息，旧读者经既有严格 schema+语义验收。无新 Canonical 类型；若后续执行模型必须扩展共享协议，经 SEM-006/ADR 处理。

贯穿合成样例：同一 DSH 会话 S 绑定 A=数据库改造、B=接口改造；用户确认 A 为 primary，rev1，S:100 开始且因果可证；用户选 B rev2 后，S:100 迟到测试结果仍关联 A；下一可证执行 S:120 使用 B；持久边仍是 A/B，跳转同一 S，A/B 正式状态不变；B 未授权时不得暴露 B 的引用、数量或提示。A 已撤销后 S:100 历史归因仍在合规记录内，读取/投影按现时授权；无可靠 start/cut 的旧历史保持 unknown。对话中的三层及切换演示语义由本节图与 fixture 保留，非真实 UI 验证。

在 B01–08、B14–17 既有预期上补以下固定独立 oracle（B09–13/18 仅获准 MCP 切片适用）。预先固定 host H、host H2、session S、workspace W/W2、principal P/P2、对象 A/B/Z、clock、scope versions 和 event seq；Z 无权，A/B 在 W/P 可见；H2:S 是不同会话。实现不得生成或改写预期。

| ID | 输入与操作 | 必须结果 / 失败判据 |
| --- | --- | --- |
| B19 | H:S 同时绑定 A、B，重复同请求及不同请求确认 A；双向查询 | 2 条 active 边，A/B 指向同一 S；重复无新边；一侧列表、历史或计数不一致即失败 |
| B20 | H:S 改标题、cwd、正常重启；H2:S 同名；W2/P2 请求旧边 | 身份不随重启/名称变化；H2 不合并；跨分区默认拒绝，无存在性泄漏；移动后只有验证及重新确认才可关联 |
| B21 | S:100 已证 A rev1；B rev2 后迟到 S:100，S:120 明确 B；重复回放 | A/B 分别正确归因，旧锚点不改，重复不增历史；无已证顺序或 queue intent 的分支 unknown，不猜当前 B |
| B22 | 未绑定 S；绑定 A/B 后未选主；查询 A 或点击其定位；随后选 A，辅助 B | 未选主不造 context/执行归因；查询/定位不隐式切换；新目标经确认，辅助 B 不等实际完成 |
| B23 | S:100 运行时撤销 A；同时旧候选确认/在途 Context；分别恢复源权限或重绑 A | 主目标清除，旧读取/发送阻断，不取消宿主或改历史；新绑定 ID，仅当前权限满足才能确认；旧句柄不复活 |
| B24 | CAS 并发确认/切换、提交前后崩溃、同 requestId 不同负载 | 原子有效边/scope/receipt；重启后同请求幂等，冲突拒绝；无部分提交或 stale confirmation |
| B25 | fork S→S2，继承 S:100 prefix 及合成关闭；新运行 S2:ownStart；无新用户确认 | S2 不复制有效边或继承事件归因/提醒；新活动没有授权 scope 则 unknown；显式重新绑定后才归属 |
| B26 | 主 A、辅助 B、Z 无权；旧 rc.2 客户端请求；无目标/主撤销/旧 epoch | 输出严格合法且最小授权投影，拒绝伪造 primary/附加字段；无权对象不出现在引用/计数/错误；旧句柄失效 |

| B27 | 已授权 P 在任务 A 创建关联会话并选 A，连续三轮各查询、导航、读证据，明确切换已有 B | 建立/切换各一次用户动作，不额外弹窗；每次读和发送后台校验；切换前执行归因不变；无隐式授权扩张 |
| B28 | Agent 从普通文本推测新对象 C；假冒确认；直接可信命令明确 A；歧义同名对象 | 推测仅非阻断候选，假冒拒绝；可信且无歧义的明确操作不要求第二次确认；歧义需一次实际选择，历史不被猜测重写 |
| B29 | A 已授权人查看但模型目的地未授权；目的地变更/撤权与缓存命中、发送竞争 | 不因绑定而允许外发；新目的地须按策略独立授权，拒绝/撤权不循环询问；旧在途发送阻断，无越权输出；已合法交付内容不承诺召回 |

实证路径：在获准 DSH 版本的两会话/两个工作区和真实 Web/适用客户端，验证 host namespace、fork、turn/start 顺序、queued/steered 输入、活动归因、导航及当前权限，独立预期固定不从宿主映射输出反推；对事务做故障注入、重启及权限撤销。记录 case ID、版本/commit、授权分区、真实 native anchor、候选/确认及 receipt、预期/实际归因/泄漏检查（脱敏）、命令/环境及失败/跳过。若可靠归因锚点不可用，仅静态绑定、会话级观察和显式 Context，精确归因及相应实证验收保持 blocked；若实际宿主连稳定会话身份/授权定位都不能证明，FR-10 不能声称通过。无需此时冻结 DB 表、IPC、SDK 物理签名或强制外部协议。MCP 仍非首代必需。下一步 CTX-02/03 执行与 Host Bridge 细化 Turn/Run/Attempt/Subtask、状态、事件、重放和宿主 capability；不得预造编排引擎。

### 推进与 T-DoD

| 设计切片 | TD / 预期退出证据 |
| --- | --- |
| A. 绑定、身份、工作范围与归因 | TD-02/03/04/05/06/07；多对多、版本及历史、权限、兼容合同 |
| B. 执行与宿主 Bridge | TD-02/03/04/05/06；实际 DSH 版本能力矩阵、状态/并行/重试/暂停/恢复/取消、缺口回放、原生/模拟证据 |
| C. Context 消费、预算及授权 | TD-03/04/05/06/07；共享 API 复用、选择器/按需/变化、发送栅栏、目的地、最小化和撤权 |
| D. 产物/验证、T03 感知与 Atlas | TD-02/03/04/05/06；来源证据、去重/个人时序/历史、双向定位、原 P2 边界 |
| E. 组合验收、任务及最终交接 | TD-01–08；独立 oracle、失败判据、真实宿主有界验证路径、资产/版本/依赖审查、用户确认 |

本轮 TD-01/02/05/07 已有启动证据但均未最终 Pass；TD-03/04/06/08 Open，待详细设计、反例及独立验收。后续按实际依赖收敛，不以五个切片机械创建任务；复用 #13/#14/#17–20，必要新增任务在理论确认后按独立职责提出，未获授权不得执行。若宿主不提供可靠状态或上下文入口，只交付安全手动关联、获准查询和明确未知/历史覆盖；真实 FR-10 不得以模拟通过替代。真实版本需获准本地 probe：两会话及工作区、重启/断连/回放、真实失败和终止、子 Agent、授权撤销、上下文发送与定位，独立记录版本/事件/缺失/拒绝及复现路径。无法证明首代核心真实宿主闭环时保留 FR-10 blocked；若证据改变重大契约则按 GOV ADR 复审，不擅自降门槛。

本轮未运行项目测试或 DSH、本地/企业环境，未审查完整 PR diff 或进行独立 Agent 实测，不宣称工程验收。无 schema、代码、Issue 或实施授权变更。用户已确认首代 DSH 宿主范围及双向定位方向（CTX-01A/B）、低频授权与无感使用原则（CTX-01C 对应小节），同意进入详细设计；其余 CTX-01–05 的重大具体决策、MCP 具体必要性及详细契约仍须收敛，不将继续视为全部批准。启动及详细设计记录不是 Theory Complete。
