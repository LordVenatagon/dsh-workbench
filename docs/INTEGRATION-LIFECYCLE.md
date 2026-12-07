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

**身份与权限待下一轮细化：** 资产获取/发布权由资产来源验证，源业务访问由源系统验证，本地消费和 Agent 外发由可信宿主及既有 Context 验证；不得互相替代。业务身份映射优先源稳定账号 ID；OIDC 使用经验证 issuer+subject 且注意 pairwise subject 不可跨 client 任意合并。资产维护者不获得其他成员业务权限，Agent 不继承团队或维护者身份。保持 C08 authorizationPartition/accessEpoch/generation 的权威，不创造第二套授权栅栏。

**公开产品对照（2026-12-07，官方文档，非运行实证）：** [GitLab Package Registry](https://docs.gitlab.com/user/packages/package_registry/) 及 [npm registry](https://docs.gitlab.com/user/packages/npm_registry/) 支持项目/组分发及不同 token，不能将 registry token 当业务凭据；[GitHub Packages 权限](https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages) 存在独立权限或继承仓库权限两类，不能假定统一 ACL；[OpenProject Memberships](https://www.openproject.org/docs/system-admin-guide/users-permissions/memberships/) 以用户/组、项目和角色表达成员关系，不能将角色跨项目无条件继承；[OIDC Core](https://openid.net/specs/openid-connect-core-1_0.html) 的 iss/sub 稳定身份及 pairwise 反例。不依赖这些产品作为必须组件或要求付费服务，真实企业权限和可用渠道待授权实证。

**初步独立预期：** A/B 安装同一 digest，但 A 仅能看到项目 A/B，B 仅能看到项目 B/C；二者同一业务对象身份可稳定引用但数据与投影不合并；A 更新偏好、撤权或退出资产空间不自动改变 B 的运行状态；B 无权维护制品仍可在获准条件下安装；无权项目的存在、数量、证据不得通过资产目录或反馈泄露。资产获取失败不等于源业务删除，源撤权不等于删除制品；同名人员、同名企业或同名项目不能自动绑定。用 #11 PKG、#12 EVO、#13 Context、#14 可靠性及已验收 SIM04 能力组合验证，不复制任务；具体新增缺口待收敛并独立授权。

**推进路线（非工程任务拆分）：** T05-01 架构与范围确认 → T05-02 资产空间、身份映射与授权边界 → T05-03 多成员入职/离职、分发治理与生命周期/失败恢复 → T05-04 多成员反馈与企业知识隔离（复用 ED07）→ T05-05 贯穿样例、组合验收及 TD-01–08 最终审查。当前 TD-01/02/07 架构方向已确认，完整退出证据未通过；TD-03–06/08 开放，不宣称 Theory Complete。
