"use client";
// The one place GSAP is registered. Only core + ScrollTrigger load up front;
// heavier plugins are fetched per chapter with loadPlugin() so they never count
// against a page's first-load JS.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let ready = false;
export function registerMotion() {
  if (ready || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger);
  ready = true;
  return gsap;
}
registerMotion();

type PluginName = "flip" | "draggable" | "inertia" | "motionPath" | "splitText";
const loaded = new Map<PluginName, Promise<unknown>>();

export function loadPlugin(name: PluginName) {
  const cached = loaded.get(name);
  if (cached) return cached;
  const promise = (async () => {
    switch (name) {
      case "flip": {
        const { Flip } = await import("gsap/Flip");
        gsap.registerPlugin(Flip);
        return Flip;
      }
      case "draggable": {
        const { Draggable } = await import("gsap/Draggable");
        gsap.registerPlugin(Draggable);
        return Draggable;
      }
      case "inertia": {
        const { InertiaPlugin } = await import("gsap/InertiaPlugin");
        gsap.registerPlugin(InertiaPlugin);
        return InertiaPlugin;
      }
      case "motionPath": {
        const { MotionPathPlugin } = await import("gsap/MotionPathPlugin");
        gsap.registerPlugin(MotionPathPlugin);
        return MotionPathPlugin;
      }
      case "splitText": {
        const { SplitText } = await import("gsap/SplitText");
        gsap.registerPlugin(SplitText);
        return SplitText;
      }
    }
  })();
  loaded.set(name, promise);
  return promise;
}

export { gsap, ScrollTrigger };
