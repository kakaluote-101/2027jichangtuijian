import fs from 'node:fs';
import path from 'node:path';
import { ARTICLES } from '../src/data/articles';
import { BRANDS } from '../src/data/brands';

const ROOT = process.cwd();

function cleanBody(md: string): string {
  return md
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .split('\n')
    .filter((l) => !l.trim().startsWith('|'))
    .join('')
    .replace(/[^\u4e00-\u9fff]/g, '');
}

function makeShingles(text: string, n = 10): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i <= text.length - n; i++) {
    set.add(text.slice(i, i + n));
  }
  return set;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const s of small) {
    if (large.has(s)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

const articleDocs = ARTICLES.map((a) => {
  const f = path.join(ROOT, 'docs', `${a.path.slice(1)}.md`);
  const body = fs.existsSync(f) ? cleanBody(fs.readFileSync(f, 'utf-8')) : '';
  return { id: a.code, path: a.path, shingles: makeShingles(body) };
});

const brandDocs = BRANDS.map((b) => {
  const f = path.join(ROOT, 'docs', 'brands', `${b.slug}.md`);
  const body = fs.existsSync(f) ? cleanBody(fs.readFileSync(f, 'utf-8')) : '';
  return { id: b.id, path: b.profilePath, shingles: makeShingles(body) };
});

interface PairScore {
  a: string;
  b: string;
  score: number;
}

function compareGroup(list: typeof articleDocs): { pairs: number; max: number; over8: PairScore[]; over15: PairScore[]; over30: PairScore[] } {
  let pairs = 0;
  let max = 0;
  const over8: PairScore[] = [];
  const over15: PairScore[] = [];
  const over30: PairScore[] = [];

  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      pairs++;
      const sc = jaccard(list[i].shingles, list[j].shingles);
      if (sc > max) max = sc;
      if (sc > 0.3) over30.push({ a: list[i].id, b: list[j].id, score: Number((sc * 100).toFixed(2)) });
      else if (sc > 0.15) over15.push({ a: list[i].id, b: list[j].id, score: Number((sc * 100).toFixed(2)) });
      else if (sc > 0.08) over8.push({ a: list[i].id, b: list[j].id, score: Number((sc * 100).toFixed(2)) });
    }
  }
  return { pairs, max: Number((max * 100).toFixed(2)), over8, over15, over30 };
}

function compareCross(aList: typeof articleDocs, bList: typeof brandDocs) {
  let pairs = 0;
  let max = 0;
  const over8: PairScore[] = [];
  const over15: PairScore[] = [];
  const over30: PairScore[] = [];

  for (const a of aList) {
    for (const b of bList) {
      pairs++;
      const sc = jaccard(a.shingles, b.shingles);
      if (sc > max) max = sc;
      if (sc > 0.3) over30.push({ a: a.id, b: b.id, score: Number((sc * 100).toFixed(2)) });
      else if (sc > 0.15) over15.push({ a: a.id, b: b.id, score: Number((sc * 100).toFixed(2)) });
      else if (sc > 0.08) over8.push({ a: a.id, b: b.id, score: Number((sc * 100).toFixed(2)) });
    }
  }
  return { pairs, max: Number((max * 100).toFixed(2)), over8, over15, over30 };
}

const articlePairs = compareGroup(articleDocs);
const brandPairs = compareGroup(brandDocs);
const crossPairs = compareCross(articleDocs, brandDocs);

const report = {
  articlePairs,
  brandPairs,
  crossPairs,
  crossSiteScopeNote:
    '当前工作区为全新独立项目目录，未挂载其他历史站点源码，仅完成本站全量 1540 组（1128+28+384）10-gram Jaccard 查重；跨站全文对比不适用并如实标注。'
};

const privateDir = path.join(ROOT, 'private');
if (fs.existsSync(privateDir)) {
  fs.writeFileSync(path.join(privateDir, 'audit-dedup-report.json'), JSON.stringify(report, null, 2), 'utf-8');
}

console.log('=== DEDUP AUDIT SUMMARY (10-gram Jaccard) ===');
console.log(`Articles pairwise: ${articlePairs.pairs} pairs, max=${articlePairs.max}%, >8%:${articlePairs.over8.length}, >15%:${articlePairs.over15.length}, >30%:${articlePairs.over30.length}`);
console.log(`Brands pairwise: ${brandPairs.pairs} pairs, max=${brandPairs.max}%, >8%:${brandPairs.over8.length}, >15%:${brandPairs.over15.length}, >30%:${brandPairs.over30.length}`);
console.log(`Cross pairwise: ${crossPairs.pairs} pairs, max=${crossPairs.max}%, >8%:${crossPairs.over8.length}, >15%:${crossPairs.over15.length}, >30%:${crossPairs.over30.length}`);
