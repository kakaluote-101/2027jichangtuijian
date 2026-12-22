export interface KeywordEntry {
  keyword: string;
  intent: string;
  secondaryKeywords: string[];
  longTailQuestions: string[];
  targetUrl: string;
  parentSection: string;
  internalLinks: string[];
  diffFromHistory: string;
  source: string;
  updatedAt: string;
}

export const KEYWORD_MAP: KeywordEntry[] = [
  {
    keyword: '2027机场推荐',
    intent: '核心品牌与年度总入口（商业+导购）',
    secondaryKeywords: ['2027机场', '年度机场推荐', '高速稳定机场推荐'],
    longTailQuestions: ['2027年有哪些值得参考的机场推荐？', '2027机场推荐怎么看套餐与线路？'],
    targetUrl: '/',
    parentSection: '首页',
    internalLinks: ['/ranking/', '/plans/', '/yearbook/', '/guides/how-to-choose-airport-2027'],
    diffFromHistory: '曜红纪元年度珍藏刊结构，聚焦2026年底基线与2027选购前瞻，8家全新独立资料。',
    source: '11.txt + 站长项目指令',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '2026机场推荐',
    intent: '2026年度资料回顾与基线检索',
    secondaryKeywords: ['2026年底机场价格', '2026机场回顾'],
    longTailQuestions: ['2026年底主流机场套餐价格水平如何？'],
    targetUrl: '/2026/',
    parentSection: '年度专题',
    internalLinks: ['/yearbook/', '/guides/2026-price-survey-2027-trends', '/ranking/'],
    diffFromHistory: '严格基于可证实的2026年底原始套餐基线建档，不提前虚构2027全年结果。',
    source: '11.txt 首次基线',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '机场排行榜',
    intent: '完整榜单浏览与编辑排序对比',
    secondaryKeywords: ['2027机场排行榜', '机场推荐排行', '8家机场排名'],
    longTailQuestions: ['8家机场按编辑推荐顺序怎么排？', '排行榜里的套餐门槛是多少？'],
    targetUrl: '/ranking/',
    parentSection: '排行榜',
    internalLinks: ['/brands/', '/plans/', '/compare/', '/guides/eight-airports-comparison'],
    diffFromHistory: '明确区分编辑推荐顺序与价格口径，不虚构测速分数或商业星级。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '翻墙机场推荐',
    intent: '翻墙场景导购与入门选型',
    secondaryKeywords: ['科学上网机场推荐', '海外办公翻墙机场'],
    longTailQuestions: ['日常查资料和海外办公怎么选翻墙机场？'],
    targetUrl: '/fanqiang/',
    parentSection: '场景专题',
    internalLinks: ['/ranking/', '/guides/beginner-first-airport-checklist', '/clients/'],
    diffFromHistory: '围绕合规与技术选型口径展开，聚焦预算、设备与线路边界。',
    source: '11.txt + 编辑框架',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '梯子推荐',
    intent: '大众口语化梯子选购与入门入口',
    secondaryKeywords: ['2027梯子推荐', '稳定梯子', '手机梯子推荐'],
    longTailQuestions: ['新手第一次用梯子怎么避免踩坑？'],
    targetUrl: '/tizi/',
    parentSection: '场景专题',
    internalLinks: ['/vpn-vs-airport/', '/clients/', '/guides/beginner-first-airport-checklist'],
    diffFromHistory: '直接衔接官方客户端与主流开源软件，帮助口语搜索用户理解机场订阅。',
    source: '11.txt + 客户端台账',
    updatedAt: '2026-12-20'
  },
  {
    keyword: 'Clash机场推荐',
    intent: 'Clash / Mihomo 订阅兼容机场选购',
    secondaryKeywords: ['Mihomo机场', 'Clash订阅导入'],
    longTailQuestions: ['哪些机场支持Clash Verge Rev或Mihomo内核？'],
    targetUrl: '/clash/',
    parentSection: '客户端生态专题',
    internalLinks: ['/clients/', '/clients/clash-client-and-subscription-guide', '/brands/yunjing'],
    diffFromHistory: '明确区分Clash原版、Mihomo内核与sing-box兼容现状。',
    source: '11.txt + 开源仓库核验',
    updatedAt: '2026-12-20'
  },
  {
    keyword: 'VPN与机场区别',
    intent: '概念辨析与方案对比',
    secondaryKeywords: ['梯子和VPN哪个好', '代理和VPN区别'],
    longTailQuestions: ['机场订阅和传统商业VPN有什么本质区别？'],
    targetUrl: '/vpn-vs-airport/',
    parentSection: '决策专题',
    internalLinks: ['/guides/airport-tizi-vpn-proxy-difference', '/technology/rule-based-routing-and-geosite-geoip'],
    diffFromHistory: '从协议栈、分流粒度、计费单位与隐私边界四个客观维度展开。',
    source: '网络技术规范',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '机场套餐对比',
    intent: '全量套餐价格与流量筛选对比',
    secondaryKeywords: ['机场套餐价格', '每GB费用', '28档机场套餐'],
    longTailQuestions: ['28档机场套餐里哪款每GB成本最低？'],
    targetUrl: '/plans/',
    parentSection: '套餐价格库',
    internalLinks: ['/yearbook/', '/tools/', '/compare/'],
    diffFromHistory: '严格按月付→季付→年付→多年付→一次性→周期待确认分层，绝不混写。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '机场优惠码',
    intent: '最新可用优惠码查询与复制',
    secondaryKeywords: ['乌龟加速优惠码', '边界云优惠码BJAPP'],
    longTailQuestions: ['目前有哪些真实有效的机场折扣码？'],
    targetUrl: '/coupons/',
    parentSection: '优惠活动',
    internalLinks: ['/guides/airport-coupons-and-discount-guide', '/brands/wugui', '/brands/bianjie'],
    diffFromHistory: '仅收录11.txt核验的真实优惠码，明确截止时间与使用限制，绝不把邀请码冒充优惠码。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '便宜机场',
    intent: '低预算入门筛选',
    secondaryKeywords: ['性价比机场', '20元以内机场'],
    longTailQuestions: ['预算20元以内有哪些可选机场套餐？'],
    targetUrl: '/topics/cheap-airports',
    parentSection: '八大选购专题',
    internalLinks: ['/guides/budget-under-20-yuan-airports', '/plans/', '/brands/kunpeng', '/brands/baoyun'],
    diffFromHistory: '区分低价月付、周期待确认档与低价年付，避免单看折合月价误导。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '稳定机场',
    intent: '高稳定性与线路保障筛选',
    secondaryKeywords: ['晚高峰稳定机场', '三网优化机场'],
    longTailQuestions: ['怎么从线路和售后条款判断机场是否稳定？'],
    targetUrl: '/topics/stable-airports',
    parentSection: '八大选购专题',
    internalLinks: ['/technology/stability-peak-hours-latency-packet-loss', '/brands/wugui', '/brands/dengta'],
    diffFromHistory: '结合线路架构与公开售后规则分析，不虚构99.9%在线率。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '高速机场',
    intent: '高带宽与不限速筛选',
    secondaryKeywords: ['不限速机场', '千兆机场'],
    longTailQuestions: ['哪些机场标注了1000Mbps或不限速？'],
    targetUrl: '/topics/high-speed-airports',
    parentSection: '八大选购专题',
    internalLinks: ['/technology/bandwidth-units-mbps-vs-mbytes-gb-vs-gib', '/brands/yunjing', '/brands/shunyun'],
    diffFromHistory: '严格区分Mbps与MBps原始标注，讲清峰值带宽与实际吞吐关系。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  },
  {
    keyword: 'IEPL机场',
    intent: '专线架构筛选',
    secondaryKeywords: ['专线机场', '三线IEPL专线'],
    longTailQuestions: ['IEPL专线和普通中转机场有什么区别？'],
    targetUrl: '/topics/dedicated-line-airports',
    parentSection: '八大选购专题',
    internalLinks: ['/technology/iepl-iplc-bgp-direct-difference', '/brands/dengta', '/brands/yuntu'],
    diffFromHistory: '仅筛选原资料明确标注专线/IEPL的品牌，不把未标线路的品牌混入。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  },
  {
    keyword: '不限时机场',
    intent: '一次性流量包筛选',
    secondaryKeywords: ['按量付费机场', '不限时流量包'],
    longTailQuestions: ['一次性不限时流量包有哪些选择？'],
    targetUrl: '/topics/no-expiry-airports',
    parentSection: '八大选购专题',
    internalLinks: ['/guides/one-time-no-expiry-traffic-packs', '/brands/yunjing', '/brands/shunyun'],
    diffFromHistory: '不将一次性流量包折算为月付，直接按总价与每GB成本横向展示。',
    source: '11.txt',
    updatedAt: '2026-12-20'
  }
];
