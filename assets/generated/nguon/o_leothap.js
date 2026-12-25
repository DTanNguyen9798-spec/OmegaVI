// KHONG CHAY NUA: hinh o sanh nay da thay bang hinh dung 3D (sauo.py, sauo_xuat.py). Chay se de mat hinh moi.
if (require.main === module) process.exit(1);
// Dung anh o sanh cho Leo Thap (tu ve). Chay: node assets/generated/nguon/o_leothap.js (can playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../..'), MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(`http://localhost:${srv.address().port}/`);
  const ra = await p.evaluate(async () => {
    const anh = async noi => {
      const i = new Image();
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 100 100">${noi}</svg>`);
      await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 640; c.getContext('2d').drawImage(i, 0, 0, 640, 640);
      return c.toDataURL('image/webp', .84);
    };
    const nen = '<defs><linearGradient id="t" x2="0" y2="1"><stop offset="0" stop-color="#241a5a"/><stop offset=".55" stop-color="#b8502a"/><stop offset="1" stop-color="#3a1406"/></linearGradient></defs><rect width="100" height="100" fill="url(#t)"/><circle cx="78" cy="20" r="9" fill="#ffe9a8"/><path d="M0 72 18 48l14 18 16-24 20 26 14-16 18 22v26H0Z" fill="#4a1c1c" opacity=".75"/><path d="M0 84q50-12 100 0v16H0Z" fill="#1c0a06"/>';
    const gach = Array.from({ length: 8 }, (_, i) => { const y = 18 + i * 9, x = 34 - i * .9; return `<path d="M${x} ${y}h${100 - 2 * x}" stroke="#ffd65c" stroke-width=".9"/><path d="M${44 + i % 2 * 5} ${y + 8}v-3.5a3 3 0 0 1 6 0v3.5Z" fill="#2a1406"/>`; }).join('');
    const thap = `<path d="M26 92 34 18h32l8 74Z" fill="#8a5c3a" stroke="#2a1503" stroke-width="1.6"/>${gach}<path d="M30 19V9h7v4h6V9h7v4h6V9h7v4h7V9v10Z" fill="#d8a45a" stroke="#2a1503" stroke-width="1.4"/><path d="M50 9V1l11 3-11 3" fill="#e8283c" stroke="#ffd65c" stroke-width=".8"/>`;
    const nguoi = '<g transform="translate(55 44) scale(.92)"><path d="M11 39q1-13 9-13t9 13Z" fill="#2a6ad8" stroke="#10204a" stroke-width="1.6"/><path d="M11 27q9 7 18 0l-3 8-4-3q-6 2-11-5Z" fill="#e8283c"/><circle cx="20" cy="18" r="10" fill="#f2c096" stroke="#4a2410" stroke-width="1.4"/><path d="M8 16q0-13 12-13t12 13Z" fill="#ffc62e" stroke="#5a3400" stroke-width="1.6"/><circle cx="20" cy="9" r="3.6" fill="#fff8c8" stroke="#5a3400" stroke-width="1.2"/><circle cx="16" cy="21" r="1.7" fill="#2a1503"/><circle cx="24" cy="21" r="1.7" fill="#2a1503"/><path d="M17 25q3 2 6 0" stroke="#7a3418" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>';
    const bui = [[12, 24, 1.1], [88, 52, 1], [18, 58, .8], [90, 76, 1.1], [24, 10, .7], [64, 30, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd97a"/>`).join('');
    return { nen: await anh(nen), thap: await anh(thap), nguoi: await anh(nguoi), bui: await anh(bui) };
  });
  fs.mkdirSync(path.join(R, 'assets/generated/leothap/lop'), { recursive: true });
  for (const [f, v] of Object.entries(ra)) { const buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/leothap/lop/${f}.webp`), buf); console.log(f, buf.length); }
  await b.close(); srv.close();
});
