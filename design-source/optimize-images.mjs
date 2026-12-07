// Generates optimised AVIF + WebP copies of the Figma exports.
// Originals in design-source/figma-exports are never modified.
// Usage (sharp is not a project dependency):
//   NODE_PATH=<dir with sharp installed> node design-source/optimize-images.mjs
//
// Widths = rendered width of the image layer in Figma at 1440 (1x) and 2x,
// capped at the source width. Derived from get_design_context, not invented.

import { createRequire } from 'node:module';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'design-source/figma-exports');
const OUT = path.join(root, 'assets/images');

// Pre-crops: the exact region each Figma image layer shows (crop % from
// get_design_context converted to source pixels). Widths capped at the crop width.
// [source, output dir, output name, {left, top, width, height}, transform, [widths]]
const CROPS = [
  // Hero side cups (50:371 / 50:372): box 395×532, img 284.97% × 141.05% at -43.97%/-5.65%
  ['shared/cup-yellow-lid.png', 'hero', 'cup-side', { left: 237, top: 41, width: 539, height: 726 }, null, [395, 539]],
  // Hero centre cup (50:376): box 426×592, img 272.82% × 130.95% at -132.86%/-30.95%
  ['shared/cup-yellow-lid.png', 'hero', 'cup-center', { left: 748, top: 242, width: 563, height: 782 }, null, [426, 563]],
  // Splash (hero, footer, testimonials, moment — same crop everywhere): inner box 323×247,
  // img 197.52% × 387.14% at 0/-37.53%, then rotated 90° (mirrored copies use CSS scaleX(-1))
  ['shared/coffee-splash.png', 'shared', 'splash', { left: 0, top: 149, width: 518, height: 396 }, 'rotate90', [247, 396]],
  // Hero splash: the same crop, with the side that Figma cuts at the cup rim
  // feathered out, so the splash never shows a hard edge while it moves.
  ['shared/coffee-splash.png', 'hero', 'splash-soft', { left: 0, top: 149, width: 518, height: 396 }, 'rotate90-feather', [247, 396]],
  // "mc" cup (footer 50:621, moment 50:480): box 304×414, img 153.33% × 168.74% at -28.24%/-30.15%
  // (132w is for the 66px cup in the Coffee moment wordmark, 50:480 — same crop)
  ['shared/cup-mc.png', 'shared', 'cup-mc', { left: 189, top: 274, width: 668, height: 910 }, null, [132, 304, 608]],
  // Coffee moment "COFFEE!" beans wordmark (50:479): box 490×200, img 121.18% × 445.22% at -11.01%/-155.36%
  // Testimonials wooden tray (50:520): box 910×498, img 100% × 121.9% at 0/-13.57%
  ['testimonials/wooden-tray.png', 'testimonials', 'wooden-tray', { left: 0, top: 114, width: 1536, height: 841 }, null, [910, 1536]],
  ['moment/coffee-beans-wordmark.png', 'moment', 'coffee-wordmark', { left: 93, top: 536, width: 845, height: 345 }, null, [490, 845]],
  // About bean pill (50:410): img 69.6% × 145.68% of the 180×86 pill at 15.35%/-20.1%;
  // only the vertical crop applies (the image sits 125×86 inside an espresso pill)
  ['about/pill-bean.png', 'about', 'pill-bean', { left: 0, top: 141, width: 1024, height: 703 }, null, [125, 250]],
  // Floating bean sprite (hero motion layer): the whole transparent bean from the
  // About bean pill export (50:410), cropped to its alpha bounds. Not a Figma layer
  // of its own — a motion asset reused from the file's own artwork.
  ['about/pill-bean.png', 'shared', 'bean', { left: 236, top: 221, width: 544, height: 563 }, null, [64, 128, 192]],
  // About cups pill (50:414): box 180×86, img 100% × 161.89% at 0/-1.88%
  ['about/pill-cups.png', 'about', 'pill-cups', { left: 0, top: 13, width: 1426, height: 681 }, null, [180, 360]],
  // About CUP render (50:415): box 670×580, img 100.15% × 173.56% at -0.15%/-36.27%
  ['about/cup-render.png', 'about', 'cup-render', { left: 2, top: 321, width: 1022, height: 885 }, null, [670, 1022]],
];

// Placed images: the Figma image layer is a box (w × h) holding the source at
// a % size/offset (get_design_context), or object-fit: cover. The source is
// composited into a transparent canvas of the box's shape, so the page only
// needs an <img> that fills the box. Widths = box width at 1x and 2x.
// [source, output dir, output name, {w, h}, {left, top, width, height} in % | 'cover']
const PLACED = [
  ['menu/classic-latte.png',       'menu', 'classic-latte',       { w: 266, h: 400 }, { left: -0.06, top: 2.44, width: 100.12, height: 100 }],
  ['menu/signature-espresso.png',  'menu', 'signature-espresso',  { w: 273, h: 410 }, 'cover'],
  ['menu/caramel-macchiato.png',   'menu', 'caramel-macchiato',   { w: 263, h: 408 }, { left: 0, top: 3.37, width: 100, height: 96.69 }],
  ['menu/vanilla-cold-brew.png',   'menu', 'vanilla-cold-brew',   { w: 281, h: 422 }, 'cover'],
  ['menu/velvet-mocha.png',        'menu', 'velvet-mocha',        { w: 247, h: 390 }, { left: -0.07, top: 5, width: 100.13, height: 95 }],
  ['menu/hazelnut-cappuccino.png', 'menu', 'hazelnut-cappuccino', { w: 267, h: 416 }, { left: 0, top: 3.79, width: 100, height: 96.27 }],
];

// Optional filter: `node optimize-images.mjs about` regenerates one output dir only.
const ONLY = process.argv[2];

// [source (relative to SRC), output dir, [widths]]
const JOBS = [
  ['intro/bean-half-left.png',  'intro',  [746, 1492]],
  ['intro/bean-half-right.png', 'intro',  [746, 1492]],
  ...[1, 2, 3, 4, 5, 6].map((n) => [`moment/interior-${n}.png`, 'moment', [340, 680]]),
  ['branch/reserve-coffee-shop.png', 'branch', [596, 1192]],
  ['branch/roast-studio.png',        'branch', [596, 1192]],
  ['blog/pour-over.png',               'blog', [480, 960]],
  ['blog/beans-espresso-vs-latte.png', 'blog', [480, 960]],
  ['blog/coffee-guide.png',            'blog', [480, 960]],
];

const kb = (b) => `${Math.round(b / 1024)} KB`;
let totalIn = 0, totalOut = 0;

for (const [rel, dir, widths] of JOBS) {
  if (ONLY && dir !== ONLY) continue;
  const src = path.join(SRC, rel);
  const name = path.basename(rel, '.png');
  const meta = await sharp(src).metadata();
  await mkdir(path.join(OUT, dir), { recursive: true });
  totalIn += (await stat(src)).size;
  const row = [];
  for (const w of widths) {
    const width = Math.min(w, meta.width);
    const base = path.join(OUT, dir, `${name}-${width}`);
    const img = sharp(src).resize({ width, withoutEnlargement: true });
    await img.clone().avif({ quality: 60, effort: 6 }).toFile(`${base}.avif`);
    await img.clone().webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${base}.webp`);
    const a = (await stat(`${base}.avif`)).size, wb = (await stat(`${base}.webp`)).size;
    totalOut += a + wb;
    row.push(`${width}w avif ${kb(a)} / webp ${kb(wb)}`);
  }
  console.log(`${dir}/${name}: ${row.join(' | ')}`);
}
for (const [rel, dir, name, region, transform, widths] of CROPS) {
  if (ONLY && dir !== ONLY) continue;
  const src = path.join(SRC, rel);
  await mkdir(path.join(OUT, dir), { recursive: true });
  let base = sharp(src).extract(region);
  if (transform === 'rotate90' || transform === 'rotate90-feather') base = sharp(await base.png().toBuffer()).rotate(90);
  if (transform === 'rotate90-feather') {
    // Fade the cut (left) side: alpha ramps 0 → 1 over the first 10% (smoothstep)
    const { data, info } = await base.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const ramp = Math.round(info.width * 0.10);
    for (let x = 0; x < ramp; x++) {
      const t = x / ramp, k = t * t * (3 - 2 * t);
      for (let y = 0; y < info.height; y++) { const i = (y * info.width + x) * 4 + 3; data[i] = Math.round(data[i] * k); }
    }
    base = sharp(data, { raw: info });
  }
  const buf = await base.png().toBuffer();
  const { width: cropW } = await sharp(buf).metadata();
  const row = [];
  for (const w of widths) {
    const width = Math.min(w, cropW);
    const out = path.join(OUT, dir, `${name}-${width}`);
    const img = sharp(buf).resize({ width });
    await img.clone().avif({ quality: 60, effort: 6 }).toFile(`${out}.avif`);
    await img.clone().webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${out}.webp`);
    const a = (await stat(`${out}.avif`)).size, wb = (await stat(`${out}.webp`)).size;
    totalOut += a + wb;
    row.push(`${width}w avif ${kb(a)} / webp ${kb(wb)}`);
  }
  console.log(`${dir}/${name} (crop): ${row.join(' | ')}`);
}

for (const [rel, dir, name, box, place] of PLACED) {
  if (ONLY && dir !== ONLY) continue;
  const src = path.join(SRC, rel);
  await mkdir(path.join(OUT, dir), { recursive: true });
  const row = [];
  for (const W of [box.w, box.w * 2]) {
    const H = Math.round(box.h * W / box.w);
    let layer;
    if (place === 'cover') {
      layer = await sharp(src).resize(W, H, { fit: 'cover' }).png().toBuffer();
      layer = { input: layer, left: 0, top: 0 };
    } else {
      const iw = Math.round(W * place.width / 100), ih = Math.round(H * place.height / 100);
      const il = Math.round(W * place.left / 100), it = Math.round(H * place.top / 100);
      let buf = await sharp(src).resize(iw, ih, { fit: 'fill' }).png().toBuffer();
      // clip whatever falls outside the box (Figma's overflow: hidden)
      const cl = Math.max(0, -il), ct = Math.max(0, -it);
      const cw = Math.min(iw - cl, W - Math.max(0, il)), ch = Math.min(ih - ct, H - Math.max(0, it));
      buf = await sharp(buf).extract({ left: cl, top: ct, width: cw, height: ch }).png().toBuffer();
      layer = { input: buf, left: Math.max(0, il), top: Math.max(0, it) };
    }
    const base = sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([layer]);
    const png = await base.png().toBuffer();
    const out = path.join(OUT, dir, `${name}-${W}`);
    await sharp(png).avif({ quality: 60, effort: 6 }).toFile(`${out}.avif`);
    await sharp(png).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${out}.webp`);
    const a = (await stat(`${out}.avif`)).size, wb = (await stat(`${out}.webp`)).size;
    totalOut += a + wb;
    row.push(`${W}w avif ${kb(a)} / webp ${kb(wb)}`);
  }
  console.log(`${dir}/${name} (placed): ${row.join(' | ')}`);
}

console.log(`\nSources: ${kb(totalIn)}  →  all optimised variants: ${kb(totalOut)}`);
