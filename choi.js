// Van do MAY CHU rut ket qua va giu chip. Hien chi ban DEV gan vao (dev.js); LIVE khong co duong nay.
// Trinh duyet chi gui cua va muc dat. May chu kiem, rut bang crypto, tru va tra chip, ghi van trong MOT giao dich roi moi tra loi.
//   ma: ma van do trinh duyet dat, giu nguyen khi gui lai. Da co ma do thi tra lai ket qua cu, khong tinh lan nua.
// CHUA DU de chan sua chip: PUT /api/save van nhan nguyen vi vi cac tro khac con tinh o trinh duyet. Chuyen het roi moi khoa duong do.
const crypto = require('node:crypto');
const MUC = [10, 50, 100, 500], GIU = 30 * 864e5;

// He so theo muc quan tri dat (CFG.tile), cung cong thuc voi g/tile.js; khong dat thi x2
const heTaiXiu = p => p === undefined ? 2 : Math.round(p / 100 / (105 / 216) * 100) / 100;
// Chip le lam tron len voi co hoi dung bang phan le, nhu tron() o games.js
const tron = x => { const n = Math.round(x); return Math.abs(x - n) < 1e-6 ? n : Math.floor(x) + (crypto.randomInt(2 ** 32) / 2 ** 32 < x - Math.floor(x)); };
// Moi tro: kiem(cuoc) tra ve tong dat, 0 la khong hop le; rut(r): r(n) la so deu trong [0, n); tra(cuoc, kq, tile): tong nhan lai
const LUAT = {
  taixiu: {
    kiem: c => (c.cua === 'tai' || c.cua === 'xiu') && MUC.includes(c.muc) ? c.muc : 0,
    rut: r => [r(6) + 1, r(6) + 1, r(6) + 1],
    tra: (c, d, tile) => { const s = d[0] + d[1] + d[2], ba = d[0] === d[1] && d[1] === d[2]; return !ba && (s >= 11) === (c.cua === 'tai') ? tron(c.muc * heTaiXiu(tile)) : 0; },
  },
};

// sap(tro, pid): kich ban thu cua DEV, tra ve { q: [so], kb, id } hoac null; xong(sap, dat, tra) goi khi van chot
function taoChoi({ store, Err, player, mine, putW, countPlays, publicCfg, sap = () => null, xong = () => {}, chot = () => {}, rnd = n => crypto.randomInt(n) }) {
  const { db, q } = store, loi = (st, m, them) => { throw new Err(st, m, them); };
  db.exec(`CREATE TABLE IF NOT EXISTS choi_van(pid INTEGER NOT NULL, ma TEXT NOT NULL, tro TEXT NOT NULL, luc INTEGER NOT NULL, cuoc TEXT NOT NULL, dat INTEGER NOT NULL, tra INTEGER NOT NULL, chip INTEGER NOT NULL, ver INTEGER NOT NULL, kq TEXT NOT NULL, kb TEXT, PRIMARY KEY(pid, ma)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS choi_van_luc ON choi_van(luc);`);
  q('DELETE FROM choi_van WHERE luc < ?').run(Date.now() - GIU);
  const ra = (v, lap) => ({ tro: v.tro, kq: JSON.parse(v.kq), dat: v.dat, tra: v.tra, chip: v.chip, ver: v.ver, kb: v.kb, lap });

  function choi(c) {
    const { ma, tro, cuoc } = c.body, p = c.player;
    if (c.body.uid !== p.id) mine(c); // bao loi doi tai khoan
    if (typeof ma !== 'string' || !/^[\w-]{16,40}$/.test(ma)) loi(400, 'Thiếu mã ván.');
    // Xem ma truoc khi xem ver: van da tinh ma mat tra loi thi ver da tang
    const cu = q('SELECT * FROM choi_van WHERE pid = ? AND ma = ?').get(p.id, ma);
    if (cu) return ra(cu, true);
    const L = typeof tro === 'string' && Object.hasOwn(LUAT, tro) ? LUAT[tro] : loi(404, 'Trò này chưa chạy ở máy chủ.');
    const cfg = publicCfg(); if (cfg.off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
    const dat = cuoc !== null && typeof cuoc === 'object' ? L.kiem(cuoc) : 0;
    if (!dat) loi(400, 'Cửa hoặc mức đặt không hợp lệ.');
    const w = mine(c), truoc = w.played, vi0 = JSON.parse(p.w), tile = cfg.tile?.[tro];
    if ('tile' in cuoc && cuoc.tile !== (tile ?? null)) loi(400, 'Tỉ lệ trả vừa đổi. Đóng trò rồi mở lại để xem mức mới.');
    if (w.chip < dat) loi(400, 'Không đủ chip.', { thieu: true });
    const s = sap(tro, p.id), hang = s ? [...s.q] : [];
    const kq = L.rut(n => { const v = hang.shift(); return Number.isInteger(v) && v >= 0 && v < n ? v : rnd(n); }), tra = L.tra(cuoc, kq, tile);
    w.chip += tra - dat;
    if (!Number.isSafeInteger(w.chip) || w.chip < 0) throw new Error(`Số chip sai: ${w.chip}`);
    if (s) w.devBu = (w.devBu || 0) + tra - dat; // van sap san: khong vao lich su, so van, nhiem vu
    else {
      w.played++; w.log = [[tro, tra - dat], ...w.log].slice(0, 20);
      for (const x of cfg.promos) if (x.type === 'mission' && (!x.game || x.game === tro)) w.prog[x.id] = (w.prog[x.id] || 0) + 1;
      countPlays(truoc, w);
    }
    const so = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [so[0] + dat, so[1] + tra, so[2] + 1] }; chot(p, vi0, w); // so chip theo tro (quantri.js)
    const v = { tro, kq: JSON.stringify(kq), dat, tra, chip: w.chip, ver: putW(p, w), kb: s?.kb ?? null };
    q('INSERT INTO choi_van VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(p.id, ma, tro, Date.now(), JSON.stringify(cuoc), dat, tra, v.chip, v.ver, v.kq, v.kb);
    if (s) xong(s, dat, tra);
    return ra(v, false);
  }
  return { routes: { 'POST /api/choi': player(1024, choi) } };
}
module.exports = { taoChoi, LUAT, heTaiXiu, tron };
