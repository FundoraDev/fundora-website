import type { Metadata } from "next";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import Magnetic from "@/app/components/system/Magnetic";
import FacapIntro from "@/app/components/fx/programs/FacapIntro";
import FacapWheel from "@/app/components/fx/programs/FacapWheel";
import OfferingRows from "@/app/components/fx/programs/OfferingRows";
import ProgramChooser from "@/app/components/fx/programs/ProgramChooser";
import { CALENDLY_URL } from "@/app/components/ui";
import { getDictionary } from "@/i18n/get-dictionary";
import { getAboutProgramsCopy } from "@/i18n/motion/about-programs";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import "@/app/styles/pages/about-programs.css";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/programs", dict.meta.programs, dict.meta.siteName);
}

// Same destination as the legacy page, without the stale Facebook click id.
const FACAP_REGISTRATION_URL = "https://linktr.ee/seyideassistant";

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  const t = dict.programs;
  const m = getAboutProgramsCopy(lang).programs;
  const chips = [
    { label: t.facapTitle, href: "#facap" },
    { label: t.offerings[1].title, href: "#program-pwa" },
    { label: t.offerings[0].title, href: "#program-consultation" },
    { label: t.offerings[2].title, href: "#program-business" },
  ];
  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <Chapter id="hero" guideLine={m.guide.hero}>
        <FxHero
          title={{ before: t.heroTitle }}
          subtitle={t.heroSubtitle}
          note={t.heroNote}
          image={{ desktop: "/images/programs-hero-dk.avif", mobile: "/images/programs-hero-mb.avif" }}
          chips={chips.map((c) => ({ label: c.label }))}
        >
          <Magnetic>
            <a href="#choose" className="btn-gold">{m.findProgram}</a>
          </Magnetic>
          <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="ap-ghost glass">
            {dict.common.bookConsultation}
            <span className="sr-only"> ({dict.common.newTab})</span>
          </a>
          <ul aria-label={m.chipsLabel} className="flex w-full flex-wrap gap-2 pt-1 lg:hidden">
            {chips.map((c) => (
              <li key={c.href}>
                <a href={c.href} className="glass inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold">{c.label}</a>
              </li>
            ))}
          </ul>
        </FxHero>
      </Chapter>

      <Chapter id="facap" guideLine={m.guide.facap} className="fx-section scroll-mt-24">
        <FacapIntro
          eyebrow={dict.nav.programs}
          title={t.facapTitle}
          body={t.facap[0]}
          alt={t.facapAlt}
          idealTitle={t.idealTitle}
          ideal={t.ideal}
          cta={t.idealCta}
          ctaHref={FACAP_REGISTRATION_URL}
          newTab={dict.common.newTab}
          recommended={m.recommended}
          idealLabel={m.idealLabel}
        />
      </Chapter>

      <Chapter id="framework" guideLine={m.guide.framework} className="fx-section">
        <FacapWheel title={t.frameworkTitle} intro={t.facap[1]} alt="" areas={m.areas} copy={{ wheelLabel: m.wheelLabel, areaOf: m.areaOf, hint: m.areaHint, todo: m.areaTodo }} />
      </Chapter>

      <Chapter id="offerings" guideLine={m.guide.offerings} className="fx-section">
        <OfferingRows offerings={t.offerings} href={CALENDLY_URL} newTab={dict.common.newTab} recommended={m.recommended} />
      </Chapter>

      <Chapter id="choose" guideLine={m.guide.choose} className="fx-section fx-footer-gap scroll-mt-24">
        <ProgramChooser eyebrow={t.chooseEyebrow} title={t.chooseTitle} subtitle={t.chooseSubtitle} choices={t.choose} copy={{ idle: m.chooseIdle, highlighted: m.chooseHighlighted, facap: m.chooseFacap }} />
      </Chapter>
    </main>
  );
}
