import { useId } from "react";

/* Chapter 10 tree: a slender gold family tree. Generation 0 ("You") is the trunk and the
 * low branches; "Your children" and "Their children" are the upper tiers. Tiers that have
 * not grown yet are fully readable gold outlines (dashed branches, hollow orbs); grown
 * tiers are drawn on with gradient strokes and luminous coin-orbs. Pure SVG + CSS. */

type Orb = [x: number, y: number, r: number];
type Tier = { branches: string[]; orbs: Orb[]; sparks: [number, number, number][] };

const TIERS: Tier[] = [
  {
    branches: ["M298 360 C270 350 240 345 214 330", "M302 340 C335 335 365 335 388 318", "M300 432 C280 440 250 440 228 446", "M300 432 C320 440 350 440 374 446"],
    orbs: [[300, 396, 20], [214, 330, 15], [388, 318, 15]],
    sparks: [[262, 392, 9], [350, 372, 7]],
  },
  {
    branches: ["M299 285 C262 270 232 250 196 222", "M232 252 C215 262 198 266 176 262", "M301 262 C340 250 372 238 404 208", "M372 238 C392 246 410 244 428 236"],
    orbs: [[196, 222, 19], [176, 262, 12], [404, 208, 19], [428, 236, 12]],
    sparks: [[150, 214, 10], [446, 206, 9]],
  },
  {
    branches: ["M300 215 C299 180 300 150 300 112", "M300 175 C270 160 245 140 218 118", "M300 160 C335 148 358 132 382 108", "M245 140 C232 150 218 152 200 148", "M358 132 C372 140 388 142 404 138", "M300 135 C285 120 276 108 262 92", "M300 128 C316 112 326 100 340 86"],
    orbs: [[300, 112, 23], [218, 118, 15], [382, 108, 15], [200, 148, 11], [404, 138, 11], [262, 92, 11], [340, 86, 11]],
    sparks: [[300, 70, 13], [180, 96, 8], [420, 92, 9]],
  },
];
const TRUNK = "M284 432 C292 420 296 380 295 330 C294 280 296 240 297 200 L303 200 C304 240 306 280 305 330 C304 380 308 420 316 432Z";
const LEAF = "M0 0 C5 -9 15 -9 21 0 C15 9 5 9 0 0Z";
const star = (s: number) => `M0 ${-s}C${s * 0.12} ${-s * 0.12} ${s * 0.12} ${-s * 0.12} ${s} 0C${s * 0.12} ${s * 0.12} ${s * 0.12} ${s * 0.12} 0 ${s}C${-s * 0.12} ${s * 0.12} ${-s * 0.12} ${s * 0.12} ${-s} 0C${-s * 0.12} ${-s * 0.12} ${-s * 0.12} ${-s * 0.12} 0 ${-s}Z`;

export default function LegacyTree({ gen, played, label, generations }: { gen: number; played: boolean; label: string; generations: readonly string[] }) {
  const uid = useId().replace(/:/g, "");
  const g = (n: string) => `${n}${uid}`;
  const labelY = [412, 236, 70];
  return (
    <svg viewBox="0 0 640 470" role="img" aria-label={label} className={`lt h-auto w-full text-[var(--gold-text)] ${played ? "play" : ""}`} data-gen={gen}>
      <defs>
        <linearGradient id={g("s")} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#9C7418" /><stop offset=".5" stopColor="#E3C25E" /><stop offset="1" stopColor="#FEEF9C" /></linearGradient>
        <linearGradient id={g("t")} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9C7418" /><stop offset=".45" stopColor="#FEEF9C" /><stop offset="1" stopColor="#C3A346" /></linearGradient>
        <radialGradient id={g("o")} cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#FFF6C8" /><stop offset=".4" stopColor="#E3C25E" /><stop offset="1" stopColor="#9C7418" /></radialGradient>
        <radialGradient id={g("h")} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#E3C25E" stopOpacity=".6" /><stop offset="1" stopColor="#E3C25E" stopOpacity="0" /></radialGradient>
        <linearGradient id={g("l")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FEEF9C" /><stop offset="1" stopColor="#C3A346" /></linearGradient>
      </defs>
      <g aria-hidden="true">
        <circle cx="390" cy="250" r="196" fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="1.4" strokeDasharray="2 9" strokeLinecap="round" />
        <ellipse cx="390" cy="450" rx="190" ry="10" fill="currentColor" fillOpacity=".14" />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={`${i}-${gen >= i ? "on" : "off"}`} transform="translate(90 0)" className={gen >= i ? `lt-tier lt-on${gen === i ? " lt-new" : ""}` : "lt-tier lt-off"} style={{ ["--d" as string]: `${i * 0.25}s` }}>
          {i === 0 && (gen >= 0 ? <path d={TRUNK} fill={`url(#${g("t")})`} className="lt-fade" /> : null)}
          {TIERS[i].branches.map((d, k) =>
            gen >= i ? (
              <g key={d}>
                <path d={d} pathLength={1} fill="none" stroke={`url(#${g("s")})`} strokeWidth={i === 2 && k > 2 ? 3 : k === 0 && i === 2 ? 6 : 4.5} strokeLinecap="round" className="lt-draw" style={{ animationDelay: `${i * 0.1 + k * 0.12}s` }} />
                <path d={d} pathLength={1} fill="none" stroke="#FFF6C8" strokeOpacity=".55" strokeWidth="1" strokeLinecap="round" className="lt-draw" style={{ animationDelay: `${i * 0.1 + k * 0.12}s` }} />
              </g>
            ) : (
              <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" strokeLinecap="round" />
            ),
          )}
          {TIERS[i].orbs.map(([x, y, r], k) =>
            gen >= i ? (
              <g key={`${x}-${y}`} className="lt-orb" style={{ animationDelay: `${0.5 + k * 0.09}s`, transformOrigin: `${x}px ${y}px` }}>
                {gen === i && <circle cx={x} cy={y} r={r * 2.1} fill={`url(#${g("h")})`} className="lt-pulse" />}
                {[0, 1, 2].slice(0, r > 18 ? 3 : r > 12 ? 2 : 1).map((n) => (
                  <path key={n} d={LEAF} transform={`translate(${x} ${y}) rotate(${(k * 47 + n * 118) % 360}) translate(${r - 2} 0)`} fill={`url(#${g("l")})`} stroke="#9C7418" strokeWidth=".8" />
                ))}
                <circle cx={x} cy={y} r={r} fill={`url(#${g("o")})`} stroke="#9C7418" strokeWidth="1.5" />
                <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="#FFF6C8" strokeOpacity=".55" strokeWidth="1.2" />
                <circle cx={x - r * 0.32} cy={y - r * 0.36} r={Math.max(2, r * 0.17)} fill="#fff" fillOpacity=".85" />
              </g>
            ) : (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 5" />
            ),
          )}
          {gen >= i &&
            TIERS[i].sparks.map(([x, y, s], k) => (
              <path key={`${x}-${y}`} d={star(s)} transform={`translate(${x} ${y})`} fill="#FFF6C8" stroke="#C3A346" strokeWidth=".6" className="lt-spark" style={{ animationDelay: `${0.9 + k * 0.5}s`, transformOrigin: `${x}px ${y}px` }} />
            ))}
        </g>
      ))}
      {generations.map((name, i) => (
        <g key={name}>
          <circle cx="22" cy={labelY[i] - 7} r="5" fill={gen >= i ? "#E3C25E" : "none"} stroke="currentColor" strokeWidth="1.6" />
          <text x="40" y={labelY[i]} fontSize="25" fontWeight="800" fill={gen >= i ? "currentColor" : "rgba(var(--fg-rgb),.85)"}>
            {name}
            {gen >= i ? " ✓" : ""}
          </text>
        </g>
      ))}
    </svg>
  );
}
