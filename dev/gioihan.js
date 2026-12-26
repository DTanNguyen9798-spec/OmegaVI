// Chi ban DEV (dev.js): nguoi choi tu dat gioi han cuoc, gioi han thoi gian, tu khoa. May chu cuong che trong giao dich cua van.
//   chan(pid, them, van, tu): goi truoc khi tru chip dat them. them: chip dat lan nay, van: tong dat cua van ke ca lan nay, tu: luc mo van (Casino Live; bo trong la bay gio), cuoc tinh vao ngay do. Nem loi thi ca giao dich huy.
//   Chi chan dat THEM: van dang do van choi not va nhan tra duoc.
//   traVe(pid, so, luc): chip van tra lai (khong ke no hu), tinh vao ngay mo van (luc). Goi trong giao dich cua van.
// Lo hom nay = chip da dat hom nay - chip cac van mo hom nay da tra. Chip con trong van do tinh nhu da mat, nen dat xong thua het cung khong qua muc.
// Van mo truoc nua dem thi tien tra tinh cho hom truoc: khong lam hom nay duoc thua them. No hu, qua, ma, dau tu khong tinh la thang.
// Tuan (tu thu Hai) va thang (theo lich) cong tu cac dong theo ngay cua gh_ngay, gh_tra: nhieu nhat 31 dong moi nguoi, khong doc so van. gh_moc ghi hai bang do du so tu ngay nao; phan thua khong tinh truoc moc, vi co so dat ma thieu so tra thi thanh thua oan.
// Siet thi ap ngay; noi (tang hay bo) phai cho CHO. Tu khoa khong rut ngan hay huy duoc, ke ca boi quan tri (khong co duong nao).
const CHO = 7 * 864e5, NGHI = 5 * 60000; // cach nhau qua 5 phut thi khoang do khong tinh la dang choi
const MUC = { moiVan: 1e12, moiNgay: 1e15, moiTuan: 1e15, moiThang: 1e15, thuaNgay: 1e15, thuaTuan: 1e15, thuaThang: 1e15, phutNgay: 1440 }; // gia tri lon nhat nhan vao
const KHOA_NGAY = [1, 7, 30, 180, 365, 36500];

const coBang = (q, t) => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t), coTra = q => coBang(q, 'gh_tra');
const ngayCua = luc => new Date(luc).toLocaleDateString('sv');
// Ngay dau cua tuan va thang chua ngay d. Lay moc giua trua de noi doi gio mua dong, mua he khong lech ngay
const dauKy = d => { const x = new Date(`${d}T12:00:00`); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return { tuan: ngayCua(x), thang: d.slice(0, 8) + '01' }; };
const ghiTra = (q, pid, so, luc) => { if (so) q('INSERT INTO gh_tra VALUES(?, ?, ?) ON CONFLICT DO UPDATE SET tra = tra + excluded.tra').run(pid, ngayCua(luc), so); };

function taoGioiHan({ store: { db, q, tx }, Err, player, day, nay = Date.now }) {
  db.exec(`CREATE TABLE IF NOT EXISTS gh(pid INTEGER PRIMARY KEY, muc TEXT NOT NULL, cho TEXT NOT NULL, khoa INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS gh_moc(ten TEXT PRIMARY KEY, ngay TEXT NOT NULL) WITHOUT ROWID;`);
  const homNayTu = () => new Date(`${day()}T00:00:00`).getTime(), docMoc = ten => q('SELECT ngay FROM gh_moc WHERE ten = ?').get(ten)?.ngay, ghiMoc = (ten, ngay) => q('INSERT OR REPLACE INTO gh_moc VALUES(?, ?)').run(ten, ngay);
  // Lan dau: lay lai phan da dat, da tra hom nay tu so van, khong thi moi nguoi bi tinh la dang thua (hay dang loi) oan. Tao bang va lay lai trong mot giao dich: chet giua chung thi lan mo sau lam lai tu dau
  // choi_van cu chua co cot hu (choi.js them sau, khi ham nay da chay): chua co cot thi chua van nao no hu
  const coHu = () => q('PRAGMA table_info(choi_van)').all().some(x => x.name === 'hu');
  const laySo = vao => { for (const [bang, tra, luc] of [['choi_van', coHu() ? 'tra - hu' : 'tra', 'luc'], ['lv_cuoc', 'tra', 'van']]) if (coBang(q, bang)) vao(bang, tra, luc); };
  tx(() => {
    if (!coBang(q, 'gh_ngay')) {
      db.exec('CREATE TABLE gh_ngay(pid INTEGER NOT NULL, ngay TEXT NOT NULL, dat INTEGER NOT NULL, ms INTEGER NOT NULL, cuoi INTEGER NOT NULL, PRIMARY KEY(pid, ngay)) WITHOUT ROWID');
      laySo((bang, _, luc) => q(`INSERT INTO gh_ngay SELECT pid, ?, SUM(dat), 0, 0 FROM ${bang} WHERE ${luc} >= ? GROUP BY pid ON CONFLICT DO UPDATE SET dat = dat + excluded.dat`).run(day(), homNayTu()));
      ghiMoc('dat', day());
    }
    if (!coTra(q)) {
      db.exec('CREATE TABLE gh_tra(pid INTEGER NOT NULL, ngay TEXT NOT NULL, tra INTEGER NOT NULL, PRIMARY KEY(pid, ngay)) WITHOUT ROWID');
      laySo((bang, tra, luc) => q(`INSERT INTO gh_tra SELECT pid, ?, SUM(${tra}) FROM ${bang} WHERE ${luc} >= ? AND tra IS NOT NULL GROUP BY pid ON CONFLICT DO UPDATE SET tra = tra + excluded.tra`).run(day(), homNayTu()));
      ghiMoc('tra', day());
    }
    // Kho da co bang tu truoc khi co gh_moc. gh_tra khong tu noi duoc no du so tu ngay nao (van mo tu lau tra muon ghi ve ngay cu), nen lay hom nay la ngay chac chan du
    if (!docMoc('dat')) ghiMoc('dat', q('SELECT MIN(ngay) n FROM gh_ngay').get().n ?? day());
    if (!docMoc('tra')) ghiMoc('tra', day());
  });
  const moc = { dat: docMoc('dat'), tra: docMoc('tra') };
  const bad = m => { throw new Err(400, m); }, chan_ = m => { throw new Err(403, m, { gioiHan: true }); }, vi = n => n.toLocaleString('vi-VN');
  // Muc dang ap: phan noi long da cho du thi ap luon luc doc
  function doc(pid) {
    const h = q('SELECT * FROM gh WHERE pid = ?').get(pid);
    const muc = h ? JSON.parse(h.muc) : {}, cho = h ? JSON.parse(h.cho) : {}, t = nay();
    for (const [k, x] of Object.entries(cho)) if (x.tu <= t) { if (x.gt === null) delete muc[k]; else muc[k] = x.gt; delete cho[k]; }
    return { muc, cho, khoa: h?.khoa ?? 0 };
  }
  const luu = (pid, h) => q('INSERT OR REPLACE INTO gh VALUES(?, ?, ?, ?)').run(pid, JSON.stringify(h.muc), JSON.stringify(h.cho), h.khoa);
  const homNay = (pid, d = day()) => q('SELECT dat, ms, cuoi FROM gh_ngay WHERE pid = ? AND ngay = ?').get(pid, d) ?? { dat: 0, ms: 0, cuoi: 0 };
  const daTra = (pid, d = day()) => q('SELECT tra FROM gh_tra WHERE pid = ? AND ngay = ?').get(pid, d)?.tra ?? 0;
  // Chan tren 9e15: tong ca thang qua so nguyen an toan thi doc ra se nem loi va ket moi van
  const TRAN = 9000000000000000, sau = (a, b) => a > b ? a : b;
  const datKy = (pid, tu, den) => q(`SELECT MIN(${TRAN}, COALESCE(SUM(dat), 0)) n FROM gh_ngay WHERE pid = ? AND ngay BETWEEN ? AND ?`).get(pid, tu, den).n;
  const loKy = (pid, tu, den) => { tu = sau(tu, moc.tra); return q(`SELECT MAX(-${TRAN}, MIN(${TRAN}, COALESCE((SELECT SUM(dat) FROM gh_ngay WHERE pid = ? AND ngay BETWEEN ? AND ?), 0) - COALESCE((SELECT SUM(tra) FROM gh_tra WHERE pid = ? AND ngay BETWEEN ? AND ?), 0))) n`).get(pid, tu, den, pid, tu, den).n; };
  // datTu, loTu: chi co khi thieu so cac ngay dau ky (tai khoan co truoc ngay bat dau ghi), trang /toi phai noi ro
  function xemKy(pid, tu, den) {
    const tao = ngayCua(q('SELECT created FROM players WHERE id = ?').get(pid).created), thieu = m => m > tu && tao < m ? m : undefined;
    return { tu, dat: datKy(pid, tu, den), lo: loKy(pid, tu, den), datTu: thieu(moc.dat), loTu: thieu(moc.tra) };
  }
  const ra = pid => { const h = doc(pid), n = homNay(pid), d = day(), k = dauKy(d); return { ...h, khoa: h.khoa > nay() ? h.khoa : 0, homNay: { dat: n.dat, lo: n.dat - daTra(pid), phut: Math.floor(n.ms / 60000) }, tuan: xemKy(pid, k.tuan, d), thang: xemKy(pid, k.thang, d), choMs: CHO }; };

  function chan(pid, them, van = them, tu) {
    if (!(them > 0)) return;
    const h = doc(pid), t = nay(), nayNgay = day(), d = tu === undefined ? nayNgay : ngayCua(tu), n = homNay(pid, d), g = homNay(pid), { moiVan, moiNgay, thuaNgay, phutNgay } = h.muc, k = dauKy(d); // n: ngay cua van, g: gio choi cua hom nay
    const KY = [['tuần', 'Tuan', k.tuan], ['tháng', 'Thang', k.thang]];
    if (h.khoa > t) chan_(`Bạn đã tự khóa đặt cược tới ${new Date(h.khoa).toLocaleString('vi-VN')}.`);
    if (moiVan !== undefined && van > moiVan) chan_(`Vượt giới hạn mỗi ván bạn đã đặt: ${vi(moiVan)} chip.`);
    if (moiNgay !== undefined && n.dat + them > moiNgay) chan_(`Vượt giới hạn cược trong ngày bạn đã đặt: ${vi(moiNgay)} chip, hôm nay đã cược ${vi(n.dat)}.`);
    for (const [ten, K, tu] of KY) { const muc = h.muc['moi' + K]; if (muc === undefined) continue; const da = datKy(pid, tu, d); if (da + them > muc) chan_(`Vượt giới hạn cược trong ${ten} bạn đã đặt: ${vi(muc)} chip, ${ten} này đã cược ${vi(da)}.`); }
    const thua = (muc, lo, ten, luc) => { if (muc !== undefined && them > muc - lo) chan_(`Vượt giới hạn thua mỗi ${ten} bạn đã đặt: ${vi(muc)} chip. ${luc} bạn còn được thua ${vi(Math.max(0, muc - lo))} chip, lệnh này có thể thua ${vi(them)}.`); };
    thua(thuaNgay, n.dat - daTra(pid, d), 'ngày', 'Hôm nay');
    for (const [ten, K, tu] of KY) if (h.muc['thua' + K] !== undefined) thua(h.muc['thua' + K], loKy(pid, tu, d), ten, ten === 'tuần' ? 'Tuần này' : 'Tháng này');
    const ms = g.ms + (g.cuoi && t - g.cuoi <= NGHI ? Math.max(0, t - g.cuoi) : 0);
    if (phutNgay !== undefined && ms >= phutNgay * 60000) chan_(`Bạn đã chơi đủ ${phutNgay} phút bạn đặt cho hôm nay.`);
    q('INSERT OR REPLACE INTO gh_ngay VALUES(?, ?, ?, ?, ?)').run(pid, nayNgay, g.dat + (d === nayNgay ? them : 0), ms, t);
    if (d !== nayNgay) q('INSERT INTO gh_ngay VALUES(?, ?, ?, 0, 0) ON CONFLICT DO UPDATE SET dat = dat + excluded.dat').run(pid, d, them);
  }

  // Rut cuoc da dat o Casino Live truoc khi khoa: khong tinh vao tong cuoc nua. tu: luc mo van; van mo tu hom truoc thi tru ve hom truoc (tuan, thang giam theo), khong tru vao hom nay
  const nha = (pid, so, tu) => q('UPDATE gh_ngay SET dat = MAX(0, dat - ?) WHERE pid = ? AND ngay = ?').run(so, pid, ngayCua(tu));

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
module.exports = { taoGioiHan, dauKy, coTra, ghiTra, dangKhoa, CHO, KHOA_NGAY };
