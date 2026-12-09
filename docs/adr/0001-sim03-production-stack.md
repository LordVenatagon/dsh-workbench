# ADR 0001 · SIM-03 首个正式工程切片

状态：历史切片 ADR（#4 按原范围已验收；不代表正式产品选型或 FR 验收）。其 Node24、依赖锁和原运行证据仅对固定历史 checkout 有效；现行目标技术与工具链见 [STRUCTURE §12](../architecture/software/STRUCTURE.md) 和 [J04/J05](../architecture/software/ENGINEERING.md)。范围为 [CODEX-TASK-01](../CODEX-TASK-01.md)／WB-TASK-002。实施基准为 `c6c1cb663c48cf8f529ebebb6d7084f6f62ac110`，任务原声明基准为 `41ad94cfab7b19e20b5ff50ba8f54cde46bbd30f`。后续主分支提交提供双语文档和架构图，E1 从同步后的主分支开始。

## 决策

- 采用 Node 24 LTS、TypeScript 可擦除语法及 pnpm 12 锁文件。内置 HTTP、`fetch`、取消、测试和 SQLite 已在 Windows 上运行。TypeScript 通过 `tsc --noEmit` 检查，当前工程直接运行源码。根包为私有包，未定义发布流程。
- 用 Node 内置的 `node:sqlite` 提供单机事务、版本比较和持久化。当前 API 仍有实验性警告，同步数据库操作会占用主线程。切片限定规模及并发，未承诺正式性能阈值或持久化迁移方案。
- 用 Ajv 2020 与 formats 校验原切片使用的 rc.2 Schema 候选。Schema 直接引用 S1 的语言中立资产。运行时只加载版本化的本地可信 Schema；默认关闭 `$data`，网络记录只作为实例数据处理。校验时接受 Schema 原有复合类型结构，格式校验保留。
- 使用模块化单体。Connector 读取并校验 HTTP 与原始数据，Adapter 确定性归一化，SQLite 事务保存来源水位与通过校验的事实，Context 根据可信授权读取并清理引用。该结构为本切片的实现边界，公共制品、控制平面和真实宿主接口继续沿路线验证。
- 两个合成来源的 HTTP fixture 和手写业务 oracle 留在测试目录。Python S1、SIM02 和 Node P2.1 原样保留为独立参考，生产代码没有导入其 Runtime。授权端使用显式可信宿主回调，读取依赖授权范围及 epoch。当前根工程保留 rc.2 和 Atlas 4.5.6，不引入新协议。

## 选型证据与取舍

| 选项 | 当前证据与取舍 |
| --- | --- |
| Node + TypeScript | Windows Node v24.16.0、SQLite 3.53.0、pnpm 12.18.0 实测。锁文件通过冻结安装，Node 可直接运行测试字节。内网只需可访问所选 npm 制品。 |
| Python 继续承载正式 Runtime | Python 3.13 与 jsonschema 参考回归有独立价值。采用它会另设生产依赖供应链和跨宿主接口验证。本轮保留参考角色。 |
| 第三方 SQLite 与独立数据服务 | 本切片没有分布式或外部存储需求。内置 SQLite 避免安装本地扩展、GitHub 二进制或管理员权限。更大负载、非实验性 API 与迁移需求用后续证据重新比较。 |
| 复制参考 Runtime 或重写 Schema | 参考为对照实现并保留原源与证据。新代码复用原始术语、场景、已知状态语义与 Schema 文件，保留两侧实现独立性来检测差异。 |

## 锁定依赖

运行依赖 Ajv 8.18.0 与 ajv-formats 3.0.1 均为 MIT，开发工具 TypeScript 5.9.3 为 Apache-2.0，Node 类型 24.10.1 为 MIT。制品完整性见 [pnpm 锁文件](https://github.com/LordVenatagon/dsh-worknerve/blob/e8a00f1a1974cf487de151bd20bf9b2c45d79023/pnpm-lock.yaml)。初始 Ajv 8.17.1 命中 [GHSA-2g4f-4pwh-qvx6](https://github.com/advisories/GHSA-2g4f-4pwh-qvx6)，升级后的标准 npm 审计返回零条公告，切片回归重新执行。

回滚以工程 Git 提交为单位。当前 SQLite 格式只用于合成样本，既有参考数据和授权均不通过回滚恢复。更换策略、停用或重新授予访问范围时，宿主必须先更新可信 epoch。
