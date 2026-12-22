export interface PriceHistoryEntry {
  id: string;
  date: string;
  brandId: string;
  brandName: string;
  planName: string;
  changeType: 'baseline' | 'price_change' | 'plan_added' | 'plan_removed';
  previousValue: string | null;
  currentValue: string;
  source: string;
}

export const PRICE_HISTORY: PriceHistoryEntry[] = [
  {
    id: 'ph-2026-12-20-baseline-yunjing',
    date: '2026-12-20',
    brandId: 'yunjing',
    brandName: '云镜',
    planName: 'Core / Prime / Ultra / Air（4档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '月付 ¥18(100GB) / ¥36(200GB) / ¥49(300GB)；不限时 ¥59(180GB)',
    source: '站长原始核验资料（11.txt）首次基线建档'
  },
  {
    id: 'ph-2026-12-20-baseline-wugui',
    date: '2026-12-20',
    brandId: 'wugui',
    brandName: '乌龟加速',
    planName: 'Mini / Pro / Max / 企业商务版（4档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '月付 ¥28.8(200G) / ¥65.8(500G) / ¥98.8(800G)；商务版 ¥378(3500GB)',
    source: '站长原始核验资料（11.txt）首次基线建档'
  },
  {
    id: 'ph-2026-12-20-baseline-bianjie',
    date: '2026-12-20',
    brandId: 'bianjie',
    brandName: '边界云',
    planName: '云帆 / 星河 / 星穹（3档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '年付 ¥189(100G/月)；季付 ¥228(500G/月) / ¥449(1000G/月)',
    source: '站长原始核验资料（11.txt）首次基线建档'
  },
  {
    id: 'ph-2026-12-20-baseline-kunpeng',
    date: '2026-12-20',
    brandId: 'kunpeng',
    brandName: '鲲鹏加速',
    planName: '初探北冥 至 吞吐山海（5档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '¥5.9(40G) / ¥8.9(80G) / ¥9.9(100G) / ¥12(130G) / ¥22(199G)',
    source: '站长原始核验资料（11.txt）首次基线建档'
  },
  {
    id: 'ph-2026-12-20-baseline-yuntu',
    date: '2026-12-20',
    brandId: 'yuntu',
    brandName: '云图',
    planName: '岚图 / 梦图 / 星图 / 限时100g（4档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '月付 ¥20 / ¥40；三年 ¥2673；一次性不限时 ¥78(100g)',
    source: '站长原始核验资料（11.txt）首次基线建档'
  },
  {
    id: 'ph-2026-12-20-baseline-dengta',
    date: '2026-12-20',
    brandId: 'dengta',
    brandName: '灯塔',
    planName: 'Lite / Pro / 1TB不限时（3档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '三个月起购约 ¥23.33/月、约 ¥39.99/月；1TB 不限时 ¥650',
    source: '站长原始核验资料（11.txt）首次基线建档'
  },
  {
    id: 'ph-2026-12-20-baseline-shunyun',
    date: '2026-12-20',
    brandId: 'shunyun',
    brandName: '瞬云',
    planName: '行者 / 縱橫 / 凌霄 / 2000G不限时（4档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '月付 ¥18 / ¥34 / ¥66；一次性不限时 ¥260(2000G)',
    source: '站长原始核验资料（11.txt）首次基线建档'
  },
  {
    id: 'ph-2026-12-20-baseline-baoyun',
    date: '2026-12-20',
    brandId: 'baoyun',
    brandName: '宝云',
    planName: '年付100G-轻量特惠（1档）',
    changeType: 'baseline',
    previousValue: null,
    currentValue: '年付 ¥28.00（每月 100GB，支持 2 台设备）',
    source: '站长原始核验资料（11.txt）首次基线建档'
  }
];
