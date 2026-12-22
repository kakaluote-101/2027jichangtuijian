<script setup lang="ts">
import { computed } from 'vue';
import { AFFILIATE_LINKS, AFFILIATE_REL, AFFILIATE_TARGET } from '@data/affiliate';

const props = withDefaults(
  defineProps<{
    brandId: string;
    label?: string;
    variant?: 'primary' | 'gold' | 'outline' | 'text';
    size?: 'md' | 'sm';
  }>(),
  {
    variant: 'primary',
    size: 'md'
  }
);

const record = computed(() => AFFILIATE_LINKS[props.brandId]);
const buttonText = computed(() => props.label || (record.value ? `前往${record.value.brandName}官网` : '前往官网'));
const btnClass = computed(() => {
  if (props.variant === 'text') return 'ruby-aff-text-link';
  return [
    'ruby-btn',
    props.variant === 'gold'
      ? 'ruby-btn-gold'
      : props.variant === 'outline'
        ? 'ruby-btn-outline'
        : 'ruby-btn-primary',
    props.size === 'sm' ? 'ruby-btn-sm' : ''
  ];
});
</script>

<template>
  <template v-if="record">
    <a
      v-if="record.clickable"
      :href="record.rawUrl"
      :target="AFFILIATE_TARGET"
      :rel="AFFILIATE_REL"
      :class="btnClass"
      :data-affiliate-brand="record.brandId"
    >
      {{ buttonText }}
      <span aria-hidden="true">↗</span>
    </a>
    <a
      v-else
      :href="`/brands/${record.brandId}`"
      :class="variant === 'text' ? 'ruby-aff-text-link' : ['ruby-btn', 'ruby-btn-outline', size === 'sm' ? 'ruby-btn-sm' : '']"
      data-affiliate-paused="true"
    >
      查看套餐详情
    </a>
  </template>
</template>

<style scoped>
.ruby-aff-text-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
  color: var(--accent-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
