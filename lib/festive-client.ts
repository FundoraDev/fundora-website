"use client";
import { useEffect, useState } from "react";
import { type FestiveSeason, isFestiveSeason } from "./festive";

const REFRESH_MS = 60_000;

/** The festive season the admin has switched on, or null. Asked live in the browser (not baked into the page), so
 *  a change shows within seconds of the next page load, and on a page that is already open within a minute or
 *  when the tab is shown again. A failed refresh keeps the last answer: lights never flicker off on a hiccup. */
export function useFestiveSeason(): FestiveSeason | null {
  const [season, setSeason] = useState<FestiveSeason | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch("/api/festive", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((body: { season?: unknown } | null) => {
          if (alive && body && "season" in body) setSeason(isFestiveSeason(body.season) ? body.season : null);
        })
        .catch(() => {});
    };
    load();
    const every = window.setInterval(() => !document.hidden && load(), REFRESH_MS);
    const onShow = () => !document.hidden && load();
    document.addEventListener("visibilitychange", onShow);
    return () => {
      alive = false;
      clearInterval(every);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);
  return season;
}
