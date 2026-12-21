import type { Metadata } from "next";
import { CONTACT } from "@/app/components/siteLinks";
import { CALENDLY_URL } from "@/app/components/ui";
import Chapter from "@/app/components/system/Chapter";
import FxHero from "@/app/components/system/FxHero";
import ContactReach from "@/app/components/cdf/ContactReach";
import FaqExplorer from "@/app/components/cdf/FaqExplorer";
import { localizePath, SITE_URL } from "@/i18n/config";
import { getDictionary, getFaq, getMotionCopy } from "@/i18n/get-dictionary";
import { getCdfCopy } from "@/i18n/motion/contact-download-faq";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import "@/app/styles/pages/contact-download-faq.css";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/faq", dict.meta.faq, dict.meta.siteName);
}

const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[(.+?)\]\((\/[^)\s]*)\)/g, "$1");

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, faq, motion] = await Promise.all([getDictionary(lang), getFaq(lang), getMotionCopy(lang)]);
  const c = getCdfCopy(lang).faq;
  const foot = motion.footer;
  const newTab = dict.common.newTab;

  // The existing risk wording, quoted from the FAQ itself and kept visible under the list.
  const riskNote = faq.groups.flatMap((g) => g.items.flatMap((i) => i.a)).find((p) => /carry risk/i.test(p));

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    url: `${SITE_URL}${localizePath(lang, "/faq")}`,
    mainEntity: faq.groups.flatMap((g) => g.items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a.map(plain).join(" ") } }))),
  };

  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <FxHero title={{ before: faq.title }} subtitle={faq.intro} image={{ desktop: "/images/programs-hero-dk.avif", mobile: "/images/programs-hero-mb.avif" }} />
      <Chapter id="questions" guideLine={c.guide.list} className="fx-section">
        <div className="fx-wrap max-w-4xl space-y-8">
          <FaqExplorer
            lang={lang}
            contactHref={localizePath(lang, "/contact-us")}
            groups={faq.groups.map((g) => ({ id: g.id, title: g.title, items: g.items.map((i) => ({ q: i.q, a: [...i.a] })) }))}
            labels={{
              tabsLabel: faq.jumpTo, searchLabel: c.searchLabel, searchPlaceholder: c.searchPlaceholder, clear: c.clear, resultsCount: c.resultsCount, resultsOne: c.resultsOne,
              noResultsTitle: c.noResultsTitle, noResultsBody: c.noResultsBody, askUs: c.askUs, several: c.several, helpful: c.helpful, yes: c.yes, no: c.no, thanks: c.thanks,
              linkCopy: c.linkCopy, linkCopied: c.linkCopied,
            }}
          />
          {riskNote && <p className="cdf-card cdf-muted p-5 text-sm sm:text-base" data-testid="faq-risk">{plain(riskNote).replace(/^No\.\s+/, "")}</p>}
          <noscript>
            {faq.groups.map((g) => (
              <section key={g.id}>
                <h2>{g.title}</h2>
                {g.items.map((i) => (
                  <div key={i.q}>
                    <h3>{i.q}</h3>
                    {i.a.map((p) => <p key={p}>{plain(p)}</p>)}
                  </div>
                ))}
              </section>
            ))}
          </noscript>
        </div>
      </Chapter>
      <Chapter id="still" guideLine={c.guide.still} className="fx-section !pt-0">
        <div className="fx-wrap space-y-6">
          <div className="space-y-2">
            <h2 className="font-satoshi text-3xl font-extrabold sm:text-4xl">{faq.stillTitle}</h2>
            <p className="cdf-muted text-lg">{faq.stillBody}</p>
          </div>
          <ContactReach
            copiedLabel={foot.copied}
            mapsLabel={foot.openMaps}
            newTab={newTab}
            items={[
              { id: "email", label: dict.contact.emailLabel, value: CONTACT.email, href: `mailto:${CONTACT.email}`, copyLabel: foot.copyEmail },
              { id: "phone", label: dict.contact.phoneLabel, value: CONTACT.phone, href: `tel:${CONTACT.phoneE164}`, copyLabel: foot.copyNumber },
            ]}
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn-gold">
              {dict.common.bookConsultation}
              <span className="sr-only"> ({newTab})</span>
            </a>
            <a href={localizePath(lang, "/contact-us")} className="cdf-pill">{dict.contact.title}</a>
          </div>
        </div>
      </Chapter>
    </main>
  );
}
