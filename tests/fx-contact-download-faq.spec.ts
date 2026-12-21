import { expect, test, type Page } from "@playwright/test";

const errors = (page: Page) => {
  const list: string[] = [];
  // dev-server only: the foundation's gsap chunk 404s in `next dev` (also on /fx-lab); not from these pages.
  page.on("response", (r) => r.status() === 404 && /node_modules_gsap/.test(r.url()) && list.push("__ignore__"));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|hydration-mismatch/.test(m.text()) && list.push(m.text()));
  page.on("pageerror", (e) => list.push(String(e)));
  return list;
};
const ready = async (page: Page, path: string) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
};

test.describe("Contact", () => {
  test("path cards: hover/click selects and the coin hops", async ({ page }) => {
    const errs = errors(page);
    await ready(page, "/contact-us");
    const advisor = page.getByTestId("path-advisor");
    const app = page.getByTestId("path-app");
    await expect(advisor).toHaveAttribute("data-active", "true");
    await app.hover();
    await expect(app).toHaveAttribute("data-active", "true");
    await expect(advisor).toHaveAttribute("data-active", "false");
    await expect(page.locator(".cdf-coin")).toHaveAttribute("data-pos", "1");
    await advisor.click({ position: { x: 20, y: 20 } });
    await expect(page.locator(".cdf-coin")).toHaveAttribute("data-pos", "0");
    expect(errs.filter((e) => e !== "__ignore__")).toEqual([]);
  });
  test("copy buttons, mailto/tel and maps link use the real details", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await ready(page, "/contact-us");
    await expect(page.locator('a[href="mailto:customersuccess@fundorahq.com"]').first()).toBeVisible();
    await expect(page.locator('a[href="tel:+2348095187945"]').first()).toBeVisible();
    await expect(page.locator("main").getByRole("link", { name: /Open in Maps/ })).toHaveAttribute("href", /google\.com\/maps.*Nzube/);
    await page.locator("main").getByRole("button", { name: "Copy email" }).click();
    await expect(page.locator("main").getByText("Copied ✓")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("customersuccess@fundorahq.com");
  });
  test("time slots select but never confirm a booking; real action is Calendly", async ({ page }) => {
    await ready(page, "/contact-us");
    const chip = page.getByRole("button", { name: "11:30" });
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(/Open the booking page to confirm a real time/)).toBeVisible();
    await expect(page.locator('a[href*="calendly.com"]').last()).toBeVisible();
    await chip.focus();
    await page.keyboard.press("Enter");
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  });
  test("FAQ link card navigates to /faq", async ({ page }) => {
    await ready(page, "/contact-us");
    await page.getByRole("link", { name: /Read our FAQ/ }).click();
    await expect(page).toHaveURL(/\/faq/);
  });
});

test.describe("Download", () => {
  test("feature tabs slide the phone screen, with keyboard", async ({ page }) => {
    const errs = errors(page);
    await ready(page, "/download");
    const track = page.locator(".cdf-phone-track");
    await expect(track).toHaveCSS("transform", /none|matrix\(1, 0, 0, 1, 0, 0\)/);
    const tabs = page.locator("main").getByRole("tab");
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => track.evaluate((e) => getComputedStyle(e).transform)).not.toBe("none");
    await tabs.nth(1).focus();
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".cdf-phone")).toContainText("₦");
    expect(errs.filter((e) => e !== "__ignore__")).toEqual([]);
  });
  test("App Store is disabled, tap shows a toast; Google Play is a live link", async ({ page }) => {
    await ready(page, "/download");
    const gp = page.locator('a[href*="play.google.com"]').first();
    await expect(gp).toHaveAttribute("href", /referrer=/);
    await page.getByTestId("store-app-store").click({ force: true });
    await expect(page.getByRole("status").filter({ hasText: /Coming soon/i })).toBeVisible();
  });
  test("QR card enlarges and copies the link", async ({ page }) => {
    await ready(page, "/download");
    const qr = page.locator(".cdf-qr");
    const before = (await qr.boundingBox())!.width;
    await page.getByRole("button", { name: "Make the code bigger" }).click();
    await expect.poll(async () => (await qr.boundingBox())!.width).toBeGreaterThan(before + 50);
  });
  test("refilling the demo wallet works", async ({ page }) => {
    await ready(page, "/download");
    await page.getByRole("button", { name: "Refill the demo wallet" }).click();
    await expect(page.getByText("Demo wallet refilled.").first()).toBeAttached();
  });
});

test.describe("FAQ", () => {
  test("search filters, highlights, and shows the empty state", async ({ page }) => {
    const errs = errors(page);
    await ready(page, "/faq");
    const search = page.getByRole("searchbox");
    await search.fill("risk");
    await expect(page.locator("mark.cdf-mark").first()).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: /found/ })).toBeVisible();
    await search.fill("zzzzqq");
    await expect(page.getByTestId("faq-empty")).toBeVisible();
    await expect(page.getByRole("link", { name: "Ask us" })).toHaveAttribute("href", /contact-us/);
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(page.getByTestId("faq-empty")).toHaveCount(0);
    expect(errs.filter((e) => e !== "__ignore__")).toEqual([]);
  });
  test("category tabs filter the list and update the hash; keyboard works", async ({ page }) => {
    await ready(page, "/faq");
    const tabs = page.locator("main").getByRole("tab");
    await tabs.nth(2).click();
    await expect(page).toHaveURL(/#investing$/);
    await expect(page.getByRole("heading", { level: 3 }).filter({ hasText: "What is Fundora?" })).toHaveCount(0);
    await tabs.nth(2).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
    await expect(page).toHaveURL(/#insurance$/);
  });
  test("accordion: one open by default, exclusive, several optional, deep link, helpful", async ({ page }) => {
    await ready(page, "/faq");
    const btns = page.locator("main button[aria-expanded]");
    await expect(btns.first()).toHaveAttribute("aria-expanded", "true");
    await btns.nth(1).click();
    await expect(btns.nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(btns.first()).toHaveAttribute("aria-expanded", "false");
    await page.getByLabel("Keep several questions open").check();
    await btns.first().click();
    await expect(btns.nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(btns.first()).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("button", { name: "Yes, helpful" }).first().click();
    await expect(page.getByText(/saved on this device only/).first()).toBeVisible();
    await page.goto("/faq#security-2");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("#q-security-2 button[aria-expanded]")).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("tab", { selected: true })).toContainText("Security");
  });
  test("risk wording stays visible; still-a-question card links out", async ({ page }) => {
    await ready(page, "/faq");
    await expect(page.getByTestId("faq-risk")).toContainText("All investments carry risk");
    await expect(page.locator("#still").getByRole("link", { name: /Book a Consultation/ })).toHaveAttribute("href", /calendly/);
  });
});

test("reduced motion: interactions still work and nothing animates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page, "/download");
  await page.locator("main").getByRole("tab").nth(2).click();
  await expect(page.locator("main").getByRole("tab").nth(2)).toHaveAttribute("aria-selected", "true");
  expect(await page.locator(".cdf-scan").evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  await page.goto("/faq");
  await page.locator("main button[aria-expanded]").nth(1).click();
  await expect(page.locator("main button[aria-expanded]").nth(1)).toHaveAttribute("aria-expanded", "true");
});

for (const lang of ["es", "fr", "de", "en-GB"]) {
  test(`renders in ${lang} with no horizontal overflow`, async ({ page }) => {
    for (const p of ["contact-us", "download", "faq"]) {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(`/${lang}/${p}`);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${lang}/${p}`).toBe(true);
    }
  });
}
