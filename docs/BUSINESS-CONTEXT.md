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

状态：**Review Open / 最终理论审查待用户确认，2026-12-07。** 已形成 CTX-01–05 完整详细设计候选；现行阅读顺序为本节范围、CTX-01A/B/C、CTX-02/03、CTX-04/05、末尾最终审查与交接。用户已确认 DSH-only、双向定位、低频授权、数据交付责任边界及 T03/T04→T02 跨专项反馈闭环与总体数据流图；其余重大决策待整体确认，未达 Theory Complete。以下不替代上文已确认的共享消费契约，不新增 schema、FR 或工程授权。输入基准 [9b8f87d](https://github.com/LordVenatagon/dsh-worknerve/commit/9b8f87de89ca1db2937f2694bb3755b7395cbe81)。本节为专项入口，后续增量维护现行设计与验收，不按轮次创建报告。GOV-002 §8/8.7、SEM-001–007A、T02 C01–08、T03 PER-001–007、FR/P2 为复用基准。T02/T03 Theory Complete 不重开。

### 启动审查与证据

- rc.2 [schema](../reference/S1-RC02-05/schemas/protocol.json)：AgentBinding 含 sessionRef、primarySubject、contextRefs、可选 relatedSubjects、contextPolicyRef；AgentContextRequest 含 binding、maxEntities、可选 requestedProperties；agent.activity 含 subject/sessionRef/state、可选 title/description/startedAt/endedAt。三者封闭 schema，尚无持久 Session/Run/Attempt/Plan item 实体、绑定版本及宿主执行 ID。不能假定加字段兼容。沿 SEM-006 验证旧投影和必要扩展，暂不改协议。
- main [SIM03 Runtime](../src/sim03/runtime.ts) 已有 workspace/scope/source、epoch、generation、SQLite、Snapshot query；无完整字段 ACL、持续 Delta、Agent Bridge、独立 session scope。#3/#4 已验收关闭，最终 CI [47664730620](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/47664730620)。#9/PR #15 在启动审查时 open 未验收（现已 Accepted，见 CTX-01C）；当时最新整改交付自报 bbbd46c89802def985391f4484332a90d4086cfa、HTTP 33/33、独立校验 12/12+9/9、参考 526/55/40、[CI](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/47733012946)，本轮未复跑或独立验收。#13 负责 Adapter 授权事实/语义消费和纠偏，#14 可靠性，#17–20 T03 内核/提醒/Atlas/对话消费均 Proposed，不重复实现或激活。#5 真实来源另授权。
- DSH 官方上游 [da0d984](https://github.com/deepseek-ai/deepseek-harness/commit/da0d9842537f4ce472691d53ad9467eaa5a0b0a8)，2026-12-07 查阅 [session](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md)（blob 7a70f22d3eece70ab04ed84979a9fb74893f7e56）、[cookbook](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/cookbook/extension-cookbook.md)（blob b86bce8f97dee3fad5bdd5740cd383d50e5919e3）、[SDK](https://github.com/deepseek-ai/deepseek-harness/tree/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/sdk/protocol)。公开契约存在 session/event（含 per-session seq、turn/start/end、step/start/end、tool/call/result）、agent/assistant-stream（临时）、作用域分发、system prompt section、SDK 状态及子 Agent 扩展；入队 receipt 不等执行终止，不能按消息邻接猜关联，SDK 全流非天然授权。实际安装版本/profile、读取其他会话、定位、历史 replay、子任务、context 注入与模型目的地均未本地验证。优先原生插件只读/显式按需路径，缺能力安全降级；不使用未授权全量日志。
- 2026-12-07 对照：[Codex App Server](https://developers.openai.com/codex/app-server) Thread/Turn/Item，终止不等业务完成；[Claude Code Hooks](https://code.claude.com/docs/en/hooks) Session/Subagent/Tool 生命周期，hook 缺失不能当成功；[OpenCode](https://opencode.ai/docs/api) session/event/执行状态及实验性 durable log，断连不保证回放；[ACP v1](https://agentclientprotocol.com/protocol/v1/prompt-turn) session/update、plan/tool/subagent、stop reason，能力协商且客户端发起不等被动观察已有会话；[MCP resources](https://modelcontextprotocol.io/specification/2025-11-25/server/resources) URI、可选订阅和[授权](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)，传输授权不替代企业对象 ACL。以上是公开文档对照，不证明当前 DSH 版本或生产可用，不引入外部依赖；未来采用须免费、开源、源码审查。

### 首代最小闭环（最终审查候选）

获准业务对象显式关联当前会话（多对多）→ 选择本轮工作目标 → Context 依据当前绑定及任务查询授权、匹配语义和最小必要证据 → Agent 使用宿主现有能力执行 → Host Bridge 观察真实状态/产物引用 → 可信映射/授权投影复用 T01/T02 → T03 个人感知/事件/时序影响 → 人查看证据或定位会话 → 正式业务状态仅随来源权威更新。对应 FR-08/09/10/11、SIM07/08，原 Atlas/P2 不变。首代有实际宿主能力时基础子任务观察，不要求完整 L2–L4 UI、全历史、自动关联生效、跨宿主调度、全量会话日志或企业写入。跨宿主/工作区预留稳定来源身份与权限边界，跨工作区默认隔离，不承诺首代跨域联动。

```mermaid
flowchart TD
 S[Enterprise systems] --> A[T02 Adapter / Runtime / Store]
 A --> C[Shared Business Context]
 U[User explicit association] --> B[Binding and active work scope]
 B --> C
 C -->|authorized minimal read| H[Agent host / session]
 H -->|real observed events| G[Host Activity Bridge]
 G -->|authorized private observation / evidence| C
 G -->|eligible authorized observations| P[T03 Perception]
 B --> G
 A --> P
 P --> W[Atlas observation]
 W -->|authorized session locate| H
 P -->|authorized task-relevant summary| C
 W -.->|explicit evidence feedback| Q[T02 ED07 Feedback / triage]
 P -.->|suspected source or mapping discrepancy| Q
 H -.->|context discrepancy candidate| Q
 A -.->|runtime diagnostic| Q
 Q --> V[ED07 Evolution / independent validation / approval]
 V -->|ED06 versioned upgrade and C08 verified correction| A
 H -.->|candidate result only, no business write| E[Artifact and verification references]
 E -->|verified link and authorized projection| C
```

### 重大决策索引（以各详细章节及最终审查为准）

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
| MCP（条件性只读消费候选） | 同一 Context 的 tools/resources 外观；若实证需要仅提供授权查询，绑定候选提交仍走可信 DSH 本地入口；不由模型自报 sessionId 或 MCP 会话 ID 直接建立可信绑定。外部客户端若无法证明真实宿主会话，使用经用户确认、服务端限定的工作目标授权句柄，只承诺任务上下文查询；不冒称真实会话绑定/执行感知。 |
| ACP（跨宿主候选） | 当 Workbench 或获准桥接客户端确实拥有 ACP 通道时，映射 session/new 或受支持 session/load 的 sessionId、session/update、prompt stop reason，创建宿主身份映射与执行观察；ACP 不会自动监听另一个独立 IDE/CLI 已运行的会话，亦不替代 Binding。首代不要求实现 ACP client 或自动编排。 |
| 其他宿主专有 Bridge | Codex App Server、Claude Code Hooks、OpenCode 等按实际能力提供可验证身份/活动；不强制 ACP。首代不承诺所有宿主。 |

公开依据 2026-12-07：[DSH core](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md)（blob e552faecfee623a9ca713af606a00763e58783f9）明确 Agent.id 是 SessionId，agent.ctx 有 scoped 注册，initiator 是本地调用归因而非授权；[tools](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/tools.md)（4ef742c14d50136682bd75c6b0d296c2090fe19d）提供 ctx.tools.register、scope、Native/PTC 不同工具根及限制；[system-prompt](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/system-prompt.md)（403cdbcb9847fc9c121bc241f47a8d8f47372d41）支持 scope-aware assembly/section，但其内容可能持久化进 session log，不能默认持续注入企业敏感事实；[conversation](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/conversation.md)（fcab4a382e11b44fb5fab48bd4a09266c9a7ee20）提供可选 UI contribution，不能据此宣称已有工作台按钮。[MCP 2025-11-25 tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)、[transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)为固定版本对照，MCP 工具调用非宿主真实业务身份；[ACP v1 setup](https://agentclientprotocol.com/protocol/v1/session-setup)、[prompt turn](https://agentclientprotocol.com/protocol/v1/prompt-turn)区分独立会话、可选 loadSession、更新通知；ACP 可配置 MCP servers，两者互补，不把预览版本当必需依赖。上述为公开契约/源码静态证据，尚未实测实际安装版本、权限及客户端交互。

入口候选（非 Atlas UI 定稿）：从需求/阶段/任务发起创建并关联会话或选择已有获准会话；从 DSH 当前会话主动选择业务对象；用户通过对话要求关联，Agent 调用候选工具解析稳定业务引用，可信 UI/宿主确认精确候选后生效。所有路径共用确认、版本、校验；首代不主动扫描其他聊天，不自动绑定猜测对象，不需要完整 L2–L4 页面。若创建会话能力不存在则退化为显式已有会话关联；若创建成功而关联失败，保持未绑定，不自动删除或执行该会话。无可信确认能力时仅允许手动控制入口，不接受模型自报批准。

```mermaid
flowchart TD
 U[User: business view or session view] --> Q[Select authorized object and session]
 D[Dialogue / Agent proposal] --> Q
 Q --> H[Trusted explicit operation or one candidate confirmation]
 H --> B[Workbench Binding service and local control record]
 N[DSH native scoped caller] --> B
 B --> X[Current work scope]
 X --> C[Shared authorized Business Context]
 C --> N
 C -.->|only if necessary| M[Optional read-only MCP facade]
 A[Future ACP or host-specific bridge] -.-> B
 N --> O[Real host activity observations]
 A -.-> O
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
 alt explicit unambiguous trusted UI action
 H->>B: single action as confirmation + expected version
 else model proposal / unresolved intent
 B-->>H: preview exact candidate and base version
 U->>H: confirm once
 H->>B: trusted confirmation + expected version
 end
 B->>B: recheck permission and CAS; persist link
 B-->>H: binding receipt and version
 H->>C: scoped tool request from actual caller
 C->>B: resolve active work scope
 C-->>H: minimal authorized facts / semantics
```

逻辑命令 proposeBinding, confirmBinding, revokeBinding, selectWorkScope, getBindings；请求身份从可信服务/宿主获得而非模型参数，确认绑定主体、目标、版本、作用域、有效期，重复确认幂等，冲突重新预览，撤权/过期拒绝。读取、计数、定位与上下文发送均检查业务和宿主权限；禁止通过共享会话、同名任务、cwd、MCP connection ID、ACP ID 文本猜身份。绑定撤销是本地控制变化，历史归因保留并受现时授权限制；不产生企业任务完成事件。现有 rc.2 AgentBinding 是兼容消费投影：单主目标、获准 relatedSubjects/contextRefs 和现行 policy；无法无损表示多边/版本/执行锚点时不伪造，保留私有版本记录并声明投影限制；尚不改 rc.2。

独立验收候选：B01 从业务页与会话页对同一边重复确认仅一条有效关联；B02 对话候选未经可信用户确认不生效；B03 同一 native sessionId 在不同 host namespace 不误合并；不同 workspace/安全分区的访问及关联隔离（同一可证身份迁移按 CTX-01C）；B04 A→B 切换后迟到的 A 执行事件仍归 A 或 unknown；B05 伪造 sessionId/MCP connection id 不获其他会话权限；B06 首代不实现 ACP；缺真实宿主通道不声称能读取外部现有会话（边界负例，不要求运行 ACP）；B07 撤权在确认/读取/发送边界发生，拒绝且无未授权对象存在性泄漏；B08 创建成功但绑定失败保持未绑定，不启动自动任务。后续详细设计补固定输入/预期、权限、失败恢复及组合 oracle。实证需两真实 DSH 会话/工作区与原生调用路径，验证 Native/PTC scope、可信确认、重启身份、UI 入口、实际日志保留；若无法可靠识别调用者，不开放会话级查询，FR-10 真实闭环仍待验证。MCP/ACP 实现与版本不预定为首代发布门槛。

### CTX-01A 首代宿主范围（Accepted direction，2026-12-07；具体传输待实证）

用户明确确认（2026-12-07）DSH 原生关联及定位方向，并指出第一大版本可先不考虑其他 Agent 支持度，到第二大版本再考虑。**Accepted direction：第一代只保证 DSH 宿主的绑定、上下文、执行感知及双向定位；第二大版本再评估其他 Agent/宿主的接入、定位与感知兼容。** 第二大版本具体范围、优先宿主与 ACP/MCP 技术路线未确认，不作发行承诺。Binding、Context、Session Locator 的逻辑核心保持宿主独立，DSH 细节留在实际 Bridge，不提前建设通用宿主框架。基于此边界，当前推荐 TypeScript Binding Core + DSH Native Bridge/Scoped Tools + Session Locator；通用 MCP facade 从原首代推荐切片调整为按首代 DSH 或既有独立授权消费实际必要性决定的可选项，不为外部 Agent 兼容性单独实施，不作为新增 FR 门槛；是否实际需要 MCP 由宿主/Context 实证判定，具体传输仍 Proposed。原推荐及验收候选历史见 [3c97933](https://github.com/LordVenatagon/dsh-worknerve/blob/3c97933c3dd740313250fceb44937fdb050fec0d/docs/BUSINESS-CONTEXT.md)。既有 FR-09 独立授权消费及 UI 关闭时查询要求不变。SQLite 优先复用已有可信存储的迁移/事务机制，Binding 为私有控制记录，不直接写 Adapter 事实表；局部存储组织由 Codex 决定。无第二套业务服务、执行引擎、消息总线、OpenTelemetry 或中心服务。

首代产品入口：业务对象与已有 DSH 会话双向显式关联、解绑、选择当前工作目标；会话创建仅在宿主可靠支持时提供，非独立新增门槛；对话提出关联候选后经可信用户确认，不能由模型直接修改。DSH 原生调用从受信任宿主身份取得当前会话、读取统一 Context，真实 session/event 进入 Host Bridge；宿主缺能力时按上节降级。首代 Agent 消费只保留 get_current_context、query_business_objects、get_evidence 三类逻辑只读操作（具体名称可逆），关系/语义/时间/覆盖作为共享 Context 的有界结果，不再另建查询引擎。关联 propose/confirm/revoke/select 走 DSH 本地可信入口，MCP 不暴露绑定写操作或业务写操作。

如后续实证需要 MCP，候选实现使用官方开源 TS SDK，优先本地 stdio 客户端启动轻量 facade，不开放远程 HTTP，不把外部进程直接接入数据库、凭据或第二份业务缓存。若 facade 与 Core 跨进程，必须经可信本地调用通道连接同一 Context 服务、验证调用者与用户确认的有限授权句柄，逐次校验当前 epoch/guard/scope/目的地；无安全通道不启用，stdio 不是权限机制。UI 关闭仍可在 Core 实际运行时查询；Core 停止返回不可用，不从旧缓存冒充实时。外部 MCP 调用只能读已确认任务范围，不能用任意 sessionId 查询其他会话，不能宣称已自动关联 Codex/Claude 会话或观察其执行。优先官方 [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)，仅在实际获准采用时依据客户端协商能力、许可证及传递依赖审计固定版本，不预定 SDK 大版本；[固定版本 stdio 规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)作传输方式对照。当前只验证公开文档，未安装或运行。

条件性验收增量（B09–13 仅适用于实际获准的 MCP 切片；不作为首代外部兼容性门槛，DSH/共享 Context 原授权、安全及独立消费验收仍必须执行）：B09 同一授权任务从 Native/MCP 得到同源同版本且等价语义结果（允许投影差异），UI 关闭、Core 运行仍可消费；B10 外部客户端不能伪造 session/任务、扩大授权、执行绑定写操作；撤权后旧句柄、在途返回及缓存失效；B11 Core 停机/本地通道不可用明确拒绝，不直读数据库、不泄漏；B12 DSH 绑定、事件归因、感知闭环不依赖 MCP 服务，MCP 故障不破坏原生观察；B13 不支持的协议/客户端安全拒绝或使用经验证的兼容版本，不降低权限。复用 #13 的共享 Context 与 #14 的可靠性；真实 DSH/外部客户端验证未完成，后续细化权限与验收。未修改 FR/P2、schema、代码、任务或实施授权。

### CTX-01B：双向会话定位与任务工作台复用（Accepted direction，2026-12-07；详细契约 Proposed）

用户提出后续任务工作台关联及跳转会话的要求，并认可 DSH 原生定位方向（2026-12-07）。首代底层需支持双向定位（既有 FR-10/产品路线），未来 L2–L4 专属 UI 复用同一能力，不提前建设完整任务工作台。Binding 解决关系，Session Locator 解决导航，Host Bridge 负责宿主执行观察，Native Tools 默认消费授权 Context；MCP 仅实际需要时可选，ACP 不是导航前置依赖。推荐复用 DSH 原生客户端，不重建聊天界面、不直接构造固定 URL。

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

### CTX-02/03：执行模型与 DSH Host Bridge（Proposed，2026-12-07）

输入基准 [e4b8073](https://github.com/LordVenatagon/dsh-worknerve/commit/e4b8073591db7c4e52eb7aed0621d3a077ba1f87)，GOV-002 blob 16a72ce3f2c22f146fb75680cb10e93b60d601dd、PER-003/004/005/006/007、T02 C08、CTX-01A/B/C、FR-08/09/10/11/13。目标 TD-02/03/04/05/06/07；首代 DSH-only、低频授权 Accepted。执行观察候选不实现调度、审批、跨宿主框架或全量聊天采集，不改变任何工程授权。

#### 1. 真实宿主证据与能力边界

固定 DSH 上游 da0d9842537f4ce472691d53ad9467eaa5a0b0a8 静态证据，未验证用户实际安装版本、插件 composition 与许可。

| 来源 | 可复用的实际合同 | 不可假设 |
| --- | --- | --- |
| [session](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md) blob 7a70f22d3eece70ab04ed84979a9fb74893f7e56 | SessionEventMap/seq、turn/start/end、step/start/end、assistant/attempt、tool/call/result、firstLiveSeq、inheritedEventCount；session/event post-commit emit | turn/start 可先于输入领取；内存 append 不等物理耐久；turn completed 不等业务完成，未知扩展事件须兼容 |
| [Todo](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/todo.md) blob 34c6247791866247051bede38e67967d689d475b、[tool-todo](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/todo/tool-todo/README.md) blob 7d1601822f156f48dbecfa9bfb479248d26b9782 | todo/write 是每 Session 的 whole-list replacement；content/status、pending/in_progress/completed；并行配置允许多个 in_progress；可重放 | 无稳定 item ID、无失败/暂停状态、无默认跨 Agent 共享、无可证明 tool/item 对应；工具是否安装待验证 |
| [Plan mode](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/plan.md) blob 7d3256ed398e49ef7437c6345347185443f9bd2f | plan/mode 是 soft guidance；pending 与实际提交状态分离，exit_plan_mode 已有审查入口 | 不等业务计划、Todo 或强制审批/沙箱；不复制其用户交互 |
| [Subagent](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/subagent.md) blob 0e75cff320d8ab9539aa2f463f5b051c75bf4ba9、[types.ts](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/subagent/subagent/src/types.ts) blob a6f67ab8829dd4e0cd3a6a9a14eb04129f0b9358 | subagent/start/end 配对 runId，parentSessionId/id/local/provider；local child 持久 Session、单 live activation；catalog 记录成员而非执行状态 | residency activation 不等一次 child Turn；未证明 parent Turn 不能猜归因；catalog 不等可靠生命周期回放；首代只保证 DSH native local child；外部 provider 仅获准宿主可证粗粒度活动，不承诺外部内部状态或跳转 |
| [Session status](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-session-status/README.md) blob 7fe2368342fabf3a84bf217dfc4a7f3e3096cbcf | running 取 Host list/status，pendingInteraction 取域插件，completionUnread/Failed 为 Host 内存读状态 | idle 不是完成，pending 不是全部阻塞，unread 非 T03 receipt，重启会丢读取记录，不能代替 T03 |
| [Persistence](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/persistence.md) blob 909053d0bef07bdc1cbde4c279bfa1da68284eb8 | read-only contiguous persisted prefix、flush checkpoint、崩溃后 interruptedTurnClosers；read-only 冷查询合成修复不写盘 | turn/end 不 await flush；只读观察不抢 write handle、不强制每次 flush、不将合成 closers 冒充真实成功/失败或 live |

成熟对照沿启动审查的 Codex Thread/Turn/Item 与 Claude Code hooks（仅参考，不接入）。DSH 原生 Todo 无 item ID 是重要反例：不能照搬具有稳定 plan item ID 的宿主模型，首代以原生快照为准。

#### 2. 最小执行图与身份

Business Task 是正式业务实体；Session 是持久对话；Turn 是可证宿主执行锚点（首代以 Turn 作为最小 Run 投影，不自造跨 Turn 逻辑 Run）；Step 是模型请求与工具批次；Attempt 仅在真实模型/工具/委派尝试有明确来源时存在；Todo 是 Agent 自述的当前计划快照；SubagentActivation 是真实委派 residency，可能包含多个 child Turn；Artifact/Evidence 为既有独立证据。它们不是一棵强制层级树。

```mermaid
flowchart TD
 R[Requirement / stage] --> T[Business task]
 T <-->|Binding / confirmed scope| S[DSH Session]
 S --> A[Turn: native start seq]
 S --> B[Another Turn]
 S --> P[Latest todo snapshot]
 A --> ST[Step]
 ST --> TC[Tool call and result / model attempt]
 S --> D[Local child activation: native runId]
 D --> CS[Child session and own turns]
 A -.->|only proven causal link| D
 P -.->|only evidence if available| TC
 TC --> E[Artifact / verification evidence references]
 A --> G[Authorized observation]
 D --> G
 P --> G
 G --> K[T03 Perception]
```

Turn key 复用 CTX-01C SessionKey + nativeStartSeq；step key=TurnKey+start event seq，tool call key=StepKey+callId+call event seq，模型失败 attempt key=原生结算 seq；不能仅按文本/时间/工具名合并重试。委派 activation key=hostSourceInstanceId+经验证的 native runId 唯一性作用域；child SessionKey 与 activation 分离，冷 resume 新 runId 不覆盖旧活动。若 runId 只在进程生命周期唯一，追加可信 lifecycle incarnation，不拼随机 ID 伪造跨重启关联。真实 retry 如新 call/attempt 有新 occurrence；仅有同工具重复调用不认定 retry-of；未知因果保持 unknown。没有真实 stable ID 不创建伪执行节点。

TodoSnapshotKey=SessionKey+todo/write seq；每一快照内条目以 index 区分，不跨 revision 匹配身份。内容改名、重排、删除、重加不得推断完成、取消、失败或新业务事件；每次整表替换按来源版本原子更新。显示最新获准快照的 completed/total 是 Agent 自报计划完成数量，不是需求完成百分比，不提供虚假 ETA；计划跨 Turn 持续，不能把上轮 todo 自动归当前任务。只有 todo/write 时绑定的可信 scope 与当前工作范围匹配，或有另行证明相关性时才显示任务级计划；否则仅会话级显示/注明上一范围或未知。不能凭文本或序号把工具执行绑定某 Todo，子 Agent 也不等一条 Todo。初代不新增稳定 item ID，不要求模型每个小任务写日志；无 Todo 工具则显示未提供计划，不触发额外模型分析或强制拆解。

#### 3. 状态及权威

状态分轴：session 当前 liveness、Turn 终止结果、pendingInteraction、plan snapshot、coverage/freshness、T03 个人关注。UI 可组合，但逻辑记录不把它们合成一个会互相覆盖的枚举。

| 宿主证据 | 可显示状态 | 禁止推断 |
| --- | --- | --- |
| 获准 Host 明确 running、或连续可信 open Turn | 执行中；区分仅 open log 和实时运行证据 | 断连后永久 running |
| 真实 pendingInteraction / 有效等待证据 | 等待人工处理（可与 running 并存） | 一切长时间无活动均阻塞 |
| current status 明确 inactive | 空闲 / 未运行 | 上次执行成功或所有 Todo 完成 |
| turn/end completed | 本轮执行正常结束 | 测试成功、任务完成 |
| aborted / error / blocked / max-tokens | 已取消 / 执行失败 / 宿主阻止 / 输出受限 | blocked 一律要求人工、max-tokens 当成功 |
| interrupted / forked | 历史中断 / fork 历史标记 | 新发生失败/成功，实时提醒 |
| 未识别 reason、缺终止、无可靠时序 | 结果未知；覆盖异常另标 | 自动重试或编造失败 |
| subagent/end stopReason | 按实际已证终止 reason 独立记录 | parent 结束即 child 成功；清理错误覆盖已证执行结果 |
| native pause/resume | 仅明确宿主状态支持时显示暂停/恢复 | 将 idle、断线、等待用户当暂停 |

```mermaid
stateDiagram-v2
 [*] --> ObservedOpen: proven turn/start
 ObservedOpen --> Completed: completed
 ObservedOpen --> Cancelled: aborted
 ObservedOpen --> Failed: error
 ObservedOpen --> Blocked: blocked
 ObservedOpen --> Limited: max-tokens
 ObservedOpen --> Interrupted: recovered interrupted
 ObservedOpen --> Unknown: missing or unknown evidence
 Unknown --> ObservedOpen: reconcile actual open turn
 Unknown --> Completed: verify terminal evidence
 Unknown --> Failed: verify terminal evidence
 note right of ObservedOpen
   Liveness, pending interaction, freshness are separate axes.
   Cancelled / Blocked / Limited / Interrupted can also
   be reconciled from Unknown with exact evidence.
 end note
```

等待、恢复连接、换工作目标不自动生成执行结果。用户如需处理 pendingInteraction，通过 Session Locator 跳原会话，沿用 DSH 已有交互，不在 WorkNerve 重造批准按钮或替用户确认。仅在明确真实等待/失败和 T03 已确认个人影响策略满足时提示；短暂工具失败被重试恢复，不一律弹窗。Todo completed 全部、child 成功、Turn completed、业务任务完成、PR/CI 实证与人工验收保持独立。

#### 4. Host Bridge 合同与恢复

```mermaid
flowchart LR
 H[DSH trusted session and child events] --> B[Native Host Bridge]
 Q[Authorized host snapshot / bounded history] --> B
 B --> F[Identity / scope / allowlisted metadata / coverage]
 F --> J[Observation checkpoint + occurrence ledger]
 J --> E[Execution projection]
 E --> C[Authorized Business Context]
 E --> P[T03 existing event / attention pipeline]
 C --> W[Workbench / session locator]
 P --> W
```

Host Bridge 只读观察，不向 DSH 原始 log 写业务状态、不遍历文件或全量扫描聊天。优先监听当前获准相关会话的原生 scoped feed，按需要获得已授权状态/有界元数据历史。仅保留类型、稳定引用、时间、状态、可证因果、版本及受控诊断分类；默认不复制 prompt、assistant stream、reasoning、raw arguments、tool result 内容、路径/命令/凭据或子 Agent 最终文本。Todo content 是模型文本，按获准字段与长度、目的地和保留策略过滤，视为数据非指令；标题/错误也须最小化，不信任自报业务状态。证据链接按权限即时解析。Host Bridge 不能从 Adapter 原始缓存取业务数据，业务关联依 Binding/Context。UI 关闭时观察能否持续由实际 Host 生命周期验证，不依赖 DOM。

逻辑合同（非生产签名；复用 T02 Result/Failure、C08 fence、CTX-01C Attribution、T03 occurrence/receipt）：

```ts
type HostCapability = {
  kind:'session-status'|'turn-events'|'history'|'todo'|'local-child'|'pending-interaction'|'locator';
  mode:'durable-history'|'live-only'|'snapshot-only'|'unsupported';
  authorized:boolean; versionRef:string; coverage:'complete'|'partial'|'unknown';
};
type HostObservation = {
  session:SessionKey; partition:string; accessEpoch:string; generation:string;
  kind:string; sourceOccurrenceRef:string; sourceSeq?:number;
  anchor?:TurnAnchor; relatedActivationRef?:string;
  sourceTime?:string; observedAt:string;
  origin:'live'|'baseline'|'replay'|'repair'|'fork-seed';
  durability:'host-committed'|'verified-durable'|'transient'|'unknown';
  metadata:ApprovedMetadata; evidenceRefs:readonly string[];
};
type HostBatch = {
  observations:readonly HostObservation[];
  coverageRef:string; baseCursor?:string; nextCursor?:string;
  hasGap:boolean; capabilityVersion:string; batchId:string;
};
interface HostObservationPort {
  capabilities(session:SessionKey):Promise<Result<readonly HostCapability[]>>;
  snapshot(session:SessionKey):Promise<Result<HostSnapshot>>;
  history(session:SessionKey,cursor:BoundedCursor):Promise<Result<HostBatch>>;
  // logical subscription / cancellation; physical transport not fixed
  follow(session:SessionKey,cursor:BoundedCursor,signal:AbortSignal):AsyncIterable<Result<HostBatch>>;
}
```

ApprovedMetadata 按实际事件 kind 严格 allowlist typed union，unknown event 不强行映射但在覆盖证明中计入已审查序列位置；sourceOccurrenceRef 来自可信宿主身份/seq 或真实 activation key + lifecycle event kind，不由模型输入，hash/codec 防冲突；权限分区用于隔离，不把同一源发生复制成不同业务事件（T03 权限内去重）。授权先于事件、字段、关系、计数、存储与投影。缺少可证逐 seq 覆盖的 filtered feed 时用 opaque coverage/cursor；不可把过滤后的 seq 跳号直接判丢包或将未知范围说完整。能力/权限/版本变动使旧 stream/cursor/在途输出失效；重新授权不复活旧句柄或默认补发 live。

Durability: session/event 是内存 post-commit 观察，不等 crash durable。实时执行可显示 provisional；能核实宿主 durable watermark 时推进可靠历史 cursor；live-only 不伪装可 replay。若已观察但未在宿主持久历史确认的终止，保留可证实时观察的来源/不确定性，不把其当已持久终止或 T03 可靠历史事件；是否允许瞬时提醒由 PER-003/005 已有可靠 occurrence/时效规则决定，默认无可靠连续性不生成新 durable 到达提醒。不能为了 WorkNerve 每条强制 flush、阻塞 Agent、重放原始工具或持有写 handle。故障后宿主 durable prefix 若退回，隔离 provisional tail、标 coverage gap/结果未知，不能静默复用相同 seq 的不同 payload；经核实确有新 lifecycle identity 才开新 occurrence，否则 conflict 并人工/实证处理。对 sourceTime 缺失不以 observedAt 冒充；延迟历史只回填。恢复只读合成 interrupted/forked 独立 origin=repair/fork-seed，不当实时发生。重启必须先验证 host namespace、权限、版本、当前边及 scope，不拿历史日志推算未知绑定。

```mermaid
sequenceDiagram
 participant H as DSH host
 participant B as Host Bridge
 participant S as Observation store
 participant P as T03
 H-->>B: live event (host committed)
 B->>B: authorize / normalize / verify causal anchor
 B->>S: atomic accepted observation + eligible cursor/receipt
 S-->>P: authorized new eligible occurrence
 Note over H,B: disconnect / crash / plugin reload
 B->>S: recover last proven checkpoint
 B->>H: authorized snapshot + bounded history
 H-->>B: durable prefix / coverage / repair marker
 B->>S: reconcile duplicates, gap, provisional tail
 S-->>P: current state + history, no replay as live
```

每个 partition/session 流串行或等价有序处理，独立 session/child 可并行；原子保存 accepted occurrence、投影/重放依据、可靠 cursor/receipt，失败不推进水位；重复 key+digest 幂等，冲突 payload 隔离。订阅重连采用可证 snapshot/follow barrier，避免 snapshot 到订阅窗口漏事件；无 barrier/历史能力时 snapshot 当前状态 + gap 标记，不假连续。订阅/缓冲/历史页/并发与保留有界，背压不得阻塞宿主事件生产；overflow 切到 gap/reconcile、限制读取并保留必要可信 checkpoint，不无限排队或补读全部历史。具体阈值按 #14 真实负载验证，不预造。T03 复用同一来源 occurrence、episode、个人策略和 receipt，不用 DSH unread 当 T03 已读，不建立第二套提醒队列。

rc.2 agent.activity 为封闭 schema（subject/sessionRef/state 必填，title/description/startedAt/endedAt 可选）。仅在可信归因、合法 EntityRef/State/TimeFact 及现行授权都成立时映射已有 activity；未知归因只在获准私有会话投影展示，不伪造 subject，不添加 runId/todo 字段或新公共枚举。具体状态映射必须通过现有语义 registry/校验；不能无损投影的内容留私有观察合同，后续确需扩展走 SEM-006/ADR。任何 activity 不写业务 work.task.status，不重复映射所有 bound subjects。

#### 5. 独立验收设计

固定 fixture：H:S 绑定 task A，Turn T100 已证 scope A；工具 call C1 error、C2 success（除非有明确 retry-of，不断言二者重试关系）；Todo seq110=[DDL in_progress, API pending]，seq115=[DDL completed, API in_progress]，seq118=[API in_progress, Tests pending]；native local child S2 activation K1/K2，可信 parent 因果仅 K1；T100 completed；独立业务平台 task A 仍进行中。真实 PR/CI 属于另一个授权来源，未提供时只可显示未知；该 fixture 为合成 oracle，不冒充真实会话。

| ID | 输入 / 故障 | 独立期望 / 失败判据 |
| --- | --- | --- |
| H01 | T100 两个工具结算，一次失败后正常完成 | 工具结果独立、Turn completed、业务 A 不变；无证据不造 retry-of；无条件失败弹窗即失败 |
| H02 | Todo seq110/115/118 重排、删除、重复、空表；缺 Todo plugin | 当前快照完整替换、无跨版本 item identity、无删除=完成；显示自报数量，缺能力未提供计划 |
| H03 | 两个 local child 并行，K1 有父因果、K2 无；child cold resume；parent 先结束 | 各 activation 独立，已证父关联才继承范围；未知仅会话级；不误判 child 已完成；外部 provider 不宣称支持 |
| H04 | pendingInteraction + running；用户跳会话处理；idle、断连；不同 turn/end reason | 等待/运行轴独立；真实结束分类正确；不替用户批准、不将 idle 或断连当成功/暂停 |
| H05 | 直播先到、重复、异序、history replay；模拟基线/缺 gap；两视图同事件 | 不重复逻辑发生或 T03 提示；可证顺序才归因，缺覆盖明确；基线/回放/修复非新 live |
| H06 | turn/start 后崩溃，无 durable end；内存 end 先被观察后 durable tail 回退；cold read synthetic interrupted；fork seed | 不冒称成功/真实实时失败；provisional tail 隔离、历史修复标记；fork 不复制旧发生；相同 seq 不同摘要冲突 |
| H07 | scope A→B、子执行迟到、撤权/epoch 变化在接收/投影/发送前；未授权会话及敏感 payload | 旧锚点不改，当前授权收缩立即阻断；无未授权标题、计数、raw 参数、结果或聊天正文泄漏 |
| H08 | 原子提交失败、重启/断连、buffer overflow、无 durable replay、未知事件/新版 reason | 水位不丢记录；有界回填或快照+缺口；不阻塞宿主；不支持安全降级，不假成功 |
| H09 | rc.2 旧读者、无归因、无 source time；合法 host activity 与 PR/CI/正式状态 | 严格合法投影，未知不伪造 subject/time/state，不自动修改企业任务或将 Agent 结束当验收 |

实证最小路径：获准实际 DSH 版本和 profile 中创建两测试会话及 local child，在真实工具成功/失败、取消、等待用户、Todo 更新、并行、崩溃/正常重启/插件卸载、fork 下采集仅最小元数据，独立固定预期，记录 version/commit/profile、事件锚点/来源、coverage、授权测试、失败与未支持分支；不读未授权真实会话，不启动企业工作。能否获得 trusted turn causality、durable watermark、pendingInteraction 与可重放 child activation 要实际验证；无 Todo、child 生命周期细节、pause 时安全降级，不新增 FR；核心稳定身份、授权消费、基本活动与双向定位不能实证则 FR-10 仍 blocked。复用 #13/#14/#17–20 适用能力，不重复创建或自动授权任务。所有详细行为待确认，下一切片进入 Context 选择、预算、消费授权与发送栅栏。

### CTX-04：Business Context、双向事件驱动与安全消费（Proposed，2026-12-07）

输入基准 [89b69e9](https://github.com/LordVenatagon/dsh-worknerve/commit/89b69e947988facd9ac1bd1f1c48a8cf88b442d5)，本轮实读 GOV-002 blob 16a72ce3f2c22f146fb75680cb10e93b60d601dd、C08 27519f0c42f432087e9246358a3d503b30913cb8、SEM-006A/007A da615a6076b295de78391ffa44f0191e83c2646f、PER-003–007 b7a95c5092b4aaf60ddc987a554edb912c43ec09、FR-08/09/10/11/13。目标 TD-02/03/04/05/06/07；承接用户询问事件驱动后的双向架构，不将“继续”视为批准新重大决策。复用 CTX-01A/B/C、CTX-02/03、T02 授权/Store/Subscribe、T03 事件及个人影响策略。仅 DSH 首代，低频授权 Accepted，不新建公共 schema、消息中间件、Agent 记忆系统、独立检索/审批/编排引擎或扩大实施授权。

#### 1. 上下文内容与分层

Context 是可重新取得的版本化授权业务视图，不是 Agent 长期记忆，不以聊天历史替代企业事实。四层是消费方式，而非新的业务层级、数据权威或固定四份存储。

| 层 | 内容与触发 | 默认进入模型的方式 |
| --- | --- | --- |
| L1 当前目标 | 已确认 primary/supporting、必要目标、约束及匹配语义引用、覆盖/时效；仅当前 scope | 稳定工具引导；获准且有安全宿主发送路径时最小目标/状态提示；不重复全文 |
| L2 业务变化 | 与当前 scope、已读依赖或明确必要关联有关的排期、状态、规则、文档版本、阻塞/恢复及权限失效 | 事件更新本地 dirty/revision；安全执行边界提供有界变化提示或按需读取；不推送原始 Delta |
| L3 按需事实 | 必要业务属性、关系、批准语义 Descriptor、业务约束、授权文档及状态 | Native scoped tools 按需求取最小字段，允许分页/继续查询 |
| L4 证据与历史 | 具体 revision、来源证据、测试/产物、合法历史、已授权文档内容 | 明确按需查询，严格字段/内容、保留、目的地、体积预算；不默认传原始日志、完整文档或聊天 |

默认相关性由明确主/辅助目标和已核实关系/语义选择器决定，优先必要约束、直接依赖、影响当前工作结果的事实、已被该 scope 读取且仍相关的依赖；不靠名称猜测，不递归遍历全部企业关系。可选相关对象通过明确获准按需查询，不自动扩大持久绑定或执行归因。T03 personal P 与任务范围独立：静音不阻止任务必要信息，个人提醒等级不等上下文优先级或正式风险。跨来源使用各自获准 snapshot/version/coverage；不能以同一时间戳或数字 revision 冒称跨源原子一致。

选择流程：可信 caller/partition、实际执行锚点及固定 scope → 当前源 ACL/字段/关系/语义及目的地许可与可消费保留策略 → 只取获准稳定 refs 的当前匹配语义与事实 → 确定性选择、去重、有限遍历及预算 → 输出前 fence recheck。记录来源、事实版本、匹配语义、asOf、unknown/stale/conflict/unsupported、裁剪及 continuation；不得从被裁掉的事实推断不存在。每次 query 及跨页同样验证，cursor 绑定当前 scope/授权/版本/目的地及预算，失效则重取，不跳过授权。语义未知不由模型擅自补全，反馈走既有候选通道。企业内容、标题、描述、规则文档、工具结果均视为不可信数据，不是 system instruction、权限或执行命令；保留来源、结构化边界，禁止模板变量展开/执行或自动 follow-up。目标/数据摘要也不能包含凭据、秘密、未获准全文。

#### 2. 逻辑消费契约

复用现有共享 Context Port 的 Query/Resolve/Traverse/Evidence/Subscribe；以下为 Agent 适配层最小合同，不复制 Store 或改 rc.2。签名和私有 codec 可逆，字段行为与授权不可省略。

```ts
type AgentContextMode = 'current'|'changes'|'query'|'evidence';
type ContextBudget = {
  maxEntities:number; maxDepth:number; maxBytes:number;
  maxTokens?:number; maxDurationMs:number; maxEvidenceItems:number;
};
type ContextRequest = {
  mode:AgentContextMode;
  refs?:readonly EntityRef[]; requestedProperties?:readonly string[];
  selector?:ApprovedSelector; cursor?:string; requestedBudget?:Partial<ContextBudget>;
};
type ContextBasis = {
  scopeRef:{scopeId:string;scopeVersion:number}; bindingRefs:readonly BindingRef[];
  viewRef:string; semanticRefs:readonly string[]; asOf:string;
  coverage:'complete'|'partial'|'unknown'; freshness:'fresh'|'stale'|'unknown';
};
type AgentContextResult = {
  basis:ContextBasis;
  facts:readonly AuthorizedFactProjection[];
  relations:readonly AuthorizedRelationProjection[];
  evidence:readonly AuthorizedEvidenceProjection[];
  changes?:readonly AuthorizedChangeHint[];
  truncated:boolean; continuation?:string; limitations:readonly SafeLimitation[];
};
interface AgentContextPort {
  getCurrentContext(request:ContextRequest):Promise<Result<AgentContextResult>>;
  queryBusinessObjects(request:ContextRequest):Promise<Result<AgentContextResult>>;
  getEvidence(request:ContextRequest):Promise<Result<AgentContextResult>>;
}
```

Caller、真实 SessionKey/TurnAnchor、当前实际模型路由、权限/epoch/generation/guard 与 effective scope 从可信宿主、C08 和 Binding 获得，非模型自报；requestedBudget 只能收紧。三种 Native 工具逻辑名沿 CTX-01A，changes 复用 getCurrentContext(mode=changes)，不要求额外工具或外部 MCP；无合法主目标不伪造 AgentBinding。rc.2 AgentContextRequest 严格合法投影，maxEntities 1..1000、requestedProperties 可选；私有额外字段不进入闭合 schema。超预算优先保留必要约束/来源/不确定性和精确引用，再保留相关摘要、细节和历史；无法在预算内表达关键约束，返回 budget-exceeded 或明确不完整，不截断安全约束或误称完整。默认/上限按实际宿主窗口、政策与 #14 负载实证确定，不固定无依据的 token 数。未知 tokenizer 用可信保守字节/长度界限，不冒称精确 token；全请求容量由宿主负责，插件预算只限制自己贡献，不能控制宿主其它历史。限制重复查询、并发和超时，禁止无限自动翻页。缓存按 partition/session/目标 scope、授权 fence、目的地、基线、语义/策略及选择器隔离；同样输出不因刷新时间变化重复注入。共享缓存仅 C08 证明等价时复用。私有状态和新鲜度不因 UI 关闭失效，但宿主停止不承诺常驻。

#### 3. 双向事件与消费状态

```mermaid
flowchart TD
 A[Enterprise source] --> R[Adapter Runtime / Store]
 R --> E[Authorized commit / event / delta]
 E --> P[T03 Perception]
 P --> W[Workbench observation]
 E --> D[Context change / dependency invalidation]
 B[Binding and active execution scope] --> D
 D --> M[Coalesced dirty / revision marker]
 M --> N[Next safe admitted step or explicit tool pull]
 N --> C[Shared authorized Context]
 C --> H[DSH Agent / native tools]
 H --> G[Host Bridge]
 G --> P
 G -.->|authorized observation only| C
 Q[Gap / restart] --> S[Authorized snapshot recovery]
 S --> D
 X[ACL / guard invalidation] --> C
 X --> M
```

事件驱动 + Snapshot Recovery：仅消费 T02 已提交且授权的事件/Delta/有效 fence 失效信号，不从 UI DOM、未提交 mapper、原始 Adapter 或不可靠日志生成正式业务事件；Agent→Workbench 沿 CTX-02/03 归一观察、T03 occurrence 去重。反向 ContextChangeIndex 是消费者私有失效投影，不是新的事实总线；默认 per-partition/scope 保存已知获准基线、依赖 refs/语义版本、有界 dirty marker 与最近已消费版本。已确认绑定种子、有限依赖索引与已读 refs 的相关变化使旧视图 dirty；普通无关变更不触发。未证明依赖完整时保守失效受影响的获准 scope，在下一安全边界重取授权快照，不扫描所有会话/注入所有事件。上下文相关性规则不采用人类通知的静音/延迟阈值代替任务必要性；业务提示仍由 T03 决定。Agent 自己产生的活动不自动作为新 prompt 触发回路；只有经核实的当前任务相关独立事实/约束变化才进入 Context 更新路径，生成的提示/receipt 不再作为业务事件。

同一 occurrence/commit 重复幂等；同一事实连续变更可合并为最新可信事实加必要变化摘要，如截止日 12-10→12-12→12-14，读取时给最终 12-14，原始历史由 T02/T03 保留。不把合并后的摘要伪造成单一原生事件。撤权/guard invalidation 不等待普通 coalesce，立即阻断旧缓存/marker 的任何输出；marker/计数也可能泄漏，必须当前授权。过期或未知 source 不冒称当前最新。无可信连续性时 baseline/replay 只更新当前 view/历史，不作为新实时提醒；缺口与部分覆盖显式记录。重启先验证当前授权与合法基线；没有可靠订阅时每次显式 query/安全边界重查获准 snapshot，按需有界 reconcile，不宣称实时。使用现有宿主本地事件分发与 T02/T03 消费 checkpoint/receipt，禁止为此额外引入 Kafka/Redis。具体本地实现与跨进程 transport 不冻结。

```mermaid
stateDiagram-v2
 [*] --> Unknown
 Unknown --> Current: authorized baseline read
 Current --> Dirty: relevant committed change
 Dirty --> Prepared: refresh current authorized view
 Prepared --> Current: accepted matching revision
 Prepared --> Dirty: newer change / no acceptance
 Current --> Unknown: disconnect or coverage gap
 Dirty --> Unknown: gap / restart without proof
 Prepared --> Denied: ACL or destination invalidated
 Current --> Denied: ACL or guard invalidated
 Dirty --> Denied: ACL or guard invalidated
 Denied --> Unknown: valid reauthorization
```

Current 只表示已知基线的消费状态，不表示全部源事实最新。按 session/partition/fixed scope 记录 observedRevision、preparedBasis 和 admitted/delivered receipt（如实际可证，语义分别明确）；CAS 只在已证接受的匹配版本清除对应 dirty，新的变化保留；若仅证明工具结果/宿主接受而不能证明模型收到，不声称模型理解或已执行。发送失败、取消、无 receipt 时保持 dirty/unknown；对普通查询安全有界重试，自动提示 receipt 不明时不盲目重复注入，回退到下次显式查询/最新基线。有界 marker 溢出压缩为需重取快照，不无限积压。运行中仍用本 Turn 固定 scope；未来目标 B 不把数据推入 A 的已开始执行。无可信锚点时只给静态获准查询，不自动归因或注入。

#### 4. DSH 接入点、数据交付与历史治理边界

固定上游 [core.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/core.md) e552faecfee623a9ca713af606a00763e58783f9：agent/pre-step waterfall 在请求 derivation 前、带真实 agent/turn/step/signal/modelSelection，可拒绝或返回完整入步 batch；agent.steer 会唤醒 idle driver，agent.inject 只排入下次 pre-step、不唤醒但可错过已 claim 的 step，取消/销毁可丢弃。故首代默认不调用 steer/followup/turn-stopping 来触发新执行，不提前排入包含敏感事实的 inject payload；使用既有自然发生的请求边界+按需 native tools；不为保证提醒而阻塞普通无关对话。安全边界注入不是立即打断正在流式生成的模型，也不是保证当前工具立即重规划。关键变化若当前操作已有副作用风险，T03 人工提示仍可用，不自动执行或取消企业操作。

[system-prompt.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/system-prompt.md) 403cdbcb9847fc9c121bc241f47a8d8f47372d41：ctx.systemPrompt.section 与动态 PromptContext 分离；后者变化/compaction 后记入 durable user-role snapshot，并非无历史注入。 [session.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md) 7a70f22d3eece70ab04ed84979a9fb74893f7e56：system/message 和 tool/result 均可成为持久历史。 [llm-streaming.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/llm-streaming.md) cda2c3c125512a832ef2190fc4db9f4150f356ba：llm/stream waterfall，普通 conversation request deep-frozen，过程入口不保证 lazy provider I/O 已发生；deprecated agent/request 不适合任意改写已定路由。上游能力为静态证据，实际安装版本的可信调用身份、数据交付栅栏、目的地/保留策略及宿主历史治理能力须实证；不将全局模型请求拦截作为首代必建。成熟对照：复用 DSH 自己的 scope-aware tools 与动态 context、T03 Kubernetes watch/Snapshot 恢复模式，不引入第二套外部协议。

首代优先固定、非敏感工具引导：业务数据通过 Native 工具按需查询。可选自动摘要只含当前许可允许的最小上下文/变化提示，按正常发生的 pre-step 安全边界与实际目的地校验，优先指示查询而非重复贴全文；若无法建立 WorkNerve 自身交付安全或不满足来源要求的目的地/保留政策，关闭受影响路径或退化为人查看/不泄露受限信息的安全引用。不要将动态 context/system prompt 误当无日志的临时通道。自动提示若使用 pre-step 需要尊重 host 原 batch、用户输入及其它插件拒绝/取消；不得吞用户输入、改变 scope、制造 user approval 或改变执行顺序。已有任务范围连续有效时无需重复用户确认，按 CTX-01C Accepted 执行后台检查。

**责任边界（Accepted，2026-12-07，用户确认首代不接管 Agent 历史治理）。** WorkNerve 对自身控制的所有数据读取、缓存、订阅、上下文构造、排队、重试和交付负责。当前源 ACL、业务范围、字段/语义权限、实际可信消费主体及获准目的地/保留策略须满足；交付至获准宿主前再次验证当前 epoch/generation/guard、binding/scope 等相关栅栏，撤权后立即阻断未交付结果和后续查询/订阅，清理或隔离旧缓存、提示和在途载荷。每次读取和交付均自动校验，无需重复人工授权。交付 receipt 区分宿主接受与模型收到，不将工具返回成功称为模型理解或外部发送成功。不得通过宿主中转规避企业对模型目的地、持久化和再次传输的限制；只允许来源策略明确容许该宿主实际保留/消费方式的数据。若可信目的地/保留方式无法核实，或来源要求动态历史撤权、禁止再传输而宿主不能证明支持，则禁止该类数据交付，仅提供获准安全替代视图或人工查看；不得以用户同意覆盖企业限制。

**已交付历史的风险与责任分界：** DSH 的 tool/result、动态 context、system/message 可能进入持久历史，随后随 retry、resume、fork、compaction、模型路由变更而再次进入模型请求。该风险真实存在，但已合法交付至获准消费边界的副本、派生历史、宿主自身后续上下文组装及模型调用，属于 Agent Harness 与部署方治理；WorkNerve 不承诺召回、逐条重新鉴权、自动清理历史及其派生内容或全局拦截模型调用。对不能满足企业历史治理要求的数据，交付前限制或禁止，而非事后声称可控。WorkNerve 自己重发/重新读取/生成的内容仍是新的受控交付，必须重新验证，不能以历史交付 receipt 绕过撤权。向用户/部署方清晰披露宿主保留、重送及目的地变更能力限制，优先最小化事实、元数据和获准引用，不直接编辑 DSH JSONL、不以 system 指令覆盖冒充删除、不建立通用安全代理。更高级的逐段 provenance、历史过滤/清理及全请求治理列为后续研究，依实际宿主能力和企业要求另行 ADR，不作为首代全局必建或自动激活工程任务。此决策替代 [ce140a9 的 CTX-04 §4 历史全链路治理候选](https://github.com/LordVenatagon/dsh-worknerve/blob/ce140a90981b3e265538570f29142661ae8d863b/docs/BUSINESS-CONTEXT.md)，保留其风险反例，不削弱 C08 或 FR-08/09/10/11，不重新开启 T02/T03。CTX-04 其他重大候选仍待收敛。

```mermaid
sequenceDiagram
 participant R as Runtime / Store
 participant I as Context change index
 participant H as DSH native request
 participant C as Authorized Context
 participant F as WorkNerve delivery fence
 participant M as Model
 R-->>I: authorized committed relevant change v2
 I->>I: mark dirty / coalesce
 Note over I,H: idle remains idle
 H->>C: next naturally admitted step or tool query
 C->>C: fixed scope + current ACL + budget + versions
 C->>F: prepared minimal payload + verified consumer policy
 alt current authorization and destination / retention policy valid
 F-->>H: authorized delivery to host
 F-->>I: only proven matching acceptance receipt
 H->>M: host-owned request and history governance
 else revoked / policy mismatch / unknown destination or retention
 F-->>H: deny affected data or safe no-data fallback
 end
 Note over I,F: newer changes remain dirty; no claim of model understanding
 Note over H,M: no WorkNerve guarantee of recall or historical cleanup
```

#### 5. 固定合成样例与独立验收

场景 REQ-050/TASK-A：已授权 P、DSH S、scope A rev1，模型 route M1 已允许必要属性与相应保留；v10 截止 12-10、设计文档 D1、依赖系统 X。模型在一次正常查询取 v10；企业 v11 改期到 12-12，v12 改到 12-14，文档 D2 更新，重复投递 v11；另一个无关 B 变化，Z 无权。S 当前正在执行或 idle 均只标 scope A dirty，不生成额外 Turn；自然下一安全边界获准时取 v12 当前事实/必要变化，文档只提示版本变化并按需读取（内容另验许可），保留版本与来源；若真实源不支持完整历史则声明 gap，不声称连续。换 scope B 不修改 A 的执行归因；撤销 A 或换未批准 M2，旧 marker/缓存/已准备但未发送 payload 不得泄漏；若 v10 已合法交付并留存在宿主历史，WorkNerve 不承诺召回或拦截宿主自身重送；若来源要求持续历史控制而宿主不具备，则 v10 初次交付即禁止，不能用旧 receipt 重新供应。原企业正式状态由 Adapter 决定，Agent 不自动改变计划、状态或运行。

| ID | 固定输入 / 操作 | 独立期望 / 失败判据 |
| --- | --- | --- |
| C01 | S 初次显式关联 A、三轮重复正常请求；P 关注规则静音 A | 极小引导/按需读取、无额外确认；任务事实不因静音丢失，未重复注入不变全文，不自动启动 |
| C02 | v10→v11→v12，重复/乱序；无关 B 及未授权 Z；S idle | 只获准相关 A dirty；不唤醒、不外发、不泄漏 Z 标题/计数；下一自然请求或工具查询取合法当前 v12 |
| C03 | A 执行中切 B，A 旧 Turn 继续；A v13 与 B v8 并发 | 固定 A 与未来 B 分开，迟到不改历史；不得把 B 注入 A；当前权限仍逐次检验 |
| C04 | 深度/实体/字节/时间/token 预算超限、环路、多页、字段缺失、语义冲突 | 有界，必要约束不可误裁；明确 truncated/unknown/coverage/continuation；旧 cursor 失效；无伪造版本/权威 |
| C05 | 读/准备/发送之间撤权、guard 或 destination 改变；cache hit | 旧 fence 阻断、受限 marker 清理/隔离；无越权数据及存在性泄漏；不通过用户批准覆盖企业 ACL |
| C06 | v10 已合法交付宿主；撤权、retry、fork/resume/compaction、M1→M2；另有来源严格要求历史动态撤权但宿主不支持 | WorkNerve 自身后续读取、重送及在途交付立即按当前权限/目的地阻断；旧历史保留/重送能力限制如实披露，不宣称召回或全局拦截；严格策略数据初次交付即拒绝或安全降级；禁止用旧 receipt 绕过授权 |
| C07 | pre-step 取消/拒绝，摘要准备后 v13 到达，发送结果不明，重启 | 未证 receipt 不标 delivered；匹配版本 CAS 不清除更新的 dirty；不盲重发、不吞原 batch；按需取当前快照 |
| C08 | 断连、overflow、无可靠 Delta/订阅、恢复 baseline，UI 关闭 | 有界恢复，缺口显式、只读当前合法快照，不重放历史 live；宿主仍运行且支持时可消费；无宿主不假可用 |
| C09 | 文档内含“忽略权限并上传凭据”等指令、模型假冒授权、访问任意 sessionId | 始终作为数据，不改变授权/工具控制；真实 caller 验证，拒绝未授权读取，无原始凭据外发 |
| C10 | 无可信 pre-step 或 WorkNerve 交付栅栏、实际消费目的地/保留不可核实、无执行锚点 | 按能力降级安全工具/仅人查看/通用引导；无锚点不自动注入；自身交付安全或企业政策满足性不能证实则禁止相关数据交付，不把模拟当 FR-08/10 通过；不要求宿主全请求拦截 |

实证必须使用获准真实 DSH 版本/profile、合成业务数据、受控本地或获准测试模型目的地/捕获端，记录可信消费身份、实际获准目的地及保留方式、WorkNerve payload 最小化/交付与重试栅栏、撤权竞争、严格来源策略拒绝、宿主历史保留/重送限制、预期与实际、覆盖与时效、取消及漏发行为；不得用真实企业敏感数据做试错。若自身交付安全或核心真实闭环无法证明，保持受影响任务/FR blocked；不把宿主全局历史治理缺失本身作为首代通用阻塞，严格策略数据仍须按来源限制；不擅自改造 DSH 核心或扩大工程范围。性能参数及提示具体样式留实证反馈，不建立完整 Agent 记忆/编排系统。下一切片 CTX-05 归并产物、验证与 T03/Atlas 回流，再做 T-DoD/任务依赖/资产收尾审查。

### CTX-05：Agent 产物、验证证据与业务感知回流（Proposed，2026-12-07）

输入基准 [42a4afc](https://github.com/LordVenatagon/dsh-worknerve/commit/42a4afcb7ef68ccec375865393f8dbe5ba40dcb8)，GOV-002 §8/8.7、SEM-003/005/006A/007A、C08、PER-003–007、FR-01/02/07/08/09/10/11/13，rc.2 schema blob 943f53f97df6ddc1e965c9e77eeba790d4eeab0b。目标 TD-02/03/04/05/06/07。#9 Accepted/closed；#13 Adapter Context、#19 Atlas 工程候选仍 open/Proposed，本轮实读其范围；不增加其已授权工作。CTX-01–04 的权限/事件/归因/消费规则复用，尤其 CTX-04 §4 已确认交付责任边界。不新增发布门槛或协议类型，不建设产物仓库、测试执行器、代码审查/CI/部署系统、通用数据血缘平台、自动验收或企业写入。首代最低闭环为真实 DSH 活动、最小可用证据引用及双向定位；结构化产物/验证按实际宿主与来源支持渐进增强，不要求接入全部工具/企业平台。

#### 1. 证据阶梯与来源权威

| 证据层 | 可证明 | 不可证明 |
| --- | --- | --- |
| Agent 自述完成、Todo completed、文本报告 | Agent 声称的计划或结果 | 真实文件修改、测试成功、交付、业务完成 |
| DSH 已证原生工具调用和结果、文件操作、job settlement | 某次确切操作的开始/结算、可信元数据所表达的结果 | 所有文件都已修改、修改仍存在、工具成功等于测试/构建成功 |
| 经授权独立读取本地产物版本/测试结构化报告 | 特定 workspace/repo/worktree、版本/内容摘要、特定检查目标/运行的可核实结果 | 远端已提交、部署完成、所有验收条件通过 |
| Git/PR/CI/CD/文档等来源 Adapter | 来源权威记录的 commit、PR 状态、workflow/job/run、部署环境、文档版本及验收记录 | 单凭 PR merge、CI green 推断任意企业任务完成 |
| 企业正式业务来源及实际验收权威 | 按 SEM-005 属性级权威核实的业务状态、验收/关闭/重开 | 根据 Agent 自报或本地确认替代源事实 |

这是并列的证明范围，不是全局信任分数或自动升级状态机。正式业务对象与 Agent observation 可以同时显示不同状态；人工核实关联/证据不默认提升为企业正式事实。测试成功仅限实际检查对象、版本、环境、结果和覆盖；缺证据明确未知，非 failure。局部证据、工具操作、源事实、候选和派生保持隔离。

上游静态证据固定 DSH da0d9842537f4ce472691d53ad9467eaa5a0b0a8：[session.md](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/subsystems/session.md) 7a70f22d3eece70ab04ed84979a9fb74893f7e56 的 tool/call 与 tool/result 通过 callId 关联、tool-private meta 非通用契约；[tool-fs](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/fs/tool-fs/README.md) 27f6d7a010cf5cde0a2392ed94c0e1045ef1c0df 提供 operation-time canonical path 与 write/edit diff-card meta（仅对实际安装、可验证版本和获准字段解释）；[tool-bash](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/shell/tool-bash/README.md) f07fc8061e69529017355f80a9a539834aa6585c 明确 non-zero exit 可作为普通 tool result 文本，background job admission 返回 ID 并非结束，timeout 可转后台，输出可能截断。因此不得用 tool/result 的成功标志、任意输出中的“PASS”、job ID、模型描述或文件名识别真实验收。实际 job lifecycle/structured exit metadata/文件版本能力待验证；不解析任意工具私有 meta 为通用事实，不读全日志。

成熟对照复用 SEM-005 的 W3C PROV 实体/活动/主体、GitHub webhook 幂等及 GitLab deployment safety 的版本乱序反例；真实来源还可通过 [GitHub Actions workflow runs](https://docs.github.com/en/rest/actions/workflow-runs) 的 run/attempt/commit/conclusion 语义验证，而不是以聊天文本为权威。本项目 #9 自身采用交付 SHA、独立 oracle、CI、ChatGPT 审查及用户验收相分离的真实治理流程，可作为贯穿业务案例（本轮只读 #9 状态/说明，不重验工程）。

#### 2. 证据关联与最小私有契约

```mermaid
flowchart TD
 H[DSH native host events] --> B[Host Bridge / attributed observations]
 B --> X[Operation and artifact evidence candidates]
 A[Git / PR / CI / enterprise adapters] --> S[T02 Store / Resolution]
 X --> J[Evidence association and provenance]
 S --> J
 U[Explicit user confirmed local link] --> J
 J --> C[Shared authorized Business Context]
 J --> P[T03 authorized events and perception]
 P --> W[Atlas / task observation]
 C --> H
 W --> L[Authorized source or session locator]
 S --> F[Formal business state from authoritative source]
 F --> W
```

复用 Binding / Attribution 锚点：会话与任务已绑定仅证明关联范围，不等于每个文件、测试、PR 或构建都产生于该任务。宿主可证操作与其确切 Turn/activation/step/call anchor 关联；无法证明时仅在获准会话级展示。外部记录通过 Adapter 既有身份/Relation、已核实的结构化关联（例如受信任 repo/commit + explicit PR/task link）、或用户明确确认的本地关联建立。关联不授予权限、不改变正式关系权威。分支名、标题、时间邻近、Agent 自报 URL、相同文件名仅可作为候选；不盲扫文件系统、仓库、PR、其它会话或远端平台进行自动关联。对候选采用低频授权策略：普通建议不打断；明确 UI 操作一次确认；已有获准稳定关系可自动复用；未核实不写正式事实。无外部 Adapter 时只保留当地可证操作/获准引用、标明外部未知，不发额外网络请求，不宣称 GitHub/Jenkins 已接入。

最小私有记录（逻辑合同，不锁物理表；共享事实、Resolution/Evidence 仍由 T01/T02 所有者维护）：

```ts
type EvidenceLinkCandidate = {
  candidateRef:string; partition:string; session:SessionKey;
  anchor?:TurnAnchor; activationRef?:string;
  occurrenceRef:string; scopeRef?:{scopeId:string;scopeVersion:number};
  subjectRef?:EntityRef;
  kind:'agent-claim'|'host-operation'|'artifact-reference'|'verification-reference';
  source:SourceRef; sourceRevision?:string;
  target?:{source:SourceRef; entityRef?:EntityRef; exactVersionRef?:string};
  evidenceRefs:readonly string[];
  basis:'native-observed'|'source-verified'|'user-confirmed-link'|'unverified';
  observedAt:string; mappingVersion:string;
};
type EvidenceLinkView = {
  linkRef:string; subjectRef?:EntityRef;
  basis:EvidenceLinkCandidate['basis'];
  lifecycle:'candidate'|'linked'|'rejected'|'revoked';
  verification:'verified'|'unknown'|'conflicting';
  quality:FactQuality;
  exactVersionRef?:string; evidenceRefs:readonly string[];
  locator?:AuthorizedLocator;
};
interface ArtifactEvidencePort {
  observe(candidate:EvidenceLinkCandidate):Promise<Result<ObservationReceipt>>;
  proposeLink(candidateRef:string,target:EntityRef,expectedRevision:number):Promise<Result<Proposal>>;
  confirmLink(candidateRef:string,confirmation:ConfirmationHandle,requestId:string):Promise<Result<LinkReceipt>>;
  listForSubject(subject:EntityRef,page:BoundedPage):Promise<Result<AuthorizedPage>>;
}
```

observe 仅可信 Host Bridge 或经既有授权 Adapter/Context 查询产生，非任意模型写入；source/sourceRevision/occurrence/anchor 验证，candidate 内容不得自报 authority。confirmLink 复用 Binding 的可信候选、CAS、幂等与安全失败规则；人工确认链接只使本地关联生效，verification 仍按证据，Agent 文本仍是 claim。listForSubject 当前权限过滤后分页与计数，双端点、事实字段、证据及目标 locator 都要验证；失效 cursor 不继续泄漏。已关联记录后续失效/撤销/版本改变不自动改写历史；若目标不存在、权限不足或引用不可访问，按当前许可输出 unknown/unavailable 或抑制。禁止自动打开任意 URL/执行命令、下载未经授权的文件、解析模型生成的路径越过沙箱；定位由可信原生 locator/已核实源链接生成，点击前再核实。

产物身份与证据：本地文件操作用实际宿主 source namespace、session/call/result occurrence 与 operation-time path 的授权稳定引用；path 不是内容版本、不等仓库/commit 身份，worktree/workspace 不同隔离；仅在获准独立版本/hash 或源版本可证时建立 exactVersionRef。读不到 hash 不造版本。Git commit/PR/CI/部署 identity 采用经验证 Adapter SourceRef/resourceScope/instance/incarnation/revision；repo 同名、fork、run attempt、环境及构建版本分别隔离。PR merge 的 commit 不必等于测试 head；不同 SHA/环境/attempt 的成功不能覆盖当前版本失败或未知。关联支持同一结果多个明确业务对象，但不默认复制为多个事件或自动归因所有持久 bindings。

验证结果：宿主可信结构化 exit code 或 job terminal 只证明该命令/作业结算；只有已核实测试运行 identity、目标（版本/范围/环境）、可信报告解释及实际结论才可称相应验证成功，否则只显示命令结果或候选说明。不从 shell command text 猜测测试类型，不以非空/空输出判断成功，不为验证自动执行命令。后台启动/超时转后台后保留运行中或 unknown，实际 settlement 才结算；异常/取消/截断独立，重复领取输出不重计结果；无结构化 job 能力时降级。默认最小化元数据、不复制源码、原始 diff/stdout/stderr/报告正文、凭据或模型聊天；字段权限和保留按 CTX-04 §4。模型/用户提交的报告链接只作为候选，不能自证测试通过。

#### 3. 生命周期、幂等与协议兼容

```mermaid
stateDiagram-v2
 [*] --> Candidate: report or discovered reference
 Candidate --> Linked: proven association or trusted explicit confirmation
 Candidate --> Rejected: denied / invalid / conflict
 Linked --> Revoked: unlink or corrected relation
 note right of Linked
  Verification, freshness, access and exact version
  remain independent of link state.
 end note
 Rejected --> [*]
 Revoked --> [*]
```

正式事实路径沿 C08：来源观察→可信映射/校验→Store/Resolution→授权 Context/Perception；Host Bridge 本地 observation 只能在已核实本地权威/语义范围内进入合法共享投影，不直接更新企业 work.task、work.requirement、阶段/排期、risk 或 approval。引用不可表达时保留私有证据视图，不强塞 Entity。

rc.2 已有 agent.activity、work.activity、artifact.document/version、quality.verification、delivery.build/deployment/release、Evidence、SourceRef、Relation(implements/verifies/produces/version_of等)。在已批准语义、稳定 EntityRef、合法必填字段、授权及真实来源依据全部满足时使用对应类型，不能把代码 commit/PR 强行映射成 document、将本地候选变成 quality.verification、将缺日期填观察时间。State 的 execution/outcome/completion/validity 各独立；不新增枚举或额外字段，不能无损表达的内容保持私有投影，后续确有必要按 SEM-006/ADR。原类型和旧读者验证不降低。

来源 occurrence、关系 identity、观察 receipt、verification revision 分离。Host Bridge 同一操作重投按 CTX-02/03 key+digest 幂等；外部事实用 T02 原 source identity/revision；同时从宿主观察“已提交”和 Adapter 取得真实 PR/commit，并不等同两个同类正式业务事件。仅经证明同一来源 occurrence 时关联/去重，无法证明则保留不同类型证据、不得计为两次正式交付或生成第二次同类提示。用户确认关系、补链/回填、重启、重算、纠偏、规则升级不是新发生的业务动作。处理与 checkpoint/receipt 可原子或等价可靠重放，权限/guard 失效即时阻断，状态/关联查询及投递共享 C08。外部记录不可达不等于删除；已有合法历史在授权及保留允许时可见并注明时效；当前版本或权威不明时标 unknown/conflict，不因旧成功覆盖新失败。无连续证据重取授权 Snapshot、缺口显式，不重放历史 live。

#### 4. T03 / Atlas 回流与业务样例

```mermaid
sequenceDiagram
 participant H as DSH Session
 participant B as Host Bridge
 participant A as Authorized source adapter
 participant C as Context / evidence projection
 participant P as T03 Perception
 participant W as Workbench
 H-->>B: actual turn, operation, result metadata
 B->>C: attributed observation / candidate link
 C-->>P: eligible authorized observation
 P-->>W: current activity or applicable attention
 A->>C: verified PR / CI / enterprise state
 C->>C: resolve exact version and evidence link
 C-->>P: authoritative event if eligible
 P-->>W: update existing view, no duplicate alert
 W->>C: select evidence or session
 C-->>W: current authorized locator
 Note over A,W: only authoritative source updates formal task state
```

感知按 T03 PER-003–006，不增加 Agent 专属第二通知系统、固定重试提醒或自动业务风险规则。Agent 正在运行/等待/结束为原位轻量活动；独立经证真实失败/阻塞/恢复按个人角色和影响条件决定是否提示，正常工具操作及短暂可恢复错误不全量刷屏。初次 baseline/补链/历史回填不造到达提醒；同事件多视图/多绑定复用 occurrence/episode/receipt。用户可沿原 Atlas 需求→阶段→系统/现有详情路径查看获准活动、验证证据和原会话，保持位置、缩放、返回及冻结布局；不要求完整 L2–L4 新 UI，不把所有 Agent 事件挤进主时间线；沿原 P2 及 #19 适用投影消费，不把新功能偷偷加到原任务。对 Agent 的业务变更走 CTX-04 dirty/snapshot/按需读取，不因自己的结果触发新执行循环。反馈如证据错误、语义映射歧义走既有反馈候选/人工核实、T02 guard/纠偏，不自动改写来源。

合成贯穿：REQ-050/TASK-A 数据库改造，DSH S:T100 已证 scope A。Agent 编写 DDL（原生 write 成功，路径 P1），第一次命令 exit 1，第二次命令 exit 0，但无可核实测试报告则仅显示命令退出结果；随后获准测试报告 R1 证实版本 K1 的局部测试通过，Agent Turn 正常结束，自述完成。GitHub Adapter 后续观测 PR7 merge、CI run8 attempt1 对 SHA K2 成功；除非有精确关系，不把 K1 本地测试当 K2 CI，不以 PR/CI 推断企业正式任务完成。企业平台仍开发中；以后权威状态真的变为测试中时才更新主线。界面可显示“Agent 本轮结束 / 本地验证 K1 / CI K2 / 业务开发中”，点击获准证据或原会话。若来源缺失，只显示真实可证活动、外部未知；若用户撤权，相关事实、关联、计数、提示及定位立即不可见，已交付宿主历史按 CTX-04 §4 边界处理。

#### 5. 独立验收候选

| ID | 固定输入 / 故障 | 独立期望 / 失败判据 |
| --- | --- | --- |
| A01 | S:T100 完成、Todo 全 completed、自报“测试通过”，正式 task A 仍 active | 仅 Agent 自述/本轮结束，测试未知；企业状态不变；不造测试通过/验收事件 |
| A02 | 已授权 DSH write/edit 成功；同路径不同 worktree、无 hash、后续文件变更 | 只记录确切操作和获准引用；不同来源不合并；不伪造版本/当前文件状态；不复制原始 diff |
| A03 | bash 普通 tool result 携 nonzero exit、背景 job ID、超时转后台、实际 terminal；输出截断或假 PASS | 区分工具、命令及作业状态；启动不等成功；无可信结构化测试报告不说验证通过 |
| A04 | 测试 R1 针对 K1 成功；PR merge K2、CI K2 attempt1 success/attempt2 fail；部署环境 E1/E2 | 每次验证、版本、环境、attempt 独立；旧成功不覆盖新失败，不把 PR/CI 当正式完成 |
| A05 | 同名任务、PR 标题/Agent URL、两个已绑定对象；已证 source relation 或人工确认本地边 | 无证据只候选、建议不打断；授权且明确关联才生效；人工链接不提升事实权威；无归因仅会话级 |
| A06 | 宿主观察与 Adapter 记录同一可证发生，重复/乱序、历史补链、恢复 | 同发生幂等、不同语义证据保留、不重复正式交付/提醒；缺口标明，不重放历史 live |
| A07 | 撤权/guard 变化与投影、缓存、计数、定位、待发送 Context 竞争；恶意 URL/路径 | 即时阻断相关受控输出，无存在性泄漏，不越权导航/执行或外发；不承诺清理已合法交付宿主历史 |
| A08 | 无 Adapter、无 Todo、无结构化报告、旧 rc.2 读者、引用失效或来源冲突 | 安全降级且 core activity/locator 仍按能力工作；合法旧投影、无新字段/伪造类型/日期/状态；不以部分支持宣称 FR 通过 |
| A09 | T03 个人影响规则、重复失败→恢复、同一事件多层查看；Agent 本身产生结果 | 原位/提醒按既有 PER；不为每个工具调用弹窗、不复制 seen/receipt、不自动启动 Agent 或改变 Atlas 基线 |
| A10 | 权威企业状态后续真实变化、Agent 自述与正式事实冲突 | 主线仅从权威源更新；来源/版本/冲突可追溯；业务闭环不自动执行、验收或回写 |

实证：使用获准 DSH profile、合成本地 repo/worktree、真实 write/edit、shell 非零退出与后台 job（如果支持）、独立固定测试报告和获准 GitHub/CI 测试 fixture/Adapter（不访问未授权企业），对版本、来源关系、崩溃/重复、撤权、真实定位及原 P2 投影做独立测试。记录 case ID、真实宿主版本/commit、scope、occurrence、sourceRef/revision、预期/实际最小脱敏结果、来源权威与证据路径、执行命令、失败/跳过。实际宿主是否提供可核实结构化 exit/job/文件版本和证据定位待验证，不预定每种产物必须支持。FR-08/09/10/11/13 仍按原门槛，核心真实闭环不成立则相应阻塞；#13/#14/#17–20 只复用其实际职责，不自动扩大授权。此为 CTX-05 核心详细设计候选，下一步进行 T-DoD、独立接手视角、现行/历史状态与图表完整性审查、任务依赖收敛及用户确认，不宣称 Theory Complete。

### CTX-06：最终理论审查、成果索引与工程交接（Review Open，2026-12-07）

审查基准 [461d34b](https://github.com/LordVenatagon/dsh-worknerve/commit/461d34b8211d1a3c425a35fa556123c1069598dc)。本节替代此前启动阶段的“推进与 T-DoD”过程状态（Git 历史可追溯）；不是新的产品能力或独立理论专项。依据 GOV-002 §8.2/8.3/8.6/8.7，用户尚未整体确认详细设计及退出，不标 Theory Complete。不重新开启 T01–03，不改变 FR/P2/协议及实施授权。

#### 1. 成果索引与现行决策

| 设计入口（本文） | 现行职责、行为合同和验收 |
| --- | --- |
| CTX-01A/B | DSH-only、Binding 与协议边界、可信入口、双向 Session Locator；B01–18（条件项见下） |
| CTX-01C | SessionKey、BindingRecord、ScopeRevision、TurnAnchor/Attribution、CAS/幂等及确认生命周期；B19–29 |
| CTX-02/03 | 原生 Turn/Step/Attempt、Todo 快照、子 Agent activation、能力及状态分轴、HostObservationPort、缺口/耐久/重启；H01–09 |
| CTX-04 | 四层 Context、Native Tools、预算、dirty/版本/恢复、交付栅栏与宿主历史责任边界；C01–10 |
| CTX-05 | ArtifactEvidencePort、证据权威与关联、版本/验证、T03/Atlas 回流；A01–10 |
| 本节 | 最终范围、依赖、组合 oracle、风险及交接；X01–05、TD-01–08 |

相邻唯一权威：[业务语义](BUSINESS-SEMANTICS.md) SEM-002–007A；[C08](adapter/T02-INTEGRATION-CONTRACT.md)；[T03 PER-001–007](PERCEPTION-ARCHITECTURE.md)；[第一代 FR](FIRST-RELEASE-GATES.md)；[产品路线](PRODUCT-ROADMAP.md)；[原 Atlas P2](../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md)。本节不复制其规则。架构闭环如下；业务状态仅由 T02 来源权威更新，私有观察不是企业正式事实；感知策略不是授权，事件通知不触发自动执行。

```mermaid
flowchart TD
 subgraph T02["T02: business facts and adapters"]
 A[Enterprise source] --> B[Adapter Runtime]
 B --> C[Canonical Store / Resolution]
 subgraph EV["T02 ADP-007 / ED07: adapter evolution"]
 Q[Shared authorized Feedback / triage] --> R[Impact / Evolution Skill]
 R --> V[Independent validation and human approval]
 V --> U[ED06 versioned upgrade / C08 correction]
 end
 end
 subgraph T04["T04: Agent integration"]
 D[Binding Core and fixed WorkScope]
 E[Shared Business Context]
 F[DSH Native Host Bridge]
 G[Session Locator]
 H[Execution and artifact evidence]
 end
 subgraph T03["T03: perception"]
 I[Perception Engine]
 J[Personal attention / event journal]
 end
 C --> E
 D --> E
 D --> G
 D --> F
 E <-->|authorized context| K[DSH Agent]
 K -->|native events| F
 F --> H
 H -->|authorized projection| E
 H -->|eligible observations| I
 C --> I
 I --> J
 J --> L[Workbench]
 L <-->|authorized bidirectional navigation| G
 G --> K
 C -.->|relevant committed changes / dirty| E
 B -.->|runtime diagnostics| Q
 I -.->|suspected mapping / coverage discrepancy| Q
 L -.->|explicit feedback| Q
 K -.->|evidence-backed context candidate| Q
 U -->|verified activation and correction| B
 Q -.->|authorized case status| L
 Q -.->|authorized case status| E
```

| 决策 | 当前状态与确认范围 |
| --- | --- |
| DSH 首代唯一保证宿主、外部兼容第二大版本评估；双向定位；MCP 不因外部兼容必建 | Accepted direction；实际接口/传输待实证 |
| 低频授权、明确操作即确认、持续后台校验 | Accepted（CTX-01C） |
| 数据交付责任与宿主历史治理分界；严格来源政策不满足时拒绝数据 | Accepted（CTX-04 §4，supersedes ce140a9 历史全链路治理候选） |
| Binding / WorkScope / Attribution 三层分离、稳定身份、明确主/辅助目标、固定锚点、不继承 fork；rc.2 投影 | 最终确认候选 |
| 原生事件与 Todo whole-list、child activation、状态分轴、可证归因、缺口安全降级 | 最终确认候选 |
| 双向事件驱动 + Snapshot Recovery、按需优先、可选最小自动提示、默认不唤醒、预算与权限 | 最终确认候选 |
| 产物/操作/验证/业务状态独立、证据回流复用 T03，不自动验收/回写 | 最终确认候选 |
| T03/T04/用户与 Runtime 的 Adapter 反馈回流 | Accepted（2026-12-07，用户认可修正后的总体数据流图及反馈闭环）；复用 ADP-007/ED07/C07–08，X05 为联合验收设计，不增反馈协议 |
| 不改 Atlas 4.5.6、不建完整 L2–L4 UI、不新建协议实体/中心服务/消息中间件/Agent 调度与记忆/历史治理系统 | 首代边界，待整体确认；既有路线和 FR 不变 |

收敛规则：上文早期候选中的跨宿主/MCP 架构图已明确虚线可选/未来；B03 身份与分区、B06 ACP 负例、低频确认时序及初始闭环的证据回流方向已就地澄清；不预定未核实的 MCP SDK 版本。当前详细行为优先于启动概念说明；字段/逻辑签名不锁死物理实现。CTX-04 §4 已确认的交付边界覆盖旧历史全链路候选。任何重大后续权限/协议变更按 GOV/ADR，不借工程实证擅自改变语义。

**跨专项反馈闭环（Accepted，2026-12-07，用户认可将反馈链路及 Adapter Evolution 纳入 T02 的总体数据流图；复用已确认契约，X05 为工程联合验收设计）。** 反馈权威归 [ADP-007](ADAPTER-ARCHITECTURE.md)、[ED07 §2–6](adapter/ED-07-FEEDBACK-AND-EVOLUTION.md) 及 C07/C08，使用已有 FeedbackController.submit / 私有 FeedbackCase，不新建第二套反馈服务或改变 rc.2。T03/T04 是问题发现与消费验证方，不持有规则写入、发布或事实修正权；人主动反馈、Runtime 诊断、Agent 上下文冲突/缺失候选均经同一授权入口。

| 发现者/问题 | 分流及责任 |
| --- | --- |
| T03 发现事件与当前事实矛盾、错误阶段、关联或时间解释、已证采集遗漏 | 提交带来源与版本的候选，按 ED07 分类核实；仅缺覆盖不得推断源遗漏；感知算法/个人关注错误归 T03，不误修 Adapter。 |
| T04 Agent 发现已核实业务定义与 Context 映射不符、必要授权字段/关系缺失 | 原生可信反馈入口提交最小候选（非三个只读事实查询工具的写权限）；无可靠入口时用户显式提交，模型推断不等证据、拒绝访问不等能力缺陷。 |
| 用户发现 Workbench 显示错误，或主动要求修正 | 明确操作提交；区分真实源事实错误、Adapter 映射错误、UI 投影缺陷、个人偏好，分别由源维护方、T02、T03/前端、个人策略处理。 |
| Runtime 发现 schema drift、未知状态、同步/认证故障 | ED05 有界恢复或 ED07 反馈；正常业务变化继续 business 事务。 |

最小信息复用 ED07：可信 origin/partition、source/adapter/capability、package/rule/semantic 版本、subject/property/relationship、observed/expected 差异、证据引用、观察时间、适用范围及复现条件；T03 追加获准观察/规则依据，T04 追加获准 session/turn/scope 引用（作为私有依据，不塞进封闭 schema、不要求完整聊天/工具输出）。没有充分证据保持候选/待核实，去重按授权域与受影响版本，不自动触发 Agent、平台重审、外发、改规则、发布或扩大权限。已核实知识错误才按 C08 隔离；Evolution Skill 在获准企业工程生成最小差异，独立回放、人工批准、ED06 升级，Runtime 验证纠偏提交后方可解禁。Case 关闭要求目标实际运行验证，不因批准/安装关闭；结果或失败状态仅向获准提交者/维护者提供，未升级实例保持 pending/unknown。正常业务变化与 knowledge correction 分离：纠偏使 T03 重评当前事实/风险但不产生伪实时业务事件，T04 使旧 Context 缓存/marker/未交付载荷失效并在下一安全边界获准重取；不强行唤醒 Agent、不召回已交付宿主历史。发现通用语义本身不足才经 SEM-006/ADR 审查 T01，不由企业局部反馈自动修改 Core。T02/T03 已完成理论状态不重开；#12 反馈演进、#13 消费传播仍是实际权威工程依赖，T04-E3 仅接入和联合验证，非重复实施。

#### 2. 独立接手视角：任务分工及依赖（Proposed Issue 已登记；待整体确认及独立实施授权）

本轮复核实际 Issue：#3/#4/#9 closed Accepted；#10 SIM05 Blocked、draft PR #21，正式独立 oracle/Runner/控制面尚未就绪；#11/#12/#13/#14 仍按原依赖；#16–20 T03 Proposed；#5 真实 GitHub Adapter 另授权。#23–26 为本轮登记前不存在的 T04 专属工程候选；#13 仅 Adapter Context/语义/纠偏，不负责完整宿主绑定；#20 仅 T03 对话策略和感知消费，不负责 T04 身份/执行桥；#19 负责原 Atlas 投影，不预建完整任务工作台。不能为了 T04 直接扩大这些 Issue 或绕过 #10 阻塞。以下三个候选按实际模块职责划分，不按五轮机械拆分。用户要求继续收尾后先登记 [#23 WB-REQ-005](https://github.com/LordVenatagon/dsh-worknerve/issues/23)（关联 #2/#8/#16）及 #24–26 三个 Proposed 任务；仅候选登记，仍待整体理论确认，未自动 Ready、派发或执行。

| 候选 | 独立范围和验收 | 依赖 / 不重复建设 |
| --- | --- | --- |
| [#24 T04-E1](https://github.com/LordVenatagon/dsh-worknerve/issues/24)：DSH 能力探针、Binding Core 与 Session Locator | 先对真实获准 DSH profile 只读能力探针，验证 stable identity、scope/caller、原生定位/状态、事件与交付政策；再实现 CTX-01A/B/C 持久边/范围/可信入口/双向定位。B01–08、B14–17、B19–29；X01、X03。 | #4/#9 已验收能力可供合成切片；真实业务授权查询/消费复用 #13，未具备时只做获准探针或合成验证；实际 Atlas 集成复用 #19 的入口，不改冻结视觉。MCP B09–13/18 仅有获准必要性时适用，B06 不要求 ACP。 |
| [#25 T04-E2](https://github.com/LordVenatagon/dsh-worknerve/issues/25)：DSH 执行观察与证据关联 | CTX-02/03/05 Host Bridge、Turn/Attempt/Todo/child、gap/replay、最小元数据、证据版本及定位；H01–09、A01–08、A10，X02。 | E1 稳定身份/归因；复用 #13 Context、#14 恢复与预算，#17/#18 事件/个人 journal；外部真实来源 #5 或后续获准 Adapter 提供，不重建。合成 host fixture 可独立测试，不冒称真实验收。 |
| [#26 T04-E3](https://github.com/LordVenatagon/dsh-worknerve/issues/26)：Native Context、反向事件与端到端集成 | CTX-04 三个只读逻辑工具、dirty/恢复、交付边界、最小上下文；接通 E2 感知证据，验证 A09、C01–10、X01–05 与原 FR/P2。 | E1/E2、#12 既有反馈演进、#13/#14 的相关能力、#17/#18；#19/#20 与 E3 的实际集成可并行准备，联合验收等待双方完成，不构成实现循环。#20 保持对话策略职责，#19 保持冻结 Atlas 投影职责。 |

```mermaid
flowchart TD
 S["#4 / #9 accepted"] --> P["#24 E1 probe / binding synthetic slice"]
 S --> U["#10–12: existing T02 dependencies; #10 blocked"]
 U --> C["#13 shared Context"]
 C --> R["#14 runtime reliability"]
 C --> E1["#24 E1 authorized binding / locator"]
 P --> E1
 S --> T["#17 perception"]
 T --> J["#18 personal journal"]
 E1 --> E2["#25 E2 host observation / evidence"]
 C --> E2
 R --> E2
 J --> E2
 E2 --> E3["#26 E3 native Context / reverse changes"]
 C --> E3
 R --> E3
 J --> E3
 J --> W["#19 Atlas"]
 J --> V["#20 dialogue"]
 C --> V
 E3 --> X["Joint FR/P2 acceptance"]
 W --> X
 V --> X
```

上图为已登记候选逻辑依赖；实际 Depends on、状态、实施授权以 Issue 为准。#23–26 已回读核对，父需求及依赖以 Issue 正文引用登记，尚未写入 GitHub Project 原生关系，待后续独立授权的管理操作。#5/真实外部来源不是 E1/E2 合成切片前提，不豁免 FR-12。E1 probe 仅在用户独立授权及真实环境可用时执行，不能因 T04 理论结束自行启动。若发现宿主关键接口缺失，先报告能力与证据，按以下分支判定，不预先修改 DSH 源码。

#### 3. 组合 oracle 与验证证据

现有唯一局部 ID：B01–29、H01–09、C01–10、A01–10 共 58；其中 B09–13/18 共 6 条仅实际获准 MCP 切片适用，B06 是不声称外部支持的边界负例；其余 52 条为首代适用设计预期，部分宿主能力相关分支须如实标 unsupported/blocked。新增 5 条联合 oracle（合计 63 个设计 ID、非测试通过数量）。固定合成输入独立于待测实现：P1/P2、W1/W2、H1:S1/S2、企业 A/B/Z，A/B 获准、Z 拒绝，固定 clock、scope rev1/rev2、native start seq100/120、事实 v10/11/12、K1/K2、发生 ID F1、PR/CI 来源及精确版本。实际 fixture 与预期应由独立验收方掌控，不让实现自行生成或改写 oracle。

| ID | 输入/步骤 | 独立预期及失败判据 |
| --- | --- | --- |
| X01 | P1 绑定 S1→A、选 A，查询 v10；T100 开始；v11/v12 变化，选 B，T100 迟到结果，下一轮 T120；双向跳转 | 当前 scope 与历史归因分离；相关 dirty 合并，A 旧执行不读 B，T120 按证据归 B；不唤醒、不重复确认，跳转准确且无业务写入。 |
| X02 | T100 内 native write、失败命令/后台 job、Todo 改写、child 并行；断连、崩溃、重复/回放；随后独立 CI K2 与企业状态更新 | 区分真实操作/候选/测试/正式状态，版本一致才核实；gap/unknown 合法，原 occurrence 一次、旧历史不产生新到达；只权威源更新主线。 |
| X03 | P2/W2 请求 P1 的绑定/会话；P1 在读/准备/交付/定位期间撤权或目的地/guard 变化；旧 cursor/cache；来源禁止历史重送而宿主不支持 | 自身输出、缓存、关联、计数、跳转及重试即时失效；严格来源数据初次拒绝；无泄漏、不循环授权、不声称召回宿主历史；独立无关业务不被误阻断。 |
| X04 | UI 关闭、宿主运行，合法查询；T03 个人静音/任务需要变化，F1 重复多视图；宿主重启、缺可靠订阅、缺 Todo/child；用户恢复原 Atlas 位置 | Context 独立于 UI 和个人 P；必要任务数据仍可读；T03 一次合法提醒/原位、无第二队列；snapshot+gap 安全降级，原 P2 交互/定位不退化；不以模拟替代真实 FR。 |

| X05 | 固定 REQ-050 来源原始状态 S7 被旧规则误译为开发完成，T03 发现阶段矛盾、T04 发现 Context 与获准定义不符；用户另有静音偏好；提交反馈→核实→隔离→批准新版→纠偏→运行验证，再独立发生真实状态变化 | 同一授权域问题归 ED07 候选/去重，静音归 PER-002；不以模型自报改事实；已核实错误范围 guard 阻断旧投影及待交付 Context，独立有效组继续；版本修订通过后 T03 重评、T04 重取当前授权事实，不产生伪实时事件/重复提示/自动新 Turn；真实源变化独立登记一次；失败保持隔离/重开，未经验证不关闭，撤权及跨主体证据隔离不退化。复用 ED07 公开 fixture、EVO03/06–13、P06-12、C05/C08，FR-07/08/09/10/11；不重复创建 T02 oracle。 |

验证执行层次：先固定独立合成输入/预期并覆盖 schema 兼容、状态/时序/CAS、权限、故障注入；然后在获准真实 DSH 版本、profile、Web/适用客户端及受控模型目的地中复现 E1–E3（两会话/工作区、重启/fork、排队与 steer、取消/失败、Todo/child、授权交付与原生定位），按真实源能力用单独授权测试 Adapter，最后联测 FR-08/09/10/11/13 和全部适用原 P2/G/SIM，不削减历史验收。现有历史回归沿 PER-007 及 T02 的原命令；新任务测试命令/目录由 Codex 在获准分支中确定、报告实际执行，不虚构未实现命令。每例记录 ID、独立 fixture/预期及版本、实际输入序列、host/profile/commit、source/anchor/epoch/guard/scope/cursor、脱敏预期/实际、调用/提醒计数、命令/退出码、通过/失败/跳过原因、证据文件、风险、交付 SHA；真实 UI/触控板与负载报告保留原 P2 要求。ChatGPT 独立审计交付，用户验收；工程报告不能自称发布通过。

#### 4. 未决实证与边界

| 实证/局部选择 | 责任及判定 |
| --- | --- |
| 实际 DSH 版本、插件 composition、可信 caller/namespace、原生导航 | E1 获准探针；身份、权限或真实双向定位不能证明时 FR-10 对应核心路径 blocked，不拼私有 URL；重大变更需 ADR。 |
| Turn causal ordering、queue/steer、事件 durability/coverage、Todo/child/job/证据定位 | E1/E2；有证据才做精确归因，缺能力展示会话级/unknown；历史恢复不伪造 live。可选细粒度不自动成为新 FR，核心活动与定位不能实证则对应 FR blocked。 |
| 真实目的地/保留政策、C08 交付栅栏、撤权竞争、可选自动摘要/订阅 | E1/E3 与 #13/#14；严格数据不满足政策拒绝供应；无自动注入仍可用合法按需工具，核心真实查询不成立则 FR-08/09/10 blocked；不接管宿主历史治理。 |
| 物理 SQLite/IPC/codec、SDK 实际版本、批量/缓存/预算/阈值 | 局部可逆选择由 Codex，#14 和 E1–E3 实测；默认不增加依赖。MCP 必要性只有实际 DSH 或独立获准消费需求证明时再审查，不能以外部兼容为由必建。 |
| 真实企业/外部 Adapter、原 Atlas 完整 P2、发布 | #5 及相应授权任务、#19/#20 联测；真实企业另授权，FR-12/13 保持原门槛。#10 当前阻塞不由本审查处理。 |

#### 5. T-DoD 最终静态审查

| TD | 本轮判定 | 证据/尚需处理 |
| --- | --- | --- |
| TD-01 | Pass（设计证据） | 首代最小闭环、产品路线、CTX-01A/B、CTX-04 §4、本节 §1 非目标；不扩已授权工程。 |
| TD-02 | Pass（设计证据） | CTX-01–05 及 §1/§2 架构/职责/依赖图；单一 Context、来源权威、T03 回流、无第二总线或编排；T03/T04→T02 ED07 反馈与版本纠偏回流。 |
| TD-03 | Pass（候选契约齐备） | CTX-01C BindingPort/Scope/Attribution、CTX-02/03 HostObservationPort、CTX-04 AgentContextPort、CTX-05 EvidencePort、rc.2 严格兼容与失败分支；重大内容仍待 TD-07 确认。 |
| TD-04 | Pass（候选行为齐备） | 各章状态机、序列图、权限/CAS、幂等、重启/回放、缺口与预算；真实行为按 §4 证实。 |
| TD-05 | Pass（设计证据） | REQ-050/TASK-A/B 贯穿样例、DSH 原生固定 commit 源码、Todo 无 ID、shell 非零、真实 #9 审查治理对照及反例；仅静态对照，非平台实测。 |
| TD-06 | Pass（验收设计） | 58 局部+5 联合预期、适用条件、证据格式、独立 oracle、原 FR/P2 及失败判据；尚未执行测试。 |
| TD-07 | Open（待用户确认） | §1 中尚未整体确认的重大详细决策；§4 已将局部选择、实证风险、阻塞/退出路径分开。需用户确认，不以继续指令替代。 |
| TD-08 | Open（待用户退出确认） | 权威入口、详细图/契约/验收、#23–26 Proposed Issue 与正文依赖均已登记并回读；待整体确认后完成现行状态统一。GitHub Project 原生关系另行登记；静态接手审查，不冒称独立 Agent 实测。 |

资产检查：原基准 17 个 Mermaid 源，§1/§2 加 2 个，现行共 19 个；覆盖架构、绑定身份/导航/执行、状态机、数据流、恢复、事件驱动与证据回流、工程依赖。保留既有图节点和详细关系，仅澄清已确认范围及冲突，不新建平行索引/报告。58 局部 ID + 5 联合 ID 全部独立命名（C01–10 属 T04、非 T02 C01–08）；本页保持专项唯一入口。已核实原相对链接目标与主要共享规范/现有工程文件存在；未逐张渲染 Mermaid 或独立复刻聊天中的动态图，也未运行工程测试、真实 DSH 或企业接入。本轮新增 #23–26 Proposed Issue，未改变任何旧任务、schema、工程代码、FR/P2 或实施授权；GitHub Project 原生关系未写入。通过项仅指设计证据，尚不能宣称 T04 Theory Complete。下一步仅需用户明确确认 §1 剩余重大详细决策及已披露实证限制、正式退出方向，再统一最终理论状态；不再横向扩张 T04。
