// Chi ban DEV (dev.js): nguoi choi tu dat gioi han cuoc, gioi han thoi gian, tu khoa. May chu cuong che trong giao dich cua van.
//   chan(pid, them, van): goi truoc khi tru chip dat them. them: chip dat lan nay, van: tong dat cua van ke ca lan nay. Nem loi thi ca giao dich huy.
//   Chi chan dat THEM: van dang do van choi not va nhan tra duoc.
//   traVe(pid, so, luc): chip van tra lai (khong ke no hu), tinh vao ngay mo van (luc). Goi trong giao dich cua van.
// Lo hom nay = chip da dat hom nay - chip cac van mo hom nay da tra. Chip con trong van do tinh nhu da mat, nen dat xong thua het cung khong qua muc.
// Van mo truoc nua dem thi tien tra tinh cho hom truoc: khong lam hom nay duoc thua them. No hu, qua, ma, dau tu khong tinh la thang.
// Siet thi ap ngay; noi (tang hay bo) phai cho CHO. Tu khoa khong rut ngan hay huy duoc, ke ca boi quan tri (khong co duong nao).
const CHO = 7 * 864e5, NGHI = 5 * 60000; // cach nhau qua 5 phut thi khoang do khong tinh la dang choi
const MUC = { moiVan: 1e12, moiNgay: 1e15, thuaNgay: 1e15, phutNgay: 1440 }; // gia tri lon nhat nhan vao
const KHOA_NGAY = [1, 7, 30, 180, 365, 36500];

const coBang = (q, t) => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t), coTra = q => coBang(q, 'gh_tra');
const ghiTra = (q, pid, so, luc) => { if (so) q('INSERT INTO gh_tra VALUES(?, ?, ?) ON CONFLICT DO UPDATE SET tra = tra + excluded.tra').run(pid, new Date(luc).toLocaleDateString('sv'), so); };

function taoGioiHan({ store: { db, q, tx }, Err, player, day, nay = Date.now }) {
  db.exec(`CREATE TABLE IF NOT EXISTS gh(pid INTEGER PRIMARY KEY, muc TEXT NOT NULL, cho TEXT NOT NULL, khoa INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS gh_ngay(pid INTEGER NOT NULL, ngay TEXT NOT NULL, dat INTEGER NOT NULL, ms INTEGER NOT NULL, cuoi INTEGER NOT NULL, PRIMARY KEY(pid, ngay)) WITHOUT ROWID;`);
  const homNayTu = () => new Date(`${day()}T00:00:00`).getTime();
  // Lan dau: lay lai phan da tra hom nay tu so van, khong thi moi nguoi bi tinh la dang thua ca so da dat. Tao bang va lay lai trong mot giao dich: chet giua chung thi lan mo sau lam lai tu dau
  if (!coTra(q)) tx(() => {
    db.exec('CREATE TABLE gh_tra(pid INTEGER NOT NULL, ngay TEXT NOT NULL, tra INTEGER NOT NULL, PRIMARY KEY(pid, ngay)) WITHOUT ROWID');
    for (const [bang, tra, luc] of [['choi_van', 'tra - hu', 'luc'], ['lv_cuoc', 'tra', 'van']]) if (coBang(q, bang)) q(`INSERT INTO gh_tra SELECT pid, ?, SUM(${tra}) FROM ${bang} WHERE ${luc} >= ? AND tra IS NOT NULL GROUP BY pid ON CONFLICT DO UPDATE SET tra = tra + excluded.tra`).run(day(), homNayTu());
  });
  const bad = m => { throw new Err(400, m); }, chan_ = m => { throw new Err(403, m, { gioiHan: true }); }, vi = n => n.toLocaleString('vi-VN');
  // Muc dang ap: phan noi long da cho du thi ap luon luc doc
  function doc(pid) {
    const h = q('SELECT * FROM gh WHERE pid = ?').get(pid);
    const muc = h ? JSON.parse(h.muc) : {}, cho = h ? JSON.parse(h.cho) : {}, t = nay();
    for (const [k, x] of Object.entries(cho)) if (x.tu <= t) { if (x.gt === null) delete muc[k]; else muc[k] = x.gt; delete cho[k]; }
    return { muc, cho, khoa: h?.khoa ?? 0 };
  }
  const luu = (pid, h) => q('INSERT OR REPLACE INTO gh VALUES(?, ?, ?, ?)').run(pid, JSON.stringify(h.muc), JSON.stringify(h.cho), h.khoa);
  const homNay = pid => q('SELECT dat, ms, cuoi FROM gh_ngay WHERE pid = ? AND ngay = ?').get(pid, day()) ?? { dat: 0, ms: 0, cuoi: 0 };
  const daTra = pid => q('SELECT tra FROM gh_tra WHERE pid = ? AND ngay = ?').get(pid, day())?.tra ?? 0;
  const ra = pid => { const h = doc(pid), n = homNay(pid); return { ...h, khoa: h.khoa > nay() ? h.khoa : 0, homNay: { dat: n.dat, lo: n.dat - daTra(pid), phut: Math.floor(n.ms / 60000) }, choMs: CHO }; };

  function chan(pid, them, van = them) {
    if (!(them > 0)) return;
    const h = doc(pid), t = nay(), n = homNay(pid), { moiVan, moiNgay, thuaNgay, phutNgay } = h.muc;
    if (h.khoa > t) chan_(`Bạn đã tự khóa đặt cược tới ${new Date(h.khoa).toLocaleString('vi-VN')}.`);
    if (moiVan !== undefined && van > moiVan) chan_(`Vượt giới hạn mỗi ván bạn đã đặt: ${vi(moiVan)} chip.`);
    if (moiNgay !== undefined && n.dat + them > moiNgay) chan_(`Vượt giới hạn cược trong ngày bạn đã đặt: ${vi(moiNgay)} chip, hôm nay đã cược ${vi(n.dat)}.`);
    if (thuaNgay !== undefined) { const con = thuaNgay - n.dat + daTra(pid); if (them > con) chan_(`Vượt giới hạn thua mỗi ngày bạn đã đặt: ${vi(thuaNgay)} chip. Hôm nay bạn còn được thua ${vi(Math.max(0, con))} chip, lệnh này có thể thua ${vi(them)}.`); }
    const ms = n.ms + (n.cuoi && t - n.cuoi <= NGHI ? Math.max(0, t - n.cuoi) : 0);
    if (phutNgay !== undefined && ms >= phutNgay * 60000) chan_(`Bạn đã chơi đủ ${phutNgay} phút bạn đặt cho hôm nay.`);
    q('INSERT OR REPLACE INTO gh_ngay VALUES(?, ?, ?, ?, ?)').run(pid, day(), n.dat + them, ms, t);
  }

  // Rut cuoc da dat o Casino Live truoc khi khoa: khong tinh vao tong cuoc ngay nua. tu: luc mo van; van mo tu hom truoc thi khong tru vao hom nay
  function nha(pid, so, tu) {
    if (new Date(tu).toLocaleDateString('sv') === day()) q('UPDATE gh_ngay SET dat = MAX(0, dat - ?) WHERE pid = ? AND ngay = ?').run(so, pid, day());
  }

  const traVe = (...a) => ghiTra(q, ...a);

  function dat(c) {
    const pid = c.player.id, h = doc(pid), t = nay(), yc = c.body.muc;
    if (c.body.uid !== pid) throw new Err(409, 'Bạn vừa đổi tài khoản ở tab khác.', { other: true });
    if (yc === null || typeof yc !== 'object' || Array.isArray(yc) || !Object.keys(yc).length) bad('Dữ liệu không hợp lệ');
    for (const [k, v] of Object.entries(yc)) {
      if (!Object.hasOwn(MUC, k) || !(v === null || (Number.isSafeInteger(v) && v >= 1 && v <= MUC[k]))) bad('Giới hạn là số nguyên từ 1 trở lên, hoặc để trống.');
      const cu = h.muc[k];
      if (v !== null && (cu === undefined || v <= cu)) { h.muc[k] = v; delete h.cho[k]; } // siet: ap ngay
      else if (cu === undefined) delete h.cho[k];
      else if (!h.cho[k] || h.cho[k].gt !== v) h.cho[k] = { gt: v, tu: t + CHO };
    }
    luu(pid, h);
    return ra(pid);
  }
  function khoa(c) {
    const pid = c.player.id, h = doc(pid), { ngay, dongY } = c.body;
    if (c.body.uid !== pid) throw new Err(409, 'Bạn vừa đổi tài khoản ở tab khác.', { other: true });
    if (!KHOA_NGAY.includes(ngay) || dongY !== true) bad('Chọn thời gian khóa và xác nhận.');
    h.khoa = Math.max(h.khoa, nay() + ngay * 864e5);
    luu(pid, h);
    return ra(pid);
  }
  return { chan, nha, traVe, ra, routes: { 'GET /api/gioihan': player(0, c => ra(c.player.id)), 'POST /api/gioihan': player(1024, dat), 'POST /api/gioihan/khoa': player(1024, khoa) } };
}
// Phan khac cua DEV hoi (naprut.js): dang tu khoa toi luc nao, 0 la khong
const dangKhoa = (q, pid, t = Date.now()) => { const k = q('SELECT khoa FROM gh WHERE pid = ?').get(pid)?.khoa ?? 0; return k > t ? k : 0; };
module.exports = { taoGioiHan, coTra, ghiTra, dangKhoa, CHO, KHOA_NGAY };
