import type { Metadata } from "next";
import { APP_STORES, DOWNLOAD_PAGE_URL, isWebApp, storeHref } from "@/app/components/appStores";
import { WEBAPP_URL } from "@/app/components/webApp";
import Chapter from "@/app/components/system/Chapter";
import DownloadHero from "@/app/components/cdf/DownloadHero";
import QrCard from "@/app/components/cdf/QrCard";
import StoreChooser, { type StoreTile } from "@/app/components/cdf/StoreChooser";
import WalletSummary from "@/app/components/cdf/WalletSummary";
import { getDictionary, getMotionCopy } from "@/i18n/get-dictionary";
import { getCdfCopy } from "@/i18n/motion/contact-download-faq";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";
import { format } from "@/i18n/rich";
import "@/app/styles/pages/contact-download-faq.css";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/download", dict.meta.download, dict.meta.siteName);
}

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, motion] = await Promise.all([getDictionary(lang), getMotionCopy(lang)]);
  const c = getCdfCopy(lang).download;
  const t = dict.download;
  const a = dict.appDownload;

  const tiles: StoreTile[] = APP_STORES.map((s) => {
    const platform = { platform: s.platform };
    const web = isWebApp(s);
    return {
      id: s.id,
      name: web ? a.webName : s.name,
      eyebrow: web ? a.webEyebrow : s.id === "google-play" ? a.googlePlayEyebrow : a.appStoreEyebrow,
      href: storeHref(s, "download_page"),
      newTab: !web,
      availableLabel: a.available,
      comingLabel: a.comingSoon,
      unavailable: web ? a.webUnavailable : format(a.unavailable, platform),
      linkSr: web ? a.webLinkSr : format(a.linkSr, platform),
    };
  });

  return (
    <main className="fx bg-[var(--bg)] text-[var(--ink)]">
      <Chapter id="hero" guideLine={c.guide.hero}>
        <DownloadHero
          lang={lang}
          title={t.title}
          body={t.body}
          features={[...t.highlights]}
          featuresLabel={c.featuresLabel}
          phoneLabel={c.phoneLabel}
          caption={c.phoneCaption}
          screenTitles={[...c.screenTitles]}
          balance={c.balance}
          coversLabel={c.covers}
          coverNames={c.coverNames}
          demo={{ cash: motion.demo.cash, invested: motion.demo.invested, protected: motion.demo.protected, legacy: motion.demo.legacy }}
        />
      </Chapter>
      <Chapter id="stores" guideLine={c.guide.stores} className="fx-section !pt-0">
        <div className="fx-wrap space-y-6">
          <h2 className="font-satoshi text-3xl font-extrabold sm:text-4xl">{t.chooseStore}</h2>
          <StoreChooser tiles={tiles} toast={c.toast} />
        </div>
      </Chapter>
      <Chapter id="qr" guideLine={c.guide.qr} className="fx-section !pt-0">
        <div className="fx-wrap">
          <QrCard
            title={a.qrTitle}
            body={WEBAPP_URL ? a.qrBodyWeb : a.qrBody}
            alt={a.qrAlt}
            enlarge={c.qrEnlarge}
            shrink={c.qrShrink}
            copyLabel={c.copyLink}
            copiedLabel={c.copiedLink}
            link={DOWNLOAD_PAGE_URL}
          />
        </div>
      </Chapter>
      <Chapter id="wallet" guideLine={c.guide.wallet} className="fx-section !pt-0">
        <div className="fx-wrap">
          <WalletSummary
            lang={lang}
            title={c.walletTitle}
            body={c.walletBody}
            badge={motion.demo.badge}
            refill={c.refill}
            labels={{ cash: motion.demo.cash, invested: motion.demo.invested, protected: motion.demo.protected, legacy: motion.demo.legacy }}
          />
        </div>
      </Chapter>
    </main>
  );
}
