# T01 — 统一业务语义与数据标准

## SEM-001：标准分层与语义边界（Accepted，2026-12-06）

用户确认推进 T01.1。沿用 Architecture Baseline 1.0 §5、ADAPTER-ARCHITECTURE 与 BUSINESS-CONTEXT，不新增平行协议。标准由稳定 Core、独立 Domain Pack、企业命名空间扩展组成；三层是协议结构而非 UI 观察层级。关系网络与观察树分离，允许需求、任务、Agent 会话等多对多关联。来源事实、标准解释、系统推断、本地辅助明确分离；标准解释可追溯到来源及规则版本，不获得独立业务权威。技术执行成功不等于需求完成。Canonical rc.2 保持候选状态，不修改 schema 或当前 SIM-03 授权。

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

## SEM-004：状态、阶段与生命周期（Proposed）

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

## 后续专项

T01.3 关系模型；T01.4 状态、阶段、生命周期；T01.5 事实、证据、权威冲突；T01.6 扩展与版本演进；T01.7 异构场景反向验证。以 SIM03–SIM08 现有路线验证，不另立工程任务。
