import { expect, test, type Page } from "@playwright/test";

// Floating chrome must never cover a link, button, form control or heading text.
// This recomputes geometry from the DOM at every scroll step, independent of the
// app's own bubble-placement code.
const PAGES = ["/fx-lab", "/", "/about", "/invest", "/protect", "/insurance", "/programs", "/contact-us", "/download", "/faq", "/privacy", "/terms", "/policy", "/disclosures", "/no-such-page"];
const WIDTHS = [360, 390, 768, 1024, 1440, 1920];

type Hit = { floating: string; covers: string };

async function measure(page: Page, only: "transient" | "all"): Promise<Hit[]> {
  return page.evaluate((only) => {
    const SEL = 'a[href],button,input,select,textarea,summary,[role="button"],[role="tab"],h1,h2,h3,h4';
    const rect = (el: Element) => el.getBoundingClientRect();
    const inter = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const floats: { name: string; el: Element }[] = [];
    const bubble = document.querySelector("[data-float] div[data-placement]") as HTMLElement | null;
    if (bubble && bubble.style.visibility !== "hidden") floats.push({ name: "bubble", el: bubble });
    const card = document.querySelector('[data-float] section[aria-label="Demo wallet"]');
    // A visitor-opened modal dialog may take over the screen; everything else must not cover content.
    if (card && card.getAttribute("role") !== "dialog" && (card as HTMLElement).style.visibility !== "hidden") floats.push({ name: "wallet-card", el: card });
    if (only === "all") document.querySelectorAll("[data-float-item]").forEach((el, i) => floats.push({ name: `item:${(el.getAttribute("aria-label") ?? el.tagName).slice(0, 24)}#${i}`, el }));
    const out: { floating: string; covers: string }[] = [];
    const vh = innerHeight;
    // Independent of the app: every element with its own text at 22px or more counts as a headline, whatever its tag.
    const prominent: Element[] = [...document.querySelectorAll("body *")].filter((el) => !el.closest("[data-float]") && !el.closest("nav") && !el.closest('[aria-hidden="true"]') /* decorative, e.g. the outlined "01" */ && parseFloat(getComputedStyle(el).fontSize) >= 22 && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()));
    for (const f of floats) {
      const fr = rect(f.el);
      if (fr.width < 2 || fr.height < 2) continue;
      for (const el of document.querySelectorAll(SEL)) {
        if (el.closest("[data-float]") || el.closest("nav")) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        let rects: DOMRect[];
        if (/^H[1-4]$/.test(el.tagName)) {
          const r = document.createRange();
          r.selectNodeContents(el);
          rects = [...r.getClientRects()];
        } else rects = [rect(el)];
        for (const r of rects) {
          if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh) continue;
          if (inter(fr, r)) out.push({ floating: f.name, covers: `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30)}"` });
        }
      }
      for (const el of prominent) {
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        for (const node of el.childNodes) {
          if (node.nodeType !== 3 || !node.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) {
            if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh) continue;
            if (inter(fr, r)) out.push({ floating: f.name, covers: `${el.tagName.toLowerCase()}(large text) "${(node.textContent ?? "").trim().slice(0, 30)}"` });
          }
        }
      }
    }
    return out;
  }, only);
}

for (const path of PAGES) {
  for (const w of WIDTHS) {
    test(`no overlap: ${path} @${w}`, async ({ browser }) => {
      const h = w < 700 ? 800 : 900;
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(path, { waitUntil: "load" });
      await page.waitForTimeout(1200);
      const failures: string[] = [];
      const soft = new Set<string>();
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      let step = 0;
      for (let y = 0; y < total; y += Math.round(h * 0.7), step++) {
        await page.evaluate((y) => scrollTo(0, y), y);
        await page.waitForTimeout(150);
        // Hero rule: (idle, before any interaction) over a hero the single Fundora icon is just the coin (no balance) and no wallet card is open.
        if (await page.evaluate(() => { const hero = document.querySelector("[data-fx-hero]"); if (!hero) return false; const r = hero.getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight - 80; })) {
          const walletVisible = await page.locator('section[aria-label="Demo wallet"]').count();
          const iconText = await page.locator("button[data-float-item][aria-expanded]").first().innerText().catch(() => "");
          if (walletVisible || iconText.includes("₦")) failures.push(`y=${y} wallet pill or card visible over hero`);
        }
        // Open the wallet card at every step (tap the single icon); the guide bubble appears by itself when a chapter changes.
        const pill = page.locator('button[data-float-item][aria-expanded="false"]');
        if (await pill.count()) await pill.click({ force: true }).catch(() => {});
        await page.waitForTimeout(250);
        for (const hit of await measure(page, "transient")) failures.push(`y=${y} ${hit.floating} covers ${hit.covers}`);
        for (const hit of await measure(page, "all")) soft.add(`${hit.floating} -> ${hit.covers}`);
        // Dismiss the way a visitor would (Escape closes the card, or its modal fallback)
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
      }
      // Persistent items (coin, pill, Book) are informational while scrolling: logged, not failed.
      test.info().annotations.push({ type: "persistent-overlaps", description: [...soft].slice(0, 6).join(" | ") || "none" });
      await page.keyboard.press("Escape");
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(400);
      // On a page with a hero, nothing floating may sit on the hero's own links and buttons at the top.
      if (await page.locator("[data-fx-hero]").count()) {
        const heroControls = await page.evaluate(() => {
          const hero = document.querySelector("[data-fx-hero]")!;
          return [...hero.querySelectorAll("a[href],button")].map((el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, name: (el.textContent ?? "").trim().slice(0, 30) }; });
        });
        const items = await page.evaluate(() => [...document.querySelectorAll("[data-float-item]")].map((el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
        for (const c of heroControls) for (const f of items) if (f.l < c.r && f.r > c.l && f.t < c.b && f.b > c.t) failures.push(`TOP floating item covers hero control "${c.name}"`);
      }
      expect(failures, failures.slice(0, 8).join("\n")).toEqual([]);
      await ctx.close();
    });
  }
}
