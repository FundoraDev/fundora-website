// Selective colour grade: moves ONLY green/teal hues to Fundora gold and leaves everything else
// (skin, reds, neutrals) alone, so a photograph with a green lawn, car or sweater keeps looking
// like the same photograph, in the brand palette. Alpha is preserved (cut-outs such as the car).
//   node design/art/grade-to-gold.mjs
import sharp from "sharp";
import { statSync } from "node:fs";

const GOLD = 37; // target hue (degrees): a warm gold, a touch redder than #E3C25E so dark tones read bronze, not olive
const JOBS = [
  { src: "public/images/redefine-car.avif", out: "public/images/fx-redefine-car-gold.avif", max: 1400, lift: 1.12 },
  { src: "public/images/about-hero-dk.avif", out: "public/images/fx-about-hero-dk-gold.avif", max: 2560, lift: 1.1 },
  { src: "public/images/about-hero-mb.avif", out: "public/images/fx-about-hero-mb-gold.avif", max: 1568, lift: 1.1 },
  { src: "public/images/home-hero-dk.avif", out: "public/images/fx-home-hero-dk-gold.avif", max: 2560, lift: 1.06 },
  { src: "public/images/home-hero-mb.avif", out: "public/images/fx-home-hero-mb-gold.avif", max: 1400, lift: 1.06 },
  { src: "public/images/about-hww.avif", out: "public/images/fx-about-hww-gold.avif", max: 1100, lift: 1.08 },
];

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

for (const job of JOBS) {
  const { data, info } = await sharp(job.src).resize({ width: job.max, withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = info.width * info.height;
  for (let i = 0; i < px; i++) {
    const o = i * 4;
    const [h, s, l] = rgbToHsl(data[o], data[o + 1], data[o + 2]);
    const mxc = Math.max(data[o], data[o + 1], data[o + 2]) / 255, mnc = Math.min(data[o], data[o + 1], data[o + 2]) / 255;
    const sv = mxc ? (mxc - mnc) / mxc : 0; // HSV saturation: also catches muted, dark greens
    // weight: full strength across green..teal (90-185), feathered at both ends so there are no hard edges
    const w = smooth(44, 74, h) * (1 - smooth(192, 232, h)) * smooth(0.05, 0.14, sv);
    if (w <= 0) continue;
    const nh = h + (GOLD - h) * w;
    const ns = Math.min(1, s * (1 + 0.12 * w) + 0.1 * w);
    const nl = Math.min(0.94, l * (1 + (job.lift - 1) * w));
    const [r, g, b] = hslToRgb(nh, ns, nl);
    data[o] = r; data[o + 1] = g; data[o + 2] = b;
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).avif({ quality: 58, effort: 6 }).toFile(job.out);
  console.log(job.out.padEnd(48), `${info.width}x${info.height}`, `${Math.round(statSync(job.out).size / 1024)} KB`);
}
