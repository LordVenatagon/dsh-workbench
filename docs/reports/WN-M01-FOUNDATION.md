# WN-M01-FOUNDATION · #37 工程交接

2026-12-10 按维护者在实施会话中的直接指令完成本地工程与验证。以 [#37](https://github.com/LordVenatagon/dsh-worknerve/issues/37) 为任务入口，以 [J04 B.1/B.2 与 J05](../architecture/software/ENGINEERING.md#dd-11) 为工程验收依据。

| 项目 | 记录 |
| --- | --- |
| 基准 | `fab69cba9c2b3c7af32908cb1a4311d5bfd81676` |
| 实施提交 | `b5bcad255359667cea809957602db9689f3e7190` |
| 原交付 | [PR #38](https://github.com/LordVenatagon/dsh-worknerve/pull/38)，分支 `codex/worknerve-m01-foundation`，head `2a1ec6749879f327c89053f993ded97ecc766b55`。 |
| 合并与 CI | 主线 `82e3574496476bc1f9bd5307c06888a1af2bcaf0`。Windows CI 在 [PR](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/48509552730) 和 [合并提交](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/48510805483) 均通过。 |
| 复核 | #37 的独立复跑确认原交付三个缺口。下文记录修订与回归用例；总体 P02 的 TD-03/07/08 和维护者验收沿各自的门禁收敛。 |

## 复现

从待复现提交的干净 Windows x64 checkout 开始。下表的原交付证据绑定 PR #38 的 head `2a1ec6749879f327c89053f993ded97ecc766b55`。修订版本的结果见 [#37 复核后的修订](#37-复核后的修订)。实测 Node 26.15.0、pnpm 12.27.0、TypeScript 7.0.2、Nx 24.1.1、Syncpack 15.5.0、esbuild 0.28.2。仓库锁定包管理器和工具，CI 锁定 Node 版本和 Actions SHA。

```powershell
$env:NX_DAEMON = 'false'
$env:NX_NO_CLOUD = 'true'
pnpm install --frozen-lockfile
pnpm peers check
pnpm check:deps
pnpm typecheck
pnpm build --skip-nx-cache
pnpm architecture-check
pnpm test:integration
pnpm dev:harness
```

`pnpm test` 依次执行架构与集成测试。直接运行 `pnpm test:integration` 前先构建，以便集成测试走真实 package exports 和 JS 制品。Harness 是公开合成 CLI，其数据来自 fixture，并经实际客户端的展示函数输出。

```text
A: R-101 Release preparation · 2026-12-18
B: R-102 Intake review · 2026-12-21
```

| J04/J05 检查 | 原交付的 Windows 证据（PR #38） |
| --- | --- |
| M0 基线与旧回归 | 隔离导出 `e8a00f1a1974cf487de151bd20bf9b2c45d79023`，使用经发布校验和核对的 Node 24.16.0、原 pnpm 12.18.0 与 TS 5.9.3。原 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm test` 均退出 0，33 项历史回归通过，含 SIM-03 12 个原 oracle checkpoint。下文记录覆盖范围。 |
| Workspace | 新 Windows clone 使用空 pnpm store，锁定安装、peer、catalog 检查、TS7 类型检查、4 包全量无缓存构建退出 0。根 lock 使用同一 catalog；工作树在验证后干净。 |
| 源码与 bundle | `pnpm architecture-check` 退出 0。实际扫描 20 模块、39 条 import 边，重新打包并检查 6 个公开子路径。DSH backend bundle 可达 16 个源码输入，client 可达 2 个，分别使用 Node 与 browser 打包目标。12 个检查用例通过，其中源码与 bundle 反例由实际检查命令拒绝并断言退出码 1。 |
| 组装 | 成品导出实际组装六域、四内核及现有结构探针，单一 composition 模块注入生命周期和窄读端口。默认运行时对需求查询返回 `unavailable`。 |
| 合成业务 | `pnpm test:integration` 退出 0，10 项通过。独立字面期望验证 A/B 投影和两条 CLI 输出。跨主体定向请求与未知 ID 返回相同结果，且均未读源记录。另覆盖 unsupported、未知覆盖、排队取消、取数前撤权、资源部分失败逆序回滚、关闭重复执行、重启后旧视图/排队查询失效及订阅释放。 |
| CI 与接手 | [Windows workflow](../../.github/workflows/foundation.yml) 使用只读内容权限和无缓存构建。已在独立 Windows checkout 本地执行等价命令。首轮 GitHub CI 在 setup-node 自动探测缓存时找不到尚未安装的 pnpm，未进入构建。工作流已关闭自动包管理器缓存，后续结果记录在交付 PR。 [首轮运行](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/48509272538) |

## 包与端口

| 所有者 | 入口与职责 |
| --- | --- |
| `@worknerve/contracts` | `/structure` 是开发诊断 DTO，`/view` 是合成查询、返回和视图关闭的窄接口。 |
| `@worknerve/core` | `/structure` 保留诊断入口并导出可信装配入口。composition 注入 Context 的 `RequirementSource`、Authorization 的 `RequirementAccess` 和 Runtime 的资源获取函数。Context 负责获准最小字段投影，Runtime 负责代际、取消前置检查所用的生命周期状态和资源回收。PR #39 的结构探针还会调用八个待实现领域和内核各自的可执行不可用边界。 |
| `@worknerve/presentation` | `/structure` 渲染诊断和 ViewClient 返回的需求字段。 |
| `@worknerve/dsh-plugin` | `/backend` 提供可信装配入口，`/client` 从 ViewClient 获取 DTO 并渲染。合成调用者身份和测试注入由 [fixture](../../tests/fixtures/requirements.mjs) 与 [harness](../../tests/harness/main.mjs) 提供。 |

Nx 实际图为 core、presentation → contracts，dsh-plugin → core、presentation、contracts。源码和 bundle 门禁进一步限制 dsh-plugin 两个入口及 core 包内模块方向。可用 `pnpm exec nx graph --file=nx-graph.json` 导出项目图，包级 bundle 源码输入见各包的 `dist/graph.json`。热构建命中 4/4。本地验证 checkout 给 lock 加临时注释后命中 0/4，随后恢复。用 `nx show projects --affected --files=<路径>` 分别输入根 lock 和 rc.2 schema 路径，均选中四个包。架构、依赖检查、集成和 harness 由根脚本直接运行，重复架构检查重新打包并实际运行全部负例。

## 依赖与 M0 证据

- TS 7.0.2 负责 CLI 类型检查。TypeScript 6.0.3 提供源码 AST API 并满足 Nx 的 peer 范围。Nx 与 Syncpack 均为开发依赖。esbuild 生成实际分离的入口和元数据。Node 26 比对、安装和运行已实证。
- TypeScript 工具报告 Apache-2.0，Nx、Syncpack、esbuild 报告 MIT。锁定环境的 `pnpm licenses list --json` 还列出 0BSD、BlueOak-1.0.0、BSD-2-Clause、BSD-3-Clause、ISC 和 Python-2.0 的传递包。安装只执行明确列出的 esbuild 0.28.2 构建脚本，Nx 的 Windows 可选原生包实测可用。Nx 的 minimatch 按审计结果覆盖至同系列 11.0.10，最终 `pnpm audit` 退出 0。 [TypeScript 工具链说明](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) · [pnpm 安装脚本设置](https://github.com/pnpm/pnpm/blob/main/pnpm/docs/settings/build.md) · [minimatch 公告](https://github.com/advisories/GHSA-3924-r96c-gp9w)
- [SIM-03 #4](https://github.com/LordVenatagon/dsh-worknerve/issues/4) 验收整合 `40ea9e10671f8540eb92eec36f5c989b6b56e089`，[SIM-04 #9](https://github.com/LordVenatagon/dsh-worknerve/issues/9) 整合 `19d9db5bccbda4b47815f065ba8f08fe31f66890`。历史复跑以 J04 指定的原 checkout 为准，未编辑其测试、oracle 或锁文件。
- SIM-03/04 原锁文件固定为 `e8a00f1a1974cf487de151bd20bf9b2c45d79023:pnpm-lock.yaml`，Git blob 为 `771607c360b2a84217e8938c676304a320941c3e`。Git 原始字节 SHA-256 为 `d1b96b1fa3537b8657d5be6aef1ee8a76dfd42da0d9b24de0894642da64a3c5b`。原记录的 `c377fa7c91a01e8d57d0625215c5c3412fec6ed848ec4bd7ad8fa199a863f713` 是 Windows CRLF checkout 字节的 SHA-256。
- rc.2 schema 路径为 `reference/S1-RC02-05/schemas/protocol.json`。在历史基准 `e8a00f1a1974cf487de151bd20bf9b2c45d79023`、PR #38 原交付 head 和 PR #39 工程修订 head 中，该文件和 `reference/S2-SIM02/schemas/protocol.json` 均为 Git blob `943f53f97df6ddc1e965c9e77eeba790d4eeab0b`。Git 原始字节 SHA-256 为 `711dc82b546c6670696f68164b25fd9487cb3cef07bf2bcdac9769a428c93ea2`。原记录的 `a137912def5fd48fbcb02c3e82f1a131b80fd8ac3229cd5fd71519ce0a5fd037` 是 Windows CRLF checkout 字节的 SHA-256。
- 新根 lock Git blob 为 `5de929ae811df5ce974fe2bc0766b44096c5cc58`。本任务无沿用的 SIM HTTP、映射、C08 持久行为实现，同一输入机制的跨实现差分在此切片不适用。保留旧 oracle 复跑和新合成独立期望各自的证据。
- [SIM-05 #10](https://github.com/LordVenatagon/dsh-worknerve/issues/10) 的远端 `codex/sim05` 核对为 `8ed5a04f1d173034c02c8f3a303f432e0eaeee62`。可能的根配置冲突仍为 `package.json`、`pnpm-lock.yaml`、`tsconfig.json`、`.github/workflows/sim03.yml`。本分支从 main 独立启动，#10、[PR #21](https://github.com/LordVenatagon/dsh-worknerve/pull/21) 和封存域未参与实施或验证。

在仓库内用 PowerShell 和 Node 复算，每行依次输出引用、Git 原始字节 SHA-256、Windows CRLF 字节 SHA-256。Git 输出由 Node 直接按字节读取。

```powershell
@'
const { execFileSync } = require('node:child_process')
const { createHash } = require('node:crypto')
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
for (const ref of [
  'e8a00f1a1974cf487de151bd20bf9b2c45d79023:pnpm-lock.yaml',
  'e8a00f1a1974cf487de151bd20bf9b2c45d79023:reference/S1-RC02-05/schemas/protocol.json',
  'f25e034fec12611ffc770a6a2182b6271ff337dc:reference/S1-RC02-05/schemas/protocol.json'
]) {
  const raw = execFileSync('git', ['cat-file', 'blob', ref])
  const crlf = execFileSync('git', ['-c', 'core.autocrlf=true', 'cat-file', '--filters', ref])
  console.log(ref, sha256(raw), sha256(crlf))
}
'@ | node
```

## 局限与回退

M1 只覆盖合成需求读取。真实 DSH 身份/传输、持久化、C08 事实提交、Effect 运行时、Adapter 可执行 ABI 与 M2 纵向链后续处理。客户端是可运行 CLI harness，真实 DSH/Atlas 体验和浏览器宿主验证待后续授权。正负例证明当前仓库的工程依赖门禁，生产运行隔离依赖后续宿主验证。

原交付可追溯到 PR #38 的固定基准和合并提交。修订以合并提交为基准，可单独回退修订。现有分支兼容性问题应在单独 checkout 用根 lock 重装并重跑本页命令。正式交付使用 `Refs #37`，复核绑定实际 base/head。 [P02 独立接手入口](https://github.com/LordVenatagon/dsh-worknerve/issues/33)

## #37 复核后的修订

工程修订基准是 PR #38 的合并提交 `82e3574496476bc1f9bd5307c06888a1af2bcaf0`，工程修订 head 为 `f25e034fec12611ffc770a6a2182b6271ff337dc`。修订包含三项独立复核问题的回归。 [PR #39](https://github.com/LordVenatagon/dsh-worknerve/pull/39)

- 限制 DSH 后端到 WorkNerve Core 的跨包依赖，只经已有的装配入口。新增负例验证额外 Data 内核导出、入口重定向、bundle 直连和经 composition 的转导出均被实际 checker 拒绝。
- Integration、Adapter、Perception、Binding、Evolution、Data、Transaction 和 Reactive 各提供不可用状态。可信装配通过已有开发者结构探针的 `probeOwner(id)` 调用这些边界，集成用例校验八个模块。
- 活动的 ViewClient 先识别能力，再检查读取数据源，默认装配区分 `unsupported` 和 `unavailable`。新增集成用例覆盖两种返回及关闭后的旧视图。

在该工程修订 head 上，Windows 下 `pnpm architecture-check` 的 16 项架构检查和 `pnpm test:integration` 的 12 项集成测试全部通过，合成 CLI 继续输出 A/R-101 与 B/R-102。 [PR #39 的 Windows CI](https://github.com/LordVenatagon/dsh-worknerve/actions/runs/48513945941)

合成装配仍沿 J04 的 M1 范围，真宿主、ABI、持久化、可信外部调用及 M2 走原验证入口。哈希与测试计数的文档返工待独立复核。
