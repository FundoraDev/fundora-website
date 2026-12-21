import { type FestiveSeason, isFestiveSeason } from "./festive";

// The last answer the admin actually gave this server process. When a refresh fails (the admin is
// down or returns something unexpected) we keep serving it instead of switching the festivities
// off: a refresh can fail at any time, and without this a page rebuilt
// during an admin outage would lose its lights until the next successful refresh.
let lastGood: { season: FestiveSeason | null } | null = null;

/** The season the admin has switched on, or null. Server-only, so visitors' browsers never call the
 *  admin: no CORS, no client JavaScript.
 *  - FESTIVE_API_URL unset -> null (festive mode off).
 *  - Called by /api/festive (never while building pages: the season is not baked into any page). Not cached here
 *    (the CDN caches /api/festive for 10 seconds), 2.5s timeout.
 *  - Never answered yet, and the admin is unreachable -> null (off).
 *  - Answered before, and the admin stops answering -> the last season it gave (no flapping).
 *  - A change in the admin reaches visitors within about half a minute (admin CDN 10s + /api/festive CDN 10s + the next page load).
 *  - It never throws: the website must not break or slow down because the admin is down. */
export async function getFestiveSeason(): Promise<FestiveSeason | null> {
  const url = process.env.FESTIVE_API_URL?.trim();
  if (!url) return null;
  try {
    // No data cache here: the only caches are the CDN's 10 seconds on /api/festive and on the admin's endpoint.
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(2500), headers: { accept: "application/json" } });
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
