# T02 工程交接静态审查 — ED01–07 / T-DoD

日期：2026-12-06。状态：Review Open（非 Theory Complete / Task Ready）。按 [GOV-002 §8](../DEVELOPMENT-GOVERNANCE.md) blob 3303b7003af350fcc8a65413cec8d93f43a7be38，作者从未参与讨论的实施者视角进行仓库静态复核；没有独立 Agent 实际审查、编译、真实宿主测试或 Mermaid 渲染。原 #4 授权继续，#9–14 proposed，T03 暂停。

## 1. 基准与可定位证据

| 资产（仓库相对路径） | 本次回读 blob | Mermaid 数量/主要验收 |
| --- | --- | --- |
| [总体架构](../ADAPTER-ARCHITECTURE.md) | fee48b99f22c4c85426ea215a4e361c53e977fd9 | 3 |
| [ED01](ED-01-SDK-AND-MODULES.md) | 649fc5701668491e1df3250a43fbb9407bedb9cf | 3，SDK01–10 |
| [ED02](ED-02-PLATFORM-INSPECTION.md) | 6b97700b73b1cbd322cd16ccf7a12f3d37e9416a | 3，INS01–12 |
| [ED03/03A](ED-03-SEMANTICS-AND-MAPPING.md) | 4852edb9993bc9627151801d88876f0ac5fd8df6 | 4，MAP01–20（15–20 为文字用例，待统一矩阵） |
| [ED03B](ED-03B-MAPPING-ENGINE-ADR.md) | 3df60851e6590eb72ce6d233faf00b4057036a9b | 2，TECH01–08；TS 为唯一常规规则路线 |
| [ED04](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md) | 6a1d24fe0b4b35757fca48244fdc1531a13219f3 | 4，GEN01–12 |
| [ED05/05A](ED-05-RUNTIME-AND-SYNCHRONIZATION.md) | 95293113569d8382ab45c85debdb19c30dfa9214 | 5，RT01–16 |
| [ED06](ED-06-PACKAGE-AND-LIFECYCLE.md) | 1082afff943d3cdb6e721c9802b132c941de183a | 4，PKG01–14 |
| [ED07](ED-07-FEEDBACK-AND-EVOLUTION.md) | f84f7e8e1b4e0b7b0d2009f7494228e14710f654 | 5，EVO01–14 |
| [ED03 Snapshot](ED-03-example-snapshot.json) | 41f09267b2b5d2688a20bc2f1ff03eeb4fcfe33b | 合成公开样例，回读 JSON；本轮按 rc.2 做临时结构检查无发现错误，未运行完整 validator |
| [ED07 纠偏样例](ED-07-example-correction.json) | commit 05b30a7e6928ee576cf58d83370e2bb9ad4f1eeb | 合成独立预期设计（非 Canonical 数据、非隐藏 oracle） |

ED 详细设计现有 30 个 Mermaid 图源，总体架构另有 3 个。数量仅作为库存，不能证明聊天确认图表全部归档或图源可渲染。已读 rc.2 schema blob 943f53f97df6ddc1e965c9e77eeba790d4eeab0b、validate.py 22b24f05b9da9d6d291d33652a3f2e7af8d888ab；临时结构检查不是 Draft202012Validator 或真实语义回归。#4 回读仍 open/Ready，未声明测试完成。当前无法核实 Codex 尚未提交的本地成果。

## 2. 从交接者角度的权威顺序与接口闭环（候选收敛）

上位：已确认 Architecture/SEM/FR/GOV；详细实现解释优先最新确认的 ADR 与 ED 专项契约；不得用旧例子覆盖新决策。核心 schema 不改。
```mermaid
flowchart LR
 A["获准源/ED02 证据 Profile"] --> B["ED04 Builder · ED03B TS SDK"]
 B --> V["独立 Oracle / 报告 / 审批"]
 V --> P["ED06 精确不可变制品"]
 P --> R["ED01/05 Runtime · Broker / ReadPort"]
 R --> M["ED03B Mapper · authorized input"]
 M --> S["ED05 trusted commit<br/>facts + evidence + lineage + cursor + receipt"]
 S --> X["ED03 authorized Context"]
 X --> F["ED07 feedback / impact"]
 R --> F
 F --> B
 P -.->|"fresh generation / compatibility"| R
 F -.->|"knowledge correction plan"| S
```
| 跨模块 | 权威/实现约束 |
| --- | --- |
| ED01→ED02→ED05 | Connector 仅 ReadPort；Profile 证据、批准及实际个人授权分开；页内 token 不等于跨轮 cursor |
| ED01→ED03B→ED05 | Mapper.map 为纯逻辑边界；以异步受控执行器适配，不要求同线程；固定授权 inputs/views、clock、候选及诊断；无提交权 |
| ED01→ED05 | 默认完整单元提交，ED05 §4 仅已证明独立正向例外；旧 SDK03 失败判据适用于无独立批准的单元 |
| ED03→ED05→ED07 | Registry 版本精确，Store 原子 lineage；修订重算使用当前授权，knowledge 不冒充 business |
| ED04→ED06 | Report/approval 绑定最终待安装的精确制品，不批准另一次未核验的重构建；install≠enable≠auth |
| ED06→ED05 | generation 约束运行制品；accessEpoch 约束真实当前授权；恢复生成新 token，不恢复撤权 |
| ED07→Context | 已知错误不能继续作为可信 stale；撤权优先；修正后缓存/订阅失效；T03/T04 完整行为留后续 |

## 3. 剩余关键缺口、责任和出口

| ID | 发现/影响 | 最小解决路径与责任 |
| --- | --- | --- |
| H01 | ED01/02/03/05/06/07 状态仍 Proposed；仅 TS、ED04 方向、ED05A 明确确认。不能将继续视为全部批准。 | 作者汇总关键决策供用户确认；确认后改索引及权威设计，非自动激活工程 |
| H02 | 私有 type 示例跨 ED 名称及字段不完全统一（Result 错误分类、MappingInput/Output 候选、operation/stream、artifact identity）；Delta.key 为 string 但现有已读参考未证明统一编码。 | 在一个最小交接契约补齐权威逻辑类型、错误/身份/collection key 与 capability slice 规则；复核 SIM03 已有键函数，若无则提议无歧义元组编码，经过回归及用户确认。不改 rc.2 |
| H03 | 同结构漂移需核实流程适用/有效时间；已知错误隔离、修订和新版激活之间缺统一 generation/knowledge invalidation 交接入口。 | 以 ED07 §4–5 与 ED05/06 栅栏为基准，统一受影响 group 的隔离/解禁/修正提交及可验证竞态，#12/#13 执行；不造事件或覆盖新业务事实 |
| H04 | 实际 Windows/宿主不可信 TS 隔离、可信代码政策、浏览器桥、离线分发及可信发布机制均未实证。 | #9/#10/#11 各自有界验证；可信审计路径与真正不可信隔离路径严格区分；无隔离/许可则 blocked，重大替代路线经 ADR。不能用签名/lint/worker 替代安全。#4 结果先复核 |
| H05 | ED03 Snapshot 仅静态检查；公开 ED02/03/07 例子不是盲测。MAP15–20 尚需独立用例表统一、验收命令/runner 未实装。 | 补统一验收矩阵及跨模块端到端期望、完整 reference validator 实测与真实 #9–14 测试；隐藏 oracle 由独立验收方先固定封存，不能由 Builder 创建答案；T-DoD 审设计，工程通过另计 |
| H06 | 30+3 图源已定位；早期聊天有效的模块图/四资产四平面、细分反馈/生命周期、部分展示图还未逐项比对归档，图源未实际渲染。 | 依据 GOV002 §8.6 逐项清点确认图，补缺失 Mermaid/原图，记录被替代关系与渲染证据。不能将总图当全部图表 |
| H07 | #4 SIM03 真实交付基准与现有生产 SDK 未核实；旧 ADP007 末尾曾称七轮理论收尾，#8 顶部仍有理论 Accepted 表述。 | 明确方向 Accepted、详细设计审查 Open、工程 #9–14 proposed；更新 #8/路线并引用本审查；实际 #4 验收后按行为复用，不重写 |
| H08 | 原生 Project/sub-issue/dependency 关系当前以 Issue 文本维护。 | 沿 #3 的授权路径补齐；不重复创建已有任务，不阻塞逻辑设计审查 |

## 4. 工程依赖与独立交接

```mermaid
flowchart TD
 S["#4 SIM03 · 原授权"] --> A["#9 SIM04 · SDK/异构/同步"]
 A --> B["#10 SIM05 · Inspector/Builder/独立验证"]
 B --> C["#11 SIM06 · 制品/生命周期"]
 B --> D["#12 反馈/修订"]
 C --> D
 A --> E["#13 SIM07 · Context/语义消费"]
 B --> E
 C --> E
 D --> E
 A --> F["#14 SIM08 · 综合可靠性"]
 C --> F
 D --> F
 E --> F
```
#9–14 原依赖及 proposed 状态不变。#5 真实 GitHub 只读验证为另一路候选；FR12/13 与 Atlas/真实宿主另行授权。性能按 ED05A 基础可用，深度优化后置。各任务输出基准及交付 SHA、实际命令/环境、测试通过/失败/跳过、独立证据、变更/ADR/限制；不得因理论审查启动工程。

## 5. T-DoD 首次整体验证（静态）

| TD | 结论 | 证据与退出条件 |
| --- | --- | --- |
| TD-01 | Pass（静态范围） | ROADMAP/ADP、ED01–07 §范围；需求最高观察维度、个人授权、只读、指定接入；非目标明确 |
| TD-02 | Open | ED01–07 模块与闭环明确；H06 图表完整性仍待核实，H03 跨模块控制入口需收敛 |
| TD-03 | Open | ED 私有契约与 rc.2 分离；H02/H03 核心交接契约未统一 |
| TD-04 | Open | 各 ED 时序/状态/失败及恢复已设计；H03 隔离与切换竞态合并检查，H04 验证边界 |
| TD-05 | Pass（静态设计） | ED02-A、ED03-A/B、ED05/06/07 连贯合成案例、反例与公开成熟机制；非真实验收 |
| TD-06 | Open | SDK/INS/MAP/TECH/GEN/RT/PKG/EVO 已有设计；H05 统一用例/验收路径及跨模块断言需补齐；真实测试未执行，不把工程测试当理论退出唯一条件 |
| TD-07 | Open | 已确认 TS、ED04、ED05A；H01/H02/H03/H04 重大决策/验证分支待确认 |
| TD-08 | Open | 文档、任务、样例与索引均可定位；H06/H07、独立接手审查和用户确认未完成 |

结论：ED01–07 计划内文档已归档；T02 仍 Review Open，不开始 T03。下一步只做交接收敛及成果完整性补齐，不开启新理论分支、不无限扩展；重大决策用户确认后再次 TD-01–08 复核，才可标记 Theory Complete。工程实证仍按原任务和 FR 独立验收。
