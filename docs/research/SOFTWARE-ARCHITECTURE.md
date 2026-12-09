# WorkNerve — 软件详细设计（现行阅读版）

**历史路径兼容入口（非现行设计正文）。** J06 已迁移至 [正式软件设计](../architecture/software/README.md#j06)。本文件仅保留旧 URL 及章节定位，不维护第二份设计、状态或技术基线。

## J06

[现行章节](../architecture/software/README.md#j06)。

### 1. 产品范围与核心闭环

[现行章节](../architecture/software/README.md#1-产品范围与核心闭环)。

### 2. 目标架构与权威

[现行章节](../architecture/software/README.md#2-目标架构与权威)。

### 3. 现行技术与工程结构

[现行章节](../architecture/software/README.md#3-现行技术与工程结构)。

### 4. 贯穿业务及联合契约

[现行章节](../architecture/software/README.md#4-贯穿业务及联合契约)。

## 领域与共享内核详细设计

[现行章节](../architecture/software/README.md#领域与共享内核详细设计)。

### 5. 决策状态与剩余联合确认

[现行章节](../architecture/software/README.md#5-决策状态与剩余联合确认)。

### 6. 开放风险与失败出口

[现行章节](../architecture/software/README.md#6-开放风险与失败出口)。

### 7. T-DoD 正式退出

[现行章节](../architecture/software/README.md#7-t-dod-正式退出)。

## 原章节链接兼容索引

<details>
<summary>历史路径与章节定位（仅兼容旧链接）</summary>


旧链接使用本文件路径时，以下原章节锚点指向拆卷后的唯一正文；仅为定位，不另立权威。实际旧锚点跳转尚需浏览器验证。如定位异常，可由上方设计卷直达或查看 [完整固定版本](https://github.com/LordVenatagon/dsh-worknerve/blob/8eb59ff28d337503f78fa69b64fd9517ffcec8d6/docs/research/SOFTWARE-ARCHITECTURE.md)。

### 总体结构、技术基线与跨域契约（SW-01–05 / DD-10） · 旧定位

- <a name="总体结构与联合契约"></a> [总体结构与联合契约](../architecture/software/STRUCTURE.md#总体结构与联合契约)
- <a name="11-sw-01-总体软件架构-10convergence--proposed2026-12-08"></a> [11. SW-01 总体软件架构 1.0（Convergence / Proposed，2026-12-08）](../architecture/software/STRUCTURE.md#11-sw-01-总体软件架构-10convergence--proposed2026-12-08)
- <a name="总体架构及首选"></a> [总体架构及首选](../architecture/software/STRUCTURE.md#总体架构及首选)
- <a name="领域责任与权威归属"></a> [领域责任与权威归属](../architecture/software/STRUCTURE.md#领域责任与权威归属)
- <a name="两条主要运行链及一个反馈闭环"></a> [两条主要运行链及一个反馈闭环](../architecture/software/STRUCTURE.md#两条主要运行链及一个反馈闭环)
- <a name="sw-01-结构性验收候选与后续"></a> [SW-01 结构性验收候选与后续](../architecture/software/STRUCTURE.md#sw-01-结构性验收候选与后续)
- <a name="总体架构快速收敛方式proposed2026-12-08"></a> [总体架构快速收敛方式（Proposed，2026-12-08）](../architecture/software/STRUCTURE.md#总体架构快速收敛方式proposed2026-12-08)
- <a name="12-综合技术栈收敛sw-02030405-的共同输入proposed2026-12-08"></a> [12. 综合技术栈收敛（SW-02/03/04/05 的共同输入，Proposed，2026-12-08）](../architecture/software/STRUCTURE.md#12-综合技术栈收敛sw-02030405-的共同输入proposed2026-12-08)
- <a name="现行技术基线收敛"></a> [现行技术基线收敛](../architecture/software/STRUCTURE.md#现行技术基线收敛)
- <a name="综合选型矩阵历史研究候选供对照不是本轮推荐基线"></a> [综合选型矩阵（历史研究候选，供对照，不是本轮推荐基线）](../architecture/software/STRUCTURE.md#综合选型矩阵历史研究候选供对照不是本轮推荐基线)
- <a name="关键取舍的实际证据"></a> [关键取舍的实际证据](../architecture/software/STRUCTURE.md#关键取舍的实际证据)
- <a name="组合结构与最小实际调用历史-effect-first-示意"></a> [组合结构与最小实际调用（历史 Effect-first 示意）](../architecture/software/STRUCTURE.md#组合结构与最小实际调用历史-effect-first-示意)
- <a name="有界实证与收敛条件"></a> [有界实证与收敛条件](../architecture/software/STRUCTURE.md#有界实证与收敛条件)
- <a name="核心选型反向审查复用运行机制不自研通用框架2026-12-08历史-effect-first-研究候选"></a> [核心选型反向审查：复用运行机制，不自研通用框架（2026-12-08，历史 Effect-first 研究候选）](../architecture/software/STRUCTURE.md#核心选型反向审查复用运行机制不自研通用框架2026-12-08历史-effect-first-研究候选)
- <a name="13-软件结构联合收敛sw-02030405accepted-direction--detailed-design-open2026-12-08"></a> [13. 软件结构联合收敛（SW-02/03/04/05，Accepted direction / detailed design Open，2026-12-08）](../architecture/software/STRUCTURE.md#13-软件结构联合收敛sw-02030405accepted-direction--detailed-design-open2026-12-08)
- <a name="1-纵向领域模块化软件包及依赖accepted-direction"></a> [1. 纵向领域模块化、软件包及依赖（Accepted direction）](../architecture/software/STRUCTURE.md#1-纵向领域模块化软件包及依赖accepted-direction)
- <a name="11-物理边界及协议源约束"></a> [1.1 物理边界及协议源约束](../architecture/software/STRUCTURE.md#11-物理边界及协议源约束)
- <a name="2-首选运行拓扑与资源责任"></a> [2. 首选运行拓扑与资源责任](../architecture/software/STRUCTURE.md#2-首选运行拓扑与资源责任)
- <a name="4-实际纵向调用与开放边界"></a> [4. 实际纵向调用与开放边界](../architecture/software/STRUCTURE.md#4-实际纵向调用与开放边界)
- <a name="5-既有工程复用验证与未决"></a> [5. 既有工程复用、验证与未决](../architecture/software/STRUCTURE.md#5-既有工程复用验证与未决)
- <a name="6-dd0109-联合结构复审与可执行依赖约束proposed-refinement2026-12-09"></a> [6. DD01–09 联合结构复审与可执行依赖约束（Proposed refinement，2026-12-09）](../architecture/software/STRUCTURE.md#6-dd0109-联合结构复审与可执行依赖约束proposed-refinement2026-12-09)
- <a name="61-零基反向审查及物理边界"></a> [6.1 零基反向审查及物理边界](../architecture/software/STRUCTURE.md#61-零基反向审查及物理边界)
- <a name="phase-iii-j02-总体架构反向收敛2026-12-09proposed--待用户确认"></a> [Phase III J02 总体架构反向收敛（2026-12-09；Proposed / 待用户确认）](../architecture/software/STRUCTURE.md#phase-iii-j02-总体架构反向收敛2026-12-09proposed--待用户确认)
- <a name="62-联合内部-dag运行时双向协作不是源码循环"></a> [6.2 联合内部 DAG：运行时双向协作不是源码循环](../architecture/software/STRUCTURE.md#62-联合内部-dag运行时双向协作不是源码循环)
- <a name="621-三处结构风险的具体软件实现accepted-direction2026-12-09"></a> [6.2.1 三处结构风险的具体软件实现（Accepted direction，2026-12-09）](../architecture/software/STRUCTURE.md#621-三处结构风险的具体软件实现accepted-direction2026-12-09)
- <a name="63-代码门禁及成熟机制对照"></a> [6.3 代码门禁及成熟机制对照](../architecture/software/STRUCTURE.md#63-代码门禁及成熟机制对照)
- <a name="64-实际源码承接静态事实迁移授权与顺序下一轮单审"></a> [6.4 实际源码承接（静态事实；迁移授权与顺序下一轮单审）](../architecture/software/STRUCTURE.md#64-实际源码承接静态事实迁移授权与顺序下一轮单审)
- <a name="65-跨模块接口与数据契约一致性审查启动--proposed2026-12-09"></a> [6.5 跨模块接口与数据契约一致性审查（启动 / Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#65-跨模块接口与数据契约一致性审查启动--proposed2026-12-09)
- <a name="651-第一轮r-101-端到端变化版本契约与并发proposed2026-12-09"></a> [6.5.1 第一轮：R-101 端到端变化、版本契约与并发（Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#651-第一轮r-101-端到端变化版本契约与并发proposed2026-12-09)
- <a name="652-第二轮纠偏制品切换撤权的联合契约proposed2026-12-09"></a> [6.5.2 第二轮：纠偏、制品切换、撤权的联合契约（Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#652-第二轮纠偏制品切换撤权的联合契约proposed2026-12-09)
- <a name="653-第三轮可信应用入口命令查询分页订阅及凭据收敛proposed2026-12-09"></a> [6.5.3 第三轮：可信应用入口、命令、查询、分页、订阅及凭据收敛（Proposed，2026-12-09）](../architecture/software/STRUCTURE.md#653-第三轮可信应用入口命令查询分页订阅及凭据收敛proposed2026-12-09)
- <a name="654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选"></a> [6.5.4 Phase III J03 统一接口落点与联合审查（2026-12-09；Proposed / Review-ready 候选）](../architecture/software/STRUCTURE.md#654-phase-iii-j03-统一接口落点与联合审查2026-12-09proposed--review-ready-候选)

### 共享内核详细设计（DD-01–03） · 旧定位

- <a name="14-dd-01-数据内核与持久化详细设计phase-ii-审计方向已确认2026-12-09未达-theory-complete"></a> [14. DD-01 数据内核与持久化详细设计（Phase II 审计方向已确认，2026-12-09；未达 Theory Complete）](../architecture/software/KERNELS.md#14-dd-01-数据内核与持久化详细设计phase-ii-审计方向已确认2026-12-09未达-theory-complete)
- <a name="1-数据库选择与部署"></a> [1. 数据库选择与部署](../architecture/software/KERNELS.md#1-数据库选择与部署)
- <a name="2-数据结构及所有权私有-schema-候选"></a> [2. 数据结构及所有权（私有 schema 候选）](../architecture/software/KERNELS.md#2-数据结构及所有权私有-schema-候选)
- <a name="3-data-kernel--transaction-的代码位置和接口"></a> [3. Data Kernel + Transaction 的代码位置和接口](../architecture/software/KERNELS.md#3-data-kernel--transaction-的代码位置和接口)
- <a name="4-commit-projection-and-fault-behavior"></a> [4. Commit, projection, and fault behavior](../architecture/software/KERNELS.md#4-commit-projection-and-fault-behavior)
- <a name="5-example-and-test-gates-same-c08perfrp2ep"></a> [5. Example and test gates (same C08/PER/FR/P2/EP)](../architecture/software/KERNELS.md#5-example-and-test-gates-same-c08perfrp2ep)
- <a name="6-dd-012-字段关系索引及数据生命周期2026-12-09-phase-ii-收敛设计"></a> [6. DD-01.2 字段、关系、索引及数据生命周期（2026-12-09 Phase II 收敛设计）](../architecture/software/KERNELS.md#6-dd-012-字段关系索引及数据生命周期2026-12-09-phase-ii-收敛设计)
- <a name="61-键类型与表约束"></a> [6.1 键、类型与表约束](../architecture/software/KERNELS.md#61-键类型与表约束)
- <a name="62-最小关系及索引设计"></a> [6.2 最小关系及索引设计](../architecture/software/KERNELS.md#62-最小关系及索引设计)
- <a name="63-提交命令及并发"></a> [6.3 提交命令及并发](../architecture/software/KERNELS.md#63-提交命令及并发)
- <a name="effect--nodesqlite-实际集成2026-12-09proposed--工程实施候选"></a> [Effect / node:sqlite 实际集成（2026-12-09；Proposed / 工程实施候选）](../architecture/software/KERNELS.md#effect--nodesqlite-实际集成2026-12-09proposed--工程实施候选)
- <a name="64-数据生命周期和恢复"></a> [6.4 数据生命周期和恢复](../architecture/software/KERNELS.md#64-数据生命周期和恢复)
- <a name="65-phase-ii-审计证据工程探针与-t-dod"></a> [6.5 Phase II 审计证据、工程探针与 T-DoD](../architecture/software/KERNELS.md#65-phase-ii-审计证据工程探针与-t-dod)
- <a name="15-dd-02-authorization-kernel-与授权数据投影详细设计reviewed--working-baseline2026-12-08"></a> [15. DD-02 Authorization Kernel 与授权数据投影详细设计（Reviewed / working baseline，2026-12-08）](../architecture/software/KERNELS.md#15-dd-02-authorization-kernel-与授权数据投影详细设计reviewed--working-baseline2026-12-08)
- <a name="1-权威及执行边界"></a> [1. 权威及执行边界](../architecture/software/KERNELS.md#1-权威及执行边界)
- <a name="2-记录输入及决策契约"></a> [2. 记录、输入及决策契约](../architecture/software/KERNELS.md#2-记录输入及决策契约)
- <a name="phase-ii-a-候选身份证明持续许可及收窄ak-ab"></a> [Phase II-A 候选：身份、证明、持续许可及收窄（AK-A/B）](../architecture/software/KERNELS.md#phase-ii-a-候选身份证明持续许可及收窄ak-ab)
- <a name="3-授权投影算法与接口"></a> [3. 授权投影算法与接口](../architecture/software/KERNELS.md#3-授权投影算法与接口)
- <a name="phase-ii-a-候选授权派生及隐藏世界等价ak-c"></a> [Phase II-A 候选：授权派生及隐藏世界等价（AK-C）](../architecture/software/KERNELS.md#phase-ii-a-候选授权派生及隐藏世界等价ak-c)
- <a name="4-撤权并发与-agent-交付"></a> [4. 撤权、并发与 Agent 交付](../architecture/software/KERNELS.md#4-撤权并发与-agent-交付)
- <a name="phase-ii-a-候选交付语义与宿主边界ak-d"></a> [Phase II-A 候选：交付语义与宿主边界（AK-D）](../architecture/software/KERNELS.md#phase-ii-a-候选交付语义与宿主边界ak-d)
- <a name="5-文件结构承接-13不新增包"></a> [5. 文件结构（承接 §13，不新增包）](../architecture/software/KERNELS.md#5-文件结构承接-13不新增包)
- <a name="6-贯穿样例与独立验收"></a> [6. 贯穿样例与独立验收](../architecture/software/KERNELS.md#6-贯穿样例与独立验收)
- <a name="16-dd-03-reactive-kernel-响应式业务内核详细设计reviewed--working-baseline2026-12-08"></a> [16. DD-03 Reactive Kernel 响应式业务内核详细设计（Reviewed / working baseline，2026-12-08）](../architecture/software/KERNELS.md#16-dd-03-reactive-kernel-响应式业务内核详细设计reviewed--working-baseline2026-12-08)
- <a name="1-运行职责通道及技术边界"></a> [1. 运行职责、通道及技术边界](../architecture/software/KERNELS.md#1-运行职责通道及技术边界)
- <a name="2-计算身份依赖索引和精确失效"></a> [2. 计算身份、依赖索引和精确失效](../architecture/software/KERNELS.md#2-计算身份依赖索引和精确失效)
- <a name="phase-ii-a-候选最小影响定位契约"></a> [Phase II-A 候选：最小影响定位契约](../architecture/software/KERNELS.md#phase-ii-a-候选最小影响定位契约)
- <a name="3-接口基准和执行批次"></a> [3. 接口、基准和执行批次](../architecture/software/KERNELS.md#3-接口基准和执行批次)
- <a name="phase-ii-a-候选可靠消费版本及积压"></a> [Phase II-A 候选：可靠消费、版本及积压](../architecture/software/KERNELS.md#phase-ii-a-候选可靠消费版本及积压)
- <a name="runtime--reactive--perception-实际纵向集成2026-12-09proposed"></a> [Runtime / Reactive / Perception 实际纵向集成（2026-12-09；Proposed）](../architecture/software/KERNELS.md#runtime--reactive--perception-实际纵向集成2026-12-09proposed)
- <a name="4-时间驱动持久化和反例"></a> [4. 时间驱动、持久化和反例](../architecture/software/KERNELS.md#4-时间驱动持久化和反例)
- <a name="5-文件组织验收和后续边界"></a> [5. 文件组织、验收和后续边界](../architecture/software/KERNELS.md#5-文件组织验收和后续边界)
- <a name="联合接口审查与证据边界候选"></a> [联合接口审查与证据边界（候选）](../architecture/software/KERNELS.md#联合接口审查与证据边界候选)

### 业务上下文、接入运行与感知（DD-04–06） · 旧定位

- <a name="17-dd-04-business-context-业务上下文详细设计phase-ii-审计方向已归档2026-12-09联合退出-open"></a> [17. DD-04 Business Context 业务上下文详细设计（Phase II 审计方向已归档，2026-12-09；联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#17-dd-04-business-context-业务上下文详细设计phase-ii-审计方向已归档2026-12-09联合退出-open)
- <a name="0-phase-ii-b-独立审计收敛2026-12-09"></a> [0. Phase II-B 独立审计收敛（2026-12-09）](../architecture/software/BUSINESS-DOMAINS.md#0-phase-ii-b-独立审计收敛2026-12-09)
- <a name="1-职责与组件"></a> [1. 职责与组件](../architecture/software/BUSINESS-DOMAINS.md#1-职责与组件)
- <a name="2-实际接口与查询模型"></a> [2. 实际接口与查询模型](../architecture/software/BUSINESS-DOMAINS.md#2-实际接口与查询模型)
- <a name="3-查询执行及分页缓存语义"></a> [3. 查询执行及分页/缓存语义](../architecture/software/BUSINESS-DOMAINS.md#3-查询执行及分页缓存语义)
- <a name="4-按消费者组织上下文"></a> [4. 按消费者组织上下文](../architecture/software/BUSINESS-DOMAINS.md#4-按消费者组织上下文)
- <a name="5-context-change-index-与订阅可靠性"></a> [5. Context Change Index 与订阅可靠性](../architecture/software/BUSINESS-DOMAINS.md#5-context-change-index-与订阅可靠性)
- <a name="6-软件文件和验收"></a> [6. 软件文件和验收](../architecture/software/BUSINESS-DOMAINS.md#6-软件文件和验收)
- <a name="18-dd-05-adapter-runtime-软件详细设计phase-ii-审计方向已确认2026-12-09联合退出-open"></a> [18. DD-05 Adapter Runtime 软件详细设计（Phase II 审计方向已确认，2026-12-09；联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#18-dd-05-adapter-runtime-软件详细设计phase-ii-审计方向已确认2026-12-09联合退出-open)
- <a name="0-phase-ii-b-独立审计收敛2026-12-09方向已获用户确认"></a> [0. Phase II-B 独立审计收敛（2026-12-09，方向已获用户确认）](../architecture/software/BUSINESS-DOMAINS.md#0-phase-ii-b-独立审计收敛2026-12-09方向已获用户确认)
- <a name="1-运行拓扑模块与信任"></a> [1. 运行拓扑、模块与信任](../architecture/software/BUSINESS-DOMAINS.md#1-运行拓扑模块与信任)
- <a name="2-身份采集策略与调度"></a> [2. 身份、采集策略与调度](../architecture/software/BUSINESS-DOMAINS.md#2-身份采集策略与调度)
- <a name="3-读单元执行接口流水线及状态"></a> [3. 读单元执行接口、流水线及状态](../architecture/software/BUSINESS-DOMAINS.md#3-读单元执行接口流水线及状态)
- <a name="4-采集能力与提交边界"></a> [4. 采集能力与提交边界](../architecture/software/BUSINESS-DOMAINS.md#4-采集能力与提交边界)
- <a name="5-文件组织及现有工程承接"></a> [5. 文件组织及现有工程承接](../architecture/software/BUSINESS-DOMAINS.md#5-文件组织及现有工程承接)
- <a name="6-真实业务形态的合成示例与验收"></a> [6. 真实业务形态的合成示例与验收](../architecture/software/BUSINESS-DOMAINS.md#6-真实业务形态的合成示例与验收)
- <a name="19-dd-06-perception-engine-软件详细设计phase-ii-审计候选已归档2026-12-09联合退出-open"></a> [19. DD-06 Perception Engine 软件详细设计（Phase II 审计候选已归档，2026-12-09；联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#19-dd-06-perception-engine-软件详细设计phase-ii-审计候选已归档2026-12-09联合退出-open)
- <a name="0-phase-ii-b-独立审计收敛2026-12-09候选归档联合退出-open"></a> [0. Phase II-B 独立审计收敛（2026-12-09，候选归档，联合退出 Open）](../architecture/software/BUSINESS-DOMAINS.md#0-phase-ii-b-独立审计收敛2026-12-09候选归档联合退出-open)
- <a name="1-模块与计算图"></a> [1. 模块与计算图](../architecture/software/BUSINESS-DOMAINS.md#1-模块与计算图)
- <a name="2-个人范围与渐进策略实现"></a> [2. 个人范围与渐进策略实现](../architecture/software/BUSINESS-DOMAINS.md#2-个人范围与渐进策略实现)
- <a name="21-企业知识承接与个人策略预览detailed-design-candidate2026-12-08"></a> [2.1 企业知识承接与个人策略预览（Detailed design candidate，2026-12-08）](../architecture/software/BUSINESS-DOMAINS.md#21-企业知识承接与个人策略预览detailed-design-candidate2026-12-08)
- <a name="3-信号影响及计算接口"></a> [3. 信号、影响及计算接口](../architecture/software/BUSINESS-DOMAINS.md#3-信号影响及计算接口)
- <a name="4-三类观察生命周期及持久身份"></a> [4. 三类观察生命周期及持久身份](../architecture/software/BUSINESS-DOMAINS.md#4-三类观察生命周期及持久身份)
- <a name="5-提醒恢复与终态退出的原子处理"></a> [5. 提醒、恢复与终态退出的原子处理](../architecture/software/BUSINESS-DOMAINS.md#5-提醒恢复与终态退出的原子处理)
- <a name="6-贯穿样例及-atlas-输出"></a> [6. 贯穿样例及 Atlas 输出](../architecture/software/BUSINESS-DOMAINS.md#6-贯穿样例及-atlas-输出)
- <a name="7-文件布局和验收"></a> [7. 文件布局和验收](../architecture/software/BUSINESS-DOMAINS.md#7-文件布局和验收)

### Agent Binding 与宿主桥接（DD-07） · 旧定位

- <a name="20-dd-07-agent-binding--host-bridge-软件详细设计phase-ii-审计候选已归档2026-12-09待确认联合退出-open"></a> [20. DD-07 Agent Binding & Host Bridge 软件详细设计（Phase II 审计候选已归档，2026-12-09；待确认，联合退出 Open）](../architecture/software/BINDING.md#20-dd-07-agent-binding--host-bridge-软件详细设计phase-ii-审计候选已归档2026-12-09待确认联合退出-open)
- <a name="1-职责与宿主装配"></a> [1. 职责与宿主装配](../architecture/software/BINDING.md#1-职责与宿主装配)
- <a name="phase-ii-候选原生装配与可信边界hb-ad"></a> [Phase II 候选：原生装配与可信边界（HB-A/D）](../architecture/software/BINDING.md#phase-ii-候选原生装配与可信边界hb-ad)
- <a name="2-长期-binding默认-workscope本轮-attribution"></a> [2. 长期 Binding、默认 WorkScope、本轮 Attribution](../architecture/software/BINDING.md#2-长期-binding默认-workscope本轮-attribution)
- <a name="phase-ii-候选实际输入与执行归因hb-b"></a> [Phase II 候选：实际输入与执行归因（HB-B）](../architecture/software/BINDING.md#phase-ii-候选实际输入与执行归因hb-b)
- <a name="3-双向定位及真实-dsh-消费"></a> [3. 双向定位及真实 DSH 消费](../architecture/software/BINDING.md#3-双向定位及真实-dsh-消费)
- <a name="4-活动观察可靠恢复与证据"></a> [4. 活动观察、可靠恢复与证据](../architecture/software/BINDING.md#4-活动观察可靠恢复与证据)
- <a name="phase-ii-候选原生-jobactivationtodo-与产物hb-c"></a> [Phase II 候选：原生 Job、Activation、Todo 与产物（HB-C）](../architecture/software/BINDING.md#phase-ii-候选原生-jobactivationtodo-与产物hb-c)
- <a name="5-软件组织与工程接缝"></a> [5. 软件组织与工程接缝](../architecture/software/BINDING.md#5-软件组织与工程接缝)
- <a name="phase-ii-候选启动重载与版本兼容"></a> [Phase II 候选：启动、重载与版本兼容](../architecture/software/BINDING.md#phase-ii-候选启动重载与版本兼容)
- <a name="6-贯穿案例及验收"></a> [6. 贯穿案例及验收](../architecture/software/BINDING.md#6-贯穿案例及验收)
- <a name="phase-ii-综合证据风险与退出"></a> [Phase II 综合证据、风险与退出](../architecture/software/BINDING.md#phase-ii-综合证据风险与退出)

### 企业接入治理与知识演进（DD-08） · 旧定位

- <a name="21-dd-08-integration--evolution-软件详细设计proposed2026-12-09"></a> [21. DD-08 Integration & Evolution 软件详细设计（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#21-dd-08-integration--evolution-软件详细设计proposed2026-12-09)
- <a name="1-责任平面和代码归属"></a> [1. 责任平面和代码归属](../architecture/software/INTEGRATION-EVOLUTION.md#1-责任平面和代码归属)
- <a name="2-首次接入及成员使用路径"></a> [2. 首次接入及成员使用路径](../architecture/software/INTEGRATION-EVOLUTION.md#2-首次接入及成员使用路径)
- <a name="21-实际软件实现路径原生-agent--专项工程工具--可执行工程proposed"></a> [2.1 实际软件实现路径：原生 Agent + 专项工程工具 + 可执行工程（Proposed）](../architecture/software/INTEGRATION-EVOLUTION.md#21-实际软件实现路径原生-agent--专项工程工具--可执行工程proposed)
- <a name="22-skill-工程结构原生装配与独立评估proposed2026-12-09"></a> [2.2 Skill 工程结构、原生装配与独立评估（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#22-skill-工程结构原生装配与独立评估proposed2026-12-09)
- <a name="23-skill-专业认知任务步骤和完成条件proposed2026-12-09"></a> [2.3 Skill 专业认知、任务步骤和完成条件（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#23-skill-专业认知任务步骤和完成条件proposed2026-12-09)
- <a name="24-skl-001--产品-skill-新增与演进规范"></a> [2.4 SKL-001 — 产品 Skill 新增与演进规范](../architecture/software/INTEGRATION-EVOLUTION.md#24-skl-001--产品-skill-新增与演进规范)
- <a name="25-企业模型能力差异与外部评测知识缓存accepted-direction-offline-first--record-only-v1-accepted-direction--detailed-design-open2026-12-09"></a> [2.5 企业模型能力差异与外部评测知识缓存（Accepted direction: offline-first / record-only V1 Accepted direction / detailed design Open，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#25-企业模型能力差异与外部评测知识缓存accepted-direction-offline-first--record-only-v1-accepted-direction--detailed-design-open2026-12-09)
- <a name="251-网络隔离优先公共数据离线发布与内网模型评估implementation-proposed"></a> [2.5.1 网络隔离优先：公共数据离线发布与内网模型评估（implementation Proposed）](../architecture/software/INTEGRATION-EVOLUTION.md#251-网络隔离优先公共数据离线发布与内网模型评估implementation-proposed)
- <a name="3-企业知识和个人策略的交互及反馈分流"></a> [3. 企业知识和个人策略的交互及反馈分流](../architecture/software/INTEGRATION-EVOLUTION.md#3-企业知识和个人策略的交互及反馈分流)
- <a name="4-接口与本地事务承接"></a> [4. 接口与本地事务承接](../architecture/software/INTEGRATION-EVOLUTION.md#4-接口与本地事务承接)
- <a name="5-精确知识修订升级及失败恢复"></a> [5. 精确知识修订、升级及失败恢复](../architecture/software/INTEGRATION-EVOLUTION.md#5-精确知识修订升级及失败恢复)
- <a name="6-贯穿实例与独立验收"></a> [6. 贯穿实例与独立验收](../architecture/software/INTEGRATION-EVOLUTION.md#6-贯穿实例与独立验收)
- <a name="7-dd-08-结构性复审与工程接缝收敛proposed2026-12-09"></a> [7. DD-08 结构性复审与工程接缝收敛（Proposed，2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#7-dd-08-结构性复审与工程接缝收敛proposed2026-12-09)
- <a name="phase-ii-b-独立审计收敛2026-12-09"></a> [Phase II-B 独立审计收敛（2026-12-09）](../architecture/software/INTEGRATION-EVOLUTION.md#phase-ii-b-独立审计收敛2026-12-09)

### 产品体验与工作台融合（DD-09） · 旧定位

- <a name="22-dd-09-experience--workbench-integration-软件详细设计proposed2026-12-09"></a> [22. DD-09 Experience & Workbench Integration 软件详细设计（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#22-dd-09-experience--workbench-integration-软件详细设计proposed2026-12-09)
- <a name="0-phase-ii-dd-09-独立审计接手2026-12-09review-ready--联合退出-open"></a> [0. Phase II DD-09 独立审计接手（2026-12-09；Review-ready / 联合退出 Open）](../architecture/software/WORKBENCH.md#0-phase-ii-dd-09-独立审计接手2026-12-09review-ready--联合退出-open)
- <a name="1-gov-003-结构对照与目标结构"></a> [1. GOV-003 结构对照与目标结构](../architecture/software/WORKBENCH.md#1-gov-003-结构对照与目标结构)
- <a name="2-前端状态数据订阅与可信交互的实际结构"></a> [2. 前端状态、数据订阅与可信交互的实际结构](../architecture/software/WORKBENCH.md#2-前端状态数据订阅与可信交互的实际结构)
- <a name="3-本轮验收设计与下轮边界"></a> [3. 本轮验收设计与下轮边界](../architecture/software/WORKBENCH.md#3-本轮验收设计与下轮边界)
- <a name="4-dd-092-atlas-engine统一场景坐标手势与局部渲染proposed2026-12-09"></a> [4. DD-09.2 Atlas Engine：统一场景、坐标、手势与局部渲染（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#4-dd-092-atlas-engine统一场景坐标手势与局部渲染proposed2026-12-09)
- <a name="41-目标结构与渲染分工"></a> [4.1 目标结构与渲染分工](../architecture/software/WORKBENCH.md#41-目标结构与渲染分工)
- <a name="42-坐标系统与场景契约"></a> [4.2 坐标系统与场景契约](../architecture/software/WORKBENCH.md#42-坐标系统与场景契约)
- <a name="43-手势仲裁与镜头事务"></a> [4.3 手势仲裁与镜头事务](../architecture/software/WORKBENCH.md#43-手势仲裁与镜头事务)
- <a name="44-事件布局聚合与虚拟窗口"></a> [4.4 事件布局、聚合与虚拟窗口](../architecture/software/WORKBENCH.md#44-事件布局聚合与虚拟窗口)
- <a name="45-帧调度动效错误出口及测试"></a> [4.5 帧调度、动效、错误出口及测试](../architecture/software/WORKBENCH.md#45-帧调度动效错误出口及测试)
- <a name="5-dd-093-开放业务空间跨模块定位与会话原生融合proposed2026-12-09"></a> [5. DD-09.3 开放业务空间、跨模块定位与会话原生融合（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#5-dd-093-开放业务空间跨模块定位与会话原生融合proposed2026-12-09)
- <a name="51-结构对照及四种独立生命周期"></a> [5.1 结构对照及四种独立生命周期](../architecture/software/WORKBENCH.md#51-结构对照及四种独立生命周期)
- <a name="52-开放-capability-使用及组件贡献合同"></a> [5.2 开放 capability 使用及组件贡献合同](../architecture/software/WORKBENCH.md#52-开放-capability-使用及组件贡献合同)
- <a name="53-locator-coordinator解析打开验证返回"></a> [5.3 Locator coordinator：解析、打开、验证、返回](../architecture/software/WORKBENCH.md#53-locator-coordinator解析打开验证返回)
- <a name="54-会话中的业务组件本地-ui-和模型上下文严格分离"></a> [5.4 会话中的业务组件：本地 UI 和模型上下文严格分离](../architecture/software/WORKBENCH.md#54-会话中的业务组件本地-ui-和模型上下文严格分离)
- <a name="55-工程组织贯穿实例与验收"></a> [5.5 工程组织、贯穿实例与验收](../architecture/software/WORKBENCH.md#55-工程组织贯穿实例与验收)
- <a name="56-源码级深度融合资源组织及宿主体验可替换逻辑方向-accepted--具体技术设计-open2026-12-09"></a> [5.6 源码级深度融合、资源组织及宿主体验可替换（逻辑方向 Accepted / 具体技术设计 Open，2026-12-09）](../architecture/software/WORKBENCH.md#56-源码级深度融合资源组织及宿主体验可替换逻辑方向-accepted--具体技术设计-open2026-12-09)
- <a name="57-深度融合的公共装配技术接缝proposed专项技术设计-open2026-12-09"></a> [5.7 深度融合的公共装配技术接缝（Proposed；专项技术设计 Open，2026-12-09）](../architecture/software/WORKBENCH.md#57-深度融合的公共装配技术接缝proposed专项技术设计-open2026-12-09)
- <a name="6-dd-094-业务交互可信确认与恢复proposed2026-12-09"></a> [6. DD-09.4 业务交互、可信确认与恢复（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#6-dd-094-业务交互可信确认与恢复proposed2026-12-09)
- <a name="61-用户入口与任务组织"></a> [6.1 用户入口与任务组织](../architecture/software/WORKBENCH.md#61-用户入口与任务组织)
- <a name="62-可信预览和确认复用-owner-契约不将聊天回答当凭证"></a> [6.2 可信预览和确认：复用 owner 契约，不将聊天回答当凭证](../architecture/software/WORKBENCH.md#62-可信预览和确认复用-owner-契约不将聊天回答当凭证)
- <a name="63-企业接入复用已批准资产与未知平台两条路径"></a> [6.3 企业接入：复用已批准资产与未知平台两条路径](../architecture/software/WORKBENCH.md#63-企业接入复用已批准资产与未知平台两条路径)
- <a name="64-个人感知结构化预览直接操作和可逆版本"></a> [6.4 个人感知：结构化预览、直接操作和可逆版本](../architecture/software/WORKBENCH.md#64-个人感知结构化预览直接操作和可逆版本)
- <a name="65-诊断反馈恢复与交互状态归属"></a> [6.5 诊断、反馈、恢复与交互状态归属](../architecture/software/WORKBENCH.md#65-诊断反馈恢复与交互状态归属)
- <a name="66-代码承接与独立验收"></a> [6.6 代码承接与独立验收](../architecture/software/WORKBENCH.md#66-代码承接与独立验收)
- <a name="7-dd-095-前端工程闭环装配及-dd0109-联合执行proposed2026-12-09"></a> [7. DD-09.5 前端工程闭环、装配及 DD01–09 联合执行（Proposed，2026-12-09）](../architecture/software/WORKBENCH.md#7-dd-095-前端工程闭环装配及-dd0109-联合执行proposed2026-12-09)
- <a name="71-运行组合与生命周期"></a> [7.1 运行组合与生命周期](../architecture/software/WORKBENCH.md#71-运行组合与生命周期)
- <a name="72-前后端联合执行与一致性"></a> [7.2 前后端联合执行与一致性](../architecture/software/WORKBENCH.md#72-前后端联合执行与一致性)
- <a name="721-host-bridge--context--presentation-联合交付收敛2026-12-09proposed"></a> [7.2.1 Host Bridge / Context / Presentation 联合交付收敛（2026-12-09；Proposed）](../architecture/software/WORKBENCH.md#721-host-bridge--context--presentation-联合交付收敛2026-12-09proposed)
- <a name="73-联合纵向验收不是新-fr"></a> [7.3 联合纵向验收（不是新 FR）](../architecture/software/WORKBENCH.md#73-联合纵向验收不是新-fr)
- <a name="74-实际代码承接与剩余收敛"></a> [7.4 实际代码承接与剩余收敛](../architecture/software/WORKBENCH.md#74-实际代码承接与剩余收敛)

### 工程迁移、并行建设与验收（DD-11–12 / J04–05） · 旧定位

- <a name="工程建设与交付验收"></a> [工程建设与交付验收](../architecture/software/ENGINEERING.md#工程建设与交付验收)
- <a name="66-dd-11-工程迁移路径与建设顺序accepted-direction-architecture-skeleton-first--implementation-proposed2026-12-09"></a> [6.6 DD-11 工程迁移路径与建设顺序（Accepted direction: architecture skeleton first / implementation Proposed，2026-12-09）](../architecture/software/ENGINEERING.md#66-dd-11-工程迁移路径与建设顺序accepted-direction-architecture-skeleton-first--implementation-proposed2026-12-09)
- <a name="661-实际工程与复用判定"></a> [6.6.1 实际工程与复用判定](../architecture/software/ENGINEERING.md#661-实际工程与复用判定)
- <a name="662-迁移的可执行顺序与失败出口"></a> [6.6.2 迁移的可执行顺序与失败出口](../architecture/software/ENGINEERING.md#662-迁移的可执行顺序与失败出口)
- <a name="663-数据迁移和切换规则不批准破坏性迁移"></a> [6.6.3 数据迁移和切换规则（不批准破坏性迁移）](../architecture/software/ENGINEERING.md#663-数据迁移和切换规则不批准破坏性迁移)
- <a name="664-phase-iii-j04-并行建设与合流契约proposed2026-12-09"></a> [6.6.4 Phase III J04 并行建设与合流契约（Proposed，2026-12-09）](../architecture/software/ENGINEERING.md#664-phase-iii-j04-并行建设与合流契约proposed2026-12-09)
- <a name="665-退出条件与下一轮"></a> [6.6.5 退出条件与下一轮](../architecture/software/ENGINEERING.md#665-退出条件与下一轮)
- <a name="67-dd-12-统一测试验收及工程交接review-candidate2026-12-09"></a> [6.7 DD-12 统一测试、验收及工程交接（Review candidate，2026-12-09）](../architecture/software/ENGINEERING.md#67-dd-12-统一测试验收及工程交接review-candidate2026-12-09)
- <a name="671-证据结构与复用"></a> [6.7.1 证据结构与复用](../architecture/software/ENGINEERING.md#671-证据结构与复用)
- <a name="672-现有验收-id-的追溯索引不复制规范"></a> [6.7.2 现有验收 ID 的追溯（索引，不复制规范）](../architecture/software/ENGINEERING.md#672-现有验收-id-的追溯索引不复制规范)
- <a name="673-测试如何实际执行复用-r-101-与-xcon-的原预期"></a> [6.7.3 测试如何实际执行（复用 R-101 与 XCON 的原预期）](../architecture/software/ENGINEERING.md#673-测试如何实际执行复用-r-101-与-xcon-的原预期)
- <a name="674-工程任务退出与证据交付"></a> [6.7.4 工程任务退出与证据交付](../architecture/software/ENGINEERING.md#674-工程任务退出与证据交付)
- <a name="6741-phase-iii-j05-验证执行与独立证据收敛proposed2026-12-09"></a> [6.7.4.1 Phase III J05 验证执行与独立证据收敛（Proposed，2026-12-09）](../architecture/software/ENGINEERING.md#6741-phase-iii-j05-验证执行与独立证据收敛proposed2026-12-09)
- <a name="675-独立审核前的成果入口及初步-t-dod-自查"></a> [6.7.5 独立审核前的成果入口及初步 T-DoD 自查](../architecture/software/ENGINEERING.md#675-独立审核前的成果入口及初步-t-dod-自查)
- <a name="6751-phase-ii-b-联合审计交接j01052026-12-09review-ready--联合退出-open"></a> [6.7.5.1 Phase II-B 联合审计交接（J01–05，2026-12-09；Review-ready / 联合退出 Open）](../architecture/software/ENGINEERING.md#6751-phase-ii-b-联合审计交接j01052026-12-09review-ready--联合退出-open)
- <a name="6752-phase-iii-j01-权威合流登记2026-12-09部分核验open"></a> [6.7.5.2 Phase III J01 权威合流登记（2026-12-09；部分核验，Open）](../architecture/software/ENGINEERING.md#6752-phase-iii-j01-权威合流登记2026-12-09部分核验open)
- <a name="676-历史独立审计启动说明已由-phase-iii-j06-接续保留历史"></a> [6.7.6 历史独立审计启动说明（已由 Phase III J06 接续；保留历史）](../architecture/software/ENGINEERING.md#676-历史独立审计启动说明已由-phase-iii-j06-接续保留历史)

### 软件架构研究与历史演进证据（§1–10） · 旧定位

- <a name="研究与历史演进证据"></a> [研究与历史演进证据](SOFTWARE-RESEARCH.md#研究与历史演进证据)
- <a name="worknerve--正式软件架构源码研究"></a> [WorkNerve — 正式软件架构源码研究](SOFTWARE-RESEARCH.md#worknerve--正式软件架构源码研究)
- <a name="探索方式2026-12-08用户明确"></a> [探索方式（2026-12-08，用户明确）](SOFTWARE-RESEARCH.md#探索方式2026-12-08用户明确)
- <a name="1-内核宿主与模块组织"></a> [1. 内核、宿主与模块组织](SOFTWARE-RESEARCH.md#1-内核宿主与模块组织)
- <a name="固定源码证据"></a> [固定源码证据](SOFTWARE-RESEARCH.md#固定源码证据)
- <a name="综合候选未确认"></a> [综合候选（未确认）](SOFTWARE-RESEARCH.md#综合候选未确认)
- <a name="2-第一大版本完整闭环反向约束用户明确目标具体设计-proposed"></a> [2. 第一大版本完整闭环反向约束（用户明确目标，具体设计 Proposed）](SOFTWARE-RESEARCH.md#2-第一大版本完整闭环反向约束用户明确目标具体设计-proposed)
- <a name="3-长期演进反向检验与插件sdk-源码研究"></a> [3. 长期演进反向检验与插件、SDK 源码研究](SOFTWARE-RESEARCH.md#3-长期演进反向检验与插件sdk-源码研究)
- <a name="源码证据固定提交"></a> [源码证据（固定提交）](SOFTWARE-RESEARCH.md#源码证据固定提交)
- <a name="综合候选三类扩展不构建万能插件"></a> [综合候选：三类扩展，不构建万能插件](SOFTWARE-RESEARCH.md#综合候选三类扩展不构建万能插件)
- <a name="4-dsh-原生软件架构与-worknerve-宿主承接"></a> [4. DSH 原生软件架构与 WorkNerve 宿主承接](SOFTWARE-RESEARCH.md#4-dsh-原生软件架构与-worknerve-宿主承接)
- <a name="原生架构证据"></a> [原生架构证据](SOFTWARE-RESEARCH.md#原生架构证据)
- <a name="综合宿主候选"></a> [综合宿主候选](SOFTWARE-RESEARCH.md#综合宿主候选)
- <a name="第一大版本-dsh-native-深度融合策略accepted-direction2026-12-08"></a> [第一大版本 DSH-native 深度融合策略（Accepted direction，2026-12-08）](SOFTWARE-RESEARCH.md#第一大版本-dsh-native-深度融合策略accepted-direction2026-12-08)
- <a name="5-扩大源码对照运行资源数据提交权限与持久工作流research--proposed"></a> [5. 扩大源码对照：运行资源、数据提交、权限与持久工作流（Research / Proposed）](SOFTWARE-RESEARCH.md#5-扩大源码对照运行资源数据提交权限与持久工作流research--proposed)
- <a name="反证后候选结构"></a> [反证后候选结构](SOFTWARE-RESEARCH.md#反证后候选结构)
- <a name="6-数据内核首选设计proposed2026-12-08"></a> [6. 数据内核首选设计（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#6-数据内核首选设计proposed2026-12-08)
- <a name="源码机制与取舍"></a> [源码机制与取舍](SOFTWARE-RESEARCH.md#源码机制与取舍)
- <a name="首选关系型事务真源--类型化关系网络--有界变更日志--授权投影"></a> [首选：关系型事务真源 + 类型化关系网络 + 有界变更日志 + 授权投影](SOFTWARE-RESEARCH.md#首选关系型事务真源--类型化关系网络--有界变更日志--授权投影)
- <a name="写与读接口草案私有-typescript-示意复用-c08-原类型"></a> [写与读接口草案（私有 TypeScript 示意，复用 C08 原类型）](SOFTWARE-RESEARCH.md#写与读接口草案私有-typescript-示意复用-c08-原类型)
- <a name="贯穿业务反例合成"></a> [贯穿业务反例（合成）](SOFTWARE-RESEARCH.md#贯穿业务反例合成)
- <a name="7-响应式业务内核与增量传播proposed2026-12-08"></a> [7. 响应式业务内核与增量传播（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#7-响应式业务内核与增量传播proposed2026-12-08)
- <a name="实际源码对照"></a> [实际源码对照](SOFTWARE-RESEARCH.md#实际源码对照)
- <a name="运行结构"></a> [运行结构](SOFTWARE-RESEARCH.md#运行结构)
- <a name="贯穿案例时间为合成例"></a> [贯穿案例（时间为合成例）](SOFTWARE-RESEARCH.md#贯穿案例时间为合成例)
- <a name="8-授权与-business-context-软件结构proposed2026-12-08"></a> [8. 授权与 Business Context 软件结构（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#8-授权与-business-context-软件结构proposed2026-12-08)
- <a name="源码证据与取舍"></a> [源码证据与取舍](SOFTWARE-RESEARCH.md#源码证据与取舍)
- <a name="软件结构与责任"></a> [软件结构与责任](SOFTWARE-RESEARCH.md#软件结构与责任)
- <a name="贯穿例及独立验收候选"></a> [贯穿例及独立验收候选](SOFTWARE-RESEARCH.md#贯穿例及独立验收候选)
- <a name="9-atlas-观察空间与前端内核proposed2026-12-08"></a> [9. Atlas 观察空间与前端内核（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#9-atlas-观察空间与前端内核proposed2026-12-08)
- <a name="源码证据"></a> [源码证据](SOFTWARE-RESEARCH.md#源码证据)
- <a name="结构与数据所有权"></a> [结构与数据所有权](SOFTWARE-RESEARCH.md#结构与数据所有权)
- <a name="坐标手势状态与实际调用链"></a> [坐标、手势、状态与实际调用链](SOFTWARE-RESEARCH.md#坐标手势状态与实际调用链)
- <a name="验收与边界"></a> [验收与边界](SOFTWARE-RESEARCH.md#验收与边界)
- <a name="开放业务空间与跨模块能力接口用户明确泛化方向具体结构-proposed"></a> [开放业务空间与跨模块能力接口（用户明确泛化方向，具体结构 Proposed）](SOFTWARE-RESEARCH.md#开放业务空间与跨模块能力接口用户明确泛化方向具体结构-proposed)
- <a name="会话作为开放业务交互空间用户提出方向proposed"></a> [会话作为开放业务交互空间（用户提出方向，Proposed）](SOFTWARE-RESEARCH.md#会话作为开放业务交互空间用户提出方向proposed)
- <a name="10-性能架构与-rust-混合实现研究proposed2026-12-08"></a> [10. 性能架构与 Rust 混合实现研究（Proposed，2026-12-08）](SOFTWARE-RESEARCH.md#10-性能架构与-rust-混合实现研究proposed2026-12-08)
- <a name="语言选型深入对照与主语言决策accepted-direction2026-12-08"></a> [语言选型深入对照与主语言决策（Accepted direction，2026-12-08）](SOFTWARE-RESEARCH.md#语言选型深入对照与主语言决策accepted-direction2026-12-08)


</details>
