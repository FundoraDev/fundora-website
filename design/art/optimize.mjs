// Re-encodes the heavy AVIF photographs in public/images: caps the pixel width at what the site can ever show
// and uses a lower AVIF quality. Skips a file when the result is not clearly smaller or drifts visibly (PSNR).
//   node design/art/optimize.mjs            (writes in place; the originals stay in git)
import sharp from "sharp";
import { readdirSync, statSync, writeFileSync } from "node:fs";

const DIR = "public/images";
const MIN_BYTES = 90_000; // leave small files alone
// Widest the site shows each picture (CSS px x 2 for retina, never above next/image's 1920 for full-bleed heroes).
const CAP = { default: 1600, hero: 2048, portrait: 1280 };
const capFor = (f) => (/hero|home-hero/.test(f) ? CAP.hero : /seyi|redefine|about-hww/.test(f) ? CAP.portrait : CAP.default);
const QUALITY = 48;

const psnr = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } const mse = s / a.length; return mse ? 10 * Math.log10((255 * 255) / mse) : 99; };

let before = 0, after = 0;
for (const f of readdirSync(DIR).filter((f) => f.endsWith(".avif"))) {
  const path = `${DIR}/${f}`;
  const size = statSync(path).size;
  if (size < MIN_BYTES) continue;
  const meta = await sharp(path).metadata();
  const width = Math.min(meta.width, capFor(f));
  const out = await sharp(path).resize({ width, withoutEnlargement: true }).avif({ quality: QUALITY, effort: 8, chromaSubsampling: "4:2:0" }).toBuffer();
  // quality check on a common 800px-wide grey-scale view
  const ref = await sharp(path).resize({ width: 800 }).flatten({ background: "#808080" }).greyscale().raw().toBuffer();
  const got = await sharp(out).resize({ width: 800 }).flatten({ background: "#808080" }).greyscale().raw().toBuffer();
  const db = psnr(ref, got);
  const keep = out.length < size * 0.9 && db >= 33;
  console.log(`${keep ? "WRITE" : "skip "} ${f.padEnd(34)} ${(size / 1024) | 0}KB -> ${(out.length / 1024) | 0}KB  ${meta.width}->${width}px  PSNR ${db.toFixed(1)}dB`);
  if (keep) { writeFileSync(path, out); before += size; after += out.length; }
}
console.log(`saved ${((before - after) / 1024 / 1024).toFixed(2)} MB (${(before / 1024 / 1024).toFixed(2)} -> ${(after / 1024 / 1024).toFixed(2)})`);
