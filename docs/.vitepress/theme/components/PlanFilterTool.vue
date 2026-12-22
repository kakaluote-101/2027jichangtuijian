<script setup lang="ts">
import { ref, computed } from 'vue';
import { BRANDS } from '@data/brands';
import { PLANS, BILLING_CYCLE_ORDER, BILLING_CYCLE_LABELS, type BillingCycle } from '@data/plans';
import { calculatePlanMetrics, formatYuan } from '@data/pricing';
import AffiliateLink from './AffiliateLink.vue';

const selectedCycle = ref<string>('all');
const selectedBrand = ref<string>('all');
const maxBudget = ref<string>('');
const minTraffic = ref<string>('');

const brandMap = Object.fromEntries(BRANDS.map((b) => [b.id, b.name]));

const filteredPlans = computed(() => {
  const maxB = maxBudget.value !== '' ? Number(maxBudget.value) : null;
  const minT = minTraffic.value !== '' ? Number(minTraffic.value) : null;

  return PLANS.filter((p) => {
    if (selectedCycle.value !== 'all' && p.cycle !== selectedCycle.value) return false;
    if (selectedBrand.value !== 'all' && p.brandId !== selectedBrand.value) return false;
    if (maxB !== null && !Number.isNaN(maxB)) {
      const cmpPrice = p.price ?? p.monthlyApproxPrice;
      if (cmpPrice === null || cmpPrice > maxB) return false;
    }
    if (minT !== null && !Number.isNaN(minT)) {
      if (p.trafficGB === null || p.trafficGB < minT) return false;
    }
    return true;
  }).sort((a, b) => {
    const cDiff = BILLING_CYCLE_ORDER.indexOf(a.cycle) - BILLING_CYCLE_ORDER.indexOf(b.cycle);
    if (cDiff !== 0) return cDiff;
    return (a.price ?? a.monthlyApproxPrice ?? 99999) - (b.price ?? b.monthlyApproxPrice ?? 99999);
  });
});

function resetFilters() {
  selectedCycle.value = 'all';
  selectedBrand.value = 'all';
  maxBudget.value = '';
  minTraffic.value = '';
}
</script>

<template>
  <div class="ruby-tool-box">
    <div class="ruby-filter-bar">
      <label class="ruby-field">
        <span>付款周期</span>
        <select v-model="selectedCycle">
          <option value="all">全部周期（{{ PLANS.length }}档）</option>
          <option v-for="c in BILLING_CYCLE_ORDER" :key="c" :value="c">
            {{ BILLING_CYCLE_LABELS[c as BillingCycle] }}
          </option>
        </select>
      </label>

      <label class="ruby-field">
        <span>品牌筛选</span>
        <select v-model="selectedBrand">
          <option value="all">全部 8 家品牌</option>
          <option v-for="b in BRANDS" :key="b.id" :value="b.id">{{ b.name }}</option>
        </select>
      </label>

      <label class="ruby-field">
        <span>预算上限（元）</span>
        <input v-model="maxBudget" type="number" min="0" placeholder="如 50" />
      </label>

      <label class="ruby-field">
        <span>最低标称流量（GB）</span>
        <input v-model="minTraffic" type="number" min="0" placeholder="如 100" />
      </label>

      <button type="button" class="ruby-btn ruby-btn-outline ruby-btn-sm" @click="resetFilters">
        重置条件
      </button>
    </div>

    <div class="ruby-filter-summary">
      当前匹配 <strong class="tabular-nums">{{ filteredPlans.length }}</strong> / {{ PLANS.length }} 档套餐（仅按用户所选条件过滤，不改变首页编辑推荐顺序）。
    </div>

    <div class="ruby-table-wrap">
      <table class="ruby-table">
        <thead>
          <tr>
            <th>品牌</th>
            <th>套餐名称</th>
            <th>周期分组</th>
            <th>价格口径</th>
            <th>标称流量</th>
            <th>每 GB 成本</th>
            <th>备注</th>
            <th>入口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredPlans.length === 0">
            <td colspan="8" style="text-align: center; padding: 24px">
              没有符合当前条件的套餐，请放宽预算或流量阈值后重试。
            </td>
          </tr>
          <tr v-for="p in filteredPlans" :key="p.id">
            <td><a :href="`/brands/${p.brandId}`">{{ brandMap[p.brandId] }}</a></td>
            <td><strong>{{ p.name }}</strong></td>
            <td><span class="ruby-tag">{{ BILLING_CYCLE_LABELS[p.cycle] }}</span></td>
            <td class="tabular-nums">{{ p.priceDisplay }}</td>
            <td class="tabular-nums">{{ p.trafficRaw || '原资料未分档标注' }}</td>
            <td class="tabular-nums">
              {{ calculatePlanMetrics(p).costPerGB !== null ? `${formatYuan(calculatePlanMetrics(p).costPerGB)}/GB` : '—' }}
            </td>
            <td style="font-size: 0.82rem">{{ p.notes || '—' }}</td>
            <td><AffiliateLink :brand-id="p.brandId" variant="text" label="前往官网" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ruby-tool-box {
  margin: 24px 0;
}
.ruby-filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 14px;
  padding: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  margin-bottom: 14px;
}
.ruby-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.84rem;
  color: var(--text-secondary);
  min-width: 150px;
  flex: 1;
}
.ruby-field select,
.ruby-field input {
  padding: 9px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  color: var(--text-primary);
  font-size: 0.9rem;
}
.ruby-filter-summary {
  font-size: 0.88rem;
  color: var(--text-muted);
  margin-bottom: 12px;
}
</style>
