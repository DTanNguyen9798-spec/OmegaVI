// Ai duoc nhan khuyen mai nap: nho thiet bi ke ca khi xoa tai khoan, xac minh so dien thoai, canh cao va khoa. CHI ban DEV (khuyennap.js goi).
// Luat chu du an 26/12 (docs/cloud/hang-cho.md):
//   Xoa tai khoan roi dang ky lai cung may thi khong nhan lai duoc. Mot may nhieu nhat hai nguoi nhan (hai so dien thoai).
//   Lam dung: nhac va ghi nghi van, roi canh cao lan 1, lan 2, lan 3 khoa. Bi xac nhan bao CO TINH ba lan thi khoa.
// "Nguoi": bam cua so da xac minh; chua xac minh (co DEV dang tat) thi bam cua ma tai khoan. nr_km_nho, nr_km_so chi giu ma bam, khong giu ma tai khoan, so hay ten.
// Loi trong giao dich thi lui het, nen viec phai ghi khi tu choi (nhac, canh cao, dem ma sai) di qua e.sau: server.js chay ngay sau khi lui, truoc moi yeu cau khac.
const crypto = require('node:crypto'), { cauGui, guiMa } = require('./guima.js');
const PHUT = 60000, NGAY = 864e5, GIU = 365 * NGAY, COOKIE = 'ov_may_dev', MAY_NGAY = 365, DAU_DEV = 0x4f564456; // DAU_DEV: PRAGMA application_id cua server.js
const NGUOI_MAY = 2, KHOA_LAN = 3, GIAN = 5 * PHUT; // GIAN: hai lan canh cao cach nhau it nhat 5 phut, bam dup hay gui song song khong thanh ba lan
const MA_HAN = 10 * PHUT, MA_SAI = 5, MA_NGHI = PHUT, MA_NGAY = 5, SO_TK = 3, SO_MAY = 5; // so ma moi ngay; so dien thoai khac nhau trong 30 ngay cua mot tai khoan, mot may
const VIEC = { vuot: 'Quá hai người nhận khuyến mãi trên một máy', lai: 'Nhận lại khuyến mãi đã nhận', guilai: 'Đòi gửi mã quá nhiều lần', doiso: 'Đổi số điện thoại liên tục', bao: 'Bị xác nhận bào khuyến mãi, cố tình' };
const CAU_VIEC = { vuot: 'Máy này đã đủ 2 người nhận khuyến mãi.', lai: 'Khuyến mãi này đã được nhận trên máy này hoặc bằng số này.', guilai: 'Đã xin gửi mã quá nhiều lần.', doiso: 'Đã thử quá nhiều số điện thoại.' };
const THU_LAI = `Thử lại sẽ bị cảnh cáo, lần ${KHOA_LAN} khóa tài khoản.`;

const bam = (khoa, s, n = 24) => crypto.createHmac('sha256', khoa).update(s).digest('hex').slice(0, n);
const bamDau = (khoa, loai, v) => bam(khoa, `dtk|${loai}|${v}`); // dau thiet bi, dau mang cua datk.js
const bamSo = (khoa, so) => bam(khoa, `kmso|${so}`, 32), bamTk = (khoa, pid) => 'tk:' + bam(khoa, `kmtk|${pid}`);
const docMay = req => (req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]{22})(?:;|$)`))?.[1];
const cookieMay = v => `${COOKIE}=${v}; Path=/api; Max-Age=${MAY_NGAY * 86400}; HttpOnly; SameSite=Strict`;
const maMayMoi = () => crypto.randomBytes(16).toString('base64url');

const co = (q, t) => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t);
const nguoiCua = ({ q, khoa }, pid) => (q('SELECT so FROM nr_km_sdt WHERE pid = ?').get(pid) ?? q('SELECT so FROM nr_km_treo WHERE pid = ?').get(pid))?.so ?? bamTk(khoa, pid);
const VU_CHO = "SELECT t.pid FROM nr_km_tv t JOIN nr_km_nghi n ON n.id = t.nghi WHERE n.tt = 'cho'";
// Moi may da thay cua tai khoan: dang nhap trong 30 ngay (dtk_dau) va may tung nhan khuyen mai
function mayCua({ q, khoa }, pid) {
  const l = q('SELECT may FROM nr_km_nho WHERE so = ?').all(nguoiCua({ q, khoa }, pid)).map(x => x.may);
  if (co(q, 'dtk_dau')) l.push(...q("SELECT dau FROM dtk_dau WHERE pid = ? AND loai = 't'").all(pid).map(x => x.dau));
  return [...new Set(l)];
}
const GHI_NHO = 'INSERT INTO nr_km_nho(may, so, km, lan, luc) VALUES(?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET luc = excluded.luc, lan = ';
// Goi TRUOC khi an danh hay xoa dong players (naprut.js nhoTenXoa). Ai chua tung nhan khuyen mai thi khong giu dau may nao
function nhoMayXoa(store, pid) {
  const { q, khoa } = store; if (!co(q, 'nr_km_nho')) return;
  const nguoi = nguoiCua(store, pid), nay = Date.now();
  for (const may of mayCua(store, pid)) for (const x of q('SELECT km, COUNT(*) n FROM nr_km WHERE pid = ? GROUP BY km').all(pid)) q(GHI_NHO + 'MAX(lan, excluded.lan)').run(may, nguoi, x.km, x.n, nay);
  q('UPDATE nr_km_nho SET xoa = 1 WHERE so IN (?, ?)').run(nguoi, bamTk(khoa, pid));
  // Con vu nghi cho xem: giu bam so toi khi xu ly xong vu (xongVu), khong thi xoa tai khoan la tron duoc lan bao co tinh
  if (!nguoi.startsWith('tk:')) q(`INSERT OR REPLACE INTO nr_km_treo SELECT ?1, ?2 WHERE ?1 IN (${VU_CHO})`).run(pid, nguoi);
  for (const b of ['nr_km_sdt', 'nr_km_khoa']) q(`DELETE FROM ${b} WHERE pid = ?`).run(pid);
  q('UPDATE nr_km_vp SET pid = NULL WHERE pid = ?').run(pid);
  q(`UPDATE nr_km_ma SET pid = NULL WHERE pid = ? AND (tt <> 'dung' OR pid NOT IN (SELECT pid FROM nr_km_treo))`).run(pid); // con vu cho xem thi giu ca cac so cu da xac minh, xongVu bo sau
}
// nr_km_nho: nguoi nao nhan khuyen mai nao tren may nao, xoa = 1 la tai khoan do da xoa. nr_km_so: moi so da nhan tung khuyen mai may lan.
// nr_km_sdt: so da xac minh cua tai khoan dang song (chi ma bam va 3 so cuoi). nr_km_ma: cac ma da gui. nr_km_vp: nhac (nghi), canh cao (canh), bao co tinh (bao). nr_km_vpso: cac so khac cua nguoi bi bao co tinh (doi so). nr_km_khoa: tai khoan do may khoa. nr_km_treo: bam so cua tai khoan da xoa ma con vu nghi cho xem
const taoBang = db => db.exec(`CREATE TABLE IF NOT EXISTS nr_km_nho(may TEXT NOT NULL, so TEXT NOT NULL, km INTEGER NOT NULL, lan INTEGER NOT NULL, xoa INTEGER NOT NULL DEFAULT 0, luc INTEGER NOT NULL, PRIMARY KEY(may, so, km)) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS nr_km_nho_so ON nr_km_nho(so);
  CREATE TABLE IF NOT EXISTS nr_km_so(so TEXT NOT NULL, km INTEGER NOT NULL, lan INTEGER NOT NULL, luc INTEGER NOT NULL, PRIMARY KEY(so, km)) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS nr_km_sdt(pid INTEGER PRIMARY KEY, so TEXT NOT NULL UNIQUE, duoi TEXT NOT NULL, nha TEXT NOT NULL, luc INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS nr_km_ma(id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER, may TEXT NOT NULL, so TEXT NOT NULL, duoi TEXT NOT NULL, bam TEXT NOT NULL, sai INTEGER NOT NULL DEFAULT 0, tt TEXT NOT NULL, luc INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS nr_km_ma_pid ON nr_km_ma(pid, luc);
  CREATE INDEX IF NOT EXISTS nr_km_ma_may ON nr_km_ma(may, luc);
  CREATE INDEX IF NOT EXISTS nr_km_ma_so ON nr_km_ma(so, luc);
  CREATE TABLE IF NOT EXISTS nr_km_vp(id INTEGER PRIMARY KEY AUTOINCREMENT, luc INTEGER NOT NULL, pid INTEGER, may TEXT, so TEXT NOT NULL, loai TEXT NOT NULL CHECK(loai IN ('nghi', 'canh', 'bao')), viec TEXT NOT NULL, vu INTEGER, go INTEGER, goAi TEXT, goLy TEXT);
  CREATE INDEX IF NOT EXISTS nr_km_vp_pid ON nr_km_vp(pid);
  CREATE INDEX IF NOT EXISTS nr_km_vp_may ON nr_km_vp(may);
  CREATE TABLE IF NOT EXISTS nr_km_vpso(vp INTEGER NOT NULL, so TEXT NOT NULL, PRIMARY KEY(vp, so)) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS nr_km_vpso_so ON nr_km_vpso(so);
  CREATE TABLE IF NOT EXISTS nr_km_khoa(pid INTEGER PRIMARY KEY, luc INTEGER NOT NULL, vi TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS nr_km_treo(pid INTEGER PRIMARY KEY, so TEXT NOT NULL);
  DROP TRIGGER IF EXISTS nr_km_mokhoa; DROP TRIGGER IF EXISTS nr_km_xoanguoi;
  CREATE TRIGGER nr_km_mokhoa AFTER UPDATE OF locked ON players WHEN NEW.locked = 0 OR OLD.locked = 1 BEGIN DELETE FROM nr_km_khoa WHERE pid = NEW.id; END;
  CREATE TRIGGER nr_km_xoanguoi AFTER DELETE ON players BEGIN DELETE FROM nr_km_sdt WHERE pid = OLD.id; DELETE FROM nr_km_treo WHERE pid = OLD.id; DELETE FROM nr_km_khoa WHERE pid = OLD.id; UPDATE nr_km_ma SET pid = NULL WHERE pid = OLD.id; UPDATE nr_km_vp SET pid = NULL WHERE pid = OLD.id; END;`);

function gan({ store, Err, lim, player, viec, reason, bao, dung, tenNg, laDev = store.q('PRAGMA application_id').get().application_id === DAU_DEV, env }) {
  const { db, q, khoa, audit } = store, { bat, nha } = cauGui(laDev, env); taoBang(db);
  const loi = (s, m, them, sau) => { const e = new Err(s, m, them); if (sau) e.sau = sau; throw e; };
  const oHoi = l => l.map(() => '?').join(', '), laTk = so => so.startsWith('tk:');
  const daXacMinh = pid => { const x = q('SELECT so, duoi, nha FROM nr_km_sdt WHERE pid = ?').get(pid); return x && nha.sanSang && x.nha === nha.ma ? x : null; }; // so xac minh bang ban gia khong dung duoc cho nha that

  // Cac may cua yeu cau nay: cookie dang gui va may da thay truoc do. Khong co may nao thi cap cookie moi, nhu luc dang nhap
  function layMay(c, pid) {
    const cu = mayCua(store, pid); let v = docMay(c.req);
    if (!v) { if (cu.length) return cu; v = maMayMoi(); c.res.setHeader('Set-Cookie', cookieMay(v)); }
    const m = bamDau(khoa, 't', v); if (co(q, 'dtk_dau')) q("INSERT INTO dtk_dau VALUES(?, 't', ?, ?) ON CONFLICT DO UPDATE SET ngay = excluded.ngay").run(pid, m, new Date().toLocaleDateString('sv'));
    return [m, ...cu.filter(x => x !== m)];
  }
  // May dang dung trong cac may cua layMay: theo cookie dang gui. Khong co cookie thi khong biet dang o may nao, xet het de go cookie khong thanh cach lach
  const dangDung = (c, may) => docMay(c.req) ? may.slice(0, 1) : may;
  // May da co hai tai khoan dang bi khoa vi bao co tinh: tinh may ho da nhan khuyen mai va may ghi trong canh cao
  const mayBao = m => q("SELECT pid FROM nr_km_khoa WHERE vi = 'bao'").all().filter(({ pid }) => q('SELECT 1 FROM nr_km_nho WHERE may = ? AND so = ?').get(m, nguoiCua(store, pid)) || q('SELECT 1 FROM nr_km_vp WHERE may = ? AND pid = ?').get(m, pid)).length >= 2;
  // May nay da du nguoi nhan va nguoi nay khong nam trong do. bo: ma tam cua chinh tai khoan, se nhap vao so dien thoai
  const dayMay = (may, nguoi, bo = nguoi) => may.find(m => { const ds = q('SELECT DISTINCT so FROM nr_km_nho WHERE may = ?').all(m).map(x => x.so).filter(x => x !== bo); return !ds.includes(nguoi) && ds.length >= NGUOI_MAY; });
  // Da nhan khuyen mai km may lan, tinh ca lan cua cung so va cua tai khoan da xoa tren cung may. Da xac minh so thi tai khoan xoa co so KHAC la nguoi khac
  function luot(pid, km, may = mayCua(store, pid)) {
    const nguoi = nguoiCua(store, pid), minh = q('SELECT COUNT(*) n FROM nr_km WHERE pid = ? AND km = ?').get(pid, km).n, so = q('SELECT lan FROM nr_km_so WHERE so = ? AND km = ?').get(nguoi, km)?.lan ?? 0;
    const xoa = may.map(m => q(`SELECT TOTAL(lan) n FROM nr_km_nho WHERE may = ? AND km = ? AND xoa = 1 AND so <> ?${laTk(nguoi) ? '' : " AND so LIKE 'tk:%'"}`).get(m, km, nguoi).n);
    return Math.max(minh, so) + Math.max(0, ...xoa);
  }

  // ===== Nhac, canh cao, khoa =====
  // Dem theo tai khoan va theo may, lay so lon hon
  const demCanh = (pid, may) => Math.max(q("SELECT COUNT(*) n FROM nr_km_vp WHERE pid = ? AND loai = 'canh' AND go IS NULL AND luc > ?").get(pid, Date.now() - GIU).n, ...may.map(m => q("SELECT COUNT(*) n FROM nr_km_vp WHERE may = ? AND loai = 'canh' AND go IS NULL AND luc > ?").get(m, Date.now() - GIU).n));
  const ghiVp = (pid, may, so, loai, v, vu = null) => q('INSERT INTO nr_km_vp(luc, pid, may, so, loai, viec, vu) VALUES(?, ?, ?, ?, ?, ?, ?)').run(Date.now(), pid, may, so, loai, v, vu);
  function khoaTk(pid, vi, chu) {
    const p = q('SELECT locked FROM players WHERE id = ?').get(pid); if (!p || p.locked) return false; // quan tri da khoa thi khong nhan ve minh, de go canh cao khong mo nham
    q('UPDATE players SET locked = 1 WHERE id = ?').run(pid); q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(pid); q('INSERT OR REPLACE INTO nr_km_khoa VALUES(?, ?, ?)').run(pid, Date.now(), vi);
    audit('(máy chủ)', 'Tự khóa tài khoản', `${tenNg(pid)} (#${pid}). ${chu}. Chip giữ nguyên. Gỡ ở trang Nạp, rút, tab Khuyến mãi.`); bao?.(`km_khoa:${pid}`, true, `Máy tự khóa tài khoản #${pid}: ${chu}.`); return true;
  }
  function viPham(p, may, v) { // luon nem loi. Lan dau chi nhac va ghi nghi van; da nhac ma con lam thi canh cao
    const pid = p.id, so = nguoiCua(store, pid), dem = demCanh(pid, may), cau = CAU_VIEC[v], daCo = q('SELECT 1 FROM nr_km_vp WHERE pid = ? AND viec = ? AND go IS NULL AND luc > ?').get(pid, v, Date.now() - GIU);
    const cuoi = q("SELECT MAX(luc) n FROM nr_km_vp WHERE pid = ? AND loai <> 'bao' AND go IS NULL").get(pid).n, nhacLai = `${cau}${dem ? ` Cảnh cáo lần ${dem} trên ${KHOA_LAN}.` : ''} ${THU_LAI}`;
    if (!daCo) loi(403, nhacLai, { nhac: true }, () => { ghiVp(pid, may[0], so, 'nghi', v); audit('(máy chủ)', 'Nghi lạm dụng khuyến mãi', `#${pid}: ${VIEC[v]}`); bao?.(`km_vp:${pid}`, false, `Nghi lạm dụng khuyến mãi nạp ở tài khoản #${pid}: ${VIEC[v].toLowerCase()}. Chưa cho nhận, đã nhắc.`); });
    if (Date.now() - cuoi < GIAN) loi(403, nhacLai, { nhac: true });
    const n = dem + 1, ghi = () => { ghiVp(pid, may[0], so, 'canh', v); audit('(máy chủ)', 'Cảnh cáo lạm dụng khuyến mãi', `#${pid}, lần ${n}: ${VIEC[v]}`); if (n >= KHOA_LAN) khoaTk(pid, 'canh', `Lạm dụng khuyến mãi nạp lần ${n}: ${VIEC[v].toLowerCase()}`); };
    if (n >= KHOA_LAN) loi(403, `${cau} Tài khoản bị khóa vì lạm dụng khuyến mãi. Liên hệ hỗ trợ.`, { khoa: true }, ghi);
    loi(403, `${cau} Cảnh cáo lần ${n} trên ${KHOA_LAN}. ${THU_LAI}`, { canh: n }, ghi);
  }
  // Lan bao co tinh cua nguoi nay: theo tai khoan, theo so, va cua tai khoan da xoa tren cung may
  const dsBao = pid => { const so = nguoiCua(store, pid), may = mayCua(store, pid); return q(`SELECT id, luc FROM nr_km_vp WHERE loai = 'bao' AND go IS NULL AND luc > ? AND (pid = ? OR so = ? OR id IN (SELECT vp FROM nr_km_vpso WHERE so = ?) OR pid IS NULL AND may IN (${oHoi(may)})${laTk(so) ? '' : " AND so LIKE 'tk:%'"})`).all(Date.now() - GIU, pid, so, so, ...may); };
  // Vu mo truoc lan xac nhan gan nhat la cung mot dot: chua kip biet minh bi canh cao, khong dem them
  function baoCoTinh(pid, vu) {
    const cu = dsBao(pid); if (cu.length && vu.luc <= Math.max(...cu.map(x => x.luc))) return { lan: cu.length, dem: false, khoa: false };
    const daXoa = /^da_xoa_/.test(tenNg(pid)); const vp = ghiVp(daXoa ? null : pid, mayCua(store, pid)[0] ?? null, nguoiCua(store, pid), 'bao', 'bao', vu.id).lastInsertRowid;
    q("INSERT OR IGNORE INTO nr_km_vpso SELECT ?, so FROM nr_km_ma WHERE pid = ? AND tt = 'dung'").run(vp, pid); // so cu da xac minh trong 30 ngay
    const lan = cu.length + 1; return { lan, dem: true, khoa: lan >= KHOA_LAN && !daXoa && khoaTk(pid, 'bao', `Bị xác nhận bào khuyến mãi cố tình ${lan} lần`) };
  }

  // ===== Kiem truoc khi nhan, ghi sau khi nhan =====
  function kiem(c, p, ct) { // tra ve may dang dung de ghiNhan ghi: may chi moi dang nhap ma khong nhan o do thi khong mat cho
    if (bat && !nha.sanSang) loi(503, 'Khuyến mãi chưa mở vì chưa có dịch vụ gửi mã xác minh.');
    if (bat && !daXacMinh(p.id)) loi(403, 'Cần xác minh số điện thoại trước khi nhận khuyến mãi.', { canSdt: true });
    const may = layMay(c, p.id), dang = dangDung(c, may);
    // Chu dong (26/12): may da co hai tai khoan bi khoa vi bao co tinh thi khong ai tren may do nhan khuyen mai nua; mot tai khoan bi khoa thi van nhan duoc
    if (dang.some(mayBao)) loi(403, 'Máy này đã có hai tài khoản bị khóa vì bào khuyến mãi, nên không nhận được khuyến mãi. Liên hệ hỗ trợ.', { khoa: false });
    if (dayMay(dang, nguoiCua(store, p.id))) viPham(p, may, 'vuot');
    for (const x of ct) if (luot(p.id, x.id, may) >= x.lan) viPham(p, may, 'lai');
    return dang;
  }
  const themSo = (so, km, n) => q('INSERT INTO nr_km_so VALUES(?, ?, ?, ?) ON CONFLICT DO UPDATE SET lan = lan + excluded.lan, luc = excluded.luc').run(so, km, n, Date.now());
  function ghiNhan(pid, may, ds) {
    const nguoi = nguoiCua(store, pid);
    for (const km of ds) { for (const m of may) q(GHI_NHO + 'lan + excluded.lan').run(m, nguoi, km, 1, Date.now()); if (!laTk(nguoi)) themSo(nguoi, km, 1); }
  }

  // ===== Xac minh so dien thoai: chi hoi nguoi nhan khuyen mai =====
  const dem = (sql, ...a) => q(sql).get(...a).n, SONG = "tt <> 'loi'";
  const mucMa = id => crypto.createHmac('sha256', khoa).update(`kmma|${id}`);
  const routes = {
    'POST /api/nr/km/ma': player(512, c => {
      dung(c); if (!bat) loi(400, 'Bản này đang tắt xác minh số điện thoại.'); if (!nha.sanSang) loi(503, 'Khuyến mãi chưa mở vì chưa có dịch vụ gửi mã xác minh.');
      const sdt = require('./dangky.js').chuanSo(c.body.so), pid = c.player.id, nay = Date.now(); if (!sdt) loi(400, 'Số điện thoại chưa đúng. Nhập số di động Việt Nam, ví dụ 0912 345 678.');
      const so = bamSo(khoa, sdt), duoi = sdt.slice(-3); if (daXacMinh(pid)?.so === so) return { xong: true, duoi };
      lim.take(`kmma:${c.ip}`, 60, 3600000); const may = layMay(c, pid), cua = `(pid = ? OR may = ?) AND ${SONG}`;
      if (dayMay(dangDung(c, may), so, bamTk(khoa, pid))) viPham(c.player, may, 'vuot'); // khong ton tin nhan cho so chac chan khong nhan duoc
      const con = MA_NGHI - (nay - (q(`SELECT MAX(luc) n FROM nr_km_ma WHERE ${cua}`).get(pid, may[0]).n ?? 0)); if (con > 0) loi(429, `Đợi ${Math.ceil(con / 1000)} giây rồi xin mã khác.`);
      if (dem(`SELECT COUNT(*) n FROM nr_km_ma WHERE ${cua} AND luc > ?`, pid, may[0], nay - NGAY) >= MA_NGAY) viPham(c.player, may, 'guilai');
      const soKhac = (cot, v) => dem(`SELECT COUNT(DISTINCT so) n FROM nr_km_ma WHERE ${cot} = ? AND so <> ? AND ${SONG} AND luc > ?`, v, so, nay - 30 * NGAY);
      if (soKhac('pid', pid) >= SO_TK || soKhac('may', may[0]) >= SO_MAY) viPham(c.player, may, 'doiso');
      if (dem(`SELECT COUNT(*) n FROM nr_km_ma WHERE so = ? AND ${SONG} AND luc > ?`, so, nay - NGAY) >= MA_NGAY) loi(429, 'Số này đã nhận quá nhiều mã hôm nay. Thử lại ngày mai.'); // co the nguoi khac dang quay chu so: khong canh cao
      q("UPDATE nr_km_ma SET tt = 'bo' WHERE pid = ? AND tt = 'cho'").run(pid);
      const ma = String(crypto.randomInt(1e6)).padStart(6, '0'), id = Number(q("INSERT INTO nr_km_ma(pid, may, so, duoi, bam, tt, luc) VALUES(?, ?, ?, ?, '', 'cho', ?)").run(pid, may[0], so, duoi, nay).lastInsertRowid);
      q('UPDATE nr_km_ma SET bam = ? WHERE id = ?').run(mucMa(id).update(ma).digest('hex'), id);
      // Gui sau khi giao dich da dong (server.js cho Promise nay)
      return Promise.resolve().then(() => guiMa(nha, { so: sdt, ma })).then(() => ({ duoi, ...(nha.ma === 'gia' && laDev && { maGia: ma }) }), () => { store.tx(() => q("UPDATE nr_km_ma SET tt = 'loi' WHERE id = ? AND tt = 'cho'").run(id)); throw new Err(503, 'Chưa gửi được mã.'); });
    }),
    'POST /api/nr/km/xacnhan': player(512, c => {
      dung(c); const pid = c.player.id, ma = typeof c.body.ma === 'string' ? c.body.ma.replace(/\s/g, '') : ''; lim.take(`kmxn:${pid}`, 30, 600000);
      const x = q("SELECT * FROM nr_km_ma WHERE pid = ? AND tt = 'cho' AND luc > ? AND sai < ? ORDER BY id DESC LIMIT 1").get(pid, Date.now() - MA_HAN, MA_SAI), sai = 'Mã không đúng hoặc đã hết hạn.';
      if (!bat || !nha.sanSang || !x) loi(400, sai);
      if (!/^\d{6}$/.test(ma) || !crypto.timingSafeEqual(mucMa(x.id).update(ma).digest(), Buffer.from(x.bam, 'hex'))) loi(400, sai, undefined, () => q('UPDATE nr_km_ma SET sai = sai + 1 WHERE id = ?').run(x.id));
      const chu = q('SELECT pid, nha FROM nr_km_sdt WHERE so = ?').get(x.so); if (chu && chu.pid !== pid && chu.nha === nha.ma) loi(409, 'Số này đang dùng cho tài khoản khác.', undefined, () => q("UPDATE nr_km_ma SET tt = 'bo' WHERE id = ?").run(x.id));
      const tk = bamTk(khoa, pid), dau = nguoiCua(store, pid) === tk, cu = nguoiCua(store, pid), bao = q("SELECT id FROM nr_km_vp WHERE loai = 'bao' AND (pid = ? OR so = ? OR id IN (SELECT vp FROM nr_km_vpso WHERE so = ?))").all(pid, cu, cu); // khong lay lan cua nguoi khac tung dung chung may
      q('DELETE FROM nr_km_sdt WHERE pid = ? OR so = ?').run(pid, x.so); q('INSERT INTO nr_km_sdt VALUES(?, ?, ?, ?, ?)').run(pid, x.so, x.duoi, nha.ma, Date.now()); q("UPDATE nr_km_ma SET tt = 'dung' WHERE id = ?").run(x.id);
      if (dau) { // so dau tien cua tai khoan: nhung gi da ghi theo ma tai khoan chuyen sang so, khong thanh hai nguoi
        for (const y of q('SELECT km, COUNT(*) n FROM nr_km WHERE pid = ? GROUP BY km').all(pid)) themSo(x.so, y.km, y.n);
        q('UPDATE OR REPLACE nr_km_nho SET so = ? WHERE so = ?').run(x.so, tk); q('UPDATE nr_km_vp SET so = ? WHERE so = ?').run(x.so, tk);
      }
      for (const y of bao) q('INSERT OR IGNORE INTO nr_km_vpso VALUES(?, ?)').run(y.id, x.so); // lan bao co tinh theo sang so moi, khong thi doi so roi xoa tai khoan la tron duoc
      if (!dau) for (const y of q('SELECT km, COUNT(*) n FROM nr_km WHERE pid = ? GROUP BY km').all(pid)) // doi so: so moi mang theo khuyen mai da nhan, khong thi doi so, xoa tai khoan roi dang ky lai bang so moi la nhan lai duoc
        q('INSERT INTO nr_km_so VALUES(?, ?, ?, ?) ON CONFLICT DO UPDATE SET lan = MAX(lan, excluded.lan), luc = excluded.luc').run(x.so, y.km, y.n, Date.now());
      return { duoi: x.duoi };
    }),
    // Go: { id } mot dong, hoac { pid } moi dong cua tai khoan. Tai khoan do may khoa, ca canh cao lan bao co tinh deu con duoi ba lan thi mo lai; khoa do quan tri bam (ke ca bam de len khoa cua may) thi khong dung toi
    'POST /api/admin/nr/kmgo': viec([], c => {
      const r = reason(c), { id, pid } = c.body, mot = id !== undefined; if (!Number.isSafeInteger(mot ? id : pid) || mot && pid !== undefined) loi(400, 'Dữ liệu không hợp lệ');
      const ds = mot ? q('SELECT * FROM nr_km_vp WHERE id = ?').all(id) : q('SELECT * FROM nr_km_vp WHERE pid = ? AND go IS NULL').all(pid), nguoi = mot ? ds[0]?.pid : pid, k = nguoi != null && q('SELECT vi FROM nr_km_khoa WHERE pid = ?').get(nguoi);
      if (!ds.length && !k) loi(404, 'Không có cảnh cáo nào để gỡ.'); if (mot && ds[0].go !== null) loi(409, 'Cảnh cáo này đã gỡ rồi.');
      for (const x of ds) q('UPDATE nr_km_vp SET go = ?, goAi = ?, goLy = ? WHERE id = ?').run(Date.now(), c.admin.name, r, x.id);
      const mo = !!k && (!mot || Math.max(dsBao(nguoi).length, demCanh(nguoi, mayCua(store, nguoi))) < KHOA_LAN); if (mo) q('UPDATE players SET locked = 0 WHERE id = ?').run(nguoi); // trigger nr_km_mokhoa don nr_km_khoa
      audit(c.admin.name, 'Gỡ cảnh cáo khuyến mãi', `${nguoi == null ? 'Tài khoản đã xóa' : `${tenNg(nguoi)} (#${nguoi})`}: ${ds.map(x => `#${x.id} ${VIEC[x.viec]}`).join('; ') || 'không còn cảnh cáo'}${mo ? '. Mở khóa tài khoản' : ''}. Lý do: ${r}`);
      return { go: ds.length, mo };
    }),
  };
  function don() {
    const moc = Date.now() - GIU; for (const b of ['nr_km_nho', 'nr_km_so', 'nr_km_vp']) q(`DELETE FROM ${b} WHERE luc < ?`).run(moc);
    q('DELETE FROM nr_km_vpso WHERE vp NOT IN (SELECT id FROM nr_km_vp)').run(); q('DELETE FROM nr_km_ma WHERE luc < ?').run(Date.now() - 30 * NGAY);
  }
  store.tx(don); const hen = setInterval(() => { if (db.isOpen === false) return clearInterval(hen); try { store.tx(don); } catch (e) { console.error('xacminhkm', e); } }, 36e5); hen.unref();
  return {
    routes, kiem, ghiNhan, luot, baoCoTinh, xongVu: () => { q(`UPDATE nr_km_ma SET pid = NULL WHERE pid IN (SELECT pid FROM nr_km_treo WHERE pid NOT IN (${VU_CHO}))`).run(); q(`DELETE FROM nr_km_treo WHERE pid NOT IN (${VU_CHO})`).run(); }, dong: () => clearInterval(hen),
    cua(pid, req) { // trang nguoi choi
      const may = mayCua(store, pid), nhac = q("SELECT viec FROM nr_km_vp WHERE pid = ? AND loai <> 'bao' AND go IS NULL ORDER BY id DESC LIMIT 1").get(pid), canh = demCanh(pid, may), b = dsBao(pid).length;
      const v = req && docMay(req), full = !!dayMay(v ? [bamDau(khoa, 't', v)] : may, nguoiCua(store, pid)); // may dang dung da du hai nguoi thi an nut nhan
      return { can: bat, san: nha.sanSang, duoi: daXacMinh(pid)?.duoi ?? null, full, nhac: [nhac && `${CAU_VIEC[nhac.viec]}${canh ? ` Cảnh cáo lần ${canh} trên ${KHOA_LAN}.` : ''} ${THU_LAI}`, b && `Thưởng đã bị bỏ vì bào khuyến mãi. Cảnh cáo lần ${b} trên ${KHOA_LAN}. Lần ${KHOA_LAN} khóa tài khoản.`].filter(Boolean) };
    },
    quanTri: () => ({ sms: { bat, nha: nha.ten, sanSang: nha.sanSang }, khoaLan: KHOA_LAN,
      vp: q('SELECT v.*, k.pid IS NOT NULL khoa FROM nr_km_vp v LEFT JOIN nr_km_khoa k ON k.pid = v.pid ORDER BY v.go IS NOT NULL, v.id DESC LIMIT 100').all().map(({ so, may, ...x }) => ({ ...x, khoa: !!x.khoa, ten: x.pid === null ? null : tenNg(x.pid), may: may && may.slice(0, 6), viecTen: VIEC[x.viec] })),
      khoa: q('SELECT pid, luc, vi FROM nr_km_khoa ORDER BY luc DESC').all().map(x => ({ ...x, ten: tenNg(x.pid) })) }),
  };
}
module.exports = { gan, nhoMayXoa, taoBang, bamDau, docMay, cookieMay, maMayMoi, COOKIE, VIEC, GIAN };
