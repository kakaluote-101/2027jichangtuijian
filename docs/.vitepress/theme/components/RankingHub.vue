<script setup lang="ts">
import { ref, computed } from 'vue';
import { BRANDS } from '@data/brands';
import { PLANS, BILLING_CYCLE_LABELS, getPlansByBrand } from '@data/plans';
import { calculatePlanMetrics, formatCostPerGB } from '@data/pricing';
import { COUPONS } from '@data/coupons';
import AffiliateLink from './AffiliateLink.vue';
import CouponCopyCard from './CouponCopyCard.vue';

type QuickFilter = 'all' | 'monthly' | 'quarterly' | 'yearly' | 'one_time' | 'under20' | 'heavy';
const activeFilter = ref<QuickFilter>('all');

const brandMap = Object.fromEntries(BRANDS.map((b) => [b.id, b.name]));

const filteredPlans = computed(() => {
  return PLANS.filter((p) => {
    if (activeFilter.value === 'all') return true;
    if (activeFilter.value === 'monthly') return p.cycle === 'monthly';
    if (activeFilter.value === 'quarterly') return p.cycle === 'quarterly';
    if (activeFilter.value === 'yearly') return p.cycle === 'yearly' || p.cycle === 'multi_year';
    if (activeFilter.value === 'one_time') return p.cycle === 'one_time';
    if (activeFilter.value === 'under20') return p.price !== null && p.price <= 20;
    if (activeFilter.value === 'heavy') return p.trafficGB !== null && p.trafficGB >= 500;
    return true;
  });
});

const FILTER_TABS: Array<{ id: QuickFilter; label: string }> = [
  { id: 'all', label: '全部 28 档' },
  { id: 'monthly', label: '月付方案' },
  { id: 'quarterly', label: '季付方案' },
  { id: 'yearly', label: '年付/多年付' },
  { id: 'one_time', label: '一次性不限时' },
  { id: 'under20', label: '20元以内套餐' },
  { id: 'heavy', label: '500GB+ 大流量' }
];
</script>

<template>
  <div class="ruby-rank-hub">
    <!-- 年度排行榜专属主视觉 -->
    <section class="ruby-rank-hero">
      <div class="ruby-rank-eyebrow">2026年度回顾 · 2027编辑推荐榜单</div>
      <h1 class="ruby-rank-h1">2027机场排行榜</h1>
      <p class="ruby-rank-lead">
        完整汇总乌龟加速、云镜、边界云、鲲鹏加速、云图、灯塔、瞬云与宝云 8 家机场的 28 档真实套餐。本榜单为编辑推荐顺序与结构化参数对照，部分外部入口可能产生推广佣金，套餐条款以服务商结算页为准，不构成客观测速排名。
      </p>
    </section>

    <!-- 前三名重点展示 -->
    <section class="ruby-rank-top3 ruby-grid-3">
      <article v-for="b in BRANDS.slice(0, 3)" :key="b.id" class="ruby-card ruby-rtop-card">
        <div class="ruby-rtop-head">
          <img :src="b.logoPath" :alt="b.name" width="44" height="44" />
          <div>
            <span class="ruby-tag">NO.0{{ b.rank }}</span>
            <h3><a :href="b.profilePath">{{ b.name }}</a></h3>
          </div>
        </div>
        <p class="ruby-rtop-tag">{{ b.tagline }}</p>
        <div class="ruby-rtop-meta">
          <span>代表入门：<strong>{{ getPlansByBrand(b.id)[0]?.priceDisplay }}</strong></span>
          <span>客户端：{{ b.clientSupport || '通用订阅' }}</span>
        </div>
        <div class="ruby-rtop-actions">
          <AffiliateLink :brand-id="b.id" variant="primary" size="sm" label="前往官网" />
          <a :href="b.profilePath" class="ruby-btn ruby-btn-outline ruby-btn-sm">深度档案</a>
        </div>
      </article>
    </section>

    <!-- 28档套餐快速多维筛选 -->
    <section style="margin-top: 32px">
      <h2>28 档套餐快捷筛选</h2>
      <div class="ruby-filter-tabs" role="tablist" aria-label="套餐快捷筛选">
        <button
          v-for="t in FILTER_TABS"
          :key="t.id"
          type="button"
          role="tab"
          :aria-selected="activeFilter === t.id"
          class="ruby-ftab"
          :class="{ active: activeFilter === t.id }"
          @click="activeFilter = t.id"
        >
          {{ t.label }}
        </button>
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
              <th>设备与说明</th>
              <th>品牌档案</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in filteredPlans" :key="p.id">
              <td><a :href="`/brands/${p.brandId}`">{{ brandMap[p.brandId] }}</a></td>
              <td><strong>{{ p.name }}</strong></td>
              <td>{{ BILLING_CYCLE_LABELS[p.cycle] }}</td>
              <td class="tabular-nums"><strong>{{ p.priceDisplay }}</strong></td>
              <td class="tabular-nums">{{ p.trafficRaw || '见官网' }}</td>
              <td class="tabular-nums">{{ formatCostPerGB(calculatePlanMetrics(p)) }}</td>
              <td style="font-size: 0.82rem">{{ p.deviceLimit || p.notes || '—' }}</td>
              <td><a :href="`/brands/${p.brandId}`">查看详情</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 优惠活动 -->
    <section style="margin-top: 36px">
      <h2>当前收录优惠码</h2>
      <div class="ruby-grid-2">
        <CouponCopyCard v-for="c in COUPONS" :key="c.id" :coupon="c" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.ruby-rank-hero {
  padding: 32px 28px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, #2e0714 0%, #580d26 55%, #1d060d 100%);
  color: #fcfbf9;
  border: 1px solid rgba(232, 200, 143, 0.34);
  margin-bottom: 24px;
}
.ruby-rank-eyebrow {
  font-size: 0.8rem;
  font-weight: 700;
  color: #e8c88f;
  margin-bottom: 8px;
}
.ruby-rank-h1 {
  color: #fcfbf9;
  margin: 0 0 10px;
  font-size: clamp(1.75rem, 3vw, 2.5rem);
}
.ruby-rank-lead {
  color: rgba(252, 251, 249, 0.86);
  margin: 0;
  max-width: 780px;
  font-size: 0.96rem;
}
.ruby-rtop-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ruby-rtop-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ruby-rtop-head h3 {
  margin: 4px 0 0;
  font-size: 1.2rem;
}
.ruby-rtop-tag {
  margin: 0;
  font-size: 0.86rem;
  color: var(--text-secondary);
}
.ruby-rtop-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.ruby-rtop-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
}
.ruby-filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0 16px;
}
.ruby-ftab {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}
.ruby-ftab.active {
  background: var(--ruby-deep);
  color: #f8e8c9;
  border-color: var(--champagne-gold);
}
</style>
