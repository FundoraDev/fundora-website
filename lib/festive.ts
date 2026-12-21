// The festive seasons the admin can switch on (Admin > Settings > Festive mode). The ids
// must match the admin's catalogue (Fundora-admin: src/server/modules/festive.ts) and the
// public endpoint it serves: GET <admin>/api/public/festive -> { season: id | null }.
export const FESTIVE_SEASONS = [
  "new-year",
  "easter",
  "ramadan",
  "eid-al-fitr",
  "eid-al-adha",
  "mawlid",
  "workers-day",
  "childrens-day",
  "democracy-day",
  "independence-day",
  "christmas",
] as const;

export type FestiveSeason = (typeof FESTIVE_SEASONS)[number];

export function isFestiveSeason(value: unknown): value is FestiveSeason {
  return typeof value === "string" && (FESTIVE_SEASONS as readonly string[]).includes(value);
}

/** What hangs from the light string. All gold (brand colours; no green anywhere). */
export type LightShape = "bulb" | "star" | "sparkle";

export const SEASON_SHAPE: Record<FestiveSeason, LightShape> = {
  christmas: "bulb",
  easter: "bulb",
  "new-year": "sparkle",
  "independence-day": "sparkle",
  "democracy-day": "sparkle",
  "workers-day": "sparkle",
  "childrens-day": "sparkle",
  ramadan: "star",
  "eid-al-fitr": "star",
  "eid-al-adha": "star",
  mawlid: "star",
};
