import type { PlanRecord } from './plans';

export interface PlanPricingMetrics {
  /** 原始实付总额 */
  upfrontPrice: number | null;
  /** 折合月均成本（仅月付/季付/年付/多年付有效，一次性流量包为 null） */
  monthlyEquivalent: number | null;
  /** 本期累计标称总流量（GB） */
  totalCycleTrafficGB: number | null;
  /** 标称每 GB 成本（元/GB，保留三位小数），缺流量或总额时为 null */
  costPerGB: number | null;
  /** 是否为除不尽的约数 */
  isApproxCostPerGB: boolean;
  /** 折算口径说明 */
  basisNote: string;
}

export function calculatePlanMetrics(plan: PlanRecord): PlanPricingMetrics {
  if (plan.cycle === 'one_time') {
    const raw =
      plan.price !== null && plan.trafficGB !== null && plan.trafficGB > 0
        ? plan.price / plan.trafficGB
        : null;
    const costPerGB = raw !== null ? round3(raw) : null;
    return {
      upfrontPrice: plan.price,
      monthlyEquivalent: null,
      totalCycleTrafficGB: plan.trafficGB,
      costPerGB,
      isApproxCostPerGB: raw !== null && Math.abs(raw * 1000 - Math.round(raw * 1000)) > 1e-6,
      basisNote: '一次性不限时总价 ÷ 总流量（不折算月付）'
    };
  }

  if (plan.cycle === 'period_tbd') {
    const raw =
      plan.price !== null && plan.trafficGB !== null && plan.trafficGB > 0
        ? plan.price / plan.trafficGB
        : null;
    const costPerGB = raw !== null ? round3(raw) : null;
    return {
      upfrontPrice: plan.price,
      monthlyEquivalent: null,
      totalCycleTrafficGB: plan.trafficGB,
      costPerGB,
      isApproxCostPerGB: raw !== null && Math.abs(raw * 1000 - Math.round(raw * 1000)) > 1e-6,
      basisNote: '资料未明确周期，仅按标称价 ÷ 标称流量估算'
    };
  }

  const monthlyEquivalent =
    plan.price !== null && plan.cycleMonths !== null && plan.cycleMonths > 0
      ? round2(plan.price / plan.cycleMonths)
      : plan.monthlyApproxPrice;

  let totalCycleTrafficGB: number | null = null;
  if (plan.trafficGB !== null) {
    if (plan.trafficReset === 'monthly' && plan.cycleMonths !== null) {
      totalCycleTrafficGB = plan.trafficGB * plan.cycleMonths;
    } else if (plan.cycleMonths === 1) {
      totalCycleTrafficGB = plan.trafficGB;
    }
  }

  const raw =
    plan.price !== null && totalCycleTrafficGB !== null && totalCycleTrafficGB > 0
      ? plan.price / totalCycleTrafficGB
      : null;
  const costPerGB = raw !== null ? round3(raw) : null;

  const basisNote =
    plan.price === null
      ? '仅提供月均约价，未列实付总额'
      : totalCycleTrafficGB === null
        ? '未分档标明流量，不参与每 GB 单价排序'
        : plan.cycleMonths && plan.cycleMonths > 1
          ? `实付总额 ÷（月流量 × ${plan.cycleMonths} 个月）`
          : '月付实付 ÷ 月度流量';

  return {
    upfrontPrice: plan.price,
    monthlyEquivalent,
    totalCycleTrafficGB,
    costPerGB,
    isApproxCostPerGB: raw !== null && Math.abs(raw * 1000 - Math.round(raw * 1000)) > 1e-6,
    basisNote
  };
}

export interface CustomCostInput {
  originalPrice: number;
  discountFactor: number;
  cycleMonths: number | null;
  nominalTrafficGB: number;
  multiplier: number;
  actualUsedGB: number;
}

export interface CustomCostOutput {
  discountedPrice: number | null;
  monthlyCost: number | null;
  effectiveTrafficGB: number | null;
  nominalCostPerGB: number | null;
  effectiveCostPerGB: number | null;
  actualUsageCostPerGB: number | null;
  warnings: string[];
}

function safeFinite(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function calculateCustomCost(input: CustomCostInput): CustomCostOutput {
  const warnings: string[] = [];

  const rawPrice = safeFinite(input.originalPrice);
  const rawDiscount = safeFinite(input.discountFactor);
  const rawTraffic = safeFinite(input.nominalTrafficGB);
  const rawMult = safeFinite(input.multiplier);
  const rawUsed = safeFinite(input.actualUsedGB);
  const rawMonths = input.cycleMonths === null ? null : safeFinite(input.cycleMonths);

  if (rawPrice === null || rawPrice < 0) {
    warnings.push('原始价格必须为非负有效数字，已暂停单价计算。');
  }
  if (rawDiscount === null || rawDiscount <= 0 || rawDiscount > 1) {
    warnings.push('折扣系数必须在 0.01 至 1.00 之间（优惠不可超过 100% 且不可叠加超出合理区间）。');
  }
  if (rawMult === null || rawMult <= 0) {
    warnings.push('节点倍率必须大于 0（倍率为 0 或非法值无法折算有效流量）。');
  }
  if (rawTraffic === null || rawTraffic < 0) {
    warnings.push('标称流量必须为非负有效数字。');
  }
  if (rawUsed === null || rawUsed < 0) {
    warnings.push('预计实际消耗必须为非负有效数字。');
  }

  const validPrice = rawPrice !== null && rawPrice >= 0;
  const validDiscount = rawDiscount !== null && rawDiscount > 0 && rawDiscount <= 1;
  const validMult = rawMult !== null && rawMult > 0;

  const discountedPrice =
    validPrice && validDiscount ? round2(rawPrice * rawDiscount) : null;

  const monthlyCost =
    discountedPrice !== null && rawMonths !== null && rawMonths > 0
      ? round2(discountedPrice / rawMonths)
      : null;

  const effectiveTrafficGB =
    rawTraffic !== null && rawTraffic > 0 && validMult
      ? round2(rawTraffic / rawMult)
      : null;

  const nominalCostPerGB =
    discountedPrice !== null && rawTraffic !== null && rawTraffic > 0
      ? round4(discountedPrice / rawTraffic)
      : null;

  const effectiveCostPerGB =
    discountedPrice !== null && effectiveTrafficGB !== null && effectiveTrafficGB > 0
      ? round4(discountedPrice / effectiveTrafficGB)
      : null;

  const actualUsageCostPerGB =
    discountedPrice !== null && rawUsed !== null && rawUsed > 0
      ? round4(discountedPrice / rawUsed)
      : null;

  return {
    discountedPrice,
    monthlyCost,
    effectiveTrafficGB,
    nominalCostPerGB,
    effectiveCostPerGB,
    actualUsageCostPerGB,
    warnings
  };
}

export function formatYuan(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return `¥${value.toFixed(2)}`;
}

export function formatCostPerGB(metrics: PlanPricingMetrics): string {
  if (metrics.costPerGB === null || !Number.isFinite(metrics.costPerGB)) return '—';
  const prefix = metrics.isApproxCostPerGB ? '约 ' : '';
  return `${prefix}¥${metrics.costPerGB.toFixed(3)}/GB`;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function round3(n: number): number {
  return Math.round((n + Number.EPSILON) * 1000) / 1000;
}

function round4(n: number): number {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}
