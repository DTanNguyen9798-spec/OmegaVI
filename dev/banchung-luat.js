// Vong chung theo gio cua Tai Xiu, Bau Cua, Dua Thu, Lo To (chi DEV). dev.js dua VONG vao live.js; server.js va goi LIVE khong co tep nay.
// KHONG viet lai luat: rut va tra goi thang LUAT cua choi.js, la luat may chu dang dung cho tro choi mot minh. O day chi doi dang cuoc { cua: chip }.
// Bon tro nay o ban chung khong nhan ket qua sap san (dev_cho), khong nhan muc tra rieng tung tai khoan: ca ban mot luat, mot muc tra.
const C = require('../choi.js'), CH = C.LUAT;
const cong = (b, f) => Object.entries(b).reduce((s, [k, v]) => s + f(k, v), 0);
// Lo To: "cua" la chinh to do cua nguoi choi, 15 so theo hang noi bang dau cham. Chi nhan mot cach viet (khong co so 0 dung dau)
const khoaTo = to => to.flat().join('.');
function docTo(k) {
  if (typeof k !== 'string' || !/^\d{1,2}(\.\d{1,2}){14}$/.test(k)) return null;
  const l = k.split('.').map(Number), to = [l.slice(0, 5), l.slice(5, 10), l.slice(10)];
  return khoaTo(to) === k && CH.loto.kiem({ muc: 10, to }) ? to : null;
}
const maThuong = n => Math.floor(Math.random() * n); // chi de ghe may chon to, khong dung toi ket qua
const nhieu = (id, cua, ma, dien) => ({ vong: true, cua: new Set(cua), rut: r => CH[id].rut(r), ma, tra: (b, kq, tile) => CH[id].tra({ cua: b }, kq, tile), dien, may: () => cua });
// Cung khuon voi LUAT cua live.js. vong: khong ep ket qua, khong muc rieng. mot: moi van chi mot cua (nhu choi mot minh), la cau bao khi dat cua thu hai. may(): cua ghe may hay dat
const VONG = {
  taixiu: { vong: true, mot: 'Mỗi ván chỉ đặt một bên, Tài hoặc Xỉu. Bấm Xóa đặt để đổi bên.', cua: new Set(['tai', 'xiu']), rut: r => CH.taixiu.rut(r), ma: d => { const s = d[0] + d[1] + d[2]; return d[0] === d[1] && d[1] === d[2] ? -s : s; }, // so am: bo ba, nhu g/taixiu.js
    tra: (b, d, tile) => cong(b, (k, v) => CH.taixiu.tra({ cua: k, muc: v }, d, tile)), dien: () => 2600, may: () => ['tai', 'xiu'] },
  baucua: nhieu('baucua', ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'], k => k, () => 2600),
  duathu: nhieu('duathu', ['bao', 'ngua', 'soi', 'huou', 'ho', 'bo'], k => k.thu[0], () => 6300),
  loto: { vong: true, mot: 'Mỗi ván chỉ một tờ. Bấm Xóa đặt để đổi tờ.', cua: { has: k => !!docTo(k) }, rut: r => CH.loto.rut(r), ma: k => k.bi[0],
    tra: (b, kq, tile) => cong(b, (k, v) => CH.loto.tra({ muc: v, to: docTo(k) }, kq, tile)), dien: () => 8000, may: () => [khoaTo(C.hopLuat('loTaoTo')(maThuong))] },
};
const MUC = Object.fromEntries(Object.keys(VONG).map(id => [id, [10, 1e7]])); // cung khoang voi o dat cua tro choi mot minh (CUOC_MIN, CUOC_MAX)
const TEN = { taixiu: 'Tài Xỉu', baucua: 'Bầu Cua', duathu: 'Đua Thú', loto: 'Lô Tô' };
module.exports = { VONG, MUC, TEN, khoaTo, docTo };
