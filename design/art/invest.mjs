import { wrap, spark } from "./lib.mjs";
// Rising gold area chart with columns, a faint grid, glowing data nodes and a coin stack.
const pts = [[190, 640], [310, 600], [430, 622], [550, 520], [670, 548], [790, 420], [910, 330], [1000, 215]];
const smooth = (() => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const cx = (x0 + x1) / 2; d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`; } return d; })();
const grid = [...Array(7)].map((_, i) => `<line x1="130" x2="1070" y1="${190 + i * 90}" y2="${190 + i * 90}" stroke="#E3C25E" stroke-opacity="${i === 6 ? .35 : .09}" stroke-width="1.5"/>`).join("");
const vgrid = [...Array(9)].map((_, i) => `<line y1="190" y2="730" x1="${190 + i * 120}" x2="${190 + i * 120}" stroke="#E3C25E" stroke-opacity=".05" stroke-width="1.5"/>`).join("");
const cols = pts.map(([x, y], i) => `<rect x="${x - 34}" y="${y + 24}" width="68" height="${730 - y - 24}" rx="6" fill="url(#col)" opacity="${.5 + i * .06}"/><rect x="${x - 34}" y="${y + 24}" width="68" height="3" rx="1.5" fill="#FEEF9C" opacity=".55"/>`).join("");
const nodes = pts.map(([x, y], i) => i === pts.length - 1 ? "" : `<circle cx="${x}" cy="${y}" r="16" fill="#E3C25E" opacity=".18"/><circle cx="${x}" cy="${y}" r="8" fill="url(#gold)" stroke="#FFF6C8" stroke-width="1.5"/>`).join("");
const [lx, ly] = pts[pts.length - 1];
// coin stack (bottom right): ellipse coins
const coin = (cx, cy, i) => `<g transform="translate(${cx} ${cy - i * 22})"><ellipse cx="0" cy="22" rx="92" ry="26" fill="#63510C"/><rect x="-92" y="0" width="184" height="22" fill="url(#edge)"/><ellipse cx="0" cy="0" rx="92" ry="26" fill="url(#goldRim)"/><ellipse cx="0" cy="0" rx="76" ry="19" fill="url(#gold)" stroke="#9C7418" stroke-width="2"/><ellipse cx="0" cy="-2" rx="60" ry="13" fill="none" stroke="#FFF6C8" stroke-opacity=".5" stroke-width="2"/></g>`;
const stack = [0, 1, 2, 3].map((i) => coin(0, 0, i)).join("");
const svg = wrap(`
<defs>
<linearGradient id="col" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3C25E" stop-opacity=".55"/><stop offset="1" stop-color="#9C7418" stop-opacity=".02"/></linearGradient>
<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FEEF9C" stop-opacity=".42"/><stop offset=".6" stop-color="#C3A346" stop-opacity=".1"/><stop offset="1" stop-color="#9C7418" stop-opacity="0"/></linearGradient>
<linearGradient id="line" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9C7418"/><stop offset=".4" stop-color="#E3C25E"/><stop offset="1" stop-color="#FFF6C8"/></linearGradient>
<linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#63510C"/><stop offset=".25" stop-color="#E3C25E"/><stop offset=".5" stop-color="#FEEF9C"/><stop offset=".75" stop-color="#C3A346"/><stop offset="1" stop-color="#63510C"/></linearGradient>
</defs>
<ellipse cx="920" cy="300" rx="380" ry="300" fill="url(#halo)"/>
${grid}${vgrid}${cols}
<path d="${smooth} L${lx} 730 L${pts[0][0]} 730Z" fill="url(#area)"/>
<path d="${smooth}" fill="none" stroke="#E3C25E" stroke-width="16" stroke-opacity=".28" stroke-linecap="round" stroke-linejoin="round" filter="url(#blur8)"/>
<path d="${smooth}" fill="none" stroke="url(#line)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${smooth}" fill="none" stroke="#FFF6C8" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round" transform="translate(0 -2)"/>
${nodes}
<circle cx="${lx}" cy="${ly}" r="62" fill="url(#halo)"/>
<circle cx="${lx}" cy="${ly}" r="24" fill="url(#goldRim)" filter="url(#glowS)"/><circle cx="${lx}" cy="${ly}" r="14" fill="url(#gold)"/><circle cx="${lx - 5}" cy="${ly - 6}" r="4.5" fill="#fff" opacity=".85"/>
${spark(lx + 40, ly - 36, 44, .95)}${spark(lx - 120, ly + 90, 20, .7)}${spark(540, 330, 16, .55)}${spark(250, 330, 12, .45)}${spark(1060, 560, 14, .5)}
<g filter="url(#shadow)" transform="translate(965 842) scale(.8)">${stack}</g>
<ellipse cx="205" cy="${800 - 66 - 24}" rx="40" ry="6" fill="#fff" opacity=".0"/>
`);
export default svg;
