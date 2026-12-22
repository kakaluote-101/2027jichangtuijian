export type FaqCategory =
  | 'selection'
  | 'pricing'
  | 'brands'
  | 'lines'
  | 'clients'
  | 'ai_streaming'
  | 'troubleshooting'
  | 'policy';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  categoryLabel: string;
  question: string;
  answer: string;
  relatedUrl: string;
  relatedLabel: string;
}

export const FAQ_CATEGORIES: { id: FaqCategory; label: string }[] = [
  { id: 'selection', label: '选购与决策' },
  { id: 'pricing', label: '套餐与计费' },
  { id: 'brands', label: '8家品牌核验' },
  { id: 'lines', label: '线路与协议' },
  { id: 'clients', label: '客户端与订阅' },
  { id: 'ai_streaming', label: 'AI与流媒体' },
  { id: 'troubleshooting', label: '故障与排障' },
  { id: 'policy', label: '编辑与安全规范' }
];

const RAW_FAQS: Array<[FaqCategory, string, string, string, string]> = [
  // 1. 选购与决策 (15条)
  ['selection', '2027年选购机场应该优先看哪些硬性指标？', '优先核对四项客观条件：实际付款周期与门槛（月付还是季/年付起购）、明确标出的月度或一次性流量、同时在线设备数及退款/禁用条款，再结合自身运营商选择对应线路。', '/guides/how-to-choose-airport-2027', '2027机场怎么选'],
  ['selection', '新手第一次买机场建议直接买年付吗？', '不建议。无论折合月均多低，首次接触新品牌都建议先用单月付或低门槛方案试水，确认本地晚高峰连通性、客户端导入体验和售后响应后再决定是否拉长周期。', '/guides/beginner-first-airport-checklist', '新手第一次买机场避坑清单'],
  ['selection', '编辑推荐顺序是否等同于速度测试第一名？', '不是。本站 01–08 的展示顺序是按本轮核验资料建立的编辑推荐顺序，用于信息策展与结构化浏览，不代表客观速度或在线率排名。', '/ranking/', '完整机场排行榜'],
  ['selection', '月预算 20 元以内有哪些明确可选的入门套餐？', '在已收录的 28 档套餐中，月付 20 元及以内包括云镜 Core（¥18/100GB）、瞬云行者（¥18）、云图岚图（¥20）；此外鲲鹏加速有 5.9–12 元多档（周期待官网确认），宝云提供 ¥28/年轻量档。', '/guides/budget-under-20-yuan-airports', '20元以内便宜机场怎么选'],
  ['selection', '轻度查资料用户更适合包月还是不限时流量包？', '如果每月实际消耗稳定低于 30GB，一次性不限时流量包（如云镜 Air 59元/180GB 或云图 78元/100g）通常比连续包月更省钱，因为未用完流量不会月底清零。', '/guides/one-time-no-expiry-traffic-packs', '不限时流量包机场对比'],
  ['selection', '每天看 4K 视频和远程办公需要多大月流量？', '4K 流媒体每小时约消耗 4–7GB，若每天观看 2 小时并叠加日常办公与云同步，月消耗常在 350GB–600GB 区间，建议直接评估 500GB 以上档位。', '/guides/heavy-traffic-500g-to-1000g-guide', '500GB到1000GB大流量机场选购'],
  ['selection', '主力加备用双机场组合为什么比单买高价套餐更稳妥？', '单一服务商在维护、上游线路波动或域名更换时存在单点故障风险；用一档包月主力搭配一个不限时流量包作为异构备用，能以极低增量成本消除单点中断。', '/guides/backup-airport-dual-subscription-strategy', '主力+备用双机场组合策略'],
  ['selection', '机场订阅和传统商业 VPN 最大的区别是什么？', '传统 VPN 多为全局隧道、按月高价收费且客户端封闭；机场基于代理协议与规则分流，可实现国内直连、海外分流，通常在延迟、客户端生态与单 GB 成本上更灵活。', '/vpn-vs-airport/', 'VPN与机场区别'],
  ['selection', '家里有手机、电脑、平板和电视共 6 台设备该怎么选？', '首先排除仅限 2 台设备的方案；优先考虑标明允许 8 台并发的鲲鹏加速、不限制本人设备数的灯塔，或在家庭 OpenWrt 软路由统一部署 OpenClash。', '/guides/multi-device-and-family-sharing-limits', '多设备与设备限制指南'],
  ['selection', '海外远程办公与 GitHub 开发场景最怕什么问题？', '开发与办公最怕高丢包导致的 SSH/WebSocket 频繁断连，以及错误分流让 Git/npm 超时。相比单纯下载峰值，晚高峰低丢包与清晰的规则分流更关键。', '/guides/remote-work-and-developer-airports', '海外办公与开发者机场选型'],
  ['selection', '如何快速判断一家机场是否存在较高的预付风险？', '重点核查三点：是否缺乏单月付入口而强制长周期预付、是否注明售出概不退换、以及官网是否依赖纯 IP 地址或缺少公开维护渠道。', '/guides/airport-refund-policy-and-risk-assessment', '退款政策与风险识别'],
  ['selection', '为什么同一家机场不同人用起来体验差距很大？', '体验取决于本地宽带运营商（电信/联通/移动）、所在省份国际出口负载、路由器 Wi-Fi 干扰、所选节点地区以及客户端 DNS 配置，因此单人主观感受无法泛化到全网。', '/technology/stability-peak-hours-latency-packet-loss', '稳定性与晚高峰解析'],
  ['selection', '2027 年选购前瞻和 2026 年底基线资料有什么关系？', '在 2027 年正式到来并产生新年度数据前，本站以 2026 年 12 月核验的 8 家 28 档真实套餐作为价格基线，用于辅助跨年决策，绝不提前虚构 2027 全年表现。', '/2026/', '2026年度资料回顾'],
  ['selection', '前三名云镜、乌龟加速、边界云各自最突出的差异是什么？', '云镜兼顾月付梯度与不限时 Air 且支持购买后退款；乌龟加速主打三网双程优化中转与大流量月付并附 8.8 折码；边界云提供官方客户端直登与大流量季/年付。', '/guides/yunjing-vs-wugui-vs-bianjie', '前三名深度对比'],
  ['selection', '如果只在意不限时大流量，应该重点看哪几款？', '收录的四款一次性不限时包为：云镜 Air（¥59/180GB）、云图限时包（¥78/100g）、灯塔 1TB（¥650/1TB）与瞬云 2000G（¥260/2000G），可按总预算与每 GB 成本筛选。', '/topics/no-expiry-airports', '不限时机场专题'],

  // 2. 套餐与计费 (15条)
  ['pricing', '月付价格和年付折合月均价为什么不能混在一起排序？', '年付需要先一次性拿出 12 个月资金并承担全年变动风险，而月付只需承担单月资金敞口。把两者混排会严重低估年付的真实资金门槛。', '/plans/', '套餐价格对照表'],
  ['pricing', '一次性不限时流量包可以折算成“每月多少钱”吗？', '不可以。不限时流量包没有固定月数，消耗速度完全取决于个人月用量，正确指标应是“一次性实付总价”和“每 GB 标称成本”。', '/guides/traffic-multiplier-reset-cost-per-gb', '流量倍率与每GB成本'],
  ['pricing', '什么是节点流量倍率？高倍率会怎样影响真实成本？', '倍率指使用特定节点时后台扣除流量的系数。例如 100GB 套餐若全部用于 2 倍率节点，实际可用流量仅 50GB，真实每 GB 成本翻倍。', '/tools/', '每GB费用计算器'],
  ['pricing', 'GB 和 GiB 在机场套餐里有什么区别？', 'GB 通常按十进制（1000^3 字节），GiB 按二进制（1024^3 字节），1 GiB 约等于 1.0737 GB。本站严格保留原资料单位，不擅自互换。', '/technology/bandwidth-units-mbps-vs-mbytes-gb-vs-gib', '带宽与流量单位换算'],
  ['pricing', 'Mbps 和 MBps 差多少？看到 600MBps 和 1000 Mbps 怎么理解？', '小写 b 代表比特（bit），大写 B 代表字节（Byte），1 Byte = 8 bit。1000 Mbps 理论约等于 125 MB/s；部分商家写作 MBps 时可能存在大小写混用，本站按原文标注并提示核实。', '/technology/bandwidth-units-mbps-vs-mbytes-gb-vs-gib', 'Mbps与MBps区别'],
  ['pricing', '为什么部分套餐在价格表里没有计算“每 GB 成本”？', '按统一计费规范，凡原资料未分档写明具体流量额度或未列明实付总额的套餐（如云图岚图、瞬云行者、灯塔 Lite/Pro），绝不按 0GB 或猜测值计算，也不参与单价排序。', '/yearbook/', '年度价格年鉴'],
  ['pricing', '优惠码和邀请码有什么本质区别？', '邀请码（code）在注册链接中用于标识推荐归属，通常不直接减免金额；优惠码（如乌龟加速全新升级2027、BJAPP）需在结账页面输入框手动填写才能触发折扣。', '/guides/airport-coupons-and-discount-guide', '机场优惠码使用指南'],
  ['pricing', '乌龟加速的 8.8 折优惠码什么时候截止？能用几次？', '原资料记录优惠码为“乌龟加速全新升级2027”，8.8 折，每账号最多使用 3 次，截止时间为 2027 年 3 月 10 日 23:59（原资料未写明时区与适用套餐限制，请以官网结账页为准）。', '/coupons/', '机场优惠活动'],
  ['pricing', '边界云的优惠码 BJAPP 减免比例是多少？', '原资料标注优惠码 BJAPP 可减 5%（即 9.5 折），未注明截止日期与具体套餐排除条件，结账前请在官网购物车确认抵扣金额。', '/coupons/', '机场优惠活动'],
  ['pricing', '为什么灯塔的 Lite 和 Pro 不能按“月付 23.33 元”直接买一个月？', '因为原资料明确写明 Lite 和 Pro 为“三个月起购｜约 ¥23.33 / 月”和“约 ¥39.99 / 月”，属于季度起购门槛，并非支持单月付款。', '/brands/dengta', '灯塔品牌档案'],
  ['pricing', '年付套餐的“每月 100GB”是一次给 1200GB 还是按月重置？', '常规标注“每月 100GB”的年付方案（如边界云云帆、宝云年付特惠）均为按月重置额度，当月未用完流量不会结转到下月。', '/guides/monthly-vs-quarterly-vs-yearly-plans', '月付季付年付对比'],
  ['pricing', '续费价格一定会和首次使用优惠码的价格一样吗？', '不一定。多数机场折扣码仅限首次下单或限定使用次数，续费时往往恢复原价，核算长期成本时应以原价作为基准。', '/guides/airport-coupons-and-discount-guide', '优惠码与续费核算'],
  ['pricing', '怎么估算自己的真实使用每 GB 成本？', '实际使用每 GB 成本 = 实际付款金额 ÷ 本期实际消耗流量。如果你买了 300GB 月付却只用了 60GB，真实单价应按 60GB 计算而非 300GB。', '/tools/', '每GB费用计算器'],
  ['pricing', '三年付套餐（如云图星图 ¥2673）适合什么人群？', '仅适合已通过月付充分验证该品牌线路与售后、且能承受长周期不可退款预付风险的极少数重度长期用户；普通用户应优先选择短周期方案。', '/brands/yuntu', '云图品牌档案'],
  ['pricing', '本站年度价格年鉴的公开 CSV 数据包含推广链接吗？', '不包含。公开 CSV 仅保留品牌名、套餐名、价格、周期、标称流量与核验日期等客观价格字段，方便用户自行导入表格核对。', '/yearbook/', '年度价格年鉴'],

  // 3. 8家品牌核验 (15条)
  ['brands', '云镜有哪几档套餐？支持退款和 Mihomo 吗？', '云镜有 4 档：Core（18元/月 100GB）、Prime（36元/月 200GB）、Ultra（49元/月 300GB）和 Air（59元/不限时 180GB）。资料标明兼容 mihomo 内核、支持 5 台设备并提供购买后退款服务。', '/brands/yunjing', '云镜品牌档案'],
  ['brands', '云镜资料里同时出现 300GB 和 300 GiB 是什么意思？', '套餐栏写明 Ultra 49/月付 300GB，权益栏写明每月 300 GiB 专属流量，两者均指向高档位月度流量规格，本站如实保留两种原始单位写法。', '/brands/yunjing', '云镜品牌档案'],
  ['brands', '乌龟加速的三网优化中转具体包含哪些线路？', '原资料明确列出：电信 CTG + 移动 CMIN2 + 联通 9929/10099 三网双程各自优化中转，并配合多地动态家宽满足流媒体与主流 AI 解锁需求。', '/brands/wugui', '乌龟加速品牌档案'],
  ['brands', '乌龟加速企业商务版 ¥378.00/3500GB 是包月还是包年？', '原资料仅标注为“企业-商务版周期性¥378.00/3500GB”，未写明具体周期月数，因此本站归入“周期待确认”，请在官网结账页核实。', '/brands/wugui', '乌龟加速品牌档案'],
  ['brands', '边界云什么时候开业的？支持官方客户端吗？', '原资料标注边界云于 2026 年 5 月开业，提供 Win/Mac/安卓官方客户端直接账号登录，同时也支持 Clash Meta、v2rayN 与 sing-box 通用订阅。', '/brands/bianjie', '边界云品牌档案'],
  ['brands', '边界云有 Telegram 交流群和客服入口吗？', '有。原资料提供交流群 @bianjieyun_chat 与客服账号 @bianjieyun，以及客户端下载地址 dl.bianjiecloud.com。', '/brands/bianjie', '边界云品牌档案'],
  ['brands', '鲲鹏加速的五档套餐为什么标注“周期待确认”？', '原资料列出了 5.9元/40G 至 22元/199G 五档名称和价格，权益栏对 199GB 标注了“每月”，但前四档未显式写明月付还是其他周期，按规范不擅自统一改写。', '/brands/kunpeng', '鲲鹏加速品牌档案'],
  ['brands', '鲲鹏加速最多允许几台设备同时在线？有什么禁用红线？', '允许 8 台设备并发在线；购买须知明确规定数字虚拟商品售出概不退换，严禁公开或分享订阅链接，严禁 BT/磁力链等 P2P 下载。', '/brands/kunpeng', '鲲鹏加速品牌档案'],
  ['brands', '云图的全节点 1 倍率有什么实际意义？', '全节点 1 倍率意味着不会出现部分高端节点按 2x、3x 扣流量的隐性消耗，后台扣除流量与实际传输流量保持 1:1 对应。', '/brands/yuntu', '云图品牌档案'],
  ['brands', '云图岚图和梦图各自的月流量是多少？', '原资料仅列出岚图 ¥20/月、梦图 ¥40/月，权益栏提及“每月流量：300G 流量”但未指明各档分配，下单前请在云图官网套餐页确认。', '/brands/yuntu', '云图品牌档案'],
  ['brands', '灯塔的“不限制本人设备数”意味着可以和朋友合租吗？', '不可以。“不限制本人设备数”强调本人名下多台终端同时使用不受限，而非允许跨人共享或公开拼车。', '/brands/dengta', '灯塔品牌档案'],
  ['brands', '灯塔采用什么线路？1TB 不限时套餐多少钱？', '原资料标注灯塔采用三线 IEPL 专线、限速峰值 600MBps；1TB 流量不限时（用完为止）为 ¥650.00。', '/brands/dengta', '灯塔品牌档案'],
  ['brands', '瞬云的 2000G 不限时套餐有什么特点和限制？', '瞬云 2000G 不限时一次性套餐为 ¥260.00，折合标称约 ¥0.13/GB，标注不限速与主流国家 ANYCAST 节点，但僅限個人使用且特殊商品不支持退换。', '/brands/shunyun', '瞬云品牌档案'],
  ['brands', '宝云 ¥28/年的轻量套餐适合拿来当主力吗？', '宝云年付 ¥28 每月 100GB、支持 2 台设备，极低的单价适合轻度用户或应急备用；但因其入口为纯 IP+端口地址且设备限制较紧，作为唯一主力前需充分评估风险。', '/brands/baoyun', '宝云品牌档案'],
  ['brands', '为什么宝云在本站不提供直接外跳按钮？', '宝云原始地址采用纯 IP+端口 HTTPS（https://141.11.77.85:8888/#/register?code=COR1GnJv），按站点链接安全规范，我们对 IP 直连入口保留原始地址供核对并暂停一键直跳，保障访客浏览器安全。', '/brands/baoyun', '宝云品牌档案'],

  // 4. 线路与协议 (15条)
  ['lines', 'IEPL 和 IPLC 专线与普通公网 BGP 中转有什么区别？', 'IEPL/IPLC 属于运营商跨境内网点对点电路，不经过拥堵的公网国际出口，晚高峰丢包与延迟抖动通常更低，但租赁成本远高于普通公网中转。', '/technology/iepl-iplc-bgp-direct-difference', 'IEPL与BGP中转区别'],
  ['lines', '电信 CTG、移动 CMIN2、联通 9929 分别指什么？', '它们分别是中国电信、中国移动、中国联通的高等级国际优化骨干网路由，优先级高于普通 163/CMI/4837 公网，在晚高峰具备更好的跨境连通表现。', '/technology/three-isp-routes-ctg-cmin2-9929', '三网优化线路科普'],
  ['lines', '什么是 ANYCAST（任播）高速节点？', 'Anycast 允许多个物理节点共享同一 IP 地址，通过 BGP 路由把用户流量引导至拓扑距离最近的接入点，但跨境场景下仍受回程与上游链路质量约束。', '/technology/anycast-routing-in-proxy-networks', 'ANYCAST任播路由解析'],
  ['lines', '原生 IP、动态家宽和普通机房 IP 有何区别？', '机房 IP 归属数据中心 ASN，容易被流媒体和 AI 平台识别为代理；原生 IP 注册地与物理部署地一致；动态家宽模拟居民宽带出口，风控评分通常更低。', '/technology/native-ip-residential-ip-vs-datacenter-ip', '原生IP与家宽IP区别'],
  ['lines', '晚高峰（20:00–23:30）为什么很多节点延迟飙升？', '晚高峰全国民用宽带并发流量达到峰值，普通公网国际出口出现队列排队与随机丢包，TCP 触发拥塞降速，从而表现为网页转圈与视频降画质。', '/technology/stability-peak-hours-latency-packet-loss', '晚高峰延迟与丢包'],
  ['lines', 'Shadowsocks、VMess、VLESS Reality、Trojan 和 Hysteria2 怎么选？', '日常稳定优先选 VLESS Reality 或 Trojan；弱网高丢包环境下基于 QUIC 的 Hysteria2 吞吐更有优势，但部分企业或校园网可能限速 UDP。', '/technology/proxy-protocols-ss-vmess-vless-trojan-hysteria2', '主流代理协议对比'],
  ['lines', '什么是 Fake-IP 模式？它比 Redir-Host 好在哪里？', 'Fake-IP 在本地拦截 DNS 请求并立即返回保留段虚拟 IP，省去本地解析等待，能显著加快首包响应并避免 DNS 泄漏，但在部分依赖真实 IP 的局域网工具中需加排除规则。', '/technology/dns-leak-fake-ip-and-redir-host', 'DNS分流与Fake-IP'],
  ['lines', 'TUN 虚拟网卡模式和系统代理有什么区别？', '系统代理仅影响遵守系统设置的浏览器和部分应用；TUN 在操作系统网络层创建虚拟网卡，可以接管终端命令行、桌面游戏和 UWP 应用的全部流量。', '/technology/tun-mode-vs-system-proxy', 'TUN模式与系统代理'],
  ['lines', '规则分流（Rule 模式）为什么比全局模式（Global）更省流量？', '规则模式依据 GeoSite 与 GeoIP 把国内网站和视频平台走本地宽带直连，仅将海外域名送入代理节点，既提速国内访问又避免机场流量被国内大文件耗尽。', '/technology/rule-based-routing-and-geosite-geoip', '规则分流原理'],
  ['lines', '为什么网页很流畅但 Telegram/Discord 语音却频繁掉线？', '实时语音依赖低抖动 UDP 转发。如果节点未开启 UDP 转发、NAT 类型受限或线路存在瞬时丢包，就会出现文字正常而语音断续的现象。', '/technology/udp-nat-type-and-realtime-voice-gaming', 'UDP转发与实时语音'],
  ['lines', '使用机场服务时，机场运营方能看到我的 HTTPS 密码吗？', '不能。HTTPS 端到端 TLS 加密在客户端与目标网站之间完成，机场节点只能看到你访问的域名（SNI）和加密后的流量大小，无法解密具体表单内容。', '/technology/tls-fingerprint-privacy-and-webrtc-security', 'TLS加密与隐私边界'],
  ['lines', '什么是 WebRTC 泄漏？需要专门关闭吗？', '部分浏览器在建立音视频连接时可能绕过代理暴露本地真实 IP。对地域隐私或 AI 风控敏感的用户，可在浏览器隐私设置或扩展中限制 WebRTC 仅走代理。', '/technology/tls-fingerprint-privacy-and-webrtc-security', 'WebRTC泄漏防范'],
  ['lines', '节点测速显示的“延迟 ms”越低就一定越快吗？', '不一定。HTTP/TCP 握手延迟只反映单次往返时间，不代表晚高峰持续吞吐带宽或丢包率，部分节点甚至存在限速策略。', '/technology/stability-peak-hours-latency-packet-loss', '延迟与真实可用性'],
  ['lines', '为什么同一条订阅在不同省市的延迟不同？', '物理光缆距离与国内入口机房位置决定基础延迟。例如华南用户连接香港入口通常比华北用户低 20–35ms，而北方用户连接日本/美西往往更有优势。', '/technology/iepl-iplc-bgp-direct-difference', '跨境路由路径'],
  ['lines', 'P2P / BT 下载为什么几乎被所有机场严禁？', 'BT 下载会产生极高并发连接数并极易触发海外版权方 DMCA 投诉，导致机场落地服务器被机房直接封机，因此鲲鹏、云图等均明确写入封号红线。', '/guides/airport-refund-policy-and-risk-assessment', '使用红线与风险'],

  // 5. 客户端与订阅 (15条)
  ['clients', 'Clash 原版停更后，2027 年桌面端应该用什么客户端？', '主流继任者为基于 Mihomo 内核的 Clash Verge Rev、FlClash 与 Clash Party，或基于 sing-box 内核的客户端及 v2rayN。', '/clients/clash-client-and-subscription-guide', 'Clash客户端与订阅大全'],
  ['clients', 'Mihomo 和 Clash.Meta 是同一个内核吗？', '是的。Mihomo 是原 Clash.Meta 团队更名后的持续维护版本，兼容 Clash 规则语法并支持 VLESS Reality、Hysteria2 等现代协议。', '/clients/', '主流客户端展柜'],
  ['clients', 'Windows 新手更推荐 Clash Verge Rev 还是 v2rayN？', '如果机场提供标准 Clash/Mihomo 订阅，Clash Verge Rev 界面直观、规则自动分流省心；如果同时管理大量自建单节点，v2rayN 的列表管理更顺手。', '/clients/clash-verge-rev-setup-guide', 'Clash Verge Rev教程'],
  ['clients', 'iPhone 上 Shadowrocket、Stash 和 Surge 该怎么选？', '预算有限且追求通用省心选 Shadowrocket；习惯复用 Clash 配置文件选 Stash；重度网络调试与 Apple TV 高阶网关用户再考虑 Surge。', '/clients/stash-and-surge-apple-ecosystem-guide', 'Stash与Surge对比'],
  ['clients', 'Android 手机用 v2rayNG 还是 FlClash 更好？', '仅需轻量稳定且使用通用订阅选 v2rayNG；如果希望在 Android 与电脑端使用同一套 Clash 策略组和界面，选 FlClash 或 NekoBox。', '/clients/flclash-and-clash-party-comparison', 'FlClash与Clash Party对比'],
  ['clients', 'v2rayNG 为什么直接粘贴 Clash 订阅链接会导入失败？', '因为 Clash 订阅返回的是 YAML 格式配置，而 v2rayNG 默认解析 Base64 节点列表。需在机场面板复制 V2Ray/通用订阅链接。', '/clients/v2rayn-and-v2rayng-setup-guide', 'v2rayN与v2rayNG教程'],
  ['clients', '什么是 sing-box？它和 Mihomo 订阅能直接通用吗？', 'sing-box 是使用 JSON 配置的新一代通用代理核心，不能直接读取 Mihomo 的 YAML 文件，需要机场提供 sing-box 专用订阅或通过转换器生成。', '/clients/sing-box-and-nekobox-client-guide', 'sing-box与NekoBox指南'],
  ['clients', '机场提供的官方客户端（如边界云、乌龟加速）值得用吗？', '官方客户端账号直登、无需手动复制订阅链接，非常适合零基础新手；但若同时拥有多家机场或需要精细分流规则，开源通用客户端自由度更高。', '/clients/official-client-vs-third-party-clients', '官方客户端vs第三方客户端'],
  ['clients', 'Clash Verge Rev 开启 TUN 模式提示需要服务模式怎么办？', '在设置中点击安装 Service Mode（系统服务）并允许管理员权限授权，重启内核即可启用 TUN 虚拟网卡，无需每次以管理员身份手动打开软件。', '/clients/clash-verge-rev-setup-guide', 'Clash Verge Rev教程'],
  ['clients', '在 OpenWrt 软路由装 OpenClash 有哪些常见坑？', '最常见的是内存不足导致内核崩溃、DNS 转发形成环路以及主路由配置失误导致全家断网。建议先以旁路由模式部署，随时可切回原网关。', '/clients/openclash-soft-router-deployment', 'OpenClash软路由部署'],
  ['clients', '订阅链接泄露给别人会有什么后果？', '订阅链接包含账号鉴权 Token，泄露后他人可直接盗用你的流量并触发多 IP 并发审计，严重时会直接导致账号被机场封禁。应立即在官网重置订阅链接。', '/guides/airport-refund-policy-and-risk-assessment', '订阅安全规范'],
  ['clients', '需要每次打开软件都手动点击“更新订阅”吗？', '不需要。主流客户端均支持开启 12 小时或 24 小时自动更新订阅；只有当节点大面积超时或机场公告更换域名时，再手动刷新一次即可。', '/clients/clash-client-and-subscription-guide', '订阅更新机制'],
  ['clients', '下载开源客户端时如何避免下到带木马的假冒安装包？', '务必通过 GitHub 官方仓库 Releases 页面或 App Store 官方正版页面下载，核对仓库所有者名称，切勿通过搜索引擎广告位下载来路不明的“中文破解版”。', '/clients/', '主流客户端展柜'],
  ['clients', 'Clash Party 是什么软件？和 Mihomo Party 什么关系？', 'Clash Party 由原 Mihomo Party 项目更名演进而来，定位为低门槛、可视化覆写能力强的桌面 Mihomo 客户端。', '/clients/flclash-and-clash-party-comparison', 'FlClash与Clash Party对比'],
  ['clients', 'iPhone 购买小火箭可以去网上借免费共享 Apple ID 吗？', '强烈不建议。登录陌生共享 ID 若误登系统 iCloud，存在设备被远程锁机的严重风险；如确实使用海外 ID，务必自行注册并仅在 App Store 商店内登录。', '/clients/shadowrocket-ios-configuration-guide', 'Shadowrocket配置指南'],

  // 6. AI与流媒体 (15条)
  ['ai_streaming', '访问 ChatGPT 时总弹出 Access Denied 或 403 怎么解决？', '通常因当前节点 IP 被 OpenAI 风控或处于不受支持地区（如香港）引起。切换到日本、新加坡或美国常规支持节点，并在客户端固定 OpenAI 规则组即可排查。', '/ai/chatgpt-and-claude-node-selection', 'ChatGPT与Claude节点指南'],
  ['ai_streaming', '为什么使用 Claude 特别容易触发账号风控或封号？', 'Anthropic 对高复用数据中心 IP、跨国频繁跳变 IP 以及异常注册环境高度敏感。建议为 Claude 单独固定单一支持地区的洁净节点，避免开启自动负载均衡。', '/ai/chatgpt-and-claude-node-selection', 'ChatGPT与Claude节点指南'],
  ['ai_streaming', '打开 Google Gemini 提示所在国家/地区不受支持怎么办？', '首先确认节点不在香港等不支持地区；其次排查节点是否被 Google 地理库“送中”，切换美/日/新节点并清理 Cookie 后刷新。', '/ai/gemini-and-copilot-region-fix', 'Gemini与Copilot修复'],
  ['ai_streaming', '开了代理访问 Microsoft Copilot 还是自动跳回 cn.bing.com 为什么？', '多数默认分流规则把微软和 Bing 域名设为直连（DIRECT）。将 bing.com、copilot.microsoft.com 加入代理规则并清除浏览器 Bing Cookie 即可。', '/ai/gemini-and-copilot-region-fix', 'Gemini与Copilot修复'],
  ['ai_streaming', 'DeepSeek 需要走海外机场代理吗？', '不需要。DeepSeek 官方服务在国内可直接访问，建议在分流规则中保持 deepseek.com 直连，避免绕路增加延迟并白白消耗机场流量。', '/ai/perplexity-grok-deepseek-routing-setup', '多AI并行分流方案'],
  ['ai_streaming', 'Perplexity 搜索回答经常中断或无限转圈是什么原因？', '流式输出依赖稳定的长连接与低丢包，若节点瞬时丢包或触发 Cloudflare 质询刷新，就会截断回答。切换延迟更稳的亚洲/美西节点通常可缓解。', '/ai/perplexity-grok-deepseek-routing-setup', 'Perplexity与Grok分流'],
  ['ai_streaming', 'Grok 无法加载或 X 平台图片刷不出来怎么配规则？', '将 x.com、twitter.com、twimg.com 与 grok.com 统一归入同一海外节点策略组，避免账号登录态与媒体 CDN 走到不同地区出口。', '/ai/perplexity-grok-deepseek-routing-setup', 'Perplexity与Grok分流'],
  ['ai_streaming', 'Netflix “仅解锁自制剧”和“全解锁”有什么区别？', '仅解锁自制剧时只能看到 Netflix 原创片单，第三方版权剧集会被隐藏；全解锁则能看到该节点所在国家完整的版权片库。', '/ai/netflix-disney-youtube-4k-streaming-guide', 'Netflix与4K流媒体指南'],
  ['ai_streaming', '观看 YouTube 4K 60fps 视频实际需要多大带宽？', 'YouTube 4K 60fps 码率通常在 25–45 Mbps 左右，只要节点晚高峰能维持稳定 50 Mbps 以上且不丢包，即可流畅拖动进度条，无需盲目追求千兆测速图。', '/ai/netflix-disney-youtube-4k-streaming-guide', '4K带宽与流量核算'],
  ['ai_streaming', '机场宣传“支持全部 AI 和流媒体解锁”能保证永久有效吗？', '不能。流媒体与 AI 平台的 IP 风控库持续更新，解锁状态具有动态性，任何负责任的评测都不会承诺某家机场永久 100% 解锁。', '/ai/', 'AI工具与流媒体中心'],
  ['ai_streaming', 'TikTok 打开黑屏无网络连接通常是什么问题？', '除了节点是否被 TikTok 风控外，TikTok 还会检测设备 SIM 卡归属、系统语言、时区及 DNS 解析一致性，需逐项核对网络与系统环境。', '/ai/tiktok-network-environment-and-ip-purity', 'TikTok网络环境要点'],
  ['ai_streaming', '为什么机场里的香港节点经常无法访问 ChatGPT 和 Gemini？', '因为 OpenAI、Anthropic 与 Google Gemini 目前均未将香港纳入官方支持地区列表，访问 AI 服务应通过分流规则自动指向日本、新加坡或美国节点。', '/ai/', 'AI工具与流媒体中心'],
  ['ai_streaming', 'VS Code 里 GitHub Copilot 提示连接超时怎么处理？', '桌面 IDE 默认可能不走系统代理或受代理环境变量影响。可在 VS Code 设置中填写本地代理端口，或直接开启客户端 TUN 模式统一接管。', '/troubleshooting/terminal-git-npm-python-proxy-fix', '开发环境代理排障'],
  ['ai_streaming', '哪些收录品牌在原资料中明确提到了 AI 或 ChatGPT 支持？', '原资料明确提及支持 AI 或 ChatGPT 的品牌包括：云镜（主流 AI）、乌龟加速（全节点解锁主流 AI）、鲲鹏加速（ChatGPT AI 工具）与云图（ChatGPT 全解锁）。', '/brands/', '品牌数据库'],
  ['ai_streaming', '用机场看 Disney+ 出现错误代码 83 或无法登录怎么排查？', '通常因当前节点 IP 被 Disney+ 标记为代理段，尝试切换同机场其他标注流媒体解锁的地区节点，并关闭浏览器广告拦截插件重试。', '/ai/netflix-disney-youtube-4k-streaming-guide', '流媒体解锁排查'],

  // 7. 故障与排障 (15条)
  ['troubleshooting', '更新订阅时提示 403 Forbidden 或 404 Not Found 怎么排查？', '403 常因客户端 User-Agent 不匹配或订阅域名被盾拦截；404 多因你在官网重置过订阅链接导致旧地址失效。重新登录官网复制最新订阅地址即可验证。', '/troubleshooting/subscription-update-failed-403-timeout', '订阅更新失败排查'],
  ['troubleshooting', '订阅更新提示 SSL / 证书校验错误是什么原因？', '最常见原因是电脑或手机的系统日期时间偏差过大，其次是当前本地网络劫持了订阅域名。先开启系统自动校准时间，再尝试用手机流量刷新。', '/troubleshooting/subscription-update-failed-403-timeout', '订阅更新失败排查'],
  ['troubleshooting', '节点显示延迟正常，但浏览器任何网页都打不开怎么办？', '优先检查是否同时开启了多个代理软件或浏览器代理扩展（如 SwitchyOmega）造成端口冲突，关闭冲突扩展并重置系统代理开关。', '/troubleshooting/connected-but-no-internet-fix', '连上但打不开网页排查'],
  ['troubleshooting', '关闭代理客户端后电脑彻底断网怎么恢复？', '这是软件异常退出导致 Windows/macOS 系统代理设置残留所致。打开系统“网络和 Internet → 代理”，手动关闭“使用代理服务器”即可恢复。', '/troubleshooting/connected-but-no-internet-fix', '系统代理残留修复'],
  ['troubleshooting', '为什么晚高峰突然变慢，怎么判断是自己家 Wi-Fi 还是机场问题？', '先用直连测试国内测速与路由器网关丢包，再在同一设备上切手机 5G 热点连接同一节点对照；若 5G 很快而宽带很慢，问题多出在本地宽带或路由器。', '/troubleshooting/peak-hour-slow-speed-diagnosis', '晚高峰变慢隔离排查'],
  ['troubleshooting', '没看视频却一天跑掉 20GB 机场流量，通常是什么偷跑的？', '常见元凶包括：误开全局模式导致 Windows 更新、Steam/网盘同步或 iCloud 照片备份走代理，以及误选了高倍率节点。打开客户端“连接”日志即可定位具体进程。', '/troubleshooting/abnormal-traffic-consumption-audit', '流量异常暴增排查'],
  ['troubleshooting', '浏览器能正常访问 GitHub，为什么终端 git clone 一直超时？', '终端命令行默认不读取 Windows/macOS 图形化系统代理。需在终端设置 HTTP_PROXY/HTTPS_PROXY 环境变量，或直接开启客户端 TUN 模式。', '/troubleshooting/terminal-git-npm-python-proxy-fix', '终端与Git代理修复'],
  ['troubleshooting', 'PowerShell 设置代理环境变量后怎么临时取消？', '在当前会话执行 Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY（或设为 $null）即可立即恢复直连，不影响系统全局配置。', '/troubleshooting/terminal-git-npm-python-proxy-fix', '终端代理环境变量'],
  ['troubleshooting', '开启 TUN 模式后无法访问公司内网或本地路由器后台怎么办？', '因为内网网段或私有域名被 Fake-IP 接管。在客户端 Fake-IP 过滤列表与绕过网段中加入 192.168.0.0/16、10.0.0.0/8 及公司内网域名即可。', '/technology/tun-mode-vs-system-proxy', 'TUN内网排除'],
  ['troubleshooting', '切换节点后网页依然显示上一个国家的地区怎么回事？', '浏览器会复用已建立的 HTTP/2 与 QUIC 长连接，且保留了旧 Cookie。在客户端点击“断开所有活跃连接”并强制刷新页面即可生效。', '/troubleshooting/connected-but-no-internet-fix', '活跃连接清理'],
  ['troubleshooting', '国内网站打开变慢或京东淘宝加载不全怎么修？', '检查当前是否误选了 Global（全局）模式，切换回 Rule（规则）模式并核查 DNS 配置，确保国内域名走本地运营商 DNS 直连解析。', '/technology/dns-leak-fake-ip-and-redir-host', '国内网站变慢排查'],
  ['troubleshooting', '手机锁屏几分钟后代理就自动断开怎么办？', 'Android 端常因系统省电策略杀后台所致，需在系统电池设置中将客户端设为“无限制”并锁定后台；iOS 端则建议检查是否开启了按需连接。', '/clients/v2rayn-and-v2rayng-setup-guide', '移动端保活设置'],
  ['troubleshooting', '为什么同一节点在浏览器下载很慢，多线程下载却很快？', '高延迟跨境链路上，单条 TCP 连接受窗口大小与轻微丢包限制吞吐，多线程并发可叠加带宽；但这并不代表单线程视频或网页体验同样快。', '/troubleshooting/peak-hour-slow-speed-diagnosis', '单线程与多线程差异'],
  ['troubleshooting', '节点全部显示 timeout 超时，是不是机场跑路了？', '不一定。先按顺序排查：本地系统时间是否准确、订阅是否过期或流量耗尽、是否需要更新订阅获取新节点域名，最后再查看官方群组公告。', '/troubleshooting/subscription-update-failed-403-timeout', '全节点超时排查'],
  ['troubleshooting', 'npm install 或 pip install 开启代理后报 TLS 证书错误怎么处理？', '先确认代理端口协议是 HTTP 还是 SOCKS5（不要混填），再检查是否开启了抓包代理的 MITM 证书，必要时切回 TUN 模式避免应用层代理配置冲突。', '/troubleshooting/terminal-git-npm-python-proxy-fix', 'npm与pip代理排障'],

  // 8. 编辑与安全规范 (15条)
  ['policy', '本站的品牌与套餐信息来自哪里？会虚构参数吗？', '全部 8 家品牌、28 档套餐与 2 条优惠码均源自站长核验的原始资料（11.txt）。原资料未列明的流量、周期、倍率或退款细则统一保留空缺说明，绝不虚构补齐。', '/data-sources/', '资料来源说明'],
  ['policy', '本站是否包含商业推广链接？会如何标注？', '包含。本站指向机场官网的商业推广入口统一使用 target="_blank" 与 rel="sponsored nofollow noopener noreferrer" 标注，并在显著位置披露推广关系。', '/disclosure/', '推广关系披露'],
  ['policy', '点击本站的机场链接会增加我的购买价格吗？', '不会。通过推广链接注册不会提高任何套餐价格，且优惠码（如乌龟加速 8.8 折、边界云 BJAPP 95 折）仍可按官网规则正常使用。', '/disclosure/', '推广关系披露'],
  ['policy', '本站为什么不展示“99.9% 在线率”或“五星评分”？', '因为缺乏长期全网分布式监控数据支撑的在线率与星级评分属于误导性虚构信息。本站坚持只展示可核验的价格、条款与客观架构信息。', '/editorial-policy/', '编辑政策'],
  ['policy', '发现某家机场价格变动或优惠码失效该如何反馈？', '你可以通过本站“信息纠错”页面查看核验口径与纠错提交流程，编辑部复核确认后会同步更新统一数据库并在价格年鉴留存变更记录。', '/corrections/', '信息纠错'],
  ['policy', '本站的更新日期会在每次重新编译时自动改写成今天吗？', '不会。每篇文章、品牌页与 Sitemap 的 lastmod 均绑定真实内容核验或实质修订日期，绝不伪造全站刷新日期。', '/changelog/', '更新日志'],
  ['policy', '为什么故障排查类文章正文里不穿插商业推广按钮？', '按本站编辑规范，故障排查文档的首要目标是帮助读者快速恢复网络，不在排障步骤中强行插入无关商业推广，保持技术阅读纯粹性。', '/editorial-policy/', '编辑政策'],
  ['policy', '本站支持哪些搜索引擎的站点地图与站内检索？', '生产环境完整输出规范 XML Sitemap、RSS 订阅源、Open Graph、JSON-LD 结构化数据及基于 Pagefind 的离线中文全文检索。', '/sitemap/', 'HTML网站地图'],
  ['policy', '本站会收集访客的代理订阅链接或个人账号密码吗？', '绝不会。本站为纯静态内容与前端工具站点，所有筛选、比较与费用计算均在浏览器本地完成，不上传、不存储任何私人订阅或账号信息。', '/privacy/', '隐私政策'],
  ['policy', '为什么本站的品牌页会明确列出“局限与买前核对项”？', '任何订阅服务都有适用边界与资料缺口。把限制、不可退款条款和待官网确认项写在前面，能帮助读者降低决策失误率。', '/editorial-policy/', '编辑政策'],
  ['policy', '客户端与 AI 工具页面里的图标来自哪里？', '全部客户端与 AI 工具识别图标均采用自制本地化 SVG 徽章，存储于站点静态资源目录，不热链第三方服务器，加载快速且无外链失效风险。', '/data-sources/', '资料来源与Logo台账'],
  ['policy', '本站的交互对比器与筛选器会暗中修改编辑推荐顺序吗？', '不会。主页与排行榜的编辑推荐顺序保持稳定；筛选器与最多 4 品牌比较器完全由用户主动触发，不进行黑盒个性化重排。', '/compare/', '品牌横向比较器'],
  ['policy', '为什么部分旧文章或 2026 年底基线页面会被永久保留？', '保留真实历史价格基线能够形成跨年度对照档案，帮助读者看清行业价格演变趋势，避免每年粗暴改年份造成的历史失真。', '/yearbook/', '年度价格年鉴'],
  ['policy', '如何高效使用本站的站内中文搜索找到答案？', '点击顶部搜索入口，输入品牌名（如“云镜”“乌龟加速”）、客户端名（如“Clash Verge Rev”）或报错关键词（如“403”“送中”），Pagefind 会即时返回精准正文片段。', '/faq/', '高频FAQ中心'],
  ['policy', '本站内容构成法律或投资建议吗？', '不构成。本站仅整理公开技术知识与核验套餐参数供学习与网络选型参考，使用者应自觉遵守所在地法律法规与服务商使用条款。', '/terms/', '使用条款']
];

const CAT_LABEL_MAP: Record<FaqCategory, string> = Object.fromEntries(
  FAQ_CATEGORIES.map((c) => [c.id, c.label])
) as Record<FaqCategory, string>;

export const FAQS: FaqItem[] = RAW_FAQS.map(
  ([category, question, answer, relatedUrl, relatedLabel], idx) => ({
    id: `faq-${String(idx + 1).padStart(3, '0')}`,
    category,
    categoryLabel: CAT_LABEL_MAP[category],
    question,
    answer,
    relatedUrl,
    relatedLabel
  })
);
