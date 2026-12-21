"use client";
// Collision check for floating chrome: does this rectangle cover a link, button,
// form control or the text of a heading? Used to place (or hide) the guide bubble.
const INTERACTIVE = 'a[href],button,input,select,textarea,summary,[role="button"],[role="tab"],[role="link"]';
const HEADINGS = "h1,h2,h3,h4";

const hit = (a: DOMRect, b: DOMRect, pad = 2) => a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;

// Prominent text counts as a heading whatever its tag: legacy pages style <p> and
// <div> as 30px headlines, so matching h1-h4 alone misses them.
const PROMINENT_PX = 22;

function ownTextRects(el: Element) {
  const rects: DOMRect[] = [];
  for (const node of el.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    rects.push(...range.getClientRects());
  }
  return rects;
}

const isProminentText = (el: Element) => parseFloat(getComputedStyle(el).fontSize) >= PROMINENT_PX;

function textRects(el: Element) {
  const range = document.createRange();
  range.selectNodeContents(el);
  return [...range.getClientRects()];
}

/** The first page element the rectangle would sit on top of, or null. Floating
 *  chrome itself (anything inside [data-float]) is ignored. */
export function coveredElement(rect: DOMRect, self?: Element): Element | null {
  const vh = window.innerHeight;
  // Other floating items (coin, wallet pill, Book pill, wallet card) are obstacles too.
  for (const other of document.querySelectorAll("[data-float-item]")) {
    if (self && (other === self || self.contains(other))) continue;
    if (hit(rect, other.getBoundingClientRect(), 4)) return other;
  }
  for (const el of document.querySelectorAll(`${INTERACTIVE},${HEADINGS}`)) {
    if (el.closest("[data-float]")) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.display === "none") continue;
    const rects = el.matches(HEADINGS) ? textRects(el) : [el.getBoundingClientRect()];
    for (const r of rects) {
      if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > vh) continue;
      if (hit(rect, r)) return el;
    }
  }
  // Prominent text in any tag: sample the stack of elements under the rectangle,
  // then test each one's own text lines against it.
  const seen = new Set<Element>();
  const cols = 6;
  const rows = 4;
  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      const x = rect.left + (rect.width * i) / cols;
      const y = rect.top + (rect.height * j) / rows;
      for (const el of document.elementsFromPoint(Math.min(Math.max(x, 0), innerWidth - 1), Math.min(Math.max(y, 0), vh - 1))) {
        if (seen.has(el) || el.closest("[data-float]")) continue;
        seen.add(el);
        if (!isProminentText(el)) continue;
        for (const r of ownTextRects(el)) if (hit(rect, r)) return el;
      }
    }
  }
  return null;
}
