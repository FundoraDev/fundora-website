"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFundoraStore, COVERS, type StampedEvent } from "@/lib/store/fundora-store";
import { describeEvent } from "@/lib/store/describe-event";
import { coveredElement } from "@/lib/motion/avoid";
import { stripLocale, pageKey } from "@/lib/route";
import type { MotionCopy } from "@/i18n/motion/en";
import CoinMedallion from "../system/CoinMedallion";
import CountUp from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";
import RefillButton from "../system/RefillButton";

const BUBBLE_MS = 6000;
const DOCK_MS = 2500;
const NARROW = "(max-width: 1023px)";

/** Watches whether any element matching `selector` is on screen. Re-binds on
 *  route change; all observers are disconnected on cleanup. */
function useZone(selector: string, pathname: string, onLeave?: () => void) {
  const [on, setOn] = useState(false);
  const leave = useRef(onLeave);
  useEffect(() => {
    leave.current = onLeave;
  });
  useEffect(() => {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    const live = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      const was = live.size > 0;
      for (const e of entries) {
        if (e.isIntersecting) live.add(e.target);
        else live.delete(e.target);
      }
      setOn(live.size > 0);
      if (was && live.size === 0) leave.current?.();
    });
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      setOn(false);
    };
  }, [selector, pathname]);
  return on;
}

/** Owns ALL floating chrome (guide coin, bubble, demo wallet, Book pill, live
 *  region) in one fixed column laid out from the --float-* tokens, so none of it
 *  can overlap another. Rules: the bubble is temporary and never covers a
 *  heading or control; the dock is a pill that opens briefly after a wallet
 *  change; dock and bubble are hidden over a page's hero and its footer CTA. */
export default function FloatingLayer({ copy, lang, bookHref }: { copy: MotionCopy; lang: string; bookHref: string }) {
  const pathname = usePathname();
  const showBubbleRef = useRef<(t: string) => void>(() => {});
  const guideVisible = useFundoraStore((s) => s.guideVisible);
  const setGuideVisible = useFundoraStore((s) => s.setGuideVisible);
  const cash = useFundoraStore((s) => s.cash);
  const invested = useFundoraStore((s) => s.invested);
  const covers = useFundoraStore((s) => s.covers);
  const legacy = useFundoraStore((s) => s.legacy);

  // Leaving a hero is the moment the guide first speaks on that page.
  const inHero = useZone("[data-fx-hero]", pathname, () => {
    const st = useFundoraStore.getState();
    if (st.guideVisible) showBubbleRef.current(st.guideLine ?? "");
  });
  const inFooterCta = useZone("[data-fx-cta]", pathname);
  const quiet = inHero || inFooterCta; // chapter lines and the idle dock stay out of the way here

  // Page-level line: every route starts with its own line (never another page's).
  const key = pageKey(stripLocale(pathname));
  const pageLine = copy.guide.pages[key as keyof typeof copy.guide.pages] ?? copy.guide.pages.other;
  useEffect(() => {
    useFundoraStore.getState().setChapter(null, pageLine);
  }, [pageLine]);

  // ---- bubble ------------------------------------------------------------
  const [bubble, setBubble] = useState<{ text: string; id: number } | null>(null);
  const bubbleEl = useRef<HTMLDivElement>(null);
  const cardEl = useRef<HTMLElement>(null);
  const backdropEl = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(false);
  const attnRef = useRef(false); // a failed action: the message must be seen, so a modal is allowed
  const bubbleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const quietRef = useRef(quiet);
  useEffect(() => {
    quietRef.current = quiet;
  }, [quiet]);

  const showBubble = useCallback((text: string) => {
    if (!text) return;
    clearTimeout(bubbleTimer.current);
    setBubble((b) => ({ text, id: (b?.id ?? 0) + 1 }));
    bubbleTimer.current = setTimeout(() => setBubble(null), BUBBLE_MS);
  }, []);

  useEffect(() => {
    showBubbleRef.current = showBubble;
  }, [showBubble]);

  // ---- dock --------------------------------------------------------------
  const [pinned, setPinned] = useState(false); // opened by the visitor
  const [flash, setFlash] = useState(false); // opened by a wallet change
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [event, setEvent] = useState<StampedEvent | null>(null);

  const openDockBriefly = useCallback((ms: number) => {
    clearTimeout(flashTimer.current);
    setFlash(true);
    flashTimer.current = setTimeout(() => {
      setFlash(false);
      attnRef.current = false;
    }, ms);
  }, []);

  useEffect(() => {
    // Everything reacts to the store's typed events and chapter lines; nothing
    // here re-derives wallet state.
    const unsub = useFundoraStore.subscribe((s, prev) => {
      if (s.lastEvent && s.lastEvent !== prev.lastEvent) {
        const e = s.lastEvent;
        setEvent(e);
        const text = describeEvent(e, copy.events, lang);
        if (e.type === "insufficient") {
          attnRef.current = true;
          showBubble(text);
          openDockBriefly(DOCK_MS * 2); // also on small screens, so Refill is reachable
        } else if (!window.matchMedia(NARROW).matches) {
          openDockBriefly(DOCK_MS);
        }
        return;
      }
      if (s.guideLine && s.guideLine !== prev.guideLine && !quietRef.current && useFundoraStore.getState().guideVisible) {
        showBubble(s.guideLine);
      }
    });
    return () => {
      unsub();
      clearTimeout(bubbleTimer.current);
      clearTimeout(flashTimer.current);
    };
  }, [copy.events, lang, showBubble, openDockBriefly]);

  // Never cover content: try above the coin, then beside it; otherwise hide.
  useLayoutEffect(() => {
    const el = bubbleEl.current;
    if (!el) return;
    let raf = 0;
    const place = () => {
      for (const p of ["above", "right"] as const) {
        el.dataset.placement = p;
        if (!coveredElement(el.getBoundingClientRect(), el)) {
          el.style.visibility = "visible";
          return;
        }
      }
      el.style.visibility = "hidden";
    };
    place();
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [bubble, quiet]);

  const dockOpen = pinned || flash;
  useEffect(() => {
    pinnedRef.current = pinned;
  }, [pinned]);

  // The wallet card never covers a heading or control either. Try above the coin row, then
  // beside it. If both would, an AUTO-opened card stays hidden (the pill still shows and
  // announces the new balance); a card the visitor opened falls back to a modal dialog.
  useLayoutEffect(() => {
    const el = cardEl.current;
    if (!el) return;
    let raf = 0;
    const place = () => {
      for (const p of ["above", "right"] as const) {
        el.dataset.placement = p;
        el.removeAttribute("role");
        el.removeAttribute("aria-modal");
        if (backdropEl.current) backdropEl.current.hidden = true;
        if (!coveredElement(el.getBoundingClientRect(), el)) {
          el.style.visibility = "visible";
          return;
        }
      }
      if (pinnedRef.current || attnRef.current) {
        el.dataset.placement = "modal";
        el.setAttribute("role", "dialog");
        el.setAttribute("aria-modal", "true");
        el.style.visibility = "visible";
        if (backdropEl.current) backdropEl.current.hidden = false;
      } else el.style.visibility = "hidden";
    };
    place();
    const onScroll = () => {
      // A modal stays put; the others re-check as the page moves underneath them.
      if (el.dataset.placement === "modal") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      attnRef.current = false;
      setPinned(false);
      setFlash(false);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinned, flash, quiet]);
  const dockHidden = (quiet && !flash && !pinned) || false;
  const mood = event?.type === "insufficient" ? "shrug" : event ? "cheer" : null;
  const coinRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = coinRef.current;
    if (!el || !event || !mood) return;
    const cls = mood === "shrug" ? "fx-shrug" : "fx-cheer";
    el.classList.remove("fx-shrug", "fx-cheer");
    void el.offsetWidth; // restart the animation
    el.classList.add(cls);
    const t = setTimeout(() => el.classList.remove(cls), 1100);
    return () => clearTimeout(t);
  }, [event, mood]);

  const currentLine = () => useFundoraStore.getState().guideLine ?? pageLine;
  const live = event ? describeEvent(event, copy.events, lang) : "";
  const shake = event?.type === "insufficient" ? `shake-${event.seq}` : "";

  return (
    <div data-float className="fx pointer-events-none fixed inset-x-0 bottom-0 z-[60]" style={{ padding: "0 calc(var(--float-gap) + var(--safe-r)) calc(var(--float-gap) + var(--safe-b)) calc(var(--float-gap) + var(--safe-l))" }}>
      <div className="flex items-end justify-between gap-[var(--float-gap)]">
        {/* Bottom-left column: bubble, wallet card, then the coin + pill row. */}
        <div className="relative flex min-w-0 flex-col items-start gap-2">

          <div className="relative flex items-center gap-2">
          {dockOpen && !dockHidden && (
            <>
              <div ref={backdropEl} hidden aria-hidden onClick={() => { attnRef.current = false; setPinned(false); setFlash(false); }} className="pointer-events-auto fixed inset-0 z-[65] bg-black/45" />
              <section
                ref={cardEl}
                key={shake}
                data-float-item
                data-placement="above"
                style={{ visibility: "hidden" }}
                aria-label={copy.demo.walletLabel}
                className={`glass-float pointer-events-auto absolute w-[min(320px,calc(100vw-2*var(--float-gap)-64px))] rounded-[var(--r-sm)] p-3 [&[data-placement=above]]:bottom-[calc(100%+10px)] [&[data-placement=above]]:left-0 [&[data-placement=right]]:bottom-0 [&[data-placement=right]]:left-[calc(100%+10px)] [&[data-placement=modal]]:fixed [&[data-placement=modal]]:top-1/2 [&[data-placement=modal]]:left-1/2 [&[data-placement=modal]]:z-[70] [&[data-placement=modal]]:-translate-x-1/2 [&[data-placement=modal]]:-translate-y-1/2 ${shake ? "fx-shake" : ""}`}
              >
              {event?.type === "insufficient" && (
                <p className="mb-2.5 text-sm font-semibold">{describeEvent(event, copy.events, lang)}</p>
              )}
              <dl className="grid grid-cols-3 gap-3 text-xs">
                <div><dt className="text-[var(--float-muted)]">{copy.demo.invested}</dt><dd className="font-bold"><CountUp value={invested} locale={lang} /></dd></div>
                <div><dt className="text-[var(--float-muted)]">{copy.demo.protected}</dt><dd className="font-bold">{covers.length}/{COVERS.length}</dd></div>
                <div><dt className="text-[var(--float-muted)]">{copy.demo.legacy}</dt><dd className="font-bold"><CountUp value={legacy} locale={lang} /></dd></div>
              </dl>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <DemoBadge label={copy.demo.badge} />
                <RefillButton label={copy.demo.refill} className="rounded-full border border-[var(--glass-border)] px-3 py-1 text-xs font-bold text-[var(--gold-text)]" />
              </div>
              </section>
            </>
          )}
            <div>
              {guideVisible ? (
                <button
                  type="button"
                  aria-label={copy.chrome.tellMe}
                  data-float-item
                  onClick={() => (bubble ? setBubble(null) : showBubble(currentLine()))}
                  className="pointer-events-auto fx-hop block"
                >
                  <span ref={coinRef} className="fx-coin-sway block" style={{ perspective: 600 }}>
                    <CoinMedallion className="h-10 w-10 lg:h-14 lg:w-14" />
                  </span>
                </button>
              ) : (
                <button type="button" data-float-item onClick={() => setGuideVisible(true)} aria-label={copy.chrome.showGuide} className="pointer-events-auto block opacity-80">
                  <CoinMedallion size={32} />
                </button>
              )}
              {bubble && guideVisible && !quiet && (
                <div
                  ref={bubbleEl}
                  key={bubble.id}
                  data-placement="above"
                  data-float-item
                  style={{ visibility: "hidden" }}
                  className="glass-float pointer-events-auto absolute w-[max-content] max-w-[min(300px,calc(100vw-2*var(--float-gap)))] rounded-2xl px-3.5 py-2.5 text-sm [&[data-placement=above]]:bottom-[calc(100%+10px)] [&[data-placement=above]]:left-0 [&[data-placement=right]]:bottom-0 [&[data-placement=right]]:left-[calc(100%+10px)]"
                >
                  {/* The enter animation lives on the text, never on the measured box (a scaled box measures wrong). */}
                  <p className="fx-pop">{bubble.text}</p>
                  <button type="button" onClick={() => { setGuideVisible(false); setBubble(null); }} className="mt-1 text-[11px] font-semibold text-[var(--gold-text)] underline">
                    {copy.chrome.hideGuide}
                  </button>
                </div>
              )}
            </div>

            {!dockHidden && (
              <button
                type="button"
                data-float-item
                aria-expanded={dockOpen}
                // No aria-label: the name is the visible text plus an sr-only action, so it always contains the label (WCAG 2.5.3).
                onClick={() => (flash ? (setFlash(false), setPinned(true)) : setPinned((p) => !p))}
                className="glass-float pointer-events-auto flex h-[var(--dock-h)] items-center gap-2 rounded-full pr-3.5 pl-2"
              >
                <CoinMedallion size={28} />
                <CountUp value={cash} locale={lang} className="font-satoshi text-sm font-extrabold" />
                <span className="rounded-full border border-[var(--glass-border)] px-1.5 py-px text-[10px] font-bold tracking-wider text-[var(--gold-text)] uppercase">{copy.demo.label}</span>
                <span className="sr-only">. {dockOpen ? copy.demo.collapse : copy.demo.expand}</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom-right: the Book pill (icon only below 1024px). Hidden over the footer's own CTA. */}
        {!inFooterCta && (
          <a href={bookHref} target="_blank" rel="noopener noreferrer" data-float-item aria-label={`${copy.chrome.bookConsultation}`} className="btn-gold pointer-events-auto shrink-0 gap-2 !px-2 lg:!pr-5 lg:!pl-2">
            <CoinMedallion size={32} />
            <span className="max-lg:hidden">{copy.chrome.bookConsultation}</span>
          </a>
        )}
      </div>
      <p role="status" aria-live="polite" className="sr-only">{live}</p>
    </div>
  );
}
