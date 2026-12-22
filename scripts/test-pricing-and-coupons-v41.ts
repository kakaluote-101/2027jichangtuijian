import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { PLANS } from '../src/data/plans';
import { BRANDS } from '../src/data/brands';
import { AFFILIATE_LINKS } from '../src/data/affiliate';
import { COUPONS, getCouponLifecycle } from '../src/data/coupons';
import { calculatePlanMetrics, calculateCustomCost, formatYuan, formatCostPerGB } from '../src/data/pricing';

const checks: Array<{ name: string; pass: boolean; detail: string }> = [];
function test(name: string, fn: () => string) {
  try {
    const detail = fn();
    checks.push({ name, pass: true, detail });
  } catch (e: any) {
    checks.push({ name, pass: false, detail: e?.message || String(e) });
  }
}

// 1. 28 plans & 8 brands baseline
test('8 brands and 28 plans exact count & order', () => {
  assert.equal(BRANDS.length, 8);
  assert.equal(PLANS.length, 28);
  assert.deepEqual(
    BRANDS.map((b) => b.id),
    ['wugui', 'yunjing', 'bianjie', 'kunpeng', 'yuntu', 'dengta', 'shunyun', 'baoyun']
  );
  return 'Order verified: wugui -> yunjing -> bianjie -> kunpeng -> yuntu -> dengta -> shunyun -> baoyun (28 plans)';
});

// 2. 6 exact formula checks from V4.1 spec
test('Wugui Mini 28.8/200GB = 0.144/GB', () => {
  const p = PLANS.find((x) => x.id === 'wugui-mini')!;
  const m = calculatePlanMetrics(p);
  assert.equal(m.costPerGB, 0.144);
  return `costPerGB=${m.costPerGB}, display=${formatCostPerGB(m)}`;
});

test('Wugui Pro 65.8/500GB = 0.1316/GB (round3=0.132)', () => {
  const p = PLANS.find((x) => x.id === 'wugui-pro')!;
  const m = calculatePlanMetrics(p);
  const exact = 65.8 / 500;
  assert.equal(Number(exact.toFixed(4)), 0.1316);
  assert.equal(m.costPerGB, 0.132);
  assert.equal(m.isApproxCostPerGB, true);
  return `exact=${exact.toFixed(4)}, round3=${m.costPerGB}, display=${formatCostPerGB(m)}`;
});

test('Wugui Max 98.8/800GB = 0.1235/GB (round3=0.124)', () => {
  const p = PLANS.find((x) => x.id === 'wugui-max')!;
  const m = calculatePlanMetrics(p);
  const exact = 98.8 / 800;
  assert.equal(Number(exact.toFixed(4)), 0.1235);
  assert.equal(m.costPerGB, 0.124);
  return `exact=${exact.toFixed(4)}, round3=${m.costPerGB}, display=${formatCostPerGB(m)}`;
});

test('Yunjing Core 18/100GB = 0.180/GB', () => {
  const p = PLANS.find((x) => x.id === 'yunjing-core')!;
  const m = calculatePlanMetrics(p);
  assert.equal(m.costPerGB, 0.18);
  assert.equal(m.isApproxCostPerGB, false);
  return `costPerGB=${m.costPerGB.toFixed(3)}, display=${formatCostPerGB(m)}`;
});

test('Yunjing Air 59/180GB ≈ 0.3278/GB (round3=0.328, monthlyEquivalent=null)', () => {
  const p = PLANS.find((x) => x.id === 'yunjing-air')!;
  const m = calculatePlanMetrics(p);
  assert.equal(m.monthlyEquivalent, null);
  assert.equal(m.costPerGB, 0.328);
  assert.equal(Number((59 / 180).toFixed(4)), 0.3278);
  return `exact=0.3278, round3=${m.costPerGB}, monthlyEquivalent=${m.monthlyEquivalent}`;
});

test('Bianjie Yunfan 189/yr (100GB/mo = 1200GB) = 0.1575/GB (round3=0.158)', () => {
  const p = PLANS.find((x) => x.id === 'bianjie-yunfan')!;
  const m = calculatePlanMetrics(p);
  assert.equal(m.totalCycleTrafficGB, 1200);
  assert.equal(Number((189 / 1200).toFixed(4)), 0.1575);
  assert.equal(m.costPerGB, 0.158);
  assert.equal(m.monthlyEquivalent, 15.75);
  return `totalGB=${m.totalCycleTrafficGB}, exact=0.1575, round3=${m.costPerGB}, monthlyEq=${m.monthlyEquivalent}`;
});

// 3. Key factual integrity checks from 11.txt
test('Key factual fields: Baoyun paused, Dengta quarterly-only & 600MBps, Kunpeng period_tbd, Shunyun unknown traffic', () => {
  assert.equal(AFFILIATE_LINKS.baoyun.clickable, false);
  assert.equal(AFFILIATE_LINKS.baoyun.rawUrl, 'https://141.11.77.85:8888/#/register?code=COR1GnJv');
  const dengtaPro = PLANS.find((x) => x.id === 'dengta-pro')!;
  assert.equal(dengtaPro.cycle, 'quarterly');
  assert.equal(dengtaPro.price, null);
  assert.ok(dengtaPro.speedLimit?.includes('600MBps'));
  const kunpeng4 = PLANS.filter((x) => x.brandId === 'kunpeng');
  assert.equal(kunpeng4.every((x) => x.cycle === 'period_tbd'), true);
  const wuguiEnt = PLANS.find((x) => x.id === 'wugui-enterprise')!;
  assert.equal(wuguiEnt.cycle, 'period_tbd');
  const shunyunMonthly = PLANS.filter((x) => x.brandId === 'shunyun' && x.cycle === 'monthly');
  assert.equal(shunyunMonthly.every((x) => x.trafficGB === null), true);
  const yuntu3y = PLANS.find((x) => x.id === 'yuntu-xingtu')!;
  assert.equal(yuntu3y.price, 2673);
  assert.equal(yuntu3y.cycleMonths, 36);
  return 'All 8 brand factual constraints match 11.txt verbatim';
});

// 4. All 10 Calculator Edge Cases (zero NaN / Infinity / undefined)
const edgeInputs: Array<{ label: string; input: any; expectWarning?: boolean }> = [
  { label: 'multiplier=0', input: { originalPrice: 36, discountFactor: 1, cycleMonths: 1, nominalTrafficGB: 200, multiplier: 0, actualUsedGB: 100 }, expectWarning: true },
  { label: 'negative price', input: { originalPrice: -20, discountFactor: 1, cycleMonths: 1, nominalTrafficGB: 200, multiplier: 1, actualUsedGB: 100 }, expectWarning: true },
  { label: 'unknown/0 traffic', input: { originalPrice: 36, discountFactor: 1, cycleMonths: 1, nominalTrafficGB: 0, multiplier: 1, actualUsedGB: 0 } },
  { label: 'one_time pack', input: { originalPrice: 59, discountFactor: 1, cycleMonths: null, nominalTrafficGB: 180, multiplier: 1, actualUsedGB: 120 } },
  { label: 'quarterly reset (3mo)', input: { originalPrice: 228, discountFactor: 0.95, cycleMonths: 3, nominalTrafficGB: 1500, multiplier: 1, actualUsedGB: 900 } },
  { label: 'annual conversion (12mo)', input: { originalPrice: 189, discountFactor: 1, cycleMonths: 12, nominalTrafficGB: 1200, multiplier: 1, actualUsedGB: 1200 } },
  { label: 'duplicate/over discount (>1)', input: { originalPrice: 100, discountFactor: 1.2, cycleMonths: 1, nominalTrafficGB: 200, multiplier: 1, actualUsedGB: 100 }, expectWarning: true },
  { label: 'discount >100% (factor<=0)', input: { originalPrice: 100, discountFactor: -0.2, cycleMonths: 1, nominalTrafficGB: 200, multiplier: 1, actualUsedGB: 100 }, expectWarning: true },
  { label: 'illegal chars (NaN/abc)', input: { originalPrice: Number('abc'), discountFactor: Number('xyz'), cycleMonths: 1, nominalTrafficGB: Number(''), multiplier: Number('nan'), actualUsedGB: Infinity }, expectWarning: true },
  { label: 'decimal precision (28.8*0.88)', input: { originalPrice: 28.8, discountFactor: 0.88, cycleMonths: 1, nominalTrafficGB: 200, multiplier: 1, actualUsedGB: 200 } }
];

for (const tc of edgeInputs) {
  test(`Calculator edge: ${tc.label}`, () => {
    const out = calculateCustomCost(tc.input);
    const serialized = JSON.stringify(out);
    assert.ok(!serialized.includes('NaN') && !serialized.includes('Infinity') && !serialized.includes('undefined'));
    assert.ok(!formatYuan(out.discountedPrice).includes('NaN'));
    if (tc.expectWarning) assert.ok(out.warnings.length > 0, 'expected warning');
    return `discounted=${formatYuan(out.discountedPrice)}, nomPerGB=${out.nominalCostPerGB ?? '—'}, warnings=${out.warnings.length}`;
  });
}

// 5. Coupon Lifecycle Time Simulation (5 states)
const wugui = COUPONS.find((c) => c.id === 'wugui-2027-upgrade')!;
const bianjie = COUPONS.find((c) => c.id === 'bianjie-bjapp')!;

test('Coupon lifecycle: active (2026-12-21)', () => {
  const lc = getCouponLifecycle(wugui, new Date('2026-12-21T12:00:00'));
  assert.equal(lc.status, 'active');
  assert.equal(lc.isUsable, true);
  assert.equal(lc.isExpired, false);
  assert.equal(lc.scopeUnconfirmed, true);
  return `${lc.status} (${lc.statusLabel}), daysRemaining=${lc.daysRemaining}`;
});

test('Coupon lifecycle: expiring_soon (2027-03-08)', () => {
  const lc = getCouponLifecycle(wugui, new Date('2027-03-08T12:00:00'));
  assert.equal(lc.status, 'expiring_soon');
  assert.equal(lc.isUsable, true);
  assert.equal(lc.isExpired, false);
  return `${lc.status} (${lc.statusLabel}), daysRemaining=${lc.daysRemaining}`;
});

test('Coupon lifecycle: expired (2027-03-11 00:05)', () => {
  const lc = getCouponLifecycle(wugui, new Date('2027-03-11T00:05:00'));
  assert.equal(lc.status, 'expired');
  assert.equal(lc.isUsable, false);
  assert.equal(lc.isExpired, true);
  return `${lc.status} (${lc.statusLabel}), isUsable=${lc.isUsable}`;
});

test('Coupon lifecycle: upcoming (synthetic startsAtISO)', () => {
  const synthetic = { ...wugui, startsAtISO: '2027-01-01T00:00:00' };
  const lc = getCouponLifecycle(synthetic, new Date('2026-12-21T12:00:00'));
  assert.equal(lc.status, 'upcoming');
  assert.equal(lc.isUsable, false);
  return `${lc.status} (${lc.statusLabel})`;
});

test('Coupon lifecycle: scope_unconfirmed (Bianjie BJAPP no expiry)', () => {
  const lc = getCouponLifecycle(bianjie, new Date('2026-12-21T12:00:00'));
  assert.equal(lc.status, 'scope_unconfirmed');
  assert.equal(lc.isUsable, true);
  return `${lc.status} (${lc.statusLabel})`;
});

const failed = checks.filter((c) => !c.pass);
fs.writeFileSync(
  path.join(process.cwd(), 'private', 'pricing-coupons-v41-report.json'),
  JSON.stringify({ total: checks.length, passed: checks.length - failed.length, failed: failed.length, checks }, null, 2),
  'utf-8'
);

console.log(`=== V4.1 PRICING & COUPON LIFECYCLE TESTS: ${checks.length - failed.length}/${checks.length} PASSED ===`);
for (const c of checks) {
  console.log(`  [${c.pass ? 'PASS' : 'FAIL'}] ${c.name} -> ${c.detail}`);
}
if (failed.length > 0) process.exit(1);
