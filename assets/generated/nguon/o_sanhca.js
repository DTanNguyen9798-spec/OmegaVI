// Lop tinh cho o sanh nam tro ban ca, Tien Len va Xi Dach, ghep tu hinh dang dung trong tro (khong can Blender).
// Chay (tu thu muc goc): node assets/generated/nguon/o_sanhca.js . Can Node 22 tro len va Edge/Chrome (doi bang bien BROWSER), chay an.
// To lai mau ca (mauca.py) thi chay lai tep nay.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const R = path.join(__dirname, '../../..'), ngu = ms => new Promise(r => setTimeout(r, ms));
// Phan nay chay trong trang game: dung luon ssImg, ssLa (g/sanhsong.js), luKhung, LU_ANH (g/luoi.js)
async function ghep() {
  const tai = async p => { while (!ssImg(p)) await new Promise(r => setTimeout(r, 20)); return ssImg(p); };
  const ra = {}, xuat = (ten, ve, q = .86) => { const e = document.createElement('canvas'); e.width = e.height = 640; ve(e.getContext('2d')); ra[ten] = e.toDataURL('image/webp', q); };
  await document.fonts.load("700 38px 'Baloo 2'");
  // Ca: o dat tung con [x0, y0, x1, y1] theo thu tu SS_VUNG (con dau la con to)
  const O = [[40, 40, 610, 500], [300, 404, 636, 628], [10, 396, 320, 612], [16, 36, 232, 204], [424, 30, 636, 196]];
  for (const [id, ten] of Object.entries(SS_VUNG)) {
    const thu = LU_VUNG[id].thu;
    for (let n = 0; n < 5; n++) {
      const sp = ten[n], im = await tai(`${thu}/${sp}`), m = LU_ANH[sp], [, , x, y, w, h] = m, [a, b, d, e] = O[n], k = Math.min((d - a) / w, (e - b) / h);
      xuat(`${id}/ca${n + 1}`, c => { c.translate((a + d) / 2 - (x + w / 2) * k, (b + e) / 2 - (y + h / 2) * k); c.shadowColor = '#000b'; c.shadowBlur = 16; c.shadowOffsetY = 8; luKhung(c, im, m, 0, k); });
    }
  }
  // Ban va quat bai
  const la = (c, ten, x, y, h, g) => { c.save(); c.translate(x, y); c.rotate(g); c.shadowColor = '#000b'; c.shadowBlur = 16; c.drawImage(ssLa(ten), -h * 5 / 14, -h, h * 5 / 7, h); c.restore(); };
  for (const t of ['J', 'Q', 'K']) for (const m of ['den', 'do']) await tai(`longho/${t.toLowerCase()}${m}`);
  for (const id of ['tienlen', 'xidach']) {
    const ban = await tai(id + '/ban_doc');
    xuat(id + '/o_ban', c => c.drawImage(ban, 6, 46, 628, 500), .8);
  }
  ['*2s', '*2c', '*2d', '*2h'].forEach((t, i) => xuat(`tienlen/o_${i + 1}`, c => la(c, t, 320 + (i - 1.5) * 62, 440 + (i - 1.5) ** 2 * 10, 250, (i - 1.5) * .17)));
  const den = await tai('tienlen/den');
  xuat('tienlen/o_den', c => { for (const x of [14, 540]) c.drawImage(den, x, 20, 86, 86 * den.height / den.width); });
  ['*As', '*Kh'].forEach((t, i) => xuat(`xidach/o_${i + 1}`, c => la(c, t, 320 + (i - .5) * 130, 440, 300, (i - .5) * .3)));
  return ra;
}
const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.webp': 'image/webp' };
(async () => {
  const srv = http.createServer((q, r) => {
    const p = decodeURIComponent(q.url.split('?')[0]);
    fs.readFile(path.join(R, p === '/' ? 'index.html' : p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'text/html; charset=utf-8' }); r.end(b); });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'osanhca-'));
  const tb = spawn(process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9347', '--user-data-dir=' + prof, '--mute-audio', `http://127.0.0.1:${srv.address().port}/`]);
  try {
    let t; for (let i = 0; i < 60 && !t; i++) { await ngu(200); try { t = (await (await fetch('http://127.0.0.1:9347/json')).json()).find(x => x.type === 'page'); } catch {} }
    await ngu(1000);
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    const kq = await new Promise(r => { ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) r(m.result); }; ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: `(async()=>{while(typeof ssVe!=="function"||typeof LU_ANH==="undefined")await new Promise(r=>setTimeout(r,200));return (${ghep})()})()`, awaitPromise: true, returnByValue: true } })); });
    if (kq.exceptionDetails) throw new Error(kq.exceptionDetails.exception.description);
    for (const [ten, v] of Object.entries(kq.result.value)) {
      const b = Buffer.from(v.split(',')[1], 'base64'), [tro, f] = ten.split('/');
      fs.writeFileSync(path.join(R, `assets/generated/${tro}/lop/${f}.webp`), b); console.log(ten, b.length);
    }
    ws.close();
  } finally { tb.kill(); srv.close(); }
})();
