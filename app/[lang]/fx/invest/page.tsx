import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import { AppDownloadButton } from "@/app/components/AppDownload";
import { CALENDLY_URL } from "@/app/components/ui";
import NoiseClarity from "@/app/components/ipi/NoiseClarity";
import ProductExplorer, { type CatId, type Product } from "@/app/components/ipi/ProductExplorer";
import { getIpiCopy, getRiskWording } from "@/app/components/ipi/copy";
import { allocationProps } from "@/app/components/ipi/demoProps";
import DemoBadge from "@/app/components/system/DemoBadge";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import "@/app/styles/pages/invest-protect-insurance.css";

const AllocationDemo = dynamic(() => import("@/app/components/demos/AllocationDemo"));

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/invest", dict.meta.invest, dict.meta.siteName);
}

// Our grouping of the six products for the filter tabs, and their icons (stroke paths).
const META: { cat: CatId; icon: string }[] = [
  { cat: "stocks", icon: "M3 20h18 M6 16l4-5 4 3 5-7" },
  { cat: "stocks", icon: "M3 20h18 M5 17V9 M10 17V5 M15 17v-6 M20 17V8" },
  { cat: "fixed", icon: "M4 6h16v12H4z M8 10h8 M8 14h5" },
  { cat: "savings", icon: "M5 10h14l-1 9H6z M8 10V7a4 4 0 0 1 8 0v3" },
  { cat: "fixed", icon: "M12 3v18 M5 8h14 M5 16h14" },
  { cat: "managed", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 3" },
];

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, ipi, risk] = await Promise.all([getDictionary(lang), getIpiCopy(lang), getRiskWording(lang)]);
  const t = dict.invest;
  const c = ipi.invest;
  const products: Product[] = t.products.map((p, i) => ({ id: `p${i}`, title: p.title, body: p.body, cat: META[i].cat, icon: META[i].icon, hasRate: /\d\s?%/.test(p.body) }));
  const riskShort = risk.full.split(/(?<=[.。])\s/)[0];

  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <FxHero
        title={{ before: t.heroTitle }}
        subtitle={t.heroSubtitle}
        image={{ desktop: "/images/invest-hero-dk.avif", mobile: "/images/invest-hero-mb.avif" }}
        chips={[{ label: t.products[0].title }, { label: t.products[2].title }, { label: t.products[5].title }]}
      >
        <AppDownloadButton placement="hero" className="btn-gold justify-center">{dict.common.startJourney}</AppDownloadButton>
        <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="glass inline-flex min-h-11 items-center justify-center rounded-full px-6 font-semibold">
          {dict.common.bookConsultation}
          <span className="sr-only"> ({dict.common.newTab})</span>
        </a>
      </FxHero>

      <Chapter id="philosophy" guideLine={c.guide.noise} className="fx-section">
        <div className="fx-wrap">
          <NoiseClarity text={t.heroNote} labels={c.noise} />
        </div>
      </Chapter>

      <Chapter id="products" guideLine={c.guide.explorer} className="fx-section ipi-tight">
        <div className="fx-wrap space-y-8">
          <h2 className="font-satoshi text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">{t.productsTitle}</h2>
          <ProductExplorer
            products={products}
            labels={{
              ...c.explorer,
              title: t.productsTitle,
              startLabel: t.productsCta,
              risk: risk.full,
              riskRates: risk.rates,
              riskShort,
            }}
          />
        </div>
      </Chapter>

      <Chapter id="allocation" guideLine={c.guide.allocation} className="fx-section ipi-tight">
        <div className="fx-wrap space-y-8">
          <div className="max-w-2xl space-y-3">
            <DemoBadge label={allocationProps(dict).copy.badge} />
            <h2 className="font-satoshi text-3xl font-extrabold text-balance sm:text-4xl lg:text-5xl">{c.allocation.title}</h2>
            <p className="text-lg text-[rgba(var(--fg-rgb),.85)]">{c.allocation.body}</p>
          </div>
          <AllocationDemo lang={lang} {...allocationProps(dict)} />
        </div>
      </Chapter>
    </main>
  );
}
