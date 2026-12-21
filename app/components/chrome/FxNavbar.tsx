"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { localizePath, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { MotionCopy } from "@/i18n/motion/en";
import { useFundoraStore, type World } from "@/lib/store/fundora-store";
import { AppDownloadButton } from "../AppDownload";
import LanguageSwitcher from "../LanguageSwitcher";
import { WEBAPP_SIGN_IN_URL } from "../webApp";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import CoinMedallion from "../system/CoinMedallion";

type Props = { lang: Locale; labels: Dictionary["nav"] & { logIn: string; getTheApp: string }; copy: MotionCopy };

function LogIn({ className, onClick, children }: { className: string; onClick?: () => void; children: React.ReactNode }) {
  if (!WEBAPP_SIGN_IN_URL)
    return <AppDownloadButton placement="navbar" onClick={onClick} className={className}>{children}</AppDownloadButton>;
  return <a href={WEBAPP_SIGN_IN_URL} onClick={onClick} className={`inline-flex items-center justify-center ${className}`}>{children}</a>;
}

const WORLDS: World[] = ["professionals", "families", "business"];

/** The themed site nav: follows --bg/--ink, compacts into frosted glass after 80px,
 *  slides a gold underline to the active link, and carries the world switcher,
 *  theme/sound/lights toggles and the notification bell. Fixed 68px tall so the
 *  festive lights and page offset never move. */
export default function FxNavbar({ lang, labels, copy }: Props) {
  const path = stripLocale(usePathname() ?? "/");
  const world = useFundoraStore((s) => s.world);
  const setWorld = useFundoraStore((s) => s.setWorld);
  const sound = useFundoraStore((s) => s.sound);
  const setSound = useFundoraStore((s) => s.setSound);
  const lights = useFundoraStore((s) => s.lights);
  const setLights = useFundoraStore((s) => s.setLights);
  const [menu, setMenu] = useState(false);
  const [compact, setCompact] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  const links = [
    { href: "/about", label: labels.about },
    { href: "/invest", label: labels.invest },
    { href: "/insurance", label: labels.insurance },
    { href: "/programs", label: labels.programs },
    { href: "/contact-us", label: labels.contact },
  ];
  const active = (h: string) => path === h || path.startsWith(`${h}/`);

  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setCompact(scrollY > 80));
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", on);
    };
  }, []);

  // The gold underline slides to the active link when the route changes.
  useLayoutEffect(() => {
    const el = list.current?.querySelector<HTMLElement>("[aria-current=page]");
    const b = bar.current;
    if (!b) return;
    if (!el) {
      b.style.opacity = "0";
      return;
    }
    b.style.transition = placed.current ? "transform .45s var(--ease), width .45s var(--ease), opacity .3s" : "none";
    b.style.opacity = "1";
    b.style.width = `${el.offsetWidth}px`;
    b.style.transform = `translateX(${el.offsetLeft}px)`;
    placed.current = true;
  }, [path]);

  useEffect(() => {
    document.body.toggleAttribute("data-menu-open", menu);
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.body.removeAttribute("data-menu-open");
    };
  }, [menu]);

  const worldSwitch = (className = "") => (
    <div role="group" aria-label={copy.nav.world} className={`fx-glassbtn inline-flex rounded-full p-0.5 ${className}`}>
      {WORLDS.map((w) => (
        <button key={w} type="button" aria-pressed={world === w} onClick={() => setWorld(w)}
          className={`min-h-9 rounded-full px-3 text-xs font-bold transition-colors ${world === w ? "bg-[var(--gold-1)] text-[#1a1405]" : "text-[var(--ink)] hover:text-[var(--gold-text)]"}`}>
          {copy.nav.worlds[w]}
        </button>
      ))}
    </div>
  );

  const tools = (
    <>
      <ThemeToggle toDark={copy.chrome.themeToDark} toLight={copy.chrome.themeToLight} className="fx-iconbtn" />
      <button type="button" aria-pressed={sound} aria-label={sound ? copy.chrome.soundOff : copy.chrome.soundOn} onClick={() => setSound(!sound)} className="fx-iconbtn">
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H2v6h4l5 4V5z" />
          {sound ? <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /> : <path d="m22 9-6 6m0-6 6 6" />}
        </svg>
      </button>
      <button type="button" aria-pressed={lights} aria-label={lights ? copy.chrome.lightsOff : copy.chrome.lightsOn} onClick={() => setLights(!lights)} className={`fx-iconbtn ${lights ? "text-[var(--gold-text)]" : ""}`}>
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill={lights ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
        </svg>
      </button>
      <NotificationBell copy={copy} lang={lang} />
    </>
  );

  return (
    <>
      <nav aria-label={labels.main} data-compact={compact || undefined} className="fx fx-nav fixed top-0 right-0 left-0 z-[100] flex h-[68px] items-center justify-between gap-3 px-4 text-[var(--ink)] sm:px-6">
        <Link href={localizePath(lang, "/")} aria-label={labels.home} className="flex min-h-11 shrink-0 items-center gap-2" onClick={() => setMenu(false)}>
          <Image alt="" src="/fundora.png" width={30} height={30} />
          <span className="font-sans text-[22px] font-bold">fundora</span>
        </Link>

        <div className="hidden min-w-0 items-center gap-6 xl:flex">
          {worldSwitch()}
          <ul ref={list} className="relative flex items-center gap-7">
            <span ref={bar} aria-hidden className="absolute -bottom-1.5 left-0 h-0.5 w-0 rounded-full bg-[var(--gold-1)] opacity-0" />
            {links.map((l) => (
              <li key={l.href}>
                <Link href={localizePath(lang, l.href)} aria-current={active(l.href) ? "page" : undefined}
                  className={`text-[15px] font-medium transition-colors ${active(l.href) ? "text-[var(--gold-text)]" : "hover:text-[var(--gold-text)]"}`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden items-center gap-2 xl:flex">
          {tools}
          <LanguageSwitcher lang={lang} labels={labels} variant="dropdown" />
          <LogIn className="min-h-10 rounded-full border border-[var(--gold-2)] px-4 text-sm font-semibold text-[var(--gold-text)]">{labels.logIn}</LogIn>
          <AppDownloadButton placement="navbar" className="btn-gold !min-h-10 !px-4 text-sm">{labels.getTheApp}</AppDownloadButton>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle toDark={copy.chrome.themeToDark} toLight={copy.chrome.themeToLight} className="fx-iconbtn" />
          <button type="button" aria-expanded={menu} aria-controls="fx-menu" aria-label={copy.nav.menu} onClick={() => setMenu(true)} className="fx-iconbtn">
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
      </nav>

      {/* Full-screen menu: staggered links, the coin in the corner. */}
      <div id="fx-menu" inert={!menu} aria-hidden={!menu} className={`fx fixed inset-0 z-[110] flex flex-col overflow-y-auto bg-[var(--bg)] px-6 pt-4 pb-10 text-[var(--ink)] transition-[opacity,visibility] duration-300 xl:hidden ${menu ? "visible opacity-100" : "invisible opacity-0"}`}>
        <div className="flex items-center justify-between">
          <CoinMedallion size={44} className="fx-coin-sway" />
          <button type="button" onClick={() => setMenu(false)} aria-label={copy.nav.closeMenu} className="fx-iconbtn">
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <ul className="mt-6 flex flex-col">
          {[{ href: "/", label: copy.nav.home }, ...links].map((l, i) => (
            <li key={l.href} style={menu ? { animation: `rise .6s var(--ease) ${0.05 * i + 0.1}s both` } : undefined}>
              <Link href={localizePath(lang, l.href)} onClick={() => setMenu(false)} aria-current={active(l.href) ? "page" : undefined}
                className={`flex min-h-14 items-center font-satoshi text-3xl font-extrabold ${active(l.href) ? "text-[var(--gold-text)]" : ""}`}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-2">{worldSwitch()}</div>
        <div className="mt-4 flex items-center gap-2">{tools}</div>
        <div className="mt-6 border-t border-[var(--glass-border)] pt-5"><LanguageSwitcher lang={lang} labels={labels} variant="list" /></div>
        <div className="mt-6 flex flex-col gap-3">
          <LogIn onClick={() => setMenu(false)} className="min-h-12 rounded-full border border-[var(--gold-2)] px-4 font-semibold text-[var(--gold-text)]">{labels.logIn}</LogIn>
          <AppDownloadButton placement="navbar" onClick={() => setMenu(false)} className="btn-gold justify-center">{labels.getTheApp}</AppDownloadButton>
        </div>
      </div>
    </>
  );
}
