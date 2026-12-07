# MR-003 — 开源工作台、业务感知与上下文生态

日期：2026-12-07。状态：Research / Exploratory；所有比较为公开文档层面的研究，不是工程验收或新授权。维护归属：[市场研究入口](README.md)。独立价值：MR-001 主要比较商业平台，MR-002 讨论开源及服务模式，本报告专门核查 DSH 社区和可审计开源实现、许可边界以及可复用能力，不重述前两份研究。

基准：[现行产品愿景](../../PRODUCT-VISION.md)、[产品路线](../../PRODUCT-ROADMAP.md)、[开发治理 GOV-002 §8.7](../../DEVELOPMENT-GOVERNANCE.md)、[理论导航](../../README.md)。正式品牌 DSH WorkNerve，Workbench 是面向人的业务感知模块。首代依然是 Connected Perception；企业平台试接入 EP-01–08 为既有内部检查点；T02/T03/T04 已 Theory Complete，T05 继续；系统级 Adapter 属未来任务工作台设计，不新增工程范围。

## 1. 结论

开源市场已出现大量 Workbench、Workspace 和 Agent Workbench。名称不能判断竞争关系，应按主要事实权威、用户入口、数据来源及 Agent 角色分类。projectHub 与首代感知体验近似，dsh-personal-workbench 与任务/会话/验收近似，WorkDSH 与远期工作环境和资产复用近似；Paperclip 与未来 Agent 控制平面近似；PipesHub、OpenMetadata 和 DevLake 与底层上下文、可信语义和接入近似。未找到有足够公开证据证明全部闭环等价的开源项目，但搜索非穷尽，不能断言不存在。创新假设不在单一功能，而在跨企业系统的可信事实、业务状态权威、个人事件感知、可演进企业 Adapter 与 Agent 证据回流的组合及真实接入成本。

## 2. 工作台分类

| 类型 | 核心对象 | 典型项目 |
|---|---|---|
| 工具工作台 | 文件、Git、终端、编辑、预览 | dsh-vscode-workbench、DSH Studio |
| 个人工作台 | 日历、待办、任务及复盘 | projectHub、dsh-personal-workbench |
| Agent 执行工作台 | 会话、任务、Worktree、审核、执行 | dsh-taskboard、Vibe Kanban、Kandev、Helmor、Symphony |
| 团队工作台 | 项目、资产、人员、Agent 组织及流程 | WorkDSH、Staff OS、Paperclip |
| 研发门户/工作项系统 | 软件资源目录、管理流程 | Backstage、Plane 社区版、OpenProject |
| 业务感知/上下文基础设施 | 跨来源事实、语义、关系、权限、时间及变化 | DevLake、PipesHub、OpenMetadata、DataHub（各覆盖一部分）；WorkNerve 目标 |

DSH Desktop 生态的 [Workbench Market](https://github.com/dataelement/awesome-dsh-workbench) 将具体业务所需界面、资料与操作结合，已有项目总控台、账号看板、产品追踪、合同审核等。其[开发规范](https://github.com/dataelement/dsh-desktop/blob/main/packages/dsh-desktop-workbenches/development-guide.zh.md) 和市场验收是未来发行候选参考，不代表当前 DSH Web 插件与 Desktop 自动兼容，也不是已授权改变宿主。

## 3. DSH 生态横评

Stars 为 2026-12-07 检索可见 GitHub 页面快照，可能四舍五入或存在索引延迟，不代表安装、活跃用户或收入。许可按公开仓库声明；复用前仍需逐文件、依赖与实际版本审计。

| 项目（源码） | Stars | 声明许可 | 已公开的能力 | 与 WorkNerve 的关系 |
|---|---:|---|---|---|
| [WorkDSH](https://github.com/techflag/workdsh) | 361 | MIT | 桌面项目、资料版本、专家、Skills、连接器及企业连接 | 工作空间及系统资产近似；不是必须替换现有 DSH 宿主 |
| [dsh-taskboard](https://github.com/cloader/dsh-taskboard) | 106 | Apache-2.0 | 任务、Worktree 隔离、会话、提交、验收、续跑 | 任务执行与证据参考；不重复建设通用执行 |
| [dsh-personal-workbench](https://github.com/Dely0/dsh-personal-workbench) | 48 | MIT 为主，含第三方许可文件 | 日历、任务树、每任务多会话（澄清/咨询/拆解/执行/复盘）、AI 申请完成与用户验收、角色及 Skill | T04/未来任务工作台；本地任务权威与外部业务事实权威有别 |
| [projectHub](https://github.com/OliverLiy/projectHub) | 8 | MIT | 本地自用多项目总控台，概览、模块/状态看板、列表、日历、时间线、跟进，Agent 基于登记数据分析 | 最接近首代个人感知体验；重点差异是跨企业来源及事实权威，不是视图数量 |
| [Staff OS Workbench](https://github.com/staff-os/dsh-workbench) | 5 | MIT | AI 员工、知识库、Skills、MCP、DSH 插件；模型工具和人的管理界面，本地文件 | 系统级资源及共享资产参考 |
| [dsh-vscode-workbench](https://github.com/tingfeng347/dsh-vscode-workbench) | 未取 | MIT | 文件、Monaco、Git、终端、浏览器 | 工具层，可互补，非业务感知 |
| [DSH Cockpit](https://github.com/ethan0084/dsh-cockpit) | 未取 | 搜索索引称 MIT；本轮未成功打开仓库 | 桌面式项目工作台 | 次级线索，许可及实现待核实 |

特别关注 projectHub：该作者明确描述多项目进度、风险、DDL、跟进散落导致的痛点，与 WorkNerve 起源具有独立重合；但一项案例不能证明总体需求比例。其 README 声明本地使用、基于登记数据，公开说明尚不足以证明异构企业语义、跨源权威、Adapter 审查与演进已等价。dsh-personal-workbench 的 AI 完成申请与人工验收设计值得比较 CTX 和 PER 已有契约，不据此重开已退出理论。

### 公开源码但不是真正开源的相似项目

- [iPolloWork](https://github.com/Devin-AXIS/iPolloWork)：跨 DSH/Codex/OpenCode 引擎、统一插件、任务、项目和内容编辑；[自定义 Source Available License](https://github.com/Devin-AXIS/iPolloWork/blob/main/LICENSE)，不能按 OSI 开源许可自由复用。
- [dsh-plugin-project](https://github.com/admintertar/dsh-plugin-project)：多仓库资源、任务、验收、长期记忆、项目级 Skills/MCP，项目共享声明与本地配置区分；README 明示自有代码未授予通用使用、修改及再分发权利；上游 MIT 材料与项目自有代码许可分离。仅做产品理念参照。
- [oyjt/agent-workbench](https://github.com/oyjt/agent-workbench)：本地 Agent 会话、任务、团队、工作流、知识与产物；本轮未核实许可证，不能归入确认开源可复用列表。

## 4. 非 DSH 开源生态

| 项目 | Stars 快照 | 许可 | 核心重合与差异 |
|---|---:|---|---|
| [Paperclip](https://github.com/paperclipai/paperclip) | 120.1k | MIT | 组织目标、Issue/项目/依赖、Agent Adapter、执行、身份、审批、预算、事件、插件。核心是组织执行控制平面；不等于对既有企业业务源进行统一语义感知 |
| [Plane](https://github.com/makeplane/plane) | 63.7k | AGPL-3.0 社区版 | 工作项、计划、管理系统，适合作为外部来源及未来交互参考；不应再造其完整项目管理 |
| [Backstage](https://github.com/backstage/backstage) | 35.0k | Apache-2.0 | 研发目录、资源、插件及门户；系统资产与企业集成参考，不以个人需求感知为主要入口 |
| [Vibe Kanban](https://github.com/BloopAI/vibe-kanban) | 28.9k | Apache-2.0 | 多 Agent 并行执行、看板及代码审核；未来任务执行参考 |
| [OpenMetadata](https://github.com/open-metadata/OpenMetadata) | 16.0k | Apache-2.0 | 数据资产上下文、语义、关系、所有权、质量、权限、契约及组织记忆；与 T01/04 和系统资产思想高度相关，主要领域是企业数据资产 |
| [PipesHub](https://github.com/pipeshub-ai/pipeshub-ai) | 4.2k | Apache-2.0 核心；ee 另有生产许可限制 | 跨 Jira/GitHub/Slack/文档等来源的权限同步、知识图谱、MCP 及引用；Context 最直接参照，主要面向检索，不视为正式业务状态和持续个人感知等价；不得误用 ee |
| [Apache DevLake](https://github.com/apache/devlake) | 3.2k | Apache-2.0 | 异构 DevOps 数据接入、转换、领域模型及分析；GitHub/GitLab/Jenkins 公共 Adapter 工程参考 |
| [Kandev](https://github.com/kdlbs/kandev) | 1.2k | AGPL-3.0 | 多 Agent、工作流、Worktree、ACP、代码审核；未来执行工作空间参考 |
| [OpenAI Symphony](https://github.com/openai/symphony) | 未取 | Apache-2.0 | Issue 驱动 Agent 工作运行规范；优先参照而非重复建设 |
| [Helmor](https://github.com/dohooo/helmor) | 未取 | Apache-2.0 | 本地多 Agent 开发工作台；交互与运行参考 |
| [DataHub](https://github.com/datahub-project/datahub) | 未取 | 本次未单独核实许可边界 | 数据上下文图、元数据与业务词汇；与 OpenMetadata 同类，进一步审查候选 |
| [OpenHands](https://github.com/OpenHands/openhands) | 未取 | 本次未单独核实不同版本/组件许可 | Agent 运行时及 Canvas、多 Agent 宿主；未来可对照，不新增宿主 |

## 5. 核心差异与反例

```mermaid
flowchart LR
 subgraph P[Agent 执行控制平面：Paperclip 等]
 G[组织目标] --> I[项目与任务]
 I --> A[Agent 分工与调度]
 A --> R[执行证据、预算与审批]
 end
 subgraph W[WorkNerve：业务感知基础设施]
 S[真实企业源系统] --> D[Adapter 与标准事实]
 D --> C[业务语义与授权 Context]
 C --> E[持续个人感知与 Agent 关联]
 E --> F[执行证据及业务反馈]
 F -. 证据与反馈 .-> D
 end
```

概念对照，不代表内部实现完全不同。Paperclip 也有外部连接和上下文，WorkNerve 也计划未来授权行动；核心比较在于事实权威来自何处以及业务结果如何解释。

贯穿反例：企业自研需求系统将 A 需求测试排期推迟两天，GitLab MR 合并，Jenkins 部署成功，但正式测试验收仍未通过，同时一条 Agent 会话已完成代码任务。工作台是否无需重复录入就能显示排期变化、区分部署与正式验收、保留来源与未知、按角色突出事件、按授权将正确背景给 Agent，并将会话证据关联需求而不虚构完成？这是 WorkNerve 候选差异的验证场景，不是断言竞品做不到。再比较未知平台适配是否可以通过文档/API/样本生成候选，独立验证、人工确认、企业制品分发与回滚。任何替代方案若能以更低成本满足同等安全/正确性，优先评估复用而非坚持自行开发。

| 能力 | 最有价值的开源对照 | 建议 |
|---|---|---|
| 个人需求观察 / 变化 | projectHub | 对照同源场景，保留 Atlas 冻结基线 |
| 会话关联 / 人工验收 | dsh-personal-workbench、dsh-taskboard | 未来工作空间源码审查，现有 T04 契约不变 |
| 公共 Adapter / 数据转换 | DevLake；MR-001 的 Ocean | 现有公共平台任务内许可、依赖、行为审查，避免重做 |
| Context 权限及检索 | PipesHub | 对照 ACL 同步、来源引用、失效与撤权；ee 不默认采用 |
| 语义与系统资产 | OpenMetadata、Backstage、WorkDSH | 后续系统级 Adapter 候选对照，不提前建系统资源 UI |
| 任务控制与动态工作流 | Paperclip、Kandev、Symphony | 未来授权专项再评估集成、参考或复用，首代不新增编排 |

## 6. 对开源发展与商业服务的影响

- 工作台 UI 和 Agent 执行管理已高度拥挤，不宜追求同质功能数量；需求事实及感知基础设施优先。
- DSH 生态已有明确工作台发行渠道与使用习惯，支持当前自用驱动入口选择。未来发布前独立评估市场验收、宿主版本及权限；不立刻剥离。
- 开源相似产品应视为潜在协作者、依赖候选和替代方案。服务价值应来自企业特有语义适配、部署、验收、维护及降低风险，不以公共能力设限或永久客户分叉。
- Star 数只能反映可见社区关注度。优先验证自用留存、接入总人工工时、同企业复用、外部用户可独立接入、准确性及企业是否愿为服务付费。继续 MR-002 的开源意图；WorkNerve 当前许可及正式发布仍待单独确认。

## 7. 证据限制及后续

以上链接均为本轮公开 GitHub/项目资料的可追溯入口，检索日期 2026-12-07。项目级许可证为初筛，不等于依赖链合规；未安装、未执行、未进行固定 commit 逐文件审查或同场景 benchmark；未核实 Stars 的历史趋势、下载量及商业收入。项目描述中的规划不等于已实现能力。未知不等于缺失。建议将真实工程需要的源码复用审查放入既有获准任务，不新建重复任务、不改变 FR/EP、不重新打开完成的 T02–T04；如发现重大反例，依 GOV-001/002 提出修订候选。研究结论不属于正式架构契约。
