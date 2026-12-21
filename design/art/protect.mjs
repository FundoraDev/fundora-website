import { wrap, spark } from "./lib.mjs";
// Metallic gold shield with an embossed check, concentric rings and radiating light.
const shield = "M600 168 C690 214 786 232 872 236 C872 430 850 560 600 742 C350 560 328 430 328 236 C414 232 510 214 600 168Z";
const inner = "M600 206 C676 244 756 260 834 266 C832 424 812 530 600 698 C388 530 368 424 366 266 C444 260 524 244 600 206Z";
const rays = [...Array(24)].map((_, i) => `<path transform="rotate(${i * 15} 600 450)" d="M600 450 L${588} 40 L${612} 40Z" fill="url(#ray)" opacity="${i % 2 ? .5 : .85}"/>`).join("");
const rings = [330, 400, 470].map((r, i) => `<circle cx="600" cy="450" r="${r}" fill="none" stroke="#E3C25E" stroke-opacity="${.22 - i * .05}" stroke-width="${i ? 1.5 : 2}" ${i === 1 ? 'stroke-dasharray="2 12" stroke-linecap="round"' : ""}/>`).join("");
const svg = wrap(`
<defs>
<radialGradient id="ray" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#FEEF9C" stop-opacity=".16"/><stop offset="1" stop-color="#FEEF9C" stop-opacity="0"/></radialGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".22" stop-color="#E3C25E"/><stop offset=".48" stop-color="#9C7418"/><stop offset=".7" stop-color="#C3A346"/><stop offset=".9" stop-color="#FEEF9C"/><stop offset="1" stop-color="#9C7418"/></linearGradient>
<linearGradient id="face" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#2a2112"/><stop offset=".5" stop-color="#15110a"/><stop offset="1" stop-color="#0d0a07"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FEEF9C" stop-opacity=".0"/><stop offset=".5" stop-color="#FEEF9C" stop-opacity=".2"/><stop offset="1" stop-color="#FEEF9C" stop-opacity="0"/></linearGradient>
<clipPath id="in"><path d="${inner}"/></clipPath>
<linearGradient id="chk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".45" stop-color="#E3C25E"/><stop offset="1" stop-color="#9C7418"/></linearGradient>
</defs>
<ellipse cx="600" cy="450" rx="470" ry="440" fill="url(#halo)"/>
${rays}${rings}
<g filter="url(#shadow)"><path d="${shield}" fill="url(#metal)"/></g>
<path d="${shield}" fill="none" stroke="#FFF6C8" stroke-opacity=".7" stroke-width="2.5"/>
<path d="${inner}" fill="url(#face)"/>
<g clip-path="url(#in)">
<polygon points="600,206 600,700 366,700 366,206" fill="#000" opacity=".22"/>
<polygon points="430,200 520,200 380,720 290,720" fill="url(#sheen)"/>
<ellipse cx="600" cy="300" rx="260" ry="190" fill="#E3C25E" opacity=".07" filter="url(#blur30)"/>
</g>
<path d="${inner}" fill="none" stroke="url(#metal)" stroke-width="5"/>
<path d="M600 206 L600 698" stroke="#E3C25E" stroke-opacity=".18" stroke-width="2"/>
<g filter="url(#glowS)">
<path d="M498 462 L574 540 L712 380" fill="none" stroke="#63510C" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 7)"/>
<path d="M498 462 L574 540 L712 380" fill="none" stroke="url(#chk)" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M498 458 L574 534 L712 376" fill="none" stroke="#FFF6C8" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</g>
${[[600, 168], [872, 236], [328, 236], [600, 742]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="url(#gold)" stroke="#FFF6C8" stroke-width="1.5"/>`).join("")}
${spark(878, 232, 42, .95)}${spark(300, 520, 18, .7)}${spark(930, 560, 14, .55)}${spark(250, 190, 12, .5)}${spark(640, 790, 16, .5)}
`);
export default svg;
