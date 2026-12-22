<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import { useData, useRoute } from 'vitepress';
import { ARTICLES } from '@data/articles';
import { BRANDS } from '@data/brands';

const { frontmatter, page } = useData();
const route = useRoute();

interface TocItem {
  id: string;
  text: string;
  level: number;
}

const toc = ref<TocItem[]>([]);
const activeHeading = ref('');
const readProgress = ref(0);
const mobileTocOpen = ref(false);

const sectionKey = computed(() => {
  const seg = route.path.split('/').filter(Boolean)[0] || 'guides';
  return seg;
});

const isBrandPage = computed(() => sectionKey.value === 'brands' && route.path !== '/brands/');

const leftNavTitle = computed(() => {
  if (isBrandPage.value) return '8家收录品牌档案';
  const map: Record<string, string> = {
    guides: '选购指南与深度评测',
    technology: '网络技术专栏',
    clients: '客户端与订阅教程',
    ai: 'AI工具与流媒体',
    troubleshooting: '故障排查手册',
    topics: '八大选购专题'
  };
  return map[sectionKey.value] || '本栏目导航';
});

const leftNavItems = computed(() => {
  if (isBrandPage.value) {
    return BRANDS.map((b) => ({
      label: `${String(b.rank).padStart(2, '0')} ${b.name}`,
      href: b.profilePath
    }));
  }
  const sameSection = ARTICLES.filter((a) => a.section === sectionKey.value);
  if (sameSection.length > 0) {
    return sameSection.map((a) => ({ label: a.title, href: a.path }));
  }
  return ARTICLES.slice(0, 8).map((a) => ({ label: a.title, href: a.path }));
});

const readMinutes = ref(6);
function formatDateOnly(val: unknown): string {
  if (!val) return '2026-12-20';
  const s = String(val);
  const m = s.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : s;
}

const showBackTop = ref(false);

const prevNext = computed(() => {
  const current = route.path.replace(/\.html$/, '');
  const idx = ARTICLES.findIndex((a) => a.path === current);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ARTICLES[idx - 1] : null,
    next: idx < ARTICLES.length - 1 ? ARTICLES[idx + 1] : null
  };
});

function scrollToTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

const relatedArticles = computed(() => {
  const current = route.path.replace(/\.html$/, '');
  return ARTICLES.filter((a) => a.path !== current && a.section === sectionKey.value).slice(0, 4);
});

function estimateReadingTime() {
  if (typeof document === 'undefined') return;
  const text = document.querySelector('.ruby-prose')?.textContent || '';
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  readMinutes.value = Math.max(2, Math.round(cjk / 420));
}

function collectHeadings() {
  if (typeof document === 'undefined') return;
  const nodes = document.querySelectorAll('.ruby-prose h2, .ruby-prose h3');
  const items: TocItem[] = [];
  nodes.forEach((el) => {
    if (el.id) {
      items.push({
        id: el.id,
        text: (el.textContent || '').replace(/#$/, '').trim(),
        level: el.tagName === 'H2' ? 2 : 3
      });
    }
  });
  toc.value = items;
  if (items.length > 0) activeHeading.value = items[0].id;
}

function updateScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  showBackTop.value = window.scrollY > 560;
  const articleEl = document.querySelector('.ruby-article-main') as HTMLElement | null;
  if (articleEl) {
    const rect = articleEl.getBoundingClientRect();
    const total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.6);
    const passed = Math.max(0, -rect.top);
    readProgress.value = Math.min(100, Math.round((passed / total) * 100));
  }

  for (let i = toc.value.length - 1; i >= 0; i--) {
    const el = document.getElementById(toc.value[i].id);
    if (el && el.getBoundingClientRect().top <= 120) {
      activeHeading.value = toc.value[i].id;
      break;
    }
  }
}

watch(
  () => route.path,
  async () => {
    mobileTocOpen.value = false;
    await nextTick();
    collectHeadings();
    estimateReadingTime();
    updateScroll();
  }
);

onMounted(() => {
  collectHeadings();
  estimateReadingTime();
  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScroll);
});
</script>

<template>
  <div class="ruby-article-shell">
    <!-- 左栏：栏目导航（受父容器约束的 sticky，绝不覆盖页脚） -->
    <aside class="ruby-sidebar-left" aria-label="栏目导航" data-pagefind-ignore>
      <div class="ruby-side-card">
        <div class="ruby-side-title">{{ leftNavTitle }}</div>
        <nav class="ruby-side-list">
          <a
            v-for="item in leftNavItems"
            :key="item.href"
            :href="item.href"
            class="ruby-side-link"
            :class="{ active: route.path.replace(/\.html$/, '') === item.href }"
          >
            {{ item.label }}
          </a>
        </nav>
      </div>
    </aside>

    <!-- 中栏：核心正文 -->
    <article class="ruby-article-main" data-pagefind-body>
      <nav class="ruby-breadcrumb" aria-label="面包屑导航" data-pagefind-ignore>
        <a href="/">首页</a>
        <span>/</span>
        <a :href="`/${sectionKey}/`">{{ leftNavTitle }}</a>
        <span>/</span>
        <span aria-current="page">{{ frontmatter.title || page.title }}</span>
      </nav>

      <!-- 移动端折叠目录（始终渲染占位避免水合后 CLS 跳动） -->
      <div class="ruby-mobile-toc" data-pagefind-ignore>
        <button
          type="button"
          class="ruby-mobile-toc-btn"
          :aria-expanded="mobileTocOpen"
          @click="mobileTocOpen = !mobileTocOpen"
        >
          <span>本文章节目录{{ toc.length > 0 ? `（${toc.length} 节）` : '' }}</span>
          <span>{{ mobileTocOpen ? '收起 ▲' : '展开 ▼' }}</span>
        </button>
        <ul v-show="mobileTocOpen && toc.length > 0" class="ruby-mobile-toc-list">
          <li v-for="h in toc" :key="h.id" :class="{ indent: h.level === 3 }">
            <a :href="`#${h.id}`" @click="mobileTocOpen = false">{{ h.text }}</a>
          </li>
        </ul>
      </div>

      <header class="ruby-article-hero-banner" data-pagefind-ignore>
        <div class="ruby-article-meta-bar">
          <span v-if="frontmatter.category" class="ruby-tag">{{ frontmatter.category }}</span>
          <span class="ruby-meta-item">发布：{{ formatDateOnly(frontmatter.publishedAt) }}</span>
          <span class="ruby-meta-item">更新：{{ formatDateOnly(frontmatter.updatedAt) }}</span>
          <span class="ruby-meta-item tabular-nums">预计阅读约 {{ readMinutes }} 分钟</span>
        </div>
        <p v-if="frontmatter.description" class="ruby-article-summary-lead">
          <strong>核心摘要：</strong>{{ frontmatter.description }}
        </p>
      </header>

      <div class="ruby-prose">
        <Content />
      </div>

      <nav v-if="prevNext.prev || prevNext.next" class="ruby-prev-next" aria-label="上下篇导航" data-pagefind-ignore>
        <a v-if="prevNext.prev" :href="prevNext.prev.path" class="ruby-pn-card">
          <span>← 上一篇</span>
          <strong>{{ prevNext.prev.title }}</strong>
        </a>
        <div v-else />
        <a v-if="prevNext.next" :href="prevNext.next.path" class="ruby-pn-card ruby-pn-next">
          <span>下一篇 →</span>
          <strong>{{ prevNext.next.title }}</strong>
        </a>
      </nav>

      <section v-if="relatedArticles.length > 0" class="ruby-related-box" data-pagefind-ignore>
        <h2 class="ruby-related-title">延伸阅读与相关指南</h2>
        <div class="ruby-grid-2">
          <a
            v-for="rel in relatedArticles"
            :key="rel.path"
            :href="rel.path"
            class="ruby-related-card"
          >
            <div class="ruby-related-tag">{{ rel.groupLabel }}</div>
            <div class="ruby-related-name">{{ rel.title }}</div>
          </a>
        </div>
      </section>
    </article>

    <!-- 右栏：动态目录与阅读进度（严格置于三栏容器内，绝不漂浮覆盖页脚） -->
    <aside class="ruby-sidebar-right" aria-label="文章目录与阅读进度" data-pagefind-ignore>
      <div class="ruby-side-card">
        <div class="ruby-progress-row">
          <span class="ruby-side-title" style="margin: 0">本文目录</span>
          <span class="ruby-progress-pct tabular-nums">{{ readProgress }}%</span>
        </div>
        <div class="ruby-progress-track" aria-hidden="true">
          <div class="ruby-progress-fill" :style="{ width: `${readProgress}%` }" />
        </div>
        <nav v-if="toc.length > 0" class="ruby-toc-nav">
          <a
            v-for="h in toc"
            :key="h.id"
            :href="`#${h.id}`"
            class="ruby-toc-link"
            :class="{ active: activeHeading === h.id, 'is-h3': h.level === 3 }"
          >
            {{ h.text }}
          </a>
        </nav>
        <div class="ruby-side-quick">
          <a href="/plans/">查看 28 档套餐表 →</a>
          <a href="/tools/">打开每 GB 费用计算器 →</a>
          <a href="/compare/">对比最多 4 家品牌 →</a>
          <button v-if="showBackTop" type="button" class="ruby-backtop-btn" @click="scrollToTop">
            ↑ 返回顶部
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.ruby-side-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 16px;
}
.ruby-side-title {
  font-family: var(--font-serif);
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 12px;
}
.ruby-side-list,
.ruby-toc-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ruby-side-link,
.ruby-toc-link {
  display: block;
  padding: 6px 8px;
  border-radius: 6px;
  font-size: 0.84rem;
  line-height: 1.45;
  color: var(--text-secondary);
  overflow-wrap: break-word;
}
.ruby-side-link:hover,
.ruby-toc-link:hover,
.ruby-side-link.active,
.ruby-toc-link.active {
  background: var(--accent-soft);
  color: var(--accent-primary);
  font-weight: 600;
}
.ruby-toc-link.is-h3 {
  padding-left: 18px;
  font-size: 0.8rem;
}
.ruby-progress-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.ruby-progress-pct {
  font-size: 0.78rem;
  color: var(--champagne-ink);
  font-weight: 600;
}
.ruby-progress-track {
  height: 4px;
  background: var(--bg-muted);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 12px;
}
.ruby-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--ruby-gem), var(--champagne-gold));
  transition: width 0.12s ease-out;
}
.ruby-side-quick {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.82rem;
}
.ruby-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  color: var(--text-muted);
  margin-bottom: 16px;
}
.ruby-article-hero-banner {
  padding: 16px 18px;
  border-radius: var(--radius-md);
  background: var(--bg-muted);
  border: 1px solid var(--border-subtle);
  margin-bottom: 20px;
}
.ruby-article-meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.ruby-article-summary-lead {
  margin: 10px 0 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.65;
}
.ruby-prev-next {
  margin-top: 36px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 640px) {
  .ruby-prev-next {
    grid-template-columns: 1fr;
  }
}
.ruby-pn-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
}
.ruby-pn-card span {
  font-size: 0.78rem;
  color: var(--text-muted);
}
.ruby-pn-card strong {
  font-size: 0.9rem;
  line-height: 1.45;
}
.ruby-pn-next {
  text-align: right;
}
.ruby-backtop-btn {
  margin-top: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-muted);
  color: var(--text-primary);
  font-size: 0.8rem;
  cursor: pointer;
}
.ruby-mobile-toc-btn {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-weight: 600;
  cursor: pointer;
}
.ruby-mobile-toc-list {
  list-style: none;
  margin: 0;
  padding: 0 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.86rem;
}
.ruby-mobile-toc-list li.indent {
  padding-left: 14px;
}
.ruby-related-box {
  margin-top: 44px;
  padding-top: 28px;
  border-top: 1px solid var(--border-subtle);
}
.ruby-related-title {
  font-size: 1.25rem;
  margin: 0 0 16px;
}
.ruby-related-card {
  display: block;
  padding: 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-primary);
}
.ruby-related-card:hover {
  border-color: var(--champagne-gold);
}
.ruby-related-tag {
  font-size: 0.76rem;
  color: var(--champagne-ink);
  margin-bottom: 4px;
}
.ruby-related-name {
  font-weight: 600;
  font-size: 0.94rem;
  line-height: 1.45;
}
</style>
