import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../src/data/brands';
import { PLANS, BILLING_CYCLE_LABELS } from '../src/data/plans';
import { calculatePlanMetrics, formatYuan } from '../src/data/pricing';
import { COUPONS } from '../src/data/coupons';
import { CLIENTS } from '../src/data/clients';
import { AI_TOOLS } from '../src/data/ai-tools';
import { ARTICLES } from '../src/data/articles';
import { PRICE_HISTORY } from '../src/data/price-history';
import { SITE_VERIFICATION } from '../src/data/verification';

const DOCS = path.join(process.cwd(), 'docs');

function writeDoc(relPath: string, content: string) {
  const full = path.join(DOCS, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content.trimStart(), 'utf-8');
}

// 1. Home page & 404
writeDoc(
  'index.md',
  `---
layout: home
title: 2026–2027机场推荐排行榜
seoTitle: 2026–2027机场推荐排行榜：8家翻墙机场、稳定高速梯子与套餐对比
description: 2026–2027机场推荐与梯子选购指南，对比乌龟加速、云镜、边界云等8家机场的28档套餐，涵盖翻墙机场、Clash订阅、IEPL专线、便宜机场、不限时流量包、节点线路与优惠码。
updatedAt: 2026-12-20
---
`
);

writeDoc(
  '404.md',
  `---
layout: 404
title: 页面未找到（404）
description: 你访问的页面不存在或已迁移，请返回2027机场推荐首页或使用站内搜索。
noindex: true
---
`
);

// 2. /ranking/
const rankingRows = BRANDS.map((b) => {
  const bPlans = PLANS.filter((p) => p.brandId === b.id);
  const firstPlan = bPlans[0]?.priceDisplay || '—';
  return `| 0${b.rank} | [${b.name}](${b.profilePath}) | ${firstPlan}（共 ${b.planCount} 档） | ${b.lineType || '详见官网'} | ${b.deviceLimit || '详见官网'} | ${b.refundPolicy || '详见官网'} | <AffiliateLink brand-id="${b.id}" variant="text" label="前往官网" /> |`;
}).join('\n');

writeDoc(
  'ranking/index.md',
  `---
layout: wide
title: 2027机场排行榜 TOP 8：机场套餐价格、节点线路与性价比对比
seoTitle: 2027机场排行榜 TOP 8：机场套餐价格、节点线路与性价比对比
description: 完整呈现2027机场推荐收录的8家机场TOP 8榜单，横向核对乌龟加速、云镜、边界云等28档套餐入门价、节点线路、设备并发、优惠码与退款条款。
schemaType: ItemList
updatedAt: 2026-12-20
---

<RankingHub />

## 全部 8 家品牌完整对比表

> 推广关系说明：表中“前往官网”入口包含商业推广参数，通过该链接注册不增加你的购买费用；排序依据编辑整理呈现，不构成客观测速排名。宝云因入口采用纯 IP+端口地址，暂不提供直接外跳按钮，可点击“查看套餐详情”查阅完整说明。

| 序号 | 品牌档案 | 代表入门口径 | 线路资料 | 设备限制 | 退款政策 | 官网入口 |
| :-: | :- | :- | :- | :- | :- | :- |
${rankingRows}

## 不同需求选购建议

1. **注重三网路由优化与大流量月付**：优先核对 [乌龟加速](/brands/wugui)（电信 CTG + 移动 CMIN2 + 联通 9929/10099 + 动态家宽，200G–800G 月付并附 8.8 折优惠码）。
2. **希望按月低门槛试水或兼容 Mihomo**：优先查看 [云镜](/brands/yunjing)（Core ¥18/月 100GB，另设 ¥59/180GB 不限时 Air 档）。
3. **不想折腾配置、偏好官方客户端直登**：重点对比 [边界云](/brands/bianjie)（Win/Mac/安卓官方客户端 + BJAPP 9.5 折）与 [乌龟加速](/brands/wugui)。
4. **多设备本人使用或需要专线**：可重点核对 [灯塔](/brands/dengta)（三线 IEPL，不限本人设备，三个月起购）与 [鲲鹏加速](/brands/kunpeng)（允许 8 台设备并发）。

## 推荐依据与常见问题

- **排序依据**：本页 01–08 顺序为编辑推荐展示顺序，严格区分于价格排序或客观测速排名，详见 [编辑政策](/editorial-policy/)。
- **是否支持按条件二次过滤？** 支持。除上方快捷标签外，可前往 [28档套餐筛选器](/plans/)、 [品牌横向比较器](/compare/) 与 [每GB费用计算器](/tools/)。
- **相关深度文章**：[2027机场怎么选](/guides/how-to-choose-airport-2027) · [8家机场横向对比](/guides/eight-airports-comparison) · [前三名深度对比](/guides/yunjing-vs-wugui-vs-bianjie)
`
);

// 3. /brands/
const brandCardsMd = BRANDS.map(
  (b) => `## 0${b.rank}. [${b.name}](${b.profilePath})

- **一句话定位**：${b.tagline}
- **收录档位**：${b.planCount} 档原始套餐（[查看完整明细与深度档案](${b.profilePath})）
- **核心摘要**：${b.summary}
- **快捷入口**：<AffiliateLink brand-id="${b.id}" variant="outline" size="sm" />
`
).join('\n');

writeDoc(
  'brands/index.md',
  `---
layout: wide
title: 机场大全：8家机场品牌评测、套餐价格与官网入口
seoTitle: 机场大全：8家机场品牌评测、套餐价格与官网入口
description: 汇总乌龟加速、云镜、边界云、鲲鹏加速、云图、灯塔、瞬云、宝云共8家机场的独立档案，覆盖28个套餐、线路类型与官网入口。
schemaType: ItemList
updatedAt: 2026-12-20
---

# 机场大全：8家机场品牌评测与档案索引

本站首期数据库严格收录 8 家品牌、28 个原始套餐条目。每家品牌均建有独立深度档案，涵盖适合人群、全档位价格表、每 GB 成本、线路资料、退款政策、使用红线及买前核对项。

${brandCardsMd}

## 品牌数据维护与纠错

所有品牌资料均在统一数据源维护，价格变动将同步记录至 [年度价格年鉴](/yearbook/) 与 [更新日志](/changelog/)。如需反馈参数变更，请访问 [信息纠错](/corrections/)。
`
);

// 4. /plans/
writeDoc(
  'plans/index.md',
  `---
layout: wide
title: 机场套餐价格对比：8家机场28档月付、年付与不限时方案
seoTitle: 机场套餐价格对比：8家机场28档月付、年付与不限时方案
description: 覆盖8家机场全部28个套餐条目，按月付、季付、年付、多年付、一次性不限时与周期待确认分组，支持按预算上限和最低流量筛选。
updatedAt: 2026-12-20
---

# 机场套餐价格对比（8家机场28档全量筛选）

本页汇总收录的 8 家机场全部 28 个套餐条目。为避免“年付折合月价”误导真实支付门槛，列表严格按 **月付 → 季付 → 年付 → 多年付 → 一次性不限时 → 周期待确认** 分层呈现，未分档标明流量或实付总额的套餐不参与每 GB 单价计算。

<PlanFilterTool />

## 计费口径与延伸工具

- 需要考虑节点倍率（如 1.5x / 2x）与优惠码折扣时，请直接使用 [套餐流量与每GB费用计算器](/tools/)。
- 想查看 2026 年底基线汇总统计或下载无推广链接的公开 CSV 价格数据，请进入 [年度价格年鉴](/yearbook/)。
- 深入理解计费陷阱，推荐阅读 [流量倍率、重置周期与每GB成本详解](/guides/traffic-multiplier-reset-cost-per-gb)。
`
);

// 5. /compare/
writeDoc(
  'compare/index.md',
  `---
layout: wide
title: 机场品牌横向比较器：最多4家品牌同屏参数对照
seoTitle: 机场横向对比工具｜最多4家机场套餐、线路、设备数与退款政策同屏比较
description: 自主选择1至4家机场品牌，同屏对照全部套餐档位、线路架构、设备并发、流量倍率、优惠码与退款政策。
updatedAt: 2026-12-20
---

# 机场品牌横向比较器（最多 4 家同屏）

点击下方品牌标签自由组合 1 至 4 家机场进行同屏参数对比。所有数据实时读取统一数据库，原资料未写明的参数统一如实标注“原资料未明确”，绝不擅自补齐。

<BrandCompareTool />

## 延伸阅读

- [8家机场横向对比完整文字报告](/guides/eight-airports-comparison)
- [前三名深度对比：云镜 vs 乌龟加速 vs 边界云](/guides/yunjing-vs-wugui-vs-bianjie)
`
);

// 6. /coupons/
writeDoc(
  'coupons/index.md',
  `---
layout: wide
title: 2027机场优惠码：乌龟加速8.8折与边界云订阅优惠
seoTitle: 2027机场优惠码：乌龟加速8.8折与边界云订阅优惠
description: 整理2027年机场订阅优惠码、折扣比例、使用次数与截止时间，覆盖乌龟加速8.8折与边界云BJAPP 9.5折并明确区分注册邀请码。
updatedAt: 2026-12-20
---

# 2027机场优惠码：乌龟加速8.8折与边界云订阅优惠

本站严格区分**注册邀请码**（嵌入在推广链接中）与**结账优惠码**（在购物车页面手动填写减免金额）。以下仅展示在 11.txt 原始资料中明确核验的 ${COUPONS.length} 条真实优惠码：

<script setup>
import { COUPONS } from '@data/coupons';
</script>

<div class="ruby-grid-2" style="margin: 24px 0">
  <CouponCopyCard v-for="c in COUPONS" :key="c.id" :coupon="c" />
</div>

## 优惠码使用注意事项

1. **以官网结算页实扣为准**：原资料未标明具体时区或排除套餐时，结账前务必核对实付金额是否已触发折扣。
2. **区分首单折扣与续费原价**：多数优惠码仅适用于限定次数订单，长期预算应以原价为基准核算。
3. 完整折扣核算方法请阅读 [机场优惠码使用与折扣核算指南](/guides/airport-coupons-and-discount-guide)，或使用 [费用计算器](/tools/) 手动输入折扣系数（如 0.88、0.95）试算。
`
);

// 7. /yearbook/ + public CSV
const csvHeader = '品牌,套餐名称,周期分组,实付总额(元),月均约价(元),价格口径,标称流量,标称每GB成本(元),核验日期';
const csvLines = PLANS.map((p) => {
  const bName = BRANDS.find((b) => b.id === p.brandId)?.name || p.brandId;
  const m = calculatePlanMetrics(p);
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  return [
    esc(bName),
    esc(p.name),
    esc(BILLING_CYCLE_LABELS[p.cycle]),
    p.price ?? '',
    p.monthlyApproxPrice ?? '',
    esc(p.priceDisplay),
    esc(p.trafficRaw || '原资料未分档标注'),
    m.costPerGB ?? '',
    p.sourceDate
  ].join(',');
});
fs.mkdirSync(path.join(DOCS, 'public'), { recursive: true });
fs.writeFileSync(path.join(DOCS, 'public', 'yearbook-prices.csv'), '\uFEFF' + [csvHeader, ...csvLines].join('\n'), 'utf-8');

const monthlyPlans = PLANS.filter((p) => p.cycle === 'monthly');
const oneTimePlans = PLANS.filter((p) => p.cycle === 'one_time');
const historyRows = PRICE_HISTORY.map(
  (h) => `| ${h.date} | [${h.brandName}](/brands/${h.brandId}) | ${h.planName} | 首次基线建档 | ${h.currentValue} |`
).join('\n');

writeDoc(
  'yearbook/index.md',
  `---
layout: wide
title: 2026–2027机场价格年鉴：8家机场28档订阅套餐数据
seoTitle: 2026–2027机场价格年鉴：8家机场28档订阅套餐数据
description: 2026–2027机场价格年鉴，基于8家品牌28档套餐基线数据统计月付门槛、每GB成本、季年付预付门槛与一次性流量包价格，提供可视化图表与公开CSV下载。
updatedAt: 2026-12-20
---

# 2026–2027机场价格年鉴：8家机场28档订阅套餐数据

本年鉴是 2027机场推荐 独立维护的结构化价格档案。全部统计直接从 28 档收录套餐实时计算，首次建档日期为 **${SITE_VERIFICATION.baselineDate}**，真实呈现 2026 年底价格基线。

- **公开原始价格表下载（不含推广链接）**：[下载 yearbook-prices.csv](/yearbook-prices.csv)

## 2026年底价格基线可视化图表

<YearbookCharts />

## 一、2026年底基线核心指标

| 统计维度 | 基线观测值 | 口径说明 |
| :- | :- | :- |
| 收录品牌 / 套餐总数 | 8 家品牌 / 28 档套餐 | 全部源自站长原始核验资料（11.txt） |
| 明确月付套餐数量 | ${monthlyPlans.length} 档 | 覆盖云镜、乌龟加速、云图、瞬云 |
| 明确月付入门价区间 | ¥18.00 – ¥28.80 / 月 | 云镜 Core ¥18、瞬云行者 ¥18、云图岚图 ¥20、乌龟 Mini ¥28.8 |
| 明确 100GB 月付基准 | ¥18.00 / 月（¥0.18/GB） | 云镜 Core（100GB/月）；其余月付 100GB 级档位多为 200G 起步或未标流量 |
| 季付 / 年付起购门槛 | ¥28/年（宝云）至 ¥449/季（边界云星穹） | 灯塔 Lite/Pro 为三个月起购（约 ¥23.33–¥39.99/月） |
| 一次性不限时流量包 | ${oneTimePlans.length} 档（¥59 至 ¥650） | 标称单价覆盖 ¥0.13/GB（瞬云2000G）至 ¥0.78/GB（云图100g） |
| 明确提供退款服务品牌 | 1 家（云镜） | 鲲鹏、云图、瞬云明确无退款；其余 4 家原资料未明示 |
| 活跃核验优惠码 | 2 条 | 乌龟加速 8.8 折（至 2027-03-10 23:59）、边界云 BJAPP 9.5 折 |

## 二、一次性不限时流量包横向基线

| 品牌 | 套餐名称 | 一次性总额 | 标称总流量 | 标称每 GB 成本 | 退款政策 |
| :- | :- | :- | :- | :- | :- |
${oneTimePlans
  .map((p) => {
    const b = BRANDS.find((x) => x.id === p.brandId)!;
    const m = calculatePlanMetrics(p);
    return `| [${b.name}](${b.profilePath}) | ${p.name} | ${p.priceDisplay} | ${p.trafficRaw} | ${formatYuan(m.costPerGB)}/GB | ${b.refundPolicy || '未明确'} |`;
  })
  .join('\n')}

## 三、设备限制与退款条款完整度对照

| 品牌 | 设备限制标注 | 退款政策标注 | 资料完整度提示 |
| :- | :- | :- | :- |
${BRANDS.map(
  (b) => `| [${b.name}](${b.profilePath}) | ${b.deviceLimit || '未明确'} | ${b.refundPolicy || '未明确'} | ${b.limitations[0] || '常规条款见官网'} |`
).join('\n')}

## 四、价格变化与基线建档日志

| 记录日期 | 品牌 | 覆盖档位 | 变动类型 | 当前基线摘要 |
| :- | :- | :- | :- | :- |
${historyRows}

## 延伸阅读

- [2026年底套餐价格调查与2027选购趋势](/guides/2026-price-survey-2027-trends)
- [流量倍率、重置周期与每GB成本核算指南](/guides/traffic-multiplier-reset-cost-per-gb)
`
);

// 8. /tools/
writeDoc(
  'tools/index.md',
  `---
layout: wide
title: 机场选购实用工具箱：套餐筛选、品牌比较、费用计算与排障中心
seoTitle: 机场费用计算器与选购工具｜每GB成本核算、套餐筛选与品牌对比
description: 提供纯本地运行的每GB流量费用计算器、28档套餐条件筛选器、最多4品牌横向比较器与交互式网络故障排查中心。
updatedAt: 2026-12-20
---

# 机场选购实用工具箱

本站全部交互工具均在你的浏览器本地计算，不上传任何数据，不改变编辑推荐顺序。

## 1. 套餐流量与每 GB 费用计算器

严格区分原始应付总额、折扣系数、付款周期、折合月均成本、节点倍率与实际消耗流量；一次性不限时流量包不会错误折算成月付。

<CostCalculatorTool />

## 2. 快捷直达其他三项独立工具

- **[机场套餐条件筛选器](/plans/)**：按周期、品牌、预算上限与最低流量即时过滤 28 档套餐。
- **[最多 4 品牌横向比较器](/compare/)**：同屏对照价格、线路、设备并发、优惠码与退款条款。
- **[网络故障排查中心](/troubleshooting/)**：按报错现象逐步定位订阅 403、断网、晚高峰卡顿与终端代理异常。
`
);

// 9. /clients/
const clientTableRows = CLIENTS.map(
  (c) => `| <img src="${c.logoPath}" alt="${c.name}" width="32" height="32" /> **${c.name}** | ${c.categoryLabel} | ${c.platforms.join(' / ')} | ${c.coreEngine} | ${c.maintenanceStatus} | [官方来源](${c.officialUrl}) |`
).join('\n');

const clientArticlesList = ARTICLES.filter((a) => a.section === 'clients')
  .map((a) => `- [${a.title}](${a.path}) — ${a.summary}`)
  .join('\n');

writeDoc(
  'clients/index.md',
  `---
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
${clientTableRows}

## 客户端使用边界与注意事项

${CLIENTS.map((c) => `### ${c.name}（${c.categoryLabel}）\n\n${c.summary}\n\n- **适用场景**：${c.bestFor}\n- **使用提示**：${c.caveats}\n`).join('\n')}

## 客户端深度教程库

${clientArticlesList}
`
);

// 10. /ai/
const aiCardsMd = AI_TOOLS.map(
  (ai) => `### <img src="${ai.logoPath}" alt="${ai.name}" width="28" height="28" style="display:inline-block;vertical-align:middle;margin-right:8px" /> ${ai.name}（${ai.vendor}）

- **工具类别**：${ai.category}
- **地区要求**：${ai.regionRequirement}
- **网络敏感度**：${ai.networkSensitivity}
- **常见报错**：${ai.commonErrors.join('；')}
- **建议分流配置**：${ai.recommendedSetup}
- **客观边界**：${ai.notes}
`
).join('\n');

const aiArticlesList = ARTICLES.filter((a) => a.section === 'ai')
  .map((a) => `- [${a.title}](${a.path}) — ${a.summary}`)
  .join('\n');

writeDoc(
  'ai/index.md',
  `---
layout: wide
title: AI工具与流媒体使用环境中心（7款主流AI平台分流指南）
seoTitle: AI工具机场节点与分流指南｜ChatGPT、Claude、Gemini、Perplexity、Grok、Copilot、DeepSeek
description: 系统梳理7款主流AI工具的地区限制、风控敏感度、常见报错与客户端分流配置，客观说明流媒体解锁动态特征。
updatedAt: 2026-12-20
---

# AI工具与流媒体使用环境中心

不同 AI 平台对出口国家、IP 复用度与分流规则的敏感程度截然不同。本站不虚构任何机场“永久支持全部 AI 与流媒体”的承诺，而是提供可落地的分流配置与风控排查框架。

${aiCardsMd}

## AI 与流媒体深度专题文章

${aiArticlesList}
`
);

// 11. /troubleshooting/
const troubleArticles = ARTICLES.filter((a) => a.section === 'troubleshooting')
  .map((a) => `- [${a.title}](${a.path}) — ${a.summary}`)
  .join('\n');

writeDoc(
  'troubleshooting/index.md',
  `---
layout: wide
title: 网络故障排查中心：订阅403、连上断网、晚高峰慢与终端代理修复
seoTitle: 机场故障排查中心｜订阅更新失败、断网、晚高峰卡顿与命令行代理修复向导
description: 交互式网络故障排查向导与5篇深度排障手册，聚焦技术定位与快速恢复，正文不穿插无关商业推广。
updatedAt: 2026-12-20
---

# 网络故障排查中心

按你遇到的具体故障现象点击对应标签，即可按步骤定位本地系统、客户端规则或上游节点问题。本频道严格保持技术阅读纯粹性，不在排障步骤中强行插入商业推广。

<TroubleshootWizard />

## 深度排障手册（5篇）

${troubleArticles}
`
);

// 12. /faq/
writeDoc(
  'faq/index.md',
  `---
layout: wide
title: 高频FAQ中心：120条机场选购、计费、客户端与排障问答检索
seoTitle: 机场常见问题FAQ｜120条选购决策、套餐计费、品牌核验、客户端与排障问答
description: 收录120条独立分类FAQ，支持按8大类别筛选与关键词实时检索，每条问答均关联对应深度文章或品牌档案。
updatedAt: 2026-12-20
---

# 高频 FAQ 检索中心（120条）

涵盖选购决策、套餐计费、8 家品牌核验、线路协议、客户端订阅、AI 流媒体、故障排查与编辑安全规范八大分类，支持即时关键词过滤。

<FaqExplorer />
`
);

// 13. Channel index pages: /guides/, /technology/, /2026/, /fanqiang/, /tizi/, /clash/, /vpn-vs-airport/
const guideArticles = ARTICLES.filter((a) => a.section === 'guides');
writeDoc(
  'guides/index.md',
  `---
layout: wide
title: 机场选购指南与深度评测文章库（20篇核心支柱与对比长文）
seoTitle: 机场选购指南｜2027选型框架、价格调查、品牌对比与新手避坑文章库
description: 汇总核心支柱与选购对比共20篇原创深度长文，覆盖预算决策、周期取舍、不限时流量包、多设备限制与风险识别。
updatedAt: 2026-12-20
---

# 机场选购指南与深度评测文章库

本栏目汇集 A 组核心支柱与 B 组选购对比长文，所有价格与条款案例均与本站统一数据库严格一致。

${guideArticles.map((a) => `### [${a.title}](${a.path})\n\n- **分类**：${a.groupLabel} · **主关键词**：${a.primaryKeyword} · **核验日期**：${a.updatedAt}\n- **摘要**：${a.summary}\n`).join('\n')}
`
);

const techArticles = ARTICLES.filter((a) => a.section === 'technology');
writeDoc(
  'technology/index.md',
  `---
layout: wide
title: 网络技术专栏：IEPL专线、三网优化、代理协议、DNS与隐私原理
seoTitle: 机场网络技术专栏｜IEPL、三网优化、VLESS Reality、Fake-IP与TUN原理科普
description: 系统讲解跨境线路架构、主流代理协议、DNS分流、TUN虚拟网卡、带宽单位换算与TLS隐私边界共12篇技术长文。
updatedAt: 2026-12-20
---

# 网络技术专栏

帮助读者建立扎实的底层网络认知，看懂商家参数背后的真实物理链路与协议差异。

${techArticles.map((a) => `### [${a.title}](${a.path})\n\n- **分类**：${a.groupLabel} · **主关键词**：${a.primaryKeyword} · **核验日期**：${a.updatedAt}\n- **摘要**：${a.summary}\n`).join('\n')}
`
);

writeDoc(
  '2026/index.md',
  `---
title: 2026机场推荐回顾：8家主流机场价格与订阅套餐盘点
seoTitle: 2026机场推荐回顾：8家主流机场价格与订阅套餐盘点
description: 2026机场推荐回顾档案，基于2026年12月建档的8家机场28档套餐数据，系统盘点年底市场定价结构、客户端生态与优惠活动，为2027年选购建立基线。
category: 年度回顾
updatedAt: 2026-12-20
source: 站长原始资料（11.txt）
schemaType: Article
---

# 2026机场推荐回顾：8家主流机场价格与订阅套餐盘点

**核心结论**：2026 年底机场订阅市场呈现出清晰的分层结构——常规月付主力档集中在 ¥18–¥49 区间，不限时一次性流量包成为低频与备用用户的刚需配置，同时 Mihomo 与 sing-box 已经全面接管桌面与移动端开源客户端生态。

## 2026年底建档的真实观测事实

本页严格基于 2026 年 12 月 20 日首次建档的 8 家品牌、28 个套餐原始资料，不追溯无证据的过往涨跌幅，也不提前虚构 2027 全年结果：

1. **月付门槛清晰**：云镜 Core（¥18/100GB）、瞬云行者（¥18）、云图岚图（¥20）与乌龟加速 Mini（¥28.8/200G）构成了明确的月付试水层。
2. **季付/年付向大流量与极低年费两极分化**：边界云（2026 年 5 月开业）以云帆 ¥189/年（100G/月）和星河/星穹季付（500G–1000G/月）切入长周期市场；灯塔 Lite/Pro 明确采用三个月起购门槛；宝云则以 ¥28/年（100G/月，2 台设备）提供极低年费入口。
3. **一次性不限时方案覆盖四个容量梯度**：云图 100g（¥78）、云镜 Air 180GB（¥59）、灯塔 1TB（¥650）与瞬云 2000G（¥260）分别满足应急备用、轻度主力与超大流量池需求。
4. **客户端双轨并行**：边界云与乌龟加速提供官方专属客户端降低新手门槛，而云镜与边界云同时明确兼容 Mihomo / Clash Meta / v2rayN / sing-box 开源生态。

## 从 2026 基线走向 2027 选购前瞻

- 查看完整基线统计与公开 CSV：[2026–2027 年度价格年鉴](/yearbook/)
- 深入阅读价格调研长文：[2026年底套餐价格调查与2027选购趋势](/guides/2026-price-survey-2027-trends)
- 直接进入完整对比：[2027机场排行榜](/ranking/) 与 [28档套餐筛选](/plans/)
`
);

writeDoc(
  'fanqiang/index.md',
  `---
title: 2027翻墙机场推荐：科学上网梯子与机场订阅指南
seoTitle: 2027翻墙机场推荐：科学上网梯子与机场订阅指南
description: 面向海外办公、学术检索与跨境访问需求的2027翻墙机场推荐指南，梳理预算控制、线路架构、设备并发与客户端兼容关键选型条件。
category: 场景专题
updatedAt: 2026-12-20
source: 站长原始资料（11.txt）
schemaType: Article
---

# 2027翻墙机场推荐：科学上网梯子与机场订阅指南

**直接回答**：选择翻墙机场不应只看宣传峰值带宽，而应按“付款周期风险 → 本地宽带匹配线路 → 设备并发数 → 客户端生态”四步逐一核对。

## 不同访问场景的推荐筛选思路

- **日常资料检索与 AI 办公**：优先考虑明确标注支持主流 AI 服务与单月可试水的方案，例如 [云镜](/brands/yunjing)（Core ¥18/月起，支持购买后退款与 Mihomo 内核）或 [乌龟加速](/brands/wugui)（三网双程优化中转，全节点解锁主流 AI）。
- **免折腾官方客户端上手**：若不想手动配置 YAML 规则，可重点对比提供官方直登客户端的 [边界云](/brands/bianjie)（Win/Mac/安卓）或 [乌龟加速](/brands/wugui)（覆盖至 iOS 与软路由）。
- **低频应急或备用线路**：建议用一次性不限时流量包作为第二条订阅，详见 [不限时流量包对比](/guides/one-time-no-expiry-traffic-packs)。

## 延伸阅读

- [2027机场排行榜](/ranking/)
- [海外办公、GitHub与开发者机场选型](/guides/remote-work-and-developer-airports)
- [新手第一次买机场避坑清单](/guides/beginner-first-airport-checklist)
`
);

writeDoc(
  'tizi/index.md',
  `---
title: 2026–2027梯子推荐：稳定高速梯子与翻墙工具选购指南
seoTitle: 2026–2027梯子推荐：稳定高速梯子与翻墙工具选购指南
description: 2026–2027梯子推荐实用导购，用通俗语言讲清梯子与机场订阅的关系、手机电脑软件选择及低门槛试水避坑方法。
category: 场景专题
updatedAt: 2026-12-20
source: 站长原始资料（11.txt）
schemaType: Article
---

# 2026–2027梯子推荐：稳定高速梯子与翻墙工具选购指南

**直接回答**：中文互联网常说的“梯子”主要分为封闭式商业 VPN 和开放式机场订阅两类。对于需要按需分流、兼顾手机与电脑多设备且控制月成本的用户，使用标准机场订阅配合开源或官方客户端通常是更灵活的方案。

## 新手挑选梯子的三个铁律

1. **首单先买短周期**：哪怕年付折合每月更便宜，第一次使用某家服务也应优先选择月付或低门槛档位（如 ¥18–¥28.8 区间）亲自确认本地网络连通性。
2. **手机电脑软件认准正规来源**：Windows/Mac 推荐 [Clash Verge Rev](/clients/clash-verge-rev-setup-guide)，iPhone 推荐 [Shadowrocket](/clients/shadowrocket-ios-configuration-guide)，Android 推荐 [v2rayNG 或 FlClash](/clients/v2rayn-and-v2rayng-setup-guide)；若希望零配置直登，可参考支持官方客户端的 [边界云](/brands/bianjie) 或 [乌龟加速](/brands/wugui)。
3. **严守个人使用边界**：切勿将订阅链接发给他人合租，也不要开着代理跑 BT/磁力下载，以免触发服务商永久封号红线。

## 快速通道

- [查看 8 家完整排行榜](/ranking/)
- [对比机场与传统 VPN 的本质区别](/vpn-vs-airport/)
- [打开 120 条新手高频 FAQ](/faq/)
`
);

writeDoc(
  'clash/index.md',
  `---
title: 2027 Clash机场推荐：节点订阅、线路与客户端兼容性对比
seoTitle: 2027 Clash机场推荐：节点订阅、线路与客户端兼容性对比
description: 2027 Clash机场推荐与Mihomo订阅生态指南，筛选明确标注兼容Mihomo/Clash Meta与sing-box的机场品牌并提供桌面与移动端导入教程。
category: 客户端生态
updatedAt: 2026-12-20
source: 站长原始资料（11.txt）+ 开源仓库核验
schemaType: Article
---

# 2027 Clash机场推荐：节点订阅、线路与客户端兼容性对比

**直接回答**：原版 Clash 内核归档后，当前行业事实标准已全面过渡到 **Mihomo（原 Clash.Meta）** 与 **sing-box**。选择“Clash 机场”时，核心在于确认服务商后端是否兼容 Mihomo 现代协议配置，以及客户端是否来自活跃维护的官方仓库。

## 原资料明确标注 Clash / Mihomo 兼容的品牌

- **[云镜](/brands/yunjing)**：原资料明确写明“兼容 mihomo 内核后端”，提供 Core/Prime/Ultra 三档月付（¥18–¥49）与 Air 不限时包（¥59/180GB），适合直接导入 Clash Verge Rev、FlClash 或 Clash Party。
- **[边界云](/brands/bianjie)**：原资料明确标注支持 Clash Meta / v2rayN / sing-box 订阅，同时提供 Win/Mac/安卓官方直登客户端，兼顾折腾与省心两类需求。
- **其余 6 家收录品牌**：多数面板同样提供标准订阅接口，导入前请在对应官网后台核对是否提供 Clash/Mihomo 专用订阅地址。

## 配套实操教程

- [Clash客户端与机场订阅知识大全](/clients/clash-client-and-subscription-guide)
- [Clash Verge Rev 完整使用教程](/clients/clash-verge-rev-setup-guide)
- [FlClash 与 Clash Party 深度对比](/clients/flclash-and-clash-party-comparison)
- [OpenClash 软路由透明代理部署指南](/clients/openclash-soft-router-deployment)
`
);

writeDoc(
  'vpn-vs-airport/index.md',
  `---
title: VPN和机场哪个好？翻墙梯子、机场订阅与VPN区别详解
seoTitle: VPN和机场哪个好？翻墙梯子、机场订阅与VPN区别详解
description: 从协议层、规则分流、单GB成本、客户端自由度与隐私边界五个维度，详解VPN、翻墙梯子与机场订阅的核心区别及适用场景。
category: 决策专题
updatedAt: 2026-12-20
source: 网络协议标准与统一数据库
schemaType: Article
---

# VPN和机场哪个好？翻墙梯子、机场订阅与VPN区别详解

**直接回答**：传统商业 VPN 在系统网络层建立全局加密隧道，主打“一键隐私伪装与统一客户端”；机场服务基于轻量代理协议与精细规则分流（Rule 模式），主打“国内直连不降速、海外多地区按需分流、多档流量计费更灵活”。

| 比较维度 | 传统商业 VPN | 机场代理订阅 |
| :- | :- | :- |
| 工作层级 | 多为全局三层隧道（WireGuard/OpenVPN） | 应用层代理或可选 TUN 虚拟网卡 |
| 国内外分流 | 多数默认全局，国内网站易绕路变慢 | 原生支持 GeoSite/GeoIP 精准分流 |
| 客户端生态 | 强绑定官方封闭客户端 | 通用 Mihomo / sing-box / Xray 开源生态，亦可多订阅并存 |
| 计费方式 | 按月/按年不限流量但单价偏高 | 按月度流量或一次性不限时流量包分层计费 |
| 适用场景 | 跨国企业内网接入、全局隐私保护 | 日常海外办公、AI 工具分流、流媒体与开发加速 |

## 延伸深度阅读

- [机场、梯子、VPN和代理服务区别全景解析（支柱长文）](/guides/airport-tizi-vpn-proxy-difference)
- [规则分流、GeoSite与GeoIP原理](/technology/rule-based-routing-and-geosite-geoip)
- [TLS加密、WebRTC泄漏与代理隐私边界](/technology/tls-fingerprint-privacy-and-webrtc-security)
`
);

// 14. Eight Specialized Topics (/topics/*) — each with genuinely distinct filter logic & differentiated copy!
const TOPICS: Array<{
  slug: string;
  title: string;
  seoTitle: string;
  desc: string;
  criteria: string;
  filterFn: (p: (typeof PLANS)[number]) => boolean;
  guideLink: string;
  guideLabel: string;
  analysis: string;
}> = [
  {
    slug: 'cheap-airports',
    title: '2027便宜机场推荐：20元以内低价与性价比机场套餐筛选',
    seoTitle: '2027便宜机场推荐：20元以内低价机场与高性价比订阅套餐对比',
    desc: '按20元以下真实门槛筛选收录套餐，区分明确月付、细颗粒度阶梯档与轻量年付，避免被折合月均误导。',
    criteria: '筛选条件：实付价格 ≤ ¥28 的低门槛套餐（覆盖 ¥5.9–¥28 区间）',
    filterFn: (p) => p.price !== null && p.price <= 28,
    guideLink: '/guides/budget-under-20-yuan-airports',
    guideLabel: '20元以内便宜机场怎么选',
    analysis:
      '低预算选型最容易踩的坑是把“低价年付”和“低价月付”混为一谈。云镜 Core（¥18/月 100GB）、瞬云行者（¥18/月）和云图岚图（¥20/月）提供清晰的单月试水；鲲鹏加速 5.9–22 元档位极细，但下单前务必核实各档周期；宝云 ¥28/年虽然折合月均极低，但同时在线仅限 2 台且采用 IP 入口，更适合做轻量备用。'
  },
  {
    slug: 'stable-airports',
    title: '2027稳定机场推荐：三网双程优化、专线架构与售后保障筛选',
    seoTitle: '2027稳定机场推荐：三网优化中转、IEPL专线与可靠售后机场对比',
    desc: '聚焦资料明确标注三网双程优化、IEPL/金融级专线或24小时工单保障的稳定机场方案，不虚构在线率数字。',
    criteria: '筛选条件：原资料明确标注三网优化中转、IEPL/金融级专线或晚高峰备用节点保障的品牌',
    filterFn: (p) => ['wugui', 'dengta', 'yuntu', 'kunpeng'].includes(p.brandId),
    guideLink: '/technology/stability-peak-hours-latency-packet-loss',
    guideLabel: '稳定性、晚高峰、延迟与丢包解析',
    analysis:
      '稳定性无法靠营销口号承诺，而取决于物理链路与运维响应。本专题仅筛选在原资料中给出明确线路架构或保障机制的品牌：乌龟加速标注电信 CTG + 移动 CMIN2 + 联通 9929/10099 三网双程优化；灯塔采用三线 IEPL 专线；云图强调金融级专线与 24 小时工单回复；鲲鹏加速标注晚高峰专属备用节点与 VIP 工单通道。'
  },
  {
    slug: 'high-speed-airports',
    title: '2027高速机场推荐：千兆速率标注与不限速套餐单位对照',
    seoTitle: '2027高速机场推荐：1000Mbps、600MBps与不限速机场套餐对比',
    desc: '仅筛选资料明确标注高连接速率或不限速的品牌，严格区分Mbps与MBps单位差异。',
    criteria: '筛选条件：原资料明确写明带宽上限（1000 Mbps / 600MBps）或“不限速”的品牌套餐',
    filterFn: (p) => ['yunjing', 'dengta', 'shunyun'].includes(p.brandId),
    guideLink: '/technology/bandwidth-units-mbps-vs-mbytes-gb-vs-gib',
    guideLabel: 'Mbps与MBps、GB与GiB换算详解',
    analysis:
      '高速标注必须先核对单位：云镜标称最高 1000 Mbps（小写 b，理论约 125 MB/s）；灯塔原文标注限速峰值 600MBps（保留原单位并建议在官网核实大小写口径）；瞬云直接标注带宽不限速。高峰值并不自动等于晚高峰单线程满速，实际体验仍受本地宽带和丢包率制约。'
  },
  {
    slug: 'dedicated-line-airports',
    title: '2027 IEPL专线机场推荐：三线IEPL与金融级专线套餐对比',
    seoTitle: '2027 IEPL专线机场推荐：三线IEPL与金融级专线套餐条件对比',
    desc: '严格限定于资料明确标注IEPL专线或金融级专线的品牌，对比起购门槛、倍率与设备限制。',
    criteria: '筛选条件：原资料明确标注 IEPL 专线或金融级专线传输的品牌（灯塔、云图）',
    filterFn: (p) => ['dengta', 'yuntu'].includes(p.brandId),
    guideLink: '/guides/iepl-and-dedicated-line-selection',
    guideLabel: '专线机场与三网优化中转怎么选',
    analysis:
      '本专题绝不把未标明线路类型的普通品牌混入专线名单。灯塔主打三线 IEPL 专线与不限本人设备数，但 Lite/Pro 均需三个月起购；云图标注金融级专线与全节点 1 倍率，支持 20 元/月单月试水，但无退款服务。两者在起购灵活性与倍率透明度上各有侧重。'
  },
  {
    slug: 'no-expiry-airports',
    title: '2027不限时机场推荐：4款一次性流量包总价与每GB成本对比',
    seoTitle: '2027不限时机场推荐：4款一次性流量包价格与每GB成本横向对比',
    desc: '集中对比云镜Air、云图100g、灯塔1TB与瞬云2000G四款一次性不限时流量包，严格按总价与每GB单价核算。',
    criteria: '筛选条件：cycle === one_time（全部 4 档一次性不限时流量包）',
    filterFn: (p) => p.cycle === 'one_time',
    guideLink: '/guides/one-time-no-expiry-traffic-packs',
    guideLabel: '不限时流量包机场对比长文',
    analysis:
      '四款不限时流量包覆盖从 100GB 到 2000GB 四个梯度：云镜 Air（¥59/180GB，¥0.33/GB）兼顾低门槛与可退款保障；云图限时包（¥78/100g，¥0.78/GB）主打全节点 1 倍率；瞬云 2000G（¥260，¥0.13/GB）单价极低且不限速；灯塔 1TB（¥650，约 ¥0.63/GB）面向需要三线 IEPL 与不限本人设备的长效流量池用户。'
  },
  {
    slug: 'yearly-airports',
    title: '2027年付机场推荐：年付与三年付长周期套餐风险对照',
    seoTitle: '2027年付机场推荐：边界云、宝云与云图长周期套餐实付金额对比',
    desc: '明确区分年付/多年付一次性实付总额与折合月均价，剖析长周期预付的资金敞口与核验要点。',
    criteria: '筛选条件：年付或多年付套餐（边界云云帆、宝云年付、云图星图三年）',
    filterFn: (p) => p.cycle === 'yearly' || p.cycle === 'multi_year',
    guideLink: '/guides/monthly-vs-quarterly-vs-yearly-plans',
    guideLabel: '月付、季付与年付怎么选',
    analysis:
      '选择长周期套餐必须先看一次性实付金额：宝云 ¥28/年（折合 ¥2.33/月，100GB/月，2 台设备）资金敞口极小；边界云云帆 ¥189/年（折合 ¥15.75/月，100G/月，可用 BJAPP 减 5%）兼顾官方客户端直登；云图星图 ¥2673/三年（折合 ¥74.25/月）金额高且无退款，务必先通过月付长期验证再评估。'
  },
  {
    slug: 'heavy-traffic-airports',
    title: '2027大流量机场推荐：500GB至3500GB重度流量套餐筛选',
    seoTitle: '2027大流量机场推荐：500G、800G、1000G与2000G重度套餐对比',
    desc: '面向4K流媒体、云端备份与远程办公重度用户，筛选标称流量≥500GB的全部月付、季付及一次性大流量方案。',
    criteria: '筛选条件：标称流量 ≥ 500GB 的大额度方案',
    filterFn: (p) => p.trafficGB !== null && p.trafficGB >= 500,
    guideLink: '/guides/heavy-traffic-500g-to-1000g-guide',
    guideLabel: '500GB到1000GB大流量机场选购',
    analysis:
      '重度消耗用户应同时衡量每月重置上限与每 GB 成本：月付大流量首选乌龟加速 Pro（500G/¥65.8）与 Max（800G/¥98.8），叠加 8.8 折码后成本进一步下降；季付大流量重点看边界云星河（500G/月，¥228/季）与星穹（1000G/月，¥449/季）；若流量消耗存在淡旺季波动，瞬云 2000G 不限时（¥260）能避免淡季清零浪费。'
  },
  {
    slug: 'beginner-airports',
    title: '2027新手机场推荐：官方客户端直登、低门槛与退款友好方案',
    seoTitle: '2027新手机场推荐：官方直登客户端、低试错月付及入门指南',
    desc: '为第一次购买机场的新手筛选具备官方客户端直登、明确退款政策或低价试水门槛的入门套餐。',
    criteria: '筛选条件：提供官方客户端（边界云、乌龟加速）或明确退款与低门槛月付（云镜 Core/Air）',
    filterFn: (p) => ['yunjing-core', 'yunjing-air', 'wugui-mini', 'bianjie-yunfan'].includes(p.id),
    guideLink: '/guides/beginner-first-airport-checklist',
    guideLabel: '新手第一次买机场避坑清单',
    analysis:
      '新手选型的核心不是追求最高带宽参数，而是“装得上、连得通、试错成本低”。云镜 Core（¥18/月）提供远程技术支持与购买后退款服务，降低首单心理门槛；乌龟加速与边界云提供官方客户端账号直登，免去新手手动配置规则集的挫败感。'
  }
];

for (const t of TOPICS) {
  const matched = PLANS.filter(t.filterFn);
  const rows = matched
    .map((p) => {
      const b = BRANDS.find((x) => x.id === p.brandId)!;
      const m = calculatePlanMetrics(p);
      return `| [${b.name}](${b.profilePath}) | ${p.name} | ${BILLING_CYCLE_LABELS[p.cycle]} | ${p.priceDisplay} | ${p.trafficRaw || '原资料未分档标注'} | ${m.costPerGB !== null ? `${formatYuan(m.costPerGB)}/GB` : '—'} | <AffiliateLink brand-id="${b.id}" variant="text" label="前往官网" /> |`;
    })
    .join('\n');

  writeDoc(
    `topics/${t.slug}.md`,
    `---
title: ${t.title}
seoTitle: ${t.seoTitle}
description: ${t.desc}
category: 八大选购专题
updatedAt: 2026-12-20
source: 站长原始核验资料（11.txt）
schemaType: Article
---

# ${t.title}

> **本专题硬性筛选规则**：${t.criteria}（共匹配 ${matched.length} 档原始套餐）。

## 专题差异化选型结论

${t.analysis}

## 符合条件的套餐明细表

| 品牌 | 套餐名称 | 周期分组 | 价格口径 | 标称流量 | 每 GB 成本 | 官网入口 |
| :- | :- | :- | :- | :- | :- | :- |
${rows}

## 延伸阅读与交互工具

- 对应深度长文：[${t.guideLabel}](${t.guideLink})
- 自定义条件过滤：[28档套餐筛选器](/plans/)
- 多品牌参数对照：[品牌横向比较器](/compare/)
`
  );
}

// 15. Policy & Index pages (/about/, /editorial-policy/, /data-sources/, /disclosure/, /corrections/, /changelog/, /privacy/, /terms/, /sitemap/)
writeDoc(
  'about/index.md',
  `---
title: 关于 2027机场推荐
seoTitle: 关于本站｜2027机场推荐定位、编辑原则与联系说明
description: 了解2027机场推荐的建设目标、年度价格年鉴方法论与独立运营边界。
updatedAt: 2026-12-20
---

# 关于 2027机场推荐

**2027机场推荐**（\`2027jichangtuijian.com\`）是一个专注于年度机场套餐价格基线整理、跨境网络技术科普、开源客户端教程与故障排查的独立中文知识门户。

## 我们的核心工作方式

1. **统一数据源驱动**：全站 8 家品牌、28 档套餐与 2 条优惠码均由同一套结构化数据库渲染，消除不同页面价格打架的问题。
2. **保留事实边界**：不擅自补齐原资料未公布的流量额度、周期长度或退款细则，也不虚构在线率、测速曲线或用户五星评分。
3. **长期年度档案**：通过 [年度价格年鉴](/yearbook/) 保留可追溯的价格基线，避免随年份更替而丢失历史参考价值。
`
);

writeDoc(
  'editorial-policy/index.md',
  `---
title: 编辑政策与评测口径
seoTitle: 编辑政策｜2027机场推荐内容核验、计费口径与排序原则
description: 公开2027机场推荐的编辑推荐排序原则、统一计费公式、原创内容标准与禁止事项。
updatedAt: 2026-12-20
---

# 编辑政策与内容核验标准

1. **编辑推荐顺序透明化**：本站首页与排行榜的 01–08 顺序依据本轮核验资料建立，明确标注为编辑推荐顺序，不包装为客观测速或在线率排名。
2. **计费口径严格分层**：月付、季付、年付、多年付、一次性不限时与周期待确认六类套餐严格分组，一次性流量包绝不折算为月付，未知流量绝不按 0GB 参与单价排序。
3. **技术排障保持纯粹**：故障排查频道聚焦问题定位与恢复步骤，不在正文中强行插入无关商业推广链接。
4. **真实更新时间**：每篇文章与品牌档案的核验日期仅在发生实质内容修订或资料核查时更新，绝不在每次构建时伪造全站刷新日期。
`
);

writeDoc(
  'data-sources/index.md',
  `---
title: 资料来源与 Logo 资产台账
seoTitle: 资料来源台账｜品牌核验基线、客户端官方仓库与本地化Logo说明
description: 说明2027机场推荐全部品牌套餐、客户端仓库与AI工具图标的来源与核验日期。
updatedAt: 2026-12-20
---

# 资料来源与 Logo 资产台账

## 品牌与套餐数据来源
- **基线日期**：${SITE_VERIFICATION.baselineDate}
- **原始来源**：${SITE_VERIFICATION.sourceFile}
- **收录规模**：${SITE_VERIFICATION.brandCount} 家品牌、${SITE_VERIFICATION.planCount} 档套餐、${SITE_VERIFICATION.couponCount} 条优惠码

## 客户端与 AI 工具图标来源
- 12 款客户端与 7 款 AI 工具优先采用官方 GitHub 仓库、Apple App Store 官方应用页与 MIT 开源图标库（@lobehub/icons-static-svg）本地保存；个别官方直链受限的项目保留本地原创识别图形并如实标注。
- 客户端官方下载与文档均指向各项目公开 GitHub 仓库或官方商店页面。
`
);

writeDoc(
  'disclosure/index.md',
  `---
title: 商业推广关系披露
seoTitle: 推广关系披露｜2027机场推荐商业外链标注规范与读者权益说明
description: 透明披露本站商业推广链接机制、sponsored属性规范与对读者价格的影响。
updatedAt: 2026-12-20
---

# 商业推广关系披露

为维持站点长期内容维护与服务器开支，本站部分指向机场官网的注册与购买按钮包含推广邀请参数。

1. **商业属性透明标注**：全站指向外部机场官网的商业推广入口均遵循搜索引擎商业链接标注规范并在新窗口打开，清晰向读者说明推广属性。
2. **不增加读者费用**：通过本站链接注册或购买不会提高任何套餐原价，官网提供的优惠码仍可按规则正常使用。
3. **保留原始链接与安全熔断**：本站绝不修改原始推广地址或添加中间跳转；对于使用纯 IP+端口地址的入口（如宝云），我们保留原文供核对并暂停直接外跳按钮，优先保护访客安全。
`
);

writeDoc(
  'corrections/index.md',
  `---
title: 信息纠错与参数更新说明
seoTitle: 信息纠错｜机场套餐变价、优惠码失效与错漏反馈流程
description: 如发现本站收录的机场价格变动、优惠码过期或客户端版本变化，请按本页核验口径核对并记录。
updatedAt: 2026-12-20
---

# 信息纠错与参数更新说明

由于机场套餐价格、流量额度、优惠码有效期与客户端维护状态均可能随时间变动，如果你在官网结账页发现与本站记录存在差异：

1. **核对依据**：请以服务商官网结账页面的实时显示为准。
2. **更新机制**：编辑部核实变动后，将第一时间修改 \`src/data/\` 统一数据源，使首页、排行榜、品牌档案、价格表与计算器同步生效，并在 [年度价格年鉴](/yearbook/) 与 [更新日志](/changelog/) 中保留变更前后的真实记录。
`
);

writeDoc(
  'changelog/index.md',
  `---
title: 全站更新日志
seoTitle: 更新日志｜2027机场推荐版本演进与数据核验记录
description: 记录2027机场推荐的首次建档、内容发布与后续价格和教程修订历史。
updatedAt: 2026-12-20
---

# 全站更新日志

## 2026-12-20 · V2.0 FINAL 更新
- 调整编辑推荐顺序：乌龟加速升至第 01 位，云镜位列第 02 位，边界云位列第 03 位。
- 升级全屏融合式 2027 红宝石主视觉、首页四大快捷入口、2+3+3 非对称八大选购专题与年度价格年鉴可视化图表。
- 完成 17/19 款客户端与 AI 工具官方真实图标本地化及 8 家品牌独立识别图形升级。

## 2026-12-20 · V1.0 首次建档发布
- 录入 8 家品牌、28 档原始套餐、2 条优惠码，建立 [年度价格年鉴](/yearbook/) 与公开 CSV 基线。
- 上线 12 款主流客户端档案、7 款 AI 工具分流指南、4 大本地交互工具与 120 条分类 FAQ。
- 完成 8 家独立品牌深度档案、8 大选购专题与 48 篇原创文章。
`
);

writeDoc(
  'privacy/index.md',
  `---
title: 隐私政策
seoTitle: 隐私政策｜2027机场推荐数据收集与本地运行声明
description: 说明2027机场推荐作为纯静态站点的零个人数据收集原则与本地浏览器存储用途。
updatedAt: 2026-12-20
---

# 隐私政策

1. **纯静态架构**：本站为静态生成网站，不设用户注册登录系统，不收集、不存储访客的姓名、邮箱、支付信息或任何代理订阅链接。
2. **本地交互工具**：套餐筛选器、品牌比较器、费用计算器、故障排查向导与 Pagefind 全文检索均在你的浏览器本地完成。
3. **浏览器本地偏好**：本站仅使用 \`localStorage\` 保存你的浅色/深色主题切换偏好（键名 \`ruby-era-theme\`），不用于跨站追踪。
`
);

writeDoc(
  'terms/index.md',
  `---
title: 使用条款与免责声明
seoTitle: 使用条款与免责声明｜2027机场推荐阅读与参考边界
description: 明确2027机场推荐内容的信息参考属性、第三方服务独立责任与合规提醒。
updatedAt: 2026-12-20
---

# 使用条款与免责声明

1. **信息参考属性**：本站内容仅用于网络技术学习、客户端配置参考与公开套餐条件对比，不构成对任何第三方服务的永久可用性、速度或合规担保。
2. **第三方独立责任**：外部机场服务与开源软件均由对应运营方或开发者独立维护，交易条款、退款执行与服务连续性以第三方官方说明为准。
3. **合规使用**：访客在使用任何网络工具与跨境服务时，应自行了解并严格遵守所在地法律法规。
`
);

writeDoc(
  'sitemap/index.md',
  `---
layout: wide
title: HTML 网站地图（全站页面索引）
seoTitle: HTML网站地图｜2027机场推荐全站栏目、8家品牌、8大专题与48篇原创文章索引
description: 完整列出2027机场推荐全部可索引栏目、品牌档案、专题页与48篇深度文章，确保零孤立页面。
updatedAt: 2026-12-20
---

# HTML 网站地图

## 核心门户与交互工具
- [首页（2027机场推荐）](/)
- [2027机场排行榜](/ranking/)
- [8家品牌数据库](/brands/)
- [28档套餐价格筛选](/plans/)
- [最多4品牌横向比较器](/compare/)
- [2026–2027 年度价格年鉴](/yearbook/)
- [机场优惠活动中心](/coupons/)
- [费用计算与实用工具箱](/tools/)
- [120条高频FAQ中心](/faq/)

## 场景与年度专题
- [2026年度资料回顾](/2026/)
- [翻墙机场推荐](/fanqiang/)
- [2027梯子推荐](/tizi/)
- [Clash机场推荐](/clash/)
- [VPN与机场区别](/vpn-vs-airport/)
- [主流客户端展柜](/clients/)
- [AI工具与流媒体中心](/ai/)
- [网络技术专栏](/technology/)
- [故障排查中心](/troubleshooting/)
- [选购指南文章库](/guides/)

## 八大差异化选购专题
${TOPICS.map((t) => `- [${t.title}](/topics/${t.slug})`).join('\n')}

## 8家独立品牌档案
${BRANDS.map((b) => `- [0${b.rank} ${b.name}独立档案](${b.profilePath})`).join('\n')}

## 48篇原创深度文章
${ARTICLES.map((a) => `- [${a.code} · ${a.title}](${a.path})`).join('\n')}

## 编辑政策与站点规范
- [关于本站](/about/) · [编辑政策](/editorial-policy/) · [资料来源台账](/data-sources/) · [推广关系披露](/disclosure/) · [信息纠错](/corrections/) · [更新日志](/changelog/) · [隐私政策](/privacy/) · [使用条款](/terms/)
`
);

console.log('Generated all core portal, topic, yearbook, tool, policy, and HTML sitemap pages + yearbook-prices.csv');
