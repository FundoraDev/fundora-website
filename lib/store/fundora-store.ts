"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Demo money only: illustrative, never connected to a real account.
export const DEMO_START = 1_000_000;
export const COVERS = ["life-health", "income", "assets", "business"] as const;
export type Cover = (typeof COVERS)[number];
export type World = "professionals" | "families" | "business";

/** Every demo action emits exactly one typed event. The guide, dock, bell and
 *  live region all read it from here; none of them works wallet state out itself. */
export type DemoEvent =
  | { type: "invested"; amount: number }
  | { type: "insufficient"; attempted: number }
  | { type: "coverToggled"; cover: Cover; on: boolean }
  | { type: "legacyAdded"; amount: number }
  | { type: "refilled" };
export type StampedEvent = DemoEvent & { seq: number };
export type ActionResult = { ok: true } | { ok: false; reason: "insufficient" };

export type DemoNotification = { id: number; event: DemoEvent; at: number };

type State = {
  cash: number;
  invested: number;
  covers: Cover[];
  legacy: number;
  world: World;
  sound: boolean;
  lights: boolean;
  guideVisible: boolean;
  completed: string[];
  chapter: string | null;
  guideLine: string | null;
  notifications: DemoNotification[];
  lastEvent: StampedEvent | null; // not persisted
};

type Actions = {
  invest: (amount: number) => ActionResult;
  toggleCover: (cover: Cover, cost: number) => ActionResult;
  setLegacy: (amount: number) => ActionResult;
  refill: () => ActionResult;
  complete: (id: string) => void;
  setChapter: (id: string | null, guideLine?: string | null) => void;
  setWorld: (w: World) => void;
  setSound: (on: boolean) => void;
  setLights: (on: boolean) => void;
  setGuideVisible: (on: boolean) => void;
  clearNotifications: () => void;
};

let seq = 1;
let nid = 1;
const OK: ActionResult = { ok: true };
const NO: ActionResult = { ok: false, reason: "insufficient" };

export const useFundoraStore = create<State & Actions>()(
  persist(
    (set, get) => {
      /** Records the event and (for money moves) a bell notification. */
      const emit = (event: DemoEvent, patch: Partial<State> = {}) =>
        set((s) => ({
          ...patch,
          lastEvent: { ...event, seq: seq++ },
          notifications:
            event.type === "insufficient"
              ? s.notifications
              : [{ id: nid++, event, at: Date.now() }, ...s.notifications].slice(0, 20),
        }));

      return {
        cash: DEMO_START,
        invested: 0,
        covers: [],
        legacy: 0,
        world: "professionals",
        sound: false,
        lights: true,
        guideVisible: true,
        completed: [],
        chapter: null,
        guideLine: null,
        notifications: [],
        lastEvent: null,

        invest: (amount) => {
          const s = get();
          if (amount <= 0) return OK;
          if (amount > s.cash) return emit({ type: "insufficient", attempted: amount }), NO;
          emit({ type: "invested", amount }, { cash: s.cash - amount, invested: s.invested + amount });
          return OK;
        },
        toggleCover: (cover, cost) => {
          const s = get();
          if (s.covers.includes(cover)) {
            emit({ type: "coverToggled", cover, on: false }, { covers: s.covers.filter((c) => c !== cover), cash: s.cash + cost });
            return OK;
          }
          if (cost > s.cash) return emit({ type: "insufficient", attempted: cost }), NO;
          emit({ type: "coverToggled", cover, on: true }, { covers: [...s.covers, cover], cash: s.cash - cost });
          return OK;
        },
        setLegacy: (amount) => {
          const s = get();
          if (amount > s.cash) return emit({ type: "insufficient", attempted: amount }), NO;
          emit({ type: "legacyAdded", amount }, { cash: s.cash - amount, legacy: s.legacy + amount });
          return OK;
        },
        refill: () => {
          emit({ type: "refilled" }, { cash: DEMO_START, invested: 0, covers: [], legacy: 0 });
          return OK;
        },
        complete: (id) => set((s) => (s.completed.includes(id) ? s : { completed: [...s.completed, id] })),
        setChapter: (chapter, guideLine = null) => set({ chapter, guideLine }),
        setWorld: (world) => set({ world }),
        setSound: (sound) => set({ sound }),
        setLights: (lights) => set({ lights }),
        setGuideVisible: (guideVisible) => set({ guideVisible }),
        clearNotifications: () => set({ notifications: [] }),
      };
    },
    {
      name: "fundora-demo",
      storage: createJSONStorage(() => sessionStorage),
      // Rehydrated after mount (StoreHydrator) so server and first client render match.
      skipHydration: true,
      partialize: (s) => ({
        cash: s.cash,
        invested: s.invested,
        covers: s.covers,
        legacy: s.legacy,
        world: s.world,
        sound: s.sound,
        lights: s.lights,
        guideVisible: s.guideVisible,
        completed: s.completed,
        notifications: s.notifications,
      }),
    },
  ),
);
