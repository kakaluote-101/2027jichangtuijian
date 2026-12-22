import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../src/data/brands';
import { PLANS } from '../src/data/plans';
import { COUPONS } from '../src/data/coupons';
import { AFFILIATE_LINKS } from '../src/data/affiliate';
import { CLIENTS } from '../src/data/clients';
import { AI_TOOLS } from '../src/data/ai-tools';
import { ARTICLES } from '../src/data/articles';
import { FAQS } from '../src/data/faq';

const ROOT = process.cwd();
const FORBIDDEN_PHRASES = [
  '未核实',
  '未测试',
  '商业指定顺序',
  '非实测排名',
  '本站尚未独立实测',
  '尚未实测',
  '规则待核实'
];

const errors: string[] = [];

if (BRANDS.length !== 8) errors.push(`Expected 8 brands, got ${BRANDS.length}`);
if (PLANS.length !== 28) errors.push(`Expected 28 plans, got ${PLANS.length}`);
if (COUPONS.length !== 2) errors.push(`Expected 2 coupons, got ${COUPONS.length}`);
if (CLIENTS.length !== 12) errors.push(`Expected 12 clients, got ${CLIENTS.length}`);
if (AI_TOOLS.length !== 7) errors.push(`Expected 7 AI tools, got ${AI_TOOLS.length}`);
if (ARTICLES.length !== 48) errors.push(`Expected 48 articles, got ${ARTICLES.length}`);
if (FAQS.length !== 120) errors.push(`Expected 120 FAQs, got ${FAQS.length}`);

// Verify brand plan counts match PLANS
for (const b of BRANDS) {
  const actual = PLANS.filter((p) => p.brandId === b.id).length;
  if (actual !== b.planCount) {
    errors.push(`Brand ${b.name} planCount=${b.planCount} but PLANS has ${actual}`);
  }
  if (!AFFILIATE_LINKS[b.id]) {
    errors.push(`Missing affiliate link for brand ${b.id}`);
  }
}

// Verify raw URLs match private/11.txt when present (skipped cleanly in source zip verification where private/ is excluded)
const raw11Path = path.join(ROOT, 'private', '11.txt');
if (fs.existsSync(raw11Path)) {
  const raw11 = fs.readFileSync(raw11Path, 'utf-8');
  for (const [id, rec] of Object.entries(AFFILIATE_LINKS)) {
    if (!raw11.includes(rec.rawUrl)) {
      errors.push(`Affiliate URL mismatch vs private/11.txt for ${id}: ${rec.rawUrl}`);
    }
  }
}

// Scan all docs/**/*.md for forbidden phrases
function walkMd(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '.vitepress' || entry.name === 'public') continue;
      walkMd(full, out);
    } else if (entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

const mdFiles = walkMd(path.join(ROOT, 'docs'));
for (const f of mdFiles) {
  const txt = fs.readFileSync(f, 'utf-8');
  for (const phrase of FORBIDDEN_PHRASES) {
    if (txt.includes(phrase)) {
      errors.push(`Forbidden phrase "${phrase}" found in ${path.relative(ROOT, f)}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Data check FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `Data check PASSED: ${BRANDS.length} brands, ${PLANS.length} plans, ${COUPONS.length} coupons, ${CLIENTS.length} clients, ${AI_TOOLS.length} AI tools, ${ARTICLES.length} articles, ${FAQS.length} FAQs, ${mdFiles.length} markdown files scanned (0 forbidden phrases).`
);
