import { wrap, spark } from "./lib.mjs";
// Two overlapping gold-rimmed dialogue shapes under a fine gold constellation.
const star = [[250, 210], [380, 140], [520, 190], [650, 120], [790, 175], [930, 130], [1010, 240]];
const lines = star.slice(1).map((p, i) => `<line x1="${star[i][0]}" y1="${star[i][1]}" x2="${p[0]}" y2="${p[1]}" stroke="#E3C25E" stroke-opacity=".38" stroke-width="1.6"/>`).join("") + `<line x1="520" y1="190" x2="790" y2="175" stroke="#E3C25E" stroke-opacity=".2" stroke-width="1.2" stroke-dasharray="3 7"/>`;
const stars = star.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 14 : 9}" fill="#E3C25E" opacity=".16"/><circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 6 : 4}" fill="#FEEF9C"/>`).join("");
const bubbleA = "M250 330 H640 a54 54 0 0 1 54 54 V560 a54 54 0 0 1 -54 54 H420 L330 700 L338 614 H250 a54 54 0 0 1 -54 -54 V384 a54 54 0 0 1 54 -54Z";
const bubbleB = "M560 450 H950 a54 54 0 0 1 54 54 V664 a54 54 0 0 1 -54 54 H900 L912 806 L800 718 H560 a54 54 0 0 1 -54 -54 V504 a54 54 0 0 1 54 -54Z";
const row = (x, y, w, o) => `<rect x="${x}" y="${y}" width="${w}" height="16" rx="8" fill="url(#gold)" opacity="${o}"/>`;
const svg = wrap(`
<defs>
<linearGradient id="glassA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2313"/><stop offset="1" stop-color="#120e08"/></linearGradient>
<linearGradient id="glassB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E3C25E" stop-opacity=".95"/><stop offset=".5" stop-color="#C3A346"/><stop offset="1" stop-color="#9C7418"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FEEF9C" stop-opacity=".0"/><stop offset=".5" stop-color="#FEEF9C" stop-opacity=".25"/><stop offset="1" stop-color="#FEEF9C" stop-opacity="0"/></linearGradient>
<clipPath id="cA"><path d="${bubbleA}"/></clipPath><clipPath id="cB"><path d="${bubbleB}"/></clipPath>
</defs>
<ellipse cx="620" cy="520" rx="520" ry="360" fill="url(#halo)"/>
${lines}${stars}
<g filter="url(#shadow)"><path d="${bubbleA}" fill="url(#glassA)"/></g>
<g clip-path="url(#cA)"><polygon points="230,320 330,320 220,630 120,630" fill="url(#gl)"/><ellipse cx="320" cy="380" rx="250" ry="100" fill="#E3C25E" opacity=".08" filter="url(#blur30)"/></g>
<path d="${bubbleA}" fill="none" stroke="url(#goldRim)" stroke-width="5"/>
${row(262, 400, 330, .95)}${row(262, 442, 250, .6)}${row(262, 484, 290, .4)}
<g filter="url(#shadow)"><path d="${bubbleB}" fill="url(#glassB)"/></g>
<g clip-path="url(#cB)"><polygon points="540,440 650,440 560,740 450,740" fill="#fff" opacity=".14"/><ellipse cx="760" cy="470" rx="260" ry="70" fill="#FFF6C8" opacity=".22" filter="url(#blur30)"/></g>
<path d="${bubbleB}" fill="none" stroke="#FFF6C8" stroke-opacity=".75" stroke-width="3"/>
<g fill="#1a1308"><rect x="566" y="530" width="330" height="16" rx="8" opacity=".85"/><rect x="566" y="572" width="240" height="16" rx="8" opacity=".6"/><rect x="566" y="614" width="290" height="16" rx="8" opacity=".4"/></g>
<g filter="url(#glowS)"><path d="M850 640 l18 18 l36 -40" fill="none" stroke="#FFF6C8" stroke-width="0"/></g>
${spark(1010, 440, 46, .95)}${spark(170, 330, 20, .6)}${spark(1060, 780, 16, .5)}${spark(120, 760, 14, .45)}${spark(700, 760, 0, 0)}
`);
export default svg;
