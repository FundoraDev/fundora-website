"use client";
import { useEffect, useRef } from "react";

/** Bottom sheet on mobile, side panel on desktop. A native modal <dialog>: the browser
 *  traps focus, makes the page inert, closes on Esc and hands focus back to the trigger. */
export default function Drawer({ open, onClose, labelledBy, closeLabel, children }: { open: boolean; onClose: () => void; labelledBy: string; closeLabel: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const downOnBackdrop = useRef(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onKeyDown={(e) => {
        // The browser lets focus leave a modal dialog at its last control; keep it in a loop.
        if (e.key !== "Tab") return;
        const items = [...e.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
      onPointerDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) onClose();
        downOnBackdrop.current = false;
      }}
      className="ipi-drawer"
    >
      <div className="relative flex min-h-full flex-col gap-5 p-6 pt-8 sm:p-8">
        <button type="button" onClick={onClose} aria-label={closeLabel} className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full border border-[var(--glass-border)] text-[var(--ink)] transition-colors hover:bg-[rgba(var(--fg-rgb),.08)]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        {open ? children : null}
      </div>
    </dialog>
  );
}
