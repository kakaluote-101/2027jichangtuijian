---
layout: wide
title: 主流代理客户端与核心程序展柜（12款软件档案与教程）
seoTitle: 机场客户端下载与教程｜Clash Verge Rev、Mihomo、sing-box、Shadowrocket等12款软件档案
description: 严格区分GUI客户端、代理核心程序与路由器插件，整理12款主流代理软件的平台支持、维护状态、官方仓库与实操教程。
updatedAt: 2026-12-20
---

# 主流代理客户端与核心程序展柜

本页整理 12 款主流代理桌面/移动客户端、底层核心程序与路由器插件，提供平台支持、维护状态与官方仓库下载入口。

| 客户端 / 核心 | 分类 | 支持平台 | 底层核心 | 维护状态 | 官方渠道 |
| :- | :- | :- | :- | :- | :- |
| <img src="/logos/clients/clash-verge-rev.png" alt="Clash Verge Rev" width="32" height="32" /> **Clash Verge Rev** | 桌面端 GUI 客户端 | Windows / macOS / Linux | Mihomo (Clash.Meta) | 持续活跃维护 | [官方来源](https://github.com/clash-verge-rev/clash-verge-rev) |
| <img src="/logos/clients/mihomo.png" alt="Mihomo" width="32" height="32" /> **Mihomo** | 代理核心程序 | Windows / macOS / Linux / Android / OpenWrt | Mihomo 原生内核 | 持续活跃维护 | [官方来源](https://github.com/MetaCubeX/mihomo) |
| <img src="/logos/clients/sing-box.svg" alt="sing-box" width="32" height="32" /> **sing-box** | 通用代理核心程序 | Windows / macOS / Linux / iOS / Android / OpenWrt | sing-box 原生内核 | 持续活跃维护 | [官方来源](https://sing-box.sagernet.org/) |
| <img src="/logos/clients/v2rayn.png" alt="v2rayN" width="32" height="32" /> **v2rayN** | 桌面端 GUI 客户端 | Windows / Linux / macOS | Xray-core / sing-box / Mihomo（多核切换） | 持续活跃维护 | [官方来源](https://github.com/2dust/v2rayN) |
| <img src="/logos/clients/v2rayng.png" alt="v2rayNG" width="32" height="32" /> **v2rayNG** | 移动端 GUI 客户端 | Android | Xray-core / HevSocks5Tunnel | 持续活跃维护 | [官方来源](https://github.com/2dust/v2rayNG) |
| <img src="/logos/clients/shadowrocket.svg" alt="Shadowrocket" width="32" height="32" /> **Shadowrocket** | 移动端商业 GUI 客户端 | iOS / iPadOS / macOS (Apple Silicon) | 内置独立多协议引擎 | 持续活跃维护 | [官方来源](https://apps.apple.com/app/shadowrocket/id932747118) |
| <img src="/logos/clients/stash.png" alt="Stash" width="32" height="32" /> **Stash** | Apple 生态商业 GUI 客户端 | iOS / iPadOS / macOS / tvOS | Clash 规则兼容引擎 | 持续活跃维护 | [官方来源](https://stash.wiki/) |
| <img src="/logos/clients/surge.png" alt="Surge" width="32" height="32" /> **Surge** | 专业网络调试与代理工具 | iOS / iPadOS / macOS / tvOS | Surge 原生高性能网络栈 | 持续活跃维护 | [官方来源](https://nssurge.com/) |
| <img src="/logos/clients/openclash.svg" alt="OpenClash" width="32" height="32" /> **OpenClash** | OpenWrt 路由器插件 | OpenWrt / ImmortalWrt 软路由与硬路由 | Mihomo (Clash.Meta) | 持续活跃维护 | [官方来源](https://github.com/vernesong/OpenClash) |
| <img src="/logos/clients/flclash.png" alt="FlClash" width="32" height="32" /> **FlClash** | 全平台 GUI 客户端 | Windows / macOS / Linux / Android | Mihomo (Clash.Meta) | 持续活跃维护 | [官方来源](https://github.com/chen08209/FlClash) |
| <img src="/logos/clients/clash-party.png" alt="Clash Party" width="32" height="32" /> **Clash Party** | 桌面端 GUI 客户端 | Windows / macOS / Linux | Mihomo (Clash.Meta) | 持续活跃维护（原 Mihomo Party） | [官方来源](https://github.com/mihomo-party-org/clash-party) |
| <img src="/logos/clients/nekobox.png" alt="NekoBox" width="32" height="32" /> **NekoBox** | 跨平台 / Android GUI 客户端 | Android / Windows / Linux | sing-box | Android 版持续维护；桌面端分支迭代节奏存在差异 | [官方来源](https://github.com/MatsuriDayo/NekoBoxForAndroid) |

## 客户端使用边界与注意事项

### Clash Verge Rev（桌面端 GUI 客户端）

基于 Tauri 框架构建的轻量级跨平台桌面客户端，内置 Mihomo 内核，支持覆写脚本、TUN 虚拟网卡、流量统计与订阅定时更新。

- **适用场景**：Windows / macOS / Linux 桌面主力使用，追求低内存占用与现代界面。
- **使用提示**：开启 TUN 模式需安装系统服务（Service Mode）并授予管理员权限。

### Mihomo（代理核心程序）

原 Clash.Meta 项目演进而来的现代代理核心，完整支持 VLESS Reality、Hysteria2、TUIC、WireGuard、Fake-IP DNS 与策略组规则。

- **适用场景**：作为 Clash Verge Rev、FlClash、Clash Party、OpenClash 的底层引擎，或供服务器/命令行用户直接运行。
- **使用提示**：本身无图形界面，普通用户应通过 GUI 客户端调用，而非直接手写 YAML 启动。

### sing-box（通用代理核心程序）

新一代高性能通用代理平台，使用 JSON 配置格式，支持现代传输协议、多入站分流与全平台官方图形封装（SFI/SFA/SFM）。

- **适用场景**：需要统一跨端内核架构或使用边界云等明确支持 sing-box 订阅的用户。
- **使用提示**：大版本升级时配置字段可能发生破坏性变更，更新前需确认订阅模板兼容性。

### v2rayN（桌面端 GUI 客户端）

老牌且迭代活跃的多内核桌面客户端，支持按节点切换 Xray 或 sing-box 核心，具备自定义路由规则与批量延迟测速能力。

- **适用场景**：习惯经典列表式操作、同时使用传统 V2Ray/Xray 节点与机场订阅的 Windows 用户。
- **使用提示**：新手面对多内核与分流规则选项容易误改配置，建议先用默认绕过大陆规则。

### v2rayNG（移动端 GUI 客户端）

Android 平台装机量最广泛的开源代理客户端，体积小、耗电低，支持扫码导入、订阅分组与分应用代理。

- **适用场景**：Android 手机需要轻量化、稳定后台保活且不依赖复杂 YAML 策略组的用户。
- **使用提示**：不直接解析 Clash YAML 订阅，需在机场面板复制通用 Base64/V2Ray 订阅链接。

### Shadowrocket（移动端商业 GUI 客户端）

俗称“小火箭”的 iOS 经典代理工具，支持几乎全部主流协议与机场一键订阅导入，内置规则分流与场景自动化。

- **适用场景**：iPhone / iPad 新手与进阶用户，购买一次即可长期满足日常代理与流媒体分流需求。
- **使用提示**：需使用非中国大陆区 Apple ID 在 App Store 购买，切勿使用来源不明的共享账号登录 iCloud。

### Stash（Apple 生态商业 GUI 客户端）

面向苹果全生态设计的规则代理客户端，原生兼容 Clash/Mihomo 配置文件、覆写机制与 Apple TV 网关分流。

- **适用场景**：同时拥有 iPhone、Mac 与 Apple TV，且希望复用同一套 Clash 策略组配置的用户。
- **使用提示**：iOS 与 macOS 版本通常分别计费，部分高级覆写语法与最新版 Mihomo 存在细微差异。

### Surge（专业网络调试与代理工具）

集代理分流、MITM 抓包、网关模式（Ponte）与脚本自动化于一体的专业级苹果网络工具。

- **适用场景**：开发者、重度网络调试人员及需要稳定 Apple TV / Mac 局域网透明网关的高预算用户。
- **使用提示**：授权价格明显高于同类工具，且不原生兼容全部新型开源协议，购买前需核对机场是否提供 Surge 托管配置。

### OpenClash（OpenWrt 路由器插件）

运行于 OpenWrt 系统的透明代理插件，可为全屋电视、游戏机、手机与电脑提供无感分流。

- **适用场景**：希望在家庭软路由统一管理机场订阅、释放终端设备数限制的进阶玩家。
- **使用提示**：对路由器闪存与内存有一定要求，错误配置 DNS 或 Fake-IP 容易引发局域网断网，建议保留旁路由回退方案。

### FlClash（全平台 GUI 客户端）

采用 Flutter 编写的多端一致界面客户端，内嵌 Mihomo 内核，支持 WebDAV 配置同步与自适应响应式布局。

- **适用场景**：在 Android 手机与 Windows/Mac 电脑间频繁切换、希望保持统一操作体验的用户。
- **使用提示**：部分高级脚本覆写能力较桌面专用客户端简化，复杂策略调试仍以桌面工具为主。

### Clash Party（桌面端 GUI 客户端）

由原 Mihomo Party 品牌演进的桌面客户端，主打直观可视化覆写、子配置管理与更低上手门槛的 Mihomo 图形控制面板。

- **适用场景**：需要快速管理多条机场订阅、可视化调整 DNS 与规则集而不愿手写 YAML 的桌面用户。
- **使用提示**：基于 Electron 运行，内存占用略高于 Tauri 架构的 Clash Verge Rev。

### NekoBox（跨平台 / Android GUI 客户端）

基于 sing-box 内核的开源客户端，协议兼容性全面，支持自定义链式代理与灵活路由规则。

- **适用场景**：Android 端需要使用 Hysteria2 / TUIC / Reality 等新协议且偏好 sing-box 核心的用户。
- **使用提示**：桌面端与 Android 端由不同仓库与维护节奏推进，下载前需核对仓库最新 Release 状态。


## 客户端深度教程库

- [Clash客户端与机场订阅知识大全：从内核演进、YAML配置到全平台导入](/clients/clash-client-and-subscription-guide) — 打通订阅协议、内核架构与分流规则全链路，帮助新手与进阶用户建立清晰客户端认知。
- [Clash Verge Rev完整使用教程：Windows与macOS安装、订阅导入与TUN配置](/clients/clash-verge-rev-setup-guide) — 覆盖从零安装到日常稳定运行的完整桌面实操流程，附成功验证标准与回退方法。
- [iPhone Shadowrocket（小火箭）配置指南：订阅导入、分流模块与省电优化](/clients/shadowrocket-ios-configuration-guide) — 帮助iOS用户避开Apple ID共享风险，建立清晰、省电且稳定分流的小火箭配置。
- [v2rayN与v2rayNG双端配置教程：多内核切换、订阅分组与分应用代理](/clients/v2rayn-and-v2rayng-setup-guide) — 一套指南打通Windows与Android双端经典轻量客户端的安装与分流配置。
- [FlClash与Clash Party深度对比：新一代Mihomo图形客户端怎么选](/clients/flclash-and-clash-party-comparison) — 面向Mihomo生态用户，给出不同系统与使用习惯下的最优客户端选择建议。
- [sing-box与NekoBox使用指南：新一代JSON内核订阅兼容与多端配置](/clients/sing-box-and-nekobox-client-guide) — 理清sing-box生态的核心优势与版本演进坑点，助力平稳上手。
- [苹果生态进阶选择：Stash与Surge差异对比与Apple TV网关部署思路](/clients/stash-and-surge-apple-ecosystem-guide) — 帮苹果全家桶用户判断买断制Stash与高阶工具Surge的投入产出比。
- [OpenClash软路由透明代理部署指南：主路由与旁路由架构、DNS防环路与回退](/clients/openclash-soft-router-deployment) — 重点强调软路由部署的风险控制与一键回退路径，保障家庭网络高可用。
- [机场官方专属客户端 vs 开源第三方客户端：边界云、乌龟加速直登体验与权衡](/clients/official-client-vs-third-party-clients) — 帮新手判断何时直接用官方客户端省心，何时迁移到Mihomo/sing-box掌握主动权。
