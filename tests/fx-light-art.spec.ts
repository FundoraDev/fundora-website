import { expect, test } from "@playwright/test";

// Artwork drawn on black has a twin drawn on ivory for the light theme; a visitor downloads only their own.
const ART = /fx-(invest|protect|advisory)-gold(-light)?\.avif/;

for (const theme of ["light", "dark"] as const) {
  test(`${theme} theme: pillar art matches the theme and only that art is downloaded`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("fundora-theme", t), theme);
    const got = new Set<string>();
    page.on("request", (r) => { const m = decodeURIComponent(r.url()).match(ART); if (m) got.add(m[0]); });
    await page.goto("/");
    for (const name of ["Protect", "Advisory"]) {
      const tab = page.getByRole("tab", { name: new RegExp(name) }).first();
      await tab.scrollIntoViewIfNeeded();
      await tab.click();
      await page.waitForTimeout(700);
    }
    expect(got.size).toBeGreaterThan(0);
    for (const f of got) expect(f.includes("-light"), `${theme} loaded ${f}`).toBe(theme === "light");
    // the visible stage image is the right twin
    const visible = await page.locator(".hm-stage-img").evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== "none").map((e) => (e as HTMLImageElement).currentSrc));
    for (const s of visible) expect(decodeURIComponent(s).includes("-light")).toBe(theme === "light");
  });
}

test("light theme: hero photos are washed so dark text stays readable (no dark band behind the title)", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("fundora-theme", "light"));
  for (const path of ["/about", "/programs", "/faq", "/protect"]) {
    await page.goto(path);
    const bg = await page.locator("[data-fx-hero] div.-z-10").first().evaluate((e) => getComputedStyle(e).backgroundImage);
    expect(bg, path).toContain("rgba(246, 242, 233");
  }
});
