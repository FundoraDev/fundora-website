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
export const spark = (x, y, s, o = 1) => `<path transform="translate(${x} ${y})" opacity="${o}" d="M0 ${-s}C${s * .12} ${-s * .12} ${s * .12} ${-s * .12} ${s} 0C${s * .12} ${s * .12} ${s * .12} ${s * .12} 0 ${s}C${-s * .12} ${s * .12} ${-s * .12} ${s * .12} ${-s} 0C${-s * .12} ${-s * .12} ${-s * .12} ${-s * .12} 0 ${-s}Z" fill="${process.env.ART_LIGHT === "1" ? "#C79A2A" : "#FFF6C8"}"/>`;
// ART_LIGHT=1 renders the same illustration on warm ivory for the light theme (same shapes, same gold).
export const LIGHT = process.env.ART_LIGHT === "1";
const lightify = (svg) => svg
  .replace(/<radialGradient id="bg"[^>]*>.*?<\/radialGradient>/, '<radialGradient id="bg" cx=".5" cy=".46" r=".75"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#f8f1df"/><stop offset="1" stop-color="#ece1c2"/></radialGradient>')
  .replace(/<radialGradient id="vig"[^>]*>.*?<\/radialGradient>/, '<radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#9C7418" stop-opacity="0"/><stop offset="1" stop-color="#9C7418" stop-opacity=".16"/></radialGradient>')
  .replace(/stroke="#E3C25E" stroke-opacity="/g, 'stroke="#9C7418" stroke-opacity="')
  .replace(/stop-color="#2a2112"/, 'stop-color="#fffdf5"').replace(/stop-color="#15110a"/, 'stop-color="#f6edd2"').replace(/stop-color="#0d0a07"/, 'stop-color="#ead9a6"')
  .replace(/stop-color="#2b2313"/, 'stop-color="#fffdf5"').replace(/stop-color="#120e08"/, 'stop-color="#efe2b8"')
  .replace(/fill="#000" opacity=".22"/, 'fill="#9C7418" opacity=".08"')
  .replace(/<g filter="url\(#shadow\)"/g, '<g filter="url(#shadowL)"');
const shadowL = '<filter id="shadowL" x="-30%" y="-30%" width="170%" height="190%"><feGaussianBlur in="SourceAlpha" stdDeviation="16"/><feOffset dy="20" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
export const wrap = (inner) => LIGHT ? lightify(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}${shadowL}</defs>${base}${inner}${vignette}</svg>`) : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>${base}${inner}${vignette}</svg>`;
