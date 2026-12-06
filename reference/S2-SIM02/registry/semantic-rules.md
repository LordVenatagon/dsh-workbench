# RC01 语义规范（规范性候选）

- ID：namespace/type/id 三元组；名称与展示编号不用于合并；原始绑定按实际平台实例、资源类型、资源作用域及外部 ID 识别，代次仅在证据存在时提供。RC01 不提供持久注册或跨设备合并实现。
- WorkItem：requirement、defect、incident、improvement、change、task 是独立类型，共享 title/state 等基础属性。缺陷可独立观察，也可通过关系进入需求上下文；根层选择属于观察策略。
- State：phase 表示业务语义，不是 UI 序号；execution 表示执行状态，outcome 表示结束原因，condition 表示业务异常，completion 表示业务目标完成性，validity 表示结果是否有效。sourceState 保留原文。缺失维度不得默认为 normal/success/complete。
- 时间：date 依赖业务日历；instant 必须有明确偏移；interval 与 uncertain 不等价；unknown 不可补当前时间。当前计划、原计划、实际、预测各自独立。RC01 尚未实现日历及区间顺序校验。
- Assertion：来源陈述不是最终事实。formation 表示形成方式，authority 表示声明来源类型（不是权限认证）；evidenceRefs 引用授权证据。正式企业事实不能由本地或 Agent 推断覆盖。Resolution 的选中陈述应针对同一实体、同一属性、同一值。当前校验覆盖部分关键属性，完整属性权威策略待实现。
- Event：业务变化与认知修正、运行诊断、观察行为分离；sourceRefs 保留来源；legacy-fixture 仅供测试，不具生产事件身份保证。差分只证明净变化，不假设完整历史。
- Agent：sessionRef 来自真实宿主；primarySubject 可为任意授权业务实体；contextRefs 指明所在需求/阶段等上下文。同系统跨需求不可自动扩展上下文。Agent 执行完成不代表企业业务完成。
- Local：个人备注、个人补充计划及自动观察历史不拥有正式企业业务权威；本地临时工作对象非发布门槛。
- Capability：平台、访问、实现、健康独立；coverage 不是推断出的百分比；空结果不等于业务不存在。
- Mapping：候选与批准区分，证据和适用范围必需。正式规则需人工审核，不允许未知状态自动变成完成态。RC01 的 review 字段仅是结构声明，不具审批身份认证效力。
- Exchange：部分覆盖不做破坏性对账；revoke/retire/evict/retract/correct/backfill/invalidate 分离。Delta 目前仅形状草案，无状态应用与原子提交实现。
