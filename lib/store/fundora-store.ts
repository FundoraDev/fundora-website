"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Demo money only: illustrative, never connected to a real account.
export const DEMO_START = 1_000_000;
export const COVERS = ["life-health", "income", "assets", "business"] as const;
export type Cover = (typeof COVERS)[number];
export type World = "professionals" | "families" | "business";
export type Mood = "idle" | "cheer" | "shrug";

export type DemoNotification = { id: number; text: string; at: number };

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
  mood: Mood;
  moodTick: number; // bumps on every mood event so repeats still animate
  announce: string; // live-region text for wallet changes
};

type Actions = {
  invest: (amount: number) => boolean;
  toggleCover: (cover: Cover, cost: number) => boolean;
  setLegacy: (amount: number) => boolean;
  refill: () => void;
  complete: (id: string) => void;
  setChapter: (id: string | null, guideLine?: string | null) => void;
  setWorld: (w: World) => void;
  setSound: (on: boolean) => void;
  setLights: (on: boolean) => void;
  setGuideVisible: (on: boolean) => void;
  notify: (text: string) => void;
  clearNotifications: () => void;
};

const fmt = (n: number) => `₦${n.toLocaleString("en-NG")}`;
let nid = 1;

export const useFundoraStore = create<State & Actions>()(
  persist(
    (set, get) => ({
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
      mood: "idle",
      moodTick: 0,
      announce: "",

      invest: (amount) => {
        const { cash } = get();
        if (amount <= 0) return false;
        if (amount > cash) {
          set((s) => ({ mood: "shrug", moodTick: s.moodTick + 1, announce: "Not enough demo money left." }));
          return false;
        }
        set((s) => ({
          cash: s.cash - amount,
          invested: s.invested + amount,
          mood: "cheer",
          moodTick: s.moodTick + 1,
          announce: `Demo wallet: ${fmt(amount)} allocated.`,
        }));
        get().notify(`Demo: ${fmt(amount)} set aside in the illustration.`);
        return true;
      },
      toggleCover: (cover, cost) => {
        const { covers, cash } = get();
        if (covers.includes(cover)) {
          set((s) => ({
            covers: s.covers.filter((c) => c !== cover),
            cash: s.cash + cost,
            announce: "Cover removed from the demo plan.",
          }));
          return true;
        }
        if (cost > cash) {
          set((s) => ({ mood: "shrug", moodTick: s.moodTick + 1, announce: "Not enough demo money left." }));
          return false;
        }
        set((s) => ({
          covers: [...s.covers, cover],
          cash: s.cash - cost,
          mood: "cheer",
          moodTick: s.moodTick + 1,
          announce: "Cover added to the demo plan.",
        }));
        get().notify("Demo: a cover was added to the illustration.");
        return true;
      },
      setLegacy: (amount) => {
        const { cash } = get();
        if (amount > cash) {
          set((s) => ({ mood: "shrug", moodTick: s.moodTick + 1 }));
          return false;
        }
        set((s) => ({
          cash: s.cash - amount,
          legacy: s.legacy + amount,
          mood: "cheer",
          moodTick: s.moodTick + 1,
          announce: `Demo wallet: ${fmt(amount)} set aside for legacy.`,
        }));
        get().notify(`Demo: ${fmt(amount)} set aside for the next generation.`);
        return true;
      },
      refill: () =>
        set((s) => ({
          cash: DEMO_START,
          invested: 0,
          covers: [],
          legacy: 0,
          mood: "cheer",
          moodTick: s.moodTick + 1,
          announce: "Demo wallet refilled.",
        })),
      complete: (id) => set((s) => (s.completed.includes(id) ? s : { completed: [...s.completed, id] })),
      setChapter: (chapter, guideLine = null) => set({ chapter, guideLine }),
      setWorld: (world) => set({ world }),
      setSound: (sound) => set({ sound }),
      setLights: (lights) => set({ lights }),
      setGuideVisible: (guideVisible) => set({ guideVisible }),
      // Notifications never say "transaction" or "payment" (compliance).
      notify: (text) =>
        set((s) => ({ notifications: [{ id: nid++, text, at: Date.now() }, ...s.notifications].slice(0, 20) })),
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: "fundora-demo",
      storage: createJSONStorage(() => sessionStorage),
      // Rehydrate after mount (see StoreHydrator) so server and client first
      // renders match: the wallet always starts at the default amount.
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
