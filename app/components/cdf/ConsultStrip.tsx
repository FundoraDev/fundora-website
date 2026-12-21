"use client";
import { useState } from "react";
import DemoBadge from "../system/DemoBadge";

/** The 30-minute consultation strip. The time chips are example values (TODO(content): they will
 *  come from the booking tool); the real action is always the Calendly link, never a fake booking. */
export default function ConsultStrip({ title, body, slots, slotsLabel, badge, note, chosen, cta, href, newTab }: { title: string; body: string; slots: string[]; slotsLabel: string; badge: string; note: string; chosen: string; cta: string; href: string; newTab: string }) {
  const [slot, setSlot] = useState<string | null>(null);
  return (
    <div className="cdf-card grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
      <div className="space-y-3">
        <h2 className="font-satoshi text-2xl font-extrabold sm:text-3xl">{title}</h2>
        {body && <p className="cdf-muted text-base lg:text-lg">{body}</p>}
      </div>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <DemoBadge label={badge} />
        </div>
        <div role="group" aria-label={slotsLabel} className="flex flex-wrap gap-3">
          {slots.map((s) => (
            <button key={s} type="button" className="cdf-pill" aria-pressed={slot === s} onClick={() => setSlot(slot === s ? null : s)}>
              {s}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="cdf-muted min-h-[3rem] text-sm">{slot ? chosen.replace("{slot}", slot) : note}</p>
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn-gold">
          {cta}
          <span className="sr-only"> ({newTab})</span>
        </a>
      </div>
    </div>
  );
}
