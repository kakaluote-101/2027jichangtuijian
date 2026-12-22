<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ (e: 'close'): void }>();

const query = ref('');
const loading = ref(false);
const unavailable = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);
const totalMatches = ref(0);
const results = ref<Array<{ url: string; title: string; excerpt: string }>>([]);

let pagefindModule: any = null;

async function ensurePagefind() {
  if (pagefindModule) return pagefindModule;
  try {
    const modPath = '/pagefind/pagefind.js';
    pagefindModule = await import(/* @vite-ignore */ modPath);
    if (pagefindModule?.init) {
      await pagefindModule.init();
    }
    return pagefindModule;
  } catch {
    unavailable.value = true;
    return null;
  }
}

function normalizeCleanUrl(raw: string): string {
  if (!raw || raw === '/index.html') return '/';
  if (raw.endsWith('/index.html')) return raw.slice(0, -'index.html'.length);
  if (raw.endsWith('.html')) return raw.slice(0, -'.html'.length);
  return raw;
}

async function runSearch() {
  const q = query.value.trim();
  if (!q) {
    results.value = [];
    totalMatches.value = 0;
    return;
  }
  loading.value = true;
  const pf = await ensurePagefind();
  if (!pf) {
    loading.value = false;
    return;
  }
  try {
    const res = await pf.search(q);
    totalMatches.value = res.results.length;
    const slice = res.results.slice(0, 12);
    const items = await Promise.all(slice.map((r: any) => r.data()));
    results.value = items.map((item: any) => ({
      url: normalizeCleanUrl(item.url),
      title: item.meta?.title || normalizeCleanUrl(item.url),
      excerpt: item.excerpt || ''
    }));
  } catch {
    results.value = [];
    totalMatches.value = 0;
  } finally {
    loading.value = false;
  }
}

watch(
  () => props.open,
  async (val) => {
    if (val) {
      await nextTick();
      inputRef.value?.focus();
    }
  }
);
</script>

<template>
  <div
    v-if="open"
    class="ruby-search-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="站内中文全文检索"
    @click.self="emit('close')"
  >
    <div class="ruby-search-box">
      <div class="ruby-search-head">
        <input
          ref="inputRef"
          v-model="query"
          type="search"
          class="ruby-search-input"
          placeholder="搜索品牌（乌龟加速、云镜）、客户端（Clash）或问题（节点超时）…"
          aria-label="输入搜索关键词"
          @input="runSearch"
        />
        <button type="button" class="ruby-icon-btn" aria-label="关闭搜索" @click="emit('close')">
          ✕
        </button>
      </div>

      <div class="ruby-search-body">
        <div v-if="unavailable" class="ruby-search-empty">
          当前为本地开发模式，请在静态构建预览中体验全文检索。
        </div>
        <div v-else-if="loading" class="ruby-search-empty">正在检索正文内容…</div>
        <div v-else-if="!query.trim()" class="ruby-search-empty">
          热门搜索：乌龟加速、云镜、边界云、不限时机场、Clash、IEPL、节点超时
        </div>
        <div v-else-if="results.length === 0" class="ruby-search-empty">
          未找到与“{{ query }}”匹配的内容，可缩短关键词或浏览 <a href="/faq/" @click="emit('close')">120条高频FAQ</a>。
        </div>
        <template v-else>
          <div class="ruby-search-stats" data-search-stats>
            共命中 <strong class="tabular-nums">{{ totalMatches }}</strong> 条结果，当前展示前
            <strong class="tabular-nums">{{ results.length }}</strong> 条
          </div>
          <ul class="ruby-search-list">
            <li v-for="item in results" :key="item.url">
              <a :href="item.url" class="ruby-search-item" @click="emit('close')">
                <div class="ruby-search-item-title">{{ item.title }}</div>
                <div class="ruby-search-item-excerpt" v-html="item.excerpt" />
              </a>
            </li>
          </ul>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ruby-search-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(19, 11, 15, 0.7);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 72px 16px 24px;
}
.ruby-search-box {
  width: min(680px, 100%);
  max-height: 78vh;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.ruby-search-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-subtle);
}
.ruby-search-input {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  font-size: 0.96rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-page);
  color: var(--text-primary);
}
.ruby-search-body {
  overflow-y: auto;
  padding: 12px 16px 18px;
}
.ruby-search-stats {
  font-size: 0.84rem;
  color: var(--text-muted);
  margin-bottom: 10px;
}
.ruby-search-empty {
  padding: 20px 8px;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.9rem;
}
.ruby-search-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ruby-search-item {
  display: block;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-page);
  color: var(--text-primary);
}
.ruby-search-item:hover {
  border-color: var(--champagne-gold);
}
.ruby-search-item-title {
  font-weight: 700;
  margin-bottom: 4px;
}
.ruby-search-item-excerpt {
  font-size: 0.84rem;
  color: var(--text-secondary);
}
</style>
