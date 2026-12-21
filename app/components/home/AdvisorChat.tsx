"use client";
import { useEffect, useRef, useState } from "react";
import PhoneMock from "../demos/PhoneMock";
import { useFundoraStore } from "@/lib/store/fundora-store";
import { playTone } from "@/lib/sound";

type Copy = {
  phoneLabel: string; advisorName: string; demo: string; firstMessage: string; pdfName: string; pdfNote: string;
  voicePlay: string; voicePause: string; voiceLength: string; proposalEyebrow: string; proposal: string; approve: string; notNow: string;
  approved: string; done: string; typing: string; callMe: string; confirmTitle: string; confirmBody: string; confirm: string; cancel: string;
  incoming: string; connected: string; decline: string; answer: string; endCall: string; amount: number; sheetLabel: string; callLabel: string;
};

/** The advisor chat on a dark phone: a voice note, a PDF, a demo proposal (confirmation sheet,
 *  moves demo money through the wallet), an incoming call and a link to book a consultation. */
export default function AdvisorChat({ copy, bookLabel, bookHref }: { copy: Copy; bookLabel: string; bookHref: string }) {
  const [approved, setApproved] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [call, setCall] = useState<"none" | "ringing" | "answered" | "ended">("none");
  const [playing, setPlaying] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sheetBtn = useRef<HTMLButtonElement>(null);
  const callBtn = useRef<HTMLButtonElement>(null);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (sheet) sheetBtn.current?.focus();
  }, [sheet]);
  useEffect(() => {
    if (call === "ringing") callBtn.current?.focus();
  }, [call]);

  const sound = () => useFundoraStore.getState().sound;
  const confirm = () => {
    const res = useFundoraStore.getState().invest(copy.amount);
    setSheet(false);
    if (!res.ok) return;
    setApproved(true);
    playTone("chime", sound());
    later(() => setCall((c) => (c === "none" ? "ringing" : c)), 1800);
  };
  const bars = Array.from({ length: 18 }, (_, i) => 8 + ((i * 7) % 18));
  const bubble = "self-start rounded-2xl bg-[rgba(255,255,255,.08)] px-3.5 py-2.5 text-sm leading-snug";

  const overlay = (
    <>
      {sheet && (
        <div className="absolute inset-0 z-20 flex items-end bg-black/50" onKeyDown={(e) => e.key === "Escape" && setSheet(false)}>
          <div role="dialog" aria-modal="true" aria-label={copy.sheetLabel} className="w-full rounded-t-[26px] border-t border-[rgba(254,239,156,.25)] bg-[#17141c] px-[18px] pt-[22px] pb-7" style={{ animation: "sheetUp .45s var(--ease) both" }}>
            <div aria-hidden className="mx-auto mb-4 h-1 w-10 rounded-sm bg-white/25" />
            <b className="font-satoshi text-lg">{copy.confirmTitle}</b>
            <p className="mt-2 mb-4 text-sm leading-snug text-white/80">{copy.confirmBody}</p>
            <div className="flex gap-2">
              <button ref={sheetBtn} type="button" onClick={confirm} className="min-h-[46px] flex-1 rounded-full bg-[#FEEF9C] font-bold text-[#0A0A0A]">{copy.confirm}</button>
              <button type="button" onClick={() => setSheet(false)} className="min-h-[46px] flex-1 rounded-full border border-white/20 text-white">{copy.cancel}</button>
            </div>
          </div>
        </div>
      )}
      {(call === "ringing" || call === "answered") && (
        <div role="dialog" aria-modal="true" aria-label={copy.callLabel} className="fx-pop absolute inset-0 z-30 flex flex-col items-center justify-between px-6 pt-20 pb-12" style={{ background: "radial-gradient(80% 60% at 50% 30%, #3a2a10, #0b0a0d)" }} onKeyDown={(e) => e.key === "Escape" && setCall("ended")}>
          <div className="flex flex-col items-center gap-3.5 text-center">
            <span className="relative h-24 w-24">
              <span aria-hidden className="absolute inset-0 rounded-full border-2 border-[#FEEF9C]" style={{ animation: "ringCall 1.4s var(--ease) infinite" }} />
              <span className="font-satoshi absolute inset-0 grid place-items-center rounded-full bg-[#FEEF9C] text-4xl font-extrabold text-[#0A0A0A]">A</span>
            </span>
            <b className="font-satoshi text-[22px]">{copy.advisorName}</b>
            <span className="text-sm text-white/75">{call === "answered" ? copy.connected : copy.incoming}</span>
          </div>
          {call === "ringing" ? (
            <div className="flex gap-10">
              <button type="button" onClick={() => setCall("ended")} className="h-16 w-16 rounded-full bg-[#E5484D] text-xs font-bold text-white">{copy.decline}</button>
              <button ref={callBtn} type="button" onClick={() => { setCall("answered"); playTone("chime", sound()); }} className="h-16 w-16 rounded-full bg-[linear-gradient(180deg,#FFF1B8,#E3C25E)] text-xs font-bold text-[#0A0A0A]">{copy.answer}</button>
            </div>
          ) : (
            <div className="flex w-full flex-col gap-2.5">
              <a href={bookHref} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#FEEF9C] p-3.5 text-center font-bold text-[#0A0A0A]">{bookLabel}</a>
              <button type="button" onClick={() => setCall("ended")} className="min-h-11 rounded-full border border-white/25 text-white">{copy.endCall}</button>
            </div>
          )}
        </div>
      )}
    </>
  );

  return (
    <PhoneMock label={copy.phoneLabel} overlay={overlay}>
      <div className="flex items-center gap-2.5 border-b border-white/[.06] px-4 pt-9 pb-3">
        <span className="relative grid h-[38px] w-[38px] place-items-center rounded-full bg-[#FEEF9C] font-extrabold text-[#0A0A0A]">A<i className="absolute -right-px -bottom-px h-2.5 w-2.5 rounded-full bg-[#FFF6C8] ring-2 ring-[#121016]" /></span>
        <span className="text-sm leading-tight"><b className="block">{copy.advisorName}</b><span className="text-xs text-white/65">{copy.demo}</span></span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 overflow-hidden p-3.5">
        <div className={`${bubble} fx-rise max-w-[84%] rounded-bl-sm`}>{copy.firstMessage}</div>
        <div className={`${bubble} fx-rise flex items-center gap-2.5 [animation-delay:.1s]`}>
          <span aria-hidden className="grid h-10 w-[34px] place-items-center rounded-md bg-[#E8C45A] text-[10px] font-extrabold text-[#0A0A0A]">PDF</span>
          <span><b className="block text-[13px]">{copy.pdfName}</b><span className="text-xs text-white/65">{copy.pdfNote}</span></span>
        </div>
        <div className={`${bubble} fx-rise flex items-center gap-2.5 py-2 pr-3.5 pl-2 [animation-delay:.2s]`}>
          <button type="button" aria-label={playing ? copy.voicePause : copy.voicePlay} aria-pressed={playing} onClick={() => { const p = !playing; setPlaying(p); playTone("tap", sound()); later(() => setPlaying(false), 14000); }} className="grid h-9 w-9 place-items-center rounded-full bg-[#FEEF9C] text-[13px] font-extrabold text-[#0A0A0A]">{playing ? "II" : "▶"}</button>
          <span aria-hidden className="flex h-[26px] items-center gap-[3px]">
            {bars.map((h, i) => (
              <i key={i} className="block w-[3px] rounded-sm bg-[rgba(254,239,156,.8)]" style={{ height: h, animation: playing ? `voiceBars .5s ease-in-out ${-i * 0.07}s infinite alternate` : undefined }} />
            ))}
          </span>
          <span className="text-xs text-white/65">{copy.voiceLength}</span>
        </div>
        <div className="fx-rise box-border w-[88%] self-start rounded-2xl border border-[rgba(254,239,156,.25)] p-3.5 [animation-delay:.3s]" style={{ background: "linear-gradient(160deg, rgba(254,239,156,.16), rgba(255,255,255,.05))" }}>
          <span className="text-xs font-bold text-[#FEEF9C]">{copy.proposalEyebrow}</span>
          <p className="mt-1 mb-3 text-sm leading-snug font-semibold">{copy.proposal}</p>
          {approved ? (
            <span className="text-[13px] font-bold text-[var(--gold-text)]">{copy.approved}</span>
          ) : (
            <div className="flex gap-2">
              <button type="button" onClick={() => setSheet(true)} className="min-h-10 flex-1 rounded-full bg-[#FEEF9C] font-bold text-[#0A0A0A]">{copy.approve}</button>
              <button type="button" className="min-h-10 flex-1 rounded-full border border-white/20 text-white">{copy.notNow}</button>
            </div>
          )}
        </div>
        {approved ? (
          <div className={`${bubble} fx-pop max-w-[84%] rounded-bl-sm`}>{copy.done}</div>
        ) : (
          <div role="img" aria-label={copy.typing} className="flex gap-1 self-start rounded-2xl bg-white/[.08] px-3.5 py-3">
            {[0, 1, 2].map((i) => (
              <i key={i} className="block h-1.5 w-1.5 rounded-full bg-white/70" style={{ animation: `typingDots 1s ease-in-out ${i * 0.15}s infinite` }} />
            ))}
          </div>
        )}
      </div>
      <div className="px-3.5 pt-2.5 pb-[18px]">
        <button type="button" onClick={() => { setCall("ringing"); playTone("chime", sound()); }} className="min-h-[42px] w-full rounded-full border border-[rgba(254,239,156,.3)] bg-[rgba(254,239,156,.08)] font-semibold text-[#FEEF9C]">{copy.callMe}</button>
      </div>
    </PhoneMock>
  );
}
