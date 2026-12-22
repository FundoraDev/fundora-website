import { expect, test } from "@playwright/test";

// READ-ONLY check of the live chain: admin setting -> public endpoint -> website. It changes nothing.
// It asks the admin what season is on, then requires the website to show exactly that (lights and greeting
// when a season is on, none when off). A change reaches the site within about a minute, so it retries.
//   FX_URL=https://staging.fundorahq.com \
//   FESTIVE_ADMIN=https://fundora-admin-staging-eta.vercel.app \
//   npx playwright test tests/fx-festive-live.spec.ts
const ADMIN = process.env.FESTIVE_ADMIN;
test.skip(!ADMIN, "set FESTIVE_ADMIN to the admin's base URL");

const GREETING: Record<string, RegExp> = {
  "new-year": /Happy New Year/, easter: /Happy Easter/, ramadan: /Ramadan Kareem/, "eid-al-fitr": /Eid Mubarak/, "eid-al-adha": /Eid Mubarak/,
  mawlid: /blessed Mawlid/, "workers-day": /Workers' Day/, "childrens-day": /Children's Day/, "democracy-day": /Democracy Day/,
  "independence-day": /Independence Day/, christmas: /Merry Christmas/,
};

test("the website shows exactly the season the admin has switched on", async ({ page }) => {
  test.setTimeout(240_000);
  const { season } = (await (await fetch(`${ADMIN}/api/public/festive`)).json()) as { season: string | null };
  console.log(`admin says: ${season ?? "no season (festive mode off)"}`);
  // the page is regenerated in the background after the cache expires: the first views may still be the old state
  let bulbs = 0;
  for (let attempt = 0; attempt < 8; attempt++) {
    await page.goto("/about", { waitUntil: "load" });
    await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
    await page.waitForTimeout(1500);
    bulbs = await page.locator("[data-bulb]").count();
    if ((season ? bulbs > 8 : bulbs === 0)) break;
    await page.waitForTimeout(12_000);
  }
  if (season) {
    expect(bulbs, "festive lights hang under the nav").toBeGreaterThan(8);
    await expect(page.locator("[data-float] div[data-placement] p").first()).toContainText(GREETING[season], { timeout: 8000 });
  } else {
    expect(bulbs, "no season on: no lights").toBe(0);
  }
  await expect(page.getByRole("button", { name: /festive/i }), "no visitor-side toggle").toHaveCount(0);
});
