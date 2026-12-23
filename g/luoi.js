// Me Luoi Day: ban luoi bat ca tren canvas. Moi ten dung tien to lu/LU.
// Moi vien trung ca: xac suat bat = LU_RTP / (1000 * he so), tra he so * muc dan => tra ve ly thuyet 95,5%.
const LU_RTP = 955;
const LU_BETS = [1, 5, 10, 50];
const LU_GAP = 180; // ms giua hai vien
const LU_AIR = 24; // so vien toi da dang bay
// m: he so, len: chieu dai, spd: toc do, n: so con moi dan, max: toi da tren man, wt: do hay xuat hien
const LU_FISH = [
  { id: 'com', name: 'Cá cơm', m: 2, len: 64, spd: 70, n: 5, max: 12, wt: 26 },
  { id: 'he', name: 'Cá hề', m: 3, len: 86, spd: 58, n: 3, max: 8, wt: 20 },
  { id: 'buom', name: 'Cá bướm', m: 5, len: 98, spd: 50, n: 2, max: 6, wt: 16 },
  { id: 'noc', name: 'Cá nóc', m: 8, len: 106, spd: 36, n: 1, max: 4, wt: 12 },
  { id: 'duoi', name: 'Cá đuối', m: 12, len: 170, spd: 40, n: 1, max: 3, wt: 8 },
  { id: 'rua', name: 'Rùa biển', m: 20, len: 170, spd: 28, n: 1, max: 2, wt: 7 },
  { id: 'muc', name: 'Mực ống', m: 30, len: 188, spd: 46, n: 1, max: 2, wt: 5 },
  { id: 'kiem', name: 'Cá kiếm', m: 45, len: 246, spd: 84, n: 1, max: 1, wt: 4 },
  { id: 'map', name: 'Cá mập', m: 70, len: 296, spd: 34, n: 1, max: 1, wt: 2 },
  { id: 'rong', name: 'Rồng biển', m: 150, len: 150, spd: 38, n: 1, max: 1, wt: 0 },
];

// ===== Toan va ke toan chip =====
const luRoll = (m, r = rnd) => r(1000 * m) < LU_RTP;
const luFresh = () => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {} });
const luCur = () => w.live.luoi && !w.live.luoi.done ? w.live.luoi : null;
// Ban mot vien: tru chip ngay, ghi vao me dang do
function luShoot(bet) {
  if (w.chip < bet) return false;
  const L = luCur() || (w.live.luoi = luFresh());
  L.bet += bet; L.shots++; L.air += bet; L.airN++;
  return pay(bet);
}
// Vien trung ca: tra ve so chip thang (0 la truot)
function luHit(bet, f, r = rnd) {
  const L = luCur();
  if (!L) return 0;
  L.air -= bet; L.airN--;
  let win = 0;
  if (luRoll(f.m, r)) { win = bet * f.m; w.chip += win; L.back += win; L.got[f.id] = (L.got[f.id] || 0) + 1; }
  save();
  return win;
}
// Vien khong trung ca nao: hoan chip, coi nhu chua ban
function luRefund(bet, n = 1) {
  const L = luCur();
  if (!L || !n) return;
  w.chip += bet; L.bet -= bet; L.shots -= n; L.air -= bet; L.airN -= n;
  save();
}
// Tai lai trang giua chung: hoan cac vien con dang bay
const luRecover = () => { const L = luCur(); if (L) luRefund(L.air, L.airN); };
// Dong me: hoan vien dang bay, ghi lich su mot lan. Chip da cong tung vien nen tru back truoc khi settle cong lai.
function luHaul() {
  const L = luCur();
  if (!L) return null;
  luRecover();
  L.done = true;
  if (!L.shots) { save(); return null; }
  w.chip -= L.back;
  settle('luoi', L.bet, L.back);
  return L;
}
luRecover();

// ===== Hinh ca: ve mot lan ra anh dem roi dung lai. Quay mat sang phai, than dai 100 =====
const LU_INK = '#3d0b2e';
function luRg(c, a, b, x = -12, y = -14, r = 70) {
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, a); g.addColorStop(1, b);
  return g;
}
function luP(c, d, fill, line = 3, ink = LU_INK) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (line) { c.strokeStyle = ink; c.lineWidth = line; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
  return p;
}
function luO(c, x, y, rx, ry, fill, line = 0, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7);
  c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = LU_INK; c.lineWidth = line; c.stroke(); }
}
function luEye(c, x, y, r) {
  luO(c, x, y, r, r * 1.1, '#fff', 2.2); luO(c, x + r * .22, y + 1, r * .6, r * .6, '#2a0a3a'); luO(c, x + r * .02, y - r * .28, r * .25, r * .25, '#fff');
}
const luGl = (c, x, y, rx, ry) => luO(c, x, y, rx, ry, '#ffffff99', 0, -.45);
const luCheek = (c, x, y) => luO(c, x, y, 6, 3.5, '#ff4d7a88');
// Ve mot bo phan hai lan, doi xung qua truc than
const luBoth = (c, f) => { f(); c.save(); c.scale(1, -1); f(); c.restore(); };
// Duong ve co vien: net to mau toi roi net mau
function luTube(c, d, col, wd) {
  const p = new Path2D(d);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = LU_INK; c.lineWidth = wd + 5; c.stroke(p);
  c.strokeStyle = col; c.lineWidth = wd; c.stroke(p);
}
// parts: [{x, y, amp, mirror, d(c)}] ve sau than, lac quanh diem (x, y)
const LU_ART = {
  com: {
    parts: [{ x: -34, y: 0, amp: .45, d: c => luP(c, 'M4 0L-22-20Q-12 0-22 20Z', luRg(c, '#d8fbff', '#2a86c8', -8, -6, 30)) }],
    body: c => {
      luP(c, 'M-6-16Q6-32 20-17Z', '#3a9ad0');
      luP(c, 'M48 0C34-24-14-20-38-5V5C-14 20 34 24 48 0Z', luRg(c, '#f4ffff', '#3aa0d8'));
      luP(c, 'M-36-3C-12-12 18-14 40-6', null, 4, '#1a5aa8'); luP(c, 'M-30 5Q0 10 26 7', null, 3, '#ffffffcc');
      luEye(c, 28, -3, 9); luP(c, 'M39 6q5 0 7-3', null, 2);
    },
  },
  he: {
    parts: [{ x: -32, y: 0, amp: .4, d: c => luP(c, 'M4-6Q-26-32-26 0T4 6Z', luRg(c, '#ffc04a', '#e8501a', -8, -6, 34)) }],
    body: c => {
      luP(c, 'M-20-24Q0-48 22-24Z', '#ff7a1f'); luP(c, 'M-10 24Q0 40 16 26Z', '#ff7a1f');
      const b = luP(c, 'M48 2C46-30 8-34-18-22-30-14-36-8-36 0-36 8-30 14-18 22 8 34 46 30 48 2Z', luRg(c, '#ffc04a', '#f0501a'));
      c.save(); c.clip(b);
      for (const d of ['M14-36Q30 0 14 36L4 36Q18 0 4-36Z', 'M-16-36Q-4 0-16 36L-26 36Q-14 0-26-36Z']) luP(c, d, '#fff6ec', 2.5);
      c.restore(); luP(c, 'M48 2C46-30 8-34-18-22-30-14-36-8-36 0-36 8-30 14-18 22 8 34 46 30 48 2Z', null);
      luGl(c, 24, -18, 9, 4); luEye(c, 31, -6, 10); luP(c, 'M38 12q6 3 9-4', null, 2.5); luCheek(c, 24, 9);
      luP(c, 'M-2 6q14-4 16 10-12 6-16-10Z', '#ffb02e');
    },
  },
  buom: {
    parts: [{ x: -28, y: 0, amp: .35, d: c => luP(c, 'M4 0L-22-22Q-14 0-22 22Z', luRg(c, '#fff39a', '#ffa000', -8, -6, 30)) }],
    body: c => {
      luP(c, 'M-22-26Q-18-58 22-30Z', '#ffd23e'); luP(c, 'M-22 26Q-18 56 22 30Z', '#ffd23e');
      const d = 'M50 4C40 0 34-30 6-36-18-38-32-16-32 0-32 16-18 38 6 36 34 30 40 10 50 4Z';
      const b = luP(c, d, luRg(c, '#fffbc0', '#ffb400'));
      c.save(); c.clip(b);
      luP(c, 'M-12-40Q4 0-12 40', null, 7, '#4a1a6a'); luP(c, 'M6-40Q22 0 6 40', null, 5, '#4a1a6a'); luP(c, 'M28-32Q34 0 26 32', null, 8, '#20083a');
      luO(c, -22, -10, 9, 9, '#20083a'); luO(c, -22, -10, 4, 4, '#5ff0ff');
      c.restore(); luP(c, d, null);
      luEye(c, 28, -8, 8.5); luP(c, 'M44 8q3 1 5-2', null, 2); luGl(c, 8, -24, 8, 3);
    },
  },
  noc: {
    parts: [{ x: -34, y: 0, amp: .3, d: c => luP(c, 'M4 0L-18-16Q-10 0-18 16Z', '#e8a020') }],
    body: c => {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * 6.283, x = Math.cos(a) * 36, y = Math.sin(a) * 36;
        luP(c, `M${x - Math.sin(a) * 6} ${y + Math.cos(a) * 6}L${x * 1.33} ${y * 1.33}L${x + Math.sin(a) * 6} ${y - Math.cos(a) * 6}Z`, '#f0b030', 2.5);
      }
      const b = new Path2D(); b.arc(0, 0, 38, 0, 7);
      c.fillStyle = luRg(c, '#fff6b0', '#d88a10'); c.fill(b);
      c.save(); c.clip(b); luO(c, 2, 30, 38, 26, '#fff6e0'); c.restore();
      c.strokeStyle = LU_INK; c.lineWidth = 3; c.stroke(b);
      for (const [x, y, r] of [[-20, -18, 4], [-6, -28, 3], [-26, -2, 3], [-8, -12, 2.5]]) luO(c, x, y, r, r, '#a85a10aa');
      luEye(c, 4, -12, 10); luEye(c, 27, -10, 9); luO(c, 28, 12, 7, 8, '#8a1030', 3); luCheek(c, 6, 8);
      luP(c, 'M-18 6q14-4 16 10-12 8-16-10Z', '#ffc62e'); luGl(c, -14, -24, 8, 4);
    },
  },
  duoi: {
    flap: .16,
    parts: [{ x: -26, y: 0, amp: .25, d: c => { luTube(c, 'M4 0C-14 2-24-6-44 2', '#6a5ad8', 4); luP(c, 'M-42-4L-56 2-42 8Z', '#6a5ad8', 2.5); } }],
    body: c => {
      luP(c, 'M46 0C30-8 20-22 0-58-8-40-18-20-34-8Q-40 0-34 8C-18 20-8 40 0 58 20 22 30 8 46 0Z', luRg(c, '#b8b0ff', '#3a2a9a', 0, -10, 70));
      luBoth(c, () => { luP(c, 'M4-42Q10-24 26-12', null, 3, '#ffffff77'); luO(c, -6, -20, 5, 5, '#ffffff99'); luO(c, -18, -8, 3, 3, '#ffffff99'); luEye(c, 26, -9, 6.5); });
      luP(c, 'M44-6q14-6 14 2M44 6q14 6 14-2', null, 4); luP(c, 'M-24 0H20', null, 2.5, '#2a1a7a');
    },
  },
  rua: {
    parts: [
      { x: 16, y: -26, amp: .45, mirror: true, d: c => { luP(c, 'M-8 4C-6-24 14-36 34-32 22-24 14-6 8 6Z', luRg(c, '#b8f56a', '#1f8a4a', 8, -18, 40)); luO(c, 8, -20, 3, 3, '#1a6a3a'); luO(c, 18, -26, 2.5, 2.5, '#1a6a3a'); } },
      { x: -24, y: -22, amp: .3, mirror: true, d: c => luP(c, 'M6 0C-4-20-18-24-26-18-18-12-12 0-6 8Z', '#3aa85a') },
    ],
    body: c => {
      luP(c, 'M-34-5L-50 0-34 5Z', '#3aa85a');
      luO(c, 40, 0, 17, 15, luRg(c, '#d0ff90', '#2a9a4a', 36, -5, 24), 3); luBoth(c, () => luEye(c, 46, -7, 6)); luP(c, 'M54-4q4 4 0 8', null, 2.5);
      luO(c, -4, 0, 38, 34, '#ffd97a', 3); luO(c, -4, 0, 33, 29, luRg(c, '#e8a84a', '#6a3a10', -14, -12, 46), 3);
      luP(c, 'M-16-12H8L18 0 8 12H-16L-26 0Z', luRg(c, '#ffd97a', '#b8701a', -8, -5, 30), 2.5);
      luP(c, 'M-16-12-24-23M8-12 16-23M18 0H29M8 12 16 23M-16 12-24 23M-26 0H-37', null, 2.5);
      luGl(c, -18, -18, 9, 4);
    },
  },
  muc: {
    parts: [-18, -9, 0, 9, 18].map((y, i) => ({ x: -10, y, amp: .22 * (i % 2 ? -1 : 1), d: c => luTube(c, `M4 0C-14 ${y * .5} -28 ${-y * .5} -50 ${y * .7}`, '#d860e8', 7) })),
    body: c => {
      luBoth(c, () => luP(c, 'M22-18Q34-40 54-4L40-10Z', '#b040d0'));
      luP(c, 'M58 0C46-22 20-24-8-23-20-20-20 20-8 23 20 24 46 22 58 0Z', luRg(c, '#ffc0f8', '#8a1ab0', 8, -12, 66));
      for (const [x, y, r] of [[20, -10, 3.5], [30, 6, 3], [38, -4, 2.5], [14, 12, 2.5]]) luO(c, x, y, r, r, '#ffffff88');
      luEye(c, -2, -9, 9.5); luEye(c, -2, 11, 9.5); luGl(c, 24, -16, 12, 3.5);
    },
  },
  kiem: {
    parts: [{ x: -32, y: 0, amp: .35, d: c => luP(c, 'M4 0C-10-6-18-20-22-30-8-22 0-12 6-3V3C0 12-8 22-22 30-18 20-10 6 4 0Z', '#1a3a8a') }],
    body: c => {
      luP(c, 'M-12-12C-8-46 14-40 24-14Z', luRg(c, '#6ac0ff', '#1a2a8a', 0, -30, 36));
      luP(c, 'M36-5L72-1 36 4Z', '#c8e0ff', 2.5);
      luP(c, 'M42 0C30-20-10-17-36-3V3C-10 17 30 18 42 0Z', luRg(c, '#8ad8ff', '#1a3aa0'));
      luP(c, 'M36 5C18 15-10 13-30 3 0 6 18 6 36 5Z', '#eef8ff', 0);
      for (const x of [-18, -6, 6]) luP(c, `M${x}-10q4 6 0 12`, null, 2.5, '#d0f0ff');
      luEye(c, 26, -3, 7); luP(c, 'M2 9q10 2 8 16-10-4-8-16Z', '#2a5ac8');
    },
  },
  map: {
    parts: [{ x: -34, y: 0, amp: .3, d: c => luP(c, 'M6-4C-8-10-16-26-24-36-8-30 2-14 6-4V4C0 12-4 20-16 26-10 14-4 6 6 4Z', luRg(c, '#8ab8e8', '#2a4a8a', -8, -12, 36)) }],
    body: c => {
      luBoth(c, () => luP(c, 'M2-18Q-6-42-30-42-16-28-16-16Z', '#3a68b0'));
      const d = 'M58 2C48-22 14-28-12-19-24-14-34-8-40-4V4C-34 8-24 14-12 19 14 28 48 24 58 2Z';
      const b = luP(c, d, luRg(c, '#a8d8ff', '#2a5098'));
      c.save(); c.clip(b); luP(c, 'M60 6C30 12-10 10-42 2V30H60Z', '#f4faff', 0); c.restore(); luP(c, d, null);
      luP(c, 'M53 9C42 22 26 20 20 8 32 12 42 12 53 9Z', '#8a1030', 2.5);
      luP(c, 'M24 10l3 6 4-5 3 6 4-6 3 5 4-5 3 3 3-6Z', '#fff', 1.5);
      for (const x of [2, 8, 14]) luP(c, `M${x}-6q-4 8 0 14`, null, 2.5);
      luEye(c, 33, -8, 7); luP(c, 'M25-19q9 0 16 8', null, 4); luGl(c, 8, -17, 14, 3.5);
    },
  },
  rong: {
    // than rong la chuoi dot (seg) noi sau dau
    parts: [],
    body: c => {
      luBoth(c, () => {
        luP(c, 'M-10-16C-16-42-34-44-48-44-36-36-32-26-28-12Z', '#ffd23e');
        luP(c, 'M2-20C0-38-12-48-26-54-18-42-16-32-12-18Z', luRg(c, '#fff6b8', '#e89a12', -10, -36, 30));
        luTube(c, 'M40-6C62-10 60-36 40-40', '#ffc62e', 3);
      });
      luP(c, 'M52-10C40-28 8-28-16-22-34-14-34 14-16 22 8 28 40 28 52 10 60 6 60-6 52-10Z', luRg(c, '#8affc0', '#067a5a'));
      luP(c, 'M22 14Q40 8 56 6 46 24 22 14Z', '#8a1030', 2.5); luP(c, 'M30 13l3 6 4-7 4 6 4-7 4 3 3-6Z', '#fff', 1.5);
      luBoth(c, () => { luEye(c, 18, -13, 9); luP(c, 'M6-22q12-10 24 0', null, 5); luO(c, 48, -5, 2.5, 2.5, LU_INK); });
      luO(c, -8, 0, 7, 7, luRg(c, '#ffffff', '#ff2d6a', -10, -3, 10), 2.5); luGl(c, 4, -20, 10, 3);
    },
    seg: c => {
      luBoth(c, () => luP(c, 'M-14-18C-16-34-28-36-34-34-22-26-24-18-20-10Z', '#ffc62e'));
      luO(c, 0, 0, 27, 25, luRg(c, '#8affc0', '#067a5a', -8, -10, 36), 3);
      luP(c, 'M-10-16Q8 0-10 16M4-20Q22 0 4 20', null, 2.5, '#d8ffb0');
      luP(c, 'M-12 0L4-8 14 0 4 8Z', '#ffd23e', 2);
    },
    tail: c => luP(c, 'M16 0C-4-6-14-28-34-30-24-12-24-6-30 0-24 6-24 12-34 30-14 28-4 6 16 0Z', luRg(c, '#ffe27a', '#e0301e', -6, -10, 40)),
  },
};
const LU_W = 156, LU_H = 128; // o anh dem, don vi thiet ke
function luImg(draw, k, x = 0, y = 0) {
  const e = document.createElement('canvas');
  e.width = Math.ceil(LU_W * k); e.height = Math.ceil(LU_H * k);
  const c = e.getContext('2d');
  c.translate(e.width / 2, e.height / 2); c.scale(k, k); c.translate(x, y);
  draw(c);
  return e;
}
// Manh ca 3D (dung tu hinh ve o tren); chua tai xong thi tam dung hinh ve
// Hinh 3D: moi loai mot dai khung boi (assets/generated/ca/lop). Chua tai xong thi ve hinh ve tay.
const LU_CA = {};
const LU_NHIP = { com: 2.1, he: 1.35, buom: 1.1, noc: 1, duoi: .55, rua: .5, muc: .8, kiem: 1.2, map: .8, rong: .6 }; // nhip quay moi giay luc boi deu
// [so khung, so cot, trai, tren, rong, cao]: vi tri khung quanh tam ca, don vi 1/100 chieu dai than. ghep.py in ra bang nay
const LU_ANH = {
  com: [24, 4, -59.38, -30.0, 109.38, 56.25],
  he: [30, 5, -61.0, -40.0, 110.0, 72.5],
  buom: [30, 5, -55.45, -52.27, 106.82, 95.45],
  noc: [40, 5, -56.5, -43.5, 105.0, 82.5],
  duoi: [40, 5, -75.37, -59.79, 122.11, 120.0],
  rua: [40, 8, -61.36, -75.91, 120.45, 152.27],
  muc: [40, 4, -73.6, -35.6, 142.0, 68.0],
  kiem: [30, 5, -63.08, -48.62, 135.38, 89.23],
  map: [40, 5, -73.06, -60.08, 132.83, 120.75],
  rongdau: [40, 5, -77.47, -73.47, 141.05, 138.95],
  rongthan: [1, 1, -200.0, -46.4, 366.67, 109.33],
};
function luTai() {
  if (typeof Image === 'undefined' || LU_CA.com) return;
  // duoi b: bong do, duoi q: hao quang
  for (const n of [...Object.keys(LU_ANH).flatMap(i => [i, i + 'b']), 'mapq', 'kiemq', 'mucq', 'rongdauq']) {
    const i = new Image();
    i.src = `assets/generated/ca/lop/${n}.webp`;
    LU_CA[n] = i;
  }
  for (const n of [1, 2, 3, 4]) luNen('sung' + n); // tai san de doi sung khong nhay hinh
}
const LU_NEN = {}; // nen va sung
function luNen(n) {
  if (typeof Image === 'undefined') return null;
  if (!LU_NEN[n]) { const i = LU_NEN[n] = new Image(); i.onload = () => { if (lu && lu.W) lu.bg = luBackdrop(); }; i.src = `assets/generated/ca/lop/${n}.webp`; }
  return LU_NEN[n].naturalWidth ? LU_NEN[n] : null;
}
const luCa = id => { const i = LU_CA[id === 'rong' ? 'rongdau' : id]; return i?.naturalWidth ? i : null; };
// Ve mot khung cua luoi anh. pha: 0..1 trong mot nhip quay; k: px moi don vi
// uon: do cong than (moi don vi); than uon theo khuc cua bang cac lat doc xo nghieng noi lien nhau
function luKhung(c, i, m, pha, k, uon = 0, chom = .7) {
  const [n, cot, x, y, w, h] = m, q = Math.floor((pha % 1 + 1) % 1 * n) % n, sw = (i.naturalWidth || i.width) / cot, sh = (i.naturalHeight || i.height) / Math.ceil(n / cot);
  const sx = q % cot * sw, sy = Math.floor(q / cot) * sh;
  if (Math.abs(uon) * k < 6e-4) { // cong duoi 1px thi ve mot lan cho nhe
    c.drawImage(i, sx, sy, sw, sh, x * k, y * k, w * k, h * k); return; }
  const N = w * k > 260 ? 12 : w * k > 130 ? 8 : 5, b = w / N, lech = v => uon * v * v / 2;
  for (let j = 0; j < N; j++) {
    const a = x + j * b, d = lech(a), e = (lech(a + b) - d) / b, them = j < N - 1 ? chom / k : 0; // chom len lat sau de khong ho mach
    c.save(); c.transform(1, e, 0, 1, 0, (d - e * a) * k);
    c.drawImage(i, sx + j * sw / N, sy, (b + them) / w * sw, sh, a * k, y * k, (b + them) * k, h * k);
    c.restore();
  }
}
const luSprite = (id, k) => {
  const a = LU_ART[id];
  return { body: luImg(a.body, k), parts: a.parts.map(p => ({ ...p, img: luImg(p.d, k) })), seg: a.seg && luImg(a.seg, k), tail: a.tail && luImg(a.tail, k) };
};
// Anh nho cho bang he so
function luThumb(f) {
  luTai();
  const e = document.createElement('canvas'); e.width = 112; e.height = 80;
  const c = e.getContext('2d'), a = LU_ART[f.id];
  const ve = () => {
    const i = luCa(f.id);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 112, 80);
    if (i) { const m = LU_ANH[f.id === 'rong' ? 'rongdau' : f.id], k = Math.min(108 / m[4], 76 / m[5]); c.translate(56 - (m[2] + m[4] / 2) * k, 40 - (m[3] + m[5] / 2) * k); luKhung(c, i, m, 0, k); return; }
    c.setTransform(.7, 0, 0, .7, 58, 40);
    a.parts.forEach(p => {
      const one = () => { c.save(); c.translate(p.x, p.y); p.d(c); c.restore(); };
      p.mirror ? luBoth(c, one) : one();
    });
    a.body(c);
  };
  ve();
  const i = LU_CA[f.id === 'rong' ? 'rongdau' : f.id];
  if (i && !i.complete) i.addEventListener('load', ve);
  return e;
}

// ===== Man choi =====
let luBet = 5, lu = null;
const luClamp = (v, a, b) => Math.max(a, Math.min(b, v));
function luBez(p, u) {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
  return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]];
}
// Vi tri (px) cua ca tai tham so u: duong cong Bezier cong them luon song
function luPos(f, u) {
  const [x, y] = luBez(f.p, u);
  return [x * lu.W, y * lu.H + Math.sin(u * f.waves + f.ph) * f.amp * lu.s];
}
function luPath(f, dir, y0) {
  const margin = .02 + f.sp.len * lu.s / lu.W * .68; // than rong keo sau dau nen chi can tinh dau
  const y = () => rand(.07, .78), giua = () => rand(-.08, .92);
  f.p = [-margin, y0 ?? y(), rand(.2, .42), giua(), rand(.58, .8), giua(), 1 + margin, y()];
  if (dir < 0) for (let i = 0; i < 8; i += 2) f.p[i] = 1 - f.p[i];
  let L = 0, q = [f.p[0] * lu.W, f.p[1] * lu.H];
  for (let i = 1; i <= 12; i++) { const [x, y] = luBez(f.p, i / 12), n = [x * lu.W, y * lu.H]; L += Math.hypot(n[0] - q[0], n[1] - q[1]); q = n; }
  f.L = L;
  if (f.sp.id === 'rong') f.waves = L / (64 * lu.s); // khuc luon cua rong dai chung mot than
}
function luSpawn(sp, u = 0) {
  const dir = Math.random() < .5 ? 1 : -1, n = sp.n > 1 ? sp.n - (Math.random() * 2 | 0) : 1;
  let base = null;
  for (let i = 0; i < n && lu.fish.length < lu.cap + 1; i++) {
    const f = { sp, u: u - i * sp.len * .9 * lu.s / lu.W, ph: rand(0, 6), t: rand(0, 9), hit: 0, dead: 0, waves: rand(3, 6), amp: sp.id === 'rong' ? 42 : rand(4, 14), x: -999, y: -999, a: 0, pha: rand(0, 1), nhip: rand(.9, 1.12) };
    if (base) { f.p = base.p.map((v, j) => j % 2 ? v + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .028 : v); f.L = base.L; f.waves = base.waves; f.amp = base.amp; }
    else { luPath(f, dir); base = f; }
    f.rate = sp.spd * lu.s * (still() ? .8 : 1) / f.L;
    luPlace(f);
    lu.fish.push(f);
  }
  lu.fish.sort((a, b) => b.sp.len - a.sp.len); // ca to nam phia sau
}
// Huong lay theo day cung dai bang than nen doi huong em; hieu huong nua truoc va nua sau cho do cong than
function luPlace(f) {
  const s = lu.s, k = f.sp.len * s / 100, h = 45 * k / f.L, a = luPos(f, f.u), b = luPos(f, f.u + h), z = luPos(f, f.u - h);
  f.x = a[0]; f.y = a[1]; f.a = Math.atan2(b[1] - z[1], b[0] - z[0]);
  f.dai = Math.max(f.L * .4, Math.hypot(b[0] - z[0], b[1] - z[1]) / h / 2); // px moi don vi u, de boi deu toc do
  let g = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(a[1] - z[1], a[0] - z[0]);
  g = Math.atan2(Math.sin(g), Math.cos(g));
  f.cong = luClamp(g / 45, -.011, .011);
  if (f.sp.id !== 'rong') return;
  // cac dot than rong cach deu nhau doc duong boi, tinh tu gay ve duoi
  const m = LU_ANH.rongthan, b1 = m[4] / LU_DOT * k; let u = f.u - 12 * k / f.dai, p = luPos(f, u); f.than = [p];
  for (let i = 0; i < LU_DOT; i++) {
    const e = luPos(f, u - .003), d = Math.max(f.L * .2, Math.hypot(e[0] - p[0], e[1] - p[1]) / .003); u -= b1 / d; p = luPos(f, u); f.than.push(p);
  }
}
const LU_DOT = 48;
function luStock(dt) {
  const live = lu.fish.filter(f => !f.dead);
  if ((lu.bossIn -= dt) <= 0 && !live.some(f => f.sp.id === 'rong')) {
    lu.bossIn = rand(30, 48); luSpawn(LU_FISH[9]); lu.note = { t: 2.4, s: 'Rồng biển xuất hiện!' }; luSfx('push');
  }
  if (live.length >= lu.cap) return;
  const ok = LU_FISH.filter(s => s.wt && live.filter(f => f.sp === s).length < s.max);
  let r = rand(0, ok.reduce((a, s) => a + s.wt, 0));
  const sp = ok.find(s => (r -= s.wt) <= 0) || ok[0];
  if (sp) luSpawn(sp, lu.filling ? rand(.12, .8) : 0);
}
// Cac hinh tron / elip de va cham
function luTouch(f, x, y) {
  const s = lu.s;
  if (f.sp.id === 'rong') {
    const k = f.sp.len * s / 100;
    if (Math.hypot(x - f.x, y - f.y) < 32 * k) return true;
    for (let i = 0; i < LU_DOT; i += 3) if (Math.hypot(x - f.than[i][0], y - f.than[i][1]) < (25 - i * .38) * k) return true;
    return false;
  }
  const k = f.sp.len * s / 100, c = Math.cos(f.a), n = Math.sin(f.a), dx = x - f.x, dy = y - f.y;
  const tall = { com: 15, he: 26, buom: 32, noc: 28, duoi: 42, rua: 40, muc: 18, kiem: 20, map: 25 }[f.sp.id];
  return ((dx * c + dy * n) / (48 * k + 4)) ** 2 + ((-dx * n + dy * c) / (tall * k + 4)) ** 2 <= 1;
}

// ===== Am thanh: g/audio.js lo phan phat, o day chi gian nhip (toi da khoang 8 lan/giay) =====
let luSfxAt = 0;
function luSfx(name) {
  const t = performance.now();
  if (t - luSfxAt < 125) return;
  luSfxAt = t;
  window.sfx?.(name);
}

// ===== Sung luoi =====
const luGun = () => ({ x: lu.W / 2, y: lu.H - 26 * lu.s });
function luAim(x, y) {
  const g = luGun();
  let a = Math.atan2(y - g.y, x - g.x);
  if (a > 0) a = x < g.x ? -Math.PI : 0;
  lu.ang = luClamp(a, -Math.PI + .12, -.12);
}
function luFire() {
  if (lu.cool > 0 || lu.shots.length >= LU_AIR) return;
  if (!luShoot(luBet)) { lu.hold = lu.key = false; return luSay(need); }
  lu.cool = LU_GAP / 1000; lu.kick = 1; luSfx('pluck');
  const g = luGun(), v = 620 * lu.s + 120, c = Math.cos(lu.ang), n = Math.sin(lu.ang);
  lu.shots.push({ x: g.x + c * 48 * lu.s, y: g.y + n * 48 * lu.s, vx: c * v, vy: n * v, bet: luBet, age: 0, bounce: 0 });
  luSay(''); luHud();
}
function luCatch(f, b, win) {
  f.dead = .001; f.win = win;
  const big = f.sp.m >= 20;
  lu.texts.push({ x: f.x, y: f.y, t: 0, s: `+${fmt(win)}`, big });
  if (!still()) for (let i = 0; i < Math.min(16, 3 + f.sp.m / 6); i++) lu.coins.push({ x: f.x + rand(-20, 20), y: f.y + rand(-20, 20), vx: rand(-160, 160), vy: rand(-240, 40), t: -i * .03, s: rand(6, 10) });
  if (big) celebrate(win, b.bet); else luSfx('chip'); // celebrate da co tieng thang
}

function luStep(dt) {
  const s = lu.s;
  lu.T += dt; lu.cool -= dt; lu.kick = Math.max(0, lu.kick - dt * 6);
  if (lu.hold || lu.key) luFire();
  luStock(dt);
  for (const f of lu.fish) {
    f.t += dt * (f.hit > 0 ? 3 : 1); f.hit -= dt;
    // luc nhanh luc cham nhu ca that; duoi quay nhanh theo toc do
    const da = f.hit > 0 ? .25 : 1 + .28 * Math.sin(f.t * .8 + f.ph);
    f.v = (f.v ?? 1) + (da - (f.v ?? 1)) * Math.min(1, dt * 5);
    f.pha = (f.pha || 0) + dt * (LU_NHIP[f.sp.id] || 1) * (f.nhip || 1) * (f.dead ? 2.5 : f.hit > 0 ? 1.8 : .45 + .55 * f.v);
    if (f.dead) { f.dead += dt; continue; }
    f.u += f.rate * dt * f.v * f.L / (f.dai || f.L);
    luPlace(f);
  }
  lu.fish = lu.fish.filter(f => f.dead < .8 && f.u < (f.sp.id === 'rong' ? 1 + 4 * f.sp.len * s / f.L : 1));
  let changed = false;
  lu.shots = lu.shots.filter(b => {
    b.age += dt;
    const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / (7 * s)) || 1, h = dt / steps;
    for (let i = 0; i < steps; i++) {
      b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < 0 || b.x > lu.W) { b.vx = -b.vx; b.x = luClamp(b.x, 0, lu.W); b.bounce++; }
      if (b.y < 0 || b.y > lu.H) { b.vy = -b.vy; b.y = luClamp(b.y, 0, lu.H); b.bounce++; }
      for (let j = lu.fish.length - 1; j >= 0; j--) {
        const f = lu.fish[j];
        if (f.dead || !luTouch(f, b.x, b.y)) continue;
        const win = luHit(b.bet, f.sp);
        lu.nets.push({ x: b.x, y: b.y, t: 0, r: (26 + 6 * Math.log2(b.bet + 1)) * s, got: win > 0 });
        f.hit = .35;
        if (win) luCatch(f, b, win); else luSfx('wave');
        changed = true;
        return false;
      }
    }
    if (b.bounce > 2 || b.age > 4) { luRefund(b.bet); lu.texts.push({ x: b.x, y: b.y, t: .3, s: 'Hoàn', dim: true }); changed = true; return false; }
    return true;
  });
  if (changed) luHud();
  lu.nets = lu.nets.filter(n => (n.t += dt) < .6);
  lu.texts = lu.texts.filter(t => (t.t += dt) < 1.3);
  lu.coins = lu.coins.filter(c => {
    if ((c.t += dt) < 0) return true;
    if (c.t < .45) { c.vy += 600 * dt; c.x += c.vx * dt; c.y += c.vy * dt; }
    else { const k = Math.min(1, dt * 8), g = luGun(); c.x += (g.x - c.x) * k; c.y += (g.y - c.y) * k; if (c.t > .5 && Math.hypot(c.x - g.x, c.y - g.y) < 22) return false; }
    return c.t < 1.3;
  });
  if (lu.note && (lu.note.t -= dt) <= 0) lu.note = null;
}

// ===== Ve =====
// Nen tinh: nuoc, mat song, day bien
function luBackdrop() {
  const e = document.createElement('canvas'), { W, H, d, s } = lu;
  e.width = W * d; e.height = H * d;
  const c = e.getContext('2d'); c.scale(d, d);
  const anh = luNen(W > H ? 'nenngang' : 'nendoc');
  lu.anhNen = !!anh;
  if (anh) { // phu kin, giu day bien o mep duoi, them den mau hai ben
    const k = Math.max(W / anh.naturalWidth, H / anh.naturalHeight), w2 = anh.naturalWidth * k, h2 = anh.naturalHeight * k;
    c.drawImage(anh, (W - w2) / 2, H - h2, w2, h2);
    c.globalCompositeOperation = 'lighter';
    for (const [x, y, col] of [[0, .2, '#7a2cff'], [1, .35, '#c81e8c'], [0, .8, '#1e50ff'], [1, .85, '#14b450']]) {
      const g = c.createRadialGradient(x * W, y * H, 0, x * W, y * H, Math.max(W, H) * .45);
      g.addColorStop(0, col + '40'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    // phu mot lop nuoc xanh de san ho lui ra sau, ca noi len truoc
    c.globalCompositeOperation = 'source-over';
    const nuoc = c.createLinearGradient(0, 0, 0, H);
    nuoc.addColorStop(0, '#0a8cc022'); nuoc.addColorStop(.5, '#0a3c9040'); nuoc.addColorStop(1, '#0a2270a0'); c.fillStyle = nuoc; c.fillRect(0, 0, W, H);
    const toi = c.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .35, W / 2, H * .5, Math.hypot(W, H) * .6);
    toi.addColorStop(0, '#04103800'); toi.addColorStop(1, '#041038a0'); c.fillStyle = toi; c.fillRect(0, 0, W, H);
    return e;
  }
  const sea = c.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#4fe0f0'); sea.addColorStop(.25, '#1488cc'); sea.addColorStop(.65, '#10438f'); sea.addColorStop(1, '#130a44');
  c.fillStyle = sea; c.fillRect(0, 0, W, H);
  c.fillStyle = luRg(c, '#d8fff4aa', '#d8fff400', W * .65, 0, H * .5); c.fillRect(0, 0, W, H);
  // Day nui xa
  for (const [col, base, amp, n] of [['#0f3a78', .84, .1, 7], ['#0c2458', .9, .08, 5]]) {
    c.beginPath(); c.moveTo(0, H);
    for (let i = 0; i <= n; i++) c.quadraticCurveTo((i - .5) * W / n, H * (base - amp * (i % 2 ? 1.2 : .4)), i * W / n, H * base);
    c.lineTo(W, H); c.fillStyle = col; c.fill();
  }
  // Cat
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 34 * s);
  c.bezierCurveTo(W * .25, H - 60 * s, W * .4, H - 8 * s, W * .55, H - 26 * s); c.bezierCurveTo(W * .7, H - 46 * s, W * .85, H - 14 * s, W, H - 40 * s);
  c.lineTo(W, H); const sand = c.createLinearGradient(0, H - 50 * s, 0, H); sand.addColorStop(0, '#d8a860'); sand.addColorStop(1, '#6a3a4a'); c.fillStyle = sand; c.fill();
  for (let i = 0; i < 70; i++) luO(c, rand(0, W), rand(H - 24 * s, H), rand(1, 3), rand(1, 2), i % 2 ? '#ffe6b055' : '#4a205055');
  // San ho, da, vo oc
  for (const [x, col, k] of [[.07, '#ff3f6c', 1.2], [.19, '#ff9d1f', .7], [.83, '#b860ff', 1], [.95, '#ff5a8a', 1.3]]) {
    c.save(); c.translate(x * W, H - 24 * s); c.scale(s * k, s * k);
    luTube(c, 'M0 12V-28M0-8-18-22V-40M0-18 18-30V-52M-18-30-28-36M18-42 28-50', col, 8);
    c.restore();
  }
  for (const [x, rx] of [[.13, 30], [.28, 18], [.74, 24], [.9, 36]]) luO(c, x * W, H - 10 * s, rx * s, rx * .6 * s, luRg(c, '#8a70c8', '#2a1a60', x * W - 8, H - 20 * s, rx * 1.6 * s), 2.5);
  return e;
}
function luRays() {
  const e = document.createElement('canvas'), { W, H } = lu;
  e.width = Math.max(1, W / 3 | 0); e.height = Math.max(1, H / 3 | 0);
  const c = e.getContext('2d'); c.scale(1 / 3, 1 / 3);
  const g = c.createLinearGradient(0, 0, 0, H * .85);
  g.addColorStop(0, 'rgba(230,255,250,.55)'); g.addColorStop(1, 'rgba(230,255,250,0)');
  c.fillStyle = g;
  for (const [x, wd] of [[.12, .05], [.3, .09], [.52, .04], [.66, .11], [.86, .06]]) {
    c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + wd), 0); c.lineTo(W * (x + wd * 2.4) - H * .22, H * .85); c.lineTo(W * x - H * .22, H * .85); c.fill();
  }
  return e;
}
function luWeeds(c, T) {
  const { W, H, s } = lu;
  c.lineCap = 'round';
  [.02, .05, .1, .24, .7, .78, .88, .92, .98].forEach((x, i) => {
    const h = (70 + (i * 37) % 80) * s, sway = Math.sin(T * 1.3 + i) * 16 * s, bx = x * W, by = H - 14 * s;
    c.strokeStyle = i % 3 ? '#14a060' : '#3fd080'; c.lineWidth = (5 + i % 3 * 2) * s;
    c.beginPath(); c.moveTo(bx, by); c.bezierCurveTo(bx - sway, by - h * .35, bx + sway * 1.4, by - h * .65, bx + sway, by - h); c.stroke();
  });
}
// Ca 3D: nhin ngang thi lat trai phai va nghieng theo duong boi; duoi, rua nhin tu tren nen xoay han theo huong boi
// Ban nhuom do nho cua luoi anh, lam mot lan khi ca trung dan lan dau
const LU_DO = {};
function luDo(ten, img) {
  if (LU_DO[ten]) return LU_DO[ten];
  const e = document.createElement('canvas'); e.width = img.naturalWidth >> 1; e.height = img.naturalHeight >> 1;
  const c = e.getContext('2d'); c.drawImage(img, 0, 0, e.width, e.height);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ff1a10c0'; c.fillRect(0, 0, e.width, e.height);
  return LU_DO[ten] = e;
}
// Dan mot tam giac anh (u,v) len man hinh (x,y), noi rong nua px de khong ho mach
function luTam(c, im, u0, v0, u1, v1, u2, v2, x0, y0, x1, y1, x2, y2, no = 1.6) {
  const D = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0), A = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / D, B = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / D;
  const C = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / D, E = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / D, gx = (x0 + x1 + x2) / 3, gy = (y0 + y1 + y2) / 3;
  c.save(); c.beginPath();
  for (const [x, y] of [[x0, y0], [x1, y1], [x2, y2]]) { const d = Math.hypot(x - gx, y - gy) || 1; c.lineTo(x + (x - gx) / d * no, y + (y - gy) / d * no); }
  c.clip(); c.transform(A, B, C, E, x0 - A * u0 - C * v0, y0 - B * u0 - E * v0);
  const l = Math.max(0, Math.min(u0, u1, u2) - 4), r = Math.min(im.naturalWidth, Math.max(u0, u1, u2) + 4);
  c.drawImage(im, l, 0, r - l, im.naturalHeight, l, 0, r - l, im.naturalHeight); c.restore();
}
function luRongThan(c, f, k, gone, bong) {
  const im = LU_CA[bong ? 'rongthanb' : 'rongthan'], m = LU_ANH.rongthan, P = f.than;
  if (!im?.naturalWidth || !P) return;
  if (bong) { c.save(); c.translate(13 * lu.s, 24 * lu.s); c.globalAlpha *= .4; }
  else { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#ff7a10';
  const mo = c.globalAlpha;
  for (let j = 0; j < 9; j++) {
    const day = 84 - j * 6, a = .018 + j * .004;
    c.globalAlpha = mo * a; c.lineWidth = day * k; c.beginPath(); P.forEach((p, i) => i < LU_DOT - 8 && (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  }
  c.restore(); }
  // than uon theo luoi tam giac: moi dot mot cap duong ngang vuong goc voi duong boi nen lung, chan khong bi xe
  const lat = (Math.cos(f.a) < 0 ? -1 : 1) * (1 - gone) * k, buoc = bong ? 4 : 1, H = im.naturalHeight, N = LU_DOT / buoc, sw = im.naturalWidth / N;
  const ngang = i => {
    const p = P[Math.max(0, i - 2)], q = P[Math.min(LU_DOT, i + 2)], d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, x = (q[1] - p[1]) / d * lat, y = (p[0] - q[0]) / d * lat, o = P[i];
    return [o[0] + x * m[3], o[1] + y * m[3], o[0] + x * (m[3] + m[5]), o[1] + y * (m[3] + m[5])];
  };
  for (let j = 0; j < N; j++) { // tu duoi len gay
    const a = ngang(LU_DOT - j * buoc), b = ngang(LU_DOT - (j + 1) * buoc), u = j * sw;
    luTam(c, im, u, 0, u + sw, 0, u, H, a[0], a[1], b[0], b[1], a[2], a[3], bong ? .3 : 1.6);
    luTam(c, im, u + sw, H, u, H, u + sw, 0, b[2], b[3], a[2], a[3], b[0], b[1], bong ? .3 : 1.6);
  }
  if (bong) c.restore();
}
function luFish3d(c, f, img) {
  const sp = f.sp, k = sp.len * lu.s / 100, gone = f.dead / .8, rong = sp.id === 'rong', ten = rong ? 'rongdau' : sp.id, m = LU_ANH[ten];
  c.save();
  if (gone) c.globalAlpha = gone < .5 ? 1 : 2 - gone * 2;
  if (rong) { luRongThan(c, f, k, gone, true); luRongThan(c, f, k, gone); }
  c.translate(f.x, f.y);
  const spin = (f.hit > 0 && !f.dead ? Math.sin(f.t * 14) * .07 * Math.min(1, f.hit * 5) : 0) + gone * gone * 4, trai = Math.cos(f.a) < 0;
  let uon = f.cong || 0;
  if (sp.id === 'duoi' || sp.id === 'rua') c.rotate(f.a + spin);
  else {
    if (trai) { c.scale(-1, 1); uon = -uon; }
    const g = Math.atan2(Math.sin(f.a), Math.abs(Math.cos(f.a)));
    c.rotate((rong ? g * .8 : .8 * Math.tanh(g / .8)) + spin);
  }
  const co = 1 - gone * .55; c.scale(co, co);
  if (rong) uon = 0; else if (sp.id === 'muc') uon *= .5;
  const bong = LU_CA[ten + 'b'], q = LU_CA[ten + 'q'];
  if (bong?.naturalWidth) { // bong do lech xuong duoi ben phai man hinh, doi nguoc ve truc cua ca
    const M = c.getTransform(), a = c.globalAlpha, h = (10 + sp.len * .09) * lu.s * lu.d;
    c.globalAlpha = a * .42; c.setTransform(M.a, M.b, M.c, M.d, M.e + h * .55, M.f + h); luKhung(c, bong, m, f.pha, k, 0); c.setTransform(M); c.globalAlpha = a;
  }
  if (q?.naturalWidth) { const a = c.globalAlpha; c.globalAlpha = a * (.8 + .2 * Math.sin(f.t * 3)); luKhung(c, q, m, f.pha, k, uon, .15); c.globalAlpha = a; }
  luKhung(c, img, m, f.pha, k, uon);
  if (f.hit > .15 || f.dead && f.dead < .2) { const i = luDo(ten, img); c.globalAlpha *= .6; luKhung(c, i, m, f.pha, k, uon); }
  c.restore();
  if (sp.m >= 30 && !f.dead) luText(c, `x${sp.m}`, f.x, f.y - (rong ? 78 : 48) * k - 4, 14 + sp.m / 30, '#ffe27a');
}
function luFishDraw(c, f) {
  const anh = luCa(f.sp.id);
  if (anh) return luFish3d(c, f, anh);
  const sp = f.sp, img = lu.sprites[sp.id], a = LU_ART[sp.id];
  const dw = img.body.width / lu.d, dh = img.body.height / lu.d, k = sp.len * lu.s / 100;
  const put = i => c.drawImage(i, -dw / 2, -dh / 2, dw, dh);
  const gone = f.dead / .8;
  c.save();
  if (gone) c.globalAlpha = gone < .5 ? 1 : 2 - gone * 2;
  if (img.seg) {
    const gap = 30 * lu.s / f.L;
    for (let i = 9; i; i--) {
      const u = f.u - i * gap, [x, y] = luPos(f, u), [nx, ny] = luPos(f, u + .004), sc = 1 - i * .055;
      c.save(); c.translate(x, y); c.rotate(Math.atan2(ny - y, nx - x)); c.scale(sc, sc * (1 - gone)); put(i === 9 ? img.tail : img.seg); c.restore();
    }
  }
  const shake = f.hit > 0 || f.dead ? Math.sin(f.t * 30) * .22 : 0;
  c.translate(f.x, f.y); c.rotate(f.a + shake + gone * gone * 5);
  if (Math.cos(f.a) < 0) c.scale(1, -1);
  const pulse = 1 - gone * .55;
  c.scale(pulse, pulse * (a.flap ? 1 + Math.sin(f.t * 4) * a.flap : 1));
  const beat = f.t * (sp.id === 'com' ? 14 : sp.len > 120 ? 4 : 7);
  for (const p of img.parts) {
    const one = () => { c.save(); c.translate(p.x * k, p.y * k); c.rotate(Math.sin(beat) * p.amp); c.drawImage(p.img, -dw / 2, -dh / 2, dw, dh); c.restore(); };
    one();
    if (p.mirror) { c.save(); c.scale(1, -1); one(); c.restore(); }
  }
  put(img.body);
  if (f.hit > .15) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; put(img.body); }
  c.restore();
  if (sp.m >= 30 && !f.dead) luText(c, `x${sp.m}`, f.x, f.y - 40 * k - 6, 13 + sp.m / 30, '#ffe27a');
}
function luText(c, s, x, y, size, col) {
  c.font = `800 ${size}px 'Baloo 2',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size / 5 + 1; c.strokeStyle = LU_INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y);
}
// Luoi bung: vong tron co mat luoi
function luNet(c, x, y, r, rot) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = rot + i * .785, b = a + .785;
    c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    for (const q of [.4, .72, 1]) { c.moveTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); c.quadraticCurveTo(x + Math.cos(a + .39) * r * q * .8, y + Math.sin(a + .39) * r * q * .8, x + Math.cos(b) * r * q, y + Math.sin(b) * r * q); }
  }
  c.stroke();
}
function luCannon(c) {
  const g = luGun(), s = lu.s, col = { 1: '#2fd0ff', 5: '#2fe08a', 10: '#ffb400', 50: '#ff4d7a' }[luBet];
  const anh = luNen('sung' + ({ 1: 1, 5: 2, 10: 3, 50: 4 }[luBet] || 1));
  c.save(); c.translate(g.x, g.y);
  luO(c, 0, 16 * s, 46 * s, 14 * s, '#12002e66');
  if (anh) {
    const D = [150, 168, 190, 216][Math.max(0, LU_BETS.indexOf(luBet))] * s;
    c.save(); c.rotate(lu.ang + Math.PI / 2); c.translate(0, lu.kick * 8 * s); c.drawImage(anh, -D / 2, -D / 2, D, D); c.restore();
    luText(c, String(luBet), 0, 20 * s, 15 * s, '#fff'); c.restore(); return;
  }
  c.save(); c.scale(s, s); c.rotate(lu.ang + Math.PI / 2);
  c.translate(0, lu.kick * 8);
  luP(c, 'M-12 6V-36L-20-52H20L12-36V6Z', luRg(c, '#fff6b8', '#d88a10', -6, -30, 46), 3);
  luP(c, 'M-13-30H13M-12-14H12', null, 5, col);
  luP(c, 'M-20-52H20', null, 6, col); luP(c, 'M-14-52 0-66 14-52M-7-59 7-52M7-59-7-52', null, 2, '#fff4dc');
  c.restore();
  c.scale(s, s);
  luP(c, 'M-40 24C-40-14 40-14 40 24Z', luRg(c, '#a878ff', '#35108a', -12, -6, 56), 3);
  luP(c, 'M-44 18H44V28H-44Z', luRg(c, '#fff6b8', '#e89a12', 0, 18, 46), 3);
  luO(c, 0, 6, 15, 15, luRg(c, '#ffffff', col, -5, 1, 22), 3);
  luText(c, String(luBet), 0, 7, 15, '#fff');
  c.restore();
}
function luDraw() {
  const c = lu.c, { W, H, d, s, T } = lu, calm = still(), t = calm ? 0 : T;
  c.setTransform(d, 0, 0, d, 0, 0);
  c.drawImage(lu.bg, 0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = .28 + .08 * Math.sin(t * .7); c.drawImage(lu.rays, Math.sin(t * .25) * 24, 0, W, H);
  c.globalAlpha = .14 + .08 * Math.sin(t * .9 + 2); c.drawImage(lu.rays, 40 - Math.sin(t * .18) * 40, 0, W * 1.1, H);
  c.restore();
  if (!lu.anhNen) luWeeds(c, t);
  if (!calm) {
    c.strokeStyle = '#ffffff88'; c.lineWidth = 1.2; c.beginPath();
    for (const b of lu.bubbles) {
      const y = H - (b[1] * H + T * b[3]) % H, x = b[0] * W + Math.sin(T * 2 + b[2] * 3) * 4;
      c.moveTo(x + b[2], y); c.arc(x, y, b[2], 0, 7);
    }
    c.stroke();
  }
  for (const f of lu.fish) luFishDraw(c, f);
  c.strokeStyle = '#fff4dc'; c.lineWidth = 2;
  for (const f of lu.fish) if (f.dead) { c.globalAlpha = 1 - f.dead / .8; luNet(c, f.x, f.y, f.sp.len * s * .52 * (1 - f.dead * .45), f.dead * 5); }
  for (const n of lu.nets) {
    c.globalAlpha = Math.min(1, (1 - n.t / .6) * 1.6); c.strokeStyle = n.got ? '#ffe27a' : '#d8f4ff';
    luNet(c, n.x, n.y, n.r * (1 - (1 - Math.min(1, n.t / .2)) ** 3), n.t * 1.5);
  }
  c.globalAlpha = 1;
  for (const b of lu.shots) {
    const a = Math.atan2(b.vy, b.vx);
    c.save(); c.translate(b.x, b.y); c.rotate(a); c.scale(s, s);
    const mau = { 1: '#2fd0ff', 5: '#3dff8a', 10: '#ffb400', 50: '#ff3d6a' }[b.bet] || '#fff', co = { 1: 1, 5: 1.15, 10: 1.35, 50: 1.65 }[b.bet] || 1;
    c.scale(co, co); c.globalCompositeOperation = 'lighter';
    luP(c, 'M4-7Q-22-7-46 0-22 7 4 7 12 4 12 0 12-4 4-7Z', mau + '55', 0); luP(c, 'M4-4Q-16-4-32 0-16 4 4 4 9 2 9 0 9-2 4-4Z', mau, 0); luO(c, 3, 0, 5, 2.6, '#ffffff');
    c.globalCompositeOperation = 'source-over';
    c.restore();
  }
  luCannon(c);
  for (const q of lu.coins) {
    if (q.t < 0) continue;
    const k = Math.max(.2, Math.abs(Math.cos(q.t * 12)));
    luO(c, q.x, q.y, q.s * k, q.s, '#ffc62e', 2); luO(c, q.x, q.y, q.s * k * .55, q.s * .55, '#fff3a0');
  }
  for (const q of lu.texts) {
    c.globalAlpha = Math.min(1, (1.3 - q.t) * 2.5);
    const pop = q.dim ? 1 : 1 + Math.max(0, .2 - q.t) * 3;
    luText(c, q.s, luClamp(q.x, 40, W - 40), q.y - q.t * 34, (q.dim ? 13 : q.big ? 32 : 20) * pop, q.dim ? '#cfe4ff' : '#ffe27a');
  }
  c.globalAlpha = 1;
  if (lu.note) luText(c, lu.note.s, W / 2, H * .13, Math.min(26, W / 15) * (1 + .05 * Math.sin(T * 8)), '#ffb45a');
}

// ===== Khung, dieu khien, don dep =====
function luSay(html) {
  const e = $('lu-msg');
  if (e && lu.said !== html) { lu.said = html; e.innerHTML = html; }
}
function luHud() {
  const L = luCur(), net = L ? L.back - (L.bet - L.air) : 0;
  $('lu-chip').textContent = fmt(w.chip);
  $('lu-net').textContent = `${net > 0 ? '+' : ''}${fmt(net)}`;
  $('lu-shots').textContent = fmt(L ? L.shots : 0);
  $('lu-haul').disabled = !(L && L.shots);
}
function luSize() {
  luTai();
  const e = $('lu-cv'), W = e.clientWidth, H = e.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (!W || !H || (W === lu.W && H === lu.H && d === lu.d)) return;
  const fx = W / (lu.W || W), fy = H / (lu.H || H);
  Object.assign(lu, { W, H, d, s: luClamp(Math.sqrt(W * H) / 660, .62, 1.2), cap: W * H < 250000 ? 19 : 25 });
  e.width = W * d; e.height = H * d;
  lu.bg = luBackdrop(); lu.rays = luRays();
  for (const f of LU_FISH) lu.sprites[f.id] = luSprite(f.id, f.len * lu.s / 100 * d);
  for (const b of lu.shots) { b.x *= fx; b.y *= fy; }
  for (const f of lu.fish) luPlace(f);
}
function luFrame(t) {
  if (!lu) return;
  lu.raf = requestAnimationFrame(luFrame);
  const dt = Math.min(.05, Math.max(0, (t - lu.prev) / 1000)); lu.prev = t;
  luSize();
  if (!lu.W) return;
  if (lu.filling) { for (let i = 0; i < 40 && lu.fish.length < lu.cap; i++) luStock(0); lu.filling = false; }
  luStep(dt); luDraw();
}
function luRun(on) {
  if (!lu) return;
  cancelAnimationFrame(lu.raf); lu.raf = 0; lu.hold = lu.key = false;
  if (on) { lu.prev = performance.now(); lu.raf = requestAnimationFrame(luFrame); }
}
const luVis = () => luRun(!document.hidden);
function luQuit() {
  if (!lu) return;
  luRun(false);
  document.removeEventListener('visibilitychange', luVis);
  lu = null;
  luHaul();
}
function luSummary(L) {
  const got = LU_FISH.filter(f => L.got[f.id]).map(f => `${f.name} ×${L.got[f.id]}`).join(', ');
  return `Kéo lưới: ${fmt(L.shots)} viên, bắn ${fmt(L.bet)}, thu ${fmt(L.back)} chip. ${outcome(L.back - L.bet)}.${got ? `<small>${got}</small>` : ''}`;
}

PLAY.luoi = () => {
  luQuit();
  $('body').innerHTML = `<h2>Mẻ Lưới Đầy</h2>
    <div class="lu-hud"><span>Chip <b id="lu-chip"></b></span><span>Viên <b id="lu-shots"></b></span><span>Lãi lỗ <b id="lu-net"></b></span></div>
    <div class="lu-stage"><canvas id="lu-cv" tabindex="0" role="application" aria-label="Vịnh cá. Chạm hoặc giữ để bắn lưới; phím mũi tên xoay súng, phím cách để bắn"></canvas><button type="button" class="lu-doi tru" data-doi="-1" aria-label="Giảm súng">−</button><button type="button" class="lu-doi cong" data-doi="1" aria-label="Tăng súng">+</button><div class="msg" id="lu-msg" aria-live="polite"></div></div>
    <div class="lu-bar"><div class="lu-bets" role="group" aria-label="Chip mỗi viên">${LU_BETS.map(b => `<button data-lu="${b}" aria-pressed="${b === luBet}">${b}</button>`).join('')}</div><button class="go" id="lu-haul">Kéo lưới</button></div>
    <details class="lu-help"><summary>Luật và hệ số</summary><div class="lu-pays">${LU_FISH.map(f => `<figure data-fish="${f.id}"><figcaption>${f.name}<b>x${f.m}</b></figcaption></figure>`).join('')}</div>
    <p class="rule">Chạm vào đâu súng bắn về đó, giữ tay để bắn liên tục. Mỗi viên tốn đúng mức đã chọn. Viên trúng cá có tỉ lệ bắt bằng 95,5% chia cho hệ số của cá; bắt được thì nhận mức đạn nhân hệ số. Trả về lý thuyết 95,5% trên mỗi viên trúng cá, không phụ thuộc người chơi hay các viên trước. Mỗi viên chỉ tính một con, lưới bung chỉ là hình. Đạn nảy tường, không trúng con nào thì được hoàn chip. Bấm Kéo lưới hoặc đóng trò để ghi mẻ vào lịch sử.</p></details>`;
  lu = { c: $('lu-cv').getContext('2d'), sprites: {}, fish: [], shots: [], nets: [], texts: [], coins: [], W: 0, H: 0, d: 1, s: 1, cap: 19, ang: -Math.PI / 2, cool: 0, kick: 0, T: 0, bossIn: 9, filling: true, hold: false, key: false, raf: 0, prev: 0, note: null, said: '',
    bubbles: Array.from({ length: 34 }, () => [Math.random(), Math.random(), rand(1.5, 4.5), rand(18, 46)]) };
  for (const f of LU_FISH) document.querySelector(`[data-fish="${f.id}"]`).prepend(luThumb(f));
  const cv = $('lu-cv'), at = e => { const r = cv.getBoundingClientRect(); luAim((e.clientX - r.left) * lu.W / r.width, (e.clientY - r.top) * lu.H / r.height); };
  cv.onpointerdown = e => {
    if (!lu.W || e.button > 0) return;
    e.preventDefault(); cv.setPointerCapture?.(e.pointerId); at(e); lu.pid = e.pointerId; lu.hold = true; luFire();
  };
  cv.onpointermove = e => { if (lu.W && (e.pointerType === 'mouse' || e.pointerId === lu.pid && lu.hold)) at(e); };
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => { if (e.pointerId === lu?.pid) lu.hold = false; };
  cv.oncontextmenu = e => e.preventDefault();
  cv.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); lu.ang = luClamp(lu.ang + (e.key === 'ArrowLeft' ? -.09 : .09), -Math.PI + .12, -.12); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { lu.key = true; luFire(); } }
  };
  cv.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') lu.key = false; };
  cv.onblur = () => { lu && (lu.key = false); };
  document.querySelectorAll('[data-lu]').forEach(b => b.onclick = () => {
    luBet = +b.dataset.lu; luSay('');
    document.querySelectorAll('[data-lu]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  document.querySelectorAll('[data-doi]').forEach(b => b.onclick = () => {
    const i = LU_BETS.indexOf(luBet) + +b.dataset.doi;
    if (LU_BETS[i] != null) document.querySelector(`[data-lu="${LU_BETS[i]}"]`).onclick();
  });
  $('lu-haul').onclick = () => {
    lu.shots = []; lu.hold = lu.key = false;
    const L = luHaul();
    luHud();
    if (L) { luSay(luSummary(L)); celebrate(L.back - L.bet, L.bet); }
  };
  document.addEventListener('visibilitychange', luVis);
  onLeave = luQuit;
  save(); luHud();
  if (luCur()?.shots) luSay('Mẻ dở vẫn còn, bắn tiếp hoặc bấm Kéo lưới');
  else luSay('Chạm vào cá để bắn');
  luRun(!document.hidden);
};

ART.luoi = () => halo(80, 62, 74) + '<path d="M70 62Q96 2 152 14 150 66 104 96Z" fill="#ffffff22" stroke="#ffe9b0" stroke-width="3"/><path d="M84 40l52 36M100 22l46 34M126 12l24 20M74 58q40 4 74-42M86 80q34-8 66-46" stroke="#ffe9b0" stroke-width="2" fill="none" opacity=".85"/>'
  + fish(118, 40, .78) + fish(126, 80, .6, '#ff4d7a') + fish(30, 26, .5, '#2fd0ff')
  + mascot('vit', 54, 66, .92) + '<path d="M70 104 104 82" stroke="#3d0b2e" stroke-width="22" stroke-linecap="round"/><path d="M70 104 104 82" stroke="#ffc62e" stroke-width="15" stroke-linecap="round"/><path d="M98 74l18 24" stroke="#3d0b2e" stroke-width="10" stroke-linecap="round"/><path d="M98 74l18 24" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round"/>'
  + puff('<circle cx="64" cy="110" r="17" fill="#7a35e8"/><circle cx="64" cy="110" r="6" fill="#ffd95e"/>') + coin(18, 108, 12) + coin(142, 108, 12, 16) + spark(20, 62, 8) + spark(144, 56, 7);
