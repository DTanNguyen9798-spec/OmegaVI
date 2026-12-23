// Van do MAY CHU rut ket qua va giu chip. Hien chi ban DEV gan vao (dev.js); LIVE khong co duong nay.
// Trinh duyet chi gui cua va muc dat. May chu kiem, rut bang crypto, tru va tra chip, ghi van trong MOT giao dich roi moi tra loi.
//   ma: ma van do trinh duyet dat, giu nguyen khi gui lai. Da co ma do thi tra lai ket qua cu, khong tinh lan nua.
// CHUA DU de chan sua chip: PUT /api/save van nhan nguyen vi vi cac tro khac con tinh o trinh duyet. Chuyen het roi moi khoa duong do.
const crypto = require('node:crypto');
const { nap } = require('./maychoi.js');
const { hopCuoc } = require('./soi.js'), GIU = 30 * 864e5;

// He so theo muc quan tri dat (CFG.tile), cung cong thuc voi g/tile.js; khong dat thi x2
const heTaiXiu = p => p === undefined ? 2 : Math.round(p / 100 / (105 / 216) * 100) / 100;
// Chip le lam tron len voi co hoi dung bang phan le, nhu tron() o games.js
const tron = x => { const n = Math.round(x); return Math.abs(x - n) < 1e-6 ? n : Math.floor(x) + (crypto.randomInt(2 ** 32) / 2 ** 32 < x - Math.floor(x)); };
// Dung lai dung luat va bang tra cua ban choi o trinh duyet: nap ca bo tro nhu sanh (maychoi.js), nhu live.js
const L = nap();
const { BC, XD, SB, bnShoe, bnBacPlay, bnBacBack, bnLhWin, bnLhBack, sbBack } = L('({ BC, XD, SB, bnShoe, bnBacPlay, bnBacBack, bnLhWin, bnLhBack, sbBack })');
// Quan tri doi muc tra thi tinh bang chinh g/tile.js roi tra bang ve mac dinh ngay
function theoTile(id, tile, tinh) {
  if (tile === undefined) return tinh();
  const i = JSON.stringify(id);
  L(`TILE.ap(${JSON.stringify({ [id]: tile })}, ${i})`);
  try { return tinh(); } finally { L(`TILE.ap({}, ${i})`); }
}
// Tro dat nhieu cua: cuoc.cua = { cua: chip }. Moi cua la tong cac lan bam (moi lan 10..10 trieu, games.js) nen chi chan duoi, nhu ban choi. Tra ve tong dat
function tongCua(c, ds) {
  const o = c.cua;
  if (o === null || typeof o !== 'object' || Array.isArray(o)) return 0;
  let s = 0;
  for (const [k, v] of Object.entries(o)) { if (!ds.has(k) || !Number.isSafeInteger(v) || v < 10) return 0; s += v; }
  return s;
}
const nhieuCua = (id, ds, rut, tra) => { const tap = new Set(ds); return { kiem: c => tongCua(c, tap), rut, tra: (c, kq, tile) => theoTile(id, tile, () => tra(c.cua, kq)) }; };
const tong = a => a.reduce((s, x) => s + x, 0);
const BC_CON = Object.keys(BC);
// Moi tro: kiem(cuoc) tra ve tong dat, 0 la khong hop le; rut(r): r(n) la so deu trong [0, n); tra(cuoc, kq, tile): tong nhan lai
const LUAT = {
  taixiu: {
    kiem: c => (c.cua === 'tai' || c.cua === 'xiu') && hopCuoc(c.muc) ? c.muc : 0,
    rut: r => [r(6) + 1, r(6) + 1, r(6) + 1],
    tra: (c, d, tile) => { const s = d[0] + d[1] + d[2], ba = d[0] === d[1] && d[1] === d[2]; return !ba && (s >= 11) === (c.cua === 'tai') ? tron(c.muc * heTaiXiu(tile)) : 0; },
  },
  baucua: nhieuCua('baucua', BC_CON, r => [1, 2, 3].map(() => BC_CON[r(6)]),
    (b, kq) => Object.entries(b).reduce((s, [k, v]) => { const n = kq.filter(x => x === k).length; return s + (n ? tron(v * (L('window.tile')('baucua')?.[n] ?? n + 1)) : 0); }, 0)),
  xocdia: nhieuCua('xocdia', Object.keys(XD), r => [1, 2, 3, 4].map(() => r(2)),
    (b, kq) => Object.entries(b).reduce((s, [k, v]) => s + (XD[k][2](tong(kq)) ? tron(v * XD[k][1]) : 0), 0)),
  longho: nhieuCua('longho', ['d', 't', 'h'], r => { const [d, t] = bnShoe(2, r); return { d, t, win: bnLhWin(d, t) }; }, (b, kq) => bnLhBack(b, kq.win)),
  baccarat: nhieuCua('baccarat', ['p', 'b', 't'], r => { const l = bnShoe(6, r); let i = 0; return bnBacPlay(() => l[i++]); }, (b, kq) => bnBacBack(b, kq.win)),
  sicbo: nhieuCua('sicbo', Object.keys(SB), r => [r(6) + 1, r(6) + 1, r(6) + 1], (b, kq) => sbBack(b, kq)),
};

// sap(tro, pid, cuoc): kich ban thu cua DEV, tra ve { q: [so hoac ham n => so], kb, id } hoac null; xong(sap, dat, tra) goi khi van chot
function taoChoi({ store, skTien, Err, player, mine, putW, countPlays, publicCfg, sap = () => null, xong = () => {}, chot = () => {}, rnd = n => crypto.randomInt(n) }) {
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
    const luat = typeof tro === 'string' && Object.hasOwn(LUAT, tro) ? LUAT[tro] : loi(404, 'Trò này chưa chạy ở máy chủ.');
    const cfg = publicCfg(); if (cfg.off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
    const dat = cuoc !== null && typeof cuoc === 'object' ? luat.kiem(cuoc) : 0;
    if (!dat) loi(400, 'Cửa hoặc mức đặt không hợp lệ.');
    const w = mine(c), truoc = w.played, vi0 = JSON.parse(p.w), tile = cfg.tile?.[tro];
    if ('tile' in cuoc && cuoc.tile !== (tile ?? null)) loi(400, 'Tỉ lệ trả vừa đổi. Đóng trò rồi mở lại để xem mức mới.');
    if (w.chip < dat) loi(400, 'Không đủ chip.', { thieu: true });
    const s = sap(tro, p.id, cuoc), hang = s ? [...s.q] : [];
    const kq = luat.rut(n => { let v = hang.shift(); if (typeof v === 'function') v = v(n); return Number.isInteger(v) && v >= 0 && v < n ? v : rnd(n); }), tra = luat.tra(cuoc, kq, tile);
    w.chip += tra - dat;
    if (!Number.isSafeInteger(w.chip) || w.chip < 0) throw new Error(`Số chip sai: ${w.chip}`);
    if (s) w.devBu = (w.devBu || 0) + tra - dat; // van sap san: khong vao lich su, so van, nhiem vu
    else {
      w.played++; w.log = [[tro, tra - dat], ...w.log].slice(0, 20);
      skTien(w.prog, cfg.promos, tro);
      countPlays(truoc, w);
    }
    const so = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [so[0] + dat, so[1] + tra, so[2] + 1] }; chot(p, vi0, w); // so chip theo tro (quantri.js)
    const v = { tro, kq: JSON.stringify(kq), dat, tra, chip: w.chip, ver: putW(p, w), kb: s?.kb ?? null };
    q('INSERT INTO choi_van VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(p.id, ma, tro, Date.now(), JSON.stringify(cuoc), dat, tra, v.chip, v.ver, v.kq, v.kb);
    if (s) xong(s, dat, tra);
    return ra(v, false);
  }
  return { routes: { 'POST /api/choi': player(4096, choi) } };
}
module.exports = { taoChoi, LUAT, heTaiXiu, tron, hopLuat: L };
