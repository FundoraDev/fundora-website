// Brand recolour of about-hww.avif (a photo dominated by a green sweater and teal glass):
// rotates green/teal hues into brand gold, leaving skin tones and neutrals untouched.
import sharp from "sharp";
const src = "public/images/about-hww.avif", dst = "public/images/fx-about-hww-gold.avif";
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 3) {
  const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) continue;
  let h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
  const s = d / mx, v = mx;
  if (h < 52 || h > 230) continue;
  // weight fades in/out at the band edges so there is no hard seam
  const w = Math.min(1, (h - 52) / 14, (230 - h) / 20);
  const nh = 40 * w + h * (1 - w), ns = Math.min(1, s * (0.9 * w + (1 - w))), nv = v * (0.95 * w + (1 - w));
  const c = nv * ns, hp = nh / 60, x = c * (1 - Math.abs((hp % 2) - 1)), m = nv - c;
  const [rr, gg, bb] = hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : [0, c, x];
  data[i] = Math.round((rr + m) * 255); data[i + 1] = Math.round((gg + m) * 255); data[i + 2] = Math.round((bb + m) * 255);
}
await sharp(data, { raw: info }).avif({ quality: 45, effort: 7 }).toFile(dst);
await sharp(dst).resize(600).png().toFile(process.env.PREVIEW + "/fx-about-hww-gold.png");
