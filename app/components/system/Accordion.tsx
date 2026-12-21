"use client";
import { useId, useState } from "react";

export type AccordionItem = { id: string; title: string; body: React.ReactNode };

/** Animated-height accordion (grid-rows trick: no measuring, no JS animation).
 *  One open at a time unless `multiple`. */
export default function Accordion({ items, multiple = false, defaultOpen = [] }: { items: AccordionItem[]; multiple?: boolean; defaultOpen?: string[] }) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const base = useId();
  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : multiple ? [...cur, id] : [id]));
  return (
    <div className="divide-y divide-[var(--glass-border)]">
      {items.map((it) => {
        const isOpen = open.includes(it.id);
        const panel = `${base}-${it.id}`;
        return (
          <div key={it.id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => toggle(it.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-semibold text-[var(--ink)]"
              >
                {it.title}
                <span aria-hidden className={`text-[var(--gold-text)] transition-transform duration-[var(--dur)] ${isOpen ? "rotate-180" : ""}`}>⌄</span>
              </button>
            </h3>
            <div id={panel} role="region" className={`grid transition-[grid-template-rows] duration-[var(--dur)] [transition-timing-function:var(--ease)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <div className="pb-5 text-[rgba(var(--fg-rgb),.78)]">{it.body}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
