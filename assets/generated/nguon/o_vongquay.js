// KHONG CHAY NUA: hinh o sanh nay da thay bang hinh dung 3D (sauo.py, sauo_xuat.py). Chay se de mat hinh moi.
if (require.main === module) process.exit(1);
// Dung anh o sanh cho Vong Quay Loc (tu ve). Chay: node assets/generated/nguon/o_vongquay.js (can playwright)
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
    const nen = `<radialGradient id="nn" cx=".5" cy=".5" r=".72"><stop offset="0" stop-color="#c2302c"/><stop offset=".6" stop-color="#5a0f18"/><stop offset="1" stop-color="#1a0408"/></radialGradient><rect width="100" height="100" fill="url(#nn)"/>` + Array.from({ length: 16 }, (_, i) => `<path d="M50 52L${50 + 80 * Math.cos(i * Math.PI / 8)} ${52 + 80 * Math.sin(i * Math.PI / 8)}L${50 + 80 * Math.cos(i * Math.PI / 8 + .16)} ${52 + 80 * Math.sin(i * Math.PI / 8 + .16)}Z" fill="#ffd97a" opacity=".08"/>`).join('');
    const diem = (r, g) => `${(r * Math.sin(g * Math.PI / 6)).toFixed(2)} ${(-r * Math.cos(g * Math.PI / 6)).toFixed(2)}`;
    const mau = ['#e8741c', '#3b1420', '#197a52', '#3b1420', '#6b3bb0', '#3b1420'];
    const vong = `<g transform="translate(50 52)"><circle r="37" fill="url(#gGold)"/><circle r="33.5" fill="#6e0f18"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M0 0L${diem(31, i)}A31 31 0 0 1 ${diem(31, i + 1)}Z" fill="${mau[i % 6]}" stroke="#f0c46a" stroke-width=".7"/><circle cx="${diem(35.3, i).split(' ')[0]}" cy="${diem(35.3, i).split(' ')[1]}" r="1.1" fill="#fff6b8"/>`).join('') + `<circle r="10" fill="url(#gGold)" stroke="#8a4a00"/><circle r="7" fill="#7a1220"/><text y="3" font-size="8" font-weight="800" text-anchor="middle" fill="#ffe9a6">Lộc</text></g>`;
    const kim = `<path d="M43 8H57L50 25Z" fill="#fff3c4" stroke="#8a2a00" stroke-width="1.6" stroke-linejoin="round"/>`;
    const bui = [[10, 18, 1.2], [88, 14, 1], [12, 56, .8], [91, 50, 1.2], [28, 8, .7], [74, 7, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd97a"/>`).join('');
    return { nen: await anh(nen), vong: await anh(vong), kim: await anh(kim), bui: await anh(bui) };
  });
  fs.mkdirSync(path.join(R, 'assets/generated/vongquay/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/vongquay/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close(); srv.close();
});
