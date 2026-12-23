// Dung anh o sanh cho thantai, khongoc, demla tu chinh hinh ve trong g/*.js. Chay: node assets/generated/nguon/o_tromoi.js (can playwright)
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
    const vat = (h, x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r} ${s / 2} ${s / 2}) scale(${s / 100})">${h}</g>`;
    const tia = (mau, a, cx = 50, cy = 40) => Array.from({ length: 18 }, (_, i) => { const t = i * Math.PI / 9, u = t + Math.PI / 30; return `<path d="M${cx} ${cy}L${cx + 90 * Math.cos(t)} ${cy + 90 * Math.sin(t)}L${cx + 90 * Math.cos(u)} ${cy + 90 * Math.sin(u)}Z" fill="${mau}" opacity="${a}"/>`; }).join('');
    const nen = (a, b2, c, mau) => `<radialGradient id="nn" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b2}"/><stop offset="1" stop-color="${c}"/></radialGradient><rect width="100" height="100" fill="url(#nn)"/>${tia(mau, .09)}`;
    // Xu va hat sang rai quanh, vi tri co dinh
    const xu = [[8, 20, 4], [90, 16, 5], [12, 62, 3], [88, 56, 3.5], [24, 8, 2.5], [76, 70, 2.5], [6, 44, 2], [95, 36, 2]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${x * 3})"><ellipse rx="${r}" ry="${r * .7}" fill="url(#tnVang)" stroke="#6e4206" stroke-width=".4"/><rect x="${-r * .25}" y="${-r * .2}" width="${r * .5}" height="${r * .4}" fill="#3a2202"/></g>`).join('');
    const ngoc = [[10, 18, 3], [89, 22, 4], [7, 54, 2.5], [93, 58, 3], [28, 7, 2], [74, 9, 2.5]].map(([x, y, r]) => `<path d="M${x} ${y - r}L${x + r * .8} ${y}L${x} ${y + r}L${x - r * .8} ${y}Z" fill="url(#ncNgoc)" stroke="#d8fbe6" stroke-width=".3"/><circle cx="${x + r}" cy="${y - r}" r=".5" fill="#fff"/>`).join('');
    const vom = `<path d="M8 100V44Q10 10 50 8T92 44V100" fill="none" stroke="#c99a3f" stroke-width="1.5" opacity=".6"/><path d="M14 100V46Q16 17 50 15T86 46V100" fill="#010806" opacity=".45"/><path d="M0 76H100V100H0Z" fill="#03140f" opacity=".85"/><path d="M0 76H100" stroke="#e8b64a" stroke-width=".6"/>`;
    const ban = `<path d="M0 74Q50 66 100 74V100H0Z" fill="url(#tnDo)"/><path d="M0 74Q50 66 100 74" stroke="#f2c14e" stroke-width=".8" fill="none"/>`;
    // Tien len dem la: bon la bai (ve bang tlCard) va huy hieu so la
    const la = (c, x, y, h) => tlCard(c).replace('<svg ', `<svg x="${x}" y="${y}" width="${h * 48 / 68}" height="${h}" `);
    const ni = `<radialGradient id="ni" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#8a2240"/><stop offset=".6" stop-color="#3a0a1c"/><stop offset="1" stop-color="#140308"/></radialGradient><rect width="100" height="100" fill="url(#ni)"/><ellipse cx="50" cy="52" rx="47" ry="38" fill="none" stroke="#c99a3f" stroke-width=".8" opacity=".6"/><ellipse cx="50" cy="52" rx="43" ry="34" fill="none" stroke="#e8c87a" stroke-width=".4" stroke-dasharray="1.5 2" opacity=".5"/>`;
    const so = `<circle cx="50" cy="66" r="11" fill="#12060c" stroke="url(#gGold)" stroke-width="2.5"/><text x="50" y="70.5" font-family="Georgia,serif" font-size="13" font-weight="700" text-anchor="middle" fill="#ffe9a6">13</text>`;
    return {
      'demla/nen': await anh(ni),
      // ve san theo quat: moi la nghieng quanh (50, 85), khop goc trong g/anh.js
      ...Object.fromEntries(await Promise.all([[0, -24], [49, -8], [50, 8], [51, 24]].map(async ([c, goc], n) => [`demla/l${n + 1}`, await anh(`<g transform="rotate(${goc} 50 85)">${la(c, 34, 16, 46)}</g>`)]))),
      'demla/so': await anh(so),
      'thantai/nen': await anh(nen('#c22a22', '#6a0a10', '#1a0204', '#ffd860') + ban),
      'thantai/tuong': await anh(vat(TN_HINH.than, 24, 6, 52)),
      'thantai/vang': await anh(vat(TN_HINH.nen, 3, 50, 36, -8)),
      'thantai/coc': await anh(vat(TN_HINH.coc, 62, 50, 35, 6)),
      'thantai/xu': await anh(xu),
      'khongoc/nen': await anh(nen('#1f8a68', '#08382a', '#010b08', '#bff5da') + vom),
      'khongoc/mat': await anh(vat(NC_HINH.ma.replace('>THAY<', '><'), 23, 5, 54)),
      'khongoc/do': await anh(vat(NC_HINH.do, 4, 48, 33, -10)),
      'khongoc/lam': await anh(vat(NC_HINH.lam, 63, 49, 33, 10)),
      'khongoc/hat': await anh(ngoc),
    };
  });
  for (const [k, v] of Object.entries(ra)) { const [t, f] = k.split('/'), buf = Buffer.from(v.split(',')[1], 'base64'); fs.writeFileSync(path.join(R, `assets/generated/${t}/lop/${f}.webp`), buf); console.log(k, buf.length); }
  await b.close(); srv.close();
});
