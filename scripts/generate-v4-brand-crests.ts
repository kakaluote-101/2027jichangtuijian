import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BRAND_DIR = path.join(ROOT, 'docs', 'public', 'logos', 'brands');
fs.mkdirSync(BRAND_DIR, { recursive: true });

// 8 Bespoke Brand Crests matching V4.0 exact brand color & motif spec
const BRAND_SVGS: Record<string, string> = {
  // 01 乌龟加速：翡翠绿与金色龟甲
  wugui: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="乌龟加速翡翠金甲标识">
  <defs>
    <linearGradient id="wg1" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0D6E52"/>
      <stop offset="100%" stop-color="#063B2C"/>
    </linearGradient>
    <linearGradient id="wgGold" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F8E8C9"/>
      <stop offset="55%" stop-color="#E8C88F"/>
      <stop offset="100%" stop-color="#B08946"/>
    </linearGradient>
  </defs>
  <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="url(#wg1)" stroke="url(#wgGold)" stroke-width="2.2"/>
  <polygon points="32,14 46,22 46,42 32,50 18,42 18,22" fill="#128A68" stroke="url(#wgGold)" stroke-width="1.5"/>
  <path d="M32 14V50M18 22L46 42M46 22L18 42" stroke="#F8E8C9" stroke-width="1.3" stroke-opacity="0.85"/>
  <circle cx="32" cy="32" r="5" fill="url(#wgGold)"/>
</svg>`,

  // 02 云镜：冰蓝色云层水晶
  yunjing: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="云镜冰蓝云层水晶标识">
  <defs>
    <linearGradient id="yjBg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F3557"/>
      <stop offset="100%" stop-color="#081C30"/>
    </linearGradient>
    <linearGradient id="yjIce" x1="18" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#BAE6FD"/>
      <stop offset="55%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
  </defs>
  <circle cx="32" cy="32" r="29" fill="url(#yjBg)" stroke="#7DD3FC" stroke-width="2"/>
  <path d="M13 44C10.5 44 8.5 42 8.5 39.5C8.5 37.2 10.2 35.3 12.5 35C13.5 31.2 17 28.5 21 28.5" stroke="#E0F2FE" stroke-width="2" stroke-linecap="round"/>
  <polygon points="33,12 49,40 17,40" fill="url(#yjIce)" fill-opacity="0.82" stroke="#E0F2FE" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M14 31L26 27M42 24L55 18M44 31L56 30" stroke="#E8C88F" stroke-width="1.5" stroke-linecap="round"/>
</svg>`,

  // 03 边界云：蓝紫地平线
  bianjie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="边界云蓝紫地平线标识">
  <defs>
    <linearGradient id="bjBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#312E81"/>
      <stop offset="100%" stop-color="#581C87"/>
    </linearGradient>
  </defs>
  <rect x="5" y="5" width="54" height="54" rx="27" fill="url(#bjBg)" stroke="#C4B5FD" stroke-width="2"/>
  <path d="M11 35H53" stroke="#E8C88F" stroke-width="1.8"/>
  <path d="M18 35C18 25.5 24.3 19 32 19C39.7 19 46 25.5 46 35" fill="#6366F1" fill-opacity="0.7" stroke="#E0E7FF" stroke-width="1.6"/>
  <path d="M21 43H43M26 49H38" stroke="#DDD6FE" stroke-width="1.6" stroke-linecap="round"/>
</svg>`,

  // 04 鲲鹏加速：深蓝与金色羽翼
  kunpeng: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="鲲鹏加速深蓝金翼标识">
  <rect x="4" y="4" width="56" height="56" rx="16" fill="#0F2347" stroke="#E8C88F" stroke-width="2"/>
  <path d="M11 45C15 27 28 16 53 14C45 25 41 34 38 47C32 41 23 41 11 45Z" fill="#1D4ED8" stroke="#F8E8C9" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M19 40C26 31 35 23 47 18" stroke="#E8C88F" stroke-width="1.8" stroke-linecap="round"/>
</svg>`,

  // 05 云图：青蓝抽象地图
  yuntu: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="云图青蓝地图标识">
  <polygon points="32,5 59,32 32,59 5,32" fill="#0E3A47" stroke="#67E8F9" stroke-width="2"/>
  <polygon points="32,16 48,32 32,48 16,32" fill="#0891B2" stroke="#CFFAFE" stroke-width="1.5"/>
  <circle cx="32" cy="32" r="4.5" fill="#F8E8C9"/>
</svg>`,

  // 06 灯塔：深海灯塔光束
  dengta: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="灯塔深海光束标识">
  <rect x="5" y="5" width="54" height="54" rx="15" fill="#082032" stroke="#38BDF8" stroke-width="2"/>
  <path d="M26 50L29 24H35L38 50H26Z" fill="#0284C7" stroke="#E0F2FE" stroke-width="1.5"/>
  <circle cx="32" cy="19" r="4" fill="#F8E8C9"/>
  <path d="M38 19L55 12M38 19H56M38 19L55 26M26 19L9 12M26 19H8M26 19L9 26" stroke="#E8C88F" stroke-width="1.4" stroke-linecap="round"/>
</svg>`,

  // 07 瞬云：紫色速度轨迹
  shunyun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="瞬云紫色轨迹标识">
  <circle cx="32" cy="32" r="27" fill="#2E1065" stroke="#C084FC" stroke-width="2" stroke-dasharray="7 4"/>
  <path d="M36 12L20 34H32L28 52L44 30H32L36 12Z" fill="#A855F7" stroke="#FAF5FF" stroke-width="1.5" stroke-linejoin="round"/>
</svg>`,

  // 08 宝云：翡翠色宝石
  baoyun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="宝云翡翠宝石标识">
  <path d="M16 14H48L56 26L32 54L8 26L16 14Z" fill="#065F46" stroke="#6EE7B7" stroke-width="2" stroke-linejoin="round"/>
  <path d="M8 26H56M22 14L19 26L32 54L45 26L42 14" stroke="#A7F3D0" stroke-width="1.3"/>
</svg>`
};

for (const [id, svg] of Object.entries(BRAND_SVGS)) {
  fs.writeFileSync(path.join(BRAND_DIR, `${id}.svg`), svg, 'utf-8');
}
console.log('Generated 8 V4.0 brand-specific color-coded crests.');
