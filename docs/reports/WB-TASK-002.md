# WB-TASK-002 · 工程交付证据

| 项目 | 事实 |
| --- | --- |
| 任务 | [Issue #4](https://github.com/LordVenatagon/dsh-workbench/issues/4) · [CODEX-TASK-01](../CODEX-TASK-01.md) |
| 分支与基准 | `engineering/sim03-http` · `c6c1cb663c48cf8f529ebebb6d7084f6f62ac110` |
| 执行 / 会话 | Codex · Session Reference Unknown |
| 审查 | 待 ChatGPT 独立工程复审及用户验收 |
| 运行环境 | Windows，Node v24.16.0，pnpm 12.18.0，SQLite 3.53.0，Python 3.13.9 |

## 实施与技术决策

- [ADR 0001](../adr/0001-sim03-production-stack.md) 说明生产栈、依赖来源、模块关系及选型范围。
- [根工程](../../package.json) 与 [锁文件](../../pnpm-lock.yaml) 固定 Node/pnpm 工程入口。生产切片位于 [src/sim03](../../src/sim03)，测试和独立样例位于 [tests/sim03](../../tests/sim03)。
- [HTTP 与授权契约](../SIM-03-HTTP.md) 给出运行方法、实际源协议、快照及审计恢复边界。

## 已运行

| 证据 | 命令与结果 |
| --- | --- |
| Windows 工程初始化 | `pnpm install --frozen-lockfile --ignore-scripts` 安装成功，锁文件版本化。 |
| 类型检查 | `pnpm typecheck` 通过。 |
| 回环 HTTP 集成 | `pnpm test` 12/12，零失败、零跳过。第一个测试比较全部 12 个时间线检查点，两次改期、部署成功与业务完成分别断言。其余覆盖分页和重开、同版本冲突、版本漂移、SQLite 回滚及恢复、审计缺口、401/403/429/503、超时与取消、两个受信任 Scope、在途撤权、来源身份、映射修正与未知状态。 |
| 独立候选协议校验 | Windows 上逐步读取 HTTP 并将 12 个 `query` 结果传给 S1 `validate_snapshot`，12/12 通过。 |
| 历史参考回归 | P2.1 的 `node --test tests/domain.test.mjs` 526/526。S1 与 SIM02 分别执行 `python -B -m unittest discover -s tests`，S1 55/55（jsonschema[format] 4.26.0），SIM02 40/40（jsonschema 4.25.1）。原始参考代码与历史证据保留。 |
| 依赖审计 | `pnpm audit --registry=https://registry.npmjs.org --json` 升级 Ajv 至 8.18.0 后零条公告。此前 8.17.1 有一条中等级公告并已修正，升级后重新执行类型检查和集成测试。 |

### 复现独立协议校验

使用装有 `jsonschema[format]==4.26.0` 的 Python 3.13，在仓库根目录执行。

```sh
node --disable-warning=ExperimentalWarning tests/sim03/export-snapshots.ts | python -X utf8 -B -c "import sys,json; sys.path.insert(0,'reference/S1-RC02-05'); from validate import validate_snapshot; rows=[json.loads(line) for line in sys.stdin]; assert len(rows)==12; [validate_snapshot(row) for row in rows]; print('12/12 valid')"
```

GitHub Actions 仅订阅本任务分支的 push，采用 Windows 托管运行器和只读仓库权限。精确 Actions ref 已以公开仓库 `git ls-remote --tags` 核对。托管运行结论以对应提交的 Actions 记录为准。[checkout v7.0.1](https://github.com/actions/checkout/tree/3d3c42e5aac5ba805825da76410c181273ba90b1) · [setup-node v7.2.0](https://github.com/actions/setup-node/tree/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce)

## 基线资产

基准提交的当前清单 145/145、Atlas 冻结交接 10/10、S1 原清单 41/41、SIM02 原清单 22/22 以 Git blob 字节核对。Windows 工作区可能有行尾转换，冻结内容以 Git 字节为准。架构原件与归档、Atlas HTML 与原归档的对应文件均一致。

| 冻结资产 | SHA-256 |
| --- | --- |
| Architecture Baseline 1.0 | `88e49a7e0f40cf6d57c4b690d33196abdb446fa34b6eb977ec395951f478883c` |
| Atlas 4.5.6 HTML | `3dce24f37082b4c2e38b795dea30bea021af0d713421f3d57905adbe5d982f44` |
| Canonical 1.0.0-rc.2 Schema，S1 与 SIM02 同字节 | `711dc82b546c6670696f68164b25fd9487cb3cef07bf2bcdac9769a428c93ea2` |

## 验收边界

| 门槛 | 当前证据 |
| --- | --- |
| FR-02 / 原 G2 | 同源稳定身份及不同来源相同外部 ID 隔离真实通过。跨设备迁移、ID 重用未运行。 |
| FR-03 / 原 G7 | 回环鉴权、审计增量、有界重试、分页快照、一源故障隔离、SQLite 原子提交与重开通过。完整 SIM-03、真实平台同步及负载验证仍待完成。 |
| FR-08 / 原 G6/G7 | 受信任 Scope 过滤、来源隔离、在途和读时撤权、401/403 权限回退通过。真实 ACL、独立 OS 沙箱、凭据存储及磁盘保留仍待验证。 |
| FR-09 | 独立进程内授权查询通过，未运行 DSH 宿主挂载或 Atlas 投影／视觉验收。 |
| FR-11 | 合成崩溃边界以提交前失败和关闭重开验证。未运行断电、多进程负载、长期调度或含高水位的耐久性测试。 |

本切片只使用两种可控模拟来源。SIM-04 继续验证独立的异构模式与来源语义；先保留本轮未知状态、凭据错误和留存缺口等接口负例。真实权限、性能和发布验收继续以现有发布矩阵为准。
