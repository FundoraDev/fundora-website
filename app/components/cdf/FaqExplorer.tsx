"use client";
import { cloneElement, Fragment, isValidElement, useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { rich } from "@/i18n/rich";
import Tabs from "../system/Tabs";

export type FaqGroup = { id: string; title: string; items: { q: string; a: string[] }[] };
export type FaqLabels = {
  tabsLabel: string; searchLabel: string; searchPlaceholder: string; clear: string; resultsCount: string; resultsOne: string;
  noResultsTitle: string; noResultsBody: string; askUs: string; several: string; helpful: string; yes: string; no: string; thanks: string;
  linkCopy: string; linkCopied: string;
};

const norm = (s: string) => s.toLowerCase();
const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[(.+?)\]\((\/[^)\s]*)\)/g, "$1");

/** Wraps every match of `re` (one capture group) found in the text nodes of `node` in <mark>. */
function highlight(node: ReactNode, re: RegExp | null): ReactNode {
  if (!re) return node;
  if (typeof node === "string") {
    return node.split(re).map((part, i) => (i % 2 === 1 ? <mark key={i} className="cdf-mark">{part}</mark> : <Fragment key={i}>{part}</Fragment>));
  }
  if (Array.isArray(node)) return node.map((n, i) => <Fragment key={i}>{highlight(n, re)}</Fragment>);
  if (isValidElement(node)) {
    const children = (node.props as { children?: ReactNode }).children;
    return children === undefined ? node : cloneElement(node, undefined, highlight(children, re));
  }
  return node;
}

type Vote = "up" | "down";
const VOTE_KEY = "fundora-faq-helpful";

export default function FaqExplorer({ lang, groups, labels, contactHref }: { lang: string; groups: FaqGroup[]; labels: FaqLabels; contactHref: string }) {
  const uid = useId();
  const firstId = (gid: string) => `${gid}-1`;
  const [cat, setCat] = useState(groups[0].id);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string[]>([firstId(groups[0].id)]);
  const [several, setSeveral] = useState(false);
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const pending = useRef<string | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const q = query.trim();
  const re = useMemo(() => (q ? new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi") : null), [q]);

  const entries = useMemo(
    () => groups.map((g) => ({ ...g, items: g.items.map((it, i) => ({ ...it, id: `${g.id}-${i + 1}` })) })),
    [groups],
  );
  const matches = useCallback(
    (it: { q: string; a: string[] }, text: string) => !text || norm(it.q).includes(norm(text)) || it.a.some((p) => norm(plain(p)).includes(norm(text))),
    [],
  );
  const visible = useMemo(
    () => (q ? entries.map((g) => ({ ...g, items: g.items.filter((it) => matches(it, q)) })).filter((g) => g.items.length) : entries.filter((g) => g.id === cat)),
    [entries, q, cat, matches],
  );
  const count = visible.reduce((n, g) => n + g.items.length, 0);

  const setHash = (h: string) => {
    try {
      history.replaceState(history.state, "", `${location.pathname}${location.search}#${h}`);
    } catch {}
  };

  // Deep links: #<topic> picks the tab, #<topic>-<n> also opens and scrolls to that question.
  useEffect(() => {
    const apply = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (!h) return;
      const g = entries.find((x) => x.id === h);
      if (g) {
        setQuery("");
        setCat(g.id);
        setOpen([firstId(g.id)]);
        return;
      }
      const owner = entries.find((x) => x.items.some((it) => it.id === h));
      if (owner) {
        setQuery("");
        setCat(owner.id);
        setOpen((cur) => (several ? [...new Set([...cur, h])] : [h]));
        pending.current = h;
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries]);

  useEffect(() => {
    if (!pending.current) return;
    const el = document.getElementById(`q-${pending.current}`);
    pending.current = null;
    el?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [cat, open]);

  useEffect(() => {
    try {
      setVotes(JSON.parse(localStorage.getItem(VOTE_KEY) ?? "{}") as Record<string, Vote>);
    } catch {}
  }, []);

  useEffect(() => {
    tabsRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [cat]);

  const pickCat = (id: string) => {
    setQuery("");
    setCat(id);
    setOpen([firstId(id)]);
    setHash(id);
  };
  const onQuery = (value: string) => {
    setQuery(value);
    const text = value.trim();
    if (text) {
      const ids = entries.flatMap((g) => g.items.filter((it) => matches(it, text)).map((it) => it.id));
      setOpen(ids.slice(0, 5));
    } else setOpen([firstId(cat)]);
  };
  const toggle = (id: string) => {
    const isOpen = open.includes(id);
    setOpen((cur) => (isOpen ? cur.filter((x) => x !== id) : several ? [...cur, id] : [id]));
    if (!isOpen) setHash(id);
  };
  const vote = (id: string, v: Vote) => {
    const next = { ...votes, [id]: v };
    setVotes(next);
    try {
      localStorage.setItem(VOTE_KEY, JSON.stringify(next));
    } catch {}
  };
  const copyLink = (id: string) => {
    void navigator.clipboard?.writeText(`${location.origin}${location.pathname}#${id}`).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1800);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <div role="search" className="relative">
          <label htmlFor={`${uid}-s`} className="sr-only">{labels.searchLabel}</label>
          <input
            id={`${uid}-s`}
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            autoComplete="off"
            className="cdf-card min-h-14 w-full px-5 pr-28 text-base text-[var(--ink)] placeholder:text-[rgba(var(--fg-rgb),.6)] focus-visible:outline-2 focus-visible:outline-[var(--gold-text)]"
          />
          {query && (
            <button type="button" onClick={() => onQuery("")} className="cdf-link absolute top-1/2 right-4 min-h-11 -translate-y-1/2 px-2 text-sm">{labels.clear}</button>
          )}
        </div>
        <div ref={tabsRef} className="cdf-faq-tabs overflow-x-auto">
          <Tabs tabs={groups.map((g) => ({ id: g.id, label: g.title }))} value={cat} onChange={pickCat} label={labels.tabsLabel} />
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={several} onChange={(e) => { setSeveral(e.target.checked); if (!e.target.checked) setOpen((o) => o.slice(0, 1)); }} className="h-5 w-5 accent-[var(--gold-2)]" />
          {labels.several}
        </label>
        <p role="status" aria-live="polite" className="cdf-muted text-sm empty:hidden">
          {q ? (count === 1 ? labels.resultsOne : labels.resultsCount.replace("{count}", String(count))) : ""}
        </p>
      </div>

      {q && count === 0 ? (
        <div className="cdf-card space-y-3 p-8 text-center" data-testid="faq-empty">
          <p className="font-satoshi text-xl font-extrabold">{labels.noResultsTitle.replace("{query}", q)}</p>
          <p className="cdf-muted">{labels.noResultsBody}</p>
          <a href={contactHref} className="btn-gold">{labels.askUs}</a>
        </div>
      ) : (
        <div role="tabpanel" aria-label={groups.find((g) => g.id === cat)?.title} className="space-y-10">
          {visible.map((g) => (
            <section key={g.id} id={g.id} aria-label={g.title} className="space-y-3">
              {q && <h2 className="font-satoshi text-2xl font-extrabold">{g.title}</h2>}
              {g.items.map((it) => {
                const isOpen = open.includes(it.id);
                const vt = votes[it.id];
                return (
                  <div key={it.id} id={`q-${it.id}`} data-open={isOpen} className="cdf-card cdf-item cdf-faq-q">
                    <h3>
                      <button
                        type="button"
                        id={`${uid}-b-${it.id}`}
                        aria-expanded={isOpen}
                        aria-controls={`${uid}-p-${it.id}`}
                        onClick={() => toggle(it.id)}
                        className="flex min-h-14 w-full items-center justify-between gap-4 rounded-[var(--r)] px-5 py-4 text-left text-base font-semibold text-[var(--ink)] sm:px-6 sm:text-lg"
                      >
                        <span>{highlight(it.q, re)}</span>
                        <span aria-hidden className={`shrink-0 text-xl text-[var(--gold-text)] transition-transform duration-[var(--dur)] ${isOpen ? "rotate-180" : ""}`}>⌄</span>
                      </button>
                    </h3>
                    <div id={`${uid}-p-${it.id}`} role="region" aria-labelledby={`${uid}-b-${it.id}`} data-open={isOpen} className="cdf-rows" inert={!isOpen}>
                      <div className="overflow-hidden">
                        <div className="cdf-faq-a cdf-muted space-y-3 px-5 pb-3 text-[15px] leading-relaxed sm:px-6 sm:text-base">
                          {it.a.map((p) => (
                            <p key={p}>{highlight(rich(p, lang as never), re)}</p>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 px-5 pb-5 sm:px-6">
                          <span className="text-sm font-semibold">{labels.helpful}</span>
                          <button type="button" className="cdf-thumb" aria-pressed={vt === "up"} aria-label={labels.yes} onClick={() => vote(it.id, "up")}>👍</button>
                          <button type="button" className="cdf-thumb" aria-pressed={vt === "down"} aria-label={labels.no} onClick={() => vote(it.id, "down")}>👎</button>
                          <button type="button" onClick={() => copyLink(it.id)} className="cdf-link ml-auto min-h-11 px-2 text-sm">{copied === it.id ? labels.linkCopied : labels.linkCopy}</button>
                          <span aria-live="polite" className="cdf-muted w-full text-xs">{vt ? labels.thanks : ""}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
