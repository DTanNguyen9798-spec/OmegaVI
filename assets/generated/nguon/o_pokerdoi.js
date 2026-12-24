// KHONG CHAY NUA: hinh o sanh nay da thay bang hinh dung 3D (sauo.py, sauo_xuat.py). Chay se de mat hinh moi.
if (require.main === module) process.exit(1);
// Dung anh o sanh cho Poker Doi Bai (tu ve). Chay: node assets/generated/nguon/o_pokerdoi.js (can playwright)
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
    const nen = `<radialGradient id="nn" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#2374b8"/><stop offset=".55" stop-color="#0d2f55"/><stop offset="1" stop-color="#040c18"/></radialGradient><rect width="100" height="100" fill="url(#nn)"/><ellipse cx="50" cy="70" rx="52" ry="26" fill="#0c4a32" stroke="#d9ab5c" stroke-width="1.4"/><ellipse cx="50" cy="70" rx="45" ry="21" fill="none" stroke="#e8c87a" stroke-width=".4" stroke-dasharray="1.5 2" opacity=".6"/>`;
    const la = (bac, chat, x, goc) => `<g transform="rotate(${goc} 50 90)"><rect x="${x}" y="22" width="28" height="39" rx="3" fill="#fbf7ee" stroke="#8a6a30" stroke-width=".6"/>${bnLa([bac, chat]).replace('<svg ', `<svg x="${x}" y="22" width="28" height="39" `)}</g>`;
    // La moi dang bay vao: vien sang, mui ten doi
    const moi = `<g transform="rotate(18 66 50)"><rect x="52" y="24" width="28" height="39" rx="3" fill="#fbf7ee" stroke="#ffd65c" stroke-width="2"/>${bnLa([14, 3]).replace('<svg ', '<svg x="52" y="24" width="28" height="39" ')}</g><path d="M70 14c10 1 16 7 17 15" fill="none" stroke="#ffe27a" stroke-width="3" stroke-linecap="round"/><path d="M82 27l5 6 5-7z" fill="#ffe27a"/>`;
    const giu = `<rect x="21" y="66" width="34" height="14" rx="7" fill="url(#gGold)" stroke="#3a1c00" stroke-width="1.6"/><text x="38" y="76.5" font-family="'Baloo 2',sans-serif" font-size="10" font-weight="800" text-anchor="middle" fill="#2a1503">GIỮ</text>`;
    const bui = [[10, 18, 1.2], [88, 66, 1], [16, 50, .8], [92, 48, 1.2], [30, 10, .7], [58, 8, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd97a"/>`).join('');
    return { nen: await anh(nen), l1: await anh(la(14, 0, 26, -12)), l2: await anh(la(13, 2, 38, 0)), moi: await anh(moi), giu: await anh(giu), bui: await anh(bui) };
  });
  fs.mkdirSync(path.join(R, 'assets/generated/pokerdoi/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/pokerdoi/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close(); srv.close();
});
