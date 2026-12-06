# Atlas 4.5.6 迁移覆盖账本（RC02–RC05 综合迭代）

数据来源：冻结原始 HTML 真实 Chromium 运行提取（默认、500项）；非真实企业业务。参见 `evidence/extraction.txt`, `coverage.json`, `projection.json`。原交接包哈希验证通过。

|原始来源|候选标准归属|本轮证据|
|---|---|---|
|data.id/name/copy/status/group/stage/lifeState|Requirement + 多维状态 + groupLabel|迁移；516项核心投影对照|
|instances|StageInstance + sequence + Milestone|57实例（每组）；不伪造普通需求执行历史|
|plan/actual|Milestone|99/3003；期限对照|
|changes/forecast/risk|ScheduleRevision、Milestone.forecast、Risk|3/197修订、2/42预测、3/43风险；未知原因不补造|
|scopeCatalog|work.scope + relations|33/60；范围边界非实际执行时间|
|scope rows|活动、缺陷、交付物或已有范围引用|100/388行均有合法对象目标|
|segments|work.status-period|86/350叶层；45/69父层区间尚未独立转换，待验证聚合是否无损|
|peopleDirectory|Person|18/18；teamLabel不是组织成员关系证明|
|requirementPeople、scopeAssignment、bugPeople、systemPeople|责任关系候选|283/1593条责任关系；包含原型展示逻辑推导，不是独立正式企业授权事实|
|artifacts|Document + ArtifactVersion|13/16（每组）；正文留原始记录，尚无真实授权阅读|
|changeEvents|legacy-fixture Event|153/2753；保留原始身份/文案/日期；未全部映射标准事件类型|
|catalog44.refs|projection-links + Event.related|139/614位置引用可解析；精确 UI 锚点仍在投影映射|
|expected|仅用于测试|516项归档/下一节点、3096项期限0差异|

Sidecar 仅用于验证、补齐遗漏与原型回放；不是正式协议、生产数据源或伪装为标准化的扩展。原始根层日期使用 UTC 日历日，深层轨迹按原型的模拟分钟语义换算。实际企业必须遵守真实来源精度。
