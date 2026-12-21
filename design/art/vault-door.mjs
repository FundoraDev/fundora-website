// Derives the vault DOOR layer from the original image: the door slab is black/grey, while the lit
// interior (and the gold coin) is warm and saturated. Making the warm pixels transparent leaves a
// door-only layer, so when the door is stretched shut no sliver of the interior is stretched with it.
//   node design/art/vault-door.mjs
import sharp from "sharp";
import { statSync } from "node:fs";

const SRC = "public/images/our-philosophy-vault.avif";
const OUT = "public/images/fx-vault-door.avif";
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < info.width * info.height; i++) {
  const o = i * 4;
  const r = data[o] / 255, g = data[o + 1] / 255, b = data[o + 2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const sat = mx ? d / mx : 0;
  // hue in degrees; warm = reds through yellow (the gold light), where the door has none
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  const warm = h >= 8 && h <= 70;
  const k = warm ? smooth(0.14, 0.3, sat) : 0; // 0 = keep, 1 = remove
  data[o + 3] = Math.round(data[o + 3] * (1 - k));
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).avif({ quality: 70, effort: 6 }).toFile(OUT);
console.log(OUT, `${info.width}x${info.height}`, `${Math.round(statSync(OUT).size / 1024)} KB`);
