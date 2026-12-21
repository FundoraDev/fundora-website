import { expect, test } from "@playwright/test";

// Keyboard walk: Tab through each page. Focus must keep moving (no trap), only land on
// elements that are actually on screen, and every focused control must show a visible indicator.
const PAGES = ["/", "/about", "/invest", "/protect", "/insurance", "/programs", "/contact-us", "/download", "/faq", "/privacy", "/no-such-page"];

for (const theme of ["dark", "light"] as const) {
  for (const path of PAGES) {
    test(`keyboard: ${path} (${theme})`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: theme, viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(path);
      await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
      await page.waitForTimeout(600);
      const seen: string[] = [];
      const problems: string[] = [];
      for (let i = 0; i < 140; i++) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          if (el.tagName.toLowerCase().startsWith("nextjs-")) return null; // the Next.js dev error overlay (dev builds only)
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== "none");
          const vis = cs.visibility !== "hidden" && cs.display !== "none" && r.width > 0 && r.height > 0;
          // some controls show focus on a wrapper/sibling (:focus-within, label) so check ancestors too
          let wrapRing = false;
          for (let p: HTMLElement | null = el.parentElement; p && !wrapRing && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); wrapRing = (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0 && p.matches(":focus-within")) ; }
          const key = `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}[${(el.getAttribute("aria-label") || el.textContent || el.getAttribute("href") || "").trim().slice(0, 28)}]`;
          return { key, ring: !!ring || wrapRing, vis, inert: !!el.closest("[inert],[aria-hidden=true]") };
        });
        if (!info) continue;
        if (seen[seen.length - 1] === info.key && seen.filter((k) => k === info.key).length > 3) { problems.push(`stuck on ${info.key}`); break; }
        seen.push(info.key);
        if (!info.vis) problems.push(`focus on invisible element ${info.key}`);
        if (info.inert) problems.push(`focus inside inert/aria-hidden ${info.key}`);
        if (!info.ring) problems.push(`no visible focus indicator on ${info.key}`);
      }
      expect(new Set(seen).size, "focus should travel through many controls").toBeGreaterThan(8);
      expect([...new Set(problems)].slice(0, 8), [...new Set(problems)].join("\n")).toEqual([]);
      await ctx.close();
    });
  }
}
