import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright-core';
import { createStaticServer } from './serve-static';

const PROD_DIR = path.join(process.cwd(), 'dist-prod');
const PORT = 4193;
const CDP_PORT = 9235;

const server = createStaticServer(PROD_DIR);
await new Promise<void>((r) => server.listen(PORT, '127.0.0.1', r));
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args: [`--remote-debugging-port=${CDP_PORT}`, '--no-sandbox', '--disable-gpu']
});

try {
  const out: Record<string, any> = {};
  for (const ff of ['desktop', 'mobile'] as const) {
    const res = await lighthouse(`http://127.0.0.1:${PORT}/`, {
      port: CDP_PORT,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      formFactor: ff,
      throttling:
        ff === 'desktop'
          ? { rttMs: 40, throughputKbps: 10 * 1024, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 }
          : undefined,
      screenEmulation:
        ff === 'desktop'
          ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }
          : { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false }
    });
    const lhr = res?.lhr;
    if (!lhr) continue;

    const failedByCat: Record<string, any[]> = {};
    for (const catKey of ['performance', 'accessibility', 'best-practices', 'seo']) {
      const cat = lhr.categories[catKey];
      const refs = cat?.auditRefs || [];
      failedByCat[catKey] = refs
        .filter((ref: any) => ref.weight > 0)
        .map((ref: any) => ({ ref, audit: lhr.audits[ref.id] }))
        .filter(({ audit }: any) => audit && audit.score !== null && audit.score < 1)
        .map(({ ref, audit }: any) => ({
          id: audit.id,
          weight: ref.weight,
          score: audit.score,
          title: audit.title,
          displayValue: audit.displayValue || '',
          items: (audit.details?.items || []).slice(0, 5).map((i: any) => ({
            url: i.url || '',
            snippet: i.node?.snippet || '',
            explanation: i.node?.explanation || i.description || i.source || '',
            transferSize: i.transferSize
          }))
        }));
    }

    const lcpElem = (lhr.audits['largest-contentful-paint-element']?.details as any)?.items?.[0];
    const netReqs = ((lhr.audits['network-requests']?.details as any)?.items || [])
      .filter((r: any) => /\.(avif|webp|png|jpg|css|js|woff2)/.test(r.url || ''))
      .map((r: any) => ({ url: r.url?.replace(`http://127.0.0.1:${PORT}`, ''), transferSize: r.transferSize, resourceType: r.resourceType }));

    out[ff] = {
      scores: {
        performance: Math.round((lhr.categories.performance?.score || 0) * 100),
        accessibility: Math.round((lhr.categories.accessibility?.score || 0) * 100),
        bestPractices: Math.round((lhr.categories['best-practices']?.score || 0) * 100),
        seo: Math.round((lhr.categories.seo?.score || 0) * 100)
      },
      lcpMs: Math.round(lhr.audits['largest-contentful-paint']?.numericValue || 0),
      lcpElement: lcpElem,
      failedByCat,
      keyNetworkAssets: netReqs
    };
  }
  fs.writeFileSync(path.join(process.cwd(), 'private', 'lighthouse-diagnose-v41.json'), JSON.stringify(out, null, 2), 'utf-8');
  console.log(JSON.stringify(out, null, 2));
} finally {
  await browser.close();
  server.close();
}
