<script setup lang="ts">
const emit = defineEmits<{ (e: 'open-search'): void }>();
</script>

<template>
  <section class="ruby-wide-main ruby-404" data-pagefind-ignore>
    <div class="ruby-404-card">
      <div class="ruby-kicker">HTTP 404 · 页面未找到</div>
      <h1>抱歉，你访问的页面不存在或已迁移</h1>
      <p>
        请检查网址拼写是否正确，或通过站内中文检索、首页与核心栏目继续浏览 2027机场推荐 的全部核验资料。
      </p>
      <div class="ruby-404-actions">
        <a href="/" class="ruby-btn ruby-btn-primary">返回首页</a>
        <button type="button" class="ruby-btn ruby-btn-outline" @click="emit('open-search')">
          打开站内搜索
        </button>
        <a href="/ranking/" class="ruby-btn ruby-btn-outline">查看机场排行榜</a>
        <a href="/sitemap/" class="ruby-btn ruby-btn-outline">HTML网站地图</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ruby-404 {
  display: flex;
  justify-content: center;
  padding-top: 64px;
  padding-bottom: 84px;
}
.ruby-404-card {
  max-width: 680px;
  width: 100%;
  background: var(--bg-surface);
  border: 1px solid var(--gold-line);
  border-radius: var(--radius-lg);
  padding: 36px 28px;
  text-align: center;
  box-shadow: var(--shadow-card);
}
.ruby-404-card h1 {
  font-size: 1.8rem;
  margin: 8px 0 14px;
}
.ruby-404-card p {
  color: var(--text-secondary);
  margin: 0 0 24px;
}
.ruby-404-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
</style>
