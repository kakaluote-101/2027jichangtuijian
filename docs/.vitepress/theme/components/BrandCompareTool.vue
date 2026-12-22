<script setup lang="ts">
import { ref, computed } from 'vue';
import { BRANDS } from '@data/brands';
import { getPlansByBrand } from '@data/plans';
import { COUPONS_BY_BRAND } from '@data/coupons';
import AffiliateLink from './AffiliateLink.vue';

const selectedIds = ref<string[]>(['wugui', 'yunjing', 'bianjie']);

function toggleBrand(id: string) {
  if (selectedIds.value.includes(id)) {
    if (selectedIds.value.length > 1) {
      selectedIds.value = selectedIds.value.filter((x) => x !== id);
    }
  } else if (selectedIds.value.length < 4) {
    selectedIds.value = [...selectedIds.value, id];
  }
}

const comparedBrands = computed(() =>
  selectedIds.value.map((id) => BRANDS.find((b) => b.id === id)!).filter(Boolean)
);
</script>

<template>
  <div class="ruby-compare-box">
    <div class="ruby-compare-picker">
      <div class="ruby-picker-label">选择 1–4 家品牌进行横向对比（已选 {{ selectedIds.length }}/4）：</div>
      <div class="ruby-picker-chips">
        <button
          v-for="b in BRANDS"
          :key="b.id"
          type="button"
          class="ruby-chip"
          :class="{ active: selectedIds.includes(b.id) }"
          :disabled="!selectedIds.includes(b.id) && selectedIds.length >= 4"
          @click="toggleBrand(b.id)"
        >
          0{{ b.rank }} {{ b.name }}
        </button>
      </div>
    </div>

    <div class="ruby-table-wrap">
      <table class="ruby-table">
        <thead>
          <tr>
            <th style="width: 140px">对比维度</th>
            <th v-for="b in comparedBrands" :key="b.id">
              <a :href="b.profilePath">{{ b.name }}</a>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>编辑推荐序号</th>
            <td v-for="b in comparedBrands" :key="b.id" class="tabular-nums">NO.0{{ b.rank }}</td>
          </tr>
          <tr>
            <th>套餐档位明细</th>
            <td v-for="b in comparedBrands" :key="b.id">
              <div v-for="p in getPlansByBrand(b.id)" :key="p.id" style="margin-bottom: 4px; font-size: 0.84rem">
                <strong>{{ p.name }}</strong>：{{ p.priceDisplay }}
                <span v-if="p.trafficRaw">（{{ p.trafficRaw }}）</span>
              </div>
            </td>
          </tr>
          <tr>
            <th>线路资料</th>
            <td v-for="b in comparedBrands" :key="b.id">{{ b.lineType || '原资料未明确' }}</td>
          </tr>
          <tr>
            <th>设备限制</th>
            <td v-for="b in comparedBrands" :key="b.id">{{ b.deviceLimit || '原资料未明确' }}</td>
          </tr>
          <tr>
            <th>速率标注</th>
            <td v-for="b in comparedBrands" :key="b.id">{{ b.speedLimit || '原资料未明确' }}</td>
          </tr>
          <tr>
            <th>流量倍率</th>
            <td v-for="b in comparedBrands" :key="b.id">{{ b.trafficMultiplier || '原资料未明确' }}</td>
          </tr>
          <tr>
            <th>AI / 流媒体</th>
            <td v-for="b in comparedBrands" :key="b.id">
              {{ [b.aiSupport, b.streamingSupport].filter(Boolean).join('；') || '原资料未明确' }}
            </td>
          </tr>
          <tr>
            <th>客户端支持</th>
            <td v-for="b in comparedBrands" :key="b.id">{{ b.clientSupport || '通用订阅（详见官网）' }}</td>
          </tr>
          <tr>
            <th>优惠活动</th>
            <td v-for="b in comparedBrands" :key="b.id">
              <template v-if="COUPONS_BY_BRAND[b.id]?.length">
                <div v-for="c in COUPONS_BY_BRAND[b.id]" :key="c.id">
                  <code>{{ c.code }}</code>（{{ c.discountLabel }}）
                </div>
              </template>
              <span v-else>原资料未提供优惠码</span>
            </td>
          </tr>
          <tr>
            <th>退款政策</th>
            <td v-for="b in comparedBrands" :key="b.id">{{ b.refundPolicy || '原资料未明确' }}</td>
          </tr>
          <tr>
            <th>官网入口</th>
            <td v-for="b in comparedBrands" :key="b.id">
              <AffiliateLink :brand-id="b.id" variant="primary" size="sm" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ruby-compare-box {
  margin: 24px 0;
}
.ruby-compare-picker {
  padding: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  margin-bottom: 16px;
}
.ruby-picker-label {
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 10px;
}
.ruby-picker-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ruby-chip {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  color: var(--text-primary);
  font-size: 0.86rem;
  cursor: pointer;
}
.ruby-chip.active {
  background: var(--ruby-gem);
  color: #faf9f6;
  border-color: var(--champagne-gold);
}
.ruby-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
