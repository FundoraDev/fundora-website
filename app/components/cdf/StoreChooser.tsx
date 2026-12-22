"use client";
import { useEffect, useRef, useState } from "react";
import { FaApple, FaGlobe, FaGooglePlay } from "react-icons/fa6";

export type StoreTile = { id: "google-play" | "app-store" | "web"; name: string; eyebrow: string; href: string | null; newTab: boolean; availableLabel: string; comingLabel: string; unavailable: string; linkSr: string };

const ICONS = { "google-play": FaGooglePlay, "app-store": FaApple, web: FaGlobe } as const;

/** Live stores are links; stores without a URL are a disabled "Coming Soon" tile that shows a small toast when tapped. */
export default function StoreChooser({ tiles, toast }: { tiles: StoreTile[]; toast: string }) {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const show = (text: string) => {
    setMsg(text);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(null), 3500);
  };
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-3">
        {tiles.map((s) => {
          const Icon = ICONS[s.id];
          const body = (
            <>
              <Icon aria-hidden className="h-8 w-8 shrink-0 text-[var(--gold-text)]" />
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="cdf-muted text-xs tracking-wide uppercase">{s.eyebrow}</span>
                <span className="font-satoshi text-xl font-bold">{s.name}</span>
              </span>
              <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${s.href ? "border-transparent bg-[linear-gradient(90deg,#feef9c,#e3c25e,#c3a346)] text-[#1a1405]" : "border-[var(--gold-2)] text-[var(--gold-text)]"}`}>
                {s.href ? s.availableLabel : s.comingLabel}
              </span>
            </>
          );
          return (
            <li key={s.id}>
              {s.href ? (
                <a href={s.href} {...(s.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="cdf-card cdf-lift cdf-store hover:-translate-y-1">
                  {body}
                  <span className="sr-only">, {s.linkSr}</span>
                </a>
              ) : (
                <button type="button" aria-disabled="true" data-testid={`store-${s.id}`} onClick={() => show(`${s.name}: ${toast}`)} className="cdf-card cdf-store cursor-not-allowed opacity-100">
                  {body}
                  <span className="sr-only">: {s.unavailable}</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div role="status" aria-live="polite" className="mt-4 min-h-12">
        {msg && <p className="cdf-toast cdf-card inline-block px-4 py-3 text-sm font-semibold">{msg}</p>}
      </div>
    </div>
  );
}
