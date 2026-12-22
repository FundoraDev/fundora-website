import { expect, test } from "@playwright/test";
import sharp from "sharp";

// The photo layer of a hero used to paint one raw row of the photo below the hero's fractional bottom
// edge: a thin multicoloured line between the hero and the next section. Read the pixels at the
// boundary and require every row to be the page background.
const CASES = [
  { path: "/", next: "#values", name: "home" },
  { path: "/about", next: "main > section:nth-of-type(2), main section[id]:not([data-fx-hero])", name: "about" },
];

for (const scheme of ["dark", "light"] as const) {
  for (const c of CASES) {
    for (const [w, h] of [[1440, 900], [390, 800]] as const) {
      test(`no line under the ${c.name} hero (${scheme}, ${w}px)`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
        const page = await ctx.newPage();
        await page.goto(c.path);
        await page.addStyleTag({ content: ".fx-snow{display:none!important}" }); // Christmas snow would put flakes in the pixels we read
        await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
        await page.waitForTimeout(800);
        const bottom = await page.evaluate(() => { const r = document.querySelector("[data-fx-hero]")!.getBoundingClientRect(); return r.bottom + scrollY; });
        // scroll down in steps (the home hero pins), then park the hero's bottom edge mid-screen
        for (let y = 0; y <= bottom - h * 0.5; y += 300) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(40); }
        await page.evaluate((y) => scrollTo(0, y), bottom - h * 0.5);
        await page.waitForTimeout(1500);
        const edge = Math.round(await page.evaluate(() => document.querySelector("[data-fx-hero]")!.getBoundingClientRect().bottom));
        const { data, info } = await sharp(await page.screenshot()).raw().toBuffer({ resolveWithObject: true });
        const px = (x: number, y: number) => { const o = (y * info.width + x) * info.channels; return [data[o], data[o + 1], data[o + 2]]; };
        const bg = px(3, edge + 12);
        const bad: string[] = [];
        for (let y = edge - 2; y <= edge + 6; y++) {
          for (let x = 0; x < info.width; x += 5) {
            const p = px(x, y);
            if (Math.max(Math.abs(p[0] - bg[0]), Math.abs(p[1] - bg[1]), Math.abs(p[2] - bg[2])) > 12) { bad.push(`row ${y - edge} x=${x} rgb(${p})`); break; }
          }
        }
        expect(bad, `rows around the hero's bottom edge (${edge}px) must all be the page background (rgb ${bg})`).toEqual([]);
        await ctx.close();
      });
    }
  }
}
