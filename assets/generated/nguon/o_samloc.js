// Dung anh o sanh cho Sam Loc (tu ve). Chay: node assets/generated/nguon/o_samloc.js (can playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const ra = await p.evaluate(async () => {
    const anh = async noi => {
      const i = new Image();
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 100 100">${noi}</svg>`);
      await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 640; c.getContext('2d').drawImage(i, 0, 0, 640, 640);
      return c.toDataURL('image/webp', .84);
    };
    const tia = Array.from({ length: 12 }, (_, i) => `<path d="M50 46 45 -30h10Z" fill="#8af0d0" opacity=".14" transform="rotate(${i * 30} 50 46)"/>`).join('');
    const nen = `<defs><radialGradient id="t" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#1f8a74"/><stop offset="1" stop-color="#032018"/></radialGradient></defs><rect width="100" height="100" fill="url(#t)"/>${tia}`;
    const bich = 'M0-9C0-9-9-2-9 3a4.6 4.6 0 0 0 8 3c-.2 2-1 3-2.5 4h7c-1.5-1-2.3-2-2.5-4a4.6 4.6 0 0 0 8-3C9-2 0-9 0-9Z';
    const la = (so, mau, goc) => `<g transform="rotate(${goc} 50 85)"><rect x="34" y="18" width="32" height="48" rx="5" fill="#fbf7ec" stroke="#c99a3f" stroke-width="2"/><text x="41" y="32" font-family="serif" font-size="13" font-weight="700" text-anchor="middle" fill="${mau}">${so}</text><path transform="translate(50 46)" d="${bich}" fill="${mau}"/></g>`;
    const chu = '<rect x="24" y="66" width="52" height="20" rx="10" fill="#12060c" stroke="#f0c860" stroke-width="2.5"/><text x="50" y="81" font-family="serif" font-size="14" font-weight="700" text-anchor="middle" fill="#ffe9a6">SÂM</text>';
    const bui = [[12, 24, 1.1], [90, 34, 1], [14, 56, .8], [86, 76, 1.1], [28, 8, .7], [66, 10, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8"/>`).join('');
    return { nen: await anh(nen), l1: await anh(la('Q', '#141019', -18)), l2: await anh(la('K', '#141019', 0)), l3: await anh(la('A', '#141019', 18)), chu: await anh(chu), bui: await anh(bui) };
  });
  fs.mkdirSync(path.join(R, 'assets/generated/samloc/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/samloc/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close();
})();
