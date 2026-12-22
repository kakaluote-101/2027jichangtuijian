<script setup lang="ts">
import { computed } from 'vue';
import { BRAND_MAP } from '@data/brands';
import { getPlansByBrand, BILLING_CYCLE_LABELS } from '@data/plans';
import { calculatePlanMetrics, formatCostPerGB } from '@data/pricing';
import { COUPONS_BY_BRAND } from '@data/coupons';
import { AFFILIATE_LINKS } from '@data/affiliate';
import AffiliateLink from './AffiliateLink.vue';
import CouponCopyCard from './CouponCopyCard.vue';

const props = defineProps<{ brandId: string }>();

const brand = computed(() => BRAND_MAP[props.brandId]);
const plans = computed(() => getPlansByBrand(props.brandId));
const coupons = computed(() => COUPONS_BY_BRAND[props.brandId] || []);
const aff = computed(() => AFFILIATE_LINKS[props.brandId]);

// 8家品牌独立主题色与视觉头图梯度（V4.0 品牌档案差异化规格）
const BRAND_THEMES: Record<string, { bg: string; accent: string; badge: string }> = {
  wugui: {
    bg: 'linear-gradient(135deg, #063B2C 0%, #0D6E52 55%, #172A24 100%)',
    accent: '#E8C88F',
    badge: '翡翠绿 · 金色龟甲'
  },
  yunjing: {
    bg: 'linear-gradient(135deg, #082038 0%, #0F4C81 55%, #0B192C 100%)',
    accent: '#7DD3FC',
    badge: '冰蓝色 · 云层水晶'
  },
  bianjie: {
    bg: 'linear-gradient(135deg, #271E6B 0%, #581C87 58%, #1A133B 100%)',
    accent: '#C4B5FD',
    badge: '蓝紫地平线'
  },
  kunpeng: {
    bg: 'linear-gradient(135deg, #0C1E42 0%, #1D4ED8 55%, #09152E 100%)',
    accent: '#F8E8C9',
    badge: '深蓝 · 金色羽翼'
  },
  yuntu: {
    bg: 'linear-gradient(135deg, #0B3340 0%, #0E7490 55%, #07222B 100%)',
    accent: '#67E8F9',
    badge: '青蓝抽象地图'
  },
  dengta: {
    bg: 'linear-gradient(135deg, #071A2B 0%, #0369A1 55%, #051320 100%)',
    accent: '#E8C88F',
    badge: '深海灯塔光束'
  },
  shunyun: {
    bg: 'linear-gradient(135deg, #2B0F54 0%, #7E22CE 55%, #1A0933 100%)',
    accent: '#D8B4FE',
    badge: '紫色速度轨迹'
  },
  baoyun: {
    bg: 'linear-gradient(135deg, #064E3B 0%, #047857 55%, #052E24 100%)',
    accent: '#6EE7B7',
    badge: '翡翠色宝石'
  }
};

const theme = computed(() => BRAND_THEMES[props.brandId] || BRAND_THEMES.wugui);
</script>

<template>
  <section v-if="brand" class="ruby-brand-v4-wrap" data-pagefind-ignore>
    <!-- 品牌专属配色视觉头图 -->
    <div class="ruby-brand-banner" :style="{ background: theme.bg }">
      <div class="ruby-bb-left">
        <img :src="brand.logoPath" :alt="`${brand.name}标识`" width="64" height="64" />
        <div>
          <div class="ruby-bb-meta">
            <span class="ruby-bb-rank" :style="{ color: theme.accent }">编辑推荐 NO.0{{ brand.rank }}</span>
            <span class="ruby-bb-pill">{{ brand.planCount }} 档核验套餐</span>
            <span v-if="brand.foundedAt" class="ruby-bb-pill">{{ brand.foundedAt }}开业</span>
          </div>
          <p class="ruby-bb-tagline">{{ brand.tagline }}</p>
        </div>
      </div>
      <div class="ruby-bb-cta">
        <AffiliateLink :brand-id="brand.id" variant="gold" />
      </div>
    </div>

    <div class="ruby-card ruby-brand-body-card">
      <div class="ruby-bh-specs ruby-grid-2">
        <div><strong>线路架构：</strong>{{ brand.lineType || '资料未明示，详见官网' }}</div>
        <div><strong>设备限制：</strong>{{ brand.deviceLimit || '资料未明示，详见官网' }}</div>
        <div><strong>连接速率：</strong>{{ brand.speedLimit || '资料未明示，详见官网' }}</div>
        <div><strong>流量倍率：</strong>{{ brand.trafficMultiplier || '资料未明示，详见官网' }}</div>
        <div><strong>AI / 流媒体：</strong>{{ [brand.aiSupport, brand.streamingSupport].filter(Boolean).join('；') || '资料未明示，详见官网' }}</div>
        <div><strong>退款政策：</strong>{{ brand.refundPolicy || '资料未明示，详见官网' }}</div>
        <div v-if="brand.clientSupport"><strong>客户端支持：</strong>{{ brand.clientSupport }}</div>
        <div v-if="brand.community">
          <strong>官方渠道：</strong>
          <span v-if="brand.community.telegramGroup">群组 {{ brand.community.telegramGroup }}</span>
          <span v-if="brand.community.telegramSupport"> · 客服 {{ brand.community.telegramSupport }}</span>
        </div>
      </div>

      <p class="ruby-scope-bar">权益范围说明：{{ brand.scopeClarification }}</p>

      <div v-if="aff && !aff.clickable" class="ruby-ip-warning">
        <strong>访问安全提示：</strong>该入口采用纯 IP+端口地址，本站暂不提供一键直跳；如需访问请先确认浏览器证书与目标归属。原始核对地址：<code>{{ aff.rawUrl }}</code>
      </div>

      <div class="ruby-table-wrap" style="margin-top: 16px">
        <table class="ruby-table">
          <thead>
            <tr>
              <th>套餐档位</th>
              <th>付款周期</th>
              <th>价格口径</th>
              <th>标称流量</th>
              <th>每 GB 成本</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in plans" :key="p.id">
              <td><strong>{{ p.name }}</strong></td>
              <td><span class="ruby-tag">{{ BILLING_CYCLE_LABELS[p.cycle] }}</span></td>
              <td class="tabular-nums">{{ p.priceDisplay }}</td>
              <td class="tabular-nums">{{ p.trafficRaw || '见官网套餐页' }}</td>
              <td class="tabular-nums">{{ formatCostPerGB(calculatePlanMetrics(p)) }}</td>
              <td style="font-size: 0.82rem">{{ p.notes || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="coupons.length > 0" style="margin-top: 18px">
        <CouponCopyCard v-for="c in coupons" :key="c.id" :coupon="c" />
      </div>

      <p class="ruby-disclosure-inline">
        利益披露：本页“前往官网”按钮为推广入口，通过该链接注册不增加你的购买费用；编辑推荐顺序依据整理资料呈现，详见 <a href="/disclosure/">推广关系披露</a>。
      </p>
    </div>
  </section>
</template>

<style scoped>
.ruby-brand-v4-wrap {
  margin: 16px 0 28px;
}
.ruby-brand-banner {
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  padding: 24px 26px;
  color: #fcfbf9;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.ruby-bb-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.ruby-bb-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.ruby-bb-rank {
  font-weight: 800;
  font-size: 0.84rem;
  letter-spacing: 0.04em;
}
.ruby-bb-pill {
  font-size: 0.75rem;
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  color: #fcfbf9;
}
.ruby-bb-tagline {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 600;
  color: rgba(252, 251, 249, 0.92);
}
.ruby-brand-body-card {
  border-top: none;
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
}
.ruby-bh-specs {
  font-size: 0.88rem;
  color: var(--text-secondary);
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
}
.ruby-scope-bar {
  margin: 12px 0 0;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.ruby-ip-warning {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: rgba(165, 16, 53, 0.1);
  border: 1px solid var(--ruby-gem);
  font-size: 0.85rem;
  word-break: break-all;
}
.ruby-disclosure-inline {
  margin: 14px 0 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}
.ruby-disclosure-inline a {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
