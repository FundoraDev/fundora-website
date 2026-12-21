import { expect, test, type Page } from "@playwright/test";

// One check per item of the PR #11 fix brief (section A).
const bubbleText = (page: Page) => page.evaluate(() => document.querySelector("[data-float] div[data-placement] p")?.textContent ?? null);
const pill = (page: Page) => page.locator('button[data-float-item][aria-expanded]');

test("2. every coin on the page is a perfect circle (28/32/40/48/56px)", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible(); // the shell is client-only: wait for it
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

test("5. no visitor-side festive toggle; the lights exist only while the admin has a season on", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  // the bulb button is gone from the nav (festive mode is managed from the admin dashboard)
  await expect(page.getByRole("button", { name: /festive/i })).toHaveCount(0);
  // the lights are driven only by the admin's season (see fx-festive.spec.ts): either a full string or none, never a half state
  const bulbs = await page.locator("[data-bulb]").count();
  expect(bulbs === 0 || bulbs > 8).toBe(true);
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

test("11. navigation is immediate: no full-screen curtain, and a favicon badge only when a page is slow", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fx-lab");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  // fast navigation: lands quickly, never shows the badge, and nothing covers the screen.
  // (Warm the target first: in dev the first visit includes compile time, and a slow page SHOULD show the badge.)
  await page.request.get("/about");
  const t0 = Date.now();
  await page.getByRole("link", { name: "About", exact: true }).first().click();
  await page.waitForURL("**/about", { timeout: 4000 });
  expect(Date.now() - t0).toBeLessThan(2500);
  expect(await page.locator("[data-route-indicator]").count()).toBe(0);
  expect(await page.locator('[style*="160deg"]').count()).toBe(0); // the old gold curtain is gone
  // slow navigation (over 400ms): the small favicon badge appears, then goes away when the page renders.
  // Use a footer link far below the fold: production Next prefetches links that are on screen, which
  // would make a nav link instant (correctly), but this one has not been prefetched.
  await page.route(/_rsc=/, async (route) => { await new Promise((r) => setTimeout(r, 1800)); await route.continue(); });
  await page.locator('a[href="/terms"]').first().evaluate((el) => (el as HTMLAnchorElement).click());
  await expect(page.locator("[data-route-indicator] img[src='/fundora.png']")).toBeVisible({ timeout: 1500 });
  await page.waitForURL("**/terms", { timeout: 8000 });
  await expect(page.locator("[data-route-indicator] img")).toHaveCount(0, { timeout: 3000 });
});
test("6b. one floating Fundora icon: the wallet entry point (no separate guide coin)", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  const left = page.locator("[data-float] button[data-float-item]");
  await expect(left).toHaveCount(1);
  await expect(page.getByRole("button", { name: /show the guide/i })).toHaveCount(0);
  await left.click();
  await expect(left).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator('section[aria-label="Demo wallet"]')).toBeVisible();
  // the guide on/off control lives in the card now
  await page.locator('section[aria-label="Demo wallet"]').getByRole("button", { name: /hide guide|show guide/i }).click();
});

test("B. flag-gated markers and persistence across pages", async ({ page }) => {
  await page.goto("/fx-lab");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  await page.getByRole("button", { name: "Invest ₦250,000" }).click();
  await page.waitForTimeout(900);
  await page.getByRole("link", { name: "Invest", exact: true }).first().click();
  await page.waitForURL("**/invest");
  await page.waitForTimeout(1200);
  // Over a hero or the footer CTA the single icon is just the coin; scroll until the full pill (with the balance) shows.
  let found = false;
  for (let y = 300; y < 4500 && !found; y += 300) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(500);
    found = ((await pill(page).innerText().catch(() => "")) ?? "").includes("₦");
  }
  expect(found).toBe(true);
  await expect(pill(page)).toContainText("₦750,000");
  await page.waitForTimeout(3200);
  await expect(pill(page)).toHaveAttribute("aria-expanded", "false");
});


test("6c. tapping the icon on a phone always shows the wallet (anchored, or a modal if it would cover content)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  // a content-dense spot where an anchored card would cover things
  const y = await page.evaluate(() => document.getElementById("framework")!.getBoundingClientRect().top + scrollY + 40);
  for (let s = 0; s <= y; s += 400) { await page.evaluate((s) => scrollTo(0, s), s); await page.waitForTimeout(40); }
  await page.evaluate((y) => scrollTo(0, y), y);
  await page.waitForTimeout(800);
  await page.locator("[data-float] button[aria-expanded]").first().tap();
  const card = page.locator('section[aria-label="Demo wallet"]');
  await expect(card).toBeVisible();
  const placement = await card.getAttribute("data-placement");
  expect(["above", "right", "modal"]).toContain(placement);
  if (placement === "modal") await expect(card).toHaveAttribute("role", "dialog");
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await ctx.close();
});
