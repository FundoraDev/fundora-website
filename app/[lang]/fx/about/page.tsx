import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import Magnetic from "@/app/components/system/Magnetic";
import PhilosophyVault from "@/app/components/fx/about/PhilosophyVault";
import MissionMap from "@/app/components/fx/about/MissionMap";
import VisionReveal from "@/app/components/fx/about/VisionReveal";
import Leadership from "@/app/components/fx/about/Leadership";
import { CALENDLY_URL } from "@/app/components/ui";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getAboutProgramsCopy } from "@/i18n/motion/about-programs";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import "@/app/styles/pages/about-programs.css";

const HowStepper = dynamic(() => import("@/app/components/fx/about/HowStepper"));

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/about", dict.meta.about, dict.meta.siteName);
}

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, all] = await Promise.all([getDictionary(lang), Promise.resolve(getAboutProgramsCopy(lang))]);
  const t = dict.about;
  const m = all.about;
  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <Chapter id="hero" guideLine={m.guide.hero}>
        <FxHero
          title={{ before: t.heroTitle }}
          subtitle={t.heroSubtitle}
          note={t.heroNote}
          image={{ desktop: "/images/fx-about-hero-dk-gold.avif", mobile: "/images/fx-about-hero-mb-gold.avif" }}
          chips={[{ label: m.chips.invest }, { label: m.chips.protect }, { label: m.chips.advisory }]}
        >
          <Magnetic>
            <a href={localizePath(lang, "/download")} className="btn-gold">{dict.common.startJourney}</a>
          </Magnetic>
          <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="ap-ghost glass">
            {dict.common.bookConsultation}
            <span className="sr-only"> ({dict.common.newTab})</span>
          </a>
        </FxHero>
      </Chapter>

      <Chapter id="philosophy" guideLine={m.guide.philosophy} className="fx-section">
        <PhilosophyVault
          eyebrow={t.philosophyEyebrow}
          title={t.philosophyTitle}
          subtitle={t.philosophySubtitle}
          alt={t.philosophyAlt}
          beliefs={t.philosophy}
          copy={{ unlock: m.unlockVault, lock: m.lockVault, open: m.vaultState.open, closed: m.vaultState.closed, beliefsLabel: m.beliefsLabel }}
        />
      </Chapter>

      <Chapter id="mission" guideLine={m.guide.mission} className="fx-section">
        <MissionMap eyebrow={t.missionEyebrow} title={t.missionTitle} subtitle={t.missionSubtitle} pillars={t.mission} copy={{ pillarsLabel: m.pillarsLabel, pillarOf: m.pillarOf }} />
      </Chapter>

      <Chapter id="vision" guideLine={m.guide.vision} className="fx-section">
        <VisionReveal eyebrow={t.visionEyebrow} vision={t.visionTitle} copy={{ buildVision: m.buildVision, startAgain: m.startAgain, visionProgress: m.visionProgress }} />
      </Chapter>

      <Chapter id="how" guideLine={m.guide.how} className="fx-section">
        <HowStepper
          title={t.howTitle}
          eyebrow={t.howEyebrow}
          subtitle={t.howSubtitle}
          alt={t.howAlt}
          principles={t.principles}
          copy={{ stepsLabel: m.stepsLabel, stepOf: m.stepOf, prev: m.prevStep, next: m.nextStep, playAll: m.playAll, pause: m.pause }}
        />
      </Chapter>

      <Chapter id="leadership" guideLine={m.guide.leadership} className="fx-section fx-footer-gap">
        <Leadership
          title={t.leadershipTitle}
          subtitle={t.leadershipSubtitle}
          name={dict.home.leaderName}
          role={dict.home.leaderRole}
          alt={dict.home.leaderAlt}
          bio={t.leaderBio}
          follow={t.followLeader}
          followLabel={t.leaderOn}
          copy={{ readMore: m.readMore, readLess: m.readLess }}
        />
      </Chapter>
    </main>
  );
}
