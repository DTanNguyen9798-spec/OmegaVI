// Nhom mini game. He so ghi la tong nhan lai (da gom chip dat).

// ===== Hanh dong dung chung (mini.js, tienlen, phom, bay, slot): bai va chip bay, no hat, rung, cham de bo qua. Chi de dien, ket qua da chot truoc do =====
let hdXong = null, hdLuc = 0, hdHen = [], hdChay = [];
const hdTat = () => still() || !Element.prototype.animate;
// O cua mot phan tu (hoac o da do san), null neu khong thay
const hdO = e => { if (typeof e === 'string') e = document.querySelector(e); const r = e?.getBoundingClientRect ? e.getBoundingClientRect() : e; return r && r.width ? r : null; };
const hdTam = r => [r.x + r.width / 2, r.y + r.height / 2];
const hdDiem = (x, y, c = 30) => ({ x: x - c / 2, y: y - c / 2, width: c, height: c });
const hdSau = (ms, fn) => { hdHen.push(setTimeout(fn, ms)); };
function hdDien2(el, khung, o) { const a = el.animate(khung, { fill: 'backwards', ...o }); hdChay.push(a); a.onfinish = a.oncancel = () => { hdChay = hdChay.filter(x => x !== a); }; return a; }
function hdDon() {
  hdXong = null; hdHen.forEach(clearTimeout); hdHen = [];
  hdChay.forEach(a => a.cancel()); hdChay = [];
  document.querySelectorAll('.hd').forEach(e => e.remove());
}
function hdThem(cls, html, r) {
  const e = document.createElement('div');
  e.className = 'hd ' + cls; e.innerHTML = html; e.setAttribute('aria-hidden', 'true');
  e.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`;
  $('dlg').append(e); return e;
}
// Khung bay cong tu o "tu" ve dung cho dang dung
function hdKhung(tu, den, { xoay = 0, cong = 50, mo = false, an = false } = {}) {
  const [a, b] = hdTam(tu), [x, y] = hdTam(den), dx = a - x, dy = b - y, s = Math.max(.2, Math.min(3, tu.width / den.width)), nhoe = Math.min(2.4, Math.hypot(dx, dy) / 150).toFixed(1);
  // an: chua toi luot bay thi giau, khoi don bong thanh mot dong toi
  return [{ translate: `${dx}px ${dy}px`, rotate: `${xoay}deg`, scale: s, opacity: an ? 0 : 1, filter: 'blur(0px)', easing: 'cubic-bezier(.3,.6,.5,1)' },
    { offset: .6, translate: `${dx * .3}px ${dy * .3 - cong}px`, rotate: `${xoay * .25}deg`, scale: 1 + (s - 1) * .3 + .08, opacity: 1, filter: `blur(${nhoe}px)`, easing: 'cubic-bezier(.5,0,.8,.6)' }, { translate: '0px 0px', rotate: '0deg', scale: 1, opacity: mo ? 0 : 1, filter: 'blur(0px)' }];
}
// Phan tu that tu cho cu ve cho moi
function hdDen(el, tu, o = {}) {
  const den = hdO(el); tu = hdO(tu);
  if (hdTat() || !den || !tu) return;
  hdDien2(el, hdKhung(tu, den, o), { duration: o.ms || 320, delay: o.cho || 0 });
}
// Truot thang ve cho moi: gom bai tren tay
function hdTruot(el, tu, ms = 220) {
  const den = hdO(el);
  if (hdTat() || !den || !tu) return;
  const [a, b] = hdTam(tu), [x, y] = hdTam(den);
  if (Math.abs(a - x) + Math.abs(b - y) > 1) hdDien2(el, [{ translate: `${a - x}px ${b - y}px` }, { translate: '0px 0px' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
// Ban sao bay roi bien mat
function hdBay(html, tu, den, o = {}) {
  tu = hdO(tu); den = hdO(den);
  if (hdTat() || !tu || !den) return;
  const e = hdThem(o.cls || '', html, den), a = hdDien2(e, hdKhung(tu, den, o), { duration: o.ms || 380, delay: o.cho || 0 });
  a.addEventListener('finish', () => { e.remove(); o.xong?.(); });
}
// Lat bai: lung quay di, mat quay ra
function hdLat(el, cho = 0, ms = 260) {
  if (hdTat() || !el) return;
  const mat = el.querySelector('.pc'), lung = document.createElement('span');
  lung.className = 'hd-lung'; lung.innerHTML = cardSvg(null); el.append(lung);
  hdDien2(lung, [{ transform: 'perspective(500px) rotateY(0deg)' }, { transform: 'perspective(500px) rotateY(90deg)' }], { duration: ms / 2, delay: cho, fill: 'both', easing: 'ease-in' }).addEventListener('finish', () => lung.remove());
  hdDien2(mat, [{ transform: 'perspective(500px) rotateY(-90deg)' }, { transform: 'perspective(500px) rotateY(0deg) scale(1.1)', offset: .8 }, { transform: 'none' }], { duration: ms, delay: cho + ms / 2, easing: 'ease-out' });
}
const HD_VANG = ['#fff6b8', '#ffd23e', '#ff9d1f'], HD_NUOC = ['#fff', '#bfeaff', '#4fb8ff'], HD_LUA = ['#fff3c4', '#ff8a3a', '#e0203a'], HD_BUI = ['#ffe9b8', '#d8b070', '#a07838'];
// ----- Man hat dien anh: mot canvas, cong sang. Tia lua keo vet, bui vang lo lung, xu kim loai xoay, loe ong kinh. Cung dung cho man Xem thu -----
const hdAnh = {};
const hdTranh = (k, c, ve) => { if (!hdAnh[k]) { const e = document.createElement('canvas'); e.width = e.height = c; ve(e.getContext('2d'), c / 2); hdAnh[k] = e; } return hdAnh[k]; };
const hdDom = mau => hdTranh('d' + mau, 64, (c, r) => { const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, '#fff'); g.addColorStop(.16, mau); g.addColorStop(.4, mau + '55'); g.addColorStop(1, mau + '00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const hdDongXu = () => hdTranh('xu', 96, (c, r) => {
  const kim = (a, b) => { const g = c.createLinearGradient(a, a, b, b); [[0, '#fff4c2'], [.22, '#e8b13c'], [.45, '#8a5410'], [.6, '#ffe08a'], [.8, '#b87a1c'], [1, '#4a2806']].forEach(x => g.addColorStop(...x)); return g; };
  const tron = (k, f) => { c.fillStyle = f; c.beginPath(); c.arc(r, r, k, 0, 7); c.fill(); };
  tron(47, '#3a1e04'); tron(45, kim(8, 88)); tron(37, '#5a340a'); tron(35.5, kim(86, 12));
  c.font = '700 44px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff0b8'; c.fillText('Ω', r - 1, r + 1); c.fillStyle = '#5a340a'; c.fillText('Ω', r + 1.5, r + 3.5); c.fillStyle = '#d09a34'; c.fillText('Ω', r, r + 2);
});
function hdTaoMan(cha, lop = 'hd', giu = false) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 1.5);
  let hat = [], chay = false, truoc = 0;
  cv.className = lop + ' hd-man'; cv.setAttribute('aria-hidden', 'true'); cha.append(cv);
  const kich = () => { cv.width = innerWidth * d; cv.height = innerHeight * d; }; kich();
  const ve = t => {
    if (!cv.isConnected) { hat = []; chay = false; return; }
    const dt = Math.min(.04, Math.max(0, t - truoc) / 1000); truoc = t;
    if (Math.abs(cv.width - innerWidth * d) > 1) kich();
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
    hat = hat.filter(p => (p.t += dt) < p.life && p.y < innerHeight + 60);
    for (const p of hat) {
      if (p.t < 0) continue;
      const k = p.t / p.life;
      if (p.k === 'xu') {
        p.vy += 1250 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt;
        const q = Math.cos(p.a), g = Math.max(.1, Math.abs(q)), v = Math.min(1, Math.hypot(p.vx, p.vy) / 900), r = p.r;
        c.globalCompositeOperation = 'source-over'; c.save(); c.translate(p.x, p.y); c.rotate(p.n);
        if (v > .45) { c.globalAlpha = .22 * v; c.drawImage(hdDongXu(), -r * g - p.vx * .018, -r - p.vy * .018, r * 2 * g, r * 2); }
        c.globalAlpha = 1; c.fillStyle = '#5a340a'; c.beginPath(); c.ellipse(r * .16 * (1 - g), 0, r * g, r, 0, 0, 7); c.fill();
        c.drawImage(hdDongXu(), -r * g, -r, r * 2 * g, r * 2);
        if (g > .93) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (g - .93) * 9; c.drawImage(hdDom('#ffe6a0'), -r * 1.7, -r * 1.7, r * 3.4, r * 3.4); }
        c.restore(); continue;
      }
      c.globalCompositeOperation = 'lighter';
      if (p.k === 'loe') { // chop sang, vong song va vet loe ngang nhu ong kinh
        const m = 1 - k, r = p.r * (.25 + .9 * (1 - m * m * m));
        c.globalAlpha = m * m; c.drawImage(hdDom(p.mau), p.x - p.r * .8, p.y - p.r * .8, p.r * 1.6, p.r * 1.6);
        c.globalAlpha = m * m * .8; c.drawImage(hdDom(p.mau), p.x - p.r * 2.2, p.y - p.r * .05, p.r * 4.4, p.r * .1);
        c.globalAlpha = m * .7; c.strokeStyle = p.mau; c.lineWidth = 1 + 5 * m * m; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.stroke();
        continue;
      }
      if (p.k === 'bui') { // bui vang lo lung, nhap nhay
        p.x += (p.vx + Math.sin(p.a + p.t * 1.7) * 14) * dt; p.y += p.vy * dt; const r = p.r * 3;
        c.globalAlpha = Math.sin(k * Math.PI) * (.45 + .55 * Math.sin(p.a + p.t * p.s)) ** 2;
        c.drawImage(hdDom(p.mau), p.x - r, p.y - r, r * 2, r * 2); continue;
      }
      const ham = Math.exp(-3.1 * dt); p.vx *= ham; p.vy = p.vy * ham + 330 * dt; p.x += p.vx * dt; p.y += p.vy * dt; // tia lua
      c.globalAlpha = (1 - k) ** 1.4; c.lineCap = 'round'; c.strokeStyle = p.mau; c.lineWidth = p.r * (1 - k * .6);
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth *= .4; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .018, p.y - p.vy * .018); c.stroke();
    }
    if (hat.length || giu) requestAnimationFrame(ve); else { chay = false; cv.remove(); }
  };
  const them = p => { const m = window.DH?.giam?.()?.hat ?? 1; if (hat.length < 420 * m && (m === 1 || p.k === 'loe' || Math.random() < m)) hat.push(p); if (!chay) { chay = true; truoc = performance.now(); requestAnimationFrame(ve); } };
  return {
    con: () => cv.isConnected,
    no(x, y, { mau = HD_VANG, n = 14, luc = 80, vong = true, cho = 0, to = 8 } = {}) {
      if (vong) them({ k: 'loe', x, y, r: luc * 1.15, mau: mau[1], t: -cho / 1000, life: .55 });
      for (let i = 0; i < n * 1.6; i++) { const a = rand(0, 6.283), v = luc * rand(1, 4.6); them({ k: 'tia', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - luc * .5, r: to * rand(.16, .38), mau: mau[i % mau.length], t: -cho / 1000, life: rand(.35, .95) }); }
    },
    bui(n, keo = 2.6) { for (let i = 0; i < n; i++) them({ k: 'bui', x: rand(0, innerWidth), y: rand(-20, innerHeight * .95), vx: rand(-14, 14), vy: rand(8, 46), r: rand(.9, 3.4), a: rand(0, 6.3), s: rand(3, 9), mau: HD_VANG[i % 3], t: -rand(0, .7), life: rand(1.2, keo) }); },
    // phun: xu phun len tu mot diem; khong thi do tu tren xuong
    mua(n, phun) { for (let i = 0; i < n; i++) them({ k: 'xu', x: phun ? phun[0] + rand(-40, 40) : rand(0, innerWidth), y: phun ? phun[1] : rand(-260, -30), vx: phun ? rand(-430, 430) : rand(-50, 50), vy: phun ? rand(-980, -380) : rand(40, 320), r: rand(9, 21), a: rand(0, 6.3), s: rand(4, 11), n: rand(-.5, .5), t: -rand(0, phun ? .35 : 1.4), life: 5 }); },
  };
}
let hdManC = null;
const hdMan = () => hdManC?.con() ? hdManC : hdManC = hdTaoMan($('dlg'));
// Tia lua quanh mot diem; vong: them loe sang va vong song
function hdNo(o, opt = {}) { const r = hdO(o); if (!hdTat() && r) hdMan().no(...hdTam(r), opt); }
// Vet anh kim quet qua mot o
function hdKim(o, cho = 0) {
  const r = hdO(o); if (hdTat() || !r) return;
  hdSau(cho, () => { const e = hdThem('hd-kim', '<i></i>', r); hdDien2(e.firstChild, [{ translate: '-160% 0' }, { translate: '460% 0' }], { duration: 620, easing: 'ease-in-out', fill: 'both' }).addEventListener('finish', () => e.remove()); });
}
// Thang lon that: toi quanh man, tia sang xoay sau con so, rung nhe, xu do xuong. Chi goi khi nhan nhieu hon dat (celebrate)
function hdThangLon() {
  if (hdTat()) return;
  const e = hdThem('hd-toi', '<i class="hd-tia"></i>', { x: 0, y: 0, width: innerWidth, height: innerHeight }), x = innerWidth / 2, y = innerHeight * .4;
  hdDien2(e, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .78 }, { opacity: 0 }], { duration: 2400, fill: 'both' }).addEventListener('finish', () => e.remove());
  hdMan().no(x, y, { n: 60, luc: 230, to: 9 }); hdMan().no(x, y, { n: 30, luc: 170, cho: 420 }); hdMan().bui(70);
  hdRung($('body'), 6, 460, 60);
}
// fx.js: mua xu va chuc mung giu nguyen luc goi, chi thay hinh
window.rain = n => { if (!hdTat()) { const m = hdMan(); m.mua(n > 100 ? 60 : 16, [innerWidth / 2, innerHeight * .46]); if (n > 100) m.mua(70); m.bui(n > 100 ? 60 : 26); } };
{ const cu = celebrate; window.celebrate = (net, bet = 10) => { cu(net, bet); if (net > 0 && net >= bet * 8) hdThangLon(); }; }
// Cham luc #body dang khoa la cham de bo qua: neu man mo khoa ngay luc nhan xuong thi cu bam do khong duoc lot vao nut dat chip ben duoi
let hdKhoa = false;
document.addEventListener('pointerdown', e => { hdKhoa = $('body').inert || dangNan() && !e.target.closest?.('.batup,.xdbat'); }, true); // dang nan bat: cham ngoai bat cung la bo qua
document.addEventListener('click', e => { if (hdKhoa && e.detail && e.target.closest?.('#body')) { e.stopPropagation(); e.preventDefault(); } hdKhoa = false; }, true);
function hdRung(el, luc = 6, ms = 260, cho = 0) {
  if (typeof el === 'string') el = document.querySelector(el);
  if (hdTat() || !el?.animate) return;
  hdDien2(el, [0, 1, -.8, .6, -.4, .2, 0].map((k, i) => ({ translate: `${(k * luc * (i % 2 ? 1 : .6)).toFixed(1)}px ${(k * luc * .7).toFixed(1)}px` })), { duration: ms, delay: cho });
}
function hdNay(el, k = 1.25, cho = 0) {
  if (typeof el === 'string') el = document.querySelector(el);
  if (!hdTat() && el?.animate) hdDien2(el, [{ scale: 1, filter: 'brightness(1)' }, { scale: 1 + (k - 1) * .5, filter: 'brightness(1.7)', offset: .3 }, { scale: 1, filter: 'brightness(1)' }], { duration: 360, delay: cho });
}
// Chu bat len roi tan
function hdChu(text, o, cls = '') {
  const r = hdO(o);
  if (hdTat() || !r) return;
  const e = hdThem('hd-chu ' + cls, `<b>${text}</b>`, r);
  hdDien2(e, [{ scale: 2.3, opacity: 0, filter: 'blur(9px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', offset: .16 }, { scale: 1.05, opacity: 1, filter: 'blur(0px)', offset: .74 }, { scale: 1.14, opacity: 0, filter: 'blur(5px)' }], { duration: 1050 }).addEventListener('finish', () => e.remove());
}
const hdMauChip = n => n >= 500 ? 'tim' : n >= 100 ? 'luc' : n >= 50 ? 'xanh' : 'do';
const HD_VI = '#body>h2+p b';
// n dong chip bay tu cho nay sang cho kia, gia mot dong quyet dinh mau
function hdChip(tu, den, { n = 5, gia = stake, cho = 0, ms = 420, nay = true } = {}) {
  tu = hdO(tu); const o = typeof den === 'string' ? document.querySelector(den) : den; den = hdO(den);
  if (hdTat() || !tu || !den) return;
  const [a, b] = hdTam(tu), [x, y] = hdTam(den);
  for (let i = 0; i < n; i++) hdBay(`<img src="assets/generated/trong/lop/chip${hdMauChip(gia)}.webp" alt="">`, hdDiem(a + rand(-14, 14), b + rand(-10, 10), 34), hdDiem(x + rand(-6, 6), y, 24), { ms, cho: cho + i * 55, xoay: rand(-220, 220), cong: Math.min(rand(30, 90), Math.max(0, y + (b - y) * .3 - 18)) });
  hdSau(cho + ms, () => { window.sfx?.('chip'); if (nay && o.isConnected) hdNay(o); });
}
const hdChon = () => '.chips [aria-pressed=true]';
// Dien xong thi chuc mung va goi cuoi(). Cham man hinh de xem ngay
function hdDien(ms, kind, net, bet, cuoi) {
  onLeave ||= hdDon;
  reveal(ms, kind, net, bet);
  if (still()) return cuoi?.();
  if (kind.startsWith('hd-')) clearInterval(rvTick);
  hdSau(ms + 20, () => { hdXong = null; cuoi?.(); });
  // Tai Xiu Hai Nhip con nut bo qua cua games.js: neu nut do da mo khoa va chuc mung roi thi khong lam lai
  hdBoQua(() => { const con = $('body').inert; stopReveal(); hdDon(); if (con && net !== undefined) celebrate(net, bet); cuoi?.(); });
}
// ===== Canh thang rieng cua Keno (g/so.js), Xi Dach (games.js) va ba tro o duoi. Hinh dong: g/so.css, g/thabi.css, g/xidach.css =====
// Chi de nhin, chi dung khi thuc lai. Canh nam gon trong ban choi nen khong che nut. Lai nho: chay cung luc voi loi chuc mung;
// lai vua va lon: canh truoc, chuc mung sau, cham de bo qua
const CANH_MS = [0, 1700, 1400, 2100];
const canhTat = () => hdTat() || !!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
// 0 khong lai, 1 lai nho, 2 lai tu mot lan muc dat, 3 lai tu tam lan (cung moc voi "Thang lon")
const canhBac = (net, bet, moc = [1, 8]) => !(net > 0 && bet > 0) ? 0 : net >= bet * moc[1] ? 3 : net >= bet * moc[0] ? 2 : 1;
let canhCho = null, canhDang = null, canhGan = false;
function canhDon() {
  const c = canhDang; if (!c) return;
  canhDang = null; clearTimeout(c.hen); $('dlg').removeEventListener('click', c.cham);
  document.querySelectorAll('.canh').forEach(e => e.remove());
  if (c.bac > 1) $('body').inert = false;
}
// Goi ngay truoc reveal() hoac celebrate(): nho canh cho toi luc chuc mung cua dung van nay. ve(bac) gan cac phan tu lop "canh" vao ban choi
function canhDat(id, net, bet, ve, moc) {
  const bac = canhBac(net, bet, moc);
  canhDon(); canhCho = bac && !canhTat() ? { id, net, bet, bac, ve } : null;
  if (!canhCho || canhGan) return;
  canhGan = true; // boc luc dung lan dau nen nam ngoai cung: tieng thang cung doi het canh
  const mung = window.celebrate, dung = window.stopReveal;
  window.stopReveal = () => { canhDon(); dung(); };
  window.celebrate = (...a) => {
    const c = canhCho; canhCho = null;
    if (!c || c.net !== a[0] || c.bet !== a[1] || canhTat() || !$('dlg').open || !$('dlg').classList.contains('g-' + c.id)) return mung(...a);
    canhDien(c, () => mung(...a));
  };
}
// Viec phai doi het canh (chip bay ve vi)
const canhSau = fn => { if (canhDang?.bac > 1) canhDang.sau.push(fn); else fn(); };
function canhDien({ id, net, bet, bac, ve }, xong) {
  canhDon(); ve(bac);
  const c = canhDang = { bac, sau: [], hen: 0, cham: null };
  if (bac === 1) { c.hen = setTimeout(canhDon, CANH_MS[1]); return xong(); }
  // Tro dem so du luc chuc mung (games.js) thi giu so cu toi luc do
  const vi = TRO_DIEN.test('g-' + id) && document.querySelector(HD_VI), luc = performance.now();
  if (vi) { vi.textContent = fmt(w.chip - net - bet); vi.classList.add('giu'); }
  const ket = () => { if (canhDang !== c) return; canhDon(); vi && vi.classList.remove('giu'); xong(); c.sau.forEach(f => f()); };
  c.cham = e => { if (e.target.id !== 'close' && performance.now() - luc > 250) ket(); }; // 250 ms dau la chinh cu cham vua mo ket qua
  c.hen = setTimeout(ket, CANH_MS[bac]);
  $('body').inert = true; $('dlg').addEventListener('click', c.cham); window.sfx?.('gem', bac * 2);
}
// Net ve dung chung
const CANH_MAU = `<defs><linearGradient id="canhV" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6"/><stop offset=".42" stop-color="#ffd76a"/><stop offset=".56" stop-color="#b8701a"/><stop offset="1" stop-color="#ffe9a6"/></linearGradient>
  <radialGradient id="canhQ"><stop offset="0" stop-color="#fff3c8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc24b" stop-opacity=".45"/><stop offset="1" stop-color="#ff9d1f" stop-opacity="0"/></radialGradient><radialGradient id="canhT"><stop offset=".1" stop-color="#ffe9a6" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs>`;
const canhTron = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Chum tia sang xoay cham
const canhTia = (x, y, r, n = 14) => `<path class="canh-tia" style="transform-origin:${x}px ${y}px" d="${canhTron(n, i => { const a = i / n * 6.283, k = i % 2 ? .05 : .11, q = b => `${(x + r * Math.cos(b)).toFixed(1)} ${(y + r * Math.sin(b)).toFixed(1)}`; return `M${x} ${y}L${q(a - k)}L${q(a + k)}Z`; })}" fill="url(#canhT)"/>`;
// Sao bon canh nhap nhay, i: thu tu hien
const canhSao = (x, y, r, i = 0, mau = '#fff3c0') => `<path class="canh-sao" style="--i:${i}" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${mau}"/>`;
const canhChu = (t, x, y, co) => `<text class="canh-chu" x="${x}" y="${y}" font-size="${co}" text-anchor="middle" fill="url(#canhV)">${t}</text>`;
const canhVao = (cha, html, cho = 'beforeend') => { (typeof cha === 'string' ? document.querySelector(cha) : cha)?.insertAdjacentHTML(cho, html); };

const hdBoQua = fn => { hdXong = fn; hdLuc = performance.now(); };
$('dlg').addEventListener('click', e => {
  // Dang dien thi #body bi inert nen cham roi vao dlg; 250 ms dau la chinh cu cham vua bat dau
  if (hdXong && e.target.id !== 'close' && performance.now() - hdLuc > 250) { const f = hdXong; hdXong = null; f(); }
});

// ===== Tai Xiu Hai Nhip: mo vien dau, he so doi, duoc dat them roi mo hai vien con lai
const HN_RATE = .97, hnRate = () => window.tile?.('hainhip') ?? HN_RATE, hnDau = () => Math.floor(200 * hnRate() + 1e-6) / 100;
// Xac suat ra Tai khi da biet vien dau (hai vien con lai tong >= 11 - d)
const hnTai = d => { let n = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (a + b + d >= 11) n++; return n / 36; };
const hnMul = (d, tai) => Math.floor(100 * hnRate() / (tai ? hnTai(d) : 1 - hnTai(d))) / 100;
PLAY.hainhip = (msg = '') => {
  const g = w.live.hainhip, on = g && !g.done, m = tai => (on ? hnMul(g.d[0], tai) : hnDau()).toFixed(2);
  const name = tai => tai ? 'Tài' : 'Xỉu';
  $('body').innerHTML = `<h2>Tài Xỉu Hai Nhịp</h2>${balance()}<div class="table">${[0, 1, 2].map(i => g && g.d[i] ? dieCube(g.d[i], '#0ea573', '#fff') : '<span class="hid">?</span>').join('')}</div>
    <p class="msg">${msg || (on ? `Viên đầu ra ${g.d[0]}. Đặt thêm hoặc mở luôn` : 'Nhịp 1: chọn Tài hoặc Xỉu')}</p>${g ? `<p>${g.bets.map((b, i) => `Nhịp ${i + 1}: ${name(b.tai)} ${fmt(b.n)} x${b.m.toFixed(2)}`).join(' · ')}</p>` : ''}${chipsRow()}
    <div class="acts"><button class="go" id="tai">Tài x${m(true)}</button><button class="go alt" id="xiu">Xỉu x${m(false)}</button>${on ? '<button class="go" id="open2">Mở luôn</button>' : ''}</div>
    <p class="rule">Tổng 11-18 là Tài, 3-10 là Xỉu, tính cả bộ ba. Mở viên đầu xong hệ số đổi theo, bạn được đặt thêm một lần ở cửa bất kỳ.</p>`;
  onStake(() => PLAY.hainhip(msg));
  const finish = () => {
    if (vanHet('hainhip', g)) return;
    g.d.push(rnd(6) + 1, rnd(6) + 1);
    const sum = g.d[0] + g.d[1] + g.d[2], tai = sum >= 11;
    const bet = g.bets.reduce((s, b) => s + b.n, 0), back = g.bets.reduce((s, b) => s + (b.tai === tai ? Math.floor(b.n * b.m + 1e-6) : 0), 0);
    g.done = true; settle('hainhip', bet, back); hnMoBai(back, bet);
  };
  const pick = tai => {
    if (on ? vanHet('hainhip', g) : vanDang('hainhip')) return;
    const tu = hdO(hdChon());
    const mul = on ? hnMul(g.d[0], tai) : hnDau();
    if (!pay(stake, 'hainhip')) return PLAY.hainhip(need);
    if (on) { g.bets.push({ tai, n: stake, m: mul }); finish(); return hdChip(tu, $(tai ? 'tai' : 'xiu'), { n: 3, ms: 300 }); }
    w.live.hainhip = { d: [rnd(6) + 1], bets: [{ tai, n: stake, m: mul }], ...window.tileMoi?.('hainhip') }; save(); hnNhip1(tu, tai);
  };
  $('tai').onclick = () => pick(true); $('xiu').onclick = () => pick(false);
  if (on) $('open2').onclick = finish;
};

// Cac ham dien cua Hai Nhip: dung chung voi van do may chu giu (g/choi.js). tu: cho chip bay di
// Xuc xac cham ban: bui va ban rung
function hnDap(i, cho) { if (!hdTat()) hdSau(cho, () => { const x = hdO(`.g-hainhip .cube:nth-child(${i})`); if (x) hdNo(hdDiem(x.x + x.width / 2, x.y + x.height), { mau: HD_BUI, n: 9, luc: 46, to: 7, vong: false }); hdRung('.g-hainhip .table', 5, 200); }); }
function hnNhip1(tu, tai) {
  PLAY.hainhip(); hdDien(1200, 'roll', undefined, undefined, () => hdNay('.g-hainhip .cube', 1.18));
  hdChip(tu, $(tai ? 'tai' : 'xiu'), { n: 3, ms: 300 }); hnDap(1, 900);
}
function hnMoBai(back, bet) {
  const g = w.live.hainhip, sum = g.d[0] + g.d[1] + g.d[2], tai = sum >= 11;
  PLAY.hainhip(`${sum} điểm, ${tai ? 'Tài' : 'Xỉu'}. ${outcome(back - bet)}`);
  hdDien(1650, 'roll two', back - bet, bet, () => {
    hdChu(sum, '.g-hainhip .table', 'to');
    const cua = $(tai ? 'tai' : 'xiu'); hdNay(cua, 1.15);
    if (back > bet) { hdNo(cua, { n: 18 }); hdChip(cua, HD_VI, { n: 7 }); }
  });
  hnDap(2, 1392); hnDap(3, 1434);
}

// ===== Xoc Dia: bon dong hai mat, dat nhieu cua. ok nhan so mat do
const XD = {
  chan: ['Chẵn', 1.9, n => n % 2 === 0], le: ['Lẻ', 1.9, n => n % 2 === 1],
  do3: ['3 đỏ 1 trắng', 3.8, n => n === 3], trang3: ['3 trắng 1 đỏ', 3.8, n => n === 1],
  do4: ['4 đỏ', 15, n => n === 4], trang4: ['4 trắng', 15, n => n === 0],
};
// Bat son mai den do, hoa van vang
const XD_BAT = `<defs><radialGradient id="xdSon" cx=".36" cy=".2" r=".95"><stop offset="0" stop-color="#d8344a"/><stop offset=".3" stop-color="#7a0a1c"/><stop offset=".72" stop-color="#2a0309"/><stop offset="1" stop-color="#0c0103"/></radialGradient><linearGradient id="xdKim" x1="0" x2="1"><stop offset="0" stop-color="#6a3f0c"/><stop offset=".25" stop-color="#ffe9a6"/><stop offset=".5" stop-color="#b97c1e"/><stop offset=".72" stop-color="#fff3c8"/><stop offset="1" stop-color="#5a340a"/></linearGradient></defs>
  <path d="M5 90Q8 14 80 14t75 76q-75 24-150 0Z" fill="url(#xdSon)"/><path d="M5 90q75 24 150 0l-1-9q-74 23-148 0Z" fill="url(#xdKim)"/><path d="M62 16q3-13 18-13t18 13q-18 7-36 0Z" fill="url(#xdKim)"/>
  <g fill="none" stroke="url(#xdKim)" stroke-width="1.6"><path d="M12 70q68 21 136 0M24 46q56 16 112 0"/><path d="${[34, 57, 80, 103, 126].map(x => `M${x} ${66 + (1 - Math.abs(x - 80) / 46) * 4}q-9-9 0-17 9 8 0 17m-6-8h12`).join('')}"/></g><path d="M24 62Q32 30 58 24" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" fill="none"/>`;
let xdBets = {};
PLAY.xocdia = (res = [1, 0, 1, 0], msg = 'Chạm vào cửa để đặt', xong = null) => {
  onLeave ||= hdDon;
  const total = Object.values(xdBets).reduce((a, b) => a + b, 0);
  $('body').innerHTML = `<h2>Xóc Đĩa</h2>${balance()}<div class="table"><span class="plate">${res.map(r => `<i class="${r ? 'red' : ''}" role="img" aria-label="${r ? 'Đỏ' : 'Trắng'}"></i>`).join('')}<svg class="bowl" viewBox="0 0 160 110" aria-hidden="true">${XD_BAT}</svg></span></div><p class="msg">${msg}</p>
    <div class="bc two">${Object.entries(XD).map(([k, [n, m]]) => `<button data-xd="${k}" class="${xong?.ve.includes(k) ? 'xd-trung' : ''}">${n} x${m}<small>${(xong?.cuoc || xdBets)[k] ? fmt((xong?.cuoc || xdBets)[k]) : ''}</small></button>`).join('')}</div>${chipsRow()}
    <div class="acts"><button class="go" id="shake" ${total ? '' : 'disabled'}>Xóc (${fmt(total)})</button><button class="go alt" id="clear" ${total ? '' : 'disabled'}>Xóa đặt</button></div><p class="rule">Bốn đồng, mỗi đồng ra đỏ hoặc trắng. Chẵn hay Lẻ tính theo số mặt đỏ, 0 đỏ là Chẵn.</p>`;
  onStake(() => PLAY.xocdia(res, msg));
  document.querySelectorAll('[data-xd]').forEach(b => b.onclick = () => {
    if (total + stake > w.chip) return PLAY.xocdia(res, need);
    xdBets[b.dataset.xd] = (xdBets[b.dataset.xd] || 0) + stake; const tu = hdO(hdChon()), k = b.dataset.xd; PLAY.xocdia(res, 'Đặt thêm hoặc bấm Xóc');
    hdChip(tu, `[data-xd="${k}"] small`, { n: 1, ms: 260 });
  });
  $('clear').onclick = () => { xdBets = {}; PLAY.xocdia(res); };
  $('shake').onclick = () => {
    const total = Object.values(xdBets).reduce((a, b) => a + b, 0); // cong lai luc bam: ham cu khong duoc tru theo so cu
    if (!total) return;
    if (!pay(total)) return PLAY.xocdia(res, need);
    const r = [1, 2, 3, 4].map(() => rnd(2)), n = r.reduce((a, b) => a + b, 0);
    const back = Object.entries(xdBets).reduce((s, [k, v]) => s + (XD[k][2](n) ? tron(v * XD[k][1]) : 0), 0);
    const cuoc = xdBets;
    xdBets = {}; settle('xocdia', total, back);
    xdDien(r, cuoc, total, back);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js)
function xdDien(r, cuoc, total, back) {
  const n = r.reduce((a, b) => a + b, 0), ve = Object.keys(XD).filter(k => XD[k][2](n));
  PLAY.xocdia(r, `${n} đỏ ${4 - n} trắng, ${n % 2 ? 'Lẻ' : 'Chẵn'}. ${outcome(back - total)}`, { cuoc, ve });
  (window.xdNan || hdDien)(1700, 'shake', back - total, total, () => { // xdNan: nan bat (g/xocdia.js)
    // Dong xu nhay len, cua thua ve nha cai, cua trung ve vi
    document.querySelectorAll('.plate i').forEach((e, i) => { if (!hdTat()) hdDien2(e, [{ translate: '0px 0px' }, { translate: '0px -26px', scale: 1.2, offset: .4 }, { translate: '0px 0px' }], { duration: 340, delay: i * 70 }); });
    for (const k in cuoc) { const o = document.querySelector(`[data-xd="${k}"]`); if (ve.includes(k)) { if (back > total) hdNo(o, { n: 12 }); hdChip(o, HD_VI, { n: 5 }); } else hdChip(o, '.plate', { n: 2, nay: false }); }
    document.querySelectorAll('[data-xd] small').forEach(e => { e.textContent = ''; });
  });
}

// ===== Loat van tu dong (Tha Bi, Mini Poker), cung cach voi Tu quay o g/slot.js =====
// Chi bam ho nut dat cua tro: moi van di dung duong tru, tra cua van bam tay (o trinh duyet, hay may chu qua g/choi.js), van truoc dien xong moi bam van sau.
// pha: 'gui' da bam, chua biet ket qua; 'dien' da chot, dang dien; 'cho' giua hai van. Bi tu choi thi tro ve lai kem cau bao ma khong dien: loat dung.
// Khong luu o dau: roi tro hay dung roi thi chi chay lai khi nguoi choi bam Bat dau
const LOAT_VAN = [10, 25, 50], LOAT_LO = [0, 10, 30, 100]; // LOAT_LO: so lan muc dat, 0 la khong gioi han
const loatChon = { n: 10, lo: 0, lon: false };
let loat = null, loatEl = null;
const loatNut = (id, chu, tat) => `<button class="go alt" id="${id}" ${tat ? 'disabled' : ''}>${chu}</button><div class="tq" id="loatBang" popover="manual" role="group" aria-label="${chu}" hidden></div>`;
// Vi sao khong duoc bam van ke; '' la duoc
const loatChan = l => document.hidden ? 'trang đang ẩn' : window.chuaLuu?.() || window.choiMayChu?.co?.() && window.navigator?.onLine === false ? 'mất kết nối máy chủ'
  : stake !== l.muc ? 'mức đặt vừa đổi' : w.chip < l.muc ? 'không đủ chip' : l.lo && l.muc - l.lai > l.lo * l.muc ? 'chạm mức lỗ đã chọn' : '';
// Goi sau khi gan nut cho tro (id: nut dat, tu: nut tu dong): bang chon, roi khoa nut neu loat dang chay
function loatGan(tro, id, tu, donVi) {
  const b = $(tu), el = $('loatBang');
  if (!b || !el) return;
  const nut = (k, v, chu, on) => `<button type="button" data-loat="${k}" data-v="${v}" aria-pressed="${on}">${chu}</button>`;
  const ve = () => {
    el.innerHTML = `<p>${donVi}</p><div>${LOAT_VAN.map(n => nut('n', n, n, loatChon.n === n)).join('')}</div>
      <p>Lỗ tối đa (chip)</p><div>${LOAT_LO.map(n => nut('lo', n, n ? fmt(n * stake) : 'Không giới hạn', loatChon.lo === n)).join('')}</div>
      <div>${nut('lon', '', 'Dừng khi thắng lớn (từ 8 lần mức đặt)', loatChon.lon)}</div>
      <div>${nut('dong', '', 'Đóng', false)}<button type="button" class="tq-go" data-loat="go">Bắt đầu</button></div>`;
  };
  const dong = () => { el.hidden = true; el.hidePopover?.(); };
  b.onclick = () => { if (!el.hidden) return dong(); ve(); el.hidden = false; el.showPopover?.(); };
  el.onclick = e => {
    const x = e.target.closest('[data-loat]'), k = x?.dataset.loat;
    if (!k) return;
    if (k === 'go' || k === 'dong') { dong(); if (k === 'go') loatBatDau(tro, id); return; }
    loatChon[k] = k === 'lon' ? !loatChon.lon : +x.dataset.v; ve();
  };
  if (loat?.tro === tro) loatKhoa();
}
function loatBatDau(tro, nut) {
  if (loat || $('body').inert || !$('dlg').open) return;
  if (w.chip < stake) { document.querySelector('#body .msg').innerHTML = need; return; }
  loat = { tro, nut, n: loatChon.n, con: loatChon.n, lo: loatChon.lo, lon: loatChon.lon, muc: stake, lai: 0, net: 0, pha: 'cho', dung: '', hen: 0 };
  loatKhoa(); loatThanh(); loatEl?.querySelector('button').focus?.({ preventScroll: true });
  loatGui();
}
// Dang chay loat thi moi nut trong ban deu khoa; aria-busy: nut Xem thu, nhac gio (DEV) biet la dang choi
function loatKhoa() {
  document.querySelectorAll('#body button:not(:disabled)').forEach(b => { b.disabled = true; b.dataset.loatKhoa = ''; });
  document.querySelector('#body .acts')?.setAttribute('aria-busy', 'true');
}
function loatMo() {
  document.querySelectorAll('[data-loat-khoa]').forEach(b => { b.disabled = false; delete b.dataset.loatKhoa; });
  document.querySelector('#body .acts')?.removeAttribute('aria-busy');
}
// Thanh Dung nam ngoai #body: luc dien #body bi khoa (inert) va ve lai, nut Dung van phai bam duoc
function loatThanh() {
  if (!loatEl) {
    loatEl = document.createElement('div'); loatEl.id = 'loat'; loatEl.setAttribute('role', 'group');
    loatEl.innerHTML = '<p><span id="loatCon"></span><span>Loạt này: <b id="loatLai"></b></span></p><button type="button" class="go" id="loatDung">Dừng loạt</button>';
    for (const k of ['click', 'pointerdown', 'pointerup']) loatEl.addEventListener(k, e => e.stopPropagation()); // cham vao thanh khong tinh la cham de bo qua
    loatEl.querySelector('button').onclick = () => loatDung('bạn bấm Dừng');
    $('dlg').append(loatEl);
  }
  loatEl.hidden = !loat;
  if (!loat) return;
  $('loatCon').textContent = `Còn ${loat.con}/${loat.n} ván`;
  $('loatLai').textContent = (loat.lai > 0 ? '+' : '') + fmt(loat.lai); $('loatLai').className = loat.lai > 0 ? 'lai' : loat.lai < 0 ? 'lo' : '';
  $('loatDung').disabled = !!loat.dung;
}
async function loatGui() {
  const l = loat;
  if (!l) return;
  if (!$('dlg').open || !$('dlg').classList.contains('g-' + l.tro)) return loatBo();
  const ly = l.dung || loatChan(l);
  if (ly) return loatHet(ly);
  const con = l.con;
  l.pha = 'gui'; l.chip = w.chip;
  try { await $(l.nut).onclick(); } catch (e) { console.error(e); }
  if (loat === l && l.con === con) loatHet(l.dung || 'ván không đặt được');
}
// Ham dien cua tro goi luc van da chot (chip da tru va tra, ke ca no hu)
function loatNhan(tro) {
  if (loat?.tro !== tro || loat.pha !== 'gui') return;
  loat.pha = 'dien'; loat.con--; loat.net = w.chip - loat.chip; loatThanh();
}
// Dien xong. nghi: ms cho toi van sau
function loatXong(tro, nghi) {
  const l = loat;
  if (l?.tro !== tro || l.pha !== 'dien') return;
  l.pha = 'cho'; l.lai += l.net; loatThanh();
  const ly = l.dung || (!l.con ? 'đủ số ván' : l.lon && l.net >= l.muc * 8 ? 'thắng lớn' : loatChan(l));
  if (ly) return loatHet(ly);
  // Con canh thang (canhDien) thi doi het, neu khong ve van moi se cat mat canh va loi chuc mung
  const cho = () => { if (loat !== l) return; if (canhDang?.bac > 1) l.hen = setTimeout(cho, 200); else loatGui(); };
  l.hen = setTimeout(cho, nghi);
}
// Van dang gui hay dang dien thi de no xong roi moi dung, chip van dung
function loatDung(ly) { const l = loat; if (!l || l.dung) return; l.dung = ly; if (l.pha === 'cho') loatHet(ly); else loatThanh(); }
function loatBo() { if (loat) clearTimeout(loat.hen); loat = null; loatEl && (loatEl.hidden = true); }
function loatHet(ly) {
  const l = loat;
  loatBo(); loatMo();
  document.querySelector('#body .msg')?.insertAdjacentHTML('beforeend', ` <span class="loat-kq"><span>Đã dừng: ${ly}.</span> <span>Đã chơi ${l.n - l.con}/${l.n} ván.</span> <span>${outcome(l.lai)}.</span></span>`);
}
if (typeof leave === 'function') { const roi = leave; window.leave = () => { loatBo(); roi(); }; }
document.addEventListener('visibilitychange', () => { if (document.hidden) loatDung('trang đang ẩn'); });
window.addEventListener?.('offline', () => loatDung('mất mạng'));

// ===== Poker Nam La: chia nam la, tra theo bang
const PK = [['Sảnh rồng', 1000], ['Thùng phá sảnh', 400], ['Tứ quý', 150], ['Cù lũ', 45], ['Thùng', 25], ['Sảnh', 15], ['Ba lá', 9], ['Hai đôi', 6], ['Đôi J trở lên', 2]];
// Tra ve vi tri trong PK, -1 la khong co gi
function pkRank(h) {
  const r = h.map(c => c[0]).sort((a, b) => a - b), cnt = {};
  r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const c = Object.values(cnt).sort((a, b) => b - a), flush = h.every(x => x[1] === h[0][1]);
  const wheel = r.join() === '2,3,4,5,14', str = c.length === 5 && (r[4] - r[0] === 4 || wheel);
  if (str && flush) return r[0] === 10 ? 0 : 1;
  if (c[0] === 4) return 2;
  if (c[0] === 3) return c[1] === 2 ? 3 : 6;
  if (flush) return 4;
  if (str) return 5;
  if (c[0] === 2) return c[1] === 2 ? 7 : Object.keys(cnt).some(k => cnt[k] === 2 && +k >= 11) ? 8 : -1;
  return -1;
}
// La nao lam nen bo: doi, ba, tu quy chi nhac dung la do
const pkBo = (h, k) => h.map(c => k >= 0 && (![2, 6, 7, 8].includes(k) || h.filter(x => x[0] === c[0]).length > 1));
let pkNhanh = false; // Choi nhanh: chi rut ngan phan dien
const pkLs = []; // [muc trong PK, lai lo] cac van gan day, moi nhat o dau; .busy giau van dang dien (g/poker.css)
PLAY.poker = (h = null, msg = 'Chọn mức rồi chia bài', hit = -1) => {
  const bo = h && pkBo(h, hit);
  $('body').innerHTML = `<h2>Poker Năm Lá</h2>${balance()}<div class="table hand">${(h || Array(5).fill(null)).map((c, i) => `<span class="pk-la ${bo?.[i] ? 'len' : ''}">${cardSvg(c)}</span>`).join('')}</div><p class="msg">${msg}</p><div class="pk-ls" role="group" aria-label="Các ván gần đây">${pkLs.map(([k, net]) => `<i class="${net > 0 ? 'lai' : ''}"><span>${k < 0 ? 'Không có bộ' : PK[k][0]}</span> <b>${net > 0 ? '+' : ''}${fmt(net)}</b></i>`).join('')}</div>${chipsSanh('poker')}
    <div class="acts pk-nut"><button class="go alt" id="pkNhanh" aria-pressed="${pkNhanh}">Chơi nhanh</button><button class="go" id="deal">Chia bài</button>${loatNut('pkTu', 'Tự chia')}</div><div class="pays">${PK.map(([n, m], i) => `<span class="${i === hit ? 'got' : ''}">${n}<b>x${m}</b></span>`).join('')}</div>`;
  onStake(() => PLAY.poker(h, msg, hit));
  $('pkNhanh').onclick = () => { pkNhanh = !pkNhanh; $('pkNhanh').setAttribute('aria-pressed', pkNhanh); };
  $('deal').onclick = () => {
    if (!pay(stake)) return PLAY.poker(h, need);
    const c = deck().slice(0, 5), k = pkRank(c), back = k < 0 ? 0 : tron(stake * PK[k][1]);
    const bet = stake;
    settle('poker', stake, back);
    pkDien(h, c, bet, back);
  };
  loatGan('poker', 'deal', 'pkTu', 'Số ván');
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js). h: bai van truoc dang tren man
function pkDien(h, c, bet, back) {
  const k = pkRank(c);
  loatNhan('poker'); pkLs.unshift([k, back - bet]); pkLs.length = Math.min(pkLs.length, 10);
  PLAY.poker(c, `${k < 0 ? 'Không có bộ' : PK[k][0]}. ${outcome(back - bet)}`, k);
  hdDien(pkNhanh ? 600 : 1420, 'hd-pk', back - bet, bet, () => { if (back > bet) { document.querySelectorAll('.pk-la.len').forEach((e, i) => { hdNo(e, { n: 7, luc: 60, cho: i * 60, vong: false }); hdKim(e, i * 90); }); hdChip('.table.hand', HD_VI, { n: 8 }); window.pkMung?.(k, c); }
    loatXong('poker', k === 0 || k === 1 ? 3800 : (still() ? 900 : back >= bet * 9 ? 2600 : back > bet ? 1500 : 650) * (pkNhanh ? .4 : 1)); });
  // Cuon 5 cot roi dung lan luot (g/poker.js); ket qua da chot o tren
  window.pkCuon?.(h);
}

// ===== Ruong Vinh Biec: 3x3, nam duong, ngoc trai thay moi hinh
const RV_BAG = Object.entries(RV).flatMap(([k, v]) => Array(v[1]).fill(k));
const RV_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 4, 8], [6, 4, 2]];
// He so cua mot duong: ba hinh giong nhau, ngoc trai thay duoc hinh khac
const rvLine = l => { const s = l.filter(k => k !== 'trai'); return !s.length ? RV.trai[2] : s.every(k => k === s[0]) ? RV[s[0]][2] : 0; };
PLAY.ruong = (grid = ['song', 'oc', 'sanho', 'sao', 'trai', 'sao', 'sanho', 'oc', 'song'], msg = 'Chọn mức rồi quay', win = [], vui = false) => {
  canhDon();
  $('body').innerHTML = `<h2>Rương Vịnh Biếc</h2>${balance()}<div class="reel ${vui ? 'vui' : ''}">${grid.map((k, i) => `<span class="${win.includes(i) ? 'got' : ''}" style="--c:${i % 3}">${rvIcon(k)}<em>${[1, 3, 0, 2, 4].map(j => rvIcon(Object.keys(RV)[(j + i) % 5])).join('')}</em></span>`).join('')}</div><p class="msg">${msg}</p>${chipsRow()}
    <button class="go" id="act">Quay</button><div class="pays">${Object.values(RV).map(([n, , m]) => `<span>3 ${n}<b>x${m}</b></span>`).join('')}</div>
    <p class="rule">Năm đường: ba hàng ngang và hai đường chéo. Mức đặt chia đều cho năm đường. Ngọc trai thay được mọi hình.</p>`;
  onStake(() => PLAY.ruong(grid, msg, win, vui));
  $('act').onclick = () => {
    if (!pay(stake)) return PLAY.ruong(grid, need);
    const g = Array.from({ length: 9 }, () => RV_BAG[rnd(RV_BAG.length)]);
    const hit = RV_LINES.map(l => rvLine(l.map(i => g[i]))), back = tron(hit.reduce((a, b) => a + b, 0) * stake / 5);
    settle('ruong', stake, back);
    ruongDien(g, stake, back);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js)
function ruongDien(g, bet, back) {
    const hit = RV_LINES.map(l => rvLine(l.map(i => g[i])));
    PLAY.ruong(g, `${hit.filter(Boolean).length} đường trúng. ${outcome(back - bet)}`, RV_LINES.filter((l, i) => hit[i]).flat(), back > bet);
    hdChip(hdChon(), '.reel', { n: 3, ms: 280, nay: false });
    canhDat('ruong', back - bet, bet, bac => rvCanh(bac, hit));
    hdDien(1600, 'spin', back - bet, bet, () => {
      // Ve tung duong trung; chi ban hat khi nhan nhieu hon dat
      const duong = RV_LINES.filter((l, i) => hit[i]);
      if (duong.length) document.querySelector('.reel')?.insertAdjacentHTML('beforeend', `<svg class="rv-duong" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${duong.map((l, i) => `<path pathLength="1" style="--i:${i}" d="M${[l[0], l[2]].map(o => `${o % 3 * 100 + 50} ${Math.floor(o / 3) * 100 + 50}`).join('L')}"/>`).join('')}</svg>`);
      if (back > bet) canhSau(() => { [...new Set(duong.flat())].forEach((o, i) => { const q = `.reel span:nth-child(${o + 1})`; hdNo(q, { n: 8, luc: 56, cho: i * 70, vong: false }); hdKim(q, i * 70); }); hdChip('.reel', HD_VI, { n: 8 }); });
    });
    // Tung cot dung lai thi nay va khung rung
    if (!hdTat()) [0, 1, 2].forEach(c => hdSau(700 + c * 350, () => {
      hdRung('.reel', 4, 180);
      document.querySelectorAll(`.reel span:nth-child(3n+${c + 1})>svg`).forEach(e => hdDien2(e, [{ translate: '0 -38%' }, { translate: '0 12%', offset: .5 }, { translate: '0 -5%', offset: .75 }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' }));
    }));
}

// Canh thang: ngoc trai noi len tu duong trung; lai vua thi ruong bau troi len phun da quy; lai lon them man toi, tia sang va tong he so
const RV_DA = ['#ff5a78', '#4fc3ff', '#4be08a', '#ffd23e', '#c58bff'];
const rvBong = (x, y, r, i) => `<g class="rv-bong" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#rvNgoc)"/><circle cx="${x - r * .35}" cy="${y - r * .4}" r="${r * .22}" fill="#fff"/></g>`;
const rvDa = (x, y, r, i) => { const a = -1.571 + (i % 9 - 4) * .3, d = 78 + i * 37 % 60; return `<g class="rv-da" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d * 1.25).toFixed(0)}px;--i:${i}"><path d="M${x - r} ${y - r * .3}L${x - r * .5} ${y - r * .8}H${x + r * .5}L${x + r} ${y - r * .3}L${x} ${y + r}Z" fill="${RV_DA[i % 5]}" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/><path d="M${x - r * .5} ${y - r * .8}L${x - r * .35} ${y - r * .3}L${x} ${y + r}L${x + r * .35} ${y - r * .3}L${x + r * .5} ${y - r * .8}Z" fill="#fff" fill-opacity=".45"/></g>`; };
function rvCanh(bac, hit) {
  const o = [...new Set(RV_LINES.filter((l, i) => hit[i]).flat())], to = bac === 3, y = to ? 236 : 246, c = to ? 190 : 150;
  canhVao('.reel', `<svg class="canh rv-canh b${bac}" viewBox="0 0 300 300" aria-hidden="true">${CANH_MAU}<defs><radialGradient id="rvNgoc" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f3dff0"/><stop offset="1" stop-color="#8fb6d8"/></radialGradient></defs>
    ${bac > 1 ? `${to ? '<rect class="canh-man" x="-30" y="-30" width="360" height="360" fill="#03101e"/>' + canhTia(150, y - 46, 230, 18) : ''}<ellipse class="canh-hien" cx="150" cy="${y - 34}" rx="${c * .8}" ry="${c * .62}" fill="url(#canhQ)"/>
    <g class="rv-hom"><image href="assets/generated/ruong/lop/ruong.webp" x="${150 - c * .715}" y="${y - c * .86}" width="${c * 1.43}" height="${c * 1.43}"/></g>${canhTron(to ? 18 : 9, i => rvDa(150 + (i % 5 - 2) * 12, y - 28, to ? 10 : 8, i))}` : ''}
    ${canhTron(bac === 1 ? 9 : 6, i => { const k = o[i % o.length] ?? 4; return rvBong(k % 3 * 100 + 26 + i * 29 % 52, Math.floor(k / 3) * 100 + 70, 5 + i % 3 * 2.5, i); })}
    ${to ? canhChu('x' + +(hit.reduce((a, b) => a + b, 0) / 5).toFixed(1), 150, 76, 62) + canhSao(52, 92, 13, 3) + canhSao(250, 74, 16, 5) + canhSao(232, 150, 9, 7) : ''}</svg>`);
}

// ===== Tha Bi: tam hang chot, chin o, ba muc
const TB = {
  em: ['Êm', [5, 2, 1.1, .9, .6, .9, 1.1, 2, 5]],
  vua: ['Vừa', [13, 2.8, 1.3, .7, .3, .7, 1.3, 2.8, 13]],
  gat: ['Gắt', [29, 4, 1.4, .3, .1, .3, 1.4, 4, 29]],
};
let tbLv = 'em';
PLAY.thabi = (at = -1, msg = 'Chọn mức rồi thả bi', path = null) => {
  canhDon();
  const pay9 = TB[tbLv][1], x = (row, k) => 140 + (k - row / 2) * 30, y = row => 18 + row * 22;
  const pts = path && path.map((k, row) => [x(row, k), y(row) - 9]);
  $('body').innerHTML = `<h2>Thả Bi</h2>${path ? '<p>Chip: <b>...</b></p>' : balance()}<svg class="pegs" id="pegs" viewBox="0 0 280 226">${Array.from({ length: 8 }, (_, r) => Array.from({ length: r + 1 }, (_, k) => `<image href="assets/generated/trong/lop/tbchot.webp" x="${x(r, k) - 6}" y="${y(r) - 6}" width="12" height="12" class="peg" data-c="${r}-${k}"/>`).join('')).join('')}
    ${pay9.map((m, k) => `<g data-o="${k}" ${k === at && !path ? 'class="hit"' : ''}><rect x="${x(8, k) - 14}" y="198" width="28" height="22" rx="6" fill="${m >= 2 ? 'url(#gRuby)' : m >= 1 ? 'url(#gGold)' : 'url(#gSea)'}" stroke="#fff" stroke-opacity=".5"/><text x="${x(8, k)}" y="213" font-size="12" font-weight="800" text-anchor="middle" fill="${m >= 2 ? '#fff' : '#2a0a4a'}">${m}</text></g>`).join('')}
    <g id="tbBi" class="${path || at >= 0 ? '' : 'tb-cho'}" transform="translate(${(pts ? [140, 0] : at >= 0 ? [x(8, at), 185] : [140, 9]).join(' ')})"><g><circle r="17" fill="url(#gFire)"/><image href="assets/generated/trong/lop/tbbi.webp" x="-11" y="-11" width="22" height="22"/></g></g></svg>
    <p class="msg">${msg}</p><div class="lv">${Object.entries(TB).map(([k, [n]]) => `<button data-lv="${k}" aria-pressed="${k === tbLv}" ${path ? 'disabled' : ''}>${n}</button>`).join('')}</div>${chipsRow()}
    <div class="acts tb-nut"><button class="go" id="act" ${path ? 'disabled' : ''}>Thả bi</button>${loatNut('tbTu', 'Tự thả', path)}</div><p class="rule">Bi chạm chốt thì rẽ trái hoặc phải, cơ hội như nhau. Rơi ô nào nhận mức đặt nhân số trên ô. Mức Gắt có ô lớn hơn nhưng dễ thua hơn.</p>`;
  if (path) { document.querySelectorAll('[data-stake]').forEach(b => b.disabled = true); if (loat) loatKhoa(); return; }
  onStake(() => PLAY.thabi(at, msg));
  document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { tbLv = b.dataset.lv; PLAY.thabi(); });
  $('act').onclick = () => {
    if (!pay(stake)) return PLAY.thabi(at, need);
    const p = [0]; for (let i = 0; i < 8; i++) p.push(p[i] + rnd(2));
    const bet = stake, back = tron(bet * pay9[p[8]]);
    // Chot chip ngay, dong cua so giua chung khong mat ket qua
    settle('thabi', bet, back);
    tbDien(p, bet, back);
  };
  loatGan('thabi', 'act', 'tbTu', 'Số bi');
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js)
function tbDien(p, bet, back) {
  const pay9 = TB[tbLv][1];
  loatNhan('thabi');
  PLAY.thabi(p[8], 'Bi đang rơi...', p);
  const net = back - bet, xong = () => {
    onLeave?.(); onLeave = null;
    canhDat('thabi', net, bet, bac => window.tbCanh?.(bac, p, pay9[p[8]]));
    PLAY.thabi(p[8], `Ô x${pay9[p[8]]}. ${outcome(net)}`); celebrate(net, bet);
    const o = document.querySelector(`[data-o="${p[8]}"]`);
    hdRung('#pegs', 3, 160);
    if (net > 0) canhSau(() => { hdNo(o, { n: 20 }); hdChip(o, HD_VI, { n: 7 }); });
    loatXong('thabi', still() ? 900 : net >= bet * 8 ? 2600 : net > 0 ? 1300 : 550);
  };
  if (still()) return xong();
  tbRoi(p.map((k, row) => [140 + (k - row / 2) * 30, 9 + row * 22]), p, xong);
}
// Bi nay qua tung chot, moi chot cham vao thi loe sang. Nhip deu nhau o moi chot
const TB_NHIP = 165;
function tbRoi(pts, p, xong) {
  const bi = $('tbBi'), t0 = performance.now(), hen = setTimeout(xong, TB_NHIP * 8 + 330);
  let raf = 0, cham = -1;
  onLeave = () => { cancelAnimationFrame(raf); clearTimeout(hen); hdDon(); };
  hdBoQua(xong);
  const ve = () => {
    const t = (performance.now() - t0 - 150) / TB_NHIP, i = Math.min(7, Math.floor(t));
    if (t < 0) bi.setAttribute('transform', `translate(140 ${9 * (1 + t)})`);
    else {
      if (i > cham) {
        cham = i; window.sfx?.('peg', i / 8);
        const c = document.querySelector(`[data-c="${i}-${p[i]}"]`);
        c?.classList.add('cham');
        if (c && i % 2 === 0) hdNo(c, { n: 5, luc: 24, to: 4, vong: false });
      }
      const u = Math.min(1, t - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      bi.setAttribute('transform', `translate(${(x0 + (x1 - x0) * u).toFixed(1)} ${(y0 + (y1 - y0) * u - 34 * u * (1 - u)).toFixed(1)}) rotate(${((x1 - x0) * (i + u) * 9).toFixed(0)})`);
      const o = hdO(bi); if (o && Math.random() < .6) hdMan().no(...hdTam(o), { n: 1, luc: 16, to: 6, vong: false });
      if (t >= 8) return;
    }
    raf = requestAnimationFrame(ve);
  };
  raf = requestAnimationFrame(ve);
}

// ===== Thuyen Vuot Song: moi con song co xac suat qua p, dung luc nao cung duoc
const TV = { em: ['Biển êm', .95], vua: ['Gợn sóng', .88], dong: ['Biển động', .75], bao: ['Giông bão', .6] };
const TV_MAX = 10;
const tvMul = (lv, n) => n ? Math.floor(100 * (window.tile?.('thuyen') ?? .96) / TV[lv][1] ** n) / 100 : 1;
let tvLv = 'vua';
PLAY.thuyen = (msg = '', dien = '') => {
  canhDon();
  onLeave ||= hdDon;
  const g = w.live.thuyen, on = g && !g.done, lv = on ? g.lv : tvLv, n = g && (on || g.lv === tvLv) ? g.n : 0, sunk = g && !on && g.sunk && g.lv === tvLv;
  const pot = on ? Math.floor(g.bet * tvMul(lv, n) + 1e-6) : 0, from = Math.max(0, Math.min(n - 1, TV_MAX - 4));
  const col = i => 28 + (i - from) * 56, cuon = dien === 'qua' && n > 1 && n <= TV_MAX - 3;
  $('body').innerHTML = `<h2>Thuyền Vượt Sóng</h2>${balance()}<svg class="sea tv-${lv} ${cuon ? 'tv-cuon' : ''}" viewBox="0 0 280 130" role="img" aria-label="Đã qua ${n} con sóng"><defs><linearGradient id="tvQua" x2="0" y2="1"><stop offset="0" stop-color="#2f8f9c"/><stop offset=".35" stop-color="#0f4a66"/><stop offset="1" stop-color="#051a30"/></linearGradient><linearGradient id="tvToi" x2="0" y2="1"><stop offset="0" stop-color="#24486e"/><stop offset=".4" stop-color="#0e2444"/><stop offset="1" stop-color="#050f22"/></linearGradient></defs><rect width="280" height="130" fill="${{ em: '#0e2a4a', vua: '#1b1a44', dong: '#160f30', bao: '#0a0818' }[lv]}"/><circle cx="238" cy="28" r="46" fill="url(#gHalo)"/><image href="assets/generated/trong/lop/tvtrang.webp" x="218" y="8" width="40" height="40"/><path class="back" d="M-60 88${'q14-16 28 0t28 0'.repeat(7)}V130H-60Z" fill="#123f63" opacity=".8"/>${['dong', 'bao'].includes(lv) ? `<path class="tv-mua" d="${Array.from({ length: 26 }, (_, i) => `M${i * 47 % 330} ${i * 67 % 130 - 130}l-7 20M${i * 47 % 330} ${i * 67 % 130}l-7 20`).join('')}" stroke="#cfe6ff" stroke-opacity=".45" stroke-width="1.6"/>` : ''}${lv === 'bao' ? '<rect class="tv-chop" width="280" height="130" fill="#e8f0ff"/>' : ''}
    <g class="tv-song">${(cuon ? [-1, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4]).map(k => from + k).filter(i => i <= TV_MAX).map(i => `<path class="${i === n ? 'tv-dang' : ''}" d="M${col(i) - 28} 92q14-14 28 0t28 0V130H${col(i) - 28}Z" fill="url(#${i <= n ? 'tvQua' : 'tvToi'})" stroke="${i <= n ? '#f0c869' : '#7fa8c8'}" stroke-opacity=".6"/><text x="${col(i)}" y="118" font-size="13" font-weight="800" text-anchor="middle" fill="${i === n ? '#ffc24b' : '#cfeaea'}">${i ? 'x' + tvMul(lv, i).toFixed(2) : 'Bến'}</text>`).join('')}</g>
    <g transform="translate(${col(n)} ${sunk ? 92 : 78}) rotate(${sunk ? 70 : 0})"><g class="boat"><image href="assets/generated/trong/lop/ththuyen.webp" x="-33" y="-42" width="70" height="70"/></g></g><path class="tv-truoc" d="M-60 122${'q14-9 28 0t28 0'.repeat(7)}V140H-60Z" fill="#051a30" opacity=".85"/></svg>
    <p class="msg">${msg || (on ? (n ? `Đã qua ${n} sóng, đang giữ ${fmt(pot)} chip` : 'Thuyền đã rời bến, vượt con sóng đầu') : 'Chọn biển, chọn mức rồi ra khơi')}</p>
    ${on ? `<div class="acts"><button class="go" id="next">Vượt sóng</button><button class="go alt" id="take" ${n ? '' : 'disabled'}>Cập bến, lấy ${fmt(pot)}</button></div>` : `<div class="lv">${Object.entries(TV).map(([k, [t]]) => `<button data-lv="${k}" aria-pressed="${k === tvLv}">${t}</button>`).join('')}</div>${chipsRow()}<button class="go" id="sail">Ra khơi</button>`}
    <p class="rule">Mỗi con sóng ở ${TV[lv][0].toLowerCase()} có ${Math.round(TV[lv][1] * 100)}% qua được. Lật thuyền thì mất mức đặt. Qua đủ ${TV_MAX} sóng tự cập bến.</p>`;
/*{DEV*/  // Muc tra giam (khuyen mai): vai song dau he so chua qua 1, cap ben la khong lai. Noi ro truoc khi ra khoi va truoc khi bam, khong kep he so len
  const he = on && n ? tvMul(lv, n) : 2, tin = $('body').querySelector('.msg'); let lai = 1; while (lai < TV_MAX && tvMul(lv, lai) <= 1) lai++;
  if (he <= 1) tin.textContent += `${/[.!?]$/.test(tin.textContent) ? '' : '.'} Cập bến lúc này nhận ${he < 1 ? 'ít hơn' : 'đúng bằng'} tiền đặt.`;
  if (lai > 1) $('body').querySelector('.rule').textContent += ` Cập bến trước sóng ${lai} thì không lãi.`;
/*LIVE:}*/  onStake(() => PLAY.thuyen(msg));
  document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { tvLv = b.dataset.lv; PLAY.thuyen(); });
  const take = () => {
    if (vanHet('thuyen', g) || !g.n) return;
    const back = Math.floor(g.bet * tvMul(g.lv, g.n) + 1e-6);
    g.done = true; settle('thuyen', g.bet, back); tvDien('ben', back);
  };
  if (on) {
    $('next').onclick = () => {
      if (vanHet('thuyen', g)) return;
      if (rnd(100) < Math.round(TV[g.lv][1] * 100)) { g.n++; save(); if (g.n === TV_MAX) return take(); return tvDien('qua'); }
      g.done = g.sunk = true; settle('thuyen', g.bet, 0); tvDien('lat');
    };
    $('take').onclick = take;
  } else $('sail').onclick = () => {
    if (vanDang('thuyen')) return;
    if (!pay(stake)) return PLAY.thuyen(need);
    const tu = hdO(hdChon());
    w.live.thuyen = { bet: stake, lv: tvLv, n: 0, ...window.tileMoi?.('thuyen') }; save(); tvDien('mo', 0, tu);
  };
};
// Dien mot buoc da chot (van o w.live.thuyen): dung chung voi van do may chu giu (g/choi.js). tu: cho chip bay di
function tvDien(kq, back, tu) {
  const g = w.live.thuyen;
  if (kq === 'ben') {
    canhDat('thuyen', back - g.bet, g.bet, tvCanh);
    tvLv = g.lv; PLAY.thuyen(`Cập bến sau ${g.n} sóng. ${outcome(back - g.bet)}`); celebrate(back - g.bet, g.bet);
    if (back > g.bet) canhSau(() => { hdNo('.boat', { n: 20, luc: 110 }); hdChip('.boat', HD_VI, { n: 9 }); });
  } else if (kq === 'qua') { PLAY.thuyen('', 'qua'); hdDien(600, 'sail', undefined, undefined, () => hdNay(document.querySelector('#take'), 1.1)); tvToe(430); }
  else if (kq === 'lat') { tvLv = g.lv; PLAY.thuyen(`Sóng đánh lật thuyền. ${outcome(-g.bet)}`); hdDien(900, 'sink', -g.bet, g.bet); tvToe(330, 26, 120); hdRung('.sea', 9, 420, 260); }
  else {
    PLAY.thuyen();
    window.sfx?.('wave', .6); hdChip(tu, '.boat', { n: 4, nay: false }); hdDen(document.querySelector('.boat'), hdDiem(hdTam(hdO('.boat'))[0] - 60, hdTam(hdO('.boat'))[1], hdO('.boat').width), { ms: 520, xoay: -10, cong: 8 }); tvToe(420, 10, 50);
  }
}
// Nuoc ban tung quanh mui thuyen
function tvToe(cho, n = 16, luc = 74) { if (!hdTat()) hdSau(cho, () => { const b = hdO('.boat'); if (b) hdNo(hdDiem(b.x + b.width / 2, b.y + b.height * .85), { mau: HD_NUOC, n, luc, vong: false }); }); }
// Canh thang: den troi bay len khoi ben; lai vua thi mat troi moc sau thuyen, hai au bay; lai lon thi rang dong ca bien va phao hoa
const tvDen = (x, y, k, i) => `<g class="tv-den" style="--i:${i};--x:${i % 2 ? 9 : -8}px"><circle cx="${x}" cy="${y}" r="${17 * k}" fill="url(#canhQ)"/><path d="M${x - 6 * k} ${y - 7 * k}Q${x} ${y - 13 * k} ${x + 6 * k} ${y - 7 * k}L${x + 4.5 * k} ${y + 6 * k}H${x - 4.5 * k}Z" fill="#ff9a3c" stroke="#ffe3a0" stroke-width=".7"/><path d="M${x - 2.4 * k} ${y - 9 * k}L${x - 1.8 * k} ${y + 6 * k}H${x + 1.8 * k}L${x + 2.4 * k} ${y - 9 * k}Z" fill="#fff0b0"/></g>`;
const tvPhao = (x, y, r, mau, i) => `<g class="tv-phao" style="--i:${i}"><path d="${canhTron(16, j => { const a = j / 16 * 6.283, q = d => `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`; return `M${q(r * .35)}L${q(r * (j % 2 ? .78 : 1))}`; })}" stroke="${mau}" stroke-width="1.8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r * .16}" fill="#fff"/></g>`;
function tvCanh(bac) {
  const x = Math.max(60, Math.min(220, +/\((\S+)/.exec(document.querySelector('.sea .boat')?.parentNode.getAttribute('transform') || '')?.[1] || 140)), to = bac === 3, xa = x > 140 ? -1 : 1;
  canhVao('.sea .back', `<g class="canh tv-canh b${bac}" clip-path="url(#tvCat)">${CANH_MAU}<defs><clipPath id="tvCat"><rect width="280" height="130"/></clipPath><linearGradient id="tvRang" x2="0" y2="1"><stop offset="0" stop-color="${to ? '#4a2a86' : '#1f2a66'}"/><stop offset=".4" stop-color="${to ? '#e0507a' : '#9a4a86'}"/><stop offset=".72" stop-color="#ffb35a"/></linearGradient></defs>
    ${bac > 1 ? `<rect class="canh-man" width="280" height="130" fill="url(#tvRang)"/><g class="tv-moc">${canhTia(x, 74, to ? 210 : 130, to ? 20 : 14)}<circle cx="${x}" cy="74" r="${to ? 78 : 58}" fill="url(#canhQ)"/><circle cx="${x}" cy="74" r="${to ? 34 : 25}" fill="#fff0b8"/></g>
    <path class="tv-au" d="${[[70, 26], [92, 40], [112, 20]].map(([a, b]) => `M${x + xa * a - 7} ${b}q4-5 7 0q3-5 7 0`).join('')}" fill="none" stroke="#3a1440" stroke-width="1.7" stroke-linecap="round"/>` : ''}
    ${to ? tvPhao(x + xa * 62, 34, 26, '#fff0a0', 0) + tvPhao(x + xa * 122, 48, 22, '#ff9ad0', 2) + tvPhao(x + xa * 158, 24, 18, '#a8f0ff', 4) + tvPhao(x - xa * 34, 22, 18, '#a8ffc8', 5) : ''}
    ${canhTron([0, 5, 5, 8][bac], i => tvDen(24 + (i * 97 + 20) % 236, 84 + i % 3 * 8, .8 + i % 3 * .25, i))}</g>`, 'beforebegin');
  // Anh vang lap lanh tren mat nuoc
  if (bac > 1) canhVao('.sea', `<g class="canh tv-loang" style="--i:0"><path d="${canhTron(to ? 16 : 9, i => `M${(x + (i * 61 % 150 - 75) * (to ? 1.3 : .8)).toFixed(0)} ${96 + i % 3 * 3.5}h${5 + i % 4 * 3}`)}" stroke="#ffe9a6" stroke-width="1.6" stroke-linecap="round"/></g>`);
}
