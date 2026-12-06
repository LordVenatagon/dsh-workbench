# T02 统一验收矩阵及独立执行路径

状态：Accepted design / Theory baseline，2026-12-06。用户已确认全部理论设计及正式收尾；106 项用例为已确认验收设计，非实际通过结果。依据 [GOV-002](../DEVELOPMENT-GOVERNANCE.md)、[FR](../FIRST-RELEASE-GATES.md)、[统一契约](T02-INTEGRATION-CONTRACT.md)；这是现有验收场景的索引与交接补充，不是新门槛或实际测试报告。全部未执行；#4 原授权不变；#9–14 仍 proposed。

## 1. 责任和门槛

| 任务 | 主验收与证据 | 复用/最终责任 |
| --- | --- | --- |
| #9 SIM04 | SDK01–10、MAP01–09/12/14–20、TECH01–08 基础/适用项、RT01–14 适用项；#4 基线及真实 HTTP | #10 复用已验收 SDK 与规则内核；#13 复验消费；#14 复验资源/故障 |
| #10 SIM05 | INS01–12、GEN01–12；独立隐藏样本复用 MAP/TECH/SDK/RT 相关断言；实际候选精确制品 | 独立验收方持 oracle，Builder 无访问权；交付 report/approval；#11 复用同一制品 |
| #11 SIM06 | PKG01–14；TECH01/05、GEN04/06/08/12、RT10 等安全边界在安装环境复验 | 复用 #9/#10，不重复建 Runtime/Builder；#12 使用生命周期 |
| #12 反馈修订 | EVO01–14 主链路（含 #13 消费切片的最小授权查询），MAP13、TECH08、PKG 恢复 | 交付修正 receipt、独立回放、精确新制品、反馈关闭证据 |
| #13 SIM07 | MAP10/11/13、GEN11、EVO07/09/10/12、RT14 与 Context/Agent 适用 FR09/10 | 不实现 T03/T04 完整产品；真实宿主能力和显式绑定、Agent 完成不改变企业事实 |
| #14 SIM08 | RT01–16 综合复验，TECH05/07、PKG09–14、EVO08/10/11/13/14 等跨模块竞态；代表性负载 | 复用既有 runner，安全/可靠性不降级；精细调优后置 |

同一场景 ID 可以被多个任务引用，主实现仅一次，必要集成复验是不同验证层次而非重复造测试框架。FR01/13 完整 Atlas/P2、FR12 真实企业、FR10 真实 Agent 融合仍按原门槛和单独授权验证；模拟不能替代。FR03/08/09 的 #4 最小切片不扩张。

## 2. 原有 106 个设计场景索引

下表从权威 ED 用例表回读生成；完整输入、步骤、独立预期、失败判据位于对应 ED 验收章节。每项工程报告必须引用原 ID；没有执行的标 not-run，不以计划或代码存在判 pass。

### SDK — [ED-01-SDK-AND-MODULES.md](ED-01-SDK-AND-MODULES.md)

基准 blob 649fc5701668491e1df3250a43fbb9407bedb9cf；主任务/复验 #9；关联门槛 FR02/03/04/08（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| SDK-01 | 两企业共享 Connector、不同已核实规则；相同 status=30 |
| SDK-02 | 固定原始观测、规则、identityView 和时间；重复 map |
| SDK-03 | 两页，第二页 503；上次 checkpoint=c0 |
| SDK-04 | 相同输入成功后模拟提交响应丢失并重试 |
| SDK-05 | 同制品同来源两个授权账号，第二账号无法读取 REQ-031；查询 Context |
| SDK-06 | A 发起 read 后撤权，再返回成功页 |
| SDK-07 | 只具备 requirements.read，不支持部署能力 |
| SDK-08 | Connector 请求未批准操作或 scope，Mapper 尝试越权输出引用 |
| SDK-09 | 更新 scopeKey 或契约版本、旧游标仍存在 |
| SDK-10 | 源同版本返回不同内容、重复页或快照不一致 |

### INS — [ED-02-PLATFORM-INSPECTION.md](ED-02-PLATFORM-INSPECTION.md)

基准 blob 6b97700b73b1cbd322cd16ccf7a12f3d37e9416a；主任务/复验 #10；关联门槛 FR05/08（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| INS-01 | 已知平台文档版本与当前部署吻合 |
| INS-02 | 指定无文档模拟平台，执行我的需求/翻页 |
| INS-03 | POST 搜索与 GET 业务写入模拟反例；许可只含搜索 |
| INS-04 | 同时存在其他标签、第三方请求、跨域跳转 |
| INS-05 | 脱敏 HAR 含正文 token、URL 敏感参数、私密字段 |
| INS-06 | U1008 与 U2002 各有独立 ACL 及同名人员 |
| INS-07 | 401、MFA 提示、429、网络失败 |
| INS-08 | 预算耗尽或取消，晚到响应；恢复时更换账号 |
| INS-09 | UI 并发加载、缓存、截断响应、字段含恶意指令 |
| INS-10 | 字段名 planDate/数值 status，无额外业务依据 |
| INS-11 | Profile 缺引用、未知 readSafety、候选或内容版本改变 |
| INS-12 | 无可用浏览器桥、仅脱敏 HAR 或缺少可靠 API |

### MAP — [ED-03-SEMANTICS-AND-MAPPING.md](ED-03-SEMANTICS-AND-MAPPING.md)

基准 blob 4852edb9993bc9627151801d88876f0ac5fd8df6；主任务/复验 #9/#10/#13；关联门槛 FR01/02/04/05/07/08/09（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| MAP-01 | A/B 同 status 30、不同来源/流程；相同代码 |
| MAP-02 | status 数字 30、字符串 "30"、未知 99、missing/null 分别 |
| MAP-03 | 同一适用范围两批准规则输出矛盾 completion |
| MAP-04 | active 与最终 outcome；重开但旧 resolution |
| MAP-05 | 当前提测计划 12-15、后改 12-20、无初始历史；同字段 B 含义不同 |
| MAP-06 | 需求改名、改版、重开、编号复用且代次未知 |
| MAP-07 | 两个同名人员、owner 与 creator 不同，未知账号 |
| MAP-08 | 共享系统、歧义任务链接、不可见端点 |
| MAP-09 | 同一属性两个不同权威来源，主源陈旧或撤权 |
| MAP-10 | SQL 审核扩展正确/错误版本、覆盖 core 属性、缺 scriptVersion |
| MAP-11 | 当前消费者不支持扩展或定义不可访问 |
| MAP-12 | 候选规则、自报 approved、同 ID/version 不同 digest、版本不匹配 |
| MAP-13 | 规则语义修订、原始记录未改变、已授权历史 |
| MAP-14 | 同输入/批准 bundle/时钟/identityView 重复 map；含恶意指令文本 |
| MAP-15 | 嵌套拆分、稳定子身份；见 §3 |
| MAP-16 | 字典/关联 0/1/N、同名及跨授权；见 §3 |
| MAP-17 | 组合条件、缺失值传播；见 §3 |
| MAP-18 | 部分聚合与正式完成分离；见 §3 |
| MAP-19 | 固定时态输入、修订与真实变化；见 §3 |
| MAP-20 | 受审函数、预算、恶意输入与隔离；见 §3 |

### TECH — [ED-03B-MAPPING-ENGINE-ADR.md](ED-03B-MAPPING-ENGINE-ADR.md)

基准 blob 3df60851e6590eb72ce6d233faf00b4057036a9b；主任务/复验 #9/#10/#11/#14；关联门槛 FR04/05/06/08/11（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| TECH-01 | 精确依赖及构建版本、license/NOTICE、漏洞及完整性，真实 Windows/宿主、离线可复现；未经批准依赖/不可复现失败 |
| TECH-02 | TS strict 编译、运行 schema 校验、严格类型、整数精度、null/missing/unknown/no-match、空集合及显式时间；与独立 oracle 不一致失败 |
| TECH-03 | MAP-15–19 嵌套拆分、稳定身份、0/1/N lookup、多来源关联、覆盖感知聚合、固定版本历史；无越权或虚假全量结论 |
| TECH-04 | 静态 metadata 与 source/artifact/import graph 精确绑定；未批准/同版本替换、未声明输入输出、动态加载/顶层副作用测试；运行投影或审批拒绝；不能以 lint 通过代替安全验证 |
| TECH-05 | 候选隔离与真实宿主权限实证，测试网络/文件/秘密不可达、死循环、输出膨胀、内存、取消、迟到结果及其他任务可用性；无技术隔离则未信任代码路径阻塞 |
| TECH-06 | Ajv2020 或等价既有 validator，coerceTypes/useDefaults/removeAdditional=false，完整 rc.2 与私有 schema，不修改数据；与 Python reference 回归及业务 validator 对照 |
| TECH-07 | #9 记录代表性负载下实际构建/加载/执行耗时、CPU/RSS、请求量与取消等基础指标；#14 复验基本可用及资源有界性。详细分位数、GC 与极限并发优化后置；未经实测不称优于 CEL |
| TECH-08 | 规则元数据依赖/证据 lineage、规则版本变更重放、精确制品批准、升级失败与回滚；无伪业务事件/撤权恢复 |

### GEN — [ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md](ED-04-BUILDER-AND-INDEPENDENT-VALIDATION.md)

基准 blob 6a1d24fe0b4b35757fca48244fdc1531a13219f3；主任务/复验 #10；关联门槛 FR04/05/08/09（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| GEN-01 | A-track 已知平台及公共 SDK；企业特定字段/流程不同 |
| GEN-02 | B-track 指定无文档 Web；无现成 Profile/映射 |
| GEN-03 | 先固定 oracle，冻结候选；随机化/保留 ID、页序、状态组合 |
| GEN-04 | SDK/制品/metadata/lock 摘要绑定；替换 JS 或同版本内容 |
| GEN-05 | 缺业务日期/状态证据或两企业相同字段异义 |
| GEN-06 | 部分能力报告如 §7，尝试启用失败项及依赖项 |
| GEN-07 | 模拟同账号合法/其他账号 ACL、会话过期、撤权/在途请求 |
| GEN-08 | 生成代码含未批准 import、顶层副作用、秘密访问或超预算；真实权限隔离测试 |
| GEN-09 | 构建/验证失败、取消、预算耗尽、恢复时 Profile/SDK 变化 |
| GEN-10 | 合法 JSON 但错误业务规则；部署成功/可见任务全完成但正式需求未完成 |
| GEN-11 | 未支持扩展、旧消费者/定义无权限、授权基本视图 |
| GEN-12 | 审批后改源码、换依赖或取消批准，再请求激活 |

### RT — [ED-05-RUNTIME-AND-SYNCHRONIZATION.md](ED-05-RUNTIME-AND-SYNCHRONIZATION.md)

基准 blob 95293113569d8382ab45c85debdb19c30dfa9214；主任务/复验 #9/#14；关联门槛 FR03/08/09/11（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| RT-01 | 同 unit 多个 due/hint/manual 请求 |
| RT-02 | 多来源活跃任务+低频发现、资源饱和 |
| RT-03 | 可靠分页终端 c1、重复 token、第二页失败或不一致 |
| RT-04 | 普通分页及独立正向组、有跨页依赖组 |
| RT-05 | 原生增量重复/乱序/gap、游标过期；时间戳相同/晚到 |
| RT-06 | 304、无缓存或 scope/epoch 已变化 |
| RT-07 | 两 scope 重叠、缩小范围及真实 tombstone |
| RT-08 | 同时提交两个共享事实；CAS 失败、同版本异内容 |
| RT-09 | 提交前崩溃、提交后响应丢失/重启/广播失败 |
| RT-10 | 撤权与提交/Context 响应/订阅并发，持久化失败及重启 |
| RT-11 | 401、权限403、限流403/429、503、timeout |
| RT-12 | 睡眠/断网及恢复、瞬时部署无历史 |
| RT-13 | schema drift、unknown state、规则修订和业务改期 |
| RT-14 | 不同 workspace/epoch、重复 delta/revision gap |
| RT-15 | 映射超时/内存/队列/磁盘满，另一个源正常 |
| RT-16 | 代表性多源持续负载，UI 关闭，激活/结束活动 |

### PKG — [ED-06-PACKAGE-AND-LIFECYCLE.md](ED-06-PACKAGE-AND-LIFECYCLE.md)

基准 blob 1082afff943d3cdb6e721c9802b132c941de183a；主任务/复验 #11；关联门槛 FR06/08/11（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| PKG-01 | 从独立 TS 企业工程构建、固定依赖；空缓存且断外网安装 |
| PKG-02 | 篡改包、错误发布者、自带公钥、自报批准、同版本异 digest |
| PKG-03 | 非法归档路径/链接/超限、未列文件、验证后替换 |
| PKG-04 | 两账号同制品独立配置及认证 |
| PKG-05 | 只安装未启用，启用未授权或未批准能力 |
| PKG-06 | protocol/SDK/语义/依赖不兼容或公共依赖升级 |
| PKG-07 | 新权限、源绑定或认证变化 |
| PKG-08 | 正常升级及 cursor 不兼容 |
| PKG-09 | 迁移/预检/切换前各阶段失败、取消及崩溃 |
| PKG-10 | 切换后崩溃、重复 apply、旧在途请求 |
| PKG-11 | 新版已提交真实变化后回滚，迁移不可逆 |
| PKG-12 | 撤权、撤销发布者、审批过期、旧版安全禁止 |
| PKG-13 | 真实宿主执行隔离、候选恶意代码、超时及故障 |
| PKG-14 | disable/uninstall/reinstall、另一实例仍引用包、并发操作 |

### EVO — [ED-07-FEEDBACK-AND-EVOLUTION.md](ED-07-FEEDBACK-AND-EVOLUTION.md)

基准 blob 66a4024a139ce1e9c1089d610f17bea87266114f；主任务/复验 #12/#13/#14；关联门槛 FR07/08/09/10/11（切片）。

| ID | 原用例输入/目标（索引） |
| --- | --- |
| EVO-01 | 人工未有系统报警即报告错误、Agent 提出冲突 |
| EVO-02 | 结构漂移 vs 401/429 vs 用户偏好 vs 真实业务改期 |
| EVO-03 | 同字段 status=30 不同流程版本 |
| EVO-04 | 重复反馈、不同主体及不同时间样本 |
| EVO-05 | 依赖 lineage 完整/缺失、跨属性组 |
| EVO-06 | 修订候选回放、错误旧值、隐藏反例及未受影响数据 |
| EVO-07 | 错误关系、错误聚合、错误推断完成 |
| EVO-08 | 新旧规则重放同原始值；并发真实改期 |
| EVO-09 | 缺原始证据、未知生效日、已删除历史 |
| EVO-10 | 撤权与修正/缓存/发送竞态、旧 generation |
| EVO-11 | 制品审批失败、升级中断、旧版已知错误或不可信 |
| EVO-12 | 旧消费者、Context 缓存及已有 Agent 会话 |
| EVO-13 | 多实例部分升级、验证失败/成功/再次出现 |
| EVO-14 | 反馈带秘密/不可信文本、诊断风暴、取消与恢复 |

## 3. MAP15–20 细化（原 ED03A 已有，非新增范围）

| ID | 前置/步骤 | 独立预期与失败判据 |
| --- | --- | --- |
| MAP-15 | 合成需求含两个活动，子对象稳定 key A/B；重排数组、追加 C、去掉 key；用相同来源和不同修订映射 | A/B EntityRef 不因顺序变，C 独立；缺 key 隔离该子对象，不按索引或标题生成正式身份；派生子标识不冒充独立源绑定 |
| MAP-16 | 已批准关联视图分别给 0/1/2 个同 key，另一个同名不同账户对象不在许可内；执行 lookup/join | 0 为 unknown 或经证明 absent，1 唯一候选，2 conflicting；无同名猜测、隐藏数量/对象泄漏、权限传递；输出基数有界 |
| MAP-17 | status=30/devFlag=1，分别将 devFlag 改为 0、missing、null、字符串 "1"；scope flow-a-v2 与 v1 分开 | 仅严格适用条件得对应已核实结果；no-match 不推断相反事实；可独立 status-only 规则不因可选字段缺失被阻断；缺必需输入 unknown；无隐式类型转换 |
| MAP-18 | 三个已核实必需任务，两完成一未完成；第二轮仅获准见两个完成且覆盖 partial；部署 success，正式需求未完成；空集合 | 完整覆盖可得 2/3 辅助认知；partial 只可见计数、全量未知，不泄露第三个；空集不推导正式完成；任一派生结果不得覆盖企业需求正式完成状态 |
| MAP-19 | 固定授权 prior/current source、规则版本与 observedAt，重复执行；同原始值改映射，再提供可信源改期 | 结果确定性、时间精度保留；仅知识变化不产生业务事件；实际改期凭同语义前后证据产生一次；缺历史/权限时 unknown |
| MAP-20 | 有界 input/output/关联集合，候选含未批准 import/动态代码、恶意业务文本、超时循环、错误组 | 静态/真实隔离与预算拒绝或终止，不访问秘密、不发外部请求、不提交迟到或非法输出；不当空结果；其他独立能力可继续。无真实隔离则不可信路径 blocked，不以 lint 证明安全 |

## 4. 贯穿式复验（复用既有 ID，不增任务）

| 跨模块路径 | 独立预期与禁止输出 | 关联 ID |
| --- | --- | --- |
| A/B 已知/未知企业，经正常登录与真实 HTTP 发现、生成、构建、独立验证、批准、个人安装、Context 查询 | 公开 A 样本与 [ED03 Snapshot](ED-03-example-snapshot.json) 相符；B 同值不同义；隐藏 seed/ACL/页边界独立保管；不可复制 SDK、硬编码公开样本、直接灌 Canonical 或泄漏 U1008 数据给 U2002 | INS02/06/10、SDK01/05、MAP01/07、GEN01–03/07、PKG01/04、FR04/05/08/09 |
| 正常提交→故障分页→独立正向组→重复/乱序→重启→撤权 | 完整 c1 与事实/事件/receipt 原子，失败不进父水位、不删缺项；同逻辑键在不同实例和 scope 不碰撞；旧 epoch/generation 不提交/发送；Delta apply 原子、错 key/缺口/重复 commit 冲突拒绝，重新获准 Snapshot；无伪历史 | SDK03–06/09/10、RT03–10/14、PKG10/12 |
| 同形漂移→反馈→隔离→修订→精确制品→修正→真实改期→安全恢复 | 依 [ED07 公开 fixture](ED-07-example-correction.json) S1–S6；已知错误不能作为 stale，guard 未解禁不能消费候选；D2 批准/安装不等于修正通过；同源回放 knowledge 不生 business；实际改期独立证据只登记一次；新旧投影匹配语义；回滚不恢复已知错误、权限或覆盖真实新事实 | MAP13/19、GEN04/12、RT08/10/13/14、PKG08–12、EVO03/06–13 |
| 多实例并发、升级/卸载、UI 关闭、Source 限流与资源压力 | 同制品字节可共享，账号、实例、游标、能力投影独立；一个来源故障不拖垮其他来源；有界队列/重试/取消，服从限流，正常同步零模型调用；Agent 完成不改企业事实；实际宿主不支持时声明限制 | SDK05/07、RT01/02/11/12/15/16、TECH05/07、PKG04/14、EVO13/14、FR09/10/11 |

## 5. 可执行路径和证据

1. 每任务仅在依赖验收和用户明确授权后启动；锁定实际代码 HEAD、公共 SDK、依赖 lock、测试 runner/fixture/oracle、制品与政策。先执行 #4 已要求的参考 526+55+40 套测试，命令以真实仓库 README/工程交付为准；SIM02 已知命令 python -m unittest discover -s tests -v（该目录），python run_trace.py。不得编造尚不存在的 pnpm 脚本。
2. 独立验收方在 Builder 开始前创建模拟源的真实业务定义、ACL、可核实页面/接口、隐藏 seed、预期和禁止输出。真实 HTTP 服务、测试控制面隔离、候选摘要冻结后，可信 runner 从正常端口运行；公开 ED02/03/07 样本仅供开发/回归。验收期望不能调用被测 mapper 生成；故意错误映射须被捕获。测试失败/取消/预算边界和重启由 runner 注入；记录实际环境和命令。
3. 按用例固定前置与动作、比较实际输入/事实/关系/权限/版本/水位/事件/receipt/Context，报告负面断言与原 ID。必要时将原断言用自动化测试实现，但不改预期。实际宿主、内网和未信任代码路径依独立许可及隔离；不可运行即 blocked/unverified，不能用模拟替代。性能以代表性目标负载基础可用/资源有界为准。
4. 每项报告字段：caseId、taskIssue、FR refs、baseline/implementation SHA、environment、command、oracle/runner/fixture version、input reference（脱敏）、expected/actual refs、assertion refs、status(pass/fail/skipped/blocked/not-run)、failure reason、known limitations、evidence location、reviewer。制品/审批相关另绑定 artifact/report/approval digests。未运行不能标 pass。用户确认后才更新工程验收状态。

此矩阵只证明验收设计可定位，不是工程测试结果。统一契约 H02/H03 的集合键与知识 guard 验收已并入既有 RT14、EVO08/10/11/12；不扩充发布门槛。
