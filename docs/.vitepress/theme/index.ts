import type { Theme } from 'vitepress';
import Layout from './Layout.vue';
import AffiliateLink from './components/AffiliateLink.vue';
import CouponCopyCard from './components/CouponCopyCard.vue';
import PlanFilterTool from './components/PlanFilterTool.vue';
import BrandCompareTool from './components/BrandCompareTool.vue';
import CostCalculatorTool from './components/CostCalculatorTool.vue';
import TroubleshootWizard from './components/TroubleshootWizard.vue';
import FaqExplorer from './components/FaqExplorer.vue';
import BrandProfileCard from './components/BrandProfileCard.vue';
import YearbookCharts from './components/YearbookCharts.vue';
import RankingHub from './components/RankingHub.vue';
import './styles/ruby-era.css';

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('AffiliateLink', AffiliateLink);
    app.component('CouponCopyCard', CouponCopyCard);
    app.component('PlanFilterTool', PlanFilterTool);
    app.component('BrandCompareTool', BrandCompareTool);
    app.component('CostCalculatorTool', CostCalculatorTool);
    app.component('TroubleshootWizard', TroubleshootWizard);
    app.component('FaqExplorer', FaqExplorer);
    app.component('BrandProfileCard', BrandProfileCard);
    app.component('YearbookCharts', YearbookCharts);
    app.component('RankingHub', RankingHub);
  }
} satisfies Theme;
