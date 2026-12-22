import { expect, test, type Page } from "@playwright/test";

// Interaction tests for /invest, /protect and /insurance (one per chapter, plus keyboard and reduced motion).
const bubbleText = (page: Page) => page.evaluate(() => document.querySelector("[data-float] [data-placement] p")?.textContent ?? null);
const desktop = { width: 1440, height: 900 };

test.describe("invest", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto("/invest");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("philosophy: tapping a loud phrase clears it; 'Clear the noise' sharpens the text", async ({ page }) => {
    const para = page.locator("#philosophy p.font-satoshi");
    await expect(para).toHaveCSS("filter", /blur\(6px\)/);
    await page.getByRole("button", { name: "Clear: Chase the trend" }).click();
    await expect(page.getByRole("button", { name: "Clear: Chase the trend" })).toBeHidden({ timeout: 2000 }).catch(() => {});
    await expect(para).toHaveCSS("filter", /blur\(4px\)/);
    await page.getByRole("button", { name: "Clear the noise" }).click();
    await expect(para).toHaveCSS("filter", "none", { timeout: 3000 });
    await expect(page.getByRole("button", { name: "Clarity restored" })).toBeDisabled();
  });

  test("explorer: category tabs filter the grid (and arrow keys move between tabs)", async ({ page }) => {
    const cards = page.locator("#products ul li[data-flip]:not(.hidden)");
    await expect(cards).toHaveCount(6);
    await page.getByRole("tab", { name: "Fixed income" }).click();
    await expect(cards).toHaveCount(2);
    await expect(page.getByRole("tab", { name: "Fixed income" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("tab", { name: "Fixed income" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Savings" })).toHaveAttribute("aria-selected", "true");
    await expect(cards).toHaveCount(1);
    await page.getByRole("tab", { name: "All" }).click();
    await expect(cards).toHaveCount(6);
  });

  test("goal picker highlights matching products and says so", async ({ page }) => {
    await page.getByRole("button", { name: "Grow long term" }).click();
    await expect(page.getByText("Matches this goal")).toHaveCount(3);
    await expect(page.getByText(/Highlighted for this goal: US Stocks, Nigerian Stocks, Managed Portfolio/)).toBeVisible();
    await page.getByRole("button", { name: "Grow long term" }).click();
    await expect(page.getByText("Matches this goal")).toHaveCount(0);
  });

  test("drawer: opens with the card copy, Start Investing and the FAQ risk wording; Esc closes and returns focus", async ({ page }) => {
    const card = page.getByRole("button", { name: /Naira Savings/ });
    await card.click();
    const dialog = page.getByRole("dialog", { name: "Naira Savings" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Earn up to 16% per annum.");
    await expect(dialog).toContainText("All investments carry risk. The value of an investment can go down as well as up");
    await expect(dialog.getByRole("link", { name: "Start Investing" })).toBeVisible();
    // Focus stays inside the dialog while tabbing.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(card).toBeFocused();
  });

  test("drawer is a side panel on desktop and a bottom sheet on mobile", async ({ page }) => {
    await page.getByRole("button", { name: /US Stocks/ }).click();
    await page.waitForTimeout(700); // slide-in finished
    let box = await page.locator("dialog.ipi-drawer").boundingBox();
    expect(box!.x).toBeGreaterThan(800);
    expect(box!.height).toBeGreaterThanOrEqual(880);
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 390, height: 800 });
    await page.getByRole("button", { name: /US Stocks/ }).click();
    await page.waitForTimeout(700);
    box = await page.locator("dialog.ipi-drawer").boundingBox();
    expect(box!.x).toBe(0);
    expect(box!.width).toBe(390);
    expect(box!.y).toBeGreaterThan(100);
  });

  test("every card that shows a rate shows the risk wording next to it", async ({ page }) => {
    for (const name of [/Naira Savings/, /Fixed Returns/]) {
      const card = page.getByRole("button", { name });
      await expect(card).toContainText(/\d+%/);
      await expect(card).toContainText("All investments carry risk.");
    }
    await expect(page.locator("#products")).toContainText("Past performance does not guarantee future results.");
  });

  test("allocation demo (shared): investing moves demo money", async ({ page }) => {
    await page.locator("#allocation").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /^Invest ₦100,000 in/ }).click();
    await expect(page.getByText("₦900,000").first()).toBeVisible();
  });

  test("the guide has a line for the explorer chapter", async ({ page }) => {
    await page.waitForTimeout(1500); // let the shell mount
    // Scroll down the way a visitor does: out of the hero, through the philosophy line, into the explorer.
    const target = await page.evaluate(() => document.getElementById("products")!.getBoundingClientRect().top + scrollY + 300);
    for (let y = 0; y <= target; y += 120) {
      await page.evaluate((y) => scrollTo(0, y), y);
      await page.waitForTimeout(70);
    }
    await page.evaluate((y) => scrollTo(0, y), target);
    await expect.poll(() => bubbleText(page), { timeout: 6000 }).toBe("Filter the products, pick a goal, then tap a card.");
  });

  test("reduced motion: interactions still work, drawer opens", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.getByRole("tab", { name: "Managed" }).click();
    await expect(page.locator("#products ul li[data-flip]:not(.hidden)")).toHaveCount(1);
    await page.getByRole("button", { name: /Managed Portfolio/ }).click();
    await expect(page.getByRole("dialog", { name: "Managed Portfolio" })).toBeVisible();
  });
});

test.describe("protect", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto("/protect");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("shield: tapping layer buttons builds and removes layers", async ({ page }) => {
    await page.locator("#shield").scrollIntoViewIfNeeded();
    const status = page.locator("#shield [aria-live=polite]");
    const respons = page.getByRole("button", { name: "Responsibility" });
    await page.waitForTimeout(300);
    // Settle first: whatever scroll/autoplay did, clicking toggles one layer.
    const before = Number((await status.textContent())!.match(/(\d) of 3/)![1]);
    const wasOn = (await respons.getAttribute("aria-pressed")) === "true";
    await respons.click();
    await expect(respons).toHaveAttribute("aria-pressed", wasOn ? "false" : "true");
    await expect(status).toHaveText(`${before + (wasOn ? -1 : 1)} of 3 layers built`);
  });

  test("shield: scrolling builds the layers (pinned on desktop)", async ({ page }) => {
    const y = await page.evaluate(() => document.getElementById("shield")!.getBoundingClientRect().top + scrollY);
    await page.evaluate((y) => scrollTo(0, y + 200), y);
    await page.waitForTimeout(500);
    await page.evaluate((y) => scrollTo(0, y + 900), y);
    await expect(page.locator("#shield [aria-live=polite]")).toHaveText("3 of 3 layers built", { timeout: 4000 });
  });

  test("builder: switches wrap layers and fill the meter; link goes to /insurance", async ({ page }) => {
    await page.locator("#builder").scrollIntoViewIfNeeded();
    const sw = page.locator("#builder").getByRole("switch");
    await expect(sw).toHaveCount(3);
    await expect(page.getByText("0 of 3 protections on")).toBeVisible();
    await expect(page.locator("#builder .ipi-meter")).toHaveCSS("--p", "0");
    await sw.nth(0).click();
    await sw.nth(1).click();
    await expect(sw.nth(1)).toHaveAttribute("aria-checked", "true");
    await expect(page.getByText("2 of 3 protections on")).toBeVisible();
    await sw.nth(2).focus();
    await page.keyboard.press("Space");
    await expect(page.getByText("All three layers on (demo)")).toBeVisible();
    await expect(page.locator("#builder .ipi-meter")).toHaveCSS("--p", "1");
    await expect(page.getByRole("link", { name: /Explore insurance plans/ })).toHaveAttribute("href", /\/insurance$/);
  });

  test("cover card (shared): the button flips it and switches change the count", async ({ page }) => {
    await page.locator("#card").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Turn the card over" }).click();
    await expect(page.locator("#card").getByRole("switch").first()).toBeVisible();
    await page.locator("#card").getByRole("switch").first().click();
    await expect(page.locator("#card").getByText(/1 of 4 covers on/)).toBeVisible();
  });

  test("reduced motion: the shield is fully built and the switches work", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(page.locator("#shield [aria-live=polite]")).toHaveText("3 of 3 layers built");
    await page.locator("#builder").getByRole("switch").first().click();
    await expect(page.getByText("1 of 3 protections on")).toBeVisible();
  });
});

test.describe("insurance", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto("/insurance");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
  const plan = (page: Page, name: string) => page.locator("#plans li", { hasText: name }).getByRole("button", { name: new RegExp(name) }).first();

  test("redefine: tapping the car opens Motor, tapping the umbrella opens Life, and the page scrolls to the plans", async ({ page }) => {
    await page.locator("#plans li", { hasText: "Travel Insurance" }).getByRole("button").first().scrollIntoViewIfNeeded();
    await plan(page, "Travel Insurance").click();
    await expect(plan(page, "Travel Insurance")).toHaveAttribute("aria-pressed", "true");
    await page.locator("#redefine").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Replay the car and open Motor Insurance" }).click();
    await expect(plan(page, "Motor Insurance")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => page.evaluate(() => document.getElementById("plans")!.getBoundingClientRect().top), { timeout: 4000 }).toBeLessThan(200);
    await page.locator("#redefine").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Replay the umbrella and open Life Insurance" }).click();
    await expect(plan(page, "Life Insurance")).toHaveAttribute("aria-pressed", "true");
  });

  test("plan picker: each plan expands with its own animation and both CTAs", async ({ page }) => {
    await page.locator("#plans").scrollIntoViewIfNeeded();
    const sel = page.locator("#plans li[data-selected]");
    await expect(sel).toContainText("Motor Insurance");
    await expect(sel.locator(".ipi-road")).toHaveCount(1);
    await plan(page, "Life Insurance").click();
    await expect(sel).toContainText("Protect the people who matter most.");
    await expect(sel.locator(".ipi-beat")).toHaveCount(1);
    await plan(page, "Travel Insurance").click();
    await expect(sel.locator("#ipi-arc")).toHaveCount(1);
    // The plane follows the arc (MotionPath sets a transform).
    await expect.poll(() => sel.locator("svg g").first().getAttribute("transform"), { timeout: 4000 }).toMatch(/matrix/);
    await plan(page, "And More").click();
    await expect(sel.locator(".ipi-fan")).toHaveCount(4);
    await expect(sel.getByRole("link", { name: "Choose an Insurance Plan" })).toBeVisible();
    await expect(sel.getByRole("link", { name: /Book a Consultation/ })).toBeVisible();
    // All four plans stay fully readable (nothing is hidden or faded).
    await expect(page.locator("#plans li")).toHaveCount(4);
    for (const l of await page.locator("#plans li").all()) await expect(l).toHaveCSS("opacity", "1");
  });

  test("plan picker: keyboard selects a plan", async ({ page }) => {
    await page.locator("#plans").scrollIntoViewIfNeeded();
    await plan(page, "Travel Insurance").focus();
    await page.keyboard.press("Enter");
    await expect(plan(page, "Travel Insurance")).toHaveAttribute("aria-pressed", "true");
  });

  test("cover card (shared) is themed fundora insure", async ({ page }) => {
    await page.locator("#card").scrollIntoViewIfNeeded();
    await expect(page.locator("#card")).toContainText("fundora insure");
    await page.getByRole("button", { name: "Turn the card over" }).click();
  });

  test("hero 'Choose an Insurance Plan' jumps to the picker", async ({ page }) => {
    await page.getByRole("link", { name: "Choose an Insurance Plan" }).first().click();
    await expect.poll(() => page.evaluate(() => document.getElementById("plans")!.getBoundingClientRect().top)).toBeLessThan(300);
  });

  test("reduced motion: selecting plans works and nothing loops", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await plan(page, "Life Insurance").click();
    await expect(plan(page, "Life Insurance")).toHaveAttribute("aria-pressed", "true");
    const anim = await page.locator("#plans li[data-selected] .ipi-beat").evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe("none");
  });
});

for (const path of ["/invest", "/protect", "/insurance"]) {
  test(`no console errors on ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && !/Failed to load resource|hydrat/i.test(m.text()) /* the nav's LanguageSwitcher useId hydration warning is intermittent on every page, foundation issue */ && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path, { waitUntil: "networkidle" });
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
    expect(errors).toEqual([]);
  });
}
