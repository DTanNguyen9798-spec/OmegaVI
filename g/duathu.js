// Dua Thu (duathu): sau con thu dua, dat vao con ve nhat (dat duoc nhieu con). Thu hang chot truoc, duong dua chi dien lai.
// Co hoi ve nhat la trong so tren 100; he so la tong nhan lai (gom ca tien dat). Moi cua deu tra duoi 100% nen dat kieu gi cung duoi 100%.
// Thu vat tu ve bang canvas, co khop chan, co, dau, duoi; khong dung hinh ngoai.
const DT = [ // [ma, ten, trong so, he so goc]
  ['bao', 'Báo Đốm', 30, 3.2], ['ngua', 'Ngựa Ô', 24, 4], ['soi', 'Sói Xám', 18, 5.3], ['huou', 'Hươu Sừng', 14, 6.8], ['ho', 'Hổ Vằn', 9, 10.6], ['bo', 'Bò Tót', 5, 19.2]];
const DT_HE = Object.fromEntries(DT.map(x => [x[0], x[3]])); // muc dang ap (quan tri co the doi qua g/tile.js)
const dtTen = k => DT.find(x => x[0] === k)[1];
let dtBets = {}, dtVan = null, dtNhanh = false, dtBan = false, dtTok = 0, dtKhung = 0, dtXong = null;
const dtSo = x => String(+x.toFixed(2)).replace('.', ',');

// Thu hang: rut lan luot khong lap, moi lan theo trong so cua cac con con lai. Phan tu dau la con ve nhat
function dtRut(r = rnd) {
  const con = DT.map(x => [x[0], x[2]]), thu = [];
  while (con.length) {
    let x = r(con.reduce((s, c) => s + c[1], 0)), i = 0;
    while (x >= con[i][1]) x -= con[i++][1];
    thu.push(con.splice(i, 1)[0][0]);
  }
  return thu;
}
const dtTra = (b, thu) => b[thu[0]] ? tron(b[thu[0]] * DT_HE[thu[0]]) : 0;
// Quang duong (0..1) khi da chay phan s cua thoi gian ve dich. Luon tang, cham 1 dung luc s = 1 nen thu tu qua dich dung bang thu hang
const dtDuong = (s, pha) => s < 1 ? s + .06 * Math.sin(Math.PI * s) * Math.sin(9 * s + pha) : s;
// Giay ve dich cua tung con theo thu hang
const dtGiay = (thu, nhanh) => Object.fromEntries(thu.map((k, i) => [k, (nhanh ? 2.4 : 4.8) + i * (nhanh ? .12 : .24)]));

// ===== Hinh con thu. He truc: mui huong sang phai, mat dat y = 0, di len la am. Than dai chung 100 don vi =====
const DT_DANG = {
  bao: { mau: ['#e6b35c', '#b9792c', '#f4dfae'], chan: 34, than: 15, co: 17, goc: -.5, dau: 'meo', duoi: 'dai', van: 'dom', mong: '#8a5a22' },
  ngua: { mau: ['#4a3a36', '#1c1412', '#6d564c'], chan: 46, than: 19, co: 30, goc: -.95, dau: 'ngua', duoi: 'bom', van: 'bom', mong: '#0c0807' },
  soi: { mau: ['#9aa0a8', '#575d68', '#d8d6cf'], chan: 33, than: 15, co: 17, goc: -.55, dau: 'soi', duoi: 'xu', van: 'gay', mong: '#2c2f36' },
  huou: { mau: ['#b9783f', '#7a461f', '#ecd3ab'], chan: 46, than: 15, co: 30, goc: -1.1, dau: 'huou', duoi: 'ngan', van: 'bung', mong: '#2a170b' },
  ho: { mau: ['#e27f25', '#a84c0e', '#f6e4c4'], chan: 33, than: 18, co: 15, goc: -.35, dau: 'meo', duoi: 'dai', van: 'soc', mong: '#7a3a0c' },
  bo: { mau: ['#6e3b2a', '#32160f', '#8d5a42'], chan: 30, than: 23, co: 13, goc: .06, dau: 'bo', duoi: 'chum', van: 'u', mong: '#140a06' },
};
const dtCong = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
// Khop giua cua chan hai doan (goc -> ban chan), gap ve phia `phia`
function dtKhop(a, b, l1, l2, phia) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(l1 + l2 - .01, Math.max(Math.abs(l1 - l2) + .01, Math.hypot(dx, dy) || .01));
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), g = Math.atan2(dy, dx) - phia * Math.atan2(h, x);
  return dtCong(a, g, l1);
}
// Doan chan thuon: rong r1 o dau, r2 o cuoi
function dtDoan(c, a, b, r1, r2, mau) {
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  c.fillStyle = mau; c.beginPath();
  c.moveTo(...dtCong(a, g, r1)); c.lineTo(...dtCong(b, g, r2)); c.lineTo(...dtCong(b, g + Math.PI, r2)); c.lineTo(...dtCong(a, g + Math.PI, r1)); c.fill();
  c.beginPath(); c.arc(a[0], a[1], r1, 0, 7); c.arc(b[0], b[1], r2, 0, 7); c.fill();
}
// ph: pha cua chan (0..1). chay: 0 dung yen, 1 phi het toc luc
function dtChan(c, d, goc, ph, truoc, chay, mau, xa) {
  const cham = .34, buoc = d.chan * .62, p = ((ph % 1) + 1) % 1;
  let x, y = 0, gap = 0;
  if (p < cham) x = buoc * (1 - 2 * p / cham);
  else { const u = (p - cham) / (1 - cham), e = u * u * (3 - 2 * u); x = buoc * (2 * e - 1); y = -d.chan * .42 * Math.sin(Math.PI * u); gap = Math.sin(Math.PI * u); }
  const chan = [goc[0] + (truoc ? 3 : -2) + x * chay, y * chay], co = truoc ? -1.55 - gap * chay * 1.1 : -1.95 - gap * chay * .5; // co chan
  const dai = d.chan * .24, mat = dtCong(chan, co, dai), tong = d.chan - goc.dui;
  const goi = dtKhop(goc, mat, d.chan * .5 + (truoc ? 0 : 2), Math.max(tong, d.chan * .44), truoc ? -1 : 1);
  const m = d.than;
  dtDoan(c, goc, goi, m * (truoc ? .36 : .5), m * .2, mau);
  dtDoan(c, goi, mat, m * .2, m * .13, mau);
  dtDoan(c, mat, chan, m * .13, m * .12, mau);
  c.fillStyle = d.mong; c.beginPath();
  if (d.dau === 'ngua' || d.dau === 'huou' || d.dau === 'bo') { c.moveTo(chan[0] - m * .14, chan[1] - m * .2); c.lineTo(chan[0] + m * .17, chan[1] - m * .2); c.lineTo(chan[0] + m * .27, chan[1] + 1); c.lineTo(chan[0] - m * .17, chan[1] + 1); }
  else c.ellipse(chan[0] + m * .09, chan[1] - m * .07, m * .24, m * .14, 0, 0, 7);
  c.fill();
  if (xa) return;
  c.strokeStyle = '#00000040'; c.lineWidth = .8; c.beginPath(); c.moveTo(goc[0] - m * (truoc ? .3 : .44), goc[1] + 2); c.quadraticCurveTo(goi[0] - m * .3, goi[1] - 3, goi[0] - m * .18, goi[1]); c.lineTo(mat[0] - m * .12, mat[1]); c.stroke();
  c.strokeStyle = '#ffffff30'; c.lineWidth = .7; c.beginPath(); c.moveTo(goi[0] + m * .1, goi[1]); c.lineTo(mat[0] + m * .1, mat[1]); c.stroke();
}
function dtDuoi(c, d, goc, ph, chay) {
  const n = 7, l = d.duoi === 'ngan' ? 2 : d.duoi === 'xu' ? 4.6 : d.duoi === 'bom' ? 5 : 5.6, ds = [goc];
  let p = goc, a = d.duoi === 'ngan' ? -2.3 : d.duoi === 'chum' ? 2.3 : Math.PI - .15 + (1 - chay) * -.7;
  for (let i = 0; i < n; i++) {
    a += Math.sin(ph * 6.283 - i * .75) * (.06 + .1 * chay) + (d.duoi === 'dai' ? (i > 3 ? .2 : -.04) : d.duoi === 'bom' ? -.1 : 0);
    ds.push(p = dtCong(p, a, l));
  }
  if (d.duoi === 'bom') { // chum long ngua bay
    for (let j = -3; j <= 3; j++) {
      c.strokeStyle = j % 2 ? d.mau[1] : '#3b2a24'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(...goc);
      for (let i = 1; i <= n; i++) c.lineTo(ds[i][0], ds[i][1] + j * i * .45 + Math.sin(ph * 6.283 - i + j) * i * .22);
      c.stroke();
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    const t = i / n, r = d.duoi === 'xu' ? 2 + 4 * Math.sin(Math.PI * (t * .85 + .12)) : d.duoi === 'chum' ? (i > 4 ? 3.4 : 1.3) : d.duoi === 'ngan' ? 3.4 - i * .4 : 3.3 - i * .28;
    dtDoan(c, ds[i], ds[i + 1], r, r * .92, d.van === 'soc' && i % 2 ? '#2a1206' : d.duoi === 'chum' && i > 4 ? '#140a06' : i > 5 && d.dau !== 'soi' ? d.mau[1] : d.mau[0]);
  }
}
function dtDau(c, d, at, goc, ph) {
  c.save(); c.translate(...at); c.rotate(goc);
  const k = d.than / 17, [sang, toi, bung] = d.mau;
  c.scale(k, k);
  const to = (mau, p) => { c.fillStyle = mau; c.beginPath(); p(); c.closePath(); c.fill(); };
  const tai = (x, y, cao, mau) => to(mau, () => { const r = Math.sin(ph * 12.6) * .8; c.moveTo(x - 3, y); c.quadraticCurveTo(x - 4 + r, y - cao, x - 1 + r, y - cao - 1); c.quadraticCurveTo(x + 3, y - cao * .6, x + 3, y + 1); });
  const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, sang); g.addColorStop(1, toi);
  if (d.dau === 'meo') {
    tai(-1, -7, 6, toi);
    to(g, () => { c.moveTo(-6, -2); c.quadraticCurveTo(-4, -11, 6, -9); c.quadraticCurveTo(14, -7, 17, -2); c.quadraticCurveTo(18, 3, 13, 5); c.quadraticCurveTo(6, 10, -3, 7); });
    to(bung, () => { c.moveTo(7, 0); c.quadraticCurveTo(15, -1, 17, 2); c.quadraticCurveTo(13, 6, 4, 8); c.quadraticCurveTo(2, 3, 7, 0); });
    to('#1c0d06', () => { c.moveTo(14.5, -3.6); c.lineTo(18, -2.4); c.lineTo(16, -.4); });
    if (d.van === 'soc') { c.strokeStyle = '#2a1206'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-1, -8); c.lineTo(2, -4); c.moveTo(3, -9); c.lineTo(5, -5.5); c.moveTo(-4, 1); c.lineTo(3, 2); c.stroke(); }
    else { c.fillStyle = '#3a2108'; for (const [x, y] of [[-2, -5], [2, -7], [1, -1], [-3, 2], [6, -7]]) { c.beginPath(); c.arc(x, y, .9, 0, 7); c.fill(); } }
  } else if (d.dau === 'soi') {
    tai(-2, -5, 10, toi);
    to(g, () => { c.moveTo(-6, -1); c.quadraticCurveTo(-3, -10, 6, -7); c.lineTo(21, -1.5); c.quadraticCurveTo(22, 1.5, 19, 2.5); c.lineTo(8, 4.5); c.quadraticCurveTo(2, 9, -5, 6); });
    to(bung, () => { c.moveTo(-4, 3); c.lineTo(8, 1.5); c.lineTo(19, 2.5); c.lineTo(7, 5.5); c.lineTo(0, 7.5); });
    to('#14161a', () => c.arc(20.6, -.8, 1.7, 0, 7));
    tai(1, -6, 9, sang);
  } else if (d.dau === 'ngua') {
    tai(-2, -6, 9, toi);
    to(g, () => { c.moveTo(-6, -3); c.quadraticCurveTo(0, -10, 6, -6); c.lineTo(20, 2); c.quadraticCurveTo(24, 6, 21, 10); c.quadraticCurveTo(16, 11, 13, 8); c.quadraticCurveTo(5, 7, -3, 7); });
    to(bung, () => { c.moveTo(16, 3); c.quadraticCurveTo(23, 4, 21, 10); c.quadraticCurveTo(16, 11, 14, 8); });
    to('#050303', () => c.ellipse(20, 6.5, 1.1, 1.6, .5, 0, 7));
    tai(2, -6, 9, sang);
  } else if (d.dau === 'huou') {
    c.strokeStyle = '#d9c7a0'; c.lineCap = 'round';
    for (const [lech, dam] of [[-4, 1.5], [1, 2.1]]) {
      c.lineWidth = dam; c.beginPath(); c.moveTo(lech, -6); c.quadraticCurveTo(lech - 4, -18, lech - 13, -22);
      c.moveTo(lech - 2.5, -14); c.lineTo(lech + 4, -21); c.moveTo(lech - 7, -19); c.lineTo(lech - 6, -27); c.stroke();
    }
    tai(-4, -4, 9, toi);
    to(g, () => { c.moveTo(-5, -2); c.quadraticCurveTo(0, -9, 6, -5); c.lineTo(17, 1); c.quadraticCurveTo(19, 4, 16, 6); c.quadraticCurveTo(7, 7, -3, 6); });
    to(bung, () => { c.moveTo(9, 2); c.lineTo(17, 3.5); c.quadraticCurveTo(13, 7, 7, 6); });
    to('#1a0e06', () => c.arc(16.8, 2, 1.6, 0, 7));
  } else {
    const sung = (mau, dx, dy) => to(mau, () => { c.moveTo(dx - 3, dy - 7); c.quadraticCurveTo(dx + 6, dy - 11, dx + 8, dy - 21); c.quadraticCurveTo(dx + 12, dy - 7, dx + 2, dy - 3); });
    sung('#8d8270', 4, 1);
    to(g, () => { c.moveTo(-8, -5); c.quadraticCurveTo(0, -11, 8, -6); c.lineTo(15, 5); c.quadraticCurveTo(17, 11, 11, 12); c.quadraticCurveTo(0, 13, -7, 8); });
    to(bung, () => c.ellipse(12, 8.5, 4.6, 3.6, .3, 0, 7));
    to('#120805', () => c.arc(13.5, 8, 1, 0, 7));
    tai(-7, -4, 5, toi);
    sung('#e9dfc4', -1, 0);
  }
  // mat: nho, sac
  c.fillStyle = d.dau === 'bo' ? '#ffb13a' : d.dau === 'soi' ? '#ffd24a' : d.dau === 'meo' ? '#e8d25a' : '#c98a3a';
  c.beginPath(); c.ellipse(5.5, -3, 2.1, 1.1, .3, 0, 7); c.fill();
  c.fillStyle = '#0a0402'; c.beginPath(); c.arc(6, -3, .8, 0, 7); c.fill();
  c.strokeStyle = '#120804'; c.lineWidth = .9; c.beginPath(); c.moveTo(2.6, -4.6); c.lineTo(8.8, -3.4); c.stroke();
  c.restore();
}
// Ve mot con: (0, 0) la diem tren mat dat duoi giua than. pha tang dan theo thoi gian
function dtVeThu(c, ma, pha, chay) {
  const d = DT_DANG[ma], [sang, toi, bung] = d.mau, w = 6.283 * pha;
  const co = Math.sin(w + .6) * chay, nhun = (Math.sin(w * 1 - .9) * 2.6) * chay + Math.sin(w) * .5 * (1 - chay); // than co duoi, nhun
  const y = -d.chan - d.than * .25 + nhun, m = d.than, meo = d.dau === 'meo' || d.dau === 'soi', dan = meo ? 6 : 2.5;
  const mong = [-30 - co * dan, y + co * 2.4], vai = [27 + co * dan, y - co * 2.4 + (ma === 'bo' ? -2 : 0)];
  const hong = [mong[0] + 3, mong[1] + m * .2], nach = [vai[0] - 2, vai[1] + m * .25];
  hong.dui = -y - d.chan + m * .2; nach.dui = -y - d.chan + m * .25;
  const nghieng = Math.sin(w + 1.8) * .09 * chay + Math.sin(w) * .025;
  const goc = [vai[0] + 3, vai[1] - m * .35], coDau = dtCong(goc, d.goc + nghieng + (1 - chay) * -.06, d.co);
  c.save(); c.lineJoin = 'round';
  c.fillStyle = '#0007'; c.beginPath(); c.ellipse(0, 2, 40 + co * 4, 3.6, 0, 0, 7); c.fill();
  // chan phia xa (toi hon), roi duoi, than, co, dau, chan gan
  dtChan(c, d, Object.assign([hong[0] + 4, hong[1]], { dui: hong.dui }), pha + .12, false, chay, toi, true);
  dtChan(c, d, Object.assign([nach[0] + 4, nach[1]], { dui: nach.dui }), pha + .62, true, chay, toi, true);
  dtDuoi(c, d, [mong[0] - m * .5, mong[1] - m * .3], pha, chay);
  const g = c.createLinearGradient(0, y - m, 0, y + m);
  g.addColorStop(0, sang); g.addColorStop(.55, sang); g.addColorStop(1, toi);
  const lung = ma === 'bo' ? m * .55 : 0, vong = co * (meo ? 4 : 1.5);
  const veThan = () => {
    c.beginPath();
    c.moveTo(mong[0] - m * .62, mong[1] - m * .15);
    c.quadraticCurveTo(mong[0] - m * .25, mong[1] - m * .85, mong[0] + m * .55, mong[1] - m * .62);
    c.bezierCurveTo(-8, y - m * .38 + vong, 8, y - m * .5 + vong - lung * .4, vai[0] - m * .25, vai[1] - m * .72 - lung);
    c.quadraticCurveTo(vai[0] + m * .5, vai[1] - m * .75 - lung * .5, vai[0] + m * .72, vai[1] - m * .05);
    c.quadraticCurveTo(vai[0] + m * .65, vai[1] + m * .66, vai[0] - m * .1, vai[1] + m * .72);
    c.bezierCurveTo(8, y + m * .85 + vong * .6, -10, y + m * (meo ? .28 : .6) + vong * .6, mong[0] + m * .2, mong[1] + m * .55);
    c.quadraticCurveTo(mong[0] - m * .6, mong[1] + m * .55, mong[0] - m * .62, mong[1] - m * .15);
  };
  veThan(); c.fillStyle = g; c.fill();
  // co
  const huong = Math.atan2(coDau[1] - goc[1], coDau[0] - goc[0]) + 1.5708;
  c.fillStyle = sang; c.beginPath();
  c.moveTo(...dtCong([goc[0] - 7, goc[1] + 1], huong, -m * .3)); c.quadraticCurveTo(...dtCong([(goc[0] + coDau[0]) / 2, (goc[1] + coDau[1]) / 2], huong, -m * .48), ...dtCong(coDau, huong, -m * .34));
  c.lineTo(...dtCong(coDau, huong, m * .36)); c.quadraticCurveTo(...dtCong([(goc[0] + coDau[0]) / 2, (goc[1] + coDau[1]) / 2], huong, m * .52), vai[0] + m * .5, vai[1] + m * .35); c.lineTo(vai[0] - m * .5, vai[1]); c.fill();
  // hoa van trong than
  c.save(); veThan(); c.clip();
  c.fillStyle = bung; c.globalAlpha = .85; c.beginPath(); c.ellipse(2, y + m * (d.van === 'u' ? 1.2 : .92) + vong * .5, 34, m * .48, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  if (d.van === 'soc') {
    c.fillStyle = '#2a1206';
    for (let i = -34; i <= 34; i += 9) { c.beginPath(); c.moveTo(i - 3, y - m); c.quadraticCurveTo(i + 4, y - m * .2, i - 1, y + m * .55); c.quadraticCurveTo(i + 1, y - m * .2, i + 1.5, y - m); c.fill(); }
  } else if (d.van === 'dom') {
    c.strokeStyle = '#3a2108'; c.lineWidth = 1.5;
    for (let i = 0; i < 38; i++) { const x = -38 + (i * 29) % 76 + (i % 3), v = y - m * .7 + (i * 11) % (m * 1.25); c.beginPath(); c.arc(x, v, 1 + (i % 3) * .45, i, i + 4.4); c.stroke(); }
  } else if (d.van === 'gay') {
    c.fillStyle = toi; c.globalAlpha = .75; c.beginPath(); c.ellipse(-2, y - m * .72 + vong, 36, m * .4, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  // khoi co dui, bap vai: vet sang mem tan dan, khong co vien
  for (const [x, v, r] of [[mong[0] + 2, mong[1], m * .95], [vai[0] - 3, vai[1], m * .85]]) {
    const bong = c.createRadialGradient(x - 2, v - r * .4, 0, x - 2, v - r * .4, r); bong.addColorStop(0, '#ffffff2a'); bong.addColorStop(1, '#ffffff00');
    c.fillStyle = bong; c.beginPath(); c.arc(x - 2, v - r * .4, r, 0, 7); c.fill();
  }
  c.restore();
  c.strokeStyle = '#fff3d055'; c.lineWidth = .9; c.beginPath(); // vien sang den san van dong
  c.moveTo(mong[0] - m * .45, mong[1] - m * .52); c.quadraticCurveTo(mong[0] - m * .2, mong[1] - m * .85, mong[0] + m * .55, mong[1] - m * .62); c.bezierCurveTo(-8, y - m * .38 + vong, 8, y - m * .5 + vong - lung * .4, vai[0] - m * .25, vai[1] - m * .72 - lung); c.stroke();
  if (d.van === 'bom' || d.van === 'gay') { // bom ngua, long gay soi
    c.strokeStyle = d.van === 'bom' ? '#0e0807' : toi; c.lineWidth = d.van === 'bom' ? 2.4 : 1.8; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const t = i / 8, x = goc[0] - 9 + (coDau[0] - goc[0] + 8) * t, v = goc[1] - m * .32 + (coDau[1] - goc[1]) * t, l = d.van === 'bom' ? 11 : 4;
      c.beginPath(); c.moveTo(x, v); c.quadraticCurveTo(x - l * .5, v - 2, x - l, v + 2 + Math.sin(w * 2 - i) * 2.4 * chay + (1 - chay) * 5); c.stroke();
    }
  }
  dtDau(c, d, coDau, nghieng * 1.4 + (ma === 'bo' ? .12 : 0), pha);
  dtChan(c, d, hong, pha, false, chay, d.mau[0], false);
  dtChan(c, d, nach, pha + .5, true, chay, d.mau[0], false);
  c.restore();
}

// ===== Duong dua: san dem, khan dai, den pha, lan dat, vach dich =====
function dtVeSan(c, W, H, cuon) {
  const tr = H * .24;
  const troi = c.createLinearGradient(0, 0, 0, tr); troi.addColorStop(0, '#05060f'); troi.addColorStop(1, '#1a1830'); c.fillStyle = troi; c.fillRect(0, 0, W, tr);
  c.fillStyle = '#0d0b16'; c.fillRect(0, tr * .34, W, tr * .66);
  for (let i = 0; i < 90; i++) { // khan gia, den dien thoai
    const x = ((i * 67.3 - cuon * .16) % (W + 20) + W + 20) % (W + 20) - 10, y = tr * .4 + (i * 29) % (tr * .48);
    c.fillStyle = i % 11 ? '#8a6a5a55' : '#ffe9a8cc'; c.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 4; i++) { // cot den pha
    const x = ((i * W / 3 - cuon * .1) % (W * 4 / 3) + W * 4 / 3) % (W * 4 / 3) - W / 6;
    const s = c.createRadialGradient(x, tr * .18, 1, x, tr * .18, H * .3); s.addColorStop(0, '#fff6d8aa'); s.addColorStop(.12, '#ffe9a83a'); s.addColorStop(1, '#ffe9a800');
    c.fillStyle = s; c.fillRect(x - H * .3, 0, H * .6, H * .5);
    c.fillStyle = '#3a3550'; c.fillRect(x - 1, tr * .18, 2, tr * .82);
    c.fillStyle = '#fffbe8'; for (let j = -2; j <= 2; j++) c.fillRect(x + j * 3 - 1, tr * .14, 2, 4);
  }
  const dat = c.createLinearGradient(0, tr, 0, H); dat.addColorStop(0, '#4a2a17'); dat.addColorStop(1, '#8a5229'); c.fillStyle = dat; c.fillRect(0, tr, W, H - tr);
  c.fillStyle = '#c9b48a'; c.fillRect(0, tr - 2, W, 2.5);
  for (let x = -(cuon * .7 % 26); x < W; x += 26) c.fillRect(x, tr - 9, 2, 8);
  c.fillRect(0, tr - 9, W, 1.5);
  c.fillStyle = '#e9c58a30';
  for (let i = 0; i < 70; i++) { const y = tr + 3 + (i * 37) % (H - tr - 4), sau = (y - tr) / (H - tr), x = ((i * 91.7 - cuon * (.6 + sau)) % (W + 30) + W + 30) % (W + 30) - 15; c.fillRect(x, y, 4 + sau * 9, 1.2); }
}
function dtKich(cv) { // co canvas that theo co hien tren man, toi da 2 diem anh
  const k0 = Math.min(2, window.devicePixelRatio || 1), k = window.DH?.dprTro?.(k0) ?? k0, W = cv.clientWidth || 340, H = cv.clientHeight || 230;
  if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
  const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0);
  return [c, W, H];
}
// t: giay tu luc xuat phat (null: dang cho o vach), now: dong ho cho dong tac tai cho
function dtVeDua(cv, van, t, now) {
  const [c, W, H] = dtKich(cv), dua = t !== null && van, tr = H * .24;
  const lan = (H - tr - 6) / DT.length, co = Math.min(W / 420, lan / 36), dau = 46 * co + 6, dich = W - Math.max(46, W * .13);
  const toc = W * 1.3, cuon = dua ? toc * Math.min(t, van.het) : 0;
  c.clearRect(0, 0, W, H); dtVeSan(c, W, H, cuon);
  for (let y = 0, o = 5; tr + y < H; y += o) for (let i = 0; i < 2; i++) { c.fillStyle = (y / o + i) % 2 ? '#f4efe2' : '#17130f'; c.globalAlpha = .8; c.fillRect(dich + i * o, tr + y, o, o); }
  c.globalAlpha = 1;
  DT.forEach(([ma], i) => {
    const day = tr + lan * (i + 1), sau = .86 + .28 * i / (DT.length - 1), k = co * sau;
    let p = 0, chay = 0, xong = false;
    if (dua) { const s = t / van.giay[ma]; p = s < 1 ? dtDuong(s, van.pha[ma]) : 1 + .05 * (1 - Math.exp(-(s - 1) * 14)); chay = 1; xong = s >= 1; }
    const x = dau + p * (dich - 52 * k - dau), pha = dua ? t * (2.9 + i % 3 * .22) + i * .37 : now / 2600 + i * .31;
    if (chay) for (let j = 0; j < 7; j++) { // bui sau chan
      const u = (t * 3.4 + j / 7 + i * .13) % 1;
      c.fillStyle = `rgba(214,170,116,${.34 * (1 - u)})`; c.beginPath(); c.arc(x - (30 + u * 60) * k, day - (2 + u * 14 + j % 3 * 2) * k, (2 + u * 7) * k, 0, 7); c.fill();
    }
    c.save(); c.translate(x, day); c.scale(k, k); dtVeThu(c, ma, pha, chay); c.restore();
    c.fillStyle = dtBets[ma] || van?.cua?.[ma] ? '#ffd23e' : '#e9dcc0'; c.beginPath(); c.arc(8, day - 8, 6.5, 0, 7); c.fill();
    c.fillStyle = '#1a0d06'; c.font = '700 9px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, 8, day - 7.6);
    if (xong && van.thu[0] === ma) { c.fillStyle = '#ffd23e'; c.font = '700 13px Georgia,serif'; c.textAlign = 'right'; c.fillText('★ 1', dich - 5, day - lan * .5); }
  });
}
// Hinh con thu dung yen trong o cua
function dtVeMat(cv, ma) {
  const [c, W, H] = dtKich(cv), k = Math.min(W / 126, H / 100);
  c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2 - 2 * k, H - 6 * k); c.scale(k, k); dtVeThu(c, ma, .1, 0); c.restore();
}

function dtStop() {
  dtTok++; dtBan = false; dtXong = null;
  if (dtKhung) cancelAnimationFrame(dtKhung);
  dtKhung = 0;
}
// Vong ve: khi dang dua thi theo dong ho cua van, khong thi dung cho o vach (dau, duoi, tai van dong)
function dtChay(bat) {
  const tok = dtTok;
  const buoc = now => {
    const cv = $('dtSan');
    if (tok !== dtTok || !cv?.getContext || cv.isConnected === false) return;
    if (window.DH?.nghiKhung?.('duathu', now)) { dtKhung = requestAnimationFrame(buoc); return; }
    const t = bat === undefined ? (dtVan ? dtVan.het : null) : Math.max(0, (now - bat) / 1000);
    if (bat !== undefined && t >= dtVan.het) return dtXong?.();
    dtVeDua(cv, dtVan, t, now);
    if (bat !== undefined || !still()) dtKhung = requestAnimationFrame(buoc);
  };
  if (dtKhung) cancelAnimationFrame(dtKhung);
  dtKhung = requestAnimationFrame(buoc) || 0;
}

PLAY.duathu = (msg = 'Chạm vào con vật để đặt') => {
  const tong = Object.values(dtBets).reduce((a, b) => a + b, 0), khoa = dtBan ? ' disabled' : '';
  if (!dtBan) { if (dtKhung) cancelAnimationFrame(dtKhung); dtKhung = 0; dtTok++; }
  const cua = dtVan && !tong ? dtVan.cua : dtBets, dat = dtBan ? Object.values(cua).reduce((a, b) => a + b, 0) : tong, rtp = DT.map(([k, , p]) => p * DT_HE[k]);
  $('body').innerHTML = `<div class="dt-trai"><h2>Đua Thú</h2>${balance(dtBan ? w.chip - dtVan.che : w.chip)}
    <canvas class="dt-san" id="dtSan" aria-busy="${dtBan}" role="img" aria-label="Đường đua"></canvas>
    <p class="msg" id="dtMsg" role="status">${msg}</p></div><div class="dt-phai">
    <div class="dt-cua">${DT.map(([k, ten], i) => `<button data-dt="${k}" class="${dtBets[k] ? 'on' : ''} ${dtVan && !dtBan && dtVan.thu[0] === k ? 'hit' : ''}"${khoa}><i>${i + 1}</i><b>x${dtSo(DT_HE[k])}</b><canvas data-mat="${k}" aria-hidden="true"></canvas><span>${ten}</span><small>${cua[k] ? fmt(cua[k]) : ''}</small></button>`).join('')}</div>${chipsRow()}
    <div class="dt-nut"><button class="go alt" id="dtXoa"${khoa || (tong ? '' : ' disabled')}>Xóa đặt</button><button class="go" id="dtGo"${khoa || (tong ? '' : ' disabled')}>Đua (${fmt(dat)})</button><button class="go alt" id="dtNhanh" aria-pressed="${dtNhanh}">Đua nhanh</button></div></div>
    <p class="rule">Sáu con đua, chọn con về nhất; đặt được nhiều con.</p>
    <p class="rule">Hệ số là số chip nhận lại khi con đó về nhất, gồm cả tiền đặt.</p>
    <p class="rule">Thứ hạng được chốt lúc bấm Đua, đường đua chỉ diễn lại.</p>
    <p class="rule">Tổng trả về lý thuyết từ ${dtSo(Math.min(...rtp))}% đến ${dtSo(Math.max(...rtp))}% tùy con.</p>`;
  const mat = () => document.querySelectorAll('#body [data-mat]').forEach(cv => dtVeMat(cv, cv.dataset.mat)); mat();
  if (!$('dtSan').clientWidth) requestAnimationFrame(mat); // vua mo tro: cua so chua hien nen chua co co that, hinh se bi keo meo
  onStake(() => PLAY.duathu(msg));
  if (dtBan) document.querySelectorAll('#body [data-stake]').forEach(b => { b.disabled = true; });
  document.querySelectorAll('#body [data-dt]').forEach(b => b.onclick = () => {
    if (dtBan) return;
    if (Object.values(dtBets).reduce((a, x) => a + x, 0) + stake > w.chip) return PLAY.duathu(need);
    const k = b.dataset.dt; dtBets[k] = (dtBets[k] || 0) + stake; dtVan = null; PLAY.duathu('Đặt thêm hoặc bấm Đua');
  });
  $('dtXoa').onclick = () => { if (dtBan) return; dtBets = {}; dtVan = null; PLAY.duathu(); };
  $('dtNhanh').onclick = () => { dtNhanh = !dtNhanh; $('dtNhanh').setAttribute('aria-pressed', dtNhanh); };
  $('dtGo').onclick = () => {
    if (dtBan) return;
    const dat = Object.values(dtBets).reduce((a, b) => a + b, 0);
    if (!pay(dat)) return PLAY.duathu(need);
    const thu = dtRut(), cuoc = dtBets, tra = dtTra(cuoc, thu);
    const truoc = w.chip;
    dtBets = {}; settle('duathu', dat, tra);
    dtDien(thu, cuoc, dat, tra, w.chip - truoc); // settle co the cong them no hu
  };
  $('dtSan').onclick = () => dtXong?.(); // cham duong dua de bo qua
  onLeave = dtStop;
  if (!dtBan) dtChay();
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js). che: chip da vao vi (tien tra va no hu), chua cho thay khi dang dua
function dtDien(thu, cua, dat, tra, che = tra) {
  dtStop();
  const giay = dtGiay(thu, dtNhanh), net = tra - dat, tok = dtTok;
  dtVan = { thu, cua, tra, che, giay, pha: Object.fromEntries(thu.map((k, i) => [k, rnd(628) / 100 + i])), het: Math.max(...Object.values(giay)) * 1.02 };
  const xong = () => {
    if (tok !== dtTok) return;
    dtStop();
    PLAY.duathu(`Về nhất: ${dtTen(thu[0])} · ${outcome(net)}`);
    celebrate(net, dat);
  };
  if (still()) return xong();
  dtBan = true; dtXong = xong;
  PLAY.duathu('Đang đua');
  $('dlg').scrollTop = 0;
  window.sfx?.('chip', 0);
  dtChay(performance.now());
}

// Hinh o sanh khi chua tai anh: ba vet phi va vach dich
ART.duathu = () => halo(80, 60, 80) + '<rect x="14" y="78" width="132" height="34" rx="8" fill="#6a3c1e"/>'
  + Array.from({ length: 8 }, (_, i) => `<rect x="${128 + i % 2 * 7}" y="${24 + i * 7}" width="7" height="7" fill="#f4efe2"/>`).join('')
  + '<path d="M22 80q14-34 44-30l26-2q10-18 26-18l10 8-14 6q-2 22-20 26l14 20h-9l-18-17-30 2-14 16h-8l10-20z" fill="url(#gGold)" stroke="#4a2a08" stroke-width="2"/>' + spark(30, 28, 8);

// Quan tri doi ti le (g/tile.js): moi con tra dung muc do, lam tron xuong hai so le
if (typeof TILE === 'object') {
  TILE.TRO.duathu = {
    dat(L) { for (const [k, , p, he] of DT) DT_HE[k] = L ? Math.floor(L * 1e4 / p + 1e-6) / 100 : he; },
    cua: () => DT.map(([k, ten, p]) => [ten, p * DT_HE[k] / 100]), quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}

