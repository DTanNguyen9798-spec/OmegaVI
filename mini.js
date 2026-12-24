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
  const them = p => { if (hat.length < 420) hat.push(p); if (!chay) { chay = true; truoc = performance.now(); requestAnimationFrame(ve); } };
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
document.addEventListener('pointerdown', () => { hdKhoa = $('body').inert; }, true);
document.addEventListener('click', e => { if (hdKhoa && e.target.closest?.('#body')) { e.stopPropagation(); e.preventDefault(); } hdKhoa = false; }, true);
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
    g.d.push(rnd(6) + 1, rnd(6) + 1);
    const sum = g.d[0] + g.d[1] + g.d[2], tai = sum >= 11;
    const bet = g.bets.reduce((s, b) => s + b.n, 0), back = g.bets.reduce((s, b) => s + (b.tai === tai ? Math.floor(b.n * b.m + 1e-6) : 0), 0);
    g.done = true; settle('hainhip', bet, back); hnMoBai(back, bet);
  };
  const pick = tai => {
    const tu = hdO(hdChon());
    const mul = on ? hnMul(g.d[0], tai) : hnDau();
    if (!pay(stake)) return PLAY.hainhip(need);
    if (on) { g.bets.push({ tai, n: stake, m: mul }); finish(); return hdChip(tu, $(tai ? 'tai' : 'xiu'), { n: 3, ms: 300 }); }
    w.live.hainhip = { d: [rnd(6) + 1], bets: [{ tai, n: stake, m: mul }], ...window.tileMoi?.('hainhip') }; save(); hnNhip1(tu, tai);
  };
  $('tai').onclick = () => pick(true); $('xiu').onclick = () => pick(false);
  if (on) $('open2').onclick = finish;
};

// Cac ham dien cua Hai Nhip: dung chung voi van do may chu giu (dev/choi.js). tu: cho chip bay di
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
    if (!pay(total)) return PLAY.xocdia(res, need);
    const r = [1, 2, 3, 4].map(() => rnd(2)), n = r.reduce((a, b) => a + b, 0);
    const back = Object.entries(xdBets).reduce((s, [k, v]) => s + (XD[k][2](n) ? tron(v * XD[k][1]) : 0), 0);
    const cuoc = xdBets;
    xdBets = {}; settle('xocdia', total, back);
    xdDien(r, cuoc, total, back);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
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
PLAY.poker = (h = null, msg = 'Chọn mức rồi chia bài', hit = -1) => {
  const bo = h && pkBo(h, hit);
  $('body').innerHTML = `<h2>Poker Năm Lá</h2>${balance()}<div class="table hand">${(h || Array(5).fill(null)).map((c, i) => `<span class="pk-la ${bo?.[i] ? 'len' : ''}">${cardSvg(c)}</span>`).join('')}</div><p class="msg">${msg}</p>${chipsSanh('poker')}
    <button class="go" id="deal">Chia bài</button><div class="pays">${PK.map(([n, m], i) => `<span class="${i === hit ? 'got' : ''}">${n}<b>x${m}</b></span>`).join('')}</div>`;
  onStake(() => PLAY.poker(h, msg, hit));
  $('deal').onclick = () => {
    if (!pay(stake)) return PLAY.poker(h, need);
    const c = deck().slice(0, 5), k = pkRank(c), back = k < 0 ? 0 : tron(stake * PK[k][1]);
    const bet = stake;
    settle('poker', stake, back);
    pkDien(h, c, bet, back);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js). h: bai van truoc dang tren man
function pkDien(h, c, bet, back) {
  const k = pkRank(c);
  PLAY.poker(c, `${k < 0 ? 'Không có bộ' : PK[k][0]}. ${outcome(back - bet)}`, k);
  hdDien(1420, 'hd-pk', back - bet, bet, () => { if (back > bet) { document.querySelectorAll('.pk-la.len').forEach((e, i) => { hdNo(e, { n: 7, luc: 60, cho: i * 60, vong: false }); hdKim(e, i * 90); }); hdChip('.table.hand', HD_VI, { n: 8 }); window.pkMung?.(k, c); } });
  // Cuon 5 cot roi dung lan luot (g/poker.js); ket qua da chot o tren
  window.pkCuon?.(h);
}

// ===== Ruong Vinh Biec: 3x3, nam duong, ngoc trai thay moi hinh
const RV_BAG = Object.entries(RV).flatMap(([k, v]) => Array(v[1]).fill(k));
const RV_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 4, 8], [6, 4, 2]];
// He so cua mot duong: ba hinh giong nhau, ngoc trai thay duoc hinh khac
const rvLine = l => { const s = l.filter(k => k !== 'trai'); return !s.length ? RV.trai[2] : s.every(k => k === s[0]) ? RV[s[0]][2] : 0; };
PLAY.ruong = (grid = ['song', 'oc', 'sanho', 'sao', 'trai', 'sao', 'sanho', 'oc', 'song'], msg = 'Chọn mức rồi quay', win = [], vui = false) => {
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
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
function ruongDien(g, bet, back) {
    const hit = RV_LINES.map(l => rvLine(l.map(i => g[i])));
    PLAY.ruong(g, `${hit.filter(Boolean).length} đường trúng. ${outcome(back - bet)}`, RV_LINES.filter((l, i) => hit[i]).flat(), back > bet);
    hdChip(hdChon(), '.reel', { n: 3, ms: 280, nay: false });
    hdDien(1600, 'spin', back - bet, bet, () => {
      // Ve tung duong trung; chi ban hat khi nhan nhieu hon dat
      const duong = RV_LINES.filter((l, i) => hit[i]);
      if (duong.length) document.querySelector('.reel')?.insertAdjacentHTML('beforeend', `<svg class="rv-duong" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${duong.map((l, i) => `<path pathLength="1" style="--i:${i}" d="M${[l[0], l[2]].map(o => `${o % 3 * 100 + 50} ${Math.floor(o / 3) * 100 + 50}`).join('L')}"/>`).join('')}</svg>`);
      if (back > bet) { [...new Set(duong.flat())].forEach((o, i) => { const q = `.reel span:nth-child(${o + 1})`; hdNo(q, { n: 8, luc: 56, cho: i * 70, vong: false }); hdKim(q, i * 70); }); hdChip('.reel', HD_VI, { n: 8 }); }
    });
    // Tung cot dung lai thi nay va khung rung
    if (!hdTat()) [0, 1, 2].forEach(c => hdSau(700 + c * 350, () => {
      hdRung('.reel', 4, 180);
      document.querySelectorAll(`.reel span:nth-child(3n+${c + 1})>svg`).forEach(e => hdDien2(e, [{ translate: '0 -38%' }, { translate: '0 12%', offset: .5 }, { translate: '0 -5%', offset: .75 }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' }));
    }));
}

// ===== Tha Bi: tam hang chot, chin o, ba muc
const TB = {
  em: ['Êm', [5, 2, 1.1, .9, .6, .9, 1.1, 2, 5]],
  vua: ['Vừa', [13, 2.8, 1.3, .7, .3, .7, 1.3, 2.8, 13]],
  gat: ['Gắt', [29, 4, 1.4, .3, .1, .3, 1.4, 4, 29]],
};
let tbLv = 'em';
PLAY.thabi = (at = -1, msg = 'Chọn mức rồi thả bi', path = null) => {
  const pay9 = TB[tbLv][1], x = (row, k) => 140 + (k - row / 2) * 30, y = row => 18 + row * 22;
  const pts = path && path.map((k, row) => [x(row, k), y(row) - 9]);
  $('body').innerHTML = `<h2>Thả Bi</h2>${path ? '<p>Chip: <b>...</b></p>' : balance()}<svg class="pegs" id="pegs" viewBox="0 0 280 226">${Array.from({ length: 8 }, (_, r) => Array.from({ length: r + 1 }, (_, k) => `<image href="assets/generated/trong/lop/tbchot.webp" x="${x(r, k) - 6}" y="${y(r) - 6}" width="12" height="12" class="peg" data-c="${r}-${k}"/>`).join('')).join('')}
    ${pay9.map((m, k) => `<g data-o="${k}" ${k === at && !path ? 'class="hit"' : ''}><rect x="${x(8, k) - 14}" y="198" width="28" height="22" rx="6" fill="${m >= 2 ? 'url(#gRuby)' : m >= 1 ? 'url(#gGold)' : 'url(#gSea)'}" stroke="#fff" stroke-opacity=".5"/><text x="${x(8, k)}" y="213" font-size="12" font-weight="800" text-anchor="middle" fill="${m >= 2 ? '#fff' : '#2a0a4a'}">${m}</text></g>`).join('')}
    <g id="tbBi" class="${path || at >= 0 ? '' : 'tb-cho'}" transform="translate(${(pts ? [140, 0] : at >= 0 ? [x(8, at), 185] : [140, 9]).join(' ')})"><g><circle r="17" fill="url(#gFire)"/><image href="assets/generated/trong/lop/tbbi.webp" x="-11" y="-11" width="22" height="22"/></g></g></svg>
    <p class="msg">${msg}</p><div class="lv">${Object.entries(TB).map(([k, [n]]) => `<button data-lv="${k}" aria-pressed="${k === tbLv}" ${path ? 'disabled' : ''}>${n}</button>`).join('')}</div>${chipsRow()}
    <button class="go" id="act" ${path ? 'disabled' : ''}>Thả bi</button><p class="rule">Bi chạm chốt thì rẽ trái hoặc phải, cơ hội như nhau. Rơi ô nào nhận mức đặt nhân số trên ô. Mức Gắt có ô lớn hơn nhưng dễ thua hơn.</p>`;
  if (path) { document.querySelectorAll('[data-stake]').forEach(b => b.disabled = true); return; }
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
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
function tbDien(p, bet, back) {
  const pay9 = TB[tbLv][1];
  PLAY.thabi(p[8], 'Bi đang rơi...', p);
  const net = back - bet, xong = () => {
    onLeave?.(); onLeave = null;
    PLAY.thabi(p[8], `Ô x${pay9[p[8]]}. ${outcome(net)}`); celebrate(net, bet);
    const o = document.querySelector(`[data-o="${p[8]}"]`);
    hdRung('#pegs', 3, 160);
    if (net > 0) { hdNo(o, { n: 20 }); hdChip(o, HD_VI, { n: 7 }); }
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
  onLeave ||= hdDon;
  const g = w.live.thuyen, on = g && !g.done, lv = on ? g.lv : tvLv, n = g && (on || g.lv === tvLv) ? g.n : 0, sunk = g && !on && g.sunk && g.lv === tvLv;
  const pot = on ? Math.floor(g.bet * tvMul(lv, n) + 1e-6) : 0, from = Math.max(0, Math.min(n - 1, TV_MAX - 4));
  const col = i => 28 + (i - from) * 56, cuon = dien === 'qua' && n > 1 && n <= TV_MAX - 3;
  $('body').innerHTML = `<h2>Thuyền Vượt Sóng</h2>${balance()}<svg class="sea tv-${lv} ${cuon ? 'tv-cuon' : ''}" viewBox="0 0 280 130" role="img" aria-label="Đã qua ${n} con sóng"><defs><linearGradient id="tvQua" x2="0" y2="1"><stop offset="0" stop-color="#2f8f9c"/><stop offset=".35" stop-color="#0f4a66"/><stop offset="1" stop-color="#051a30"/></linearGradient><linearGradient id="tvToi" x2="0" y2="1"><stop offset="0" stop-color="#24486e"/><stop offset=".4" stop-color="#0e2444"/><stop offset="1" stop-color="#050f22"/></linearGradient></defs><rect width="280" height="130" fill="${{ em: '#0e2a4a', vua: '#1b1a44', dong: '#160f30', bao: '#0a0818' }[lv]}"/><circle cx="238" cy="28" r="46" fill="url(#gHalo)"/><image href="assets/generated/trong/lop/tvtrang.webp" x="218" y="8" width="40" height="40"/><path class="back" d="M-60 88${'q14-16 28 0t28 0'.repeat(7)}V130H-60Z" fill="#123f63" opacity=".8"/>${['dong', 'bao'].includes(lv) ? `<path class="tv-mua" d="${Array.from({ length: 26 }, (_, i) => `M${i * 47 % 330} ${i * 67 % 130 - 130}l-7 20M${i * 47 % 330} ${i * 67 % 130}l-7 20`).join('')}" stroke="#cfe6ff" stroke-opacity=".45" stroke-width="1.6"/>` : ''}${lv === 'bao' ? '<rect class="tv-chop" width="280" height="130" fill="#e8f0ff"/>' : ''}
    <g class="tv-song">${(cuon ? [-1, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4]).map(k => from + k).filter(i => i <= TV_MAX).map(i => `<path class="${i === n ? 'tv-dang' : ''}" d="M${col(i) - 28} 92q14-14 28 0t28 0V130H${col(i) - 28}Z" fill="url(#${i <= n ? 'tvQua' : 'tvToi'})" stroke="${i <= n ? '#f0c869' : '#7fa8c8'}" stroke-opacity=".6"/><text x="${col(i)}" y="118" font-size="13" font-weight="800" text-anchor="middle" fill="${i === n ? '#ffc24b' : '#cfeaea'}">${i ? 'x' + tvMul(lv, i).toFixed(2) : 'Bến'}</text>`).join('')}</g>
    <g transform="translate(${col(n)} ${sunk ? 92 : 78}) rotate(${sunk ? 70 : 0})"><g class="boat"><image href="assets/generated/trong/lop/ththuyen.webp" x="-42" y="-56" width="84" height="84"/></g></g><path class="tv-truoc" d="M-60 122${'q14-9 28 0t28 0'.repeat(7)}V140H-60Z" fill="#051a30" opacity=".85"/></svg>
    <p class="msg">${msg || (on ? (n ? `Đã qua ${n} sóng, đang giữ ${fmt(pot)} chip` : 'Thuyền đã rời bến, vượt con sóng đầu') : 'Chọn biển, chọn mức rồi ra khơi')}</p>
    ${on ? `<div class="acts"><button class="go" id="next">Vượt sóng</button><button class="go alt" id="take" ${n ? '' : 'disabled'}>Cập bến, lấy ${fmt(pot)}</button></div>` : `<div class="lv">${Object.entries(TV).map(([k, [t]]) => `<button data-lv="${k}" aria-pressed="${k === tvLv}">${t}</button>`).join('')}</div>${chipsRow()}<button class="go" id="sail">Ra khơi</button>`}
    <p class="rule">Mỗi con sóng ở ${TV[lv][0].toLowerCase()} có ${Math.round(TV[lv][1] * 100)}% qua được. Lật thuyền thì mất mức đặt. Qua đủ ${TV_MAX} sóng tự cập bến.</p>`;
  onStake(() => PLAY.thuyen(msg));
  document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { tvLv = b.dataset.lv; PLAY.thuyen(); });
  const take = () => {
    const back = Math.floor(g.bet * tvMul(g.lv, g.n) + 1e-6);
    g.done = true; settle('thuyen', g.bet, back); tvDien('ben', back);
  };
  if (on) {
    $('next').onclick = () => {
      if (rnd(100) < Math.round(TV[g.lv][1] * 100)) { g.n++; save(); if (g.n === TV_MAX) return take(); return tvDien('qua'); }
      g.done = g.sunk = true; settle('thuyen', g.bet, 0); tvDien('lat');
    };
    $('take').onclick = take;
  } else $('sail').onclick = () => {
    if (!pay(stake)) return PLAY.thuyen(need);
    const tu = hdO(hdChon());
    w.live.thuyen = { bet: stake, lv: tvLv, n: 0, ...window.tileMoi?.('thuyen') }; save(); tvDien('mo', 0, tu);
  };
};
// Dien mot buoc da chot (van o w.live.thuyen): dung chung voi van do may chu giu (dev/choi.js). tu: cho chip bay di
function tvDien(kq, back, tu) {
  const g = w.live.thuyen;
  if (kq === 'ben') {
    tvLv = g.lv; PLAY.thuyen(`Cập bến sau ${g.n} sóng. ${outcome(back - g.bet)}`); celebrate(back - g.bet, g.bet);
    if (back > g.bet) { hdNo('.boat', { n: 20, luc: 110 }); hdChip('.boat', HD_VI, { n: 9 }); }
  } else if (kq === 'qua') { PLAY.thuyen('', 'qua'); hdDien(600, 'sail', undefined, undefined, () => hdNay(document.querySelector('#take'), 1.1)); tvToe(430); }
  else if (kq === 'lat') { tvLv = g.lv; PLAY.thuyen(`Sóng đánh lật thuyền. ${outcome(-g.bet)}`); hdDien(900, 'sink', -g.bet, g.bet); tvToe(330, 26, 120); hdRung('.sea', 9, 420, 260); }
  else {
    PLAY.thuyen();
    window.sfx?.('wave', .6); hdChip(tu, '.boat', { n: 4, nay: false }); hdDen(document.querySelector('.boat'), hdDiem(hdTam(hdO('.boat'))[0] - 60, hdTam(hdO('.boat'))[1], hdO('.boat').width), { ms: 520, xoay: -10, cong: 8 }); tvToe(420, 10, 50);
  }
}
// Nuoc ban tung quanh mui thuyen
function tvToe(cho, n = 16, luc = 74) { if (!hdTat()) hdSau(cho, () => { const b = hdO('.boat'); if (b) hdNo(hdDiem(b.x + b.width / 2, b.y + b.height * .85), { mau: HD_NUOC, n, luc, vong: false }); }); }
