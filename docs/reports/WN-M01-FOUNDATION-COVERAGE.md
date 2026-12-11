# WorkNerve #50 · M1 暂停交接

**本轮 #50 本地验收通过。维护者确认以 DSH Web 的独立复跑作为宿主验收依据，Electron 桌面验证后置。M2 继续暂停。**

| 你需要判断的事 | 当前状态 |
| --- | --- |
| 主线已经有什么？ | #37 原有的工程骨架已验收。#50 的第一部分，也就是 rc.2 数据校验，已由 #54 合入主线。 [原验收 #47](https://github.com/LordVenatagon/dsh-worknerve/pull/47) · [校验器 #54](https://github.com/LordVenatagon/dsh-worknerve/pull/54) |
| 这次实际做成了什么？ | 本地代码能启动、取消、释放和恢复运行资源。真实 SQLite 经过事务回滚和进程退出后的恢复测试。Chrome 里 A 只能看到 R-101，B 只能看到 R-102。真实 DSH Web 已加载 WorkNerve 前后端，授权请求取得 R-101，匿名请求被拒绝，卸载同时清理界面和后端。 |
| #50 现在是什么状态？ | 本地候选已按本轮范围通过。GitHub 上的 #50 尚待交付登记。Electron 桌面专属验证为维护者批准后置。 |
| 成果放在哪里？能否从 GitHub 接手？ | 从任务分支 `codex/m1-foundation-coverage-local-current` 接手。本轮验证基准为 `904209d`，候选提交以该分支记录为准。 [任务分支](https://github.com/LordVenatagon/dsh-worknerve/tree/codex/m1-foundation-coverage-local-current) |
| 现在需要做决定吗？ | 当前按要求暂停。M2 的恢复条件是 #50 完成适用的独立验收并获得维护者明确恢复指令。 [#50](https://github.com/LordVenatagon/dsh-worknerve/issues/50) · [M2 #49](https://github.com/LordVenatagon/dsh-worknerve/issues/49) |

## 本轮验收决定

2026-12-11 维护者确认，本轮采用 DSH Web 的真实前后端装配及独立复跑作为 #50 宿主验收依据。Electron 与 Web 共用 DSH 的 Web 客户端，桌面专属载入、身份传递和卸载在需要交付 Electron 路径时另验。

**通过**

- 独立 Chrome 演示。合成用户 A 只见 R-101，B 只见 R-102，切换身份、取消和退订均通过。
- DSH Web 实际宿主。使用 DSH 0.2.2-rc.5 随附的 CLI、Cordis 和 Web 前端。受管模块经真实加载器装载，在 DSH 的 React renderer 内运行 hooks。持本地启动凭证的浏览器经 Connection 验证后调用 WorkNerve 后端，显示 R-101；匿名请求返回 401，URL 尝试切换身份返回 400。用 Loader 移除测试插件后，界面槽位、React effect 和后端资源均被清理，原请求路径停止交付探针数据。

**批准后置**

- Electron 桌面壳独有的载入、身份传递和卸载仍未运行。由 J04 的宿主工作轨在需要交付 Electron 路径时承接，届时使用获准且已进入工作区的桌面测试会话；完整撤权排序和不可逆交付仍归原 H2 和后续阶段门禁。探针把获准连接固定当作合成主体 A，并未验证两个宿主身份到业务主体的绑定。 [J04/J05](../architecture/software/ENGINEERING.md) · [DSH 桌面载入说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/README.md)

已用全局 Chrome DevTools MCP 1.16.0 实跑独立 Chrome A/B 页面，并连接了 DSH Web 探针页面，确认组件挂载和认证读取。回归脚本使用现有 Playwright，可单独复跑。 独立上下文复跑双端用例通过，包含卸载后停止交付数据的断言，Session ID 为 Unknown。临时包带有 DSH 需要的客户端声明，WorkNerve 现有 ESM 入口继续供常规消费者使用。

## 接手查证

记录日期 2026-12-11，Asia/Shanghai。初始任务基准 `13956f942f7db2dae702920339577e55634f415e`。在 #54 合入后，最终验证从 `904209d58216bed1394c59bf2f561942952a1f8f` 新建干净 Windows 工作树，逐文件复制未提交候选。#51 已合入现行覆盖要求，#55 的开放修订只作追溯参考。 [#51](https://github.com/LordVenatagon/dsh-worknerve/pull/51) · [#55](https://github.com/LordVenatagon/dsh-worknerve/pull/55)

| 检查项 | 结果与证据 |
| --- | --- |
| 工程基线和依赖边界 | **Pass**。单一 catalog/lock、Nx 和 Syncpack。四包无缓存构建、23 个源码模块、42 条依赖边和七个公开构建入口。后端沿用 esbuild 的 ESM、静态入口和 metafile 门禁；浏览器由 Vite/Rolldown 构建。违规 SQLite 导入、浏览器导入可信 codec、移除或更改 canonical 资产均被拒绝。 [架构回归](../../tests/architecture/structure.test.mjs) |
| rc.2 数据输入 | **Pass**。`decodeBackendSnapshot` 复用 #54 的 schema 和 Ajv 8.18.0、ajv-formats 3.0.1。实际校验合法输入、非法字段和版本、越界 revision 与错误的命名空间、工作区或访问周期。失败返回 `invalid-data` 或 `forbidden`。原 schema SHA-256 为 `711dc82b546c6670696f68164b25fd9487cb3cef07bf2bcdac9769a428c93ea2`。 [协议验收用例](../../tests/foundation/canonical.test.ts) |
| 运行资源与存储 | **Pass**。`createManagedBackendRuntime` 用 Effect 4.2.0 Scope/Layer 管理运行代，验证并发启动、取消、启动失败恢复、关停和旧句柄失效。Node 26.15.0 实际使用 SQLite 3.54.1，验证 WAL、约束失败回滚、未提交进程退出后重开，以及资源关闭。SQLite source ID 为 `2026-10-16 14:45:20 555e07ef33f69a0957d24d8e555b702464a131d6f1607f4c3c1e4551e8e6ca76`。 [运行时和存储测试](../../tests/foundation/runtime.test.ts) |
| 浏览器和 DSH | **Pass，限独立浏览器和 DSH Web 宿主**。React 19.3.1、Vite 8.2.4、Playwright 1.65.2、Chrome 158.0.8127.38。浏览器还验证了加载状态、切换身份清空旧结果，以及无权限与记录不存在都返回不可用。DSH 0.2.2-rc.5 在一次性测试 profile 中真实装配客户端与后端，宿主运行在 Node 24.21.0 / Cordis 4.1.0。 [浏览器用例](../../tests/browser/foundation.spec.ts) · [后端探针](../../tests/host/dsh-foundation.mjs) · [双端探针](../../tests/host/dsh-client-foundation.mjs) |
| Electron 桌面 | **Not Run，批准后置**。本轮宿主验收采用 DSH Web。完整 read unit、九集合 Delta、原子写入、完整 Atlas、生产执行器和真实企业接入沿原阶段门禁。 [#50 验收条件](https://github.com/LordVenatagon/dsh-worknerve/issues/50) |

### 复验命令

最终环境为 Windows PowerShell、Node 26.15.0、pnpm 12.27.0。以下命令的实际退出码均为 0。

| 命令 | 实际结果 |
| --- | --- |
| `pnpm install --frozen-lockfile --ignore-scripts` | 锁定安装及供应链策略通过 |
| `pnpm check:deps`、`pnpm peers check` | catalog 与 peer 检查通过 |
| `pnpm typecheck`、`pnpm typecheck:browser` | 两套类型检查通过 |
| `pnpm build --skip-nx-cache` | 4/4，运行时设置 `NX_DAEMON=false`、`NX_NO_CLOUD=true` |
| `pnpm test` | 23 项架构、15 项集成、16 项基础全部通过 |
| `pnpm build:browser`、`pnpm test:browser` | 浏览器构建通过，真实 Chrome 1/1 |
| `node tests/harness/main.mjs` | A 返回 R-101，B 返回 R-102 |
| `pnpm test:host` | `WORKNERVE_DSH_DESKTOP_ROOT` 指向获准本机安装后，探针返回 ACTIVE、RELEASED、UNLOADED |
| `pnpm test:host:client` | DSH Web 双端装配、宿主认证读、拒绝匿名请求、Loader 卸载和资源释放通过 |
| `node --test scripts/tests/engineering-snapshot.test.mjs` | 11/11 |
| `pnpm audit --json`、`pnpm -r licenses list --json` | 审计各严重级别 0，158 个许可条目均有 SPDX 分类 |
| `git diff --check` | 通过 |

测试结束后 4177 端口无监听，DSH 隔离配置目录无残留。初版和中间验证工作树的清理命令被宿主策略拦截，两处仍保留。
