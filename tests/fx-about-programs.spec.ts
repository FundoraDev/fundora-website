import { expect, test, type Page } from "@playwright/test";

// About and Programs chapters: every interaction changes something visible, works from
// the keyboard, and survives reduced motion.
const errors = (page: Page) => {
  const list: string[] = [];
  page.on("pageerror", (e) => list.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/404|Failed to load resource|Change language/.test(m.text()) && list.push(m.text()));
  return list;
};
const lock = (page: Page) => page.locator(".ap-vault").evaluate((el) => (el as HTMLElement).style.getPropertyValue("--lock") || getComputedStyle(el).getPropertyValue("--lock"));

test.describe("About", () => {
  test("vault button locks and unlocks, beliefs highlight", async ({ page }) => {
    const errs = errors(page);
    await page.goto("/about");
    const btn = page.getByRole("button", { name: /Lock the vault|Unlock the vault/ });
    await btn.scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", { name: "Lock the vault" })).toBeVisible({ timeout: 8000 }); // opened on scroll
    await page.getByRole("button", { name: "Lock the vault" }).click();
    await expect(page.getByRole("button", { name: "Unlock the vault" })).toBeVisible();
    await expect.poll(async () => parseFloat(await lock(page)), { timeout: 4000 }).toBeGreaterThan(0.95);
    await page.getByRole("button", { name: "Unlock the vault" }).click();
    await expect.poll(async () => parseFloat(await lock(page)), { timeout: 4000 }).toBeLessThan(0.05);
    const belief = page.getByRole("button", { name: /Good advice should reduce anxiety/ });
    await belief.click();
    await expect(belief).toHaveAttribute("aria-pressed", "true");
    expect(errs).toEqual([]);
  });

  test("mission pillars light a region pulse and show their line", async ({ page }) => {
    await page.goto("/about");
    const p3 = page.getByRole("button", { name: /Robust wealth and risk protection/ });
    await p3.scrollIntoViewIfNeeded();
    await p3.click();
    await expect(p3).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('.ap-pin[data-on="true"]')).toHaveCount(1);
    await expect(page.locator(".ap-pin").nth(2)).toHaveAttribute("data-on", "true");
    await expect(page.locator('p[aria-live="polite"]', { hasText: "Robust wealth and risk protection" })).toBeVisible();
  });

  test("vision: Build the vision stacks coins, Million-Dollar phrase too, then restarts", async ({ page }) => {
    await page.goto("/about");
    const build = page.getByRole("button", { name: "Build the vision" });
    await build.scrollIntoViewIfNeeded();
    await build.click();
    await expect(page.locator("[data-coin]")).toHaveCount(1);
    await page.getByRole("button", { name: /Million-Dollar/ }).click();
    await expect(page.locator("[data-coin]")).toHaveCount(2);
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /Build the vision/ }).click();
    await expect(page.getByRole("button", { name: "Start again" })).toBeVisible();
    await page.getByRole("button", { name: "Start again" }).click();
    await expect(page.locator("[data-coin]")).toHaveCount(0);
  });

  test("how we work: next/previous, keyboard, Play all four", async ({ page }) => {
    await page.goto("/about");
    const next = page.getByRole("button", { name: "Next principle" });
    await next.scrollIntoViewIfNeeded();
    const cur = page.locator('[data-step][aria-current="true"]');
    await expect(cur).toContainText("Clarity First");
    await next.click();
    await expect(cur).toContainText("Structure Always");
    await page.getByRole("button", { name: "Previous principle" }).click();
    await expect(cur).toContainText("Clarity First");
    await cur.focus();
    await page.keyboard.press("ArrowDown");
    await expect(cur).toContainText("Structure Always");
    await page.getByRole("button", { name: "Play all four" }).click();
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    await expect(cur).toContainText("Protection Matters", { timeout: 6000 });
    await page.getByRole("button", { name: "Pause" }).click();
  });

  test("leadership: Read more reveals the second paragraph", async ({ page }) => {
    await page.goto("/about");
    const more = page.getByRole("button", { name: "Read more" });
    await more.scrollIntoViewIfNeeded();
    await expect(page.getByText("He is known for his calm")).toBeHidden();
    await more.click();
    await expect(page.getByText("He is known for his calm")).toBeVisible();
    await expect(page.getByRole("button", { name: "Read less" })).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("link", { name: "Dr. Seyi Abiodun on Instagram" })).toHaveAttribute("href", /instagram\.com\/seyideassistant/);
  });

  test("reduced motion: vault stays open, interactions still work", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");
    await expect(page.getByRole("button", { name: "Lock the vault" })).toBeVisible();
    await page.getByRole("button", { name: "Lock the vault" }).click();
    await expect(page.getByRole("button", { name: "Unlock the vault" })).toBeVisible();
    await page.getByRole("button", { name: "Next principle" }).click();
    await expect(page.locator('[data-step][aria-current="true"]')).toContainText("Structure Always");
  });
});

test.describe("Programs", () => {
  test("FACAP checklist ticks in and toggles", async ({ page }) => {
    const errs = errors(page);
    await page.goto("/programs");
    const items = page.getByRole("checkbox");
    await items.first().scrollIntoViewIfNeeded();
    await expect(items.first()).toHaveAttribute("aria-checked", "true", { timeout: 6000 });
    await items.first().click();
    await expect(items.first()).toHaveAttribute("aria-checked", "false");
    await items.first().focus();
    await page.keyboard.press("Space");
    await expect(items.first()).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("link", { name: /Register for the next FACAP cohort/ })).toHaveAttribute("href", /linktr\.ee/);
    expect(errs).toEqual([]);
  });

  test("framework wheel: tap rotates the area to the top and swaps the card; arrow keys work", async ({ page }) => {
    await page.goto("/programs");
    const wheel = page.getByRole("group", { name: "FACAP wealth framework areas" });
    await wheel.scrollIntoViewIfNeeded();
    const card = page.locator('[aria-live="polite"]', { hasText: "Framework area" });
    await expect(card).toContainText("Framework area 1 of 4");
    await wheel.getByRole("button", { name: "Protection" }).click();
    await expect(card).toContainText("Framework area 3 of 4");
    await expect(card.getByRole("heading", { name: "Protection" })).toBeVisible();
    await expect(card.locator('[data-todo="content"]')).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(card).toContainText("Framework area 4 of 4");
  });

  test("wheel keeps 96px clear of the intro text at every width", async ({ page }) => {
    // The wheel's spacing is pure CSS, so resize the one page instead of reloading it six times.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/programs");
    await expect(page.locator(".ap-wheel")).toBeAttached();
    for (const w of [360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(250);
      const gap = await page.evaluate(() => {
        const intro = document.querySelector("#framework p.ap-lead")!.getBoundingClientRect();
        const wheel = document.querySelector(".ap-wheel")!.getBoundingClientRect();
        const nodes = [...document.querySelectorAll(".ap-node")].map((n) => n.getBoundingClientRect().top);
        return Math.min(...nodes, wheel.top) - intro.bottom;
      });
      expect(gap, `width ${w}`).toBeGreaterThanOrEqual(96);
    }
  });

  test("chooser highlights the matching row and scrolls to it", async ({ page }) => {
    await page.goto("/programs");
    const choose = page.getByRole("button", { name: /Choose Private Wealth Advisory/ });
    await choose.scrollIntoViewIfNeeded();
    await choose.click();
    const row = page.locator("#program-pwa");
    await expect(row).toHaveAttribute("data-rec", "true");
    await expect(row.getByText("Recommended for you")).toBeVisible();
    await expect.poll(async () => page.evaluate(() => { const r = document.getElementById("program-pwa")!.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), { timeout: 5000 }).toBe(true);
    await page.getByRole("button", { name: /Choose FACAP/ }).scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /Choose FACAP/ }).click();
    await expect(page.locator("#facap").getByText("Recommended for you")).toBeVisible();
    await expect(row).toHaveAttribute("data-rec", "false");
  });

  test("offering rows: bullets tick in and CTAs book via Calendly", async ({ page }) => {
    await page.goto("/programs");
    const row = page.locator("#program-consultation");
    await row.scrollIntoViewIfNeeded();
    await expect(row.locator('.ap-check[data-on="true"]')).toHaveCount(4, { timeout: 6000 });
    await expect(row.getByRole("link", { name: /Book a Consultation/ })).toHaveAttribute("href", /calendly\.com/);
  });

  test("reduced motion: checklist ticked at once, chooser still works", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/programs");
    const first = page.getByRole("checkbox").first();
    await first.scrollIntoViewIfNeeded();
    await expect(first).toHaveAttribute("aria-checked", "true", { timeout: 2000 });
    await page.getByRole("button", { name: /Choose Business Consulting/ }).click();
    await expect(page.locator("#program-business")).toHaveAttribute("data-rec", "true");
  });
});

test("flag-off routes are covered by the build check; localized pages render", async ({ page }) => {
  for (const p of ["/en-GB/about", "/es/programs", "/fr/about", "/de/programs"]) {
    const res = await page.goto(p);
    expect(res?.status(), p).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
  }
});
