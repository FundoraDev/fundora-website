// Shared defs for the Fundora gold-and-black illustrations (1200x900).
export const W = 1200, H = 900;
export const defs = `
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FEEF9C"/><stop offset=".38" stop-color="#E3C25E"/><stop offset=".7" stop-color="#C3A346"/><stop offset="1" stop-color="#9C7418"/></linearGradient>
<linearGradient id="goldV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FEEF9C"/><stop offset=".35" stop-color="#E3C25E"/><stop offset=".72" stop-color="#C3A346"/><stop offset="1" stop-color="#63510C"/></linearGradient>
<linearGradient id="goldRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".3" stop-color="#E3C25E"/><stop offset=".6" stop-color="#9C7418"/><stop offset=".82" stop-color="#E3C25E"/><stop offset="1" stop-color="#FEEF9C"/></linearGradient>
<radialGradient id="bg" cx=".5" cy=".46" r=".75"><stop offset="0" stop-color="#1f1a10"/><stop offset=".55" stop-color="#100d0a"/><stop offset="1" stop-color="#07060a"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>
<radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#E3C25E" stop-opacity=".55"/><stop offset=".45" stop-color="#C3A346" stop-opacity=".16"/><stop offset="1" stop-color="#9C7418" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="glowS" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur30"><feGaussianBlur stdDeviation="30"/></filter>
<filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="shadow" x="-30%" y="-30%" width="170%" height="190%"><feGaussianBlur in="SourceAlpha" stdDeviation="16"/><feOffset dy="22" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".7"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
export const base = `<rect width="${W}" height="${H}" fill="url(#bg)"/>`;
export const vignette = `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
// 4-point sparkle
export const spark = (x, y, s, o = 1) => `<path transform="translate(${x} ${y})" opacity="${o}" d="M0 ${-s}C${s * .12} ${-s * .12} ${s * .12} ${-s * .12} ${s} 0C${s * .12} ${s * .12} ${s * .12} ${s * .12} 0 ${s}C${-s * .12} ${s * .12} ${-s * .12} ${s * .12} ${-s} 0C${-s * .12} ${-s * .12} ${-s * .12} ${-s * .12} 0 ${-s}Z" fill="#FFF6C8"/>`;
export const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>${base}${inner}${vignette}</svg>`;
