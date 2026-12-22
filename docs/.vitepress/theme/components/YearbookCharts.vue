<script setup lang="ts">
import { computed } from 'vue';
import { BRANDS } from '@data/brands';
import { PLANS, BILLING_CYCLE_LABELS } from '@data/plans';
import { calculatePlanMetrics, formatCostPerGB } from '@data/pricing';

const brandMap = Object.fromEntries(BRANDS.map((b) => [b.id, b.name]));

// 01 明确月付 11 档价格分布与核心统计（严禁纳入周期待确认与年付折算）
const monthlyPlans = computed(() =>
  PLANS.filter((p) => p.cycle === 'monthly' && p.price !== null)
    .map((p) => ({
      id: p.id,
      brandId: p.brandId,
      label: `${brandMap[p.brandId]} · ${p.name}`,
      price: p.price as number,
      trafficRaw: p.trafficRaw || '流量未明示'
    }))
    .sort((a, b) => a.price - b.price)
);

const monthlySummary = computed(() => {
  const prices = monthlyPlans.value.map((x) => x.price);
  const mid = Math.floor(prices.length / 2);
  const median = prices.length % 2 === 0 ? (prices[mid - 1] + prices[mid]) / 2 : prices[mid];
  return {
    count: prices.length,
    min: prices[0] ?? 0,
    max: prices[prices.length - 1] ?? 0,
    median,
    underOrEqual20: prices.filter((p) => p <= 20).length,
    withKnownTraffic: PLANS.filter((p) => p.cycle === 'monthly' && p.price !== null && p.trafficGB !== null).length
  };
});

// 02 付款周期 7 类精确分布（合计 28 档）
const cycleBuckets = computed(() => {
  const rows = [
    { id: 'explicit_monthly', label: '明确月付', count: PLANS.filter((p) => p.cycle === 'monthly').length },
    { id: 'explicit_quarterly', label: '明确季付', count: PLANS.filter((p) => p.cycle === 'quarterly' && p.price !== null).length },
    { id: 'quarterly_min', label: '三个月起购（仅标月均约价）', count: PLANS.filter((p) => p.cycle === 'quarterly' && p.price === null).length },
    { id: 'explicit_yearly', label: '明确年付', count: PLANS.filter((p) => p.cycle === 'yearly').length },
    { id: 'multi_year', label: '三年付', count: PLANS.filter((p) => p.cycle === 'multi_year').length },
    { id: 'one_time', label: '一次性不限时', count: PLANS.filter((p) => p.cycle === 'one_time').length },
    { id: 'period_tbd', label: '周期待确认', count: PLANS.filter((p) => p.cycle === 'period_tbd').length }
  ];
  return rows.map((r) => ({ ...r, pct: Math.round((r.count / PLANS.length) * 100) }));
});

// 03 每 GB 标称成本（仅含同时明确实付金额与流量的套餐）
const perGbBars = computed(() => {
  const items = PLANS.map((p) => {
    const m = calculatePlanMetrics(p);
    return {
      id: p.id,
      label: `${brandMap[p.brandId]} · ${p.name}`,
      cycle: BILLING_CYCLE_LABELS[p.cycle],
      cost: m.costPerGB,
      costText: formatCostPerGB(m),
      basis: m.basisNote
    };
  })
    .filter((x) => x.cost !== null)
    .sort((a, b) => (a.cost as number) - (b.cost as number));
  const max = Math.max(...items.map((i) => i.cost as number), 0.1);
  return items.map((i) => ({ ...i, pct: Math.max(8, Math.round(((i.cost as number) / max) * 100)) }));
});

// 04 首次实际付款金额（仅含明确标出实付总额的 26 档，不含灯塔 2 档仅标月均约价的季付起购）
const upfrontBuckets = computed(() => {
  const withPrice = PLANS.filter((p) => p.price !== null).map((p) => ({
    id: p.id,
    label: `${brandMap[p.brandId]} · ${p.name}`,
    cycle: BILLING_CYCLE_LABELS[p.cycle],
    price: p.price as number
  }));
  const ranges = [
    { id: 'u20', label: '¥20 以内（含 ¥5.9–¥20）', items: withPrice.filter((x) => x.price <= 20) },
    { id: '21_60', label: '¥20.01 – ¥60', items: withPrice.filter((x) => x.price > 20 && x.price <= 60) },
    { id: '61_200', label: '¥60.01 – ¥200', items: withPrice.filter((x) => x.price > 60 && x.price <= 200) },
    { id: '201_500', label: '¥200.01 – ¥500', items: withPrice.filter((x) => x.price > 200 && x.price <= 500) },
    { id: 'o500', label: '¥500 以上（¥650 / ¥2673）', items: withPrice.filter((x) => x.price > 500) }
  ];
  const maxCount = Math.max(...ranges.map((r) => r.items.length), 1);
  return ranges.map((r) => ({
    id: r.id,
    label: r.label,
    count: r.items.length,
    pct: Math.max(8, Math.round((r.items.length / maxCount) * 100)),
    examples: r.items.map((i) => `${i.label}(¥${i.price})`).join('、')
  }));
});

// 05 一次性不限时流量包单价（4 档）
const oneTimeBars = computed(() => {
  const items = PLANS.filter((p) => p.cycle === 'one_time' && p.price !== null && p.trafficGB !== null)
    .map((p) => {
      const m = calculatePlanMetrics(p);
      return {
        id: p.id,
        brand: brandMap[p.brandId],
        name: p.name,
        price: p.price as number,
        traffic: p.trafficGB as number,
        cost: m.costPerGB || 0,
        costText: formatCostPerGB(m)
      };
    })
    .sort((a, b) => a.cost - b.cost);
  const maxCost = Math.max(...items.map((i) => i.cost), 0.1);
  return items.map((i) => ({ ...i, pct: Math.max(12, Math.round((i.cost / maxCost) * 100)) }));
});

// 06 年付、季付与三年付预付成本与月均折算
const longCyclePlans = computed(() => {
  const items = PLANS.filter(
    (p) => p.cycle === 'quarterly' || p.cycle === 'yearly' || p.cycle === 'multi_year'
  ).map((p) => {
    const m = calculatePlanMetrics(p);
    return {
      id: p.id,
      label: `${brandMap[p.brandId]} · ${p.name}`,
      cycle: BILLING_CYCLE_LABELS[p.cycle],
      upfront: p.price,
      upfrontText: p.price !== null ? `¥${p.price}` : '官网结账页为准（三个月起购）',
      monthlyEq: m.monthlyEquivalent,
      monthlyEqText: m.monthlyEquivalent !== null ? `折合 ¥${m.monthlyEquivalent.toFixed(2)}/月` : '—'
    };
  });
  const maxUpfront = Math.max(...items.map((i) => i.upfront || 0), 1);
  return items.map((i) => ({
    ...i,
    pct: i.upfront ? Math.max(6, Math.round((i.upfront / maxUpfront) * 100)) : 12
  }));
});

// 07 不同每月流量需求的费用算例（严格由数据库实时读取，不硬编码价格）
const usageScenarios = computed(() => {
  const byId = Object.fromEntries(PLANS.map((p) => [p.id, p]));
  const air = byId['yunjing-air'];
  const core = byId['yunjing-core'];
  const yunfan = byId['bianjie-yunfan'];
  const baoyun = byId['baoyun-year-100g'];
  const mini = byId['wugui-mini'];
  const prime = byId['yunjing-prime'];
  const pro = byId['wugui-pro'];
  const xinghe = byId['bianjie-xinghe'];

  const air50Monthly = air?.price && air?.trafficGB ? ((air.price / air.trafficGB) * 50).toFixed(2) : '—';
  const yunfanMo = yunfan?.price ? (yunfan.price / 12).toFixed(2) : '—';
  const baoyunMo = baoyun?.price ? (baoyun.price / 12).toFixed(2) : '—';
  const xingheMo = xinghe?.price ? (xinghe.price / 3).toFixed(2) : '—';

  return [
    {
      need: '轻度 50GB / 月',
      optionA: `云镜 Air 不限时（¥${air?.price}/180GB）按 50GB/月均摊约 ¥${air50Monthly}/月`,
      optionB: `云镜 Core 月付 ¥${core?.price}/月（100GB，月底清零）`,
      note: '月耗低于 55GB 时，不限时包月均支出低于 18 元月付'
    },
    {
      need: '标准 100GB / 月',
      optionA: `云镜 Core 月付 ¥${core?.price}/月（月付试错门槛低）`,
      optionB: `边界云云帆 ¥${yunfan?.price}/年（折合 ¥${yunfanMo}/月）或宝云 ¥${baoyun?.price}/年（折合 ¥${baoyunMo}/月，限2台）`,
      note: '年付月均更低，但需一次性预付且承担全年周期敞口'
    },
    {
      need: '中度 200GB / 月',
      optionA: `乌龟加速 Mini ¥${mini?.price}/月（200G，每GB ¥0.144）`,
      optionB: `云镜 Prime ¥${prime?.price}/月（200GB，每GB ¥0.180）`,
      note: '乌龟加速 Mini 未计 8.8 折原价即低于云镜 Prime'
    },
    {
      need: '重度 500GB / 月',
      optionA: `乌龟加速 Pro ¥${pro?.price}/月（500G，约 ¥0.132/GB）`,
      optionB: `边界云星河 ¥${xinghe?.price}/季（每月500G，折合 ¥${xingheMo}/月）`,
      note: '高流量档位单价显著低于小流量入门档'
    }
  ];
});

// 08 8家品牌 7 项核心字段资料完整度
const disclosureCompleteness = computed(() =>
  BRANDS.map((b) => {
    const checks = [
      Boolean(b.lineType),
      Boolean(b.deviceLimit),
      Boolean(b.speedLimit),
      Boolean(b.trafficMultiplier),
      Boolean(b.aiSupport || b.streamingSupport),
      Boolean(b.clientSupport),
      Boolean(b.refundPolicy)
    ];
    const score = checks.filter(Boolean).length;
    return {
      id: b.id,
      name: b.name,
      score,
      total: checks.length,
      pct: Math.round((score / checks.length) * 100),
      deviceLabel: b.deviceLimit || '未明示',
      refundLabel: b.refundPolicy || '未明示'
    };
  })
);
</script>

<template>
  <section class="ruby-yb-charts" aria-label="2027机场价格观察报告可视化图表">
    <!-- 顶部动态统计摘要条（严格来自 28 档数据库） -->
    <div class="ruby-yb-kpi-strip">
      <div class="ruby-yb-kpi">
        <span>样本规模</span>
        <strong class="tabular-nums">{{ BRANDS.length }} 家品牌 · {{ PLANS.length }} 档套餐</strong>
      </div>
      <div class="ruby-yb-kpi">
        <span>明确月付（{{ monthlySummary.count }} 档）</span>
        <strong class="tabular-nums">最低 ¥{{ monthlySummary.min }} · 中位数 ¥{{ monthlySummary.median }} · 最高 ¥{{ monthlySummary.max }}</strong>
      </div>
      <div class="ruby-yb-kpi">
        <span>≤ ¥20 明确月付 / 明确流量月付</span>
        <strong class="tabular-nums">{{ monthlySummary.underOrEqual20 }} 档 / {{ monthlySummary.withKnownTraffic }} 档</strong>
      </div>
    </div>

    <div class="ruby-grid-2">
      <!-- 01 月付价格分布 -->
      <div class="ruby-card ruby-chart-card">
        <h3>01 月付价格分布（明确月付 {{ monthlySummary.count }} 档）</h3>
        <p class="ruby-chart-note">严格仅统计明确支持单月付的 11 档原价（18 至 98.8 元，中位数 36 元）；不含鲲鹏待确认周期档与年付月均折算。</p>
        <div class="ruby-bar-list">
          <div v-for="item in monthlyPlans" :key="item.id" class="ruby-bar-row">
            <div class="ruby-bar-meta">
              <span>{{ item.label }} <small>({{ item.trafficRaw }})</small></span>
              <strong class="tabular-nums">¥{{ item.price }}/月</strong>
            </div>
            <div class="ruby-bar-track">
              <div class="ruby-bar-fill" :style="{ width: `${Math.max(12, Math.round((item.price / monthlySummary.max) * 100))}%` }" />
            </div>
          </div>
        </div>
        <details class="ruby-chart-table-details">
          <summary>查看 01 无障碍 HTML 数据表</summary>
          <div class="ruby-table-wrap">
            <table class="ruby-table">
              <thead><tr><th>套餐</th><th>月付原价</th><th>流量标注</th></tr></thead>
              <tbody>
                <tr v-for="item in monthlyPlans" :key="item.id">
                  <td>{{ item.label }}</td>
                  <td class="tabular-nums">¥{{ item.price }}</td>
                  <td>{{ item.trafficRaw }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>

      <!-- 02 付款周期分布 -->
      <div class="ruby-card ruby-chart-card">
        <h3>02 付款周期分布（全部 28 档精确分类）</h3>
        <p class="ruby-chart-note">区分明确月付、明确季付、三个月起购（灯塔）、年付、三年付、一次性不限时与周期待确认（鲲鹏 5 档 + 乌龟企业版）。</p>
        <div class="ruby-bar-list">
          <div v-for="item in cycleBuckets" :key="item.id" class="ruby-bar-row">
            <div class="ruby-bar-meta">
              <span>{{ item.label }}</span>
              <strong class="tabular-nums">{{ item.count }} 档（{{ item.pct }}%）</strong>
            </div>
            <div class="ruby-bar-track">
              <div class="ruby-bar-fill ruby-bar-gold" :style="{ width: `${Math.max(8, Math.round((item.count / 11) * 100))}%` }" />
            </div>
          </div>
        </div>
        <details class="ruby-chart-table-details">
          <summary>查看 02 无障碍 HTML 数据表</summary>
          <div class="ruby-table-wrap">
            <table class="ruby-table">
              <thead><tr><th>付款周期分类</th><th>套餐档数</th><th>占样本比例</th></tr></thead>
              <tbody>
                <tr v-for="item in cycleBuckets" :key="item.id">
                  <td>{{ item.label }}</td>
                  <td class="tabular-nums">{{ item.count }}</td>
                  <td class="tabular-nums">{{ item.pct }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>

      <!-- 04 首次实际付款金额区间 -->
      <div class="ruby-card ruby-chart-card">
        <h3>04 首次实际付款金额分布（26 档明确实付总额）</h3>
        <p class="ruby-chart-note">按实际首次掏出金额分段统计（不含灯塔 2 档仅标月均约价的三个月起购套餐），直观呈现试错与预付资金敞口。</p>
        <div class="ruby-bar-list">
          <div v-for="item in upfrontBuckets" :key="item.id" class="ruby-bar-row">
            <div class="ruby-bar-meta">
              <span>{{ item.label }}</span>
              <strong class="tabular-nums">{{ item.count }} 档</strong>
            </div>
            <div class="ruby-bar-track">
              <div class="ruby-bar-fill" :style="{ width: `${item.pct}%` }" />
            </div>
          </div>
        </div>
        <details class="ruby-chart-table-details">
          <summary>查看 04 无障碍 HTML 数据表</summary>
          <div class="ruby-table-wrap">
            <table class="ruby-table">
              <thead><tr><th>首付区间</th><th>档数</th><th>包含套餐</th></tr></thead>
              <tbody>
                <tr v-for="item in upfrontBuckets" :key="item.id">
                  <td>{{ item.label }}</td>
                  <td class="tabular-nums">{{ item.count }}</td>
                  <td>{{ item.examples }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>

      <!-- 05 不限时流量包单价 -->
      <div class="ruby-card ruby-chart-card">
        <h3>05 一次性不限时流量包单价对照（4 档）</h3>
        <p class="ruby-chart-note">一次性流量包不折算为月付；按标称总价 ÷ 总流量从低到高排列，覆盖 ¥0.130/GB 至 ¥0.780/GB。</p>
        <div class="ruby-bar-list">
          <div v-for="item in oneTimeBars" :key="item.id" class="ruby-bar-row">
            <div class="ruby-bar-meta">
              <span>{{ item.brand }} · {{ item.name }}</span>
              <strong class="tabular-nums">¥{{ item.price }} / {{ item.traffic }}GB（{{ item.costText }}）</strong>
            </div>
            <div class="ruby-bar-track">
              <div class="ruby-bar-fill ruby-bar-gold" :style="{ width: `${item.pct}%` }" />
            </div>
          </div>
        </div>
        <details class="ruby-chart-table-details">
          <summary>查看 05 无障碍 HTML 数据表</summary>
          <div class="ruby-table-wrap">
            <table class="ruby-table">
              <thead><tr><th>品牌与套餐</th><th>一次性总额</th><th>总流量</th><th>每 GB 单价</th></tr></thead>
              <tbody>
                <tr v-for="item in oneTimeBars" :key="item.id">
                  <td>{{ item.brand }} · {{ item.name }}</td>
                  <td class="tabular-nums">¥{{ item.price }}</td>
                  <td class="tabular-nums">{{ item.traffic }} GB</td>
                  <td class="tabular-nums">{{ item.costText }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>

    <!-- 03 每 GB 标称成本 -->
    <div class="ruby-card ruby-chart-card" style="margin-top: 20px">
      <h3>03 每 GB 标称成本全览（仅纳入可核算套餐，从低到高）</h3>
      <p class="ruby-chart-note">缺失流量或缺失实付总额的套餐（如瞬云月付三档、云图月付/三年付、灯塔季付起购）不参与虚拟排序。</p>
      <div class="ruby-bar-list ruby-bar-grid">
        <div v-for="item in perGbBars" :key="item.id" class="ruby-bar-row">
          <div class="ruby-bar-meta">
            <span>{{ item.label }} <small>({{ item.cycle }})</small></span>
            <strong class="tabular-nums">{{ item.costText }}</strong>
          </div>
          <div class="ruby-bar-track">
            <div class="ruby-bar-fill" :style="{ width: `${item.pct}%` }" />
          </div>
        </div>
      </div>
      <details class="ruby-chart-table-details">
        <summary>查看 03 无障碍 HTML 数据表</summary>
        <div class="ruby-table-wrap">
          <table class="ruby-table">
            <thead><tr><th>套餐</th><th>周期</th><th>每 GB 标称成本</th><th>核算口径</th></tr></thead>
            <tbody>
              <tr v-for="item in perGbBars" :key="item.id">
                <td>{{ item.label }}</td>
                <td>{{ item.cycle }}</td>
                <td class="tabular-nums">{{ item.costText }}</td>
                <td>{{ item.basis }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </div>

    <!-- 06 年付与季度付款成本 -->
    <div class="ruby-card ruby-chart-card" style="margin-top: 20px">
      <h3>06 年付、季付与三年付预付成本对照</h3>
      <p class="ruby-chart-note">严格区分一次性实付总额与月均折算价；灯塔 Lite/Pro 三个月起购仅展示原资料月均约价，不虚构季付总额。</p>
      <div class="ruby-bar-list ruby-bar-grid">
        <div v-for="item in longCyclePlans" :key="item.id" class="ruby-bar-row">
          <div class="ruby-bar-meta">
            <span>{{ item.label }} <small>({{ item.cycle }})</small></span>
            <strong class="tabular-nums">{{ item.upfrontText }} · {{ item.monthlyEqText }}</strong>
          </div>
          <div class="ruby-bar-track">
            <div class="ruby-bar-fill ruby-bar-gold" :style="{ width: `${item.pct}%` }" />
          </div>
        </div>
      </div>
      <details class="ruby-chart-table-details">
        <summary>查看 06 无障碍 HTML 数据表</summary>
        <div class="ruby-table-wrap">
          <table class="ruby-table">
            <thead><tr><th>套餐</th><th>周期类型</th><th>一次性实付</th><th>月均折算</th></tr></thead>
            <tbody>
              <tr v-for="item in longCyclePlans" :key="item.id">
                <td>{{ item.label }}</td>
                <td>{{ item.cycle }}</td>
                <td class="tabular-nums">{{ item.upfrontText }}</td>
                <td class="tabular-nums">{{ item.monthlyEqText }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </div>

    <!-- 07 不同每月流量需求的费用算例 -->
    <div class="ruby-card ruby-chart-card" style="margin-top: 20px">
      <h3>07 不同每月流量需求的费用算例（按 1x 倍率原价口径）</h3>
      <p class="ruby-chart-note">基于收录真实套餐直接算出的四档月用量对照示例，不含限时优惠码折扣，结算价以官网为准。</p>
      <div class="ruby-table-wrap">
        <table class="ruby-table">
          <thead>
            <tr>
              <th>月度流量假设</th>
              <th>方案算例 A</th>
              <th>方案算例 B</th>
              <th>成本与风险提示</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in usageScenarios" :key="s.need">
              <td><strong>{{ s.need }}</strong></td>
              <td>{{ s.optionA }}</td>
              <td>{{ s.optionB }}</td>
              <td style="font-size: 0.84rem">{{ s.note }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 08 套餐资料完整程度 -->
    <div class="ruby-card ruby-chart-card" style="margin-top: 20px">
      <h3>08 套餐与品牌资料完整程度（7 项公开字段客观计数）</h3>
      <p class="ruby-chart-note">仅统计原始资料中线路、设备数、速率、倍率、AI/流媒体、客户端、退款 7 项字段是否明示，不构成服务质量评分。</p>
      <div class="ruby-bar-list ruby-bar-grid">
        <div v-for="item in disclosureCompleteness" :key="item.id" class="ruby-bar-row">
          <div class="ruby-bar-meta">
            <a :href="`/brands/${item.id}`">{{ item.name }}</a>
            <strong class="tabular-nums">{{ item.score }}/{{ item.total }} 项（{{ item.pct }}%）· 设备：{{ item.deviceLabel }}</strong>
          </div>
          <div class="ruby-bar-track">
            <div class="ruby-bar-fill ruby-bar-gold" :style="{ width: `${item.pct}%` }" />
          </div>
        </div>
      </div>
      <details class="ruby-chart-table-details">
        <summary>查看 08 无障碍 HTML 数据表</summary>
        <div class="ruby-table-wrap">
          <table class="ruby-table">
            <thead><tr><th>品牌</th><th>已明示字段</th><th>完整度</th><th>设备标注</th><th>退款标注</th></tr></thead>
            <tbody>
              <tr v-for="item in disclosureCompleteness" :key="item.id">
                <td><a :href="`/brands/${item.id}`">{{ item.name }}</a></td>
                <td class="tabular-nums">{{ item.score }} / {{ item.total }}</td>
                <td class="tabular-nums">{{ item.pct }}%</td>
                <td>{{ item.deviceLabel }}</td>
                <td>{{ item.refundLabel }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </div>
  </section>
</template>

<style scoped>
.ruby-yb-charts {
  margin: 24px 0 32px;
}
.ruby-yb-kpi-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
@media (max-width: 820px) {
  .ruby-yb-kpi-strip {
    grid-template-columns: 1fr;
  }
}
.ruby-yb-kpi {
  padding: 16px 18px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--gold-line);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ruby-yb-kpi span {
  font-size: 0.78rem;
  color: var(--text-muted);
}
.ruby-yb-kpi strong {
  font-size: 0.98rem;
  color: var(--accent-primary);
}
.ruby-chart-card h3 {
  margin: 0 0 6px;
  font-size: 1.08rem;
}
.ruby-chart-note {
  margin: 0 0 14px;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.ruby-bar-list {
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.ruby-bar-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 24px;
}
@media (max-width: 780px) {
  .ruby-bar-grid {
    grid-template-columns: 1fr;
  }
}
.ruby-bar-meta {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.83rem;
  margin-bottom: 4px;
}
.ruby-bar-meta small {
  color: var(--text-muted);
}
.ruby-bar-track {
  height: 8px;
  border-radius: 999px;
  background: var(--bg-muted);
  overflow: hidden;
}
.ruby-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #851d39 0%, #b33955 100%);
}
.ruby-bar-gold {
  background: linear-gradient(90deg, #a88240 0%, #d7b980 100%);
}
.ruby-chart-table-details {
  margin-top: 14px;
  font-size: 0.84rem;
}
.ruby-chart-table-details summary {
  cursor: pointer;
  color: var(--accent-primary);
  font-weight: 600;
  margin-bottom: 8px;
}
</style>
