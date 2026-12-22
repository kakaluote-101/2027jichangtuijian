import fs from 'node:fs';
import path from 'node:path';
import { ARTICLES } from '../src/data/articles';
import { BRANDS } from '../src/data/brands';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'docs');
const PROD_DIR = path.join(ROOT, 'dist-prod');

function countNonTableZh(md: string): number {
  const cleaned = md
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\|[^\n]*\|/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ');
  return (cleaned.match(/[\u4e00-\u9fa5]/g) || []).length;
}

// Inbound links across all 93 indexable HTML pages
const inboundMap = new Map<string, number>();
function walkHtml(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'pagefind' || e.name === 'assets') continue;
      walkHtml(full, out);
    } else if (e.name.endsWith('.html') && e.name !== '404.html') {
      out.push(full);
    }
  }
  return out;
}

const htmlFiles = walkHtml(PROD_DIR);
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf-8');
  const body = html
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '');
  const matches = body.matchAll(/href="(\/[^"#?]*)"/gi);
  for (const m of matches) {
    const target = m[1].replace(/\.html$/, '');
    inboundMap.set(target, (inboundMap.get(target) || 0) + 1);
  }
}

const articleAudit = ARTICLES.map((a) => {
  const fp = path.join(DOCS_DIR, a.path.replace(/^\//, '') + '.md');
  const raw = fs.readFileSync(fp, 'utf-8');
  const zh = countNonTableZh(raw);
  const body = raw.replace(/^---[\s\S]*?---\s*/, '');
  const internalLinks = (body.match(/\]\(\/[^)]+\)/g) || []).length;
  const tables = (body.match(/^\|.+\|$/gm) || []).length > 0;
  const faqCount = (body.match(/^###\s+\d+\./gm) || []).length;
  const hasSourceOrDate = /资料来源|核验|11\.txt|官网/.test(body);
  const inboundBodyLinks = inboundMap.get(a.path) || 0;
  const minTarget = parseInt(a.targetWords.split('-')[0] || '3500', 10);
  return {
    code: a.code,
    group: a.group,
    path: a.path,
    title: a.title,
    zhChars: zh,
    minTarget,
    belowTarget: zh < minTarget,
    outboundInternalLinks: internalLinks,
    inboundBodyLinks,
    hasTable: tables,
    faqCount,
    hasSourceOrDate
  };
});

// Keyword candidates audit
const kwMd = fs.readFileSync(path.join(ROOT, 'private', 'docs', 'KEYWORD-CANDIDATES-V4.md'), 'utf-8');
const kwRows = [...kwMd.matchAll(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\/[^|\s]*)\s*\|/gm)].map((m) => ({
  keyword: m[1].trim(),
  category: m[2].trim(),
  url: m[3].trim()
}));
const kwCounts = new Map<string, string[]>();
for (const r of kwRows) {
  if (r.keyword === '关键词' || r.keyword.startsWith('---')) continue;
  kwCounts.set(r.keyword, [...(kwCounts.get(r.keyword) || []), r.url]);
}
const dupKeywords = [...kwCounts.entries()].filter(([, urls]) => urls.length > 1);
const urlKwCounts = new Map<string, number>();
for (const r of kwRows) {
  if (r.keyword === '关键词' || r.keyword.startsWith('---')) continue;
  urlKwCounts.set(r.url, (urlKwCounts.get(r.url) || 0) + 1);
}

// Affiliate reconciliation summary by brand & page type
const affJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'private', 'affiliate-reconciliation-v41.json'), 'utf-8'));

// IndexNow dry-run check
const indexNowDryRunPath = path.join(ROOT, 'private', 'indexnow-dry-run.json');
const indexNowDryRun = fs.existsSync(indexNowDryRunPath) ? JSON.parse(fs.readFileSync(indexNowDryRunPath, 'utf-8')) : null;

const summary = {
  articlesTotal: articleAudit.length,
  belowTargetCount: articleAudit.filter((a) => a.belowTarget).length,
  lowestZhArticles: [...articleAudit].sort((a, b) => a.zhChars - b.zhChars).slice(0, 8),
  lowestInboundArticles: [...articleAudit].sort((a, b) => a.inboundBodyLinks - b.inboundBodyLinks).slice(0, 10),
  lowestOutboundArticles: [...articleAudit].sort((a, b) => a.outboundInternalLinks - b.outboundInternalLinks).slice(0, 8),
  noTableArticles: articleAudit.filter((a) => !a.hasTable).map((a) => `${a.code} ${a.path}`),
  keywordRowsParsed: kwCounts.size,
  duplicateKeywordsCount: dupKeywords.length,
  duplicateKeywords: dupKeywords.slice(0, 10),
  topKeywordLandingPages: [...urlKwCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12),
  affiliatePagesCount: affJson.pagesWithAffiliateLinks.length,
  affiliateTotal: affJson.totals.staticHtmlAll93Pages,
  brandInboundLinks: BRANDS.map((b) => ({ id: b.id, name: b.name, path: b.profilePath, inboundBodyLinks: inboundMap.get(b.profilePath) || 0 })),
  indexNowDryRunSummary: indexNowDryRun ? { host: indexNowDryRun.host, keyLocation: indexNowDryRun.keyLocation, urlCount: indexNowDryRun.urlList?.length } : null
};

fs.writeFileSync(path.join(ROOT, 'private', 'v42-analysis.json'), JSON.stringify({ summary, articleAudit }, null, 2), 'utf-8');
console.log(JSON.stringify(summary, null, 2));
