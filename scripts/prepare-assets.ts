import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'docs', 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');
const CLIENT_LOGO_DIR = path.join(PUBLIC_DIR, 'logos', 'clients');
const AI_LOGO_DIR = path.join(PUBLIC_DIR, 'logos', 'ai');

fs.mkdirSync(IMAGES_DIR, { recursive: true });
fs.mkdirSync(CLIENT_LOGO_DIR, { recursive: true });
fs.mkdirSync(AI_LOGO_DIR, { recursive: true });

// 1. Convert generated 3D ruby-crystal "2027" renders into AVIF + WebP + JPG
const DESKTOP_SRC =
  'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\ea87701c-29f9-437f-bd3b-e2224f45b2ea\\hero_2027_desktop_1797762669951.jpg';
const MOBILE_SRC =
  'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\ea87701c-29f9-437f-bd3b-e2224f45b2ea\\hero_2027_mobile_1797762669505.jpg';

async function processHeroImages() {
  if (fs.existsSync(DESKTOP_SRC)) {
    const img = sharp(DESKTOP_SRC);
    await img.clone().resize(1200, 900, { fit: 'cover' }).avif({ quality: 78 }).toFile(path.join(IMAGES_DIR, 'hero-2027-desktop.avif'));
    await img.clone().resize(1200, 900, { fit: 'cover' }).webp({ quality: 84 }).toFile(path.join(IMAGES_DIR, 'hero-2027-desktop.webp'));
    await img.clone().resize(1200, 900, { fit: 'cover' }).jpeg({ quality: 85, mozjpeg: true }).toFile(path.join(IMAGES_DIR, 'hero-2027-desktop.jpg'));
    // OG share image 1200x630
    await img.clone().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(IMAGES_DIR, 'og-cover.jpg'));
    console.log('Processed desktop 2027 hero AVIF/WebP/JPG + OG cover');
  } else {
    throw new Error(`Missing desktop hero source: ${DESKTOP_SRC}`);
  }

  if (fs.existsSync(MOBILE_SRC)) {
    const img = sharp(MOBILE_SRC);
    await img.clone().resize(960, 540, { fit: 'cover' }).avif({ quality: 78 }).toFile(path.join(IMAGES_DIR, 'hero-2027-mobile.avif'));
    await img.clone().resize(960, 540, { fit: 'cover' }).webp({ quality: 84 }).toFile(path.join(IMAGES_DIR, 'hero-2027-mobile.webp'));
    await img.clone().resize(960, 540, { fit: 'cover' }).jpeg({ quality: 85, mozjpeg: true }).toFile(path.join(IMAGES_DIR, 'hero-2027-mobile.jpg'));
    console.log('Processed mobile 2027 hero AVIF/WebP/JPG');
  } else {
    throw new Error(`Missing mobile hero source: ${MOBILE_SRC}`);
  }
}

// 2. Original Brand Logo: "27" + Annual Bookmark + Faceted Gold/Ruby Lines
const LOGO_LIGHT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" fill="none" role="img" aria-label="2027机场推荐标志">
  <defs>
    <linearGradient id="rubyBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#851D39"/>
      <stop offset="100%" stop-color="#480E21"/>
    </linearGradient>
    <linearGradient id="goldEdge" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F2DEB0"/>
      <stop offset="50%" stop-color="#D7B980"/>
      <stop offset="100%" stop-color="#A8894F"/>
    </linearGradient>
  </defs>
  <path d="M8 4H40V44L24 36.5L8 44V4Z" fill="url(#rubyBg)" stroke="url(#goldEdge)" stroke-width="1.8"/>
  <path d="M12 8H36V38.2L24 32.6L12 38.2V8Z" stroke="url(#goldEdge)" stroke-opacity="0.38" stroke-width="0.9"/>
  <path d="M15.2 17.4C15.2 14.9 17.1 13.4 19.7 13.4C22.2 13.4 23.8 14.8 23.8 17C23.8 19.4 21.8 21.1 18.2 24.1H24V26.4H14.8V24.4C18.9 20.8 21.2 19.1 21.2 17.1C21.2 16 20.5 15.4 19.4 15.4C18.2 15.4 17.5 16.2 17.4 17.5L15.2 17.4Z" fill="#FAF9F6"/>
  <path d="M25.6 13.7H34.2V15.8L29.1 26.4H26.4L31.4 16H25.6V13.7Z" fill="url(#goldEdge)"/>
</svg>`;

const LOGO_DARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" fill="none" role="img" aria-label="2027机场推荐深色标志">
  <defs>
    <linearGradient id="rubyDark" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#9A2343"/>
      <stop offset="100%" stop-color="#3A0B1B"/>
    </linearGradient>
    <linearGradient id="goldBright" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F7E7C0"/>
      <stop offset="50%" stop-color="#D7B980"/>
      <stop offset="100%" stop-color="#B99658"/>
    </linearGradient>
  </defs>
  <path d="M8 4H40V44L24 36.5L8 44V4Z" fill="url(#rubyDark)" stroke="url(#goldBright)" stroke-width="2"/>
  <path d="M15.2 17.4C15.2 14.9 17.1 13.4 19.7 13.4C22.2 13.4 23.8 14.8 23.8 17C23.8 19.4 21.8 21.1 18.2 24.1H24V26.4H14.8V24.4C18.9 20.8 21.2 19.1 21.2 17.1C21.2 16 20.5 15.4 19.4 15.4C18.2 15.4 17.5 16.2 17.4 17.5L15.2 17.4Z" fill="#FAF9F6"/>
  <path d="M25.6 13.7H34.2V15.8L29.1 26.4H26.4L31.4 16H25.6V13.7Z" fill="url(#goldBright)"/>
</svg>`;

fs.writeFileSync(path.join(PUBLIC_DIR, 'logo.svg'), LOGO_LIGHT_SVG, 'utf-8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'logo-dark.svg'), LOGO_DARK_SVG, 'utf-8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), LOGO_LIGHT_SVG, 'utf-8');

// 3. Localized geometric emblem SVGs for 12 Clients & 7 AI Tools
function makeBadgeSvg(monogram: string, accent: string, bg: string, label: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="${label}">
  <rect x="2" y="2" width="60" height="60" rx="14" fill="${bg}" stroke="${accent}" stroke-width="2"/>
  <path d="M12 12L24 12M12 12L12 24M52 52L40 52M52 52L52 40" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5" stroke-linecap="round"/>
  <text x="32" y="39" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" letter-spacing="0.5" fill="#FAF9F6">${monogram}</text>
</svg>`;
}

const CLIENT_BADGES: Array<[string, string, string, string, string]> = [
  ['clash-verge-rev', 'CV', '#D7B980', '#480E21', 'Clash Verge Rev'],
  ['mihomo', 'MH', '#D7B980', '#5E132B', 'Mihomo'],
  ['sing-box', 'SB', '#D7B980', '#1E1B24', 'sing-box'],
  ['v2rayn', 'VN', '#DADDE2', '#351120', 'v2rayN'],
  ['v2rayng', 'NG', '#DADDE2', '#261822', 'v2rayNG'],
  ['shadowrocket', 'SR', '#D7B980', '#6B1730', 'Shadowrocket'],
  ['stash', 'ST', '#D7B980', '#3E1226', 'Stash'],
  ['surge', 'SG', '#D7B980', '#171519', 'Surge'],
  ['openclash', 'OC', '#B33955', '#2B0D18', 'OpenClash'],
  ['flclash', 'FC', '#D7B980', '#511428', 'FlClash'],
  ['clash-party', 'CP', '#D7B980', '#411022', 'Clash Party'],
  ['nekobox', 'NB', '#DADDE2', '#2B1622', 'NekoBox']
];

for (const [id, mono, accent, bg, label] of CLIENT_BADGES) {
  fs.writeFileSync(path.join(CLIENT_LOGO_DIR, `${id}.svg`), makeBadgeSvg(mono, accent, bg, label), 'utf-8');
}

const AI_BADGES: Array<[string, string, string, string, string]> = [
  ['chatgpt', 'GPT', '#D7B980', '#1E1821', 'ChatGPT'],
  ['claude', 'CL', '#D7B980', '#5B1A2D', 'Claude'],
  ['gemini', 'GM', '#DADDE2', '#3A1124', 'Gemini'],
  ['perplexity', 'PX', '#D7B980', '#231A26', 'Perplexity'],
  ['grok', 'GK', '#DADDE2', '#171519', 'Grok'],
  ['copilot', 'CP', '#D7B980', '#480E21', 'Microsoft Copilot'],
  ['deepseek', 'DS', '#DADDE2', '#2E1321', 'DeepSeek']
];

for (const [id, mono, accent, bg, label] of AI_BADGES) {
  fs.writeFileSync(path.join(AI_LOGO_DIR, `${id}.svg`), makeBadgeSvg(mono, accent, bg, label), 'utf-8');
}

await processHeroImages();
console.log('All brand logos, client/AI emblems, and 2027 3D hero assets prepared.');
