// So cai: moi lan vi doi mot dong (ai, bao nhieu, vi sao, so du sau), chi ghi them, nam cung giao dich voi vi. Hien chi mo o DEV (tuy chon soCai cua openDb).
// Trigger danh dau moi nguoi co vi vua doi, ke ca khi ai do sua thang trong co so du lieu; cuoi giao dich so vi voi dong cuoi cua so:
//   phan co ly do (store.lyDo) ghi dung ly do, phan con lai ghi 'khong_ro'. Vi vay tong so luon bang vi, va cho doi vi nao quen bao ly do thi lo ra.
// Diem tinh ca free + paid + locked. Chip trong van dang do hay o ban Casino Live da roi vi nen co dong tru luc roi, dong cong luc ve.
const { Worker, isMainThread, workerData } = require('node:worker_threads');

// Vi khac tong so: tong(pid) tra ve [{ dv, so }]. So bang BigInt nen dung ca khi vuot 2^53
const VI = { chip: "COALESCE(json_extract(p.w, '$.chip'), 0)", diem: "COALESCE(json_extract(p.w, '$.free'), 0) + COALESCE(json_extract(p.w, '$.paid'), 0) + COALESCE(json_extract(p.w, '$.locked'), 0)" };
function lechCua(db, loc, tong) {
  const s = db.prepare(`SELECT p.id, p.name ten, ${VI.chip} chip, ${VI.diem} diem FROM players p WHERE 1 ${loc} ORDER BY p.id`), ra = { chip: [], diem: [] }; s.setReadBigInts(true);
  for (const p of s.all()) {
    const so = tong(p.id);
    for (const dv of ['chip', 'diem']) { const t = so.find(x => x.dv === dv)?.so, v = p[dv]; if (t === undefined || typeof v === 'string' || v != t) ra[dv].push({ id: Number(p.id), ten: p.ten, dv, vi: typeof v === 'bigint' ? Number(v) : v, so: Number(t ?? 0) }); }
  }
  return [...ra.chip.slice(0, 100), ...ra.diem.slice(0, 100)];
}
// Doi chieu ca so: tong cac dong phai bang vi, dong sau phai noi dung dong truoc. khongRo: chip doi ma khong duong nao nhan.
// Doc so mot luot theo id: nhanh hon nhieu lan gom bang SQL, vi khoi tra tung dong qua chi muc. Goi thang o lenh go tay; may chu goi doiChieuNen
// Dong khong phai so nguyen (ban cu tung cong chip le) thi bao vao dut kem so goc o 'le', phan con lai dem theo phan nguyen; so khong bi sua
const nguyen = v => typeof v === 'bigint' ? v : Number.isFinite(v) ? BigInt(Math.trunc(v)) : 0n;
function doiChieu(db) {
  const s = db.prepare('SELECT id, pid, dv, so, lydo, sau FROM so_cai ORDER BY id'); s.setReadBigInts(true);
  const nguoi = new Map(), kr = new Map(), ld = new Map(), dut = []; let dong = 0;
  for (const x of s.iterate()) {
    dong++;
    let l = nguoi.get(x.pid); if (!l) nguoi.set(x.pid, l = []);
    let o = l.find(y => y.dv === x.dv); if (!o) l.push(o = { dv: x.dv, so: 0n, sau: 0n });
    const le = typeof x.so !== 'bigint' ? x.so : typeof x.sau !== 'bigint' ? x.sau : null; if (le !== null) { x.so = nguyen(x.so); x.sau = nguyen(x.sau); }
    if (le !== null || o.sau + x.so !== x.sau) dut.push({ id: Number(x.id), pid: Number(x.pid), dv: x.dv, ...(le !== null && { le: typeof le === 'number' && Number.isFinite(le) ? le : String(le) }) });
    o.so += x.so; o.sau = x.sau;
    let m = ld.get(x.dv); if (!m) ld.set(x.dv, m = new Map());
    let g = m.get(x.lydo); if (!g) m.set(x.lydo, g = { n: 0, vao: 0n, ra: 0n });
    g.n++; if (x.so > 0n) g.vao += x.so; else g.ra -= x.so;
    if (x.lydo === 'khong_ro') { const k = x.pid + x.dv; let y = kr.get(k); if (!y) kr.set(k, y = { id: x.pid, dv: x.dv, n: 0, so: 0n }); y.n++; y.so += x.so; y.cuoi = x.id; }
  }
  const thu = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  return { dong, nguoi: db.prepare('SELECT COUNT(*) n FROM players').get().n, lech: lechCua(db, '', pid => nguoi.get(pid) ?? []),
    dut: dut.sort((a, b) => a.pid - b.pid || thu(a.dv, b.dv) || a.id - b.id).slice(0, 100),
    khongRo: [...kr.values()].sort((a, b) => thu(b.cuoi, a.cuoi)).slice(0, 100).map(x => ({ id: Number(x.id), dv: x.dv, n: x.n, so: Number(x.so) })),
    lyDo: [...ld].flatMap(([dv, m]) => [...m].map(([lydo, g]) => ({ dv, lydo, n: g.n, vao: Number(g.vao), ra: Number(g.ra) }))).sort((a, b) => thu(a.dv, b.dv) || thu(a.lydo, b.lydo)) };
}
if (!isMainThread && workerData?.doiChieu) {
  const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(workerData.doiChieu, { readOnly: true });
  try { db.exec('PRAGMA busy_timeout=5000; BEGIN'); require('node:worker_threads').parentPort.postMessage(doiChieu(db)); } finally { db.close(); }
}

// noiLai: may chu vua chay mot thoi gian khong co so cai (LIVE tat co), vi do trinh duyet khai. Phan chenh ghi la 'luc_tat' truoc giao dich dau, khong lan voi 'khong_ro'.
// Noi goi phai chac so vua bi tat that: bat noiLai sau mot lan chay CO so thi 'khong_ro' bi giau di
function moSoCai({ db, q, tx: tx0, noiLai = false }) {
  db.exec(`CREATE TABLE IF NOT EXISTS so_cai(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, dv TEXT NOT NULL, so INTEGER NOT NULL, lydo TEXT NOT NULL, ma TEXT, sau INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS so_cai_nguoi ON so_cai(pid, dv, id);
    CREATE INDEX IF NOT EXISTS so_cai_luc ON so_cai(at);
    CREATE TABLE IF NOT EXISTS so_cai_moc(id INTEGER PRIMARY KEY CHECK (id = 1), day TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS so_cai_cho(pid INTEGER PRIMARY KEY);
    CREATE TRIGGER IF NOT EXISTS so_cai_upd BEFORE UPDATE ON so_cai BEGIN SELECT RAISE(ABORT, 'so chi them'); END;
    CREATE TRIGGER IF NOT EXISTS so_cai_del BEFORE DELETE ON so_cai BEGIN SELECT RAISE(ABORT, 'so chi them'); END;
    CREATE TRIGGER IF NOT EXISTS so_cai_moi AFTER INSERT ON players BEGIN INSERT OR IGNORE INTO so_cai_cho VALUES(NEW.id); END;
    CREATE TRIGGER IF NOT EXISTS so_cai_doi AFTER UPDATE OF w ON players WHEN NEW.w <> OLD.w BEGIN INSERT OR IGNORE INTO so_cai_cho VALUES(NEW.id); END;
    CREATE TRIGGER IF NOT EXISTS so_cai_xoa AFTER DELETE ON players BEGIN INSERT OR IGNORE INTO so_cai_cho VALUES(OLD.id); END;`);
  // Ngay mo so: toi het ngay nay thong ke lay so nguon cu (phat-so.js). So da co tu truoc thi lay ngay cua dong dau
  const dau = q('SELECT MIN(at) t FROM so_cai').get().t;
  q('INSERT OR IGNORE INTO so_cai_moc VALUES(1, ?)').run(new Date(dau ?? Date.now()).toLocaleDateString('sv'));
  // Gio cua dong la luc bao ly do (cung luc so nguon ghi ngay), khong phai luc chot: giao dich vat qua nua dem dung ngay mo so
  // thi hai so van xep khoan do vao cung mot ngay, khong tinh hai lan
  let viec = [], batDau = 0; // viec: [pid, dv, so, lydo, ma, luc] cua giao dich dang chay
  const lyDo = (pid, dv, so, lydo, ma = null) => { if (so) viec.push([pid, dv, so, lydo, ma, Date.now()]); };
  const so = v => Number.isSafeInteger(v) ? v : 0;
  function ghi(du_ = 'khong_ro') { // du_: ly do cho phan khong duong nao nhan
    const cho = q('SELECT pid FROM so_cai_cho').all(); if (!cho.length) return;
    const at = Date.now(), them = (pid, dv, n, lydo, ma, sau, luc = at) => q('INSERT INTO so_cai(at, pid, dv, so, lydo, ma, sau) VALUES(?, ?, ?, ?, ?, ?, ?)').run(luc, pid, dv, n, lydo, ma, sau);
    for (const { pid } of cho) {
      const p = q('SELECT w FROM players WHERE id = ?').get(pid), w = p ? JSON.parse(p.w) : null;
      for (const [dv, nay] of [['chip', so(w?.chip)], ['diem', so(w?.free) + so(w?.paid) + so(w?.locked)]]) {
        const cuoi = q('SELECT sau FROM so_cai WHERE pid = ? AND dv = ? ORDER BY id DESC LIMIT 1').get(pid, dv); let du = cuoi?.sau ?? 0;
        const l = p ? viec.filter(x => x[0] === pid && x[1] === dv) : [], du0 = nay - l.reduce((a, x) => a + x[2], 0) - du;
        if (!cuoi && p) them(pid, dv, du0, 'dau', null, du += du0, batDau || at); // so du dau, ke ca bang 0: tu day tro di doi vi nao cung phai co ly do
        for (const [, , n, lydo, ma, luc] of l) them(pid, dv, n, lydo, ma, du += n, luc);
        if (nay !== du) them(pid, dv, nay - du, p ? du_ : 'xoa', null, nay);
      }
    }
    q('DELETE FROM so_cai_cho').run();
  }
  const tx = fn => tx0(() => { viec = []; batDau = Date.now(); const r = fn(); ghi(); viec = []; batDau = 0; return r; });
  // Doi chieu khong chan may chu: luong phu mo ket noi chi doc rieng, dem tren mot anh chup cua co so du lieu (WAL nen khong khoa ai).
  // Moi luc mot luong; ai goi khi luong dang chay thi dung chung lan KE TIEP, vi anh chup dang dem co the cu hon luc ho hoi
  let dang = null, ke = null, luong = null, dong = false;
  const chay = () => new Promise((ok, loi) => {
    const w = luong = new Worker(__filename, { workerData: { doiChieu: q("SELECT file FROM pragma_database_list WHERE name = 'main'").get().file } });
    w.once('message', ok); w.once('error', loi); w.once('exit', () => { if (luong === w) luong = null; loi(new Error('Luồng đối chiếu đã dừng')); });
  });
  const nen = () => {
    if (dong) return Promise.reject(new Error('Máy chủ đang tắt'));
    if (!dang) return dang = chay().finally(() => { dang = null; });
    return ke ||= dang.catch(() => {}).then(() => { ke = null; return nen(); });
  };
  // Vi vua bi sua thang (con trong so_cai_cho) se duoc ghi 'khong_ro' ngay cuoi giao dich nay, truoc khi luong phu doc: xem lech cua ho tai day
  async function doiChieuNen() {
    const cho = q('SELECT pid FROM so_cai_cho LIMIT 1').get() ? lechCua(db, 'AND p.id IN (SELECT pid FROM so_cai_cho)', pid => q('SELECT dv, SUM(so) so FROM so_cai WHERE pid = ? GROUP BY dv').all(pid)) : [];
    const r = await nen(), co = new Set(cho.map(x => x.id + x.dv));
    return { ...r, lech: [...cho, ...r.lech.filter(x => !co.has(x.id + x.dv))] };
  }
  // Xet moi nguoi, khong chi nguoi trigger danh dau: luc tat co the da phuc hoi ban sao hay dung lai bang players. Hong giua chung thi lui het, mo lai ghi tu dau
  if (noiLai) tx0(() => { q('INSERT OR IGNORE INTO so_cai_cho SELECT id FROM players').run(); ghi('luc_tat'); });
  tx(() => q('INSERT OR IGNORE INTO so_cai_cho SELECT id FROM players WHERE id NOT IN (SELECT pid FROM so_cai)').run()); // vi co tu truoc khi co so
  return { tx, lyDo, soCai: { doiChieu: () => doiChieu(db), doiChieuNen, dong: async () => { dong = true; await luong?.terminate(); }, cua: (pid, n = 50, truoc = Number.MAX_SAFE_INTEGER) => q('SELECT id, at, dv, so, lydo, ma, sau FROM so_cai WHERE pid = ? AND id < ? ORDER BY id DESC LIMIT ?').all(pid, truoc, n) } };
}
module.exports = { moSoCai };
