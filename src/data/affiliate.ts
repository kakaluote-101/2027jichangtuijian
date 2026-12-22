export interface AffiliateLinkRecord {
  brandId: string;
  brandName: string;
  /** 严禁修改的原始推广地址（保留协议、IP、端口、Hash、参数及大小写） */
  rawUrl: string;
  inviteCode: string;
  hasHashRoute: boolean;
  isIpEndpoint: boolean;
  /** 宝云等 IP+端口地址若证书异常或归属待确认时可标记暂停直链，同时保留 rawUrl */
  clickable: boolean;
  pauseReason: string | null;
  checkedAt: string;
}

export const AFFILIATE_LINKS: Record<string, AffiliateLinkRecord> = {
  yunjing: {
    brandId: 'yunjing',
    brandName: '云镜',
    rawUrl: 'https://invite.yunjingvip.com/#/register?code=1w19zXJp',
    inviteCode: '1w19zXJp',
    hasHashRoute: true,
    isIpEndpoint: false,
    clickable: true,
    pauseReason: null,
    checkedAt: '2026-12-20'
  },
  wugui: {
    brandId: 'wugui',
    brandName: '乌龟加速',
    rawUrl: 'https://wgjsq.org/#/login?code=nWYnAbLF',
    inviteCode: 'nWYnAbLF',
    hasHashRoute: true,
    isIpEndpoint: false,
    clickable: true,
    pauseReason: null,
    checkedAt: '2026-12-20'
  },
  bianjie: {
    brandId: 'bianjie',
    brandName: '边界云',
    rawUrl: 'https://www.bianjiecloud.com/r/3ZXH3Z',
    inviteCode: '3ZXH3Z',
    hasHashRoute: false,
    isIpEndpoint: false,
    clickable: true,
    pauseReason: null,
    checkedAt: '2026-12-20'
  },
  kunpeng: {
    brandId: 'kunpeng',
    brandName: '鲲鹏加速',
    rawUrl: 'https://kunpengjiasu.com/#/register?code=JFzeevNt',
    inviteCode: 'JFzeevNt',
    hasHashRoute: true,
    isIpEndpoint: false,
    clickable: true,
    pauseReason: null,
    checkedAt: '2026-12-20'
  },
  yuntu: {
    brandId: 'yuntu',
    brandName: '云图',
    rawUrl: 'https://super.yuntujc.cc/#/register?code=BQE92XNN',
    inviteCode: 'BQE92XNN',
    hasHashRoute: true,
    isIpEndpoint: false,
    clickable: true,
    pauseReason: null,
    checkedAt: '2026-12-20'
  },
  dengta: {
    brandId: 'dengta',
    brandName: '灯塔',
    rawUrl: 'https://dengta.cloud/register?code=cWOjcTmD',
    inviteCode: 'cWOjcTmD',
    hasHashRoute: false,
    isIpEndpoint: false,
    clickable: true,
    pauseReason: null,
    checkedAt: '2026-12-20'
  },
  shunyun: {
    brandId: 'shunyun',
    brandName: '瞬云',
    rawUrl: 'https://ddd.jichang.best/#/register?code=DwvibK3z',
    inviteCode: 'DwvibK3z',
    hasHashRoute: true,
    isIpEndpoint: false,
    clickable: true,
    pauseReason: null,
    checkedAt: '2026-12-20'
  },
  baoyun: {
    brandId: 'baoyun',
    brandName: '宝云',
    rawUrl: 'https://141.11.77.85:8888/#/register?code=COR1GnJv',
    inviteCode: 'COR1GnJv',
    hasHashRoute: true,
    isIpEndpoint: true,
    clickable: false,
    pauseReason:
      '该入口使用纯 IP+端口 HTTPS 地址（141.11.77.85:8888），按安全规范保留原始地址供核对并暂停直接外跳按钮，访问前请自行确认浏览器证书状态。',
    checkedAt: '2026-12-20'
  }
};

export const AFFILIATE_REL = 'sponsored nofollow noopener noreferrer';
export const AFFILIATE_TARGET = '_blank';
