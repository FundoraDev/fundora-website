"use client";
import { useEffect, useRef, useState } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";
import { describeEvent } from "@/lib/store/describe-event";
import type { MotionCopy } from "@/i18n/motion/en";

/** Demo notifications, generated from actions taken on any page. */
export default function NotificationBell({ copy, lang }: { copy: MotionCopy; lang: string }) {
  const notifications = useFundoraStore((s) => s.notifications);
  const clear = useFundoraStore((s) => s.clearNotifications);
  const [open, setOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => n.at > seenAt).length;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={unread ? `${copy.nav.bell}, ${copy.nav.unread.replace("{count}", String(unread))}` : copy.nav.bell}
        onClick={() => {
          setOpen((o) => !o);
          setSeenAt(Date.now());
        }}
        className="fx-iconbtn relative"
      >
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unread > 0 && <span aria-hidden className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#e3c25e] px-1 text-[10px] font-extrabold text-[#1a1405]">{unread}</span>}
      </button>
      {open && (
        <div className="glass-float fx-pop absolute right-0 top-[calc(100%+10px)] z-[120] w-[min(320px,calc(100vw-2rem))] rounded-[var(--r-sm)] p-3">
          {notifications.length === 0 ? (
            <p className="text-sm text-[var(--float-muted)]">{copy.chrome.noNotifications}</p>
          ) : (
            <>
              <ul className="max-h-64 space-y-2 overflow-auto text-sm">
                {notifications.map((n) => (
                  <li key={n.id} className="rounded-lg border border-[var(--glass-border)] px-3 py-2">{describeEvent(n.event, copy.events, lang)}</li>
                ))}
              </ul>
              <button type="button" onClick={clear} className="mt-2 text-xs font-semibold text-[var(--gold-text)] underline">{copy.chrome.clear}</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
