// Hinh SVG tu ve cho OmegaVI. Khong dung anh ben ngoai.
// Bo loc "puff" lam hinh phang thanh khoi bong; cac mau chuyen dung chung ca trang.
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="puff" filterUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="400" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="b"/>
<feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="50"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.3" result="lit"/>
<feSpecularLighting in="b" surfaceScale="5" specularConstant=".9" specularExponent="28" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="45"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feComposite in="lit" in2="s2" operator="arithmetic" k2="1" k3="1" result="o"/>
<feDropShadow in="o" dx="0" dy="3" stdDeviation="2" flood-color="#12002e" flood-opacity=".55"/></filter>
<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b8"/><stop offset=".45" stop-color="#ffc62e"/><stop offset=".55" stop-color="#f09a12"/><stop offset="1" stop-color="#ffdf6e"/></linearGradient>
<linearGradient id="xxVang" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#f4c552"/><stop offset=".5" stop-color="#8c5a10"/><stop offset=".68" stop-color="#ffe9a0"/><stop offset="1" stop-color="#9a6614"/></linearGradient>
<radialGradient id="xxNutVang" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffefa8"/><stop offset=".7" stop-color="#f2b62c"/><stop offset="1" stop-color="#a86a06"/></radialGradient>
<radialGradient id="xxNutRuby" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#ffd9e0"/><stop offset=".25" stop-color="#e81c43"/><stop offset=".7" stop-color="#8d0020"/><stop offset="1" stop-color="#3a0010"/></radialGradient>
<radialGradient id="xxNutNgoc" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fbf1d8"/><stop offset="1" stop-color="#c2a874"/></radialGradient>
<linearGradient id="gRuby" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6d8d"/><stop offset="1" stop-color="#c3103f"/></linearGradient>
<linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ff0ff"/><stop offset="1" stop-color="#0b63c9"/></linearGradient>
<linearGradient id="gVio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98bff"/><stop offset="1" stop-color="#4b1da3"/></linearGradient>
<linearGradient id="gCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe3f5"/></linearGradient>
<radialGradient id="gFire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23e"/><stop offset=".7" stop-color="#ff6a1f"/><stop offset="1" stop-color="#ff2d0000"/></radialGradient>
<radialGradient id="gHalo"><stop offset="0" stop-color="#fff8c9"/><stop offset=".3" stop-color="#ffe27a99"/><stop offset="1" stop-color="#ffe27a00"/></radialGradient>
</defs></svg>`);
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
// Mat xuc xac phang 60x60, dung cho khoi CSS 3D
const dieFace = (n, c = '#d3164a', dot = '#fff4d6') => `<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="9" fill="${c}"/><rect x="3" y="3" width="54" height="54" rx="12" fill="#fff" opacity=".16"/>${PIPS[n].map(([a, b]) => `<circle cx="${30 + a * 16}" cy="${30 + b * 16}" r="${n === 1 ? 9 : 6}" fill="${dot}"/>`).join('')}</svg>`;
// Khoi xuc xac ve theo goc nhin cheo. f: so tren mat tren, trai, phai
const iso = (x, y, s, f, c, dot = '#fff', rot = 0) => {
  const h = .866 * s, side = (m, n, shade) => `<g transform="matrix(${m})"><rect width="1" height="1" rx=".13" fill="${c}"/><rect width="1" height="1" rx=".13" fill="${shade}" stroke="#fff" stroke-opacity=".55" stroke-width=".035"/>${n ? PIPS[n].map(([a, b]) => `<circle cx="${.5 + a * .27}" cy="${.5 + b * .27}" r="${n === 1 ? .16 : .1}" fill="${dot}"/>`).join('') : `<text x=".5" y=".78" font-size=".8" font-weight="800" text-anchor="middle" fill="${dot}">?</text>`}</g>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cy="${s * .95}" rx="${s}" ry="${s * .3}" fill="#12002e" opacity=".4"/>${side([h, s / 2, -h, s / 2, 0, -s], f[0], '#ffffff66')}${side([h, s / 2, 0, s, -h, -s / 2], f[1], '#ffffff12')}${side([h, -s / 2, 0, s, 0, 0], f[2], '#1a003a55')}</g>`;
};
const coin = (x, y, r = 12, rot = -15) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cy="${r * .22}" rx="${r}" ry="${r * .8}" fill="#a85a00"/><ellipse rx="${r}" ry="${r * .8}" fill="url(#gGold)" stroke="#fff3b0" stroke-width="1"/><ellipse rx="${r * .7}" ry="${r * .54}" fill="none" stroke="#b86d00" stroke-width="1.5"/><text y="${r * .32}" font-size="${r * .95}" font-weight="800" text-anchor="middle" fill="#9a5200">Ω</text></g>`;
const spark = (x, y, r = 8) => `<path class="spark" d="M${x} ${y - r}q${r * .15} ${r * .85} ${r} ${r}q-${r * .85} ${r * .15}-${r} ${r}q-${r * .15}-${r * .85}-${r}-${r}q${r * .85}-${r * .15} ${r}-${r}Z" fill="#fff"/>`;
const halo = (x = 80, y = 66, r = 74) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gHalo)" opacity=".75"/>`;
const puff = s => `<g class="puff">${s}</g>`;
const pcard = (t, suit, x, y, rot = 0, k = 1) => {
  const c = suit === '♥' || suit === '♦' ? '#e3173e' : '#1b1440';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="-20" y="-28" width="46" height="66" rx="7" fill="#12002e" opacity=".35"/><rect x="-23" y="-33" width="46" height="66" rx="7" fill="url(#gCard)" stroke="#ffc62e" stroke-width="2"/><text x="-18" y="-14" font-size="18" font-weight="800" fill="${c}">${t}</text><text y="22" font-size="36" text-anchor="middle" fill="${c}">${suit}</text></g>`;
};
const lantern = (x, y, k = 1, c = '#ff4d5e') =>
  `<g transform="translate(${x} ${y}) scale(${k})"><circle r="40" fill="url(#gHalo)" opacity=".8"/>${puff(`<g><ellipse rx="24" ry="21" fill="${c}"/><ellipse rx="11" ry="21" fill="#ffd23e88"/><rect x="-11" y="-26" width="22" height="7" rx="3" fill="#ffc62e"/><rect x="-11" y="19" width="22" height="7" rx="3" fill="#ffc62e"/></g>`)}<path d="M0-40V-26M-6 26v13M0 26v18M6 26v13" stroke="#ffd23e" stroke-width="2.5"/></g>`;
const fish = (x, y, k = 1, c = '#ffb02e') =>
  `<g transform="translate(${x} ${y}) scale(${k})">${puff(`<g><path d="M22 0l22-17q-7 17 0 34Z" fill="${c}"/><path d="M-6-14q10-16 22-9l-4 13Z" fill="${c}"/><path d="M-36 2C-22-24 10-24 28 0 12 24-20 26-36 2Z" fill="${c}"/></g>`)}<circle cx="-20" cy="-4" r="6.5" fill="#fff"/><circle cx="-21.5" cy="-4" r="3.5" fill="#1b1440"/><path d="M-30 8q6 4 11 0" stroke="#1b1440" stroke-width="2" fill="none"/></g>`;

const boat = `<g class="puff"><path d="M-46 6h92l-16 26h-60Z" fill="#c4622d"/><path d="M-50 2h100v8h-100Z" fill="#ffc62e"/><path d="M3-4v-60q40 24 42 56Z" fill="#fff4dc"/><path d="M-4-6v-50q-32 26-34 48Z" fill="#ff4d5e"/><path d="M0-72l18 6-18 6Z" fill="#ffc62e"/></g>`;

const ART = {
  denlong: () => lantern(40, 72, .95, '#ff9d1f') + lantern(122, 74, .95, '#18cfae') + lantern(81, 62, 1.35) + spark(20, 28, 8) + spark(142, 28, 9),
  luoi: () => halo(80, 70, 72) + '<path d="M14 14Q80 150 146 14M36 14q44 104 88 0M26 48h108M42 82h76" stroke="#ffe9b0" stroke-width="2.5" fill="none" opacity=".75"/>' + fish(58, 48, 1.05) + fish(108, 72, .95, '#ff4d7a') + fish(62, 96, .85, '#2fd0ff'),
  dieu: () => halo(92, 50, 66) + '<path d="M74 92q-26 6-16 22t-36 12" stroke="#ffd23e" stroke-width="3.5" fill="none"/>' + puff('<path d="M92 8l44 44-22 0-22-44Z" fill="#ffc62e"/><path d="M92 8l22 44-40 42Z" fill="#ff4d5e"/><path d="M136 52 74 94l40-42Z" fill="#7a35e8"/>') + spark(34, 34, 9),
  tienlen: () => halo() + pcard('2', '♣', 44, 68, -20, 1.2) + pcard('2', '♦', 80, 56, 0, 1.2) + pcard('2', '♥', 116, 68, 20, 1.2) + coin(80, 114, 13) + spark(26, 24, 9),
  phom: () => halo() + pcard('5', '♠', 44, 68, -20, 1.2) + pcard('6', '♠', 80, 56, 0, 1.2) + pcard('7', '♠', 116, 68, 20, 1.2) + coin(80, 114, 13) + spark(136, 24, 9),
};
// Do trang tri hai ben cho o game rong gap doi
const WIDE = `<svg class="wide" viewBox="0 0 330 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${coin(26, 52, 15, -25) + coin(58, 98, 20, 12) + coin(20, 118, 13, -8) + coin(84, 34, 10, 30) + coin(302, 58, 17, 22) + coin(270, 100, 20, -14) + coin(312, 116, 13, 10) + coin(246, 32, 10, -30) + spark(52, 26, 10) + spark(92, 74, 7) + spark(282, 26, 10) + spark(238, 76, 7)}</svg>`;
const ICON = { gift: 'qua', wheel: 'banh', chip: 'chip', gear: 'rang' };
document.querySelectorAll('[data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', `<img src="assets/generated/giaodien/lop/${ICON[e.dataset.ic]}.webp" alt="" draggable="false">`));
