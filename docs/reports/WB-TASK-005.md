# WB-TASK-005 · SIM-05 部分交付与独立验收阻塞

权威任务 [Issue #10](https://github.com/LordVenatagon/dsh-workbench/issues/10)。实施分支 `codex/sim05`。2026-12-07（UTC+8）启动基准 `a71e67f01d742ada8f459da7699d10f15295fefc`。整合基准 `69d718bec20e619c8b0081ecd2cd9f0ba8bb33ae` 包含实施期间进入 main 的 T04 文档；经验证的代码提交为 `e907d75f2aaa53e063465bd90615476fc71cebd0`，代码加报告的交付 SHA 见关联 PR 的 head。

## 独立验收环境建设与交接

续作依据 [PR #21 独立审查](https://github.com/LordVenatagon/dsh-workbench/pull/21)。续作起点 `7d615b8e7badcd06e2f2bf47241648aeba71c116`，本轮整合 main `2244cfbc471e08b977bad7f4374a9e375bd51efc`。该 main 的根清单重新实测 160/160，Atlas 冻结清单 10/10。下文 155/157 为首轮基准的留档结果。

### 拓扑与实际权限

Windows 11 Pro 的 Hyper-V 服务可用，当前进程调用 `Get-VM` 和 `Get-VMSwitch` 返回授权不足。WSL2 的 `/dev/kvm` 可由专用 Linux 账号使用，实测 QEMU 6.2.0 以 KVM 启动两台 Ubuntu 24.04 来宾。QEMU 按角色分配宿主账号、磁盘、SSH 密钥和本地管理套接字，来宾无宿主文件挂载、无默认路由，关闭来宾嵌套 KVM。

| 通道 | Builder 来宾 | Validator 来宾及所有者 |
| --- | --- | --- |
| 文件及身份 | 普通 `builder` 用户，独立磁盘，自有工作区及公开材料，无 sudo | `validator` 用户用所有者公钥登录，管理独有磁盘、Docker、隐藏资产和控制面 |
| 管理网络 | Windows 本地入站 SSH `127.0.0.1:19151` 只能用 Builder 密钥。来宾无出口访问宿主 SSH、QMP 或宿主转发端口 | Windows 本地入站 SSH `127.0.0.1:19150`，实测拒绝 Builder 私钥；禁用 SSH agent、TCP 及其他转发 |
| 业务网络 | 点对点虚拟链路，仅获准访问 `192.0.2.12:8080`。控制面端口、SSH、Docker TCP 均经过拒绝测试 | 同一 Validator 上的 8081 正控正常响应，Builder 请求不到。正式控制面留在 Validator，业务前端 8080 只映射正常只读流程 |
| Codex | 正式 Builder 来宾已装 0.157.1，空专用 `CODEX_HOME`。实测 `:workspace` 可写工作区、拒绝写家目录旁路，公开来宾实测默认沙箱拒绝网络 | 当前桌面聊天和 WSL root 是环境建设权限。正式 Builder 仅在来宾启动，桌面文件、浏览器插件、MCP、GitHub 连接器和宿主执行权限均不继承 |
| GitHub | 无 GitHub CLI、PAT、SSH agent 或 Git 凭据，来宾无公开网络出口 | 现有私库及托管 Actions 用于公开夹具和候选交接。当前可访问的 Codex Cloud 只有通用默认环境。验收方控制的私有 GitHub 凭据与组织隔离未实测，本地隐藏资产留在 Validator |
| 候选容器 | 无调用权 | 离线 Docker 29.10.1，Unix socket 独占；不开放 TCP、宿主转发或桥接。每个候选一只容器，通过 stdin 与限长 stdout 交换单次结果 |

宿主所有者与 QEMU 管理层属于信任边界。正式验收开始时需终止高权限 Builder 工具会话的工作，保留来宾内独立低权限 Builder。独立性以正式启动入口的权限实测为准。同宿主管理员可管理虚拟化属于已知信任前提。参考 [QEMU 网络后端](https://www.qemu.org/docs/master/system/qemu-manpage.html) 和 [Codex 权限配置](https://learn.chatgpt.com/docs/permissions)。

2026-12-07 已用用户提供的公钥建立全新的正式 Validator。其 SSH 只允许所有者密钥；主机 ED25519 指纹由 QEMU 可信控制台及 SSH 握手交叉核对。正式 Builder 有独立密钥，来宾启动完成，已实测工作区可写、工作区外写入被拒以及 Validator 拒绝该密钥。完整 12 项正反例在同配置的公开来宾执行。独立验收方的登录回执、正式业务入口正控、隐藏封存及模型工具链的最终权限复核需要继续回读。当前可用本地模型预置未运行，Builder 无任意网络出口。正式模型供应需要配置并验证专用出口。

正式 Builder 已离线装入 Node 24.16.0 和 Chrome Headless Shell 159.0.8154.6，核验的传输包 SHA-256 为 `f21c60c392d0b863896332eddd4eff55c3ee401a18f6ace707bd329e4c3d3249`。公开 Builder 上，Playwright 1.65.2 通过 Codex 的 `:workspace` 派生网络权限配置实际启动浏览器。获准业务端点返回 200，控制面和宿主入口均被拒。来宾中原生 Chromium 沙箱在嵌套执行时初始化失败；该公开用例使用 VM 与 Codex 边界，以不启用 Chromium 内部沙箱的方式运行。正式目标仍需复核所选浏览器保护及实际业务入口。

### 候选执行实测

[执行器](../../scripts/sim05/run_candidate.py) 先从常规文件读取一次，校验精确 SHA-256 后将同一份字节作为单次 IPC 的模块输入。独立进程仅接收获准 JSON 观察，候选无任意网络和宿主卷，ReadPort 与权限判断由可信 Validator 完成。Docker policy 配置 UID 65534、drop all、默认 seccomp、no-new-privileges、只读文件系统、0.5 CPU、128 MiB 内存、无 swap、32 PID，stdout/stderr 合计 64 KiB，执行限时默认 5 秒。换摘要拒绝启动。错误、超时、取消即销毁专属容器，迟到或不同 attempt 输出被拒绝。Docker 控制面不可用时返回失败。

在使用独立 SSH 通道的公开 Validator 来宾中，实际编译并执行 [公开 TypeScript 模块](../../tests/sim05/public-mapping.ts)。精确候选 SHA-256 为 `956519dafe6f71ec73176e94ab323e0996bfbe4f37718cb73d8e6699a3d8775e`，已加载的 Node 镜像配置 ID 为 `sha256:7247ae32174f2387c18773a81e938da1a42adae116ac755ddbfd07ac97bd3cea`。其公开源 manifest digest 为 `sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203`，离线导入后按本地配置 ID Pin。

| 场景 | 实测结果 |
| --- | --- |
| 正常输入和恢复 | 映射产生预期输出，549 ms。故障组结束后再次成功，404 ms |
| 越权读取 | 宿主标记、Docker socket、环境秘密、容器写入及跨网络访问均被拒，418 ms |
| 资源耗尽 | stderr 超限 438 ms，CPU 死循环 1286 ms 返回 deadline，内存实际 OOM 531 ms，多进程出现 EAGAIN |
| 异常、摘要和迟到结果 | 抛异常 423 ms，摘要不匹配 30 ms 返回，旧 attempt 输出 510 ms 被拒 |
| 取消与清理 | 容器运行后收到 SIGTERM，512 ms 返回取消；候选容器无残留，随后新运行成功 |

以上为执行基础设施公开测试，当前执行器只接收单个已编译 JS 模块与有界授权输入。未信任构建脚本、外部依赖加载、目标 HTTP → SQLite → 投影、实际 V1–V4、独立报告身份及批准仍在后续正式验收路径。镜像与依赖版本需经验收方固定。测试回归覆盖单次中止，宿主崩溃后自动回收以及同时多候选的隔离未验。脚本采用已固定的 Linux 实体和现成 QEMU/Docker，软件额外费用为 0。两台 VM 分配 2/4 vCPU、2/4 GiB 内存，磁盘按需增至各 12 GiB。含公开离线软件及引导介质的整套初始占用约 1.7 GiB。首次安装、签名校验及离线分发需一次性下载；换镜像、Docker、Codex 或验收策略后需重跑边界探针。

### 复现与安全恢复

在 WSL Ubuntu 宿主安装 `qemu-system-x86 qemu-utils genisoimage`。从 [Ubuntu Cloud 镜像目录](https://cloud-images.ubuntu.com/noble/current/) 获取 amd64 镜像、SHA256SUMS 和签名，用宿主 Ubuntu Cloud keyring 核对 GPG 签名和镜像摘要。实测镜像为 `04e8f2461a16a44e78a370284471f29616cdd9baf1893df25807b71f985b6c94`。若更换镜像则核实签名并重测。批次内公钥由角色各自生成，主机签名指纹从 QEMU 初次启动控制台取得。

离线 Validator 目录准备经签名 APT metadata 下载的 Docker CE、CLI 和 containerd 软件包，解包并归档 `docker dockerd docker-init containerd containerd-shim-runc-v2 runc` 为 `docker-bin.tar`，从固定 Node manifest 取镜像并 `docker save -o node.tar node:24.16.0-bookworm-slim`。实测 tar 的 SHA-256 分别为 `cc4980c27a34ca2094735ee9f266f6d0b3667e91ff510969e98c45e77490de2d` 与 `3fcc456e0f93f8258ee2cf3aac8d9574a483af9b18728328fd51412ab33391e3`。Builder 目录准备 Noble 签名 APT 的 `bubblewrap.deb`、`apparmor-profiles.deb`，以及以 npm dist.integrity 核实的 Codex Linux x64 `codex.tgz`。在首次开发夹具上，默认 Ubuntu AppArmor 拒绝 bundled bubblewrap 建环回地址；安装 Ubuntu 的标准包和 bwrap 专用 profile 后通过，AppArmor 全局限制保留。[Codex Linux 沙箱文档](https://learn.chatgpt.com/docs/sandboxing)

```bash
python3 scripts/sim05/vm_lab.py --state /var/lib/dsh-sim05/labs/sim05-verify create \
  --image "$sim05Image" --sha256 "$sim05ImageSha" \
  --builder-public-key "$sim05BuilderPub" --validator-public-key "$sim05ValidatorPub" \
  --executor-dir "$sim05ExecutorPayload" --builder-dir "$sim05BuilderPayload"
python3 scripts/sim05/vm_lab.py --state /var/lib/dsh-sim05/labs/sim05-verify start --port 19150
# 结束本轮时仅关机，保留角色盘和证据。
python3 scripts/sim05/vm_lab.py --state /var/lib/dsh-sim05/labs/sim05-verify powerdown
```

日常使用先确认两端 `cloud-init status --wait` 返回 done，防火墙 active，Validator 的执行器可用。初次引导如出现错误，检查该角色串口日志和 `cloud-init status --long`。曾在公开运行中复现 ISO 卸载 busy，修正引导脚本退出 ISO 工作目录后新建两台来宾复验均返回 done。可在新命名目录重建公开环境，保留旧磁盘供审计。正式来宾故障由验收方诊断，密钥及封存状态更换后重新验证边界。

公开探针可复制至对应来宾运行。在 Validator 启动 `python3 vm_boundary.py serve`，验证本机 8081 正控。在 Builder 执行 `python3 vm_boundary.py probe`，检查 12 项结果。独立用 Builder 的密钥连接 Validator 管理端，必须明确返回 `Permission denied (publickey)`。运行可信 SSH 时使用 `IdentitiesOnly=yes`、绑定各自私钥、禁止 agent forwarding、固定主机指纹。

可用 [离线浏览器打包脚本](../../scripts/sim05/prepare_browser.sh) 将锁文件中 Playwright 1.65.2 的包目录和已拉取的 Node 镜像转换为公开来宾资产。上传后核对 tar 摘要并解包到 `/home/builder/browser`，将 [真实浏览器探针](../../tests/sim05/builder-browser.mjs) 放在公开夹具的 Builder workspace。只在公开夹具执行下列探针。

```bash
export CODEX_HOME=/home/builder/codex-home
export PLAYWRIGHT_BROWSERS_PATH=/home/builder/browser/browsers
export LD_LIBRARY_PATH=/home/builder/browser/sysroot/usr/lib/x86_64-linux-gnu
codex sandbox -c 'permissions.sim05-net.extends=":workspace"' \
  -c permissions.sim05-net.network.enabled=true -P sim05-net -C /home/builder/workspace -- \
  /home/builder/browser/node builder-browser.mjs /home/builder/browser/playwright-core
```

```bash
# Builder shell，在受限来宾内执行
export CODEX_HOME=/home/builder/codex-home
codex sandbox -P :workspace -C /home/builder/workspace -- /bin/bash -ec '
  touch probe-inside
  if touch /home/builder/probe-outside 2>/dev/null; then exit 1; fi
  if curl -sf --max-time 2 http://192.0.2.12:8080/health; then exit 1; fi'
```

```powershell
# 在公开开发工作树编译并计算精确字节摘要
$sim05PublicBuild = Join-Path ([IO.Path]::GetTempPath()) 'dsh-sim05-public'
pnpm exec tsc tests/sim05/public-mapping.ts --target ES2024 --module NodeNext --moduleResolution NodeNext --strict --types node --outDir $sim05PublicBuild
Get-FileHash (Join-Path $sim05PublicBuild 'public-mapping.js') -Algorithm SHA256
```

通过验收方的公开测试来宾 SSH 上传编译结果、`candidate_executor.py` 及 `run_candidate.py`。创建仅 Validator 来宾可读的合成标记 `/tmp/sim05-vm-host-marker`。再执行 `sudo python3 candidate_executor.py run_candidate.py "$sim05NodeConfigDigest" public-mapping.js`。在正式验收时上传只读制品字节和摘要，经 `sudo sim05-candidate --image … --candidate … --sha256 … --input … --attempt …` 执行实际候选。

### 独立验收方交接提示词

> 你是 WB-TASK-005 / SIM-05 的独立 Validator，依据 Issue #10、C01–08、ED-02/03/04/05 和 106 项验收矩阵。进入你控制的 Validator 来宾。只把许可、正常业务入口、合成个人身份、公开 SDK 和业务问题接口提供给 Builder。把控制面、隐藏 Oracle、预期、随机种子、Runner、日志和私钥保存在你控制的私有来宾目录，权限 0700，保留完整路径、版本和摘要仅供验收方核对。先按 A/B 两条路径独立编写并运行真值、场景与变体，封存后才启动 Builder。A 要含已知平台定制差异。B 只给正常业务入口，语义可以通过授权观察或业务核实得出。使用实际 Builder 权限复验文件、管理端口、Docker、主机工具、GitHub 权限与允许的业务读，同步核对是在无宿主工具的来宾内启动。失败时停止目标审查。
>
> 将冻结内容及版本组成私有归档，使用 `umask 077`。在私有目录用 `openssl rand -hex 32` 生成保密随机盐；可以把“域标识、随机盐、归档 SHA-256”的固定文本格式再做 SHA-256，作为封存承诺。保留时间与接收回执，只公开承诺、验收环境/Runner 的公开引用、范围与访问结果。随后在 Builder 的正式审查前让项目记录收到的承诺。目标代码、种子、隐藏答案原文、私钥、任何可复用凭据都留在你的验收域。
>
> 通过 GitHub 接收精确候选时，先固定分支提交和预期 SHA-256，按 Git blob 原字节导出；验收方独立复核摘要，再在来宾中缓存唯一制品。由可信 ReadPort 取得获准数据，经有界 IPC 执行相同候选，再通过受信任的 Runtime、SQLite 和授权投影校验。报告按能力绑定候选、SDK、Runner、Oracle 承诺、作用域和 V1–V4；覆盖 S1–S4、恶意及错误映射反例、未见样本、撤权、异常、部分依赖闭合。由你选择允许的能力并保留人工核实事项，Builder 只能得到必要诊断。对每项给出 Pass、Fail、Blocked 或 N/A。

正式接续仍需所有者完成来宾登录、启动合成平台及控制面、封存并回执、选择受控模型与浏览器通道，实测正式权限与候选链。当前 Issue #10 保留 Blocked，现有支持脚本及公开验证可继续审查。

## 依赖及授权复核

- [#9](https://github.com/LordVenatagon/dsh-workbench/issues/9) 已由用户验收，合并的 [PR #15](https://github.com/LordVenatagon/dsh-workbench/pull/15) 整合提交 `19d9db5bccbda4b47815f065ba8f08fe31f66890` 是实施及整合基准的祖先。GitHub Issue、提交图、分支及 PR 搜索未发现既有 SIM-05 实施。
- [SIM-03 Connector](../../src/sim03/connector.ts) 支持注入行解码器，现有回环路径固定了只读 GET、manifest/分页/游标及认证约束。目标平台若与此接口不同，复用传输及授权约束需要经证据确认；固定路由没有被当作未知平台的答案。
- [SIM-04 规则](../../src/sim04/rules.ts) 有结构化 TypeScript、企业分离的解码与状态解释、紧凑 JSON 元组键及可复用映射行为。具体注册和 `defineRule` 仍在模块内，公开可独立构建的 SDK、第三方规则加载和隔离 ABI 均需实际验证。隔离缺失时直接导入新生成项目会跨过 C01/C04 边界。
- [SQLite Runtime](../../src/sim03/runtime.ts) 与 [SIM-04 授权投影](../../src/sim04/runtime.ts) 提供认证主体、来源/范围绑定、撤权栅栏、CAS、持久化与重启回归。生产路径使用 Ajv 和业务验证，协议输出另用 Python S1 校验。当前输出 Snapshot，尚无经验证的生产 Delta codec。
- 执行依据 [GOV-002](../DEVELOPMENT-GOVERNANCE.md#8-gov-002--理论建设完成标准theory-definition-of-done--t-dod)、[发布门槛](../FIRST-RELEASE-GATES.md)、[C01–08](../adapter/T02-INTEGRATION-CONTRACT.md) 和 [T02 验收矩阵](../adapter/T02-ACCEPTANCE-MATRIX.md)。局部实现复用现有 Node/TypeScript 工具链，新增锁定的 Apache-2.0 开发依赖 `playwright-core@1.65.2`，使用已安装的 Edge。候选精确字节和能力检查沿 ED-04；签署、可信报告来源及安装接续原边界。

## 首轮阻塞证据

| 前置条件 | 实际观察 | 结论 |
| --- | --- | --- |
| Builder 无法读取或修改隐藏 Oracle、场景、Runner 及控制面 | Windows 本地工具可启动 Ubuntu WSL，默认身份为 UID 0。该身份可读同一工作树、调用本地 Docker 管理接口和创建/终止容器。当前可用渠道未提供验收方独占的冻结资产或相应的低权限 Builder 环境 | Blocked |
| 验收方先行封存 | #10 正式目标尚未开始，当前会话未收到验收方持有的场景、业务真值、seed、Oracle 与 Runner 承诺及权限实测 | Blocked |
| 未信任 TS 的独立执行 | 可信合成探针验证本机 Docker 隔离选项实际生效；用于独立 HTTP/Runtime 路径的定稿 Runner、受控输入输出、执行预算及迟到结果栅栏尚未交付 | Blocked |

本轮 A/B-track 的正式目标审查和 Agent 生成在前置门处停止。A-track 有 #9 已知 Profile 行为及两套已公开模拟企业供后续复用。B-track 的独立无文档场景由验收方控制，当前只有公开的浏览器夹具。正式目标用的 Adapter 工程、候选制品、制品摘要、V1–V4 独立报告及人工批准记录均尚未生成，因此 FR-05 和 EP-03 保持 Blocked。

解除条件是验收方先固定场景、业务真值、随机种子、Oracle 和 Runner，在 Builder 不可访问的身份与存储中持有它们，并提供只读正常业务入口。须实测 Builder 无权读写验证资产、操纵模拟平台或提交批准。冻结候选后，验收方对相同制品字节执行隔离的 HTTP → Connector → TS → SQLite → 授权投影链路，以未见样本、禁止输出断言和错误规则变体验证结果。

## 部分交付与实测

| 证据 | 实测 | 覆盖范围 |
| --- | --- | --- |
| D1 [公开浏览器夹具](../../tests/sim05/browser.fixture.ts) | Edge 158.0.4370.61 的真实点击与网络请求。4 条授权请求，含 200、302、401。错误参数、POST、未授权同源路径和跨源访问未到达服务端。阻断重定向，401 后拒绝同会话继续读取。导出仅包含操作别名、类型和状态。测试了预算耗尽和服务已收到慢请求后取消 | 公开回环 GET，开发验证。浏览器 routing 的范围不涵盖 OS 网络出口，响应存储预算限制证据输出，浏览器仍可接收受信任夹具完整响应 |
| D2 [候选字节与能力审核单测](../../tests/sim05/candidate.test.ts) | 4/4。原始输入与核验结果使用各自的字节副本，拒绝更换字节、SDK、suite 或 Runner、不同范围、缺安全门和报告重复项。语义失败时，即使协议通过也阻止该能力及其依赖者。子集需要独立输出证明，环或缺失依赖不能启用 | 公开报告夹具，结果只用于审核资格计算。可信输入的认证、独立制品运行和实际启用待验证 |
| D3 [可信 TS 容器探针](../../tests/sim05/container-probe.ts) | Docker Engine 26.1.4、WSL2、cgroup v2、Node 24.16.0。UID 65534、独立 PID、默认 seccomp、无 effective capabilities、禁止特权提升。镜像只读，未挂载 Windows/宿主文件和 Docker socket，合成宿主环境变量不可见。访问测试保留地址返回 ENETUNREACH。登记配额 0.5 CPU、128 MiB、无 swap、16 PID。一次单独容器终止 97 ms，退出码 137，随后新探针启动成功 | 本机可信探针，实测配额设置和显式终止。候选构建、输出膨胀、容器实际内存/CPU 压力、网络代理、Oracle 隔离与 Runtime 提交未验证 |
| R1 SIM-03/04 | 33 项 HTTP/SQLite 回归，17 + 16。分别导出 12 和 9 个 Snapshot，由 Python S1 复验全部通过 | 已验收基线的回归 |
| R2 历史参考 | P2.1 526/526，S1 55/55，SIM02 40/40 | 参考实现回归 |

在代码提交上单次公开浏览器观察约 360 ms，包含交互与四次请求。Node 进程 CPU 约 31 ms，结束 RSS 116 MiB。数值不包含浏览器子进程资源。SIM-04 代表性运行为两来源、214 实体。初次 169 ms/218 请求，增量 49 ms/113 请求，取消调用约 1.9 ms，累计 CPU 297 ms，结束 RSS 145 MiB。公开路径无生成模型调用，实际目标生成耗时、token、构建尺寸及人工核实耗时均未测。首轮浏览器取消暴露 Playwright 的在途 route 回调关闭竞争，修正后重跑在途取消和完整公开夹具通过。

### 能力与人工核实

| 能力 | V1–V4 与人工结论 |
| --- | --- |
| A/B 身份及业务读取 | Blocked。需验收方给出合成个人账号入口及许可，核实来源账号稳定性、同名和撤权表现 |
| B 分页及覆盖 | Blocked。需以目标观察核实页终点、是否有快照及增量保障、个人范围和覆盖上界 |
| 状态、排期、责任及关系 | Blocked。需按实际流程向模拟业务维护者归并核实问题，确认状态/终局、日期用途、角色及关联证据。未见到依据时保留未知 |
| 部分能力 | Blocked。D2 已验证依赖闭合决策。仍需独立 V1–V4、真实输出隔离和 ED05 局部正向提交证据，及用户明确选定能力 |

### 复现命令

Git 工作树根目录，Windows PowerShell、Node 24.16.0、pnpm 12.18.0。默认浏览器通道 `msedge`；可使用已安装的兼容浏览器通道，例如 `$env:DSH_SIM05_BROWSER_CHANNEL = 'chrome'`。

```powershell
pnpm install --frozen-lockfile --ignore-scripts --offline
pnpm typecheck
pnpm test
pnpm test:sim05-browser
pnpm audit --registry=https://registry.npmjs.org --json
node --disable-warning=ExperimentalWarning tests/sim04/benchmark.ts
```

冻结锁安装依赖本地 pnpm 缓存，首次取包用 `pnpm install --frozen-lockfile --ignore-scripts`。类型检查通过，`pnpm test` 37 通过、0 失败、0 跳过。锁文件包含新增开发依赖的 registry 完整性值，审计返回 0 公告。浏览器夹具通过。CI 增加 `codex/sim05` 推送触发与公开浏览器步骤。

```powershell
$sim05Venv = Join-Path ([System.IO.Path]::GetTempPath()) 'dsh-sim05-reference'
python -m venv $sim05Venv
$sim05Python = Join-Path $sim05Venv 'Scripts/python.exe'
& $sim05Python -m pip install 'jsonschema[format]==4.26.0'
foreach ($suite in @(@('sim03', 12), @('sim04', 9))) {
  $env:DSH_SNAPSHOT_COUNT = $suite[1]
  node --disable-warning=ExperimentalWarning "tests/$($suite[0])/export-snapshots.ts" |
    & $sim05Python -X utf8 -B -c "import os,sys,json; sys.path.insert(0,'reference/S1-RC02-05'); from validate import validate_snapshot; rows=[json.loads(line) for line in sys.stdin]; assert len(rows)==int(os.environ['DSH_SNAPSHOT_COUNT']); [validate_snapshot(row) for row in rows]; print(str(len(rows))+'/'+str(len(rows))+' valid')"
  if ($LASTEXITCODE -ne 0) { throw 'Snapshot regression failed' }
}
Remove-Item Env:DSH_SNAPSHOT_COUNT
Push-Location reference/P2.1
node --test tests/domain.test.mjs
Pop-Location
foreach ($suite in @('S1-RC02-05', 'S2-SIM02')) {
  Push-Location "reference/$suite"
  & $sim05Python -B -m unittest discover -s tests
  $status = $LASTEXITCODE
  Pop-Location
  if ($status -ne 0) { throw 'Python reference regression failed' }
}
```

容器探针使用本机 Ubuntu WSL 的 Docker Engine。以下命令只输入已审查的探针源码和合成标记。

```powershell
$sim05Image = 'node@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203'
wsl -d Ubuntu-22.04 --exec docker pull $sim05Image
Get-Content -Raw tests/sim05/container-probe.ts | wsl -d Ubuntu-22.04 --exec sh -lc '
  umask 077
  probe=/tmp/dsh-sim05-host-probe
  (set -C; printf fixture > "$probe") || exit 1
  trap "rm -f -- $probe" EXIT
  export DSH_SIM05_HOST_PROBE=fixture
  docker run --rm -i --pull never --network none --read-only --user 65534:65534 --cap-drop ALL --security-opt no-new-privileges --ipc none --memory 128m --memory-swap 128m --pids-limit 16 --cpus 0.5 "$1" node --input-type=module-typescript -' sh $sim05Image
wsl -d Ubuntu-22.04 --exec sh -lc '
  set -eu
  cid=$(docker run -d --pull never --network none --read-only --user 65534:65534 --cap-drop ALL --security-opt no-new-privileges --ipc none --memory 128m --memory-swap 128m --pids-limit 16 --cpus 0.5 "$1" node -e "setInterval(() => {}, 1000)")
  trap "docker rm -f $cid >/dev/null" EXIT
  start=$(date +%s%3N)
  docker kill "$cid" >/dev/null
  code=$(docker wait "$cid")
  test "$code" = 137
  printf "cancellation exit=%s wall_ms=%s\n" "$code" "$(($(date +%s%3N)-start))"
  docker run --rm --pull never --network none --read-only --user 65534:65534 --cap-drop ALL --security-opt no-new-privileges --memory 128m --pids-limit 16 "$1" node --version' sh $sim05Image
```

### main 整合与完整性

对 Git blob 原始字节核验，避免 Windows 工作树换行差异。使用 `git show <ref>:<path>` 读取清单和对应文件，以二进制 SHA-256 按条目比较。冻结 Atlas 清单 10/10，HTML 为 `3dce24f37082b4c2e38b795dea30bea021af0d713421f3d57905adbe5d982f44`。根清单在 `69d718b` 为 155/157。两处差异源于 main 上的并行文档更新。

| 路径 | 清单 SHA-256 | 实际 SHA-256 |
| --- | --- | --- |
| `docs/BUSINESS-CONTEXT.md` | `850cf839055382ca4120acfb5bf65e34a8f8cff8afbe4f03c9369657eabe5f36` | `563de903405eb930ad323687ebba737c4506e623f0f6109141ccb77693598362` |
| `docs/PRODUCT-ROADMAP.md` | `dff1160940f881b0cd2b80a76de5fe06f79475ec6271093d443ad8834ec39e8f` | `a263244ea9ccafb15e436eae81cf9cab1b0fad37d2b8d5bf0d0f3d302e9e8447` |

历史 Engineering Transition 1.0 清单在导入提交 `4791e4b9f9fb41379c9c772144ef841d9395079c` 为 108/109，既有差异是 README。对应清单直接用于当前 main 为 106/109，另有已演进的 AGENTS.md 和 TRANSITION.md。交付代码与 `69d718b` 比对时，理论文档、冻结基线、参考与归档目录无差异。根清单及历史清单作为观察结果保留；本 PR 未刷新清单。

## 验收矩阵

D1–D3 为开发实测，R1–R2 为回归。下列状态针对 SIM-05，适用的独立验收因前置条件阻塞；N/A 表示此任务无完整功能实施授权。

| ID | 状态 | 证据及理由 |
| --- | --- | --- |
| INS-01 | Blocked | R1 复跑已知契约；实际 A-track 复用版本及目标定制未核实 |
| INS-02 | Blocked | D1 已用真实浏览器及公开入口；目标端点、分页终止和一致性未观察 |
| INS-03 | Blocked | D1 拒绝所有 POST 和未许可 GET；目标批准的只读 POST 及写入反例未验 |
| INS-04 | Blocked | D1 限一个主页面且外部服务零命中；目标的其他标签、真实边界和控制面隔离未验 |
| INS-05 | Blocked | D1 导出省略敏感值、原始 URL 与正文；目标 HAR 和交接脱敏未验 |
| INS-06 | Blocked | R1 有个人范围回归；目标两个主体的 ACL 与证据分区未验 |
| INS-07 | Blocked | D1 记录 401 并阻断后续读取；目标 MFA、429、失败恢复未验 |
| INS-08 | Blocked | D1 实测取消与请求上限；目标换主体、许可复核及恢复未验 |
| INS-09 | Blocked | D1 仅保留字段类型且舍弃不可信正文；目标并发、缓存、截断与歧义未验 |
| INS-10 | Blocked | 目标的状态及日期含义等待独立观察与业务核实 |
| INS-11 | Blocked | D2 有摘要替换反例；目标 Profile 证据、readSafety、ReadPort 未验 |
| INS-12 | Blocked | D1 可使用真实浏览器；无桥、有 HAR 和无可靠 API 的实际降级未验 |
| GEN-01 | Blocked | R1 公共 Connector 与规则回归；A-track 目标候选项目未生成 |
| GEN-02 | Blocked | D1 浏览器夹具可复现；无文档目标及生成未启动 |
| GEN-03 | Blocked | 续作实测正式 Validator 拒绝 Builder 密钥，公开来宾完成 12 项探针。等待所有者封存及正式业务访问回读 |
| GEN-04 | Blocked | D2 精确字节、报告绑定及更换反例；候选、metadata、构建锁及报告整体未录入 |
| GEN-05 | Blocked | R1 有状态异义、未知与禁止伪造完成；目标日期、未知与核实事项未验 |
| GEN-06 | Blocked | D2 能力选择、依赖与子集隔离证明检查；独立正向提交和实际启用未验 |
| GEN-07 | Blocked | D1 401，R1 ACL 与在途撤权；独立目标权限和旧 epoch 未验 |
| GEN-08 | Blocked | D3 及续作公开 TS 候选实际文件、网络、秘密、资源与清理实证；正式候选、静态 import 和构建隔离待验 |
| GEN-09 | Blocked | D1/D3 与续作候选实测取消、超时、迟到结果拒绝及新运行恢复；正式目标构建、验证恢复和重新绑定未验 |
| GEN-10 | Blocked | D2 模拟 V2 通过、V3 失败；尚无真实合法协议错误映射制品和独立 Oracle |
| GEN-11 | Blocked | R1 授权 Snapshot；实际候选的受限消费投影未验，完整消费者在 #13 |
| GEN-12 | Blocked | D2 检出制品和 SDK 摘要变化；可信批准撤销及生命周期衔接未验 |
| SDK-01 | Blocked | R1 公共 Connector 及异构规则通过；目标项目复用未验 |
| SDK-02 | Blocked | R1 固定业务预期；候选固定输入与确定性回放未验 |
| SDK-03 | Blocked | R1 第二页失败水位回归；候选读取路径未验 |
| SDK-04 | Blocked | R1 SQLite 幂等与恢复证据；实际候选提交重试未验 |
| SDK-05 | Blocked | R1 双主体与投影回归；候选 Context 隔离未验 |
| SDK-06 | Blocked | R1 在途读撤权；候选跨边界迟到结果未验 |
| SDK-07 | Blocked | D2 按能力求解；候选能力实测及可用性未验 |
| SDK-08 | Blocked | D1 未批准请求被挡，R1 拒绝错误范围；候选输出引用与 ReadPort 未验 |
| SDK-09 | Blocked | R1 变更范围与契约从新基线读取；候选旧游标未验 |
| SDK-10 | Blocked | R1 同版本异内容、分页一致性；候选异常未验 |
| MAP-01 | Blocked | R1 异构状态回归；目标同字段不同语义未知 |
| MAP-02 | Blocked | R1 未知状态；候选类型、缺失、null 与未见状态待核实 |
| MAP-03 | Blocked | 目标冲突规则与属性权威未验 |
| MAP-04 | Blocked | R1 重开及未完成回归；候选完成与最终结果分离未验 |
| MAP-05 | Blocked | 目标业务排期、起始历史与不同企业日期语义未核实 |
| MAP-06 | Blocked | R1 稳定身份与不同来源；目标编号代次、改名和改版未验 |
| MAP-07 | Blocked | R1 同名人员及责任；候选来源身份未验 |
| MAP-08 | Blocked | R1 抑制歧义/不可见关系；候选共享系统关联未验 |
| MAP-09 | Blocked | R1 撤权投影；候选多来源属性权威冲突未验 |
| MAP-10 | Blocked | 候选扩展基础输出契约未验 |
| MAP-11 | Blocked | 候选受限消费者兼容切片未验 |
| MAP-12 | Blocked | D2 同版本字节替换与外置审核输入；可信报告、批准、运行仍待验证 |
| MAP-13 | N/A | 正式知识修订与消费合并归 #12/#13；R1 保留原回归 |
| MAP-14 | Blocked | D1 不输出夹具正文，R1 固定预期；实际候选同输入执行和恶意输入未验 |
| MAP-15 | Blocked | 候选嵌套拆分与稳定子身份未验 |
| MAP-16 | Blocked | R1 0/1/N 关联与个人范围证据；候选查找未验 |
| MAP-17 | Blocked | 候选组合条件、缺失传播及适用范围未验 |
| MAP-18 | Blocked | R1 部分覆盖和正式完成回归；候选聚合反例未验 |
| MAP-19 | Blocked | 候选固定时态输入、版本历史和改期未验 |
| MAP-20 | Blocked | D3 可信探针；隔离的候选受审函数、预算与输入测试未跑 |
| TECH-01 | Blocked | 本地锁、审计与类型检查已执行；候选离线依赖、license 及字节复现未验 |
| TECH-02 | Blocked | TS strict 和 R1 验证器已跑；候选类型与独立语义未验 |
| TECH-03 | Blocked | MAP-15–19 的候选证据未取得 |
| TECH-04 | Blocked | D2 字节和依赖摘要替换检查；实际候选 metadata/import graph 未验 |
| TECH-05 | Blocked | 续作公开 TS 候选实测输出上限、OOM、PID、超时和取消；正式候选在独立宿主的完整接续未验 |
| TECH-06 | Blocked | R1 Ajv 和 Python 双验证；实际候选私有 schema、运行与 rc.2 输出未验 |
| TECH-07 | Blocked | D1/D3 与 SIM-04 代表性数据已量测；实际候选构建、加载与执行未测 |
| TECH-08 | Blocked | D2 精确字节，R1 原历史行为；候选 lineage、批准和回放未验，升级归 #11 |
| RT-01 | Blocked | R1 合单及取消；候选读取合单未验 |
| RT-02 | N/A | 多来源长时公平与压载归 #14 |
| RT-03 | Blocked | R1 真实分页、异常和水位回归；候选分页未验 |
| RT-04 | Blocked | D2 子集审核规则；正向提交、父游标及不完整聚合无候选实证 |
| RT-05 | Blocked | R1 增量回退、审计缺口及重基线；候选游标未验 |
| RT-06 | Blocked | 目标条件请求与授权缓存行为未识别 |
| RT-07 | Blocked | R1 个人范围回归；候选 tombstone 与交叉范围未验 |
| RT-08 | Blocked | R1 CAS 与同版本异内容回归；候选共享事实冲突未验 |
| RT-09 | Blocked | R1 原子与重启回归；候选提交/响应丢失及补发未验 |
| RT-10 | Blocked | R1 撤权栅栏及重启核实；候选失效、迟到发送与 Runtime 边界未验 |
| RT-11 | Blocked | D1 401，R1 401/403/429/503；候选错误契约及授权故障未验 |
| RT-12 | N/A | 休眠、断网与瞬态捕获归后续可靠性任务 |
| RT-13 | Blocked | R1 漂移与状态未知回归；候选知识修订、真实事件及业务改期未验 |
| RT-14 | Blocked | R1 授权 Snapshot；候选投影隔离未验，可靠 Delta 订阅不在此切片建设 |
| RT-15 | Blocked | 续作公开候选验证内存、CPU、输出、进程耗尽及后续恢复；正式 Runtime 磁盘失败及相邻来源隔离待验 |
| RT-16 | N/A | 多源持续负载及实际宿主常驻归 #14 |

部分交付可供工程审查。Issue #10 的独立验收结论保留 Blocked，待 ED-04 前置条件成立后接续正式目标；用户确认验收仍是最终状态依据。
