export type ClientCategory = 'gui' | 'core' | 'router';

export interface ClientRecord {
  id: string;
  name: string;
  category: ClientCategory;
  categoryLabel: string;
  platforms: string[];
  coreEngine: string;
  license: string;
  maintenanceStatus: string;
  officialUrl: string;
  logoPath: string;
  logoSource: string;
  summary: string;
  bestFor: string;
  caveats: string;
  verifiedAt: string;
}

export const CLIENTS: ClientRecord[] = [
  {
    id: 'clash-verge-rev',
    name: 'Clash Verge Rev',
    category: 'gui',
    categoryLabel: '桌面端 GUI 客户端',
    platforms: ['Windows', 'macOS', 'Linux'],
    coreEngine: 'Mihomo (Clash.Meta)',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://github.com/clash-verge-rev/clash-verge-rev',
    logoPath: '/logos/clients/clash-verge-rev.png',
    logoSource: 'GitHub 官方仓库 clash-verge-rev/clash-verge-rev 官方图标',
    summary:
      '基于 Tauri 框架构建的轻量级跨平台桌面客户端，内置 Mihomo 内核，支持覆写脚本、TUN 虚拟网卡、流量统计与订阅定时更新。',
    bestFor: 'Windows / macOS / Linux 桌面主力使用，追求低内存占用与现代界面。',
    caveats: '开启 TUN 模式需安装系统服务（Service Mode）并授予管理员权限。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'mihomo',
    name: 'Mihomo',
    category: 'core',
    categoryLabel: '代理核心程序',
    platforms: ['Windows', 'macOS', 'Linux', 'Android', 'OpenWrt'],
    coreEngine: 'Mihomo 原生内核',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://github.com/MetaCubeX/mihomo',
    logoPath: '/logos/clients/mihomo.png',
    logoSource: 'GitHub 官方组织 MetaCubeX 公开图标',
    summary:
      '原 Clash.Meta 项目演进而来的现代代理核心，完整支持 VLESS Reality、Hysteria2、TUIC、WireGuard、Fake-IP DNS 与策略组规则。',
    bestFor: '作为 Clash Verge Rev、FlClash、Clash Party、OpenClash 的底层引擎，或供服务器/命令行用户直接运行。',
    caveats: '本身无图形界面，普通用户应通过 GUI 客户端调用，而非直接手写 YAML 启动。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'sing-box',
    name: 'sing-box',
    category: 'core',
    categoryLabel: '通用代理核心程序',
    platforms: ['Windows', 'macOS', 'Linux', 'iOS', 'Android', 'OpenWrt'],
    coreEngine: 'sing-box 原生内核',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://sing-box.sagernet.org/',
    logoPath: '/logos/clients/sing-box.svg',
    logoSource: 'sing-box 官方文档站 icon.svg',
    summary:
      '新一代高性能通用代理平台，使用 JSON 配置格式，支持现代传输协议、多入站分流与全平台官方图形封装（SFI/SFA/SFM）。',
    bestFor: '需要统一跨端内核架构或使用边界云等明确支持 sing-box 订阅的用户。',
    caveats: '大版本升级时配置字段可能发生破坏性变更，更新前需确认订阅模板兼容性。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'v2rayn',
    name: 'v2rayN',
    category: 'gui',
    categoryLabel: '桌面端 GUI 客户端',
    platforms: ['Windows', 'Linux', 'macOS'],
    coreEngine: 'Xray-core / sing-box / Mihomo（多核切换）',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://github.com/2dust/v2rayN',
    logoPath: '/logos/clients/v2rayn.png',
    logoSource: 'GitHub 官方作者 2dust 公开标识',
    summary:
      '老牌且迭代活跃的多内核桌面客户端，支持按节点切换 Xray 或 sing-box 核心，具备自定义路由规则与批量延迟测速能力。',
    bestFor: '习惯经典列表式操作、同时使用传统 V2Ray/Xray 节点与机场订阅的 Windows 用户。',
    caveats: '新手面对多内核与分流规则选项容易误改配置，建议先用默认绕过大陆规则。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'v2rayng',
    name: 'v2rayNG',
    category: 'gui',
    categoryLabel: '移动端 GUI 客户端',
    platforms: ['Android'],
    coreEngine: 'Xray-core / HevSocks5Tunnel',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://github.com/2dust/v2rayNG',
    logoPath: '/logos/clients/v2rayng.png',
    logoSource: 'GitHub 官方仓库 2dust/v2rayNG 官方图标',
    summary:
      'Android 平台装机量最广泛的开源代理客户端，体积小、耗电低，支持扫码导入、订阅分组与分应用代理。',
    bestFor: 'Android 手机需要轻量化、稳定后台保活且不依赖复杂 YAML 策略组的用户。',
    caveats: '不直接解析 Clash YAML 订阅，需在机场面板复制通用 Base64/V2Ray 订阅链接。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'shadowrocket',
    name: 'Shadowrocket',
    category: 'gui',
    categoryLabel: '移动端商业 GUI 客户端',
    platforms: ['iOS', 'iPadOS', 'macOS (Apple Silicon)'],
    coreEngine: '内置独立多协议引擎',
    license: '商业付费软件（App Store 一次性买断）',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://apps.apple.com/app/shadowrocket/id932747118',
    logoPath: '/logos/clients/shadowrocket.svg',
    logoSource: 'App Store 直链受限，保留本地原创识别图形',
    summary:
      '俗称“小火箭”的 iOS 经典代理工具，支持几乎全部主流协议与机场一键订阅导入，内置规则分流与场景自动化。',
    bestFor: 'iPhone / iPad 新手与进阶用户，购买一次即可长期满足日常代理与流媒体分流需求。',
    caveats: '需使用非中国大陆区 Apple ID 在 App Store 购买，切勿使用来源不明的共享账号登录 iCloud。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'stash',
    name: 'Stash',
    category: 'gui',
    categoryLabel: 'Apple 生态商业 GUI 客户端',
    platforms: ['iOS', 'iPadOS', 'macOS', 'tvOS'],
    coreEngine: 'Clash 规则兼容引擎',
    license: '商业付费软件（App Store 买断）',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://stash.wiki/',
    logoPath: '/logos/clients/stash.png',
    logoSource: 'Apple App Store 官方应用图标（id1596063349）',
    summary:
      '面向苹果全生态设计的规则代理客户端，原生兼容 Clash/Mihomo 配置文件、覆写机制与 Apple TV 网关分流。',
    bestFor: '同时拥有 iPhone、Mac 与 Apple TV，且希望复用同一套 Clash 策略组配置的用户。',
    caveats: 'iOS 与 macOS 版本通常分别计费，部分高级覆写语法与最新版 Mihomo 存在细微差异。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'surge',
    name: 'Surge',
    category: 'gui',
    categoryLabel: '专业网络调试与代理工具',
    platforms: ['iOS', 'iPadOS', 'macOS', 'tvOS'],
    coreEngine: 'Surge 原生高性能网络栈',
    license: '商业付费软件（高阶授权 + 升级订阅）',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://nssurge.com/',
    logoPath: '/logos/clients/surge.png',
    logoSource: 'Apple App Store 官方应用图标（id1442620678）',
    summary:
      '集代理分流、MITM 抓包、网关模式（Ponte）与脚本自动化于一体的专业级苹果网络工具。',
    bestFor: '开发者、重度网络调试人员及需要稳定 Apple TV / Mac 局域网透明网关的高预算用户。',
    caveats: '授权价格明显高于同类工具，且不原生兼容全部新型开源协议，购买前需核对机场是否提供 Surge 托管配置。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'openclash',
    name: 'OpenClash',
    category: 'router',
    categoryLabel: 'OpenWrt 路由器插件',
    platforms: ['OpenWrt / ImmortalWrt 软路由与硬路由'],
    coreEngine: 'Mihomo (Clash.Meta)',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://github.com/vernesong/OpenClash',
    logoPath: '/logos/clients/openclash.svg',
    logoSource: '官方仓库图标直链受限，保留本地原创识别图形',
    summary:
      '运行于 OpenWrt 系统的透明代理插件，可为全屋电视、游戏机、手机与电脑提供无感分流。',
    bestFor: '希望在家庭软路由统一管理机场订阅、释放终端设备数限制的进阶玩家。',
    caveats: '对路由器闪存与内存有一定要求，错误配置 DNS 或 Fake-IP 容易引发局域网断网，建议保留旁路由回退方案。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'flclash',
    name: 'FlClash',
    category: 'gui',
    categoryLabel: '全平台 GUI 客户端',
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    coreEngine: 'Mihomo (Clash.Meta)',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护',
    officialUrl: 'https://github.com/chen08209/FlClash',
    logoPath: '/logos/clients/flclash.png',
    logoSource: 'GitHub 官方仓库 chen08209/FlClash 官方图标',
    summary:
      '采用 Flutter 编写的多端一致界面客户端，内嵌 Mihomo 内核，支持 WebDAV 配置同步与自适应响应式布局。',
    bestFor: '在 Android 手机与 Windows/Mac 电脑间频繁切换、希望保持统一操作体验的用户。',
    caveats: '部分高级脚本覆写能力较桌面专用客户端简化，复杂策略调试仍以桌面工具为主。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'clash-party',
    name: 'Clash Party',
    category: 'gui',
    categoryLabel: '桌面端 GUI 客户端',
    platforms: ['Windows', 'macOS', 'Linux'],
    coreEngine: 'Mihomo (Clash.Meta)',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: '持续活跃维护（原 Mihomo Party）',
    officialUrl: 'https://github.com/mihomo-party-org/clash-party',
    logoPath: '/logos/clients/clash-party.png',
    logoSource: 'GitHub 官方仓库 mihomo-party-org/clash-party 官方图标',
    summary:
      '由原 Mihomo Party 品牌演进的桌面客户端，主打直观可视化覆写、子配置管理与更低上手门槛的 Mihomo 图形控制面板。',
    bestFor: '需要快速管理多条机场订阅、可视化调整 DNS 与规则集而不愿手写 YAML 的桌面用户。',
    caveats: '基于 Electron 运行，内存占用略高于 Tauri 架构的 Clash Verge Rev。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'nekobox',
    name: 'NekoBox',
    category: 'gui',
    categoryLabel: '跨平台 / Android GUI 客户端',
    platforms: ['Android', 'Windows', 'Linux'],
    coreEngine: 'sing-box',
    license: 'GPL-3.0 开源免费',
    maintenanceStatus: 'Android 版持续维护；桌面端分支迭代节奏存在差异',
    officialUrl: 'https://github.com/MatsuriDayo/NekoBoxForAndroid',
    logoPath: '/logos/clients/nekobox.png',
    logoSource: 'GitHub 官方仓库 MatsuriDayo/NekoBoxForAndroid 官方图标',
    summary:
      '基于 sing-box 内核的开源客户端，协议兼容性全面，支持自定义链式代理与灵活路由规则。',
    bestFor: 'Android 端需要使用 Hysteria2 / TUIC / Reality 等新协议且偏好 sing-box 核心的用户。',
    caveats: '桌面端与 Android 端由不同仓库与维护节奏推进，下载前需核对仓库最新 Release 状态。',
    verifiedAt: '2026-12-20'
  }
];
