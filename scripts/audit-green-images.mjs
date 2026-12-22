// Fails if an image used by the interactive (flag-on) site is green-dominant.
// Usage: node scripts/audit-green-images.mjs [--all]   (--all also lists every file in public/images)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOTS = ["app/components/home", "app/components/fx", "app/components/cdf", "app/components/demos", "app/components/legal", "app/components/notfound", "app/components/chrome", "app/components/system", "app/components/ipi", "app/[lang]/fx"];
const FAIL = 0.12; // fraction of all pixels that are green (dark greens count: a vignetted lawn is still a lawn)
const WARN = 0.06;

function walk(d, out = []) {
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|css)$/.test(e.name)) out.push(p);
  }
  return out;
}
export async function greenShare(file) {
  const { data } = await sharp(file).resize(160, 160, { fit: "inside" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let g = 0;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i] / 255, gr = data[i + 1] / 255, b = data[i + 2] / 255;
    const mx = Math.max(r, gr, b), d = mx - Math.min(r, gr, b);
    if (mx < 0.05 || d / mx < 0.18) continue;
    const h = (mx === r ? ((gr - b) / d + 6) % 6 : mx === gr ? (b - r) / d + 2 : (r - gr) / d + 4) * 60;
    if (h >= 70 && h <= 175) g++;
  }
  return g / (data.length / 3);
}

const used = new Set();
for (const root of ROOTS) for (const f of walk(root)) for (const m of fs.readFileSync(f, "utf8").matchAll(/\/images\/([\w.-]+\.(?:avif|webp|png|jpe?g))/g)) used.add(m[1]);
const names = process.argv.includes("--all") ? fs.readdirSync("public/images").filter((n) => /\.(avif|webp|png|jpe?g)$/.test(n)) : [...used];
let bad = 0;
for (const n of names.sort()) {
  const share = await greenShare(path.join("public/images", n));
  const tag = !used.has(n) ? "unused-by-fx" : share > FAIL ? "FAIL" : share > WARN ? "warn" : "ok";
  if (tag === "FAIL") bad++;
  console.log(`${tag.padEnd(13)} ${(share * 100).toFixed(1).padStart(5)}%  ${n}`);
}
if (bad) { console.error(`\n${bad} green-dominant image(s) are used by the interactive site.`); process.exit(1); }
console.log(`\nChecked ${names.length} image(s); none of the ones used by the interactive site is green-dominant.`);
