<template>
  <footer class="ruby-footer" data-pagefind-ignore>
    <div class="ruby-container">
      <div class="ruby-footer-grid">
        <!-- 左栏：品牌识别与定位 -->
        <div>
          <a href="/" class="ruby-footer-brand">
            <img src="/logo-dark.svg" alt="2027机场推荐" width="38" height="38" />
            <div>
              <div class="ruby-footer-name">2027机场推荐</div>
              <div class="ruby-footer-edition">2026年度回顾 · 2027选购前瞻</div>
            </div>
          </a>
          <p class="ruby-footer-about">
            独立整理 2026 年底至 2027 年度机场套餐价格基线、线路架构、客户端教程与故障排查指南。所有品牌参数与优惠活动均基于统一数据源维护，明确标注推广关系与适用边界。
          </p>
        </div>

        <!-- 中栏：核心栏目与专题 -->
        <div>
          <h2 class="ruby-footer-heading">核心栏目与工具</h2>
          <ul class="ruby-footer-links">
            <li><a href="/ranking/">机场排行榜</a></li>
            <li><a href="/brands/">8家品牌档案</a></li>
            <li><a href="/plans/">套餐价格对照</a></li>
            <li><a href="/yearbook/">年度价格年鉴</a></li>
            <li><a href="/compare/">品牌横向对比</a></li>
            <li><a href="/coupons/">优惠活动中心</a></li>
            <li><a href="/2026/">2026年度回顾</a></li>
            <li><a href="/clients/">主流客户端展柜</a></li>
            <li><a href="/ai/">AI与流媒体中心</a></li>
            <li><a href="/technology/">网络技术专栏</a></li>
            <li><a href="/troubleshooting/">故障排查中心</a></li>
            <li><a href="/tools/">费用计算工具</a></li>
            <li><a href="/guides/">选购指南文章</a></li>
            <li><a href="/faq/">120条高频FAQ</a></li>
          </ul>
        </div>

        <!-- 右栏：编辑政策与站点索引 -->
        <div>
          <h2 class="ruby-footer-heading">编辑规范与站点索引</h2>
          <ul class="ruby-footer-links">
            <li><a href="/about/">关于本站</a></li>
            <li><a href="/editorial-policy/">编辑政策</a></li>
            <li><a href="/data-sources/">资料来源台账</a></li>
            <li><a href="/disclosure/">推广关系披露</a></li>
            <li><a href="/corrections/">信息纠错</a></li>
            <li><a href="/changelog/">更新日志</a></li>
            <li><a href="/privacy/">隐私政策</a></li>
            <li><a href="/terms/">使用条款</a></li>
            <li><a href="/sitemap/">HTML网站地图</a></li>
            <li><a href="/fanqiang/">翻墙机场推荐</a></li>
            <li><a href="/tizi/">梯子推荐指南</a></li>
            <li><a href="/clash/">Clash机场推荐</a></li>
          </ul>
        </div>
      </div>

      <div class="ruby-footer-bottom">
        <div>© 2026–2027 2027机场推荐（2027jichangtuijian.com）· 独立整理与技术知识门户</div>
        <div class="ruby-footer-feeds">
          <a href="/sitemap/">网站地图</a>
          <span>·</span>
          <a href="/sitemap.xml">XML Sitemap</a>
          <span>·</span>
          <a href="/rss.xml">RSS 订阅</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ruby-footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: #faf9f6;
  margin-bottom: 14px;
}
.ruby-footer-name {
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 700;
  color: #faf9f6;
}
.ruby-footer-edition {
  font-size: 0.76rem;
  color: #d7b980;
  letter-spacing: 0.08em;
}
.ruby-footer-about {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.75;
  color: #c9b8bf;
  max-width: 380px;
}
.ruby-footer-feeds {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
