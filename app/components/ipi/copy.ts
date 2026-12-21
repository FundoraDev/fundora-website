import type { Locale } from "@/i18n/config";
import { britishize } from "@/i18n/british";
import { getFaq } from "@/i18n/get-dictionary";
import type { IpiCopy } from "@/i18n/motion/invest-protect-insurance";

/** Microcopy for these pages. es/fr/de use the English source until marketing translates. */
export async function getIpiCopy(lang: Locale): Promise<IpiCopy> {
  const en = (await import("@/i18n/motion/invest-protect-insurance")).default;
  return lang === "en-GB" ? britishize<IpiCopy>(en) : en;
}

/** The FAQ's existing risk wording ("Are returns guaranteed?"), word for word, minus the
 *  leading "No." that only makes sense after the question. */
export async function getRiskWording(lang: Locale) {
  const faq = await getFaq(lang);
  const item = faq.groups.find((g) => g.id === "investing")?.items[1];
  const [first = "", rates = ""] = item?.a ?? [];
  return { full: first.replace(/^(No|Non|Nein)\.\s+/, ""), rates };
}
