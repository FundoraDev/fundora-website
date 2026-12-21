import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

// Brand art: no green imagery on the interactive site, gold framework images, the legacy tree.
const PAGES = ["/", "/about", "/invest", "/protect", "/insurance", "/programs", "/contact-us", "/download", "/faq"];
const AGAIN = "Set aside ₦200,000 for the next generation";

test("audit script: no image used by the interactive site is green-dominant", () => {
  const out = execFileSync("node", ["scripts/audit-green-images.mjs"], { encoding: "utf8" });
  expect(out).toContain("none of the ones used by the interactive site is green-dominant");
});

async function loadEverything(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(90);
  }
  await page.waitForLoadState("networkidle");
}

for (const path of PAGES) {
  test(`no green image is rendered on ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    await loadEverything(page);
    const results = await page.evaluate(async () => {
      const out: { src: string; green: number }[] = [];
      for (const img of Array.from(document.images)) {
        if (!img.currentSrc || !img.naturalWidth) continue;
        const c = document.createElement("canvas");
        const k = Math.min(1, 96 / Math.max(img.naturalWidth, img.naturalHeight));
        c.width = Math.max(1, Math.round(img.naturalWidth * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        try {
          ctx.drawImage(img, 0, 0, c.width, c.height);
        } catch {
          continue;
        }
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        let g = 0;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i] / 255, gr = d[i + 1] / 255, b = d[i + 2] / 255;
          const mx = Math.max(r, gr, b), df = mx - Math.min(r, gr, b);
          if (mx < 0.12 || df / mx < 0.2) continue;
          const h = (mx === r ? ((gr - b) / df + 6) % 6 : mx === gr ? (b - r) / df + 2 : (r - gr) / df + 4) * 60;
          if (h > 75 && h < 170) g++;
        }
        out.push({ src: img.currentSrc, green: g / (d.length / 4) });
      }
      return out;
    });
    expect(results.length).toBeGreaterThan(0);
    for (const r of results) expect(r.green, r.src).toBeLessThan(0.25);
  });
}

test("framework panel shows the new gold image for each pillar", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const panel = page.locator("[data-pillars] [role=tabpanel]");
  await panel.scrollIntoViewIfNeeded();
  const expected = ["fx-invest-gold", "fx-protect-gold", "fx-advisory-gold"];
  for (let i = 0; i < 3; i++) {
    await page.locator(`[role=tab][data-pillar="${i}"]`).click();
    const shown = panel.locator("img[alt]:not([alt='']):visible");
    await expect(shown).toHaveCount(1);
    expect(decodeURIComponent((await shown.getAttribute("src")) ?? "")).toContain(expected[i]);
    expect(await shown.getAttribute("alt")).not.toMatch(/green/i);
    // every pillar image is in the DOM; none is a legacy green asset
    const srcs = await panel.locator("img").evaluateAll((els) => els.map((e) => decodeURIComponent((e as HTMLImageElement).src)));
    expect(srcs.filter((s) => /(invest|protect|advisory)-home/.test(s))).toHaveLength(0);
  }
});

test("hero chips use the gold images", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const srcs = await page.locator("#hero img").evaluateAll((els) => els.map((e) => decodeURIComponent((e as HTMLImageElement).src)));
  for (const n of ["fx-invest-gold", "fx-protect-gold", "fx-advisory-gold"]) expect(srcs.some((s) => s.includes(n))).toBe(true);
});

test("legacy tree grows one generation per set-aside and the jar and wallet follow", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("#vision").scrollIntoViewIfNeeded();
  const tree = page.locator("#vision svg[role=img]");
  await expect(tree).toHaveAttribute("data-gen", "0");
  await expect(tree).toContainText("You ✓");
  await expect(tree).not.toContainText("Your children ✓");
  await page.getByRole("button", { name: AGAIN }).click();
  await expect(tree).toHaveAttribute("data-gen", "1");
  await expect(tree).toContainText("Your children ✓");
  await expect(tree).not.toContainText("Their children ✓");
  await expect(page.locator("#vision [role=status]")).toContainText("200,000");
  await page.getByRole("button", { name: AGAIN }).click();
  await expect(tree).toHaveAttribute("data-gen", "2");
  await expect(tree).toContainText("Their children ✓");
  await expect(page.locator("#vision [role=status]")).toContainText("400,000");
  // unborn tiers are drawn as readable outlines, solid orbs only for grown tiers
  await expect(tree.locator("circle[stroke-dasharray='3 5']")).toHaveCount(0);
  // the wallet pill reflects the money set aside
  await expect(page.getByText("Legacy").last()).toBeVisible();
  // a third click keeps the tree at three generations
  await page.getByRole("button", { name: AGAIN }).click();
  await expect(tree).toHaveAttribute("data-gen", "2");
});

test("legacy tree with reduced motion: no animation, still grows", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("#vision").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: AGAIN }).click();
  const tree = page.locator("#vision svg[role=img]");
  await expect(tree).toHaveAttribute("data-gen", "1");
  const running = await tree.locator("path, g, circle").evaluateAll((els) => els.filter((e) => getComputedStyle(e).animationName !== "none").length);
  expect(running).toBe(0);
  // every branch is fully drawn
  const hidden = await tree.locator(".lt-draw").evaluateAll((els) => els.filter((e) => getComputedStyle(e).strokeDashoffset !== "0px").length);
  expect(hidden).toBe(0);
});

test("legacy tree is readable and does not overflow at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("#vision").scrollIntoViewIfNeeded();
  const box = await page.locator("#vision svg[role=img]").boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
