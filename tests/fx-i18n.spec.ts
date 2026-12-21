import { expect, test } from "@playwright/test";

// Layouts must survive German (and French/Spanish) string lengths: no horizontal page
// scroll, nothing pushed outside the viewport, and no button/chip whose text is clipped.
const PAGES = ["/", "/about", "/invest", "/protect", "/insurance", "/programs", "/contact-us", "/download", "/faq", "/privacy"];
const WIDTHS = [360, 768, 1440];

for (const lang of ["de", "fr", "es"]) {
  for (const w of WIDTHS) {
    test(`no overflow or clipped text: /${lang} @${w}`, async ({ browser }) => {
      test.setTimeout(300_000); // ten pages, each scrolled end to end
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      const page = await ctx.newPage();
      const problems: string[] = [];
      for (const p of PAGES) {
        await page.goto(`/${lang}${p === "/" ? "" : p}`);
        await expect(page.locator("[data-float] button[aria-expanded]").first()).toBeVisible();
        const h = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < h; y += 1000) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60); }
        await page.waitForTimeout(500);
        const found = await page.evaluate(() => {
          const out: string[] = [];
          const vw = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > vw + 1) out.push(`page scrolls sideways (${document.documentElement.scrollWidth} > ${vw})`);
          const scrolls = (el: Element | null) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const o = getComputedStyle(e).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
          for (const el of document.querySelectorAll("button, a, [role=tab], h1, h2, h3, p, li, span")) {
            const cs = getComputedStyle(el);
            if (cs.display === "none" || cs.visibility === "hidden" || el.closest("[inert],[aria-hidden=true],[data-bulb],.fx-lights,#fx-menu")) continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            // visually-hidden screen-reader text is clipped on purpose (1px box)
            if (el.closest(".sr-only") || (r.width <= 2 && r.height <= 2)) continue;
            // pushed outside the viewport (and not inside a deliberate scroller/clip)
            if ((r.right > vw + 2 || r.left < -2) && !scrolls(el.parentElement) && !el.closest("[data-float]")) {
              if (el.children.length === 0 && (el.textContent ?? "").trim()) out.push(`outside viewport: ${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30)}"`);
            }
            // text wider than its own box with overflow clipped
            if ((cs.overflowX === "hidden" || cs.textOverflow === "ellipsis") && el.scrollWidth > el.clientWidth + 2 && (el.textContent ?? "").trim() && el.children.length === 0)
              out.push(`clipped text: "${(el.textContent ?? "").trim().slice(0, 30)}"`);
          }
          return [...new Set(out)].slice(0, 6);
        });
        for (const f of found) problems.push(`${p}: ${f}`);
      }
      expect(problems, problems.join("\n")).toEqual([]);
      await ctx.close();
    });
  }
}
