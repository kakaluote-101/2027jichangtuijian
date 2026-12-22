import fs from 'node:fs';
import path from 'node:path';
import { AFFILIATE_LINKS } from '../src/data/affiliate';
import { ARTICLES } from '../src/data/articles';
import { BRANDS } from '../src/data/brands';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, 'dist-prod');
const SITE_URL = 'https://2027jichangtuijian.com';
const FORBIDDEN = [
  '未核实',
  '未测试',
  '商业指定顺序',
  '非实测排名',
  '本站尚未独立实测',
  '尚未实测',
  '规则待核实',
  'AffiliateLink',
  '曜红珍藏刊',
  '周期分组严禁混写',
  '第一名独立大幅杂志展台呈现',
  '第二第三名采用精致双列对照',
  '采用高可读横向资料列表',
  '避免不同标题下套用同一榜单',
  '拒绝凭空编造过往曲线',
  '本地化徽章存储',
  '占位内容',
  '晚高峰实测',
  '真实测速排名',
  '全网最快',
  '永久免费',
  '绝对稳定',
  '永不跑路',
  '实测第一'
];

if (!fs.existsSync(PROD_DIR)) {
  console.error('dist-prod/ does not exist. Run npm run build:prod first.');
  process.exit(1);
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

const htmlFiles = walkHtml(PROD_DIR);
const knownPaths = new Set<string>();
const indexableUrls = new Set<string>();
const inboundCounts = new Map<string, number>();

const titles = new Map<string, string[]>();
const descriptions = new Map<string, string[]>();

let affiliateTotal = 0;
let missingTargetBlank = 0;
let missingSponsored = 0;
let missingNofollow = 0;
let missingNoopener = 0;
let missingNoreferrer = 0;
let affiliateUrlChanged = 0;
let internalNofollowCount = 0;
let brokenInternalLinks = 0;
let forbiddenHits = 0;
let jsonLdErrors = 0;
let h1Issues = 0;
let canonicalIssues = 0;

const issues: string[] = [];
const knownRawUrls = new Set(Object.values(AFFILIATE_LINKS).map((a) => a.rawUrl));
const affiliateHosts = new Set(
  Object.values(AFFILIATE_LINKS).map((a) => {
    try {
      return new URL(a.rawUrl).host;
    } catch {
      return '';
    }
  })
);

for (const file of htmlFiles) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const urlPath = relToUrlPath(rel);
  knownPaths.add(urlPath);
  inboundCounts.set(urlPath, 0);
}

for (const file of htmlFiles) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const urlPath = relToUrlPath(rel);
  const html = fs.readFileSync(file, 'utf-8');
  const is404 = rel === '404.html';

  // Forbidden phrases
  for (const p of FORBIDDEN) {
    if (html.includes(p)) {
      forbiddenHits++;
      issues.push(`Forbidden phrase "${p}" in ${rel}`);
    }
  }

  // Title
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) {
    issues.push(`Missing <title> in ${rel}`);
  } else if (!is404) {
    titles.set(title, [...(titles.get(title) || []), urlPath]);
  }

  // Description
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const desc = descMatch ? descMatch[1].trim() : '';
  if (!desc && !is404) {
    issues.push(`Missing meta description in ${rel}`);
  } else if (!is404) {
    descriptions.set(desc, [...(descriptions.get(desc) || []), urlPath]);
  }

  // Single H1 (formal content pages; VitePress 404 shell hydrates client-side and is verified in Playwright)
  if (!is404) {
    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    if (h1Matches.length !== 1) {
      h1Issues++;
      issues.push(`Expected 1 H1 in ${rel}, found ${h1Matches.length}`);
    }
  }

  // Canonical & indexable
  const isNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!is404 && !isNoindex) {
    indexableUrls.add(`${SITE_URL}${urlPath}`);
    const expectedCanonical = `${SITE_URL}${urlPath}`;
    if (!canonicalMatch || canonicalMatch[1] !== expectedCanonical) {
      canonicalIssues++;
      issues.push(`Canonical mismatch in ${rel}: got ${canonicalMatch?.[1]} expected ${expectedCanonical}`);
    }
  }

  // JSON-LD validity
  const jsonLdRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = jsonLdRegex.exec(html)) !== null) {
    try {
      JSON.parse(m[1]);
    } catch {
      jsonLdErrors++;
      issues.push(`Invalid JSON-LD in ${rel}`);
    }
  }

  // Scan all <a> tags
  const aTagRegex = /<a\s+([^>]+)>/gi;
  while ((m = aTagRegex.exec(html)) !== null) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/href="([^"]*)"/i);
    if (!hrefMatch) continue;
    const href = hrefMatch[1].replace(/&amp;/g, '&');
    const relMatch = attrs.match(/rel="([^"]*)"/i);
    const relTokens = new Set((relMatch ? relMatch[1] : '').toLowerCase().split(/\s+/).filter(Boolean));
    const targetMatch = attrs.match(/target="([^"]*)"/i);

    if (!href || href === '#' || href.startsWith('javascript:')) {
      brokenInternalLinks++;
      issues.push(`Invalid href "${href}" in ${rel}`);
      continue;
    }

    if (href.startsWith('http://') || href.startsWith('https://')) {
      let host = '';
      try {
        host = new URL(href).host;
      } catch {
        continue;
      }
      if (host === 'localhost' || host.startsWith('127.0.0.1')) {
        brokenInternalLinks++;
        issues.push(`Localhost link "${href}" in ${rel}`);
        continue;
      }
      const isAffiliate = affiliateHosts.has(host) || attrs.includes('data-affiliate-brand');
      if (isAffiliate) {
        affiliateTotal++;
        if (targetMatch?.[1] !== '_blank') missingTargetBlank++;
        if (!relTokens.has('sponsored')) missingSponsored++;
        if (!relTokens.has('nofollow')) missingNofollow++;
        if (!relTokens.has('noopener')) missingNoopener++;
        if (!relTokens.has('noreferrer')) missingNoreferrer++;
        if (!knownRawUrls.has(href)) {
          affiliateUrlChanged++;
          issues.push(`Modified affiliate URL "${href}" in ${rel}`);
        }
      }
    } else if (href.startsWith('/')) {
      if (relTokens.has('nofollow') || relTokens.has('sponsored')) {
        internalNofollowCount++;
        issues.push(`Internal link "${href}" has nofollow/sponsored in ${rel}`);
      }
      const cleanTarget = href.split('#')[0].split('?')[0];
      if (
        cleanTarget === '/sitemap.xml' ||
        cleanTarget === '/rss.xml' ||
        cleanTarget === '/yearbook-prices.csv' ||
        cleanTarget.startsWith('/images/') ||
        cleanTarget.startsWith('/logos/')
      ) {
        continue;
      }
      const normalized = cleanTarget === '' ? '/' : cleanTarget;
      if (knownPaths.has(normalized)) {
        inboundCounts.set(normalized, (inboundCounts.get(normalized) || 0) + 1);
      } else {
        brokenInternalLinks++;
        issues.push(`Broken internal link "${href}" in ${rel}`);
      }
    }
  }
}

// Sitemap bidirectional diff
const sitemapPath = path.join(PROD_DIR, 'sitemap.xml');
const sitemapUrls = new Set<string>();
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const locRe = /<loc>([^<]+)<\/loc>/g;
  let lm: RegExpExecArray | null;
  while ((lm = locRe.exec(xml)) !== null) {
    sitemapUrls.add(lm[1].trim());
  }
}
const missingInSitemap = [...indexableUrls].filter((u) => !sitemapUrls.has(u));
const extraInSitemap = [...sitemapUrls].filter((u) => !indexableUrls.has(u));

// Orphan indexable pages (exclude /)
const orphanPages = [...indexableUrls]
  .map((u) => u.replace(SITE_URL, ''))
  .filter((p) => p !== '/' && (inboundCounts.get(p) || 0) === 0);

// Duplicate titles/descriptions
const dupTitles = [...titles.entries()].filter(([, arr]) => arr.length > 1);
const dupDescs = [...descriptions.entries()].filter(([, arr]) => arr.length > 1);

// Word count audit for 48 articles & 8 brand profiles
function countChineseChars(md: string, includeTables: boolean): number {
  let text = md.replace(/^---[\s\S]*?---\s*/, '');
  text = text.replace(/```[\s\S]*?```/g, '');
  text = text.replace(/<[^>]+>/g, '');
  text = text.replace(/https?:\/\/\S+/g, '');
  if (!includeTables) {
    text = text
      .split('\n')
      .filter((line) => !line.trim().startsWith('|'))
      .join('\n');
  }
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

const articleCounts = ARTICLES.map((a) => {
  const f = path.join(ROOT, 'docs', `${a.path.slice(1)}.md`);
  const md = fs.existsSync(f) ? fs.readFileSync(f, 'utf-8') : '';
  return {
    code: a.code,
    group: a.group,
    groupLabel: a.groupLabel,
    path: a.path,
    title: a.title,
    noTable: countChineseChars(md, false),
    withTable: countChineseChars(md, true)
  };
});

// Automated group summary + unit-test assertion (group sum === grand total)
const groupOrder = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const groupSummary = groupOrder.map((g) => {
  const items = articleCounts.filter((a) => a.group === g);
  const sorted = items.map((i) => i.noTable).sort((x, y) => x - y);
  const totalNoTable = items.reduce((s, i) => s + i.noTable, 0);
  const totalWithTable = items.reduce((s, i) => s + i.withTable, 0);
  const mid = Math.floor(sorted.length / 2);
  const medianNoTable =
    sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  return {
    group: g,
    count: items.length,
    totalNoTable,
    totalWithTable,
    avgNoTable: Math.round(totalNoTable / Math.max(1, items.length)),
    medianNoTable
  };
});

const groupSumCheck = groupSummary.reduce((s, g) => s + g.totalNoTable, 0);
const totalArticlesNoTableCheck = articleCounts.reduce((s, x) => s + x.noTable, 0);
if (groupSumCheck !== totalArticlesNoTableCheck) {
  throw new Error(`UNIT TEST FAILED: group sum (${groupSumCheck}) !== grand total (${totalArticlesNoTableCheck})`);
}

// Pagefind indexed URL count check (data-pagefind-body presence across indexable HTML)
const pagefindIndexedPaths = new Set<string>();
for (const file of htmlFiles) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  const html = fs.readFileSync(file, 'utf-8');
  if (html.includes('data-pagefind-body')) {
    pagefindIndexedPaths.add(`${SITE_URL}${relToUrlPath(rel)}`);
  }
}
const pagefindMissing = [...indexableUrls].filter((u) => !pagefindIndexedPaths.has(u));
const pagefindExtra = [...pagefindIndexedPaths].filter((u) => !indexableUrls.has(u));

const brandCounts = BRANDS.map((b) => {
  const f = path.join(ROOT, 'docs', 'brands', `${b.slug}.md`);
  const md = fs.existsSync(f) ? fs.readFileSync(f, 'utf-8') : '';
  return {
    id: b.id,
    name: b.name,
    noTable: countChineseChars(md, false),
    withTable: countChineseChars(md, true)
  };
});

const totalArticlesNoTable = articleCounts.reduce((s, x) => s + x.noTable, 0);
const totalArticlesWithTable = articleCounts.reduce((s, x) => s + x.withTable, 0);

const report = {
  scannedHtmlPages: htmlFiles.length,
  indexablePages: indexableUrls.size,
  sitemapUrls: sitemapUrls.size,
  sitemapDiffMissing: missingInSitemap.length,
  sitemapDiffExtra: extraInSitemap.length,
  pagefindIndexedCount: pagefindIndexedPaths.size,
  pagefindDiffMissing: pagefindMissing,
  pagefindDiffExtra: pagefindExtra,
  orphanPagesCount: orphanPages.length,
  orphanPages,
  duplicateTitlesCount: dupTitles.length,
  duplicateDescriptionsCount: dupDescs.length,
  h1Issues,
  canonicalIssues,
  jsonLdErrors,
  brokenInternalLinks,
  forbiddenHits,
  affiliate: {
    total: affiliateTotal,
    missingTargetBlank,
    missingSponsored,
    missingNofollow,
    missingNoopener,
    missingNoreferrer,
    affiliateUrlChanged,
    internalNofollowCount
  },
  wordCounts: {
    articlesCount: articleCounts.length,
    totalArticlesNoTable,
    totalArticlesWithTable,
    groupSumEqualsGrandTotal: groupSumCheck === totalArticlesNoTable,
    groupSummary,
    minArticleNoTable: Math.min(...articleCounts.map((a) => a.noTable)),
    maxArticleNoTable: Math.max(...articleCounts.map((a) => a.noTable)),
    articleCounts,
    brandCounts
  },
  issues
};

const privateDir = path.join(ROOT, 'private');
if (fs.existsSync(privateDir)) {
  fs.writeFileSync(path.join(privateDir, 'audit-site-report.json'), JSON.stringify(report, null, 2), 'utf-8');
}

console.log('=== SITE AUDIT SUMMARY ===');
console.log(`Scanned HTML pages: ${report.scannedHtmlPages} (Indexable: ${report.indexablePages}, Sitemap: ${report.sitemapUrls})`);
console.log(`Sitemap diff: missing=${report.sitemapDiffMissing}, extra=${report.sitemapDiffExtra}`);
console.log(`Orphan pages: ${report.orphanPagesCount}, Broken internal links: ${report.brokenInternalLinks}`);
console.log(`Dup titles: ${report.duplicateTitlesCount}, Dup descs: ${report.duplicateDescriptionsCount}, H1 issues: ${h1Issues}, Canonical issues: ${canonicalIssues}, JSON-LD errors: ${jsonLdErrors}`);
console.log(`Forbidden phrases: ${forbiddenHits}`);
console.log(`Affiliate links: total=${affiliateTotal}, missingTarget=${missingTargetBlank}, missingSponsored=${missingSponsored}, missingNofollow=${missingNofollow}, missingNoopener=${missingNoopener}, missingNoreferrer=${missingNoreferrer}, urlChanged=${affiliateUrlChanged}, internalNofollow=${internalNofollowCount}`);
console.log(`Articles (48): non-table=${totalArticlesNoTable} chars, with-table=${totalArticlesWithTable} chars (groupSumUnitTest=${groupSumCheck === totalArticlesNoTable})`);
console.log(`Group totals: ${groupSummary.map((g) => `${g.group}:${g.totalNoTable}`).join(' | ')}`);
console.log(`Pagefind indexable coverage: ${pagefindIndexedPaths.size}/${indexableUrls.size} (missing=${pagefindMissing.length}, extra=${pagefindExtra.length})`);

const failed =
  missingInSitemap.length > 0 ||
  extraInSitemap.length > 0 ||
  orphanPages.length > 0 ||
  dupTitles.length > 0 ||
  dupDescs.length > 0 ||
  h1Issues > 0 ||
  canonicalIssues > 0 ||
  jsonLdErrors > 0 ||
  brokenInternalLinks > 0 ||
  forbiddenHits > 0 ||
  missingTargetBlank > 0 ||
  missingSponsored > 0 ||
  missingNofollow > 0 ||
  missingNoopener > 0 ||
  missingNoreferrer > 0 ||
  affiliateUrlChanged > 0 ||
  internalNofollowCount > 0;

if (failed) {
  console.error('AUDIT FAILED. Issues:', issues.slice(0, 30));
  process.exit(1);
}
console.log('SITE AUDIT PASSED WITH ZERO ERRORS!');
