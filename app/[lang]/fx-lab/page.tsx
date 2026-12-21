import { notFound } from "next/navigation";
import { resolveLocale, type LangParams } from "@/i18n/page";
import { getMotionCopy } from "@/i18n/get-dictionary";
import Lab from "./Lab";

// QA page for the shared design system. Only exists in builds with NEXT_PUBLIC_FX=1.
export const metadata = { robots: { index: false, follow: false } };

export default async function FxLab({ params }: LangParams) {
  if (process.env.NEXT_PUBLIC_FX !== "1") notFound();
  const lang = await resolveLocale(params);
  const copy = await getMotionCopy(lang);
  return <Lab copy={copy} lang={lang} />;
}
