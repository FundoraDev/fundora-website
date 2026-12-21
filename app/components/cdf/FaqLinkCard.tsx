import Link from "next/link";

/** "Looking for a quick answer? Read our FAQ" as one animated link card. */
export default function FaqLinkCard({ prompt, link, href }: { prompt: string; link: string; href: string }) {
  return (
    <Link href={href} className="cdf-card cdf-lift cdf-faqlink flex flex-col items-start justify-between gap-3 p-6 hover:-translate-y-1 sm:flex-row sm:items-center sm:p-8">
      <span className="font-satoshi text-xl font-extrabold sm:text-2xl">{prompt}</span>
      <span className="inline-flex items-center gap-2 text-lg font-bold text-[var(--gold-text)]">
        {link}
        <span aria-hidden className="cdf-arrow">→</span>
      </span>
    </Link>
  );
}
