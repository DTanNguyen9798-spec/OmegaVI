// Ghep lop hinh tinh cho o sanh Rong Ho, Xoc Dia, Mini Poker, Cao Thap, Tha Bi, Dieu Gap Gio tu hinh da dung trong tro (khong can Blender).
// Chay (tu thu muc goc): node assets/generated/nguon/o_sanhmoi.js . Can Node 22 tro len va Edge/Chrome (doi bang bien BROWSER), chay an.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const R = path.join(__dirname, '../../..'), ngu = ms => new Promise(r => setTimeout(r, ms));
// Phan nay chay trong trang game: dung luon ssImg, ssLa cua g/sanhsong.js
async function ghep() {
  const tai = async p => { while (!ssImg(p)) await new Promise(r => setTimeout(r, 20)); return ssImg(p); };
  const to = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e; };
  const ra = {}, xuat = (ten, w, h, ve, q = .86) => { const e = to(w, h); ve(e.getContext('2d')); ra[ten] = e.toDataURL('image/webp', q); };
  await document.fonts.load("700 38px 'Baloo 2'"); await document.fonts.load("800 30px 'Paytone One'");
  // Rong Ho: hai dau kem mat sang
  for (const [t, x] of [['rong', 4], ['ho', 296]]) {
    const d = await tai('longho/dau' + t), m = await tai('longho/mat' + t), w = 340, h = w * d.height / d.width;
    xuat('longho/o_' + t, 640, 640, c => { c.drawImage(d, x, 260 - h / 2, w, h); c.globalCompositeOperation = 'screen'; c.drawImage(m, x, 260 - h / 2, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(d, x, 260 - h / 2, w, h); });
  }
  // Xoc Dia: quan hai mat va bat dung vao cho lop cu
  const q = [await tai('xocdia/quando'), await tai('xocdia/quantrang')];
  [[173, 426, 100, 73, 0], [269, 416, 103, 55, 1], [374, 430, 96, 72, 1], [287, 396, 93, 69, 0]].forEach(([x, y, w, h, m], i) => xuat(`xocdia/o_q${i + 1}`, 640, 640, c => c.drawImage(q[m], x, y, w, h)));
  const bat = await tai('taixiu/bat'); xuat('xocdia/o_bat', 640, 640, c => c.drawImage(bat, 185, 95, 318, 242));
  // Mini Poker: khay go va quat 5 la
  const khay = await tai('poker/khay'); xuat('poker/o_khay', 640, 640, c => c.drawImage(khay, 0, 330, 640, 218));
  for (const t of ['J', 'Q', 'K']) await tai(`longho/${t.toLowerCase()}den`);
  SS_PK.forEach((la, i) => xuat(`poker/o_${la.slice(1).toLowerCase()}`, 640, 640, c => { c.translate(320, 660); c.rotate((i - 2) * .24); c.shadowColor = '#000a'; c.shadowBlur = 14; c.drawImage(ssLa(la), -75, -460, 150, 210); }));
  // Cao Thap (khung rong 975x460): hai la moi, hai nut
  await tai('longho/kden');
  for (const [ten, la, x, g] of [['o_ks', '*Ks', 425, -.16], ['o_9d', '*9d', 560, .16]]) xuat('caothap/' + ten, 975, 460, c => { c.translate(x, 245); c.rotate(g); c.shadowColor = '#000a'; c.shadowBlur = 12; c.drawImage(ssLa(la), -75, -105, 150, 210); });
  for (const [ten, nut, chu, x] of [['o_cao', 'nut_cao', 'CAO', 725], ['o_thap', 'nut_thap', 'THẤP', 250]]) {
    const i = await tai('caothap/' + nut);
    xuat('caothap/' + ten, 975, 460, c => {
      c.drawImage(i, x - 108, 130, 216, 144); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = "800 36px 'Paytone One',sans-serif";
      c.strokeStyle = '#1a0a02'; c.lineWidth = 7; c.strokeText(chu, x, 238); c.fillStyle = '#fff6da'; c.fillText(chu, x, 238);
    });
  }
  // Tha Bi: bang + chot + o (he so muc Vua), 5 bi thuy tinh
  const bang = await tai('thabi/bang'), chot = await tai('thabi/chot'), o = {};
  for (const t of ['lam', 'vang', 'cam', 'do']) o[t] = await tai('thabi/o_' + t);
  xuat('thabi/o_bang', 640, 640, c => {
    c.translate(40, 20); c.scale(2, 2);
    c.fillStyle = '#05060f'; ssGocTron(c, 2, 2, 276, 222, 10); c.fill(); c.drawImage(bang, 0, 0, 280, 226);
    for (let r = 0; r < 8; r++) for (let i = 0; i <= r; i++) c.drawImage(chot, 140 + (i - r / 2) * 30 - 8, 18 + r * 22 - 8, 16, 16);
    TB.vua[1].forEach((m, i) => {
      const x = 140 + (i - 4) * 30; c.drawImage(o[m < 1 ? 'lam' : m < 3 ? 'vang' : m < 10 ? 'cam' : 'do'], x - 14, 198, 28, 22);
      c.font = "800 11px 'Baloo 2',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#0a0712'; c.lineWidth = 2.2; c.strokeText('x' + m, x, 209.5); c.fillStyle = '#fff'; c.fillText('x' + m, x, 209.5);
    });
  }, .8);
  const bi = await tai('thabi/bi');
  [[194, 144, 79], [349, 216, 99], [252, 305, 70], [449, 97, 68], [106, 243, 80]].forEach(([x, y, d], i) => xuat(`thabi/o_b${i + 1}`, 640, 640, c => {
    const g = c.createRadialGradient(x + d / 2, y + d / 2, d * .2, x + d / 2, y + d / 2, d * .75); g.addColorStop(0, '#35d8ffaa'); g.addColorStop(1, '#35d8ff00');
    c.fillStyle = g; c.fillRect(x - d, y - d, d * 3, d * 3); c.drawImage(bi, x, y, d, d);
  }));
  // Dieu Gap Gio: dai 12 khung dieu nho cho canh dong, va cac lop tinh
  const sh = await tai('dieu/dv_dieu');
  xuat('dieu/o_dieu', 1024, 576, c => { for (let f = 0; f < 12; f++) c.drawImage(sh, f * 2 % 8 * 384, (f * 2 >> 3) * 288, 384, 288, f % 4 * 256, (f >> 2) * 192, 256, 192); }, .82);
  await tai('dieu/dv_lang');
  xuat('dieu/o_canh', 640, 640, c => ssTroiDieu(c, 640, 640), .8);
  const may = [await tai('dieu/dv_may0'), await tai('dieu/dv_may1')];
  xuat('dieu/o_may', 640, 640, c => { c.drawImage(may[0], -40, 60, 420, 210); c.globalAlpha = .7; c.drawImage(may[1], 300, 250, 360, 180); });
  xuat('dieu/o_kite', 640, 640, c => {
    c.lineCap = 'round'; c.strokeStyle = '#fff2d8'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 560); c.quadraticCurveTo(230, 470, 360, 290); c.stroke();
    for (const d of [-1, 1]) dvLua(c, 360 + d * 180, 215 + d * 26, 2.75 + d * .12, 190, 11, 400, d * 2, d < 0 ? ['#ffd873', '#e0431f'] : ['#ff5a48', '#9a0c34']);
    c.translate(360, 290); c.rotate(.14); c.drawImage(sh, 0, 0, 384, 288, -225, -213, 450, 338);
  });
  return ra;
}
const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.webp': 'image/webp' };
(async () => {
  const srv = http.createServer((q, r) => {
    const p = decodeURIComponent(q.url.split('?')[0]);
    fs.readFile(path.join(R, p === '/' ? 'index.html' : p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'text/html; charset=utf-8' }); r.end(b); });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'osanh-'));
  const tb = spawn(process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9342', '--user-data-dir=' + prof, '--mute-audio', `http://127.0.0.1:${srv.address().port}/`]);
  try {
    let t; for (let i = 0; i < 60 && !t; i++) { await ngu(200); try { t = (await (await fetch('http://127.0.0.1:9342/json')).json()).find(x => x.type === 'page'); } catch {} }
    await ngu(500);
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    const kq = await new Promise(r => { ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) r(m.result); }; ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: `(async()=>{while(typeof ssTroiDieu!=="function"||typeof TB==="undefined")await new Promise(r=>setTimeout(r,200));return (${ghep})()})()`, awaitPromise: true, returnByValue: true } })); });
    if (kq.exceptionDetails) throw new Error(kq.exceptionDetails.exception.description);
    for (const [ten, v] of Object.entries(kq.result.value)) {
      const b = Buffer.from(v.split(',')[1], 'base64'), [tro, f] = ten.split('/');
      fs.writeFileSync(path.join(R, `assets/generated/${tro}/lop/${f}.webp`), b); console.log(ten, b.length);
    }
    ws.close();
  } finally { tb.kill(); srv.close(); }
})();
