# DSH Workbench — T02 工程详细设计准备度审查

状态：2026-12-06 **Theory Complete**（C01–08、图表归档及正式退出均获用户确认）。现行工程交接与退出判定见下方最终记录；原轮次状态为历史。工程未验收，#4 原授权继续，#9–14 proposed。

## 审查依据与限制

权威 [ADP-001–007](ADAPTER-ARCHITECTURE.md)、[生命周期](INTEGRATION-LIFECYCLE.md)、[Business Context](BUSINESS-CONTEXT.md)、[现有 SIM03 任务](CODEX-TASK-01.md)、[SIM02 参考](../reference/S2-SIM02/README.md)、[rc.2 schema](../reference/S2-SIM02/schemas/protocol.json)、[WB-REQ-003 #8](https://github.com/LordVenatagon/dsh-workbench/issues/8) 及 #9–14。此次为仓库文档/协议静态审查，未执行测试或审计未提交的 Codex 工作区。SIM03 继续既有授权，不阻塞其实现；后续任务保持 proposed。

## 工程准备度缺口

| ADP | 可复用基础 | 必须细化的边界 |
| --- | --- | --- |
| 001 | 四平面、Manifest、SourceRef、EntityRef | SDK 生命周期、接口签名/依赖方向、公共组件组合、企业工程输入输出 |
| 002 | 授权发现流程 | Inspector 工具能力、审查会话、脱敏证据格式、接口样本、停止/恢复及人工介入条件 |
| 003 | Assertion、Relation、ExtensionEntity | Platform Profile、Semantic Descriptor、映射规则契约及执行形式、证据关联、个人身份/范围接口 |
| 004 | SIM02 独立 oracle、合规测试 | Builder 与独立验证输入隔离、可复现运行、能力依赖、验收报告与拒绝路径 |
| 005 | Snapshot/Delta/Coverage、SIM02 SQLite、SIM03 HTTP | SDK 与 Runtime 适配、调度/采集事务、游标范围、失败分类、源覆盖与可观察性；以 SIM03 实际交付修订 |
| 006 | Manifest、生命周期原则 | 制品清单/入口、依赖锁、版本检查、实例与用户配置分离、安装/升级事务及迁移恢复 |
| 007 | Feedback、KnowledgeRevision、Diagnostic | 反馈状态与证据、影响定位、差异候选、修订审批与重新执行、纠错传播及失败恢复 |

rc.2 Manifest 仅有 id/version/protocolVersion/dependencies/capabilityKeys；Capability 区分 platform/access/implementation/health/coverage；Coverage 有来源/范围/状态/游标；Assertion 有 ruleRef/ruleVersion 与证据；Feedback、KnowledgeRevision 只具备基础表达。不能据此声称已经拥有完整制品、Inspector、映射执行、评审、生命周期或智能生成契约。新增工程私有资产格式与运行接口不等同扩展 Canonical；涉及核心协议变更需独立 ADR、兼容及回归。

## 建议详细设计顺序（ED，非新增工程任务）

| ID | 交付物 | 对应现有任务 |
| --- | --- | --- |
| ED-01 | 运行时骨架及 SDK 边界：依赖图、最小接口、企业工程目录、实例配置与能力组合、复用 SIM03 切片 | #9 |
| ED-02 | 平台审查工作流：Agent/工具职责、证据记录、授权/脱敏、API Profile、审查状态与停止条件、无文档模拟输入 | #10 |
| ED-03 | 语义与映射资产：具体数据样例、字段/类型/条件/未知、身份与关系、契约版本、确定性执行、编译/加载及扩展消费 | #9/#10/#13 |
| ED-04 | Builder 生成与独立验证：输入/输出工件、可执行生成流程、独立 oracle 样本、报告、批准/拒绝、部分能力启用 | #10 |
| ED-05 | Runtime 执行细化：时序图、同步事务与提交边界、范围/游标、错误处理及并发、健康状态、性能测量 | #9/#14 |
| ED-06 | 企业制品与生命周期：manifest/entrypoint、配置与状态分离、兼容/依赖、升级/回滚/崩溃恢复时序 | #11 |
| ED-07 | 反馈与闭环集成：反馈状态机、修正规则的影响分析、版本切换与事实/Context 纠偏、端到端验收 | #12/#13/#14 |

按顺序细化、交叉依赖回查；不是要求在 Codex 开工前锁死全部实现。优先 ED01–04 明确智能接入生产路径，ED01/05 以 SIM03 实证为依据，不重写基础设施。每轮需用户确认重要接口/契约/责任决策；以同一最小合成企业场景贯穿各轮，再加入独立异构反例。既有 #9–14 是工程任务权威入口；细化后回填相关 Issue 的详细设计链接及具体验收，不另建重复任务。保留 T03 草案，暂不推进。

## 每份详细设计的退出条件

项目统一退出标准为 [GOV-002 / T-DoD](DEVELOPMENT-GOVERNANCE.md#8-gov-002--理论建设完成标准theory-definition-of-done--t-dod)，下列为 T02 的具体检查内容。最终按 TD-01–08 提交证据及 Pass/Open/N/A，用户确认后才可整体 Theory Complete；ED-01–07 的轮数不等于完成度。

- 明确设计基准与已有代码/参考的复用边界；依赖图、输入/输出、数据所有权、关键调用接口及至少一组可审查实例。
- 至少一条完整成功时序、关键失败/取消/恢复路径，说明状态、提交点、幂等和权限边界。
- 给出能从源记录追踪至事实/语义/消费者的具体样本，以及独立预期与反例；验收可执行且不依赖被测实现生成答案。
- 明确需要用户确认的语义/跨模块契约与 Codex 可自主决定的局部实现；接口若尚需实证则标为候选，不把示例当冻结格式。
- 与原 SIM/FR 对齐；更新任务 readiness、依赖和证据位置。不得扩大当前 SIM03 授权，未完成设计和审批不标 ready。

## 贯穿样例：无文档企业需求平台（合成、候选）

建议 ED01–07 共用一个最小真实 HTTP 模拟平台：登录后的需求列表/详情、个人身份、任务关系和部署来源；浏览器操作只能观察获准数据。例：源字段 reqId=REQ-031、status=30、ownerId=U1008、planDate=2026-12-15。不能直接从字段猜语义；独立业务定义及页面证据确认 status=30 表示等待代码审核，planDate 为提测计划。Builder 生成可运行连接、映射规则及描述契约，测试使用独立保留数据与答案；Runtime 不调用模型，读取→映射→校验→提交→Context。之后模拟状态定义改变而 API 结构不变、用户反馈、生成差异候选、独立回放、发布更新与修正消费；不得制造伪业务事件。第二企业用不同状态含义与不同日期归属验证公共复用和语义隔离。具体端点、字段、标准实体实例、错误序列及独立 oracle 在 ED02/03/04 确定，不提前宣称是实装接口。

## 决策边界

总体架构 Accepted，工程详细设计 Proposed；不强制独立微服务、额外模型、专用 DSL 或复杂管理系统。优先免费开源可审计依赖及宿主能力；模型/Agent 是开发阶段能力，不是每次同步依赖。技术选型、文件路径、实现签名、资源阈值以真实工程证据和批准 ADR 决定。当前仅审查和设计，不运行实际平台、变更 schema、生产代码或发布门槛。

## T02 专项成果索引与 T-DoD 追踪

治理：[GOV-002 §8（含 §8.6）](DEVELOPMENT-GOVERNANCE.md)。总体架构：[ADP-001–007](ADAPTER-ARCHITECTURE.md)，保留确认图表。需求：[#8](https://github.com/LordVenatagon/dsh-workbench/issues/8)，任务 #9–14。详细设计资产按下表逐轮登记，最终 TD-01–08 逐项核实；不得按轮数计算完成率。

| 资产 | 状态 | 证据与任务 |
| --- | --- | --- |
| [ED-01 SDK 与模块详细设计](adapter/ED-01-SDK-AND-MODULES.md) | Proposed，用户要求继续，作为工作候选基线；具体契约待确认 | 依赖图、关键接口、执行时序、状态机、合成样例、SDK-01–10 验收设计；#9，TD-02/03/04/05/06/07/08；commit 7254502a06a7574396e1896d00c1faa5b2cc7b11 |
| [ED-02 平台审查与 Profile 契约](adapter/ED-02-PLATFORM-INSPECTION.md) | Accepted design（用户最终确认） | Skill/Controller 工具边界、证据与 Profile 私有契约、三张 Mermaid 图、完整合成请求/响应/JSON 示例、INS-01–12 独立验收；#10；TD-02/03/04/05/06/07/08；commit f474bbf94048b137bac5df0a2d2d39ad27377a73 |
| [ED-03 语义与映射契约](adapter/ED-03-SEMANTICS-AND-MAPPING.md) | Accepted design（用户最终确认） | Descriptor、Mapping、身份/关系、权威解析、授权版本投影、三张 Mermaid 图及 [rc.2 合成输出](adapter/ED-03-example-snapshot.json)，MAP-01–14；#9/#10/#13，衔接 #12；TD-02–08；设计 commit f16ddb556b541466bc3505196a8e650bfb43fa76，fixture commit 7d02bb41dedf02da17c8a40ebc5784fad288b834 |
| [ED-03A/03B 规则增强及技术选型](adapter/ED-03B-MAPPING-ENGINE-ADR.md) | Accepted design（用户最终确认）；工程实证未完成 | 结构化 TypeScript SDK、规则静态元数据、领域函数、Ajv2020、隔离/预算/追溯契约；MAP-15–20、更新 TECH-01–08、两张 Mermaid；#9/#10/#13/#14；commit b78bdb8834674f3f2a5d514b41acddc0d1ed3c11；历史 CEL 方案已替代 |
| [ED-04 智能生成与独立验证](adapter/ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) | Accepted design（用户最终确认）；工程实证未完成 | TS 工程生成 Skill、候选制品/报告/审批契约、独立 oracle 分区与盲测、能力级启用、四张 Mermaid、GEN-01–12；#10 依赖 #9，衔接 #11/#12/#13；TD-02–08；确认 commit 90e09ba6af99ff18072429b5d1ccae96ca6f1f8c |
| [ED-05 Runtime 调度与同步事务](adapter/ED-05-RUNTIME-AND-SYNCHRONIZATION.md) | Accepted design（用户最终确认） | 调度/预算/范围、独立读单元、游标/局部提交、原子事务/撤权、恢复、资源与 RT-01–16、五张 Mermaid；#9/#14，衔接 #11–13；TD-02–08；commit 4375be1605d3a65b3d5a480b985644f2f8dd8c67 |
| [ED-05A 首代性能优先级调整](adapter/ED-05-RUNTIME-AND-SYNCHRONIZATION.md) §12 | Accepted（用户确认） | 基础可用、资源有界、FR11 代表性负载验收保留；深度性能优化后置；TECH07/RT16、#9/#14；commit 8685781144864a64327fbfe9270267a98b3b9b3d |
| [ED-06 企业制品及生命周期](adapter/ED-06-PACKAGE-AND-LIFECYCLE.md) | Accepted design（用户最终确认） | 不可变已编译 npm 风格制品、离线依赖、可信发布与审批、个人实例、兼容/隔离、升级/回滚 journal、四张 Mermaid、PKG-01–14；#11 依赖 #10/#9，衔接 #12–14；TD-02–08；commit 29116ac37cc5ba8ca260f57e23e5c03bea7c549a |
| [ED-07 反馈及语义纠偏](adapter/ED-07-FEEDBACK-AND-EVOLUTION.md) | Accepted design（用户最终确认）；工程实证未完成 | 反馈/影响/修订/纠偏契约、同结构语义漂移、消费者失效、五张 Mermaid、EVO-01–14；#12/#13/#14；TD-02–08；确认 commit 9192bb73982c59829118fca79935ab892cb58872 |

已读治理及 SIM02 源码/协议，SIM03 实际交付待复核；已授权 #4 不受影响，T03 继续暂停。

## 首次整体交接审查（Review Open）

[ED07 纠偏合成样例](adapter/ED-07-example-correction.json)；[T02 工程交接静态审查](adapter/T02-HANDOFF-REVIEW.md)（commit d921aac4d2ad6aec91726c96dfc95da464deceaa）：ED01–07 文档已归档，TD01/05 静态 Pass，TD02/03/04/06/07/08 Open；H01–08 明确决策/契约、验收、图表完整性和实证路径。不进入 T03，不激活 #9–14。

## 最终交接收敛（Review Open）

首选工程阅读入口：[统一工程交接契约与 C01–08 决策表](adapter/T02-INTEGRATION-CONTRACT.md)（最新 commit 9fa0cd531057d3b88f3609ee1e1c58b15810f2de）、[106 项验收矩阵](adapter/T02-ACCEPTANCE-MATRIX.md)（commit 5641c19b25440015e2d058a13266d925c3637a61）、[专项及共享图表索引](adapter/T02-DIAGRAM-INDEX.md)（最新 commit a908d28cc876d29192fbc61e459ec3fbac9b9f68；52 专项 Mermaid、22 共享双语 Mermaid、23 SVG）。保留各 ED 原详细设计、证据与反例；确认后的统一契约解释跨 ED 示例差异，不修改 Core rc.2/原 FR。

[第二次 T-DoD 审查](adapter/T02-HANDOFF-REVIEW.md) §6（commit 8bbc4aa3563b3e48b049269ca4003b3401a7c16b）：TD01/03/04/05/06 静态设计证据 Pass，TD02/07/08 Open；须最终确认关键契约和图表归档完整性，实际 Mermaid 渲染及完整参考回归未验证。#4 原授权不变，#9–14 proposed，T03 暂停，不宣称 Theory Complete。

## 最终退出候选（2026-12-06，待一次性确认）

以 [最终退出审查 §7](adapter/T02-HANDOFF-REVIEW.md)（commit b83c61e1550dd76204eb227a0b9486d0df3db1f0）为当前审查结论；[完整图表索引](adapter/T02-DIAGRAM-INDEX.md) 最新 commit ea056e2560e1791772a4d02a802a3a235652efbe（48 专项 Mermaid、22 共享双语 Mermaid、23 SVG，含原有共享资产；非互异设计主题数）。公开 Snapshot 临时静态复核及 9 个错误变体已记录，未运行正式 reference validator、真实工程测试或图表渲染。

TD01/03/04/05/06 静态设计证据 Pass；TD02/07/08 Open，待 C01–08 与有效图表含义完整性最终确认。无新理论轮次；在确认和 GOV-002 适用项复核前维持 Review Open。#4 原授权继续，#9–14 proposed，T03 暂停。


[最终退出候选审查及并行归档复核](adapter/T02-HANDOFF-REVIEW.md) §7/7.1（commit b549fcff2ea0b28af7ad7d2ff4f710fd8b4236c0）：当前 5 项静态设计 Pass，TD02/07/08 待最终明确确认；实际图形渲染、独立工程测试未验证。停止新增理论轮次，用户确认最新 C01–08、图表有效含义覆盖及理论收尾后依 GOV002 最终判定；#4 不变，#9–14 proposed，T03 暂停。


## 项目负责人最终设计评审报告

[T02 关键设计节点确认稿](adapter/T02-DESIGN-REVIEW-REPORT.md)（commit 9f55a0560fad8aca2a85affac4682ef891863779）：按 C01–08 汇总目标、设计取舍、贯穿业务案例、必须约束/工程自主、实证风险及最终确认项，便于不重复阅读七轮详细设计即可评审。仅评审入口，不替代权威契约或新增功能。当前图表库存以审查 §7.1 为准（52 专项 Mermaid、22 共享双语 Mermaid、23 SVG；本报告导航图为既有架构的引用性概览，不计入独立设计图库存）。仍 Review Open，不扩大工程授权。


## 用户理论评审已通过（2026-12-06）

C01–08 全部认可；[正式统一契约](adapter/T02-INTEGRATION-CONTRACT.md) commit 6f72cb27772f0814261412ffa7254f2272558993；[评审结果及 T-DoD](adapter/T02-HANDOFF-REVIEW.md) §8。ED01–07/TS ADR 的已确认行为为正式设计基线，原候选表述仅历史。TD01/03/04/05/06/07 Pass（设计），TD02/08 仅待归档覆盖及正式退出确认。理论不再扩展；实际测试/渲染及 SIM03 审计限制保留。#4 不变，#9–14 proposed，T03 暂停。

## 正式理论退出 / Theory Complete（2026-12-06）

用户已明确认可全部理论设计、图表归档及已披露限制，并确认正式收尾。[最终 T-DoD 审查 §9](adapter/T02-HANDOFF-REVIEW.md#9-正式理论退出记录final--theory-complete)（commit 193eb85219436936235ffad033c5be3d4c0ea4d8）为当前权威退出结论，TD01–08 全部 Pass（理论设计与归档，非工程验收）；其中 §9.1 固定全部详细设计资产的 blob 版本。[已确认统一契约](adapter/T02-INTEGRATION-CONTRACT.md) commit 75727747b6dae8ea544034922724d8fd0ed58aa6，[验收矩阵](adapter/T02-ACCEPTANCE-MATRIX.md) commit cd56e290f8f1035278cd71ea9c12906c2248e899，[图表索引](adapter/T02-DIAGRAM-INDEX.md) commit ed1f61c83f2dc78939ceb83d857d33086baa775b。保留 106 个验收场景设计、52 专项 Mermaid、22 共享双语 Mermaid、23 SVG 及合成业务样例；评审导航图另计。未验证实际渲染、完整历史视觉稿、正式测试及宿主安全实证。#8 保持 open，#4 原授权不变，#9–14 仍 proposed/open，不新增任务或实施授权。T03 前置理论暂停解除，可作为下一专项另行启动；本次不推进 T03。
