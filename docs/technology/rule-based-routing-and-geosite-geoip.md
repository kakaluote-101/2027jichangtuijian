---
title: 规则分流、GeoSite与GeoIP原理：如何做到国内外精准分流与省流量
seoTitle: 规则分流、GeoSite与GeoIP原理：规则执行顺序、Rule-Provider与省流量配置指南
description: 详解域名匹配、IP段匹配、规则集（Rule-Provider）执行顺序与最终兜底规则（MATCH）对体验的影响。
category: 网络技术
updatedAt: 2026-12-20
source: 网络协议标准与编辑技术整理
schemaType: Article
---

# 规则分流、GeoSite与GeoIP原理：如何做到国内外精准分流与省流量

**核心结论**：现代代理客户端之所以能做到“刷国内网站不绕路、不消耗机场流量，同时海外网站、AI 工具与流媒体各自走最合适的地区节点”，核心靠的就是**规则分流引擎（Rule-Based Routing）**。它的底层逻辑非常像一套“自上而下、命中即止”的交通分拣流水线：**优先用零延迟的域名规则（GeoSite / Rule-Provider）把主流国内外服务分流完毕，其次用 IP 段规则（GeoIP）处理纯 IP 连接或漏网域名，最后由兜底规则（MATCH）接管所有未知流量**。只要吃透规则匹配顺序与 `no-resolve` 参数，就能彻底告别开全局模式白白烧光流量、或者国内软件被误送海外变慢的窘境。

如果你正在为不同 AI 服务设计专属分流（例如让 DeepSeek 走直连、ChatGPT 与 Claude 固定走美国/日本节点），可以直接参考实战教程 [Perplexity、Grok与DeepSeek协同分流方案](/ai/perplexity-grok-deepseek-routing-setup)。

---

## 一、全局模式（Global）vs 规则模式（Rule）：为什么绝不建议长期开全局？

在客户端的运行模式切换栏里，通常能看到三个选项：**规则（Rule）**、**全局（Global）** 与 **直连（Direct）**。很多新手刚上手时，为了图省事直接选了“全局模式”，结果往往在几天内遭遇三大惨痛后果：

1. **机场流量呈几何级数蒸发**：Windows 自动更新、Steam 国内 CDN 下载、百度网盘/阿里云盘同步、微信视频号缓存、B 站 4K 视频动辄消耗几十 GB 流量。在全局模式下，这些原本免费走家庭宽带的国内巨量数据全部绕道海外节点，哪怕你买了 500GB 套餐也很快见底。遇到类似情况可参考 [机场流量消耗异常暴增排查](/troubleshooting/abnormal-traffic-consumption-audit)。
2. **国内网银、政务、外卖与打车软件全面异常**：很多国内 App 会检测你的出口 IP 是否位于境外，一旦检测到海外机房 IP，轻则不断弹出滑块验证码、收不到短信，重则直接触发风控锁号或无法定位所在城市。
3. **国内访问速度反而暴跌**：原本 15ms 直达的国内网站，在全局模式下变成了“家 → 海外节点 → 跨境折返国内服务器 → 海外节点 → 家”的荒谬环形路径，延迟翻十倍。

**规则模式（Rule）**就是为了解决这三大痛点而生的：只让真正需要跨境的流量进入代理隧道，其余流量全部本地直连。

---

## 二、规则分流引擎的核心语法与执行顺序

代理内核（Mihomo、sing-box、Surge、Shadowrocket）在收到任何一条网络请求时，都会从规则列表的**第 1 行开始，逐行向下比对**。**一旦某一行条件匹配成功，引擎立刻执行该行指定的策略（DIRECT / REJECT / 指定策略组），并停止继续向下匹配**。

因此，**规则的上下排列顺序直接决定分流结果**。常见规则类型按精细度与开销从高到低排列如下：

| 规则类型 | 匹配依据 | 典型示例 | 是否触发本地 DNS 解析 | 典型应用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `PROCESS-NAME` | 发起请求的本机进程名 | `PROCESS-NAME,qbittorrent.exe,DIRECT` | 否 | 强制 BT/网盘/国产软件直连，防止封号或偷跑 |
| `DOMAIN` | 域名完全精确匹配 | `DOMAIN,api.openai.com,AI-US` | 否 | 针对单一精准接口做特殊指定 |
| `DOMAIN-SUFFIX` | 域名后缀匹配（最常用） | `DOMAIN-SUFFIX,github.com,Proxy` | 否 | 覆盖主域名及其全部子域名，性能极高 |
| `DOMAIN-KEYWORD` | 域名包含指定关键字 | `DOMAIN-KEYWORD,openai,AI-US` | 否 | 兜底捕获散落域名，但易误伤，不宜过多 |
| `GEOSITE` | 内置域名分类数据库 | `GEOSITE,cn,DIRECT` | 否 | 批量管理数万条国内外常见域名 |
| `IP-CIDR` / `IP-CIDR6` | 目标 IP 网段匹配 | `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve` | 取决于是否加 `no-resolve` | 局域网放行、纯 IP 直连或特定服务器分流 |
| `GEOIP` | 目标 IP 归属国家库 | `GEOIP,CN,DIRECT` | 是（除非加 `no-resolve`） | 兜底将所有未列名的国内 IP 送回直连 |
| `MATCH` | 最终兜底规则（必须放最底） | `MATCH,Proxy`（或 `DIRECT`） | 否 | 处理上方所有规则都未命中的漏网流量 |

---

## 三、GeoSite、GeoIP 与 Rule-Provider（规则集）的演进

早期手动在配置文件里写几百行 `DOMAIN-SUFFIX` 很快变得难以维护，于是社区演进出了两代大规模规则管理体系：

### 1. GeoSite 与 GeoIP 数据库
- **GeoSite（`geosite.dat`）**：由社区（如 v2fly/domain-list-community、Loyalsoldier）持续维护的巨型分类域名数据库，把全球数十万个常见网站按类别打包成标签，例如 `geosite:cn`（国内常见站点）、`geosite:apple-cn`（苹果中国区 CDN）、`geosite:openai`、`geosite:netflix`、`geosite:category-ads-all`（广告拦截）。
- **GeoIP（`geoip.dat` / `Country.mmdb`）**：基于 MaxMind GeoLite2 或国内精确 BGP 路由表（如 China-IP-List）构建的 IP 归属地数据库。最核心的用途是 `GEOIP,CN,DIRECT` 与 `GEOIP,PRIVATE,DIRECT`。

### 2. 现代主流：Rule-Provider（远程规则集）与 `.mrs` 二进制格式
将全部规则打包进一个巨大的 `geosite.dat` 文件存在两个工程痛点：一是内存占用偏高（在内存紧张的 OpenWrt 软路由上尤为明显），二是更新粒度粗。
因此，新一代内核（Mihomo 与 sing-box）大力推广 **Rule-Provider（外部规则集）** 架构：
- 客户端按需从远程地址定期自动拉取细分模块（例如只拉取 `reject.mrs`、`apple.mrs`、`openai.mrs`、`cn.mrs`、`cncidr.mrs`）。
- Mihomo 引入了编译后的 **`.mrs`（Mihomo Rule Set）** 二进制格式，sing-box 引入了 **`.srs`（Sing-box Rule Set）** 二进制格式。相比早期纯文本 YAML 规则列表，二进制前缀树结构不仅加载速度快了十倍以上，而且将数万条规则的内存占用压缩到了几 MB 级别，彻底消除了软路由和手机端加载大规则集时的卡顿与闪退。

---

## 四、进阶避坑：读懂 `no-resolve` 与“白名单 vs 黑名单”两种分流哲学

即便规则看起来都写对了，有两个隐藏的工程细节依然会让很多用户踩坑。

### 1. 为什么 IP 规则后面经常要加 `no-resolve`？
假设你有一条访问海外冷门网站 `example-foreign.org` 的请求，它在前面的域名规则里都没有命中，接着轮到规则表中间的一行 `IP-CIDR,192.168.0.0/16,DIRECT`：
- **如果不加 `no-resolve`**：内核为了判断 `example-foreign.org` 到底是不是 `192.168.0.0/16` 网段，会被迫立刻在本地发起一次 DNS 解析去查它的 IP！这不仅白白增加了延迟，还会让本该交由海外节点解析的域名提前在本地触发 DNS 查询，埋下 DNS 污染与泄漏隐患。
- **加上 `no-resolve` 后**：如果当前请求传入的是“域名”而非“纯 IP”，引擎看到 `no-resolve` 就会直接跳过这条 IP 规则，绝不在本地触发多余的 DNS 解析；只有当应用程序本来就是直接拿纯 IP 发起连接（例如 `ssh 192.168.1.10` 或访问 Telegram 纯 IP 服务器）时，这条规则才会生效。

**工程铁律**：凡是放在规则表**前半段或中段**的 `IP-CIDR`、`GEOIP,PRIVATE` 规则，几乎都应该加上 `no-resolve`；唯有放在规则表**最末尾 `MATCH` 之前**的那一行 `GEOIP,CN,DIRECT`，才**不要**加 `no-resolve`（或者在确定需要 IP 兜底时故意让它解析），用来兜底识别那些没被 `geosite:cn` 收录的冷门国内网站。

### 2. 白名单模式（漏网走代理）vs 黑名单模式（漏网走直连）
规则表最底部的 `MATCH` 行，决定了整套分流的底层哲学：
- **白名单模式（`MATCH,Proxy`，国内已知走直连，其余全走代理）**：
  - **优点**：新出现的海外小众网站、学术论文库、刚发布的 AI 产品和冷门 API 无需手动加规则就能直接顺畅访问，省心度极高。
  - **缺点**：如果遇到某个极冷门的国内新站、地方政务系统或小众内网系统还没被收录进 `geosite:cn`，它会被兜底送进代理，偶尔需要手动补一条直连规则。
- **黑名单模式（`MATCH,DIRECT`，海外已知走代理，其余全走直连）**：
  - **优点**：最大限度保护国内所有软件和冷门内网直连，极度省流量，非常适合流量额度紧绷（如每月 40GB–100GB）或按量计费的不限时流量包用户。
  - **缺点**：遇到未被收录的新海外网站时无法直接打开，需要手动添加域名规则。

在日常实践中，绝大多数通用机场托管订阅默认采用 **白名单模式（`MATCH,Proxy`）配合完善的 `geosite:cn` + `GEOIP,CN,DIRECT`**，在顺畅度与省流量之间取得了最佳平衡。

---

## 五、策略组（Proxy Groups）的底层联动：分流规则的“终点站”

很多初学者以为“写好分流规则就结束了”，其实规则表的右侧指定的往往不是某个具体节点（比如 `香港 01`），而是一个**策略组（Proxy Group）**。规则引擎只负责把流量分类送进对应的策略组，而策略组内部的调度算法才决定了流量最终落到哪一台海外服务器上。

主流内核（Mihomo、sing-box、Surge）支持五种最核心的策略组类型，合理搭配它们才能把分流价值发挥到极致：

1. **`select`（手动选择组）**：
   完全由用户在客户端界面手动点选具体节点。**最适合用作 AI 工具（ChatGPT / Claude / Gemini）、流媒体（Netflix / Disney+）和远程办公 SSH 的专属策略组**，因为这些场景极度忌讳 IP 频繁跨区漂移，宁可手动固定在一个纯净稳定的节点上，也不要交给自动脚本乱跳。
2. **`url-test`（自动测速优选组）**：
   客户端每隔固定周期（如 300 秒）自动向测试地址（如 `http://www.gstatic.com/generate_204`）发起一次轻量级 HTTP 请求，并自动切换到延迟最低的节点。**工程提醒**：务必设置合理的 `tolerance`（容差值，例如 `50ms` 或 `80ms`）——如果不设容差，香港 A 节点 32ms 和香港 B 节点 35ms 之间来回波动 3ms 就会触发频繁切换，反而导致长连接反复断开。
3. **`fallback`（故障转移组）**：
   严格按照列表从上到下的顺序使用第 1 个节点；**只有当第 1 个节点彻底超时不可用时，才自动无缝切换至第 2 个备用节点**。这是兼顾“固定 IP 不乱跳”与“单节点宕机自动容灾”的黄金方案，特别适合把主力机场节点排在前面、把不限时备用机场节点排在最后做兜底（详见 [主力+备用双机场组合策略](/guides/backup-airport-dual-subscription-strategy)）。
4. **`load-balance`（负载均衡组）**：
   将并发连接分散到多个节点同时转发。需要注意：在开启负载均衡时，应优先采用 `consistent-hashing`（按目标域名一致性哈希）而非 `round-robin`（逐个连接轮询），否则打开同一个需要登录态的网站时，图片和接口来自不同国家 IP，会立刻触发网站安全退出或验证码风控。
5. **逻辑复合规则（`AND` / `OR` / `NOT` / `SUB-RULE`）**：
   在最新一代 Mihomo 和 sing-box 中，规则引擎已经支持精细的布尔逻辑组合。例如，你可以精确声明一条规则：“当目标域名属于海外媒体 **且** 发起进程是 `chrome.exe` 时走高速节点；当发起进程是系统后台更新服务 **且** 走非 443 端口时直接走直连”。这种进程级与域名级的联合编排，让多设备、多任务并行办公时的流量控制精确到单个应用维度。

---

## 六、规则匹配与 DNS 解析的协同：避免“先污染、后分流”

规则分流引擎并不是孤立运行的，它与 DNS 模块深度耦合。许多用户遇到“明明规则里写了 `GEOIP,CN,DIRECT`，但访问某些国内小众网站还是慢如蜗牛”，根源往往在于规则顺序与 DNS 模式的配合失调：

- **域名规则永远优先于 IP 规则**：只要目标站点被 `GEOSITE,cn` 或 `DOMAIN-SUFFIX` 命中，内核无需做任何 IP 归属判断，直接放行直连，响应速度最快且零误伤。
- **GeoIP 数据陈旧导致的误分流**：互联网的 IPv4 地址段一直在二级市场交易流转。如果你的客户端长期没有更新 `Country.mmdb` 或 `geoip.dat` 数据库（例如还停留在两年前的版本），国内新启用的云厂商 IP 段可能被误判为海外 IP 送进代理，反之海外新广播的 IP 段也可能被误判为国内 IP 导致直连超时。建议在客户端设置中开启每月自动更新 GeoData / Rule-Provider。
- **跨协议分流与 QUIC 拦截**：部分海外网站（尤其是 YouTube）在 Chrome 中默认优先走基于 UDP 443 的 QUIC（HTTP/3）协议。如果你使用的节点本身不支持 UDP 或本地宽带对 UDP 施加了严厉 QoS，可以添加一条 `AND,((NETWORK,UDP),(DST-PORT,443),(GEOSITE,youtube)),REJECT` 规则，强制浏览器瞬间回退到更稳定的 TCP HTTPS（HTTP/2）加载视频，这在晚高峰经常能神奇地解决“YouTube 一直转圈但其他网页飞快”的顽疾。

---

## 七、防封号与省流量的实战规则清单

除了基础国内外分流，以下三类自定义覆写规则（Mixin / Script / Rule Override）对所有用户都极具实用价值：

1. **严禁 P2P/BT 走代理（防封号红线）**：
   绝大多数机场（例如 [鲲鹏加速](/brands/kunpeng) 与 [云图](/brands/yuntu) 在服务条款中均明确声明“全站节点严禁 BT、磁力链等 P2P 下载，违者直接封禁”）对 P2P 流量执行零容忍风控。如果你电脑上装了 qBittorrent、迅雷、BitComet 或 Transmission，务必在规则最顶部加上进程直连规则：
   ```yaml
   rules:
     - PROCESS-NAME,qbittorrent.exe,DIRECT
     - PROCESS-NAME,Thunder.exe,DIRECT
     - PROCESS-NAME,DownloadSDKServer.exe,DIRECT
   ```
2. **国内大流量网盘与系统更新强制直连（省流量核心）**：
   确保百度网盘、阿里云盘、夸克网盘、Steam 下载 CDN（`steamcontent.com`、`dl.steam.clngaa.com`）、Windows Update 以及 iCloud 同步中国区域名稳稳落在 `DIRECT`，避免后台一夜跑空上百 GB。
3. **AI 与流媒体绑定固定地区策略组（防风控核心）**：
   不要让 OpenAI、Claude、Gemini 跟着“自动测速（URL-Test）”满世界乱跳节点。在规则上半部单独声明专属策略组，并将其手动锁定在纯净稳定的单一地区节点上：
   ```yaml
   rules:
     - GEOSITE,openai,AI-Fixed
     - GEOSITE,anthropic,AI-Fixed
     - DOMAIN-SUFFIX,gemini.google.com,AI-Fixed
     - GEOSITE,netflix,Streaming-Fixed
   ```

---

## 八、实操验证：如何检查某条网站到底命中了哪一条规则？

不要靠猜！几乎所有现代代理客户端都内置了实时连接追踪面板，30 秒就能看清任意网站的真实分流路径：

1. 打开客户端（如 [Clash Verge Rev](/clients/clash-verge-rev-setup-guide) 或 [FlClash](/clients/flclash-and-clash-party-comparison)）左侧的 **连接（Connections）** 页面。
2. 在搜索框中输入你想排查的域名关键字（例如 `openai`、`bilibili`、`steam`、`github`）。
3. 刷新目标网页，观察列表中新增连接记录的 **规则（Rule）** 与 **链路（Chains）** 两列：
   - 如果 `bilibili.com` 显示 `Rule: GEOSITE,cn` 且 `Chains: DIRECT`，说明精准直连生效，未消耗机场流量。
   - 如果 `claude.ai` 显示 `Rule: MATCH` 且落在了自动切换组里，说明你的规则集里缺少 Anthropic 专属分流规则，建议通过覆写功能补充将其固定至专用节点。
   - 如果搜索框里根本看不到目标软件的任何连接记录，说明该软件没有走代理客户端，请检查是否需要开启 [TUN虚拟网卡模式](/technology/tun-mode-vs-system-proxy)。

4. **定期复盘流量消耗大户**：在客户端的连接监控页面按“下载量（Download）”或“上传量（Upload）”倒序排列，观察排名前五的进程和域名是否全部符合预期。如果发现某个国产网盘、系统更新进程或大型游戏下载器意外排在代理流量榜首，立刻为其补充一条置顶的 `PROCESS-NAME` 或 `DOMAIN-SUFFIX` 直连规则，并点击关闭现有连接使其立即生效。

---

## 九、常见问题（FAQ）

### Q1：机场自带的订阅规则已经很长了，我还需要自己去写规则吗？
对 90% 的普通用户来说，不需要从零手写规则。主流机场下发的托管订阅通常已经整合了成熟的国内外分流、流媒体和 AI 策略组。你唯一需要掌握的是利用客户端的 **“全局扩展覆写（Append Rules / Prepend Rules）”** 功能，在订阅更新时自动往规则最顶部插入 3–5 条你自己的个性规则（比如公司内网直连、BT 软件直连、某个特定网站强制走美国节点），这样既不破坏原订阅，更新订阅时也不会被覆盖丢失。

### Q2：为什么有些规则里把苹果服务（Apple）和微软服务（Microsoft）默认设成了直连？
因为苹果（iCloud 云上贵州、App Store 国内 CDN）和微软（Windows 更新、OneDrive 世纪互联、Microsoft Store 下载）在国内均部署了高速本地节点，直连速度极快且完全不消耗机场流量。不过需要注意，微软的 **Copilot / Bing AI** 和苹果的 **Apple Intelligence** 属于海外专属服务，如果整个 `microsoft` 都被粗暴直连，就会导致 Copilot 强行跳回国区。正确做法是将 `copilot.microsoft.com` 等 AI 子域名放在总规则上方单独走代理，详见 [Gemini地区不支持与Microsoft Copilot跳回国区排查](/ai/gemini-and-copilot-region-fix)。

### Q3：规则数量是不是越多越好？加十万条去广告规则会不会卡？
不是越多越好。虽然 `.mrs`/`.srs` 二进制规则集大幅优化了性能，但在内存仅有 128MB–256MB 的老旧路由器上盲目加载数十万条纯文本规则，依然会导致内存溢出（OOM）和内核频繁重启。另外，过于激进的第三方广告拦截规则有时会误杀国内 App 的正常登录接口或银行短信验证接口，建议只保留精简可靠的规则集。

### Q4：为什么我明明把某个网站加进了 `DIRECT` 规则，它还是走了代理？
按以下三个最常见原因依次排查：
1. **顺序放错了**：你把这条规则加在了 `MATCH` 下面，或者上方已经有一条更宽泛的 `DOMAIN-KEYWORD` / `GEOSITE` 提前截胡了它。记住“自上而下、命中即止”，自定义规则务必放在最顶部（Prepend）。
2. **浏览器旧连接复用**：HTTP/2 和 HTTP/3 会复用之前已经建立好的长连接，改完规则后需在客户端点击“断开全部连接（Close All）”并强刷网页。
3. **使用了子域名或独立 CDN 域名**：主站域名虽然直连了，但页面里的图片、视频或 API 实际托管在另一个域名上，必须在客户端“连接监控”里查看实际请求的全部域名。如果发现多端同时使用（如 Windows、macOS、iPhone 与软路由）导致规则不一致，建议把常用的 10–15 条核心个人覆写规则保存在云端私有仓库或客户端同步模板中，避免换设备后漏配直连规则引发意外流量消耗。

### 延伸阅读与客户端配置入口
掌握规则分流原理后，你可以直接前往对应平台的客户端实战指南完成覆写落地：桌面端用户推荐参考 [Clash Verge Rev完整使用教程](/clients/clash-verge-rev-setup-guide) 与 [FlClash与Clash Party深度对比](/clients/flclash-and-clash-party-comparison)；苹果手机与 Apple TV 用户可参考 [Shadowrocket配置指南](/clients/shadowrocket-ios-configuration-guide) 与 [Stash与Surge差异对比](/clients/stash-and-surge-apple-ecosystem-guide)；希望全屋设备免配置共享精准分流的用户，则可查阅 [OpenClash软路由透明代理部署指南](/clients/openclash-soft-router-deployment)。
