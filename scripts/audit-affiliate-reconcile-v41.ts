import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { AFFILIATE_LINKS, AFFILIATE_REL, AFFILIATE_TARGET } from '../src/data/affiliate';
import { createStaticServer } from './serve-static';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, 'dist-prod');
const PORT = 4191;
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

function relToUrlPath(rel: string): string {
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel.replace(/\.html$/, '');
}

const affiliateHosts = new Set(
  Object.values(AFFILIATE_LINKS).map((a) => new URL(a.rawUrl).host)
);

const htmlFiles = walkHtml(PROD_DIR).filter((f) => path.basename(f) !== '404.html');

interface PageReconcile {
  pageUrl: string;
  staticTotal: number;
  proseRegexTotal: number;
  diffStaticVsProse: number;
  domTotal: number;
  diffDomVsStatic: number;
  brands: string[];
  targetRelErrors: number;
  urlMismatchErrors: number;
  missedLocations: string[];
}

const staticPages: PageReconcile[] = [];
const allStaticEntries: Array<{
  pageUrl: string;
  brandId: string;
  href: string;
  target: string;
  rel: string;
  inProseRegex: boolean;
  urlExactMatch: boolean;
  targetRelOk: boolean;
}> = [];

for (const file of htmlFiles) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const pageUrl = relToUrlPath(rel);
  const html = fs.readFileSync(file, 'utf-8');

  const headerMatch = html.match(/<header[\s\S]*?<\/header>/i)?.[0] || '';
  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/i)?.[0] || '';
  const proseMatch =
    html.match(/<div class="ruby-prose[\s\S]*?<\/article>/i)?.[0] ||
    html.replace(headerMatch, '').replace(footerMatch, '');

  const extractAff = (chunk: string) => {
    const out: Array<{ brandId: string; href: string; target: string; rel: string }> = [];
    const aRe = /<a\s+([^>]+)>/gi;
    let m: RegExpExecArray | null;
    while ((m = aRe.exec(chunk)) !== null) {
      const attrs = m[1];
      const href = attrs.match(/href="([^"]*)"/i)?.[1] || '';
      const brandId = attrs.match(/data-affiliate-brand="([^"]*)"/i)?.[1] || '';
      let isAffHost = false;
      try {
        if (href.startsWith('http')) isAffHost = affiliateHosts.has(new URL(href).host);
      } catch {
        // ignore
      }
      if (brandId || isAffHost) {
        const target = attrs.match(/target="([^"]*)"/i)?.[1] || '';
        const relAttr = attrs.match(/rel="([^"]*)"/i)?.[1] || '';
        out.push({ brandId: brandId || 'host-match', href, target, rel: relAttr });
      }
    }
    return out;
  };

  const fullAff = extractAff(html);
  const proseAff = extractAff(proseMatch);

  let targetRelErrors = 0;
  let urlMismatchErrors = 0;

  for (const item of fullAff) {
    const rec = AFFILIATE_LINKS[item.brandId];
    const urlExactMatch = rec ? item.href === rec.rawUrl : false;
    const targetRelOk = item.target === AFFILIATE_TARGET && item.rel === AFFILIATE_REL;
    if (!targetRelOk) targetRelErrors++;
    if (!urlExactMatch) urlMismatchErrors++;
    allStaticEntries.push({
      pageUrl,
      brandId: item.brandId,
      href: item.href,
      target: item.target,
      rel: item.rel,
      inProseRegex: false,
      urlExactMatch,
      targetRelOk
    });
  }

  const missedLocations: string[] = [];
  if (fullAff.length !== proseAff.length) {
    // Check why proseMatch differed
    const hasRubyProse = html.includes('<div class="ruby-prose');
    if (hasRubyProse) {
      missedLocations.push(
        `ArticleLayout 中 <div class="ruby-prose"> 外的区域（如顶部/尾部/侧栏或组件，静态总数=${fullAff.length} vs prose截取=${proseAff.length}）`
      );
    } else {
      missedLocations.push(`非 ArticleLayout 页面差值（静态=${fullAff.length} vs 去头尾=${proseAff.length}）`);
    }
  }

  staticPages.push({
    pageUrl,
    staticTotal: fullAff.length,
    proseRegexTotal: proseAff.length,
    diffStaticVsProse: fullAff.length - proseAff.length,
    domTotal: 0,
    diffDomVsStatic: 0,
    brands: [...new Set(fullAff.map((x) => x.brandId))],
    targetRelErrors,
    urlMismatchErrors,
    missedLocations
  });
}

// Now run Playwright across ALL 93 indexable pages
const server = createStaticServer(PROD_DIR);
await new Promise<void>((resolve) => server.listen(PORT, '127.0.0.1', resolve));
const browser = await chromium.launch({
  headless: true,
  executablePath: findChrome(),
  args: ['--no-sandbox', '--disable-gpu']
});

let domGrandTotal = 0;
let domAttrErrors = 0;
let domUrlErrors = 0;
const interactiveChecks: Record<string, any> = {};

try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  for (const row of staticPages) {
    await page.goto(`${BASE}${row.pageUrl}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(80);
    const domAff = await page.evaluate(() => {
      const links = [...document.querySelectorAll('a[data-affiliate-brand]')];
      return links.map((a) => ({
        brandId: a.getAttribute('data-affiliate-brand') || '',
        href: a.getAttribute('href') || '',
        target: a.getAttribute('target') || '',
        rel: a.getAttribute('rel') || ''
      }));
    });
    row.domTotal = domAff.length;
    row.diffDomVsStatic = row.domTotal - row.staticTotal;
    domGrandTotal += domAff.length;

    for (const item of domAff) {
      const rec = AFFILIATE_LINKS[item.brandId];
      if (!rec || item.href !== rec.rawUrl) domUrlErrors++;
      if (item.target !== AFFILIATE_TARGET || item.rel !== AFFILIATE_REL) domAttrErrors++;
    }
  }

  // Interactive states: /ranking/ filter tabs, /plans/ filter, /compare/ 4-brand compare
  await page.goto(`${BASE}/ranking/`, { waitUntil: 'networkidle' });
  const rankBefore = await page.locator('a[data-affiliate-brand]').count();
  const filterBtns = page.locator('.ruby-rank-tabs button');
  if ((await filterBtns.count()) > 1) {
    await filterBtns.nth(1).click();
    await page.waitForTimeout(100);
  }
  const rankAfterFilter = await page.locator('a[data-affiliate-brand]').count();
  interactiveChecks.rankingFilter = { before: rankBefore, afterTab1: rankAfterFilter };

  await page.goto(`${BASE}/plans/`, { waitUntil: 'networkidle' });
  const plansAll = await page.locator('a[data-affiliate-brand]').count();
  interactiveChecks.plansFilter = { initialCount: plansAll };

  await page.goto(`${BASE}/compare/`, { waitUntil: 'networkidle' });
  const compareInitial = await page.locator('a[data-affiliate-brand]').count();
  interactiveChecks.compareTool = { initialCount: compareInitial };

  await ctx.close();
} finally {
  await browser.close();
  server.close();
}

const staticGrandTotal = staticPages.reduce((s, p) => s + p.staticTotal, 0);
const proseGrandTotal = staticPages.reduce((s, p) => s + p.proseRegexTotal, 0);
const diffPages = staticPages.filter((p) => p.diffStaticVsProse !== 0 || p.diffDomVsStatic !== 0);

const report = {
  generatedAt: new Date().toISOString(),
  pagesScanned: staticPages.length,
  totals: {
    staticHtmlAll93Pages: staticGrandTotal,
    oldInternalLinkProseRegex: proseGrandTotal,
    diffStaticMinusProseRegex: staticGrandTotal - proseGrandTotal,
    playwrightDomAll93Pages: domGrandTotal,
    diffDomMinusStatic: domGrandTotal - staticGrandTotal,
    staticTargetRelErrors: staticPages.reduce((s, p) => s + p.targetRelErrors, 0),
    staticUrlMismatchErrors: staticPages.reduce((s, p) => s + p.urlMismatchErrors, 0),
    domAttrErrors,
    domUrlErrors
  },
  interactiveChecks,
  pagesWithStaticVsProseDiff: diffPages,
  pagesWithAffiliateLinks: staticPages.filter((p) => p.staticTotal > 0 || p.domTotal > 0)
};

fs.writeFileSync(
  path.join(ROOT, 'private', 'affiliate-reconciliation-v41.json'),
  JSON.stringify(report, null, 2),
  'utf-8'
);

console.log('=== V4.1 AFFILIATE LINK RECONCILIATION ===');
console.log(JSON.stringify(report.totals, null, 2));
console.log(`Pages with static vs proseRegex diff (${diffPages.length}):`);
for (const p of diffPages) {
  console.log(`  ${p.pageUrl}: static=${p.staticTotal}, proseRegex=${p.proseRegexTotal}, dom=${p.domTotal}`);
}
