import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";
import type { LegalDocuments } from "./legal/en";
import type { Faq } from "./faq/en";
import { britishize } from "./british";
import type { MotionCopy } from "./motion/en";

// Loaded on the server only: dictionaries never reach the client bundle, and
// client components receive just the strings they render as props.
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.default),
  "en-GB": () => import("./dictionaries/en").then((m) => britishize<Dictionary>(m.default)),
  es: () => import("./dictionaries/es").then((m) => m.default),
  fr: () => import("./dictionaries/fr").then((m) => m.default),
  de: () => import("./dictionaries/de").then((m) => m.default),
};

const legalDocuments: Record<Locale, () => Promise<LegalDocuments>> = {
  en: () => import("./legal/en").then((m) => m.default),
  "en-GB": () => import("./legal/en").then((m) => britishize<LegalDocuments>(m.default)),
  es: () => import("./legal/es").then((m) => m.default),
  fr: () => import("./legal/fr").then((m) => m.default),
  de: () => import("./legal/de").then((m) => m.default),
};

const faqs: Record<Locale, () => Promise<Faq>> = {
  en: () => import("./faq/en").then((m) => m.default),
  "en-GB": () => import("./faq/en").then((m) => britishize<Faq>(m.default)),
  es: () => import("./faq/es").then((m) => m.default),
  fr: () => import("./faq/fr").then((m) => m.default),
  de: () => import("./faq/de").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
export const getFaq = (locale: Locale) => faqs[locale]();
export const getLegalDocuments = (locale: Locale) => legalDocuments[locale]();

// New interactive-experience microcopy. es/fr/de use the English source until
// marketing supplies translations (see MARKETING_REVIEW.md); en-GB is British
// spelling of the same.
export const getMotionCopy = async (locale: Locale): Promise<MotionCopy> => {
  const en = (await import("./motion/en")).default;
  return locale === "en-GB" ? britishize<MotionCopy>(en) : en;
};
