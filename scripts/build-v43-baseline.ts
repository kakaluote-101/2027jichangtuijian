import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../src/data/brands';
import { PLANS } from '../src/data/plans';
import { COUPONS } from '../src/data/coupons';
import { ARTICLES } from '../src/data/articles';
import { FAQS } from '../src/data/faq';
import { CLIENTS } from '../src/data/clients';
import { AI_TOOLS } from '../src/data/ai-tools';

const ROOT = process.cwd();
const monthlyPrices = PLANS.filter((p) => p.cycle === 'monthly' && p.price !== null)
  .map((p) => p.price as number)
  .sort((a, b) => a - b);
const mid = Math.floor(monthlyPrices.length / 2);
const medianMonthly =
  monthlyPrices.length % 2 === 0
    ? (monthlyPrices[mid - 1] + monthlyPrices[mid]) / 2
    : monthlyPrices[mid];

const classification = {
  explicitMonthly: PLANS.filter((p) => p.cycle === 'monthly').length,
  explicitQuarterly: PLANS.filter((p) => p.cycle === 'quarterly' && p.price !== null).length,
  quarterlyMinPurchase: PLANS.filter((p) => p.cycle === 'quarterly' && p.price === null).length,
  explicitYearly: PLANS.filter((p) => p.cycle === 'yearly').length,
  multiYear: PLANS.filter((p) => p.cycle === 'multi_year').length,
  oneTimeNoExpiry: PLANS.filter((p) => p.cycle === 'one_time').length,
  periodTbd: PLANS.filter((p) => p.cycle === 'period_tbd').length
};

const baseline = {
  generatedAt: new Date().toISOString(),
  domain: 'https://2027jichangtuijian.com/',
  counts: {
    brands: BRANDS.length,
    plans: PLANS.length,
    coupons: COUPONS.length,
    articles: ARTICLES.length,
    faqs: FAQS.length,
    clients: CLIENTS.length,
    aiTools: AI_TOOLS.length
  },
  brandOrder: BRANDS.map((b) => `${b.rank}:${b.id}:${b.name}`),
  planClassification: classification,
  planClassificationSum: Object.values(classification).reduce((a, b) => a + b, 0),
  monthlyStats: {
    pricesSorted: monthlyPrices,
    min: monthlyPrices[0],
    max: monthlyPrices[monthlyPrices.length - 1],
    median: medianMonthly,
    underOrEqual20Count: monthlyPrices.filter((p) => p <= 20).length,
    explicitMonthlyWithKnownTrafficCount: PLANS.filter(
      (p) => p.cycle === 'monthly' && p.price !== null && p.trafficGB !== null
    ).length
  }
};

fs.writeFileSync(path.join(ROOT, 'private', 'V43-BASELINE.json'), JSON.stringify(baseline, null, 2), 'utf-8');
console.log(JSON.stringify(baseline, null, 2));
