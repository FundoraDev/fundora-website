import { expect, test } from "@playwright/test";
import sharp from "sharp";

// The vault's contents (a gold coin and its glow) must not show once the door is shut. The vault image
// is drawn as a body plus a door; this counts warm, saturated, bright pixels in the vault's own box.
async function goldShare(page: import("@playwright/test").Page, lock: number) {
  await page.evaluate((l) => document.querySelector<HTMLElement>(".ap-vault")!.style.setProperty("--lock", String(l)), lock);
  await page.waitForTimeout(250);
  const { data, info } = await sharp(await page.locator(".ap-vault").screenshot()).raw().toBuffer({ resolveWithObject: true });
  let gold = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx > 0.3 && (mx - mn) / mx > 0.35 && r >= g && g > b) gold++;
  }
  return gold / (info.width * info.height);
}

for (const scheme of ["dark", "light"] as const) {
  test(`vault: nothing of the contents shows when it is shut (${scheme})`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 640 }, colorScheme: scheme, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/about");
    await page.locator(".ap-vault").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const open = await goldShare(page, 0);
    const half = await goldShare(page, 0.5);
    const shut = await goldShare(page, 1);
    expect(open, "the open vault shows its gold coin").toBeGreaterThan(0.04);
    expect(half, "it dims as the door closes").toBeLessThan(open);
    expect(shut, "shut: no gold at all").toBeLessThan(0.002);
    await ctx.close();
  });
}
