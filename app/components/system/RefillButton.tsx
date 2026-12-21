"use client";
import { useEffect, useRef } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";

/** Refills the demo wallet. Pulses once whenever an action fails for lack of demo money. */
export default function RefillButton({ label, className = "btn-gold" }: { label: string; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const seq = useFundoraStore((s) => (s.lastEvent?.type === "insufficient" ? s.lastEvent.seq : 0));
  useEffect(() => {
    const el = ref.current;
    if (!el || !seq) return;
    el.classList.remove("fx-pulse-once");
    void el.offsetWidth;
    el.classList.add("fx-pulse-once");
  }, [seq]);
  return (
    <button ref={ref} type="button" className={className} onClick={() => useFundoraStore.getState().refill()}>
      {label}
    </button>
  );
}
