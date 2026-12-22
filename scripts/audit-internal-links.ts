import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, 'dist-prod');

if (!fs.existsSync(PROD_DIR)) {
  console.error('dist-prod not found');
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

const files = walkHtml(PROD_DIR).filter((f) => path.basename(f) !== '404.html');
let navLinks = 0;
let footerLinks = 0;
let bodyInternalLinks = 0;
let relatedLinks = 0;
let brandLinks = 0;
let affiliateLinks = 0;

const pageBodyStats: Array<{ page: string; bodyLinks: number; brandLinks: number; affLinks: number }> = [];

for (const file of files) {
  const rel = '/' + path.relative(PROD_DIR, file).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  const html = fs.readFileSync(file, 'utf-8');

  const headerMatch = html.match(/<header[\s\S]*?<\/header>/i)?.[0] || '';
  const footerMatch = html.match(/<footer[\s\S]*?<\/footer>/i)?.[0] || '';
  const relatedMatch = html.match(/<section[^>]*class="ruby-related-box"[\s\S]*?<\/section>/i)?.[0] || '';
  const mainBody = html
    .replace(headerMatch, '')
    .replace(footerMatch, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '');

  const countAnchors = (chunk: string) => (chunk.match(/<a\s+[^>]*href="/gi) || []).length;
  navLinks += countAnchors(headerMatch);
  footerLinks += countAnchors(footerMatch);
  relatedLinks += countAnchors(relatedMatch);

  const aRe = /<a\s+([^>]+)>/gi;
  let m: RegExpExecArray | null;
  let pBody = 0;
  let pBrand = 0;
  let pAff = 0;
  while ((m = aRe.exec(mainBody)) !== null) {
    const attrs = m[1];
    const href = attrs.match(/href="([^"]*)"/i)?.[1] || '';
    if (attrs.includes('data-affiliate-brand')) {
      affiliateLinks++;
      pAff++;
    } else if (href.startsWith('/')) {
      bodyInternalLinks++;
      pBody++;
      if (href.startsWith('/brands/')) {
        brandLinks++;
        pBrand++;
      }
    }
  }
  pageBodyStats.push({ page: rel, bodyLinks: pBody, brandLinks: pBrand, affLinks: pAff });
}

const report = {
  pagesAnalyzed: files.length,
  totals: {
    navLinks,
    footerLinks,
    bodyInternalLinks,
    relatedLinks,
    brandLinks,
    affiliateLinks
  },
  avgBodyInternalLinksPerPage: Number((bodyInternalLinks / Math.max(1, files.length)).toFixed(1)),
  zeroBodyLinkPages: pageBodyStats.filter((p) => p.bodyLinks === 0).map((p) => p.page),
  topHubs: [...pageBodyStats].sort((a, b) => b.bodyLinks - a.bodyLinks).slice(0, 10)
};

fs.writeFileSync(path.join(ROOT, 'private', 'internal-link-audit-v4.json'), JSON.stringify(report, null, 2), 'utf-8');
console.log('=== V4 INTERNAL LINK WEIGHT AUDIT ===');
console.log(JSON.stringify(report.totals));
console.log(`Avg body internal links/page: ${report.avgBodyInternalLinksPerPage} | Zero-body-link pages: ${report.zeroBodyLinkPages.length}`);
