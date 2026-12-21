"use client";
import { useEffect, useRef, useState } from "react";

/** Copies this section's link (#anchor), then says "Copied ✓" for 1.8s. */
export function CopyAnchor({ id, label, copied }: { id: string; label: string; copied: string }) {
  const [done, setDone] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <button
      type="button"
      className="lg-copy"
      aria-label={label}
      onClick={() => {
        const url = `${location.origin}${location.pathname}#${id}`;
        void navigator.clipboard?.writeText(url).catch(() => {});
        history.replaceState(null, "", `#${id}`);
        setDone(true);
        clearTimeout(t.current);
        t.current = setTimeout(() => setDone(false), 1800);
      }}
    >
      <span aria-hidden>{done ? "✓" : "#"}</span>
      <span className="lg-copy-tip" role="status" data-done={done || undefined}>
        {done ? copied : ""}
      </span>
    </button>
  );
}

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" className="lg-btn glass" onClick={() => window.print()}>
      {label}
    </button>
  );
}

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="lg-btn glass"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        history.replaceState(null, "", location.pathname + location.search);
      }}
    >
      <span aria-hidden>↑</span> {label}
    </button>
  );
}
