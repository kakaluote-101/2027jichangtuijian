import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright-core';
import { createStaticServer } from './serve-static';

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, 'dist-prod');
const PORT = 4185;
const BASE = `http://127.0.0.1:${PORT}`;
const CDP_PORT = 9229;

function findChrome(): string {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chrome/Edge executable found for Lighthouse');
}

function median(nums: number[]): number {
  const sorted = [...nums].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

const server = createStaticServer(PROD_DIR);
await new Promise<void>((resolve) => server.listen(PORT, '127.0.0.1', resolve));

const browser = await chromium.launch({
  headless: true,
  executablePath: findChrome(),
  args: [`--remote-debugging-port=${CDP_PORT}`, '--no-sandbox', '--disable-gpu']
});

const ROUTES = [
  '/',
  '/ranking/',
  '/brands/wugui',
  '/guides/how-to-choose-airport-2027',
  '/yearbook/',
  '/tools/'
];
const results: Record<string, any> = {};

try {
  for (const r of ROUTES) {
    results[r] = {};
    for (const formFactor of ['desktop', 'mobile'] as const) {
      const perf: number[] = [];
      const acc: number[] = [];
      const bp: number[] = [];
      const seo: number[] = [];
      const lcp: number[] = [];
      const cls: number[] = [];

      for (let run = 1; run <= 3; run++) {
        const lhrResult = await lighthouse(`${BASE}${r}`, {
          port: CDP_PORT,
          output: 'json',
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
          formFactor,
          throttling:
            formFactor === 'desktop'
              ? {
                  rttMs: 40,
                  throughputKbps: 10 * 1024,
                  cpuSlowdownMultiplier: 1,
                  requestLatencyMs: 0,
                  downloadThroughputKbps: 0,
                  uploadThroughputKbps: 0
                }
              : undefined,
          screenEmulation:
            formFactor === 'desktop'
              ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }
              : { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false }
        });
        const lhr = lhrResult?.lhr;
        if (!lhr) continue;
        perf.push(Math.round((lhr.categories.performance?.score || 0) * 100));
        acc.push(Math.round((lhr.categories.accessibility?.score || 0) * 100));
        bp.push(Math.round((lhr.categories['best-practices']?.score || 0) * 100));
        seo.push(Math.round((lhr.categories.seo?.score || 0) * 100));
        lcp.push(Number(((lhr.audits['largest-contentful-paint']?.numericValue || 0) / 1000).toFixed(2)));
        cls.push(Number((lhr.audits['cumulative-layout-shift']?.numericValue || 0).toFixed(3)));
      }

      results[r][formFactor] = {
        runs: 3,
        rawRuns: perf.map((_, idx) => ({
          run: idx + 1,
          performance: perf[idx],
          accessibility: acc[idx],
          bestPractices: bp[idx],
          seo: seo[idx],
          lcpSeconds: lcp[idx],
          cls: cls[idx]
        })),
        performance: median(perf),
        accessibility: median(acc),
        bestPractices: median(bp),
        seo: median(seo),
        lcpSeconds: median(lcp),
        cls: median(cls)
      };
    }
  }

  fs.writeFileSync(path.join(ROOT, 'private', 'lighthouse-v43-report.json'), JSON.stringify(results, null, 2), 'utf-8');
  console.log('=== LIGHTHOUSE MEDIAN REPORT (3x Desktop + 3x Mobile) ===');
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
  server.close();
}
