// Me Luoi Day: ban luoi bat ca tren canvas. Moi ten dung tien to lu/LU.
// Moi vien trung ca: xac suat bat = LU_RTP / (1000 * he so), tra he so * muc dan => tra ve ly thuyet 95,5%.
const LU_RTP = 955, luTile = () => window.tile?.(luVg) ?? LU_RTP, luPhan = () => (luTile() / 10).toFixed(1).replace('.', ',');
const LU_BETS = [1, 5, 10, 50];
// ms giua hai vien theo tung khau sung (muc 1, 5, 10, 50 chip): sung nho ban nhanh, sung to ban cham. Ti le trung khong doi
const LU_SUNG = { 1: { gap: 80, toc: 1.45 }, 5: { gap: 105, toc: 1.3 }, 10: { gap: 140, toc: 1.15 }, 50: { gap: 210, toc: 1 } };
const LU_NHANH = 1.8; // nhip song cua ca vung: ca boi, dan, no, xu deu nhanh them 80%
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
// Dang cua tung hinh. cao: nua be cao vung trung dan, nhip: nhip quay moi giay, tren: nhin tu tren nen xoay han theo huong boi, uon: do mem than, than: trum co than dai noi sau dau
const LU_DANG = {
  com: { cao: 15, nhip: 2.1 }, neon: { cao: 17, nhip: 1.9 }, he: { cao: 26, nhip: 1.35 }, xanh: { cao: 27, nhip: 1.25 }, buom: { cao: 32, nhip: 1.1 }, noc: { cao: 28, nhip: 1 },
  duoi: { cao: 42, nhip: .55, tren: 1, uon: 0 }, rua: { cao: 40, nhip: .5, tren: 1, uon: 0 }, muc: { cao: 18, nhip: .8, tren: 1, uon: .5 }, kiem: { cao: 20, nhip: 1.2 }, map: { cao: 25, nhip: .8 },
  rong: { nhip: .6, than: 'rongthan', dau: 'rongdau' },
  // Long Cung
  cavang: { nhip: 1.5 }, koi: { nhip: 1.1, tren: 1 }, tien: { nhip: 1 }, haima: { nhip: .9, uon: .3 }, cua: { cao: 40, nhip: 1.2, tren: 1, uon: 0 }, ocanh: { nhip: .7, uon: .3 }, bachtuoc: { nhip: .7, uon: .4 }, carong: { nhip: 1 }, nghe: { nhip: .8 }, quy: { nhip: .45, tren: 1 },
  // Bien Bang
  tuyet: { nhip: 1.8 }, krill: { nhip: 1.7 }, cobang: { nhip: 1.2 }, canhcut: { nhip: 1.4, tren: 1 }, haicau: { nhip: .9 }, cuatuyet: { nhip: 1.1, tren: 1 }, kylanbien: { nhip: .8 }, voitrang: { nhip: .65 }, satthu: { nhip: .75 }, lunggu: { nhip: .45 },
  // Song Nuoc Mien Tay: oc va ran dung thang, chi lat trai phai
  ocbuou: { nhip: .55, dung: 1 }, ech: { nhip: 1.1, tren: 1 }, tomcang: { nhip: 1.1 }, cuadong: { nhip: 1.1, tren: 1 }, caloc: { nhip: 1.1 }, raica: { nhip: 1 }, trau: { nhip: .8, uon: .2 }, ran: { nhip: .7, dung: 1 }, baba: { nhip: .7, tren: 1 }, casau: { nhip: .65 },
  // Vuc Sau
  denlong: { nhip: 1.9 }, dailua: { nhip: 1.7 }, mamlua: { nhip: 1.1 }, suaden: { nhip: .8, uon: .3 }, canden: { nhip: .9 }, ruapha: { nhip: .55, tren: 1 }, muclua: { nhip: .7, uon: .5 }, kiemvang: { nhip: 1.1 }, taungam: { nhip: .6, uon: 0 }, thuyquai: { nhip: .5 },
};
const luDang = id => LU_DANG[id] || {};
// Moi vung nuoc la mot tro: cung bang he so LU_FISH, chi khac hinh, ten, nen va mau. loai: [hinh, ten, chieu dai neu khac]
const LU_VUNG = {
  luoi: { ten: 'Mẻ Lưới Đầy', thu: 'ca', canh: 'Vịnh cá', trum: 'Rồng biển xuất hiện!', nuoc: '#0b4a86', song: .1, nhuom: '#2a9ac830' },
  // nhuom: lop mau phu nhe len nen, toi: hai mau toi dan ra mep, mang: mau vet nang, dai: khoang cao ca duoc boi, no: kieu no rieng, luoi: mau luoi bung
  longcung: { ten: 'Long Cung', thu: 'longcung', canh: 'Sân Long Cung', trum: 'Rùa rồng thức giấc!', nuoc: '#02303a', song: .07, nhuom: '#0a504c50', toi: ['#02202850', '#010e14e0'], mang: [120, 255, 214], no: 'xu', luoi: '#4affc8',
    loai: [['cavang', 'Cá vàng', 78], ['koi', 'Cá chép hoa', 104], ['tien', 'Cá tiên', 104], ['haima', 'Hải mã ngọc', 118], ['cua', 'Cua giáp', 132], ['ocanh', 'Ốc anh vũ', 156], ['bachtuoc', 'Bạch tuộc đỏ', 184], ['carong', 'Cá rồng vàng', 236], ['nghe', 'Nghê biển', 268], ['quy', 'Rùa rồng', 350]] },
  bangcuc: { ten: 'Biển Băng', thu: 'bangcuc', canh: 'Đáy biển băng', trum: 'Cá voi lưng gù ngoi lên!', nuoc: '#24465a', song: .1, nhuom: '#ffffff18', toi: ['#1c405800', '#0a2038c8'], mang: [225, 246, 255], no: 'bot', luoi: '#ff9a3a',
    loai: [['tuyet', 'Cá tuyết con', 70], ['krill', 'Tôm hồng', 82], ['cobang', 'Cá cờ băng', 104], ['canhcut', 'Chim cánh cụt', 118], ['haicau', 'Hải cẩu đốm', 160], ['cuatuyet', 'Cua tuyết', 158], ['kylanbien', 'Kỳ lân biển', 196], ['voitrang', 'Cá voi trắng', 240], ['satthu', 'Cá voi sát thủ', 292], ['lunggu', 'Cá voi lưng gù', 350]] },
  mientay: { ten: 'Sông Nước Miền Tây', thu: 'mientay', canh: 'Khúc sông miền Tây', trum: 'Cá sấu chúa nổi lên!', nuoc: '#0a5aa8', song: .09, nhuom: '#fff2c010', toi: ['#04142a70', '#020a16f0'], mang: [210, 240, 255], dai: [.25, .7], no: 'lua', luoi: '#38c8ff',
    loai: [['ocbuou', 'Ốc bươu', 104], ['ech', 'Ếch đồng', 122], ['tomcang', 'Tôm càng xanh', 128], ['cuadong', 'Cua đồng', 138], ['caloc', 'Cá lóc', 150], ['raica', 'Rái cá', 158], ['trau', 'Trâu nước', 178], ['ran', 'Rắn hổ mây', 194], ['baba', 'Ba ba núi', 220], ['casau', 'Cá sấu chúa', 330]] },
  vucsau: { ten: 'Vực Sâu', thu: 'vucsau', canh: 'Hội đèn dưới vực', trum: 'Thủy quái vực sâu trỗi dậy!', nuoc: '#0c0e44', song: .06, nhuom: '#4a2aff28', toi: ['#08083000', '#030318d8'], mang: [170, 120, 255], no: 'vang', luoi: '#c86aff', dom: '#d88aff',
    loai: [['denlong', 'Cá đèn lồng', 74], ['dailua', 'Cá dải lụa', 94], ['mamlua', 'Cá mâm lửa', 106], ['suaden', 'Sứa đèn', 116], ['canden', 'Cá cần câu', 146], ['ruapha', 'Rùa pha lê', 160], ['muclua', 'Mực lửa', 206], ['kiemvang', 'Cá kiếm vàng', 300], ['taungam', 'Tàu ngầm vàng', 270], ['thuyquai', 'Thủy quái', 380]] },
};
let luVg = 'luoi';
// Vinh san ho co them hai loai nho chia doi luot voi ca com va ca he, he so giu nguyen
const LU_THEM = [{ ...LU_FISH[0], id: 'neon', name: 'Cá neon', len: 70 }, { ...LU_FISH[1], id: 'xanh', name: 'Cá đuôi vàng', len: 92 }];
function luLoai(id = luVg) {
  const l = LU_VUNG[id].loai;
  if (l) return LU_FISH.map((f, i) => ({ ...f, id: l[i][0], name: l[i][1], len: l[i][2] || f.len }));
  const doi = f => ({ ...f, wt: f.wt / 2, max: f.max / 2 });
  return [doi(LU_FISH[0]), doi(LU_THEM[0]), doi(LU_FISH[1]), doi(LU_THEM[1]), ...LU_FISH.slice(2)];
}

// ===== Toan va ke toan chip =====
const luRoll = (m, r = rnd) => r(1000 * m) < luTile();
const luFresh = () => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {}, ...window.tileMoi?.(luVg) });
const luCur = () => w.live[luVg] && !w.live[luVg].done ? w.live[luVg] : null;
// Ban mot vien: tru chip ngay, ghi vao me dang do
function luShoot(bet) {
  if (w.chip < bet) return false;
  const L = luCur() || (w.live[luVg] = luFresh());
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
  settle(luVg, L.bet, L.back);
  return L;
}
for (luVg of Object.keys(LU_VUNG)) luRecover();
luVg = 'luoi';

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
// [so khung, so cot, trai, tren, rong, cao]: vi tri khung quanh tam ca, don vi 1/100 chieu dai than. ghep.py in ra bang nay
const LU_ANH = {
  com: [24, 3, -56.25, -22.5, 106.25, 46.88],
  neon: [24, 4, -58.12, -36.25, 106.25, 62.5],
  he: [36, 6, -62.0, -41.0, 110.0, 75.0],
  xanh: [36, 6, -55.5, -36.5, 100.0, 70.0],
  buom: [36, 6, -56.82, -53.18, 109.09, 95.45],
  noc: [44, 4, -57.0, -44.5, 107.5, 82.5],
  duoi: [48, 6, -72.84, -59.37, 128.42, 126.32],
  rua: [48, 8, -58.18, -70.0, 120.45, 150.0],
  muc: [48, 4, -73.2, -29.2, 144.0, 62.0],
  kiem: [36, 4, -63.38, -48.62, 135.38, 89.23],
  map: [48, 6, -64.91, -43.47, 125.28, 89.06],
  rongdau: [40, 5, -77.45, -68.0, 145.45, 136.36],
  rongthan: [1, 1, -200.0, -46.93, 368.0, 110.67],
  bachtuoc: [48, 6, -63.58, -37.47, 120.0, 77.89],
  carong: [36, 4, -65.67, -34.67, 123.33, 71.67],
  cavang: [36, 6, -78.18, -49.55, 120.45, 97.73],
  cua: [36, 6, -56.94, -64.71, 129.41, 134.12],
  haima: [36, 6, -35.91, -50.45, 72.73, 106.82],
  koi: [36, 6, -67.27, -40.45, 118.18, 81.82],
  nghe: [40, 5, -73.92, -49.12, 140.8, 97.6],
  ocanh: [40, 5, -32.48, -35.15, 84.85, 77.58],
  quy: [48, 6, -62.67, -64.0, 141.33, 130.67],
  tien: [36, 6, -55.45, -55.0, 93.18, 113.64],
  baba: [40, 5, -65.83, -56.23, 130.29, 116.57],
  caloc: [36, 4, -64.76, -25.33, 120.0, 51.43],
  casau: [48, 4, -65.88, -28.24, 132.94, 65.88],
  cuadong: [36, 6, -43.6, -52.0, 110.0, 106.0],
  ech: [36, 6, -70.0, -55.2, 124.0, 108.0],
  ocbuou: [36, 6, -27.73, -30.93, 66.67, 64.0],
  raica: [36, 4, -65.45, -22.73, 123.64, 56.36],
  ran: [40, 8, -32.52, -61.42, 80.0, 87.74],
  tomcang: [36, 4, -52.0, -21.2, 132.0, 56.0],
  trau: [40, 5, -58.13, -50.67, 120.0, 101.33],
  canhcut: [36, 6, -54.09, -55.0, 115.91, 111.36],
  cobang: [36, 6, -61.82, -48.64, 109.09, 77.27],
  cuatuyet: [36, 6, -50.29, -58.06, 109.71, 118.86],
  haicau: [40, 5, -64.0, -26.51, 118.86, 64.0],
  krill: [36, 4, -52.5, -22.0, 117.5, 60.0],
  kylanbien: [40, 4, -58.95, -25.68, 126.32, 56.84],
  lunggu: [48, 6, -68.65, -33.68, 126.45, 72.26],
  satthu: [44, 4, -64.62, -49.08, 112.31, 84.62],
  tuyet: [36, 4, -55.0, -28.12, 100.0, 53.12],
  voitrang: [48, 4, -63.27, -26.73, 114.55, 56.36],
  canden: [40, 5, -51.0, -42.25, 105.0, 77.5],
  dailua: [36, 4, -56.25, -26.25, 100.0, 50.0],
  denlong: [36, 4, -53.75, -26.88, 96.88, 53.12],
  kiemvang: [40, 4, -61.04, -38.07, 137.78, 65.19],
  mamlua: [36, 6, -50.45, -40.45, 90.91, 77.27],
  muclua: [48, 6, -73.44, -51.08, 135.38, 84.1],
  ruapha: [44, 11, -50.29, -56.23, 102.86, 114.29],
  suaden: [44, 4, -72.73, -34.55, 113.64, 70.45],
  taungam: [40, 5, -50.04, -43.74, 91.91, 69.79],
  thuyquai: [48, 6, -65.07, -67.47, 145.33, 116.0],
};
function luTai() {
  if (typeof Image === 'undefined') return;
  const v = LU_VUNG[luVg];
  // duoi b: bong do, duoi q: hao quang
  for (const n of luLoai().flatMap(f => { const d = luDang(f.id); return d.than ? [d.dau, d.than] : [f.id]; }).flatMap(i => [i, i + 'b', ...(LU_QUANG.includes(i) ? [i + 'q'] : [])])) {
    if (LU_CA[n]) continue;
    const i = LU_CA[n] = new Image();
    i.src = `assets/generated/${v.thu}/lop/${n}.webp`;
  }
  for (const n of ['desung', 'sung1', 'sung2', 'sung3', 'sung4', 'xu']) luNen(n); // tai san de doi sung khong nhay hinh
}
const LU_QUANG = ['map', 'kiem', 'muc', 'rongdau', 'quy', 'nghe', 'carong', 'lunggu', 'satthu', 'cuatuyet', 'casau', 'baba', 'ran', 'thuyquai', 'taungam', 'kiemvang', 'muclua', 'ruapha'];
const LU_NEN = {}; // nen, sung, xu
function luNen(n, thu = 'ca') {
  if (typeof Image === 'undefined') return null;
  const k = thu + '/' + n;
  if (!LU_NEN[k]) { const i = LU_NEN[k] = new Image(); if (n.startsWith('nen')) i.onload = () => { if (lu && lu.W) lu.bg = luBackdrop(); }; i.src = `assets/generated/${thu}/lop/${n}.webp`; }
  return LU_NEN[k].naturalWidth ? LU_NEN[k] : null;
}
const luHinh = id => luDang(id).dau || id;
const luCa = id => { const i = LU_CA[luHinh(id)]; return i?.naturalWidth ? i : null; };
// Ve mot khung cua luoi anh. pha: 0..1 trong mot nhip quay; k: px moi don vi
// uon: do cong than (moi don vi); than uon theo khuc cua bang cac lat doc xo nghieng noi lien nhau
// vay: bien do song than (moi don vi) chay tu dau ra duoi, duoi quat manh nhat
function luKhung(c, i, m, pha, k, uon = 0, chom = .7, vay = 0) {
  const [n, cot, x, y, w, h] = m, q = Math.floor((pha % 1 + 1) % 1 * n) % n, sw = (i.naturalWidth || i.width) / cot, sh = (i.naturalHeight || i.height) / Math.ceil(n / cot);
  const sx = q % cot * sw, sy = Math.floor(q / cot) * sh;
  if (Math.abs(uon) * k < 6e-4 && Math.abs(vay) * k < .6) { // cong duoi 1px thi ve mot lan cho nhe
    c.drawImage(i, sx, sy, sw, sh, x * k, y * k, w * k, h * k); return; }
  const N = w * k > 260 ? 16 : w * k > 130 ? 11 : 8, b = w / N;
  const lech = v => { const t = (x + w - v) / w; return uon * v * v / 2 + vay * t * t * Math.sin(pha * 12.566 - t * 5); };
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
    if (i) { const m = LU_ANH[luHinh(f.id)], k = Math.min(108 / m[4], 76 / m[5]); c.translate(56 - (m[2] + m[4] / 2) * k, 40 - (m[3] + m[5] / 2) * k); luKhung(c, i, m, 0, k); return; }
    if (!a) return;
    c.setTransform(.7, 0, 0, .7, 58, 40);
    a.parts.forEach(p => {
      const one = () => { c.save(); c.translate(p.x, p.y); p.d(c); c.restore(); };
      p.mirror ? luBoth(c, one) : one();
    });
    a.body(c);
  };
  ve();
  const i = LU_CA[luHinh(f.id)];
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
  const D = LU_VUNG[luVg].dai, y = () => D ? rand(...D) : rand(.07, .78), giua = () => D ? rand(D[0] - .04, D[1] + .04) : rand(-.08, .92);
  f.p = [-margin, y0 ?? y(), rand(.2, .42), giua(), rand(.58, .8), giua(), 1 + margin, y()];
  if (dir < 0) for (let i = 0; i < 8; i += 2) f.p[i] = 1 - f.p[i];
  let L = 0, q = [f.p[0] * lu.W, f.p[1] * lu.H];
  for (let i = 1; i <= 12; i++) { const [x, y] = luBez(f.p, i / 12), n = [x * lu.W, y * lu.H]; L += Math.hypot(n[0] - q[0], n[1] - q[1]); q = n; }
  f.L = L;
  if (luDang(f.sp.id).than) f.waves = L / (64 * lu.s); // khuc luon cua rong dai chung mot than
}
function luSpawn(sp, u = 0) {
  const dir = Math.random() < .5 ? 1 : -1, n = sp.n > 1 ? sp.n - (Math.random() * 2 | 0) : 1;
  let base = null;
  for (let i = 0; i < n && lu.fish.length < lu.cap + 1; i++) {
    const f = { sp, u: u - i * sp.len * .9 * lu.s / lu.W, ph: rand(0, 6), t: rand(0, 9), hit: 0, dead: 0, waves: rand(3, 6), amp: luDang(sp.id).than ? 42 : rand(4, 14), x: -999, y: -999, a: 0, pha: rand(0, 1), nhip: rand(.9, 1.12) };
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
  if (!luDang(f.sp.id).than) return;
  // cac dot than rong cach deu nhau doc duong boi, tinh tu gay ve duoi
  const m = LU_ANH[luDang(f.sp.id).than], b1 = m[4] / LU_DOT * k; let u = f.u - 12 * k / f.dai, p = luPos(f, u); f.than = [p];
  for (let i = 0; i < LU_DOT; i++) {
    const e = luPos(f, u - .003), d = Math.max(f.L * .2, Math.hypot(e[0] - p[0], e[1] - p[1]) / .003); u -= b1 / d; p = luPos(f, u); f.than.push(p);
  }
}
const LU_DOT = 48;
function luStock(dt) {
  const live = lu.fish.filter(f => !f.dead);
  if ((lu.bossIn -= dt) <= 0 && !live.some(f => f.sp.m === 150)) {
    lu.bossIn = rand(30, 48); luSpawn(lu.loai[lu.loai.length - 1]); lu.note = { t: 2.8, s: LU_VUNG[luVg].trum }; luSfx('push');
  }
  if (live.length >= lu.cap) return;
  const ok = lu.loai.filter(s => s.wt && live.filter(f => f.sp === s).length < s.max);
  let r = rand(0, ok.reduce((a, s) => a + s.wt, 0));
  const sp = ok.find(s => (r -= s.wt) <= 0) || ok[0];
  if (sp) luSpawn(sp, lu.filling ? rand(.12, .8) : 0);
}
// Cac hinh tron / elip de va cham
function luTouch(f, x, y) {
  const s = lu.s;
  if (luDang(f.sp.id).than) {
    const k = f.sp.len * s / 100;
    if (Math.hypot(x - f.x, y - f.y) < 32 * k) return true;
    for (let i = 0; i < LU_DOT; i += 3) if (Math.hypot(x - f.than[i][0], y - f.than[i][1]) < (25 - i * .38) * k) return true;
    return false;
  }
  const k = f.sp.len * s / 100, c = Math.cos(f.a), n = Math.sin(f.a), dx = x - f.x, dy = y - f.y;
  const tall = luDang(f.sp.id).cao || (LU_ANH[f.sp.id]?.[5] || 72) * .36;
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
const luGun = () => ({ x: lu.W * lu.gx, y: lu.H - 58 * lu.s });
// ----- Khoa muc tieu, tu ban -----
const LU_TU = 100; // moi lan bat tu ban chi ban toi da chung nay vien roi tat, muon ban tiep phai bam lai
const luSong = f => f && !f.dead && f.x > 0 && f.x < lu.W && f.y > 0 && f.y < lu.H && lu.fish.includes(f);
// Con dang khoa; mat dau thi lay con he so cao nhat trong cac loai da chon (chua chon loai nao: ca tu x8)
function luMuc() {
  if (!lu.khoa) return null;
  if (luSong(lu.muc)) return lu.muc;
  lu.muc = null;
  for (const f of lu.fish) if (luSong(f) && (lu.chon.size ? lu.chon.has(f.sp.id) : f.sp.m >= 8) && (!lu.muc || f.sp.m > lu.muc.sp.m)) lu.muc = f;
  return lu.muc;
}
function luTat() { if (lu.tu) { lu.tu = 0; luNut(); } }
// ----- Ky nang: khong doi xac suat, khong cong tru chip ngoai cac vien thuong -----
const LU_KN = { bang: { hoi: 40, dai: 6 }, bom: { hoi: 12, r: 120, max: 10 }, moi: { hoi: 30 } };
function luBang() { if (lu.hoi.bang > 0) return; lu.bang = LU_KN.bang.dai; lu.hoi.bang = LU_KN.bang.hoi; luSfx('push'); luNut(); }
function luMoi() { // tha moi: goi them mot dan ca nho va vua bat ky
  if (lu.hoi.moi > 0) return;
  lu.hoi.moi = LU_KN.moi.hoi; const ds = lu.loai.filter(f => f.wt && f.m <= 12), cu = lu.cap; lu.cap = cu + 8;
  for (let i = 0; i < 3; i++) luSpawn(ds[Math.random() * ds.length | 0], .04 + i * .06);
  lu.cap = cu; luSfx('wave'); luNut();
}
// Bom: moi con trong vong no la mot vien rieng cung muc dan, tinh y het vien thuong
const luBomCa = (x, y) => lu.fish.filter(f => luSong(f) && Math.hypot(f.x - x, f.y - y) < LU_KN.bom.r * lu.s + f.sp.len * lu.s * .2).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, LU_KN.bom.max);
function luBom(x, y) {
  lu.ngam = null; luNut();
  if (lu.hoi.bom > 0) return 0;
  const ds = luBomCa(x, y);
  if (!ds.length) { luSay('Vòng nổ chưa có cá, không tốn chip'); return 0; }
  if (w.chip < ds.length * luBet) { luSay(need); return 0; }
  lu.hoi.bom = LU_KN.bom.hoi; luSay('');
  lu.no.push({ x, y, t: 0, r: LU_KN.bom.r * lu.s, cap: 3, g: 0, bom: 1 }); if (!still()) lu.rung = .3;
  for (const f of ds) { luShoot(luBet); const win = luHit(luBet, f.sp); f.hit = .35; if (win) luCatch(f, { bet: luBet }, win); }
  luSfx('push'); luHud(); luNut(); return ds.length;
}
// ----- May choi cung: chi de vui mat. Khong goi luShoot, luHit nen khong dung toi chip, me hay lich su cua nguoi choi -----
const LU_MAU = ['#ffb400', '#ff5ac8', '#5fe0ff'];
function luBan() { // xep cho: nguoi choi goc duoi trai, ba may ba goc con lai
  const { W, H, s } = lu, doc = W < H * 1.1, y = lu.H - 40 * s;
  lu.gx = !lu.coMay ? .5 : doc ? .37 : .3; $('lu-cv').parentNode?.style?.setProperty?.('--gx', lu.gx * 100 + '%');
  const cho = lu.coMay ? [[doc ? .86 : .72, y], [doc ? .2 : .3, 36 * s], [doc ? .8 : .7, 36 * s]] : [];
  lu.may = cho.map(([x, y], i) => ({ ten: `Máy ${i + 1}`, y, q: 0, ang: y > H / 2 ? -1.57 : 1.57, cho: rand(.5, 3), con: 0, muc: null, diem: 0, giat: 0, ...lu.may?.[i], x: x * W, y }));
}
function luMayBuoc(dt) {
  const s = lu.s;
  for (const m of lu.may) {
    m.giat = Math.max(0, m.giat - dt * 6);
    if (!luSong(m.muc) || m.muc === lu.muc) { const ds = lu.fish.filter(f => luSong(f) && f !== lu.muc); m.muc = ds[Math.random() * ds.length | 0] || null; }
    if (m.muc) { let d = Math.atan2(m.muc.y - m.y, m.muc.x - m.x) - m.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); m.ang += d * Math.min(1, dt * 6); }
    if ((m.cho -= dt) > 0 || !m.muc) continue;
    if (m.con <= 0) { m.con = 4 + (Math.random() * 9 | 0); m.q = Math.random() * 4 | 0; m.cho = rand(1.2, 4); m.muc = null; continue; }
    m.con--; m.cho = rand(.28, .5) * LU_SUNG[LU_BETS[m.q]].gap / 140; m.giat = 1; const v = (560 * s + 100) * LU_SUNG[LU_BETS[m.q]].toc, c = Math.cos(m.ang), n = Math.sin(m.ang);
    if (lu.dan.length < 18) lu.dan.push({ m, x: m.x + c * 34 * s, y: m.y + n * 34 * s, vx: c * v, vy: n * v, bet: LU_BETS[m.q], age: 0 });
  }
  lu.dan = lu.dan.filter(b => {
    b.age += dt; const n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / (10 * s)) || 1;
    for (let i = 0; i < n; i++) {
      b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      const f = lu.fish.find(f => !f.dead && luTouch(f, b.x, b.y)); if (!f) continue;
      f.hit = Math.max(f.hit, .2); const got = Math.random() * 1000 * f.sp.m < luTile(); lu.nets.push({ x: b.x, y: b.y, t: 0, r: 24 * s, got, mo: .5 });
      if (got) { f.dead = .001; const win = b.bet * f.sp.m; b.m.diem += win; lu.texts.push({ x: f.x, y: f.y, t: 0, s: `${b.m.ten} +${fmt(win)}`, may: LU_MAU[lu.may.indexOf(b.m)] || '#fff' }); }
      return false;
    }
    return b.age < 3 && b.x > -20 && b.x < lu.W + 20 && b.y > -20 && b.y < lu.H + 20;
  });
}
function luAim(x, y) {
  const g = luGun();
  let a = Math.atan2(y - g.y, x - g.x);
  if (a > 0) a = x < g.x ? -Math.PI : 0;
  lu.ang = luClamp(a, -Math.PI + .12, -.12);
}
function luFire() {
  if (lu.cool > 0 || lu.shots.length >= LU_AIR) return;
  if (!luShoot(luBet)) { lu.hold = lu.key = false; luTat(); return luSay(need); }
  const muc = luMuc(); if (muc) luAim(muc.x, muc.y);
  lu.cool = LU_SUNG[luBet].gap / 1000; lu.kick = lu.loe = 1; luSfx('pluck');
  const g = luGun(), v = (620 * lu.s + 120) * LU_SUNG[luBet].toc, c = Math.cos(lu.ang), n = Math.sin(lu.ang);
  lu.shots.push({ x: g.x + c * 48 * lu.s, y: g.y + n * 48 * lu.s, vx: c * v, vy: n * v, bet: luBet, age: 0, bounce: 0, muc });
  if (lu.tu && !lu.hold && !lu.key && !--lu.tu) { luNut(); luSay('Tự bắn đã hết lượt, bấm lại để bắn tiếp'); return luHud(); }
  luSay(''); luHud();
}
function luCatch(f, b, win) {
  f.dead = .001; f.win = win;
  const big = f.sp.m >= 20, g = luGun(), em = still();
  lu.texts.push({ x: f.x, y: f.y, t: 0, s: `+${fmt(win)}`, big });
  lu.no.push({ x: f.x, y: f.y, t: 0, r: f.sp.len * lu.s * (big ? .75 : .5), cap: f.sp.m >= 45 ? 3 : f.sp.m >= 8 ? 2 : 1, g: Math.random() * 6 });
  // xu bay noi duoi nhau theo mot duong cong ve sung; ca nho ra xu bac, ca tu x8 ra xu vang
  if (!em) {
    const hang = f.sp.m >= 45 ? 3 : f.sp.m >= 12 ? 2 : 1, n = Math.min(10, 4 + (f.sp.m / 6 | 0));
    for (let h = 0; h < hang; h++) {
      const lech = (h - (hang - 1) / 2) * 90 * lu.s + rand(-20, 20), cx = (f.x + g.x) / 2 + lech * 1.8, cy = Math.min(f.y, g.y - 80 * lu.s) - 40 * lu.s + Math.abs(lech) * .3;
      for (let i = 0; i < n; i++) lu.coins.push({ p: [f.x + lech * .3, f.y, cx, cy, g.x, g.y], x: f.x, y: f.y, t: -.12 - i * .055 - h * .08, s: (big ? 13 : 10) * lu.s, bac: f.sp.m < 8, g: i * 1.1 });
    }
    if (f.sp.m >= 45) lu.rung = .35;
    if (LU_VUNG[luVg].no === 'lua' && f.sp.m >= 20 && !lu.kinh) { lu.kinh = { t: 0, sp: f.sp, x: f.x, y: f.y, dx: lu.W * rand(.36, .64), dy: lu.H * rand(.4, .56), g: rand(0, 6), lat: Math.cos(f.a) < 0 }; f.dead = .5; }
  }
  if (big) { lu.thang = { t: 0, sp: f.sp, win, bet: b.bet }; if (window.chime) window.chime(true); else luSfx('chip'); } else luSfx('chip');
}

function luStep(dt0) {
  const s = lu.s, dt = dt0 * LU_NHANH;
  lu.T += dt; lu.cool -= dt0; lu.kick = Math.max(0, lu.kick - dt * 6);
  for (const k in lu.hoi) lu.hoi[k] = Math.max(0, lu.hoi[k] - dt0);
  lu.bang = Math.max(0, lu.bang - dt0);
  if (lu.hold || lu.key || lu.tu && (!lu.khoa || luMuc())) luFire();
  const dung = lu.bang > 0; if (!dung) luStock(dt0);
  if (lu.khoa && luMuc() && !lu.hold) luAim(lu.muc.x, lu.muc.y);
  luMayBuoc(dt);
  for (const f of lu.fish) {
    f.t += dt * (f.hit > 0 ? 3 : 1); f.hit -= dt;
    // luc nhanh luc cham nhu ca that; duoi quay nhanh theo toc do
    const da = f.hit > 0 ? .25 : 1 + .28 * Math.sin(f.t * .8 + f.ph);
    if (dung && !f.dead) continue; // dong bang: ca dung yen, dan va luoi van chay
    f.v = (f.v ?? 1) + (da - (f.v ?? 1)) * Math.min(1, dt * 5);
    f.pha = (f.pha || 0) + dt * 1.5 * (luDang(f.sp.id).nhip || 1) * (f.nhip || 1) * (f.dead ? 2.5 : f.hit > 0 ? 1.8 : .45 + .55 * f.v);
    if (f.dead) { f.dead += dt; continue; }
    f.u += f.rate * dt * f.v * f.L / (f.dai || f.L);
    luPlace(f);
  }
  lu.fish = lu.fish.filter(f => f.dead < .8 && f.u < (luDang(f.sp.id).than ? 1 + 4 * f.sp.len * s / f.L : 1));
  let changed = false;
  lu.shots = lu.shots.filter(b => {
    b.age += dt;
    if (b.muc && !luSong(b.muc)) b.muc = null; // muc tieu khong con: bay tiep nhu vien thuong
    if (b.muc) { const v = Math.hypot(b.vx, b.vy), a = Math.atan2(b.muc.y - b.y, b.muc.x - b.x); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; }
    const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / (7 * s)) || 1, h = dt / steps;
    for (let i = 0; i < steps; i++) {
      b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < 0 || b.x > lu.W) { b.vx = -b.vx; b.x = luClamp(b.x, 0, lu.W); b.bounce++; }
      if (b.y < 0 || b.y > lu.H) { b.vy = -b.vy; b.y = luClamp(b.y, 0, lu.H); b.bounce++; }
      for (let j = lu.fish.length - 1; j >= 0; j--) {
        const f = lu.fish[j];
        if (f.dead || b.muc && b.muc !== f || !luTouch(f, b.x, b.y)) continue;
        const win = luHit(b.bet, f.sp);
        lu.nets.push({ x: b.x, y: b.y, t: 0, lua: LU_VUNG[luVg].no === 'vang', r: (26 + 6 * Math.log2(b.bet + 1)) * s, got: win > 0 });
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
    const u = Math.min(1, c.t / .75), v = u * u * (3 - 2 * u), q = 1 - v, p = c.p;
    c.x = q * q * p[0] + 2 * q * v * p[2] + v * v * p[4]; c.y = q * q * p[1] + 2 * q * v * p[3] + v * v * p[5];
    if (u >= 1) lu.nhan = 1;
    return u < 1;
  });
  const song = LU_VUNG[luVg].no ? 1.9 : .7; lu.no = lu.no.filter(n => (n.t += dt) < song);
  if (lu.kinh && (lu.kinh.t += dt) > 1.35) lu.kinh = null;
  lu.loe = Math.max(0, (lu.loe || 0) - dt * 11); lu.nhan = Math.max(0, (lu.nhan || 0) - dt * 5); lu.rung = Math.max(0, (lu.rung || 0) - dt); lu.nang = Math.max(0, (lu.nang || 0) - dt * 2.2);
  if (lu.thang && (lu.thang.t += dt0) > 2.7) lu.thang = null;
  if (lu.note && (lu.note.t -= dt0) <= 0) lu.note = null;
}

// ===== Ve =====
// Nen tinh: nuoc, mat song, day bien
function luBackdrop() {
  const e = document.createElement('canvas'), { W, H, d, s } = lu;
  e.width = W * d; e.height = H * d;
  const c = e.getContext('2d'); c.scale(d, d);
  const v = LU_VUNG[luVg], anh = luNen(W > H ? 'nenngang' : 'nendoc', v.thu);
  lu.anhNen = !!anh;
  if (anh) { // nhin tu tren xuong: phu kin, them mot lop nuoc mau rieng cua vung va toi dan ra mep cho ca noi len
    const k = Math.max(W / anh.naturalWidth, H / anh.naturalHeight), w2 = anh.naturalWidth * k, h2 = anh.naturalHeight * k;
    c.drawImage(anh, (W - w2) / 2, (H - h2) / 2, w2, h2);
    c.globalCompositeOperation = 'soft-light'; c.fillStyle = v.nhuom || '#ff9a3c70'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'multiply'; const sau = c.createRadialGradient(W * .5, H * .42, 0, W * .5, H * .5, Math.hypot(W, H) * .6); // nen sau, toi: chi con mot vung sang giua cho ca noi khoi
    sau.addColorStop(0, '#9aa6c8'); sau.addColorStop(.5, '#56608e'); sau.addColorStop(1, '#262a52'); c.fillStyle = sau; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    const toi = c.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .3, W / 2, H * .5, Math.hypot(W, H) * .58);
    toi.addColorStop(0, v.nuoc + '00'); toi.addColorStop(.55, v.toi?.[0] || '#1a144030'); toi.addColorStop(1, v.toi?.[1] || '#0a0a34d8'); c.fillStyle = toi; c.fillRect(0, 0, W, H);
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
// Mang sang duoi day nuoc: o vuong lap lien nhau, tinh mot lan tu khoang cach toi cac diem gan nhat
const luMangO = {};
function luMang() {
  const [r0, g0, b0] = LU_VUNG[luVg].mang || [255, 226, 165], ten = luVg;
  if (luMangO[ten]) return luMangO[ten];
  const n = 192, e = document.createElement('canvas'), P = Array.from({ length: 15 }, () => [rand(0, n), rand(0, n)]); e.width = e.height = n;
  const c = e.getContext('2d'), d = c.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let a = 1e9, b = 1e9;
    for (const [u, v] of P) {
      let dx = Math.abs(x + 7 * Math.sin(y * Math.PI / 48) - u), dy = Math.abs(y + 7 * Math.sin(x * Math.PI / 48) - v); dx = Math.min(dx, n - dx); dy = Math.min(dy, n - dy);
      const r = Math.hypot(dx, dy); if (r < a) { b = a; a = r; } else if (r < b) b = r;
    }
    const v = Math.max(0, 1 - (b - a) / 26), i = (y * n + x) * 4;
    d.data[i] = r0; d.data[i + 1] = g0; d.data[i + 2] = b0; d.data[i + 3] = 255 * v * v * v * .9;
  }
  c.putImageData(d, 0, 0); return luMangO[ten] = e;
}
function luMangVe(c, t) {
  const { W, H, s } = lu, o = luMang(), al = LU_VUNG[luVg].song, p = lu.mau ||= c.createPattern(o, 'repeat');
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = p;
  for (const [k, a, vx, vy] of [[1.7, al, 9, 5], [2.5, al * .7, -7, 8]]) {
    const z = k * s, x = (t * vx) % (192 * z), y = (t * vy) % (192 * z);
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(z, z); c.fillRect(-x / z, -y / z, W / z, H / z); c.restore();
  }
  c.restore();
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
  const th = luDang(f.sp.id).than, im = LU_CA[bong ? th + 'b' : th], m = LU_ANH[th], P = f.than;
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
  const sp = f.sp, k = sp.len * lu.s / 100, gone = f.dead / .8, g3 = luDang(sp.id), rong = !!g3.than, ten = luHinh(sp.id), m = LU_ANH[ten];
  c.save();
  if (gone) c.globalAlpha = gone < .5 ? 1 : 2 - gone * 2;
  if (rong) { luRongThan(c, f, k, gone, true); luRongThan(c, f, k, gone); }
  c.translate(f.x, f.y);
  const spin = (f.hit > 0 && !f.dead ? Math.sin(f.t * 14) * .07 * Math.min(1, f.hit * 5) : 0) + gone * gone * 4, trai = Math.cos(f.a) < 0;
  let uon = f.cong || 0;
  if (g3.tren) c.rotate(f.a + spin);
  else {
    if (trai) { c.scale(-1, 1); uon = -uon; }
    const g = Math.atan2(Math.sin(f.a), Math.abs(Math.cos(f.a)));
    c.rotate((g3.dung ? .16 * Math.tanh(g) : rong ? g * .8 : .8 * Math.tanh(g / .8)) + spin);
  }
  const co = 1 - gone * .55; c.scale(co, co);
  const vay = rong || g3.dung || still() ? 0 : m[5] * (g3.uon === 0 ? 0 : g3.tren ? .06 : .11);
  if (rong || g3.dung) uon = 0; else uon *= g3.uon ?? 1;
  const bong = LU_CA[ten + 'b'], q = LU_CA[ten + 'q'];
  if (bong?.naturalWidth) { // bong do lech xuong duoi ben phai man hinh, doi nguoc ve truc cua ca
    const M = c.getTransform(), a = c.globalAlpha, h = (10 + sp.len * .09) * lu.s * lu.d;
    c.globalAlpha = a * .42; c.setTransform(M.a, M.b, M.c, M.d, M.e + h * .55, M.f + h); luKhung(c, bong, m, f.pha, k, 0, .7, vay); c.setTransform(M); c.globalAlpha = a;
  }
  if (q?.naturalWidth) { const a = c.globalAlpha; c.globalAlpha = a * (.8 + .2 * Math.sin(f.t * 3)); luKhung(c, q, m, f.pha, k, uon, .15, vay); c.globalAlpha = a; }
  luKhung(c, img, m, f.pha, k, uon, .7, vay);
  if (f.hit > .22 || f.dead && f.dead < .2) { const i = luDo(ten, img); c.globalAlpha *= f.dead ? .6 : sp.m >= 20 ? .28 : .5; luKhung(c, i, m, f.pha, k, uon, .7, vay); }
  c.restore();
}
// Ca gia tri cao: tia sang quay va quang mau phia sau, hat sang va sao lap lanh phia truoc. Hang cang cao cang nhieu lop
const LU_HANG = m => m >= 150 ? 3 : m >= 45 ? 2 : m >= 20 ? 1 : 0;
const LU_TIAMAU = { 1: ['#3aa8ff'], 2: ['#ffb01a'], 3: ['#ffc23a', '#ff3a1a'] }, LU_TIA = {};
function luTia(col) {
  if (LU_TIA[col]) return LU_TIA[col];
  const e = LU_TIA[col] = document.createElement('canvas'), n = 256; e.width = e.height = n; const c = e.getContext('2d'); c.translate(n / 2, n / 2);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r = n / 2 * (i % 2 ? .98 : .72), w = i % 2 ? .1 : .16, g = c.createRadialGradient(0, 0, r * .15, 0, 0, r); g.addColorStop(0, col + 'c0'); g.addColorStop(.6, col + '50'); g.addColorStop(1, col + '00');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * r, Math.sin(a - w) * r); c.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r); c.fill();
  }
  return e;
}
let luSaoO = null;
function luSao(c, x, y, r) {
  if (!luSaoO) { const e = luSaoO = document.createElement('canvas'); e.width = e.height = 64; const q = e.getContext('2d'); luDom(q, 32, 32, 20, '#ffe9a0'); q.translate(32, 32); luP(q, 'M0-31Q2.5-2.5 31 0 2.5 2.5 0 31-2.5 2.5-31 0-2.5-2.5 0-31Z', '#ffffff', 0); }
  c.drawImage(luSaoO, x - r, y - r, r * 2, r * 2);
}
function luHaoSau(c, f) {
  const h = LU_HANG(f.sp.m); if (!h || f.dead) return;
  const s = lu.s, R = f.sp.len * s * (h > 2 ? .82 : .7), em = still(), T = em ? 0 : f.t, l = LU_TIAMAU[h];
  c.save(); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = .34 + .08 * Math.sin(T * 2.4); luDom(c, f.x, f.y, R * 1.15, l[0]);
  l.forEach((m, i) => { const r = R * (1 + i * .16 + .05 * Math.sin(T * 2 + i)); c.save(); c.globalAlpha = .5; c.translate(f.x, f.y); c.rotate(T * (i % 2 ? -.35 : .28) + i * .4); c.drawImage(luTia(m), -r, -r, r * 2, r * 2); c.restore(); });
  if (h > 1 && !em) for (let i = 1; i < 12; i++) { // vet hat sang keo theo duong boi
    const k = i / 12, u = f.u - (.34 + k * .5) * f.sp.len * s / (f.dai || f.L), [x, y] = luPos(f, u), n = f.t * 3 + i * 2.1; c.globalAlpha = (1 - k) * .8; luDom(c, x + Math.sin(n) * 13 * s, y + Math.cos(n * 1.3) * 13 * s, (9 - 5 * k) * s, l[i % l.length]);
  }
  c.restore();
}
function luHaoTruoc(c, f) {
  const h = LU_HANG(f.sp.m); if (f.dead) return;
  if (h && !still()) {
    const s = lu.s, m = LU_ANH[luHinh(f.sp.id)] || [0, 0, -50, -30, 100, 60], a = f.sp.len * s / 100 * m[4] * .36, b = f.sp.len * s / 100 * m[5] * .26, co = Math.cos(f.a), si = Math.sin(f.a), dung = luDang(f.sp.id).dung;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2 + h * 2; i++) { // sao nhay sang luan phien tren minh ca
      const v = f.t * .9 + i * .37 + f.ph, u = v % 1, n = Math.floor(v) * 7 + i * 13, p = Math.cos(n * 2.4) * a, q = Math.sin(n * 1.7) * b, r = Math.sin(u * Math.PI) ** 2 * (7 + 4 * h) * s; if (r > 1) luSao(c, f.x + (dung ? p : p * co - q * si), f.y + (dung ? q : p * si + q * co), r);
    }
    if (h > 2) for (let i = 0; i < 7; i++) { const g = f.t * 1.5 + i * .898, z = Math.sin(g); c.globalAlpha = .55 + .45 * z; luDom(c, f.x + Math.cos(g) * a * 1.35, f.y + z * b * 1.25, (9 + 4 * z) * s, LU_TIAMAU[3][i % 2]); }
    c.restore();
  }
  if (f.sp.m >= 12 && f.x > 0 && f.x < lu.W) { // bien he so
    const h2 = Math.max(1, h), z = (12 + h2 * 3) * Math.max(.85, lu.s), y = f.y - (LU_ANH[luHinh(f.sp.id)]?.[5] || 70) * .4 * f.sp.len * lu.s / 100 - z * .4, w = z * (String(f.sp.m).length * .58 + 1.5), x = luClamp(f.x, w / 2, lu.W - w / 2);
    c.save(); c.beginPath(); c.roundRect(x - w / 2, y - z * .62, w, z * 1.24, z * .62); c.fillStyle = ['', '#0c3a8ae0', '#a01436e8', '#6a10b0f0'][h2]; c.fill(); c.lineWidth = 1.6; c.strokeStyle = h > 1 ? '#ffe28a' : '#9ae8ff'; c.stroke(); luSo(c, `x${f.sp.m}`, x, y + z * .06, z); c.restore();
  }
}
function luFishDraw(c, f) {
  const anh = luCa(f.sp.id);
  if (anh) { luHaoSau(c, f); luFish3d(c, f, anh); return luHaoTruoc(c, f); }
  const sp = f.sp, img = lu.sprites[sp.id], a = LU_ART[sp.id];
  if (!img) return; // vung moi chi co hinh 3D, doi tai xong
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
// Chu so vang: chuyen mau tu kem xuong cam, vien nau dam
function luSo(c, s, x, y, size) {
  c.font = `800 ${size}px 'Baloo 2',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * .24; c.strokeStyle = '#3a1400'; c.strokeText(s, x, y + size * .05);
  const g = c.createLinearGradient(0, y - size * .4, 0, y + size * .4); g.addColorStop(0, '#fffbe0'); g.addColorStop(.45, '#ffd840'); g.addColorStop(.55, '#ffab10'); g.addColorStop(1, '#ff7a00');
  c.fillStyle = g; c.fillText(s, x, y);
}
// Luoi bung ve san ra anh dem: suong, hai lop day, nut luoi sang
const LU_LUOI = {};
function luNetAnh(col) {
  if (LU_LUOI[col]) return LU_LUOI[col];
  const e = document.createElement('canvas'), n = 256, m = n / 2; e.width = e.height = n;
  const c = e.getContext('2d'), g = c.createRadialGradient(m, m, 0, m, m, m);
  g.addColorStop(0, col + 'b0'); g.addColorStop(.45, col + '50'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, n, n);
  c.translate(m, m); const R = m * .84, V = [.3, .56, .8, 1], diem = [];
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, b = a + Math.PI / 5, k = i % 2 ? .9 : 1, k2 = i % 2 ? 1 : .9;
    p.moveTo(0, 0); p.lineTo(Math.cos(a) * R * k, Math.sin(a) * R * k);
    for (const q of V) { const x = Math.cos(a) * R * q * k, y = Math.sin(a) * R * q * k; diem.push([x, y, q]); p.moveTo(x, y); p.quadraticCurveTo(Math.cos(a + Math.PI / 10) * R * q * .8, Math.sin(a + Math.PI / 10) * R * q * .8, Math.cos(b) * R * q * k2, Math.sin(b) * R * q * k2); }
  }
  c.lineCap = 'round'; c.strokeStyle = col + '90'; c.lineWidth = 7; c.stroke(p); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(p);
  for (const [x, y, q] of diem) { luO(c, x, y, 6.5 - q, 6.5 - q, col); luO(c, x, y, 3.2, 3.2, '#ffffff'); }
  return LU_LUOI[col] = e;
}
function luNet(c, x, y, r, rot, col = '#4fdcff') {
  c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(luNetAnh(col), -r * 1.18, -r * 1.18, r * 2.36, r * 2.36); c.restore();
}
// Dom sang tron mem, dung chung cho chop no, lua nong va quang
const LU_DOM = {};
function luDom(c, x, y, r, col) {
  let e = LU_DOM[col];
  if (!e) {
    e = LU_DOM[col] = document.createElement('canvas'); e.width = e.height = 96;
    const q = e.getContext('2d'), g = q.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, '#ffffff'); g.addColorStop(.22, col); g.addColorStop(.55, col + '55'); g.addColorStop(1, col + '00'); q.fillStyle = g; q.fillRect(0, 0, 96, 96);
  }
  c.drawImage(e, x - r, y - r, r * 2, r * 2);
}
// Kieu no rieng cua tung vung, ve chong len no thuong. xu: xu tung roi roi; bot: qua cau trang va bong bong; lua: vom lua va khoi; vang: vong vang no cham kem bui
function luNoVung(c, n, kieu) {
  const s = lu.s, em = still(), R = n.r, q = (i, k) => (i * k % 17) / 17;
  if (kieu === 'xu' && n.cap > 2 && !em) {
    const u = n.t / 1.9, d = 1 - (1 - Math.min(1, n.t / .55)) ** 3; c.save(); c.globalAlpha = Math.min(1, (1 - u) * 3);
    for (let i = 0; i < 44; i++) { const a = n.g + i * 2.4, l = R * (.4 + 1.9 * q(i, 7)) * d; luXu(c, { x: n.x + Math.cos(a) * l, y: n.y + Math.sin(a) * l * .8 + 260 * s * Math.max(0, n.t - .35) ** 2 * (.6 + q(i, 5)), s: (8 + 7 * q(i, 11)) * s, t: n.t * (1 + q(i, 3)), g: i }); }
    c.restore();
  }
  if (kieu === 'bot') {
    const u = n.t / .75; if (u >= 1) return; const d = 1 - (1 - u) ** 3; c.save(); c.globalAlpha = 1 - u;
    const g = c.createRadialGradient(n.x, n.y, R * d * .2, n.x, n.y, R * d); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#e8f8ffc0'); g.addColorStop(.85, '#8ad8ff80'); g.addColorStop(1, '#8ad8ff00'); c.fillStyle = g; c.beginPath(); c.arc(n.x, n.y, R * d, 0, 7); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.6 * s; if (!em) for (let i = 0; i < 16; i++) { const a = i * 2.4 + n.g, l = R * d * (.5 + .9 * q(i, 7)), r = (3 + 8 * q(i, 5)) * s * (1 - u * .4), x = n.x + Math.cos(a) * l, y = n.y + Math.sin(a) * l - 60 * s * u * u; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.fillStyle = '#ffffffb0'; c.fillRect(x - r * .45, y - r * .5, r * .3, r * .3); }
    c.restore();
  }
  if (kieu === 'lua') {
    const u = n.t / .62; if (u >= 1) return; const d = 1 - (1 - u) ** 3, r = R * (.35 + .95 * d); c.save(); c.globalAlpha = Math.min(1, (1 - u) * 1.8);
    const g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffd23a'); g.addColorStop(.68, '#ff7a10e0'); g.addColorStop(.9, '#d8300880'); g.addColorStop(1, '#d8300800'); c.fillStyle = g; c.beginPath(); c.ellipse(n.x, n.y - r * .12, r, r * .88, 0, 0, 7); c.fill();
    if (!em) for (let i = 0; i < 9; i++) { const a = n.g + i * .698, l = r * (.75 + .35 * q(i, 7)), b = R * (.16 + .16 * q(i, 5)) * (.6 + u); luO(c, n.x + Math.cos(a) * l, n.y + Math.sin(a) * l * .8 - R * .3 * u, b, b, i % 2 ? '#5a3a30a0' : '#ffb04ab0'); }
    c.restore();
  }
  if (kieu === 'vang') {
    const u = n.t / 1.1; if (u >= 1) return; const d = 1 - (1 - u) ** 2; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u;
    for (const [k, w, m] of [[1.1, 12, '#ff9a20'], [1.1, 4, '#fff4b0'], [.72, 6, '#ff5ac8']]) { c.strokeStyle = m; c.lineWidth = w * s * (1 - u * .6); c.beginPath(); c.arc(n.x, n.y, R * k * (.2 + d), 0, 7); c.stroke(); }
    if (!em) for (let i = 0; i < 26; i++) { const a = i * 2.4 + n.g, l = R * (.3 + 1.2 * q(i, 7)) * d, r = (4 + 5 * q(i, 5)) * s * (1 - u * .5); luDom(c, n.x + Math.cos(a) * l, n.y + Math.sin(a) * l + 24 * s * u, r, i % 3 ? '#ffc040' : '#ff7ae0'); }
    c.restore();
  }
}
// Song Nuoc: con lon bi hat van thang vao man hinh, kinh nut roi truot xuong
function luKinh(c) {
  const v = lu.kinh, im = luCa(v.sp.id), m = LU_ANH[luHinh(v.sp.id)], { W, H, s } = lu, bay = Math.min(1, v.t / .38), sau = Math.max(0, v.t - .38), x = v.x + (v.dx - v.x) * bay, y = v.y + (v.dy - v.y) * bay - 90 * s * Math.sin(bay * Math.PI) + 170 * s * sau ** 2;
  c.save(); c.globalAlpha = .95 * Math.min(1, (1.35 - v.t) * 3.5);
  if (im) { c.save(); const k = v.sp.len * s / 100 * (1 + Math.max(0, H * .36 / (v.sp.len * s) - 1) * bay) * (sau > 0 && sau < .1 ? 1.06 : 1); c.translate(x, y); c.rotate(bay * 6.283 + v.g * .05); if (v.lat) c.scale(-1, 1); luKhung(c, im, m, v.t, k); c.restore(); }
  if (sau > 0) {
    c.save(); c.translate(v.dx, v.dy); c.strokeStyle = '#ffffffd0'; c.lineCap = 'round';
    for (let i = 0; i < 13; i++) { const a = v.g + i * .4833, l = H * (.16 + .13 * (i * 7 % 5) / 5), b = a + .16 * (i % 2 ? 1 : -1); c.lineWidth = (i % 3 ? 1.3 : 2.4) * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l * .5, Math.sin(a) * l * .5); c.lineTo(Math.cos(b) * l, Math.sin(b) * l); c.stroke(); }
    c.lineWidth = 1.1 * s; for (const r of [.055, .1, .15]) { c.beginPath(); for (let i = 0; i <= 13; i++) { const a = v.g + i * .4833, l = H * r * (.86 + .28 * (i * 5 % 4) / 4); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.stroke(); }
    c.restore();
  }
  c.restore();
}
// No ba co: chop, vong song, tia va manh sang
function luNo(c, n) {
  const kieu = LU_VUNG[luVg].no;
  if (n.bom) { luNoVung(c, n, 'lua'); if (n.t >= .7) return; } else if (kieu) luNoVung(c, n, kieu);
  if (n.t >= .7 || !n.bom && (kieu === 'lua' || kieu === 'bot')) return;
  const u = n.t / .7, em = still(), mo = 1 - u; c.save(); c.globalCompositeOperation = 'lighter';
  if (u < .5) { c.globalAlpha = 1 - u * 2; luDom(c, n.x, n.y, n.r * (.7 + u * 1.6), n.cap > 2 ? '#ff9a20' : n.cap > 1 ? '#ffd040' : '#5fe0ff'); }
  const e = 1 - (1 - u) ** 3;
  c.globalAlpha = mo * .9; c.strokeStyle = n.cap > 1 ? '#ffe9a0' : '#c8f6ff'; c.lineWidth = Math.max(1, 7 * lu.s * mo); c.beginPath(); c.arc(n.x, n.y, n.r * (.25 + e * 1.15), 0, 7); c.stroke();
  if (n.cap > 2) { c.lineWidth = Math.max(1, 4 * lu.s * mo); c.strokeStyle = '#ff7ae0'; c.beginPath(); c.arc(n.x, n.y, n.r * (.1 + e * 1.6), 0, 7); c.stroke(); }
  if (!em) {
    const m = [8, 12, 18][n.cap - 1];
    for (let i = 0; i < m; i++) {
      const a = n.g + i * 6.283 / m + (i % 3) * .13, d = n.r * (.3 + e * (1 + (i * 37 % 10) / 12)), l = n.r * .3 * mo * (1 + i % 2), x = Math.cos(a), y = Math.sin(a);
      c.fillStyle = i % 2 ? '#fff6c8' : n.cap > 1 ? '#ffb020' : '#7ae8ff'; const w = 3.2 * lu.s * mo + .6;
      c.beginPath(); c.moveTo(n.x + x * d - y * w, n.y + y * d + x * w); c.lineTo(n.x + x * (d + l), n.y + y * (d + l)); c.lineTo(n.x + x * d + y * w, n.y + y * d - x * w); c.lineTo(n.x + x * (d - l * .6), n.y + y * (d - l * .6)); c.fill();
    }
  }
  c.restore();
}
function luXu(c, q) {
  const im = luNen('xu'), r = q.s;
  if (!im) { const k = Math.max(.2, Math.abs(Math.cos(q.t * 12))); luO(c, q.x, q.y, r * k, r, q.bac ? '#c8d4e4' : '#ffc62e', 2); return; }
  const o = im.naturalWidth / 16, i = Math.floor(((q.t * 1.5 + q.g * .1) % 1 + 1) % 1 * 16); c.drawImage(im, i * o, q.bac ? o : 0, o, o, q.x - r * 1.15, q.y - r * 1.15, r * 2.3, r * 2.3);
}
// Bang thang lon ve ngay tren canvas, khong chan tay nguoi choi
function luThangVe(c) {
  const q = lu.thang, { W, H } = lu, em = still(), R = Math.min(W * .24, H * .19), u = q.t, vao = em ? 1 : Math.min(1, u / .32), ra = Math.min(1, (2.7 - u) / .35);
  const co = em ? 1 : 1 + 2.7 * (vao - 1) ** 3 + 1.7 * (vao - 1) ** 2;
  c.save(); c.translate(W / 2, H * .33); c.globalAlpha = Math.max(0, ra); c.scale(co, co);
  c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, 0, 0, R * 2.3, '#ffa020'); c.rotate(em ? 0 : u * .5);
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, k = i % 2 ? 2.1 : 1.65, g = c.createLinearGradient(0, 0, Math.cos(a) * R * k, Math.sin(a) * R * k); g.addColorStop(.4, '#ffd860aa'); g.addColorStop(1, '#ffd86000'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - .1) * R * k, Math.sin(a - .1) * R * k); c.lineTo(Math.cos(a + .1) * R * k, Math.sin(a + .1) * R * k); c.fill(); }
  c.restore();
  // khien: ba vong vang long nhau, dinh ngoc, long xanh tham
  const vong = (r, tren, duoi) => { const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, tren); g.addColorStop(.5, duoi); g.addColorStop(1, tren); luO(c, 0, 0, r, r, g); };
  vong(R * 1.06, '#5a2400', '#3a1200'); vong(R * 1.03, '#fff4b0', '#e08a10'); vong(R * .94, '#b05a08', '#ffd850'); vong(R * .88, '#2a0c00', '#2a0c00');
  luO(c, 0, 0, R * .86, R * .86, luRg(c, '#2f8cff', '#081a5a', 0, -R * .2, R * 1.05));
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .26, x = Math.cos(a) * R * .985, y = Math.sin(a) * R * .985; luO(c, x, y, R * .05, R * .05, i % 2 ? '#ff2a5a' : '#38e0ff'); luO(c, x - R * .012, y - R * .016, R * .018, R * .018, '#fff'); }
  const im = luCa(q.sp.id), m = LU_ANH[luHinh(q.sp.id)];
  if (im) { const k = Math.min(R * 2.1 / m[4], R * 1.5 / m[5]); c.save(); c.translate(-(m[2] + m[4] / 2) * k, -(m[3] + m[5] / 2) * k - R * .1); luKhung(c, im, m, u * (luDang(q.sp.id).nhip || 1), k); c.restore(); }
  // dai lua ghi ten va he so
  const bw = R * 1.25, by = R * .74, bh = R * .2, g = c.createLinearGradient(0, by - bh, 0, by + bh); g.addColorStop(0, '#ff5a4a'); g.addColorStop(.5, '#d01030'); g.addColorStop(1, '#7a0828');
  for (const z of [-1, 1]) { c.beginPath(); c.moveTo(z * bw * .8, by - bh * .6); c.lineTo(z * bw * 1.28, by - bh * .5); c.lineTo(z * bw * 1.14, by + bh * .4); c.lineTo(z * bw * 1.28, by + bh * 1.3); c.lineTo(z * bw * .8, by + bh * 1.2); c.fillStyle = '#7a0828'; c.fill(); c.strokeStyle = '#ffcf50'; c.lineWidth = 2; c.stroke(); }
  c.beginPath(); c.roundRect(-bw, by - bh, bw * 2, bh * 2, bh * .35); c.fillStyle = g; c.fill(); c.strokeStyle = '#ffdf80'; c.lineWidth = Math.max(2, R * .03); c.stroke();
  luText(c, `${q.sp.name}  x${q.sp.m}`, 0, by + 1, R * .21, '#fff6d8');
  const dem = em ? 1 : Math.min(1, u / .9); luSo(c, `+${fmt(Math.round(q.win * (1 - (1 - dem) ** 3)))}`, 0, R * 1.32, R * .5);
  c.restore();
}
// Bon kieu dan ve san, mui huong sang phai. Cap cao thi duoi dai va nhieu lop hon
const LU_DAN = {};
function luDanAnh(bet) {
  if (LU_DAN[bet]) return LU_DAN[bet];
  const e = document.createElement('canvas'); e.width = 220; e.height = 80; const c = e.getContext('2d'), q = LU_BETS.indexOf(bet); c.translate(168, 40); c.globalCompositeOperation = 'lighter';
  const [a, b] = [['#18a8ff', '#a8f4ff'], ['#18e070', '#e8ff8a'], ['#ff6a08', '#ffe860'], ['#b030ff', '#ff8af0']][q] || ['#18a8ff', '#fff'], L = [70, 95, 120, 150][q], r = [9, 11, 13, 16][q];
  const g = c.createLinearGradient(-L, 0, r, 0); g.addColorStop(0, a + '00'); g.addColorStop(.6, a + '90'); g.addColorStop(1, b);
  c.fillStyle = g; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(-L * .3, -r * 1.1, 4, -r); c.arc(4, 0, r, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(-L * .3, r * 1.1, -L, 0); c.fill();
  luDom(c, 2, 0, r * 2.5, a);
  if (q > 0) for (const z of [-1, 1]) { c.strokeStyle = b + '90'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= L * .8; x += 4) c.lineTo(-x, z * Math.sin(x * .11 + 1) * r * .8 * (1 - x / L)); c.stroke(); }
  c.globalCompositeOperation = 'source-over';
  if (q === 0) luP(c, 'M13 0L2-6-9 0 2 6Z', '#e8fdff', 1.5, '#0a70d0');
  if (q === 1) { luO(c, 3, 0, 8, 7, '#f6ffd0'); luO(c, 5, -1, 4, 3.4, '#ffffff'); }
  if (q === 2) luP(c, 'M20 0L0-10 5-3-16-7-6 0-16 7 5 3 0 10Z', '#fff3b0', 1.6, '#c83a00');
  if (q === 3) { luP(c, 'M26 0L6-8 0-16-4-6-20-9-9 0-20 9-4 6 0 16 6 8Z', '#ffe0ff', 1.6, '#6a08b0'); luO(c, 4, 0, 5, 4, '#ff3ac0'); luO(c, 5, -1, 2, 1.8, '#fff'); }
  return LU_DAN[bet] = e;
}
function luCannon(c) {
  const g = luGun(), s = lu.s, col = { 1: '#2fd0ff', 5: '#2fe08a', 10: '#ffb400', 50: '#c84dff' }[luBet] || '#2fd0ff', q = Math.max(0, LU_BETS.indexOf(luBet));
  const anh = luNen('sung' + (q + 1)), de = luNen('desung'), D = [158, 170, 186, 206][q] * s, B = 150 * s;
  c.save(); c.translate(g.x, g.y);
  if (anh && de) {
    luO(c, 4 * s, 12 * s, 66 * s, 62 * s, '#02061a70');
    if (lu.nhan > 0 || lu.nang > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, lu.nhan * .5 + lu.nang); luDom(c, 0, 0, (95 + 60 * lu.nang) * s, lu.nang > 0 ? col : '#ffd040'); c.restore(); }
    c.drawImage(de, -B / 2, -B / 2, B, B);
    c.save(); c.rotate(lu.ang + Math.PI / 2); c.translate(0, lu.kick * 7 * s);
    const to = 1 + .12 * Math.sin(Math.min(1, lu.nang) * Math.PI); c.scale(to, to);
    c.drawImage(anh, -D / 2, -D / 2, D, D);
    if (lu.loe > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = lu.loe; luDom(c, 0, -D * .47, (20 + 9 * q) * s * (1.3 - lu.loe * .3), col); luDom(c, 0, -D * .5, (9 + 4 * q) * s, '#ffffff'); }
    c.restore();
    // bien so nam tren nong: ve lai phan duoi cua de, cat theo dang bien
    c.beginPath(); for (const [x, y] of [[.07, .655], [.31, .695], [.69, .695], [.93, .655], [1, .95], [0, .95]]) c.lineTo((x - .5) * B, (y - .5) * B);
    c.save(); c.clip(); c.drawImage(de, -B / 2, -B / 2, B, B); c.restore();
    luSo(c, String(luBet), 0, B * .285, 19 * s); c.restore(); return;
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
// Sung may: ve nho, ghi ro ten "May"; hai sung tren quay nguoc xuong
function luMayVe(c) {
  const s = lu.s, de = luNen('desung');
  lu.may.forEach((m, i) => {
    const anh = luNen('sung' + (m.q + 1)), tren = m.y < lu.H / 2, B = 92 * s, D = [100, 108, 118, 130][m.q] * s, d = m.x < lu.W / 2 ? 1 : -1;
    c.save(); c.translate(m.x, m.y);
    if (anh && de) { c.save(); if (tren) c.rotate(Math.PI); c.drawImage(de, -B / 2, -B / 2, B, B); c.restore(); c.save(); c.rotate(m.ang + Math.PI / 2); c.translate(0, m.giat * 5 * s); c.drawImage(anh, -D / 2, -D / 2, D, D); c.restore(); }
    else luO(c, 0, 0, 24 * s, 24 * s, '#35108a', 3);
    const z = Math.max(11, 13 * s), y = tren ? -m.y + z * .85 : lu.H - m.y - z * .85, x = tren ? d * (B * .5 + z * 2.6) : 0, chu = tren ? `${m.ten} · ${fmt(m.diem)}` : m.ten; c.font = `800 ${z}px 'Baloo 2',sans-serif`; const w = c.measureText?.(chu)?.width + z || 60;
    const xx = tren ? d * (B * .45 + w / 2) : 0; c.beginPath(); c.roundRect(xx - w / 2, y - z * .75, w, z * 1.5, z * .75); c.fillStyle = '#12032ed0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = LU_MAU[i]; c.stroke(); luText(c, chu, xx, y + 1, z * .92, '#fff');
    c.restore();
  });
}
function luNgamVe(c, f) { // vong ngam quanh con dang khoa va day cham tu sung toi
  const s = lu.s, g = luGun(), r = Math.max(30 * s, f.sp.len * s * .42), q = still() ? 0 : lu.T; c.save();
  c.strokeStyle = '#ff3a4ab0'; c.lineWidth = 3 * s; c.setLineDash?.([4 * s, 9 * s]); c.lineDashOffset = -q * 40; c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(f.x, f.y); c.stroke(); c.setLineDash?.([]);
  c.translate(f.x, f.y); c.rotate(q * .8); for (const [m, w] of [['#4a0010', 6], ['#ff4a5a', 3]]) { c.strokeStyle = m; c.lineWidth = w * s; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * 1.571 + .25, i * 1.571 + 1.32); c.stroke(); c.beginPath(); c.moveTo(Math.cos(i * 1.571) * r * .82, Math.sin(i * 1.571) * r * .82); c.lineTo(Math.cos(i * 1.571) * r * 1.16, Math.sin(i * 1.571) * r * 1.16); c.stroke(); } }
  c.restore();
}
function luBomVe(c) { // vong no dang ngam, ghi ro so con va so chip se tru
  const { x, y } = lu.ngam, s = lu.s, r = LU_KN.bom.r * s, ds = luBomCa(x, y); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#ff5a1a38'; c.fill(); c.strokeStyle = '#ffd23a'; c.lineWidth = 3; c.setLineDash?.([10, 7]); c.lineDashOffset = -lu.T * 30; c.stroke(); c.setLineDash?.([]);
  for (const f of ds) { c.beginPath(); c.arc(f.x, f.y, 9 * s, 0, 7); c.fillStyle = '#ffd23ac0'; c.fill(); }
  luSo(c, `${ds.length} con, ${fmt(ds.length * luBet)} chip`, luClamp(x, 90, lu.W - 90), Math.max(20, y - r - 14 * s), 20 * Math.max(.85, s)); c.restore();
}
function luBangVe(c) { // man bang: vien trang xanh, tinh the o mep
  const { W, H, s } = lu, a = Math.min(1, lu.bang * 2, (LU_KN.bang.dai - lu.bang) * 4 + .2); c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.hypot(W, H) * .56); g.addColorStop(0, '#8adfff18'); g.addColorStop(.6, '#a8eaff48'); g.addColorStop(1, '#f0fdffd8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#ffffffd0'; c.lineWidth = 2 * s; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const p = i * .618 % 1 * 2 * (W + H), x = p < W ? p : p < W + H ? W : p < 2 * W + H ? 2 * W + H - p : 0, y = p < W ? 0 : p < W + H ? p - W : p < 2 * W + H ? H : 2 * (W + H) - p, r = (16 + i * 7 % 22) * s; c.beginPath(); for (let k = 0; k < 6; k++) { const b = k * 1.047 + i, u = Math.cos(b), v = Math.sin(b); c.moveTo(x, y); c.lineTo(x + u * r, y + v * r); for (const z of [-.6, .6]) { c.moveTo(x + u * r * .6, y + v * r * .6); c.lineTo(x + u * r * .6 + Math.cos(b + z) * r * .3, y + v * r * .6 + Math.sin(b + z) * r * .3); } } c.stroke(); }
  if (!lu.ngam) luSo(c, `Đóng băng ${Math.ceil(lu.bang)}`, W / 2, H * .1, 22 * Math.max(.85, s)); c.restore();
}
function luDraw() {
  const c = lu.c, { W, H, d, s, T } = lu, calm = still(), t = calm ? 0 : T;
  c.setTransform(d, 0, 0, d, 0, 0);
  if (lu.rung > 0 && !calm) c.translate(Math.sin(T * 70) * 9 * lu.rung * s, Math.cos(T * 83) * 9 * lu.rung * s);
  c.drawImage(lu.bg, 0, 0, W, H);
  if (lu.anhNen) luMangVe(c, t);
  else {
  c.save(); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = .28 + .08 * Math.sin(t * .7); c.drawImage(lu.rays, Math.sin(t * .25) * 24, 0, W, H);
  c.globalAlpha = .14 + .08 * Math.sin(t * .9 + 2); c.drawImage(lu.rays, 40 - Math.sin(t * .18) * 40, 0, W * 1.1, H);
  c.restore();
  luWeeds(c, t);
  }
  if (!calm) {
    c.strokeStyle = '#ffffff88'; c.lineWidth = 1.2; c.beginPath();
    for (const b of lu.bubbles) {
      const y = H - (b[1] * H + T * b[3]) % H, x = b[0] * W + Math.sin(T * 2 + b[2] * 3) * 4;
      c.moveTo(x + b[2], y); c.arc(x, y, b[2], 0, 7);
    }
    c.stroke();
    const dom = LU_VUNG[luVg].dom;
    if (dom) { c.save(); c.globalCompositeOperation = 'lighter'; for (const b of lu.bubbles) { c.globalAlpha = .35 + .3 * Math.sin(T * 1.7 + b[2] * 9); luDom(c, ((b[1] + T * b[3] / 9000) % 1) * W, b[0] * H + Math.sin(T * .6 + b[2] * 5) * 12, b[2] * 2.6 * s, dom); } c.restore(); }
  }
  if (lu.note) { c.globalAlpha = .35 * Math.min(1, lu.note.t * 2, (2.8 - lu.note.t) * 3); c.fillStyle = '#02061a'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  for (const f of lu.fish) luFishDraw(c, f);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const f of lu.fish) if (f.dead) { c.globalAlpha = 1 - f.dead / .8; luNet(c, f.x, f.y, f.sp.len * s * .52 * (1 - f.dead * .45), f.dead * 4, '#ffb830'); }
  for (const n of lu.nets) {
    c.globalAlpha = Math.min(1, (1 - n.t / .6) * 1.6) * (n.mo || 1);
    luNet(c, n.x, n.y, n.r * (1 - (1 - Math.min(1, n.t / .2)) ** 3), n.t * 1.2, n.got ? '#ffb830' : LU_VUNG[luVg].luoi || '#38c8ff');
    if (n.lua && n.t < .45) { c.globalAlpha = 1 - n.t / .45; luDom(c, n.x, n.y, n.r * (1.1 + n.t * 1.6), '#ff7a18'); }
  }
  c.restore(); c.globalAlpha = 1;
  for (const n of lu.no) luNo(c, n);
  for (const b of lu.shots) {
    const im = luDanAnh(b.bet), k = [.62, .68, .74, .84][LU_BETS.indexOf(b.bet)] * s;
    c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx)); c.drawImage(im, -168 * k, -40 * k, 220 * k, 80 * k); c.restore();
  }
  for (const b of lu.dan) { const im = luDanAnh(b.bet), k = .46 * s; c.save(); c.globalAlpha = .75; c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx)); c.drawImage(im, -168 * k, -40 * k, 220 * k, 80 * k); c.restore(); }
  if (lu.bang > 0) luBangVe(c);
  luMayVe(c);
  if (lu.khoa && luSong(lu.muc)) luNgamVe(c, lu.muc);
  if (lu.ngam) luBomVe(c);
  luCannon(c);
  for (const q of lu.coins) if (q.t >= 0) luXu(c, q);
  for (const q of lu.texts) {
    c.globalAlpha = Math.min(1, (1.3 - q.t) * 2.5);
    const pop = q.dim ? 1 : 1 + Math.max(0, .2 - q.t) * 3;
    if (q.may) luText(c, q.s, luClamp(q.x, 60, W - 60), q.y - q.t * 34, 14, q.may); else if (q.dim) luText(c, q.s, luClamp(q.x, 40, W - 40), q.y - q.t * 34, 13, '#cfe4ff'); else luSo(c, q.s, luClamp(q.x, 40, W - 40), q.y - q.t * 34, (q.big ? 32 : 21) * pop);
  }
  c.globalAlpha = 1;
  if (lu.kinh) luKinh(c);
  if (lu.thang) luThangVe(c);
  if (lu.note) { // bang bao trum: dai mo hai dau, hai net vang
    const vao = Math.min(1, lu.note.t * 3, (2.8 - lu.note.t) * 4), y = H * .14, h = Math.min(30, W / 13), g = c.createLinearGradient(0, 0, W, 0);
    c.save(); c.globalAlpha = Math.max(0, vao); g.addColorStop(0, '#a0102800'); g.addColorStop(.3, '#a01028e0'); g.addColorStop(.7, '#a01028e0'); g.addColorStop(1, '#a0102800'); c.fillStyle = g; c.fillRect(0, y - h, W, h * 2);
    const v = c.createLinearGradient(0, 0, W, 0); v.addColorStop(.05, '#ffd84000'); v.addColorStop(.5, '#ffe890'); v.addColorStop(.95, '#ffd84000'); c.fillStyle = v; c.fillRect(0, y - h, W, 2.5); c.fillRect(0, y + h - 2.5, W, 2.5);
    luSo(c, lu.note.s, W / 2, y + 1, h * .95 * (calm ? 1 : 1 + .03 * Math.sin(T * 7))); c.restore();
  }
}

// ===== Khung, dieu khien, don dep =====
function luSay(html) {
  const e = $('lu-msg');
  if (e && lu.said !== html) { lu.said = html; e.innerHTML = html; }
}
// Trang thai cac nut trong man choi
function luNut() {
  if (!lu) return;
  const dat = (id, on) => $(id)?.setAttribute?.('aria-pressed', !!on);
  dat('lu-khoa', lu.khoa); dat('lu-tu', lu.tu); dat('lu-bom', lu.ngam); luHoiVe();
}
function luHoiVe() { // so giay hoi va so vien tu ban con lai, chi ghi khi doi
  const ghi = (id, v) => { const e = $(id); if (e && lu.nho[id] !== v) { lu.nho[id] = v; e.dataset.so = v; e.disabled = !!v && id !== 'lu-tu'; } };
  for (const k in LU_KN) ghi('lu-' + k, lu.hoi[k] > 0 ? String(Math.ceil(lu.hoi[k])) : '');
  ghi('lu-tu', lu.tu ? String(lu.tu) : '');
}
// Cam nang: tung con kem hinh, he so, ti le bat, tien nhan theo muc dan; bam vao con nao thi dua vao danh sach khoa
function luCamNang() {
  const e = $('lu-cam'), nhom = [['Trùm', f => f.m >= 150], ['Cá lớn', f => f.m >= 20 && f.m < 150], ['Cá vừa', f => f.m >= 5 && f.m < 20], ['Cá nhỏ', f => f.m < 5]];
  const so = v => v.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  e.innerHTML = `<div class="lu-cam-dau"><b>Cẩm nang</b><button type="button" class="go" id="lu-dong">Đóng</button></div><p>Đang bắn ${luBet} chip mỗi viên. Bấm vào con muốn ưu tiên khi khóa mục tiêu.</p>
  ${nhom.map(([n, k]) => `<h3>${n}</h3><div class="lu-ds">${lu.loai.filter(k).sort((a, b) => b.m - a.m).map(f => `<button type="button" class="h${LU_HANG(f.m)}" data-chon="${f.id}" aria-pressed="${lu.chon.has(f.id)}"><i data-hinh="${f.id}"></i><span><b>${f.name}</b><em>x${f.m}</em><small>Tỉ lệ bắt ${so(luTile() / 10 / f.m)}%</small><small>Bắt được nhận ${fmt(f.m * luBet)}</small></span></button>`).join('')}</div>`).join('')}
  <h3>Nút và kỹ năng</h3><ul><li><b>Khóa</b>: đạn đuổi theo đúng con đã chọn, bỏ qua con khác. Chạm vào cá để đổi con.</li><li><b>Tự bắn</b>: bắn liên tục tối đa ${LU_TU} viên rồi tắt, mỗi viên vẫn trừ chip như thường. Tắt khi đổi súng, hết chip hoặc rời trò.</li><li><b>Băng</b>: cá đứng yên ${LU_KN.bang.dai} giây, miễn phí, hồi ${LU_KN.bang.hoi} giây.</li><li><b>Bom</b>: kéo vòng tròn tới chỗ muốn rồi thả tay. Mỗi con trong vòng tính là một viên, tối đa ${LU_KN.bom.max} con; số chip trừ hiện trên vòng trước khi thả.</li><li><b>Mồi</b>: gọi thêm một đàn cá, miễn phí, hồi ${LU_KN.moi.hoi} giây.</li></ul><p>Kỹ năng không đổi tỉ lệ bắt: mỗi viên trúng cá luôn trả về lý thuyết ${so(luTile() / 10)}%.</p>
  <h3>Bàn chơi</h3><p>Ba súng còn lại do máy điều khiển, không phải người thật. Điểm của máy chỉ để xem, không lấy và không cộng chip của bạn. Con nào ai bắt được thì người đó nhận; viên của bạn vẫn đúng tỉ lệ như khi chơi một mình.</p><button type="button" class="go" id="lu-may" aria-pressed="${lu.coMay}">${lu.coMay ? 'Tắt máy chơi cùng' : 'Bật máy chơi cùng'}</button>`;
  for (const f of lu.loai) e.querySelector?.(`[data-hinh="${f.id}"]`)?.append(luThumb(f));
  e.querySelectorAll?.('[data-chon]').forEach(b => b.onclick = () => { const i = b.dataset.chon; lu.chon.has(i) ? lu.chon.delete(i) : lu.chon.add(i); b.setAttribute('aria-pressed', lu.chon.has(i)); lu.muc = null; });
  $('lu-dong').onclick = () => { e.hidden = true; $('lu-cv').focus?.(); };
  $('lu-may').onclick = () => { luCoMay = lu.coMay = !lu.coMay; lu.dan = []; lu.may = null; luBan(); luCamNang(); $('lu-may').focus?.(); };
  e.hidden = false;
}
let luCoMay = true;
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
  e.width = W * d; e.height = H * d; e.parentNode?.style?.setProperty?.('--s', lu.s); lu.mau = null;
  luBan(); lu.bg = luBackdrop(); lu.rays = luRays();
  for (const f of LU_FISH) if (LU_ART[f.id] && !LU_VUNG[luVg].loai) lu.sprites[f.id] = luSprite(f.id, f.len * lu.s / 100 * d);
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
  luStep(dt); luDraw(); luHoiVe();
}
function luRun(on) {
  if (!lu) return;
  cancelAnimationFrame(lu.raf); lu.raf = 0; lu.hold = lu.key = false; if (!on) luTat();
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
  const got = luLoai().filter(f => L.got[f.id]).map(f => `${f.name} ×${L.got[f.id]}`).join(', ');
  return `Kéo lưới: ${fmt(L.shots)} viên, bắn ${fmt(L.bet)}, thu ${fmt(L.back)} chip. ${outcome(L.back - L.bet)}.${got ? `<small>${got}</small>` : ''}`;
}

function luMo(id) {
  luQuit(); luVg = id;
  const v = LU_VUNG[id], loai = luLoai();
  $('body').innerHTML = `<h2>${v.ten}</h2>
    <div class="lu-hud"><span>Chip <b id="lu-chip"></b></span><span>Viên <b id="lu-shots"></b></span><span>Lãi lỗ <b id="lu-net"></b></span></div>
    <div class="lu-stage"><canvas id="lu-cv" tabindex="0" role="application" aria-label="${v.canh}. Chạm hoặc giữ để bắn lưới; phím mũi tên xoay súng, phím cách để bắn"></canvas><button type="button" class="lu-doi tru" data-doi="-1" aria-label="Giảm súng">−</button><button type="button" class="lu-doi cong" data-doi="1" aria-label="Tăng súng">+</button><button type="button" class="lu-hoi" id="lu-hoi" aria-label="Cẩm nang: danh sách cá, hệ số và kỹ năng">?</button><div class="lu-kn" role="group" aria-label="Khóa mục tiêu và kỹ năng">${[['khoa', 'Khóa', 'M12 3v5M12 16v5M3 12h5M16 12h5M12 6.5a5.5 5.5 0 1 0 .01 0'], ['tu', 'Tự bắn', 'M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5'], ['bang', 'Băng', 'M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 4l3 3 3-3M9 20l3-3 3 3'], ['bom', 'Bom', 'M11 8a6.5 6.5 0 1 0 .01 0M14 8l2-3 3 1M19 3v0'], ['moi', 'Mồi', 'M3 12q6-7 12 0 3-3 6-4-2 4 0 8-3-1-6-4-6 7-12 0M7 11v0']].map(([k, n, d]) => `<button type="button" id="lu-${k}" aria-pressed="false" data-so=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${n}</span></button>`).join('')}</div><div class="lu-cam" id="lu-cam" role="region" aria-label="Cẩm nang" hidden></div><div class="msg" id="lu-msg" aria-live="polite"></div></div>
    <div class="lu-bar"><div class="lu-bets" role="group" aria-label="Chip mỗi viên">${LU_BETS.map(b => `<button data-lu="${b}" aria-pressed="${b === luBet}">${b}</button>`).join('')}</div><button class="go" id="lu-haul">Kéo lưới</button></div>
    <details class="lu-help"><summary>Luật và hệ số</summary><div class="lu-pays">${loai.map(f => `<figure data-fish="${f.id}"><figcaption>${f.name}<b>x${f.m}</b></figcaption></figure>`).join('')}</div>
    <p class="rule">Chạm vào đâu súng bắn về đó, giữ tay để bắn liên tục. Mỗi viên tốn đúng mức đã chọn. Viên trúng cá có tỉ lệ bắt bằng ${luPhan()}% chia cho hệ số của cá; bắt được thì nhận mức đạn nhân hệ số. Trả về lý thuyết ${luPhan()}% trên mỗi viên trúng cá, không phụ thuộc người chơi hay các viên trước. Mỗi viên chỉ tính một con, lưới bung chỉ là hình. Đạn nảy tường, không trúng con nào thì được hoàn chip. Kỹ năng, khóa mục tiêu và súng máy không đổi tỉ lệ này. Bấm Kéo lưới hoặc đóng trò để ghi mẻ vào lịch sử.</p></details>`;
  $('dlg').classList.add('lu-tro', 'g-luoi'); // g-luoi: moi vung dung chung kieu nut va be rong
  $('dlg').dataset.vung = id;
  lu = { gx: .5, may: [], coMay: luCoMay, dan: [], khoa: false, tu: 0, muc: null, chon: new Set(), hoi: { bang: 0, bom: 0, moi: 0 }, bang: 0, ngam: null, nho: {}, loai, no: [], thang: null, kinh: null, loe: 0, nhan: 0, rung: 0, nang: 0, c: $('lu-cv').getContext('2d'), sprites: {}, fish: [], shots: [], nets: [], texts: [], coins: [], W: 0, H: 0, d: 1, s: 1, cap: 19, ang: -Math.PI / 2, cool: 0, kick: 0, T: 0, bossIn: 9, filling: true, hold: false, key: false, raf: 0, prev: 0, note: null, said: '',
    bubbles: Array.from({ length: 34 }, () => [Math.random(), Math.random(), rand(1.5, 4.5), rand(18, 46)]) };
  for (const f of loai) document.querySelector(`[data-fish="${f.id}"]`).prepend(luThumb(f));
  const cv = $('lu-cv'), diem = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * lu.W / r.width, (e.clientY - r.top) * lu.H / r.height]; };
  const at = e => { const [x, y] = diem(e); if (lu.ngam) Object.assign(lu.ngam, { x, y }); else luAim(x, y); };
  cv.onpointerdown = e => {
    if (!lu.W || e.button > 0) return;
    e.preventDefault(); cv.setPointerCapture?.(e.pointerId); at(e); lu.pid = e.pointerId;
    if (lu.ngam) { lu.ngam.giu = true; luSay(''); return; }
    if (lu.khoa) { const [x, y] = diem(e); lu.muc = lu.fish.filter(f => luSong(f) && luTouch(f, x, y)).sort((a, b) => b.sp.m - a.sp.m)[0] || lu.muc; }
    lu.hold = true; luFire();
  };
  cv.onpointermove = e => { if (lu.W && (e.pointerType === 'mouse' || e.pointerId === lu.pid && (lu.hold || lu.ngam?.giu))) at(e); };
  cv.onpointerup = e => { if (e.pointerId !== lu?.pid) return; lu.hold = false; if (lu.ngam?.giu) luBom(lu.ngam.x, lu.ngam.y); };
  cv.onpointercancel = cv.onlostpointercapture = e => { if (e.pointerId === lu?.pid) { lu.hold = false; if (lu.ngam) lu.ngam.giu = false; } };
  cv.oncontextmenu = e => e.preventDefault();
  cv.onkeydown = e => {
    if (lu.ngam && /^(Arrow|Enter$| $|Escape$)/.test(e.key)) { // bom bang ban phim: mui ten doi vong, phim cach tha, Esc thoi
      e.preventDefault(); e.stopPropagation(); const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (v) { lu.ngam.x = luClamp(lu.ngam.x + v[0] * 24, 0, lu.W); lu.ngam.y = luClamp(lu.ngam.y + v[1] * 24, 0, lu.H); } else if (e.key === 'Escape') { lu.ngam = null; luNut(); } else if (!e.repeat) luBom(lu.ngam.x, lu.ngam.y);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); lu.ang = luClamp(lu.ang + (e.key === 'ArrowLeft' ? -.09 : .09), -Math.PI + .12, -.12); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { lu.key = true; luFire(); } }
  };
  cv.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') lu.key = false; };
  cv.onblur = () => { lu && (lu.key = false); };
  document.querySelectorAll('[data-lu]').forEach(b => b.onclick = () => {
    if (luBet !== +b.dataset.lu && lu) { lu.nang = 1; luTat(); }
    luBet = +b.dataset.lu; luSay('');
    document.querySelectorAll('[data-lu]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  document.querySelectorAll('[data-doi]').forEach(b => b.onclick = () => {
    const i = LU_BETS.indexOf(luBet) + +b.dataset.doi;
    if (LU_BETS[i] != null) document.querySelector(`[data-lu="${LU_BETS[i]}"]`).onclick();
  });
  $('lu-hoi').onclick = luCamNang;
  $('lu-khoa').onclick = () => { lu.khoa = !lu.khoa; lu.muc = null; for (const b of lu.shots) b.muc = null; luSay(lu.khoa ? 'Chạm vào cá để khóa' : ''); luNut(); };
  $('lu-tu').onclick = () => { lu.tu = lu.tu ? 0 : LU_TU; luSay(''); luNut(); };
  $('lu-bang').onclick = luBang; $('lu-moi').onclick = luMoi;
  $('lu-bom').onclick = () => { if (lu.hoi.bom > 0) return; lu.ngam = lu.ngam ? null : { x: lu.W / 2, y: lu.H * .42 }; if (lu.ngam) { luTat(); luSay('Kéo vòng nổ tới đàn cá rồi thả tay'); $('lu-cv').focus?.(); } else luSay(''); luNut(); };
  $('lu-haul').onclick = () => {
    luTat(); lu.ngam = null; lu.shots = []; lu.hold = lu.key = false;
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
}
for (const id of Object.keys(LU_VUNG)) { PLAY[id] = () => luMo(id); if (id !== 'luoi') ART[id] ||= () => ART.luoi(); }

ART.luoi = () => halo(80, 62, 74) + '<path d="M70 62Q96 2 152 14 150 66 104 96Z" fill="#ffffff22" stroke="#ffe9b0" stroke-width="3"/><path d="M84 40l52 36M100 22l46 34M126 12l24 20M74 58q40 4 74-42M86 80q34-8 66-46" stroke="#ffe9b0" stroke-width="2" fill="none" opacity=".85"/>'
  + fish(118, 40, .78) + fish(126, 80, .6, '#ff4d7a') + fish(30, 26, .5, '#2fd0ff')
  + mascot('vit', 54, 66, .92) + '<path d="M70 104 104 82" stroke="#3d0b2e" stroke-width="22" stroke-linecap="round"/><path d="M70 104 104 82" stroke="#ffc62e" stroke-width="15" stroke-linecap="round"/><path d="M98 74l18 24" stroke="#3d0b2e" stroke-width="10" stroke-linecap="round"/><path d="M98 74l18 24" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round"/>'
  + puff('<circle cx="64" cy="110" r="17" fill="#7a35e8"/><circle cx="64" cy="110" r="6" fill="#ffd95e"/>') + coin(18, 108, 12) + coin(142, 108, 12, 16) + spark(20, 62, 8) + spark(144, 56, 7);
