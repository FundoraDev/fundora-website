// The interactive shell, split in two so the layout can mount it around the page.
// This file is only ever imported through a conditional import() in the layout, so
// with NEXT_PUBLIC_FX unset the bundler drops it, and none of this code (GSAP,
// the store, the shell components) reaches a legacy page's JavaScript.
import type { MotionCopy } from "@/i18n/motion/en";
import StoreHydrator from "./StoreHydrator";
import AmbientLayer from "./AmbientLayer";
import PageTransition from "./PageTransition";
import FxDiagnostics from "./FxDiagnostics";
import FloatingLayer from "./FloatingLayer";
import LightString from "./LightString";

/** Behind and around the page: ambient layer, curtain, store hydration. */
export function FxBefore() {
  return (
    <>
      {/* First, so its counters see every listener the rest of the shell adds. */}
      {process.env.NODE_ENV !== "production" && <FxDiagnostics />}
      <StoreHydrator />
      <AmbientLayer />
      <PageTransition />
    </>
  );
}

/** In front of the page: festive lights and all floating chrome. */
export function FxAfter({ copy, lang, bookHref }: { copy: MotionCopy; lang: string; bookHref: string }) {
  return (
    <>
      <LightString />
      <FloatingLayer copy={copy} lang={lang} bookHref={bookHref} />
    </>
  );
}
