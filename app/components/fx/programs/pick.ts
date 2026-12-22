"use client";
import { useSyncExternalStore } from "react";

export type ProgramId = "consultation" | "facap" | "pwa" | "business";

// Which program the "How to choose" chooser last pointed at. The FACAP chapter and the
// three offering rows read it to mark themselves "Recommended for you".
let picked: ProgramId | null = null;
const listeners = new Set<() => void>();

export function pickProgram(id: ProgramId | null) {
  picked = id;
  listeners.forEach((l) => l());
}
export function usePickedProgram(): ProgramId | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => picked,
    () => null,
  );
}

/** Scroll to a program's section (FACAP chapter or one of the rows). Instant with reduced motion. */
export function scrollToProgram(id: ProgramId) {
  const el = document.getElementById(id === "facap" ? "facap" : `program-${id}`);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
}
