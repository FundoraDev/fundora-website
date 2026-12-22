// Renders design/art/*.mjs illustrations to design/art/*.svg and public/images/fx-*-gold.avif.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../public/images");
const L = process.env.ART_LIGHT === "1" ? "-light" : "";
const prev = process.env.PREVIEW_DIR;
for (const [name, file] of [["invest", "fx-invest-gold"], ["protect", "fx-protect-gold"], ["advisory", "fx-advisory-gold"]]) {
  const svg = (await import(`./${name}.mjs`)).default;
  fs.writeFileSync(path.join(here, `${file}${L}.svg`), svg);
  const img = sharp(Buffer.from(svg), { density: 96 }).resize(1200, 900);
  await img.clone().avif({ quality: 62, effort: 7 }).toFile(path.join(out, `${file}${L}.avif`));
  if (prev) await img.clone().png().toFile(path.join(prev, `${file}${L}.png`));
  console.log(file, fs.statSync(path.join(out, `${file}${L}.avif`)).size, "bytes");
}
