# DSH WorkNerve — 文档与理论资产导航

本页是全项目文档的统一导航（documentation map），不复制正式契约、决策、验收或任务状态。各领域权威文件与 GitHub Issue 才是事实来源；[开发治理 §8](DEVELOPMENT-GOVERNANCE.md) 规定理论退出和文档维护规则。技术规范目前以中文为主；项目介绍见 [中文 README](../README.md) / [English README](../README.en.md)。

## 1. 全局规范

| 需要了解 | 唯一主要入口 |
| --- | --- |
| 产品定位与长期目标 | [PRODUCT-VISION](PRODUCT-VISION.md) |
| 产品版本、范围及工程演进 | [PRODUCT-ROADMAP](PRODUCT-ROADMAP.md) |
| 总体架构基准 | [Architecture Baseline 1.0](../baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md)；现行领域修订见下表 |
| 统一软件架构及工程交接 | [Phase III J06](research/SOFTWARE-ARCHITECTURE.md#j06)（最终审阅候选、待确认事项、T-DoD、工程接手索引）；各 DD01–12、J01–05 原细节由入口指向 [现行软件设计卷](architecture/software/) 与 [历史研究](research/SOFTWARE-RESEARCH.md)。不等于正式 Theory Complete 或工程授权。 |
| 决策、理论工作流、T-DoD、资产治理 | [DEVELOPMENT-GOVERNANCE](DEVELOPMENT-GOVERNANCE.md) |
| 第一代发布门槛 | [FIRST-RELEASE-GATES](FIRST-RELEASE-GATES.md) |
| 共享架构图（可维护原源） | [中文](architecture/README.md) / [English](architecture/README.en.md) |
| Atlas 产品体验及历史基线 | [现行体验替代原则](PRODUCT-ROADMAP.md#atlas-产品体验基线的替代原则accepted2026-12-09)、[P2 验收映射](FIRST-RELEASE-GATES.md)；历史只读 [Atlas 4.5.6 设计语言](../baseline/DSH-Handoff-4.5.6/01-Frontend-Design-Language.md)、[前端交接](../baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md) |
| 当前协议候选及参考 | [S1 rc.2](../reference/S1-RC02-05/)、[SIM02](../reference/S2-SIM02/)；参考资产不等于生产实现 |

## 2. 理论专项

| ID | 职责与主入口 |
| --- | --- |
| T01 | [BUSINESS-SEMANTICS](BUSINESS-SEMANTICS.md)：业务语义、身份、关系、状态、权威、扩展与个人范围 |
| T02 | [ADAPTER-ENGINEERING-DESIGN](ADAPTER-ENGINEERING-DESIGN.md)：专项成果唯一导航；[ADP 总体架构](ADAPTER-ARCHITECTURE.md)；详细契约、样例、验收、图及历史均由该入口链接 |
| T03 | [PERCEPTION-ARCHITECTURE](PERCEPTION-ARCHITECTURE.md)：个人感知、事件、时序影响、注意力、Atlas/Agent 消费；PER-007 为成果索引与工程交接 |
| T04 | [BUSINESS-CONTEXT](BUSINESS-CONTEXT.md) ：授权消费边界与 T04 Agent 关联、会话及业务上下文专项入口；具体状态与设计见该文 |
| T05 | [INTEGRATION-LIFECYCLE](INTEGRATION-LIFECYCLE.md)：团队、企业资产共享、身份与授权专项入口；复用 T02 ED06、T01 权限语义 |
| T06 | [INTELLIGENT-EVOLUTION](INTELLIGENT-EVOLUTION.md)：跨认知演进的逻辑衔接，复用 ED07、PER-002、CTX 与 T05；正式退出仍按 T-DoD |

专项正式状态以 [治理 §8.5](DEVELOPMENT-GOVERNANCE.md#85-当前落地)、各专项入口及最新 T-DoD 记录为准，不在本页另维护状态表。不把既有跨专项基础重复设计或复制为未来专项。

## 3. 工程与实证（非理论规范）

| 用途 | 入口 |
| --- | --- |
| Agent 协作、授权、交付 | [AGENTS.md](../AGENTS.md) |
| 现行工程授权及准备 | [GitHub Issues](https://github.com/LordVenatagon/dsh-worknerve/issues)、[J06 / J04](research/SOFTWARE-ARCHITECTURE.md#j06)；[CODEX-TASK-01](CODEX-TASK-01.md) 为 #4 已验收历史规格 |
| 迁移及复用边界 | [TRANSITION](TRANSITION.md) |
| 工程能力建设指导 | [AGENT-ENGINEERING](AGENT-ENGINEERING.md) |
| 历史原始交接 | [ENGINEERING-HANDOFF](ENGINEERING-HANDOFF.md)、[archives](../archives/)、[历史完整性清单](engineering-transition-1.0.SHA256SUMS.txt) |
| 测试、审计实证 | [reference](../reference/)、[evidence](../evidence/) |
| 市场/技术研究（不直接成为设计） | [research/market](research/market/README.md) |

任务状态、实施依赖、实际测试结果以相关 Issue/PR、原始证据及用户授权为准。不得从已确认理论推导自动工程授权。

## 4. 维护方式

优先更新现有权威文档，在专题主入口登记独立资产；不按对话轮次新增平行规范。共享设计在其所有者文件修订，其他专项引用；历史使用固定 Git commit 链接和 ADR，不复制一整套历史设计到新目录。具体新增、归档与收尾规则以 [GOV-002 §8.7](DEVELOPMENT-GOVERNANCE.md#87-理论资产组织与增量维护) 为准。保留原文件路径、ID、图源与冻结资产，不为目录整齐牺牲可追溯性。

## 5. 仓库资产与证据维护

| 路径 | 资产归属与使用方式 |
| --- | --- |
| `packages/`, `tests/` | 目标源码结构及新结构/装配检查（pre-M1，不是工程验收） |
| `verification/legacy/sim03-04/` | 已验收 SIM03/04 的迁出源码、公开 fixture、独立预期及回归；旧精确 checkout 固定保留 |
| `docs/architecture/software/` | 软件详细设计分卷，唯一状态与入口为 [J06](research/SOFTWARE-ARCHITECTURE.md#j06) |
| `docs/architecture/`, `docs/adapter/` | 原共享图、专项图及契约，不按会话复制 |
| `docs/research/` | 研究、取舍和历史证据；旧 SOFTWARE-ARCHITECTURE 路径保留为兼容入口 |
| `baseline/` | 冻结原件、产品意图、未被替代的基准；不得机械重命名、覆盖或改哈希 |
| `reference/` | 自包含参考包、rc.2 schema、独立 Python oracle；保留同字节副本的复现边界 |
| `archives/`, `evidence/`, `docs/reports/` | 原始交接包、日志、验收及审计历史；不是新任务或现行规范 |
| `scripts/`, `.github/` | 研发自举、Pages 及现有自动化；正式 CI 与 #10 合流另获授权 |

**完整性与可复现性。** 原根 `SHA256SUMS.txt` 是历史部分清单，已从现行工作树移除，完整原件及最后更新见 [69a699ee](https://github.com/LordVenatagon/dsh-worknerve/blob/69a699ee4058cad4dc7f06c4e9936e6ea65de06c/SHA256SUMS.txt)；不覆盖完整 main，不得当作当前全仓校验或重签历史证据。初始交接清单以 [4791e4b](https://github.com/LordVenatagon/dsh-worknerve/blob/4791e4b9f9fb41379c9c772144ef841d9395079c/docs/engineering-transition-1.0.SHA256SUMS.txt) 为固定来源。冻结 Atlas、S1、SIM02 各保留独立清单；以对应固定资产与工具的实际字节/换行规则验证，不将 Git blob SHA 当作 SHA-256。当前开发树使用固定 Git commit、实际测试命令、CI 运行及产物摘要追溯，正式发布清单在实际发布时生成验证。

**仓库整理基准 `8eb59ff`（2026-12-09）。** Git tree 209 个文件、22,367,360 字节，16 组相同 blob；根旧清单 162 条路径均存在，其中 150 条与最后更新提交 blob 一致、12 条已变化、46 个当前文件未列入（不计清单自身）。非重新计算 SHA-256 的结论。保留原参考包、归档及冻结资产；按职责拆卷，不新增软件语义、工程任务或门槛。本段 11 条分支为当时快照；现行分支清理边界见下方，不影响 PR21/27。公开仓库未选许可证，公开可读不等于开源许可；许可、发布、分支保护与 CI 变更另经用户决策。未运行工程回归、Mermaid 渲染、完整外链及真实浏览器验证。

**整理后核查（基准 [a90d39c](https://github.com/LordVenatagon/dsh-worknerve/commit/a90d39c63e55064b4c7546230c9d1b18543eea22)）。** 单一拆卷提交新增 8 个职责文件、修改 9 个既有文档，未删除文件；入口由 912,630 bytes 降至 75,143 bytes，117 个 Mermaid 块及 162 个代码 fence 原内容保留，209 个原 Markdown 标题定位已映射，静态检查改动文档的 567 个相对链接及 280 个可检目标锚点。真实旧锚点跳转、全历史图源与实际 Mermaid 渲染仍未证实。固定 Atlas 两份规范和 HTML、S1/SIM02 rc.2 schema 五个 UTF-8 文本重新计算 SHA-256，均匹配各自原清单；两份 schema 同为 `711dc82b546c6670696f68164b25fd9487cb3cef07bf2bcdac9769a428c93ea2`。其余 PNG/ZIP 未重新计算（连接器不能取二进制），已验证全部冻结/参考/历史 blob 在拆卷前后未变。当前 8 条历史分支 HEAD 均为 main 祖先，其中 `engineering/sim03-http`、`codex/sim04` 仍为既有 CI 触发分支；当时未删除分支；本轮现行清理边界见下方，PR21/27 不改。main protected=false，rulesets 为空，当前无 Release；不擅自更改治理设置。全树文件名检查未发现常见凭据/密钥/本地 DB 名称，16 个代表性工程/脚本/配置文件的 GitHub/AWS/OpenAI token 与私钥格式检查无匹配；非完整秘密扫描、历史或 ZIP 内容审计。新增窄范围 .gitignore 本地缓存、环境文件、SQLite sidecar 与系统杂项保护，保留明确脱敏模板及现有公开证据；临时 Git 仓库 git check-ignore 9 个应忽略和 10 个应保留反例均符合预期。未执行真实仓库 tests/CI 或部署；直接 Git 网络访问在当前容器 DNS 失败，维护走授权 GitHub 连接器。上述是仓库卫生证据，不代表 J06/F1–F5、TD、H/DP 或 #10 退出。

**清理边界（2026-12-09，基准 [3ee14c7](https://github.com/LordVenatagon/dsh-worknerve/commit/3ee14c7b6cd5d6dbb3abf971d0ab7e904cf1a289)）。** 用户同意清理已失效资产。原根 `SHA256SUMS.txt` 162 条旧校验项保留于固定历史 commit `69a699ee`，其 blob 与删除前完全一致；核查 83 个现行文档、配置、源码和测试文本，未发现对该根清单的运行依赖，Pages 使用冻结 Atlas 自己的清单。PR21/27 的变更文件列表均不包含根清单（PR27 涉及导航，合流时保留此边界）。移除当前根文件不重写 Git 历史，不删除初始交接、Atlas、S1 或 SIM02 独立清单、ZIP、oracle 或测试证据。六条已合并且未发现现行 CI 依赖的历史分支可清理：`codex/pages-atlas-4.5.6`、`codex/worknerve-brand-migration`、`codex/worknerve-pages`、`fix/pages-full-motion-demo`、`governance/self-hosting-bootstrap`、`import/engineering-transition-1.0`；其 HEAD 已核实为 main 祖先，删除前仍须核对远端 HEAD 未改变。当前连接器无删除远程 ref 操作，容器 Git 无法解析 github.com，未实际删除分支。两条旧 CI 分支 `engineering/sim03-http`、`codex/sim04` 暂留；不触碰在途 PR21/27 或其独立验收域。

**main 结构具象化（pre-M1，2026-12-09）。** 用户明确主线本身应成为正式工程建设起点，旧 SIM 验证不应决定新工程结构。将 [原结构候选](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a7912b7d6c3b45e261be5c112b07e40ad69eb5/docs/README.md) 落入 main；[packages](../packages/)、[tests](../tests/) 与 [旧验证](../verification/legacy/sim03-04/README.md) 物理分离。四个 private workspace 包、六域四内核、单一 developer composition、DSH backend/client 源码及结构 smoke 已存在；业务全部 unavailable。SDK/executor/public-adapters 是受门槛保护的目录，无活跃 manifest/外部 ABI。根 workspace、typecheck、test 均只面向正式工程，不安装旧 Ajv 或旧 Node types；新 root catalog 暂定 TypeScript7.0.2，pnpm12.27.0，Node26 LTS 目标。原 lock、SIM03 CI 和原环境以 [固定历史 checkout](https://github.com/LordVenatagon/dsh-worknerve/tree/e8a00f1a1974cf487de151bd20bf9b2c45d79023) 保留；不维护双根构建、不手拼锁，当前新 lock 未生成。结构阶段尚非完整 M1，Nx/Syncpack、Windows/目标环境安装、真实构建、实际业务接口、独立接手、F1–F5 与 H/DP 仍按 J06/J04。

**实际结构验证。** 本轮在 Linux 临时目录重建并逐文件 Git blob SHA 对照结构分支的 25 个源码、package manifest 与测试文件；另对照新根 package.json、tsconfig.json、pnpm-workspace.yaml 三个文件。Node 22.16.0、TypeScript 5.8.3、手工本地 workspace symlink（非 pnpm install），移除旧 paths alias 后实际 `tsc -p tsconfig.json` exit 0；`node --experimental-strip-types --test tests/architecture/structure.test.mjs tests/integration/structure.test.mjs` 4/4 pass。此为有限结构 smoke，不是 M1/目标版本/真实授权/完整依赖 resolver 或 bundle 验收。14 个历史验证文件迁出，13 个 blob 完全一致，一个仅改 schema 相对路径，两份 oracle 不变；原参考/冻结/归档/证据保持。实际 npm registry DNS EAI_AGAIN，pnpm 不可用，故没有生成新 lock 或执行正式 CI、旧 SIM 回归、真实宿主、网络或模型。#10 / PR21 独立分支及 PR27 不修改；原旧 CI 文件仅留历史及原分支，合流时不得把旧根配置覆盖新 main，实际影响原独立证据时由原 Validator 判定是否需重验。未创建任务或分配人员。
