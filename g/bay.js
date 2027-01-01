// Dieu Gap Gio (tien to dv) va Dao Kho Bau (tien to kb). He so tinh bang phan tram (so nguyen)
const dvFmt = m => (m / 100).toFixed(2) + 'x';

// ===================== Dieu Gap Gio =====================
const DV_N = 2 ** 30, DV_K = 8e-5, DV_MIN = 101, DV_MAX = 100000;
// Diem dut C (phan tram): P(C >= m) = 96/m voi moi m tu 101 toi DV_MAX. C = 100 la dut ngay
const dvPoint = u => Math.max(100, Math.min(DV_MAX, Math.floor((window.tile?.('dieu') ?? 96) * DV_N / u)));
const dvMul = ms => Math.min(DV_MAX, Math.floor(100 * Math.exp(DV_K * Math.max(0, ms)) + 1e-9));
// null = con bay. Con thu duoc khi he so <= C, vuot C la day da dut
function dvResolve(g, now) {
  const m = dvMul(now - g.t0);
  if (g.auto && g.auto <= g.c && m >= g.auto) return { win: true, m: g.auto };
  if (m > g.c) return { win: false, m: g.c };
  return m >= DV_MAX ? { win: true, m: DV_MAX } : null;
}
// "Tu thu o x": chuoi nguoi dung go -> phan tram, 0 la tat, -1 la sai
function dvParseAuto(s) {
  s = String(s).trim().replace(',', '.');
  if (!s) return 0;
  const m = Math.round(Number(s) * 100);
  return m >= DV_MIN ? Math.min(DV_MAX, m) : -1;
}
let dvAutoText = '', dvTimer = 0, dvRaf = 0, dvEndAt = -1e9, dvFlyAt = -1e9;
function dvStop() { clearInterval(dvTimer); window.DH?.thoi(dvRaf); dvTimer = dvRaf = 0; }
// Van may chu giu (ban DEV, g.may) khong co diem dut va gio tha cua may nguoi choi: dong ho dem theo so ms may chu bao
let dvGoc = 0, dvVan = '';
function dvChinh(g, ms) { dvVan = g.van; dvGoc = Date.now() - ms; }
function dvNay(g) {
  if (!g.may) return dvMul(Date.now() - g.t0);
  if (dvVan !== g.van) dvChinh(g, g.ms || 0);
  return Math.min(dvMul(Date.now() - dvGoc), g.auto || DV_MAX);
}
// May chu da chot van: chi ghi lich su va dien, chip da duoc cong
function dvGhi(g) { w.dvHist = [[g.c, g.out], ...(w.dvHist || [])].slice(0, 10); save(); }
function dvXong(g) {
  dvEndAt = performance.now();
  if (!g.out) window.sfx?.('snap');
  PLAY.dieu(); dvKet(g); celebrate(g.back - g.bet, g.bet);
}
function dvEnd(g, res) {
  if (g.done) return false;
  const back = res.win ? Math.floor(g.bet * res.m / 100) : 0;
  g.done = true; g.out = res.win ? res.m : 0; g.back = back; dvEndAt = performance.now();
  w.dvHist = [[g.c, g.out], ...(w.dvHist || [])].slice(0, 10);
  settle('dieu', g.bet, back);
  return true;
}
function dvStart(bet, auto, now = Date.now()) {
  if (w.live.dieu && !w.live.dieu.done) return false;
  if (!pay(bet)) return false;
  w.live.dieu = { bet, auto, c: dvPoint(rnd(DV_N) + 1), t0: now, ...window.tileMoi?.('dieu') }; save();
  return true;
}
// Bam Thu day. Tra ve true neu van vua ket thuc (thang hoac da dut tu truoc)
function dvCash(now = Date.now()) {
  const g = w.live.dieu;
  if (!g || g.done) return false;
  let res = dvResolve(g, now);
  if (!res) { const m = dvMul(now - g.t0); if (m < DV_MIN) return false; res = { win: true, m }; }
  return dvEnd(g, res);
}

// Bang trang thai duoi he so: [chu chinh, chu phu, mau]. Chi la hien thi
function dvTrangThai(g) {
  if (!g) return ['Sẵn sàng thả', '', '#ffcf52'];
  if (!g.done) return ['Đang bay', g.auto ? 'Tự thu ở ' + dvFmt(g.auto) : '', '#ffcf52'];
  return g.out ? ['Đã thu dây', `Nhận ${fmt(g.back)} chip`, '#4dffa6'] : ['Đứt dây!', '', '#ff5a4a'];
}

// ----- Ve canh troi -----
const dvMix = (a, b, t) => `rgb(${[0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)).join()})`;
const DV_SKY = [[0, [38, 20, 58], [214, 104, 38]], [.7, [26, 14, 54], [168, 50, 44]], [1.5, [12, 8, 38], [92, 24, 64]], [2.6, [3, 3, 16], [30, 14, 60]]];
function dvSkyAt(h) {
  let i = DV_SKY.findIndex(s => s[0] > h);
  if (i < 0) i = DV_SKY.length - 1;
  const a = DV_SKY[Math.max(0, i - 1)], b = DV_SKY[i], t = b[0] > a[0] ? Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))) : 0;
  return [dvMix(a[1], b[1], t), dvMix(a[2], b[2], t)];
}
const dvSeed = i => { const x = Math.sin(i * 91.7 + 4.2) * 43758.5; return x - Math.floor(x); };
// Hinh dung san (nguon/dieu_sao.py, dieu_canh.py). Chua tai xong thi tra null, ve ban du phong
const dvKho = {};
function dvA(n) {
  if (typeof Image === 'undefined') return null;
  let i = dvKho[n];
  if (!i) { i = dvKho[n] = new Image(); i.onload = () => { if ($('dvSky')) dvDraw(); }; i.src = `assets/generated/dieu/lop/dv_${n}.webp`; }
  return i.complete && i.naturalWidth ? i : null;
}
function dvSang(c, x, y, r, rgb, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
// Dieu sao: khung 0-23 phap phoi theo gio, 24-47 nhao lon khi dut day. (x, y) la cho buoc day
/*{DEV*/// Dieu theo phong dang choi (khung chu du an gui, assets/generated/nguon/dieu_bi.py): cung bo cuc dai dv_dieu, da co dai lua ve san
function dvDieuPhong() {
  if (typeof Image === 'undefined') return null;
  const n = { tapsu: 1, thuong: 2, caothu: 3, daigia: 4 }[$('pcNut')?.dataset.p] || 1;
  let i = dvKho['phong' + n];
  if (!i) { i = dvKho['phong' + n] = new Image(); i.onload = () => { if ($('dvSky')) dvDraw(); }; i.src = `assets/generated/cadev/lop/dieu${n}.webp`; }
  return i.complete && i.naturalWidth ? i : null;
}
/*LIVE:}*/
function dvVeDieu(c, x, y, s, rot, k, mood, t) {
  const a = /*{DEV*/dvDieuPhong() || /*LIVE:}*/dvA('dieu');
  if (!a) return dvKite(c, x, y, s * .9, rot, t, mood);
  const w = 200 * s, h = 150 * s;
  c.save(); c.translate(x, y); c.rotate(rot);
  c.drawImage(a, k % 8 * 384, (k >> 3) * 288, 384, 288, -w / 2, -h * .63, w, h);
  c.restore();
}
// Dai lua: tha tu (x, y) theo huong goc, uon song, thon dan ve duoi
function dvLua(c, x, y, goc, dai, rong, t, pha, mau) {
  const tren = [], duoi = [], cs = Math.cos(goc), sn = Math.sin(goc);
  for (let i = 0; i <= 18; i++) {
    const q = i / 18, u = q * dai, v = Math.sin(t / 130 - q * 9 + pha) * q * dai * .13, d = rong * (1 - q * .85) * (.45 + .55 * Math.abs(Math.cos(t / 210 - q * 5 + pha)));
    const px = x + cs * u - sn * v, py = y + sn * u + cs * v;
    tren.push([px - sn * d, py + cs * d]); duoi.unshift([px + sn * d, py - cs * d]);
  }
  const g = c.createLinearGradient(x, y, x + cs * dai, y + sn * dai);
  g.addColorStop(0, mau[0]); g.addColorStop(.5, mau[1]); g.addColorStop(1, mau[1] + '00');
  c.fillStyle = g; c.beginPath(); [...tren, ...duoi].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill();
}
// Day dut: nua duoi quat ve cuon, nua tren lung lang theo dieu, cho dut loe sang va toe soi
function dvDut(c, x0, y0, bx, by, kx, ky, f) {
  const roi = Math.min(1, f / .9), ex = bx - (bx - x0) * .35 * roi, ey = by + (y0 - by) * .85 * roi * roi, song = Math.sin(f * 26) * 34 * Math.max(0, 1 - f);
  c.strokeStyle = '#ffe9c4'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + (ex - x0) * .3 + song, y0 - 30, ex - song, ey - 26 + song, ex, ey); c.stroke();
  c.beginPath(); c.moveTo(kx, ky); c.bezierCurveTo(kx - 8, ky + 34, kx - 46 + song, ky + 26, kx - 38 - song * .6, ky + 70); c.stroke();
  if (f >= .6) return;
  const q = f / .6;
  c.save(); c.globalCompositeOperation = 'lighter';
  dvSang(c, bx, by, 70 * (1 - q) + 14, '255,236,190', 1 - q);
  c.strokeStyle = '#ffd27a'; c.globalAlpha = 1 - q; c.lineWidth = 3 * (1 - q) + .5;
  c.beginPath(); c.arc(bx, by, 8 + q * 80, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * .524 + dvSeed(i), r = 10 + q * (50 + dvSeed(i + 4) * 60); c.beginPath(); c.moveTo(bx + Math.cos(a) * r * .5, by + Math.sin(a) * r * .5); c.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); c.stroke(); }
  c.restore();
}
function dvKite(c, x, y, s, rot, t, mood) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.lineCap = c.lineJoin = 'round';
  // duoi dieu voi no
  c.strokeStyle = '#ffd23e'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 36);
  for (let i = 1; i <= 16; i++) c.lineTo(-i * 2.6 + Math.sin(t / 160 + i * .6) * 6, 36 + i * 4);
  c.stroke();
  for (let i = 4; i <= 16; i += 4) {
    const bx = -i * 2.6 + Math.sin(t / 160 + i * .6) * 6, by = 36 + i * 4;
    c.fillStyle = i % 8 ? '#e8b13c' : '#a8142a'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 8, by - 5); c.lineTo(bx - 8, by + 5); c.closePath(); c.moveTo(bx, by); c.lineTo(bx + 8, by - 5); c.lineTo(bx + 8, by + 5); c.closePath(); c.fill();
  }
  // Than dieu: bon mat kim loai do son va vang, vien vang, an Ω giua. Dut day thi toi di
  const pts = [[0, -50], [38, -6], [0, 44], [-38, -6]], toi = mood === 'sad';
  const mat = (a, b, m1, m2) => { const g = c.createLinearGradient(...pts[a], ...pts[b]); g.addColorStop(0, m1); g.addColorStop(1, m2); c.fillStyle = g; c.beginPath(); c.moveTo(0, -6); c.lineTo(...pts[a]); c.lineTo(...pts[b]); c.closePath(); c.fill(); };
  c.shadowColor = toi ? '#000' : '#ffb03a'; c.shadowBlur = 18;
  mat(0, 1, '#ff5a52', '#7a0a1c'); c.shadowBlur = 0; mat(1, 2, '#c8892a', '#4a2806'); mat(2, 3, '#8a0f22', '#2a0309'); mat(3, 0, '#d8a03a', '#fff0b8');
  c.strokeStyle = '#ffe08a'; c.lineWidth = 2.4; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke();
  c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, 44); c.moveTo(-38, -6); c.lineTo(38, -6); c.stroke();
  c.fillStyle = '#1c0308'; c.beginPath(); c.arc(0, -6, 12, 0, 7); c.fill(); c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ffe08a'; c.font = '700 17px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Ω', 0, -5);
  // anh kim luot ngang than dieu
  if (!toi && !still()) { const q = (t / 1400 % 1) * 150 - 75; c.save(); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.clip(); const g = c.createLinearGradient(q - 14, -14, q + 14, 14); g.addColorStop(0, '#fff0'); g.addColorStop(.5, '#fffb'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.restore(); }
  c.restore();
}
// ----- Hanh dong: hat bay trong khung, moc he so, luc cat canh. Chi la hinh, khong dung toi ket qua -----
const DV_MOC = [200, 300, 500, 1000, 2000, 5000, 10000, 20000, 50000];
let dvHat = [], dvPrev = 0, dvMoc = null, dvMocI = 0, dvO = [0, 0];
function dvNo(x, y, n, mau, luc = 170) {
  if (!still()) for (let i = 0; i < n && dvHat.length < 160; i++) { const a = rand(0, 6.283), v = rand(.3, 1) * luc; dvHat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, t: 0, life: rand(.5, 1.1), r: rand(2, 5), mau: mau[i % mau.length] }); }
}
function dvVeHat(c, dt) {
  dvHat = dvHat.filter(p => (p.t += dt) < p.life); c.globalCompositeOperation = 'lighter';
  for (const p of dvHat) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.mau; c.strokeStyle = p.mau; c.lineWidth = p.r * .55; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .06, p.y - p.vy * .06); c.stroke(); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
// Ket thuc mot van dang mo tren man hinh: dut thi giat day va vun giay, thu duoc thi xu tung ra va chip ve vi (chi khi loi)
function dvKet(x) {
  const [a, b] = dvO, r = hdO('#dvSky');
  if (!x.out) { const o = $('dvSky'); if (o) dvNo((o.clientWidth * .1 + a) / 2, (o.clientHeight - 24 + b) / 2 + 14, 26, HD_VANG, 210); dvNo(a, b, 34, HD_LUA, 230); hdRung('#dvSky', 9, 380); }
  else if (x.back > x.bet) { dvNo(a, b, 44, HD_VANG, 260); if (r) hdChip(hdDiem(r.x + a, r.y + b), HD_VI, { n: 9, gia: x.bet }); }
}
function dvDraw() {
  const cv = $('dvSky'), c = cv && cv.getContext && cv.getContext('2d');
  if (!c || !(cv.clientWidth > 0)) return;
  const W = cv.clientWidth, H = cv.clientHeight, d = window.DH?.dpr() ?? 1;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  c.setTransform(d, 0, 0, d, 0, 0);
  const nay = performance.now(), dt = Math.min(.05, (nay - dvPrev) / 1000); dvPrev = nay;
  const g = w.live.dieu, on = g && !g.done, won = g && g.done && g.out, lost = g && g.done && !g.out;
  const m = !g ? 100 : on ? dvNay(g) : g.out || g.c;
  const t = still() ? 0 : performance.now(), h = Math.log(m / 100), [top, bot] = dvSkyAt(h);
  const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, top); sky.addColorStop(1, bot); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // sao va trang hien dan khi len cao
  const night = Math.min(1, Math.max(0, (h - .9) / 1.4));
  if (night) {
    const nh = dvA('sao'), tr = dvA('trang');
    if (nh) { const nw = Math.max(W, H * 1.73) * 1.08; c.globalAlpha = night; c.drawImage(nh, (W - nw) / 2, h * 6 - H * .1, nw, nw * .578); }
    c.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) { c.globalAlpha = night * (.5 + .5 * Math.sin(t / 500 + i)); const r = i % 9 ? 1.6 : 2.8; c.fillRect(dvSeed(i) * W, dvSeed(i + 99) * H * .85, r, r); }
    c.globalAlpha = night; const rt = Math.max(70, H * .34); if (tr) c.drawImage(tr, W * .87 - rt / 2, H * .17 - rt / 2, rt, rt); c.globalAlpha = 1;
  }
  // Cang len cao khung canh cang rung nhe
  if (on && h > .7 && !still()) { const k = Math.min(3, (h - .7) * 2); c.translate(Math.sin(t / 31) * k, Math.cos(t / 23) * k); }
  // Mat troi lan sau doi, loe ngang
  const nang = Math.max(0, 1 - h / 1.1);
  if (nang) { const sx = W * .72, sy = H * .86 + h * H * .5; c.globalCompositeOperation = 'lighter'; for (const [rx, ry, a] of [[H * .75, H * .75, .5], [H * .2, H * .2, .9], [W * .7, H * .03, .55]]) { c.save(); c.translate(sx, sy); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(255,214,140,${a * nang})`); g.addColorStop(.4, `rgba(255,120,40,${a * nang * .35})`); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); } c.globalCompositeOperation = 'source-over'; }
  // may troi xuong khi dieu len cao
  const drift = h * H * .9;
  for (let i = 0; i < 6; i++) {
    const im = dvA('may' + i % 3), mw = H * (.42 + dvSeed(i + 5) * .5), span = W + mw;
    const x = ((dvSeed(i + 7) * span - t / (on ? 16 + i * 3 : 60 + i * 9)) % span + span) % span - mw;
    const y = (dvSeed(i + 31) * H * .8 + drift * (.5 + dvSeed(i))) % (H + mw / 2) - mw / 4;
    c.globalAlpha = (.82 - night * .55) * (i % 2 ? .65 : 1);
    if (im) c.drawImage(im, x, y, mw, mw / 2);
  }
  c.globalAlpha = 1;
  c.strokeStyle = '#0d0714'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 3 && night < .8; i++) {
    const x = (t / (22 + i * 7) + dvSeed(i + 50) * W) % (W + 60) - 30, y = H * (.22 + i * .17) + Math.sin(t / 600 + i) * 6, f = Math.sin(t / 110 + i * 2) * 5;
    c.beginPath(); c.moveTo(x - 9, y - f); c.quadraticCurveTo(x - 4, y - 5, x, y); c.quadraticCurveTo(x + 4, y - 5, x + 9, y - f); c.stroke();
  }
  // lang ben song: nui, mat nuoc, luy tre (tut xuong khi dieu len cao)
  const lang = dvA('lang'), tl = Math.max((W + 12) / 1536, H * .56 / 440), lw = 1536 * tl, lh = 440 * tl, gy = H - lh + drift * .8 + 6;
  if (lang && gy < H) c.drawImage(lang, (W - lw) * .7, gy, lw, lh);
  // Vet gio: nhanh va day dan theo he so
  if (on && !still()) {
    c.strokeStyle = '#fff'; c.lineCap = 'round';
    for (let i = 0, n = Math.min(22, 7 + h * 8); i < n; i++) {
      const v = .5 + dvSeed(i + 70) * .7 + Math.min(1.4, h * .5), L = 26 + v * 44, x = W + L - (t * v + dvSeed(i + 11) * 3000) % (W + L * 2), y = dvSeed(i + 23) * H;
      c.globalAlpha = .16 + dvSeed(i) * .3; c.lineWidth = 1 + dvSeed(i + 3) * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y - L * .12); c.stroke();
    }
    c.globalAlpha = 1;
  }
  // cat: doan voi len nhanh ngay sau khi tha, tinh theo gio bay
  const cat = .24 * (1 - Math.exp(-h / DV_K / 380));
  const x0 = W * .1, y0 = H - 24, p = cat + (1 - cat) * (1 - Math.exp(-h * 1.3)), sway = Math.sin(t / 420) * 4;
  let kx = x0 + 26 + p * (W * .77 - x0 - 26), ky = y0 - 34 - p * (y0 - 34 - H * .38) + (p ? sway : Math.sin(t / 260) * 5 - 5);
  const tx = kx, ty = ky, cx = x0 + (tx - x0) * .65, cy = y0;
  // moc tu thu: vach ngang o dung do cao dieu se toi khi he so cham moc (cao qua thi vach nam sat tran bay)
  if (on && g.auto) {
    const ha = Math.log(g.auto / 100), ca = .24 * (1 - Math.exp(-ha / DV_K / 380)), pa = ca + (1 - ca) * (1 - Math.exp(-ha * 1.3)), ya = y0 - 34 - pa * (y0 - 34 - H * .38);
    c.strokeStyle = c.fillStyle = '#4dffa6'; c.lineWidth = 2; c.globalAlpha = .85; c.setLineDash([7, 7]); c.beginPath(); c.moveTo(0, ya); c.lineTo(W, ya); c.stroke(); c.setLineDash([]);
    c.font = '800 13px "Baloo 2",sans-serif'; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillText(dvFmt(g.auto), W - 8, ya - 2); c.globalAlpha = 1;
  }
  // duong bay cong
  if (p > 0) {
    const line = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, tx, ty); };
    const area = c.createLinearGradient(0, ty, 0, y0), rgb = lost ? '255,77,94' : won ? '255,226,140' : '240,176,62';
    area.addColorStop(0, `rgba(${rgb},.3)`); area.addColorStop(1, `rgba(${rgb},0)`);
    line(); c.lineTo(tx, y0); c.closePath(); c.fillStyle = area; c.fill();
    line(); c.strokeStyle = `rgb(${rgb})`; c.lineWidth = 3; c.shadowColor = `rgb(${rgb})`; c.shadowBlur = 14; c.stroke(); c.shadowBlur = 0;
  }
  let rot = .18 + Math.sin(t / 300) * .07, mood = 'happy';
  // Vua thu day: dieu nhao mot vong
  const vong = won && !still() ? (nay - dvEndAt) / 700 : 1;
  if (vong < 1) { const a = vong * 6.283; kx += Math.sin(a) * 34; ky += (Math.cos(a) - 1) * 24; rot += a; }
  const s = Math.max(.6, Math.min(1.05, H / 280, W / 480));
  let khung = Math.floor(t / 55) % 24, fDut = 0;
  if (lost) {
    // day dut: dieu chao xuong, lon nhao
    const f = fDut = still() ? 1.6 : Math.min(1.6, (performance.now() - dvEndAt) / 1000);
    kx = tx + Math.sin(f * 7) * 46 * Math.min(1, f * 2) + f * 16; ky = Math.min(H - 40, Math.max(ty, ty + f * f * H * .34));
    rot = Math.sin(f * 9) * .5 + f * .8; mood = 'sad'; khung = 24 + Math.floor(f * 34) % 24;
    // day do 55% duong day luc dut
    dvDut(c, x0, y0, x0 * .2025 + (x0 + tx) / 2 * .495 + tx * .3025, y0 * .2025 + (y0 + ty + 52) / 2 * .495 + ty * .3025, kx, ky, f);
  } else {
    const day = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + kx) / 2 + 10, (y0 + ky) / 2 + 26, kx, ky); c.stroke(); };
    c.strokeStyle = '#ffcf7a55'; c.lineWidth = 4; day(); c.strokeStyle = '#fff2d8'; c.lineWidth = 1.3; day();
  }
  // cuon day: tang go vien dong, quay khi day dang nha
  c.save(); c.translate(x0, y0); c.fillStyle = '#2a0f08'; c.strokeStyle = '#e9b04a'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.stroke();
  c.rotate(on && !still() ? t / 120 : 0); c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.rotate(1.047); c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.stroke(); } c.restore();
  // quang lua quanh dieu va hai dai lua o dau canh
  if (!lost) { c.globalCompositeOperation = 'lighter'; dvSang(c, kx, ky - 12 * s, (90 + Math.min(40, h * 18)) * s, won ? '255,214,120' : '255,140,50', won ? .55 : .3); c.globalCompositeOperation = 'source-over'; }
  const dai = (on ? 76 + Math.min(70, h * 40) : 58) * s, gio = lost ? -1.9 : 2.75 - (on ? 0 : .7);
  for (const k of /*{DEV*/dvDieuPhong() ? [] : /*LIVE:}*/[-1, 1]) {
    const dx = lost ? k * 14 * s : k * 80 * s, dy = lost ? 0 : -33 * s;
    dvLua(c, kx + dx * Math.cos(rot) - dy * Math.sin(rot), ky + dx * Math.sin(rot) + dy * Math.cos(rot), gio + k * .12, dai * (k < 0 ? 1.15 : .9), 4.5 * s, t, k * 2, k < 0 ? ['#ffd873', '#e0431f'] : ['#ff5a48', '#9a0c34']);
  }
  if (on && !still() && Math.random() < .5) dvHat.push({ x: kx - 70 * s, y: ky + 6 * s, vx: rand(-90, -30), vy: rand(-20, 40), t: 0, life: rand(.4, .8), r: rand(1, 2.6), mau: HD_VANG[Math.floor(Math.random() * 3)] });
  if (on) dvO = [kx, ky];
  dvVeDieu(c, kx, ky, s, rot, khung, mood, t);
  if (!still()) dvVeHat(c, dt);
  // so he so
  const size = Math.round(Math.min(68, W * .15));
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const text = (str, y, px, col) => { c.font = `800 ${px}px "Paytone One","Baloo 2",sans-serif`; c.save(); c.shadowColor = '#000'; c.shadowBlur = px * .16; c.shadowOffsetY = px * .05; const k = c.createLinearGradient(0, y - px * .42, 0, y + px * .42); k.addColorStop(0, '#fff'); k.addColorStop(.45, col); k.addColorStop(.52, '#7a3a08'); k.addColorStop(.62, col); k.addColorStop(1, '#fff1c0'); c.fillStyle = px < 34 ? col : k;
    // moi chu so mot o rong bang nhau de he so khong giat khi nhay so
    const o = Math.max(...[...'0123456789'].map(n => c.measureText(n).width)), rong = [...str].map(n => n >= '0' && n <= '9' ? o : c.measureText(n).width);
    const ve = () => { let x = W * .4 - rong.reduce((a, b) => a + b, 0) / 2; [...str].forEach((n, i) => { c.fillText(n, x + rong[i] / 2, y); x += rong[i]; }); };
    ve(); c.shadowBlur = px * .4; c.shadowColor = col; c.shadowOffsetY = 0; c.globalAlpha *= .5; ve(); c.restore(); };
  const [chu, phu, mau] = dvTrangThai(g);
  // quang sau he so: ho phach khi cho va bay, xanh ngoc khi da thu, do khi dut
  c.save(); c.translate(W * .4, H * .2); c.scale(size * 2.6, size * 1.15);
  const quang = c.createRadialGradient(0, 0, 0, 0, 0, 1); quang.addColorStop(0, mau + '80'); quang.addColorStop(1, mau + '00'); c.fillStyle = quang; c.fillRect(-1, -1, 2, 2); c.restore();
  // Qua moc tron: song sang va chu bat len canh dieu
  const mk = dvMoc && on ? (nay - dvMoc.t) / 900 : 1;
  if (mk < 1 && !still()) {
    c.globalAlpha = 1 - mk; c.strokeStyle = '#ffe27a'; c.lineWidth = 6 * (1 - mk) + 1; c.beginPath(); c.arc(kx, ky, 30 + mk * W * .4, 0, 7); c.stroke();
    c.font = `800 ${Math.round(size * .6)}px "Paytone One","Baloo 2",sans-serif`;
    c.fillStyle = '#ffe9a6'; c.shadowColor = '#ff9d1f'; c.shadowBlur = 16; c.fillText('x' + dvMoc.m / 100, Math.min(W - 40, kx), ky + 74 + mk * 20); c.shadowBlur = 0; c.globalAlpha = 1;
  }
  const dap = !still() && on ? 1 + .05 * Math.max(0, Math.sin(t / 130)) + (mk < .3 ? .22 * (1 - mk / .3) : 0) : 1;
  text(dvFmt(m), H * .2, size * dap, lost ? '#ff5a4a' : '#ffcf52');
  const chop = lost && !still() ? (nay - dvEndAt) / 260 : 1;
  if (chop < 1) { c.globalAlpha = .8 * (1 - chop); c.fillStyle = '#ffd9b0'; c.fillRect(-9, -9, W + 18, H + 18); c.globalAlpha = 1; }
  // bang trang thai: vien cung mau quang, dong phu nam duoi
  const px = Math.max(14, Math.round(size * (g && g.done ? .38 : .28))), y = H * .2 + size * .86;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `800 ${px}px "Baloo 2",sans-serif`; const rongChu = x => c.measureText(typeof enDich === 'function' ? enDich(x) : x).width; // en.js dich luc ve: do theo chu se hien
  const r = Math.max(rongChu(chu), phu ? rongChu(phu) * .85 : 0) / 2 + px * .8, cao = px * (phu ? 2.75 : 1.65);
  c.fillStyle = '#12051fcc'; c.strokeStyle = mau; c.lineWidth = 2; c.beginPath(); c.roundRect?.(W * .4 - r, y - px * .82, r * 2, cao, px * .8); c.fill(); c.stroke();
  c.fillStyle = g && g.done ? mau : '#fff'; c.fillText(chu, W * .4, y);
  if (phu) { c.font = `800 ${Math.round(px * .85)}px "Baloo 2",sans-serif`; c.fillStyle = '#fff'; c.fillText(phu, W * .4, y + px * 1.15); }
}

PLAY.dieu = (msg = '') => {
  dvStop();
  let g = w.live.dieu;
  // Van do: tinh theo gio bat dau da luu truoc khi ve
  if (g && !g.done && !g.may) {
    const res = dvResolve(g, Date.now());
    if (res) { dvEnd(g, res); queueEnd(); }
  }
  const on = g && !g.done;
  if (!msg) msg = on ? 'Diều đang lên. Thu dây trước khi đứt!' : !g ? 'Chọn mức rồi thả diều' : g.out
    ? `Thu ở ${dvFmt(g.out)}. ${outcome(g.back - g.bet)}. Dây đứt ở ${dvFmt(g.c)}` : `Dây đứt ở ${dvFmt(g.c)}. ${outcome(-g.bet)}`;
  const hist = (w.dvHist || []).map(([c, out]) => `<span class="${out ? 'won' : 'lost'}" title="${out ? 'Thu ở ' + dvFmt(out) : 'Đứt dây'}">${dvFmt(c)}</span>`).join('');
  $('body').innerHTML = `<h2>Diều Gặp Gió</h2>${balance()}<div class="dv-hist" aria-label="10 điểm đứt gần nhất">${hist || '<em>Chưa có ván nào</em>'}</div>
    <canvas id="dvSky" class="dv-sky" role="img" aria-label="Diều bay trên trời"></canvas><p class="msg" aria-live="polite">${msg}</p>
    <label class="dv-auto">Tự thu ở x <input ${on ? `disabled value="${g.auto ? g.auto / 100 : ''}"` : `id="dvAuto" value="${esc(dvAutoText)}"`} type="text" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="tắt"></label>
    ${on ? chipsRow().replace(/<button /g, '<button disabled ') : chipsRow()}
    ${on ? '<button class="go alt dv-btn" id="dvTake" disabled>Thu dây</button>' : '<button class="go dv-btn" id="dvFly">Thả diều</button>'}
    <p class="rule">Hệ số bắt đầu 1.00x và tăng dần. Thu dây kịp thì nhận mức đặt nhân hệ số (làm tròn xuống), dây đứt thì mất. Thu được từ ${dvFmt(DV_MIN)}. Cơ hội dây còn tới mốc x là 0,96 / x; có ván đứt ngay ở 1.00x. Trần ${DV_MAX / 100}x. Đóng cửa sổ diều vẫn bay.${window.choiMayChu?.co() && window.choiTro?.includes('dieu') ? ' Hệ số nhận tính lúc máy chủ nhận được lệnh thu.' : ''}</p>`;
  // Nut Tha va Thu nam cung cho: bo qua cu cham thu hai cua mot lan bam dup (chi chan bam that)
  if (on) $('dvTake').onclick = e => {
    if ((e?.isTrusted && performance.now() - dvFlyAt < 350) || !dvCash()) return;
    const x = w.live.dieu;
    PLAY.dieu(); dvKet(x); celebrate(x.back - x.bet, x.bet);
  };
  else {
    onStake(() => PLAY.dieu(msg));
    $('dvAuto').oninput = e => { dvAutoText = e.target.value; };
    $('dvFly').onclick = e => {
      if (e?.isTrusted && performance.now() - dvEndAt < 500) return;
      const auto = dvParseAuto(dvAutoText);
      if (auto < 0) return PLAY.dieu(`Ô tự thu cần số từ ${dvFmt(DV_MIN)} trở lên, hoặc để trống`);
      if (!dvStart(stake, auto)) return PLAY.dieu(need);
      const tu = hdO(hdChon());
      dvFlyAt = performance.now(); dvMoc = null; dvMocI = 0; dvHat = [];
      window.sfx?.('launch'); PLAY.dieu();
      hdChip(tu, '#dvTake', { n: 3, ms: 300 }); const o = $('dvSky'); dvNo(o.clientWidth * .1 + 20, o.clientHeight - 30, 26, HD_BUI, 150);
    };
  }
  // Nhip logic chay ca khi tab khuat khong ve duoc
  const tick = () => {
    const x = w.live.dieu;
    if (x && !x.done) {
      const res = !x.may && dvResolve(x, Date.now());
      if (x.may) window.dvHoi?.(x);
      if (res) { dvEnd(x, res); if (!res.win) window.sfx?.('snap'); PLAY.dieu(); dvKet(x); return celebrate(x.back - x.bet, x.bet); }
      const m = dvNay(x), b = $('dvTake');
      while (m >= DV_MOC[dvMocI]) { const v = DV_MOC[dvMocI++]; if (m < v * 1.1) { dvMoc = { m: v, t: performance.now() }; dvNo(...dvO, 22, HD_VANG, 190); window.sfx?.('gem', dvMocI * 2); hdNay(b, 1.1); } }
      if (b) { b.disabled = m < DV_MIN; b.textContent = `Thu dây · ${fmt(Math.floor(x.bet * m / 100))}`; }
    }
    if (still()) dvDraw();
  };
  const frame = () => { if (!still()) dvDraw(); };
  dvTimer = setInterval(tick, 80); tick();
  if (!still()) { frame(); dvRaf = window.DH?.vong(frame, () => DH.cfg().tro); }
  setTimeout(dvDraw, 30);
  onLeave = () => { dvStop(); hdDon(); };
  // Van vua phan dinh luc mo lai: bao thang sau khi cua so da mo
  function queueEnd() { const x = w.live.dieu; setTimeout(() => celebrate(x.back - x.bet, x.bet), 60); }
};

// ===================== Dao Kho Bau =====================
const KB_TRAPS = [1, 3, 5, 10];
const kbC = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
// He so sau k o: 0.96 / P(song k o) = 0.96 * C(25,n) / C(25-k,n), lam tron xuong 2 so le
const kbMul = (n, k) => k ? Math.floor((window.tile?.('khobau') ?? 96) * kbC(25, n) / kbC(25 - k, n)) : 100;
let kbN = 3;
const kbPot = g => Math.floor(g.bet * kbMul(g.n, g.open.length) / 100);
function kbStart(bet, n) {
  if (!KB_TRAPS.includes(n) || (w.live.khobau && !w.live.khobau.done)) return false;
  if (!pay(bet)) return false;
  const all = Array.from({ length: 25 }, (_, i) => i);
  for (let i = 0; i < n; i++) { const j = i + rnd(25 - i); [all[i], all[j]] = [all[j], all[i]]; }
  w.live.khobau = { bet, n, traps: all.slice(0, n), open: [], ...window.tileMoi?.('khobau') }; save();
  return true;
}
function kbEnd(g, back) {
  if (g.done) return;
  g.done = true; g.back = back; settle('khobau', g.bet, back);
}
function kbCash() {
  const g = w.live.khobau;
  if (!g || g.done || !g.open.length) return false;
  kbEnd(g, kbPot(g));
  return true;
}
// 'gem' | 'trap' | 'all' (mo het o an toan, tu lay) | null (khong hop le)
function kbOpen(i) {
  const g = w.live.khobau;
  if (!g || g.done || !(i >= 0 && i < 25) || g.open.includes(i)) return null;
  if (g.traps.includes(i)) { g.hit = i; kbEnd(g, 0); return 'trap'; }
  g.open.push(i); save();
  if (g.open.length < 25 - g.n) return 'gem';
  kbEnd(g, kbPot(g));
  return 'all';
}

const kbGemArt = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${phu3d('kbngoc') ?? `<circle cx="50" cy="50" r="48" fill="url(#gHalo)"/><g class="kb-gem"><path d="M28 20h44l18 24-40 46-40-46Z" ${rg('#c8fff4', '#0fa8c8')} ${OL}/><path d="M10 44h80M28 20l8 24 14 46 14-46 8-24M36 44l14-24 14 24" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" fill="none" stroke-linejoin="round"/>${gl(34, 32, 4, 8, 40)}</g>${spark(78, 16, 11)}${spark(18, 70, 8)}`}</svg>`;
const kbKim = '<linearGradient id="kbKim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".4" stop-color="#c08a2a"/><stop offset=".55" stop-color="#ffe08a"/><stop offset="1" stop-color="#5a340a"/></linearGradient>';
const kbWhirl = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="kbVuc"><stop offset="0" stop-color="#000"/><stop offset=".45" stop-color="#0a2238"/><stop offset="1" stop-color="#2f7f98"/></radialGradient></defs><g class="kb-spin"><circle cx="50" cy="50" r="42" fill="url(#kbVuc)"/>${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a} 50 50)" d="M50 46Q74 34 84 58" stroke="#bfeaf4" stroke-opacity=".75" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="50" cy="50" r="9" fill="#000"/></g></svg>`;
// Cua du: vo thep do, mat ruc lua
const kbCrab = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="kbVo" cx=".4" cy=".25"><stop offset="0" stop-color="#ff6a4a"/><stop offset=".5" stop-color="#8a0f18"/><stop offset="1" stop-color="#220206"/></radialGradient></defs><g fill="none" stroke="#7a0d16" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M28 62 12 60 6 72M30 70 16 74 13 86M72 62l16-2 6 12M70 70l14 4 3 12M28 50 16 40M72 50l12-10"/></g><path d="M18 44Q2 30 14 10q2 10 10 12 2-8 10-8 2 20-16 30ZM82 44q16-14 4-34-2 10-10 12-2-8-10-8-2 20 16 30Z" fill="url(#kbVo)" stroke="#ff9a6a" stroke-width="1.4"/><path d="M22 58q4-20 28-20t28 20q-6 22-28 22T22 58Z" fill="url(#kbVo)" stroke="#ff9a6a" stroke-width="1.6"/><path d="M35 53l12 5-11 3ZM65 53l-12 5 11 3Z" fill="#ffe27a"/><path d="M38 70l5-4 4 4 3-4 3 4 4-4 5 4" stroke="#ffb07a" stroke-width="2" fill="none"/></svg>`;
const kbSand = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>${kbKim}</defs><g fill="none" stroke="url(#kbKim)"><rect x="9" y="9" width="82" height="82" rx="9" stroke-width="2"/><circle cx="50" cy="50" r="25" stroke-width="2"/><circle cx="50" cy="50" r="19" stroke-width="1"/></g><path d="M50 18l6 26 26 6-26 6-6 26-6-26-26-6 26-6Z" fill="url(#kbKim)"/><path d="M50 18v32H18l26 6ZM50 82V50h32l-26-6Z" fill="#2a1604" opacity=".45"/><circle cx="50" cy="50" r="4.5" fill="#1a0c04" stroke="#ffe08a" stroke-width="1.4"/></svg>`;
/*{DEV*/// O an toan: ruong vang mo nap (khung chu du an gui, nguon/thap_kho.py): dai 11 khung 128 x 128, hien khung mo to nhat
const kbRuong = () => '<svg class="kb-ruong" viewBox="0 0 128 128" aria-hidden="true"><image href="assets/generated/cadev/lop/kbruong.webp" x="-1280" width="1408" height="128"/></svg>';
/*LIVE:}*/
function kbTile(g, i, fresh) {
  const opened = g && g.open.includes(i), trap = g && g.done && g.traps.includes(i), show = g && (opened || g.done);
  const face = !show ? '' : trap ? (g.traps.indexOf(i) % 2 ? kbWhirl() : kbCrab()) : /*{DEV*/kbRuong() || /*LIVE:}*/kbGemArt();
  const cls = [show && 'shown', trap && 'trap', show && !opened && 'rest', i === fresh && 'flip', g && g.done && i !== fresh && !opened && 'late', g && g.hit === i && 'boom'].filter(Boolean).join(' ');
  const label = !show ? 'ô chưa lật' : trap ? 'bẫy' : 'ngọc';
  return `<button class="kb-tile ${cls}" data-kb="${i}" style="--d:${(i % 5 + Math.floor(i / 5)) * 45}ms" aria-label="Hàng ${Math.floor(i / 5) + 1} cột ${i % 5 + 1}: ${label}" ${!g || g.done || opened ? 'disabled' : ''}><span><i class="kb-front">${kbSand()}</i><i class="kb-back">${face}</i></span></button>`;
}
const kbO = i => document.querySelector(`[data-kb="${i}"]`);
// Manh da tung len, roi ngoc loe sang hoac bay bung ra
function kbDien(i, r, g) {
  const o = kbO(i);
  hdNo(o, { mau: HD_BUI, n: 16, luc: 74, to: 9, vong: false });
  if (r === 'trap') { hdSau(260, () => { hdNo(kbO(i), { mau: HD_LUA, n: 32, luc: 170, to: 12 }); hdRung('.kb-board', 13, 460); hdNay(kbO(i), 1.7); }); return; }
  hdSau(280, () => { hdNo(kbO(i), { mau: ['#fff', '#8ffff0', '#2fd0c8'], n: 12, luc: 62 }); hdNay(kbO(i), 1.18); });
  /*{DEV*/if (!hdTat()) o?.querySelector('.kb-ruong image')?.animate([{ transform: 'translateX(1280px)' }, { transform: 'translateX(0px)' }], { duration: 520, delay: 220, fill: 'backwards', easing: 'steps(11, jump-none)' });
  /*LIVE:}*/if (r === 'gem') hdSau(300, () => { hdBay(kbGemArt(), kbO(i), hdDiem(...hdTam(hdO('#kbTake')), 22), { ms: 380, xoay: -90, mo: true, xong: () => hdNay('#kbTake', 1.08) }); });
  hdNay('.kb-info span:last-child', 1.15, 350);
}
// Mang ngoc ve: tung vien da mo bay ve vi, chi khi nhan nhieu hon dat
function kbVe(g) {
  if (g.back <= g.bet) return;
  g.open.slice(-12).forEach((i, k) => { hdNay(kbO(i), 1.25, k * 45); hdBay(kbGemArt(), kbO(i), hdDiem(...hdTam(hdO(HD_VI)), 20), { ms: 480, cho: 80 + k * 45, xoay: 180, cong: 70, mo: true }); });
  hdChip('.kb-board', HD_VI, { n: 7, gia: g.bet, cho: 260 });
}
PLAY.khobau = (msg = '', fresh = -1) => {
  onLeave ||= hdDon;
  const g = w.live.khobau, on = g && !g.done, n = on ? g.n : kbN, k = on ? g.open.length : 0;
  if (!msg) msg = on ? (k ? `Đang giữ ${fmt(kbPot(g))} chip (x${(kbMul(n, k) / 100).toFixed(2)})` : 'Lật một ô trên đảo')
    : !g ? 'Chọn số bẫy, chọn mức rồi lên đảo' : g.hit >= 0 ? `Trúng bẫy! ${outcome(-g.bet)}` : `Mang về ${g.open.length} viên ngọc. ${outcome(g.back - g.bet)}`;
  const next = (kbMul(n, k + 1) / 100).toFixed(2);
  $('body').innerHTML = `<h2>Đảo Kho Báu</h2>${balance()}<div class="kb-info"><span>Bẫy <b>${n}</b></span><span>${on ? 'Ô kế tiếp' : 'Ô đầu tiên'} <b>x${next}</b></span></div>
    <div class="kb-board ${g && g.done && g.hit >= 0 && fresh >= 0 ? 'quake' : ''}">${Array.from({ length: 25 }, (_, i) => kbTile(g, i, fresh)).join('')}</div><p class="msg" aria-live="polite">${msg}</p>
    ${on ? `<button class="go alt kb-btn" id="kbTake" ${k ? '' : 'disabled'}>${k ? `Lấy ${fmt(kbPot(g))} chip` : 'Lật ít nhất một ô'}</button>`
    : `<div class="lv" aria-label="Số bẫy">${KB_TRAPS.map(t => `<button data-lv="${t}" aria-pressed="${t === kbN}">${t} bẫy</button>`).join('')}</div>${chipsRow()}<button class="go kb-btn" id="kbGo">Lên đảo</button>`}
    <p class="rule">Đảo có 25 ô, trong đó ${n} ô là bẫy (cua dữ hoặc sóng xoáy), chọn ngẫu nhiên lúc bắt đầu. Mỗi ô ngọc làm hệ số tăng: 0,96 chia cho cơ hội sống sót tới đó, làm tròn xuống. Dừng lúc nào cũng được; trúng bẫy mất mức đặt. Lật hết ô ngọc thì tự lấy thưởng.</p>`;
  if (on) {
    $('kbTake').onclick = () => { if (kbCash()) kbLay(); };
    document.querySelectorAll('[data-kb]').forEach(b => b.onclick = () => {
      const i = +b.dataset.kb, r = kbOpen(i);
      if (r) kbLat(i, r);
    });
  } else {
    onStake(() => PLAY.khobau(msg));
    document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { kbN = +b.dataset.lv; PLAY.khobau(); });
    $('kbGo').onclick = () => {
      if (!kbStart(stake, kbN)) return PLAY.khobau(need);
      kbChia(hdO(hdChon()));
    };
  }
};
// Cac ham dien cua Kho Bau (van o w.live.khobau): dung chung voi van do may chu giu (g/choi.js). tu: cho chip bay di
function kbChia(tu) {
  hdDon(); PLAY.khobau(); window.sfx?.('deal', .6);
  hdChip(tu, '.kb-board', { n: 4, ms: 320, nay: false });
  // Cat trai ra: tung o roi xuong theo duong cheo
  if (!hdTat()) document.querySelectorAll('.kb-tile').forEach((e, i) => hdDien2(e, [{ translate: '0px -60px', scale: .3, rotate: '-20deg', opacity: 0 }, { translate: '0px 4px', scale: 1.08, rotate: '3deg', opacity: 1, offset: .7 }, { translate: '0px 0px', scale: 1, rotate: '0deg', opacity: 1 }], { duration: 300, delay: (i % 5 + Math.floor(i / 5)) * 45, easing: 'ease-out' }));
}
function kbLat(i, r) {
  const g = w.live.khobau;
  if (g.done) hdDon();
  PLAY.khobau('', i); kbDien(i, r, g);
  if (r === 'all') hdSau(420, () => kbVe(g));
  if (r === 'trap') { window.sfx?.('trap'); celebrate(-g.bet, g.bet); }
  else if (r === 'all') celebrate(g.back - g.bet, g.bet);
  else window.sfx?.('gem', g.open.length);
}
function kbLay() {
  const g = w.live.khobau;
  hdDon(); PLAY.khobau(); kbVe(g); celebrate(g.back - g.bet, g.bet);
}

// ===================== O game o sanh (160x160, ten tro che y > 122) =====================
ART.dieu = () => halo(92, 56, 74) +
  puff('<path d="M4 34q2-12 14-10 6-10 18-4 12-2 12 10 8 2 6 8H6Z" fill="#fff"/><path d="M112 104q2-10 13-8 5-9 17-4 12-1 13 10l-2 6h-38Z" fill="#fff"/>') +
  '<path d="M84 98Q62 108 52 92T30 98" stroke="#3d0b2e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M84 98Q62 108 52 92T30 98" stroke="#ffd23e" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  puff('<path d="M66 100l-11-9v16ZM66 100l11-6-2 15ZM44 92 33 85v15ZM44 92l10-7 1 15Z" fill="#2fe08a"/>') +
  `<g transform="translate(94 56) rotate(20)"><g class="wave"><path d="M0-52 42-6H0Z" ${rg('#fff39a', '#ffa400')} ${OL}/><path d="M0-52-42-6H0Z" ${rg('#ff8a94', '#d8102e')} ${OL}/><path d="M0 46-42-6H0Z" ${rg('#fff39a', '#ffa400')} ${OL}/><path d="M0 46 42-6H0Z" ${rg('#ff8a94', '#d8102e')} ${OL}/>${gl(-17, -26, 4, 10, 45)}${eye(-13, -10, 10)}${eye(13, -10, 10, -1)}${smile(0, 8, 11)}${blush(-24, 6)}${blush(24, 6)}</g></g>` +
  // chim se ban dong hanh
  `<g transform="translate(34 62)"><g class="mas"><path class="wing" d="M-14-4Q-32-18-30 4-22 14-10 10Z" ${rg('#c8824a', '#6a3010')} ${OL}/><ellipse rx="19" ry="18" ${rg('#f0b878', '#9a5224')} ${OL}/><ellipse cy="8" rx="12" ry="9" fill="#ffe6c8"/><path d="M-4-18q2-10 10-10-4 4-2 9" ${LINE}/>${eye(-6, -5, 6)}${eye(8, -5, 6, -1)}<path d="M-3 3h10L2 10Z" ${rg('#ffe27a', '#ff8a1f')} ${OL}/></g></g>` +
  coin(20, 112, 11) + coin(142, 80, 9, 18) + spark(24, 20, 9) + spark(146, 34, 8);
ART.khobau = () => halo(80, 58, 78) +
  '<path d="M132 108q-6-44 6-74" stroke="#3d0b2e" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M132 108q-6-44 6-74" stroke="#b2702c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
  `<path d="M139 34q-26-22-46 2 26-10 46-2Zm0 0q4-32 34-24-24 4-34 24Zm0 0q22-6 26 24-10-22-26-24Z" ${rg('#7dffa0', '#0a7a4a')} ${OL}/>` +
  // vet bien
  `<g transform="translate(70 52)"><g class="mas"><path d="M-6-30Q-14-54 2-48 4-60 14-48 28-50 16-28Z" ${rg('#ffe27a', '#ff8a1f')} ${OL}/><path class="wing" d="M-30 6Q-54 10-48 36-30 38-20 26Z" ${rg('#7ab0ff', '#1a3ac8')} ${OL}/><path class="wing" d="M30 6q24 4 18 30-18 2-28-10Z" ${rg('#7ab0ff', '#1a3ac8')} ${OL}/><ellipse rx="34" ry="33" ${rg('#8affb0', '#0a9a5a')} ${OL}/><ellipse cx="-13" cy="0" rx="14" ry="15" fill="#fff6e0"/>${eye(-13, -1, 9)}<path d="M-30-14 34 2" stroke="#170a2a" stroke-width="3"/><ellipse cx="14" cy="-2" rx="10" ry="9" fill="#170a2a" ${OL}/><path d="M-9 10Q4 2 16 12 18 26 4 34 6 24-2 22-10 20-9 10Z" ${rg('#ffd23e', '#f0701a')} ${OL}/><path d="M-34-16Q-30-42 0-42T34-16Q0-28-34-16Z" ${rg('#ff7a8c', '#c8102e')} ${OL}/><circle cy="-30" r="5" fill="#fff"/><circle cx="-18" cy="-27" r="3" fill="#fff"/><circle cx="18" cy="-27" r="3" fill="#fff"/></g></g>` +
  coin(38, 90, 11) + coin(98, 88, 12, 18) + coin(56, 86, 10, 8) +
  puff('<path d="M32 94h80v28q0 5-5 5H37q-5 0-5-5Z" fill="#b2541c"/><path d="M28 90h88v11H28Z" fill="#ffc62e"/><path d="M40 100h9v24h-9ZM95 100h9v24h-9Z" fill="#ffc62e"/><rect x="62" y="94" width="20" height="21" rx="6" fill="#ffd95e"/>') + '<circle cx="72" cy="102" r="3.5" fill="#5a2400"/><path d="M72 103v7" stroke="#5a2400" stroke-width="3"/>' +
  `<path d="M18 104l8-10h16l8 10-16 18Z" ${rg('#c8fff4', '#0fa8c8')} ${OL}/><path d="M104 108l6-8h12l6 8-12 14Z" ${rg('#ffc4ec', '#c02aa0')} ${OL}/>` + bcAt('cua', 116, 90, 40) + spark(22, 28, 10) + spark(118, 62, 8) + spark(34, 112, 6);
