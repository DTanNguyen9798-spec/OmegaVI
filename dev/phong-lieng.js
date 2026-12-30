// Chi ban DEV: Lieng o phong chung (dev/phong.js). So bai, nguong cua may lay nguyen tu g/lieng.js (choi.js). Bon ghe, ga 1 muc, ba la moi ghe.
//
// TU HAI NGUOI THAT: chi nguoi that duoc chia bai, ghe may ngoi ngoai, nen ga chi co chip cua ho va nha khong lo du ho biet bai nhau.
//   - Di vong tu ghe thang van truoc (van dau rut ngau nhien): up, theo (bang muc dang to; chua ai to thi la xem bai, khong mat them) hay to (them 1 muc).
//   - Moi ghe dat nhieu nhat TRAN = 4 muc: ga va ba lan to cho ca ban, bang muc to cua ban mot nguoi. Het nguoi can noi thi lat bai so; con mot ghe chua up thi ghe do an.
// MOT NGUOI THAT: dung luat ban mot nguoi (lgDi): nguoi do up, theo (them 1 muc) hay to (them 3 muc), roi ba ghe may lan luot theo hay up theo nguong cap mac dinh.
//   Da thu cho may choi luat to vong: nguoi biet nguong cua may thu ve tren 100% voi moi bo nguong thu duoc, nen khong dung.
// Nguoi an nhan 95% ga (hay muc tra rieng), lam tron xuong. Giu truoc 4 muc, cuoc bao nhieu tinh bay nhieu, phan du tra lai luc xong van.
const { hopLuat } = require('../choi.js');
const { lgXet, lgMayTheo, LG_CAP_GOC, LG_THEM } = hopLuat('({ lgXet, lgMayTheo, LG_CAP_GOC, LG_THEM })');
const { soNguoi } = require('./phong-chung.js');
const MAY = ['Tuyết Lan', 'Tám Nghĩa', 'Hai Thành']; // trung ten voi LG_TEN
const TRAN = 4, BON = [0, 1, 2, 3];

function chia(muc, truoc, rnd, nguoi = [true]) {
  const bo = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) bo.push([r, s]);
  for (let i = 51; i; i--) { const j = rnd(i + 1); [bo[i], bo[j]] = [bo[j], bo[i]]; }
  const mot = soNguoi(nguoi) < 2, dau = truoc ?? rnd(4), trong = BON.map(i => mot || !!nguoi[i]);
  const g = { muc, mot, dau, trong, nguoi: BON.map(i => !!nguoi[i]), tay: BON.map(() => []), up: trong.map(x => !x), cuoc: trong.map(Number), cao: 1, can: trong.slice(), nuoc: null, turn: 0, done: false, win: -1 };
  for (let v = 0; v < 3; v++) for (const i of BON) if (trong[i]) g.tay[i].push(bo.pop());
  g.turn = mot ? g.nguoi.indexOf(true) : BON.map(k => (dau + k) % 4).find(i => trong[i]);
  return g;
}
const lonNhat = (g, ds) => ds.reduce((n, i) => lgXet(g.tay[i]).v > lgXet(g.tay[n]).v ? i : n);
// lenh: { viec: 'up' | 'theo' | 'to' }
function di(g, ghe, lenh) {
  if (g.done || ghe !== g.turn) return null;
  const viec = lenh?.viec, thieu = g.cao > g.cuoc[ghe], chu = g.mot && g.nguoi[ghe]; let say;
  if (viec === 'up') { g.up[ghe] = true; say = 'úp bài'; }
  else if (viec === 'theo') { if (chu) g.cao += LG_THEM.theo; g.cuoc[ghe] = g.cao; say = thieu || chu ? 'theo gà' : 'xem bài'; }
  else if (viec === 'to' && g.cao < TRAN && (!g.mot || chu)) { g.cao += chu ? LG_THEM.to : 1; g.cuoc[ghe] = g.cao; g.can = g.up.map(x => !x); say = 'tố'; }
  else return null;
  if (chu) g.nuoc = viec;
  g.can[ghe] = false;
  const con = BON.filter(i => !g.up[i]), ke = con.length > 1 && !(chu && viec === 'up') ? BON.map(k => (ghe + 1 + k) % 4).find(i => g.can[i]) : undefined;
  if (ke !== undefined) g.turn = ke; else { g.done = true; g.win = lonNhat(g, con); }
  return say;
}
const xem = (g, ghe) => ({
  hand: ghe === null ? null : g.tay[ghe].slice(), mot: g.mot, trong: g.trong.slice(), up: g.up.slice(), cuoc: g.cuoc.slice(), cao: g.cao, dau: g.dau, turn: g.turn, done: g.done,
  ...(g.done && { win: g.win, hands: g.tay.map(h => h.slice()) }), // nhu cac tro khac: xong van thi lat het, day so cua van cung mo ra ca bo bai
});
const ga = g => g.cuoc.reduce((s, x) => s + x, 0) * g.muc;

module.exports = {
  tro: 'lieng', soGhe: 4, kmMotNguoi: true, tuGop: true, may: MAY, chia, di, xem, TRAN,
  coc: muc => TRAN * muc, dat: (g, ghe, muc) => g.cuoc[ghe] * muc, tra: (g, ghe, muc, tile) => g.win === ghe ? Math.floor(ga(g) * (tile ?? 95) / 100) : 0,
  luot: g => g.turn, xong: g => g.done, thang: g => g.win,
  // Nguoi that het gio hay rot mang: khong phai them chip thi xem bai, phai them thi up. Ghe may chi nhin bai cua no va nuoc cua nguoi that
  tuDong: (g, ghe) => ({ viec: g.nguoi[ghe] ? g.mot || g.cao > g.cuoc[ghe] ? 'up' : 'theo' : lgMayTheo(g.tay[ghe], LG_CAP_GOC, g.nuoc) ? 'theo' : 'up' }),
};
