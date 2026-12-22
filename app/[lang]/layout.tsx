import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AppDownloadProvider } from "../components/AppDownload";
import AppBanner from "../components/AppBanner";
import { APP_STORE_ID } from "../components/appStores";
import { LocaleProvider } from "../components/LocaleContext";
import { locales, SITE_URL } from "@/i18n/config";
import { getDictionary, getMotionCopy } from "@/i18n/get-dictionary";
import { resolveLocale, type LangParams } from "@/i18n/page";
import { themeInitScript } from "@/lib/theme";
import { FxAfterLoader, FxBeforeLoader } from "../components/chrome/FxLoader";
import { FxFooterLoader, FxNavLoader } from "../components/chrome/FxChromeLoader";
import { CALENDLY_URL } from "../components/ui";

// The interactive experience ships page by page. Until every page is rebuilt,
// the new shell (ambient layer, demo wallet, guide, curtain) is opt-in at build
// time so live pages are unchanged. Set NEXT_PUBLIC_FX=1 to enable.
const FX = process.env.NEXT_PUBLIC_FX === "1";
// The shell's JavaScript is gated inside FxLoader (a client module, where the flag is
// inlined and dead code is removed), so a flag-off build ships none of it.

const aileron = localFont({
  src: [
    { path: "../font/aileron/aileron.thin.woff2", weight: "100", style: "normal" },
    { path: "../font/aileron/aileron.thin-italic.woff2", weight: "100", style: "italic" },
    { path: "../font/aileron/aileron.ultralight.woff2", weight: "200", style: "normal" },
    { path: "../font/aileron/aileron.ultralight-italic.woff2", weight: "200", style: "italic" },
    { path: "../font/aileron/aileron.light.woff2", weight: "300", style: "normal" },
    { path: "../font/aileron/aileron.light-italic.woff2", weight: "300", style: "italic" },
    { path: "../font/aileron/aileron.regular.woff2", weight: "400", style: "normal" },
    { path: "../font/aileron/aileron.italic.woff2", weight: "400", style: "italic" },
    { path: "../font/aileron/aileron.semibold.woff2", weight: "600", style: "normal" },
    { path: "../font/aileron/aileron.semibold-italic.woff2", weight: "600", style: "italic" },
    { path: "../font/aileron/aileron.bold.woff2", weight: "700", style: "normal" },
    { path: "../font/aileron/aileron.bold-italic.woff2", weight: "700", style: "italic" },
    { path: "../font/aileron/aileron.heavy.woff2", weight: "800", style: "normal" },
    { path: "../font/aileron/aileron.heavy-italic.woff2", weight: "800", style: "italic" },
    { path: "../font/aileron/aileron.black.woff2", weight: "900", style: "normal" },
    { path: "../font/aileron/aileron.black-italic.woff2", weight: "900", style: "italic" },
  ],
  variable: "--font-aileron",
});

const satoshi = localFont({
  src: [
    { path: "../font/satoshi/Satoshi-Light.woff2", weight: "300", style: "normal" },
    { path: "../font/satoshi/Satoshi-LightItalic.woff2", weight: "300", style: "italic" },
    { path: "../font/satoshi/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "../font/satoshi/Satoshi-Italic.woff2", weight: "400", style: "italic" },
    { path: "../font/satoshi/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "../font/satoshi/Satoshi-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "../font/satoshi/Satoshi-Bold.woff2", weight: "700", style: "normal" },
    { path: "../font/satoshi/Satoshi-BoldItalic.woff2", weight: "700", style: "italic" },
    { path: "../font/satoshi/Satoshi-Black.woff2", weight: "900", style: "normal" },
    { path: "../font/satoshi/Satoshi-BlackItalic.woff2", weight: "900", style: "italic" },
  ],
  variable: "--font-satoshi",
});

// Every locale is prerendered; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.home.title,
    description: dict.meta.siteDescription,
    // Safari's Smart App Banner, once the iOS app is on the App Store.
    ...(APP_STORE_ID && { itunes: { appId: APP_STORE_ID } }),
  };
}

export default async function RootLayout({ children, params }: LangParams & { children: React.ReactNode }) {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  const motion = FX ? await getMotionCopy(lang) : null;

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>{FX && <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />}</head>
      {/* suppressHydrationWarning: browser extensions (Grammarly, password managers, translators) add attributes
          to <body> before React loads, which React reports as a hydration mismatch. It is not a bug in the page. */}
      <body suppressHydrationWarning className={`${aileron.variable} ${satoshi.variable} antialiased`}>
        {motion && <FxBeforeLoader copy={motion} />}
        <LocaleProvider value={{ lang, notFound: dict.notFound, nav: dict.nav }}>
          <AppDownloadProvider labels={dict.appDownload}>
            {motion ? (
              <FxNavLoader lang={lang} labels={{ ...dict.nav, logIn: dict.common.logIn, getTheApp: dict.common.getTheApp }} copy={motion} />
            ) : (
              <Navbar lang={lang} labels={{ ...dict.nav, logIn: dict.common.logIn, getTheApp: dict.common.getTheApp }} />
            )}
            <div className={motion ? "pt-[68px] fx-footer-gap" : "pt-[68px]"}>{children}</div>
            {motion ? (
              <FxFooterLoader lang={lang} copy={motion} dict={{ footer: dict.footer, common: dict.common, appDownload: dict.appDownload, nav: { contact: dict.nav.contact } }} />
            ) : (
              <Footer lang={lang} dict={dict} />
            )}
            <AppBanner labels={dict.appDownload} />
            {motion && <FxAfterLoader copy={motion} lang={lang} bookHref={CALENDLY_URL} />}
          </AppDownloadProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
