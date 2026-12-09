# WB-TASK-004 · SIM-04 工程交付

任务 [#9](https://github.com/LordVenatagon/dsh-workbench/issues/9)，分支 `codex/sim04`。起始提交 `ec887604e896cb6d1044953b61e701417c8f57b1`，包含已验收 [SIM-03 #4](https://github.com/LordVenatagon/dsh-workbench/issues/4) 的整合提交 `40ea9e10671f8540eb92eec36f5c989b6b56e089`。交付 SHA 和托管检查见 [PR #15](https://github.com/LordVenatagon/dsh-workbench/pull/15)。

## 实现

- [公共 HTTP 读取](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a00f1a1974cf487de151bd20bf9b2c45d79023/src/sim03/connector.ts) 复用受控 GET、请求与响应上限、快照分页、一致性对账及增量审计，为 SIM-04 注入显式原始行解码器。每页验证快照、位置和获准 view，manifest 同时核实来源、契约及认证账号。
- [运行时](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a00f1a1974cf487de151bd20bf9b2c45d79023/src/sim03/runtime.ts) 复用 SQLite 原子提交、授权栅栏、checkpoint CAS、重启复验、rc.2 验证和旧 SIM-03 API。[SIM-04 封装](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a00f1a1974cf487de151bd20bf9b2c45d79023/src/sim04/runtime.ts) 使用明确配置的账号、来源、view 和个人关注，等价刷新合并，单一调用者取消后仍服务其余调用者。每个来源独立提交，分页错误保留该来源最近可信结果和水位。来源查询只请求获准 view，令牌绑定该 view；范围或账号变更用新读取基线。
- [结构化 TS 规则](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a00f1a1974cf487de151bd20bf9b2c45d79023/src/sim04/rules.ts) 只注册仓库内受审的两个合成业务规则。Orchid 将 `Resolved` 映射为待验收，Cedar 将它映射为已完成。保留原始状态与证据，未知状态没有确定完成结论，已完成转为已知未完成时产生可回溯的 reopen 事件。同名员工按来源账号 ID 识别。必要关系须有唯一可见目标和来源确认，歧义、缺失或未经确认的关联不进入投影。
- `query(scope)` 提供获准采集结果，`perception(scope)` 从中构造责任、参与、关注及必要关联的默认感知范围。关注不扩权。仅按授权给出能力与覆盖，查询输出省略私有水位。

## 局部实现决策

复用 SIM-03 的 Node 24、TypeScript、Ajv 和 SQLite。SIM-04 使用独立的 SQLite workspace 键域，沿用 SIM-03 键以读取既有数据。源端每个授权 view 提供可独立验证的连续水位。源记录原始 revision 与 view 内水位分开，事件和证据从源记录版本生成稳定身份。按 [统一契约 §4](../adapter/T02-INTEGRATION-CONTRACT.md#4-集合键能力切片和-delta-一致性) 使用紧凑 JSON 元组区分实例级能力键、覆盖键和组合身份。SIM-03 当前没有生产 Delta codec。本次输出授权 Snapshot，未启用 Delta 订阅。协议 rc.2、Atlas 及参考实现按原基线复用。

## PR #15 独立审查整改

依据 [独立审查](https://github.com/LordVenatagon/dsh-workbench/pull/15#pullrequestreview-6214656698)，本轮代码提交 `9529ce13a396b44bb4c947b6e0476b4247f6a5d7`，与最新核对的主分支 `9b8f87de89ca1db2937f2694bb3755b7395cbe81` 生成预演树 `2fb8ea89579283f268ad41ad170ccb9620ab0841` 并回归验证。预演树中的 T03 理论、治理、路线和文档导航与主分支对应 Git blob 逐项一致，冻结基线和参考资产无差异。报告提交仅更新本文。

- **RT-05/08，FR-03**。在同一授权读取单元内，Connector 比较已提交库存与新库存、缺口前态与已知事实，以及保留审计的前后态。真实源版本不得回退。同源版本必须有相同的解码后业务内容，比较排除 view 序号。冲突时保留上次事实、证据、事件和持久化水位，覆盖可降级。五个 HTTP 反例分别验证留存链和库存版本回退、仅前态回退、前态同版本异内容，以及无保留审计时库存回退或同版本异内容。三个 HTTP 正例验证同事实重编号后合法回填、保留或删除审计的重编号、以及只有新库存时接受更高源版本且不补造事件。
- **FR-02/08，C08**。获准采集与个人感知 Snapshot 各按授权分区持久化公开 revision。初次登记高于旧缓存内部计数器，其后发布内容有变化时推进，等内容重复读取保持版本；内部同步 generation 和 view 水位继续私有。HTTP 正反例让最新提交的 Cedar 来源返回 403，再恢复访问，验证同一 epoch 下两个视图版本均前进，拒绝时消失的事实和证据不会被旧投影复用。进程重启后先返回待复验视图，重新核实身份后再返回已获准数据。来源观测时间由当前可见来源计算，排序以对应视图的 revision 为准。
- **范围标识**。由可信配置给精确读取范围分配稳定、非秘密的覆盖标识。实例能力与对应 coverage 各自引用该获准范围。个人感知用独立的能力键和覆盖键，只对其筛选结果报告部分、未知或不可用等覆盖状态。调用者以授权上下文及投影类型分别读取两个完整 Snapshot，并在该视图内比较版本。两份结果不能拼成同一完整采集集合。rc.2 格式保持兼容，Delta 路径仍由后续任务处理。

## 可复现验证

Windows，Node v24.16.0，pnpm 12.18.0。合成平台监听随机本地回环端口，直接运行 HTTP、SQLite 和 rc.2 数据路径。业务预期独立写在 [oracle.json](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a00f1a1974cf487de151bd20bf9b2c45d79023/tests/sim04/oracle.json)，通过 [验收用例](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a00f1a1974cf487de151bd20bf9b2c45d79023/tests/sim04/runtime.test.ts) 对照。独立发布审查仍由后续评审执行。

| 命令 | 实际结果 |
| --- | --- |
| `pnpm install --frozen-lockfile --ignore-scripts --offline` | 通过，锁文件无变动 |
| `pnpm typecheck` | 通过 |
| `pnpm test` | 33 通过、0 失败、0 跳过。SIM-03 17 项、SIM-04 16 项 |
| SIM-03、SIM-04 导出经 Python S1 `validate_snapshot` | 12/12、9/9 通过，包含拒绝与恢复后的两个视图 |
| `reference/P2.1` 中的 `node --test tests/domain.test.mjs` | 526/526 |
| S1、SIM02 各目录中的 `python -B -m unittest discover -s tests` | 55/55、40/40 |
| `pnpm audit --registry=https://registry.npmjs.org --json` | 0 公告 |
| Node/Python 对照同一渲染用组合键（分隔符、重音及非 BMP 字符） | 紧凑 UTF-8 JSON 一致 |
| `node --disable-warning=ExperimentalWarning tests/sim04/benchmark.ts` | 2 来源、214 实体。初读 152 ms / 218 请求，增量审计加库存核对 47 ms / 113 请求，被取消的调用约 1.8 ms 返回。累计 CPU 298 ms，结束 RSS 144 MiB |

基准为一次合成运行，不作为生产阈值。增量只减少审计读取，仍有完整库存对账的网络成本。Python 按 [SIM-03 报告](WB-TASK-002.md) 预备 `jsonschema[format]` 后，从仓库根目录执行：

```powershell
node --disable-warning=ExperimentalWarning tests/sim04/export-snapshots.ts | python -X utf8 -B -c "import sys,json; sys.path.insert(0,'reference/S1-RC02-05'); from validate import validate_snapshot; rows=[json.loads(line) for line in sys.stdin]; assert len(rows)==9; [validate_snapshot(row) for row in rows]; print('9/9 valid')"
```

将导出路径改为 `tests/sim03/export-snapshots.ts`，预期数量改为 12，即可复跑 SIM-03 投影校验。

## 验收映射及评审边界

| 首代门槛（SIM-04 切片） | 已得到的证据 |
| --- | --- |
| FR-02 | 同来源账号和跨来源对象独立、不同账号同名、职责变更、0/1/N 关联、范围外关联抑制 |
| FR-03 | 实际分页、增量审计、错误页保留旧水位、一源失败另一源提交、重启、重基线、取消和原子提交失败恢复 |
| FR-04 | 两套异构来源、公共读取和运行复用，业务前后状态、未知、重开和部分覆盖均对照独立预期 |
| FR-08 | 两账号挂接不同授权范围，scope 与凭据的匹配检查，已知撤权和在途旧结果阻断，403 后剔除旧结果 |

[T02 验收矩阵](../adapter/T02-ACCEPTANCE-MATRIX.md) 关联证据与剩余范围：

| 验收族 | 本轮证据 | 剩余 / 未运行 |
| --- | --- | --- |
| SDK | SDK-01/02/03/05/06/07/09/10 核心合成场景；SDK-04 重复读/重启不重复提交、SDK-08 源端拒绝错 view/账号 | SDK-04 未单独注入已提交后回应丢失；SDK-08 未加载外部 Mapper |
| MAP | MAP-01 状态异义，MAP-02 未知字典值，MAP-04 重开和过期完成时间，MAP-06 重开后稳定 ID，MAP-07 同名账号，MAP-08/16 歧义及不可见端点，MAP-14 同输入重跑，MAP-19 可回溯的真实状态变化 | MAP-02 严格类型反例矩阵、MAP-03/09 多规则或多源权威冲突、MAP-05 改期语义、MAP-12 外部规则审批、MAP-15/17/18/20 高级规则、聚合和隔离未完整运行 |
| TECH | TECH-01 已锁定既有依赖，TECH-02 严格 TS 与运行时数据验证，TECH-03 确定性映射与关联；TECH-06 两种校验器对照；TECH-07 合成负载 | TECH-04 外部制品摘要审批、TECH-05 未信任 TS 执行隔离、TECH-08 精确制品升级与回滚未运行。动态候选加载未开放 |
| RT | RT-01 合并与取消，RT-03/05 错页及留存缺口，RT-08/09 真实源版本冲突、持久化回归与事务回滚，RT-10 已知撤权及拒绝/恢复时投影版本，RT-11 复用 HTTP 错误回归、RT-13 未知状态及 SIM-03 漂移回归；完整来源独立 checkpoint，部分范围不提升到全局完整 | RT-02 长时公平与配额、RT-04 无一致性普通页的正向例外、RT-06 条件请求、RT-07 多 scope 聚合及 tombstone、RT-11 限流型 403 分类、RT-12 睡眠/断网、RT-13 不同契约版本及 RT-14 Delta 订阅通路未跑。数据交付采用授权 Snapshot |

评审重点包括：view 的来源权威和账号契约能否支撑后续 Adapter，权限已变化时旧投影是否始终失效，关联抑制与覆盖的语义是否清楚。真实企业 ACL、宿主、物理崩溃、盲测及发布验收待对应任务和授权环境。保留 Issue #9 供独立审查和用户验收。

> 历史命令与链接对应验收时的根路径；现行结构分支迁出入口见 [legacy verification](../../verification/legacy/sim03-04/README.md)。不以迁移后布局改写原验收事实。
