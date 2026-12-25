// Dung anh o sanh cho demla (thantai, khongoc nay dung bang taingoc.py) tu chinh hinh ve trong g/*.js. Chay: node assets/generated/nguon/o_tromoi.js (can playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../..'), MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(`http://localhost:${srv.address().port}/`);
  const ra = await p.evaluate(async () => {
    const defs = [...document.querySelectorAll('svg defs')].map(d => d.innerHTML).join('');
    const anh = async (noi, q = .84) => {
      const i = new Image();
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 100 100"><defs>${defs}</defs>${noi}</svg>`);
      await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 640; c.getContext('2d').drawImage(i, 0, 0, 640, 640);
      return c.toDataURL('image/webp', q);
    };
    // Tien len dem la: bon la bai (ve bang tlCard) va huy hieu so la
    const la = (c, x, y, h) => tlCard(c).replace('<svg ', `<svg x="${x}" y="${y}" width="${h * 48 / 68}" height="${h}" `);
    const ni = `<radialGradient id="ni" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#8a2240"/><stop offset=".6" stop-color="#3a0a1c"/><stop offset="1" stop-color="#140308"/></radialGradient><rect width="100" height="100" fill="url(#ni)"/><ellipse cx="50" cy="52" rx="47" ry="38" fill="none" stroke="#c99a3f" stroke-width=".8" opacity=".6"/><ellipse cx="50" cy="52" rx="43" ry="34" fill="none" stroke="#e8c87a" stroke-width=".4" stroke-dasharray="1.5 2" opacity=".5"/>`;
    const so = `<circle cx="50" cy="66" r="11" fill="#12060c" stroke="url(#gGold)" stroke-width="2.5"/><text x="50" y="70.5" font-family="Georgia,serif" font-size="13" font-weight="700" text-anchor="middle" fill="#ffe9a6">13</text>`;
    return {
      'demla/nen': await anh(ni),
      // ve san theo quat: moi la nghieng quanh (50, 85), khop goc trong g/anh.js
      ...Object.fromEntries(await Promise.all([[0, -24], [49, -8], [50, 8], [51, 24]].map(async ([c, goc], n) => [`demla/l${n + 1}`, await anh(`<g transform="rotate(${goc} 50 85)">${la(c, 34, 16, 46)}</g>`)]))),
      'demla/so': await anh(so),
    };
  });
  for (const [k, v] of Object.entries(ra)) { const [t, f] = k.split('/'), buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/${t}/lop/${f}.webp`), buf); console.log(k, buf.length); }
  await b.close(); srv.close();
});
