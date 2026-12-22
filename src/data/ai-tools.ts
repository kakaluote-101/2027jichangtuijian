export interface AiToolRecord {
  id: string;
  name: string;
  vendor: string;
  category: string;
  logoPath: string;
  logoSource: string;
  regionRequirement: string;
  networkSensitivity: string;
  commonErrors: string[];
  recommendedSetup: string;
  notes: string;
  verifiedAt: string;
}

export const AI_TOOLS: AiToolRecord[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    vendor: 'OpenAI',
    category: '通用大语言模型与语音/多模态助手',
    logoPath: '/logos/ai/chatgpt.svg',
    logoSource: '@lobehub/icons-static-svg（MIT 开源官方品牌 SVG）',
    regionRequirement: '需避开受限地区 IP，优先使用日本、新加坡、美国或欧洲常规支持地区出口。',
    networkSensitivity: '高（对高复用机房 IP、频繁切换国家出口及 WebRTC 泄漏敏感）',
    commonErrors: [
      'Access Denied / Error 1020 或 403 Forbidden',
      'Something went wrong / 网页端无法加载对话流（SSE 中断）',
      'App 端提示地区不可用或登录循环'
    ],
    recommendedSetup:
      '在客户端分流规则中将 OpenAI / ChatGPT 相关域名固定指向单一支持地区的稳定节点，避免自动负载均衡频繁切换出口 IP。',
    notes: '任何机场的解锁状态都会随目标平台风控策略动态变化，不构成永久可用保证。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'claude',
    name: 'Claude',
    vendor: 'Anthropic',
    category: '长文本推理与编程辅助大模型',
    logoPath: '/logos/ai/claude.svg',
    logoSource: '@lobehub/icons-static-svg（MIT 开源官方彩色品牌 SVG）',
    regionRequirement: '需使用 Anthropic 官方支持列表内的地区（如美国、英国、日本、新加坡等），严避香港出口。',
    networkSensitivity: '极高（对共享数据中心 IP 封号与风控拦截尤为严格）',
    commonErrors: [
      'App unavailable in your region',
      '账号注册或登录后触发手机验证/风控暂停',
      'Cloudflare 人机验证反复循环'
    ],
    recommendedSetup:
      '为 Claude 单独配置固定国家策略组，优先选择标注原生 IP 或动态家宽特征的节点，减少多国跳转。',
    notes: '风控不仅取决于节点 IP，还与账号注册环境、支付方式和浏览器指纹有关。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'gemini',
    name: 'Gemini',
    vendor: 'Google',
    category: '多模态 AI 助手与 Google 生态模型',
    logoPath: '/logos/ai/gemini.svg',
    logoSource: '@lobehub/icons-static-svg（MIT 开源官方彩色品牌 SVG）',
    regionRequirement: '需避开香港等不支持地区，优先美国、日本、新加坡、台湾等 Google 支持地区。',
    networkSensitivity: '中高（受 Google 账号关联地区与 IP 归属双重判定影响）',
    commonErrors: [
      'Gemini isn’t supported in your country yet',
      'Google 送中 IP 导致搜索与 AI 功能受限',
      'API 调用返回 User location is not supported'
    ],
    recommendedSetup:
      '确保 Google 与 Gemini 规则走同一非香港支持地区节点，必要时检查 Google 账号的“国家/地区”归属。',
    notes: '部分节点的 IP 地理库被 Google 误判为中国大陆时，切换其他国家节点即可排查。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    vendor: 'Perplexity AI',
    category: 'AI 实时联网搜索引擎',
    logoPath: '/logos/ai/perplexity.svg',
    logoSource: '@lobehub/icons-static-svg（MIT 开源官方彩色品牌 SVG）',
    regionRequirement: '大多数海外常规地区均可访问，美/日/新节点延迟与连通率更均衡。',
    networkSensitivity: '中（主要受 Cloudflare 质询与流式输出稳定性影响）',
    commonErrors: [
      'Cloudflare Turnstile 验证反复刷新',
      '搜索引用列表加载超时或回答中途截断'
    ],
    recommendedSetup:
      '选择低丢包、支持长连接稳定传输的亚洲或美西节点，关闭激进的广告拦截脚本干扰。',
    notes: '适合作为日常联网检索工具，对延迟抖动比纯带宽峰值更敏感。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'grok',
    name: 'Grok',
    vendor: 'xAI',
    category: '实时社交语境与推理大模型',
    logoPath: '/logos/ai/grok.svg',
    logoSource: '@lobehub/icons-static-svg（MIT 开源官方彩色品牌 SVG）',
    regionRequirement: '需匹配 xAI / X 平台可用地区，优先美国、日本或新加坡节点。',
    networkSensitivity: '中（依赖 X 账号环境及 API 域名直通）',
    commonErrors: [
      'Grok 入口不可见或区域限制提示',
      'X 平台图片/视频与对话流同时卡顿'
    ],
    recommendedSetup:
      '将 x.com、grok.com 与相关 CDN 域名归入同一策略组，避免账号登录态与对话请求分流到不同地区。',
    notes: '部分功能依赖 X 账号订阅等级，网络仅解决连通与区域可达问题。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'copilot',
    name: 'Microsoft Copilot',
    vendor: 'Microsoft',
    category: '微软生态办公与编程 AI 助手',
    logoPath: '/logos/ai/copilot.svg',
    logoSource: '@lobehub/icons-static-svg（MIT 开源官方彩色品牌 SVG）',
    regionRequirement: '需使用微软 Copilot 支持地区（如美国、日本、新加坡），且注意系统区域与 Bing 地区设置。',
    networkSensitivity: '中高（常受本地 DNS 分流把微软域名错误直连的影响）',
    commonErrors: [
      '打开 Copilot 自动跳回 Bing 中国版（cn.bing.com）',
      'VS Code GitHub Copilot 补全超时或 TLS 握手失败'
    ],
    recommendedSetup:
      '在分流规则中把 bing.com、copilot.microsoft.com 与 githubcopilot.com 纳入代理列表，并清理浏览器 Bing Cookie。',
    notes: '很多“无法使用 Copilot”并非节点失效，而是默认规则将微软系域名放行直连所致。',
    verifiedAt: '2026-12-20'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    vendor: 'DeepSeek',
    category: '开源权重推理与通用大模型',
    logoPath: '/logos/ai/deepseek.svg',
    logoSource: '@lobehub/icons-static-svg（MIT 开源官方彩色品牌 SVG）',
    regionRequirement: '国内直连即可访问官方服务；海外访问或调用第三方托管 API 时可按需分流。',
    networkSensitivity: '低（核心注意点在于避免误走海外代理绕路导致额外延迟与流量消耗）',
    commonErrors: [
      '误将 deepseek.com 走全局代理导致响应变慢并消耗机场流量',
      '高峰期官网服务端限流与网络故障混淆'
    ],
    recommendedSetup:
      '在 Clash / sing-box 规则中保持 DeepSeek 官网域名直连（DIRECT），仅对海外第三方托管推理平台走代理。',
    notes: '区分“服务端拥堵”与“本地代理绕路”是排查 DeepSeek 响应慢的首要步骤。',
    verifiedAt: '2026-12-20'
  }
];
