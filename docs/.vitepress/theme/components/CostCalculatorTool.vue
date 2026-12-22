<script setup lang="ts">
import { ref, computed } from 'vue';
import { calculateCustomCost, formatYuan } from '@data/pricing';

const billingType = ref<'monthly' | 'quarterly' | 'yearly' | 'multi_year' | 'one_time'>('monthly');
const originalPrice = ref<number>(36);
const discountFactor = ref<number>(1);
const nominalTrafficGB = ref<number>(200);
const multiplier = ref<number>(1);
const actualUsedGB = ref<number>(120);

const cycleMonthsMap: Record<string, number | null> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
  multi_year: 36,
  one_time: null
};

const result = computed(() => {
  const months = cycleMonthsMap[billingType.value];
  const p = Number(originalPrice.value);
  const d = Number(discountFactor.value);
  const t = Number(nominalTrafficGB.value);
  const m = Number(multiplier.value);
  const u = Number(actualUsedGB.value);

  const totalNominalTraffic =
    months && billingType.value !== 'one_time' ? t * months : t;
  const totalActualUsed =
    months && billingType.value !== 'one_time' ? u * months : u;

  return calculateCustomCost({
    originalPrice: p,
    discountFactor: d,
    cycleMonths: months,
    nominalTrafficGB: totalNominalTraffic,
    multiplier: m,
    actualUsedGB: totalActualUsed
  });
});

function applyPreset(preset: 'yunjing-prime' | 'wugui-mini-88' | 'bianjie-yunfan' | 'shunyun-2000g') {
  if (preset === 'yunjing-prime') {
    billingType.value = 'monthly';
    originalPrice.value = 36;
    discountFactor.value = 1;
    nominalTrafficGB.value = 200;
    multiplier.value = 1;
    actualUsedGB.value = 140;
  } else if (preset === 'wugui-mini-88') {
    billingType.value = 'monthly';
    originalPrice.value = 28.8;
    discountFactor.value = 0.88;
    nominalTrafficGB.value = 200;
    multiplier.value = 1;
    actualUsedGB.value = 150;
  } else if (preset === 'bianjie-yunfan') {
    billingType.value = 'yearly';
    originalPrice.value = 189;
    discountFactor.value = 0.95;
    nominalTrafficGB.value = 100;
    multiplier.value = 1;
    actualUsedGB.value = 70;
  } else {
    billingType.value = 'one_time';
    originalPrice.value = 260;
    discountFactor.value = 1;
    nominalTrafficGB.value = 2000;
    multiplier.value = 1;
    actualUsedGB.value = 1200;
  }
}
</script>

<template>
  <div class="ruby-calc-card ruby-card">
    <div class="ruby-calc-presets">
      <span>快速载入样例：</span>
      <button type="button" class="ruby-chip" @click="applyPreset('yunjing-prime')">云镜 Prime 月付</button>
      <button type="button" class="ruby-chip" @click="applyPreset('wugui-mini-88')">乌龟 Mini + 8.8折</button>
      <button type="button" class="ruby-chip" @click="applyPreset('bianjie-yunfan')">边界云 云帆年付 + 95折</button>
      <button type="button" class="ruby-chip" @click="applyPreset('shunyun-2000g')">瞬云 2000G 不限时</button>
    </div>

    <div class="ruby-grid-3" style="margin-top: 16px">
      <label class="ruby-field">
        <span>付款周期类型</span>
        <select v-model="billingType">
          <option value="monthly">月付（1个月）</option>
          <option value="quarterly">季付（3个月）</option>
          <option value="yearly">年付（12个月）</option>
          <option value="multi_year">三年付（36个月）</option>
          <option value="one_time">一次性不限时（不折算月付）</option>
        </select>
      </label>

      <label class="ruby-field">
        <span>原始应付总额（元）</span>
        <input v-model.number="originalPrice" type="number" min="0" step="0.1" />
      </label>

      <label class="ruby-field">
        <span>折扣系数（1 = 无折扣，0.88 = 8.8折）</span>
        <input v-model.number="discountFactor" type="number" min="0.1" max="1" step="0.01" />
      </label>

      <label class="ruby-field">
        <span>{{ billingType === 'one_time' ? '总标称流量（GB）' : '每月标称流量（GB）' }}</span>
        <input v-model.number="nominalTrafficGB" type="number" min="0" step="10" />
      </label>

      <label class="ruby-field">
        <span>平均节点计费倍率（如 1、1.5、2）</span>
        <input v-model.number="multiplier" type="number" min="0.1" step="0.1" />
      </label>

      <label class="ruby-field">
        <span>{{ billingType === 'one_time' ? '预计总消耗流量（GB）' : '预计每月实际消耗（GB）' }}</span>
        <input v-model.number="actualUsedGB" type="number" min="0" step="10" />
      </label>
    </div>

    <div v-if="result.warnings.length > 0" class="ruby-calc-warn" role="alert">
      <div v-for="(w, idx) in result.warnings" :key="idx">⚠ {{ w }}</div>
    </div>

    <div class="ruby-calc-results ruby-grid-4" style="margin-top: 20px">
      <div class="ruby-metric-box">
        <span>优惠后应付总额</span>
        <strong class="tabular-nums">{{ formatYuan(result.discountedPrice) }}</strong>
      </div>
      <div class="ruby-metric-box">
        <span>折合月均成本</span>
        <strong class="tabular-nums">
          {{ billingType === 'one_time' ? '不适用（不限时包）' : formatYuan(result.monthlyCost) }}
        </strong>
      </div>
      <div class="ruby-metric-box">
        <span>倍率折算后可用总流量</span>
        <strong class="tabular-nums">
          {{ result.effectiveTrafficGB !== null ? `${result.effectiveTrafficGB} GB` : '—' }}
        </strong>
      </div>
      <div class="ruby-metric-box">
        <span>标称每 GB 成本</span>
        <strong class="tabular-nums">
          {{ result.nominalCostPerGB !== null ? `¥${result.nominalCostPerGB.toFixed(4)}/GB` : '—' }}
        </strong>
      </div>
      <div class="ruby-metric-box">
        <span>倍率调整后每 GB 成本</span>
        <strong class="tabular-nums">
          {{ result.effectiveCostPerGB !== null ? `¥${result.effectiveCostPerGB.toFixed(4)}/GB` : '—' }}
        </strong>
      </div>
      <div class="ruby-metric-box">
        <span>按实际用量每 GB 成本</span>
        <strong class="tabular-nums">
          {{ result.actualUsageCostPerGB !== null ? `¥${result.actualUsageCostPerGB.toFixed(4)}/GB` : '—' }}
        </strong>
      </div>
    </div>

    <p class="ruby-calc-note">
      口径说明：一次性不限时流量包不按月折算；若标称流量或实际用量为 0，对应单价返回“—”而非虚构零成本。
    </p>
  </div>
</template>

<style scoped>
.ruby-calc-presets {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.86rem;
}
.ruby-chip {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-muted);
  color: var(--text-primary);
  font-size: 0.82rem;
  cursor: pointer;
}
.ruby-chip:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}
.ruby-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.84rem;
  color: var(--text-secondary);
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
.ruby-metric-box {
  padding: 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ruby-metric-box span {
  font-size: 0.78rem;
  color: var(--text-muted);
}
.ruby-metric-box strong {
  font-size: 1.15rem;
  color: var(--accent-primary);
}
.ruby-calc-warn {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: rgba(165, 16, 53, 0.1);
  border: 1px solid var(--ruby-gem);
  color: var(--accent-primary);
  font-size: 0.84rem;
  font-weight: 600;
}
.ruby-calc-note {
  margin: 14px 0 0;
  font-size: 0.82rem;
  color: var(--text-muted);
}
</style>
