export type CouponLifecycleStatus =
  | 'upcoming'
  | 'active'
  | 'expiring_soon'
  | 'expired'
  | 'scope_unconfirmed';

export interface CouponLifecycleInfo {
  status: CouponLifecycleStatus;
  statusLabel: string;
  isUsable: boolean;
  isExpired: boolean;
  scopeUnconfirmed: boolean;
  timezoneNotice: string;
  daysRemaining: number | null;
}

export interface CouponRecord {
  id: string;
  brandId: string;
  brandName: string;
  code: string;
  discountLabel: string;
  discountFactor: number;
  maxUsesPerAccount: string | null;
  startsAtISO: string | null;
  expiresAtRaw: string | null;
  expiresAtISO: string | null;
  timezoneConfirmed: boolean;
  scopeUnconfirmed: boolean;
  scopeNote: string;
  /** 严格区分资料提供、页面公开展示与实际下单兑换验证 */
  verificationStatus: {
    dataProvided: boolean;
    pageDisplayed: boolean;
    redemptionTested: boolean;
  };
  verificationLabel: string;
  verifiedAt: string;
  sourceNote: string;
}

export const COUPONS: CouponRecord[] = [
  {
    id: 'wugui-2027-upgrade',
    brandId: 'wugui',
    brandName: '乌龟加速',
    code: '乌龟加速全新升级2027',
    discountLabel: '8.8 折（减 12%）',
    discountFactor: 0.88,
    maxUsesPerAccount: '每账号最多 3 次',
    startsAtISO: null,
    expiresAtRaw: '2027年3月10日 23:59 截止',
    expiresAtISO: '2027-03-10T23:59:00',
    timezoneConfirmed: false,
    scopeUnconfirmed: true,
    scopeNote: '资料未明确活动时区与具体适用套餐范围，结算前请以官网购物车实际抵扣为准。',
    verificationStatus: {
      dataProvided: true,
      pageDisplayed: true,
      redemptionTested: false
    },
    verificationLabel: '资料提供 · 页面公开展示（未下单实测兑换）',
    verifiedAt: '2026-12-20',
    sourceNote: '站长原始资料（11.txt）'
  },
  {
    id: 'bianjie-bjapp',
    brandId: 'bianjie',
    brandName: '边界云',
    code: 'BJAPP',
    discountLabel: '9.5 折（减 5%）',
    discountFactor: 0.95,
    maxUsesPerAccount: null,
    startsAtISO: null,
    expiresAtRaw: null,
    expiresAtISO: null,
    timezoneConfirmed: false,
    scopeUnconfirmed: true,
    scopeNote: '资料标注减 5%，未写明截止日期与具体适用套餐限制，下单前请以官网结算页为准。',
    verificationStatus: {
      dataProvided: true,
      pageDisplayed: true,
      redemptionTested: false
    },
    verificationLabel: '资料提供 · 页面公开展示（未下单实测兑换）',
    verifiedAt: '2026-12-20',
    sourceNote: '站长原始资料（11.txt）'
  }
];

export function resolveCouponNow(now?: Date): Date {
  if (now) return now;
  return new Date();
}

export function getCouponLifecycle(coupon: CouponRecord, now?: Date): CouponLifecycleInfo {
  const ref = resolveCouponNow(now);
  const timezoneNotice = coupon.timezoneConfirmed
    ? '按活动标注时区核算'
    : '原始资料未注明活动时区，以下按本地时间作参考，最终以官网结算页为准';

  if (coupon.startsAtISO) {
    const startMs = Date.parse(coupon.startsAtISO);
    if (!Number.isNaN(startMs) && ref.getTime() < startMs) {
      return {
        status: 'upcoming',
        statusLabel: '未开始',
        isUsable: false,
        isExpired: false,
        scopeUnconfirmed: coupon.scopeUnconfirmed,
        timezoneNotice,
        daysRemaining: null
      };
    }
  }

  if (coupon.expiresAtISO) {
    const endMs = Date.parse(coupon.expiresAtISO);
    if (!Number.isNaN(endMs)) {
      const diffMs = endMs - ref.getTime();
      if (diffMs <= 0) {
        return {
          status: 'expired',
          statusLabel: '已结束',
          isUsable: false,
          isExpired: true,
          scopeUnconfirmed: coupon.scopeUnconfirmed,
          timezoneNotice,
          daysRemaining: 0
        };
      }
      const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (daysRemaining <= 7) {
        return {
          status: 'expiring_soon',
          statusLabel: `即将到期（剩约 ${daysRemaining} 天）`,
          isUsable: true,
          isExpired: false,
          scopeUnconfirmed: coupon.scopeUnconfirmed,
          timezoneNotice,
          daysRemaining
        };
      }
      return {
        status: 'active',
        statusLabel: '活动中',
        isUsable: true,
        isExpired: false,
        scopeUnconfirmed: coupon.scopeUnconfirmed,
        timezoneNotice,
        daysRemaining
      };
    }
  }

  if (coupon.scopeUnconfirmed) {
    return {
      status: 'scope_unconfirmed',
      statusLabel: '适用范围待确认',
      isUsable: true,
      isExpired: false,
      scopeUnconfirmed: true,
      timezoneNotice,
      daysRemaining: null
    };
  }

  return {
    status: 'active',
    statusLabel: '活动中',
    isUsable: true,
    isExpired: false,
    scopeUnconfirmed: false,
    timezoneNotice,
    daysRemaining: null
  };
}

export const COUPONS_BY_BRAND: Record<string, CouponRecord[]> = COUPONS.reduce(
  (acc, item) => {
    if (!acc[item.brandId]) acc[item.brandId] = [];
    acc[item.brandId].push(item);
    return acc;
  },
  {} as Record<string, CouponRecord[]>
);
