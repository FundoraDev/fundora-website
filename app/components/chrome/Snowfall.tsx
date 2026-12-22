"use client";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/** Gentle snow over the whole site, shown only while the admin has Christmas switched on (FestiveLayers decides).
 *  One fixed canvas that never takes a click (pointer-events none) and sits above the page but below the wallet,
 *  guide and dialogs. It is decorative, so aria-hidden.
 *  - Three depths: small slow flakes at the back, bigger faster and slightly brighter ones in front, each swaying
 *    on its own sine. Scrolling pushes the snow a little sideways, like wind.
 *  - Cheap: flakes are pre-drawn sprites (no per-frame gradients), the count follows the screen area and is capped,
 *    the device pixel ratio is capped at 1.5, it pauses while the tab is hidden, and a long frame is not "caught up".
 *  - Visible on both themes: white on dark; on the ivory light theme the flakes get a warm gold-grey rim.
 *  - Reduced motion: a single still frame of flakes, no animation. Printing hides it. */
type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; speed: number; a: number; spr: 0 | 1 | 2 };

const SPRITE = 64;
const LAYERS = [
  { r: [1.3, 2.4], v: [20, 34], a: 0.6 },
  { r: [2.4, 4], v: [34, 54], a: 0.82 },
  { r: [4, 6], v: [54, 80], a: 0.96 },
] as const;

function makeSprite(light: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const m = SPRITE / 2;
  if (light) {
    // ivory page: a white flake would vanish, so ring it with warm gold-grey and a faint shadow
    const rim = g.createRadialGradient(m, m, m * 0.25, m, m, m * 0.92);
    rim.addColorStop(0, "rgba(255,255,255,1)");
    rim.addColorStop(0.62, "rgba(255,253,246,.96)");
    rim.addColorStop(0.8, "rgba(160,124,40,.62)");
    rim.addColorStop(1, "rgba(176,140,52,0)");
    g.fillStyle = rim;
  } else {
    const glow = g.createRadialGradient(m, m, 0, m, m, m);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.35, "rgba(255,255,255,.9)");
    glow.addColorStop(0.7, "rgba(235,240,255,.25)");
    glow.addColorStop(1, "rgba(235,240,255,0)");
    g.fillStyle = glow;
  }
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const sprites = [makeSprite(false), makeSprite(true)];
    const themeIsLight = () => document.documentElement.dataset.theme === "light";
    const flakes: Flake[] = [];
    let w = 0, h = 0, raf = 0, last = 0, wind = 0, lastY = scrollY;

    const count = () => {
      const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4;
      return Math.round(Math.min(210, Math.max(50, (w * h) / 8200)) * (lowPower ? 0.65 : 1));
    };
    const spawn = (y?: number): Flake => {
      const layer = LAYERS[Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2];
      const d = layer === LAYERS[0] ? 0 : layer === LAYERS[1] ? 1 : 2;
      return { x: rnd(-20, w + 20), y: y ?? rnd(-40, -4), r: rnd(layer.r[0], layer.r[1]), vy: rnd(layer.v[0], layer.v[1]), sway: rnd(6, 26), phase: rnd(0, Math.PI * 2), speed: rnd(0.4, 1.1), a: layer.a * rnd(0.8, 1), spr: d as 0 | 1 | 2 };
    };
    const resize = () => {
      w = innerWidth;
      h = innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = count();
      if (flakes.length > n) flakes.length = n;
      while (flakes.length < n) flakes.push(spawn(rnd(0, h)));
      canvas.dataset.flakes = String(flakes.length);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const spr = sprites[themeIsLight() ? 1 : 0];
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        const s = f.r * 2.6;
        ctx.drawImage(spr, f.x - s / 2, f.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((t - (last || t)) / 1000, 0.05); // a stalled frame is not caught up
      last = t;
      // scrolling leans the snow: eased so it settles when scrolling stops
      const dy = scrollY - lastY;
      lastY = scrollY;
      wind += (Math.max(-60, Math.min(60, dy * 2)) - wind) * Math.min(1, dt * 3);
      for (const f of flakes) {
        f.phase += dt * f.speed;
        f.y += f.vy * dt;
        f.x += (Math.cos(f.phase) * f.sway * f.speed + wind * (0.4 + f.r * 0.15)) * dt;
        if (f.y > h + 8 || f.x < -40 || f.x > w + 40) {
          const n = spawn();
          Object.assign(f, n, f.x < -40 ? { x: w + rnd(0, 20) } : f.x > w + 40 ? { x: -rnd(0, 20) } : {});
        }
      }
      draw();
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (document.hidden || still) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    resize();
    draw();
    canvas.dataset.running = still ? "still" : "animated";
    if (!still) raf = requestAnimationFrame(frame);
    const onResize = () => {
      resize();
      if (still) draw();
    };
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    // a theme switch while the snow is still (reduced motion) redraws with the right sprite
    const mo = new MutationObserver(() => still && draw());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      mo.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden data-snow className="fx-snow pointer-events-none fixed inset-0 z-50 h-full w-full print:hidden" />;
}
