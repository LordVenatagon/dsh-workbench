# DSH Workbench — Adaptive Adapter 架构

状态：2026-12-06 确认建设方向；具体接口、包格式、技术栈和平台选择待 ADR 与实际验证。以 Architecture Baseline 1.0 第 5–8 节为约束，不另造平行协议。

## 职责与边界

Adapter 是面向所有授权消费者的企业业务连接基础设施，不是 Atlas 专用后端。企业正式事实来自授权来源；Agent 活动由宿主 Bridge 提供，本地辅助事实独立。统一语义不强制企业改变流程；标准可扩展，单个 Adapter 可渐进实现能力。

```mermaid
flowchart TD
  Platform[授权企业平台] --> Connector[公共 Connector / 企业扩展]
  Connector --> Runtime[确定性 Runtime]
  Runtime --> Store[Canonical Store / Resolution]
  Store --> Context[授权 Business Context]
  Context --> UI[多层 Workbench]
  Context --> Agent[Agent / 插件]
  Host[Agent Activity Bridge] --> Store
  Local[Local Source] --> Store
  Feedback[人工与运行反馈] --> Skill[Builder / Evolution Skill]
  UI --> Feedback
  Runtime --> Feedback
  Skill --> Project[企业私有适配工程]
  Project --> Review[测试 / 人工核实]
  Review --> Package[版本化制品]
  Package --> Connector
```

## 三个平面

| 平面 | 职责 |
| --- | --- |
| 认知 | Builder/Evolution Skill 审查授权 API、认证、实体、状态、关系、权限、历史、分页、限流及变化；发现缺口并生成候选 |
| 知识 | 企业私有 Skill、语义映射、规则、证据、适用范围、版本、反例及测试 |
| 执行 | SDK/Runtime 确定性采集、归一化、校验、协调、同步及诊断；不要求模型逐次参与同步 |

公共 Adapter = 通用 Connector + 默认平台语义 + 平台审查 Skill；企业工程通过组合扩展，未知自研平台由通用 Builder 审查。不绕过认证。Acquisition Policy 与 Evolution Policy 独立。企业工程独立维护 manifest、依赖锁、规则、schema、fixtures、测试、迁移及变更记录。

## 数据与交换

覆盖组织/团队/项目/责任、需求与缺陷、任务及依赖、阶段与排期、技术系统、代码与部署、质量与验收、文档与交付物、变化事件及证据。Agent 会话与子任务主要由 Bridge 提供。标准需支持稳定 EntityRef、ExternalIdentity、Relation、Assertion、FactResolution；不强制所有 Adapter 提供所有字段。

沿用 Manifest、Capability、Snapshot、Delta、Evidence、Diagnostic、Locator、Feedback、KnowledgeRevision；Action/Intelligence 预留。稳定 Core、独立 Domain Pack、企业命名空间扩展；schema、语义解释、反例、合规与兼容策略共同治理。未知不可当正常，来源术语与证据保留；属性级权威、推断与事实分离。

## 运行及安全

独立来源游标与标准提交版本；原子提交、幂等、缺口恢复、部分失败安全对账、同版本冲突检测。区分 retire/revoke/evict/retract/backfill/correct/invalidate。撤权立即隔离，授权 epoch 阻止旧在途结果恢复撤权数据；授权先于输出、索引、聚合和模型上下文。凭据仅安全运行时引用，不进入制品；个人认证独立。未知状态、历史回填和映射修正不得伪造业务变化。

## 生命周期与验收

平台认知 → 资产生成 → 合规及反例测试 → 人工核实 → 版本化发布 → 安装与确定性运行 → 多消费者使用 → 人工/系统反馈 → Evolution Skill 改进候选 → 回归及再次审批。反馈不直接修改业务事实或自动发布未核实语义。

优先复用企业 npm/Git/制品仓库或离线包，格式待定。可信发布者、完整性、依赖审查、兼容、安装升级、回滚、身份和个人状态迁移均需验证；回滚不能恢复已撤权数据。企业私有样本默认不分发，不默认跨企业共享，不未经授权外发。

第一代至少验证真实授权接入、部分能力运行、异构语义映射、公共依赖升级与企业扩展、两用户隔离、失败回滚、人工反馈发布闭环及 UI 关闭后的独立消费（按宿主能力验证）。SIM-03 为下一工程切片，模拟结果不替代生产验收。
