import { notFound } from "next/navigation";
import { resolveLocale, type LangParams } from "@/i18n/page";
import { getDictionary, getFaq, getMotionCopy } from "@/i18n/get-dictionary";
import { rich } from "@/i18n/rich";
import Lab from "./Lab";

// QA page for the shared design system and the automated tests. Not part of the site: it only answers when the server
// is started with FX_LAB=1 (the test runs do that); staging and production never set it, so the URL is a 404 there.
export const metadata = { robots: { index: false, follow: false } };

export default async function FxLab({ params }: LangParams) {
  if (process.env.NEXT_PUBLIC_FX !== "1" || process.env.FX_LAB !== "1") notFound();
  const lang = await resolveLocale(params);
  const [copy, dict, faq] = await Promise.all([getMotionCopy(lang), getDictionary(lang), getFaq(lang)]);
  // Real Fundora copy only: the three pillars from Home, two real FAQ questions.
  const pillars = dict.home.framework.map((f) => ({ title: f.title, description: f.description }));
  const questions = faq.groups[0].items.slice(0, 2).map((i) => ({ q: i.q, body: i.a.map((para) => <p key={para} className="mb-2">{rich(para, lang)}</p>) }));
  return <Lab copy={copy} lang={lang} title={dict.home.heroTitle} pillars={pillars} questions={questions} />;
}
