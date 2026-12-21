import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import { CALENDLY_URL } from "@/app/components/ui";
import InsuranceExperience from "@/app/components/ipi/InsuranceExperience";
import { getIpiCopy } from "@/app/components/ipi/copy";
import { coverCardProps } from "@/app/components/ipi/demoProps";
import DemoBadge from "@/app/components/system/DemoBadge";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import "@/app/styles/pages/invest-protect-insurance.css";

const CoverCard = dynamic(() => import("@/app/components/demos/CoverCard"));

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/insurance", dict.meta.insurance, dict.meta.siteName);
}

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, ipi] = await Promise.all([getDictionary(lang), getIpiCopy(lang)]);
  const t = dict.insurance;
  const c = ipi.insurance;
  const plans = t.offerings.map((o, i) => ({ id: `plan${i}`, title: o.title, body: o.body }));

  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <FxHero
        title={{ before: t.heroTitle }}
        subtitle={t.heroSubtitle}
        image={{ desktop: "/images/insurance-hero-sm.avif", mobile: "/images/insurance-hero-sm.avif" }}
        chips={plans.slice(0, 3).map((p, i) => ({ label: p.title, sub: t.offerings[i].body }))}
      >
        <a href="#plans" className="btn-gold justify-center">{t.heroCta}</a>
        <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="glass inline-flex min-h-11 items-center justify-center rounded-full px-6 font-semibold">
          {dict.common.bookConsultation}
          <span className="sr-only"> ({dict.common.newTab})</span>
        </a>
      </FxHero>

      <InsuranceExperience
        plans={plans}
        labels={{
          redefineTitle: t.redefiningTitle,
          paragraphs: t.redefining,
          plansTitle: t.offeringsTitle,
          redefine: c.redefine,
          plans: { ...c.plans, choose: t.heroCta },
          guide: c.guide,
          book: dict.common.bookConsultation,
          newTab: dict.common.newTab,
          calendly: CALENDLY_URL,
        }}
      />

      <Chapter id="card" guideLine={c.guide.card} className="fx-section ipi-tight">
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
