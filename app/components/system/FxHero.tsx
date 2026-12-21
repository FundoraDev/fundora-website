"use client";
import HeroPicture from "./HeroPicture";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import GlassChip from "./GlassChip";
import SplitReveal from "./SplitReveal";
import GoldUnderline from "./GoldUnderline";

const FADE = "linear-gradient(to bottom, #000 0%, #000 70%, transparent 90%)";

export type HeroChip = { label: string; sub?: string };
type Props = {
  /** Headline split around the key word: `before` + gold-underlined `highlight` + `after`. */
  title: { before: string; highlight?: string; after?: string };
  subtitle?: string;
  note?: string;
  image: { desktop: string; mobile: string };
  /** CTAs (rendered as given; use .btn-gold and bordered buttons). */
  children?: React.ReactNode;
  /** 2-3 floating glass chips taken from the page's own items. */
  chips?: HeroChip[];
};

/** The page hero used by every marketing page: slow-zooming photo with scroll
 *  parallax, a theme-following overlay, a headline revealed word by word with a gold
 *  brush underline on the key word, CTAs that pop in, and floating glass chips that
 *  drift with the pointer. Flat (no pinning); all motion off with reduced motion. */
export default function FxHero({ title, subtitle, note, image, children, chips = [] }: Props) {
  const root = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      gsap.to(bg.current, { yPercent: 6, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  // Pointer parallax for the chips: --px / --py in -1..1, rAF throttled.
  const raf = useRef(0);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = root.current;
    if (!el) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--px", String(((clientX - r.left) / r.width - 0.5) * 2));
      el.style.setProperty("--py", String(((clientY - r.top) / r.height - 0.5) * 2));
    });
  };

  return (
    <section ref={root} data-fx-hero onPointerMove={onMove} className="fx relative isolate overflow-hidden text-[var(--ink)]">
      {/* Ends at the hero's bottom edge with its last rows masked out: a photo layer that extends past the
          clip paints one raw row of photo below a fractional edge (a thin line before the next section). */}
      <div ref={bg} aria-hidden className="absolute inset-x-0 -top-[8%] bottom-0 -z-20 overflow-hidden" style={{ WebkitMaskImage: FADE, maskImage: FADE }}>
        <HeroPicture mobile={image.mobile} desktop={image.desktop} className="fx-kenburns object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--hero-wash), var(--image-overlay)" }} />
      <div className="fx-wrap relative flex min-h-[560px] items-center py-24 lg:min-h-[700px]">
        <div className="max-w-3xl space-y-6">
          <h1 className="font-satoshi text-[34px] leading-[1.08] font-extrabold text-balance sm:text-5xl lg:text-[64px]">
            <SplitReveal text={title.before} />
            {title.highlight && (
              <>
                {" "}
                <GoldUnderline><span className="fx-gold-text">{title.highlight}</span></GoldUnderline>
              </>
            )}
            {title.after ? ` ${title.after}` : null}
          </h1>
          {subtitle && <p className="fx-rise max-w-2xl text-lg text-pretty text-[rgba(var(--fg-rgb),.85)] [animation-delay:.35s] lg:text-2xl">{subtitle}</p>}
          {children && <div className="fx-pop flex flex-col gap-3 pt-2 [animation-delay:.55s] sm:flex-row sm:flex-wrap sm:gap-4">{children}</div>}
          {note && <p className="fx-rise max-w-xl text-sm text-pretty text-[rgba(var(--fg-rgb),.75)] [animation-delay:.7s] sm:text-base">{note}</p>}
        </div>
        {chips.length > 0 && (
          <ul aria-hidden className="pointer-events-none absolute right-6 bottom-10 hidden flex-col gap-3 lg:flex" style={{ transform: "translate(calc(var(--px,0)*-14px), calc(var(--py,0)*-10px))" }}>
            {chips.map((c, i) => (
              <li key={c.label} className="fx-bob" style={{ animationDelay: `${-i * 1.7}s`, marginLeft: i % 2 ? 36 : 0 }}>
                <GlassChip>
                  <span className="font-bold">{c.label}</span>
                  {c.sub && <span className="text-xs text-[rgba(var(--fg-rgb),.7)]">{c.sub}</span>}
                </GlassChip>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
