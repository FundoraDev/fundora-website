import type { Metadata } from "next";
import LegalTemplate from "@/app/components/legal/LegalTemplate";
import { getDictionary, getLegalDocuments } from "@/i18n/get-dictionary";
import { pageMetadata, resolveLocale, type LangParams } from "@/i18n/page";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const [dict, legal] = await Promise.all([getDictionary(lang), getLegalDocuments(lang)]);
  const doc = legal.disclosures;
  return pageMetadata(lang, "/disclosures", { title: doc.metaTitle, description: doc.description }, dict.meta.siteName);
}

export default async function Page({ params }: LangParams) {
  const lang = await resolveLocale(params);
  const [dict, legal] = await Promise.all([getDictionary(lang), getLegalDocuments(lang)]);
  return <LegalTemplate kind="disclosures" doc={legal.disclosures} lang={lang} labels={dict.legal} />;
}
