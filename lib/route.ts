import { locales } from "@/i18n/config";

/** "/es/about" -> "/about". English lives at unprefixed URLs. */
export function stripLocale(pathname: string) {
  const seg = pathname.split("/")[1];
  return locales.some((l) => l === seg) ? pathname.slice(seg.length + 1) || "/" : pathname;
}

const KEYS: Record<string, string> = {
  "/": "home",
  "/about": "about",
  "/invest": "invest",
  "/protect": "protect",
  "/insurance": "insurance",
  "/programs": "programs",
  "/contact-us": "contact",
  "/download": "download",
  "/faq": "faq",
  "/privacy": "legal",
  "/terms": "legal",
  "/policy": "legal",
  "/disclosures": "legal",
  "/fx-lab": "other",
};
export const pageKey = (path: string) => KEYS[path.replace(/\/$/, "") || "/"] ?? "other";
