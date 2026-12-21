"use client";
import { useEffect, useRef, useState } from "react";
import { FaApple, FaGlobe, FaGooglePlay } from "react-icons/fa6";

export type StoreButton = {
  id: "google-play" | "app-store" | "web";
  name: string;
  /** Small line above the name ("Get it on", "Download on the"). */
  eyebrow: string;
  /** Link when the store is live; null means "Coming Soon". */
  href: string | null;
  /** Screen-reader text appended to a live link (opens in a new tab). */
  linkSr?: string;
  /** Screen-reader text for a Coming Soon button. */
  unavailableSr?: string;
};

const icons = { "google-play": FaGooglePlay, "app-store": FaApple, web: FaGlobe } as const;

/** Store buttons: live stores are links, the rest are disabled-looking "Coming Soon"
 *  buttons that, when tapped, show a small toast (`toast`). The black Google Play button
 *  keeps a 1px gold outline so it stays visible on dark surfaces. Build `stores` on the
 *  server from APP_STORES + storeHref(). */
export default function StoreButtons({
  stores,
  comingSoon,
  toast,
  className = "",
}: {
  stores: StoreButton[];
  comingSoon: string;
  toast?: string;
  className?: string;
}) {
  const [showToast, setShowToast] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const base = "inline-flex h-[52px] items-center gap-2.5 rounded-xl pr-4 pl-3 text-left";
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {stores.map((s) => {
        const Icon = icons[s.id];
        const text = (
          <span className="flex flex-col leading-tight">
            <span className={`text-[11px] tracking-wide uppercase ${s.href ? "text-white/80" : "font-semibold text-[var(--gold-text)]"}`}>{s.href ? s.eyebrow : comingSoon}</span>
            <span className="font-satoshi text-[17px] font-bold whitespace-nowrap">{s.name}</span>
          </span>
        );
        if (s.href) {
          return (
            <a key={s.id} href={s.href} {...(s.id === "web" ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={`${base} border border-[rgba(254,239,156,.45)] bg-black text-white transition-transform hover:-translate-y-0.5 hover:bg-[#1a1a1a]`}>
              <Icon className="h-6 w-6 shrink-0" aria-hidden />
              {text}
              {s.linkSr && <span className="sr-only">, {s.linkSr}</span>}
            </a>
          );
        }
        return (
          <button
            key={s.id}
            type="button"
            aria-disabled="true"
            onClick={() => {
              setShowToast(true);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => setShowToast(false), 2600);
            }}
            className={`${base} cursor-not-allowed border border-[var(--glass-border)] bg-[rgba(var(--fg-rgb),.06)] text-[rgba(var(--fg-rgb),.7)]`}
          >
            <Icon className="h-6 w-6 shrink-0" aria-hidden />
            {text}
            {s.unavailableSr && <span className="sr-only">: {s.unavailableSr}</span>}
          </button>
        );
      })}
      <span role="status" aria-live="polite" className={`basis-full text-sm font-semibold text-[var(--gold-text)] ${showToast ? "" : "sr-only"}`}>
        {showToast ? toast : ""}
      </span>
    </div>
  );
}
