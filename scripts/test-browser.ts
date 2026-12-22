import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { createStaticServer } from './serve-static';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, 'dist-prod');
const SHOTS_DIR = path.join(ROOT, 'private', 'screenshots-v4');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

function findBrowserExecutable(): string | undefined {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

const VIEWPORTS = [
  { w: 320, h: 568 },
  { w: 360, h: 800 },
  { w: 375, h: 812 },
  { w: 390, h: 844 },
  { w: 414, h: 896 },
  { w: 430, h: 932 },
  { w: 768, h: 1024 },
  { w: 1024, h: 768 },
  { w: 1280, h: 800 },
  { w: 1366, h: 768 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 }
];

const CORE_ROUTES = [
  '/',
  '/ranking/',
  '/brands/',
  '/brands/wugui',
  '/brands/yunjing',
  '/plans/',
  '/coupons/',
  '/compare/',
  '/yearbook/',
  '/clients/',
  '/ai/',
  '/guides/how-to-choose-airport-2027',
  '/troubleshooting/',
  '/tools/',
  '/faq/'
];

const PAGEFIND_KEYWORDS = [
  '云镜',
  '乌龟加速',
  '边界云',
  '鲲鹏加速',
  '云图',
  '灯塔',
  '瞬云',
  '宝云',
  '机场推荐',
  '机场排行榜',
  '梯子推荐',
  '机场优惠码',
  '不限时机场',
  'Clash',
  'IEPL',
  '节点超时'
];

  const server = createStaticServer(PROD_DIR);
  const _origEmit = server.emit.bind(server);
  server.on('request', (req, res) => {
    res.on('finish', () => {
      if (res.statusCode >= 400) console.log('SERVER_404:', res.statusCode, req.url);
    });
  });
await new Promise<void>((resolve) => server.listen(4183, '127.0.0.1', resolve));
const BASE = 'http://127.0.0.1:4183';

const browser = await chromium.launch({
  headless: true,
  executablePath: findBrowserExecutable()
});

const consoleErrors: string[] = [];
const pageErrors: string[] = [];
const failedRequests: string[] = [];
const overflowIssues: string[] = [];
const footerOverlapIssues: string[] = [];
const brokenImages: string[] = [];
const h1OcclusionIssues: string[] = [];

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let expecting404 = false;
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      if (expecting404 && msg.text().includes('404')) return;
      consoleErrors.push(`${page.url()} :: ${msg.text()}`);
    }
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      console.log('404_DEBUG:', res.status(), res.url(), 'on', page.url());
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('requestfailed', (req) => {
    const url = req.url();
    const errText = req.failure()?.errorText || '';
    if (errText === 'net::ERR_ABORTED') return;
    if (url.startsWith(BASE)) failedRequests.push(`${url} (${errText})`);
  });

  // 1. Multi-viewport check across all 12 widths
  const viewportSampleRoutes = ['/', '/ranking/', '/brands/wugui', '/guides/how-to-choose-airport-2027', '/yearbook/'];
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    for (const r of viewportSampleRoutes) {
      await page.goto(`${BASE}${r}`, { waitUntil: 'networkidle' });
      const check = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const h1 = document.querySelector('h1');
        const header = document.querySelector('header');
        let h1Occluded = false;
        if (h1 && header) {
          const h1Rect = h1.getBoundingClientRect();
          const hdRect = header.getBoundingClientRect();
          if (h1Rect.top < hdRect.bottom - 2 && h1Rect.bottom > hdRect.top) {
            h1Occluded = true;
          }
        }
        const imgs = [...document.querySelectorAll('img')];
        const broken = imgs
          .filter((img) => (img.complete && img.naturalWidth === 0) || (img.loading !== 'lazy' && !img.complete))
          .map((img) => img.getAttribute('src') || 'unknown');
        return { overflow, h1Occluded, broken };
      });
      if (check.overflow > 2) overflowIssues.push(`${r} @ ${vp.w}x${vp.h}: overflow=${check.overflow}px`);
      if (check.h1Occluded) h1OcclusionIssues.push(`${r} @ ${vp.w}x${vp.h}: H1 occluded by header`);
      for (const b of check.broken) brokenImages.push(`${r} @ ${vp.w}x${vp.h}: ${b}`);
    }
  }

  // 2. Sidebar & Footer overlap check (100%, 125%, 150% zoom)
  const footerCheckRoutes = ['/guides/how-to-choose-airport-2027', '/brands/wugui', '/'];
  for (const zoom of [1, 1.25, 1.5]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const r of footerCheckRoutes) {
      await page.goto(`${BASE}${r}`, { waitUntil: 'networkidle' });
      await page.evaluate((z) => {
        (document.documentElement.style as any).zoom = String(z);
        window.scrollTo(0, document.documentElement.scrollHeight);
      }, zoom);
      await page.waitForTimeout(200);

      const overlap = await page.evaluate(() => {
        const footer = document.querySelector('footer');
        if (!footer) return { ok: false, reason: 'missing footer' };
        const fRect = footer.getBoundingClientRect();
        const sidebars = [...document.querySelectorAll('.ruby-sidebar-left, .ruby-sidebar-right')];
        for (const sb of sidebars) {
          if (window.getComputedStyle(sb).display === 'none') continue;
          const sRect = sb.getBoundingClientRect();
          if (sRect.bottom > fRect.top + 1) {
            return { ok: false, reason: `sidebar bottom (${Math.round(sRect.bottom)}) > footer top (${Math.round(fRect.top)})` };
          }
        }
        const firstLink = footer.querySelector('a');
        if (firstLink) {
          const lRect = firstLink.getBoundingClientRect();
          if (lRect.top >= 0 && lRect.bottom <= window.innerHeight) {
            const hit = document.elementFromPoint(lRect.left + lRect.width / 2, lRect.top + lRect.height / 2);
            if (hit && !footer.contains(hit)) {
              return { ok: false, reason: `footer link occluded by ${hit.tagName}.${hit.className}` };
            }
          }
        }
        return { ok: true, reason: '' };
      });
      if (!overlap.ok) footerOverlapIssues.push(`${r} @ zoom ${Math.round(zoom * 100)}%: ${overlap.reason}`);
      await page.evaluate(() => {
        (document.documentElement.style as any).zoom = '1';
      });
    }
  }

  // 3. Extended VitePress Route SEO sync (10 routes + back + forward + deep reload)
  await page.setViewportSize({ width: 1440, height: 900 });
  const routeSeoRoutes = [
    '/',
    '/ranking/',
    '/brands/yunjing',
    '/guides/how-to-choose-airport-2027',
    '/technology/iepl-iplc-bgp-direct-difference',
    '/clients/',
    '/ai/',
    '/coupons/',
    '/yearbook/',
    '/faq/'
  ];
  const routeSeoResults: any[] = [];
  for (const r of routeSeoRoutes) {
    await page.goto(`${BASE}${r}`, { waitUntil: 'networkidle' });
    const seo = await page.evaluate(() => {
      const title = document.title;
      const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const h1Count = document.querySelectorAll('h1').length;
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
      const ogUrl = document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '';
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
      const ldScripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
      let ldValid = ldScripts.length > 0;
      for (const s of ldScripts) {
        try {
          JSON.parse(s.textContent || '');
        } catch {
          ldValid = false;
        }
      }
      return { title, hasDesc: desc.length > 10, h1Count, canonical, ogUrl, ogTitle, ldValid };
    });
    routeSeoResults.push({ route: r, ...seo });
  }

  // Test SPA navigation -> back -> forward -> reload
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const homeTitle = await page.title();
  await page.click('a[href="/ranking/"]');
  await page.waitForURL('**/ranking/');
  await page.waitForTimeout(200);
  const rankingTitle = await page.title();
  await page.goBack();
  await page.waitForURL(`${BASE}/`);
  await page.waitForTimeout(200);
  const backTitleMatchesHome = (await page.title()) === homeTitle;
  await page.goForward();
  await page.waitForURL('**/ranking/');
  await page.waitForTimeout(200);
  const forwardTitleMatchesRanking = (await page.title()) === rankingTitle;
  await page.reload({ waitUntil: 'networkidle' });
  const reloadTitleMatchesRanking = (await page.title()) === rankingTitle;

  // 4. No-JS Readability Check
  const noJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const noJsPage = await noJsCtx.newPage();
  const noJsChecks: any[] = [];
  for (const r of ['/', '/ranking/', '/brands/wugui', '/guides/how-to-choose-airport-2027']) {
    await noJsPage.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded' });
    const res = await noJsPage.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim() || '',
      textLen: (document.body.textContent || '').trim().length,
      links: document.querySelectorAll('a[href]').length
    }));
    noJsChecks.push({ route: r, ...res });
  }
  await noJsCtx.close();

  // 5. Pagefind 16-Keyword Chinese Search Test (Top 5 clean canonical URLs + excerpts)
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const pagefindResults: Array<{ keyword: string; totalHits: number; top5: string[] }> = [];
  for (const kw of PAGEFIND_KEYWORDS) {
    const res = await page.evaluate(async (q) => {
      const pfPath = '/pagefind/pagefind.js';
      const pf = await import(pfPath);
      if (pf.init) await pf.init();
      const s = await pf.search(q);
      const top5Data = await Promise.all(s.results.slice(0, 5).map((r: any) => r.data()));
      return {
        totalHits: s.results.length,
        top5: top5Data.map((d: any) => {
          const u = String(d.url || '');
          if (u === '/index.html') return '/';
          if (u.endsWith('/index.html')) return u.slice(0, -'index.html'.length);
          return u.replace(/\.html$/, '');
        })
      };
    }, kw);
    pagefindResults.push({ keyword: kw, ...res });
  }

  // Real HTTP 404 check (isolated in a separate page so Chromium's 404 console notice does not pollute normal page consoleErrors)
  const page404 = await context.newPage();
  const res404 = await page404.goto(`${BASE}/non-existent-path-2027-check`, { waitUntil: 'networkidle' });
  const status404 = res404?.status() || 0;
  await page404.close();

  // Dynamic DOM affiliate link check across core routes
  let domAffiliateCount = 0;
  let domAffiliateErrors = 0;
  for (const r of CORE_ROUTES) {
    await page.goto(`${BASE}${r}`, { waitUntil: 'networkidle' });
    const res = await page.evaluate(() => {
      const links = [...document.querySelectorAll('a[data-affiliate-brand]')];
      let errs = 0;
      for (const a of links) {
        const target = a.getAttribute('target');
        const rel = (a.getAttribute('rel') || '').split(/\s+/);
        if (
          target !== '_blank' ||
          !rel.includes('sponsored') ||
          !rel.includes('nofollow') ||
          !rel.includes('noopener') ||
          !rel.includes('noreferrer')
        ) {
          errs++;
        }
      }
      return { count: links.length, errs };
    });
    domAffiliateCount += res.count;
    domAffiliateErrors += res.errs;
  }

  // 6. Capture all 14 V2.0 verification screenshots
  const shots: Array<{
    name: string;
    route: string;
    w: number;
    h: number;
    fullPage?: boolean;
    dark?: boolean;
    scrollBottom?: boolean;
    scrollSelector?: string;
  }> = [
    { name: '01-v4-home-desktop.png', route: '/', w: 1440, h: 900 },
    { name: '02-v4-home-mobile.png', route: '/', w: 390, h: 844 },
    { name: '03-v4-home-full.png', route: '/', w: 1440, h: 900, fullPage: true },
    { name: '04-v4-hero-2027-closeup.png', route: '/', w: 1440, h: 720 },
    { name: '05-v4-top3-asymmetric.png', route: '/', w: 1440, h: 900, scrollSelector: '.ruby-top3-asymmetric' },
    { name: '06-v4-ranking-hub.png', route: '/ranking/', w: 1440, h: 900 },
    { name: '07-v4-eight-topics.png', route: '/', w: 1440, h: 900, scrollSelector: '.ruby-topics-large' },
    { name: '08-v4-coupons-tickets.png', route: '/', w: 1440, h: 900, scrollSelector: '.ruby-ticket' },
    { name: '09-v4-yearbook-band.png', route: '/', w: 1440, h: 900, scrollSelector: '.ruby-yearbook-band' },
    { name: '10-v4-clients-ai.png', route: '/clients/', w: 1440, h: 900 },
    { name: '11-v4-articles-editorial.png', route: '/', w: 1440, h: 900, scrollSelector: '.ruby-articles-editorial' },
    { name: '12-v4-brand-wugui-theme.png', route: '/brands/wugui', w: 1440, h: 900 },
    { name: '13-v4-home-dark.png', route: '/', w: 1440, h: 900, dark: true },
    { name: '14-v4-mobile-footer.png', route: '/', w: 390, h: 844, scrollBottom: true }
  ];

  for (const s of shots) {
    await page.setViewportSize({ width: s.w, height: s.h });
    await page.goto(`${BASE}${s.route}`, { waitUntil: 'networkidle' });
    await page.evaluate((isDark) => {
      document.documentElement.classList.toggle('dark', Boolean(isDark));
    }, s.dark);
    if (s.scrollSelector) {
      await page.evaluate((sel) => {
        const el = document.querySelector(sel) as HTMLElement | null;
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 96;
          window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as any });
        }
      }, s.scrollSelector);
      await page.waitForTimeout(250);
    } else if (s.scrollBottom) {
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' as any }));
      await page.waitForTimeout(250);
    }
    await page.screenshot({ path: path.join(SHOTS_DIR, s.name), fullPage: Boolean(s.fullPage) });
  }

  // 7. Generate SERP Title & Description Simulation Preview (explicitly marked as local simulation, NOT real ranking)
  await page.setViewportSize({ width: 1200, height: 760 });
  await page.setContent(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
    body{font-family:'Microsoft YaHei',system-ui,sans-serif;background:#f5f6f8;margin:0;padding:28px;color:#202124}
    .banner{background:#480e21;color:#f0d7a2;padding:12px 18px;border-radius:10px;font-size:13px;margin-bottom:22px}
    .grid{display:grid;grid-template-columns:1.35fr 0.85fr;gap:24px}
    .panel{background:#fff;border:1px solid #dfe3e8;border-radius:12px;padding:20px}
    .panel h2{margin:0 0 14px;font-size:14px;color:#5f6368;border-bottom:1px solid #eee;padding-bottom:8px}
    .serp{margin-bottom:18px}
    .url{font-size:12px;color:#202124;margin-bottom:3px}
    .title{font-size:18px;color:#1a0dab;line-height:1.35;margin-bottom:5px;font-weight:500}
    .desc{font-size:13.5px;color:#4d5156;line-height:1.58}
    .mobile .title{font-size:16px}
    .mobile .desc{font-size:13px}
  </style></head><body>
    <div class="banner">说明：以下仅为本地 Title 与 Meta Description 搜索结果样式模拟预览，不代表真实 Bing / Google 排名或收录结果。</div>
    <div class="grid">
      <div class="panel">
        <h2>桌面端搜索结果样式模拟（Desktop SERP Preview）</h2>
        <div class="serp">
          <div class="url">https://2027jichangtuijian.com › 首页</div>
          <div class="title">2026–2027机场推荐排行榜：8家翻墙机场、稳定高速梯子与套餐对比</div>
          <div class="desc">2026–2027机场推荐与梯子选购指南，对比乌龟加速、云镜、边界云等8家机场的28档套餐，涵盖翻墙机场、Clash订阅、IEPL专线、便宜机场、不限时流量包、节点线路与优惠码。</div>
        </div>
        <div class="serp">
          <div class="url">https://2027jichangtuijian.com › ranking</div>
          <div class="title">2027机场排行榜 TOP 8：机场套餐价格、节点线路与性价比对比</div>
          <div class="desc">完整呈现2027机场推荐收录的8家机场TOP 8榜单，横向核对乌龟加速、云镜、边界云等28档套餐入门价、节点线路、设备并发、优惠码与退款条款。</div>
        </div>
        <div class="serp">
          <div class="url">https://2027jichangtuijian.com › brands › wugui</div>
          <div class="title">乌龟加速机场评测：2027套餐价格、8.8折优惠码与线路解析</div>
          <div class="desc">乌龟加速机场完整评测与档案：解析电信 CTG、移动 CMIN2、联通 9929/10099 三网双程优化中转与多地动态家宽架构、Mini/Pro/Max 月付与 3500GB 企业版成本及 8.8 折优惠码。</div>
        </div>
      </div>
      <div class="panel mobile">
        <h2>移动端搜索结果样式模拟（390px Mobile）</h2>
        <div class="serp">
          <div class="url">2027jichangtuijian.com</div>
          <div class="title">2026–2027机场推荐排行榜：8家翻墙机场、稳定高速梯子与套餐对比</div>
          <div class="desc">2026–2027机场推荐与梯子选购指南，对比乌龟加速、云镜、边界云等8家机场的28档套餐，涵盖翻墙机场、Clash订阅、IEPL专线与优惠码。</div>
        </div>
        <div class="serp">
          <div class="url">2027jichangtuijian.com › tizi</div>
          <div class="title">2026–2027梯子推荐：稳定高速梯子与翻墙工具选购指南</div>
          <div class="desc">2026–2027梯子推荐实用导购，用通俗语言讲清梯子与机场订阅的关系、手机电脑软件选择及低门槛试水避坑方法。</div>
        </div>
      </div>
    </div>
  </body></html>`);
  await page.screenshot({ path: path.join(SHOTS_DIR, '12-v3-serp-simulation.png') });

  const zeroHitKeywords = pagefindResults.filter((k) => k.totalHits === 0).map((k) => k.keyword);

  const report = {
    viewportsTested: VIEWPORTS.map((v) => `${v.w}x${v.h}`),
    overflowIssues,
    h1OcclusionIssues,
    footerOverlapIssues,
    brokenImages,
    consoleErrors,
    pageErrors,
    failedRequests,
    routeSeoResults,
    spaNavigation: {
      homeTitle,
      rankingTitle,
      backTitleMatchesHome,
      forwardTitleMatchesRanking,
      reloadTitleMatchesRanking
    },
    noJsChecks,
    pagefind16Keywords: pagefindResults,
    zeroHitKeywords,
    http404Status: status404,
    domAffiliateCount,
    domAffiliateErrors,
    screenshots: shots.map((s) => path.join(SHOTS_DIR, s.name))
  };

  fs.writeFileSync(path.join(ROOT, 'private', 'browser-test-v4-report.json'), JSON.stringify(report, null, 2), 'utf-8');
  console.log('=== PLAYWRIGHT V4.0 BROWSER QA SUMMARY ===');
  console.log(`Overflow: ${overflowIssues.length}, H1 occlusion: ${h1OcclusionIssues.length}, Footer overlap: ${footerOverlapIssues.length}, Broken imgs: ${brokenImages.length}`);
  console.log(`Console errs: ${consoleErrors.length}, Page errs: ${pageErrors.length}, Failed reqs: ${failedRequests.length}`);
  console.log(`SPA sync: back=${backTitleMatchesHome}, forward=${forwardTitleMatchesRanking}, reload=${reloadTitleMatchesRanking}`);
  console.log(`Pagefind 16 keywords: zeroHits=${zeroHitKeywords.length}, totalTested=${pagefindResults.length}`);
  console.log(`HTTP 404: ${status404}, DOM Affiliate: ${domAffiliateCount} (errs=${domAffiliateErrors})`);

  const failed =
    overflowIssues.length > 0 ||
    h1OcclusionIssues.length > 0 ||
    footerOverlapIssues.length > 0 ||
    brokenImages.length > 0 ||
    consoleErrors.length > 0 ||
    pageErrors.length > 0 ||
    failedRequests.length > 0 ||
    domAffiliateErrors > 0 ||
    status404 !== 404 ||
    zeroHitKeywords.length > 0 ||
    !backTitleMatchesHome ||
    !forwardTitleMatchesRanking;

  if (failed) {
    console.error('PLAYWRIGHT V3.0 QA FAILED!');
    process.exit(1);
  }
  console.log('PLAYWRIGHT V3.0 BROWSER QA PASSED WITH ZERO ERRORS!');
} finally {
  await browser.close();
  server.close();
}
