import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'docs', 'public');
const IMAGES_DIR = path.join(PUBLIC, 'images');
const BRAND_LOGO_DIR = path.join(PUBLIC, 'logos', 'brands');
const CLIENT_LOGO_DIR = path.join(PUBLIC, 'logos', 'clients');
fs.mkdirSync(IMAGES_DIR, { recursive: true });
fs.mkdirSync(BRAND_LOGO_DIR, { recursive: true });

// 1. Optimize downloaded client PNGs to crisp 96x96 PNG (cuts 185KB flclash to ~6KB)
for (const file of fs.readdirSync(CLIENT_LOGO_DIR)) {
  if (!file.endsWith('.png')) continue;
  const full = path.join(CLIENT_LOGO_DIR, file);
  const rawBuf = fs.readFileSync(full);
  const buf = await sharp(rawBuf)
    .resize(96, 96, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  fs.writeFileSync(full, buf);
}
console.log('Optimized all downloaded client PNG icons to 96x96.');

// 2. Seamless radial-feathered Hero 2027 renders (zero rectangular border!)
const DESKTOP_SRC =
  'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\ea87701c-29f9-437f-bd3b-e2224f45b2ea\\hero_2027_desktop_1797762669951.jpg';
const MOBILE_SRC =
  'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\ea87701c-29f9-437f-bd3b-e2224f45b2ea\\hero_2027_mobile_1797762669505.jpg';

function makeEllipseMaskSvg(w: number, h: number): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs>
        <radialGradient id="m" cx="50%" cy="50%" r="50%">
          <stop offset="56%" stop-color="white" stop-opacity="1"/>
          <stop offset="82%" stop-color="white" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="white" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#m)"/>
    </svg>`
  );
}

if (fs.existsSync(DESKTOP_SRC)) {
  const dw = 960;
  const dh = 720;
  const base = await sharp(DESKTOP_SRC)
    .resize(dw, dh, { fit: 'cover' })
    .ensureAlpha()
    .composite([{ input: makeEllipseMaskSvg(dw, dh), blend: 'dest-in' }])
    .toBuffer();
  await sharp(base).avif({ quality: 72 }).toFile(path.join(IMAGES_DIR, 'hero-2027-desktop.avif'));
  await sharp(base).webp({ quality: 82 }).toFile(path.join(IMAGES_DIR, 'hero-2027-desktop.webp'));
  console.log('Generated seamless alpha-feathered desktop 2027 AVIF/WebP.');
}

if (fs.existsSync(MOBILE_SRC)) {
  const mw = 640;
  const mh = 360;
  const baseM = await sharp(MOBILE_SRC)
    .resize(mw, mh, { fit: 'cover' })
    .ensureAlpha()
    .composite([{ input: makeEllipseMaskSvg(mw, mh), blend: 'dest-in' }])
    .toBuffer();
  await sharp(baseM).avif({ quality: 70 }).toFile(path.join(IMAGES_DIR, 'hero-2027-mobile.avif'));
  await sharp(baseM).webp({ quality: 80 }).toFile(path.join(IMAGES_DIR, 'hero-2027-mobile.webp'));
  console.log('Generated seamless alpha-feathered mobile 2027 AVIF/WebP.');
}

// 3. 8 Bespoke Artistic Brand Identification SVGs (distinct motifs, NOT identical letter squares)
const BRAND_SVGS: Record<string, string> = {
  // 01 乌龟加速: Hexagonal armor shell + tri-route golden lines
  wugui: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="乌龟加速识别图形">
  <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#480E21" stroke="#D7B980" stroke-width="2.2"/>
  <polygon points="32,14 46,22 46,42 32,50 18,42 18,22" fill="#851D39" stroke="#F0D7A2" stroke-width="1.4"/>
  <path d="M32 14V50M18 22L46 42M46 22L18 42" stroke="#D7B980" stroke-width="1.3" stroke-opacity="0.85"/>
  <circle cx="32" cy="32" r="5" fill="#F0D7A2"/>
</svg>`,

  // 02 云镜: Layered silk cloud + faceted ruby prism + champagne gold refracted light rays
  yunjing: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="云镜识别图形">
  <circle cx="32" cy="32" r="29" fill="#3B0B1B" stroke="#D7B980" stroke-width="1.8"/>
  <path d="M14 43C11 43 9 40.8 9 38.2C9 35.8 10.8 33.9 13.1 33.6C14 29.8 17.5 27 21.6 27C23.5 27 25.3 27.6 26.8 28.7" stroke="#FAF9F6" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
  <polygon points="33,12 49,40 17,40" fill="#851D39" stroke="#F0D7A2" stroke-width="2" stroke-linejoin="round"/>
  <polygon points="33,12 41,40 33,40" fill="#B33955" opacity="0.7"/>
  <path d="M12 31L26 27M41 25L55 19M43 31L56 30M45 37L54 41" stroke="#D7B980" stroke-width="1.6" stroke-linecap="round"/>
</svg>`,

  // 03 边界云: Dual meridian horizon + crystal cloud arc
  bianjie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="边界云识别图形">
  <rect x="6" y="6" width="52" height="52" rx="26" fill="#21131B" stroke="#D7B980" stroke-width="1.8"/>
  <path d="M12 34H52" stroke="#D7B980" stroke-width="1.8"/>
  <path d="M18 34C18 24.6 24.3 18 32 18C39.7 18 46 24.6 46 34" fill="#851D39" stroke="#F0D7A2" stroke-width="1.6"/>
  <path d="M22 42H42M26 48H38" stroke="#DADDE2" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
</svg>`,

  // 04 鲲鹏加速: Sweeping wing arc + compass spear
  kunpeng: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="鲲鹏加速识别图形">
  <path d="M10 46C14 26 28 14 54 12C45 24 41 34 38 48C32 41 22 41 10 46Z" fill="#68162F" stroke="#D7B980" stroke-width="2" stroke-linejoin="round"/>
  <path d="M18 40C25 30 35 22 48 16" stroke="#F0D7A2" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="48" cy="16" r="3" fill="#FAF9F6"/>
</svg>`,

  // 05 云图: Topographic diamond matrix (1x multiplier gem)
  yuntu: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="云图识别图形">
  <polygon points="32,6 58,32 32,58 6,32" fill="#2A0F1B" stroke="#D7B980" stroke-width="2"/>
  <polygon points="32,16 48,32 32,48 16,32" fill="#851D39" stroke="#F0D7A2" stroke-width="1.5"/>
  <circle cx="32" cy="32" r="4.5" fill="#FAF9F6"/>
</svg>`,

  // 06 灯塔: Lighthouse tower + triple IEPL golden beams
  dengta: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="灯塔识别图形">
  <rect x="6" y="6" width="52" height="52" rx="14" fill="#1F1219" stroke="#D7B980" stroke-width="1.8"/>
  <path d="M26 50L29 24H35L38 50H26Z" fill="#851D39" stroke="#F0D7A2" stroke-width="1.6"/>
  <circle cx="32" cy="19" r="4" fill="#F0D7A2"/>
  <path d="M38 19L54 13M38 19H55M38 19L54 25M26 19L10 13M26 19H9M26 19L10 25" stroke="#D7B980" stroke-width="1.4" stroke-linecap="round"/>
</svg>`,

  // 07 瞬云: Anycast kinetic pulse rings + lightning ribbon
  shunyun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="瞬云识别图形">
  <circle cx="32" cy="32" r="26" fill="#2E0C1A" stroke="#D7B980" stroke-width="1.8" stroke-dasharray="6 4"/>
  <path d="M36 12L20 34H32L28 52L44 30H32L36 12Z" fill="#D7B980" stroke="#FAF9F6" stroke-width="1.3" stroke-linejoin="round"/>
</svg>`,

  // 08 宝云: Faceted shield-gem vault
  baoyun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="宝云识别图形">
  <path d="M16 14H48L56 26L32 54L8 26L16 14Z" fill="#531328" stroke="#D7B980" stroke-width="2" stroke-linejoin="round"/>
  <path d="M8 26H56M22 14L19 26L32 54L45 26L42 14" stroke="#F0D7A2" stroke-width="1.3" stroke-opacity="0.8"/>
</svg>`
};

for (const [id, svg] of Object.entries(BRAND_SVGS)) {
  fs.writeFileSync(path.join(BRAND_LOGO_DIR, `${id}.svg`), svg, 'utf-8');
}
console.log('Generated 8 distinct bespoke brand crests in docs/public/logos/brands/.');
