import { defineConfig, type HeadConfig } from 'vitepress';
import { fileURLToPath, URL } from 'node:url';

const SITE_URL = 'https://2027jichangtuijian.com';
const SITE_NAME = '2027机场推荐';
const IS_PROD_INDEXABLE = process.env.PUBLIC_INDEXABLE === 'true';
const OUT_DIR = process.env.VP_OUT_DIR || (IS_PROD_INDEXABLE ? '../dist-prod' : '../dist-preview');

function toCanonicalPath(relativePath: string): string {
  if (relativePath === 'index.md') return '/';
  if (relativePath.endsWith('/index.md')) {
    return '/' + relativePath.slice(0, -'index.md'.length);
  }
  return '/' + relativePath.replace(/\.md$/, '');
}

function buildBreadcrumbs(canonicalPath: string, title: string) {
  const items: Array<{ '@type': string; position: number; name: string; item: string }> = [
    { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` }
  ];
  if (canonicalPath === '/') return items;

  const segments = canonicalPath.split('/').filter(Boolean);
  const labelMap: Record<string, string> = {
    ranking: '机场排行榜',
    '2026': '2026年度回顾',
    fanqiang: '翻墙机场推荐',
    tizi: '梯子推荐',
    clash: 'Clash机场推荐',
    'vpn-vs-airport': 'VPN与机场区别',
    brands: '品牌档案',
    plans: '套餐价格对照',
    coupons: '优惠活动',
    compare: '品牌对比',
    yearbook: '年度价格年鉴',
    guides: '选购指南',
    clients: '客户端中心',
    technology: '网络技术',
    troubleshooting: '故障排查',
    ai: 'AI与流媒体',
    faq: '高频FAQ',
    tools: '实用工具',
    topics: '选购专题',
    about: '关于本站',
    'editorial-policy': '编辑政策',
    'data-sources': '资料来源',
    disclosure: '推广披露',
    corrections: '信息纠错',
    changelog: '更新日志',
    privacy: '隐私政策',
    terms: '使用条款',
    sitemap: '网站地图'
  };

  let acc = '';
  segments.forEach((seg, idx) => {
    const isLast = idx === segments.length - 1;
    acc += '/' + seg;
    const url = isLast ? `${SITE_URL}${canonicalPath}` : `${SITE_URL}${acc}/`;
    items.push({
      '@type': 'ListItem',
      position: idx + 2,
      name: isLast ? title : labelMap[seg] || seg,
      item: url
    });
  });

  return items;
}

export default defineConfig({
  lang: 'zh-CN',
  title: SITE_NAME,
  titleTemplate: ':title',
  description:
    '整理乌龟加速、云镜、边界云等8家机场的28档套餐，对比月付价格、流量额度、设备限制、线路类型及优惠活动，提供机场排行榜、Clash订阅教程与翻墙梯子选购参考。',
  cleanUrls: true,
  outDir: OUT_DIR,
  srcExclude: ['**/private/**'],
  appearance: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'shortcut icon', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#480E21' }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],
  vite: {
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('../../src', import.meta.url)),
        '@data': fileURLToPath(new URL('../../src/data', import.meta.url))
      }
    },
    build: {
      cssCodeSplit: true,
      chunkSizeWarningLimit: 900
    }
  },
  transformHead({ pageData }) {
    const head: HeadConfig[] = [];
    const relPath = pageData.relativePath || '';
    const is404 = relPath === '404.md' || pageData.isNotFound;
    const canonicalPath = toCanonicalPath(relPath);
    const canonicalUrl = `${SITE_URL}${canonicalPath}`;
    const fm = pageData.frontmatter || {};
    const pageTitle = (fm.seoTitle || fm.title || pageData.title || SITE_NAME) as string;
    const pageDesc = (fm.description || pageData.description || '') as string;
    const updatedAt = (fm.updatedAt || '2026-12-20') as string;

    if (!IS_PROD_INDEXABLE || is404 || fm.noindex) {
      head.push(['meta', { name: 'robots', content: 'noindex, nofollow' }]);
    } else {
      head.push(['meta', { name: 'robots', content: 'index, follow' }]);
      head.push(['link', { rel: 'canonical', href: canonicalUrl }]);
    }

    head.push(['meta', { property: 'og:title', content: pageTitle }]);
    head.push(['meta', { name: 'twitter:title', content: pageTitle }]);
    if (pageDesc) {
      head.push(['meta', { property: 'og:description', content: pageDesc }]);
      head.push(['meta', { name: 'twitter:description', content: pageDesc }]);
    }
    head.push(['meta', { property: 'og:url', content: canonicalUrl }]);
    head.push(['meta', { property: 'og:type', content: fm.schemaType === 'Article' ? 'article' : 'website' }]);
    head.push(['meta', { property: 'og:image', content: `${SITE_URL}/images/og-cover.jpg` }]);
    head.push(['meta', { name: 'twitter:image', content: `${SITE_URL}/images/og-cover.jpg` }]);

    if (canonicalPath === '/') {
      head.push([
        'link',
        {
          rel: 'preload',
          as: 'image',
          href: '/images/hero-2027-mobile.avif',
          type: 'image/avif',
          media: '(max-width: 960px)',
          fetchpriority: 'high'
        }
      ]);
      head.push([
        'link',
        {
          rel: 'preload',
          as: 'image',
          href: '/images/hero-2027-desktop.avif',
          type: 'image/avif',
          media: '(min-width: 961px)',
          fetchpriority: 'high'
        }
      ]);
    }

    if (!is404) {
      const graph: Record<string, unknown>[] = [];
      if (canonicalPath === '/') {
        graph.push({
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/logo.svg`
        });
        graph.push({
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: SITE_NAME,
          alternateName: '2026–2027机场推荐',
          description: pageDesc,
          url: `${SITE_URL}/`,
          inLanguage: 'zh-CN',
          publisher: { '@id': `${SITE_URL}/#organization` }
        });
      }

      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: buildBreadcrumbs(canonicalPath, pageTitle)
      });

      if (fm.schemaType === 'Article') {
        graph.push({
          '@type': 'Article',
          headline: pageTitle,
          description: pageDesc,
          datePublished: (fm.publishedAt || '2026-12-20') as string,
          dateModified: updatedAt,
          inLanguage: 'zh-CN',
          mainEntityOfPage: canonicalUrl,
          image: `${SITE_URL}/images/og-cover.jpg`,
          author: { '@type': 'Organization', name: SITE_NAME },
          publisher: {
            '@type': 'Organization',
            name: SITE_NAME,
            logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.svg` }
          }
        });
      } else if (fm.schemaType === 'ItemList') {
        graph.push({
          '@type': 'ItemList',
          name: pageTitle,
          url: canonicalUrl,
          numberOfItems: 8,
          itemListOrder: 'https://schema.org/ItemListOrderAscending'
        });
      }

      head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
      ]);
    }

    return head;
  }
});
