# DSH Workbench — 工程开发约束

先阅读 `README.md`（英文镜像 `README.en.md`）、`docs/PRODUCT-VISION.md`、`docs/PRODUCT-ROADMAP.md`、`docs/ADAPTER-ARCHITECTURE.md`、`docs/TRANSITION.md`、`docs/CODEX-TASK-01.md`、`baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md` 和冻结前端的两份规范；源资产只读。`reference/` 是参考实现，不是生产模块。`archives/` 是历史归档，不要将旧版本混合导入。所有业务样本均为合成数据。

- 产品愿景与路线补充总体能力和阶段边界；Architecture Baseline 1.0 管已确认架构原则和第一代约束，Atlas 4.5.6 管视觉交互；原 P2 验收仍有效，Chrome 119 专项已取消。不得静默修改冻结 HTML。
- 当前主要建设 Adapter；继续 CODEX-TASK-01 与 S0–S10，不因长期路线自行扩大实施范围。需求、任务、会话、会话内子任务是观察维度，不是固定数据树。完整 L2–L4 UI 与授权业务操作尚待独立设计，不属于当前任务；宿主能力必须实证。中英文 README 同步维护。
- 协议 rc.2 尚未正式冻结；变更须记录 ADR、兼容性及回归。保留原始语义、事实证据、稳定身份、未知状态、正式时间线；本地辅助不得覆盖企业事实。模型不得逐次参与确定性同步。
- 企业适配工程独立；公共 Adapter 组合扩展；凭据、企业私有样本、内部地址不进入公共仓库或外部模型。正式语义变更须人工核实，用户和系统均可反馈；不得伪造批准。
- Adapter 和 Business Context 独立于 UI。Agent 显式绑定任意业务层级，授权最小上下文；Agent 完成不是需求完成。所有访问边界应 fail closed；撤权不能等待普通同步恢复。
- 当前仅模拟环境；不得尝试企业内网、扫描外部平台或虚构宿主 API。正式宿主与企业接入待本地验证。
- 优先免费开源可审计依赖，兼顾 Windows、pnpm、内网 npm。优先评估 TypeScript/Node 生产切片，Python 保留为独立参考验证，不强制技术选型。依据实际仓库和依赖能力写 ADR。
- 每次改动提交可复现测试、实际命令和结果、已知缺口；不得用测试数量冒充全面验收，不降低断言迁就实现。不自动发布、不推送、不修改真实系统，除非明确授权。若工作区已有代码，先审计并保留用户变更。
