import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const IMAGES_DIR = path.join(process.cwd(), 'docs', 'public', 'images');
fs.mkdirSync(IMAGES_DIR, { recursive: true });

const DESKTOP_SRC =
  'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\ea87701c-29f9-437f-bd3b-e2224f45b2ea\\2027_ruby_gold_sculpture_1797780109134.jpg';
const MOBILE_SRC =
  'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\ea87701c-29f9-437f-bd3b-e2224f45b2ea\\hero_2027_ruby_gold_crystal_1797780114433.jpg';

/**
 * Flood-fill exterior pitch-black background (#000000) to pure alpha=0,
 * leaving all dark internal ruby facets completely untouched and opaque.
 * Soft anti-aliased fringe is applied along the 1px boundary for razor-clean edges.
 */
async function extractTransparentSculpture(srcPath: string, width: number, height: number, outBase: string) {
  const { data, info } = await sharp(srcPath)
    .resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const total = w * h;
  const isBg = new Uint8Array(total);
  const visited = new Uint8Array(total);

  const isNearBlack = (idx: number, thresh: number) => {
    const p = idx * 4;
    return data[p] <= thresh && data[p + 1] <= thresh && data[p + 2] <= thresh;
  };

  // BFS from all 4 outer edges to mark connected exterior background pixels
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueue = (idx: number) => {
    if (!visited[idx] && isNearBlack(idx, 18)) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x);
    enqueue((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    enqueue(y * w);
    enqueue(y * w + (w - 1));
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    if (cx > 0) enqueue(cur - 1);
    if (cx < w - 1) enqueue(cur + 1);
    if (cy > 0) enqueue(cur - w);
    if (cy < h - 1) enqueue(cur + w);
  }

  // Also clear the interior hole of the digit "0" (connected black region inside the O)
  // Find any pure-black pixel (< 8) near the horizontal center of "0" (around 38-45% width, 45-55% height)
  const seedX = Math.round(w * 0.415);
  const seedY = Math.round(h * 0.5);
  for (let dy = -25; dy <= 25; dy++) {
    for (let dx = -25; dx <= 25; dx++) {
      const idx = (seedY + dy) * w + (seedX + dx);
      if (idx >= 0 && idx < total && !visited[idx] && isNearBlack(idx, 12)) {
        enqueue(idx);
      }
    }
  }
  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    if (cx > 0) enqueue(cur - 1);
    if (cx < w - 1) enqueue(cur + 1);
    if (cy > 0) enqueue(cur - w);
    if (cy < h - 1) enqueue(cur + w);
  }

  // Apply alpha=0 to all background pixels + smooth 1px feather on immediate neighbors
  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;
      if (isBg[idx - 1] || isBg[idx + 1] || isBg[idx - w] || isBg[idx + w]) {
        const p = idx * 4;
        const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
        if (maxC < 38) {
          data[p + 3] = Math.round((maxC / 38) * 210);
        }
      }
    }
  }

  const trimmed = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .extend({ top: 18, bottom: 28, left: 18, right: 18, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const meta = await sharp(trimmed).metadata();
  await sharp(trimmed).avif({ quality: 72 }).toFile(path.join(IMAGES_DIR, `${outBase}.avif`));
  await sharp(trimmed).webp({ quality: 84, alphaQuality: 92 }).toFile(path.join(IMAGES_DIR, `${outBase}.webp`));
  console.log(`Extracted TRUE transparent ${outBase}: ${meta.width}x${meta.height}`);
}

await extractTransparentSculpture(DESKTOP_SRC, 1080, 810, 'hero-2027-desktop');
await extractTransparentSculpture(MOBILE_SRC, 980, 551, 'hero-2027-mobile');
