"use client";
import { HiOutlineEnvelope, HiOutlineMapPin, HiOutlinePhone } from "react-icons/hi2";
import CopyButton from "../system/CopyButton";

export type ReachItem = { id: "email" | "phone" | "office"; label: string; value: string; href?: string; copyLabel: string; mapsHref?: string };

export default function ContactReach({ items, copiedLabel, mapsLabel, newTab }: { items: ReachItem[]; copiedLabel: string; mapsLabel: string; newTab: string }) {
  const icons = { email: HiOutlineEnvelope, phone: HiOutlinePhone, office: HiOutlineMapPin } as const;
  return (
    <ul className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]">
      {items.map((it) => {
        const Icon = icons[it.id];
        return (
          <li key={it.id} className="cdf-card cdf-lift flex flex-col gap-3 p-6 hover:-translate-y-1">
            <Icon aria-hidden className="h-7 w-7 text-[var(--gold-text)]" />
            <h3 className="cdf-muted text-sm font-semibold">{it.label}</h3>
            {it.href ? (
              <a href={it.href} className="inline-flex min-h-11 items-center text-base font-semibold break-words text-[var(--ink)] underline-offset-4 hover:underline">{it.value}</a>
            ) : (
              <address className="py-2.5 text-base font-semibold not-italic">{it.value}</address>
            )}
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
              <CopyButton text={it.value} label={it.copyLabel} copiedLabel={copiedLabel} className="min-h-11" />
              {it.mapsHref && (
                <a href={it.mapsHref} target="_blank" rel="noopener noreferrer" className="cdf-link inline-flex min-h-11 items-center text-sm">
                  {mapsLabel}
                  <span className="sr-only"> ({newTab})</span>
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
