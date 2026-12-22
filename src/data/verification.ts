export interface VerificationRecord {
  scope: string;
  baselineDate: string;
  sourceFile: string;
  brandCount: number;
  planCount: number;
  couponCount: number;
  notes: string[];
}

export const SITE_VERIFICATION: VerificationRecord = {
  scope: '2027机场推荐 V1.0 Flagship 首期数据库',
  baselineDate: '2026-12-20',
  sourceFile: '站长原始核验资料（11.txt）',
  brandCount: 8,
  planCount: 28,
  couponCount: 2,
  notes: [
    '全部 8 家品牌、28 个套餐条目与 2 条优惠码均直接源自站长核验的 11.txt 原始资料。',
    '所有价格、流量单位（GB / GiB / TB）、带宽单位（Mbps / MBps）与付款周期严格按原文区分，不反推未公布的季付总额或月度流量。',
    '编辑推荐顺序按本轮资料顺序编排，用于编辑策展展示，不包装为客观速度测试或稳定性排名。',
    '宝云注册入口为 IP+端口 HTTPS 地址，保留原文供核对并按安全策略暂停直接跳转按钮。'
  ]
};
