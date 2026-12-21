import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import { AppDownloadButton } from "@/app/components/AppDownload";
import { CALENDLY_URL } from "@/app/components/ui";
import ShieldScene from "@/app/components/ipi/ShieldScene";
import ProtectionBuilder from "@/app/components/ipi/ProtectionBuilder";
import { getIpiCopy } from "@/app/components/ipi/copy";
import { coverCardProps } from "@/app/components/ipi/demoProps";
import DemoBadge from "@/app/components/system/DemoBadge";
import { localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import "@/app/styles/pages/invest-protect-insurance.css";

const CoverCard = dynamic(() => import("@/app/components/demos/CoverCard"));

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/protect", dict.meta.protect, dict.meta.siteName);
}

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, ipi] = await Promise.all([getDictionary(lang), getIpiCopy(lang)]);
  const t = dict.protect;
  const c = ipi.protect;
  const protect = dict.home.framework[1]; // Home's Protect pillar: description + the three covers
  const lines = ipi.protect.guide;

  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <FxHero
        title={{ before: t.heroTitle }}
        subtitle={t.heroSubtitle}
        image={{ desktop: "/images/protect-hero-dk.avif", mobile: "/images/protect-hero-mb.avif" }}
        chips={protect.items.map((label) => ({ label }))}
      >
        <AppDownloadButton placement="hero" className="btn-gold justify-center">{dict.common.startJourney}</AppDownloadButton>
        <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="glass inline-flex min-h-11 items-center justify-center rounded-full px-6 font-semibold">
          {dict.common.bookConsultation}
          <span className="sr-only"> ({dict.common.newTab})</span>
        </a>
      </FxHero>

      <Chapter id="shield" guideLine={lines.shield} className="fx-section">
        <div className="fx-wrap">
          <ShieldScene text={t.heroNote} labels={c.shield} />
        </div>
      </Chapter>

      <Chapter id="builder" guideLine={lines.builder} className="fx-section ipi-tight">
        <div className="fx-wrap">
          <ProtectionBuilder
            heading={protect.description}
            exploreHref={localizePath(lang, "/insurance")}
            labels={{ ...c.builder, covers: protect.items, illustration: c.builder.illustrationLabel }}
          />
        </div>
      </Chapter>

      <Chapter id="card" guideLine={lines.card} className="fx-section ipi-tight">
        <div className="fx-wrap space-y-8">
          <div className="max-w-2xl space-y-3">
            <DemoBadge label={coverCardProps(dict).copy.badge} />
            <h2 className="font-satoshi text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">{c.card.title}</h2>
            <p className="text-lg text-[rgba(var(--fg-rgb),.85)]">{coverCardProps(dict).copy.lead}</p>
          </div>
          <CoverCard {...coverCardProps(dict)} />
        </div>
      </Chapter>
    </main>
  );
}
