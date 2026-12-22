import type { Metadata } from "next";
import dynamic from "next/dynamic";
import "@/app/styles/pages/home.css";
import { APP_STORES, getStore, storeHref } from "@/app/components/appStores";
import { WEBAPP_URL } from "@/app/components/webApp";
import { LEADER_LINKS } from "@/app/components/siteLinks";
import { CALENDLY_URL } from "@/app/components/ui";
import Chapter from "@/app/components/system/Chapter";
import DemoBadge from "@/app/components/system/DemoBadge";
import AllocationDemo from "@/app/components/demos/AllocationDemo";
import CoverCard from "@/app/components/demos/CoverCard";
import FinaleDemo from "@/app/components/demos/FinaleDemo";
import ProgrammeChooser from "@/app/components/demos/ProgrammeChooser";
import QRCard from "@/app/components/demos/QRCard";
import StoreButtons from "@/app/components/demos/StoreButtons";
import CoinMedallion from "@/app/components/system/CoinMedallion";
import HomeHero from "@/app/components/home/HomeHero";
import PillarShowcase from "@/app/components/home/PillarShowcase";
import { AudienceChapter, ValuesChapter } from "@/app/components/home/ValuesAudience";
import { localizePath } from "@/i18n/config";
import { britishize } from "@/i18n/british";
import { getDictionary, getMotionCopy } from "@/i18n/get-dictionary";
import homeCopy from "@/i18n/motion/home";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";

// Heavy interactive chapters load on demand but are still rendered on the server.
const AdvisorChat = dynamic(() => import("@/app/components/home/AdvisorChat"));
const Stories = {
  Calm: dynamic(() => import("@/app/components/home/Stories").then((m) => m.CalmChapter)),
  Philosophy: dynamic(() => import("@/app/components/home/Stories").then((m) => m.PhilosophyChapter)),
  Vision: dynamic(() => import("@/app/components/home/Stories").then((m) => m.VisionChapter)),
  Approach: dynamic(() => import("@/app/components/home/Stories").then((m) => m.ApproachChapter)),
  Leadership: dynamic(() => import("@/app/components/home/Stories").then((m) => m.LeadershipChapter)),
};

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/", dict.meta.home, dict.meta.siteName);
}

const ICON = {
  invest: "M4 19h16 M6 15l4-4 3 3 6-7 M15 7h4v4",
  protect: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z M8.5 12l2.5 2.5 4.5-5",
  advisory: "M4 5h16v11H8l-4 4z M8 9h8 M8 12h5",
};
const FUND_ICONS = ["M12 3v9h9 M21 12a9 9 0 1 1-9-9", "M3 20h18 M6 16l4-5 4 3 5-7", "M6 3h12l3 6-9 12L3 9z M3 9h18"];
const AUDIENCE_ICONS = [
  "M3 7h18v13H3z M8 7V4h8v3",
  "M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M12 17.5s-3-1.8-3-3.6A1.6 1.6 0 0 1 12 13a1.6 1.6 0 0 1 3 .9c0 1.8-3 3.6-3 3.6z",
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
];

export default async function Home({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, motion] = await Promise.all([getDictionary(lang), getMotionCopy(lang)]);
  const h = lang === "en-GB" ? britishize(homeCopy) : homeCopy;
  const t = dict.home;
  const to = (p: string) => localizePath(lang, p);
  const bookSr = dict.common.newTab;

  const biz = dict.programs.offerings[2];
  const worlds = {
    professionals: { title: t.heroTitle, lede: t.heroSubtitle, note: t.heroNote },
    families: { title: dict.about.missionTitle, lede: dict.about.missionSubtitle, note: dict.about.mission.join(" · ") },
    business: { title: biz.title, lede: biz.body, note: biz.items.join(" · ") },
  };

  const [fInvest, fProtect, fAdvisory] = t.framework;
  const pillars = [
    { id: "invest", num: "01", title: fInvest.title, description: fInvest.description, icon: ICON.invest, image: "/images/fx-invest-gold.avif", imageAlt: h.framework.imageAlts.invest, cta: fInvest.cta, target: "invest", services: [h.framework.mutualFunds, ...fInvest.items].map((label, i) => ({ label, note: h.framework.notes.invest[i] })) },
    { id: "protect", num: "02", title: fProtect.title, description: fProtect.description, icon: ICON.protect, image: "/images/fx-protect-gold.avif", imageAlt: h.framework.imageAlts.protect, cta: fProtect.cta, target: "protect", services: fProtect.items.map((label, i) => ({ label, note: h.framework.notes.protect[i] })) },
    { id: "advisory", num: "03", title: fAdvisory.title, description: fAdvisory.description, icon: ICON.advisory, image: "/images/fx-advisory-gold.avif", imageAlt: h.framework.imageAlts.advisory, cta: fAdvisory.cta, target: "advisory", services: fAdvisory.items.map((label, i) => ({ label, note: h.framework.notes.advisory[i] })) },
  ];

  const offer = dict.programs.offerings;
  const newTab = { external: true, sr: bookSr };
  const audiences = [
    { text: t.audience[0], icon: AUDIENCE_ICONS[0], panel: { name: dict.programs.facapTitle, desc: dict.programs.facap[0], items: [...dict.programs.ideal, dict.programs.facap[1]], cta: dict.programs.idealCta, href: to("/programs") } },
    { text: t.audience[1], icon: AUDIENCE_ICONS[1], panel: { name: h.audience.protectionLegacy, desc: fProtect.description, items: [...fProtect.items.slice(0, 2), offer[1].items[3]], cta: fProtect.cta, href: to("/insurance") } },
    { text: t.audience[2], icon: AUDIENCE_ICONS[2], panel: { name: offer[0].title, desc: offer[0].body, items: offer[0].items.slice(0, 3), cta: dict.common.bookConsultation, href: CALENDLY_URL, ...newTab } },
  ];

  const programmes = [
    { id: "consultation", name: offer[0].title, desc: t.support[2].body, items: offer[0].items.slice(0, 3), cta: offer[0].cta, href: CALENDLY_URL, ...newTab, newTabSr: bookSr },
    { id: "facap", name: dict.programs.facapTitle, desc: t.support[0].body, items: [...dict.programs.ideal], cta: dict.programs.idealCta, href: to("/programs") },
    { id: "pwa", name: offer[1].title, desc: t.support[1].body, items: offer[1].items.slice(0, 3), cta: offer[1].cta, href: CALENDLY_URL, ...newTab, newTabSr: bookSr },
    { id: "business", name: offer[2].title, desc: t.support[3].body, items: offer[2].items.slice(0, 3), cta: offer[2].cta, href: CALENDLY_URL, ...newTab, newTabSr: bookSr },
  ];
  const choices = dict.programs.choose.map((c, i) => ({ programmeId: programmes[i].id, label: c.replace(/\*\*/g, "") }));

  const a = dict.appDownload;
  const stores = (["google-play", "app-store", "web"] as const).map((id) => {
    const s = getStore(id);
    const href = storeHref(s, "hero");
    if (id === "web") return { id, name: a.webName, eyebrow: a.webEyebrow, href, linkSr: a.webLinkSr, unavailableSr: a.webUnavailableSr };
    return { id, name: s.name, eyebrow: id === "google-play" ? a.googlePlayEyebrow : a.appStoreEyebrow, href, linkSr: a.linkSr.replace("{platform}", s.platform), unavailableSr: a.unavailableSr.replace("{platform}", s.platform) };
  });
  void APP_STORES;

  const covers = [
    { id: "life-health" as const, name: fProtect.items[0], desc: h.framework.notes.protect[0] },
    { id: "income" as const, name: fProtect.items[1], desc: h.framework.notes.protect[1] },
    { id: "assets" as const, name: fProtect.items[2], desc: h.framework.notes.protect[2] },
    { id: "business" as const, name: dict.insurance.offerings[0].title, desc: dict.insurance.offerings[0].body },
  ];
  const skins: [{ id: string; name: string }, { id: string; name: string }, { id: string; name: string }] = [
    { id: "midnight", name: h.protect.skins[0] }, { id: "gold", name: h.protect.skins[1] }, { id: "ivory", name: h.protect.skins[2] },
  ];

  const calmWords = t.calmTitle.split(" ");
  const calmTitle = { before: calmWords.slice(0, -2).join(" "), highlight: calmWords.slice(-2).join(" ") };
  const sec = "fx-section scroll-mt-20";
  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <Chapter id="hero" guideLine={h.guide.hero}>
        <HomeHero
          lang={lang}
          worlds={worlds}
          tagline={h.hero.tagline}
          ctaStart={{ label: dict.common.startJourney, href: "#framework" }}
          ctaBook={{ label: dict.common.bookConsultation, href: CALENDLY_URL, external: true, sr: bookSr }}
          chips={[
            { label: h.hero.mutualFunds, sub: fInvest.title, image: "/images/fx-invest-gold.avif" },
            { label: fProtect.items[0], sub: fProtect.title, image: "/images/fx-protect-gold.avif" },
            { label: fAdvisory.items[1], sub: fAdvisory.title, image: "/images/fx-advisory-gold.avif" },
          ]}
          copy={h.hero}
        />
      </Chapter>

      <Chapter id="values" guideLine={h.guide.values} className="overflow-hidden py-[72px] md:py-[110px]">
        <ValuesChapter title={t.valuesTitle} values={[...t.values]} lines={[...h.values.lines]} copy={h.values} />
      </Chapter>

      <Chapter id="audience" guideLine={h.guide.audience} className={sec}>
        <AudienceChapter title={t.audienceTitle} subtitle={t.audienceSubtitle} image="/images/footer-top.avif" audiences={audiences} copy={h.audience} />
      </Chapter>

      <Chapter id="framework" guideLine={h.guide.framework} className={sec}>
        <div className="fx-wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="text-xs font-extrabold tracking-[.16em] text-[var(--gold-text)]">{h.framework.eyebrow}</span>
              <h2 className="font-satoshi mt-2.5 text-[34px] leading-[1.05] font-extrabold tracking-[-.03em] sm:text-5xl lg:text-[52px]">{t.frameworkTitle}</h2>
            </div>
            <p className="max-w-[380px] text-[17px] leading-relaxed text-[rgba(var(--fg-rgb),.8)]">{h.framework.intro}</p>
          </div>
          <div className="mt-10">
            <PillarShowcase pillars={pillars} copy={{ tablist: t.frameworkTabs, pillarOf: h.framework.pillarOf, prev: h.framework.prev, next: h.framework.next, nextNamed: h.framework.nextNamed }} />
          </div>
          <noscript>
            <ul>{pillars.map((p) => <li key={p.id}><b>{p.title}</b>: {p.description} {p.services.map((s) => s.label).join(", ")}</li>)}</ul>
          </noscript>
        </div>
      </Chapter>

      <Chapter id="invest" guideLine={h.guide.invest} className={sec}>
        <div className="fx-wrap">
          <DemoBadge label={motion.demo.badge} />
          <h2 className="font-satoshi mt-4 text-[34px] leading-[1.05] font-extrabold tracking-[-.03em] sm:text-5xl lg:text-[52px]">{dict.invest.heroTitle}</h2>
          <p className="mt-4 max-w-[680px] text-lg text-[rgba(var(--fg-rgb),.85)]">{dict.invest.heroSubtitle} {dict.invest.heroNote}</p>
          <AllocationDemo className="mt-10" lang={lang} funds={[h.framework.mutualFunds, ...fInvest.items].map((name, i) => ({ id: `fund-${i}`, name, icon: FUND_ICONS[i] }))} copy={h.invest} />
        </div>
      </Chapter>

      <Chapter id="protect" guideLine={h.guide.protect} className={sec}>
        <div className="fx-wrap">
          <h2 className="font-satoshi text-[34px] leading-[1.05] font-extrabold tracking-[-.03em] sm:text-5xl lg:text-[52px]">{dict.insurance.heroTitle}</h2>
          <p className="mt-4 max-w-[680px] text-lg text-[rgba(var(--fg-rgb),.85)]">{fProtect.description} {h.protect.lead}</p>
          <CoverCard className="mt-11" covers={covers} skins={skins} copy={h.protect} shield={{ src: "/images/fx-protect-gold.avif", alt: h.protect.shieldAlt }} />
        </div>
      </Chapter>

      <Chapter id="advisory" guideLine={h.guide.advisory} className={sec}>
        <div className="fx-wrap flex flex-wrap items-center gap-12 lg:gap-16">
          <div className="min-w-0 flex-[1_1_440px]">
            <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold"><i aria-hidden className="h-[7px] w-[7px] rounded-full bg-[var(--gold-1)]" />{h.advisory.eyebrow}</span>
            <h2 className="font-satoshi mt-[18px] text-[32px] leading-[1.06] font-extrabold tracking-[-.03em] text-balance sm:text-[50px]">{fAdvisory.description}</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {fAdvisory.items.map((it) => <span key={it} className="glass rounded-full px-3.5 py-2 text-[13px]">{it}</span>)}
            </div>
            <p className="mt-4 text-[13px] text-[rgba(var(--fg-rgb),.75)]">{h.advisory.demoNote}</p>
          </div>
          <div className="flex min-w-0 flex-[0_1_380px] justify-center">
            <AdvisorChat copy={h.advisory} bookLabel={offer[0].cta} bookHref={CALENDLY_URL} />
          </div>
        </div>
      </Chapter>

      <Chapter id="calm" guideLine={h.guide.calm} className={`${sec} overflow-x-clip`}>
        <Stories.Calm title={calmTitle} subtitle={t.calmSubtitle} principles={[...t.calm]} copy={h.calm} />
      </Chapter>

      <Chapter id="philosophy" guideLine={h.guide.philosophy} className={sec}>
        <Stories.Philosophy eyebrow={dict.about.philosophyEyebrow} title={dict.about.philosophyTitle} image="/images/home-hero-mb.avif" caption={dict.about.missionTitle} beliefs={[...dict.about.philosophy]} copy={h.philosophy} />
      </Chapter>

      <Chapter id="vision" guideLine={h.guide.vision} className={sec}>
        <Stories.Vision eyebrow={dict.about.visionEyebrow} title={`${dict.about.visionTitle.before} ${dict.about.visionTitle.highlight} ${dict.about.visionTitle.after}`} lead={dict.about.mission[3] + "."} grow={h.vision.grow} lang={lang} copy={h.vision} />
      </Chapter>

      <Chapter id="support" guideLine={h.guide.support} className={sec}>
        <div className="fx-wrap">
          <h2 className="font-satoshi text-[34px] leading-[1.05] font-extrabold tracking-[-.03em] sm:text-5xl lg:text-[52px]">{t.supportTitle}</h2>
          <p className="mt-4 max-w-[700px] text-lg text-[rgba(var(--fg-rgb),.85)]">{dict.programs.heroNote}</p>
          <ProgrammeChooser className="mt-8" heading={h.support.heading} choices={choices} programmes={programmes} selectedLabel={h.support.selected} />
        </div>
      </Chapter>

      <Chapter id="approach" guideLine={h.guide.approach} className={sec}>
        <Stories.Approach eyebrow={dict.about.howTitle} title={dict.about.howEyebrow} subtitle={dict.about.howSubtitle} items={[...dict.about.principles]} copy={h.approach} />
      </Chapter>

      <Chapter id="leadership" guideLine={h.guide.leadership} className={sec}>
        <Stories.Leadership eyebrow={h.leadership.eyebrow} lead={t.leadershipSubtitle} name={t.leaderName} role={t.leaderRole} body={t.leaderBody} more={[...dict.about.leaderBio]} tagline="" imageAlt={t.leaderAlt} follow={{ label: dict.about.followLeader, href: LEADER_LINKS.LinkedIn, sr: bookSr }} copy={h.leadership} />
      </Chapter>

      <Chapter id="finale" guideLine={h.guide.finale} className="px-0 pt-[60px] pb-[72px] md:pt-[100px]">
        <div className="fx-wrap">
          <FinaleDemo
            lang={lang}
            copy={{ ...h.finale, rows: { invested: motion.demo.invested, legacy: motion.demo.legacy, cash: motion.demo.cash, protected: motion.demo.protected }, badge: motion.demo.badge, bullets: [...dict.download.highlights] }}
            actions={<StoreButtons stores={stores} comingSoon={a.comingSoon} toast={h.finale.comingSoonToast} />}
            aside={
              <>
                <div className="flex items-end gap-1.5">
                  <span className="fx-coin-sway block"><CoinMedallion size={72} /></span>
                  <p className="glass-float mb-12 max-w-[190px] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm font-bold">{h.finale.coinSays}</p>
                </div>
                <QRCard alt={a.qrAlt} title={a.qrTitle} caption={WEBAPP_URL ? a.qrBodyWeb : a.qrBody} />
              </>
            }
          />
        </div>
      </Chapter>
    </main>
  );
}
