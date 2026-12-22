"use client";
import { useState } from "react";
import { HiOutlineCalendarDays, HiOutlineDevicePhoneMobile } from "react-icons/hi2";
import CoinMedallion from "../system/CoinMedallion";
import TiltCard from "../system/TiltCard";

export type PathCard = { id: "advisor" | "app"; title: string; body: string; cta: string; href: string; external: boolean; srNewTab?: string };

/** Two large path cards. Hovering, focusing or tapping one selects it (gold border + lift)
 *  and the coin hops over to it. Both stay fully readable. */
export default function ContactPaths({ cards, label, selectedLabel }: { cards: PathCard[]; label: string; selectedLabel: string }) {
  const [active, setActive] = useState<PathCard["id"]>("advisor");
  const pos = active === "advisor" ? 0 : 1;
  return (
    <div role="group" aria-label={label}>
      <div aria-hidden className="cdf-coin-track hidden md:block">
        <div className="cdf-coin" data-pos={pos}>
          <span key={active} className="cdf-coin-hop"><CoinMedallion size={64} /></span>
        </div>
      </div>
      <ul className="grid gap-5 md:grid-cols-2 md:gap-8">
        {cards.map((c) => {
          const on = active === c.id;
          const Icon = c.id === "advisor" ? HiOutlineCalendarDays : HiOutlineDevicePhoneMobile;
          return (
            <li key={c.id} className="flex">
              <TiltCard
                data-active={on}
                data-testid={`path-${c.id}`}
                onPointerEnter={() => setActive(c.id)}
                onFocus={() => setActive(c.id)}
                onClick={() => setActive(c.id)}
                className="cdf-card cdf-lift flex w-full flex-col items-start gap-5 p-6 sm:p-8 lg:p-10"
              >
                <div className="flex w-full items-center justify-between">
                  <Icon aria-hidden className="h-10 w-10 text-[var(--gold-text)]" />
                  {on && <span className="rounded-full border border-[var(--gold-2)] px-3 py-1 text-xs font-bold text-[var(--gold-text)]">{selectedLabel}</span>}
                </div>
                <div className="space-y-2">
                  <h2 className="font-satoshi text-2xl font-extrabold sm:text-[28px]">{c.title}</h2>
                  <p className="cdf-muted text-base lg:text-lg">{c.body}</p>
                </div>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`${c.id === "advisor" ? "btn-gold" : "cdf-pill"} relative mt-auto`}
                >
                  {c.cta}
                  {c.srNewTab && <span className="sr-only"> ({c.srNewTab})</span>}
                </a>
              </TiltCard>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
