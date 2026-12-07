# P2.0 补充审计 / P2.1 独立候选工程 0.1

本包不是正式 DSH 插件，不包含宿主接入，也未替换冻结原型。Chrome 119 约束已按用户决定取消；现代宿主实测仍必要。正式仓库未提供，因此使用零新增 npm 依赖的 ES modules 和 Node 内置测试，方便迁入现有架构，不构成框架选型。

## 运行

- Node 22.16.0 本轮实测：`node --test tests/*.test.mjs`，无需安装 npm 包。
- `fixtures/default.json`、`fixtures/500.json` 由真实原型运行导出；包括原始需求、事件、跨层引用及旧 selector 的结果。
- 重导出：`python extract.py <冻结HTML路径>`；需 Python Playwright 与 Chromium。脚本目前默认 `/usr/bin/chromium`，Windows 要改为实际路径，或使用 Playwright 已安装浏览器；这不是生产依赖。
- R01 复现及候选：`python verify_r01.py <冻结HTML路径>`，同样要求浏览器；输出独立候选 HTML 和对照截图。两脚本校验原始 SHA256。
- `evidence/node-test.tap`、`evidence/r01.json` 是本轮实际记录。

## 公开在线体验

[Workbench 在线体验](https://lordvenatagon.github.io/dsh-worknerve/)使用本目录的 [R01 候选 HTML](candidate/Atlas-4.5.6-R01-preview.html)。R01 将聚合风险色与动效开关分离，候选沿用现行品牌。交互原型使用内嵌合成场景，生产版尚未发布。冻结 Atlas 4.5.6 是前端设计和原 P2 验收基线。

[独立 Pages 工作流](../../.github/workflows/pages.yml)由 `main` 上的原型或部署构建改动触发，也可从 `main` 手动运行。构建校验 [完整性清单](../../SHA256SUMS.txt)中的候选 SHA-256，只生成一个 `index.html`，并加入原型标识和限制外部请求的内容安全策略。更新候选前应复核内嵌数据及依赖，同步 SHA-256，再用生成的制品执行浏览器冒烟测试。

从仓库根目录构建并在本机提供静态 HTTP 服务，输出目录须为空：

```sh
python scripts/build_pages.py ../worknerve-pages-preview/dsh-worknerve
python -m http.server 8000 --bind 127.0.0.1 --directory ../worknerve-pages-preview
```

在另一终端用已安装的 Chrome 执行验收：

```sh
python -m pip install playwright
python scripts/verify_pages.py http://127.0.0.1:8000/dsh-worknerve/ --channel chrome
```

首次合并并成功部署后，用同一脚本验证公开 HTTPS 地址，再检查发布的中英文 README 入口。冒烟测试覆盖本候选的主要交互路径，原 P2 及 FR-13 仍按各自的验收矩阵执行。

## 实现与边界

| 旧路径 | 新候选 | 结果 |
|---|---|---|
| archived / deadline / stageDue / nextMilestone | src/domain.mjs | 默认与500项逐对象对等，共516项 |
| projectLife | projectInstances | 原型具有 instances 的对象对照原投影；保留旧实例历史 |
| catalog44 / changeEvents | src/bridge.mjs | 导入153/2753条事件与已有引用，不声称修复原型身份歧义 |
| syncAttention451 | attention/riskSummary 及候选HTML | 风险独立于动画，浏览器6组对照 |
| 新增数据消费边界 | DomainStore / MockProvider / ReadState | 原子更新、连续序号、旧版本拒绝、缺口重同步信号、独立已读集合 |

总计526项 Node 测试通过，6组浏览器对照均无页面JS异常；3组候选风险色正确，关闭动效的候选组 pulse=0，启用组 pulse=10；+1 自身和 ::before animationName 均为 none。未证明完整 A-05：后台可见性切换、查看与恢复仍未执行。

## 自主选择及未完成

1. 采用整数连续 revision 作为独立候选协议，过期版本返回 stale、缺口返回 resync；并未实现来源多版本冲突、内容相同 revision 的冲突检测、真实重同步或乱序缓冲。
2. 当前 ID 用 JSON 字符串元组避免分隔符冲突；原型事件 ID 仍是 legacy-alias，不能由此推断生产身份稳定。须由来源提供 ID 或后续确定性映射；不凭名称/日期合并生产事实。
3. 为保留旧行为，旧 fixture 日期仍使用相对天偏移（含小数），未伪造 timestamp 精度。dateOnly 单独通过闰年校验，但完整 TimeFact、业务日历、时区和 DST 未实现。
4. Store 仅为候选骨架：基本引用、事件/需求存在性、scope 环路校验和 forbidden payload 拒绝，不是完整 schema、安全授权或生产持久化。撤权要求调用方提供完整关联删除；当前仅检查事件和 scope 图，不能保证其他实体无悬挂引用。Listener 异常被隔离但未做错误观测；每次提交克隆快照，后续需评估增量性能。ReadState 仅内存隔离。
5. bridge 保存 legacy 数据，不是完整规范化；未补全普通需求的合成阶段实例、人员/责任、交付物、来源可用性、Scope 与 milestone 实体。没有将新内核接入 UI，不能声称产品已经工程化。
6. R01 只对派生风险计算移出动画条件；不改视觉、时间轴、手势，不改原始 HTML。候选尚未执行完整导航/像素/性能回归，不替代 Atlas 4.5.6。
7. 测试采用浏览器 set_content 隔离；非真实 origin，未测持久化与宿主。526 是测试项数量（516 为参数化逐需求），不是526种独立用户行为。

## 下轮顺序

P2.0 实际仓库/宿主仍待审计；可以并行完善独立候选但不宣称阶段正式退出。优先完成 TimeFact/Clock、真实稳定身份与所有实体 schema、来源状态/授权清理、增量冲突及实际数据桥，然后在冻结 UI 的测试 harness 内替换 selector 并跑全量回归。完成后才推进 P2.2 观察状态与导航。保留旧原型作为回滚路径。禁止将阶段二变成新产品设计。
