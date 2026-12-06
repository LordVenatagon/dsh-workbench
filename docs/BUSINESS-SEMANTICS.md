# T01 — 统一业务语义与数据标准

## SEM-001：标准分层与语义边界（Accepted，2026-12-06）

用户确认推进 T01.1。沿用 Architecture Baseline 1.0 §5、ADAPTER-ARCHITECTURE 与 BUSINESS-CONTEXT，不新增平行协议。标准由稳定 Core、独立 Domain Pack、企业命名空间扩展组成；三层是协议结构而非 UI 观察层级。关系网络与观察树分离，允许需求、任务、Agent 会话等多对多关联。来源事实、标准解释、系统推断、本地辅助明确分离；标准解释可追溯到来源及规则版本，不获得独立业务权威。技术执行成功不等于需求完成。Canonical rc.2 保持候选状态，不修改 schema 或当前 SIM-03 授权。

## SEM-002：对象分类与稳定身份（Proposed，待用户确认）

基于现有 rc.2 SourceRef、EntityRef、IdentityBinding、Relation、ExtensionEntity，建议以业务对象的语义及生命周期判断是否独立建模，而非按来源表结构或 UI 层级建模。

- 有独立生命周期、可被引用/授权/追溯的对象作为实体；描述属性作为字段；对象之间的语义连接作为关系；变化作为事件。部署可有持久执行实体及多个状态变化事件，不混同。
- 实体族：组织/人员/系统；工作对象；阶段/排期；执行/质量/交付；文档/风险/审批；Agent 活动及未来候选 Session/Run/Subtask/Artifact；本地辅助。现有类型优先复用，未知类型走领域或企业扩展，不自动降格为任务。
- 外部身份候选键为 sourceInstanceId + resourceType + resourceScope（依平台唯一性契约）+ externalId + incarnation（仅可证实代次）；revision 是版本而非身份。缺少作用域或代次且存在复用风险时不得猜测。
- Canonical EntityRef 保持 namespaceId/type/id 稳定；外部身份绑定须持久化、证据化。改名、改展示编号、更新版本、凭据轮换不改变同一对象身份。来源迁移、重新创建、类型修正、跨设备身份复用需独立验证；禁止依据相似文本合并。
- 区分同一性、业务关联及观察投影。多个平台记录只有可验证同一性才绑定同一 canonical 对象；否则保留独立实体及关系或待核实候选。纠错应可追溯、可逆，权限不因合并扩大。具体冲突隔离、身份别名/拆分、引用迁移及 schema 变更待 ADR/测试。
- 反例：两个项目 issue #42 不一定相同；同需求改期仍同一对象；删除重建的外部编号复用不可自动继承旧身份；PR、部署与需求相关而非同一对象；Agent 会话跨多个任务不复制会话。
- rc.2 当前 resourceScope/incarnation 可选，Relation 类型固定，agent.activity 仅有 sessionRef，完整 Session/Run/Subtask 模型未实现。上述为语义候选，不声称现有协议已覆盖，亦不授权变更。

## 后续专项

T01.3 关系模型；T01.4 状态、阶段、生命周期；T01.5 事实、证据、权威冲突；T01.6 扩展与版本演进；T01.7 异构场景反向验证。以 SIM03–SIM08 现有路线验证，不另立工程任务。
