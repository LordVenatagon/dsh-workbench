# SIM-03 · 可复现的 HTTP 接入切片

关联 [WB-TASK-002 / Issue #4](https://github.com/LordVenatagon/dsh-worknerve/issues/4) 与 [权威任务](CODEX-TASK-01.md)。样本覆盖 SIM02 需求和部署的 12 个虚拟时钟检查点。质量、文档、Agent 等其他来源继续由原参考回归覆盖。技术决策见 [ADR 0001](adr/0001-sim03-production-stack.md)。

## 运行

使用 Node v24.16.0 与 pnpm 12.18.0。前置依赖从 npm 安装后，测试只访问本机回环，fixture 使用独立端口及自动关闭的 HTTP 服务。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
```

- [运行时](../verification/legacy/sim03-04/src/sim03/runtime.ts) 提供 `sync(scope)` 和 `query(scope)`。集成测试使用两个受信任的 Consumer Scope、临时 SQLite、含真实 HTTP 的断言与可控故障。
- [模拟服务](../verification/legacy/sim03-04/tests/sim03/simulator.ts) 独立生成源侧原始行和审计。
- [手写业务预期](../verification/legacy/sim03-04/tests/sim03/oracle.json) 根据 SIM02 生命周期独立陈述每个检查点。它不调用 Adapter 或标准数据生成逻辑。
- [验收证据](reports/WB-TASK-002.md) 记录命令、实测及发布矩阵覆盖。

## 模拟源契约

每个模拟来源使用 `http://127.0.0.1:<ephemeral-port>`。合法来源与类型在 Runtime 启动时由可信配置绑定。GET 请求在响应前通过 `Authorization: Bearer` 验证；fixture 从进程内生成合成令牌。真正业务身份及租户分配不来自报文或消费者自定义输入。

| 方法与路径 | 参数 | 响应和一致性 |
| --- | --- | --- |
| `GET /v1/manifest` | 无 | 返回 `version`、`source`、`kind`、`snapshot`、`upper`、`at`、`auditFloor`。条目与审计共用已锁定的镜像。 |
| `GET /v1/items` | `snapshot`、`offset` | 返回 `snapshot`、`offset`、`next`、`entries`。`next=null` 是最后一页。完整库存用于检测重复、消失、版本回退和同版本冲突。本模拟平台没有对象删除或 ID 重用契约。 |
| `GET /v1/audit` | `snapshot`、`offset`、`after` | 相同分页结构，`entries` 为 `seq`、`at`、`before`、`after`。序号连续到 `upper`，`after` 为持久化水位。显式留存下限 `auditFloor` 之前的记录可能不可用。 |

源侧需求使用 `R1`、`flow`、`due`，部署使用 `job_run`、`ticket`、`target`、`result`。原始名词、版本及来源证据随转换保留，稳定身份由命名空间、来源实例、类型和源 ID 决定。 部署的需求来源由可信配置显式绑定。Artifact 不混入冻结前端，源码不含实际企业访问能力。

- Connector 对协议版本、来源、分页连续性、完整库存和可用审计的前后链进行校验。409/410 使整个抓取计划失效，最多重开一次 manifest，禁止混合不同快照。已知审计窗口内存在缺口时拒绝提交。显式留存截断后以完整库存及连续剩余审计恢复，保留已知事实，并以历史不完整及回填标记描述证据缺口。缺失的时间线不会补造。常规同步增量读取审计，仍读取完整原始库存来校验对账。
- 存在留存缺口时，已知对象的首条保留审计必须带有 `before`。它必须与已提交的源行完全一致，或具有严格位于已提交水位和留存下限之间的源版本。冲突会保留旧水位、事实和事件，并将来源标为陈旧。合法恢复继续标记历史不完整，其保留事件按回填处理。
- 401、403 无自动重试且阻断受影响来源。429、503、超时和传输故障只有有界 GET 重试。支持 `Retry-After` 秒数和 HTTP 日期，超过等待预算时保留限流诊断。默认单请求尝试 1500 ms，最多额外 2 次重试，单请求累计等待预算 2000 ms。默认不跟随重定向；单页最多 256 KiB，每个集合最多 100 页及 10,000 条记录。同步允许调用者取消。
- Adapter 把 raw 事实、计划修订、事件和规则版本分开映射。需求以其权威来源的 `DONE` 确认完成，技术部署成功、无权限与未知状态均不会让需求误归档。规则修正重算投影，保持来源审计事件的 ID、到达类型和原始证据。
- SQLite 按工作区、受信任 Scope 和来源分区。每来源的水位与事实一个事务提交，事务失败保留上次完整版本。独立来源可继续同步。版本比较阻止并发覆盖，进程重启后需认证一次才恢复已提交的可见性，水位仍用于增量恢复和去重。
- 可信宿主负责每次 grant 改变时生成新 epoch。查询、凭据获取之后、HTTP 完成之后及事务提交前复查当前权限。已撤权的来源及依赖实体、关系、证据从消费者结果剔除。旧期授权获取的在途数据无法发布到新 epoch，查询也无法复用旧 epoch 的缓存。合成 SQLite 原始记录不通过 Context 暴露。该验证不包括真实企业 ACL、字段级权限、同用户进程隔离、磁盘安全擦除或数据保留治理。
- `SyncResult` 用受控错误码区分验证、权限和基础设施故障。消费者查询将已有可信事实标注为部分覆盖或陈旧。当前没有 webhook、外部传输、写回、真实企业配置或 DSH 部署。
