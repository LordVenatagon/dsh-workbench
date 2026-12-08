# DSH WorkNerve — 企业接入及运行生命周期

状态：2026-12-06 确认逻辑流程；具体 UI、宿主权限、制品格式与分发渠道待验证。第一代使用指定授权平台，当前工程仅使用合成数据。

## 从零接入到持续使用

| 阶段 | 行为与退出条件 |
| --- | --- |
| 发现 | 用户选择已有公共 Adapter 或指定平台；确认目标、授权范围及能力缺口 |
| 授权 | 独立用户身份连接；凭据安全引用，失败明确告知，不绕过认证 |
| 审查 | Builder/Inspector 理解 API、业务语义、关系、权限、历史及变化，记录证据和未知 |
| 生成 | 在企业独立工程中组合公共能力，生成候选规则、代码、测试与 manifest |
| 核实 | 合规与独立反例测试，人工确认语义及代码/权限，拒绝或退回未通过候选 |
| 发布 | 版本化不可变制品，经发布者认证、完整性与依赖审查，记录兼容和回滚 |
| 安装 | 企业成员获取制品，检查环境/协议/依赖；独立认证及选择观察范围 |
| 运行 | 初次同步、增量、健康和能力感知；部分能力可用但不冒充完整 |
| 消费 | Workbench、Agent 等以授权 Context 查询及订阅；可定位来源证据 |
| 演进 | 人工/Runtime/Agent 反馈，Evolution 生成候选，经审核再发布并验证 |

已存在企业制品的普通成员可直接走安装/授权，无需每人运行 Builder。企业适配资产共享不等于授权共享；个人缓存和观察状态独立。团队范围由明确选择和现有权限决定，不自动获得全部企业数据。

## 状态与恢复

| 事件 | 必须保证 |
| --- | --- |
| 首次授权失败/过期 | 提示重新认证；fail closed；不复用过期授权 |
| 权限减少/撤销 | 即时阻断相关消费，旧 epoch 在途数据不能恢复，缓存和订阅隔离 |
| 部分支持或接口错误 | 区分能力、健康、覆盖；在现有授权下保留可信历史并标记陈旧，不破坏性对账 |
| 限流、断网、宿主休眠 | 有界重试、退避与恢复，检查水位、取消及资源上限 |
| 安装/升级失败 | 检查兼容、信任、依赖与运行权限；保留可恢复版本及状态 |
| 回滚 | 验证身份、数据迁移及个人观察状态，不恢复撤权数据或旧不可信制品 |
| 停用/卸载 | 停止调度与授权访问，依据保留策略清理；不伪造企业删除事件 |
| 平台漂移 | 定位受影响能力及证据，安全降级，反馈和回放后再审核 |

安装状态、实例状态、授权状态、同步健康及知识版本应独立表达，而非一个笼统的“正常/失败”。控制平面负责协调，Runtime 执行确定性同步，Context 保证授权消费；原系统始终是正式业务事实来源。

## 分发与运行约束

优先企业已有 npm/Git/制品仓库或离线包；不预设自建市场或中心服务。制品与真实凭据、私有样本分离；版本兼容、可信发布者、依赖供应链、执行最小权限、审计日志、存储清理及迁移策略必须实证。企业私有资产不得进入公共工程或未经授权外发。运行指标与预算根据真实宿主和压力验证定义。首次配置与诊断体验先以流程和状态契约验证，不提前设计新管理 UI。

详见 [Adapter 架构](ADAPTER-ARCHITECTURE.md)、[Business Context](BUSINESS-CONTEXT.md) 与 [发布门槛](FIRST-RELEASE-GATES.md)。

## 工程详细设计衔接

[ED-06 企业制品与生命周期](adapter/ED-06-PACKAGE-AND-LIFECYCLE.md) 已给出 npm 风格不可变已编译制品、外置可信发布/审批记录、个人实例配置、兼容预检、执行隔离和升级/恢复事务及 PKG-01–14；以 T02 C06/C08 已确认设计为准，具体格式、信任渠道与宿主能力仍须实证。不得据候选设计自动激活工程任务。性能沿 ED05A 基础可用优先。

## T05 — 团队、企业资产共享、身份与授权专项

状态：Review Open / 优先收敛需求感知工作台逻辑详细设计（2026-12-08）。A01–03 为已确认方向，A04–09 为待确认详细设计；T05-05 为静态交接审查与联合验收入口，§5 为已有候选代码落地方案，暂不继续深化，待当前逻辑设计收敛后统一进入软件详细设计。未达到 Theory Complete 或 Task Ready。依据 GOV-002 专项顺序，输入基准 [3ce7cac](https://github.com/LordVenatagon/dsh-worknerve/commit/3ce7cac3f2847b8ad02d60b158773e4326c4cd4e)，本节为 T05 单一入口，不建立平行文档。目标：同一企业多人复用 Adapter 资产、独立身份/凭据/权限、个人观察及多人知识反馈的最小闭环；为同一第一大版本后续系统级 Adapter 保留共同安全语义，不提前建设其功能。现行决策与未决项见 T05-05；不把继续讨论当确认。

复用：本页既有接入流程、[T02 ED06](adapter/ED-06-PACKAGE-AND-LIFECYCLE.md) 制品与信任、[ED07](adapter/ED-07-FEEDBACK-AND-EVOLUTION.md) 反馈、[C08](adapter/T02-INTEGRATION-CONTRACT.md) 授权与纠偏栅栏、[SEM-007A](BUSINESS-SEMANTICS.md) 个人采集和权限、[T03](PERCEPTION-ARCHITECTURE.md) 个人策略、[T04](BUSINESS-CONTEXT.md) 独立会话与授权消费。按 [产品路线](PRODUCT-ROADMAP.md) 第一代允许企业制品多人独立安装/认证，不要求团队共享观察、中心化组织管理、企业写入、团队 Agent 调度或新权限系统；团队共享资产与共享业务数据严格区分，不改变源 ACL。团队范围及后续能力须另行明确确认。先查现有资产及实际代码/Issue，复用已有工程，按 TD-01–08 逐项推进；#23–26 保持 Proposed，#28/#29 为研发基础设施而非产品 T05，不重复建设。当前仅启动与阅读入口，无新增工程任务、协议或发布门槛，实际企业接入另授权。

### T05-01 — 资产协作平面与业务范围（Accepted direction，2026-12-07）

审查基准 [09a07b7](https://github.com/LordVenatagon/dsh-worknerve/commit/09a07b7b88074a5bc161b5d22f114057e0dc7b9b)，2026-12-07。TD-01/02/07 首轮架构方向；用户回复“整体思路没有问题”，确认 A01/A02 总体方向。详细契约及独立验收仍待细化；非工程授权。已核查 GOV-001/002 §8.7、导航、路线、FR、SEM-007A、ED06/07、C08、PER、CTX、SIM03/04 代码及 #4/#9/#10–14/#23–29 和开放 PR。#4/#9 已验收关闭；#10 Blocked（独立 oracle/runner/控制面，草稿 PR #21）；#11–14 未自动授权，#23–26 Proposed，#28/29 独立研发基础设施，PR #27 未合并。SIM03/04 已有合成授权分区、epoch、个人采集/感知 Snapshot、SQLite 及重启复验；未见生产企业身份、制品分发或跨成员反馈实现；未重新运行测试。保留现有 FR/P2/rc.2/Atlas 与实际任务授权。

**决策 A01（Accepted direction）：** 首代采用轻量 Asset Space（资产空间：可信企业私有制品来源、治理域、获准共享配置引用）与 Business Scope（原平台项目/系统/成员/角色及业务对象的获准关系）分离。前者是本地逻辑配置，不是新增业务实体或中央成员目录；后者复用 SEM-007A 与源 ACL，不维护平行组织树。允许个人不加入资产空间；多个独立企业资产空间的并行接入及观察切换后置至第二大版本（见 A06 范围澄清），同企业多个获准制品渠道仍可使用；资产空间不构成新的需求层级，既不等于 workspace/authorizationPartition，也不自动授予业务权限。组织名称、邮箱、相同 Adapter 或团队名称不能证明同一身份/企业/来源。跨企业私有资产默认隔离。

```mermaid
flowchart TD
 subgraph Assets["01 企业资产协作平面"]
  P["公共 SDK / Adapter"] --> R["企业私有工程"]
  R --> V["独立审核 / 获准发布"]
  V --> D["已有 Git / Registry / 制品库"]
 end
 subgraph LocalA["02 成员 A · 本地运行"]
  IA["A 个人身份 / Broker"] --> RA["A AdapterInstance / Runtime / 私有缓存"]
  RA --> CA["A Perception / Context"]
  CA --> UA["A Workbench / Agent"]
 end
 subgraph LocalB["02 成员 B · 本地运行"]
  IB["B 个人身份 / Broker"] --> RB["B AdapterInstance / Runtime / 私有缓存"]
  RB --> CB["B Perception / Context"]
  CB --> UB["B Workbench / Agent"]
 end
 D -->|同一获准制品 digest| RA
 D -->|同一获准制品 digest| RB
 S["03 原平台：需求系统 / GitLab / Jenkins / 内部平台"] -->|A 的源 ACL| RA
 S -->|B 的源 ACL| RB
 CA -.->|授权脱敏反馈 ED07| R
 CB -.->|授权脱敏反馈 ED07| R
```

```mermaid
flowchart TD
 E["资产空间"] --> A1["需求 Adapter"]
 E --> A2["GitLab Adapter"]
 E --> A3["Jenkins Adapter"]
 A1 --> U1["开发人员"]
 A2 --> U1
 A3 --> U1
 A1 --> U2["测试人员"]
 A3 --> U2
 U1 --> P1["获准项目 A"]
 U1 --> P2["获准项目 B"]
 U2 --> P2
 U2 --> P3["获准项目 C"]
```

**决策 A02（Accepted direction）：** 不要求专属中心服务。企业已有受控 Git/registry/制品库为资产权限与共享载体；用户可显式导入可信来源及获准制品定位，不要求新组织登录、全员目录同步或自动发现。最小共享元数据限资产空间稳定引用、可信来源/发布者策略、制品定位与精确版本/摘要引用、获准非秘密模板引用；复用 ED06 ArtifactRef、信任、安装与审批记录，不另定义 manifest/安装协议。含内部地址或业务映射的配置属于企业私有资产而非公开数据。凭据、缓存、checkpoint、感知偏好、Binding 与对话、原始反馈样本不共享。共享模板中的源范围只是候选，必须经个人连接验证。已下载制品不等同持续分发授权；已知资产撤权按企业信任/使用政策停止相关使用，离线未知撤权不能保证即时获知或远程擦除，严格在线租约是后续策略选项而非首代默认。若企业要求实时集中撤销且现有基础设施无法提供，明确阻塞其严格场景，不伪称满足。

**首代范围方向：** 企业私有制品共享、可信来源配置、个人独立实例与身份、独立安全域隔离、获准最小反馈汇总；仅补足 ED06/07 的多人衔接。非目标：组织管理/SSO 服务、共享业务视图、团队 Agent 调度、中央事实库、统一企业业务权限系统、强制集中控制面。团队 UI、自动灰度发布、跨企业知识交换后置。该建议不新增 FR。

**同一第一大版本后续扩展边界：** 用户同时明确系统级 Adapter 后续任务工作台方向，权威范围见 [产品路线 · 系统级 Adapter](PRODUCT-ROADMAP.md#系统级-adapter后续任务工作台专项)。T05 只确保资产空间、来源/版本与授权边界不绑定需求或单一平台 Adapter 类型；不预建系统资产模型、动态流程、任务划分或执行接口。系统级资产复用不构成业务权限继承，不改变当前 Connected Perception 优先交付范围。

**A03 — 跨层身份与授权兼容边界（Accepted direction，2026-12-07）：** 用户提出 T05 与未来系统级 Adapter 的身份/授权关系尚未考虑充分。用户回复“可以”，确认 T05 确定共同安全语义而非新建通用 IAM：主体（可信本地用户、经核实的各权威账号、可归因的 Agent 调用者）、目标资源（权威域内稳定引用）、操作、来源权威、当前许可及用途/执行上下文。首代只落实既有企业制品获取/治理、授权只读来源与本地 Context 的适用项；未来系统资源接入复用同一语义，具体资源类型、授权接口及执行机制待任务工作台专项。资产归属、依赖/复用、业务关系、授权关系彼此独立；禁止通过成员身份、依赖链、需求关联或维护角色自动授予资源权限。共享身份关联不是共享凭据或权限并集。

```mermaid
flowchart TD
 I["T05 共同身份 / 资产归属 / 授权语义 / 信任治理"]
 I --> E["企业 Adapter：制品访问、来源业务只读"]
 I -.未来复用.-> S["系统级 Adapter：资产读取、资源引用、任务执行"]
 E --> P["个人 / Agent：可信调用者与当前作用域"]
 S --> P
 P --> G["按资源、操作、权威域独立核验"]
 G --> A["制品库 ACL"]
 G --> B["来源平台 ACL"]
 G -.未来.-> C["数据库 / 环境 / 工具真实授权"]
```

确认的兼容约束：资产空间可表达治理来源而不是强制权限树；企业与系统可有多对多资源依赖，系统无需归属需求。个人与来源账号绑定有权威及证据，Agent 以已核实调用者、当前绑定及获准能力归因，不凭 Agent 自述扩权；系统资产的安装/读取、具体资源连接、操作执行、数据交付分别校验，所有适用条件均须满足。来源权威未知或拒绝时不得进行对应访问；不得假定任何新资源已经有通用权限接口。配置模板和秘密引用分离；若同一制品包含不同保密等级的资产，不以包内软过滤声称隔离，未来需分别分发或权威受控按需读取。系统资产维护者不能自动取得生产执行权；任务绑定、动态工作流和共享规则只能收窄、请求授权，不能自行授予权限。现有 C08 分区/epoch/generation、SEM-007A 与 CTX 安全边界保持权威，不另建栅栏或改 schema。未来资源授权撤销与资产撤销分别核验，已知撤权阻断；严格执行和在线撤销机制留未来专项。

候选反例：同一用户拥有需求、GitLab、测试数据库三个独立权限，安装支付系统资产后可以读获准系统文档及测试连接描述，但不能获得生产库凭据/数据或部署授权；退款需求关联支付系统不等于该任务获得全系统资源权限。撤销数据库授权不自动撤销合法制品访问，源业务权限不得因安装或关系变化扩大。系统级资源/执行用例仅为远期兼容反例，不新增第一代验收门槛。

官方对照（2026-12-07，文档证据）：[Backstage catalog relations](https://backstage.io/docs/next/features/software-catalog/well-known-relations/) 将目录所有权与运行时授权分离；[Kubernetes RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/) 区分可复用角色定义和实际作用域绑定；[GitLab protected environments](https://docs.gitlab.com/ci/environments/protected_environments/) 将环境部署许可与普通项目访问区分。仅借鉴职责划分，不引入这些产品或其权限引擎，不假定所有产品能力免费可用，未做运行实证。

**身份与权限详细设计见 T05-02：** 资产获取/发布权由资产来源验证，源业务访问由源系统验证，本地消费和 Agent 外发由可信宿主及既有 Context 验证；不得互相替代。业务身份映射优先源稳定账号 ID；OIDC 使用经验证 issuer+subject 且注意 pairwise subject 不可跨 client 任意合并。资产维护者不获得其他成员业务权限，Agent 不继承团队或维护者身份。保持 C08 authorizationPartition/accessEpoch/generation 的权威，不创造第二套授权栅栏。

**公开产品对照（2026-12-07，官方文档，非运行实证）：** [GitLab Package Registry](https://docs.gitlab.com/user/packages/package_registry/) 及 [npm registry](https://docs.gitlab.com/user/packages/npm_registry/) 支持项目/组分发及不同 token，不能将 registry token 当业务凭据；[GitHub Packages 权限](https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages) 存在独立权限或继承仓库权限两类，不能假定统一 ACL；[OpenProject Memberships](https://www.openproject.org/docs/system-admin-guide/users-permissions/memberships/) 以用户/组、项目和角色表达成员关系，不能将角色跨项目无条件继承；[OIDC Core](https://openid.net/specs/openid-connect-core-1_0.html) 的 iss/sub 稳定身份及 pairwise 反例。不依赖这些产品作为必须组件或要求付费服务，真实企业权限和可用渠道待授权实证。

**初步独立预期：** A/B 安装同一 digest，但 A 仅能看到项目 A/B，B 仅能看到项目 B/C；二者同一业务对象身份可稳定引用但数据与投影不合并；A 更新偏好、撤权或退出资产空间不自动改变 B 的运行状态；B 无权维护制品仍可在获准条件下安装；无权项目的存在、数量、证据不得通过资产目录或反馈泄露。资产获取失败不等于源业务删除，源撤权不等于删除制品；同名人员、同名企业或同名项目不能自动绑定。用 #11 PKG、#12 EVO、#13 Context、#14 可靠性及已验收 SIM04 能力组合验证，不复制任务；具体新增缺口待收敛并独立授权。

**推进路线（非工程任务拆分）：** T05-01 架构与范围确认 → T05-02 资产空间、身份映射与授权边界 → T05-03 多成员入职/离职、分发治理与生命周期/失败恢复 → T05-04 多成员反馈与企业知识隔离（复用 ED07）→ T05-05 贯穿样例、组合验收及 TD-01–08 最终审查。当前 TD-01/02/07 架构方向已确认，完整退出证据未通过；TD-03–06/08 开放，不宣称 Theory Complete。

### T05-02 — 身份映射与授权判定（Proposed，2026-12-07）

基准 [8b1e409](https://github.com/LordVenatagon/dsh-worknerve/commit/8b1e409a135cb0b3bd72eb83dbc26375b94ffe3a)；A03 已确认共同安全语义，以下 A04/A05 为待确认细化，推进 TD-02/03/04/05/06/07。引用 SEM-002/007A、ED06 Broker、C08 partition/epoch/generation、CTX-01C/04，原协议、FR、Atlas 和工程授权不变。

#### A04 主体与身份映射

可信本地 principal 由宿主或实际可证本地安全边界生成，不以模型传入的 userId、用户名、机器名、workspace 名或会话 ID 当身份。允许一名本地用户在多个独立资产空间/安全域配置多个来源账号（同源也可能多账号），每次实际连接必须选择并核验精确账号。账号与人、人员业务关系、资产成员关系、Agent 调用归因独立；不建设全局企业人员目录，不因同邮箱、同 SSO 或同显示名自动合并账号、数据或权限。

```mermaid
flowchart TD
 P["可信本地 Principal"] --> A["企业 A：安全域"]
 P --> B["企业 B：安全域"]
 A --> A1["需求账号"]
 A --> A2["GitLab 账号"]
 A -.未来.-> A3["系统资源账号"]
 B --> B1["需求账号"]
 B --> B2["GitLab 账号"]
 P --> C["可信宿主 Agent Caller"]
 C --> W["当前 CTX Binding / WorkScope"]
 W --> G["逐目标资源核验，禁止权限并集"]
 A1 --> G
 A2 --> G
 B1 --> G
 B2 --> G
```

逻辑私有记录（非新公开协议或网络 API）：

```ts
type AccountBinding = {
  bindingRef: string; principalRef: string; workspaceRef: string;
  securityDomainRef: string; authorityRef: string; subjectRef: string;
  sourceInstanceRef?: string; credentialRef: string;
  evidenceRef: string; state: 'unverified'|'verified'|'unavailable'|'revoked';
  version: string; verifiedAt?: string;
};
```

authorityRef 指已核实的身份权威及其命名空间，subjectRef 是权威提供的稳定标识（OIDC issuer+sub，或源部署/账号类型/稳定 ID，必要时作用域/代次）；不由 Adapter 任意声明。credentialRef 是 Broker 私有引用，不是账号 ID、授权票据或可向 Context 暴露的字段。对于同企业多个来源，账号本人对应业务人员的核实关系供 T03 使用；不得借此自动选另一账号访问、推断角色或合并权限。Asset Membership 由实际资产权威证明特定资源/操作资格，不新造中心成员表；业务角色变化不自动改变资产资格。Agent Caller 复用 CTX 可信宿主身份与当前用户/工作范围，首代没有团队级服务 Agent、通用委托协议或独立 Agent 账号管理。

首次连接：选择目标来源/账号 → Broker 完成来源支持的认证 → 读取可信当前账号/实际权限证据 → 核实实例、域及账号 → 生成或复用对应绑定、C08 分区与基线 → 在可证范围内启用。未核实账号或权威不支持必要验证时，该身份敏感能力阻塞或保守降级，不以显示名替代；不要求所有平台实现 OIDC。身份重验遇网络错误标 unavailable，旧证明不作为新访问依据，缓存仅按现行 ED05/CTX 明确获准策略消费；已知拒绝/撤权立即走 C08。凭据轮换且确认同账号可保留稳定身份，但须重新核实权限并使受影响旧授权/在途结果失效；切换账号使用独立分区/新基线，不迁移旧缓存、游标、绑定或个人数据。解绑/注销使对应访问失效，其他账号不自动注销；保留获准审计，不伪造源删除。误认纠正不重写历史归因，重新核实关联及投影；账号归属无法证明时不进行自动恢复。

#### A05 按资源与操作授权，低打扰使用

资源定位逻辑采用 authorityRef + 已核实目标引用 + operation（精确既有能力/操作键）而不是按 Adapter 类型或业务层级授权。首代只支持现有获准制品管理、授权只读采集、个人消费及反馈流程；未来系统资源使用该语义，新增操作类型和具体接口另设计，不实现通用策略引擎。

| 场景 | 必须满足的适用条件 | 权威 |
| --- | --- | --- |
| 获取/安装制品 | 资产获取许可、可信发布/摘要/兼容、ED06 运行许可 | 资产来源、Manager |
| 采集 | 精确账号、源 ACL/实际读取能力、用户批准的能力/范围、制品及运行状态 | 原平台、Broker、Runtime |
| Workbench 读取 | 当前授权分区、源可见性、现行保留/时效及 guard | C08 / Context |
| Agent 查询 | 上述读取条件 + 可信 Caller、当前 CTX scope、目的地与交付许可 | Host / Context |
| 反馈/发布 | 最小数据外发许可 + 目标仓库访问、ED07/ED04 审核与发布资格 | 资产权威、现有审核链 |
| 系统资源连接/执行（未来反例） | 资产读取不替代目标系统真实授权及具体操作许可 | 对应资源权威 |

所有适用条件为交集，明确 denied 或无法核实必要授权均不得执行对应操作；不能将无关资产权限强行加入独立来源访问路径。关注范围不构成 ACL，缺少任务绑定不应阻断 Workbench 正常已授权查询。来源无细粒度 ACL API 时通过真实账号受限操作及返回验证，不能凭角色或本地缓存模拟全量 ACL，也不能靠试探破坏性操作验证。拒绝与不存在的外部表现不泄露存在性，内部仅保留获准脱敏原因。调用方不能自报 principal/epoch/approvalRef；可信入口绑定当前主体与实际作用域，沿 C08 生成 partition 和栅栏。逻辑判定结果 allow/deny/unknown 仅内部使用；允许判定绑定精确目标/操作/用途/当前版本和授权栅栏，不是通用可转交 token。读取、提交、缓存命中、订阅、Agent 交付前按现行契约重查适用栅栏；长任务不以一次授权快照绕过撤权。

```mermaid
sequenceDiagram
 participant U as 用户 / Agent
 participant H as 可信宿主与 Context
 participant R as Runtime / Broker
 participant S as 原平台或资产权威
 U->>H: 目标引用 + 请求操作
 H->>H: 可信调用者、绑定、当前许可及用途
 H->>R: 已核实范围内请求
 R->>S: 对应账号与获准操作
 S-->>R: 可见结果或拒绝
 R->>R: C08 epoch/generation/guard 校验
 R-->>H: 授权结果或安全拒绝
 H->>H: 交付前核验、最小字段与目的地
 H-->>U: 结果或非泄漏错误
```

授权交互：复用 CTX-01C/04 已确认无重复弹窗原则；连接、启用能力、目标范围及允许的消费/目的地在可信入口明确确认后，可持续使用既有有效许可，后台读、普通查询、同范围 Agent 工具调用不逐次弹窗。新连接、账号切换、扩大许可、制品权限变化、数据外发目的地变化等仅在新权限确需批准时触发确认；同权限语义更新、普通业务变化不触发。源拒绝不通过反复询问用户来绕过；提示源权限缺口。真实宿主不能可靠归因或实施隔离则对应路径 blocked，不冒充系统级拦截宿主任意工具。第一代不新增高风险操作能力；未来动态流程只能请求或收窄已有授权，不能自授权限。

公开对照（2026-12-07）：[OIDC Core §5.7/8](https://openid.net/specs/openid-connect-core-1_0.html) 稳定 iss/sub、pairwise 反例；[RFC 8693](https://www.rfc-editor.org/rfc/rfc8693.html) 区分 subject/actor 与委托，借鉴归因而非要求 token exchange；[GitLab token scopes](https://docs.gitlab.com/security/tokens/access_token_scopes/) 与 [group tokens](https://docs.gitlab.com/user/group/settings/group_access_tokens/) 区分实际权限范围、账号或组主体，不能把服务 token 冒充个人。官方文档非真实环境实证。

独立预期（合成 oracle 候选，复用既有任务验收）：ID-01 同名跨权威账号不合并；ID-02 同人两个账号不合并数据/权限；ID-03 凭据轮换同账号保持身份且旧授权结果阻断；ID-04 账号切换/重启未核实时旧缓存不可越权使用；ID-05 伪造 Agent caller、旧绑定版本、未知身份拒绝；ID-06 同一制品两个成员源权限不同，读取/计数/订阅各自隔离；ID-07 已知撤权与在途提交/交付竞争拒绝，其他分区独立；ID-08 已有有效授权连续调用零额外确认，扩大权限确需确认且不得绕过来源拒绝；ID-09 资产读取权不授予发布/访问来源权限；ID-10 未来系统资产关联需求不授予生产资源/操作权（仅兼容反例）。#11/#13/#14 与 CTX 已有用例按其独立授权复用；不新建任务或新增第一代发布门槛。下一轮资产治理与加入/退出时补充详细生命周期及独立验收输入步骤。当前 A04/A05 未获用户确认，仍 Proposed。

### T05-03 — 企业资产治理与成员生命周期（Proposed，2026-12-07）

审查基准 [2244cfb](https://github.com/LordVenatagon/dsh-worknerve/commit/2244cfbc471e08b977bad7f4374a9e375bd51efc)。复核 GOV-002 §8.7、ED06/07、C06–08、产品路线、#11/#12（仍 Proposed）。推进 TD-02/03/04/05/06/07。A01–03 已确认；用户“继续”表示推进，A04/A05 尚无单独明确确认，保持 Proposed，以下依赖其候选设计，不视为实施授权。

#### A06 资产入口：受控目录与个人接入

在 A01/02 资产空间配置中引入轻量 Asset Catalog（逻辑目录，不是市场/中心服务/新注册表）。优先利用现有企业 Git/registry/制品库的权限和列表能力；必要时由企业维护者在同一受控空间维护小型目录文件，目录只引用 ED06/ED04 精确制品与审批记录，不复制 manifest、制品信任或业务 ACL。首次显式配置可信入口及当前资产账号；随后可刷新本人获准可见列表、查看版本/兼容性并显式选择安装。企业推荐资产组合只是选择建议，不静默安装/执行、不授予源权限。可使用获准已有 SSO/浏览器会话，不要求统一企业身份系统；无 SSO 分别认证。单个离线制品或精确定位直接安装继续可用，不强制先加入企业或依赖目录。

```mermaid
flowchart TD
 E["企业资产空间 / 现有受控 Git 或 Registry"] --> C["按授权发现目录"]
 C --> A["开发人员可见资产"]
 C --> B["测试人员可见资产"]
 A --> IA["选择并验证精确制品"]
 B --> IB["选择并验证精确制品"]
 IA --> RA["独立认证、配置、实例、缓存 A"]
 IB --> RB["独立认证、配置、实例、缓存 B"]
 C -.未来引用.-> S["系统级 Adapter：另行设计"]
```

私有逻辑契约（复用 ED06，非新增公开 schema/通用注册表）：AssetSpaceRef = 稳定治理域引用 + 可信渠道/命名空间绑定 + trustPolicyRef；本地 Connection = spaceRef + principal/workspace/securityDomain + 资产渠道账号/Broker 引用 + 已核实状态 + 配置版本。CatalogEntry = authority-scoped entryRef + ED04 ArtifactRef(id/version/digest) + approved locator/releaseRecordRef + 获准展示元数据 + 可选非秘密模板引用。目录版本、来源与获取时间记录，不能取代 ED06 受信发布证据。接口逻辑 listVisible(spaceConnection, cursor?) -> authorized entries + continuation + asOf/status；resolve(entryRef, explicitVersion) -> exact artifact and release reference；refresh(spaceConnection) -> scoped result。可信调用上下文由宿主绑定，不接收任意用户 ID 作为认证；分页与缓存按个人域隔离，授权后计数，游标绑定当前授权与目录 revision，失效重取。源仅支持精确下载而无可靠授权列表时，退化为受控精确定位，不能扫描隐藏资产或暴露全目录。目录缓存不得跨成员共享；目录不含无权资产的名称/版本/数量；若渠道不能按条目保护单个文件，则拆分目录或只发布同一可见域的目录。下载制品的 ACL 与目录可见不必相同，二者分别检查。私有命名空间解析不能自动回退公共 registry；重定向/下载目标需处于可信渠道和获准目标，禁止凭据跨权威转发；已安装字节仅在同保密边界且符合 ED06 时复用，不能借 digest 命中绕过资产访问。未来系统资产目录类型/协议由后续任务工作台评审，此处只保留独立资源引用与信任语义。

```mermaid
sequenceDiagram
 participant U as 成员
 participant M as 可信 Manager
 participant C as 企业资产渠道
 participant B as Broker / 源平台
 U->>M: 显式配置可信来源
 M->>C: 个人资产账号认证及授权目录查询
 C-->>M: 获准列表或不可用
 U->>M: 选择精确版本/能力
 M->>C: 独立核验获取许可并下载
 M->>M: ED06 digest / 审批 / 兼容预检
 M->>B: 独立来源认证及账号核实
 B-->>M: 实际许可范围
 M->>M: 创建个人实例与新基线
 M-->>U: 已启用能力、覆盖及未就绪项
```

目录发现成功不等于安装成功、安装不等于来源认证成功、认证不等于全部能力启用。不同来源/实例部分成功独立呈现；不得回滚其他正常实例或要求重复已有有效认证。目录刷新失败不得解释为资产删除或成员离职；已知撤权立即处理，未知状态按 ED06 已批准的有效期/信任及安全策略判断，不能无限延期。精确版本、权限和可用性变更必须重新核实，不强制使用 latest。

**A06 用户侧接入及持续使用细化（部分 Accepted，2026-12-08）**

用户明确认可部分平台可用（上轮第三点）和持续使用变化（第四点），将第二点多企业/多观察环境产品能力后置至第二大版本。以 [产品路线范围澄清](PRODUCT-ROADMAP.md#第一大版本范围与渐进交付accepted-direction2026-12-08) 为权威。第一点接入体验尚未明确确认；批量选择与首次配置策略仍 Proposed。以下现行规则以该次确认及替换内容为准。

基准 [f3e0751](https://github.com/LordVenatagon/dsh-worknerve/commit/f3e0751799681b140fc512e7f645b6e13abd219c)；按用户确认的第一大版本闭环及当前优先交付切片，回到 TD-02/03/04/05/06 业务逻辑，暂停新增代码/存储设计。复用 SEM-007A、PER-002/005/006、CTX-01C、ED06/07、C08。以下只是 A06/A07 的使用行为收敛，不新增业务实体、协议、管理 UI、权限服务或发布门槛；系统级 Adapter、任务工作台、动态工作流仍在第一大版本后续规划。

```mermaid
flowchart TD
 A["首次打开 / 已有个人环境"] --> B{"已知可信资产入口？"}
 B -->|是| C["配置或复用资产空间连接"]
 B -->|否| Z["已有公共/离线制品或获准指定平台接入路径"]
 Z --> D
 C --> D["发现获准资产 / 选择精确制品组合"]
 D --> E["独立核实各来源账号与适用能力"]
 E --> F["发现本人职责、获准业务关系与覆盖"]
 F --> G["建议初始个人感知策略；用户确认规则"]
 G --> H["形成当前个人观察范围"]
 H --> I["持续同步与感知"]
 I --> J["新分配 / 重开 / 角色变化"]
 J --> H
 I --> K["认证失败 / 部分覆盖 / 权限撤销"]
 K --> L["独立降级或阻断受影响来源；其余继续"]
 L -->|恢复并核实| H
 I --> M["主动反馈或偏好调整"]
 M -->|业务语义问题| N["ED07 核实及版本演进"]
 M -->|个人关注| G
 N -->|获准更新| E
```

1. 普通成员与维护者路径分离：已有企业制品时直接使用，不运行 Builder；没有获准制品时明确没有可用适配能力，复用 T02 指定平台授权审查/核实/发布路径，不让普通用户通过临时未审规则进入持续运行。单人/无企业目录依旧可用已有公共或精确获准制品。入口配置一次，可发现并选择获准推荐组合；一次选择可覆盖明确列出的多个精确制品，仍逐项验证信任、兼容、权限与实际能力，未选择的包不静默安装。可复用获准有效认证，不假定企业拥有统一 SSO；账号选择只在必要时进行。首次感知配置依据已核实的角色及关系提出规则候选，复用 PER-002 用户确认，不把安装/授权等同于关注；规则确认后，后续符合规则的新分配、重开自动进入默认观察范围，不逐需求再确认。用户可只做按需获准查询而不确认长期观察规则；覆盖不全或身份不明时不假设全量/无责任，明确限制。
2. 单企业内多业务平台在已验证的业务关系与当前获准账号范围内共同形成需求时间线，不按 Adapter 拆分工作台，不新增企业上层树。多企业并行观察、环境切换、跨企业聚合及多账号观察环境切换的产品体验在第二大版本另行设计；不要求本轮建立该能力。Asset Space 仍只决定可获取资产，不等于企业业务域或授权主体；独立安全域、账号绑定、来源身份、权限隔离及跨域负例继续有效。同一来源普通账号重新配置或更换时，必须重新核实身份和许可、阻断旧授权与缓存，不能自动合并权限；同企业多个制品渠道与多个平台不受此后置限制。
3. 日常持续使用（Accepted）：已确认感知规则命中新分配/重开时自动纳入，职责转交重新评估相关性；新增制品获准发现、按需接入，更新独立审核与升级。账号重新认证或更换不自动修改 Agent Binding、WorkScope、Attribution 或清空个人关注、已读；旧身份相关记录按实际授权重新核实，不跨账号复用私有数据。后台刷新不得擅自移动镜头或焦点；迟到视图不得覆盖新授权基线。已知撤权立即阻断受影响数据；明确退出企业才停用对应实例及按政策清理，其他合法资源不受影响。多环境分别保存镜头/偏好及跨企业后台通知策略后置，当前不引入专门观察环境模型。
4. 部分可用（Accepted）：以能力切片决定用户可用性，不另造全局健康权威。逻辑用户状态为现有 ED06/ED05/C08/PER 的派生解释：未配置（无来源）、待认证（无当前授权）、首次同步（未建立可信基线）、可观察（当前获准事实）、部分可观察（有独立可用能力但有覆盖缺口）、陈旧（仍获准且允许保留的最后可信事实）、不可用（无权/信任失效/身份未知等阻断相应数据）。这些不是互斥的全局实例状态，不可替代 Capability/Coverage/Access。空列表必须区分真实获准且完整的零结果、无默认关注、初始未同步、部分覆盖、授权未知；不能显示“没有需求”或“没有风险”来掩盖未就绪。授权过滤先于计数、关系、提醒、搜索和 Context。
5. 用户例：企业 A 有需求 R-101、GitLab MR、Jenkins 部署三项获准能力；本人需求/开发职责已核实，Jenkins 登录失败。R-101 与获准 MR 仍可观察，部署状态为未知/不可用，不推断部署失败、完成或无风险；不得等待所有 Adapter 成功才形成工作台。Jenkins 恢复后建立该来源可信基线，历史不冒充实时事件；R-101 原镜头/焦点和已有事件 ID 保持。若真实源撤销 R-101 读取权限，立即移除其受影响事实/关系/计数/在途输出，最近获准祖先或根安全降级，不产生需求删除或完成事件；其他获准对象保持。独立合成反例：企业 B 存在同名需求 R-101，不允许 A 的引用解析到 B、混合数据或访问权限；这只验证隔离，不要求在单一工作台并行接入或切换企业。A/u1 普通账号重新配置为 A/u2 运维账号时重新核实，不能借用旧 checkpoint 或 Agent binding 权限；新账号不可用不得悄悄回退其他账号。明确退出 A 才执行 A07 停用与清理，其他合法独立资源不受影响。
6. 补充联合预期（为 J01/02/03/04/06/08、AS03/04/07、ID02/04/08、PER P02/P06、CTX B 系列的组合细化，不新增编号或任务）：初始只确认获准组合及实际新增许可/规则；重复启动无需重复有效认证和规则确认；规则命中新需求自动出现；部分未就绪源不隐藏其他可用需求、不制造伪完成/风险；首次或恢复基线不制造历史提醒；同名跨域、同源不同账号隔离（独立负例，不要求多企业/多账号切换产品功能）；重新认证或更换账号时旧在途视图拒绝，按当前授权恢复可用观察状态，绑定与个人已读不隐式修改；退出仅影响关联资源。固定公开合成输入及独立预期，不是实际测试结果。权限/信任撤销及反馈分流仍以既有原所有者为权威。

本次状态：单企业多平台融合、部分可用与日常持续使用行为已确认；多企业并行接入及观察切换后置至第二大版本（替代 A01/A06 早期相关候选，保留安全隔离）。批量选择获准资产、初始接入体验仍待确认；A04–09 除明确确认的局部行为外仍 Proposed。未修改 Atlas/FR/P2/rc.2，不新增工程授权。下一轮仅在用户确认后收敛 T05 逻辑剩余决策，再推进 T06 最小演进逻辑及工作台组合反向审查；逻辑收尾不等于正式 T-DoD 完成或软件详细设计完成。


#### A07 协作治理及成员退出

角色是资源级资格而非固定组织等级。使用者：获准发现/获取/配置自己的实例、提交获准反馈；维护者：私有工程内开发、修正候选；审核者：按 ED04 独立核验精确候选；发布者：按 ED06 外置审批与授权发布；资产治理方：通过企业既有渠道管理访问、角色与信任政策。可由同一人承担兼容职责，但不得将自生成候选、自报批准或发布签名替代独立审核。没有实际独立审核条件则候选不发布；不要求五套账号、固定五个人或新审批系统。角色来源、精确资产作用域和政策版本可追溯，维护者无权读取个人缓存或代成员授权。

版本更新：发布者发布精确已审制品 → 目录更新可见引用 → 成员刷新发现 → 显式选择/确认更新计划（无权限扩张不重复业务授权）→ ED06 预检、原子切换、健康验证及安全恢复。成员可在各自获准兼容版本上运行；已撤销、过期或低于安全下限的版本不可继续运行/回滚。普通新版本发布不是旧版本撤销；不自动更新全部成员、不收集全员升级状态、不承诺离线即时收到修正。维护者变更依企业渠道撤旧授权、配置新获准主体，信任政策/公钥变更须通过独立可信通道；既往已批准制品是否继续可用依当前信任/撤销政策，而非维护者在职状态推断。无新获准维护者时可以在有效政策内继续既有版本，暂停新增发布；已知签名密钥泄漏则隔离受影响制品，不能自动信任包内替代公钥。

```mermaid
flowchart TD
 X["企业权限/成员变化"] --> K{"实际变更对象"}
 K -->|资产目录或分发访问| A["停止对应获取/更新"]
 K -->|制品运行信任/使用许可| B["ED06 停用受影响实例"]
 K -->|来源业务 ACL| C["C08 撤权栅栏 / 缓存与订阅失效"]
 K -->|维护发布角色| D["撤销该主体维护/审批/发布资格"]
 K -->|主动退出本地空间| E["断开目录、停用该空间关联实例"]
 A --> F["分别按现行授权和信任政策复验"]
 B --> F
 C --> F
 D --> F
 E --> F
 F --> G["其他独立空间/实例不受无关变化影响"]
```

退出边界：用户主动离开空间时，停止目录同步、取消该连接的在途请求、失效关联授权/实例 generation、停用此空间所属实例及其消费，解除或清理该空间专属凭据引用、订阅、缓存和临时数据，按获准保留策略处理审计/偏好；同一凭据库或共享字节仍被其他合法实例引用时不得误删；保留其他独立空间和原平台实际仍获准账号，不能把本地退出当企业账号注销。若仅获知分发许可撤销，停止获取/更新，是否继续已安装制品运行由独立可信使用/运行政策及其有效期决定；如果获知使用权或信任撤销，则立即停用相应实例；源 ACL 撤销依 C08 阻断该账号/范围在途提交和消费，不自动卸载独立获准制品。严格离职实时撤销依赖可信企业通知/在线检查，首代无此保证；离线使用必须满足 ED06 已批准有限有效期，已知撤销不可绕过，过期无法核实则停止。外部已合法交付的数据与用户自行复制文件不可承诺远程擦除。再次加入须重新核实全部适用许可，创建新栅栏；不得恢复旧权限或未经验证的私有数据。退出操作幂等、持久化，崩溃恢复先保证阻断再清理，沿 ED06 Manager journal/C08；无新独立成员状态机服务。多个实例或空间引用同一不可变制品时保持引用安全，不跨安全域借用私有状态。

独立组合验收候选（TD-05/06，按 #11/#12/#13/#14 原授权与依赖整合，不新建任务）：AS-01 两个成员目录权限不同，列表、搜索、计数及缓存不泄漏；AS-02 A 可见条目但制品下载 403，拒绝且不泄漏/不回退公共包；AS-03 重复配置相同来源与选择版本幂等，不重复安装或认证其他平台；AS-04 三个 Adapter 中一个认证失败，另两个照常运行；AS-05 普通升级失败保留仍可信旧版本，已撤销/过期版本不得恢复；AS-06 目录断网或旧 revision 不当作撤权/删除，受限有效期到期 fail closed；AS-07 分别注入分发/运行/源 ACL 撤销、主动退出，验证阻断范围、旧在途结果与其他实例独立；AS-08 维护者离开，新维护者须有真实授权和独立审核，旧主体不可发布，历史审计不改写；AS-09 目录跨域重定向、同名命名空间、缓存/digest 命中均不得绕过信任和授权；AS-10 退出清理崩溃后重启，先拒绝旧授权再恢复清理，不误删其他实例共享制品/有效凭据。输入预先固定企业 A/B、成员 U/V、三个制品、可见矩阵、两个版本与可信时间/撤权事件；预期由独立验收方固化，下一轮/收尾完善联合 oracle 与失败判据。

官方对照（2026-12-07）：[GitLab npm Registry](https://docs.gitlab.com/user/packages/npm_registry/) group/project endpoint 及实际 tarball 访问差异，目录发现不等同下载授权；[GitHub Packages](https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages) 存在独立 ACL 和继承仓库权限两类；[TUF FAQ](https://theupdateframework.io/docs/faq/) 有信任委托、有效期和 freeze 风险，借鉴离线信任时效与密钥轮换，不引入完整 TUF 或新的中心系统。均为公开文档证据，未验证实际企业基础设施。免费开源优先；具体渠道能力与许可证、访问权限需实际核验。

当前 A06/A07 Proposed，待用户确认；下一轮多人反馈和知识积累复用 ED07，不建立第二工单或知识库。现行 FR/P2/rc.2/Atlas 及工程授权不变，未创建 Issue。

### T05-04 — 多成员反馈与企业知识演进（Proposed，2026-12-08）

审查基准 [69a699e](https://github.com/LordVenatagon/dsh-worknerve/commit/69a699ee4058cad4dc7f06c4e9936e6ea65de06c)。#10 已 In Progress，启动门禁/独立 Validator 交接完成，正式盲测仍待完成；#11–13 Proposed。复核 GOV-002、ED04/07、C07/08、T03/T04；本节仅补多人治理边界，FeedbackController、FeedbackCase、ImpactPlan、KnowledgeGuard、CorrectionPlan、批准与制品发布仍由原契约维护。TD-02–07。A04–07 未明确确认，保持 Proposed；继续推进不视为批准。不新建知识库、集中遥测、训练平台、反馈工单系统、自动发布、团队 Agent 调度或跨企业共享服务。

#### A08 知识归属与最小反馈出口

知识归属按适用范围及权威确定，不按发现者身份：公共平台行为归公共 Adapter，企业业务语义归企业私有工程；系统功能领域/工程知识为未来系统级 Adapter；个人习惯归 T03 Profile，需求与任务临时上下文归当前授权 Context/Binding。公共平台问题若来自私有企业，仅可通过另行获准、独立公开可复现的最小样例向公共上游提交，禁止从私有报告直接转公开 Issue。跨企业默认隔离，即使同一公共 Adapter/规则/版本。系统知识未来沿 A03 资源级授权复用，不提前构造新协议。

```mermaid
flowchart TD
 U1["开发人员 A"] --> F["本地 ED07 Feedback intake"]
 U2["测试人员 B"] --> F
 U3["Agent / Runtime"] --> F
 F --> P{"分类与授权"}
 P -->|个人偏好| L["T03 个人 Profile"]
 P -->|正常业务变化 / 技术故障| R["ED05 Runtime"]
 P -->|知识候选| M["最小化、脱敏、用户授权导出"]
 M --> E["受控企业私有工程 / 反馈入口"]
 E --> T["维护者汇总及核实"]
 T --> B["ED07 Evolution / ImpactPlan"]
 B --> V["ED04 独立验证及审核"]
 V --> D["ED06 精确新版制品"]
 D --> C["企业资产目录"]
 C --> A["A 独立升级与当前授权纠偏"]
 C --> Z["B 独立升级与当前授权纠偏"]
 A -.运行验证.-> F
 Z -.运行验证.-> F
```

每个成员保有本地完整获准 FeedbackCase（ED07 原所有者）。首代允许 Human/Runtime/Agent 生成本地反馈候选，默认不自动上传；普通成员主动确认明确目的地及最小报告后通过现有企业渠道导出，可手动导入/提交，不要求远程写入 API。反馈人有业务读取权不等于有外发/重新分发权，维护者有代码访问权不等于有私有业务样本权。必须同时满足当前来源政策、个人许可、报告目标的真实访问控制及用途/保留政策；未知或禁止时仅保留获准本地记录，提供不含敏感对象存在性的安全诊断。Agent 不可自报批准，复用 CTX。脱敏前不得将原始数据发送给无权模型或远程服务；确定性允许字段清单、结构化替换及用户预览优先，不以正则、哈希或匿名标签保证匿名。内部字段名称、地址、枚举、对象 ID、低熵哈希、报告人及数量均可能敏感。不能安全提取时用独立合成样例或授权现场核实，不强制提交。凭据、完整日志/聊天/缓存、私有原始记录、独立隐藏 oracle 不进入共享出口。

最小导出逻辑（不是第二套 FeedbackCase / 公开协议）：复用 ED07 AuthorizedFeedbackInput、FeedbackCase 与 ArtifactRef，从获准字段投影出 packageRef/digest、ruleRef/semanticRef/capabilityKey（均需允许）、问题类别、经批准的适用范围与最小可复现结构、预期/实际差异、观察时点/适用版本（仅许可粒度）、获准证据引用与限制；附可信目的地/政策版本、导出回执与 opaque reportRef。本地真实 principal/partition/subject/evidence ID、原始观察值默认不出域，确需时逐项许可；共享报告 ID 不可反查其他成员私有缓存。导出前重查权限、epoch 和目标，预览内容与确认精确绑定；发送失败保留本地状态，同目标同报告幂等重试或手动处理，权限/内容变化重新评估。导出成功不等于维护者已接收、核实或批准；回执只记录实际可证阶段。外部反馈的访问、删除及保留受企业渠道控制，不能承诺远程擦除。

#### A09 企业级汇总、冲突核实及分版本传播

获准维护者在同一治理域及实际共同可见范围内，按 ED07 去重约束建立问题关联；可用精确制品/规则/能力及非敏感问题指纹定位候选，但相同指纹不是相同语义，不以出现次数、投票、用户角色或模型置信度替代证据，不跨权限域合并私有样本，不向无权者披露其他反馈人或数量。多成员报告冲突时检查流程/项目/源部署/生效时间/语义版本/权限覆盖差异；仅对已核实适用范围修订，不强行全企业统一一条映射。普通成员仅查本人及获准共享报告状态；报告处理、企业候选批准、发布、本人安装和运行验证分别记录，禁止宣称全员已修复。

贯穿样例（公开合成，非正式盲测）：同一企业 Adapter v1，开发 A 可见项目 X，测试 B 可见项目 Y，二者均报告状态 30 映射错误。独立源语义证据表明 X 的 flow-a-v1 为等待代码审核，Y 的 flow-a-v2 为等待测试验证；二者均不是已完成。A/B 导出各自获准的脱敏结构与流程版本，不能读取对方需求。维护者按两种已核实作用域生成 v2 条件化规则，独立 oracle 覆盖 X/Y 及未知流程 Z；Z 保持 unknown，不以相似性填补。若 B 仅认为测试通知太频繁，走个人 Profile 不修改企业规则。发布前未核实的报告不触发全体隔离；确定性证据或获准审核确认错误时按 C08 对受影响实例/规则/范围设置 KnowledgeGuard，可信且实际收到的失效信息才能传播；首代可借获准资产渠道刷新已审版本/撤销或受影响版本信息，复用 ED06 信任机制，不预建推送服务。无法精确隔离则保守阻断受影响能力；未知离线风险按 ED06 有效期处理，不宣称全员即时失效。

```mermaid
sequenceDiagram
 participant A as 成员 A
 participant B as 成员 B
 participant M as 维护者 / 企业反馈工程
 participant V as 独立 Validator / Reviewer
 participant D as 可信资产渠道
 A->>M: 经批准的最小报告 X
 B->>M: 经批准的最小报告 Y
 M->>M: ED07 关联候选、核实差异与影响范围
 M->>V: 冻结候选 v2 / 独立回放
 V-->>M: 精确验证与独立批准（通过时）
 M->>D: ED06 发布及获准版本信息
 A->>D: 刷新并选择升级
 D-->>A: 精确制品及审批记录
 A->>A: 个人授权校验 / C08 纠偏 / Context 失效重取
 A-->>M: 可选获准运行验证回执
 Note over B,D: B 未升级或离线：不标记为已修复
 B->>D: 后续获准刷新与升级
 B->>B: 独立纠偏或阻断
```

企业问题状态与各实例状态分离：复用 ED07 现有生命周期/ClosureEvidence，不创造第二个全局状态机。企业侧“已发布修复”仅表示获准精确制品存在；验证关闭仍依 ED07 所定义的实际获准运行证据及约定影响范围，不能以发布或 A 的成功证明 B 已修复。B 无反馈/离线/未升级显示未知或待验证（仅对有权观察者），不要求企业收集全员运行清单。若 B 的问题复现则按 ED07 重开/补充同源证据；被撤销成员不自动读取历史报告或其他人的验证回执。回滚仍以 ED06 当前信任/权限及 C08 纠偏边界为准。发布新版不会自行推动企业需求状态，不生成伪业务变化；个人偏好、历史通知状态不随企业版本同步。公共上游修复可由企业独立审核采纳，企业特定规则和覆盖需回归，不自动向所有企业推广。未来系统 Adapter 的动态流程/任务执行经验共享另议，不在当前 T05/T06 预定自动学习机制。

独立验收候选（合成输入固定，依 #12/#13 等原许可复用）：KF-01 A/B 私有样本不同，获准报告不含对方对象、凭据、私有 ID 或未获准数量；KF-02 源 ACL 允许读取但外发禁止/目的地未知，零外发；KF-03 同指纹不同流程版本不盲合并，修订分别匹配，未知流程保持 unknown；KF-04 个体通知偏好不进入企业规则，业务变化不变知识纠偏；KF-05 未核实多数报告/模型自述不得发布或设置全局 guard，确认后按受影响范围安全隔离；KF-06 A 升级验证通过而 B 离线，企业不得宣称 B 已修复；B 重新接入检查当前信任/有效期/授权，更新后独立纠偏；KF-07 修订及反馈不产生业务完成/删除/伪事件，CTX/T03 仅获准更新；KF-08 跨企业同 digest/指纹不共享报告，公开上游路径无私有证据；KF-09 导出预览后撤权、重试或目标变化，旧授权不发送，幂等回执不重复；KF-10 不兼容/撤销版本不得回滚，新的获准验证失败重开问题而不伪造闭环。下一轮以联合 oracle、负例及任务差异分析补足 TD-06/08。

成熟产品证据（2026-12-08 公开官方文档）：[OpenTelemetry 敏感数据处理](https://opentelemetry.io/docs/security/handling-sensitive-data/) 提供属性删除/修改及脱敏处理，但不能证明自动匿名化；[GitHub 私有漏洞报告](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately) 区分公开问题和受限报告，借鉴受控反馈而非将企业数据上传公共 GitHub；[Apache Airflow Providers](https://airflow.apache.org/docs/apache-airflow-providers/index.html) 独立 provider 版本、升级/降级及兼容说明，借鉴按制品/版本演进，不将发布等同各安装已升级。无新依赖、无收费服务要求，未运行产品或真实企业验证。

A08/A09 均 Proposed；A04–A09 待明确确认。现行 FR/P2/rc.2/Atlas、T01–04 共享权威和任务授权不变；未新建 Issue。下一轮 T05-05 完成联合验收、资产收敛与 TD-01–08 审查，不提前进入 T06。

### T05-05 — 反向审查、联合验收与工程交接（Review Open，2026-12-08）

静态审查基准 [119daa7](https://github.com/LordVenatagon/dsh-worknerve/commit/119daa7d6042c1825b36fe02ade36747242d17e6)。复核 GOV-002 §8.2–8.7、文档导航、产品路线、FR、SEM、ED06/07、C06–08、T02 验收矩阵、PER/CTX、SIM03/04 runtime 源码与全部现有 Issue/开放 PR。#4/#9 已验收关闭；#10 In Progress，正式独立盲测仍开放；#11–14、#17–20、#23–26 未获本轮授权；#28/29 为研发基础设施，PR #27 未合并。main 生产候选源码仍为 SIM03/04；SIM03 workspace/scope/source 及 epoch、SIM04 受控 view/account/coverage 已有合成实现，不能视为完整本地身份绑定、目录权限、真实信任或多成员反馈实现。未运行工程、真实宿主、企业测试或独立 Agent 接手；本审查为原作者按独立接手视角进行的静态审查。

#### 1. 决策索引与安全收敛

| 决策 | 权威章节 | 当前状态 |
| --- | --- | --- |
| A01 资产空间与业务范围分离 | T05-01 | Accepted direction |
| A02 无强制中心服务 | T05-01 | Accepted direction |
| A03 未来系统 Adapter 复用共同安全语义 | T05-01 | Accepted direction |
| A04 多身份精确绑定及独立分区 | T05-02 + 本节澄清 | Proposed |
| A05 资源/操作授权、低打扰 | T05-02 + 本节澄清 | Proposed |
| A06 获准资产目录与接入 | T05-03 + 本节澄清 | 部分 Accepted：单企业、部分可用及持续使用；其余 Proposed |
| A07 角色、升级与退出 | T05-03 + 本节澄清 | Proposed |
| A08 知识归属及最小外发 | T05-04 | Proposed |
| A09 多人反馈核实、分版本传播 | T05-04 + 本节澄清 | Proposed |

反向审查把既有原则落实为下列四项可验证约束（A04–09 细化候选，不另造跨专项契约）：

1. 同一 principal、同一 sourceInstance 也可能有多个外部账号/认证绑定。C08 的授权分区所含经核实 principal/安全域/许可范围必须足以区分实际来源账号及认证绑定，不能仅以本地人 ID 或相同权限范围作为共享键。账号切换默认分区不同、基线独立；绑定版本变化只使对应栅栏失效，凭据轮换同账号的身份稳定仍遵 A04。资产渠道身份与业务源账号独立。由可信宿主绑定调用者，不能从请求自报字段推导。
2. Catalog 的可见性必须由实际渠道的权限边界或隔离的目录文件保证，不能将含无权条目的全量文件交给成员再过滤。若现有渠道无细粒度列表能力，允许分域目录或精确 locator，不增加中心服务；错误、列表计数、日志、搜索及缓存均不可旁路泄漏。
3. 不可变制品是已交付的字节，安装者可能检查其全部内容；因此制品内资产必须同属可交付保密范围。不同保密范围分包或由相应权威按需提供，不能将秘密、生产连接凭据、未经批准样本或无权系统规则打包，再声称 UI/运行时过滤可保密。未来系统 Adapter 适用同样原则但不提前建设类型或接口。
4. 正常新版可发现不等于旧版失效。可信审核确认知识错误后，按 C08 对已知受影响分区/能力/版本隔离、修订并验证；受信发布/审批撤销或过期按 ED06 停用，禁止恢复不可信版本。未知离线撤销不能实时获知；仅可在既有明确批准有限有效期及政策允许范围内使用，过期无法核实即停止。普通版本通知、知识隔离、分发/使用/源 ACL 撤销分别处理，不能将每次更新当全员强制停机或伪造业务事件。

```mermaid
flowchart TD
 subgraph Shared["企业共享资产层"]
  P["公共能力"] --> E["企业 Adapter"]
  E -.未来扩展.-> S["系统级 Adapter"]
  E --> C["获准资产目录"]
  S -.未来.-> C
 end
 subgraph Security["T05 共同安全语义（非新 IAM）"]
  I["身份映射"]
  A["资源级授权"]
  T["资产信任治理"]
 end
 C --> Security
 Security --> U1["成员 A 独立环境"]
 Security --> U2["成员 B 独立环境"]
 U1 --> R1["个人 Runtime"]
 U2 --> R2["个人 Runtime"]
 R1 --> W1["个人 Workbench / Agent"]
 R2 --> W2["个人 Workbench / Agent"]
 R1 -.获准反馈.-> F["ED07"]
 R2 -.获准反馈.-> F
 F --> E
 F -.未来复用.-> S
```

#### 2. 独立联合 oracle（公开合成设计，不是隐藏测试结果）

固定初始输入：企业 E1/E2 为不同安全域，允许相同显示名。成员 U、V、M 分别为开发、测试、获准维护者；R 为独立审核者、P 为获准发布者（不可由候选自证）。U 在 E1 的业务源 S1 有账号 u1（项目 X）、u2（项目 Y），V 的 v1 仅项目 Y；S2 GitLab、S3 Jenkins 各独立认证。E1 目录 U 可见 Req/Git/Jen，V 可见 Req/Jen；另设独立反例 V 可见 Req 但下载被拒。E2 为独立环境隔离负例（不要求同一用户并行接入/切换企业），使用相同公共依赖与相同包显示名但不同私有权威，不得跨域解析。Req v1 的错误映射将状态 30 解释为已完成；源 X=flow-a-v1 等待代码审核，Y=flow-a-v2 等待测试验证，未知流程 Z 不作猜测。v2 修订只改解释不改源状态。U/v1 版本、摘要、独立批准、时间及信任有效期由验收 fixture 固定；具体哈希以实际测试资产冻结值为准，不能由被测输出生成期望。时钟、分发 ACL、运行信任、源 ACL、账号切换、故障注入及反馈外发政策由独立 oracle 控制。公开示例可作回归，不冒充 ED04 隐藏 oracle。

| 联合用例 | 前置与执行步骤 | 独立期望 / 失败判据 | 复用及覆盖 |
| --- | --- | --- | --- |
| J01 目录与资产隔离 | U/V 分别刷新/分页；V 搜索 Git；另注入可见但下载 403、E2 同名及跨域 locator、预存缓存 | U 得 3 项，V 得 2 项；V 无 Git 名称/数量/证据泄漏；403 不安装、不回退公共或其他域；相同 digest 不绕过 ACL | AS01/02/09、ID09；PKG02/04/05 |
| J02 个人账号独立 | U/u1、U/u2、V/v1 分别认证/同步；同显示名账号；重复配置；S2 认证故障 | X/Y 可见集合严格按账号；无缓存/游标并集；重复操作不重复安装；其他来源正常；身份未知不伪造 | ID01/02/06、AS03/04；PKG04/05/07，SIM04 |
| J03 认证与交付栅栏 | u1 同账号轮换，再切 u2；在读取/提交/Agent 交付点注入撤权、旧调用者及旧 scope；重启未核实 | 稳定账号不变但旧 epoch 不生效；切换不复用旧数据；拒绝伪造 caller/迟到结果，其他授权分区不受影响 | ID03/04/05/07；PKG07/10/12、EVO10、CTX B03/05/07 |
| J04 低打扰与未来兼容 | 固定有效授权连续调用；随后扩大范围、源拒绝；未来反例系统资产与需求关联但生产权限缺失 | 正常调用无额外确认；确需扩大才确认且不能绕过源拒绝；资产获取不授予发布、生产访问或执行（未来仅语义反例） | ID08/09/10；CTX B27–29，FR08/09/10 |
| J05 版本与维护者治理 | M 生成 v2、R 独立验证、P 发布；换维护者并尝试旧主体发布；注入升级失败、旧版失信、断网至有效期结束 | 普通更新不强制全员同步；旧主体无权发布；可安全回滚才恢复；过期/撤销不得运行；正常目录失败不制造源删除 | AS05/06/08、KF10；PKG02/08–12 |
| J06 退出及恢复 | 分别注入分发撤销、使用撤销、源 ACL 撤销；U 离开 E1 时中断清理并重启；V/E2 独立引用保留 | 按实际撤权对象阻断；重启先拒绝再恢复清理；不误删其他引用；重新加入重新核实，无伪业务删除 | AS07/10、ID07；PKG12/14、EVO10 |
| J07 多成员反馈边界 | A/B 从 X/Y 提议映射问题；附秘密/私有 ID；用户预览后撤权、换目的地、重复发送；E2 同指纹及个体偏好 | 获准最小报告，无私有越权字段；禁止外发为零发送；幂等可证回执；E2 不合并，偏好留 T03；未核实候选不触发全局 guard | KF01/02/04/05/08/09；EVO01/02/04/14 |
| J08 知识修正与分版本消费 | 独立证据核实 X/Y；冻结 v2；A 安装、B 离线；随后 B 刷新、升级并注入失败/重开；另测 Z | X/Y 匹配各自规则且 not-complete，Z unknown；无伪业务完成/删除/通知；A 成功不证明 B 修复；当前授权/版本匹配，失败重开或安全阻断 | KF03/05/06/07/10；EVO03/05–13、CTX X05 |

J01–08 为组合路径，不取代 30 个 ID/AS/KF 细粒度候选与原 PKG/EVO/RT/MAP/CTX/PER 验收；交接时每个 ID 应有单独可定位断言（表内简写 ID01 等对应原 ID-01）。已覆盖 ID-01–10、AS-01–10、KF-01–10；ID-10 仅未来兼容负例，不要求实现数据库/环境/动态执行。使用现有 pnpm/Node/TS、合成 HTTP/SQLite runner、独立 fixture、受控时钟及故障注入；实际后续新增测试入口由 Codex 在获准范围实现，不虚构现成可执行命令。预期需在运行前由验收方固定；交付记录含任务、实际环境、基准/交付 SHA、fixture/oracle 摘要、命令及逐项 expected/actual/pass/fail/skip、权限/保留限制与证据位置。任何越权、旧栅栏泄漏、伪业务事实、信任绕过为失败，不以总体通过率抵消。真实渠道与 DSH、真实企业获准样本独立实证。

#### 3. 工程差异及任务依赖

```mermaid
flowchart LR
 A["#9 已验收"] --> B["#10 正式盲测/验收"]
 B --> C["#11 制品/生命周期"]
 C --> D["#12 反馈与修订"]
 D --> E["#13 授权消费"]
 E --> F["#14 可靠性"]
 C -.共同能力.-> X["T05 新增候选：资产目录与多账号协调"]
 D -.共同能力.-> Y["T05 新增候选：多人最小反馈出口"]
 X --> Z["T05 组合验收候选"]
 Y --> Z
 F --> Z
 T["#24/#26 DSH 真实调用者和消费（独立授权）"] --> Z
 P["#17–20 T03 个人感知（独立授权）"] --> Z
```

| 既有任务 | 直接复用 | 真正新增的 T05 候选差异 |
| --- | --- | --- |
| #9（已关闭）/#11 | 合成授权分区、ED06 制品、Broker、PKG | 获准资产目录/精确定位、资产连接记录与多外部账号绑定、退出协调 |
| #12 | ED07 FeedbackController、候选/审批/修订、EVO | 多成员获准报告出口、目的地绑定与汇总隔离；优先复用手动导出 |
| #13/#14 | Context/guard/可靠性 | 联合验收 J01–08，验证跨成员分版本及权限边界；不重复 Runtime |
| #17–20/#24–26 | T03 个人策略、T04 真实宿主身份及 Context | 仅依赖其各自实际获准能力及联合实证，不修改原任务范围 |
| #5 | 公共 GitHub 只读来源真实验证 | 真实企业试接入另授权；不把 public 项目作为企业私有反馈仓库 |
| #28/#29 | 项目自身研发治理与验收环境 | 非产品 T05，不合并或自动激活 |

新增差异不可假定 #11/#12 已有授权覆盖；理论确认后优先在现有任务边界内复用，若确需独立工程切片，按实际依赖登记最小新增任务或明确批准原任务补充范围，禁止复制 PKG/EVO/CTX 或擅自扩大 #11–14。当前仅任务依赖分析，不创建 Issue、不改任务状态。真实宿主不能可信识别调用者则阻断相应 Agent 路径；目录不支持细粒度列表退化为受控 locator；严格实时撤权无可信通道则该企业严格场景 blocked；无法安全外发则保留本地报告；无独立审核则不发布候选。实现形式（私有接口具体命名、目录文件格式、索引/持久化结构、签名等价机制）按现行约束与实际实证由获准工程负责，不预建通用 IAM、市场、中心服务或系统级 Adapter。适用 FR-06/07/08/09/10/11、EP-05/06/08 与原 FR/P2 不增减。

#### 4. 成果完整性及 T-DoD

本页为唯一入口：T05-01（架构/范围/A01–03）、T05-02（身份/授权/A04–05）、T05-03（目录/治理/退出/A06–07）、T05-04（多人反馈/A08–09）、T05-05（审查与组合验收）。共享规范分别引用 [T01](BUSINESS-SEMANTICS.md)、[ED06](adapter/ED-06-PACKAGE-AND-LIFECYCLE.md)、[ED07](adapter/ED-07-FEEDBACK-AND-EVOLUTION.md)、[C08](adapter/T02-INTEGRATION-CONTRACT.md)、[T02 验收矩阵](adapter/T02-ACCEPTANCE-MATRIX.md)、[T03](PERCEPTION-ARCHITECTURE.md)、[T04](BUSINESS-CONTEXT.md)、[FR](FIRST-RELEASE-GATES.md)；未来系统级 Adapter 唯一范围见 [路线](PRODUCT-ROADMAP.md)。不新增索引文件或平行协议。原 10 个 Mermaid 源完整保留，新增总体与依赖图共 12 个；图源未逐张实际渲染。原设计审查路径可通过固定 commit 追溯；所有相对文件目标在审查基准存在，提交后需再读回。部分早期工程状态为固定基准历史，不当作现状。

| T-DoD | 当前结果 | 证据及退出缺口 |
| --- | --- | --- |
| TD-01 | Pass（范围方向） | A01–03、路线、非目标与未来边界；不扩张第一代 |
| TD-02 | Open | 总体架构与 12 图已设计；A04–09 责任及治理细化待确认 |
| TD-03 | Open | AccountBinding、CatalogEntry、授权操作、ED07 投影已给候选；确认 A04–09 后才为有效契约 |
| TD-04 | Open | 加入/退出、撤权、更新、反馈与恢复行为及反例已设计，待关键决策确认 |
| TD-05 | Pass（静态设计证据） | 合成 X/Y/Z 样例、异构反例、官方机制对照（非真实产品运行） |
| TD-06 | Open | 30 局部 ID + 8 组合 J 已设计，固定输入/步骤/预期/失败判据；待用户确认与最终可定位交接，执行及独立 oracle 在工程阶段 |
| TD-07 | Open | A04–09 待明确确认；宿主/渠道/撤权/外发/审核有有界实证分支，责任见任务表 |
| TD-08 | Open | 成果索引、依赖及静态审查齐备，尚待决策确认、最终任务登记/授权边界复查、用户确认和最终基准 |

结论：无需横向扩张或新建核心模块，但用户指出文档仍偏概念、缺具体代码落地。TD-03/04/08 不仅待确认，还须补足真实模块边界、依赖注入、持久化键、调用契约、失效时序及工程切片；见下方 §5。不得提前退出或自动启动 T06/工程。

#### 5. 工程详细设计：代码结构、接口、存储及调用链（Proposed）

2026-12-08，基准 [97d2d01](https://github.com/LordVenatagon/dsh-worknerve/commit/97d2d0108ab5d1be69790af8f0925080ffe8ba0f)。用户明确指出前述理论偏概念。以下是 A04–09 的具体落地候选，不是已实现代码，不视为用户确认或现有任务授权。复核 [ED01](adapter/ED-01-SDK-AND-MODULES.md) §2–4、ED05/06/07、C08、实际 package.json（Node ^24.16.0、TS 5.9.3、pnpm 12.18.0、Ajv、node:sqlite）、tsconfig、src/sim03/runtime.ts、connector.ts 与 src/sim04/runtime.ts。实际 main 仍只有 SIM03/04 代码，现有 authorize(scope) 和 credentials(scope,reference) 由可信 fixture 配置注入，AdapterRuntime.commit 使用 BEGIN IMMEDIATE、checkpoint CAS 和提交前 access 校验；SIM04 的 View/account/coverage 与 source instance 配置为合成范围。T05 补的是这些输入的可信来源及多人配置/生命周期，不直接把 fixture 当生产 IAM。

**5.1 代码归属与依赖（建议路径，局部命名可逆）**

```text
src/application/integration-service.ts       # 用户用例编排
src/control/assets/catalog-service.ts        # 资产空间与获准目录解析
src/control/assets/catalog-provider.ts       # 受控目录渠道契约
src/control/identity/identity-binding-service.ts
src/control/authorization/authorization-service.ts
src/control/authorization/credential-broker.ts # ED01/02 所有者
src/control/lifecycle/instance-manager.ts     # ED06 所有者
src/runtime/                                # ED05 单一 Runtime
src/context/                                # T02/T04 单一授权消费
src/perception/                             # T03
src/feedback/                               # ED07 + 最小报告导出
src/infrastructure/persistence/             # SQLite repository 实现
src/infrastructure/credentials/             # 可信宿主凭据端口实现
src/infrastructure/asset-channels/          # Git/Registry 受控读取
```

以上为生产目标模块边界，不是重构现有 SIM03/04 或提前创建空目录的授权。Application 依赖 Control/Runtime/Feedback 的可信用例接口；Control 不依赖 UI；Runtime 通过 C08/ED01 契约访问授权、Registry、ReadPort、Store，不反向依赖 Application；Context 通过授权 Store/Registry 读取，不访问凭据或 checkpoint；企业 Adapter 仅依赖 SDK/Protocol，不导入 Control/Store/宿主。Infrastructure 实现可信 Port，不向插件开放 DB 或 token。权限判定集中于既有 Authorization/Broker + 实际权威，不另建 IAM 或独立中心服务。Feedback export 不成为 Runtime 采集依赖。宿主启动时由 composition root 创建单一可信控制协调器、Store、Broker、Manager、Runtime、Context，依赖注入；没有可信调用者或隔离通道则禁用对应能力。

```mermaid
flowchart TD
 H["DSH trusted host / Workbench / scoped Agent"] --> A["Application use cases"]
 A --> C["CatalogService"]
 A --> I["IdentityBindingService"]
 A --> M["ED06 InstanceManager"]
 A --> F["ED07 Feedback / Export"]
 C --> P["CatalogProvider (trusted channel)"]
 I --> B["Authorization / Credential Broker"]
 M --> B
 M --> R["ED05 Runtime"]
 R --> B
 R --> Q["ED01 controlled ReadPort"]
 Q --> S["Source authority"]
 R --> D["C08 commit coordinator / Store"]
 D --> X["Authorized Context"]
 X --> W["Perception / UI / Agent"]
 F --> B
 F --> P2["Approved local export / private channel"]
```

**5.2 最小可落地的企业资产分发（一个参考渠道，而非全面适配）**

建议第一条真实渠道优先利用企业已有 GitLab：私有项目内受控目录文件 + Generic Package Registry 的 ED06 tgz、外置 release/approval records。GitLab 原生仓库权限即文件可见边界，不能假设 repo 内文件 ACL；普通/受限成员分别获准不同项目或目录来源，某个受限目录入口本身也不可从无权清单泄漏。允许企业提供一个全员可见的共同目录及用户另行配置其获准受限目录，不能在共同目录列出无权资产名称。没有 GitLab 时允许 ED06 精确 locator/离线包；不为首代强行实现全部 registry。CatalogProvider 是可信基础设施端口而非企业运行 Adapter 的权限扩大入口。公开文档：[GitLab Repository Files API](https://docs.gitlab.com/api/repository_files/) GET raw file 支持 branch/tag/commit ref；[Generic Packages](https://docs.gitlab.com/user/packages/generic_packages/) 支持按 project/package/version/file 下载。使用实际企业支持的认证与 API 版本需另行验证，不能假定已配置 SSO/PAT/许可或自动接入真实环境。

用户首次导入的非秘密 locator（合成示例，不是实际企业 URL）：

```json
{
  "formatVersion": 1,
  "provider": "gitlab",
  "origin": "https://git.example.invalid",
  "projectId": "101",
  "ref": "main",
  "path": "worknerve/catalog.json"
}
```

origin/projectId/path/ref 由可信用户配置并验证域与证书；spaceRef、principal、credentialRef、trustPolicyRef 不由远程目录声明。批准的发布者、公钥/等价可信证据、最低安全版本从独立受信渠道配置，不能把首次读到的 catalog 当信任根。Catalog 文件只列同可见域可读的元数据；不存 token 或原始数据。示例（digest 字面仅演示格式，不对应实际可安装制品）：

```json
{
  "formatVersion": 1,
  "entries": [
    {
      "entryId": "req-adapter",
      "label": "Requirements",
      "artifact": {
        "id": "e1.requirements",
        "version": "1.2.0",
        "digest": "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
      },
      "package": {
        "projectId": "102",
        "name": "req-adapter",
        "version": "1.2.0",
        "file": "adapter.tgz",
        "releaseFile": "release-record.json"
      }
    }
  ]
}
```

目录可选模板、审批、签名 locator 沿 ED06 外置记录，不复制 ReleaseRecord；trusted channel 根据精确 locator 获取所需全部验证资料，缺任一项拒绝。GitLab Provider 在受控 transport 中解析 ref 对应 commit，读取固定 commit 的精确路径；响应 schema Ajv strict、拒绝未知 major/重复 key/超限/重复 entry、相同 id+version 不同 digest，记录 revision/asOf。构造下载路径用受控 origin、批准 project 与编码后的各段，校验不含路径穿越/任意 URL；默认不跨 origin redirect 或转发认证，确需对象存储由受审等价路径另验。目录文件与包下载分别验证实际访问许可；下载前不执行 JS，不运行 npm install；ED06 Manager 验证字节、信任、审批、兼容和依赖后 staging/注册。Catalog branch 可更新只是发现机制，不赋予制品信任；历史 revision 不覆盖已知撤销/安全最低版本，用户显式选择精确版本，普通新版本不强制升级。

```ts
// 复用 C08 Result、ArtifactRef；各类型均可信内部，不是 rc.2 wire。
interface CatalogProvider {
  readIndex(connection: VerifiedAssetConnection,
    signal: AbortSignal): Promise<Result<ScopedCatalog>>;
  fetchExact(connection: VerifiedAssetConnection,
    locator: ApprovedPackageLocator, target: ArtifactRef,
    signal: AbortSignal): Promise<Result<StagedArtifact>>;
}
interface CatalogService {
  refresh(caller: TrustedCaller, spaceRef: string,
    signal: AbortSignal): Promise<Result<CatalogView>>;
  resolve(caller: TrustedCaller, spaceRef: string,
    entryRef: string, target: ArtifactRef): Promise<Result<InstallCandidateRef>>;
}
```

VerifiedAssetConnection 从本地记录、可信调用者及实际资产账号重建；不是请求可提交的对象。ScopedCatalog 包含 sourceRevision、entries、observedAt；CatalogView 只公开获准元数据和当前状态，不公开凭据/私有 locator。InstallCandidateRef 为可信 Manager 生成的短时、当前 caller/connection/version/target 绑定引用；resolve 不接受自由 URL，不代表安装批准。fetchExact 流式暂存并限制字节，实际下载 403/404 统一安全不可用；身份失效/撤权后不返回旧缓存，普通短暂不可用仅在现行批准策略允许时显示明确陈旧的获准数据且不能据此新下载/激活。最小接入顺序：registerSpace → refresh → resolve → 用户显式选择/确认 → ED06 inspect/install → connectSource → configure → enable。部分失败保留已安全安装的未启用制品，成功的其他实例不回滚。

**5.3 身份与授权如何进入 Runtime**

本地身份优先复用可信宿主；若宿主没有可验证多人身份，第一代只允许单本地 OS 用户/获准宿主 profile 的独立实例，不声称能够隔离共享同一 OS 账号或直接访问 DB/进程的人；无可信 profile/Agent caller 时拒绝该 Agent 路径。真实身份验证使用批准的当前账号操作（如 GitLab /user 或业务平台 equivalent），由 Broker 绑定实际 credential 与 authority/sourceInstance，不信任目录、Adapter、用户输入声称的账号 ID。没有可核实身份的源仅在 SEM/ED02 允许的明确安全降级范围使用，不建立假身份。秘密使用真实宿主安全凭据能力或经验证 OS 凭据库；不承诺未验证 DSH API，也不以 JSON/SQLite 明文或自制加密替代。合成测试使用独立内存 CredentialProvider。

```ts
interface IdentityBindingService {
  verify(caller: TrustedCaller, request: ConnectSourceRequest,
    signal: AbortSignal): Promise<Result<AccountBinding>>;
  revoke(caller: TrustedCaller, bindingRef: string,
    expectedVersion: string): Promise<Result<void>>;
}
// ConnectSourceRequest: instanceRef + approved source config ref + credential slot;
// 不接收用户自报 principal/subject/epoch；真实 credential 由 Broker 取得。
interface AuthorizationService {
  prepare(caller: TrustedCaller, request: ScopedOperation):
    Result<AuthorizedExecution>;
  current(fence: ExecutionFence): boolean;
  invalidate(target: RevocationTarget, reason: string): Promise<Result<void>>;
}
type ExecutionFence = Readonly<{
  partition: string; accessEpoch: string;
  instanceId: string; generation: string;
}>;
```

TrustedCaller 是宿主可信入口构造的内存上下文/内部引用，含实际本地主体、workspace、securityDomain、可证 Agent caller 及 CTX scope（适用时）；TS readonly/type brand 本身不是安全隔离，跨进程须可信 IPC/认证，外部 payload 禁止自定。ScopedOperation 精确目标、operationKey、用途、必要目的地与批准 scope；不接受插件自报权限。AuthorizedExecution 由 C08 TrustedExecution 及已验证目标、许可、ReadPort 计划构成；仅可信 Runtime/Context 持有，非可向 Agent 转发的 token。prepare 检查 caller、当前 binding、资产运行许可/实例状态、已批准能力、实际 scope、适用消费/目的地策略，随后 ReadPort 按 ED02 操作和源自身 ACL 验证实际读取；不以本地 role 表代替来源真实授权，不以一次 allow 承诺未来响应。

分区键采用可信控制记录分配不透明 partitionId，唯一元组至少 workspace、principal、securityDomain、sourceInstanceId、已核实 authority+subject（通过精确 accountBindingId）、许可范围键；ReadUnitKey 再包含实例、stream/capability、scope、cursorContractVersion。bindingId 绑定该具体账号认证关系，轮换凭据保持同账号时不改 bindingId，但更新绑定版本和 accessEpoch；新账号即新 binding/partition。当前 SIM03 可在获准验证切片用 partitionId 映射其 scope 参数，authorize 从可信记录生成 Access，credentials 从 partition 对应绑定解析指定 slot；严禁将裸 scope 当外部身份凭证。生产 Broker/ReadPort 不向企业插件返回 token，现有 SIM03 返回 token 的 fixture 签名不直接推广为 SDK。旧 checkpoint 只有证明 workspace/账号/范围/实例与 C08 兼容才可迁移，否则新基线；保留原 SIM03/04 回归及 rc.2。

**5.4 私有持久化与事务**

建议现有 node:sqlite + 单可信写入协调器，首代不需要 ORM/Redis/中心 DB。按实际本地安全边界隔离目录/文件 ACL；SQLite 的行键不是抵御拥有文件访问权的用户的安全机制。生产数据不复用 SIM03/04 表名作隐式迁移。以下表是逻辑行结构及必须键约束，物理命名和等价 schema 由 Codex 决定；复用 ED06 instance/journal/installation、C08 Store/fences、ED07 FeedbackCase，不重复建表：

| 持久记录 | 主键及关键字段/唯一约束 | 所有者 |
| --- | --- | --- |
| asset_space_connection | connectionId; workspace/principal/domain/authority/spaceRef/assetAccountBindingRef 唯一配置键；approved channel ref、trustPolicyRef、state、version | Catalog |
| account_binding | bindingId; workspace/principal/domain/authority/sourceInstance/subject/认证配置引用；credentialRef、evidenceRef、state、version；同配置同账号幂等，异账号隔离 | Identity/Broker |
| auth_partition | partitionId; workspace/principal/domain/sourceInstance/accountBindingId/scopeKey 唯一；epoch、state、policyVersion | C08 Authorization |
| catalog_cache | connectionId + directoryRevision + entryRef；asOf、policy version、schema/authorized metadata；查询必须带当前 connection/fence | Catalog |
| adapter_instance（复用） | instanceId; workspace/principal/connectionId(可无)、installationId、sourceInstanceId、accountBindingId/partitionRef、configVersion、generation、state | ED06 |
| lifecycle_journal（复用） | operationId; target、expected version、stage、receipt；唯一幂等请求 ID，记录 pending cleanup | ED06 |
| feedback_export_receipt | reportRef + approved destinationRef + requestId；exact payload digest、policyVersion、state、receiptRef，不存秘密 | ED07 出口 |

非秘密配置/连接描述也按保密域存储。凭据库仅用 opaque reference；SQLite 不含 token、cookie、数据库密码、完整 Agent 聊天；不可把一人的 credentialRef 提供给其他 principal。所有读写使用参数化 SQL，复合键/外键防跨域误关联，写入验证同 principal/workspace/domain；不存在与无权的外部返回统一。以 PRAGMA foreign_keys=ON、WAL 等现有方式实证并发；不以 WAL 代替权限同步。schema 私有 formatVersion/migrations，未知版本 fail closed，不修改 rc.2。

```ts
// 可信协调器内行为示例（非可直接编译的生产代码）。
function commitAuthorized(proposal: CommitProposal): CommitReceipt {
  return coordinator.transaction(() => {
    const fence = proposal.execution;
    authorization.assertCurrent(fence);
    registry.assertGeneration(fence);
    knowledgeGuard.assertAllowed(proposal);
    store.assertBaseRevision(proposal);
    const receipt = store.commitFactsAndCheckpoint(proposal);
    authorization.assertCurrent(fence);
    return receipt; // transaction commits atomically
  });
}
```

关键是线性化而非简单多调用一次检查：首代同可信写入协调器串行化最终授权核验+提交、撤权栅栏和最终本地交付边界，事务内无网络/await；远程 IO 与映射在事务外，结果携带旧 fence。收到可信撤权先同步标记受影响 fence 不可用/阻断调度和交付，再持久化并发出取消；若持久化失败保持 fail closed，重启按当前信任/身份重验才恢复。已开始的原子提交若线性化在撤权之前合法，但撤权后任何读/派生/交付不得再使用；若撤权先线性化则旧提交拒绝。跨进程/多写者只有实际证明同一栅栏协调后才允许，不用进程内 Map 或 CAS 假装全局一致性。模型网络/外部传输已经合法发出的字节不可撤回；最后受控发送检查后若外部权威尚未通知撤权，承认检测窗口。真实源 401/403、身份变化按 ED05 契约核实受影响范围，不把普通断网/限流当撤权。

```mermaid
sequenceDiagram
 participant H as Host / Application
 participant B as Broker / Authorization
 participant R as Runtime
 participant S as Source
 participant C as Commit / Context Coordinator
 H->>B: connect and verify precise account
 B->>S: approved current identity operation
 S-->>B: stable subject + evidence
 B->>C: durable binding / partition / epoch
 H->>R: sync authorized instance
 R->>B: prepare exact operation / fence
 R->>S: controlled ReadPort, actual source ACL
 Note over B,C: Known revoke may arrive while network in flight
 B->>C: invalidate affected fence / block / cancel
 S-->>R: late result
 R->>C: commit with captured fence
 C-->>R: stale-fence; no fact/checkpoint/output
```

**5.5 成员加入、退出和恢复的真实调用路径**

Application.connectEnterprise(locator) 建立仅资产渠道连接；refresh 不隐式认证业务源。installSelected(entry, exact artifact) 由用户选择 → resolve → ED06 inspect/install，得到 installationRef；configureSource(instance/config/credential slot) → Identity.verify → Manager.configure → 启用前复核 trust/当前 binding/能力 → Manager.enable → Runtime baseline。允许单包直接导入、无目录模式。退出使用 ED06 journal 而非全局成员删除：leaveSpace(connectionId, expectedVersion, requestId) 先校验 caller，写 leaving/revoked 控制栅栏，暂停目录读取及关联实例（仅该 connection 所属），取消在途，失效 epoch/generation 与 Context，再清理引用、缓存及允许清理的凭据；共享合法引用不删除；最终 disconnected receipt。中断重启先拒绝 leaving 状态，再幂等继续清理；相同请求 ID 重试不得重新授权或重复删别人的资源。远端仅分发撤销不等于运行许可撤销；已知信任/使用撤销才停用；源 ACL 撤销只阻断受影响分区。重入必须重新核实，不从旧 journal 恢复许可。

**5.6 反馈实际落地（首代不新建服务，不自动提交 Issue）**

复用 ED07 FeedbackController.submit/triage/planImpact 等。T05 只新增本地导出 service：prepareExport(caseRef, destinationRef) 按当前 caller 获取获准 FeedbackCase，确定性允许列表生成最小结构、脱敏，返回 previewRef + payload digest + policy version；用户确认精确预览与目的地，confirmExport(previewRef, trustedConfirmationRef) 重验源政策/当前 fence/目的地/摘要；首代默认保存获准本地 JSON 报告（在受控本地路径，不能任意写共享盘）或由用户在现有企业私有工程手动提交。若没有可证目标/外发许可，不产生可转移文件，仅本地保留；不承诺控制用户之后手动复制行为。手动提交只可标 exported/用户报告 submitted，只有可信渠道实际接收证据才标 received；不要求 GitLab 写 API 或自动外发。可选后续受控远端发送必须另验证渠道及授权；网络发送结果未知不得盲重试造成重复，按渠道实际 idempotency/receipt 或用户核实。企业维护者在已获准私有 Git/Issue 中按 package digest/rule/flow version 与非敏感问题指纹关联，核实后调用现有 ED07 Evolution、ED04 独立验证、ED06 发布；成员刷新目录、显式升级、C08 各自纠偏。报告不是新的事实来源，也不是跨用户可查缓存索引。

合成报告示例（字段需授权，非 rc.2 wire）：
```json
{
  "reportRef": "report-71",
  "package": "e1.requirements@1.2.0",
  "rule": "status-mapping",
  "flow": "flow-a-v1",
  "observed": { "status": 30 },
  "expectedMeaning": "waiting-code-review",
  "sampleKind": "synthetic",
  "limitations": "no original business record"
}
```

实际报告须附精确 ArtifactRef/digest、批准范围与证据限制（此例省略摘要仅展示业务字段）。不含原需求 ID、人员、地址、token、对话，内部枚举若敏感同样不导出。共享报告只能在企业已获准共同可见范围关联；维护者不得反查私有 Case。修订与发布状态复用 ED07，A 更新不代表 B 更新。

**5.7 工程切片与具体验证**

- 第一切片：在独立授权后复用 #11 ED06 Manager，先以受控目录 fixture + 精确 locator 实现 Catalog 读取及 A/B 权限，真实 GitLab provider 在已获准真实版本可用时验证；不得把新增目录范围默认纳入 #11 原授权。J01/AS01/02/09；用记录的 HTTP 路径、请求主体、响应/可见项数、下载拒绝、无跨域请求和无旧缓存泄漏验收。
- 第二切片：在相同可信控制平面接入 identity/authorization 与 ED06 实例管理；用现有 SIM04 作为已验收基础回归（不是重写）。J02/03/04/06、ID/AS 对应细粒度断言；分别用两个 OS/profile 隔离环境与同一 principal 两账号测试，固定账号/项目矩阵，观察提交前后 checkpoint、epoch、generation、取消、SQLite 行/引用及 Context 输出。注入 delayed response 和退出崩溃，预期旧数据/授权不复活，其他实例不变。
- 第三切片：依 #12 FeedbackController，补最小报告出口与多成员修订组合，J07/08；固定允许字段、目的地政策、预览 digest、X/Y/Z 流程，禁止内容逐项断言，验证 A 成功 B 未升级时未知，不发生伪业务事件。依 #13/#14、T03/T04 独立获准能力完成联合验收。#10 正式独立盲测仍是前置；不创建任务、派发或开工。
- 实际测试仍使用当前 pnpm/Node test/SQLite/HTTP 栈；新增测试入口在工程授权后配置，现有 pnpm test 只匹配 sim03/sim04，不声称已经包含 T05。现有命令 pnpm typecheck、pnpm test 保留；新增 suite 必须被真实脚本覆盖并交付独立 oracle/fixture、实际命令、SHA、通过/失败/跳过、故障注入前后证据。公开示例不是隐藏盲测。未运行代码、编译或真实企业/宿主测试。物理命名、精确凭据库 API、实际 GitLab 版本、签名等价机制、IPC 和部署隔离仍待验证；如果不能证明可信 caller、来源账号、真实隔离或独立审核，对应能力保持 blocked，不以候选代码替代真实验收。

以上为 T05 详细设计补充的首个完整落地路径，含参考渠道选型、现有代码接缝、接口、存储和行为，尚待用户逐项审查。TD-03/04/08 仍 Open，不以目录/伪代码数量宣布达标；下一步深入评审本地安装及资产分发的实际配置体验、权限/凭据技术路线与测试证据，收敛剩余阻塞，不重新扩展系统级 Adapter 或改 FR/P2/rc.2/Atlas。
