"use client";
// Dev-only leak counters, exposed as window.__fx. Wraps IntersectionObserver,
// timers and document/window listeners so a navigation soak test can assert that
// the counts return to the same level after N route changes.
import { ScrollTrigger } from "./gsap";

type Counts = { observers: number; intervals: number; docListeners: number; winListeners: number; triggers: number };

export function installDiagnostics() {
  const w = window as unknown as { __fx?: { counts: () => Counts } };
  if (w.__fx) return;
  const live = { observers: new Set<IntersectionObserver>(), intervals: new Set<unknown>() };
  const OrigIO = window.IntersectionObserver;
  window.IntersectionObserver = class extends OrigIO {
    constructor(cb: IntersectionObserverCallback, o?: IntersectionObserverInit) {
      super(cb, o);
      live.observers.add(this);
    }
    disconnect() {
      live.observers.delete(this);
      super.disconnect();
    }
  } as typeof IntersectionObserver;
  const si = window.setInterval.bind(window);
  const ci = window.clearInterval.bind(window);
  window.setInterval = ((...a: Parameters<typeof setInterval>) => {
    const id = si(...a);
    live.intervals.add(id);
    return id;
  }) as typeof setInterval;
  window.clearInterval = ((id?: number) => (live.intervals.delete(id), ci(id))) as typeof clearInterval;

  const track = (target: EventTarget & { addEventListener: typeof addEventListener; removeEventListener: typeof removeEventListener }) => {
    const set = new Set<string>();
    const add = target.addEventListener.bind(target);
    const rem = target.removeEventListener.bind(target);
    const keyOf = (t: string, l: unknown, c: unknown) => `${t}|${String(l)}|${typeof c === "object" ? JSON.stringify(c) : !!c}`;
    const ids = new WeakMap<object, number>();
    let n = 0;
    const id = (l: unknown) => (typeof l === "object" && l ? ((ids.get(l) ?? (ids.set(l, ++n), n)), ids.get(l)) : l);
    target.addEventListener = ((t: string, l: EventListenerOrEventListenerObject, c?: boolean | AddEventListenerOptions) => {
      set.add(keyOf(t, id(l) ?? l, c));
      return add(t, l, c);
    }) as typeof add;
    target.removeEventListener = ((t: string, l: EventListenerOrEventListenerObject, c?: boolean | EventListenerOptions) => {
      set.delete(keyOf(t, id(l) ?? l, c));
      return rem(t, l, c);
    }) as typeof rem;
    return set;
  };
  const doc = track(document);
  const win = track(window);
  w.__fx = {
    counts: () => ({ observers: live.observers.size, intervals: live.intervals.size, docListeners: doc.size, winListeners: win.size, triggers: ScrollTrigger.getAll().length }),
  };
}
