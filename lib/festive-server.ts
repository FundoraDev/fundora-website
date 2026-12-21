import { type FestiveSeason, isFestiveSeason } from "./festive";

// The last answer the admin actually gave this server process. When a refresh fails (the admin is
// down or returns something unexpected) we keep serving it instead of switching the festivities
// off: in production pages are regenerated in the background, and without this a page rebuilt
// during an admin outage would lose its lights until the next successful refresh.
let lastGood: { season: FestiveSeason | null } | null = null;

/** The season the admin has switched on, or null. Server-only, so visitors' browsers never call the
 *  admin: no CORS, no client JavaScript.
 *  - FESTIVE_API_URL unset -> null (festive mode off).
 *  - Cached for a minute (FESTIVE_REVALIDATE_SECONDS, read at build time because it also sets how
 *    often a page is regenerated), 2.5s timeout.
 *  - Never answered yet, and the admin is unreachable -> null (off).
 *  - Answered before, and the admin stops answering -> the last season it gave (no flapping).
 *  - A change in the admin reaches the site within about a minute plus one page view.
 *  - It never throws: the website must not break or slow down because the admin is down. */
export async function getFestiveSeason(): Promise<FestiveSeason | null> {
  const url = process.env.FESTIVE_API_URL?.trim();
  if (!url) return null;
  try {
    const revalidate = Number(process.env.FESTIVE_REVALIDATE_SECONDS) || 60;
    const res = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(2500), headers: { accept: "application/json" } });
    if (!res.ok) return lastGood?.season ?? null;
    const body: unknown = await res.json();
    if (typeof body !== "object" || body === null || !("season" in body)) return lastGood?.season ?? null;
    const raw = (body as { season: unknown }).season;
    const season = isFestiveSeason(raw) ? raw : null; // an unknown id is treated as "off", like the admin's own rule
    lastGood = { season };
    return season;
  } catch {
    return lastGood?.season ?? null;
  }
}
