import { expect, test } from "@playwright/test";

// End to end for admin-controlled festive mode, against a website started with
//   FESTIVE_API_URL=http://localhost:4999/api/public/festive FESTIVE_REVALIDATE_SECONDS=1
// and the stand-in admin endpoint (node scripts/festive-stub.mjs). Skipped otherwise.
const STUB = process.env.FX_FESTIVE_STUB;
test.skip(!STUB, "set FX_FESTIVE_STUB=http://localhost:4999 (see scripts/festive-stub.mjs)");

// The site revalidates in the background (stale-while-revalidate): the first request after the
// cache expires still gets the old value and triggers the refresh. So: change it, let the 1s
// cache expire, make one warm-up request, give the refresh a moment, and only then test.
const set = async (season: string, request: { get: (url: string) => Promise<unknown> }) => {
  await fetch(`${STUB}/__set?season=${season}`, { method: "POST" });
  await new Promise((r) => setTimeout(r, 1400));
  await request.get("/about");
  await new Promise((r) => setTimeout(r, 1200));
};

test.describe.configure({ mode: "serial" });

test("no season: no lights, no toggle", async ({ page }) => {
  await set("none", page.request);
  await page.goto("/about");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  await expect(page.locator("[data-bulb]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /festive/i })).toHaveCount(0);
});

for (const [season, shape, greeting] of [
  ["christmas", "bulb", /Merry Christmas/],
  ["new-year", "sparkle", /Happy New Year/],
  ["eid-al-fitr", "star", /Eid Mubarak/],
  ["independence-day", "sparkle", /Independence Day/],
  ["easter", "bulb", /Happy Easter/],
] as const) {
  test(`${season}: lights (${shape}) and the guide's greeting`, async ({ page }) => {
    await set(season, page.request);
    await page.goto("/about");
    await expect(page.locator("[data-bulb]").first()).toBeVisible();
    expect(await page.locator("[data-bulb]").count()).toBeGreaterThan(8);
    expect(await page.locator(".fx-lights").evaluate((el) => el.getBoundingClientRect().top)).toBe(68);
    // star/sparkle seasons draw an svg glyph, christmas/easter the round bulb
    expect(await page.locator("[data-bulb] svg").count() > 0).toBe(shape !== "bulb");
    await expect(page.locator("[data-float] div[data-placement] p").first()).toContainText(greeting, { timeout: 6000 });
    // green is not a brand colour: nothing in the light string may be green
    const colours = await page.locator("[data-bulb] *").evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor + getComputedStyle(e).borderColor));
    for (const c of colours) {
      const m = c.match(/rgba?\((\d+), (\d+), (\d+)/g)?.map((x) => x.match(/\d+/g)!.map(Number)) ?? [];
      for (const [r, g, b] of m) expect(g > r + 20 && g > b + 20, `green-ish colour ${c}`).toBe(false);
    }
  });
}

test("the greeting is said once per visit", async ({ page }) => {
  await set("christmas", page.request);
  await page.goto("/about");
  await expect(page.locator("[data-float] div[data-placement] p").first()).toContainText(/Merry Christmas/, { timeout: 6000 });
  await page.goto("/invest");
  await page.waitForTimeout(2500);
  await expect(page.locator("[data-float] div[data-placement] p", { hasText: /Merry Christmas/ })).toHaveCount(0);
});

test("changing the season in the admin changes the site within a minute, and 'none' turns it off", async ({ page }) => {
  await set("christmas", page.request);
  await page.goto("/about");
  await expect(page.locator("[data-bulb]").first()).toBeVisible();
  await set("none", page.request);
  await page.goto("/about");
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  await expect(page.locator("[data-bulb]")).toHaveCount(0);
});

const fail = async (request: { get: (url: string) => Promise<unknown> }) => {
  await fetch(`${STUB}/__set?season=__fail`, { method: "POST" });
  await new Promise((r) => setTimeout(r, 1400));
  await request.get("/about");
  await new Promise((r) => setTimeout(r, 1200));
};

test("admin down, and never seen a season: the site works with festive mode off", async ({ page }) => {
  await set("none", page.request);
  await fail(page.request);
  const res = await page.goto("/about");
  expect(res?.status()).toBe(200);
  await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
  await expect(page.locator("[data-bulb]")).toHaveCount(0);
});

test("admin goes down mid-season: the site keeps the last season it saw (no flapping), and never errors", async ({ page }) => {
  await set("christmas", page.request);
  await fail(page.request);
  const res = await page.goto("/about");
  expect(res?.status()).toBe(200);
  await expect(page.locator("[data-bulb]").first()).toBeVisible();
});
