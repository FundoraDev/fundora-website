"use client";
import { useEffect, useRef, useState } from "react";

/** Copies text, then says "Copied ✓" for 1.8s (announced politely). */
export default function CopyButton({ text, label, copiedLabel, className = "" }: { text: string; label: string; copiedLabel: string; className?: string }) {
  const [done, setDone] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
        clearTimeout(t.current);
        t.current = setTimeout(() => setDone(false), 1800);
      }}
      className={`min-h-9 rounded-full border border-[var(--glass-border)] px-3 text-xs font-bold text-[var(--gold-text)] transition-transform active:scale-95 ${className}`}
    >
      <span aria-live="polite">{done ? copiedLabel : label}</span>
    </button>
  );
}
