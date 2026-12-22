import fs from 'node:fs';
import path from 'node:path';
import { AFFILIATE_LINKS } from '../src/data/affiliate';

const ROOT = process.cwd();

interface ExternalCheckResult {
  brandId: string;
  brandName: string;
  rawUrl: string;
  inviteCode: string;
  hasHashRoute: boolean;
  isIpEndpoint: boolean;
  httpStatus: number | null;
  finalUrl: string | null;
  tlsNote: string;
  invitePreservedInRaw: boolean;
  statusSummary: string;
}

const results: ExternalCheckResult[] = [];

for (const rec of Object.values(AFFILIATE_LINKS)) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let httpStatus: number | null = null;
  let finalUrl: string | null = null;
  let tlsNote = 'TLS 正常';
  let statusSummary = '';

  try {
    const res = await fetch(rec.rawUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
      }
    });
    httpStatus = res.status;
    finalUrl = res.url;
    statusSummary =
      res.status >= 200 && res.status < 400
        ? `可达 (HTTP ${res.status})`
        : res.status === 403 || res.status === 429
          ? `访问受限/风控拦截 (HTTP ${res.status}，非永久失效)`
          : `异常状态 (HTTP ${res.status})`;
  } catch (err: any) {
    const msg = String(err?.cause?.code || err?.cause?.message || err?.message || err);
    if (/CERT|TLS|SSL|SELF_SIGNED|ALTNAME/i.test(msg)) {
      tlsNote = `证书异常 (${msg})`;
      statusSummary = `TLS/证书校验失败 (${msg})`;
    } else if (/abort|timeout/i.test(msg)) {
      tlsNote = '连接超时';
      statusSummary = '连接超时（网络受限或临时不可达）';
    } else {
      tlsNote = `连接失败 (${msg})`;
      statusSummary = `请求失败 (${msg})`;
    }
  } finally {
    clearTimeout(timer);
  }

  results.push({
    brandId: rec.brandId,
    brandName: rec.brandName,
    rawUrl: rec.rawUrl,
    inviteCode: rec.inviteCode,
    hasHashRoute: rec.hasHashRoute,
    isIpEndpoint: rec.isIpEndpoint,
    httpStatus,
    finalUrl,
    tlsNote,
    invitePreservedInRaw: rec.rawUrl.includes(rec.inviteCode),
    statusSummary
  });

  // Low-frequency polite delay (1s)
  await new Promise((r) => setTimeout(r, 1000));
}

fs.writeFileSync(path.join(ROOT, 'private', 'external-links-report.json'), JSON.stringify(results, null, 2), 'utf-8');
console.log('=== EXTERNAL AFFILIATE READ-ONLY REACHABILITY ===');
for (const r of results) {
  console.log(`${r.brandName} (${r.brandId}): ${r.statusSummary} | final=${r.finalUrl || 'N/A'} | TLS=${r.tlsNote}`);
}
