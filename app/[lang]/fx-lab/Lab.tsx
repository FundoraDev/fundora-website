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

export default function Lab({ copy, lang }: { copy: MotionCopy; lang: string }) {
  const [tab, setTab] = useState("a");
  const { invest, toggleCover, setLegacy, refill, setLights, lights } = useFundoraStore();
  return (
    <main className="fx min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <div className="fx-wrap fx-section space-y-16">
        <div className="flex items-center gap-3">
          <ThemeToggle toDark={copy.chrome.themeToDark} toLight={copy.chrome.themeToLight} />
          <CoinMedallion size={48} />
          <GlassChip>Foundation lab · {lang}</GlassChip>
        </div>
        <Chapter id="lab-text" guideLine="Tap a pillar, or let me walk you through all three.">
          <h1 className="font-satoshi text-5xl font-extrabold">
            <SplitReveal text="Build, Grow, Protect, Transfer" /> <GoldUnderline><span className="fx-gold-text">Wealth</span></GoldUnderline>
          </h1>
        </Chapter>
        <Chapter id="lab-demo" guideLine="Try the demo wallet: every action updates the dock.">
          <div className="flex flex-wrap gap-3">
            <button className="btn-gold" onClick={() => invest(250_000)}>Invest ₦250,000</button>
            <button className="btn-gold" onClick={() => invest(900_000)}>Invest ₦900,000 (shrug)</button>
            <button className="btn-gold" onClick={() => toggleCover("life-health", 50_000)}>Toggle cover</button>
            <button className="btn-gold" onClick={() => setLegacy(200_000)}>Legacy ₦200,000</button>
            <button className="btn-gold" onClick={refill}>Refill</button>
            <button className="btn-gold" onClick={() => setLights(!lights)}>Lights {lights ? "on" : "off"}</button>
            <Magnetic><span className="btn-gold">Magnetic</span></Magnetic>
          </div>
        </Chapter>
        <div className="grid gap-4 md:grid-cols-3">
          {["Invest", "Protect", "Advisory"].map((t) => (
            <TiltCard key={t} className="p-6"><h2 className="font-satoshi text-2xl font-extrabold">{t}</h2><p className="mt-2 text-[rgba(var(--fg-rgb),.75)]">Pointer tilt with a gold glow.</p></TiltCard>
          ))}
        </div>
        <Tabs label="Demo tabs" value={tab} onChange={setTab} tabs={[{ id: "a", label: "Disciplined" }, { id: "b", label: "Ethical" }, { id: "c", label: "Future-focused" }]} />
        <Accordion items={[{ id: "1", title: "First", body: "One open at a time." }, { id: "2", title: "Second", body: "Animated height, rotating chevron." }]} />
      </div>
    </main>
  );
}
