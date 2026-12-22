import path from 'node:path';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright-core';
import { createStaticServer } from './serve-static';

const server = createStaticServer(path.join(process.cwd(), 'dist-prod'));
await new Promise<void>((r) => server.listen(4191, '127.0.0.1', r));
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args: ['--remote-debugging-port=9233', '--no-sandbox', '--disable-gpu']
});
try {
  for (const u of ['/', '/ranking/', '/brands/yunjing', '/guides/how-to-choose-airport-2027']) {
    const res = await lighthouse('http://127.0.0.1:4191' + u, {
      port: 9233,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['accessibility'],
      formFactor: 'desktop',
      screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }
    });
    const lhr = res?.lhr;
    if (!lhr) continue;
    const failing = Object.values(lhr.audits)
      .filter((a: any) => a.score !== null && a.score < 1)
      .map((a: any) => ({
        id: a.id,
        title: a.title,
        items: (a.details?.items || []).slice(0, 4).map((i: any) => i.node?.snippet || i.node?.explanation || '')
      }));
    console.log(u, 'A11y:', Math.round((lhr.categories.accessibility?.score || 0) * 100), JSON.stringify(failing));
  }
} finally {
  await browser.close();
  server.close();
}
