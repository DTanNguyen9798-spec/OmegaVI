// Tien Len dem la (demla): cung luat danh va may choi voi g/tienlen.js, khac cach tinh tien.
// Ai ve nhat thi ba nha con lai tra theo so la con tren tay; muc dat la gia mot la. Giu truoc 26 la, choi xong tra lai phan du.
const DL_TOIDA = 26;
// So la phai tra cua mot tay bai: chua danh la nao (cong) tinh 26; moi heo con tren tay tinh them 2 la
const dlPhat = h => h.length === 13 ? DL_TOIDA : h.length ? Math.min(DL_TOIDA, h.length + 2 * h.filter(c => tlRank(c) === 12).length) : 0;
// Toi trang: chua ai danh nen moi nha chi tra 13 la
const dlLa = (g, p) => p === g.win ? 0 : g.white ? 13 : dlPhat(g.hands[p]);
const dlThu = g => [0, 1, 2, 3].reduce((s, p) => s + dlLa(g, p), 0) * g.gia;
const dlTra = g => g.win === 0 ? g.bet + dlThu(g) - Math.floor(dlThu(g) * /*{DEV*/(100 - (g.tile ?? 95))/*LIVE:5}*/ / 100) : g.bet - dlLa(g, 0) * g.gia;
const TL_DEMLA = {
  ...TL_THUONG, khoa: 'demla', ten: 'Tiến Lên Đếm Lá', phu: 'Đếm lá',
  coc: () => DL_TOIDA * stake <= CUOC_MAX ? DL_TOIDA * stake : 0,
  van(g) { g.gia = g.bet / DL_TOIDA; },
  tra: dlTra,
  ket: g => ` ${[1, 2, 3, 0].filter(p => p !== g.win).map(p => `${tlWho(p)} ${dlLa(g, p)} lá`).join(', ')}.`,
  hu: g => `Mỗi lá ${fmt(g.gia)}`,
  cuoc: () => `Mỗi lá giá ${fmt(stake)} chip. Giữ trước ${fmt(DL_TOIDA * stake)} (${DL_TOIDA} lá), chơi xong trả lại phần dư.`,
  luat: '<li>Về nhất thì ba nhà còn lại trả theo số lá còn trên tay, mỗi lá bằng mức đặt.</li><li>Cóng (chưa đánh được lá nào) tính 26 lá. Mỗi con 2 còn trên tay tính thêm 2 lá. Một nhà trả nhiều nhất 26 lá.</li><li>Tới trắng: mỗi nhà trả 13 lá.</li><li>Người về nhất nhận số chip thu được, trừ 5% phế (làm tròn xuống).</li>',
};
PLAY.demla = msg => { tlStop(); if (msg) tlSel.clear(); tlKieu = TL_DEMLA; $('dlg').classList.add('g-tienlen'); tlRender(msg || ''); tlRun(); };

ART.demla = () => halo(80, 62, 82) + pcard('3', '♠', 40, 74, -26, 1.15) + pcard('2', '♣', 64, 62, -9, 1.15) + pcard('2', '♦', 94, 60, 9, 1.15) + pcard('2', '♥', 120, 72, 26, 1.15)
  + '<circle cx="80" cy="106" r="22" fill="#12060c" stroke="url(#gGold)" stroke-width="4"/><text x="80" y="115" font-size="24" font-weight="800" text-anchor="middle" fill="#ffe9a6">13</text>' + spark(24, 26, 9) + spark(140, 24, 8);

// Bai doi khang nhu Tien Len: khong co ti le tra de dat
if (typeof TILE === 'object') TILE.KHONG.demla = 'Bài đối kháng: thắng thua do lá bài và cách đánh. Trả theo số lá còn lại, phế 5% trên chip người nhất thu được, ép tỉ lệ sẽ thành chia bài gian.';

if (typeof SS_CANHS === 'object') SS_CANHS.demla = s => tmCanh(s, ['demla/nen', 'demla/l1', 'demla/l2', 'demla/l3', 'demla/l4', 'demla/so']);
