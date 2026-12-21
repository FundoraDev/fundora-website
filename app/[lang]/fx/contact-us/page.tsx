import type { Metadata } from "next";
import { CONTACT } from "@/app/components/siteLinks";
import { CALENDLY_URL } from "@/app/components/ui";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import ContactPaths from "@/app/components/cdf/ContactPaths";
import ContactReach from "@/app/components/cdf/ContactReach";
import ConsultStrip from "@/app/components/cdf/ConsultStrip";
import FaqLinkCard from "@/app/components/cdf/FaqLinkCard";
import { localizePath } from "@/i18n/config";
import { getDictionary, getMotionCopy } from "@/i18n/get-dictionary";
import { getCdfCopy } from "@/i18n/motion/contact-download-faq";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import "@/app/styles/pages/contact-download-faq.css";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/contact-us", dict.meta.contact, dict.meta.siteName);
}

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, motion] = await Promise.all([getDictionary(lang), getMotionCopy(lang)]);
  const cdf = getCdfCopy(lang).contact;
  const t = dict.contact;
  const foot = motion.footer;
  const newTab = dict.common.newTab;
  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <FxHero title={{ before: t.title }} subtitle={t.subtitle} image={{ desktop: "/images/fx-about-hero-dk-gold.avif", mobile: "/images/fx-about-hero-mb-gold.avif" }} />
      <Chapter id="paths" guideLine={cdf.guide.paths} className="fx-section">
        <div className="fx-wrap">
          <ContactPaths
            label={cdf.pathsLabel}
            selectedLabel={cdf.selected}
            cards={[
              { id: "advisor", title: t.consultTitle, body: t.consultBody, cta: dict.common.bookConsultation, href: CALENDLY_URL, external: true, srNewTab: newTab },
              { id: "app", title: t.appTitle, body: t.appBody, cta: dict.common.getTheApp, href: localizePath(lang, "/download"), external: false },
            ]}
          />
        </div>
      </Chapter>
      <Chapter id="reach" guideLine={cdf.guide.reach} className="fx-section !pt-0">
        <div className="fx-wrap space-y-6">
          <h2 className="font-satoshi text-3xl font-extrabold sm:text-4xl">{t.directTitle}</h2>
          <ContactReach
            copiedLabel={foot.copied}
            mapsLabel={foot.openMaps}
            newTab={newTab}
            items={[
              { id: "email", label: t.emailLabel, value: CONTACT.email, href: `mailto:${CONTACT.email}`, copyLabel: foot.copyEmail },
              { id: "phone", label: t.phoneLabel, value: CONTACT.phone, href: `tel:${CONTACT.phoneE164}`, copyLabel: foot.copyNumber },
              { id: "office", label: t.officeLabel, value: CONTACT.address, copyLabel: cdf.copyAddress, mapsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}` },
            ]}
          />
        </div>
      </Chapter>
      <Chapter id="consult" guideLine={cdf.guide.consult} className="fx-section !pt-0">
        <div className="fx-wrap">
          <ConsultStrip
            title={t.consultBody}
            body=""
            slots={[...cdf.slots]}
            slotsLabel={cdf.consultLabel}
            badge={cdf.slotsBadge}
            note={cdf.slotsNote}
            chosen={cdf.chosen}
            cta={dict.common.bookConsultation}
            href={CALENDLY_URL}
            newTab={newTab}
          />
        </div>
      </Chapter>
      <Chapter id="faq" guideLine={cdf.guide.faq} className="fx-section !pt-0">
        <div className="fx-wrap">
          <FaqLinkCard prompt={t.faqPrompt} link={t.faqLink} href={localizePath(lang, "/faq")} />
        </div>
      </Chapter>
    </main>
  );
}
