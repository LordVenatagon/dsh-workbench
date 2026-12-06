# 迁移规范与工程边界

## 优先级冲突
架构基准取代旧 P2 对整个产品的范围限制（Agent Bridge、智能 Adapter 已进入第一代）；不取代冻结 UI 或 P2 前端验收。S1 OPEN-GATES 中要求早期真实样本的建议由用户最新决策调整为先模拟；正式发布仍须真实授权接入，模拟通过不等于正式验收。SIM02 不替代 S1 Schema；两份 Schema SHA256 均为 711dc82b546c6670696f68164b25fd9487cb3cef07bf2bcdac9769a428c93ea2。P2.1 legacy ID、整数 revision、旧 bridge 不固化为新标准。R01 只是一份候选修复。

## 建议目录（须先审计真实仓库）
- packages/protocol: Schema、语义注册、兼容、协议测试
- packages/adapter-sdk: 标准接口、合规测试、企业扩展
- packages/adapter-runtime: 同步、采集策略、授权、事务、诊断
- packages/business-context: 授权查询、订阅、定位、证据、反馈
- packages/simulation-lab: 独立原始来源、虚拟时钟、oracle、故障注入、HTTP
- packages/public-adapters: 公共平台适配，非企业私有规则
- packages/perception-engine / workbench: 观察投影与冻结 UI 工程化
- packages/agent-bridge / host: 宿主接口与显式关联
- skills/: Builder 与 Evolution；templates/: 企业独立工程模板
- docs/adr、tests、reference、baseline: 决策、回归和只读资产

不要求创建空包。第一阶段只建立实际使用的模块。建议评估 pnpm workspace + TypeScript/Node；不将 Python 整体移植或一开始重写所有组件。Schema 保留为语言中立资产。Python 测试保留独立 oracle；生产实现必须与其做差分对照。所有依赖锁定并检查开源许可及供应链。无需中心服务器、微服务或复杂工作流引擎。

## 回归命令（从各参考目录运行）
- reference/P2.1: `node --test tests/domain.test.mjs`
- reference/S1-RC02-05: `python -B -m unittest discover -s tests -v`
- reference/S2-SIM02: `python -B -m unittest discover -s tests -v`
- SIM02 trace: `python run_trace.py`（在临时副本内运行，避免覆盖历史证据）。
- 浏览器脚本历史上依赖 Python Playwright 与 Linux Chromium 路径；迁移时显式配置路径，验证实际现代宿主，不能以 set_content 代替 origin/存储/真实手势测试。

## 未完成
S1 OPEN-GATES G1–G9 继续追踪；SIM02 SQLite 整体检查点不是生产安全存储。真实 ACL、在途撤权即时阻断、缓存分区、分页一致性、日志截断/游标过期、持久化增量、跨设备身份、真实宿主和企业分发均未验收。不要以模拟批准列表声称正式审批。SIM02 只有一家企业的五种来源，后续补独立异构企业。正式协议1.0仍未冻结。
