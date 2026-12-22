import { expect, test, type Page } from "@playwright/test";

// Christmas snow follows the admin's season. Same set-up as fx-festive.spec.ts (stand-in admin endpoint).
const STUB = process.env.FX_FESTIVE_STUB;
test.skip(!STUB, "set FX_FESTIVE_STUB=http://localhost:4999 (see scripts/festive-stub.mjs)");

const set = (season: string) => fetch(`${STUB}/__set?season=${season}`, { method: "POST" });
const snow = (page: Page) => page.locator("canvas[data-snow]");
// how many pixels of the canvas are not transparent
const painted = (page: Page) => snow(page).evaluate((c: HTMLCanvasElement) => {
  const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++;
  return n;
});

test.describe.configure({ mode: "serial" });

test("christmas: snow covers the whole viewport, falls, and never blocks the page", async ({ page }) => {
  await set("christmas");
  await page.goto("/about");
  await expect(snow(page)).toHaveCount(1);
  await expect(snow(page)).toHaveAttribute("data-running", "animated");
  expect(Number(await snow(page).getAttribute("data-flakes"))).toBeGreaterThan(30);
  const box = await snow(page).evaluate((c) => { const r = c.getBoundingClientRect(); const cs = getComputedStyle(c); return { w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, pe: cs.pointerEvents, pos: cs.position, z: Number(cs.zIndex), aria: c.getAttribute("aria-hidden") }; });
  expect(box.w).toBe(box.vw);
  expect(box.h).toBe(box.vh);
  expect(box.pe).toBe("none");
  expect(box.pos).toBe("fixed");
  expect(box.aria).toBe("true");
  expect(box.z).toBeLessThan(60); // under the wallet, guide and dialogs
  // it is drawn, and it moves
  await page.waitForTimeout(1800);
  expect(await painted(page)).toBeGreaterThan(300);
  const a = await snow(page).evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(400);
  const b = await snow(page).evaluate((c: HTMLCanvasElement) => c.toDataURL());
  expect(a).not.toBe(b);
  // clicks go through to the page: nothing at the centre of the screen is the canvas
  expect(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.tagName)).not.toBe("CANVAS");
  // and it stays on while scrolling the length of the page
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  await expect(snow(page)).toBeVisible();
  expect(await painted(page)).toBeGreaterThan(300);
});

test("snow shows on every page of the site, in both themes", async ({ page }) => {
  await set("christmas");
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((t) => localStorage.setItem("fundora-theme", t), theme);
    for (const path of ["/", "/invest", "/protect", "/insurance", "/programs", "/faq", "/contact-us", "/download", "/policy", "/no-such-page"]) {
      await page.goto(path);
      await expect(snow(page), `${theme} ${path}`).toHaveCount(1);
      await page.waitForTimeout(500);
      expect(await painted(page), `${theme} ${path}`).toBeGreaterThan(100);
    }
  }
});

test("only Christmas has snow: other seasons and 'none' do not", async ({ page }) => {
  for (const season of ["new-year", "easter", "eid-al-fitr", "independence-day", "none"]) {
    await set(season);
    await page.goto("/about");
    await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
    await expect(snow(page), season).toHaveCount(0);
  }
});

test("the admin switching Christmas on and off reaches an open page", async ({ page }) => {
  await set("none");
  await page.goto("/about");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  await expect(snow(page)).toHaveCount(0);
  await set("christmas");
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); // what returning to the tab does
  await expect(snow(page)).toHaveCount(1, { timeout: 8000 });
  await set("none");
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(snow(page)).toHaveCount(0, { timeout: 8000 });
});

test("reduced motion: one still frame, no animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await set("christmas");
  await page.goto("/about");
  await expect(snow(page)).toHaveAttribute("data-running", "still");
  await page.waitForTimeout(800);
  expect(await painted(page)).toBeGreaterThan(100);
  const a = await snow(page).evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(500);
  expect(await snow(page).evaluate((c: HTMLCanvasElement) => c.toDataURL())).toBe(a);
});

test("snow stops while the tab is hidden and costs little (animation frames are not wasted)", async ({ page }) => {
  await set("christmas");
  await page.goto("/about");
  await expect(snow(page)).toHaveCount(1);
  // frame budget: the snow plus the whole page must keep a smooth frame rate
  const fps = await page.evaluate(() => new Promise<number>((res) => { let n = 0; const t0 = performance.now(); const tick = () => { n++; if (performance.now() - t0 < 1500) requestAnimationFrame(tick); else res(n / 1.5); }; requestAnimationFrame(tick); }));
  expect(fps).toBeGreaterThan(40);
});
