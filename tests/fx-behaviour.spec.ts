import { expect, test, type Page } from "@playwright/test";

// One check per item of the PR #11 fix brief (section A).
const bubbleText = (page: Page) => page.evaluate(() => document.querySelector("[data-float] [data-placement] p")?.textContent ?? null);
const pill = (page: Page) => page.locator('button[data-float-item][aria-expanded]');

test("2. every coin on the page is a perfect circle (28/32/40/48/56px)", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(page.locator("[data-bulb]").first()).toBeVisible(); // the shell is client-only: wait for it
  const sizes = await page.evaluate(() => [...document.querySelectorAll('span[aria-hidden][style*="border-radius"], span[aria-hidden].rounded-full')].filter((el) => el.querySelector("img")).map((el) => { const cs = getComputedStyle(el); /* layout box: unaffected by the coin's sway/hop transforms */ return { w: (el as HTMLElement).offsetWidth, h: (el as HTMLElement).offsetHeight, radius: cs.borderRadius, overflow: cs.overflow }; }));
  expect(sizes.length).toBeGreaterThan(2);
  for (const s of sizes) { expect(s.w).toBe(s.h); expect(parseFloat(s.radius)).toBeGreaterThanOrEqual(s.w / 2); /* 50% or Tailwind's 9999px */ expect(s.overflow).toBe("hidden"); }
});

test("3. guide line follows the chapter; each page has its own line", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fx-lab");
  const seen = new Set<string>();
  for (const y of [0, 500, 1000, 1500, 2000]) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(900);
    const t = await bubbleText(page);
    if (t) seen.add(t);
  }
  expect(seen.size, [...seen].join(" / ")).toBeGreaterThanOrEqual(3);
  // About: nothing over the hero, then its own line once the hero is gone.
  await page.goto("/about");
  await page.waitForTimeout(800);
  expect(await bubbleText(page)).toBeNull();
  await page.evaluate(() => scrollTo(0, 1400));
  await page.waitForTimeout(900);
  // About now has its own chapters, so its lines come from them; either way it must be About-specific, not the lab's.
  const about = await bubbleText(page);
  expect(about).not.toBeNull();
  expect([...seen]).not.toContain(about);
});

test("4. not enough demo money: shrug, message, refill pulse, shake, live region", async ({ page }) => {
  await page.goto("/fx-lab");
  await page.getByRole("button", { name: "Invest ₦250,000" }).click();
  await page.waitForTimeout(3200);
  await page.getByRole("button", { name: "Invest ₦900,000" }).click();
  await page.waitForTimeout(250);
  const msg = "Not enough demo money for that. Tap Refill to top up.";
  await expect(page.locator('[data-float] section[aria-label="Demo wallet"] p')).toHaveText(msg);
  await expect(page.locator('[role="status"].sr-only')).toHaveText(msg);
  expect(await page.locator(".fx-shrug").count()).toBe(1);
  expect(await page.locator(".fx-shake").count()).toBe(1);
  expect(await page.locator("button.fx-pulse-once").count()).toBeGreaterThan(0);
});

test("5. festive lights show under the nav and survive navigation", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(page.locator("[data-bulb]").first()).toBeVisible();
  expect(await page.locator("[data-bulb]").count()).toBeGreaterThan(8);
  expect(await page.locator(".fx-lights").evaluate((el) => el.getBoundingClientRect().top)).toBe(68);
  await page.getByRole("link", { name: "About", exact: true }).first().click();
  await page.waitForURL("**/about");
  await expect(page.locator("[data-bulb]").first()).toBeVisible();
  // off and back on
  await page.goto("/fx-lab");
  await page.getByRole("button", { name: /Festive lights: on/ }).click();
  await expect(page.locator("[data-bulb]")).toHaveCount(0);
});

test("6. every tab has its own panel; arrow keys move", async ({ page }) => {
  await page.goto("/fx-lab");
  const want = ["Every plan is system-based, not emotional.", "You're guided, not sold to.", "Long-term thinking always outperforms quick wins."];
  const tabs = page.getByRole("tab");
  await expect(page.getByRole("tabpanel")).toHaveText(want[0]);
  await tabs.nth(0).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tabpanel")).toHaveText(want[1]);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tabpanel")).toHaveText(want[2]);
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
});

test("8. one natural space before the underlined word", async ({ page }) => {
  await page.goto("/fx-lab");
  // textContent, not innerText: Chrome's innerText adds a newline after the absolutely-positioned underline SVG.
  const h1 = (await page.locator("h1").first().textContent()) ?? "";
  expect(h1).toBe("Build, Grow, Protect, Transfer Wealth With Clarity.");
});

test("1/12. dock is a collapsed pill by default, opens after a wallet change, then collapses", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(pill(page)).toBeVisible();
  await expect(pill(page)).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Invest ₦250,000" }).click();
  // "Open" is the pill's state: the card itself stays hidden if it would cover content (see the overlap spec).
  await expect(pill(page)).toHaveAttribute("aria-expanded", "true");
  await expect(pill(page)).toContainText("₦750,000");
  await page.waitForTimeout(3200);
  await expect(pill(page)).toHaveAttribute("aria-expanded", "false");
});

test("11. curtain covers the whole viewport, nav included, then lifts", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fx-lab");
  await expect(page.locator("[data-bulb]").first()).toBeVisible(); // client-only: the shell has hydrated
  const z = await page.evaluate(() => { const c = document.querySelector('div[aria-hidden][style*="linear-gradient(160deg"]')!; return [+getComputedStyle(c).zIndex, +getComputedStyle(document.querySelector("nav")!).zIndex]; });
  expect(z[0]).toBeGreaterThan(z[1]);
  const tops = await page.evaluate(async () => {
    const c = document.querySelector('div[aria-hidden][style*="linear-gradient(160deg"]')!;
    [...document.querySelectorAll("nav a")].find((a) => a.textContent?.trim() === "About")!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
    const out: number[] = []; const t0 = performance.now();
    while (performance.now() - t0 < 1000) { out.push(Math.round(c.getBoundingClientRect().top)); await new Promise((r) => setTimeout(r, 40)); }
    return out;
  });
  expect(Math.min(...tops.map(Math.abs))).toBeLessThanOrEqual(1); // fully covering at some point
  await page.waitForURL("**/about");
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('div[aria-hidden][style*="linear-gradient(160deg"]')!).visibility)).toBe("hidden");
});

test("B. flag-gated markers and persistence across pages", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(page.locator("[data-bulb]").first()).toBeVisible();
  await page.getByRole("button", { name: "Invest ₦250,000" }).click();
  await page.waitForTimeout(900);
  await page.getByRole("link", { name: "Invest", exact: true }).first().click();
  await page.waitForURL("**/invest");
  await page.waitForTimeout(1200);
  // The dock is deliberately hidden over the hero and the footer CTA: scroll until it appears.
  let found = false;
  for (let y = 300; y < 3000 && !found; y += 300) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(250);
    found = (await pill(page).count()) > 0;
  }
  expect(found).toBe(true);
  await expect(pill(page)).toContainText("₦750,000");
});
