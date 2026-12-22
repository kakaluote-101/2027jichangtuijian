<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useData, useRoute } from 'vitepress';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';
import HomePage from './components/HomePage.vue';
import ArticleLayout from './components/ArticleLayout.vue';
import NotFound from './components/NotFound.vue';
import SearchModal from './components/SearchModal.vue';

const { page, frontmatter } = useData();
const route = useRoute();
const searchOpen = ref(false);

const SITE_URL = 'https://2027jichangtuijian.com';
const SITE_NAME = '2027机场推荐';

const layoutMode = computed(() => {
  if (page.value.isNotFound || frontmatter.value.layout === '404') return '404';
  if (frontmatter.value.layout === 'home') return 'home';
  if (frontmatter.value.layout === 'wide') return 'wide';
  return 'article';
});

function syncClientSeoHead() {
  if (typeof document === 'undefined') return;
  const fm = frontmatter.value || {};
  const is404 = layoutMode.value === '404';
  const cleanPath = route.path === '/' ? '/' : route.path.replace(/\.html$/, '');
  const canonicalUrl = `${SITE_URL}${cleanPath}`;
  const title = (fm.seoTitle || fm.title || page.value.title || SITE_NAME) as string;
  const desc = (fm.description || page.value.description || '') as string;

  document.title = title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
    let el = document.head.querySelector(selector) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  };

  if (desc) {
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
  }
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

  const canonicalEl = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (canonicalEl && !is404) {
    canonicalEl.setAttribute('href', canonicalUrl);
  }
}

watch(
  () => [route.path, page.value.title, frontmatter.value.seoTitle],
  () => syncClientSeoHead()
);

onMounted(() => syncClientSeoHead());
</script>

<template>
  <div class="ruby-app-shell">
    <SiteHeader @open-search="searchOpen = true" />

    <main class="ruby-main-area">
      <NotFound v-if="layoutMode === '404'" @open-search="searchOpen = true" />
      <HomePage v-else-if="layoutMode === 'home'" />
      <div v-else-if="layoutMode === 'wide'" class="ruby-wide-main" data-pagefind-body>
        <div class="ruby-prose ruby-wide-prose">
          <Content />
        </div>
      </div>
      <ArticleLayout v-else />
    </main>

    <SiteFooter />
    <SearchModal :open="searchOpen" @close="searchOpen = false" />
  </div>
</template>

<style scoped>
.ruby-wide-prose {
  max-width: none;
}
</style>
