// PATTERN for every interactive page (not a route: folders starting with "_" are private).
// Copy to app/[lang]/fx/<slug>/page.tsx. With NEXT_PUBLIC_FX=1 next.config.ts serves that
// directory at /<slug> (use the slug "home" for "/"). Legacy pages are never edited.
//
//  - Server component: read copy from the dictionaries (word for word, never invent claims).
//  - Pass plain data to client chapter components; lazy-load heavy ones with next/dynamic.
//  - Wrap each section in <Chapter id guideLine> so the guide has a line for it.
//  - Footer, nav, lights, dock and guide come from the root layout; do not render them.
import type { Metadata } from "next";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import { getDictionary, getMotionCopy } from "@/i18n/get-dictionary";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/about", dict.meta.about, dict.meta.siteName); // same path/meta as the legacy page
}

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, motion] = await Promise.all([getDictionary(lang), getMotionCopy(lang)]);
  void motion;
  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <FxHero title={{ before: dict.about.heroTitle }} image={{ desktop: "/images/fx-about-hero-dk-gold.avif", mobile: "/images/fx-about-hero-mb-gold.avif" }} />
      <Chapter id="intro" guideLine="One line telling the visitor what to try." className="fx-section">
        <div className="fx-wrap">{/* sections: .fx-section (120px / 72px), .fx-wrap (1200px) */}</div>
      </Chapter>
    </main>
  );
}
