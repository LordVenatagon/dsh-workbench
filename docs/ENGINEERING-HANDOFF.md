# Engineering Transition 1.0

**历史原始交接记录**：以下为初始迁移包及当时的使用方式，不是当前工作指令。已验收 #4/#9 及其证据保持原义；现行接手从 [AGENTS](../AGENTS.md)、[统一导航](README.md) 与 [J06](architecture/software/README.md#j06) 开始。原包清单及冻结资产不随当前文档维护重签。

面向 Codex Cloud / 本地 Codex 的统一迁移交接包。包含八份原始归档、解包后的当前基线与参考工程、统一回归日志、开发约束和首轮任务。不是已初始化的生产仓库。

## 使用
1. 解压本包，将目录内容放入新的或已授权的 Git 工作区（已有工程先审计，不覆盖）。公共云端仅使用本包合成数据，不加入企业真实信息。
2. 在 Codex 中选定仓库/环境，提交 `docs/CODEX-TASK-01.md` 的任务全文。让 Codex 先读 AGENTS.md 和基准。
3. 以该 Git 工作区作为唯一正式工程来源；后续通过小步提交、测试和评审迭代，而不是继续独立 ZIP。

## 资产优先级
- `baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md`：总体架构、产品范围、治理。
- `baseline/DSH-Handoff-4.5.6/`：冻结 UI、设计语言、P2 验收规范。
- `reference/S1-RC02-05/`：当前协议 rc.2 权威候选、完整 Schema 及待验收项。
- `reference/S2-SIM02/`：最新模拟运行参考；含 SIM01 回归，不另合并旧 Runtime。
- `reference/P2.1/`：历史领域回归和 R01 修复候选，不取代冻结 UI。
- [历史 archives](https://github.com/LordVenatagon/dsh-worknerve/tree/fcc13a8facabf9447ad536cff9c5aebf092cdf8b/archives)：八份原始归档（包括 P2.0 和旧候选），2026-12-10 移出 main 工作树，按固定历史版本审计、追溯和缺口复查。

本次重新运行：Node v22.16.0、Python 3.13.5、jsonschema 4.26.0；P2.1 526、S1 55、SIM02 40 全通过（共621项，包含不同层级/部分重叠场景，不是621个独立业务能力）。原始日志见 [历史 evidence](https://github.com/LordVenatagon/dsh-worknerve/tree/fcc13a8facabf9447ad536cff9c5aebf092cdf8b/evidence)。原交接10个 SHA256 全通过；S1/SIM02 Schema 字节一致。未重跑浏览器视觉测试。当时的 SHA256SUMS.txt 用于验证本交接包文件完整性，不代表发布者签名；初始交接清单见[固定版本](https://github.com/LordVenatagon/dsh-worknerve/blob/4791e4b9f9fb41379c9c772144ef841d9395079c/docs/engineering-transition-1.0.SHA256SUMS.txt)，后续历史部分清单见 [69a699ee](https://github.com/LordVenatagon/dsh-worknerve/blob/69a699ee4058cad4dc7f06c4e9936e6ea65de06c/SHA256SUMS.txt)。不使用已移除的旧根清单验证当前开发树。
