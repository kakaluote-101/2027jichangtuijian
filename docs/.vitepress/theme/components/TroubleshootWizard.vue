<script setup lang="ts">
import { ref, computed } from 'vue';

interface SymptomCase {
  id: string;
  title: string;
  summary: string;
  checks: string[];
  guideHref: string;
  guideLabel: string;
}

const SYMPTOMS: SymptomCase[] = [
  {
    id: 'sub-fail',
    title: '订阅更新失败（403 / 404 / 超时 / SSL 报错）',
    summary: '客户端无法拉取最新节点列表，常由系统时间偏差、订阅重置、UA 被盾或本地网络劫持引起。',
    checks: [
      '核对电脑或手机系统时间是否与标准北京时间一致（误差超过 2 分钟即可触发 TLS 失败）。',
      '暂时关闭当前代理（避免代理死循环），先用手机 4G/5G 热点测试能否更新。',
      '登录机场官网确认订阅是否过期或已被重置，重新复制最新订阅地址。',
      '若是 403 报错，检查客户端 User-Agent 与订阅格式（Clash/Mihomo 与 V2Ray/Base64 不可混填）。'
    ],
    guideHref: '/troubleshooting/subscription-update-failed-403-timeout',
    guideLabel: '阅读订阅更新失败完整排障手册'
  },
  {
    id: 'no-net',
    title: '连上节点但网页全部打不开 / 关掉软件后断网',
    summary: '多由系统代理残留、多代理扩展端口冲突或 DNS 缓存异常引起，并非节点失效。',
    checks: [
      '关闭浏览器内 SwitchyOmega 等代理扩展，确认未同时运行两个代理客户端。',
      '打开系统“网络和 Internet → 代理”，关闭残留的手动代理服务器并重新开启客户端。',
      '在客户端点击“断开所有活跃连接”，切换回 Rule（规则）模式并刷新页面。',
      '若使用 TUN 模式，检查系统服务（Service Mode）是否正常运行及内网段是否已排除。'
    ],
    guideHref: '/troubleshooting/connected-but-no-internet-fix',
    guideLabel: '阅读连上打不开网页修复步骤'
  },
  {
    id: 'peak-slow',
    title: '晚高峰突然变慢、卡顿或视频降画质',
    summary: '需先用对照法隔离本地路由器 Wi-Fi、家庭宽带出口、单一节点过载与目标站限速。',
    checks: [
      '先测直连国内测速与路由器网关丢包，排除本地 Wi-Fi 信道干扰。',
      '同一设备切至手机 5G 热点连接相同节点对照，确认是否为宽带运营商晚高峰波动。',
      '在客户端切换到不同入口地区节点（如香港切日本/新加坡），观察丢包是否改善。',
      '如开启了多线程下载或后台云盘同步，先暂停大流量进程再观察实时延迟。'
    ],
    guideHref: '/troubleshooting/peak-hour-slow-speed-diagnosis',
    guideLabel: '阅读晚高峰卡顿隔离定位指南'
  },
  {
    id: 'traffic-spike',
    title: '没看视频却异常消耗大量流量',
    summary: '90% 以上来自误开全局模式导致系统更新/网盘备份走代理，或误选高倍率节点。',
    checks: [
      '立刻确认当前为 Rule（规则）模式而非 Global（全局）模式。',
      '打开客户端“连接（Connections）”面板，按下载量排序定位具体偷跑进程（如 OneDrive、iCloud、Steam）。',
      '核对当前所选节点名称是否带 2x / 3x / 5x 倍率标识。',
      '在机场官网核查是否发生订阅链接泄露，必要时立即重置订阅。'
    ],
    guideHref: '/troubleshooting/abnormal-traffic-consumption-audit',
    guideLabel: '阅读流量异常暴增审计手册'
  },
  {
    id: 'cli-proxy',
    title: '浏览器正常但终端 Git / npm / Python / Docker 超时',
    summary: '命令行进程默认不读取操作系统图形化 HTTP 系统代理设置。',
    checks: [
      '方案一（最省心）：在 Clash Verge Rev 等客户端开启 TUN 虚拟网卡模式，统一在三层接管终端流量。',
      '方案二（按需配置）：在终端设置 HTTP_PROXY 与 HTTPS_PROXY 环境变量指向本地混合端口（如 127.0.0.1:7897）。',
      '检查端口协议（HTTP vs SOCKS5）是否匹配，避免混填引发 TLS 握手报错。'
    ],
    guideHref: '/troubleshooting/terminal-git-npm-python-proxy-fix',
    guideLabel: '阅读开发环境代理排障指南'
  }
];

const activeId = ref(SYMPTOMS[0].id);
const activeCase = computed(() => SYMPTOMS.find((s) => s.id === activeId.value) || SYMPTOMS[0]);
</script>

<template>
  <div class="ruby-card ruby-wizard">
    <div class="ruby-wizard-tabs" role="tablist" aria-label="故障现象分类">
      <button
        v-for="s in SYMPTOMS"
        :key="s.id"
        type="button"
        role="tab"
        :aria-selected="activeId === s.id"
        class="ruby-wizard-tab"
        :class="{ active: activeId === s.id }"
        @click="activeId = s.id"
      >
        {{ s.title }}
      </button>
    </div>

    <div class="ruby-wizard-body" role="tabpanel">
      <h3 style="margin: 0 0 8px">{{ activeCase.title }}</h3>
      <p style="color: var(--text-secondary); margin: 0 0 14px">{{ activeCase.summary }}</p>
      <ol class="ruby-wizard-steps">
        <li v-for="(step, i) in activeCase.checks" :key="i">{{ step }}</li>
      </ol>
      <a :href="activeCase.guideHref" class="ruby-btn ruby-btn-primary ruby-btn-sm">
        {{ activeCase.guideLabel }} →
      </a>
    </div>
  </div>
</template>

<style scoped>
.ruby-wizard-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: 18px;
}
.ruby-wizard-tab {
  padding: 8px 13px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  color: var(--text-secondary);
  font-size: 0.85rem;
  cursor: pointer;
  text-align: left;
}
.ruby-wizard-tab.active {
  background: var(--ruby-gem);
  color: #faf9f6;
  border-color: var(--champagne-gold);
}
.ruby-wizard-steps {
  margin: 0 0 18px;
  padding-left: 20px;
}
.ruby-wizard-steps li {
  margin-bottom: 8px;
}
</style>
