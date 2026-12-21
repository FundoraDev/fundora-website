"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import CoinMedallion from "../system/CoinMedallion";

/** Route-change curtain: a gold wipe (0.5s) with the coin spinning once, then the
 *  new page is revealed. GSAP everywhere (View Transitions only as a later extra).
 *  Reduced motion: normal navigation, no interception. Back/forward are left to
 *  the browser so scroll restoration keeps working. */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const el = useRef<HTMLDivElement>(null);
  const coin = useRef<HTMLDivElement>(null);
  const pending = useRef(false);

  // New route rendered: lift the curtain.
  useEffect(() => {
    if (!pending.current || !el.current) return;
    pending.current = false;
    window.scrollTo(0, 0);
    gsap.to(el.current, { yPercent: -100, duration: 0.5, ease: "power3.inOut", onComplete: () => void gsap.set(el.current, { yPercent: 100, visibility: "hidden" }) });
  }, [pathname]);

  useEffect(() => {
    gsap.set(el.current, { yPercent: 100, visibility: "hidden" });
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || prefersReducedMotion()) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      e.preventDefault();
      e.stopPropagation();
      pending.current = true;
      gsap.set(el.current, { visibility: "visible", yPercent: 100 });
      gsap.to(el.current, { yPercent: 0, duration: 0.5, ease: "power3.inOut", onComplete: () => router.push(url.pathname + url.search + url.hash) });
      gsap.fromTo(coin.current, { rotateY: 0 }, { rotateY: 360, duration: 0.8, ease: "power2.inOut" });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={el} aria-hidden className="pointer-events-none fixed inset-0 z-[200] grid place-items-center" style={{ background: "linear-gradient(160deg,#feef9c,#e3c25e 55%,#c3a346)", visibility: "hidden" }}>
      <div ref={coin} style={{ perspective: 600 }}>
        <CoinMedallion size={96} />
      </div>
    </div>
  );
}
