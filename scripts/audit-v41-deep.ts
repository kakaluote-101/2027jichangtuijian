import fs from 'node:fs';
import path from 'node:path';
import { ARTICLES } from '../src/data/articles';
import { BRANDS } from '../src/data/brands';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'docs');
const PROD_DIR = path.join(ROOT, 'dist-prod');
const SIBLING_ROOT = path.dirname(ROOT);

function walk(dir: string, ext: string, out: string[] = [], maxDepth = 5, depth = 0): string[] {
  if (depth > maxDepth || !fs.existsSync(dir)) return out;
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name.startsWith('dist') || e.name === 'private' || e.name === 'pagefind' || e.name === 'assets') {
      continue;
    }
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      walk(full, ext, out, maxDepth, depth + 1);
    } else if (e.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

function stripMdForText(md: string): string {
  return md
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\|[^\n]*\|/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#>*`_\-\[\]()]/g, ' ')
    .replace(/\s+/g, '');
}

function ngrams(text: string, n = 10): Set<string> {
  const s = new Set<string>();
  if (text.length < n) return s;
  for (let i = 0; i <= text.length - n; i += 2) {
    s.add(text.slice(i, i + n));
  }
  return s;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  for (const x of small) {
    if (large.has(x)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

// 1. Content hygiene scan on all 48 articles + 8 brands markdown
const hygieneIssues: Array<{ file: string; type: string; sample: string }> = [];
const ourDocs: Array<{ id: string; title: string; url: string; file: string; raw: string; text: string; grams: Set<string>; headings: string[] }> = [];

for (const a of ARTICLES) {
  const rel = a.path.replace(/^\//, '') + '.md';
  const fp = path.join(DOCS_DIR, rel);
  const raw = fs.readFileSync(fp, 'utf-8');
  const body = raw.replace(/^---[\s\S]*?---\s*/, '');
  const noCode = body.replace(/```[\s\S]*?```/g, '');

  // Unclosed code fences
  const fenceCount = (body.match(/^```/gm) || []).length;
  if (fenceCount % 2 !== 0) hygieneIssues.push({ file: rel, type: 'unclosed-code-fence', sample: `count=${fenceCount}` });

  // Raw math leak
  const mathMatch = noCode.match(/\$\$[\s\S]{1,120}?\$\$|\$[^$\n]{2,60}\$|\\frac\{|\\approx|\\times/);
  if (mathMatch) hygieneIssues.push({ file: rel, type: 'raw-math-leak', sample: mathMatch[0].slice(0, 80) });

  // Replacement char
  if (raw.includes('\uFFFD')) hygieneIssues.push({ file: rel, type: 'replacement-char', sample: 'U+FFFD found' });

  // Consecutive duplicate paragraphs
  const paras = noCode.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 60 && !p.startsWith('|') && !p.startsWith('#'));
  for (let i = 1; i < paras.length; i++) {
    if (paras[i] === paras[i - 1]) {
      hygieneIssues.push({ file: rel, type: 'consecutive-duplicate-para', sample: paras[i].slice(0, 60) });
    }
  }

  const text = stripMdForText(raw);
  const headings = [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim());
  ourDocs.push({ id: a.id, title: a.title, url: a.path, file: rel, raw, text, grams: ngrams(text, 10), headings });
}

for (const b of BRANDS) {
  const rel = b.profilePath.replace(/^\//, '') + '.md';
  const fp = path.join(DOCS_DIR, rel);
  const raw = fs.readFileSync(fp, 'utf-8');
  const body = raw.replace(/^---[\s\S]*?---\s*/, '');
  const noCode = body.replace(/```[\s\S]*?```/g, '');
  const fenceCount = (body.match(/^```/gm) || []).length;
  if (fenceCount % 2 !== 0) hygieneIssues.push({ file: rel, type: 'unclosed-code-fence', sample: `count=${fenceCount}` });
  const mathMatch = noCode.match(/\$\$[\s\S]{1,120}?\$\$|\$[^$\n]{2,60}\$|\\frac\{|\\approx|\\times/);
  if (mathMatch) hygieneIssues.push({ file: rel, type: 'raw-math-leak', sample: mathMatch[0].slice(0, 80) });
  if (raw.includes('\uFFFD')) hygieneIssues.push({ file: rel, type: 'replacement-char', sample: 'U+FFFD found' });
  const text = stripMdForText(raw);
  const headings = [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim());
  ourDocs.push({ id: `brand-${b.id}`, title: b.name, url: b.profilePath, file: rel, raw, text, grams: ngrams(text, 10), headings });
}

// 2. HTML scan across all 94 HTML pages (Vue template leaks, NaN/Infinity/undefined in visible text, garbled entities, SEO inventory)
const htmlFiles = walk(PROD_DIR, '.html', [], 6);
const htmlHygieneIssues: Array<{ url: string; type: string; sample: string }> = [];
const seoInventory: Array<{
  url: string;
  is404: boolean;
  title: string;
  descLen: number;
  h1Count: number;
  h1: string;
  canonical: string;
  ogTitle: boolean;
  ogImage: boolean;
  twitterCard: boolean;
  lang: string;
  jsonLdCount: number;
  missingAltImgs: number;
  visibleTextLen: number;
}> = [];

for (const file of htmlFiles) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const is404 = rel === '404.html';
  const url = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? '/' + rel.slice(0, -'index.html'.length) : '/' + rel.replace(/\.html$/, '');
  const html = fs.readFileSync(file, 'utf-8');

  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || '';
  const visibleText = bodyMatch
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (/\{\{[^}]{1,80}\}\}/.test(visibleText)) {
    htmlHygieneIssues.push({ url, type: 'vue-mustache-leak', sample: visibleText.match(/\{\{[^}]{1,80}\}\}/)?.[0] || '' });
  }
  if (/\b(NaN|Infinity|undefined)\b/.test(visibleText)) {
    htmlHygieneIssues.push({ url, type: 'js-runtime-token-leak', sample: visibleText.match(/.{0,20}\b(NaN|Infinity|undefined)\b.{0,20}/)?.[0] || '' });
  }
  if (/&amp;amp;|&#xFFFD;|\uFFFD/.test(html)) {
    htmlHygieneIssues.push({ url, type: 'html-entity-garble', sample: 'double-encoded or U+FFFD' });
  }

  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() || '';
  const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim() || '';
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1Text = h1Matches[0]?.[1]?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || '';
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] || '';
  const lang = html.match(/<html[^>]*lang="([^"]*)"/i)?.[1] || '';
  const jsonLdCount = (html.match(/<script\s+type="application\/ld\+json">/gi) || []).length;
  const imgTags = html.match(/<img\s+[^>]*>/gi) || [];
  const missingAltImgs = imgTags.filter((t) => !/\salt="/i.test(t)).length;

  seoInventory.push({
    url,
    is404,
    title,
    descLen: desc.length,
    h1Count: h1Matches.length,
    h1: h1Text,
    canonical,
    ogTitle: /property="og:title"/i.test(html),
    ogImage: /property="og:image"/i.test(html),
    twitterCard: /name="twitter:card"/i.test(html),
    lang,
    jsonLdCount,
    missingAltImgs,
    visibleTextLen: visibleText.length
  });
}

// 3. Search-intent pair overlap check (7 pairs)
const INTENT_PAIRS: Array<[string, string, string]> = [
  ['首页 vs 排行榜', '/', '/ranking/'],
  ['机场推荐(首页) vs 翻墙机场', '/', '/fanqiang/'],
  ['梯子推荐 vs 翻墙指南', '/tizi/', '/fanqiang/'],
  ['2026回顾 vs 价格年鉴', '/2026/', '/yearbook/'],
  ['稳定机场 vs 高速机场', '/topics/stable-airports', '/topics/high-speed-airports'],
  ['便宜机场 vs 性价比/低价指南', '/topics/cheap-airports', '/guides/budget-under-20-yuan-airports'],
  ['Clash机场 vs 客户端中心', '/clash/', '/clients/']
];

function loadHtmlPageFeatures(urlPath: string) {
  const fp = urlPath === '/'
    ? path.join(PROD_DIR, 'index.html')
    : urlPath.endsWith('/')
      ? path.join(PROD_DIR, urlPath.slice(1), 'index.html')
      : path.join(PROD_DIR, urlPath.slice(1) + '.html');
  const html = fs.readFileSync(fp, 'utf-8');
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() || '';
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || '';
  const main = html
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  const headings = [...main.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').trim()
  );
  const plain = main.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
  return { title, h1, first300: plain.slice(0, 300), headings, grams: ngrams(plain, 10) };
}

const intentChecks = INTENT_PAIRS.map(([label, aUrl, bUrl]) => {
  const a = loadHtmlPageFeatures(aUrl);
  const b = loadHtmlPageFeatures(bUrl);
  const bodyJaccard = Number((jaccard(a.grams, b.grams) * 100).toFixed(2));
  const headingOverlap = a.headings.filter((h) => b.headings.includes(h));
  return {
    pair: label,
    urlA: aUrl,
    urlB: bUrl,
    titleA: a.title,
    titleB: b.title,
    h1A: a.h1,
    h1B: b.h1,
    body10GramJaccardPct: bodyJaccard,
    sharedHeadingsCount: headingOverlap.length,
    sharedHeadings: headingOverlap.slice(0, 5)
  };
});

// 4. Cross-site originality check against accessible sibling blog directories
const siblingDirs = fs
  .readdirSync(SIBLING_ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== path.basename(ROOT));

let sitesWithMd = 0;
let externalMdFiles = 0;
let maxCrossJaccard = 0;
const topCrossMatches: Array<{ ourDoc: string; externalSite: string; externalFile: string; jaccardPct: number }> = [];

for (const dir of siblingDirs) {
  const sitePath = path.join(SIBLING_ROOT, dir.name);
  const mdFiles = walk(sitePath, '.md', [], 4).filter((f) => {
    const base = path.basename(f).toLowerCase();
    return base !== 'readme.md' && base !== 'changelog.md' && !f.includes('node_modules');
  });
  if (mdFiles.length === 0) continue;
  sitesWithMd++;
  for (const mf of mdFiles) {
    let raw = '';
    try {
      raw = fs.readFileSync(mf, 'utf-8');
    } catch {
      continue;
    }
    const text = stripMdForText(raw);
    if (text.length < 300) continue;
    externalMdFiles++;
    const extGrams = ngrams(text, 10);
    for (const our of ourDocs) {
      const score = jaccard(our.grams, extGrams);
      if (score > maxCrossJaccard) maxCrossJaccard = score;
      if (score >= 0.05) {
        topCrossMatches.push({
          ourDoc: our.url,
          externalSite: dir.name,
          externalFile: path.relative(sitePath, mf).replace(/\\/g, '/'),
          jaccardPct: Number((score * 100).toFixed(2))
        });
      }
    }
  }
}

topCrossMatches.sort((a, b) => b.jaccardPct - a.jaccardPct);

const summary = {
  generatedAt: new Date().toISOString(),
  markdownHygieneIssuesCount: hygieneIssues.length,
  markdownHygieneIssues: hygieneIssues,
  htmlHygieneIssuesCount: htmlHygieneIssues.length,
  htmlHygieneIssues,
  seoPagesChecked: seoInventory.length,
  seoMissingOgImage: seoInventory.filter((p) => !p.is404 && !p.ogImage).length,
  seoMissingTwitterCard: seoInventory.filter((p) => !p.is404 && !p.twitterCard).length,
  seoMissingAltImgsTotal: seoInventory.reduce((s, p) => s + p.missingAltImgs, 0),
  intentChecks,
  crossSiteCheck: {
    siblingDirsScanned: siblingDirs.length,
    sitesWithReadableMarkdown: sitesWithMd,
    externalArticlesCompared: externalMdFiles,
    ourDocsCompared: ourDocs.length,
    max10GramJaccardPct: Number((maxCrossJaccard * 100).toFixed(2)),
    pairsAbove5PctCount: topCrossMatches.length,
    topMatches: topCrossMatches.slice(0, 10)
  }
};

fs.writeFileSync(path.join(ROOT, 'private', 'deep-audit-v41.json'), JSON.stringify(summary, null, 2), 'utf-8');
fs.writeFileSync(path.join(ROOT, 'private', 'seo-inventory-v41.json'), JSON.stringify(seoInventory, null, 2), 'utf-8');

console.log('=== V4.1 DEEP CONTENT, INTENT, SEO & CROSS-SITE AUDIT ===');
console.log(JSON.stringify({
  markdownHygieneIssues: hygieneIssues.length,
  htmlHygieneIssues: htmlHygieneIssues.length,
  seoPagesChecked: seoInventory.length,
  seoMissingOgImage: summary.seoMissingOgImage,
  seoMissingTwitterCard: summary.seoMissingTwitterCard,
  seoMissingAltImgsTotal: summary.seoMissingAltImgsTotal,
  crossSite: summary.crossSiteCheck
}, null, 2));
console.log('Intent pair checks:');
for (const ic of intentChecks) {
  console.log(`  ${ic.pair}: 10-gram Jaccard=${ic.body10GramJaccardPct}%, sharedHeadings=${ic.sharedHeadingsCount}`);
}
if (hygieneIssues.length > 0) console.log('MD hygiene issues:', hygieneIssues.slice(0, 10));
if (htmlHygieneIssues.length > 0) console.log('HTML hygiene issues:', htmlHygieneIssues.slice(0, 10));
