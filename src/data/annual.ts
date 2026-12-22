export interface MonthlyPriceSnapshot {
  month: string;
  type: 'baseline' | 'monthly_change';
  summary: string;
  changedPlanCount: number;
  verifiedAt: string;
}

export interface AnnualConfig {
  siteBrandName: string;
  reviewYear: number;
  outlookYear: number;
  editorialPhase: '2026-review-2027-outlook' | '2027-active';
  phaseLabel: string;
  baselineDate: string;
  autoSwitchBySystemClock: false;
  switchPolicy: string;
  monthlySnapshots: MonthlyPriceSnapshot[];
}

export const ANNUAL_CONFIG: AnnualConfig = {
  siteBrandName: '2027机场推荐',
  reviewYear: 2026,
  outlookYear: 2027,
  editorialPhase: '2026-review-2027-outlook',
  phaseLabel: '2026年度回顾 · 2027选购前瞻',
  baselineDate: '2026-12-20',
  autoSwitchBySystemClock: false,
  switchPolicy:
    '2027年正式到来后，仅在完成新一轮品牌与套餐资料人工复核后手动切换年度文案与增补月度变更记录，绝不依赖系统日期自动伪造更新。',
  monthlySnapshots: [
    {
      month: '2026-12',
      type: 'baseline',
      summary: '首次建立 8 家品牌、28 档原始套餐与 2 条优惠码价格基线；此前月份无历史采集记录，不虚构过往走势。',
      changedPlanCount: 28,
      verifiedAt: '2026-12-20'
    }
  ]
};
