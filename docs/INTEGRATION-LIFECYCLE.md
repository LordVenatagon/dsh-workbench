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

[ED-06 企业制品与生命周期](adapter/ED-06-PACKAGE-AND-LIFECYCLE.md) 已给出 npm 风格不可变已编译制品、外置可信发布/审批记录、个人实例配置、兼容预检、执行隔离和升级/恢复事务的候选契约及 PKG-01–14；最终格式、签名/信任与宿主能力须实证并确认。不得据候选设计自动激活工程任务。性能沿 ED05A 基础可用优先。

## T05 — 团队、企业资产共享、身份与授权专项

状态：Exploring / 启动（2026-12-07）。依据用户确认 T04 整理后进入下一阶段及 GOV-002 专项顺序。输入基准 [3ce7cac](https://github.com/LordVenatagon/dsh-worknerve/commit/3ce7cac3f2847b8ad02d60b158773e4326c4cd4e)，本节为 T05 单一入口，不建立平行文档。首轮目标 TD-01/02/07：审查并收敛同一企业多人复用 Adapter 资产、独立身份/凭据/权限和个人观察的最小闭环，以及团队能力与后续协作边界；不把探索当确认。

复用：本页既有接入流程、[T02 ED06](adapter/ED-06-PACKAGE-AND-LIFECYCLE.md) 制品与信任、[ED07](adapter/ED-07-FEEDBACK-AND-EVOLUTION.md) 反馈、[C08](adapter/T02-INTEGRATION-CONTRACT.md) 授权与纠偏栅栏、[SEM-007A](BUSINESS-SEMANTICS.md) 个人采集和权限、[T03](PERCEPTION-ARCHITECTURE.md) 个人策略、[T04](BUSINESS-CONTEXT.md) 独立会话与授权消费。按 [产品路线](PRODUCT-ROADMAP.md) 第一代允许企业制品多人独立安装/认证，不要求团队共享观察、中心化组织管理、企业写入、团队 Agent 调度或新权限系统；团队共享资产与共享业务数据严格区分，不改变源 ACL。团队范围及后续能力须另行明确确认。先查现有资产及实际代码/Issue，复用已有工程，按 TD-01–08 逐项推进；#23–26 保持 Proposed，#28/#29 为研发基础设施而非产品 T05，不重复建设。当前仅启动与阅读入口，无新增工程任务、协议或发布门槛，实际企业接入另授权。

### T05-01 — 资产协作平面与业务范围（Accepted direction，2026-12-07）

审查基准 [09a07b7](https://github.com/LordVenatagon/dsh-worknerve/commit/09a07b7b88074a5bc161b5d22f114057e0dc7b9b)，2026-12-07。TD-01/02/07 首轮架构方向；用户回复“整体思路没有问题”，确认 A01/A02 总体方向。详细契约及独立验收仍待细化；非工程授权。已核查 GOV-001/002 §8.7、导航、路线、FR、SEM-007A、ED06/07、C08、PER、CTX、SIM03/04 代码及 #4/#9/#10–14/#23–29 和开放 PR。#4/#9 已验收关闭；#10 Blocked（独立 oracle/runner/控制面，草稿 PR #21）；#11–14 未自动授权，#23–26 Proposed，#28/29 独立研发基础设施，PR #27 未合并。SIM03/04 已有合成授权分区、epoch、个人采集/感知 Snapshot、SQLite 及重启复验；未见生产企业身份、制品分发或跨成员反馈实现；未重新运行测试。保留现有 FR/P2/rc.2/Atlas 与实际任务授权。

**决策 A01（Accepted direction）：** 首代采用轻量 Asset Space（资产空间：可信企业私有制品来源、治理域、获准共享配置引用）与 Business Scope（原平台项目/系统/成员/角色及业务对象的获准关系）分离。前者是本地逻辑配置，不是新增业务实体或中央成员目录；后者复用 SEM-007A 与源 ACL，不维护平行组织树。允许个人不加入资产空间、加入多个独立资产空间；资产空间不构成新的需求层级，既不等于 workspace/authorizationPartition，也不自动授予业务权限。组织名称、邮箱、相同 Adapter 或团队名称不能证明同一身份/企业/来源。跨企业私有资产默认隔离。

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

**首代范围方向：** 企业私有制品共享、可信来源配置、个人独立实例与身份、多个资产空间隔离、获准最小反馈汇总；仅补足 ED06/07 的多人衔接。非目标：组织管理/SSO 服务、共享业务视图、团队 Agent 调度、中央事实库、统一企业业务权限系统、强制集中控制面。团队 UI、自动灰度发布、跨企业知识交换后置。该建议不新增 FR。

**未来扩展边界：** 用户同时明确系统级 Adapter 远期方向，权威范围见 [产品路线 · 系统级 Adapter](PRODUCT-ROADMAP.md#系统级-adapter后续任务工作台专项)。T05 只确保资产空间、来源/版本与授权边界不绑定需求或单一平台 Adapter 类型；不预建系统资产模型、动态流程、任务划分或执行接口。系统级资产复用不构成业务权限继承，不改变首代范围。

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
