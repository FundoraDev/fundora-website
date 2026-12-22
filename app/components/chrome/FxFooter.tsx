"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { FaInstagram, FaLinkedin, FaTiktok, FaYoutube, FaXTwitter } from "react-icons/fa6";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { MotionCopy } from "@/i18n/motion/en";
import { format } from "@/i18n/rich";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { AppDownloadButton } from "../AppDownload";
import { APP_STORES } from "../appStores";
import { COMPANY_LINKS, CONTACT, REGULATORY_LINKS, SOCIAL_LINKS } from "../siteLinks";
import StoreBadge from "../StoreBadge";
import { CALENDLY_URL } from "../ui";
import CopyButton from "../system/CopyButton";
import SplitReveal from "../system/SplitReveal";

export type FooterDict = Pick<Dictionary, "footer" | "common" | "appDownload"> & { nav: Pick<Dictionary["nav"], "contact"> };

const socials = (
  [
    { name: "X", icon: FaXTwitter },
    { name: "Instagram", icon: FaInstagram },
    { name: "LinkedIn", icon: FaLinkedin },
    { name: "TikTok", icon: FaTiktok },
    { name: "YouTube", icon: FaYoutube },
  ] as const
).flatMap((s) => (SOCIAL_LINKS[s.name] ? [{ ...s, url: SOCIAL_LINKS[s.name] as string }] : []));

const link = "lnk inline-flex min-h-8 items-center hover:text-[var(--gold-text)]";

/** The themed footer shown on every page: parallax CTA with a word-by-word reveal,
 *  link columns, the QR card, copyable contact cards and the regulatory disclaimer
 *  (verbatim, from the dictionary). */
export default function FxFooter({ lang, dict, copy }: { lang: Locale; dict: FooterDict; copy: MotionCopy }) {
  const t = dict.footer;
  const to = (p: string) => localizePath(lang, p);
  const cta = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !img.current || !cta.current) return;
      gsap.fromTo(img.current, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: cta.current, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: cta },
  );

  const columns = [
    { title: t.productTitle, links: [
      [t.product.stocks, "/invest"], [t.product.fixedIncome, "/invest"], [t.product.alternatives, "/invest"], [t.product.retirement, "/invest"],
      [t.product.life, "/insurance"], [t.product.incomeProtection, "/insurance"], [t.product.assetCoverage, "/insurance"],
    ].map(([label, href]) => ({ label, href: to(href) })) },
    { title: t.companyTitle, links: [
      { label: t.company.about, href: to("/about") },
      { label: dict.nav.contact, href: to("/contact-us") },
      { label: t.company.faq, href: to("/faq") },
      { label: dict.common.getTheApp, href: to("/download") },
      ...(["blog", "partner", "affiliates", "press", "careers"] as const).flatMap((k) => (COMPANY_LINKS[k] ? [{ label: t.company[k], href: COMPANY_LINKS[k] as string }] : [])),
    ] },
    { title: t.legalTitle, links: [
      { label: t.legal.policy, href: to("/policy") }, { label: t.legal.terms, href: to("/terms") },
      { label: t.legal.disclosures, href: to("/disclosures") }, { label: t.legal.privacy, href: to("/privacy") },
    ] },
  ];
  const regulatory = (["customerSummaries", "brokerCheck"] as const).flatMap((k) => (REGULATORY_LINKS[k] ? [{ label: t[k], href: REGULATORY_LINKS[k] as string }] : []));
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`;

  return (
    <footer className="fx relative bg-[var(--bg)] text-[var(--ink)]">
      {/* CTA over footer-top.avif with parallax and a word-by-word reveal */}
      <div ref={cta} data-fx-cta className="relative isolate overflow-hidden px-4 py-20 sm:px-6 lg:py-32">
        <div ref={img} aria-hidden className="absolute inset-x-0 -top-[10%] -bottom-[10%] -z-10">
          <Image src="/images/footer-top.avif" alt="" fill sizes="100vw" className="object-cover" />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--image-overlay)" }} />
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-satoshi text-[28px] leading-tight font-extrabold text-balance md:text-[38px] lg:text-[48px]">
            <SplitReveal text={t.ctaTitle} />
            <span className="mt-1 block sm:mt-2">
              {t.ctaHighlight.before} <span className="fx-gold-text">{t.ctaHighlight.highlight}</span>
              {t.ctaHighlight.after}
            </span>
          </h2>
          <p className="mx-auto mt-5 mb-8 max-w-2xl text-lg text-pretty text-[rgba(var(--fg-rgb),.8)] md:text-2xl">{t.ctaBody}</p>
          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn-gold justify-center font-bold">
              {dict.common.bookConsultation}
              <span className="sr-only"> ({dict.common.newTab})</span>
            </a>
            <AppDownloadButton placement="footer_cta" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--gold-2)] px-6 font-bold text-[var(--gold-text)]">
              {dict.common.getTheApp}
            </AppDownloadButton>
          </div>
        </div>
      </div>

      {(regulatory.length > 0 || socials.length > 0) && (
        <div className="border-y border-[var(--glass-border)] px-4 py-4 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex flex-wrap gap-4">
              {regulatory.map((r) => (
                <a key={r.label} href={r.href} target="_blank" rel="noopener noreferrer" className={`${link} underline`}>{r.label}</a>
              ))}
            </div>
            {socials.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="mr-2">{t.followUs}</span>
                {socials.map(({ name, icon: Icon, url }) => (
                  <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={format(t.followOn, { network: name })} className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:text-[var(--gold-text)]">
                    <Icon className="h-5 w-5" aria-hidden />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 text-sm md:text-base lg:grid-cols-3">
          {columns.map((c, i) => (
            <div key={c.title} className={i === 2 ? "col-span-2 lg:col-span-1" : undefined}>
              <h3 className="mb-2 font-bold sm:mb-3">{c.title}</h3>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}><Link href={l.href} className={link}>{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div>
          <h3 className="mb-3 font-bold">{t.getTheApp}</h3>
          <div className="flex flex-wrap items-center gap-4">
            <span className="relative block h-[96px] w-[96px] shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
              <Image src="/images/app-download-qr.svg" alt="" width={84} height={84} />
              <i aria-hidden className="absolute right-1 left-1 h-0.5 rounded bg-[#c3a346] shadow-[0_0_10px_#feef9c]" style={{ animation: "scanLine 2.6s ease-in-out infinite" }} />
            </span>
            <div className="flex flex-wrap gap-3">
              {APP_STORES.map((s) => (
                // The black store buttons get a gold hairline so they stay visible on the dark footer.
                <span key={s.id} className="fx-store inline-flex rounded-[10px] ring-1 ring-[rgba(254,239,156,.45)]">
                  <StoreBadge store={s} placement="footer_badges" labels={dict.appDownload} variant="badge" />
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 max-w-sm text-sm text-[rgba(var(--fg-rgb),.75)]">{copy.footer.qrCaption}</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-4 px-4 pb-10 sm:px-6 md:grid-cols-3">
        <div className="glass rounded-[var(--r-sm)] p-4">
          <span className="text-[11px] font-bold tracking-widest text-[var(--gold-text)] uppercase">{copy.footer.emailLabel}</span>
          <a href={`mailto:${CONTACT.email}`} className="mt-1 block break-all font-semibold">{CONTACT.email}</a>
          <CopyButton text={CONTACT.email} label={copy.footer.copyEmail} copiedLabel={copy.footer.copied} className="mt-3" />
        </div>
        <div className="glass rounded-[var(--r-sm)] p-4">
          <span className="text-[11px] font-bold tracking-widest text-[var(--gold-text)] uppercase">{copy.footer.phoneLabel}</span>
          <a href={`tel:${CONTACT.phoneE164}`} className="mt-1 block font-semibold">{CONTACT.phone}</a>
          <CopyButton text={CONTACT.phone.replace(/\s/g, "")} label={copy.footer.copyNumber} copiedLabel={copy.footer.copied} className="mt-3" />
        </div>
        <div className="glass rounded-[var(--r-sm)] p-4">
          <span className="text-[11px] font-bold tracking-widest text-[var(--gold-text)] uppercase">{copy.footer.officeLabel}</span>
          <p className="mt-1 font-semibold">{CONTACT.address}</p>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-9 items-center text-xs font-bold text-[var(--gold-text)] underline">{copy.footer.openMaps}</a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-3 border-t border-[var(--glass-border)] px-4 py-8 text-sm leading-relaxed text-[rgba(var(--fg-rgb),.8)] sm:px-6 md:text-base">
        <p>{t.about}</p>
        <p className="text-xs text-[rgba(var(--fg-rgb),.6)]">{copy.footer.demoNote}</p>
      </div>
    </footer>
  );
}
