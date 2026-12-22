export interface BrandRecord {
  id: string;
  rank: number;
  name: string;
  slug: string;
  logoPath: string;
  tagline: string;
  summary: string;
  foundedAt: string | null;
  lineType: string | null;
  deviceLimit: string | null;
  speedLimit: string | null;
  trafficMultiplier: string | null;
  aiSupport: string | null;
  streamingSupport: string | null;
  clientSupport: string | null;
  officialClientUrl: string | null;
  refundPolicy: string | null;
  restrictions: string[];
  community: {
    telegramGroup?: string;
    telegramSupport?: string;
  } | null;
  highlights: string[];
  suitableFor: string[];
  limitations: string[];
  /** 区分品牌整体公布权益与单个套餐适用范围的提示 */
  scopeClarification: string;
  sourceNote: string;
  verifiedAt: string;
  planCount: number;
  profilePath: string;
}

export const BRANDS: BrandRecord[] = [
  {
    id: 'wugui',
    rank: 1,
    name: '乌龟加速',
    slug: 'wugui',
    logoPath: '/logos/brands/wugui.svg',
    tagline: '三网双程优化中转 + 多地动态家宽，覆盖 200G–800G 月付梯度',
    summary:
      '乌龟加速主打电信 CTG、移动 CMIN2、联通 9929/10099 三网双程优化中转与多地动态家宽，覆盖 200G 至 800G 月付档及 3500GB 企业商务版，并提供专属多端客户端与 8.8 折优惠码。',
    foundedAt: null,
    lineType: '三网双程各自优化中转 + 多地动态家宽（电信CTG + 移动CMIN2 + 联通9929/10099）',
    deviceLimit: null,
    speedLimit: null,
    trafficMultiplier: null,
    aiSupport: '品牌资料标注全节点支持主流 AI',
    streamingSupport: '多地动态家宽满足流媒体访问需求',
    clientSupport: '专属多端客户端（Windows、安卓、iOS、软路由等）',
    officialClientUrl: null,
    refundPolicy: null,
    restrictions: [],
    community: null,
    highlights: [
      '明确列出三网双程优化线路架构（CTG / CMIN2 / 9929 / 10099）与动态家宽',
      '月付覆盖 200G / 500G / 800G 中大流量，兼顾 3500GB 企业商务版',
      '提供 8.8 折优惠码“乌龟加速全新升级2027”（每账号最多 3 次，截止 2027-03-10 23:59）',
      '提供专属多端客户端，覆盖 Windows、安卓、iOS 与软路由'
    ],
    suitableFor: [
      '看重三网双程优化路由与动态家宽架构的日常及流媒体/AI 用户',
      '月流量需求在 200GB–800GB 之间的中重度办公与影音用户',
      '希望直接使用官方客户端或部署在软路由环境的家庭/团队用户'
    ],
    limitations: [
      '资料未列明同时在线设备上限、节点倍率与退款政策',
      '企业商务版（¥378.00/3500GB）仅标注“周期性”，具体周期月数需在官网结账页确认',
      '优惠码未注明活动时区与适用套餐排除项，折后价以官网结账页实际抵扣为准'
    ],
    scopeClarification:
      '三网优化与动态家宽为品牌整体架构说明；企业商务版周期长度、设备上限与退款条款以官网下单页为准。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 4,
    profilePath: '/brands/wugui'
  },
  {
    id: 'yunjing',
    rank: 2,
    name: '云镜',
    slug: 'yunjing',
    logoPath: '/logos/brands/yunjing.svg',
    tagline: '月付与不限时兼备，兼容 Mihomo 内核与远程技术支持',
    summary:
      '云镜提供 Core、Prime、Ultra 三档月付套餐与 Air 不限时流量包，标注最高 1000 Mbps 连接速率、5 台设备同时在线及购买后退款服务，适合注重档位梯度清晰与 Mihomo 内核兼容的个人用户。',
    foundedAt: null,
    lineType: '高速节点组（具体中转/专线协议以官网实际节点列表为准）',
    deviceLimit: '品牌权益标注 5 台设备同时在线（各档适用范围以官网为准）',
    speedLimit: '品牌权益标注最高 1000 Mbps 连接速率（各档适用范围以官网为准）',
    trafficMultiplier: null,
    aiSupport: '品牌资料标注支持主流 AI 服务',
    streamingSupport: '品牌资料标注支持主流流媒体',
    clientSupport: '兼容 mihomo 内核后端',
    officialClientUrl: null,
    refundPolicy: '提供购买后退款服务（具体时限、流量上限等限制条件以官网条款为准）',
    restrictions: [],
    community: null,
    highlights: [
      '月付 18–49 元三档梯度清晰，另设 59 元 180GB 不限时 Air 档',
      'Core 与 Prime 标称每 GB 为 ¥0.180，Ultra 标称每 GB 约 ¥0.163，Air 标称每 GB 约 ¥0.328',
      '兼容 mihomo 内核后端，提供远程技术支持与购买后退款服务'
    ],
    suitableFor: [
      '日常使用 100GB–300GB 月流量且希望按月灵活续费的用户',
      '偏好 Clash Verge Rev、FlClash 等 Mihomo 内核客户端的用户',
      '需要低门槛不限时备用包（Air 59元/180GB）的轻度或双线用户'
    ],
    limitations: [
      '品牌权益区标注的“每月 300 GiB、5 台设备、最高 1000 Mbps 及购买后退款服务”未逐档列明限制条件，不能直接视为全档无差别保证',
      '套餐档位写作 GB 而权益区写作 GiB，两者存在 1.0737 倍进制差异，且未标明节点倍率细则'
    ],
    scopeClarification:
      '5 台设备、最高 1000 Mbps 与购买后退款服务为品牌资料公布的权益项，具体是否适用于全部档位及退款限制条件以下单页说明为准。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 4,
    profilePath: '/brands/yunjing'
  },
  {
    id: 'bianjie',
    rank: 3,
    name: '边界云',
    slug: 'bianjie',
    logoPath: '/logos/brands/bianjie.svg',
    tagline: '官方客户端直登 + 季付大流量与年付轻量组合',
    summary:
      '边界云于 2026 年 5 月开业，提供年付云帆（100G/月）及季付星河（500G/月）、星穹（1000G/月）三档方案，支持官网客户端直接登录并兼容 Clash Meta、v2rayN、sing-box 订阅，附 95 折优惠码 BJAPP。',
    foundedAt: '2026年5月',
    lineType: null,
    deviceLimit: null,
    speedLimit: null,
    trafficMultiplier: null,
    aiSupport: null,
    streamingSupport: null,
    clientSupport: 'Win/Mac/安卓官方客户端账号直接登录，亦支持 Clash Meta / v2rayN / sing-box 订阅',
    officialClientUrl: 'https://dl.bianjiecloud.com',
    refundPolicy: null,
    restrictions: [],
    community: {
      telegramGroup: '@bianjieyun_chat',
      telegramSupport: '@bianjieyun'
    },
    highlights: [
      '公开开业时间（2026年5月）与 Telegram 交流群/客服渠道',
      '提供 Win/Mac/安卓官方客户端直登，同时保留通用内核订阅兼容',
      '云帆年付 189 元（折合 ¥15.75/月，每月 100G），星河/星穹季付单月高达 500G–1000G',
      '提供 95 折优惠码 BJAPP（减 5%）'
    ],
    suitableFor: [
      '希望减少配置步骤、直接用官方客户端登录的新手与办公用户',
      '月均 500GB–1000GB 大流量且接受季付结算的重度用户',
      '预算约 189 元/年、需要稳定月度 100GB 基础流量的长周期用户'
    ],
    limitations: [
      '不提供单月付入口，最低起购周期为季付（星河/星穹）或年付（云帆）',
      '资料未列明具体中转/专线线路、设备并发上限、AI/流媒体范围及退款政策'
    ],
    scopeClarification: '优惠码 BJAPP 适用范围与退款政策未在资料中细化，下单前请以官网结算页说明为准。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 3,
    profilePath: '/brands/bianjie'
  },
  {
    id: 'kunpeng',
    rank: 4,
    name: '鲲鹏加速',
    slug: 'kunpeng',
    logoPath: '/logos/brands/kunpeng.svg',
    tagline: '5.9元起五档细颗粒度阶梯，8台设备并发与多国原生节点',
    summary:
      '鲲鹏加速设置了从 5.9 元/40G 到 22 元/199G 共五档细分方案，标注支持 8 台设备并发在线、ChatGPT 与主流海外流媒体及晚高峰备用节点，售出概不退换且严禁共享与 P2P。',
    foundedAt: null,
    lineType: '全球多国原生节点与冷门地区线路 + 晚高峰专属备用节点加速保障',
    deviceLimit: '品牌权益标注允许 8 台设备并发在线',
    speedLimit: null,
    trafficMultiplier: null,
    aiSupport: '品牌资料标注支持 ChatGPT AI 工具',
    streamingSupport: '品牌资料标注支持主流海外流媒体',
    clientSupport: null,
    officialClientUrl: null,
    refundPolicy: '数字虚拟商品，售出后概不退换',
    restrictions: [
      '严禁以任何形式公开或分享订阅链接，一经发现立刻永久封号',
      '全站节点严禁进行 BT、磁力链等 P2P 下载，违者直接拉黑'
    ],
    community: null,
    highlights: [
      '五档细分梯度（5.9元/40G 至 22元/199G），入门金额极低',
      '支持 8 台设备并发在线，适合多终端个人用户',
      '覆盖多国原生节点与冷门地区，并提供晚高峰专属备用节点与 VIP 工单通道'
    ],
    suitableFor: [
      '预算敏感、希望在 6–22 元区间按实际流量精准选择的轻量至中度用户',
      '拥有手机、电脑、平板等多台设备并发需求（最多 8 台）的用户',
      '需要冷门地区或原生节点访问 ChatGPT 与海外流媒体的用户'
    ],
    limitations: [
      '5.9 元至 12 元前四档资料未明确付款周期（权益栏仅对 199GB 标明“每月”），不可默认当作月付',
      '售出后概不退换，且对账号共享与 P2P/BT 下载执行零容忍封禁政策'
    ],
    scopeClarification:
      '5.9 元/40G 等前四档付款周期未在资料中写明，8 台并发与 VIP 工单是否覆盖全部低价档请以官网说明为准。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 5,
    profilePath: '/brands/kunpeng'
  },
  {
    id: 'yuntu',
    rank: 5,
    name: '云图',
    slug: 'yuntu',
    logoPath: '/logos/brands/yuntu.svg',
    tagline: '金融级专线传输 + 全节点 1 倍率，支持三年长周期与限时流量包',
    summary:
      '云图提供岚图（20元/月）、梦图（40元/月）、星图（2673元/三年）及 78 元 100g 限时一次性流量包，强调金融级专线、全节点 1 倍率与 5 台设备同时在线。',
    foundedAt: null,
    lineType: '金融级专线传输 + 原生 IP 及冷门国家节点',
    deviceLimit: '品牌权益标注同时在线 5 台设备（分档适用范围以官网为准）',
    speedLimit: null,
    trafficMultiplier: '全节点 1 倍率（无高倍率扣费）',
    aiSupport: '品牌资料标注支持 ChatGPT 等主流服务',
    streamingSupport: '品牌资料标注支持 Netflix / TikTok 等主流媒体',
    clientSupport: null,
    officialClientUrl: null,
    refundPolicy: '虚拟商品，一经售出无退款服务',
    restrictions: [
      '严禁恶意公开、分享订阅链接，违者立即封禁账号',
      '禁止使用 BT、磁力链等 P2P 下载，违者立即封禁'
    ],
    community: null,
    highlights: [
      '明确标明全节点 1 倍率计费，避免高倍率节点造成流量虚耗',
      '品牌资料标注支持 ChatGPT、Netflix、TikTok 及冷门国家原生 IP',
      '提供月付、三年长约及 78 元 100g 不限时一次性流量包多种结算形态',
      '工单标注 24 小时内快速回复'
    ],
    suitableFor: [
      '在意节点倍率透明、不希望被 2x–5x 高倍率消耗流量的用户',
      '需要兼顾 ChatGPT、Netflix 与 TikTok 访问环境的个人用户',
      '希望拥有 100g 不限时备用流量包的轻度用户'
    ],
    limitations: [
      '岚图、梦图、星图三档未分别列明各自月度流量额度（权益区仅写明“每月流量：300G 流量”），不能直接视作三档均为 300G',
      '一经售出无退款服务，购买星图三年长约（¥2673）前务必先以月付试水'
    ],
    scopeClarification:
      '权益区所列 300G 流量与 5 台设备未逐档标明归属，岚图、梦图、星图具体规格以官网套餐详情为准。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 4,
    profilePath: '/brands/yuntu'
  },
  {
    id: 'dengta',
    rank: 6,
    name: '灯塔',
    slug: 'dengta',
    logoPath: '/logos/brands/dengta.svg',
    tagline: '三线 IEPL 专线 + 不限本人设备数，季付起购与 1TB 不限时',
    summary:
      '灯塔主打三线 IEPL 专线传输，提供 Lite、Pro（均为三个月起购，不可单月购买）及 1TB 不限时流量包（650元），标注不限制本人设备数、限速峰值 600MBps 与 400GB/30天重置规格。',
    foundedAt: null,
    lineType: '三线 IEPL 专线',
    deviceLimit: '不限制本人设备数',
    speedLimit: '原文标注限速峰值 600MBps（注意 MBps 与 Mbps 存在 8 倍单位疑点，以官网为准）',
    trafficMultiplier: null,
    aiSupport: null,
    streamingSupport: '品牌资料标注支持流媒体访问',
    clientSupport: null,
    officialClientUrl: null,
    refundPolicy: null,
    restrictions: ['限本人使用（不限制本人设备数，非允许跨人共享）'],
    community: null,
    highlights: [
      '明确采用三线 IEPL 专线，提供半年 / 年付优惠',
      '不限制本人设备数，适合个人多设备与家庭多终端场景',
      '提供 1TB 大容量不限时流量包（¥650，用完为止）'
    ],
    suitableFor: [
      '看重 IEPL 专线架构且拥有大量个人设备（手机/平板/电脑/电视/路由器）的用户',
      '接受季度起购或需要 1TB 超大不限时流量池的中重度用户'
    ],
    limitations: [
      'Lite 与 Pro 均为三个月起购，不可单月购买，且资料仅给出月均约价（约 ¥23.33/月、约 ¥39.99/月），未列季付实付总额',
      '原文标注“600MBps”存在大小写单位疑点（MB/s 与 Mbps 差 8 倍）；400GB/月归属档位及退款条款未明确'
    ],
    scopeClarification:
      'Lite 与 Pro 均不支持单月购买；600MBps 原始单位写法与 400GB/月分档归属请以下单页实示为准。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 3,
    profilePath: '/brands/dengta'
  },
  {
    id: 'shunyun',
    rank: 7,
    name: '瞬云',
    slug: 'shunyun',
    logoPath: '/logos/brands/shunyun.svg',
    tagline: '主流国家 ANYCAST 节点，不限速 + 2000G 超大不限时流量包',
    summary:
      '瞬云提供行者（18元/月）、縱橫（34元/月）、凌霄（66元/月）三档月付以及极具辨识度的 2000G 不限时一次性流量包（260元），标注不限速与主流国家 ANYCAST 节点。',
    foundedAt: null,
    lineType: '主流国家 ANYCAST 高速节点',
    deviceLimit: '僅限個人使用（未标明具体并发设备数上限）',
    speedLimit: '不限速',
    trafficMultiplier: null,
    aiSupport: null,
    streamingSupport: null,
    clientSupport: null,
    officialClientUrl: null,
    refundPolicy: '特殊商品不支持退换',
    restrictions: ['僅限個人使用'],
    community: null,
    highlights: [
      '2000G 不限时流量包仅 260 元一次性付清，折合标称每 GB 约 ¥0.130',
      '标注带宽不限速，覆盖主流国家 ANYCAST 高速节点',
      '月付从 18 元起，支持按月灵活选择'
    ],
    suitableFor: [
      '需要超大容量、低每 GB 单价不限时流量包作为长期主力或备用的个人用户',
      '对带宽峰值不设限有偏好、且仅限个人使用的用户'
    ],
    limitations: [
      '行者、縱橫、凌霄三档月付资料均缺少流量额度，无法直接比较三档的每 GB 成本',
      '未标明 AI/流媒体范围、节点倍率与具体客户端要求，且不支持退换'
    ],
    scopeClarification: '三档月付的具体流量上限与设备并发数请以瞬云官网套餐页为准。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 4,
    profilePath: '/brands/shunyun'
  },
  {
    id: 'baoyun',
    rank: 8,
    name: '宝云',
    slug: 'baoyun',
    logoPath: '/logos/brands/baoyun.svg',
    tagline: '28元/年极低年付入门，每月 100GB 轻量特惠',
    summary:
      '宝云主打年付 100G 轻量特惠（¥28.00/一年，每月 100GB 高速流量），支持 2 台设备同时在线与常规流媒体服务，适合预算极低或寻找低成本备用线路的轻量用户。',
    foundedAt: null,
    lineType: null,
    deviceLimit: '支持 2 台设备同时在线',
    speedLimit: null,
    trafficMultiplier: null,
    aiSupport: null,
    streamingSupport: '支持常规流媒体服务',
    clientSupport: null,
    officialClientUrl: null,
    refundPolicy: null,
    restrictions: ['同时在线设备限制为 2 台'],
    community: null,
    highlights: [
      '全年仅 ¥28.00（折合月均约 ¥2.33/月），提供每月 100GB 流量',
      '提供在线客服与售后技术支持，支持常规流媒体服务'
    ],
    suitableFor: [
      '预算严格控制在 30 元/年以内、设备不超过 2 台的轻度用户',
      '希望用极低成本准备第二条应急备用订阅的用户'
    ],
    limitations: [
      '官方注册入口采用纯 IP + 端口 HTTPS 地址（141.11.77.85:8888），证书与域名归属需访问前自行确认，本站暂不提供一键直跳',
      '仅支持 2 台设备同时在线，且未明确线路类型、AI 支持与退款政策'
    ],
    scopeClarification: '因入口采用 IP+端口直连，本站保留原始地址于档案页供核对并暂停直接外跳按钮。',
    sourceNote: '站长原始资料（11.txt）',
    verifiedAt: '2026-12-20',
    planCount: 1,
    profilePath: '/brands/baoyun'
  }
];

export const BRAND_MAP: Record<string, BrandRecord> = Object.fromEntries(
  BRANDS.map((b) => [b.id, b])
);
