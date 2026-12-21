import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Automated WCAG 2.x A/AA audit of every page in both themes, with the demo UI opened
// where it hides content. Axe cannot judge everything (a human with a screen reader still
// should), but it catches contrast, names, roles, landmarks and ARIA misuse.
const PAGES = ["/", "/about", "/invest", "/protect", "/insurance", "/programs", "/contact-us", "/download", "/faq", "/privacy", "/terms", "/policy", "/disclosures", "/no-such-page"];

for (const theme of ["dark", "light"] as const) {
  for (const path of PAGES) {
    test(`axe: ${path} (${theme})`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: theme, viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(path);
      await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
      // scroll through so reveal-on-scroll content is in its final state
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 700) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(120); }
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(800);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes[0].target.join(" ")}`);
      expect(summary, summary.join("\n")).toEqual([]);
      await ctx.close();
    });
  }
}
