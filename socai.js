// So cai: moi lan vi doi mot dong (ai, bao nhieu, vi sao, so du sau), chi ghi them, nam cung giao dich voi vi. Hien chi mo o DEV (openDb).
// Trigger danh dau moi nguoi co vi vua doi, ke ca khi ai do sua thang trong co so du lieu; cuoi giao dich so vi voi dong cuoi cua so:
//   phan co ly do (store.lyDo) ghi dung ly do, phan con lai ghi 'khong_ro'. Vi vay tong so luon bang vi, va cho doi vi nao quen bao ly do thi lo ra.
// Diem tinh ca free + paid + locked. Chip trong van dang do hay o ban Casino Live da roi vi nen co dong tru luc roi, dong cong luc ve.
function moSoCai({ db, q, tx: tx0 }) {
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
  let viec = []; // [pid, dv, so, lydo, ma] cua giao dich dang chay
  const lyDo = (pid, dv, so, lydo, ma = null) => { if (so) viec.push([pid, dv, so, lydo, ma]); };
  const so = v => Number.isSafeInteger(v) ? v : 0;
  function ghi() {
    const cho = q('SELECT pid FROM so_cai_cho').all(); if (!cho.length) return;
    const at = Date.now(), them = (pid, dv, n, lydo, ma, sau) => q('INSERT INTO so_cai(at, pid, dv, so, lydo, ma, sau) VALUES(?, ?, ?, ?, ?, ?, ?)').run(at, pid, dv, n, lydo, ma, sau);
    for (const { pid } of cho) {
      const p = q('SELECT w FROM players WHERE id = ?').get(pid), w = p ? JSON.parse(p.w) : null;
      for (const [dv, nay] of [['chip', so(w?.chip)], ['diem', so(w?.free) + so(w?.paid) + so(w?.locked)]]) {
        const cuoi = q('SELECT sau FROM so_cai WHERE pid = ? AND dv = ? ORDER BY id DESC LIMIT 1').get(pid, dv); let du = cuoi?.sau ?? 0;
        const l = p ? viec.filter(x => x[0] === pid && x[1] === dv) : [], du0 = nay - l.reduce((a, x) => a + x[2], 0) - du;
        if (!cuoi && p) them(pid, dv, du0, 'dau', null, du += du0); // so du dau, ke ca bang 0: tu day tro di doi vi nao cung phai co ly do
        for (const [, , n, lydo, ma] of l) them(pid, dv, n, lydo, ma, du += n);
        if (nay !== du) them(pid, dv, nay - du, p ? 'khong_ro' : 'xoa', null, nay);
      }
    }
    q('DELETE FROM so_cai_cho').run();
  }
  const tx = fn => tx0(() => { viec = []; const r = fn(); ghi(); viec = []; return r; });
  // Doi chieu ca so: tong cac dong phai bang vi, dong sau phai noi dung dong truoc. khongRo: chip doi ma khong duong nao nhan
  function doiChieu() {
    const vi = { chip: "json_extract(p.w, '$.chip')", diem: "json_extract(p.w, '$.free') + json_extract(p.w, '$.paid') + json_extract(p.w, '$.locked')" };
    const lech = Object.entries(vi).flatMap(([dv, x]) => q(`SELECT p.id, p.name ten, '${dv}' dv, ${x} vi, COALESCE(s.so, 0) so FROM players p LEFT JOIN (SELECT pid, SUM(so) so FROM so_cai WHERE dv = '${dv}' GROUP BY pid) s ON s.pid = p.id WHERE s.so IS NULL OR s.so <> ${x} ORDER BY p.id LIMIT 100`).all());
    const dut = q('SELECT id, pid, dv FROM (SELECT id, pid, dv, so, sau, LAG(sau, 1, 0) OVER (PARTITION BY pid, dv ORDER BY id) truoc FROM so_cai) WHERE truoc + so <> sau LIMIT 100').all();
    return { dong: q('SELECT COUNT(*) n FROM so_cai').get().n, nguoi: q('SELECT COUNT(*) n FROM players').get().n, lech, dut,
      khongRo: q("SELECT pid id, dv, COUNT(*) n, SUM(so) so FROM so_cai WHERE lydo = 'khong_ro' GROUP BY pid, dv ORDER BY MAX(id) DESC LIMIT 100").all(),
      lyDo: q("SELECT dv, lydo, COUNT(*) n, TOTAL(MAX(so, 0)) vao, TOTAL(MAX(-so, 0)) ra FROM so_cai GROUP BY dv, lydo ORDER BY dv, lydo").all() };
  }
  tx(() => q('INSERT OR IGNORE INTO so_cai_cho SELECT id FROM players WHERE id NOT IN (SELECT pid FROM so_cai)').run()); // vi co tu truoc khi co so
  return { tx, lyDo, soCai: { doiChieu, cua: (pid, n = 50, truoc = Number.MAX_SAFE_INTEGER) => q('SELECT id, at, dv, so, lydo, ma, sau FROM so_cai WHERE pid = ? AND id < ? ORDER BY id DESC LIMIT ?').all(pid, truoc, n) } };
}
module.exports = { moSoCai };
