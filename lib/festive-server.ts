import { type FestiveSeason, isFestiveSeason } from "./festive";

/** The season the admin has switched on, or null. Runs on the server only, so visitors'
 *  browsers never call the admin and there is no CORS or extra client JavaScript.
 *  - FESTIVE_API_URL unset -> null (festive mode off).
 *  - Cached for a minute (FESTIVE_REVALIDATE_SECONDS to change), 2.5s timeout.
 *  - If the admin has never answered, or answers with anything unexpected -> null (off).
 *  - If it stops answering after it has, Next keeps serving the last good answer (stale-while-
 *    revalidate), so a short admin outage does not switch the festivities off. A change in the
 *    admin reaches the site within about a minute plus one page view.
 *  - It never throws: the website must not break or slow down because the admin is down. */
export async function getFestiveSeason(): Promise<FestiveSeason | null> {
  const url = process.env.FESTIVE_API_URL?.trim();
  if (!url) return null;
  try {
    const revalidate = Number(process.env.FESTIVE_REVALIDATE_SECONDS) || 60;
    const res = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(2500), headers: { accept: "application/json" } });
    if (!res.ok) return null;
    const body: unknown = await res.json();
    const season = typeof body === "object" && body !== null ? (body as { season?: unknown }).season : null;
    return isFestiveSeason(season) ? season : null;
  } catch {
    return null;
  }
}
