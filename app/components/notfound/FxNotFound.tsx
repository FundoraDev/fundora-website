"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { localizePath, type Locale } from "@/i18n/config";
import en from "@/i18n/motion/en";
import legal404 from "@/i18n/motion/legal-404";
import CoinMedallion from "../system/CoinMedallion";
import "@/app/styles/pages/legal-404.css";

const LINES = [en.notFound.line, ...en.notFound.pokes];
const LINKS = [
  ["/", "home"],
  ["/invest", "invest"],
  ["/insurance", "insurance"],
  ["/programs", "programs"],
  ["/contact-us", "contact"],
] as const;

/** The interactive 404: the coin shrugs, bobs, and spins with a new line when poked. */
export default function FxNotFound({ lang }: { lang: Locale }) {
  const t = legal404.notFound;
  const [n, setN] = useState(0);
  const [spin, setSpin] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const poke = () => {
    setN((v) => (v + 1) % LINES.length);
    setSpin(false);
    clearTimeout(timer.current);
    // Restart the spin even on a quick second poke.
    timer.current = setTimeout(() => {
      setSpin(true);
      timer.current = setTimeout(() => setSpin(false), 1000);
    }, 20);
  };
  return (
    <main className="fx nf bg-[var(--bg)] text-[var(--ink)]">
      <div>
        <div className="nf-coin fx-bob">
          <span className="nf-coin-spin fx-shrug" data-spin={spin || undefined}>
            <CoinMedallion size={170} />
          </span>
        </div>
        <h1 className="nf-404 fx-gold-text">404</h1>
        <p className="nf-line" role="status" aria-live="polite" data-testid="nf-line">
          {LINES[n]}
        </p>
        <nav aria-label={t.where}>
          <ul className="nf-links">
            {LINKS.map(([href, key]) => (
              <li key={href}>
                <Link href={localizePath(lang, href)} className={href === "/" ? "btn-gold" : "lg-btn glass"}>
                  {t[key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="nf-poke" onClick={poke}>
          {en.notFound.poke}
        </button>
      </div>
    </main>
  );
}
