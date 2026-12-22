---
title: 终端命令行、Git、npm与Python走代理失败排查：环境变量与TLS证书报错修复
seoTitle: 终端命令行、Git、npm与Python走代理失败排查｜环境变量与TLS证书报错修复
description: 解决浏览器已通但PowerShell、Git、npm、pip与curl依旧超时或报SSL错误的问题，给出标准环境变量与TUN双方案。
category: 故障排查
updatedAt: 2026-12-20
source: 编辑技术整理
schemaType: Article
---

# 终端命令行、Git、npm与Python走代理失败排查：环境变量与TLS证书报错修复

**核心结论（先看答案）**：浏览器打开 GitHub、PyPI、npm 官网秒开，但一回到终端运行 `git clone`、`npm install`、`pip install`、`curl` 或 Python 脚本就立刻报 `Failed to connect`、`ETIMEDOUT`、`Connection reset` 或 `SSLError / EOF occurred in violation of protocol`，**根因几乎只有一个：绝大多数命令行工具默认不读取操作系统的图形化“系统代理”设置**。彻底解决开发环境的代理断层有两条标准路径：**路径 A（最省心）是在代理客户端开启 TUN 虚拟网卡模式，从操作系统三层网络栈统一接管全部终端流量**；**路径 B（最可控）是在终端或各工具配置中显式声明本地代理环境变量（`HTTP_PROXY` / `HTTPS_PROXY`）与 `NO_PROXY` 排除清单**。下文将按排障验证、环境变量配置、各主流工具专项修复及 TLS 证书报错拆解逐一给出可直接复制执行的命令。

---

## 一、先做 15 秒诊断：确认终端流量到底有没有进代理？

不要一上来就盲目重装 Git 或改镜像源，先在终端确认本地代理端口状态，并用 `curl` 做一次最直观的验证。

### 1. 核对客户端实际监听的本地端口

打开你的代理客户端（如 Clash Verge Rev、FlClash、v2rayN 等）设置页面，记下当前的 **混合端口（Mixed Port）** 或 HTTP/SOCKS5 端口号。常见默认端口如下（请以你客户端界面实际显示为准，下文示例统一以 `7897` 演示）：

- Clash Verge Rev / FlClash / Mihomo 常见端口：`7897` 或 `7890`
- v2rayN 常见混合端口：`10808` 或 `10809`

### 2. 用 `curl` 对照测试是否走通代理

在终端中直接执行两条对照命令：

```bash
# 对照 1：不带代理参数直接请求（测试当前终端默认是否走代理）
curl -I --connect-timeout 5 https://www.google.com

# 对照 2：显式指定本地代理端口请求（验证代理端口本身是否工作正常）
curl -x http://127.0.0.1:7897 -I --connect-timeout 5 https://www.google.com
```

- **结果判定**：如果对照 1 超时失败、但对照 2 返回 `HTTP/2 200`（或 `301/302`），说明**代理客户端和节点完全健康，纯粹是你的终端/开发工具没有配置走代理**。如果对照 2 也报 `Connection refused`，请回头核对客户端是否已运行以及监听端口号是否填错。

---

## 二、两条根治路径对比：TUN 模式 vs 环境变量

在动手改配置前，先根据自己的工作流选定主方案（不建议在同一终端里同时乱配多套互相冲突的代理）：

| 对比维度 | 路径 A：客户端开启 TUN 虚拟网卡模式 | 路径 B：显式配置环境变量 / 工具级代理 |
| --- | --- | --- |
| 覆盖范围 | 接管系统几乎所有 CLI、IDE、Docker/WSL 及冷门脚本 | 仅对支持 `HTTP_PROXY` 或单独配置过的工具生效 |
| 配置成本 | 极低，客户端一键开启即可，无需改工具配置 | 中等，需在 Shell 配置文件与 Git/npm 中分别声明 |
| 常见问题 | 需管理员/Service 权限；偶发与公司 VPN/Docker 网段冲突 | 容易遗漏某款工具，或换端口后忘记同步修改 |
| 适用人群 | 绝大多数日常开发者与多工具混合使用者 | 公司受限环境、禁用虚拟网卡或需精细控制代理范围者 |

关于 TUN 模式底层工作层级与局域网冲突处理，可结合阅读[TUN虚拟网卡模式与系统代理区别](/technology/tun-mode-vs-system-proxy)。若你已开启 TUN 模式，请务必**清空之前手动写死在 Git/npm/系统里的旧端口代理**，以免双重代理引发异常。

---

## 三、终端环境变量标准配置（PowerShell / CMD / Bash / Zsh）

如果你选择路径 B，或者需要在未开 TUN 时临时让当前终端走代理，最标准的做法是设置 `HTTP_PROXY`、`HTTPS_PROXY` 与 `NO_PROXY`。

### 1. Windows PowerShell（当前会话临时生效）

```powershell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
$env:NO_PROXY="localhost,127.0.0.1,::1,.cn,192.168.0.0/16,10.0.0.0/8"
```

如需关闭当前会话代理：

```powershell
Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY -ErrorAction SilentlyContinue
```

### 2. macOS / Linux（Zsh / Bash）快捷开关函数

推荐将以下函数写入 `~/.zshrc` 或 `~/.bashrc`，避免永久写死导致关闭代理软件后终端全部断网：

```bash
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export HTTP_PROXY="http://127.0.0.1:7897"
  export HTTPS_PROXY="http://127.0.0.1:7897"
  export NO_PROXY="localhost,127.0.0.1,::1,.local,192.168.0.0/16"
  echo "Terminal proxy ON -> 127.0.0.1:7897"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
  echo "Terminal proxy OFF"
}
```

**避坑提醒**：很多教程会顺手设置 `ALL_PROXY=socks5://127.0.0.1:7897`，但这会导致部分旧版 Python `requests` 库报 `Missing dependencies for SOCKS support`（未安装 `PySocks`）或部分 Go/Node 工具解析异常。除非你明确需要 SOCKS5，否则只设置 `http_proxy` 与 `https_proxy`（且两者值都使用 `http://` 前缀，注意不是 `https://`！）兼容性最好。

---

## 四、Git、npm、Python 与 WSL2 专项修复指南

### 1. Git 拉取超时（同时覆盖 HTTPS 与 SSH 两种协议）

- **HTTPS 协议（`https://github.com/...`）**：
  ```bash
  # 仅针对 GitHub 域名走代理（推荐，不影响公司内网 GitLab）
  git config --global http.https://github.com.proxy http://127.0.0.1:7897

  # 如需撤销配置
  git config --global --unset http.https://github.com.proxy
  ```
- **SSH 协议（`git@github.com:...`）**：环境变量 `HTTP_PROXY` 对 SSH（22 端口）**完全无效**！如果你执行 `git clone git@github.com:...` 超时，需编辑 `~/.ssh/config` 文件，通过 443 端口与代理隧道连接：
  ```sshconfig
  Host github.com
    HostName ssh.github.com
    Port 443
    User git
    # macOS / Linux 使用 nc：
    ProxyCommand nc -X connect -x 127.0.0.1:7897 %h %p
    # Windows Git Bash 请改用 connect.exe（把上面一行注释，取消下面一行注释）：
    # ProxyCommand connect -H 127.0.0.1:7897 %h %p
  ```

### 2. npm / pnpm / yarn 超时或证书报错

Node.js 工具链在早期版本中会优先读取 `~/.npmrc` 里的硬编码配置，而不是系统环境变量：

```bash
# 查看当前残留的代理配置
npm config list

# 若开启了 TUN 模式，建议直接清除 npm 内部旧代理配置
npm config delete proxy
npm config delete https-proxy

# 若未开 TUN，需显式配置本地 HTTP 代理（注意两者均使用 http:// 协议头）
npm config set proxy http://127.0.0.1:7897
npm config set https-proxy http://127.0.0.1:7897
```

**特别提示**：如果你之前配了国内 npm 镜像源（如 `registry.npmmirror.com`），就不需要也不应该再让它走海外代理；反之如果直连官方源 `registry.npmjs.org`，走代理即可显著提速。

### 3. Python（pip / requests / urllib3 / uv）常见报错修复

Python 开发者在走代理时最常遇到三大经典报错：

1. **`SSLError: EOF occurred in violation of protocol` 或 `ProxyError: Cannot connect to proxy`**：
   - **根因**：把 `HTTPS_PROXY` 错误写成了 `https://127.0.0.1:7897`（多了一个 `s`）。本地代理客户端监听的是明文 HTTP CONNECT 隧道，写成 `https://` 会导致 `urllib3` 试图和本地 7897 端口做 TLS 握手，直接失败！
   - **修复**：立即将 `HTTPS_PROXY` 改为 `http://127.0.0.1:7897`（以 `http://` 开头）。
2. **`InvalidSchema: Missing dependencies for SOCKS support`**：
   - **根因**：系统或客户端把 `ALL_PROXY` 设为了 `socks5://` 或 `socks5h://`，而当前 Python 虚拟环境没装 `pysocks`。
   - **修复**：取消 `ALL_PROXY` 环境变量，改用 `http://127.0.0.1:7897`；或者执行 `pip install pysocks`。
3. **pip 临时单次指定代理**：
   ```bash
   pip install --proxy http://127.0.0.1:7897 requests
   ```

### 4. Windows WSL2 无法访问宿主机 `127.0.0.1` 代理

在默认 NAT 网络模式的 WSL2 中，Linux 子系统里的 `127.0.0.1` 指向 WSL 自己，而不是 Windows 宿主机，因此直接填 `127.0.0.1:7897` 必然报错。

- **现代最优解法（Windows 11 22H2+）**：在 Windows 用户目录创建或编辑 `C:\Users\<你的用户名>\.wslconfig`，开启镜像网络模式，重启 WSL（`wsl --shutdown`）后，WSL2 即可直接共享宿主机网络与 TUN/本地端口：
  ```ini
  [wsl2]
  networkingMode=mirrored
  autoProxy=true
  ```
- **传统 NAT 模式解法**：在代理客户端中开启**“允许局域网连接（Allow LAN）”**，放行 Windows 防火墙对应端口，然后在 WSL2 内通过宿主机虚拟网卡 IP 连接代理。

### 5. Docker、Go、Homebrew、Rust（Cargo）与 Conda 代理速查

除了 Git、npm 与 Python，开发环境中还有五类高频工具各自有一套独立的代理读取机制，经常让人误以为环境变量没生效：

- **Docker（镜像拉取 `docker pull`）**：最容易踩的坑是**在终端设置了 `HTTP_PROXY`，执行 `docker pull` 却依然超时**。原因在于 `docker pull` 是由后台守护进程 `dockerd` 执行的，它根本不读你当前 Shell 窗口的环境变量！
  - Windows / macOS（Docker Desktop）：打开 Docker Desktop 的 `Settings → Resources → Proxies`，开启 Manual proxy configuration，填入宿主机本地代理地址（如 `http://127.0.0.1:7897`）并点击 Apply & Restart。
  - Linux 宿主机（systemd）：为 `docker.service` 创建 drop-in 配置文件（`/etc/systemd/system/docker.service.d/http-proxy.conf`），写入 `[Service]` 与 `Environment="HTTP_PROXY=http://127.0.0.1:7897" "HTTPS_PROXY=http://127.0.0.1:7897" "NO_PROXY=localhost,127.0.0.1"`，随后执行 `systemctl daemon-reload` 并重启 Docker 服务。
- **Go 语言（`go get` / `go mod download`）**：Go 工具链默认读取当前终端的 `HTTP_PROXY` 与 `HTTPS_PROXY`；同时也可以配合 `GOPROXY` 环境变量按需选择直连国内镜像或走代理访问 `https://proxy.golang.org,direct`。
- **macOS Homebrew（`brew install` / `brew update`）**：Homebrew 底层调用 `curl` 与 `git`，只要在当前 Zsh 会话里执行了 `proxy_on` 导出 `http_proxy` 与 `https_proxy`，`brew` 即可直接走代理加速；若仍卡在 `Updating Homebrew...`，可检查是否同时残留了指向失效端口的旧 Git 代理配置。
- **Rust Cargo（`cargo build` / `cargo install`）**：Cargo 支持环境变量，也可在 `~/.cargo/config.toml` 的 `[http]` 段落中显式指定 `proxy = "http://127.0.0.1:7897"`。
- **Anaconda / Miniconda（`conda install`）**：如果终端环境变量未生效，可在 `~/.condarc` 中添加 `proxy_servers:` 配置项，分别将 `http` 与 `https` 均指向 `http://127.0.0.1:7897`。

---

## 五、IDE 集成终端与远程开发（VS Code / JetBrains / SSH）常见陷阱

很多开发者在独立系统终端里已经把代理配通了，但一回到 VS Code 或 JetBrains IDE 内置终端，或者通过 Remote-SSH 连到远程开发机时，代理又失效了。这通常由以下三个原因导致：

- **延伸阅读**：[海外办公、GitHub与开发者机场选型](/guides/remote-work-and-developer-airports) · [TUN模式与系统代理区别](/technology/tun-mode-vs-system-proxy) · [DNS分流与Fake-IP原理](/technology/dns-leak-fake-ip-and-redir-host) · [主流客户端与核心档案](/clients/)
- **资料来源与核验日期**：依据 Git、npm、pip/requests、Docker Desktop、WSL2 公开官方文档整理（核验日期：2026-12-21；本排障指南不含商业推广入口）。

### 1. IDE 内置终端未继承最新环境变量

修改了 Windows 系统环境变量或 `~/.zshrc` 后，已经打开的 VS Code / IDEA 进程不会自动热加载新变量。必须**完全退出并重新启动 IDE**，新打开的集成终端才会继承最新的 `HTTP_PROXY` / `HTTPS_PROXY`。此外，VS Code 设置中的 `http.proxy` 仅作用于 IDE 本体与插件市场，并不会自动注入到你在内置终端里运行的 `git` 或 `pip` 命令中。

### 2. 系统代理、IDE 代理与 TUN 模式三者叠罗汉

最常见的“越配越报错”现场是：用户先在代理客户端开启了 **TUN 模式**，同时电脑里又留着之前手写的全局系统环境变量 `HTTP_PROXY=http://127.0.0.1:7890`（而新客户端端口已经变成了 `7897`），VS Code 里还填着另一个旧端口。由于显式环境变量和工具配置文件的优先级高于操作系统路由层的 TUN 虚拟网卡，所有命令行请求依然执着地往已经关闭的 `7890` 端口撞，结果全部报 `Connection refused`。

- **彻底清理检查清单**：如果你决定以 TUN 模式作为主力方案，请依次执行以下命令排查并清空历史残留：
  ```bash
  # 1. 检查当前 Shell 残留的代理环境变量（macOS/Linux）
  env | grep -i proxy
  # Windows PowerShell 请运行：
  # Get-ChildItem Env:*PROXY*

  # 2. 检查 Git 全局配置中是否写死了旧代理
  git config --global --list | grep -i proxy

  # 3. 检查 npm 是否残留了旧代理配置
  npm config get proxy
  npm config get https-proxy
  ```
  凡是指向旧端口或已停用软件的残留项，全部清除后重启终端，即可让 TUN 虚拟网卡干净利落地接管全部流量。

### 3. SSH 连接远程服务器卡顿或中途断开

开发者通过终端 SSH 登录海外云服务器时，即使代理已经连通，如果长时间不操作终端，也可能在几分钟后被中间路由器的 NAT 超时机制强行踢下线（表现为终端卡死、按键无响应）。在本地 `~/.ssh/config` 中为远程主机加上心跳保活参数即可显著缓解：

```sshconfig
Host *
  ServerAliveInterval 30
  ServerAliveCountMax 5
```

该配置会让 SSH 客户端每隔 30 秒发送一次轻量级保活心跳包，防止跨境代理隧道因空闲超时被静默回收。

---

## 六、TLS / SSL 证书校验报错（`unable to get local issuer certificate`）专题排查

当代理已经连通，但终端依然反复抛出 `SSL: CERTIFICATE_VERIFY_FAILED`、`self-signed certificate in certificate chain` 或 `x509: certificate signed by unknown authority` 时，**千万不要习惯性关闭 SSL 校验（如随意设置 `NODE_TLS_REJECT_UNAUTHORIZED=0` 或 `git config http.sslVerify false`）**，那样会丧失 HTTPS 安全性。请按以下四步查找真正根因：

1. **检查公司网络或本机杀毒软件的 HTTPS 中间人扫描**：企业内网网关或某些安全软件会替换 HTTPS 证书为自签名根证书。浏览器信任系统根证书存储所以不报错，但 Python（自带 `certifi` 证书包）、Node.js 与 Git 自带独立证书库，不认企业根证书就会立刻报错。解决办法是将合法的企业根证书导入对应工具的 CA 路径（如设置 `NODE_EXTRA_CA_CERTS` 或 `REQUESTS_CA_BUNDLE`），或在非企业个人电脑上关闭杀软的 HTTPS 扫描。
2. **检查是否误开启了客户端的 MITM（中间人解密）脚本功能**：部分高阶代理客户端或抓包工具开启了针对特定域名的 MITM 解密但未在终端信任其 CA 证书。关闭非必要的 MITM 规则即可立刻消除证书报错。
3. **校对系统时钟**：若本机系统时间偏差较大，所有 TLS 证书都会被判定为“未生效”或“已过期”，同步系统时间即可恢复。
4. **排查是否误将本地端口协议头写成 `https://`**：再次确认 `HTTPS_PROXY` 环境变量的值以 `http://` 开头而非 `https://`。

如果你在完成终端配置后，发现连浏览器本身也打不开网页，请先回到[节点能连上但网页打不开怎么办](/troubleshooting/connected-but-no-internet-fix)排查系统代理与端口冲突；若拉取代码时速度极慢或晚高峰频繁断流，可参考[晚高峰节点突然变慢或卡顿如何定位](/troubleshooting/peak-hour-slow-speed-diagnosis)。

## 七、按报错关键词快速定位：终端代理排障速查清单

在实际开发中，终端抛出的报错信息往往很长，只要抓住核心关键词，就能在十秒内对应到准确根因与修复命令：

### 1. `Connection refused`（例如 `Failed to connect to 127.0.0.1 port 7890: Connection refused`）

- **含义**：终端确实尝试走代理了，但你指定的本地端口后方没有任何代理进程在监听。
- **排查与修复**：
  1. 确认代理客户端当前已启动且处于运行状态，没有被安全软件误杀退出。
  2. 打开客户端设置页核对实际监听的 `Mixed Port` 端口号（很多新版客户端默认端口已从 `7890` 变更为 `7897` 或 `10808`）。
  3. 用 `env | grep -i proxy`（PowerShell 用 `Get-ChildItem Env:*PROXY*`）和 `git config --global --list` 找出写死的旧端口号，更新为当前真实端口，或开启 TUN 后彻底清除旧端口变量。

### 2. `Operation timed out` / `ETIMEDOUT` / `Recv failure: Connection was reset`

- **含义**：请求根本没走代理（直接发往本地宽带导致跨境超时或连接重置），或者代理已连通但当前所选节点本身已断流。
- **排查与修复**：
  1. 用本文第一节的 `curl -x http://127.0.0.1:端口 -I https://www.google.com` 验证代理端口是否健康。
  2. 若 `curl -x` 秒通而 `git` / `npm` / `pip` 依旧超时，说明对应工具未继承环境变量，按第四节对应工具的专项配置补齐，或直接在客户端开启 TUN 模式接管。
  3. 若 `curl -x` 同样超时，则检查客户端节点是否掉线、是否触发了套餐流量上限，或在规则模式中确认目标域名（如 `github.com`、`pypi.org`、`registry.npmjs.org`）没有被误放行至 `DIRECT`。

### 3. `ProxyError: Cannot connect to proxy` / `SSLError: EOF occurred in violation of protocol`

- **含义**：最常见的低级笔误——把 `HTTPS_PROXY` 或 `npm config https-proxy` 的值写成了 `https://127.0.0.1:端口`，或者在未安装 `pysocks` 的 Python 环境中设置了 `ALL_PROXY=socks5://...`。
- **排查与修复**：把所有本地代理地址协议头统一改为 **`http://127.0.0.1:端口`**，并执行 `unset ALL_PROXY`（PowerShell 执行 `Remove-Item Env:ALL_PROXY`）后重新运行命令。

### 4. `407 Proxy Authentication Required`

- **含义**：当前网络环境（常见于公司办公网）下存在需要用户名密码鉴权的企业级 HTTP 代理，与你的本地代理客户端配置发生混淆。
- **排查与修复**：检查系统环境变量中是否被公司 IT 策略预置了指向企业内网网关的 `HTTP_PROXY`，避免与本地回环代理端口混用。

### 5. `502 Bad Gateway`（仅访问本地服务或国内镜像源时出现）

- **含义**：请求本地开发服务器（如 `localhost:3000`、`127.0.0.1:8080`）或公司内网接口时，被全局环境变量强行送进了代理内核转发，导致回环失败。
- **排查与修复**：务必补齐 `NO_PROXY="localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8,.local"`，让所有本地回环与内网地址自动绕过代理直连。

---

## 常见问题（FAQ）

### 1. 为什么我已经开了代理客户端的“系统代理”，PowerShell 和 Git 还是直连超时？
“系统代理”本质上只是在操作系统注册表（Windows）或网络偏好设置（macOS）中写入了一个配置项，浏览器和部分桌面 App 会主动去读它，但大多数开源命令行工具（Git、curl、pip、npm、Go、Docker）出于跨平台一致性考虑，默认只读取环境变量（`HTTP_PROXY` / `HTTPS_PROXY`）或自身的配置文件。要么开启客户端的 **TUN 虚拟网卡模式**从底层接管，要么在终端里显式配置环境变量。

### 2. 为什么设置 `HTTPS_PROXY=https://127.0.0.1:7897` 后，Python 和 curl 反而报错？
这是一个极其经典的协议头误区。`HTTPS_PROXY` 变量名中的 `HTTPS` 指的是**“当我要访问目标 HTTPS 网站时使用的代理”**，而你电脑与本地 `127.0.0.1:7897` 代理客户端之间的通信依然是普通的明文 HTTP 代理协议（通过 HTTP CONNECT 隧道承载加密流量）。因此，`HTTPS_PROXY` 的值必须写成 `http://127.0.0.1:7897`，不能写成 `https://`。

### 3. 开启 TUN 模式后，为什么 `git push` 或 `pip install` 还是报错？
请先检查两个位置：第一，运行 `git config --list` 和查看终端环境变量（Windows PowerShell 执行 `Get-ChildItem Env:*PROXY*`），看是不是之前手动配置过一个**现在已经失效的旧代理端口**——工具级配置优先级高于 TUN，如果它把流量硬指向一个关闭的端口，TUN 也救不了；第二，检查是否需要为客户端安装或启用 Service Mode（管理员权限），否则 TUN 虚拟网卡无法接管系统流量。

### 4. 配置了终端代理后，访问本地开发服务（如 `localhost:3000` 或 `127.0.0.1:8000`）反而报错 502 怎么办？
这是因为你只设置了 `HTTP_PROXY`，却忘了设置 `NO_PROXY`。结果命令行请求本机 `localhost` 接口时，也被送进了代理服务器转发，导致 502 Bad Gateway。只需补充 `NO_PROXY=localhost,127.0.0.1,::1` 即可让所有本地回环与局域网请求自动绕过代理。
