"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MotionCopy } from "@/i18n/motion/en";

const SHOW_AFTER_MS = 400; // an ordinary navigation (even over a real network) shows nothing at all
const GIVE_UP_MS = 10_000;

/** The only loading state in the interactive site: a small Fundora-favicon badge under the nav.
 *  It never blocks or delays navigation (Next's own link handling runs immediately; there is no
 *  full-screen curtain). It appears only if the next page takes longer than 400ms, disappears the
 *  moment the new route renders, and gives up after 10s. Reduced motion: the badge is static. */
export default function RouteIndicator({ label }: { label: MotionCopy["chrome"]["loading"] }) {
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const show = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Route rendered: hide (from a timeout callback, not synchronously in the effect).
  useEffect(() => {
    const t = setTimeout(() => setPending(false), 0);
    return () => {
      clearTimeout(t);
      clearTimeout(show.current);
      clearTimeout(stop.current);
    };
  }, [pathname]);

  useEffect(() => {
    const begin = () => {
      clearTimeout(show.current);
      clearTimeout(stop.current);
      show.current = setTimeout(() => setPending(true), SHOW_AFTER_MS);
      stop.current = setTimeout(() => setPending(false), GIVE_UP_MS);
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      begin();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", begin);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", begin);
      clearTimeout(show.current);
      clearTimeout(stop.current);
    };
  }, []);

  return (
    <div className="fx pointer-events-none fixed top-[84px] left-1/2 z-[95] -translate-x-1/2" data-route-indicator={pending || undefined}>
      <div role="status" aria-live="polite">
        {pending && (
          <>
            <span className="sr-only">{label}</span>
            <span aria-hidden className="glass-float fx-pop grid h-11 w-11 place-items-center rounded-full">
              <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[var(--gold-1)]" style={{ animation: "spin 0.9s linear infinite" }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/fundora.png" alt="" width={24} height={24} className="fx-route-pulse h-6 w-6" />
            </span>
          </>
        )}
      </div>
    </div>
  );
}
