<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { BRANDS } from '@data/brands';
import { PLANS, BILLING_CYCLE_ORDER, BILLING_CYCLE_LABELS, getPlansByBrand } from '@data/plans';
import { calculatePlanMetrics, formatCostPerGB } from '@data/pricing';
import { COUPONS, COUPONS_BY_BRAND, getCouponLifecycle } from '@data/coupons';
import { CLIENTS } from '@data/clients';
import { AI_TOOLS } from '@data/ai-tools';
import { ARTICLES } from '@data/articles';
import { FAQS } from '@data/faq';
import { ANNUAL_CONFIG } from '@data/annual';
import AffiliateLink from './AffiliateLink.vue';

const heroShift = ref({ x: 0, y: 0 });
const activeFaqId = ref(FAQS[0]?.id || '');
const copiedCouponId = ref('');

function onHeroMove(e: MouseEvent) {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const nx = (e.clientX - rect.left) / rect.width - 0.5;
  const ny = (e.clientY - rect.top) / rect.height - 0.5;
  heroShift.value = { x: Math.round(nx * -10), y: Math.round(ny * -7) };
}

function onHeroLeave() {
  heroShift.value = { x: 0, y: 0 };
}

const brandFirst = computed(() => BRANDS[0]); // 01 乌龟加速
const brandSecond = computed(() => BRANDS[1]); // 02 云镜
const brandThird = computed(() => BRANDS[2]); // 03 边界云

const firstPlans = computed(() => getPlansByBrand(brandFirst.value.id));
const secondPlans = computed(() => getPlansByBrand(brandSecond.value.id));
const thirdPlans = computed(() => getPlansByBrand(brandThird.value.id));

const couponHydrated = ref(false);
onMounted(() => {
  couponHydrated.value = true;
});

const wuguiCoupon = computed(() => COUPONS_BY_BRAND.wugui?.[0] || null);
const wuguiLifecycle = computed(() => {
  if (!wuguiCoupon.value) return null;
  const refDate = couponHydrated.value ? undefined : new Date(`${wuguiCoupon.value.verifiedAt}T12:00:00`);
  return getCouponLifecycle(wuguiCoupon.value, refDate);
});
const wuguiCouponActive = computed(() => Boolean(wuguiLifecycle.value?.isUsable));

const couponsWithLifecycle = computed(() =>
  COUPONS.map((c) => {
    const refDate = couponHydrated.value ? undefined : new Date(`${c.verifiedAt}T12:00:00`);
    return { coupon: c, lifecycle: getCouponLifecycle(c, refDate) };
  })
);

async function copyCoupon(id: string, code: string) {
  try {
    await navigator.clipboard.writeText(code);
    copiedCouponId.value = id;
    setTimeout(() => {
      if (copiedCouponId.value === id) copiedCouponId.value = '';
    }, 2200);
  } catch {
    copiedCouponId.value = '';
  }
}

// 全部 8 家机场排行榜数据（精密杂志数据表 + 手机端上下卡）
const rankingTableRows = computed(() =>
  BRANDS.map((b) => {
    const bPlans = getPlansByBrand(b.id);
    const rep = bPlans[0];
    const metrics = rep ? calculatePlanMetrics(rep) : null;
    return {
      brand: b,
      repPlan: rep,
      costPerGB: metrics ? formatCostPerGB(metrics) : '—'
    };
  })
);

// 套餐快速比较（按周期分层前 10 档）
const quickPlans = computed(() => {
  return [...PLANS]
    .sort((a, b) => {
      const cDiff = BILLING_CYCLE_ORDER.indexOf(a.cycle) - BILLING_CYCLE_ORDER.indexOf(b.cycle);
      if (cDiff !== 0) return cDiff;
      return (a.price ?? a.monthlyApproxPrice ?? 9999) - (b.price ?? b.monthlyApproxPrice ?? 9999);
    })
    .slice(0, 10);
});

const brandNameMap = Object.fromEntries(BRANDS.map((b) => [b.id, b.name]));
const cheapPlanCount = PLANS.filter((p) => p.price !== null && p.price <= 28).length;
const oneTimePlanCount = PLANS.filter((p) => p.cycle === 'one_time').length;

// 06 紧凑横向四大快捷入口
const QUICK_ENTRIES = [
  { title: '2027机场排行榜', href: '/ranking/', stat: `${BRANDS.length} 家完整对照` },
  { title: '便宜机场推荐', href: '/topics/cheap-airports', stat: `${cheapPlanCount} 档 ≤ ¥28` },
  { title: '不限时机场推荐', href: '/topics/no-expiry-airports', stat: `${oneTimePlanCount} 款流量包` },
  { title: '机场优惠码', href: '/coupons/', stat: `${COUPONS.length} 条可用折扣` }
];

// 07 八大选购专题（2 + 3 + 3 非对称杂志布局，各自独立图形）
const TOPICS_LARGE = [
  {
    title: '便宜机场推荐',
    href: '/topics/cheap-airports',
    stat: `${cheapPlanCount} 档低门槛套餐`,
    desc: '拆分 20 元以内月付、细颗粒度阶梯档与轻量年付的真实资金门槛，帮预算敏感用户看清限制与成本。',
    motif: 'coin'
  },
  {
    title: '稳定机场选购',
    href: '/topics/stable-airports',
    stat: '三网优化 / 专线架构',
    desc: '聚焦资料明确列出三网双程优化中转、IEPL 专线或工单响应机制的品牌，以客观架构判断晚高峰抗压能力。',
    motif: 'shield'
  }
];

const TOPICS_MEDIUM = [
  {
    title: '高速机场推荐',
    href: '/topics/high-speed-airports',
    stat: '千兆标注 / 不限速',
    desc: '严格区分 Mbps 与 MBps 原始单位，对照标注高带宽或不限速的订阅方案。',
    motif: 'bolt'
  },
  {
    title: 'IEPL专线机场',
    href: '/topics/dedicated-line-airports',
    stat: 'IEPL / 金融级专线',
    desc: '仅筛选资料明确标注 IEPL 或金融级专线传输的品牌，对比起购周期与计费倍率。',
    motif: 'fiber'
  },
  {
    title: '不限时机场',
    href: '/topics/no-expiry-airports',
    stat: '100GB – 2000GB',
    desc: '四款一次性不限时流量包直接按总价与每 GB 成本横向比较，适合低频与双线备用。',
    motif: 'infinity'
  }
];

const TOPICS_COMPACT = [
  {
    title: '年付机场',
    href: '/topics/yearly-airports',
    stat: '¥28/年 起',
    desc: '并列展示一次性实付总额与月均折算，评估长周期预付风险。',
    motif: 'calendar'
  },
  {
    title: '大流量机场',
    href: '/topics/heavy-traffic-airports',
    stat: '500GB – 3500GB',
    desc: '覆盖 4K 观影、云端同步与多设备重度消耗的高额度方案。',
    motif: 'data'
  },
  {
    title: '新手机场',
    href: '/topics/beginner-airports',
    stat: '官方直登 / 低试错',
    desc: '优先汇总提供官方客户端直接登录或月付试水门槛低的入门选择。',
    motif: 'compass'
  }
];

// 10 价格年鉴深红编辑区内置真实基线条形图（直接从 28 档套餐计算）
const yearbookMiniBars = computed(() => {
  const oneTime = PLANS.filter((p) => p.cycle === 'one_time' && p.price !== null && p.trafficGB !== null).map((p) => {
    const m = calculatePlanMetrics(p);
    return {
      id: p.id,
      label: `${brandNameMap[p.brandId]} · ${p.name}`,
      price: p.price as number,
      traffic: p.trafficGB as number,
      costText: formatCostPerGB(m)
    };
  });
  const maxT = Math.max(...oneTime.map((x) => x.traffic), 1);
  return oneTime.map((x) => ({ ...x, pct: Math.max(12, Math.round((x.traffic / maxT) * 100)) }));
});

// 13 原创文章区：1 篇大型封面 + 2 篇中型重点 + 6 篇紧凑图文
const coverArticle = computed(() => ARTICLES[0]);
const mediumArticles = computed(() => ARTICLES.slice(1, 3));
const compactArticles = computed(() => ARTICLES.slice(3, 9));
const homeFaqs = computed(() => FAQS.slice(0, 8));
</script>

<template>
  <div class="ruby-home" data-pagefind-body>
    <!-- 02 2027红宝石年度Hero（纯透明2027雕塑零边界融合） -->
    <section class="ruby-hero" @mousemove="onHeroMove" @mouseleave="onHeroLeave">
      <div class="ruby-hero-silk" aria-hidden="true" />
      <div class="ruby-container ruby-hero-inner">
        <div class="ruby-hero-copy">
          <div class="ruby-hero-badge">{{ ANNUAL_CONFIG.phaseLabel }}</div>
          <h1 class="ruby-hero-h1">
            <span class="ruby-h1-years">2026–2027</span>
            <span class="ruby-h1-cn">机场推荐</span>
          </h1>
          <p class="ruby-hero-sub">8家机场套餐对比、节点线路与Clash订阅指南</p>
          <p class="ruby-hero-desc">
            精选乌龟加速、云镜、边界云等8家机场，横向比较28档套餐的价格、流量、线路与设备支持，帮你找到适合自己的网络订阅方案。
          </p>

          <div class="ruby-hero-actions">
            <a href="/ranking/" class="ruby-btn ruby-btn-gold">查看机场排行榜</a>
            <a href="/plans/" class="ruby-btn ruby-btn-hero-glass">套餐价格对比</a>
          </div>

          <a href="/guides/beginner-first-airport-checklist" class="ruby-hero-text-link">
            新手第一次购买？查看选购指南 →
          </a>

          <div class="ruby-hero-strip tabular-nums" aria-label="本站收录概览">
            <span><strong>{{ BRANDS.length }}</strong> 家独立品牌档案</span>
            <span>·</span>
            <span><strong>{{ PLANS.length }}</strong> 档套餐明细</span>
            <span>·</span>
            <span><strong>{{ ARTICLES.length }}</strong> 篇原创指南</span>
            <span>·</span>
            <span><strong>{{ FAQS.length }}</strong> 条高频问答</span>
          </div>
        </div>

        <!-- 右侧纯透明红宝石 2027 雕塑 + 底部柔光倒影 + 3 枚悬浮玻璃信息标签 -->
        <div class="ruby-hero-stage">
          <div
            class="ruby-sculpture-wrap"
            :style="{ transform: `translate3d(${heroShift.x}px, ${heroShift.y}px, 0)` }"
          >
            <picture>
              <source media="(min-width: 961px)" srcset="/images/hero-2027-desktop.avif" type="image/avif" />
              <source media="(min-width: 961px)" srcset="/images/hero-2027-desktop.webp" type="image/webp" />
              <source media="(max-width: 960px)" srcset="/images/hero-2027-mobile.avif" type="image/avif" />
              <source media="(max-width: 960px)" srcset="/images/hero-2027-mobile.webp" type="image/webp" />
              <img
                src="/images/hero-2027-desktop.webp"
                alt="2027 红宝石切割水晶与香槟金金属边框立体雕塑"
                width="872"
                height="374"
                fetchpriority="high"
                decoding="async"
              />
            </picture>
            <div class="ruby-sculpture-floor-glow" aria-hidden="true" />
          </div>

          <div class="ruby-glass-chips">
            <div class="ruby-glass-chip">
              <span>年度编辑精选</span>
              <strong>{{ brandFirst.name }}</strong>
            </div>
            <div class="ruby-glass-chip tabular-nums">
              <span>机场资料</span>
              <strong>{{ BRANDS.length }}家品牌 · {{ PLANS.length }}档套餐</strong>
            </div>
            <div v-if="wuguiCoupon && wuguiCouponActive" class="ruby-glass-chip">
              <span>近期优惠</span>
              <strong>{{ wuguiCoupon.brandName }}8.8折</strong>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 03 年度前三名机场推荐（紧接 Hero 之后，左 58% 第一名乌龟加速 + 右 42% 云镜/边界云上下排布） -->
    <section class="ruby-section">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">年度前三名机场推荐</h2>
            <p class="ruby-section-sub">
              按编辑推荐顺序呈现前三名代表品牌的价格、每 GB 参考单价与优惠活动；排序为编辑策展展示，非客观测速排名。
            </p>
          </div>
          <a href="/ranking/" class="ruby-btn ruby-btn-outline ruby-btn-sm">查看全部 8 家完整榜单 →</a>
        </div>

        <div class="ruby-top3-asymmetric">
          <!-- 第一名：乌龟加速（浅香槟金与红宝石色渐变 + 翡翠金甲图形 + 5 入口） -->
          <article class="ruby-flagship-no1">
            <div class="ruby-no1-head">
              <div class="ruby-no1-brand">
                <img :src="brandFirst.logoPath" :alt="`${brandFirst.name}标识`" width="58" height="58" />
                <div>
                  <div class="ruby-no1-badges">
                    <span class="ruby-metal-rank">01</span>
                    <span class="ruby-tag">年度编辑精选</span>
                    <span v-if="wuguiCoupon && wuguiCouponActive" class="ruby-tag">8.8折优惠活动</span>
                  </div>
                  <h3 class="ruby-no1-name">{{ brandFirst.name }}</h3>
                </div>
              </div>
              <div class="ruby-no1-price-hero tabular-nums">
                <div class="ruby-no1-amount">¥28.80<span>/月</span></div>
                <div class="ruby-no1-subprice">200GB · 多运营商线路 · 专属客户端</div>
              </div>
            </div>

            <p class="ruby-no1-summary">{{ brandFirst.summary }}</p>

            <div class="ruby-no1-tiers">
              <div v-for="p in firstPlans" :key="p.id" class="ruby-no1-tier-row">
                <span>
                  <strong>{{ p.name }}</strong>
                  <small>{{ p.cycle === 'period_tbd' ? '3500GB · 周期待确认' : p.trafficRaw }}</small>
                </span>
                <strong class="tabular-nums">
                  ¥{{ p.price }}
                  <em>{{ formatCostPerGB(calculatePlanMetrics(p)) }}</em>
                </strong>
              </div>
            </div>

            <div v-if="wuguiCoupon && wuguiCouponActive" class="ruby-no1-coupon-bar">
              <div>
                <div class="ruby-coupon-mini-label">
                  8.8折优惠码（{{ wuguiLifecycle?.statusLabel }} · 每账号最多 3 次 · 2027年3月10日 23:59 截止，时区未注明以官网为准）
                </div>
                <code class="ruby-coupon-inline-code">{{ wuguiCoupon.code }}</code>
              </div>
              <button
                type="button"
                class="ruby-btn ruby-btn-gold ruby-btn-sm"
                @click="copyCoupon(wuguiCoupon.id, wuguiCoupon.code)"
              >
                {{ copiedCouponId === wuguiCoupon.id ? '已复制 ✓' : '复制优惠码' }}
              </button>
            </div>
            <div v-else-if="wuguiCoupon && wuguiLifecycle?.isExpired" class="ruby-scope-note">
              历史活动归档：乌龟加速 8.8 折优惠活动已过标注截止时间（2027年3月10日 23:59），当前仅保留原价套餐展示。
            </div>

            <p class="ruby-scope-note">{{ brandFirst.scopeClarification }}</p>

            <div class="ruby-no1-actions">
              <AffiliateLink :brand-id="brandFirst.id" variant="primary" size="sm" label="前往官网" />
              <a :href="brandFirst.profilePath" class="ruby-btn ruby-btn-outline ruby-btn-sm">查看深度评测</a>
              <a href="/plans/" class="ruby-btn ruby-btn-outline ruby-btn-sm">查看全部套餐</a>
              <a href="/compare/" class="ruby-btn ruby-btn-outline ruby-btn-sm">加入比较</a>
            </div>
          </article>

          <!-- 右侧上下排列：第二名云镜 + 第三名边界云 -->
          <div class="ruby-top3-right-stack">
            <!-- 第二名：云镜（珍珠白 + 冰蓝银色质感 + 云层水晶） -->
            <article class="ruby-card ruby-no2-card">
              <div class="ruby-sub-head">
                <div class="ruby-sub-brand">
                  <img :src="brandSecond.logoPath" :alt="`${brandSecond.name}标识`" width="46" height="46" />
                  <div>
                    <div class="ruby-no1-badges">
                      <span class="ruby-rank-silver">02</span>
                      <span class="ruby-tag">Mihomo 兼容</span>
                    </div>
                    <h3 class="ruby-sub-name">{{ brandSecond.name }}</h3>
                  </div>
                </div>
                <div class="ruby-sub-price tabular-nums">
                  <strong>¥18</strong><span>/月起</span>
                </div>
              </div>
              <p class="ruby-sub-desc">月付 18元/100GB 起，另有 59元一次性 180GB 不限时 Air 档，兼容 Mihomo 内核。</p>
              <div class="ruby-mini-tier-pills tabular-nums">
                <span v-for="p in secondPlans" :key="p.id">
                  {{ p.name }} ¥{{ p.price }}/{{ p.trafficGB }}GB（{{ formatCostPerGB(calculatePlanMetrics(p)) }}）
                </span>
              </div>
              <div class="ruby-no1-actions">
                <AffiliateLink :brand-id="brandSecond.id" variant="primary" size="sm" label="前往官网" />
                <a :href="brandSecond.profilePath" class="ruby-btn ruby-btn-outline ruby-btn-sm">深度评测</a>
                <a href="/compare/" class="ruby-btn ruby-btn-outline ruby-btn-sm">加入比较</a>
              </div>
            </article>

            <!-- 第三名：边界云（暖白 + 浅玫瑰金） -->
            <article class="ruby-card ruby-no3-card">
              <div class="ruby-sub-head">
                <div class="ruby-sub-brand">
                  <img :src="brandThird.logoPath" :alt="`${brandThird.name}标识`" width="46" height="46" />
                  <div>
                    <div class="ruby-no1-badges">
                      <span class="ruby-rank-rose">03</span>
                      <span class="ruby-tag">官方客户端</span>
                      <span class="ruby-tag">BJAPP 9.5折</span>
                    </div>
                    <h3 class="ruby-sub-name">{{ brandThird.name }}</h3>
                  </div>
                </div>
                <div class="ruby-sub-price tabular-nums">
                  <strong>¥189</strong><span>/年</span>
                </div>
              </div>
              <p class="ruby-sub-desc">云帆 189元/年（每月 100GB），星河/星穹季付单月最高 1000GB，支持官方客户端直登。</p>
              <div class="ruby-mini-tier-pills tabular-nums">
                <span v-for="p in thirdPlans" :key="p.id">
                  {{ p.name }} ¥{{ p.price }}（{{ formatCostPerGB(calculatePlanMetrics(p)) }}）
                </span>
              </div>
              <div class="ruby-no1-actions">
                <AffiliateLink :brand-id="brandThird.id" variant="primary" size="sm" label="前往官网" />
                <a :href="brandThird.profilePath" class="ruby-btn ruby-btn-outline ruby-btn-sm">深度评测</a>
                <a href="/compare/" class="ruby-btn ruby-btn-outline ruby-btn-sm">加入比较</a>
              </div>
            </article>
          </div>
        </div>

        <p class="ruby-podium-disclosure" data-pagefind-ignore>
          推广关系说明：上方“前往官网”按钮为商业推广入口，通过该链接注册不增加你的购买费用；编辑推荐顺序依据整理资料呈现，非客观测速排名。详见 <a href="/disclosure/">推广关系披露</a>。
        </p>
      </div>
    </section>

    <!-- 04 全部8家机场排行榜（精密杂志数据表 + 移动端上下信息卡） -->
    <section class="ruby-section ruby-section-tinted">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">全部 8 家机场排行榜</h2>
            <p class="ruby-section-sub">
              2026年底到2027年，本期榜单完整整理乌龟加速、云镜、边界云、鲲鹏加速、云图、灯塔、瞬云和宝云8家机场的28档套餐，从订阅价格、节点流量、线路类型、设备限制与付款周期横向对照。
            </p>
          </div>
          <a href="/ranking/" class="ruby-btn ruby-btn-primary ruby-btn-sm">进入独立排行榜与筛选 →</a>
        </div>

        <!-- 桌面端精密杂志数据表 -->
        <div class="ruby-table-wrap ruby-desktop-only-table">
          <table class="ruby-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>品牌</th>
                <th>代表套餐价格</th>
                <th>标称流量</th>
                <th>付款周期</th>
                <th>每GB参考价</th>
                <th>设备限制</th>
                <th>线路摘要</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rankingTableRows" :key="row.brand.id">
                <td class="tabular-nums"><strong>0{{ row.brand.rank }}</strong></td>
                <td>
                  <a :href="row.brand.profilePath" class="ruby-table-brand">
                    <img :src="row.brand.logoPath" alt="" aria-hidden="true" width="30" height="30" loading="lazy" decoding="async" />
                    <strong>{{ row.brand.name }}</strong>
                  </a>
                </td>
                <td class="tabular-nums ruby-price-cell">{{ row.repPlan?.priceDisplay || '—' }}</td>
                <td class="tabular-nums">{{ row.repPlan?.trafficRaw || '见官网' }}</td>
                <td>{{ row.repPlan ? BILLING_CYCLE_LABELS[row.repPlan.cycle] : '—' }}</td>
                <td class="tabular-nums">{{ row.costPerGB }}</td>
                <td style="font-size: 0.82rem">{{ row.brand.deviceLimit || '未明示' }}</td>
                <td style="font-size: 0.82rem; max-width: 210px">{{ row.brand.lineType || '见官网说明' }}</td>
                <td>
                  <div class="ruby-table-ops">
                    <a :href="row.brand.profilePath">详情</a>
                    <AffiliateLink :brand-id="row.brand.id" variant="text" label="官网" />
                    <a href="/compare/">对比</a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 移动端独立上下信息卡（不直接缩小桌面大表格） -->
        <div class="ruby-mobile-rank-cards">
          <article v-for="row in rankingTableRows" :key="row.brand.id" class="ruby-card ruby-mrank-card">
            <div class="ruby-mrank-head">
              <div class="ruby-table-brand">
                <span class="ruby-mrank-num tabular-nums">0{{ row.brand.rank }}</span>
                <img :src="row.brand.logoPath" :alt="row.brand.name" width="34" height="34" />
                <strong>{{ row.brand.name }}</strong>
              </div>
              <span class="ruby-price-cell tabular-nums">{{ row.repPlan?.priceDisplay }}</span>
            </div>
            <div class="ruby-mrank-meta">
              <span>流量：{{ row.repPlan?.trafficRaw || '见官网' }}</span>
              <span>每GB：{{ row.costPerGB }}</span>
              <span>设备：{{ row.brand.deviceLimit || '未明示' }}</span>
            </div>
            <div class="ruby-no1-actions">
              <AffiliateLink :brand-id="row.brand.id" variant="primary" size="sm" label="前往官网" />
              <a :href="row.brand.profilePath" class="ruby-btn ruby-btn-outline ruby-btn-sm">品牌详情</a>
              <a href="/compare/" class="ruby-btn ruby-btn-outline ruby-btn-sm">加入对比</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 05 套餐价格快速比较 -->
    <section class="ruby-section">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">套餐价格快速比较</h2>
            <p class="ruby-section-sub">按月付、季付、年付与一次性不限时顺序摘选 10 档代表套餐，完整 28 档可前往筛选页按预算过滤。</p>
          </div>
          <a href="/plans/" class="ruby-btn ruby-btn-outline ruby-btn-sm">筛选全部 28 档套餐 →</a>
        </div>

        <div class="ruby-table-wrap">
          <table class="ruby-table">
            <thead>
              <tr>
                <th>品牌</th>
                <th>套餐名称</th>
                <th>付款周期</th>
                <th>价格口径</th>
                <th>标称流量</th>
                <th>每GB参考价</th>
                <th>入口</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in quickPlans" :key="p.id">
                <td><a :href="`/brands/${p.brandId}`">{{ brandNameMap[p.brandId] }}</a></td>
                <td><strong>{{ p.name }}</strong></td>
                <td>{{ BILLING_CYCLE_LABELS[p.cycle] }}</td>
                <td class="tabular-nums ruby-price-cell">{{ p.priceDisplay }}</td>
                <td class="tabular-nums">{{ p.trafficRaw || '见官网' }}</td>
                <td class="tabular-nums">{{ formatCostPerGB(calculatePlanMetrics(p)) }}</td>
                <td><AffiliateLink :brand-id="p.brandId" variant="text" label="前往官网" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 06 四大快捷入口（紧凑横向导航条，不占满整个屏幕） -->
    <section class="ruby-section ruby-section-tinted" style="padding: 28px 0">
      <div class="ruby-container">
        <div class="ruby-compact-strip">
          <a v-for="item in QUICK_ENTRIES" :key="item.href" :href="item.href" class="ruby-strip-pill">
            <strong>{{ item.title }}</strong>
            <span class="tabular-nums">{{ item.stat }} →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 07 八大选购专题（2 + 3 + 3 非对称杂志排版 + 8 种专属图形） -->
    <section class="ruby-section">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">八大机场选购专题</h2>
            <p class="ruby-section-sub">按预算门槛、线路架构、流量规模与上手难度直达对应筛选结果与决策指南。</p>
          </div>
          <a href="/topics/" class="ruby-btn ruby-btn-outline ruby-btn-sm">查看全部专题 →</a>
        </div>

        <div class="ruby-topics-large">
          <a v-for="t in TOPICS_LARGE" :key="t.href" :href="t.href" class="ruby-topic-feature">
            <div class="ruby-topic-art" aria-hidden="true">
              <svg v-if="t.motif === 'coin'" viewBox="0 0 64 64" width="54" height="54" fill="none">
                <circle cx="32" cy="32" r="26" fill="#580D26" stroke="#E8C88F" stroke-width="2" />
                <path d="M25 22L32 30L39 22M24 32H40M24 38H40M32 30V45" stroke="#FCFBF9" stroke-width="2.2" stroke-linecap="round" />
              </svg>
              <svg v-else viewBox="0 0 64 64" width="54" height="54" fill="none">
                <path d="M32 7L53 16V31C53 44.5 43.8 54.4 32 58C20.2 54.4 11 44.5 11 31V16L32 7Z" fill="#580D26" stroke="#E8C88F" stroke-width="2" />
                <path d="M22 33L29 40L43 25" stroke="#F8E8C9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <div class="ruby-topic-content">
              <div class="ruby-topic-stat tabular-nums">{{ t.stat }}</div>
              <h3>{{ t.title }}</h3>
              <p>{{ t.desc }}</p>
              <span class="ruby-topic-more">进入专题 →</span>
            </div>
          </a>
        </div>

        <div class="ruby-topics-medium">
          <a v-for="t in TOPICS_MEDIUM" :key="t.href" :href="t.href" class="ruby-card ruby-topic-med">
            <div class="ruby-topic-med-head">
              <svg v-if="t.motif === 'bolt'" viewBox="0 0 36 36" width="32" height="32" fill="none" aria-hidden="true">
                <path d="M20 4L8 20H17L15 32L28 16H19L20 4Z" fill="#A51035" stroke="#E8C88F" stroke-width="1.5" stroke-linejoin="round" />
              </svg>
              <svg v-else-if="t.motif === 'fiber'" viewBox="0 0 36 36" width="32" height="32" fill="none" aria-hidden="true">
                <path d="M4 11H32M4 18H32M4 25H32" stroke="#580D26" stroke-width="2.2" stroke-linecap="round" />
                <circle cx="12" cy="11" r="3" fill="#E8C88F" />
                <circle cx="24" cy="18" r="3" fill="#A51035" />
                <circle cx="16" cy="25" r="3" fill="#E8C88F" />
              </svg>
              <svg v-else viewBox="0 0 36 36" width="32" height="32" fill="none" aria-hidden="true">
                <path d="M11 24C7.5 24 5 21.3 5 18C5 14.7 7.5 12 11 12C15 12 21 24 25 24C28.5 24 31 21.3 31 18C31 14.7 28.5 12 25 12C21 12 15 24 11 24Z" stroke="#A51035" stroke-width="2.4" />
              </svg>
              <span class="ruby-topic-stat tabular-nums">{{ t.stat }}</span>
            </div>
            <h3 class="ruby-topic-title">{{ t.title }}</h3>
            <p class="ruby-topic-desc">{{ t.desc }}</p>
            <span class="ruby-topic-more">查看筛选方案 →</span>
          </a>
        </div>

        <div class="ruby-topics-compact">
          <a v-for="t in TOPICS_COMPACT" :key="t.href" :href="t.href" class="ruby-topic-slim">
            <div class="ruby-slim-left">
              <svg v-if="t.motif === 'calendar'" viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden="true">
                <rect x="4" y="6" width="20" height="18" rx="4" stroke="#580D26" stroke-width="1.8" />
                <path d="M4 12H24M9 4V8M19 4V8" stroke="#A51035" stroke-width="1.8" stroke-linecap="round" />
              </svg>
              <svg v-else-if="t.motif === 'data'" viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden="true">
                <ellipse cx="14" cy="7" rx="9" ry="3.5" stroke="#580D26" stroke-width="1.8" />
                <path d="M5 7V21C5 22.9 9 24.5 14 24.5C19 24.5 23 22.9 23 21V7M5 14C5 15.9 9 17.5 14 17.5C19 17.5 23 15.9 23 14" stroke="#A51035" stroke-width="1.8" />
              </svg>
              <svg v-else viewBox="0 0 28 28" width="26" height="26" fill="none" aria-hidden="true">
                <circle cx="14" cy="14" r="10" stroke="#580D26" stroke-width="1.8" />
                <polygon points="18,10 15.5,15.5 10,18 12.5,12.5" fill="#A51035" />
              </svg>
              <div>
                <strong>{{ t.title }}</strong>
                <p>{{ t.desc }}</p>
              </div>
            </div>
            <span class="ruby-topic-slim-stat tabular-nums">{{ t.stat }} →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 08 2026回顾与2027前瞻 -->
    <section class="ruby-section ruby-section-tinted">
      <div class="ruby-container ruby-grid-2">
        <div class="ruby-card ruby-editorial-panel">
          <h2 class="ruby-panel-title">2026机场推荐回顾</h2>
          <p>
            根据 2026 年 12 月收录的 8 家品牌 28 档套餐，月付入门集中在 ¥18–¥28.8 区间，不限时流量包覆盖 100GB 至 2000GB，标称每 GB 成本跨越 ¥0.130 至 ¥0.780。完整基线与条款特征已留档。
          </p>
          <div class="ruby-panel-actions">
            <a href="/2026/" class="ruby-btn ruby-btn-primary ruby-btn-sm">阅读 2026 年度回顾</a>
            <a href="/tizi/" class="ruby-btn ruby-btn-outline ruby-btn-sm">2026–2027梯子推荐</a>
          </div>
        </div>

        <div class="ruby-card ruby-editorial-panel ruby-editorial-panel-dark">
          <h2 class="ruby-panel-title" style="color: #fcfbf9">2027机场选购前瞻</h2>
          <p style="color: rgba(252, 251, 249, 0.86)">
            面向 2027 年，AI 平台对固定国家出口与 IP 洁净度要求更高，Mihomo 与 sing-box 双内核格局基本成型。选型重心正从单看峰值数字转向低丢包、倍率透明与主备双订阅冗余。
          </p>
          <div class="ruby-panel-actions">
            <a href="/guides/how-to-choose-airport-2027" class="ruby-btn ruby-btn-gold ruby-btn-sm">2027选购框架</a>
            <a href="/fanqiang/" class="ruby-btn ruby-btn-hero-glass ruby-btn-sm">翻墙机场指南</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 09 机场优惠码（精致电子优惠券，带票据切角与大字折扣） -->
    <section class="ruby-section">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">机场优惠码</h2>
            <p class="ruby-section-sub">区分注册邀请码与结账优惠码，以下展示当前收录的真实折扣码与截止说明，最终抵扣以官网购物车为准。</p>
          </div>
          <a href="/coupons/" class="ruby-btn ruby-btn-outline ruby-btn-sm">优惠活动详情 →</a>
        </div>

        <div class="ruby-grid-2">
          <div
            v-for="item in couponsWithLifecycle"
            :key="item.coupon.id"
            class="ruby-ticket"
            :class="{ 'is-expired': item.lifecycle.isExpired }"
            :data-coupon-status="item.lifecycle.status"
          >
            <div class="ruby-ticket-left">
              <div class="ruby-ticket-discount tabular-nums">
                {{ item.lifecycle.isExpired ? '已结束' : item.coupon.discountLabel.split('（')[0] }}
              </div>
              <div class="ruby-ticket-brand">{{ item.coupon.brandName }}</div>
            </div>
            <div class="ruby-ticket-right">
              <div v-if="!item.lifecycle.isExpired" class="ruby-ticket-code-row">
                <code>{{ item.coupon.code }}</code>
                <button
                  type="button"
                  class="ruby-btn ruby-btn-gold ruby-btn-sm"
                  :disabled="!item.lifecycle.isUsable"
                  @click="copyCoupon(item.coupon.id, item.coupon.code)"
                >
                  {{ copiedCouponId === item.coupon.id ? '已复制 ✓' : '复制' }}
                </button>
              </div>
              <div v-else class="ruby-ticket-meta">
                该活动已于 {{ item.coupon.expiresAtRaw }} 结束（历史记录归档，不再作为有效优惠推荐）。
              </div>
              <p class="ruby-ticket-meta">
                <span>{{ item.lifecycle.statusLabel }} · </span>
                <span v-if="item.coupon.maxUsesPerAccount">{{ item.coupon.maxUsesPerAccount }} · </span>
                <span v-if="item.coupon.expiresAtRaw">{{ item.coupon.expiresAtRaw }} · </span>
                {{ item.coupon.verificationLabel }}
              </p>
              <div class="ruby-ticket-links">
                <AffiliateLink :brand-id="item.coupon.brandId" variant="text" label="前往官网查看" />
                <a :href="`/brands/${item.coupon.brandId}`">查看品牌档案</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 10 机场价格年鉴（独立深红色编辑专题区 + 真实套餐数据图表） -->
    <section class="ruby-yearbook-band">
      <div class="ruby-container ruby-yb-grid">
        <div>
          <div class="ruby-yb-eyebrow">2026–2027 年度数据档案</div>
          <h2 class="ruby-yb-title">机场价格年鉴与公开 CSV 基线</h2>
          <p class="ruby-yb-desc">
            所有统计直接追溯自 8 家品牌 28 档原始套餐，涵盖月付入门门槛、100GB 成本基准、4 款不限时流量包与设备/退款披露完整度，并提供无推广链接的公开 CSV 供自由核对。
          </p>
          <div class="ruby-panel-actions">
            <a href="/yearbook/" class="ruby-btn ruby-btn-gold">打开完整价格年鉴</a>
            <a href="/tools/" class="ruby-btn ruby-btn-hero-glass">每GB费用计算器</a>
          </div>
        </div>
        <div class="ruby-yb-chart-box">
          <div class="ruby-yb-chart-head">4 款一次性不限时流量包容量与每 GB 成本</div>
          <div v-for="bar in yearbookMiniBars" :key="bar.id" class="ruby-yb-bar-row">
            <div class="ruby-yb-bar-meta">
              <span>{{ bar.label }}</span>
              <strong class="tabular-nums">¥{{ bar.price }} / {{ bar.traffic }}GB（{{ bar.costText }}）</strong>
            </div>
            <div class="ruby-yb-track">
              <div class="ruby-yb-fill" :style="{ width: `${bar.pct}%` }" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 11 主流客户端 & 12 AI工具与流媒体 -->
    <section class="ruby-section">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">主流客户端与代理核心</h2>
            <p class="ruby-section-sub">覆盖 Windows、macOS、iOS、Android 与 OpenWrt 共 12 款主流客户端和内核程序。</p>
          </div>
          <a href="/clients/" class="ruby-btn ruby-btn-outline ruby-btn-sm">进入客户端中心 →</a>
        </div>

        <div class="ruby-grid-4">
          <a v-for="c in CLIENTS.slice(0, 8)" :key="c.id" href="/clients/" class="ruby-card ruby-client-mini">
            <div class="ruby-client-head">
              <div class="ruby-logo-badge">
                <img :src="c.logoPath" alt="" aria-hidden="true" width="36" height="36" loading="lazy" decoding="async" />
              </div>
              <div>
                <div class="ruby-client-name">{{ c.name }}</div>
                <div class="ruby-client-cat">{{ c.categoryLabel }}</div>
              </div>
            </div>
            <p class="ruby-client-desc">{{ c.summary }}</p>
          </a>
        </div>
      </div>
    </section>

    <section class="ruby-section ruby-section-tinted">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">AI 工具与流媒体使用环境</h2>
            <p class="ruby-section-sub">7 大主流 AI 平台的地区要求、风控敏感度与客户端固定节点分流指南。</p>
          </div>
          <a href="/ai/" class="ruby-btn ruby-btn-outline ruby-btn-sm">查看全部 7 款 AI 指南 →</a>
        </div>
        <div class="ruby-ai-strip">
          <a v-for="ai in AI_TOOLS" :key="ai.id" href="/ai/" class="ruby-card ruby-ai-pill">
            <div class="ruby-logo-badge ruby-logo-badge-sm">
              <img :src="ai.logoPath" alt="" aria-hidden="true" width="28" height="28" loading="lazy" decoding="async" />
            </div>
            <div>
              <strong>{{ ai.name }}</strong>
              <span>{{ ai.vendor }}</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- 13 原创评测与技术文章（1 大型封面 + 2 中型重点 + 6 紧凑图文） -->
    <section class="ruby-section">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">原创评测与技术文章</h2>
            <p class="ruby-section-sub">48 篇独立意图深度长文，覆盖预算选型、价格调研、线路原理、客户端配置与排障手册。</p>
          </div>
          <a href="/guides/" class="ruby-btn ruby-btn-outline ruby-btn-sm">浏览全部 48 篇文章 →</a>
        </div>

        <div class="ruby-articles-editorial">
          <a :href="coverArticle.path" class="ruby-cover-article">
            <span class="ruby-tag">{{ coverArticle.groupLabel }}</span>
            <h3>{{ coverArticle.title }}</h3>
            <p>{{ coverArticle.summary }}</p>
            <div class="ruby-cover-foot">
              <span>核验日期：{{ coverArticle.updatedAt }}</span>
              <strong>阅读深度支柱全文 →</strong>
            </div>
          </a>

          <div class="ruby-medium-articles">
            <a v-for="art in mediumArticles" :key="art.id" :href="art.path" class="ruby-card ruby-med-art">
              <div class="ruby-art-meta">
                <span class="ruby-tag">{{ art.groupLabel }}</span>
                <span>{{ art.updatedAt }}</span>
              </div>
              <h3>{{ art.title }}</h3>
              <p>{{ art.summary }}</p>
            </a>
          </div>
        </div>

        <div class="ruby-grid-3" style="margin-top: 18px">
          <a v-for="art in compactArticles" :key="art.id" :href="art.path" class="ruby-compact-art">
            <span class="ruby-compact-tag">{{ art.groupLabel }}</span>
            <h3>{{ art.title }}</h3>
            <p>{{ art.summary }}</p>
          </a>
        </div>
      </div>
    </section>

    <!-- 14 常见问题 -->
    <section class="ruby-section ruby-section-tinted">
      <div class="ruby-container">
        <div class="ruby-section-head">
          <div>
            <h2 class="ruby-section-title">常见问题</h2>
            <p class="ruby-section-sub">精选 8 条购买前高频疑问，完整 120 条分类问答支持即时检索。</p>
          </div>
          <a href="/faq/" class="ruby-btn ruby-btn-primary ruby-btn-sm">检索全部 120 条 FAQ →</a>
        </div>

        <div class="ruby-faq-list">
          <div v-for="item in homeFaqs" :key="item.id" class="ruby-faq-item">
            <button
              type="button"
              class="ruby-faq-q"
              :aria-expanded="activeFaqId === item.id"
              @click="activeFaqId = activeFaqId === item.id ? '' : item.id"
            >
              <span>{{ item.question }}</span>
              <span aria-hidden="true">{{ activeFaqId === item.id ? '−' : '+' }}</span>
            </button>
            <div v-show="activeFaqId === item.id" class="ruby-faq-a">
              <p>{{ item.answer }}</p>
              <a :href="item.relatedUrl">延伸阅读：{{ item.relatedLabel }} →</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* 第一名乌龟加速旗舰卡 */
.ruby-flagship-no1 {
  border-radius: var(--radius-lg);
  padding: 28px;
  background:
    linear-gradient(138deg, rgba(232, 200, 143, 0.16) 0%, rgba(165, 16, 53, 0.06) 52%, var(--bg-surface) 100%),
    var(--bg-surface);
  border: 1px solid var(--gold-line);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
}
.ruby-no1-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
}
.ruby-no1-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}
.ruby-no1-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}
.ruby-metal-rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 10px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.78rem;
  background: linear-gradient(135deg, #f8e8c9, #cfa255);
  color: #21070f;
}
.ruby-rank-silver {
  padding: 2px 9px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.76rem;
  background: linear-gradient(135deg, #e0f2fe, #7dd3fc);
  color: #0c2d48;
}
.ruby-rank-rose {
  padding: 2px 9px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.76rem;
  background: linear-gradient(135deg, #ede9fe, #c4b5fd);
  color: #2e1065;
}
.ruby-no1-name {
  margin: 0;
  font-size: 1.75rem;
}
.ruby-no1-price-hero {
  text-align: right;
}
.ruby-no1-amount {
  font-size: 1.85rem;
  font-weight: 900;
  color: var(--accent-primary);
  line-height: 1.1;
}
.ruby-no1-amount span {
  font-size: 0.9rem;
  font-weight: 600;
}
.ruby-no1-subprice {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-top: 3px;
}
.ruby-no1-summary {
  margin: 0;
  font-size: 0.92rem;
  color: var(--text-secondary);
}
.ruby-no1-tiers {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border-radius: var(--radius-md);
  background: var(--bg-muted);
}
.ruby-no1-tier-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  font-size: 0.86rem;
  padding-bottom: 7px;
  border-bottom: 1px dashed var(--border-subtle);
}
.ruby-no1-tier-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
.ruby-no1-tier-row small {
  margin-left: 6px;
  color: var(--text-muted);
}
.ruby-no1-tier-row em {
  font-style: normal;
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-left: 4px;
}
.ruby-no1-coupon-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px dashed var(--champagne-gold);
}
.ruby-coupon-mini-label {
  font-size: 0.76rem;
  color: var(--text-muted);
  margin-bottom: 3px;
}
.ruby-coupon-inline-code {
  font-family: var(--font-mono);
  font-weight: 800;
  font-size: 0.95rem;
  color: var(--accent-primary);
}
.ruby-scope-note {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}
.ruby-no1-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 第二、三名右侧卡片 */
.ruby-no2-card {
  background:
    linear-gradient(145deg, rgba(56, 189, 248, 0.08) 0%, var(--bg-surface) 60%),
    var(--bg-surface);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ruby-no3-card {
  background:
    linear-gradient(145deg, rgba(168, 85, 247, 0.07) 0%, rgba(232, 200, 143, 0.07) 55%, var(--bg-surface) 100%),
    var(--bg-surface);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ruby-sub-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.ruby-sub-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ruby-sub-name {
  margin: 0;
  font-size: 1.32rem;
}
.ruby-sub-price strong {
  font-size: 1.45rem;
  color: var(--accent-primary);
}
.ruby-sub-price span {
  font-size: 0.82rem;
  color: var(--text-muted);
}
.ruby-sub-desc {
  margin: 0;
  font-size: 0.88rem;
  color: var(--text-secondary);
}
.ruby-mini-tier-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.78rem;
}
.ruby-mini-tier-pills span {
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--bg-muted);
  color: var(--text-primary);
}

/* 排行榜表格与移动卡切换 */
.ruby-podium-disclosure a {
  text-decoration: underline;
  text-underline-offset: 3px;
  font-weight: 600;
}
.ruby-table-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-primary);
}
.ruby-price-cell {
  font-weight: 700;
  color: var(--accent-primary);
}
.ruby-table-ops {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
  font-size: 0.84rem;
  font-weight: 600;
}
.ruby-mobile-rank-cards {
  display: none;
  flex-direction: column;
  gap: 12px;
}
.ruby-mrank-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
}
.ruby-mrank-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.ruby-mrank-num {
  font-weight: 800;
  color: var(--champagne-ink);
}
.ruby-mrank-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  font-size: 0.82rem;
  color: var(--text-secondary);
}
@media (max-width: 860px) {
  .ruby-desktop-only-table {
    display: none;
  }
  .ruby-mobile-rank-cards {
    display: flex;
  }
}

/* 06 紧凑横向快捷导航 */
.ruby-compact-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.ruby-strip-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 18px;
  border-radius: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 0.92rem;
}
.ruby-strip-pill span {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--accent-primary);
}
.ruby-strip-pill:hover {
  border-color: var(--champagne-gold);
  transform: translateY(-1px);
}
@media (max-width: 960px) {
  .ruby-compact-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 520px) {
  .ruby-compact-strip {
    grid-template-columns: 1fr;
  }
}

/* 07 八大专题 2+3+3 */
.ruby-topics-large {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 18px;
}
.ruby-topic-feature {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 26px;
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  border: 1px solid var(--gold-line);
  box-shadow: var(--shadow-card);
  color: var(--text-primary);
}
.ruby-topic-feature:hover {
  border-color: var(--accent-primary);
}
.ruby-topic-content h3 {
  margin: 4px 0 8px;
  font-size: 1.3rem;
}
.ruby-topic-content p {
  margin: 0 0 12px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}
.ruby-topic-stat {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--champagne-ink);
}
.ruby-topics-medium {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 16px;
}
.ruby-topic-med {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--text-primary);
}
.ruby-topic-med:hover {
  border-color: var(--champagne-gold);
}
.ruby-topic-med-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ruby-topic-title {
  margin: 0;
  font-size: 1.1rem;
}
.ruby-topic-desc {
  margin: 0;
  font-size: 0.86rem;
  color: var(--text-secondary);
  flex: 1;
}
.ruby-topic-more {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--accent-primary);
}
.ruby-topics-compact {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.ruby-topic-slim {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
}
.ruby-slim-left {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.ruby-topic-slim strong {
  display: block;
  font-size: 0.98rem;
  margin-bottom: 2px;
}
.ruby-topic-slim p {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}
.ruby-topic-slim-stat {
  flex-shrink: 0;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--accent-primary);
}
@media (max-width: 960px) {
  .ruby-topics-large,
  .ruby-topics-medium,
  .ruby-topics-compact {
    grid-template-columns: 1fr;
  }
}

/* 08 回顾与前瞻 */
.ruby-editorial-panel {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
}
.ruby-editorial-panel-dark {
  background: linear-gradient(135deg, #4b0b20 0%, #1c060e 100%);
  border-color: rgba(232, 200, 143, 0.42);
}
.ruby-panel-title {
  font-size: 1.4rem;
  margin: 0;
}
.ruby-panel-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

/* 09 电子优惠券票据 */
.ruby-ticket {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--bg-surface);
  border: 1px solid var(--gold-line);
  box-shadow: var(--shadow-card);
}
.ruby-ticket-left {
  background: linear-gradient(155deg, #580d26 0%, #21070f 100%);
  color: #f8e8c9;
  padding: 20px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  border-right: 2px dashed rgba(232, 200, 143, 0.45);
}
.ruby-ticket-discount {
  font-size: 1.65rem;
  font-weight: 900;
  line-height: 1.1;
}
.ruby-ticket-brand {
  font-size: 0.84rem;
  margin-top: 6px;
  color: rgba(252, 251, 249, 0.85);
}
.ruby-ticket-right {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}
.ruby-ticket-code-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.ruby-ticket-code-row code {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 800;
  color: var(--accent-primary);
  word-break: break-all;
}
.ruby-ticket-meta {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}
.ruby-ticket-links {
  display: flex;
  gap: 16px;
  font-size: 0.84rem;
  font-weight: 600;
}
@media (max-width: 560px) {
  .ruby-ticket {
    grid-template-columns: 1fr;
  }
  .ruby-ticket-left {
    border-right: none;
    border-bottom: 2px dashed rgba(232, 200, 143, 0.45);
  }
}

/* 10 价格年鉴深红专题区 */
.ruby-yearbook-band {
  padding: 58px 0;
  background: linear-gradient(135deg, #2b0713 0%, #520c23 55%, #1d060d 100%);
  color: #fcfbf9;
}
.ruby-yb-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 32px;
  align-items: center;
}
.ruby-yb-eyebrow {
  font-size: 0.8rem;
  font-weight: 700;
  color: #e8c88f;
  margin-bottom: 8px;
}
.ruby-yb-title {
  color: #fcfbf9;
  font-size: clamp(1.55rem, 2.5vw, 2.15rem);
  margin: 0 0 12px;
}
.ruby-yb-desc {
  color: rgba(252, 251, 249, 0.84);
  font-size: 0.94rem;
  margin: 0 0 22px;
}
.ruby-yb-chart-box {
  padding: 22px;
  border-radius: var(--radius-lg);
  background: rgba(18, 5, 10, 0.46);
  border: 1px solid rgba(232, 200, 143, 0.3);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ruby-yb-chart-head {
  font-weight: 700;
  font-size: 0.92rem;
  color: #f8e8c9;
  margin-bottom: 4px;
}
.ruby-yb-bar-meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.82rem;
  margin-bottom: 5px;
}
.ruby-yb-track {
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.ruby-yb-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #e8c88f 0%, #f8e8c9 100%);
}
@media (max-width: 900px) {
  .ruby-yb-grid {
    grid-template-columns: 1fr;
  }
}

/* 11 & 12 客户端与 AI */
.ruby-logo-badge {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: #fcfbf9;
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 4px;
}
.ruby-logo-badge-sm {
  width: 40px;
  height: 40px;
}
.ruby-client-mini {
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ruby-client-mini:hover {
  border-color: var(--champagne-gold);
}
.ruby-client-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ruby-client-name {
  font-weight: 700;
  font-size: 0.95rem;
}
.ruby-client-cat {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.ruby-client-desc {
  margin: 0;
  font-size: 0.83rem;
  color: var(--text-secondary);
}
.ruby-ai-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 12px;
}
.ruby-ai-pill {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  color: var(--text-primary);
}
.ruby-ai-pill:hover {
  border-color: var(--champagne-gold);
}
.ruby-ai-pill strong {
  display: block;
  font-size: 0.94rem;
}
.ruby-ai-pill span {
  font-size: 0.76rem;
  color: var(--text-muted);
}

/* 13 文章 1 封面 + 2 中型 + 6 紧凑 */
.ruby-articles-editorial {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 20px;
}
.ruby-cover-article {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  padding: 28px;
  border-radius: var(--radius-lg);
  background: linear-gradient(145deg, #3f0a1c 0%, #1d060e 100%);
  color: #fcfbf9;
  border: 1px solid rgba(232, 200, 143, 0.36);
}
.ruby-cover-article h3 {
  color: #fcfbf9;
  font-size: 1.5rem;
  margin: 0;
}
.ruby-cover-article p {
  color: rgba(252, 251, 249, 0.84);
  margin: 0;
  font-size: 0.94rem;
}
.ruby-cover-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.84rem;
  color: #f8e8c9;
  padding-top: 12px;
  border-top: 1px solid rgba(232, 200, 143, 0.22);
}
.ruby-medium-articles {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ruby-med-art {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--text-primary);
}
.ruby-med-art:hover {
  border-color: var(--champagne-gold);
}
.ruby-med-art h3 {
  margin: 0;
  font-size: 1.08rem;
}
.ruby-med-art p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-secondary);
}
.ruby-art-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.78rem;
  color: var(--text-muted);
}
.ruby-compact-art {
  display: block;
  padding: 16px 18px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
}
.ruby-compact-art:hover {
  border-color: var(--champagne-gold);
}
.ruby-compact-tag {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--champagne-ink);
}
.ruby-compact-art h3 {
  margin: 4px 0 6px;
  font-size: 0.96rem;
  line-height: 1.45;
}
.ruby-compact-art p {
  margin: 0;
  font-size: 0.82rem;
  color: var(--text-muted);
}
@media (max-width: 900px) {
  .ruby-articles-editorial {
    grid-template-columns: 1fr;
  }
}

/* 14 FAQ */
.ruby-faq-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ruby-faq-item {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
}
.ruby-faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: transparent;
  border: none;
  text-align: left;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
}
.ruby-faq-a {
  padding: 0 20px 18px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}
.ruby-faq-a p {
  margin: 0 0 8px;
}
</style>
