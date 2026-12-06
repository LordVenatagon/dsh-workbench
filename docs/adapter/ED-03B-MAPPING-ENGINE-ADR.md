# ED-03B — Semantic Mapping Engine 技术选型 ADR

状态：Proposed（2026-12-06，待用户确认）；优先方案明确，具体依赖版本及实际宿主门槛待获准实证，不是已安装或工程验收。依据 GOV-002 §8/8.6（blob 3303b7003af350fcc8a65413cec8d93f43a7be38）、[ED03 §11](ED-03-SEMANTICS-AND-MAPPING.md)（blob 97326795c41a7e393e46aa54c50c70e9e8409a5e）、[ED01](ED-01-SDK-AND-MODULES.md)、[ED02](ED-02-PLATFORM-INSPECTION.md)、[CODEX-TASK-01](../CODEX-TASK-01.md)（blob 1ad0a32e5bb2289c47c11c24eb389fd268812c1c）。现有 #9/#10/#13/#14，禁止扩大 #4。TD02/03/04/05/06/07/08 新增证据。本轮读仓库：首轮任务优先评估 pnpm/TypeScript/Node，默认分支根 package.json 404，生产栈与 SIM03 实际交付未核实。故以下 Node 组合以实际生产栈为前提，不强制重写已有工程。

## 1. 决策

第一优先：CEL 作为唯一常规表达式语言；Node/TS 栈下优先验证 @marcbachmann/cel-js（MIT、ESM、TS 声明、零外部依赖、Environment 类型检查/AST/解析复用/自定义函数）。采用受限且有版本的 DSH CEL profile，而非声称所有实现的全部 CEL 特性一致。JSON Pointer（RFC6901）负责确定性字段定位，复用现有 rc.2 Mapping 的严格等值规则及证据批准方式；CEL 补条件、计算、集合过滤/映射与有限对象构造。TS 领域函数负责有界键连接、字典、时间、集合覆盖、稳定引用候选和语义约束。输入/输出及资产契约使用 JSON Schema Draft 2020-12；生产 TS 栈优先 Ajv 8 系列的 Ajv2020 + ajv-formats（MIT），保留 Python reference validator 及其行为回归；若已有等价校验实现则复用。采用 pnpm 锁定依赖（如生产工程已确认）。不引入第二个常规表达式引擎、不自研语言语法解析器、不建立规则管理服务或业务执行引擎。企业扩展函数受审，可信运行与不可信代码隔离不同；无有效权限限制不运行不可信代码。

具体包版本不得凭网页摘要锁定：npm 官方包页面本轮无法打开，尚未获取实际宿主 Node engines/生产锁文件。#9 获准后读取 registry metadata、发布 tag、tarball integrity、license/NOTICE、依赖树/漏洞、Node 兼容及离线可复现安装，选择当时已修复且可审计的版本并精确锁定，不使用浮动 latest。若实际栈不是 Node，保留 CEL profile 和行为契约，按已有栈验证实现，不因本 ADR 强制新增 Node。

## 2. 已核实的公开对照（2026-12-06）

| 方案 | 适配理由/缺口 | 决策 |
| --- | --- | --- |
| [CEL 规范](https://github.com/cel-expr/cel-spec/blob/master/doc/langdef.md) / [API](https://cel.dev/reference/api-reference) | 有类型、存在检查、集合宏、列表/映射；非图灵完备不等于有界运行，扩展及实现差异需验证 | 选语言 |
| [@marcbachmann/cel-js](https://github.com/marcbachmann/cel-js) | MIT，文档显示 Environment.check、可复用 parse、类型/函数声明、AST 节点/深度/集合字面量结构上限；文档的结构限制是解析期限制，不能视为运行成本/内存保证；int 用 BigInt，需显式适配 JSON；维护者基准不能代替 DSH 实测 | Node 主候选 |
| [@bufbuild/cel](https://github.com/bufbuild/cel-es) | Apache-2.0，ECMAScript 解析/执行，README 标 Beta；[issues](https://github.com/bufbuild/cel-es/issues) 有类型检查请求，不预设具备主候选全部检查功能 | 保留观察，不作为首选或自动降级 |
| [cel-go](https://github.com/cel-expr/cel-go) / [Go API](https://pkg.go.dev/cel.dev/cel-go/cel) | Apache-2.0，可配置 CostLimit、取消检查与新版本的跟踪内存限制；成本/内存跟踪非操作系统沙箱；Go 原生栈更适配，TS 栈引入本地子进程/构建/分发成本 | 若主候选不能满足安全/一致性、且本地二进制分发获准，第二选择；另 ADR |
| [JSONata](https://docs.jsonata.org/processing) | MIT，强结构转换/聚合，动态及递归能力扩大执行面；[代码执行通告](https://github.com/jsonata-js/jsonata/security/advisories/GHSA-66mm-25pp-rfff)、[另一通告](https://github.com/jsonata-js/jsonata/security/advisories/GHSA-2943-5xfg-gq5f)、[资源耗尽通告](https://github.com/jsonata-js/jsonata/security/advisories/GHSA-86vw-mfpg-wwv9) 是历史受影响版本证据，不代表已修复版本仍受影响 | 不纳入常规运行 |
| [JMESPath](https://jmespath.org/specification.html) | 查询/投影方便，但不存在的 identifier 返回 null，可能折叠关键缺失语义 | 不额外引入 |
| [JSON Logic](https://jsonlogic.com/operations) | JSON 树表达，条件/集合可用；真值规则、类型及缺失语义需额外约束，不能解决领域函数/身份/权威 | 不另引入 |
| [Ajv](https://ajv.js.org/json-schema) / [license](https://github.com/ajv-validator/ajv/blob/master/LICENSE) / [formats](https://ajv.js.org/guide/formats.html) | 2020-12、严格 Schema、日期与带时区时间格式；格式正则仍须限界 | 首选结构校验，非语义证明 |

参考 [Kubernetes CEL](https://kubernetes.io/docs/reference/using-api/cel/) 的成本预算及非图灵完备策略，不能将其实现保证直接迁移至 JS 库。参考 [Node worker_threads](https://nodejs.org/api/worker_threads.html) 的 terminate/resourceLimits；[node:vm](https://nodejs.org/api/vm.html) 明确不是安全机制。未安装候选库、未做对抗测试/基准；选型建立在公开文档与仓库事实而非性能分数。仅选完全免费、源码可审计依赖，具体依赖树需复核。

## 3. 运行架构与分层

```mermaid
flowchart TB
  B["Inspector / Builder<br/>生成语义及规则候选"] --> AS["版本化 Rule Bundle<br/>Scope · Inputs · CEL · Functions · Evidence"]
  AS --> G["Registry / Compiler<br/>精确批准 · schema · AST · 类型 · 依赖及预算"]
  G --> P["Compiled Plan cache<br/>bundle/engine/profile/function digests"]
  R["Runtime<br/>授权、来源、scope、epoch、generation"] --> V["Immutable bounded input views<br/>raw / dictionary / related / prior"]
  V --> M["Semantic Mapping Engine"]
  P --> M
  subgraph K["SDK 逻辑内核 · 不新增服务"]
    M --> L1["JSON Pointer / rc.2 Mapping"]
    M --> L2["CEL evaluator<br/>条件、集合、结构"]
    M --> L3["TS domain functions<br/>关联、时间、覆盖、身份候选"]
    M --> L4["获准纯扩展函数<br/>独立审批及隔离"]
  end
  L1 --> O["统一 typed result + lineage"]
  L2 --> O
  L3 --> O
  L4 --> O
  O --> AJ["Ajv2020 + 现有语义校验"]
  AJ --> T["可信 Runtime Resolution<br/>权威、引用、权限、冲突"]
  T --> S["Canonical Store<br/>事实、证据、版本、水位"]
  S --> X["授权 Context / Workbench"]
```

Compiler 只在制品加载/升级时解析、检查、缓存；Runtime 不每条记录编译/调用模型。缓存仅含无用户数据的已批准编译计划，按规则/依赖/引擎/profile/领域函数及类型环境的精确 digest 隔离；同版本不同内容拒绝。每次执行重新绑定当前授权输入。函数不得接触原始 credentials、网络、DB、系统时间、进程、任意 JS eval 或原型对象；无未经批准的外部变量/动态函数名/自定义宏与操作符。规则文件是数据，不自动加载其中指定的 npm 包、JS 模块、远程 Schema 或指令。表达式只能返回候选值，不得直接创建正式 EntityRef/authority/权限、通知、事件、checkpoint 或提交事务。对候选组整体做 ED03 的类型/语义/权威验证。

## 4. DSH CEL profile v0.1（候选）与调用契约

开放 CEL 标准布尔、条件、比较、算术、存在检查、受限字符串/集合操作、list/map literals、map/filter/exists/all；只有通过 conformance fixture 且在 allowlist 的函数/宏可执行。默认禁动态变量声明、未审函数、任意正则（必要时验证线性时间实现）、动态解析表达式、自由访问对象属性、任意扩展/反射、无限或未预算的嵌套集合运算。固定输入结构、字段级 presence 与值类型，不用宽泛 dyn 逃避校验；必要异构结构采用有 schema 的 typed view/受审构造器，不默认全局关闭 homogeneousAggregateLiterals。解析 AST 和静态/运行边界均检查，缺少必要 AST/检查能力则主候选不通过。

JSON→CEL 类型：JSON Schema integer 且安全可精确表示者归一成 CEL int（主候选 BigInt），number 非整数语义显式 double；禁止自动 string/number/bool 转换；超 JS 安全范围的整数 ID 必须在读取解析时保留无损字符串或经验证无损解析，不能从已经舍入的 number 恢复。输出 BigInt 仅在目标 JSON 类型/安全范围可无损表达时转换，否则拒绝或按已批准字符串映射；不直接 JSON.stringify(BigInt)。时间使用明确 date-only/calendarRef 或带时区 instant，不默认本机时区或当前时间。业务未提供、明确 null、不可用、冲突和不适用通过带状态的 typed input view 区分；字段存在且值 null 与字段不存在不是同一事实。规则判定只接受真正 bool；CEL error、未知、类型不符、未授权不能统一当 false；未授权输入不得传给 evaluator。空集合 all() 可为 true，不得单独作为业务完成证明；必须另外验证非空（业务要求时）、覆盖和关系完整性。存在检查不能替代证据。

```ts
type Decision<T> =
  | { kind: 'value'; value: T; evidenceRefs: readonly string[] }
  | { kind: 'unknown' | 'absent' | 'conflicting' | 'not-applicable'
      | 'invalid' | 'budget-exceeded'; reason: string; evidenceRefs: readonly string[] };
interface InputView<T> {
  // only authorized observations; unavailable/denied keys are not leaked
  data: T; coverage: 'complete' | 'partial' | 'unknown';
  viewVersion: string; evidenceRefs: readonly string[];
}
interface RuleExecutionInput {
  binding: TrustedMappingScope;  // ED01/03 trusted source/capability/lifecycle
  raw: InputView<ValidatedRecord>;
  views: Readonly<Record<string, InputView<unknown>>>;
  observedAt: string;            // fixed clock from Runtime
  budget: ExecutionBudget;       // Runtime-owned
}
interface MappingKernel {
  compile(bundle: ApprovedRuleBundle, env: ApprovedTypeEnv):
    Result<CompiledMappingPlan>;
  execute(plan: CompiledMappingPlan, input: RuleExecutionInput,
          signal: AbortSignal): Promise<Result<MappingOutput>>;
}
```

RuleBundle（私有，非 rc.2 schema）：rule id/version、inputRefs、scope、engine=cel 或 fixed-map 或 approved-function、engineProfileVersion、expression 或 functionRef/version、outputContractRef、groupKey、onMissing/onNull/onConflict/onError、semanticRef、policyRef、evidenceRefs、budgetClass；与 ED03 已定义字段合并，不另起第二份规则模型。compile 验证外部审批、精确引用及依赖、类型/AST、规则组和资源策略；execute 只接受 Runtime 构造的 bounded views，输出 ED01 candidates/diagnostics。规则可声明必要 inputRefs 供 Acquisition Policy/Runtime 规划收集，不能自行动态发起请求。结果追溯至少记录实际获准读取的输入证据和精确版本；无法证明字段级依赖时可用保守的完整输入组证据（有界、授权且不泄漏），不伪称逐 AST 节点动态 trace。候选规则错误不得生成正式 absent/业务删除，按 ED05 隔离受影响组/读取单元。局部 API 命名、worker 池与内部存储由 Codex 决定。

## 5. 初代公共领域函数集合（签名/语义固定，名称可适配）

| 功能 | 逻辑输入 → 输出 | 关键语义 |
| --- | --- | --- |
| field/read | record, pointer → presence/value | 缺失/null/false/0/空串不混淆；schema 校验 |
| enumMap | typed value, approved dictionary → Decision | 未匹配 unknown，不默认完成 |
| lookupOne | authorized indexed view, typed key → Decision<row> | 0 unknown/已证实缺失，1 唯一，N conflict；不泄露未授权行 |
| joinByKey / groupByKey | bounded authorized rows, stable keys, declared cardinality → grouped rows + coverage | 明确 1:1/1:N/N:M，限制输出大小，去重稳定；不按名称猜同一性 |
| distinctStable | rows, verified identity → rows/conflict | 同 identity/version 不同内容冲突；数组顺序不是 ID |
| summarize | authorized collection + completeness contract, predicate → counts + quality | 不完整不输出全量结论/隐藏总数；空集需业务规则 |
| asDate / asInstant | typed source, calendar/timezone rule → TimeFact/Decision | 无可靠时区/精度则未知；不补原始计划 |
| compareObservation | previous/current authorized fixed-version facts → difference/unknown | 规则版本/epoch 改变不能冒充业务变化；Runtime 决定正式事件 |
| identityCandidate / relationCandidate | verified typed key + authorized identity view + approved rule → candidate | 仅候选，不赋权、不按文本相似自动合并 |
| validateStateGroup | candidate group + approved constraints → valid/conflict | 保持 phase/execution/outcome/completion 等一致性 |

这些是 typed host functions/Mapper helpers，不必全部暴露成 CEL 函数。大批量 join、index、时间解析优先 TS 预处理有界视图（O(n+m) 键索引候选，非实测保证），避免 CEL 双层扫描；复杂函数必须可审查且由 Runtime 决定输入。公共函数版本独立，禁止同名替换；企业特有函数按制品批准、依赖锁定、无隐式副作用。跨属性/权威规则在可信 Runtime，不让表达式自行审批。

## 6. 合成示例与独立预期

ED03-A（REQ-031）归一化已获准 typed view：raw.hasStatus=true，raw.status=CEL int(30)，raw.hasDevFlag=true，raw.devFlag=CEL int(1)，scope.lifecycleVersion=flow-a-v1。独立合成规则 M01 仅确认 30 等待代码审核，额外 M06 确认 devFlag=1 是编码活动完成而非需求完成。表达式示意（须在最终库/profile 实际编译测试）：

```cel
raw.hasStatus && raw.status == 30 &&
raw.hasDevFlag && raw.devFlag == 1 &&
scope.lifecycleVersion == "flow-a-v1"
```

表达式 true 时选择经过审批的状态映射组 {phase: implementation, completion: not-complete, sourceState: "30"}；false 仅表示本规则未命中，不推导其他状态。缺失 devFlag 的该组合规则不匹配；原已核实只依赖 status 的独立 ED03 规则仍可适用，不因可选输入缺失全局阻断；如该输入是某组必需且无法核实，则该组 unknown。复杂数据例：tasks 中只包含授权已核实必需任务及可信 complete 标记，typed list 每项有 completion。CEL 表达式：

```cel
tasks.filter(t, t.completion == "complete").size()
```

结果为可见完成数量；另由 summarize 函数输出质量和已授权完整范围的分母。独立输入 tasks=[complete,complete,not-complete]、coverage=complete 时为 2/3；当只看到两项 complete 且 coverage=partial，输出可见完成=2、全量分母未知，不输出 all-complete 或推断第三项存在；当 complete 且空集合时按明确业务规则处理，不用 vacuous all 当需求完成。部署成功和编码任务完成不直接提升正式需求 completion。正式结果沿用 ED03-example-snapshot.json，扩展聚合只作为已授权辅助投影或已注册语义候选，不往封闭 rc.2 乱加字段。

## 7. 预算与执行生命周期

```mermaid
sequenceDiagram
  participant G as Registry
  participant K as Mapping Kernel
  participant R as Runtime
  participant W as bounded worker
  participant S as Store
  G->>K: approved exact bundle
  K->>K: validate and compile once
  R->>K: authorized fixed views + fences + budget
  K->>W: immutable bounded request
  alt valid result within budget
    W-->>K: typed candidate + evidence
    K->>K: output schema and group checks
    K-->>R: candidates
    R->>S: trusted validation / epoch / atomic commit
  else timeout / invalid / error / cancellation
    K->>W: cancel or terminate
    K-->>R: typed diagnostic / no affected result
    Note over R,S: no unverified checkpoint advancement or business deletion
  end
```

解析期限制 AST 深度/节点、字面量、表达式长度；执行前检查 input bytes、记录数、集合最大基数、输出估计和允许函数；执行期间使用可实际验证的迭代/调用预算（若候选库不能提供内部步数，采用静态保守上界、视图限额及独立 worker 截止时间，仍不足则拒绝相应表达式/引擎）；输出行数/bytes/深度上限；运行超时由独立父执行器中断/终止，不能用同线程 Promise.race 伪装抢占。Node worker resourceLimits 仅 JS 引擎资源范围，不覆盖全部 RSS/外部分配，不是安全沙箱；还需控制进程整体资源/IPC 大小。任意第三方扩展代码若不能在真实宿主 enforce OS 文件/网络/进程权限，则禁止不可信代码执行，回到已审且获准的纯函数/声明式路径。候选生成资产先在隔离测试环境执行，不在真实企业数据上试错。取消或撤权拒绝在途结果，提交前重新验 epoch/generation，重启由 ED05 确定。初始上限须根据目标环境和 #14 压力测试设置并记录，不伪造毫秒指标。失败保留当前授权内可信旧事实并标记状态，不能导致空集合对账。

## 8. 选型门槛与任务（不是新增工程授权）

沿用 MAP-01–20，补充 TECH-01–08；在 #9 获准后进行有界 spike，并使用 #10 的独立生成验证、#13 消费及 #14 长时资源实测。先从实际生产栈/锁文件选择精确可审计版本，然后以同一 oracle 比较主候选与原生 TS/既有参考等价实现；不要求每个候选做完整工程。

| ID | 测试及通过标准 |
| --- | --- |
| TECH-01 | 锁定包、许可证、依赖与安全审计；在实际 Windows/宿主 Node 环境 npm 可获取、无外网安装路径可复现；不兼容/未经批准依赖失败 |
| TECH-02 | CEL profile conformance：严格类型、BigInt 往返、安全整数边界、null/missing、unknown、短路、布尔及空集合、map/filter/对象构造；与独立 expected 对齐，不能隐式 coercion |
| TECH-03 | MAP-15–19：数组身份、0/1/N lookup、多源有界 join/聚合/历史；固定 scope、权限及版本，无隐藏数据/虚假全量结论 |
| TECH-04 | 编译未批准 bundle、未知函数、AST 过深、重复/冲突规则、同版本替换；拒绝且不执行，不远程加载 Schema/模块 |
| TECH-05 | 嵌套集合、高基数、大输出、恶意键/文本、超时/取消、内存压力；受控失败且宿主可继续处理其他任务，不泄漏原始数据；无实际隔离能力即禁止不可信函数 |
| TECH-06 | 完整 rc.2 与私有 schema 校验；Ajv2020 严格模式、coerceTypes/useDefaults/removeAdditional=false，校验不修改数据；与 Python reference 全量回归及自定义业务 validator 对照；已有 Schema 编译差异以明确兼容配置或 ADR 解决，不修改语义绕过 |
| TECH-07 | 冷编译、热执行、输入规模、P50/P95、CPU、RSS、GC、取消延迟及并发，记录真实环境；先由 #9 比较基线并明确实际预算，#14 复验长时；不得以 README 自测替代 |
| TECH-08 | 版本锁定、运行证据/规则 lineage、同输入可重现、重启/升级失败及知识纠偏；不产生伪业务事件，精确版本关联可回溯 |

选型门：TECH01–06、08 安全及语义关键项通过才准采用具体实现；TECH07 在实际宿主满足经确认预算。若 JS 实现无法满足 type/AST/资源可控性，不以降低验收换取使用：优先评估 cel-go 本地封装的分发和预算（需批准新的运行依赖）；若不满足当前部署边界，回退到已审 TS 函数 + 原 rc.2 Mapping，标明 CEL 能力未验证/受影响任务阻塞；能力标准不降低，后续仅经确认 ADR 修改。不要同时维护两套常规表达式引擎。

本 ADR 只收敛语言、候选库、可信执行边界与验收，未冻结最终 npm 版本、生产 Node 版本或真实性能预算。未执行实测；GOV-002 TD03/04/06/07/08 仍 Open，其他 TD 以专项终审为准。Mermaid 两图源已归档，未渲染验证。T03 暂停；现有 #9–14 proposed，#4 授权、Core/FR 不变。
