"use client";
import { prefersReducedMotion } from "./reduced-motion";

/** Pinned scenes are progressive: pin only when the page really scrolls, the
 *  viewport is a normal desktop/tablet size, and motion is allowed. Otherwise
 *  the chapter renders flat with no scroll runway (§2, §3.5). */
export function canPin(opts: { minWidth?: number } = {}) {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  const { innerWidth: w, innerHeight: h } = window;
  if (w < (opts.minWidth ?? 760)) return false;
  if (h < 560 || h > 1500) return false;
  return document.documentElement.scrollHeight > h * 1.5;
}
