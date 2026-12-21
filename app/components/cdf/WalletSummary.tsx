"use client";
import { COVERS, useFundoraStore } from "@/lib/store/fundora-store";
import CountUp from "../system/CountUp";
import DemoBadge from "../system/DemoBadge";
import RefillButton from "../system/RefillButton";

/** Local stand-in for the shared FinaleDemo (summary + refill). TODO: swap for app/components/demos/FinaleDemo when it lands. */
export default function WalletSummary({ lang, title, body, badge, refill, labels }: { lang: string; title: string; body: string; badge: string; refill: string; labels: { cash: string; invested: string; protected: string; legacy: string } }) {
  const cash = useFundoraStore((s) => s.cash);
  const invested = useFundoraStore((s) => s.invested);
  const covers = useFundoraStore((s) => s.covers);
  const legacy = useFundoraStore((s) => s.legacy);
  return (
    <div className="cdf-card space-y-8 p-6 sm:p-10">
      <div className="space-y-3">
        <DemoBadge label={badge} />
        <h2 className="font-satoshi text-3xl font-extrabold sm:text-4xl">{title}</h2>
        <p className="cdf-muted max-w-2xl text-base lg:text-lg">{body}</p>
      </div>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="cdf-card p-4"><dt className="cdf-muted text-sm">{labels.cash}</dt><dd className="font-satoshi text-xl font-extrabold sm:text-2xl"><CountUp value={cash} locale={lang} /></dd></div>
        <div className="cdf-card p-4"><dt className="cdf-muted text-sm">{labels.invested}</dt><dd className="font-satoshi text-xl font-extrabold sm:text-2xl"><CountUp value={invested} locale={lang} /></dd></div>
        <div className="cdf-card p-4"><dt className="cdf-muted text-sm">{labels.protected}</dt><dd className="font-satoshi text-xl font-extrabold sm:text-2xl">{covers.length}/{COVERS.length}</dd></div>
        <div className="cdf-card p-4"><dt className="cdf-muted text-sm">{labels.legacy}</dt><dd className="font-satoshi text-xl font-extrabold sm:text-2xl"><CountUp value={legacy} locale={lang} /></dd></div>
      </dl>
      <RefillButton label={refill} />
    </div>
  );
}
