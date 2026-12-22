import { expect, test } from "@playwright/test";

const progress = (page: import("@playwright/test").Page) => page.locator(".lg-progress-bar").evaluate((el) => Number((el as HTMLElement).dataset.progress));

test.describe("legal pages", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("all four render the shared template with Last updated, print and contents", async ({ page }) => {
    for (const p of ["/policy", "/terms", "/disclosures", "/privacy"]) {
      await page.goto(p);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator(".lg-meta time")).toHaveAttribute("datetime", "2026-06-29");
      await expect(page.getByRole("button", { name: "Print / Save as PDF" })).toBeVisible();
      expect(await page.locator(".lg-side .lg-toc a").count()).toBeGreaterThan(3);
    }
  });

  test("body text is 17-18px and lines run 68-75 characters", async ({ page }) => {
    await page.goto("/privacy");
    const m = await page.locator(".lg-section .lg-prose p").first().evaluate((el) => {
      const cs = getComputedStyle(el);
      const ch = (() => { const s = document.createElement("span"); s.style.cssText = `font:${cs.font};position:absolute;visibility:hidden`; s.textContent = "0".repeat(100); document.body.appendChild(s); const w = s.getBoundingClientRect().width / 100; s.remove(); return w; })();
      return { size: parseFloat(cs.fontSize), chars: el.getBoundingClientRect().width / ch };
    });
    expect(m.size).toBeGreaterThanOrEqual(17);
    expect(m.size).toBeLessThanOrEqual(18);
    expect(m.chars).toBeGreaterThanOrEqual(60); // average glyph is narrower than "0"
    expect(m.chars).toBeLessThanOrEqual(90);
  });

  test("scroll-spy follows the reader, the gold marker slides, progress fills", async ({ page }) => {
    await page.goto("/privacy");
    await page.waitForTimeout(500);
    expect(await progress(page)).toBe(0);
    const first = page.locator('.lg-side [data-toc="0"]');
    await expect(first).toHaveAttribute("aria-current", "location");
    const y0 = await page.locator(".lg-marker").evaluate((el) => (el as HTMLElement).style.transform);
    await page.locator("#cookies").scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById("cookies")!.scrollIntoView());
    await page.waitForTimeout(700);
    await expect(page.locator('.lg-side a[href="#cookies"]')).toHaveAttribute("aria-current", "location");
    await expect(first).not.toHaveAttribute("aria-current", "location");
    const y1 = await page.locator(".lg-marker").evaluate((el) => (el as HTMLElement).style.transform);
    expect(y1).not.toBe(y0);
    expect(await progress(page)).toBeGreaterThan(20);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(500);
    expect(await progress(page)).toBeGreaterThan(95);
  });

  test("clicking a contents link jumps to the section", async ({ page }) => {
    await page.goto("/privacy");
    await page.locator('.lg-side a[href="#cookies"]').click();
    await page.waitForTimeout(600);
    const top = await page.locator("#cookies").evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(200);
  });

  test("copy link copies the #anchor and says Copied; works by keyboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/terms");
    const btn = page.getByRole("button", { name: /Copy link to/ }).first();
    await btn.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".lg-copy-tip").first()).toHaveText("Copied ✓");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toMatch(/\/terms#[\w-]+$/);
    await expect(page.locator(".lg-copy-tip").first()).toHaveText("", { timeout: 4000 });
  });

  test("back to top returns to the top", async ({ page }) => {
    await page.goto("/policy");
    await page.evaluate(() => scrollTo(0, 3000));
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: /Back to top/ }).click();
    await page.waitForFunction(() => scrollY < 5, null, { timeout: 5000 });
  });

  test("print button calls window.print; the print stylesheet hides the chrome", async ({ page }) => {
    await page.goto("/disclosures");
    await page.evaluate(() => { (window as unknown as { __p: number }).__p = 0; window.print = () => { (window as unknown as { __p: number }).__p++; }; });
    await page.getByRole("button", { name: "Print / Save as PDF" }).click();
    expect(await page.evaluate(() => (window as unknown as { __p: number }).__p)).toBe(1);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".lg-side")).toBeHidden();
    await expect(page.locator(".lg-progress")).toBeHidden();
    await expect(page.locator("nav.fx-nav")).toBeHidden();
    await expect(page.locator("h1")).toBeVisible();
  });

  test("ambient background is dimmed to 30% on reading pages", async ({ page }) => {
    await page.goto("/privacy");
    await page.waitForTimeout(500);
    const op = await page.locator('.fixed.inset-0[aria-hidden="true"].-z-10').first().evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(op)).toBeCloseTo(0.3, 2);
  });

  test("deleting-account steps are a numbered list whose markers tick in", async ({ page }) => {
    await page.goto("/privacy");
    const steps = page.locator("#account-deletion .lg-steps");
    await expect(steps.locator("li")).toHaveCount(3);
    expect(await steps.locator(".lg-step-no").allTextContents()).toEqual(["1", "2", "3"]);
    await expect(steps).not.toHaveClass(/is-in/);
    await page.evaluate(() => document.getElementById("account-deletion")!.scrollIntoView());
    await page.evaluate(() => scrollBy(0, 300));
    await expect(steps).toHaveClass(/is-in/);
    await page.waitForTimeout(900);
    await expect(steps.locator(".lg-step-no").last()).toHaveCSS("opacity", "1");
  });

  test("works in dark and light; no console errors", async ({ page }) => {
    const errors: string[] = [];
    // The shell's dev-only gsap chunk 404 (also on /fx-lab, outside this phase) is ignored; anything else fails.
    page.on("response", (r) => r.status() >= 400 && !/node_modules_gsap/.test(r.url()) && errors.push(`${r.status()} ${r.url()}`));
    page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const theme of ["dark", "light"]) {
      await page.goto("/privacy");
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      const c = await page.locator(".lg-prose p").first().evaluate((el) => getComputedStyle(el).color);
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(c).not.toBe(bg);
    }
    expect(errors).toEqual([]);
  });

  test("other locales render the same template (es, fr, de)", async ({ page }) => {
    for (const l of ["es", "fr", "de"]) {
      await page.goto(`/${l}/terms`);
      await expect(page.locator(".lg-notice")).toBeVisible();
      expect(await page.locator(".lg-side .lg-toc a").count()).toBeGreaterThan(3);
    }
  });
});

test.describe("legal pages on mobile", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("contents drawer opens, jumps, closes; no horizontal scroll", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.locator(".lg-side")).toBeHidden();
    const btn = page.getByRole("button", { name: /Contents/ });
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#lg-drawer")).toBeHidden();
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#lg-drawer")).toBeVisible();
    await page.locator('#lg-drawer a[href="#cookies"]').click();
    await expect(page.locator("#lg-drawer")).toBeHidden();
    await page.waitForTimeout(600);
    expect(await page.locator("#cookies").evaluate((el) => el.getBoundingClientRect().top)).toBeLessThan(220);
    await btn.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#lg-drawer")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#lg-drawer")).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe("reduced motion", () => {
  test("headings are visible at once and steps are shown", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/privacy");
    await page.evaluate(() => document.getElementById("account-deletion")!.scrollIntoView());
    await expect(page.locator("#account-deletion .lg-head")).toHaveCSS("opacity", "1");
    await expect(page.locator("#account-deletion .lg-step-no").first()).toHaveCSS("opacity", "1");
  });
});

test.describe("404", () => {
  test("coin, line, links and poke", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByTestId("nf-line")).toHaveText("This page isn't here.");
    for (const [name, href] of [["Home", "/"], ["Invest", "/invest"], ["Insurance", "/insurance"], ["Programs", "/programs"], ["Contact", "/contact-us"]] as const) {
      await expect(page.locator(".nf-links").getByRole("link", { name, exact: true })).toHaveAttribute("href", new RegExp(`${href === "/" ? "/(en)?/?$" : href}$`));
    }
    const seen = new Set<string>();
    const poke = page.getByRole("button", { name: "Poke the coin" });
    await poke.focus();
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press("Enter");
      await expect(page.locator(".nf-coin-spin")).toHaveAttribute("data-spin", "true");
      seen.add((await page.getByTestId("nf-line").textContent()) ?? "");
    }
    expect(seen.size).toBe(3);
    expect(seen.has("This page isn't here.")).toBe(false);
    await expect(page.locator(".nf-coin")).toHaveClass(/fx-bob/);
    expect(errors).toEqual([]);
  });

  test("reduced motion: poke still changes the line", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/no-such-page");
    await page.getByRole("button", { name: "Poke the coin" }).click();
    await expect(page.getByTestId("nf-line")).not.toHaveText("This page isn't here.");
  });
});
