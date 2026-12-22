<script setup lang="ts">
import { ref, computed } from 'vue';
import { FAQS, FAQ_CATEGORIES, type FaqCategory } from '@data/faq';

const selectedCat = ref<'all' | FaqCategory>('all');
const keyword = ref('');

const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  return FAQS.filter((item) => {
    if (selectedCat.value !== 'all' && item.category !== selectedCat.value) return false;
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.categoryLabel.toLowerCase().includes(q)
    );
  });
});
</script>

<template>
  <div class="ruby-faq-explorer">
    <div class="ruby-faq-controls">
      <input
        v-model="keyword"
        type="search"
        class="ruby-faq-search"
        placeholder="输入关键词即时检索 120 条 FAQ（如：云镜、优惠码、403、不限时、Claude）…"
        aria-label="检索FAQ"
      />
      <div class="ruby-faq-tabs">
        <button
          type="button"
          class="ruby-chip"
          :class="{ active: selectedCat === 'all' }"
          @click="selectedCat = 'all'"
        >
          全部（{{ FAQS.length }}）
        </button>
        <button
          v-for="cat in FAQ_CATEGORIES"
          :key="cat.id"
          type="button"
          class="ruby-chip"
          :class="{ active: selectedCat === cat.id }"
          @click="selectedCat = cat.id"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <div class="ruby-faq-count">当前显示 <strong class="tabular-nums">{{ filtered.length }}</strong> 条问答</div>

    <div class="ruby-faq-grid">
      <article v-for="item in filtered" :key="item.id" class="ruby-card ruby-faq-card">
        <div class="ruby-faq-card-head">
          <span class="ruby-tag">{{ item.categoryLabel }}</span>
          <span class="ruby-faq-id tabular-nums">{{ item.id.toUpperCase() }}</span>
        </div>
        <h3 class="ruby-faq-card-q">{{ item.question }}</h3>
        <p class="ruby-faq-card-a">{{ item.answer }}</p>
        <a :href="item.relatedUrl" class="ruby-faq-card-link">相关深度内容：{{ item.relatedLabel }} →</a>
      </article>
    </div>
  </div>
</template>

<style scoped>
.ruby-faq-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}
.ruby-faq-search {
  width: 100%;
  padding: 11px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 0.94rem;
}
.ruby-faq-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ruby-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 0.84rem;
  cursor: pointer;
}
.ruby-chip.active {
  background: var(--ruby-gem);
  color: #faf9f6;
  border-color: var(--champagne-gold);
}
.ruby-faq-count {
  font-size: 0.86rem;
  color: var(--text-muted);
  margin-bottom: 14px;
}
.ruby-faq-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
@media (max-width: 780px) {
  .ruby-faq-grid {
    grid-template-columns: 1fr;
  }
}
.ruby-faq-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ruby-faq-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.ruby-faq-id {
  font-size: 0.74rem;
  color: var(--text-muted);
}
.ruby-faq-card-q {
  margin: 0;
  font-size: 1.02rem;
  line-height: 1.45;
}
.ruby-faq-card-a {
  margin: 0;
  font-size: 0.88rem;
  color: var(--text-secondary);
  flex: 1;
}
.ruby-faq-card-link {
  font-size: 0.84rem;
  font-weight: 600;
}
</style>
