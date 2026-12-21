"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type Toc = { id: string; title: string };
type Labels = { contents: string; navLabel: string; progress: string; showContents: string; hideContents: string };

/** The reading frame: reading-progress bar, sticky "Contents" with scroll-spy and a
 *  sliding gold marker (a collapsible drawer on small screens), and the once-only
 *  fade-up of headings. The document itself is server-rendered and passed as children,
 *  so it reads fine without JS. */
export default function LegalShell({ toc, labels, children }: { toc: Toc[]; labels: Labels; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const side = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const activeRef = useRef(0);

  // Dim the ambient layer (CSS in styles/pages/legal-404.css) and arm the reveals.
  useEffect(() => {
    document.body.setAttribute("data-fx-reading", "");
    return () => document.body.removeAttribute("data-fx-reading");
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.classList.add("lg-js");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    el.querySelectorAll("[data-reveal],[data-steps]").forEach((n) => io.observe(n));

    let raf = 0;
    const update = () => {
      raf = 0;
      const article = el.querySelector<HTMLElement>("[data-lg-article]");
      if (article && bar.current) {
        const r = article.getBoundingClientRect();
        const span = r.height - (innerHeight - 68);
        const p = span > 0 ? Math.min(1, Math.max(0, (68 - r.top) / span)) : r.top < 68 ? 1 : 0;
        bar.current.style.transform = `scaleX(${p})`;
        bar.current.dataset.progress = String(Math.round(p * 100));
      }
      let idx = 0;
      toc.forEach((t, i) => {
        const s = document.getElementById(t.id);
        if (s && s.getBoundingClientRect().top <= innerHeight * 0.35) idx = i;
      });
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      el.classList.remove("lg-js");
    };
  }, [toc]);

  // Slide the gold marker to the active link and keep that link visible in the sidebar.
  const place = useCallback(() => {
    const a = side.current?.querySelector<HTMLElement>(`[data-toc="${active}"]`);
    const m = marker.current;
    if (!a || !m || !a.offsetHeight) return;
    m.style.transform = `translateY(${a.offsetTop}px)`;
    m.style.height = `${a.offsetHeight}px`;
    const box = side.current;
    if (box && box.scrollHeight > box.clientHeight) {
      const y = a.offsetTop + (a.offsetParent as HTMLElement).offsetTop;
      if (y < box.scrollTop + 40 || y + a.offsetHeight > box.scrollTop + box.clientHeight - 20) box.scrollTo({ top: y - box.clientHeight / 2 });
    }
  }, [active]);
  useLayoutEffect(place, [place]);
  useEffect(() => {
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [place]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const list = (kind: "side" | "drawer") => (
    <ol className="lg-toc">
      {toc.map((t, i) => (
        <li key={t.id}>
          <a href={`#${t.id}`} data-toc={kind === "side" ? i : undefined} aria-current={active === i ? "location" : undefined} onClick={() => setOpen(false)}>
            {t.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div ref={root} className="lg-frame">
      <div className="lg-progress" aria-hidden>
        <div ref={bar} data-progress="0" className="lg-progress-bar" />
      </div>
      <div className="lg-mobile-bar glass">
        <button type="button" className="lg-drawer-btn" aria-expanded={open} aria-controls="lg-drawer" onClick={() => setOpen((o) => !o)}>
          <span>{labels.contents}</span>
          <span className="lg-chev" aria-hidden data-open={open || undefined}>▾</span>
          <span className="sr-only">{open ? labels.hideContents : labels.showContents}</span>
        </button>
        <nav id="lg-drawer" aria-label={labels.navLabel} hidden={!open} className="lg-drawer">
          {list("drawer")}
        </nav>
      </div>
      <div className="lg-grid">
        <nav ref={side} aria-label={labels.navLabel} className="lg-side glass">
          <b className="lg-side-title">{labels.contents}</b>
          <div className="lg-toc-wrap">
            <span ref={marker} aria-hidden className="lg-marker" />
            {list("side")}
          </div>
        </nav>
        {children}
      </div>
    </div>
  );
}
