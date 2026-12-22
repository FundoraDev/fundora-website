import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { LegalDocument, LegalDocumentKey } from "@/i18n/legal/en";
import { format } from "@/i18n/rich";
import legal404 from "@/i18n/motion/legal-404";
import Chapter from "../system/Chapter";
import { LEGAL_EFFECTIVE_DATE, LEGAL_VERSION } from "../LegalPageLayout";
import { CONTACT } from "../siteLinks";
import "@/app/styles/pages/legal-404.css";
import { BackToTop, CopyAnchor, PrintButton } from "./LegalActions";
import LegalShell from "./LegalShell";
import { richThemed } from "./richText";

const legalPaths: Record<LegalDocumentKey, string> = { privacy: "/privacy", terms: "/terms", policy: "/policy", disclosures: "/disclosures" };

type Block = LegalDocument["sections"][number]["blocks"][number];

function Blocks({ blocks, lang, steps = false }: { blocks: readonly Block[]; lang: Locale; steps?: boolean }) {
  return (
    <>
      {blocks.map((block, i) => {
        if ("h" in block) return <h3 key={i}>{block.h}</h3>;
        if ("p" in block) return <p key={i}>{richThemed(block.p, lang)}</p>;
        if ("ul" in block)
          return (
            <ul key={i} className="lg-ul">
              {block.ul.map((item, j) => (
                <li key={j}>{richThemed(item, lang)}</li>
              ))}
            </ul>
          );
        if (steps && block.type === "1")
          return (
            <ol key={i} className="lg-steps" data-steps>
              {block.ol.map((item, j) => (
                <li key={j} style={{ ["--i" as string]: j }}>
                  <span className="lg-step-no" aria-hidden>
                    {j + 1}
                  </span>
                  <span>{richThemed(item, lang)}</span>
                </li>
              ))}
            </ol>
          );
        return (
          <ol key={i} className={block.type === "1" ? "lg-ol-num" : "lg-ol-alpha"}>
            {block.ol.map((item, j) => (
              <li key={j}>{richThemed(item, lang)}</li>
            ))}
          </ol>
        );
      })}
    </>
  );
}

/** The one reading template for /policy, /terms, /disclosures and /privacy. Content
 *  is the same document data the legacy LegalPageLayout renders. */
export default function LegalTemplate({ kind, doc, lang, labels }: { kind: LegalDocumentKey; doc: LegalDocument; lang: Locale; labels: Dictionary["legal"] }) {
  const t = legal404.legal;
  const isTranslation = !lang.startsWith("en");
  const date = new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${LEGAL_EFFECTIVE_DATE}T00:00:00Z`));
  const toc = doc.sections.map((s) => ({ id: s.id, title: s.title }));
  return (
    <main className="fx lg bg-[var(--bg)] text-[var(--ink)]" id="top">
      <header className="lg-hero">
        <div className="fx-wrap">
          <p className="lg-kicker">{labels.company}</p>
          <h1 className="lg-h1">{doc.title}</h1>
          <p className="lg-meta">
            <span>
              <b>{labels.effectiveDate}</b> <time dateTime={LEGAL_EFFECTIVE_DATE}>{date}</time>
            </span>
            {kind === "policy" && (
              <span>
                <b>{labels.version}</b> {LEGAL_VERSION}
              </span>
            )}
          </p>
          {isTranslation && (
            <p className="lg-notice">
              {labels.translationNotice}{" "}
              <a className="lg-link" href={`/en${legalPaths[kind]}`} hrefLang="en" lang="en">
                {labels.readEnglish}
              </a>
            </p>
          )}
          {doc.intro.length > 0 && (
            <div className="lg-prose lg-intro">
              <Blocks blocks={doc.intro} lang={lang} />
            </div>
          )}
          <div className="lg-actions">
            <PrintButton label={t.print} />
          </div>
        </div>
      </header>

      <Chapter id="document" guideLine={t.guideLine} className="lg-doc">
        <div className="fx-wrap">
          <LegalShell
            toc={toc}
            labels={{
              contents: labels.contents,
              navLabel: format(labels.sections, { title: doc.title }),
              progress: t.readingProgress,
              showContents: t.showContents,
              hideContents: t.hideContents,
            }}
          >
            <article data-lg-article className="lg-article">
              {doc.sections.map((section) => (
                <section key={section.id} id={section.id} className="lg-section">
                  <div className="lg-head" data-reveal>
                    <h2>{section.title}</h2>
                    <CopyAnchor id={section.id} label={format(t.copyLink, { title: section.title })} copied={t.copied} />
                  </div>
                  <div className="lg-prose">
                    <Blocks blocks={section.blocks} lang={lang} steps={kind === "privacy" && section.id === "account-deletion"} />
                  </div>
                </section>
              ))}

              <div className="lg-card">
                {kind === "policy" ? (
                  <>
                    <p className="lg-kicker">{labels.approvedBy}</p>
                    <p className="lg-card-title">{labels.board}</p>
                    <p>{labels.company}</p>
                  </>
                ) : (
                  <>
                    <p className="lg-kicker">{doc.contactLabel}</p>
                    <p className="lg-card-title">{labels.company}</p>
                    <p>
                      <b>{labels.email}</b>{" "}
                      <a className="lg-link whitespace-nowrap" href={`mailto:${CONTACT.email}`}>
                        {CONTACT.email}
                      </a>
                    </p>
                    <p>
                      <b>{labels.address}</b> {CONTACT.address}
                    </p>
                    <p>
                      <b>{labels.phone}</b>{" "}
                      <a className="lg-link whitespace-nowrap" href={`tel:${CONTACT.phoneE164}`}>
                        {CONTACT.phone}
                      </a>
                    </p>
                  </>
                )}
              </div>
              <div className="lg-actions lg-end">
                <BackToTop label={t.backToTop} />
              </div>
            </article>
          </LegalShell>
        </div>
      </Chapter>
    </main>
  );
}
