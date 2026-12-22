<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { getCouponLifecycle, type CouponRecord } from '@data/coupons';
import AffiliateLink from './AffiliateLink.vue';

const props = defineProps<{ coupon: CouponRecord }>();
const copied = ref(false);
const hydrated = ref(false);

onMounted(() => {
  hydrated.value = true;
});

const lifecycle = computed(() => {
  const refDate = hydrated.value ? undefined : new Date(`${props.coupon.verifiedAt}T12:00:00`);
  return getCouponLifecycle(props.coupon, refDate);
});

async function copyCode() {
  if (!lifecycle.value.isUsable) return;
  try {
    await navigator.clipboard.writeText(props.coupon.code);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2200);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="ruby-card ruby-coupon-card" :class="{ 'is-expired': lifecycle.isExpired }" :data-coupon-status="lifecycle.status">
    <div class="ruby-coupon-top">
      <div>
        <div class="ruby-coupon-badges">
          <span class="ruby-tag" :class="{ 'is-muted': lifecycle.isExpired }">
            {{ lifecycle.isExpired ? '历史活动归档' : coupon.discountLabel }}
          </span>
          <span class="ruby-status-pill" :data-status="lifecycle.status">{{ lifecycle.statusLabel }}</span>
          <span v-if="lifecycle.scopeUnconfirmed && lifecycle.status !== 'scope_unconfirmed'" class="ruby-status-pill" data-status="scope_unconfirmed">
            适用范围待确认
          </span>
        </div>
        <h3 class="ruby-coupon-brand">{{ coupon.brandName }} 优惠码</h3>
      </div>
      <span class="ruby-coupon-date">更新：{{ coupon.verifiedAt }}</span>
    </div>

    <div v-if="!lifecycle.isExpired" class="ruby-coupon-code-box">
      <code class="ruby-coupon-code">{{ coupon.code }}</code>
      <button type="button" class="ruby-btn ruby-btn-gold ruby-btn-sm" :disabled="!lifecycle.isUsable" @click="copyCode">
        {{ !lifecycle.isUsable ? '暂未开始' : copied ? '已复制 ✓' : '复制优惠码' }}
      </button>
    </div>
    <div v-else class="ruby-coupon-expired-box">
      <span>该限时优惠活动已过标注截止时间（{{ coupon.expiresAtRaw }}），此处仅作历史记录留档，不再作为当前有效优惠推荐。</span>
    </div>

    <ul class="ruby-coupon-meta">
      <li v-if="coupon.maxUsesPerAccount">使用次数：{{ coupon.maxUsesPerAccount }}</li>
      <li v-if="coupon.expiresAtRaw">截止时间：{{ coupon.expiresAtRaw }}（{{ lifecycle.timezoneNotice }}）</li>
      <li>状态口径：{{ coupon.verificationLabel }}</li>
      <li>适用说明：{{ coupon.scopeNote }}</li>
    </ul>

    <div class="ruby-coupon-actions">
      <AffiliateLink :brand-id="coupon.brandId" variant="primary" size="sm" />
      <a :href="`/brands/${coupon.brandId}`" class="ruby-btn ruby-btn-outline ruby-btn-sm">
        查看{{ coupon.brandName }}档案
      </a>
    </div>
  </div>
</template>

<style scoped>
.ruby-coupon-card {
  border-color: var(--gold-line);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ruby-coupon-card.is-expired {
  opacity: 0.84;
  border-color: var(--border-subtle);
}
.ruby-coupon-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.ruby-status-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: var(--bg-muted);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
}
.ruby-status-pill[data-status='active'] {
  background: rgba(13, 110, 82, 0.14);
  color: #0d6e52;
  border-color: rgba(13, 110, 82, 0.34);
}
.ruby-status-pill[data-status='expiring_soon'] {
  background: rgba(180, 83, 9, 0.14);
  color: #b45309;
  border-color: rgba(180, 83, 9, 0.35);
}
.ruby-status-pill[data-status='expired'] {
  background: rgba(107, 114, 128, 0.16);
  color: var(--text-muted);
}
.ruby-coupon-expired-box {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
  border: 1px solid var(--border-subtle);
  font-size: 0.85rem;
  color: var(--text-muted);
}
.ruby-coupon-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.ruby-coupon-brand {
  margin: 6px 0 0;
  font-size: 1.2rem;
}
.ruby-coupon-date {
  font-size: 0.78rem;
  color: var(--text-muted);
}
.ruby-coupon-code-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
  border: 1px dashed var(--champagne-gold);
}
.ruby-coupon-code {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 700;
  color: var(--accent-primary);
  word-break: break-all;
}
.ruby-coupon-meta {
  margin: 0;
  padding-left: 18px;
  font-size: 0.86rem;
  color: var(--text-secondary);
}
.ruby-coupon-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
