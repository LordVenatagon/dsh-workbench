# MR-001 — DSH Workbench 市场价值、竞品与潜力研究

- 日期：2026-12-06；状态：Research / Exploratory（已授权归档，非已批准的产品变更）。
- 基准：归档前 main commit `3152bf78a93392fdf5f5d96996f93f1eabd52d84`；[产品愿景](../../PRODUCT-VISION.md)、[路线图](../../PRODUCT-ROADMAP.md)、[GOV-001/002](../../DEVELOPMENT-GOVERNANCE.md)、[项目 README](../../../README.md)。
- 范围：需求真实性、竞争重合、市场表现、用户切入、技术壁垒、风险、市场验证。外部公开资料于 2026-12-06 检索；未做竞品实装、外部用户访谈、商业尽调或自身收入验证。本文不新增工程任务、不修改第一代边界、不重启 T03、不替代 T-DoD。
- 证据约定：调查＝回答者样本统计；官方文档＝厂商公开能力；市场披露＝公司自报历史值；推断＝待验证判断；未知＝资料不足，不能推定功能不存在。

## 1. 结论

值得继续建设，但不是市场空白。底层问题广泛存在，产品独立价值尚需验证。现有目标是以需求为入口、不替换企业源系统，将权威业务事实、事件、关系与 Agent 活动和交付证据连接，供人及 Agent 持续消费。第一代 Connected Perception 仅承诺真实授权环境验证的可信感知、基础任务及会话关联、Adapter/Context 等既定范围；完整 L2–L4 UI、写入、调度、团队共享观察属于后续方向。

研究候选定位：**Business-Aware Agent Workspace / Business Context Infrastructure**（业务感知型 Agent 工作空间 / 业务上下文基础设施）。不是新的 Jira，不是通用 Agent 编排平台，也不只是统一搜索或效能看板。Port 和 Atlassian Rovo 是最接近的竞争方向；Unblocked 是 Context 直接参照；DevLake、Airbyte 是数据和接入参照。尚未在本次搜索中发现一个在个人需求中心、异构企业语义、适配资产生命周期和 Agent 执行证据上完全等价的公开产品；搜索非穷尽，不能宣称独一无二。

原讨论主观评分（非统计、非融资估值）：需求真实性 9/10、目标用户痛点 9/10、趋势契合 9/10、差异潜力 8/10、技术壁垒潜力 8/10、进入容易度 4/10、当前商业成熟度 2/10。评分仅保留为历史判断，不用于验收。

## 2. 痛点的证据

| 调查 | 指标 | 结果 |
|---|---|---:|
| Stack Overflow 2026 [S1–S3] | 开始/完成任务之后才发现重要上下文（至少有时） | 约 79% |
| 同上，障碍题 n=12,374，多选 | 信息不完整 / 过时 / 工具过多 | 63.2% / 56.5% / 53.4% |
| 同上 | 团队拥有不同事实版本 / 不知道权威来源 | 25.4% / 18.4% |
| 同上，上下文管理题 n=12,039，多选 | 独立文档记录提示或上下文 / 重开 AI 会话 | 53.9% / 45.0% |
| 同上 | 问同事 / 跨工具搜索 / 跨工具复制粘贴 | 38.0% / 33.2% / 32.7% |
| Atlassian 2026 [S4]，超过 1,500 名软件从业者 | AI 加快交付 / 研发摩擦未下降或增加 | 87% / 72% |

两项调查支持信息、上下文及组织协作摩擦的普遍性，但不证明多数开发者需要本产品，也不能直接用于估算目标企业数量。Atlassian 为厂商研究；不同题目样本与统计口径不能相加。OpenAI Symphony [S11] 进一步展示 Issue 驱动编排的真实工程动机，不能外推为所有用户均遇到会话失控。原讨论的社区反馈主题包括多会话状态、复制上下文、人工阻塞、任务关系、结果回流；本次归档未重新取得具体 Reddit 帖子及可核实样本，故只保留为待验证的访谈线索，不作定量证据。

```mermaid
flowchart TD
 A[Agent 执行能力增强] --> B[个人同时推进更多任务]
 B --> C[业务、会话、交付证据更加分散]
 C --> D[协调与上下文维护成为潜在瓶颈]
 D --> E[可信感知与共享业务上下文]
 E --> F[人与 Agent 围绕同一业务目标工作]
```

这是待验证的因果假设，而不是调查已证明的因果关系。

## 3. 核心竞品

| 产品 | 核心重合 | 差异及需要验证的反例 | 证据 |
|---|---|---|---|
| Port | Ocean、Blueprint/Entity、Context Lake、Agent 管理、治理、工作流、AI 辅助接入 | 组织平台工程和 AI 软件工厂入口，可配置为需求中心；不能假定其不支持个人视图或纠偏，需对照真实自研 API 与适配生命周期 | S5–S7 |
| Atlassian Jira + Rovo | Teamwork Graph、工作项关联、Agent sessions、阻塞/审核状态、跨工具上下文 | 强 Jira 生态入口；不替换企业既有需求系统的接入成本和私有部署可行性需对照 | S8 |
| Unblocked | 研发上下文引擎、跨系统索引、相关性及权限、人与 Agent 共用 | 主要面向研发知识与上下文；未证实其结构化需求生命周期和正式状态权威是否等价 | S9 |
| Glean | 企业图谱、连接器、权限、统一 AI 上下文和 Agent | 面向通用企业知识与工作 AI；个人研发需求时间线、企业业务阶段语义需验证 | S10 |
| Linear | 工作项、Agent Session、活动、Claude Code/Codex 编码会话 | 原生工作项系统；若客户已采用 Linear，重合很高；异构企业需求系统不迁移的方案需对照 | S12 |
| Apache DevLake | 工具层到领域层、插件、标准模型、转换与跨系统关系 | 核心是研发数据及效能分析，不等于个人工作空间；可以作为协议和 Adapter 实现对照 | S13 |

定性矩阵（● 核心公开方向或 DSH 设计目标；◐ 部分重合；— 非核心方向；? 不足以判断。不是实装功能清单；单元格为分析推断，需以文档/试验补充）：

| 维度 | DSH 目标 | Port | Rovo | Unblocked | Glean | Linear | DevLake |
|---|---|---|---|---|---|---|---|
| 不替换源系统 | ● | ● | ◐ | ● | ● | ◐ | ● |
| 异构接入 | ● | ● | ● | ● | ● | ◐ | ● |
| 统一领域模型 | ● | ● | ● | ◐ | ◐ | ◐ | ● |
| 企业语义扩展 | ● | ● | ◐ | ◐ | ◐ | ◐ | ◐ |
| AI 辅助接入 | ● | ● | ? | ? | ? | — | ◐ |
| 个人需求感知 | ● | ◐ | ● | ◐ | ◐ | ● | ◐ |
| 业务时间线 | ● | ◐ | ● | — | — | ● | ◐ |
| Agent 业务上下文 | ● | ● | ● | ● | ● | ● | — |
| Agent 会话关联 | ● | ● | ● | ◐ | ◐ | ● | — |
| 执行证据关联 | ● | ● | ● | ◐ | ◐ | ● | ◐ |
| 权限治理 | ● | ● | ● | ● | ● | ● | ◐ |
| 独立 Adapter 演进 | ● | ◐ | ? | ? | ? | — | ◐ |

### Port 深度对照

```mermaid
flowchart LR
 subgraph D[DSH 设计目标]
 D1[Adaptive Adapter] 
 D2[Canonical Protocol]
 D3[Canonical Store]
 D4[Business Context]
 D5[Perception Engine]
 D6[Agent Activity Bridge]
 D7[Workbench]
 end
 subgraph P[Port 公开概念]
 P1[Ocean Integration]
 P2[Blueprints / Entities]
 P3[Context Lake]
 P4[Context API / MCP]
 P5[Catalog / Scorecards]
 P6[Agent Management]
 P7[Developer Portal]
 end
 D1 -.- P1
 D2 -.- P2
 D3 -.- P3
 D4 -.- P4
 D5 -.- P5
 D6 -.- P6
 D7 -.- P7
```

仅映射概念职责，不宣称契约等价。Port 已公开 AI 辅助创建模型、引导接入、自定义 Ocean、错误诊断/修正建议以及映射恢复能力 [S5–S7]。因此 AI 生成 Adapter 或自动纠偏本身并非空白，T02 应对照独立验证、人工核实、制品共享、回滚及真实企业语义成本。差异候选：以个人需求和变化为入口；不要求迁移企业需求系统；以事实权威和业务意义而非连接成功为准；个人渐进接入、企业批准资产复用与每人独立授权。需在相同场景下证明优势。

### 相邻产品与技术雷达

| 对象 | 对照方向 | 状态 |
|---|---|---|
| OpenAI Symphony | Issue 驱动 Agent 运行与编排 | 官方规范 S11；优先借鉴而非重建 |
| Unified Dev | 本地个人 Agent 工作空间、Worktree、GitHub Issue | AGPL-3.0 项目，自报许可与功能 S14 |
| Airbyte | OpenAPI/API 文档驱动 Connector Builder AI | S15；不等于企业业务语义验证 |
| Backstage | 开源开发者门户与插件生态 | 下一轮验证 |
| Factory | Agent 执行和研发自动化 | 下一轮验证 |
| PingCode | 研发工作项、定制流程、测试及 CI/CD 集成 | S16 |
| 阿里云云效、飞书项目 | 国内企业研发协作及流程 | 下一轮核实正式文档、研究及权限部署模式 |

不将竞品作为已批准依赖；复用前核查许可、可审计性、内网兼容与实际成本。

## 4. 市场表现与规模边界

| 公司 | 历史公开披露 | 能支持的有限结论 |
|---|---|---|
| Glean | 2026-05-28 宣布 ARR 达 3 亿美元 [S17]；存在用量计费口径 [S18] | 企业上下文存在商业需求，不等于 DSH 市场规模 |
| Linear | 2026 年公司披露超过 4 万家付费公司，净收入留存率 177% [S19] | 工作项体验及客户扩展具有商业价值；非当前精确计数 |
| Port | 公开宣布 C 轮融资 1 亿美元、估值 8 亿美元 [S20] | 投资市场关注平台型研发基础设施；融资/估值不等于营收 |
| Unblocked | 厂商描述上下文减少重复工作与 Token 消耗 [S9] | 候选收益，不是独立对照实验 |

市场定位（定性，不代表量化市场份额或领先程度）：

| 业务语义/上下文 | 偏基础设施 | 偏个人工作空间 |
|---|---|---|
| 较深 | Glean、Unblocked、DevLake（领域标准） | Port、Rovo；DSH 目标位于业务感知与个人体验交叉 |
| 侧重执行或工作项 | Symphony | Linear、任务看板、Agent 客户端 |

### 用户与扩张路径

```mermaid
flowchart LR
 A[初期：异构研发工具 + 高频 Agent 开发者] --> B[中期：研发团队与企业 Agent 工作空间]
 B --> C[长期：人机协作与业务上下文基础设施]
```

第一批优先：大型企业高频 Agent 开发者、自研多平台团队、Tech Lead；其次平台工程/研发效能团队、中小 AI 原生团队。普通中小企业和独立开发者痛点未必足以覆盖接入成本。国内金融、电信、能源、制造及软件服务组织是候选客户环境，内网及企业权限可能既是差异化机会也是采用阻碍，不是已证实购买人群。

潜在市场不可直接套用 AI Agent TAM。自下而上示意：年度收入 = 付费企业 × 每企业平均付费人数 × 每人月收入 × 12。例：200 企业 × 100 人 × 30 元/月 × 12 = 720 万元/年；仅数学示例，未验证愿付价格、转化率、可触达企业或成本。开源核心、私有化部署、适配服务、增值治理是未来候选商业模式；不批准收费或许可变更，仓库当前私有且未指定许可证。

## 5. 差异、壁垒与风险

界面：可获客、易复制；统一业务标准：有积累价值但已有成熟对照；智能适配：只有低成本、正确性、反馈效率与资产复用得到实证才形成壁垒；业务事实与 Agent 执行证据：长期潜力来自跨宿主可持续、可追溯的业务知识而非模型本身。

```mermaid
flowchart LR
 A[指定授权平台与语义审查] --> B[生成候选 Adapter]
 B --> V[独立验证与人工批准]
 V --> C[版本化发布与确定性运行]
 C --> D[运行及人工发现偏差]
 D --> E[候选修正与回归核实]
 E --> F[积累获准的适配资产]
 F --> A
 F --> B
```

须尊重企业隔离、成员独立认证及源系统权威；不能默认跨组织共享私有资产或让模型自行批准映射。

| 风险 | 研究判断 | 应对方向（候选） |
|---|---|---|
| 大厂同向演进 | 极高 | 重点跟踪 Port、Rovo、Linear，定期用相同场景对照 |
| 理论周期过长 | 高 | 依 GOV-002 有界收敛，尽快验证最小可用闭环 |
| 企业适配成本失控 | 极高 | 实测首次接入及同企业复用成本 |
| 新工作台造成更多操作 | 高 | 与现有工具比较真实任务用时、留存 |
| 内网及权限 | 高 | 最小授权、撤权、私有部署可行性；不得未经授权接入 |
| DSH 单宿主依赖 | 中高 | 长期探索其他宿主，第一代仍以已确认宿主为准 |
| 数据错误和漏报 | 极高 | 权威来源、未知、冲突、事件误报与恢复验证 |
| MCP / 通用模型商品化 | 中高 | 不重建通用连接和推理；关注可信业务语义及持续感知 |

模块战略权重（定性）：Adaptive Adapter 与 Business Context 为潜在核心壁垒；Canonical Protocol 为基础；Perception Engine 为直接用户价值；Agent Activity Bridge 为关键差异；Atlas 为用户入口；通用编排优先复用；完整项目管理为当前非目标。

```mermaid
flowchart TB
 H[人类业务目标：需求、决策、验收] --> W
 subgraph W[业务认知与连接层]
 S[统一业务语义] --> B[业务上下文]
 P[持续感知及关联] --> E[证据与反馈]
 B --- P
 end
 W <--> A[Agent 执行：DSH / 未来其他宿主]
 W <--> T[企业源系统：需求、代码、测试、部署、审批]
 A --> R[真实交付结果]
 T --> R
 R -. 权威确认及证据 .-> W
```

战略候选（不是 ADR）：宿主长期可替换，第一代不扩展；把接入成本作为产品观测指标；坚持感知优先而非抢建通用编排。无正式路线图修改。

## 6. 市场验证计划（候选，非工程验收）

| 假设 | 验证方法 | 初步观测目标 / 反例 |
|---|---|---|
| H1 跨系统感知节省时间 | 相同真实需求状态查询任务，记录原工具与 Workbench 的成对耗时 | 中位耗时下降 50% 为探索目标；若无改善则重审工作台价值 |
| H2 Agent 上下文连续性 | 同一任务的新会话，比较人工补充上下文时间与遗漏 | 准备时间下降 50%；若模型仍需大量人工解释则否定假设 |
| H3 适配成本可规模化 | 测首个授权来源到可信事实的人工工时、自然耗时；同企业第二位用户独立认证并复用 | 首日产生可用信息、第二位不重做 Adapter；未验证前不视为 SLA |
| H4 感知可信 | 独立权威事实与事件样本对照 | 关键状态一致，无虚假完成；记录误报、漏报、延迟、未知和撤权 |
| H5 用户有持续使用意愿 | 经许可招募 10–20 名目标开发者，试用四周，记录自主使用与访谈 | 不强制打开；观察实际使用频次、留存、退出原因，无预设统计代表性 |
| H6 有独立商业价值 | 访谈企业决策者与使用者，验证现有预算、部署限制及替代方案 | 未取得付费意愿/采购路径前不报商业验证完成 |

自用 GitHub 场景可验证需求—任务—PR—Agent—证据链，但不能替代异构企业和外部用户样本。只使用授权或合成数据，不将真实企业数据、身份、接口或凭据纳入研究档案。发现重大反例应提出 RFC，遵循 GOV-001/002，经用户确认后才能改变范围。

## 7. 公开来源索引

以下链接是本轮归档时重新检索的可追溯入口，访问/检索日期统一 2026-12-06；除注明日期外不推断发布日期。官方页面会更新，不保证未来内容与当日一致。为避免将原聊天中无法重新核对的数字固化为事实，连接器数量、未经复核的社区样本和国内报告统计未写入核心证据。

- S1 [Stack Overflow Developer Survey 2026 — Knowledge](https://survey.stackoverflow.co/2026/knowledge)；上下文需求及发现时机。
- S2 [Barriers to finding context](https://survey.stackoverflow.co/2026/knowledge/data/context-problems)；多选，n=12,374。
- S3 [Managing work context](https://survey.stackoverflow.co/2026/knowledge/data/context-work)；多选，n=12,039。
- S4 [Atlassian State of DevEx 2026](https://www.atlassian.com/teams/software-development/state-of-developer-experience-2026)、[2026-10-20 报告说明](https://www.atlassian.com/blog/development/developer-experience-report-2026)；厂商调查。
- S5 [Port 官方文档](https://docs.port.io/)；Context Lake、实体及治理。
- S6 [Port Ocean 自定义接入](https://www.port.io/blog/new-ocean-custom-integration)、[Ocean framework 介绍](https://www.port.io/blog/how-to-write-your-own-port-integration)；接入与修正。
- S7 [Port 2026 年 7 月更新](https://roadmap.getport.io/changelog/port-product-updates-what-we-built-in-july-2026)、[8 月更新](https://www.port.io/blog/product-release-notes-august-2026)；AI 辅助建模、接入与恢复。
- S8 [Rovo 与 Teamwork Graph](https://www.atlassian.com/software/rovo/guides/end-user-guide/what-is-rovo)、[Jira Agent Sessions](https://support.atlassian.com/jira-software-cloud/docs/view-and-manage-agent-sessions-in-jira/)、[Agents dashboard](https://support.atlassian.com/jira-software-cloud/docs/use-the-agents-dashboard/)。
- S9 [Unblocked Context Engine](https://getunblocked.com/context-engine/)、[相关性机制](https://getunblocked.com/blog/inside-the-unblocked-context-engine/)、[产品入口](https://getunblocked.com/)；厂商能力及收益主张。
- S10 [Glean Enterprise Context](https://www.glean.com/press/glean-launches-the-work-ai-institute-unveils-autonomous-agents-built-on-glean-enterprise-context-to-operationalize-ai-at-work)。
- S11 [OpenAI Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/)；公开规范及工程动机。
- S12 [Linear Agent Session API](https://linear.app/developers/agent-interaction)、[Coding sessions 2026-06-11](https://linear.app/changelog/2026-06-11-coding-sessions)、[Agent 文档](https://linear.app/docs/linear-agent)。
- S13 [Apache DevLake Domain Layer](https://devlake.apache.org/docs/DataModels/DevLakeDomainLayerSchema/)、[Key Concepts](https://devlake.apache.org/docs/Overview/KeyConcepts/)。
- S14 [Unified Dev](https://www.unifieddev.app/)、[源码仓库](https://github.com/akira-foundation/unified-dev)；厂商及项目自述。
- S15 [Airbyte Connector Builder AI Assistant](https://docs.airbyte.com/platform/connector-development/connector-builder-ui/ai-assist)。
- S16 [PingCode 项目管理](https://www.pingcode.com/product/project)；厂商资料。
- S17 [Glean 3 亿美元 ARR 公告](https://www.glean.com/press/glean-surpasses-300m-arr-unrivaled-enterprise-context-fuels-ai-adoption)，2026-05-28。
- S18 [TechCrunch 对 Glean 用量计费及 ARR 口径报道](https://techcrunch.com/2026/05/28/gleans-top-line-crosses-300m-as-ai-budget-cutting-becomes-its-major-selling-point/)，2026-05-28。
- S19 [Linear 增长披露](https://linear.app/now/sharing-growth-with-the-people-building-linear)。
- S20 [Port C 轮融资披露](https://www.port.io/blog/port-100m-series-c)。

## 8. 待研究项及结束边界

本次研究已完成初步归档，不表示市场验证完成。下一轮优先：Port/Rovo 的同场景实装对照（授权前仅公开资料）；DevLake/Ocean/Airbyte 可复用资产及许可；中国企业场景、内网部署及用户访谈；跨宿主可用性、接入成本及留存。每项新增研究须注明日期、证据类别、适用范围、反例、影响及下一验证动作。重要产品决定依 GOV-001 另行确认，T01–T06 按 GOV-002 独立退出。
