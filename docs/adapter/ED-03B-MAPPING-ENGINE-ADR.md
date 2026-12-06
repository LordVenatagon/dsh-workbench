# ED-03B — Semantic Mapping Engine 技术选型 ADR

**现行确认状态（2026-12-06）：Accepted design。** 用户审阅 [关键设计报告](T02-DESIGN-REVIEW-REPORT.md) 后明确“理论方面全部认可”，C01–08 已批准；本文件按 [已确认统一契约](T02-INTEGRATION-CONTRACT.md) 实施，以下原轮次 Proposed/待确认及 TD Open 表述保留为历史过程记录，当前专项状态以 [交接审查](T02-HANDOFF-REVIEW.md) 最新结论为准。实际依赖、宿主、隔离与测试仍待实证；非 Task Ready，不扩大 #4 或授权 #9–14。

状态：Accepted direction，2026-12-06（用户明确决定“那就转向ts”）。**结构化原生 TypeScript SDK 为第一代规则实现唯一常规路线；CEL 首选方案已被替代，不作为实施前置、不引入双引擎。** 具体 SDK 签名、隔离机制、依赖版本、预算及工程验收仍待实证，非 Task Ready。历史 CEL 候选完整保留在 [原 ADR commit](https://github.com/LordVenatagon/dsh-workbench/blob/2edb66fb4deb4a40e46f2b21ac9fbf10e83f71e4/docs/adapter/ED-03B-MAPPING-ENGINE-ADR.md)，其中 CEL/profile/候选回退路径不再有效。

依据 [GOV-002](../DEVELOPMENT-GOVERNANCE.md)（blob 3303b7003af350fcc8a65413cec8d93f43a7be38）、[ED03](ED-03-SEMANTICS-AND-MAPPING.md)、[ED01](ED-01-SDK-AND-MODULES.md)、[ED02](ED-02-PLATFORM-INSPECTION.md)、[CODEX-TASK-01](../CODEX-TASK-01.md)。适用 #9/#10/#13/#14，#11/#12 消费制品及修订契约；不改变 #4 授权、Core rc.2、FR 或 T03 暂停状态。SIM03 正式栈/锁文件尚待核实，不据此要求重写已授权工程；若宿主实际栈冲突，须在 #9 依赖验收前提出兼容 ADR。

## 1. 决策依据与技术栈

目标是 Agent 生成、独立工程制品、持续业务认知修正，而非面向非程序员的低代码规则平台。TS 提供成熟编译/测试/调试和完整数据处理表达力；用显式规则元数据补足依赖追踪及审查，不用另一套语言解析器。CEL 的受限表达式与静态分析优势仍成立，但动态规则更新优势有限（语义变更本就必须重新批准、构建、发布）。通用代码扩大执行风险，人工批准不能替代有效隔离。未实测性能或 Agent 生成优劣，不宣称 TS 安全或速度天然更优。

- TypeScript + Typed Semantic Rules SDK：常规规则、公共领域函数及企业扩展。
- 原有 rc.2 Mapping 的严格等值匹配作为数据表/SDK 内置固定映射，非另一表达式引擎；JSON Pointer 用于字段选择。
- JSON Schema Draft 2020-12，TS 栈优先 Ajv2020 + ajv-formats；保留已有 reference validator 行为回归。若已有等价验证实现则复用。
- Node.js/pnpm 按实际已验收工程栈选择；不预设版本、包布局或 bundler，不引入任意编译插件/脚本。
- 不依赖 CEL/JSONata/JMESPath/JSON Logic，不自研 DSL、规则平台、工作流执行器。重新考虑独立语言须另立 ADR，非默认回退。

依据公开机制：[TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/basic-types.html) 类型检查不等同运行时约束；[compiler API](https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API) 可用于 AST 审查但不证明任意代码无副作用；[Node vm](https://nodejs.org/api/vm.html) 非安全机制，[worker_threads](https://nodejs.org/api/worker_threads.html) 支持终止及部分资源限制但非权限沙箱；[Ajv](https://ajv.js.org/json-schema) 结构校验不证明语义。原 CEL 对照见历史版本。仅接受免费开源可审计依赖。实际 Node/TS/Ajv 版本由获准工程核对 registry、lockfile、license/NOTICE、依赖漏洞、完整性及离线安装，精确锁定。

## 2. SDK 架构

```mermaid
flowchart TB
  B["Inspector / Builder<br/>语义定义与规则工程"] --> A["Rule Bundle<br/>静态 metadata + TS sources + tests + evidence"]
  A --> V["独立编译 / 静态检查 / 独立 oracle"]
  V --> H["人工批准精确制品与依赖 digest"]
  H --> G["Registry<br/>只加载已批准制品"]
  G --> K["Typed Semantic Rules SDK"]
  subgraph SDK["SDK 公共内核"]
    K --> D["defineRule / defineMapping<br/>defineRelation / defineConstraint"]
    K --> F["公共领域函数<br/>结构、时间、身份、关联、覆盖"]
    K --> E["企业专有纯函数"]
  end
  R["Trusted Runtime<br/>授权、scope、epoch、generation"] --> I["有界授权输入视图<br/>raw / dictionary / related / prior"]
  I --> W["受控规则执行器"]
  D --> W
  F --> W
  E --> W
  W --> C["候选结果 + 诊断 + lineage"]
  C --> S["Ajv + 语义/引用/权威校验"]
  S --> T["Runtime Resolution / 原子 Store"]
  T --> X["授权 Context / Workbench"]
```

逻辑模块不是新增服务。编译在构建/验证阶段，不在每次同步动态编译；Runtime 只加载精确获准构建产物，不执行下载源码或用户输入代码。已批准制品改变任何规则/依赖/metadata 必须重审受影响能力；规则变更不需重建整个 Workbench。编译计划缓存仅含无用户数据的精确版本元数据/函数引用，不跨授权共享输入或结果。

## 3. 规则资产及最小契约（签名候选，行为为约束）

统一 RuleBundle 私有格式，不修改 rc.2：bundleId/version、formatVersion、SDK ABI、protocolVersion、profileRef/digest、semanticRefs/digests、dependencies/lock digest、rules[]、source/artifact digest、外置审批。每条规则静态 metadata 包含 id/version、source/capability/lifecycle scope、operationKey、inputRefs（字段/视图/版本/必要性）、outputRefs（目标类型/属性或关系）、semanticRef、policyRef、groupKey、evidenceRefs、outputContractRef、onMissing/onNull/onConflict/onError、budgetClass、functionRef。metadata 以独立 JSON 或可静态提取的字面量形成，未经批准不能通过 import 执行模块顶层代码来读取。函数引用绑定已审源码及构建产物 digest。不能自报批准或扩展授权；metadata 不是能力许可。

```ts
type Decision<T> =
  | { kind: 'value'; value: T; evidenceRefs: readonly string[] }
  | { kind: 'no-match' | 'unknown' | 'absent' | 'conflicting'
      | 'not-applicable' | 'invalid' | 'budget-exceeded';
      reason: string; evidenceRefs: readonly string[] };
type Field<T> =
  | { kind: 'present'; value: T }
  | { kind: 'null' | 'missing' | 'unavailable' | 'invalid' };
interface InputView<T> {
  data: T;
  coverage: 'complete' | 'partial' | 'unknown';
  viewVersion: string;
  evidenceRefs: readonly string[];
}
interface RuleContext<I> {
  inputs: Readonly<I>; // projected only from declared, authorized fields/views
  scope: TrustedMappingScope;
  observedAt: string;
}
interface RuleDefinition<I,O> {
  metadata: RuleMetadata;
  evaluate(ctx: RuleContext<I>): Decision<O>;
}
interface MappingKernel {
  load(bundle: ApprovedRuleBundle): Result<CompiledMappingPlan>;
  execute(plan: CompiledMappingPlan, input: RuleExecutionInput,
          signal: AbortSignal): Promise<Result<MappingOutput>>;
}
```

defineRule 为统一核心入口；defineMapping / defineRelation / defineConstraint 仅为 typed helpers，可在已有 SDK 中等价实现，不要求四套框架。RuleExecutionInput 继承 ED01/03 可信绑定、固定观察时钟、授权视图、预算；每个函数获得声明所需的实际最小投影，不仅是全量 raw 加 metadata 注释。不可变输入（拷贝/冻结或等价隔离）；函数输出经 schema、outputRefs 白名单、引用与一致性组检查，越界返回 invalid。no-match 不等于 unknown/absent 或 false 业务结论；必要输入未知时报告 unknown，独立其他规则可工作。输出证据由可信 Runtime 根据实际输入引用核实，函数不能伪造来源证据或权威。关系与属性 lineage 随提交保存；无法精确到字段时采用保守获准的输入组证据，不假称完整自动代码依赖分析。

SDK 采用严格 TS（strict、noImplicitAny、strictNullChecks；建议 exactOptionalPropertyTypes/noUncheckedIndexedAccess，实际 tsconfig 与既有栈协调），禁止用 any/as 绕过输入输出契约；仍在运行边界验证 JSON。null、missing、unavailable、invalid、0、false、空串区分；禁止隐式类型转换；超安全整数的 ID 从原始解析时保持字符串或经验证的无损表示，不能恢复已经舍入的 number；BigInt 输出按目标 schema 无损转换或拒绝。时间由固定 observedAt 和批准 calendar/timezone 提供。规则作用域来自可信 binding，不从源字段自授。

## 4. 公共领域函数

| 功能 | 逻辑输入 → 输出 | 关键语义 |
| --- | --- | --- |
| field/read | record, pointer → Field | 区分 missing/null/false/0；schema 校验 |
| enumMap | typed value, approved dictionary → Decision | 未匹配 unknown，不默认完成 |
| lookupOne | authorized indexed view, typed key → Decision<row> | 0 unknown/已证实缺失，1 唯一，N conflict；无越权信息 |
| joinByKey / groupByKey | bounded rows, stable keys, declared cardinality → groups + coverage | 1:1/1:N/N:M 显式，限制输出大小，不按名称猜身份 |
| distinctStable | rows, verified identity → rows/conflict | 同 identity/version 不同内容冲突；数组顺序不是 ID |
| summarize | authorized collection + completeness contract, predicate → counts + quality | 不完整不推导全量结论或隐藏总数，空集需业务规则 |
| asDate / asInstant | typed source, calendar/timezone rule → TimeFact/Decision | 无可靠时区/精度则未知；不补造历史 |
| compareObservation | previous/current authorized fixed-version facts → difference/unknown | 规则版本/epoch 变化非业务变化 |
| identityCandidate / relationCandidate | verified key + authorized identity view + approved rule → candidate | 仅候选，不赋权、不按文本相似合并 |
| validateStateGroup | candidate group + approved constraints → valid/conflict | 状态维度及跨属性一致性 |

所有公共函数采用版本化纯函数契约，优先有界索引连接而非无界嵌套扫描；函数名称/内部算法由 Codex 自主选择。领域函数独立测试，企业规则仅组合获准输入及公共函数。企业特殊函数经同一制品审查、版本锁定及隔离。权威和正式提交仍由可信 Runtime 承担。

## 5. 贯穿规则样例（合成，逻辑 TS 示例，未编译）

```ts
export const waitingReview = defineRule({
  metadata: {
    id: "sim-a:requirement:status-30",
    version: "1",
    scopeRef: "sim-a/requirement/flow-a-v1",
    operationKey: "requirements.search",
    inputRefs: ["raw.status", "raw.devFlag"],
    outputRefs: ["state.phase", "state.completion", "state.sourceState"],
    semanticRef: "enterprise.sim-a.requirement.awaiting-code-review@1",
    policyRef: "sim-a-demand-status@1",
    groupKey: "requirement-status",
    evidenceRefs: ["E02", "E04", "M01", "M06"],
    outputContractRef: "requirement-state-group-v1",
    budgetClass: "record"
  },
  evaluate({ inputs, scope }) {
    if (scope.lifecycleVersion !== "flow-a-v1")
      return noMatch("scope");
    const { status, devFlag } = inputs.raw;
    if (status.kind !== "present" || devFlag.kind !== "present")
      return unknown("required-input-unavailable");
    if (status.value !== 30 || devFlag.value !== 1)
      return noMatch("condition");
    return mapped({
      phase: "implementation",
      completion: "not-complete",
      sourceState: "30"
    });
  }
});
```

示例 metadata 的完整失效策略、版本、证据绑定由 RuleBundle 提供；helper 具体签名由工程适配。独立合成 M06 确认 devFlag=1 是编码活动完成而非正式需求完成；ED03 原 status-only 规则仍可独立适用，不因可选 devFlag 缺失而阻断已证实业务状态。B 企业同 status=30 为 verification，不能匹配 A scope。集合通过 summarize、joinByKey 等公共函数执行：三个已核实授权必需任务中两个完成，完整覆盖时输出 2/3 辅助认知；只看到两个完成且覆盖 partial 时只能输出可见完成 2、总数未知，不能由 every([]) 或可见任务全部完成推断全量完成。规则修订不伪造业务事件。保留 ED03-example-snapshot.json 及 MAP-01–20 独立语义预期。

## 6. 构建、审批及执行安全

```mermaid
sequenceDiagram
  participant B as Builder
  participant V as Independent Validator
  participant G as Registry / Review
  participant R as Runtime
  participant W as controlled executor
  participant S as Store
  B->>V: candidate metadata, source, lock, build
  V->>V: static check, isolated compile, hidden oracle
  V->>G: exact artifact digest and report
  G->>G: human approval and integrity check
  G-->>R: pinned approved rule bundle
  R->>W: bounded authorized projected inputs + run fences
  alt valid result within budget
    W-->>R: candidates / diagnostics
    R->>R: output, authority, references, epoch and generation checks
    R->>S: atomic facts / evidence / lineage / checkpoint
  else invalid, timeout, revoked or cancelled
    R->>W: cancel / terminate, discard late result
    R->>R: isolate affected scope and record diagnostic
    Note over R,S: no fake deletion or unverified checkpoint advance
  end
```

三道边界：
1. 生成/构建：未经信任源码只能在有效隔离、无真实企业数据/秘密的测试环境编译及运行；metadata/schema/依赖先检查，拒绝未经批准的 lifecycle scripts、构建插件、远程 schema 和动态 import。审查 import graph、顶层副作用、动态代码、反射、文件/网络/进程、隐式时钟/随机、未界定循环与危险全局；依赖及最终 JS 同样审查。AST/lint/type check 只能辅助，不声称证明纯度或隔离。独立 oracle 不由 Builder 控制。
2. 运行：审查批准后的规则也只获必要输入；不可接触 credential、Store、网络、文件、系统时钟、随机、跨账号缓存或权限控制面。SDK 公共函数同样受约束。独立执行器/父进程控制时间、输入输出大小、集合基数、CPU/内存预算、取消和在途结果；worker_threads 只是性能及故障隔离，resourceLimits 非完整 RSS 限制，vm 非安全沙箱。Promise.race 同线程不能终止死循环。真实宿主必须验证 OS/宿主权限隔离能阻止不可信代码访问；不具备则禁止加载不可信企业代码，只允许明确受信任、审计批准的实现及内置固定映射，不能声称通过不可信代码验收。人工批准不是技术隔离替代。若企业部署不允许可信代码运行或必要隔离不可实现，受影响能力 blocked，提交 ADR 处理；不得擅自引入 CEL 或削弱安全门槛。
3. 正式提交：可信 Runtime 独占权威/身份/引用/授权校验、Resolution、事件及水位；规则失败或预算超限不作为空结果或业务删除；拒绝过期 epoch/generation 和迟到 IPC 结果。保留仍授权可信旧事实并标 stale，具体局部提交与恢复 ED05。初始预算依实际宿主证据及 #14 复验，不编造性能指标。

## 7. 更新后的 TECH-01–08 验收（替代原 CEL 门槛）

沿用 MAP-01–20，不削弱能力标准，不新增工程任务。#9 在获准并满足 #4 依赖后复核生产栈并实施有界 TS 技术验证，#10 独立生成/盲测，#13 消费，#14 长时资源验证，#11/12 后续制品及修订；不再要求 CEL 对照实现。

| ID | 测试及失败判据 |
| --- | --- |
| TECH-01 | 精确依赖及构建版本、license/NOTICE、漏洞及完整性，真实 Windows/宿主、离线可复现；未经批准依赖/不可复现失败 |
| TECH-02 | TS strict 编译、运行 schema 校验、严格类型、整数精度、null/missing/unknown/no-match、空集合及显式时间；与独立 oracle 不一致失败 |
| TECH-03 | MAP-15–19 嵌套拆分、稳定身份、0/1/N lookup、多来源关联、覆盖感知聚合、固定版本历史；无越权或虚假全量结论 |
| TECH-04 | 静态 metadata 与 source/artifact/import graph 精确绑定；未批准/同版本替换、未声明输入输出、动态加载/顶层副作用测试；运行投影或审批拒绝；不能以 lint 通过代替安全验证 |
| TECH-05 | 候选隔离与真实宿主权限实证，测试网络/文件/秘密不可达、死循环、输出膨胀、内存、取消、迟到结果及其他任务可用性；无技术隔离则未信任代码路径阻塞 |
| TECH-06 | Ajv2020 或等价既有 validator，coerceTypes/useDefaults/removeAdditional=false，完整 rc.2 与私有 schema，不修改数据；与 Python reference 回归及业务 validator 对照 |
| TECH-07 | #9 记录代表性负载下实际构建/加载/执行耗时、CPU/RSS、请求量与取消等基础指标；#14 复验基本可用及资源有界性。详细分位数、GC 与极限并发优化后置；未经实测不称优于 CEL |
| TECH-08 | 规则元数据依赖/证据 lineage、规则版本变更重放、精确制品批准、升级失败与回滚；无伪业务事件/撤权恢复 |

TECH01–06/08 安全与语义适用项必须通过，TECH07 按已确认 [ED05A 性能优先级](ED-05-RUNTIME-AND-SYNCHRONIZATION.md#12-ed-05a--首代性能优先级调整accepted2026-12-06) 验证代表性首代负载下的基础可用性、资源有界性及来源预算；记录实际基准，深度性能调优及极限负载不作为首代阻塞条件。不能满足时先修正 SDK/隔离或保持受影响能力 blocked；重大替代路线须用户批准 ADR。无新增表达式引擎自动降级。后续 ED04 生成/独立验证按本 ADR，ED05 执行事务，ED06 制品构建、安装、隔离和生命周期，ED07 规则差异/影响/纠偏。

## 8. 状态与交接

用户确认的是 TS 技术方向及代替 CEL，具体签名、物理模块、编译工具、执行器、阈值仍为工程候选，由 Codex 在已确认边界内适配；安全、共享契约若实证不满足必须复审。未实际安装、编译、运行或渲染 Mermaid，未核实 SIM03 交付。TD07 技术方向决策已收敛，其余 TD03/04/06/07/08 缺口按专项审查，不宣称 T02 完成。现有 #9–14 保持原状态，#4 不变。历史 ADR 原图由 Git 保留，新有效设计图源在本文件。
