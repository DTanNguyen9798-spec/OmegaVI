// KHONG CHAY NUA: hinh o sanh nay da thay bang hinh dung 3D (sauo.py, sauo_xuat.py). Chay se de mat hinh moi.
if (require.main === module) process.exit(1);
// Dung anh o sanh cho Vuon Trai Ngot (tu ve, muon hinh trai trong g/vuontrai.js). Chay: node assets/generated/nguon/o_vuontrai.js (can playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../..');
const src = fs.readFileSync(path.join(R, 'g/vuontrai.js'), 'utf8');
const hinh = src.slice(src.indexOf('const VT_NET'), src.indexOf('const vtIcon'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const ra = await p.evaluate(async hinh => {
    const VT_SYM = new Function(hinh + ';return VT_SYM')();
    const anh = async noi => {
      const i = new Image();
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 100 100">${noi}</svg>`);
      await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 640; c.getContext('2d').drawImage(i, 0, 0, 640, 640);
      return c.toDataURL('image/webp', .84);
    };
    const at = (k, x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) scale(${s / 100}) rotate(${rot} 50 50)">${VT_SYM[k][2]}</g>`;
    const nen = `<defs><radialGradient id="t" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#9ae86a"/><stop offset=".5" stop-color="#2a8a3a"/><stop offset="1" stop-color="#08240f"/></radialGradient></defs><rect width="100" height="100" fill="url(#t)"/><path d="M0 78q25-12 50-2t50-4v28H0Z" fill="#14501f"/>`;
    const la = (x, y, r, m) => `<path d="M0 0Q10-13 25-5 15 9 0 0Z" transform="translate(${x} ${y}) rotate(${r})" fill="${m}" stroke="#0c3a14" stroke-width="1"/>`;
    const cay = `<path d="M-4 10Q30 0 52 9t52-3" fill="none" stroke="#7a4a20" stroke-width="3.5" stroke-linecap="round"/>` + [[6, 9, 100], [18, 6, 40], [30, 6, 130], [46, 8, 60], [60, 10, 120], [74, 8, 45], [88, 6, 110]].map(([x, y, r], i) => la(x, y, r, i % 2 ? '#48b83a' : '#72d84a')).join('');
    const trai = at('thanh', 9, 36, 38, -14) + at('dua', 54, 46, 40, 10) + at('xoai', 26, 22, 50) + at('chom', 6, 62, 26) + at('mang', 68, 66, 24);
    const ong = at('ong', 62, 10, 27, 8).replace(/<rect[^>]*c3103f[^>]*\/><text[^<]*<\/text>/, '');
    const bui = [[12, 34, 1.2], [90, 44, 1], [20, 54, .8], [86, 80, 1.1], [34, 14, .7], [56, 20, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6a8"/>`).join('');
    return { nen: await anh(nen), cay: await anh(cay), trai: await anh(trai), ong: await anh(ong), bui: await anh(bui) };
  }, hinh);
  fs.mkdirSync(path.join(R, 'assets/generated/vuontrai/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/vuontrai/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close();
})();
