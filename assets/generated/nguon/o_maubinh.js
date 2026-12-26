// Dung anh o sanh cho Mau Binh (tu ve). Chay: NODE_PATH=$(npm root -g) node assets/generated/nguon/o_maubinh.js (can playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../..'), MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(`http://localhost:${srv.address().port}/`);
  const ra = await p.evaluate(async () => {
    const defs = [...document.querySelectorAll('svg defs')].map(d => d.innerHTML).join('');
    const anh = async noi => {
      const i = new Image();
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 100 100"><defs>${defs}</defs>${noi}</svg>`);
      await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 640; c.getContext('2d').drawImage(i, 0, 0, 640, 640);
      return c.toDataURL('image/webp', .84);
    };
    const nen = `<radialGradient id="nn" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#6a3c8a"/><stop offset=".55" stop-color="#2c1640"/><stop offset="1" stop-color="#0c0614"/></radialGradient><rect width="100" height="100" fill="url(#nn)"/><rect x="5" y="9" width="90" height="82" rx="14" fill="#0d4f3f" stroke="#d9ab5c" stroke-width="1.4"/><rect x="9" y="13" width="82" height="74" rx="11" fill="none" stroke="#e8c87a" stroke-width=".4" stroke-dasharray="1.5 2" opacity=".6"/>`;
    // Ba chi xep tang 3, 5, 5 la, ve bang bnLa (mat bai ban choi)
    const chi = (la, y, x0 = 50 - la.length * 8) => la.map(([bac, chat], i) => { const x = x0 + i * 16, g = (i - (la.length - 1) / 2) * 3, cao = Math.abs(i - (la.length - 1) / 2) * .8; return `<g transform="translate(0 ${cao}) rotate(${g} ${x + 9} ${y + 12.5})"><rect x="${x - 1}" y="${y}" width="18" height="25" rx="2" fill="#fbf7ee" stroke="#5a3a18" stroke-width=".7"/>${bnLa([bac, chat]).replace('<svg ', `<svg x="${x - 1}" y="${y}" width="18" height="25" `)}</g>`; }).join('');
    const bui = [[10, 18, 1.2], [88, 14, 1], [16, 50, .8], [90, 48, 1.2], [30, 10, .7], [72, 8, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd97a"/>`).join('');
    return { nen: await anh(nen), chi1: await anh(chi([[14, 3], [14, 0], [13, 1]], 12)), chi2: await anh(chi([[9, 0], [9, 3], [9, 1], [6, 2], [4, 0]], 37)), chi3: await anh(chi([[10, 2], [9, 2], [7, 2], [5, 2], [2, 2]], 62)), bui: await anh(bui) };
  });
  fs.mkdirSync(path.join(R, 'assets/generated/maubinh/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/maubinh/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close(); srv.close();
});
