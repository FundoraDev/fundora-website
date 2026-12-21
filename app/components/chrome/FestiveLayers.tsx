"use client";
import type { MotionCopy } from "@/i18n/motion/en";
import { useFestiveSeason } from "@/lib/festive-client";
import FloatingLayer from "./FloatingLayer";
import LightString from "./LightString";

/** In front of the page: the festive light string (only while the admin has a season on) and all floating
 *  chrome. The season is asked once here and shared by both. */
export default function FestiveLayers({ copy, lang, bookHref }: { copy: MotionCopy; lang: string; bookHref: string }) {
  const season = useFestiveSeason();
  return (
    <>
      <LightString season={season} />
      <FloatingLayer copy={copy} lang={lang} bookHref={bookHref} season={season} />
    </>
  );
}
