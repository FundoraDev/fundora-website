"use client";
import { useSyncExternalStore } from "react";
import { THEME_KEY, type Theme } from "@/lib/theme";

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

export default function ThemeToggle({ toDark, toLight, className = "" }: { toDark: string; toLight: string; className?: string }) {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const flip = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    const root = document.documentElement;
    root.classList.add("theme-fade"); // fades the change over .6s, then removes itself
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    window.setTimeout(() => root.classList.remove("theme-fade"), 700);
  };
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={theme === "light" ? toDark : toLight}
      className={`fx grid h-10 w-10 place-items-center rounded-full border border-[var(--glass-border)] text-[var(--gold-text)] transition-transform hover:scale-105 active:scale-95 ${className}`}
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {theme === "light" ? (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}
