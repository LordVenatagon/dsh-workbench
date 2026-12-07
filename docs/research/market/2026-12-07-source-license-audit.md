# MR-003A — 开源源码与许可证抽样审计

日期：2026-12-07；状态：Research / 静态抽样，不是依赖准入、法律意见或安全验收。关联 [MR-003](2026-12-07-open-source-workspaces.md)、[MR-002](2026-12-06-open-source-and-services.md)、[产品路线](../../PRODUCT-ROADMAP.md)、[治理](../../DEVELOPMENT-GOVERNANCE.md)。独立价值：记录实际源码、许可原文、复用范围与反例，不以功能宣传替代代码证据。WorkNerve 当前 package.json（blob 11037a59a942f7fb64efcc6a64b77688162544bb）为 TS/pnpm、Node 24.16.0 范围、ajv/ajv-formats；根 LICENSE 读取 404，尚未确认项目许可证。首代只支持 DSH 原生宿主；EP/FR/P2 及 T02–T04 已完成理论不变。

## 1. 许可证准入候选

按本次读取的上游默认分支文件；SHA 是 Git **blob SHA**，不是整仓 commit。最终引入必须固定完整上游 commit/tag、核实文件/子目录许可和传递依赖。

| 项目 | 根许可/证据 | 工程建议 |
|---|---|---|
| [DevLake](https://github.com/apache/devlake) | Apache-2.0，LICENSE 6f79f81b3242fb5072039bb403b4e25736ac5ceb；NOTICE | 优先采集逻辑移植，不整库部署 |
| [cloader/dsh-taskboard](https://github.com/cloader/dsh-taskboard) | Apache-2.0，LICENSE d8eaf6241eaf577511f5d3563938d54aef645232；默认 dev，package 0.10.2 | 优先审查外部 Provider 和 DSH 会话桥 |
| [Dely0/dsh-personal-workbench](https://github.com/Dely0/dsh-personal-workbench) | MIT，LICENSE 95ee547e551c625f3086ec8f3196f026dbb60f44；THIRD_PARTY_NOTICES.md 1d3aae56e3af174e178fa330c03b01eeb494454d，含 BSD-3-Clause/MIT 来源 | 选择性参考宿主能力探测、会话与构建校验；不整包 |
| [projectHub](https://github.com/OliverLiy/projectHub) | MIT，LICENSE 0fc5f2aad713be7e93849455323be446c6f44c15 | UI/宿主参考；不复制本地项目权威 |
| [WorkDSH](https://github.com/techflag/workdsh) | MIT，LICENSE bc9f0683c56404c4085ecad6d997cd9500da199b | Electron carrier、升级与交付参考；不替换宿主 |
| [PipesHub](https://github.com/pipeshub-ai/pipeshub-ai) | Apache-2.0 + Enterprise；LICENSE 261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64；NOTICE 8d97be481225400504074cbeffcfd770328d2ec4 明确企业代码生产需要许可 key | 仅确认 Apache 部分可作为候选，企业代码排除 |
| [Paperclip](https://github.com/paperclipai/paperclip) | MIT，LICENSE a63594a5150d0ae00c3ddc36b61fa8f708c3ca8c | 后续任务执行；不引入完整控制平面 |
| [Vibe Kanban](https://github.com/BloopAI/vibe-kanban) | Apache-2.0，LICENSE 261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64 | Rust executor 设计参考，非首代依赖 |
| [OpenMetadata](https://github.com/open-metadata/OpenMetadata) | Apache-2.0，LICENSE f49a4e16e68b128803cc2dcea614603632b04eac | 语义和资产后续参考；本轮未读核心实现 |
| [Backstage](https://github.com/backstage/backstage) | Apache-2.0，LICENSE 72ea3a85b0ee807370d34ff9bef32e0f2c7e0c92 | 资产和插件参考；本轮未读核心实现 |
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) | MIT，LICENSE c1f7a78e89e4e4dc7b86664c3b3c76eb5eee1785；THIRD_PARTY_NOTICES.md 包含其他许可如特定 MPL-2.0 包 | 官方宿主首选；具体 npm 包审查 |
| [DSH Desktop](https://github.com/dataelement/dsh-desktop) | MIT，LICENSE f37235ec43a8badaf2c29534951f9a10b1910387；区分企业版 | 公开插件开发参考，不将企业版自动视为 MIT |
| [Plane](https://github.com/makeplane/plane) | AGPL-3.0，LICENSE.txt 5087e61e24bce453516dd67d07aec21923271472 | 外部 API；不拷入核心；社区版与商业版区分 |
| [Kandev](https://github.com/kdlbs/kandev) | AGPL-3.0，LICENSE be3f7b28e564e7dd05eaf59d64adba1a4065ac0e | 设计参考或独立服务评估，不拷入核心 |
| [iPolloWork](https://github.com/Devin-AXIS/iPolloWork) | 自定义 Source Available 1.0 (2026-07-13)，LICENSE b7e9a3b792dc31b8ce5a2161a841486e88fca25a | 新许可部分限制三人及以上、商业/客户服务和品牌，排除；历史 MIT 版本/明确 MIT 部分可独立核实，不混用 |
| [dsh-plugin-project](https://github.com/admintertar/dsh-plugin-project) | All rights reserved，LICENSE 266b5caa4a6cf99e4e7897fb11f81d7dad95b43f | 自有代码不复制/翻译，设计观察；独立上游 MIT 另审 |
| Staff OS / Helmor / DataHub / OpenHands / Symphony 等 | 本轮未逐项目重核许可证或源码 | 保留 MR-003 研究线索，不准入 |

MIT/BSD 保留版权及许可，Apache-2.0 保留许可、适用版权和 NOTICE、修改声明等（有明确专利授权及终止条件，非商标授权）。AGPL 是真开源并可商用，但衍生/组合作品分发及修改版本的网络交互对应源码义务需评估；独立 HTTP API 不自动要求客户端改用 AGPL，也不是规避衍生判定的保证。参照 [Apache 正文](https://www.apache.org/licenses/LICENSE-2.0)、[AGPL 正文](https://spdx.org/licenses/AGPL-3.0-only.html)、[GNU FAQ](https://www.gnu.org/licenses/gpl-faq.html)。建议公共核心优先 MIT/Apache-2.0/BSD 合规组件；WorkNerve 自身 Apache-2.0 或 MIT 都可进一步评估，前者明确专利条款，均不禁止定制服务。未批准选择许可证。

## 2. DevLake 源码证据（优先）

- [GitHub issue collector](https://github.com/apache/devlake/blob/main/backend/plugins/github/tasks/issue_collector.go) blob 2e691a5bc35288d36ae697f45056d24f5c0ac260：state=all、since UTC、page/per_page 100、通用 stateful collector、JSON 原始数据。GitHub REST issues 可能含 PR，映射层需区分；未审本项目 Projects v2 字段和 ACL。
- [GitLab issue collector](https://github.com/apache/devlake/blob/main/backend/plugins/gitlab/tasks/issue_collector.go) blob fc5d8f09ebaa9abb7535886f5eaa717a26c6be78：updated_after、sort asc、页码及大小，统一 helper。
- [Jenkins build collector](https://github.com/apache/devlake/blob/main/backend/plugins/jenkins/tasks/build_collector.go) blob b447bed7bcc459417fa83d784f7ee591dd8918a7：单/多分支、tree 字段、时间戳毫秒、范围查询；单任务列表显式排除 result == nil 的构建。WorkNerve 必须保留进行中/失败/终态，不能照搬该过滤；需独立用例证明部署不是正式需求完成。
- [backend/go.mod](https://github.com/apache/devlake/blob/main/backend/go.mod) blob 80d197a6fc86c9337c474c65f289c54c5e659329：Go、大量依赖、GORM、数据库驱动，直接引入会增加运行栈。建议按官方 API + 采集反例/测试移植至现有 TS，保留衍生代码归因，禁止复制其整个数据存储、权限或领域模型替换既有 Canonical。

## 3. dsh-taskboard：修正 MR-003 的相似性判断

实际不只是本地任务看板，已经存在外部平台 Provider、统一数据契约、同步与会话桥。

| 文件（默认 dev） | blob SHA | 实际行为 |
|---|---|---|
| [src/host/external-provider.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/host/external-provider.ts) | 43a7eb07f1242a05dd883ce0549c4b9c8cb04937 | Provider registry、唯一 ID、声明认证/类型、AbortSignal、传输与 TaskStore 分离 |
| [external-providers.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/host/external-providers.ts) | 3f2bfc7c52b11737eb77fa77a6cad874ddcef20f | 禅道密码、TAPD Basic/Bearer、页码/游标，二者 incremental=false |
| [zentao.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/host/zentao.ts) | 8595f670b90aedae91ee9dbe9a5012ff1ae99ae2 | token 认证、超时、重认证、分页进度保护、状态映射 |
| [tapd.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/host/tapd.ts) | 4e00b7b17313d01dd49f154ddb8cb5987f6bee9e | 工作项端点、Basic/Bearer、游标进度保护、可配置终态 |
| [src/shared/external.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/shared/external.ts) | 4da2d1deb7c62d99772351169fa0dde941d46805 | 连接+项目+类型+ID 标识、来源记录、三方冲突合并、导出字段重建 |
| [external-sync.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/host/external-sync.ts) | c837a53a4038d677986f723599692416b59d2a82 | 串行 lane、JSON 临时文件 rename、凭据状态去除、写入 mode 0600 |
| [session-sync.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/host/session-sync.ts) | 03594200cf49409c3c87f48a5a55a626961ca3d4 | 监听会话生命周期、标题/用户消息、子 Agent 判断、自动捕获本地任务 |
| [src/index.ts](https://github.com/cloader/dsh-taskboard/blob/dev/src/index.ts) | 40d7ef4b4b39af6f010ea5609754b6d3a68cb844 | Cordis 注册、启动加载屏障、工具及 prompt、执行/调度、SSE 路由相关装配 |

风险/反例：外部对象进入本地任务账本；不能用三方可编辑字段合并替代 WorkNerve 的权威事实规则。当前配置写入路径直接 JSON 序列化，含 credentials 的 state 未在该路径应用层加密；0600 不是加密，Windows ACL 行为也需独立实证。会话自动捕获不是 T04 首代显式绑定，不能基于名称前缀或轮次成功推断业务完成。源状态 closed/resolved/rejected 等不得无证据等价正式完成。当前 dev package 0.10.2 声明 DSH >=0.2.2-rc.3、Node >=24.9.0。建议第一代宿主事件接口、公共 Provider 机制的参考，以及未来经授权的禅道/TAPD Adapter；不替代 EP 指定 GitHub/OpenProject/Jenkins/GitLab 实证，不新增任务。

## 4. PipesHub：权限和游标源码

- [permission.py](https://github.com/pipeshub-ai/pipeshub-ai/blob/main/backend/python/app/models/permission.py) blob ed158ef279f9ac1e9f4ad902385e76084aa91712：读取/写入/所有者角色、直接/组/组织权限关系、共享链接与公开类型不作为组织授权；旧角色降为 reader。适合 ACL 模型反例，不能证明整个查询链/撤权符合 CTX。
- [sync_point.py](https://github.com/pipeshub-ai/pipeshub-ai/blob/main/backend/python/app/connectors/core/base/sync_point/sync_point.py) blob 405c2fc936a6d53e3c4122a5e82ea691e9047697：失败最早时间回退、时钟偏差保护、组织/连接命名空间、事务同步点、加密 delta link、读取错误不当首次同步。发现潜在 fail-open：加密异常 catch 后返回原字段副本，create_sync_point 随后持久化，若指定敏感字段加密失败，可能明文写入；解密失败也未明确阻断。本轮静态发现，未运行复现/扫描全系统，不声称漏洞已确认。WorkNerve 应保留旧 checkpoint 并拒绝写入敏感明文，记录脱敏错误。
- 根 NOTICE 已读，明确文件头标注 Enterprise License 的代码受该许可，生产需 key；其它 Apache-2.0。README 同样说明，未找到尝试的 ee/LICENSE 路径，未读具体企业许可全文。排除所有 ee/企业头及其依赖，逐文件核查；不能引用整个 Python/Node/图谱栈作为已许可生产依赖。权限与同步机制优先独立 TS 实现并测试。

## 5. 其余源码抽样

- dsh-personal-workbench [src/index.ts](https://github.com/Dely0/dsh-personal-workbench/blob/main/src/index.ts) blob 20122fc0432ad94034abf13b6b9173dbb519ff8c：强制注入与可选服务 ctx.get 软探测；工具/角色/提醒/知识等装配，SQLite；[src/api/routes.ts](https://github.com/Dely0/dsh-personal-workbench/blob/main/src/api/routes.ts) blob 9c20038177a62724460c8ee5ff092c2097f15b0c：路由模块、loopback 信任围栏说明、版本/build ID。package 1.17.2（blob 5f6f454f29d7ad36ec4fa2e7667204bda6248137）DSH peer 0.1/0.2、pnpm 11.x，与当前 pnpm 12 有差异；不能直接认定兼容。第三方 notices 含源自公司内部角色库的改写 persona，权利链未独立确认，不复制角色资产。仅参考宿主软探测、构建身份、会话接口；loopback 并非企业 ACL。
- projectHub [dsh/server.js](https://github.com/OliverLiy/projectHub/blob/main/dsh/server.js) blob 735205c1a89128fc7645fb0886b697a61ac31d86：本地项目存储、AI 变更计划 JSON 校验、规则 fallback、宿主 LLM、超时/请求体限额；把项目快照和指令送入宿主选定模型，不能假定本地数据不外发。无需复制数据权威；参考可审查提案和确定性处理，遵守 WorkNerve 模型外发授权。
- WorkDSH [package.json](https://github.com/techflag/workdsh/blob/main/package.json) blob fc2a18233e693a7f23a4747fac75f01dc93f167a；[apps/desktop/package.json](https://github.com/techflag/workdsh/blob/main/apps/desktop/package.json) blob c018e3f26a7f4353b776c22bc5fb64fabe59bcd6：Yarn 4、Electron 43.3.0、3.0.0-alpha.4、运行时 profile、平台打包、升级前置及 ASAR/fuses 验证；宿主载体不是业务感知核心。本轮未核查项目/资产业务实现或嵌入二进制全许可。
- Paperclip [server/src/services/heartbeat.ts](https://github.com/paperclipai/paperclip/blob/master/server/src/services/heartbeat.ts) blob c9d79f64c684f000e6cacb91b1745d313ddb1d1a：读取源码导入及相关片段，包含运行准入、排队取消、工作区、会话、运行服务、执行配置、恢复及日志权限等；未通读全部 232k 字符或验证运行控制。不为第一代增加调度，后续按任务工作台专项研究。
- Vibe Kanban、OpenMetadata、Backstage、Plane、Kandev：本轮只重核许可和部分公开文档/清单；不声称完成核心代码审计。

## 6. 复用分级与工程交接候选

优先：官方 DSH SDK/宿主接口 > dsh-taskboard 同栈宿主事件和 Provider > DevLake 平台 API/分页样例 > PipesHub 同步与权限反例。所有新代码仍遵循 T01/02/03/04 契约、现有测试和 EP/FR。实现时记录固定 commit、来源路径、blob、SPDX、修改、版权/NOTICE、实际依赖锁定、SBOM、漏洞扫描、可复现测试、真实授权和回滚。跨语言翻译若衍生上游代码仍需原许可，不以 AI 改写消除归因。AGPL 或混合许可默认隔离评估，不以换语言规避；无许可或生产受限代码排除；不选付费试用作为基础依赖。许可证及发布重大决定另经用户确认。

候选验收反例：GitHub PR 混入 issue；同 timestamp/分页移动；Jenkins result null；同步失败中间记录和游标不前移；加密失败不落明文；撤权旧 epoch；宿主缺少可选服务不崩溃；会话完成不推进正式事实；源系统断开不伪造删除。按既有工程任务独立 oracle 验证，不新增验收门槛或启动新任务。

审计限度：默认分支逐文件读取并记录 blob，未固定整仓 commit、未运行、未完整 SCA/SBOM/CVE、未逐文件第三方归属或验证 npm tarball、未审商业协议全文；所有结论为候选，不是生产安全或法律保证。GitHub 可见不等于许可，Star 不等于质量。MR-003 的概括由本文件源码反例补充而不重写历史。