"use client";
import { useState } from "react";
import type { MotionCopy } from "@/i18n/motion/en";
import { useFundoraStore } from "@/lib/store/fundora-store";
import ThemeToggle from "../../components/chrome/ThemeToggle";
import Chapter from "../../components/system/Chapter";
import SplitReveal from "../../components/system/SplitReveal";
import GoldUnderline from "../../components/system/GoldUnderline";
import Magnetic from "../../components/system/Magnetic";
import TiltCard from "../../components/system/TiltCard";
import Accordion from "../../components/system/Accordion";
import Tabs from "../../components/system/Tabs";
import GlassChip from "../../components/system/GlassChip";
import CoinMedallion from "../../components/system/CoinMedallion";
import RefillButton from "../../components/system/RefillButton";

type Props = {
  copy: MotionCopy;
  lang: string;
  title: string; // "Build, Grow, Protect, Transfer Wealth With Clarity."
  pillars: { title: string; description: string }[];
  questions: { q: string; body: React.ReactNode }[];
};

export default function Lab({ copy, lang, title, pillars, questions }: Props) {
  const [tab, setTab] = useState<string>(copy.lab.values[0].id);
  const lights = useFundoraStore((s) => s.lights);
  const setLights = useFundoraStore((s) => s.setLights);
  const { invest, toggleCover, setLegacy } = useFundoraStore.getState();
  // "Wealth" carries the gold underline; the rest of the headline is plain text.
  const [lead, , rest] = title.split(/ (Wealth)/);
  const g = copy.guide.lab;
  return (
    <main className="fx min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <div className="fx-wrap fx-section space-y-20">
        <Chapter id="lab-intro" guideLine={g.intro} className="min-h-[55vh] space-y-6">
          <div className="flex items-center gap-3">
            <ThemeToggle toDark={copy.chrome.themeToDark} toLight={copy.chrome.themeToLight} />
            <CoinMedallion size={48} />
            <GlassChip>Foundation lab · {lang}</GlassChip>
          </div>
          <h1 className="font-satoshi text-4xl font-extrabold md:text-6xl">
            <SplitReveal text={lead} /> <GoldUnderline><span className="fx-gold-text">Wealth</span></GoldUnderline>
            {rest}
          </h1>
        </Chapter>

        <Chapter id="lab-demo" className="min-h-[55vh]" guideLine={g.demo}>
          <div className="flex flex-wrap gap-3">
            <button className="btn-gold" onClick={() => invest(250_000)}>Invest ₦250,000</button>
            <button className="btn-gold" onClick={() => invest(900_000)}>Invest ₦900,000</button>
            <button className="btn-gold" onClick={() => toggleCover("life-health", 50_000)}>Toggle cover</button>
            <button className="btn-gold" onClick={() => setLegacy(200_000)}>Legacy ₦200,000</button>
            <RefillButton label={copy.demo.refill} />
            <button className="btn-gold" aria-pressed={lights} onClick={() => setLights(!lights)}>
              Festive lights: {lights ? "on" : "off"}
            </button>
            <Magnetic><span className="btn-gold">Magnetic</span></Magnetic>
          </div>
        </Chapter>

        <Chapter id="lab-cards" className="min-h-[55vh]" guideLine={g.cards}>
          <div className="grid gap-4 md:grid-cols-3">
            {pillars.map((p) => (
              <TiltCard key={p.title} className="p-6">
                <h2 className="font-satoshi text-2xl font-extrabold">{p.title}</h2>
                <p className="mt-2 text-[rgba(var(--fg-rgb),.75)]">{p.description}</p>
              </TiltCard>
            ))}
          </div>
        </Chapter>

        <Chapter id="lab-tabs" className="min-h-[55vh]" guideLine={g.tabs}>
          <Tabs
            label="Fundora values"
            value={tab}
            onChange={setTab}
            tabs={copy.lab.values.map((v) => ({ id: v.id, label: v.label, panel: <p className="font-satoshi text-2xl font-bold">{v.text}</p> }))}
          />
        </Chapter>

        <Chapter id="lab-faq" className="min-h-[55vh]" guideLine={g.faq}>
          <Accordion items={questions.map((q, i) => ({ id: String(i), title: q.q, body: q.body }))} />
        </Chapter>
      </div>
    </main>
  );
}
