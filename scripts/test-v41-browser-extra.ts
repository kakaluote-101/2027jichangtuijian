import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { createStaticServer } from './serve-static';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, 'dist-prod');
const PORT = 4195;
const BASE = `http://127.0.0.1:${PORT}`;

function findChrome(): string {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chrome/Edge found');
}

function walkHtml(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'pagefind' || e.name === 'assets') continue;
      walkHtml(full, out);
    } else if (e.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function relToUrl(rel: string): string {
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel.replace(/\.html$/, '');
}

const allRoutes = walkHtml(PROD_DIR)
  .filter((f) => path.basename(f) !== '404.html')
  .map((f) => relToUrl(path.relative(PROD_DIR, f).replace(/\\/g, '/')));

const server = createStaticServer(PROD_DIR);
await new Promise<void>((r) => server.listen(PORT, '127.0.0.1', r));

const browser = await chromium.launch({
  headless: true,
  executablePath: findChrome(),
  args: ['--no-sandbox', '--disable-gpu']
});

const issues: string[] = [];
const couponSimResults: Record<string, any> = {};
const urlVariantResults: Array<{ path: string; status: number; h1Count: number }> = [];

try {
  // 1. All 93 indexable pages on Desktop (1440x900) and Mobile (390x844)
  for (const vp of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'mobile', width: 390, height: 844 }
  ]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => issues.push(`[${vp.name}] pageerror: ${e.message}`));

    for (const r of allRoutes) {
      await page.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(40);
      const res = await page.evaluate(() => {
        const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        const h1Count = document.querySelectorAll('h1').length;
        const text = document.body.innerText || '';
        const hasNan = /\b(NaN|Infinity|undefined)\b/.test(text);
        const imgs = [...document.querySelectorAll('img')];
        const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0).length;
        return { overflow, h1Count, hasNan, broken };
      });
      if (res.overflow > 2) issues.push(`[${vp.name}] ${r}: overflow=${res.overflow}px`);
      if (res.h1Count !== 1) issues.push(`[${vp.name}] ${r}: h1Count=${res.h1Count}`);
      if (res.hasNan) issues.push(`[${vp.name}] ${r}: NaN/Infinity/undefined in visible text`);
      if (res.broken > 0) issues.push(`[${vp.name}] ${r}: brokenImgs=${res.broken}`);
    }
    await ctx.close();
  }

  // 2. Verify production ignores public ?simDate= query param (V4.3 security requirement)
  const simCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const simPage = await simCtx.newPage();

  await simPage.goto(`${BASE}/?simDate=2027-03-11T00:05:00`, { waitUntil: 'networkidle' });
  const homeActiveChip = await simPage.locator('.ruby-glass-chip:has-text("近期优惠")').count();
  const homeActiveCopy = await simPage.locator('.ruby-no1-coupon-bar button').count();
  const homeExpiredTicket = await simPage.locator('.ruby-ticket[data-coupon-status="expired"]').count();

  couponSimResults.prodIgnoresSimDate = {
    homeActiveChip,
    homeActiveCopy,
    homeExpiredTicket
  };

  if (homeActiveChip !== 1 || homeActiveCopy !== 1 || homeExpiredTicket !== 0) {
    issues.push('Production should ignore public ?simDate query param');
  }

  // 3. URL variants check
  const variants = [
    '/',
    '/index.html',
    '/ranking/',
    '/brands/wugui',
    '/brands/wugui?ref=v41',
    '/non-existent-v41-probe'
  ];
  for (const v of variants) {
    const resp = await simPage.goto(`${BASE}${v}`, { waitUntil: 'domcontentloaded' });
    const h1Count = await simPage.locator('h1').count();
    urlVariantResults.push({ path: v, status: resp?.status() || 0, h1Count });
  }

  await simCtx.close();
} finally {
  await browser.close();
  server.close();
}

const report = {
  generatedAt: new Date().toISOString(),
  pagesCheckedPerViewport: allRoutes.length,
  totalChecks: allRoutes.length * 2,
  issuesCount: issues.length,
  issues,
  couponSimResults,
  urlVariantResults
};

fs.writeFileSync(path.join(ROOT, 'private', 'browser-extra-v41-report.json'), JSON.stringify(report, null, 2), 'utf-8');
console.log('=== V4.1 93-PAGE + COUPON EXPIRY SIM + URL VARIANTS ===');
console.log(JSON.stringify(report, null, 2));
if (issues.length > 0) process.exit(1);
