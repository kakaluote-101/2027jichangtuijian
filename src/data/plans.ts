export type BillingCycle =
  | 'monthly'
  | 'quarterly'
  | 'semi_annual'
  | 'yearly'
  | 'multi_year'
  | 'one_time'
  | 'period_tbd';

export const BILLING_CYCLE_ORDER: BillingCycle[] = [
  'monthly',
  'quarterly',
  'semi_annual',
  'yearly',
  'multi_year',
  'one_time',
  'period_tbd'
];

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: '月付',
  quarterly: '季付',
  semi_annual: '半年付',
  yearly: '年付',
  multi_year: '多年付',
  one_time: '一次性不限时',
  period_tbd: '周期待确认'
};

export interface PlanRecord {
  id: string;
  brandId: string;
  name: string;
  currency: 'CNY';
  /** 实际应付总额（元）。原资料未直接给出实付总额时为 null（如灯塔三个月起购仅给月均约价） */
  price: number | null;
  /** 明确标注的月均约价（仅当原资料写明约价而未给实付总额时使用） */
  monthlyApproxPrice: number | null;
  /** 页面展示的原始价格口径 */
  priceDisplay: string;
  cycle: BillingCycle;
  cycleLabel: string;
  cycleMonths: number | null;
  /** 标称单期/总流量数值（GB口径，无法确认具体数值时为 null） */
  trafficGB: number | null;
  /** 原始单位文本，严格区分 GB / GiB / TB */
  trafficRaw: string | null;
  /** 流量是否按月重置（用于年付/季付全年或全季总流量核算） */
  trafficReset: 'monthly' | 'one_time' | 'unknown';
  deviceLimit: string | null;
  speedLimit: string | null;
  multiplier: number | null;
  notes: string | null;
  sourceDate: string;
}

export const PLANS: PlanRecord[] = [
  // 01 云镜 (4档)
  {
    id: 'yunjing-core',
    brandId: 'yunjing',
    name: 'Core',
    currency: 'CNY',
    price: 18,
    monthlyApproxPrice: null,
    priceDisplay: '¥18 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: 100,
    trafficRaw: '100GB/月',
    trafficReset: 'monthly',
    deviceLimit: '5台（品牌标注）',
    speedLimit: '最高 1000 Mbps（品牌标注）',
    multiplier: null,
    notes: '每月自动重置流量',
    sourceDate: '2026-12-20'
  },
  {
    id: 'yunjing-prime',
    brandId: 'yunjing',
    name: 'Prime',
    currency: 'CNY',
    price: 36,
    monthlyApproxPrice: null,
    priceDisplay: '¥36 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: 200,
    trafficRaw: '200GB/月',
    trafficReset: 'monthly',
    deviceLimit: '5台（品牌标注）',
    speedLimit: '最高 1000 Mbps（品牌标注）',
    multiplier: null,
    notes: '每月自动重置流量',
    sourceDate: '2026-12-20'
  },
  {
    id: 'yunjing-ultra',
    brandId: 'yunjing',
    name: 'Ultra',
    currency: 'CNY',
    price: 49,
    monthlyApproxPrice: null,
    priceDisplay: '¥49 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: 300,
    trafficRaw: '300GB/月（权益栏亦作 300 GiB）',
    trafficReset: 'monthly',
    deviceLimit: '5台',
    speedLimit: '最高 1000 Mbps',
    multiplier: null,
    notes: '对应品牌权益中每月 300 GiB 专属流量规格',
    sourceDate: '2026-12-20'
  },
  {
    id: 'yunjing-air',
    brandId: 'yunjing',
    name: 'Air',
    currency: 'CNY',
    price: 59,
    monthlyApproxPrice: null,
    priceDisplay: '¥59 / 不限时',
    cycle: 'one_time',
    cycleLabel: '一次性不限时',
    cycleMonths: null,
    trafficGB: 180,
    trafficRaw: '180GB（不限时）',
    trafficReset: 'one_time',
    deviceLimit: '5台（品牌标注）',
    speedLimit: '最高 1000 Mbps（品牌标注）',
    multiplier: null,
    notes: '不限时流量包，用完为止',
    sourceDate: '2026-12-20'
  },

  // 02 乌龟加速 (4档)
  {
    id: 'wugui-mini',
    brandId: 'wugui',
    name: 'Mini-包月200G',
    currency: 'CNY',
    price: 28.8,
    monthlyApproxPrice: null,
    priceDisplay: '¥28.8 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: 200,
    trafficRaw: '200G/月',
    trafficReset: 'monthly',
    deviceLimit: null,
    speedLimit: null,
    multiplier: null,
    notes: '三网双程优化中转 + 多地动态家宽',
    sourceDate: '2026-12-20'
  },
  {
    id: 'wugui-pro',
    brandId: 'wugui',
    name: 'Pro-包月500G',
    currency: 'CNY',
    price: 65.8,
    monthlyApproxPrice: null,
    priceDisplay: '¥65.8 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: 500,
    trafficRaw: '500G/月',
    trafficReset: 'monthly',
    deviceLimit: null,
    speedLimit: null,
    multiplier: null,
    notes: '三网双程优化中转 + 多地动态家宽',
    sourceDate: '2026-12-20'
  },
  {
    id: 'wugui-max',
    brandId: 'wugui',
    name: 'Max-包月800G',
    currency: 'CNY',
    price: 98.8,
    monthlyApproxPrice: null,
    priceDisplay: '¥98.8 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: 800,
    trafficRaw: '800G/月',
    trafficReset: 'monthly',
    deviceLimit: null,
    speedLimit: null,
    multiplier: null,
    notes: '三网双程优化中转 + 多地动态家宽',
    sourceDate: '2026-12-20'
  },
  {
    id: 'wugui-enterprise',
    brandId: 'wugui',
    name: '企业-商务版周期性',
    currency: 'CNY',
    price: 378,
    monthlyApproxPrice: null,
    priceDisplay: '¥378.00 / 周期性（3500GB）',
    cycle: 'period_tbd',
    cycleLabel: '周期待确认',
    cycleMonths: null,
    trafficGB: 3500,
    trafficRaw: '3500GB（周期性）',
    trafficReset: 'unknown',
    deviceLimit: null,
    speedLimit: null,
    multiplier: null,
    notes: '原资料标注为周期性，具体周期时长以官网下单页为准',
    sourceDate: '2026-12-20'
  },

  // 03 边界云 (3档)
  {
    id: 'bianjie-xinghe',
    brandId: 'bianjie',
    name: '星河',
    currency: 'CNY',
    price: 228,
    monthlyApproxPrice: null,
    priceDisplay: '¥228 / 季付（折合 ¥76.00/月）',
    cycle: 'quarterly',
    cycleLabel: '季付',
    cycleMonths: 3,
    trafficGB: 500,
    trafficRaw: '每月 500G（季付 3 个月）',
    trafficReset: 'monthly',
    deviceLimit: null,
    speedLimit: null,
    multiplier: null,
    notes: '按季付款，每月 500G 流量',
    sourceDate: '2026-12-20'
  },
  {
    id: 'bianjie-xingqiong',
    brandId: 'bianjie',
    name: '星穹',
    currency: 'CNY',
    price: 449,
    monthlyApproxPrice: null,
    priceDisplay: '¥449 / 季付（折合 ¥149.67/月）',
    cycle: 'quarterly',
    cycleLabel: '季付',
    cycleMonths: 3,
    trafficGB: 1000,
    trafficRaw: '每月 1000G（季付 3 个月）',
    trafficReset: 'monthly',
    deviceLimit: null,
    speedLimit: null,
    multiplier: null,
    notes: '按季付款，每月 1000G 流量',
    sourceDate: '2026-12-20'
  },
  {
    id: 'bianjie-yunfan',
    brandId: 'bianjie',
    name: '云帆',
    currency: 'CNY',
    price: 189,
    monthlyApproxPrice: null,
    priceDisplay: '¥189 / 年付（折合 ¥15.75/月）',
    cycle: 'yearly',
    cycleLabel: '年付',
    cycleMonths: 12,
    trafficGB: 100,
    trafficRaw: '每月 100G（年付 12 个月）',
    trafficReset: 'monthly',
    deviceLimit: null,
    speedLimit: null,
    multiplier: null,
    notes: '按年一次性支付 ¥189，每月 100G 流量',
    sourceDate: '2026-12-20'
  },

  // 04 鲲鹏加速 (5档)
  {
    id: 'kunpeng-beiming',
    brandId: 'kunpeng',
    name: '初探北冥',
    currency: 'CNY',
    price: 5.9,
    monthlyApproxPrice: null,
    priceDisplay: '¥5.9 / 40G（周期待确认）',
    cycle: 'period_tbd',
    cycleLabel: '周期待确认',
    cycleMonths: null,
    trafficGB: 40,
    trafficRaw: '40G',
    trafficReset: 'unknown',
    deviceLimit: '8台并发（品牌标注）',
    speedLimit: null,
    multiplier: null,
    notes: '原资料未显式注明该档付款周期，结账前请在官网核实',
    sourceDate: '2026-12-20'
  },
  {
    id: 'kunpeng-wanli',
    brandId: 'kunpeng',
    name: '万里鹏程',
    currency: 'CNY',
    price: 8.9,
    monthlyApproxPrice: null,
    priceDisplay: '¥8.9 / 80G（周期待确认）',
    cycle: 'period_tbd',
    cycleLabel: '周期待确认',
    cycleMonths: null,
    trafficGB: 80,
    trafficRaw: '80G',
    trafficReset: 'unknown',
    deviceLimit: '8台并发（品牌标注）',
    speedLimit: null,
    multiplier: null,
    notes: '原资料未显式注明该档付款周期，结账前请在官网核实',
    sourceDate: '2026-12-20'
  },
  {
    id: 'kunpeng-fuyao',
    brandId: 'kunpeng',
    name: '扶摇九万',
    currency: 'CNY',
    price: 9.9,
    monthlyApproxPrice: null,
    priceDisplay: '¥9.9 / 100G（周期待确认）',
    cycle: 'period_tbd',
    cycleLabel: '周期待确认',
    cycleMonths: null,
    trafficGB: 100,
    trafficRaw: '100G',
    trafficReset: 'unknown',
    deviceLimit: '8台并发（品牌标注）',
    speedLimit: null,
    multiplier: null,
    notes: '原资料未显式注明该档付款周期，结账前请在官网核实',
    sourceDate: '2026-12-20'
  },
  {
    id: 'kunpeng-xiaoyao',
    brandId: 'kunpeng',
    name: '逍遥畅游',
    currency: 'CNY',
    price: 12,
    monthlyApproxPrice: null,
    priceDisplay: '¥12 / 130G（周期待确认）',
    cycle: 'period_tbd',
    cycleLabel: '周期待确认',
    cycleMonths: null,
    trafficGB: 130,
    trafficRaw: '130G',
    trafficReset: 'unknown',
    deviceLimit: '8台并发（品牌标注）',
    speedLimit: null,
    multiplier: null,
    notes: '原资料未显式注明该档付款周期，结账前请在官网核实',
    sourceDate: '2026-12-20'
  },
  {
    id: 'kunpeng-shanhai',
    brandId: 'kunpeng',
    name: '吞吐山海',
    currency: 'CNY',
    price: 22,
    monthlyApproxPrice: null,
    priceDisplay: '¥22 / 199G（权益栏标注每月）',
    cycle: 'period_tbd',
    cycleLabel: '周期待确认',
    cycleMonths: null,
    trafficGB: 199,
    trafficRaw: '199GB（权益栏注明每月）',
    trafficReset: 'monthly',
    deviceLimit: '8台并发',
    speedLimit: null,
    multiplier: null,
    notes: '权益栏明确写明 199GB 每月，其余四档周期以官网为准',
    sourceDate: '2026-12-20'
  },

  // 05 云图 (4档)
  {
    id: 'yuntu-lantu',
    brandId: 'yuntu',
    name: '岚图',
    currency: 'CNY',
    price: 20,
    monthlyApproxPrice: null,
    priceDisplay: '¥20.00 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '5台（品牌标注）',
    speedLimit: null,
    multiplier: 1,
    notes: '全节点 1 倍率；原资料未分档写明岚图月流量，以官网为准',
    sourceDate: '2026-12-20'
  },
  {
    id: 'yuntu-mengtu',
    brandId: 'yuntu',
    name: '梦图',
    currency: 'CNY',
    price: 40,
    monthlyApproxPrice: null,
    priceDisplay: '¥40.00 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '5台（品牌标注）',
    speedLimit: null,
    multiplier: 1,
    notes: '全节点 1 倍率；权益区列有每月 300G 流量，分档归属以官网为准',
    sourceDate: '2026-12-20'
  },
  {
    id: 'yuntu-xingtu',
    brandId: 'yuntu',
    name: '星图',
    currency: 'CNY',
    price: 2673,
    monthlyApproxPrice: null,
    priceDisplay: '¥2673.00 / 三年（折合 ¥74.25/月）',
    cycle: 'multi_year',
    cycleLabel: '多年付（三年）',
    cycleMonths: 36,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '5台（品牌标注）',
    speedLimit: null,
    multiplier: 1,
    notes: '三年一次性预付 ¥2673，无退款服务，原资料未写明单月流量额度',
    sourceDate: '2026-12-20'
  },
  {
    id: 'yuntu-100g',
    brandId: 'yuntu',
    name: '【限时套餐】100g不限时流量',
    currency: 'CNY',
    price: 78,
    monthlyApproxPrice: null,
    priceDisplay: '¥78.00 / 一次性',
    cycle: 'one_time',
    cycleLabel: '一次性不限时',
    cycleMonths: null,
    trafficGB: 100,
    trafficRaw: '100g（不限时）',
    trafficReset: 'one_time',
    deviceLimit: '5台（品牌标注）',
    speedLimit: null,
    multiplier: 1,
    notes: '限时一次性不限时流量包，全节点 1 倍率',
    sourceDate: '2026-12-20'
  },

  // 06 灯塔 (3档)
  {
    id: 'dengta-lite',
    brandId: 'dengta',
    name: '标准接入 · Lite',
    currency: 'CNY',
    price: null,
    monthlyApproxPrice: 23.33,
    priceDisplay: '三个月起购｜约 ¥23.33 / 月',
    cycle: 'quarterly',
    cycleLabel: '季付起购（三个月起）',
    cycleMonths: 3,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '不限制本人设备数',
    speedLimit: '峰值 600MBps（品牌标注）',
    multiplier: null,
    notes: '三个月起购，不支持单月购买；季付实付总额与单档流量以官网结账页为准',
    sourceDate: '2026-12-20'
  },
  {
    id: 'dengta-pro',
    brandId: 'dengta',
    name: '专业互联 · Pro',
    currency: 'CNY',
    price: null,
    monthlyApproxPrice: 39.99,
    priceDisplay: '三个月起购｜约 ¥39.99 / 月',
    cycle: 'quarterly',
    cycleLabel: '季付起购（三个月起）',
    cycleMonths: 3,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '不限制本人设备数',
    speedLimit: '峰值 600MBps（品牌标注）',
    multiplier: null,
    notes: '三个月起购，不支持单月购买；权益栏标注 400GB/月（400G/30天重置），分档归属以官网为准',
    sourceDate: '2026-12-20'
  },
  {
    id: 'dengta-1tb',
    brandId: 'dengta',
    name: '1TB流量不限时（用完为止）',
    currency: 'CNY',
    price: 650,
    monthlyApproxPrice: null,
    priceDisplay: '¥650.00 / 一次性（1TB）',
    cycle: 'one_time',
    cycleLabel: '一次性不限时',
    cycleMonths: null,
    trafficGB: 1024,
    trafficRaw: '1TB（不限时，用完为止）',
    trafficReset: 'one_time',
    deviceLimit: '不限制本人设备数',
    speedLimit: '峰值 600MBps（品牌标注）',
    multiplier: null,
    notes: '按 1TB = 1024GB 估算时约 ¥0.63/GB；按 1000GB 估算时为 ¥0.65/GB',
    sourceDate: '2026-12-20'
  },

  // 07 瞬云 (4档)
  {
    id: 'shunyun-xingzhe',
    brandId: 'shunyun',
    name: '行者',
    currency: 'CNY',
    price: 18,
    monthlyApproxPrice: null,
    priceDisplay: '¥18.00 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '僅限個人使用',
    speedLimit: '不限速',
    multiplier: null,
    notes: '原资料未注明月度流量额度，以官网套餐页为准',
    sourceDate: '2026-12-20'
  },
  {
    id: 'shunyun-zongheng',
    brandId: 'shunyun',
    name: '縱橫',
    currency: 'CNY',
    price: 34,
    monthlyApproxPrice: null,
    priceDisplay: '¥34.00 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '僅限個人使用',
    speedLimit: '不限速',
    multiplier: null,
    notes: '原资料未注明月度流量额度，以官网套餐页为准',
    sourceDate: '2026-12-20'
  },
  {
    id: 'shunyun-lingxiao',
    brandId: 'shunyun',
    name: '凌霄',
    currency: 'CNY',
    price: 66,
    monthlyApproxPrice: null,
    priceDisplay: '¥66.00 / 月付',
    cycle: 'monthly',
    cycleLabel: '月付',
    cycleMonths: 1,
    trafficGB: null,
    trafficRaw: null,
    trafficReset: 'unknown',
    deviceLimit: '僅限個人使用',
    speedLimit: '不限速',
    multiplier: null,
    notes: '原资料未注明月度流量额度，以官网套餐页为准',
    sourceDate: '2026-12-20'
  },
  {
    id: 'shunyun-2000g',
    brandId: 'shunyun',
    name: '2000G不限时套餐',
    currency: 'CNY',
    price: 260,
    monthlyApproxPrice: null,
    priceDisplay: '¥260.00 / 一次性',
    cycle: 'one_time',
    cycleLabel: '一次性不限时',
    cycleMonths: null,
    trafficGB: 2000,
    trafficRaw: '2000G（不限时）',
    trafficReset: 'one_time',
    deviceLimit: '僅限個人使用',
    speedLimit: '不限速',
    multiplier: null,
    notes: '大容量不限时一次性流量包，不支持退换',
    sourceDate: '2026-12-20'
  },

  // 08 宝云 (1档)
  {
    id: 'baoyun-year-100g',
    brandId: 'baoyun',
    name: '年付100G-轻量特惠',
    currency: 'CNY',
    price: 28,
    monthlyApproxPrice: null,
    priceDisplay: '¥28.00 / 年付（折合 ¥2.33/月）',
    cycle: 'yearly',
    cycleLabel: '年付',
    cycleMonths: 12,
    trafficGB: 100,
    trafficRaw: '每月 100GB（年付 12 个月）',
    trafficReset: 'monthly',
    deviceLimit: '2台同时在线',
    speedLimit: null,
    multiplier: null,
    notes: '按年一次性支付 ¥28，每月 100GB 高速流量',
    sourceDate: '2026-12-20'
  }
];

export function getPlansByBrand(brandId: string): PlanRecord[] {
  return PLANS.filter((p) => p.brandId === brandId).sort((a, b) => {
    const cycleDiff =
      BILLING_CYCLE_ORDER.indexOf(a.cycle) - BILLING_CYCLE_ORDER.indexOf(b.cycle);
    if (cycleDiff !== 0) return cycleDiff;
    const priceA = a.price ?? a.monthlyApproxPrice ?? Number.MAX_SAFE_INTEGER;
    const priceB = b.price ?? b.monthlyApproxPrice ?? Number.MAX_SAFE_INTEGER;
    return priceA - priceB;
  });
}
