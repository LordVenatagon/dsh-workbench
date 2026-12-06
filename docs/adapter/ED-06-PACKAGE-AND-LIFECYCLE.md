# ED-06 — 企业 Adapter 制品、安装与生命周期详细设计

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Proposed，2026-12-06；以 [GOV-002](../DEVELOPMENT-GOVERNANCE.md) blob 3303b7003af350fcc8a65413cec8d93f43a7be38、[ADP-006](../ADAPTER-ARCHITECTURE.md)、[INTEGRATION-LIFECYCLE](../INTEGRATION-LIFECYCLE.md) blob 47d87030de81a8a24bf9f6b120bf7db103fcf、[ED01](ED-01-SDK-AND-MODULES.md)、[ED03B TS ADR](ED-03B-MAPPING-ENGINE-ADR.md)、[ED04](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) blob 6a1d24fe0b4b35757fca48244fdc1531a13219f3、[ED05/05A](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) blob 95293113569d8382ab45c85debdb19c30dfa9214 为基准。ED05A 已确认性能后置；ED05 其他契约作为工作候选，不将用户继续讨论视为全部冻结。推进 TD02–08；主任务 #11 SIM06，依赖 #10/#9 已验收，衔接 #12/#13/#14。#4 既有授权不变，T03 暂停。

## 1. 产品范围与技术选择

少数企业维护者生成并验证企业独立 Adapter 工程，普通员工安装同一制品并配置个人连接即可运行；不需要每人运行 Inspector/Builder。公共工程不依赖企业私有代码。第一代支持显式指定版本安装、更新检查、启用、停用、升级、恢复、卸载；不建设市场、中心服务、自动更新/灰度编排、企业身份管理或新管理 UI。可用宿主/CLI/配置完成流程。性能以基础可用、资源有界为准。

优先提案：TypeScript/npm 工程，发布已编译 JS 及必要资产的不可变 npm 风格 tgz；选择 pnpm 或已有工程锁定工具构建。分发载体是同一精确运行制品，可由企业现有私有 registry、制品库、受控 Git release 或离线文件提供；分发不是执行 npm install 任意包，更不直接安装 Git HEAD。公共 SDK/Connector 可作为宿主已验证精确依赖或随制品携带已审生产依赖闭包，不重新分发公共 Runtime。第一代优先纯 JS/TS、静态依赖、无原生扩展及用户侧构建。若有 bundling，验证 bundling 后实际字节及许可证；若采用 pnpm deploy/本地依赖库，验证完整依赖闭包、平台兼容、无外部链接与离线可移植性。安装时不得从互联网动态解析缺失依赖、运行 npm lifecycle scripts、构建插件或包内安装脚本；缺闭包则明确失败。最终容器扩展名、打包工具、精确 Node/SDK ABI 在 #11 实际栈验证，不强制重写 SIM03，若不能满足此路线需 ADR。

公开对照（2026-12-06）：[pnpm deploy](https://pnpm.io/cli/deploy) 支持可移植生产依赖，[pnpm install](https://pnpm.io/cli/install) 支持锁文件、离线及脚本控制；单 tgz 不保证依赖闭包或离线。[npm registry signatures](https://docs.npmjs.com/about-registry-signatures/) 绑定包版本/完整性，[npm provenance](https://docs.npmjs.com/generating-provenance-statements/) 关联构建来源，但不保证代码无恶意，私有 registry 也未必支持。[VS Code VSIX](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace) 支持手动制品安装/指定版本；借鉴分发体验而非照搬权限模型。[Node permission model](https://nodejs.org/api/permissions.html) 官方明确不是恶意代码沙箱，不能单凭 --permission、worker 或子进程声称安全。仅使用免费开源可审计工具，实际依赖/宿主与 SIM03 交付未核实；未进行打包、签名、安装、迁移或真实权限隔离测试。

## 2. 生命周期分层及资产所有权

```mermaid
flowchart TB
 PUB["公共 SDK / Protocol / Connector<br/>批准精确版本"] --> DEV["企业独立私有工程<br/>Inspector / Builder / TS Rules / Profile / Descriptor"]
 DEV --> BUILD["隔离构建 · 锁定生产依赖"]
 BUILD --> VAL["独立 Validator · ED04"]
 VAL --> REL["获准发布记录<br/>制品 digest · 能力 · 签名/信任"]
 BUILD --> PKG["不可变运行制品"]
 PKG --> CHANNEL["已有企业 registry / 制品库 / 离线"]
 REL --> CHANNEL
 CHANNEL --> INSTALL["本地 Installer / Trust Registry<br/>检查、暂存、注册"]
 INSTALL --> SHARED["本地已验证版本目录"]
 SHARED --> A["用户 A 实例"]
 SHARED --> B["用户 B 实例"]
 A --> CA["个人配置 / Broker / 授权与状态 A"]
 B --> CB["个人配置 / Broker / 授权与状态 B"]
 CA --> RA["Runtime A / Context A"]
 CB --> RB["Runtime B / Context B"]
 RA -.->|"获准脱敏反馈"| DEV
 RB -.->|"获准脱敏反馈"| DEV
```

| 资产 | 所有权及存储 |
| --- | --- |
| 企业开发工程 | 企业维护者；源码、开发证据、Skill、测试、构建、审批记录；隐私样本不默认分发 |
| 不可变运行制品 | 安装目录，按 packageId/version/digest 隔离，只读；可共享字节，不能共享用户执行状态 |
| 可信发布与审批记录 | 信任注册表/受控企业渠道，独立于制品，可信 reviewer/publisher；候选不能写 |
| 安装记录 | 本地安装管理器；安装版本、验证状态、可用恢复版本；不等同运行许可 |
| 个人实例配置 | workspace/principal 隔离；来源、非秘密配置、credentialRef、关注、启用能力 |
| 授权与秘密 | Broker/宿主凭据库；不写制品、配置普通字段、日志、构建环境 |
| Runtime 状态及事实 | ED05 Store 分区；checkpoint、缓存、证据/lineage、稳定引用、epoch/generation |
| 生命周期 journal | 可信安装协调器持久化操作和阶段/提交凭证；无秘密、无业务历史快照回写权 |

## 3. 制品契约（私有 package format v0.1 候选，Core rc.2 不变）

逻辑布局，最终工程目录可适配：
```text
adapter-1.2.0.tgz
  package/
    manifest.json             # rc.2 Manifest，严格 schema
    adapter-package.json      # ED06 私有分发契约，不塞入 rc.2
    package.json              # 编译后入口及运行依赖信息
    dist/adapter.js           # 获准 entrypoint
    dist/rules/               # 已编译 TS Rules + static metadata
    profiles/                 # 获准 API Profile
    semantics/                # 获准 Descriptor/Registry definitions
    config.schema.json        # 非秘密配置及 credential slot 描述
    dependency-lock.json      # 精确运行依赖闭包及 digest
    migrations/               # 必要、已审的版本迁移
    LICENSE / NOTICE
    release-notes.md
external:
  release-record.json         # 精确 tgz digest、报告及审批引用
  release-record.sig          # 受信任发布/审批凭证或等价认证机制
  approval-record.json        # ED04 可信审批记录（或独立可信引用可离线核验）
```

开发源码、独立报告详细样本、认知 Skill 可按企业授权另发；运行仅携带必要已批准内容。不得含 token/cookie/password、用户配置、缓存、真实原始记录、隐藏 oracle、任意未批准安装脚本。精确构建制品由 ED04 测试；不能测试 dist A 后重新打包未经核验的 B。离线分发须同时提供可本地核验的审批及信任证据，不依赖在线引用解析。外置 release record 防自引用 digest；制品内部静态文件清单不得自称信任。

```ts
interface PackageDescriptor {
  formatVersion: "0.1";
  packageId: string; version: string;
  manifestPath: string; entrypoint: string;
  compatibility: {
    protocolVersion: "1.0.0-rc.2";
    sdkAbi: string; runtimeRange: string;
    testedCombinationsRef: string;
    targets: string[];
  };
  dependencies: readonly PinnedDependency[];
  profiles: readonly ArtifactRef[];
  semanticAssets: readonly ArtifactRef[];
  ruleBundles: readonly ArtifactRef[];
  configSchemaPath: string;
  permissionRequest: PermissionRequest;
  migrations: readonly MigrationDeclaration[];
}
interface ReleaseRecord {
  packageId: string; version: string;
  artifactDigest: string; artifactBytes: number;
  buildEvidenceRef: string; validationReportDigest: string;
  approvalRef: string; approvedCapabilities: string[];
  publisherKeyId: string; trustPolicyVersion: string;
  issuedAt: string; validUntil: string;
}
```

ArtifactRef 复用 ED04 id/version/digest。PinnedDependency = id/version/digest + kind(host/bundled) + licenseRef；所有实际运行依赖包括传递依赖必须固定，锁文件或精确闭包清单与最终 JS 绑定。PermissionRequest 仅声明 capabilityKeys、approved operation refs、source binding/config slots、auth modes、required isolation class、必要数据范围；不含自由 URL/系统权限通配。MigrationDeclaration = fromStateVersion/toStateVersion、strategy(keep/transform/rebaseline)、artifactRef（transform 时）、requiredInputs、compatibility/reversibility、lossDescription；不允许任意 SQL/外部 IO 作为默认迁移方式。具体格式后续工程在保持语义下可细化。manifest.id/version/protocolVersion/dependencies/capabilityKeys 与 descriptor/lock/approval 一致；未知 major format 拒绝，不自动忽略安全字段。

信任提案：优先复用企业已有经验证的发布签名/审批机制；离线最小实现可用 Node crypto Ed25519 detached signature，对 release-record 精确 UTF-8 字节签名，严格 schema/拒绝重复 JSON 键，digest 用 SHA-256（字节摘要，非发布者认证）。可信公钥/发布者及命名空间、审批人权限、政策、撤销/有效期从受信任独立渠道预置，不接受 tgz 自带公钥即信任；签名者必须为授权发布者，审批记录必须是 ED04 已验证精确摘要及能力的可信记录，发布签名不替代独立审批。若企业使用已有等价认证渠道，须验证同等身份、完整性、精确审批、撤销及降级防护；离线不能依赖 registry 在线响应。过期或已知撤销停止受影响激活/运行；离线只在批准的有限信任有效期/已知撤销状态内运行，到期无法刷新则停用，不声称可实时发现离线撤销。记录已接受版本及安全最低允许版本；人工回滚也不得越过信任/安全最低版本，禁止同 ID/version 不同 digest。拒绝不支持的算法/信任来源、缺失记录及篡改。具体有效期由企业政策批准，不写死；无需 TUF/Sigstore 平台。

安装前无代码执行：下载/导入到隔离 staging，限制包及解压大小、条目数，拒绝路径穿越、绝对路径、符号链接/硬链接及特殊文件（如依赖需要链接则构建阶段物化），拒绝未列文件或文件摘要不匹配；验证外部记录、digest、发布者/审批、兼容和依赖；只读注册，不能 import JS 获取未信任 metadata。包损坏/未知信任失败不影响旧活动版本。校验后到实际加载间保护不可变目录并校验 digest 或等价防 TOCTOU。

## 4. 本地管理与个人实例契约

```ts
interface AdapterInstance {
  instanceId: string; installationId: string;
  workspaceId: string; sourceInstanceId: string;
  packageRef: ArtifactRef; configVersion: string;
  nonSecretConfig: Readonly<Record<string, unknown>>;
  credentialRefs: Readonly<Record<string, string>>;
  selectedCapabilities: string[];
  scopePreferencesRef: string;
  stateVersion: string; generation: string;
}
interface AdapterManager {
  inspect(locatorRef: string): Promise<Result<InstallPlan>>;
  install(planRef: string): Promise<Result<InstallationRef>>;
  configure(instanceId: string, config: InstanceConfig): Promise<Result<InstanceRef>>;
  enable(instanceId: string): Promise<Result<LifecycleReceipt>>;
  planUpgrade(instanceId: string, target: ArtifactRef): Promise<Result<UpgradePlan>>;
  applyUpgrade(planRef: string, approvalRef: string): Promise<Result<LifecycleReceipt>>;
  disable(instanceId: string): Promise<Result<LifecycleReceipt>>;
  rollback(instanceId: string, target: ArtifactRef, approvalRef: string): Promise<Result<LifecycleReceipt>>;
  uninstall(installationId: string, retentionPolicyRef: string): Promise<Result<LifecycleReceipt>>;
}
```

以上是私有控制接口，不新增网络服务；计划/receipt 精确绑定操作、当前实例/config/版本、审批、信任策略及 generation，防旧计划应用到变化实例；错误为可定位 typed code（untrusted/integrity/approval/compatibility/dependency/permission/credential/migration/busy/cancelled/recovery 等），日志脱敏。权限验证由可信 manager 完成，普通用户只能操作自己获准实例。install 只注册已验证版本，不默认启用/认证；configure 校验 schema、源 binding、scope 和 credential slot，credentialRef 由 Broker 保存和解析；禁止从配置字符串解析任意代码/URL，绑定源变更需核实真实 sourceInstanceId，不能跨源复用身份/游标。enable 检查当前信任、安装/配置、个人授权、能力依赖及执行隔离，建立新 generation，首次范围 baseline；未知授权保持关闭。多个实例可共享不可变字节，不能共享 checkpoint、缓存或身份；同一包多个版本可并存，实例精确固定版本，不允许全局 latest 自动漂移。普通配置变化按影响分别重新校验认证、scope、游标及 generation；关注变化不等于权限变化。

```mermaid
stateDiagram-v2
 [*] --> Absent
 Absent --> Staged: import exact artifact
 Staged --> Installed: trust / compatibility / dependency checks
 Staged --> Rejected: failed or cancelled
 Installed --> Configured: valid personal config
 Configured --> Enabled: authorization / approval / dependencies
 Enabled --> Disabled: explicit disable / trust or authorization failure
 Disabled --> Configured: reconfigure or reauthorize
 Enabled --> Updating: explicit upgrade plan
 Disabled --> Updating
 Updating --> Enabled: activate verified generation
 Updating --> Disabled: failed and no safe restoration
 Updating --> Configured: safely restore previous configuration
 Configured --> Disabled
 Installed --> Uninstalled: no active referencing instance
 Disabled --> Uninstalled: detach and retention
 Rejected --> [*]
 Uninstalled --> [*]
```

图表达实例使用的聚合生命周期，不是单一 DB 枚举。独立维度：安装 absent/staged/installed/rejected、实例 enabled/disabled/updating/recovery-required、个人授权 allowed/unknown/denied、运行健康/覆盖 rc.2、知识版本/批准、更新操作状态。不能因 Enabled 显示全能力 ready，ED04 允许能力交集及 ED05 实际覆盖另算。临时网络故障不自动卸载/撤权；已知撤权或信任失效先阻断调度、提交和消费。停用默认停止该实例采集/正式消费并失效 generation，仍获准保留的历史和偏好可按明确政策存留；不伪造源删除，不影响其他有效来源；重新启用须重核授权/版本。卸载先停用并解除实例引用，仍被其他实例使用的不可变制品不得删除；清理本人授权、订阅、临时状态及按政策清理缓存/证据，保留获准稳定引用/用户偏好供重装，实际擦除能力需实证，不假装安全删除。

## 5. 执行隔离及兼容策略

安装器、Broker/ReadPort、Store、Registry/Commit Coordinator 为可信控制面。Adapter 代码只通过 SDK 受控输入及 IPC/等价接口获取所需信息；Connector 可请求已批准 read operation，Mapper 不可发网络，二者均无凭据、Store/权限控制访问。候选构建/盲测域与真实运行域分离。建议首代已审受信任制品使用独立受控执行器（子进程/worker 或等价）实现超时、资源边界、崩溃隔离；Node Permission Model、AST/lint、worker、单独进程都不能单独证明恶意代码隔离。真正不可信代码路径仅在真实目标宿主验证 OS/宿主隔离（文件/网络/进程/环境/凭据及 IPC）后启用，否则明确 blocked，只允许经企业安全信任政策接受的受审代码及内置固定映射，不能声称通过不可信代码测试；若该企业不允许此信任模型则不运行。签名/人工审批不替代技术隔离。#11 验证实际 Windows/宿主无管理员场景；无可用隔离时不得要求用户绕过企业控制，反馈 ADR。Mapper 受限 SDK 语义及 ED03B TECH05 不放宽。

兼容检查需实际验证组合而非仅 semver：
| 维度 | 行为 |
| --- | --- |
| protocol/SDK ABI/runtime/target | 仅已通过组合可激活；范围符合但无测试证据仍未验证 |
| 公共依赖/规则/Descriptor | 固定 digest，不随公共升级静默替换；语义版本与事实 lineage 匹配 |
| Config/credential slots | 显式兼容/迁移；新认证方式/权限扩张需重新批准及个人授权 |
| Cursor/coverage contract | 精确兼容才继续旧水位，否则清除受影响水位、重新获准 baseline |
| Identity namespace | 保持 sourceInstanceId、EntityRef 和稳定绑定；变更业务身份规则须核实/ADR，不按 package version 重建 |
| Store/private state | 可逆迁移、兼容读或重新基线；历史不可重解释/覆盖而不经 ED07 |
| Consumer | ED03 受控投影及旧消费者验证；不兼容能力隔离，不能把未知转完成 |

## 6. 升级与回滚事务

```mermaid
sequenceDiagram
 actor U as User / maintainer
 participant M as Adapter Manager
 participant T as Trust Registry
 participant R as Runtime / Authorization
 participant S as Store / journal
 U->>M: explicit target version
 M->>T: verify candidate digest / approval / trust / compatibility
 M->>S: durable upgrade intent + recovery references
 M->>R: quiesce affected instance, invalidate old generation
 R-->>M: drain or cancel; reject late results
 M->>S: stage config/state migration or fresh-baseline plan
 M->>R: isolated preflight with current auth and candidate
 alt preflight passed and approval still valid
   M->>S: atomic active pointer / state / new generation / receipt
   M->>R: activate new generation and resume
   R->>S: normal ED05 commits with new fences
 else failed or cancelled before activation
   M->>S: discard staged changes
   M->>T: verify previous version still trusted and compatible
   alt safe recovery
     M->>S: restore previous pointer with NEW generation
     M->>R: recheck current authorization and resume
   else unsafe
     M->>R: disable affected capability, recovery-required
   end
 end
```

UpgradePlan 绑定 instance/config/base digest/target digest、验证报告与许可差异、state/cursor/semantic compatibility、migration strategy、影响能力/数据、recovery plan、用户确认。prepare/verify 不打断旧版；确认计划后 journal 持久化，quiesce 只影响相关实例，取消/排空在途，旧 generation 禁止提交/消费。预检只在获准必要输入执行，候选结果暂存、不向消费者发布、不推进正式游标；可用合成验证和当前获准只读健康检查，不假称无历史的全量基线通过。无安全预检或迁移证据则保持旧版/阻断。迁移采用 copy-on-write 或等价事务机制，独立控制状态与事实；迁移函数不持凭据、不写企业系统、不任意回滚事实。若需重新基线，激活后由 ED05 完成，未核实范围保持 unknown/partial；不把旧解释无条件当新事实。切换有效制品指针、兼容状态/配置、generation 和 journal receipt 需短原子事务或等价可证明持久化协议，文件 staging 必须在切换前完成；不声称跨文件系统和 DB 自动原子。激活后正常同步/健康验证失败，另起明确回滚操作（新 generation、重新核验信任及现行权限），不可覆盖已经提交的真实业务变化。旧事实保持精确语义 lineage，影响解释时暂抑制或 ED07 correction，不能套用新定义。

```mermaid
stateDiagram-v2
 [*] --> Prepared
 Prepared --> Verified
 Prepared --> Aborted
 Verified --> Quiesced
 Verified --> Aborted: cancelled before quiesce
 Quiesced --> Migrating
 Migrating --> Preflight
 Preflight --> Activated: durable atomic switch
 Activated --> Healthy: actual runtime health
 Activated --> RecoveryRequired: post-activation failure
 Quiesced --> Restoring: cancelled / failure
 Migrating --> Restoring: failed / interrupted
 Preflight --> Restoring: failed / rejected
 Restoring --> Restored: old trusted and compatible, fresh generation
 Restoring --> RecoveryRequired: cannot safely restore
 RecoveryRequired --> Restored: separately validated rollback
 RecoveryRequired --> Disabled: unsafe or unauthorized
 Healthy --> [*]
 Restored --> [*]
 Disabled --> [*]
 Aborted --> [*]
```

恢复以 durable journal/active pointer/receipt 为真相，不依据目录名、进程状态猜测。切换前崩溃：重新核实当前权限、信任、计划基准，安全清理 staging 后恢复旧版或显式恢复流程；切换后崩溃：恢复已提交新 pointer/generation，重新检查批准/授权并健康验证；模糊/损坏状态 fail closed，要求恢复，不同时激活两版。任何恢复 generation 单调产生新 token（不复用旧值）；accessEpoch 始终来自当前授权栅栏，不从备份恢复。并发 install/upgrade/disable/uninstall 按实例/共享制品引用串行或 CAS；同操作 idempotency key 重试不重复切换。预检发现权限扩张必须明确审批并由个人重新授权，不静默打开。回滚只恢复代码及经验证兼容私有状态；若旧制品撤销、最低安全版本更高、状态不可逆、语义/权限不兼容，则停用或经确认重新基线，不承诺必能回滚。需要舍弃历史/覆盖须明确范围、批准和保留原可读证据；不得恢复撤权数据。性能深度优化后置，不提前造事务平台。

## 7. 贯穿合成样例及反例

A 企业维护者发布 enterprise.sim-a.demand 1.0.0，依赖已验收 SDK S1，批准 identity.read / requirements.read，排期能力单独依其核实结果。发布记录 digest D1（示例符号，不是真实签名）。U1008、U2002 从内部制品库或离线文件安装同样 D1，分别个人认证，仅 U1008 获准 REQ-031；两者独立 scope、cursor、epoch、cache。

| 输入/动作 | 独立预期 |
| --- | --- |
| 两成员安装 D1 | 仅共享只读制品；安装不自动获得数据/审批外能力 |
| U1008 正常基线 c1；U2002 无 REQ-031 权限 | U2002 无实体、关系、证据、计数泄漏；水位独立 |
| 发布 1.1.0 D2，修正规则与 cursorContractVersion | 明确差异、精确批准；旧 cursor 不兼容则 baseline；稳定需求 ID 不变 |
| D2 预检失败、旧请求仍在途 | 不激活 D2；旧 generation 被拒；安全恢复 D1 使用新 generation，现行授权重核 |
| D2 激活后真实需求改期 12-20，随后健康失败 | 若允许回滚 D1，仅代码/兼容私有状态恢复；不得覆盖已观察 12-20 或重复生成改期事件 |
| 回滚期间 U1008 撤权或 D1 被撤销信任 | 不恢复旧授权/不可信代码，停用受影响范围；U2002 不受影响 |
| 同 1.1.0 传入不同字节或缺生产依赖 | 拒绝，原安装不损坏，不执行脚本/联网补依赖 |
| 卸载重装并经核实恢复相同来源 | 停止原调度及旧结果；保留获准稳定引用及偏好，建立当前授权基线，不伪造删除/创建事件 |

## 8. 独立验收 PKG-01–14

以 #10 已验收实际制品、合成 HTTP 两账号、独立 oracle、真实目标宿主及受控故障注入为基础；使用相同精确字节验证，禁止直接写标准事实。未执行。
| ID | 前置/动作 | 独立预期及失败判据 |
| --- | --- | --- |
| PKG-01 | 从独立 TS 企业工程构建、固定依赖；空缓存且断外网安装 | 精确制品和依赖闭包可复现使用，无用户侧未审批脚本/下载；缺依赖失败 |
| PKG-02 | 篡改包、错误发布者、自带公钥、自报批准、同版本异 digest | 安装前拒绝，无执行、旧版不受影响 |
| PKG-03 | 非法归档路径/链接/超限、未列文件、验证后替换 | 拒绝，不写 staging 之外，不加载未核实字节 |
| PKG-04 | 两账号同制品独立配置及认证 | 不共享权限/状态/秘密；无越权对象/关系/计数 |
| PKG-05 | 只安装未启用，启用未授权或未批准能力 | 不调度/消费；仅合法依赖闭合能力可运行 |
| PKG-06 | protocol/SDK/语义/依赖不兼容或公共依赖升级 | 拒绝未验证组合，旧版精确依赖不漂移 |
| PKG-07 | 新权限、源绑定或认证变化 | 预检明确差异与重新批准/授权；不跨源复用游标/身份 |
| PKG-08 | 正常升级及 cursor 不兼容 | 原子指针/状态/generation，安全基线；保留稳定 ID/偏好，不造事件 |
| PKG-09 | 迁移/预检/切换前各阶段失败、取消及崩溃 | journal 可恢复，旧可信版可恢复或明确停用；未提交候选不可见 |
| PKG-10 | 切换后崩溃、重复 apply、旧在途请求 | 单有效 generation，receipt 幂等，旧结果拒绝 |
| PKG-11 | 新版已提交真实变化后回滚，迁移不可逆 | 不覆盖新事实；安全兼容回滚或经确认重新基线/停用 |
| PKG-12 | 撤权、撤销发布者、审批过期、旧版安全禁止 | 阻断消费/激活，不能回滚恢复权限或不可信版本；离线到期 fail closed |
| PKG-13 | 真实宿主执行隔离、候选恶意代码、超时及故障 | 按 ED03B/GEN08 验证权限与资源；无隔离不得运行不可信代码或宣称通过 |
| PKG-14 | disable/uninstall/reinstall、另一实例仍引用包、并发操作 | 停止相关调度/消费，引用及保留策略正确，其他实例不受影响，无伪业务删除 |

报告实际命令、环境、source/artifact/dependency/approval/report digest、信任与权限测试、离线证据、操作 journal/receipt、generation/epoch/游标/事实前后、保留策略、独立预期/禁止输出、通过失败跳过、FR06/08/11 对应证据。#11 负责生命周期实现，不重复 #9 Runtime 或 #10 Builder；#12 纠偏制品版本演进，#14 综合恢复/代表性资源验收。真实企业部署另行授权。

## 9. 候选决策及退出追踪

待确认：① npm 风格不可变已编译制品、现有渠道+离线、无用户侧动态依赖；② 外部可信发布/审批记录、精确 digest 与离线信任期限；③ 安装/实例/授权/知识/健康分离；④ 版本兼容及 state/cursor/identity 分离；⑤ 持久 journal + 原子激活、fresh generation、禁止回滚业务事实或撤权；⑥ 已审信任模型与实际不可信代码隔离门槛。最终格式/工具/签名与宿主实证由 #11 在 #10 已验收基础上完成；若实际环境无法满足安全/离线/兼容则保持 blocked 并提出 ADR，不能降门槛。局部目录/数据库/打包器/IPC 自主选择。未实际安装、签名、测试或渲染图；SIM03 实际交付仍待复核。

TD01 Open（范围已有，专项终审）；TD02 Open（§2 资产与职责）；TD03 Open（§3–5 契约候选）；TD04 Open（§4/6 状态、异常、恢复、并发）；TD05 Open（§1/7 对照和合成样例）；TD06 Open（§8 可执行设计未运行）；TD07 Open（本节待确认与实证路径）；TD08 Open（本文件/四张 Mermaid/索引/#11，专项完整性审查未完成）。不宣称 Theory Complete/Task Ready，不扩大工程授权。
