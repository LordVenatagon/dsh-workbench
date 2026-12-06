# DSH Workbench · S1 RC02–RC05 多轮深化

**交付版本：Canonical Protocol 1.0.0-rc.2（综合迭代包）**。RC02–RC05 指本轮覆盖的建设方向，不代表四个已经独立验收、发布的协议版本。不是正式 1.0，不改变 Architecture Baseline 1.0 或 Atlas 4.5.6。原 RC01 工程保持不变。

## 1. 已实际实现与验证

- JSON Schema Draft 2020-12：60 个定义、31 个标准实体类型、180 条顶层字段注册项；另有一个合成企业扩展类型示例。新增受信任注册表下的企业实体/属性扩展、状态区间和业务观察范围。
- `registry/field-semantics.json`：180 条候选字段语义、必要性、缺失语义、权威原则、基数；不是完整逐属性正反样本或真实企业词汇。
- `validate.py`：结构、引用、命名空间、身份绑定、包含关系循环、时间区间、状态维度、类型化事实属性路径、实体与解析一致性、证据引用、本地/Agent/推断不覆盖标准企业正式事实的部分约束。`FactQuality` 独立表达可用性、新鲜度、一致性和访问；仅为结构/语义检查，不是实际访问授权系统。
- `extract_deep.py`：在 Chromium 中运行原始冻结 HTML，从实际 JS 数据提取默认与500项样本。10个原交接文件 SHA256 全部通过，无采集到的 JS pageerror；以独立 `set_content` 文档运行，未验证实际宿主 origin。模拟业务时钟及身份不代表真实企业。
- `migrate_atlas.py`：需求、阶段、里程碑、计划修订、预测、风险、人员、系统、交付物、版本、缺陷、观察范围、内部活动及叶层状态区间。默认 403 实体/388 关系/153 事件；500项 4588 实体/1989 关系/2753 事件。范围边界不当作执行起止，旧计划值仅保留为已观察修订，不声称一定是原始计划。事件以历史 fixture ID 保存，不当作生产身份。
- `projection.py`：仅使用标准快照重新计算 Atlas 归档、下一节点及六阶段期限，与原型浏览器实测期望比较；516 项需求、3096 个阶段期限结果，0 差异。仅限此观察 profile、模拟时钟及本轮选择的业务规则，不是通用生命周期引擎、视觉回归或全部前端等价。
- `audit_coverage.py`：两组样本各11项覆盖检查。所有100/388个深层行均有合法目标；139/614个事件位置引用均可解析；原型的131/419条轨迹区间中86/350条叶层区间已转换，45/69条带子空间的父层行区间不独立转换，尚未验证可无损重建。文档正文、部分角色/统计及投影定位信息仍保留在原始 sidecar，不能视为已完成标准化。
- `exchange.py`：内存参考 Store，集合级事务候选、完整图校验、原子提交、重复提交、版本冲突、版本缺口重同步要求、撤权 epoch 更换与拒绝旧在途增量、历史回填与知识修正事件隔离。没有实现持久化、网络同步、真实授权、全局缓存清理或多进程并发。
- `semantic.py`：合成状态样本确定性归一化，按平台实例/对象类型/流程版本匹配；必须存在外部可信批准清单，候选规则不运行；未知/冲突不强行映射。当前是精确条件匹配参考，不是完整跨来源或一对多生命周期推理执行器。
- `resolution.py`：属性级来源优先策略参考：来源证据校验、同级冲突、未知、拒绝推断与本地权威；需由可信调用者提供策略和证据，尚未与真实授权、策略签名及 Runtime 集成。
- 55 项 unittest 全部通过，其中包含12个合成语义场景的子测试；`evidence/tests-final.txt` 是最终运行日志。此前 P2.1 的526项 Node 测试没有在本轮重跑。

## 2. 复现方式

Python + jsonschema 是当前验证工具，不决定正式生产语言。版本见 `evidence/environment.txt`。本地复现需有 Python、jsonschema；重新提取需 Playwright 与 Chromium。`extract_deep.py` 当前使用 Linux Chromium 路径 `/usr/bin/chromium`，Windows 下需调整为实际安装路径；无需为了普通校验安装浏览器。

在工程根目录执行：

```sh
python build_schema.py
python registry/build_semantics.py
python migrate_atlas.py atlas-mapping/default-legacy-sidecar.json default
python migrate_atlas.py atlas-mapping/stress500-legacy-sidecar.json stress500
python projection.py
python audit_coverage.py
python -m unittest discover -s tests -v
```

如需从冻结原型重新提取两组样本（会覆盖 sidecar）：

```sh
python extract_deep.py reference/DSH-Workbench-Scope-Atlas-4.5.6.html
```

之后重新运行迁移、投影及测试。随包附上原始两份交接文档、Architecture Baseline 1.0 和冻结 HTML；原始截图不重复打包。`evidence/baseline-checks.txt` 记录本轮对原始完整交接包的校验。`SHA256SUMS.txt` 为本次工程包各文件完整性清单，不代表发布者签名。

## 3. 核心文件

|文件|用途|
|---|---|
|`schemas/protocol.json`|机器契约候选|
|`registry/field-semantics.json`|字段语义候选|
|`registry/extension-registry.json`|可信注册表示例；由调用方提供并验证，不应接受任意网络输入|
|`fixtures/default.json`, `stress500.json`|标准化模拟快照|
|`fixtures/semantic-cases.json`|合成异构语义验证样本|
|`atlas-mapping/*-legacy-sidecar.json`|原型提取事实及期望，不属于生产协议|
|`atlas-mapping/*-projection-links.json`|原型行/事件位置与标准对象映射|
|`projection.py`, `audit_coverage.py`|核心投影与覆盖检查|
|`validate.py`, `exchange.py`, `semantic.py`, `resolution.py`|候选校验/运行规则参考|
|`evidence/`|真实测试、提取及对照日志|
|`OPEN-GATES.md`|未完成事项及下一阶段出口|

## 4. 主要取舍

1. 现阶段优先建立正确性参考实现，不提前承诺生产存储、性能或部署架构。
2. 类型注册为受控基础类型继承；Schema 的开放 ExtensionEntity 分支必须与 `validate_snapshot` 的可信注册表检查同时使用，单独使用裸 JSON Schema 不足以验证企业扩展。
3. Scope 是来源业务观察范围，不是重复的业务实体生命周期；原型行本身不是每一行都要成为新业务实体。
4. 状态多维事实可使用点分属性路径（例如 `state.execution`），只允许已注册的实际属性，不允许任意表达式或数组路径。
5. 原型时间轴的根层日期保留日历日，深层以原型 `scopeDate` 的分钟分辨率换算模拟 UTC 时间；原始小数坐标保留。该换算绝不能直接用于真实来源时间精度推断。
6. 增量集合级提交是参考契约；撤权使用新的可信授权快照和 epoch，而不是让任意 Adapter 声明获得或撤销权限；该参考实现只有内存隔离。
7. 正式业务状态映射需要人工核实；合成 approvals 仅模拟可信审批输入，不是实际审查签名或企业发布系统。
