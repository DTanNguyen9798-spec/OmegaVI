// KHONG CHAY NUA: hinh o sanh nay da thay bang hinh dung 3D (sauo.py, sauo_xuat.py). Chay se de mat hinh moi.
if (require.main === module) process.exit(1);
// Dung anh o sanh cho Bai Cao (tu ve). Chay: node assets/generated/nguon/o_baicao.js (can playwright)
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
    const nen = `<radialGradient id="nn" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#8a1c28"/><stop offset=".55" stop-color="#3c0a12"/><stop offset="1" stop-color="#100306"/></radialGradient><rect width="100" height="100" fill="url(#nn)"/><ellipse cx="50" cy="70" rx="52" ry="26" fill="#0c4a32" stroke="#d9ab5c" stroke-width="1.4"/><ellipse cx="50" cy="70" rx="45" ry="21" fill="none" stroke="#e8c87a" stroke-width=".4" stroke-dasharray="1.5 2" opacity=".6"/>`;
    // La bai ve bang bnLa (mat bai ban choi), nghieng quanh (50, 90) khop goc trong g/anh.js
    const la = (bac, chat, goc) => `<g transform="rotate(${goc} 50 90)"><rect x="35" y="22" width="30" height="42" rx="3" fill="#fbf7ee" stroke="#8a6a30" stroke-width=".6"/>${bnLa([bac, chat]).replace('<svg ', '<svg x="35" y="22" width="30" height="42" ')}</g>`;
    const chin = `<circle cx="50" cy="73" r="11" fill="#14060a" stroke="url(#gGold)" stroke-width="2.5"/><text x="50" y="77.5" font-family="Georgia,serif" font-size="13" font-weight="700" text-anchor="middle" fill="#ffe9a6">9</text>`;
    const bui = [[10, 18, 1.2], [88, 14, 1], [16, 50, .8], [90, 48, 1.2], [30, 10, .7], [72, 8, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd97a"/>`).join('');
    return { nen: await anh(nen), j: await anh(la(11, 0, -22)), q: await anh(la(12, 3, 0)), k: await anh(la(13, 2, 22)), chin: await anh(chin), bui: await anh(bui) };
  });
  fs.mkdirSync(path.join(R, 'assets/generated/baicao/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/baicao/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close(); srv.close();
});
