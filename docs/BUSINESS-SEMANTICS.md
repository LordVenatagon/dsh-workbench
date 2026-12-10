# T01 — 统一业务语义与数据标准

**现行设计：** SEM-001–007A 的已确认语义和方向继续有效，正式 T-DoD 退出仍 Open。本文唯一维护标准分层、身份、关系、状态、事实权威、扩展及权限语义。实际 rc.2 私有 codec/持久化、授权投影及跨域契约由 [DD01/02](architecture/software/KERNELS.md)、[J03](architecture/software/STRUCTURE.md) 承接，未批准公共协议替换。原讨论见[固定版本](https://github.com/LordVenatagon/dsh-worknerve/blob/806401e6f3f2e77822ce752bfed970e695c59962/docs/BUSINESS-SEMANTICS.md)。

## SEM-001：标准分层与语义边界（Accepted，2026-12-06）

沿用 Architecture Baseline 1.0 §5、ADAPTER-ARCHITECTURE 与 BUSINESS-CONTEXT，不新增平行协议。标准由稳定 Core、独立 Domain Pack、企业命名空间扩展组成；三层是协议结构而非 UI 观察层级。关系网络与观察树分离，允许需求、任务、Agent 会话等多对多关联。来源事实、标准解释、系统推断、本地辅助明确分离；标准解释可追溯到来源及规则版本，不获得独立业务权威。技术执行成功不等于需求完成。Canonical rc.2 保持候选状态，不修改 schema 或当前 SIM-03 授权。

## SEM-002：对象分类与稳定身份（Accepted，2026-12-06）

基于现有 rc.2 SourceRef、EntityRef、IdentityBinding、Relation、ExtensionEntity，建议以业务对象的语义及生命周期判断是否独立建模，而非按来源表结构或 UI 层级建模。

- 有独立生命周期、可被引用/授权/追溯的对象作为实体；描述属性作为字段；对象之间的语义连接作为关系；变化作为事件。部署可有持久执行实体及多个状态变化事件，不混同。
- 实体族：组织/人员/系统；工作对象；阶段/排期；执行/质量/交付；文档/风险/审批；Agent 活动及未来候选 Session/Run/Subtask/Artifact；本地辅助。现有类型优先复用，未知类型走领域或企业扩展，不自动降格为任务。
- 外部身份候选键为 sourceInstanceId + resourceType + resourceScope（依平台唯一性契约）+ externalId + incarnation（仅可证实代次）；revision 是版本而非身份。缺少作用域或代次且存在复用风险时不得猜测。
- Canonical EntityRef 保持 namespaceId/type/id 稳定；外部身份绑定须持久化、证据化。改名、改展示编号、更新版本、凭据轮换不改变同一对象身份。来源迁移、重新创建、类型修正、跨设备身份复用需独立验证；禁止依据相似文本合并。
- 区分同一性、业务关联及观察投影。多个平台记录只有可验证同一性才绑定同一 canonical 对象；否则保留独立实体及关系或待核实候选。纠错应可追溯、可逆，权限不因合并扩大。具体冲突隔离、身份别名/拆分、引用迁移及 schema 变更待 ADR/测试。
- 反例：两个项目 issue #42 不一定相同；同需求改期仍同一对象；删除重建的外部编号复用不可自动继承旧身份；PR、部署与需求相关而非同一对象；Agent 会话跨多个任务不复制会话。
- rc.2 当前 resourceScope/incarnation 可选，Relation 类型固定，agent.activity 仅有 sessionRef，完整 Session/Run/Subtask 模型未实现。上述语义方向已获确认，具体实现仍待验证，不声称现有协议已覆盖，亦不授权变更。

## SEM-003：关系模型与跨平台关联（Accepted，2026-12-06）

采用有向、带类型及上下文的关系网络，不要求图数据库。关系方向和语义由词汇注册表统一定义，反向查询为派生视图而非重复事实。沿用 rc.2 Relation，已有 contains、belongs_to、responsible_for、implements、verifies、produces、depends_on、blocked_by、retries、reverts、related_to、version_of；以下为语义分组，不新增枚举：
- 结构归属：contains、belongs_to；责任：responsible_for；交付及验证：implements、verifies、produces；依赖：depends_on、blocked_by；演进：retries、reverts、version_of；一般关联：related_to。Agent 显式绑定沿用 AgentBinding，不强行压入 Relation；上下文由 contextRefs 保留。
- 关系发现优先级为来源显式关系、经核实的结构化共享标识/企业规则、用户明确的本地关联、模型/文本候选。优先级不等于跨来源全局权威；按关系语义、证据及授权范围判断。人工关联不自动获得企业正式权威；模型候选未经核实不得作为事实。关系缺失不等于不存在。
- 每条关系应保留稳定端点、类型、方向、上下文、来源、证据、有效期和规则版本；现有 rc.2 部分字段可选且未完整承载形成方式、确认状态和规则版本，后续以兼容 ADR 验证，不能宣称已支持。
- 直接事实边与派生路径区分。例如需求→任务→PR→部署可以生成需求相关部署的观察投影，但不能推导需求完成、直接关联事实或授权继承。投影需有路径来源、允许的边类型、上下文、深度和资源预算；循环防护；同一对象在不同视图复用身份。
- 关系可变更、撤销、过期或被纠正。跨源冲突保留证据；候选和已确认事实隔离。规则升级重算不伪造业务事件。授权先于端点、关系、路径、计数及上下文输出；不可借关系访问其他需求或未授权对象。
- 反例：同名分支误关联、共享系统的两个需求串联、同一 PR 服务多个任务、部署成功不代表需求完成、删除关系不等于删除实体、撤权后派生路径不可继续泄露、关系形成环路时遍历有界。优先沿用 SIM04/SIM07 验证路线；不扩大 SIM03。

## SEM-004：状态、阶段与生命周期（Accepted，2026-12-06）

沿用 rc.2 State 的 phase/execution/outcome/condition/completion/validity/sourceState；各维度独立，允许未知或不适用，不强制每对象填满。状态描述对象当前情况，阶段定义描述可识别的业务环节，阶段实例描述实际发生的一次过程。生命周期可 defined/observed/hybrid，不要求统一线性流程或执行引擎。并行、退回、跳过、重试保留独立实例及时间；无历史证据不补造阶段。阻塞与暂停、终止与完成、执行成功与当前有效性分别表达。正式来源明确执行自动关闭/父级更新时接受其权威事实，不由 Workbench 自行模拟相同业务规则。观察策略独立于事实；未确认终态不自动隐藏，重开恢复观察。

### 公开产品语义对照（2026-12-06）
- Jira: [状态与解决原因](https://support.atlassian.com/jira-cloud-administration/docs/what-are-issue-statuses-priorities-and-resolutions/)、[重开后旧 resolution](https://support.atlassian.com/jira/kb/clear-the-resolution-field-when-an-issue-is-reopened-in-jira-cloud/)；测试重开但 resolution 残留，不静默判定完成。
- Azure Boards: [状态分类](https://learn.microsoft.com/en-us/azure/devops/boards/work-items/workflow-and-state-categories)、[自动化](https://learn.microsoft.com/en-us/azure/devops/boards/work-items/automate-work-item-state-transitions)；Resolved 待验证，父状态可由来源规则更新，不默认子任务完成即父完成。
- GitHub: [关闭原因](https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issue-statuses)、[自动关闭配置](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/managing-auto-closing-issues)；completed/not planned/duplicate 分离；合并 PR 不直接推断企业需求完成。
- GitLab: [MR 与部署](https://docs.gitlab.com/user/project/merge_requests/widgets/)、[部署回滚](https://docs.gitlab.com/ci/environments/deployments/)；历史成功不等于当前环境仍运行该版本；回滚不篡改历史结果。
- Jenkins: [Pipeline syntax](https://www.jenkins.io/doc/book/pipeline/syntax/)、[Basic steps](https://www.jenkins.io/doc/pipeline/steps/workflow-basic-steps/)；阶段与整体结果独立，unstable/aborted 不强制二值化。
- Linear: [Triage](https://linear.app/docs/triage)、[移动 issue](https://linear.app/docs/creating-issues)；待分诊、暂时隐藏、取消和完成独立；跨团队移动可能改变展示编号及状态映射，补充 SEM-002 身份反例。
- Camunda: [BPMN primer](https://docs.camunda.io/docs/components/modeler/bpmn/bpmn-primer/)、[Multi-instance](https://docs.camunda.io/docs/components/modeler/bpmn/multi-instance/)；并行分支及多实例，补充非线性生命周期反例，不引入 BPMN 执行引擎。
- SEM-003 补充：[Jira 自定义关系与方向](https://support.atlassian.com/jira-cloud-administration/docs/configure-issue-linking/)，[GitHub PR/Issue 关联](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue)；关系类型可扩展，平台规则的副作用不可泛化至其他来源。

### rc.2 缺口及验证
State 当前单值 condition/outcome/validity 且枚举有限；Jenkins unstable、多个并存条件、结果被替代与撤销区别需反例验证，不立即增加枚举或将 unstable 强行映射 success/failure。sourceState 单字符串能否保留多字段语义须审查 Assertion/Evidence 路径。阶段实例已有 definitionRef/sequence，不能假定 sequence 等于严格顺序；验证重复、并行、重开、部分历史及定义版本变更。UI 仍遵循 Atlas，临时部署状态及完成通知不等同需求阶段变更。当前仅文档候选，未运行测试，不改变 SIM03。

## SEM-005：事实、证据及权威冲突（Accepted，2026-12-06）

沿用 Assertion / Evidence / Resolution / FactQuality。来源陈述、标准解释、派生、推断分离；权威由受信任的版本化策略决定，不信任 Adapter 自报 authority 即为授权。按实体类型、属性、上下文、来源实例及适用时间声明权威，禁止全局平台优先级或默认最后写入获胜。相互依赖属性应满足一致性约束，避免拼接出不存在的业务状态。

解析顺序：验证身份及来源/版本、语义与证据 → 在受信任边界内按适用策略协调 → 区分一致、已解析分歧、未解决冲突、未知/缺失 → 按消费者权限输出及构造上下文。未授权来源不能成为泄露信息的旁路；禁止因权限过滤而把非权威候选自动升级为正式事实。授权、权威、时效、可用性、可信度是不同维度。仅在明确允许的策略下才可降级到其他有权威的来源，标记降级及来源；否则保留仍获授权的最后可信事实并标记陈旧，或输出未知。来源不可访问不等于删除；同版本不同值隔离并诊断；重复投递幂等；不同来源版本不可直接比较。

证据最小化：来源引用、定位、观察时间、业务有效时间、来源版本、映射及解析策略版本、必要的脱敏证据/摘要；区分原始记录可用性与引用存在性，不强制保存完整原始负载。事实重算、回填、规则纠错与真实业务变更分别记录；历史结果不因当前状态变化而重写。人工核实可以批准映射/权威策略或本地辅助陈述，不默认改写企业正式事实。解析结果与实体投影同一提交，不建立双重权威。冲突提示按影响进入 T03，不要求用户处理每个低价值分歧。

公开依据（2026-12-06）：
- ServiceNow IRE [reconciliation rules](https://www.servicenow.com/docs/r/servicenow-platform/configuration-management-database-cmdb/r_ReconciliationRulesPrinciples.html) 与 [refresh rules](https://www.servicenow.com/docs/r/servicenow-platform/configuration-management-database-cmdb/create-datasource-staleness-rule.html)：属性级权威及显式陈旧降级；借鉴规则，不照搬 CMDB 写入机制。
- Microsoft Purview [data lineage](https://learn.microsoft.com/en-us/azure/purview/concept-data-lineage) 与 [ADF limitations](https://learn.microsoft.com/en-us/purview/data-map-lineage-azure-data-factory)：转换追溯及不完整血缘，不能假设所有证据链可获得。
- W3C [PROV-DM](https://www.w3.org/TR/prov-dm/)：实体、活动、责任主体、派生与失效；不要求采用 RDF/完整 PROV。
- GitHub [webhook best practices](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks)：重投递共享 delivery ID，遗漏恢复；通知不必然是完整事实。
- GitLab [deployment safety](https://docs.gitlab.com/ci/environments/deployment_safety/)：较早版本可能因部署乱序覆盖较新版本，不能以版本号或接收时间推导环境当前事实。

rc.2 已有上述四类结构；authority 仅 enterprise/local/agent 分类；Resolution 有 selected/competing、policyRef/version 与可选 quality；Evidence 仅有 source、observedAt、可选 locator/ruleRef。需验证属性策略表达、陈旧降级、同版本冲突、跨属性一致性、证据链及授权投影；不立即扩展 schema。反例包括权威源超时而低权威源更新、同级冲突、撤权后仍有缓存、部署乱序、原始证据不可获取、规则修订产生新解释而非真实事件。沿用 SIM03/04/06 验证；本轮仅文档研究及 schema 静态检查，未运行平台或测试。

## SEM-006：标准扩展与版本演进（Accepted direction，2026-12-06；兼容实现待验证）

Core、Domain Pack、企业扩展分别版本化，依赖由企业→领域→核心；核心不依赖私有扩展。优先在最窄适用范围扩展，经跨企业独立样本与语义审查后才提升至领域或核心。企业私有资产及样本不得因此外发。支持类型、属性、关系、事件、状态词汇、能力的受控注册；每项具稳定命名空间及语义 ID、定义、适用实体/上下文、类型/单位、证据和权限要求、版本、兼容规则、正反例。不得复用废弃 ID 表示新语义，不能覆盖核心含义或注入可执行 UI。已存在对象提升至标准时保留身份，迁移或别名方案需 ADR。

版本独立：协议、Domain Pack、企业扩展、Adapter 制品、映射/权威规则、消费者能力分别声明；不把制品版本当协议版本。安装前验证依赖及兼容矩阵；不支持关键安全或解释能力时拒绝相应范围，非关键未知扩展可在已授权且验证过的通用投影中安全降级或隔离，不能把未知当正常、删除或完成。允许部分能力工作，不盲目丢弃整个有效快照，原子性、引用完整性及覆盖声明必须保持。未知数据保留需符合授权/保留策略，不能承诺无条件原样转发。

兼容性按结构、语义、行为、安全及数据迁移验证，不能仅以版本号判断。可选字段/枚举新增不天然兼容严格旧 Schema；仅在旧读者确能处理或提供经验证的旧版本投影时认定兼容。新增必填字段、字段类型/单位/含义变化、状态意义改变、授权收紧或放宽均须独立影响审查；安全修复优先 fail closed，兼容不得阻碍撤权。版本升级遵循候选→正反例/双向兼容测试→人工批准→版本化发布→受控迁移→运行验证；废弃旧版本须有消费者影响、历史数据迁移及回滚证据，回滚不得恢复已撤权数据。rc.2 为候选，尚不承诺正式版本支持窗口。

公开依据（2026-12-06）：
- [Kubernetes deprecation policy](https://kubernetes.io/docs/reference/deprecation-policy/) 与 [CRD versioning](https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/)：多版本转换与存量迁移后淘汰旧版本；借鉴治理，不引入 Kubernetes。
- [Protobuf editions](https://protobuf.dev/programming-guides/editions/)：废弃字段标识保留，编码兼容不等于应用兼容；不引入 Protobuf。
- [Jira field contexts](https://support.atlassian.com/jira-cloud-administration/docs/create-a-field-context-and-define-where-its-used)：字段按项目/类型适用，缺失与不适用不同。
- [Azure DevOps custom fields](https://learn.microsoft.com/en-us/azure/devops/organizations/settings/work/customize-process-field) 与 [inheritance](https://learn.microsoft.com/en-us/azure/devops/organizations/settings/work/inheritance-process-model)：稳定引用名、继承与类型限制。
- [JSON Schema object](https://json-schema.org/understanding-json-schema/reference/object)：additionalProperties=false 的扩展限制；明确扩展边界而非放开全部结构。

rc.2 实际审查：ExtensionEntity 有 baseType/extensionVersion，registry 有 enterprise.example.sql-review 示例；Manifest 有 protocolVersion/dependencies/capabilityKeys；Snapshot 的 protocolVersion 固定为 1.0.0-rc.2，大多数实体封闭 schema，Relation/Event 等词汇仍需扩展验证。不能宣称已有通用版本协商、属性扩展、未知类型兼容或迁移。反例：旧读者拒绝新增字段、未知终态误隐藏、同名不同单位、企业私有字段泄漏、映射升级触发伪业务事件、迁移后引用丢失、回滚恢复撤权数据。沿用 SIM04/05/06/08 验证。本文只为理论候选，无 schema/任务变更，未运行平台或测试。

## SEM-006A：语义发现与动态消费（Accepted direction，2026-12-06）

用户确认：平台 Adapter 不止接入数据，还发现新的业务语义；UI 核心为时间线和业务观察层级，可容纳企业扩展；语义契约对 Agent 上下文至关重要。沿用 SEM-006 分层，不新增平行协议。以下是方向的逻辑细化，具体格式、接口、组件、迁移及版本协商待独立验证。

- Platform Adapter 的认知/知识平面产出两类资产：标准业务事实的映射规则，以及可版本化、经人工核实的 Semantic Descriptor（语义定义、基础类型、适用范围、关系、状态含义、业务约束、感知意义、证据、展示建议、上下文解释）。运行平面确定性执行；模型候选不自动生效。
- Semantic Registry 管理批准的定义及版本；Canonical Compatibility Layer 负责版本、扩展及消费者能力投影，必要时提供迁移规则和兼容验证。无外部 API 访问、无新增业务权威，不必另建完整 Runtime。转换损失、未知语义及不支持能力显式表达；保持身份、来源、授权与历史，不能将降级视图回写成权威事实。
- UI Projection 按 Atlas 视觉与交互规范、当前业务观察层级、时间语义及相关性选择受控组件。企业扩展不要求重构时间线或层级；正式阶段才进入主线，关联活动/临时事件/详情按已有设计规则呈现。语义无时间证据不补造时间；无明确阶段含义不强行作为阶段。Adapter 只提供声明式提示，不注入任意 UI 代码、不决定全局交互或默认通知优先级。超出现有组件表达能力的扩展单独设计批准。
- Business Context 同时消费授权事实与对应语义定义。按当前绑定、关系范围、任务及预算加载最小相关事实、定义、业务约束、证据、版本与未知/冲突标记；支持按需查询。语义库本身也可能含企业私密信息，应独立授权；不得因安装制品或事实可见就默认共享全部知识。自然语言描述是数据而非 Agent 指令，不能改变系统权限或触发执行。事实与定义版本应相互匹配；不兼容时显式降级/阻断对应能力。
- 合成例：数据库脚本审核是一类审核活动；驳回是否阻塞上线取决于核实的企业规则；只有来源确认正式阶段才进入主时间线，否则作为详情或关联事件。Agent 可获知审核结果、适用条件、证据及其与当前需求的关系；审核通过不等于执行或上线成功。旧消费者仅在验证过的基础投影中展示通用活动并标记详情缺失。
- 验证候选：未知语义发现→人工核实→注册→兼容投影→时间线/详情→上下文→反馈；检查旧消费者、错误阶段归类、语义版本错配、未授权定义泄漏、提示注入、撤权与回滚。沿用 SIM04/05/06/07，不新增当前任务或第一代发布门槛。
- 前轮公开对照线索：Backstage Software Catalog、Kubernetes CRD additionalPrinterColumns、JSON Forms UI schema、W3C SHACL。用于后续实证设计，不视为已通过 DSH 端到端测试。

## SEM-007：异构场景反向验证（Accepted direction，2026-12-06；工程验证开放）

验证性质：公开官方产品文档对照、rc.2 schema 静态审查与合成场景推演；未执行平台、协议或 UI 测试，不代表工程验收。未发现必须推翻 SEM-001–006A 的反例，但发现以下必须实证的缺口。

| ID | 公开行为/合成反例 | 必须满足的预期 | 现有缺口/验证入口 |
| --- | --- | --- | --- |
| V01 | Jira 重开后旧 resolution 残留、字段按项目/类型适用 | 保留冲突、恢复观察；不适用不是缺失 | 多属性一致性/适用范围；SIM04 |
| V02 | Azure Boards Resolved 待验证、配置父子状态自动化 | 区分验收与执行，接受来源实际权威更新而非自行推进 | 条件映射/来源策略；SIM04 |
| V03 | GitHub Projects 中项目字段和组织 issue 字段不同，草稿转 issue、依赖及子任务 | 同一工作对象在不同项目可有不同排期/状态；项目成员关系与本体独立；草稿转换按证据绑定或关联，禁止无证合并 | Assertion/Resolution 无专门 contextRef；不能仅凭 subject/property 仲裁跨作用域值。候选作用域化事实键或独立 membership 实体，待 ADR；SIM04 |
| V04 | GitHub roadmap 日期/iteration 可编辑；源缺完整修改历史 | 原始、当前、实际、预测分离；仅记录可观察到的改期净变化；初次接入不把当前排期冒充原始排期 | milestone/revision 已有基础；业务日历与历史完整性待验证；SIM03/04 |
| V05 | GitLab 乱序部署、回滚、多个环境 | 历史成功与环境当前版本独立，回滚不重写历史、不推进需求完成 | 环境状态时效/结果有效性；SIM04 |
| V06 | Camunda 并行多实例、非中断定时事件 | 同时存在多个执行及附属事件；不强制阶段单线，不把提醒当阶段或阻塞 | 多实例/投影密度；SIM04/07 |
| V07 | ServiceNow 属性级协调与 GitHub webhook 重投递 | 权威来源断连、旧版本、重复/缺口均可安全降级 | 权威策略及增量恢复；SIM03/06 |
| V08 | Kubernetes 多版本转换与声明列、JSON Forms UI schema | 新语义可受控投影；旧消费者标注损失；转换失败仅隔离可安全独立的范围，权限不退化 | Descriptor、兼容层、语义版本关联、授权投影尚无完整实现；SIM05/06/07 |
| V09 | 合成 Agent 多任务关联、重试、子任务与交付物 | 同一会话不复制；执行完成不改变企业完成性；上下文仅覆盖授权关联 | 完整宿主能力及 Session/Run/Subtask；SIM07 |
| V10 | 合成未知企业审核规则发现→批准→注册→事实/语义联合消费→反馈 | 只有已核实规则才解释业务影响；无日期不伪造节点；无正式阶段证据不修改主线；未知扩展不默默丢失；Agent 解释不成为指令或执行权限 | 独立 oracle、兼容及上下文端到端；SIM05/07 |
| V11 | 合成撤权与升级/回滚并发、共享系统跨需求 | 事实、关系、描述契约、缓存、上下文及派生结果均按授权隔离，旧在途结果不复活数据 | epoch、知识授权、迁移与回滚；SIM03/06/08 |

公开依据（2026-12-06）：
- [Jira 重开](https://support.atlassian.com/jira/kb/clear-the-resolution-field-when-an-issue-is-reopened-in-jira-cloud/)、[字段上下文](https://support.atlassian.com/jira-cloud-administration/docs/create-a-field-context-and-define-where-its-used)
- [Azure Boards 状态](https://learn.microsoft.com/en-us/azure/devops/organizations/settings/work/customize-process-workflow)、[父子自动化](https://learn.microsoft.com/en-us/azure/devops/boards/backlogs/automate-work-item-state-transitions)
- [GitHub issue fields](https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-issue-fields)、[GraphQL Projects](https://docs.github.com/en/graphql/reference/projects)、[草稿转换](https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/converting-draft-issues-to-issues)、[依赖](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-issue-dependencies)、[iteration](https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-iteration-fields)、[roadmap](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-roadmap-layout)
- [GitLab deployment safety](https://docs.gitlab.com/ci/environments/deployment_safety/)、[Camunda multi-instance](https://docs.camunda.io/docs/components/modeler/bpmn/multi-instance/)、[timer events](https://docs.camunda.io/docs/components/modeler/bpmn/timer-events/)
- [ServiceNow IRE](https://www.servicenow.com/docs/r/zurich/servicenow-platform/configuration-management-database-cmdb/c_CompsandProcessIDandReconcil.html)、[GitHub webhook best practices](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks)
- [Kubernetes CRD versions](https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/)、[CRD display](https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/)、[JSON Forms](https://jsonforms.io/docs/integrations/react/)

范围修订（2026-12-06，用户确认 G01）：当前大版本以需求为最高业务观察维度，不引入需求上层管理、通用作用域化事实协议或 Membership 模型。Adapter 领域理论可研究和识别外部平台作用域，当前只在必要映射中区分属性归属，不能误将外部管理属性当需求正式事实；通用领域作用域模型作为下一大版本候选，独立确认。V03 保留映射反例，非当前通用协议实施要求。G02–G04 按下表收敛，结合后续用户确认的来源权限及个人感知原则：

| 缺口 | 当前大版本最小目标 | 后续/不要求 |
| --- | --- | --- |
| G02 时间与历史 | 复用 TimeFact、milestone/revision，区分真实原始计划、首次观测、当前及实际；来源缺历史时从接入持续观察，标记缺失；避免同步/纠错伪事件。现有 FR-01/03 验收，不新建模块 | 全历史重建、复杂跨域日历、智能预测 |
| G03 语义消费 | 指定企业扩展的最小闭环：经核实版本化描述、确定性映射、受控 Atlas 投影、授权 Context 联合事实与定义、反馈；优先复用现有协议和消费边界。现有 FR-01/04/05/07/09/10/12 验证，不新建发布门槛 | 通用动态 UI 平台、任意语义自动生效、完整多版本转换网络、全域知识推理 |
| G04 安全兼容 | 复用现有 FR-06/08/09/11：授权过滤事实及语义、撤权阻断、制品校验、兼容前置检查、未知/不支持安全降级或拒绝、升级失败恢复且不恢复撤权数据。安全是既有不可降低门槛，兼容实现限定实际支持版本 | 全版本互转、通用迁移平台、复杂跨企业策略治理；不推迟必要安全 |

上述三项为已确认方向，非新增工程授权。T01 理论阶段收尾，工程验证保持开放；将语义发现、描述契约、兼容转换和动态消费作为 T02 重点，不扩充当前 SIM03 任务或发布门槛。详细工程任务须独立授权。

## SEM-007A：来源权限与个人感知范围（Accepted direction，2026-12-06）

用户提出：个人接入应继承原系统数据权限，同时需划定自身身份/角色及实际关注范围，避免无关业务数据淹没工作台。用户确认以下方向，详细规则为 T02/T03 候选，不新增当前工程授权。

- 来源系统负责业务认证、角色、ACL 与业务操作授权；Adapter 使用授权个人身份及最小必要访问，不以高权限全量采集再自行复制企业 ACL。DSH 负责凭据、本地隔离、已取得数据的安全使用、已知撤权后的立即阻断及在途结果失效；来源无法主动通知撤权时，检测时效取决于来源能力与重新核实策略，不宣称瞬时发现未知撤权。来源权限不等于本地/模型外发授权。G04 不设独立业务权限模块，沿用现有安全验收及 Adapter 生命周期兼容管理。
- 区分 Authorized Scope（来源及本地授权范围）、Perception Scope（个人默认感知范围）、Context Scope（当前任务所需授权上下文）。感知过滤与授权不同，用户可主动查看其他仍获授权的数据；不关注不等于撤权、删除、完成或无风险。显式 Agent 绑定可按需获取默认感知之外的必要授权事实。
- Business Identity 为轻量逻辑概念：来源账号的经证实绑定、业务角色/职责、直接关系、业务影响及主动关注。优先复用已有人员/关系/来源引用及配置，不强制新实体或上层管理模型；跨平台身份绑定不能仅依据姓名，角色和责任随需求与时间变化，用户偏好与来源正式事实分离。角色用于相关性而非授予权限。
- Adapter 优先利用来源支持的范围查询与增量能力采集必要数据，不能盲目全量拉取；保留关键依赖与覆盖声明。Perception Engine 依据直接职责、关联影响、主动关注和已知变化决定默认展示、通知与优先级；Context 依据当前绑定和任务预算选择事实/定义。采集范围缩小或关注变化不产生伪业务删除；扩大范围时建立新的覆盖和同步基线。关系或身份未知时不假装完整，允许人工纠正。
- 第一代最小设计方向：个人身份识别、直接责任/参与关系、手动关注、必要关联及确定性过滤，沿用需求为最高观察维度。智能相关性、跨领域角色推断及复杂组织治理留待后续。此为已确认产品方向与待确认实现细化，不修改 Schema、FR 或 SIM03。

个人感知分层采用直接责任、业务影响、主动关注、按需发现四类逻辑关注范围（可重叠，不是权限等级、固定评分或新增业务层级）；当前需求为最高观察维度。SEM-001–007A 业务语义方向已确认；正式 GOV-002 退出状态以本页下文为准，协议实现及工程验证仍开放。

## T01 正式退出审查（P03 / Review-ready，2026-12-09）

基准 `caba37e58e4b378ecf87caa4004a851fd242a071`。原 SEM-001–007A 语义及非目标不变，不重开理论或改 rc.2。复用 [C08](adapter/T02-INTEGRATION-CONTRACT.md)、[统一软件设计 DD01–04/J03](architecture/software/README.md#j06)、[FR/P2](FIRST-RELEASE-GATES.md)、[产品路线](PRODUCT-ROADMAP.md)；#4/#9 已验收的合成切片为复用证据，不证明全部协议能力。T01 最终 T-DoD 以本节为权威，以下 Pass 为静态设计证据。

| TD | 判定 | 原所有者证据 / 剩余路径 |
| --- | --- | --- |
| TD-01 | Pass | SEM-001/006/007A、产品路线：核心/领域/企业扩展，需求观察范围、未知语义及非目标 |
| TD-02 | Pass（逻辑） | SEM-002/003/005/006A/007A，事实、关系、投影和授权所有权；共享软件落点 DD01–04/J02/J03 |
| TD-03 | Open（共享设计已批准，待 P02） | SEM-002/003/005/006、C08、DD01/J03；F2 已确认，P01 DP01 已批准，待 P02 反证；未证生产 Delta 禁用，不重开 SEM |
| TD-04 | Pass（静态） | SEM-004/005/006、C08、DD01/02/J03：来源乱序、冲突、撤权、失败恢复、知识纠偏与真实发生分离 |
| TD-05 | Pass | SEM-004/005/006/007 异构产品依据和反例，J03 R-101/REQ-050 贯穿样例 |
| TD-06 | Pass（静态验收设计，待独立交接反证） | SEM V01–11 已有独立业务预期；下列复用追溯及 F5 已批准，真实运行仍 Open，不宣称测试通过 |
| TD-07 | Open（共享设计已批准，待 P02） | F1–F5 已批准；已批准 DP01 与 H/DP 实证边界见 J06；不新增语义决策或任务 |
| TD-08 | Open | 本页、C08、DD01–04/J03、原 SIM/FR 及 Issue #2/#8/#9/#10/Deferred #11–14 构成交接路径；P02 独立接手、完整图源核查及用户正式退出确认仍开放 |

**P01 复核（2026-12-10，基准 `57ef381fe31b6ea1acbe37b6f4b86bd42c720abb`）**：SEM V01–11 已有独立预期，复用 MAP/TECH（T02 验收矩阵）、FR 和 J03/XCON，不创造新编号。V01/02 → MAP01–04/17–18；V03 → MAP06/08、SEM-007 G01（保留项目字段与需求正式权威分离反例，不要求通用 Membership）；V04 → MAP05/19、XCON01/14；V05/06 → SEM-004/007 固定预期、MAP18/19 与原 P2/FR，分别验证回滚不重写历史、并行阶段与非中断事件不强制串行；V07 → MAP09/XCON02/07/09；V08 → MAP10–12/TECH06/08；V09 → CTX 原 oracle/XCON21/25/30；V10 → MAP10–14、GEN05/06、XCON11–20；V11 → XCON06/16/18/29。各项实现仍需固定独立 fixture、合法及禁止输出、回归证据；这里只核对设计预期和归属，不宣称用例已执行或所有测试 fixture 已建成。剩余实际协议兼容与 H 风险由 J06 统一管理。

本轮为静态收尾证据整理，不声称 Theory Complete、Task Ready 或工程验收。没有新理论轮次、协议或工程任务；剩余项集中于 J06 与独立接手，不为 T01 另造软件契约。
