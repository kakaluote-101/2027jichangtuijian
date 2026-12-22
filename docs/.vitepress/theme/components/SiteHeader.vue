<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute } from 'vitepress';

const emit = defineEmits<{ (e: 'open-search'): void }>();

const route = useRoute();
const isDark = ref(false);
const mobileOpen = ref(false);
const activeDropdown = ref<string | null>(null);
const scrolled = ref(false);
let closeTimer: ReturnType<typeof setTimeout> | null = null;

interface NavChild {
  label: string;
  href: string;
  desc: string;
}

interface NavGroup {
  id: string;
  label: string;
  href: string;
  hot?: boolean;
  secondary?: boolean;
  children?: NavChild[];
}

const NAV_ITEMS: NavGroup[] = [
  { id: 'home', label: '首页', href: '/' },
  { id: 'ranking', label: '机场排行榜', href: '/ranking/', hot: true },
  { id: 'recommend', label: '机场推荐', href: '/2026/' },
  { id: 'tizi', label: '梯子推荐', href: '/tizi/' },
  { id: 'fanqiang', label: '翻墙指南', href: '/fanqiang/', secondary: true },
  { id: 'plans', label: '套餐价格', href: '/plans/' },
  { id: 'coupons', label: '优惠码', href: '/coupons/', secondary: true },
  { id: 'clients', label: '客户端', href: '/clients/', secondary: true },
  {
    id: 'more',
    label: '更多',
    href: '/brands/',
    children: [
      { label: '品牌大全', href: '/brands/', desc: '8家机场独立评测与套餐明细' },
      { label: '机场比较器', href: '/compare/', desc: '最多4家品牌同屏参数对照' },
      { label: '价格年鉴', href: '/yearbook/', desc: '2026–2027价格基线与图表' },
      { label: '翻墙指南', href: '/fanqiang/', desc: '海外办公与跨境访问选型' },
      { label: '优惠码中心', href: '/coupons/', desc: '乌龟加速8.8折与边界云9.5折' },
      { label: '主流客户端', href: '/clients/', desc: '12款软件与代理核心档案' },
      { label: '网络技术', href: '/technology/', desc: 'IEPL、三网优化、DNS与协议' },
      { label: 'AI与流媒体', href: '/ai/', desc: '7款AI平台分流与解锁要点' },
      { label: '故障排查', href: '/troubleshooting/', desc: '订阅报错与连网问题排障' },
      { label: '常见问题', href: '/faq/', desc: '120条分类高频问答检索' }
    ]
  }
];

const isHomeTop = computed(() => route.path === '/' && !scrolled.value);

function onScroll() {
  if (typeof window !== 'undefined') {
    scrolled.value = window.scrollY > 48;
  }
}

function applyTheme(dark: boolean) {
  isDark.value = dark;
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('ruby-era-theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }
}

function toggleTheme() {
  applyTheme(!isDark.value);
}

function openDropdown(id: string) {
  if (closeTimer) clearTimeout(closeTimer);
  activeDropdown.value = id;
}

function scheduleCloseDropdown() {
  if (closeTimer) clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    activeDropdown.value = null;
  }, 160);
}

function toggleDropdownClick(id: string) {
  activeDropdown.value = activeDropdown.value === id ? null : id;
}

function closeMobile() {
  mobileOpen.value = false;
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
}

function openMobile() {
  mobileOpen.value = true;
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden';
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    activeDropdown.value = null;
    if (mobileOpen.value) closeMobile();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    emit('open-search');
  }
}

watch(
  () => route.path,
  () => {
    activeDropdown.value = null;
    closeMobile();
    onScroll();
  }
);

onMounted(() => {
  try {
    const saved = localStorage.getItem('ruby-era-theme');
    if (saved === 'dark') applyTheme(true);
    else if (saved === 'light') applyTheme(false);
  } catch {
    // default light
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('keydown', onKeydown);
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <div class="ruby-header-wrap" :class="{ 'is-home-top': isHomeTop }" data-pagefind-ignore>
    <header class="ruby-header">
      <div class="ruby-header-inner">
        <a href="/" class="ruby-brand-link">
          <img
            :src="isDark || isHomeTop ? '/logo-dark.svg' : '/logo.svg'"
            alt=""
            aria-hidden="true"
            width="32"
            height="32"
          />
          <span>2027机场推荐</span>
        </a>

        <nav class="ruby-nav-desktop" aria-label="主导航">
          <div
            v-for="item in NAV_ITEMS"
            :key="item.id"
            class="ruby-nav-item"
            :class="{ 'ruby-nav-secondary': item.secondary }"
            @mouseenter="item.children && openDropdown(item.id)"
            @mouseleave="item.children && scheduleCloseDropdown()"
          >
            <template v-if="item.children">
              <div class="ruby-nav-split">
                <a
                  :href="item.href"
                  class="ruby-nav-link"
                  :class="{ active: route.path.startsWith(item.href) }"
                >
                  {{ item.label }}
                </a>
                <button
                  type="button"
                  class="ruby-nav-caret"
                  :aria-expanded="activeDropdown === item.id"
                  :aria-label="`展开${item.label}子菜单`"
                  @click="toggleDropdownClick(item.id)"
                >
                  ▾
                </button>
              </div>
              <div
                v-show="activeDropdown === item.id"
                class="ruby-dropdown-bridge"
                @mouseenter="openDropdown(item.id)"
                @mouseleave="scheduleCloseDropdown()"
              >
                <div class="ruby-dropdown-panel" role="menu">
                  <a
                    v-for="child in item.children"
                    :key="child.href"
                    :href="child.href"
                    class="ruby-dropdown-link"
                    role="menuitem"
                  >
                    <span>{{ child.label }}</span>
                    <span class="ruby-dropdown-desc">{{ child.desc }}</span>
                  </a>
                </div>
              </div>
            </template>
            <a
              v-else
              :href="item.href"
              class="ruby-nav-link"
              :class="{ active: item.href === '/' ? route.path === '/' : route.path.startsWith(item.href) }"
            >
              <span>{{ item.label }}</span>
              <span v-if="item.hot" class="ruby-hot-dot">热</span>
            </a>
          </div>
        </nav>

        <div class="ruby-header-actions">
          <button
            type="button"
            class="ruby-icon-btn"
            aria-label="站内搜索"
            @click="emit('open-search')"
          >
            <span aria-hidden="true">⌕</span>
            <span class="ruby-search-label">搜索</span>
          </button>

          <a href="/compare/" class="ruby-icon-btn ruby-compare-nav-btn">套餐对比</a>

          <button
            type="button"
            class="ruby-icon-btn"
            :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
            @click="toggleTheme"
          >
            <span aria-hidden="true">{{ isDark ? '☀' : '☾' }}</span>
          </button>

          <button
            type="button"
            class="ruby-icon-btn ruby-mobile-menu-btn"
            :aria-expanded="mobileOpen"
            aria-label="打开导航菜单"
            @click="openMobile"
          >
            ☰
          </button>
        </div>
      </div>

      <div v-if="mobileOpen" class="ruby-drawer-backdrop" @click.self="closeMobile">
        <div class="ruby-drawer-panel" role="dialog" aria-modal="true" aria-label="移动端导航菜单">
          <div class="ruby-drawer-head">
            <span class="ruby-drawer-title">2027机场推荐</span>
            <button type="button" class="ruby-icon-btn" aria-label="关闭导航菜单" @click="closeMobile">
              ✕
            </button>
          </div>
          <div class="ruby-drawer-body">
            <div v-for="item in NAV_ITEMS" :key="item.id" class="ruby-drawer-group">
              <a :href="item.href" class="ruby-drawer-parent" @click="closeMobile">
                {{ item.label }}
              </a>
              <div v-if="item.children" class="ruby-drawer-children">
                <a
                  v-for="child in item.children"
                  :key="child.href"
                  :href="child.href"
                  class="ruby-drawer-child"
                  @click="closeMobile"
                >
                  {{ child.label }}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  </div>
</template>

<style scoped>
.ruby-nav-split {
  display: inline-flex;
  align-items: center;
}
.ruby-nav-caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  min-height: 32px;
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.78;
  cursor: pointer;
  font-size: 0.82rem;
  border-radius: 999px;
}
.ruby-nav-caret:hover {
  opacity: 1;
  background: var(--accent-soft);
}
@media (max-width: 520px) {
  .ruby-search-label {
    display: none;
  }
}
.ruby-drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(18, 6, 10, 0.72);
  display: flex;
  justify-content: flex-end;
}
.ruby-drawer-panel {
  width: min(340px, 88vw);
  height: 100%;
  background: var(--bg-surface);
  color: var(--text-primary);
  border-left: 1px solid var(--border-strong);
  display: flex;
  flex-direction: column;
}
.ruby-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid var(--border-subtle);
}
.ruby-drawer-title {
  font-weight: 800;
  font-size: 1.05rem;
}
.ruby-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 14px 18px 32px;
}
.ruby-drawer-group {
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-subtle);
}
.ruby-drawer-parent {
  display: block;
  font-weight: 700;
  color: var(--text-primary);
  padding: 6px 0;
}
.ruby-drawer-children {
  display: flex;
  flex-direction: column;
  padding-left: 12px;
}
.ruby-drawer-child {
  padding: 7px 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
}
</style>
