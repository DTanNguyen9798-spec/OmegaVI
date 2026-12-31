// Chuyen du lieu LIVE giua hai che do: trinh duyet khai vi (tat, nhu xua nay) va may chu giu chip (bat). Chi main() cua server.js goi, luc mo may, khi co MAY_CHU_GIU_CHIP khac trang thai ghi trong du lieu.
// Trang thai: bang giu_chip mot dong, chi co tu lan bat dau tien. create() thay trang thai khac co thi tu choi chay, nen khong the quen buoc nay.
// Moi thay doi vi nam trong MOT giao dich cung dong trang thai: chet giua chung thi du lieu con nguyen che do cu, mo lai lam lai tu dau, khong hoan hai lan.
// Giu nguyen chip nguoi choi dang co (chu du an chua chon dat lai hay giu). Chip khai gia luc tat thi so cai khong go duoc: xem docs/live-may-chu-giu-chip.md
const fs = require('node:fs'), path = require('node:path'), { DatabaseSync } = require('node:sqlite');
const { moSoCai } = require('./socai.js'), { dongVanDo } = require('./vi.js'), { NHIEU, CA_TRO, tongDat/*{DEV*/, CA_THEM/*LIVE:}*/ } = require('./choi.js');

// May chu cu con chay tren cung du lieu thi no van nhan vi do trinh duyet khai trong luc va sau khi chuyen. SQLite chi cho bo WAL khi khong con ket noi nao khac
function motMinh(dir, Err) {
  const tep = path.join(dir, 'omegavi.db'); if (!fs.existsSync(tep)) return;
  const db = new DatabaseSync(tep); let ok = false;
  try { db.exec('PRAGMA busy_timeout=2000'); ok = db.prepare('PRAGMA journal_mode=DELETE').get().journal_mode === 'delete'; }
  catch (e) { if (!/locked|busy/i.test(e.message)) throw e; } finally { db.close(); }
  if (!ok) throw new Err(409, 'Có chương trình khác đang mở dữ liệu này, có thể là máy chủ cũ chưa tắt. Tắt nó rồi chạy lại. Chưa chuyển gì.');
}

const ghiTrangThai = (db, q, bat) => {
  db.exec('CREATE TABLE IF NOT EXISTS giu_chip(id INTEGER PRIMARY KEY CHECK (id = 1), bat INTEGER NOT NULL, luc INTEGER NOT NULL)');
  q('INSERT INTO giu_chip VALUES(1, ?, ?) ON CONFLICT(id) DO UPDATE SET bat = excluded.bat, luc = excluded.luc').run(+bat, Date.now());
};
const putW = q => (p, w) => q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?').run(JSON.stringify(w), p.id);
const vi = n => n.toLocaleString('vi-VN');

// Ca hai ham duoi chay trong mot giao dich dang mo. Tang ver MOI nguoi: tab mo tu truoc gui vi cu se gap 409 va nap lai
function batLen(app, ghiNghi) {
  const { db, q } = app, daCo = !!q("SELECT 1 FROM sqlite_master WHERE name = 'giu_chip'").get(); // tung bat roi tat: phan vi doi luc tat ghi 'luc_tat'
  const so = moSoCai({ db, q, tx: fn => fn(), noiLai: daCo });
  return so.tx(() => {
    const kq = dongVanDo({ store: { ...app, ...so }, chot: app.qt.luu, putW: putW(q), ghiNghi });
    q('UPDATE players SET ver = ver + 1').run(); ghiTrangThai(db, q, true);
    return kq;
  });
}
// Van may chu giu: bi mat nam o choi_do, trinh duyet khong choi not duoc. Tra lai chip da dat; van da chot ket qua ma vi chua chua noi (treo) thi tra dung ket qua do.
// Me ca khong hoan: chip da chot tung loat, chi dong me va ghi thong ke nhu luc keo luoi (khong rut no hu)
function tatDi(app, ghiNghi) {
  const { db, q } = app, luu = putW(q), kq = { van: 0, chip: 0, ket: 0 };
  for (const p of q("SELECT * FROM players WHERE w LIKE '%\"live\":{\"%' OR id IN (SELECT pid FROM choi_do)").all()) {
    if (p.locked && /^da_xoa_/.test(p.name)) continue; // da tu xoa tai khoan (phongthu.js xoaTk): dong choi_do sot lai khong con cua ai
    const cu = JSON.parse(p.w), w = structuredClone(cu); w.live = Object.fromEntries(Object.entries(w.live || {}).filter(([, g]) => !g?.may));
    const ghi = (tro, dat, tra) => { const s = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [s[0] + dat, s[1] + tra, s[2] + 1] }; w.played = (w.played || 0) + 1; w.log = [[tro, tra - dat], ...(w.log || [])].slice(0, 20); };
    for (const x of q('SELECT tro, g FROM choi_do WHERE pid = ? AND tao = ?').all(p.id, p.created)) {
      const g = JSON.parse(x.g);
      if (/*{DEV*/CA_TRO.includes(x.tro) || CA_THEM.has(x.tro)/*LIVE:CA_TRO.includes(x.tro)}*/) { if (g.me) { ghi(x.tro, g.me.bet, g.me.back); kq.van++; } continue; }
      if ('nho' in g) continue; // khong co van do, chi nho ai di truoc
      const luat = NHIEU[x.tro], t = g.treo, thang = t && t.back + t.hu - t.them; kq.van++;
      if (t && Number.isSafeInteger(w.chip + thang)) { w.chip += thang; app.lyDo(p.id, 'chip', thang, `van:${x.tro}`); ghi(x.tro, tongDat(luat, t.g), t.back + t.hu); continue; }
      const n = tongDat(luat, g);
      if (!Number.isSafeInteger(w.chip + n)) { kq.ket++; ghiNghi(app, p.id, [{ ma: 'van_ket', nd: `Ván dở ${x.tro} đặt ${n} chip, cộng vào thì ví quá lớn: đã đóng ván, không hoàn`, chip: n }]); continue; }
      w.chip += n; app.lyDo(p.id, 'chip', n, 'hoanvan'); kq.chip += n;
    }
    if (JSON.stringify(w) !== JSON.stringify(cu)) { app.qt.luu(p, cu, w); luu(p, w); }
  }
  q('DELETE FROM choi_do').run(); q('UPDATE players SET ver = ver + 1').run(); ghiTrangThai(db, q, false);
  return kq;
}

// create, openDb, Err, ghiNghi: cua server.js; saoLuu: cua saoluu.js. Nem loi truoc khi dong toi vi neu khong sao luu duoc
async function chuyen({ dir, bat, create, openDb, Err, ghiNghi, saoLuu }) {
  motMinh(dir, Err);
  const s = openDb(dir); let tep;
  try { tep = saoLuu({ store: s, openDb, dir, giu: Infinity }).tep; } finally { s.db.close(); } // Infinity: khong bo ban cu nao
  // Doi sang ten ban chep tay de lich sao luu tu dong khong bao gio xoa
  const giu = path.join(path.dirname(tep), path.basename(tep).replace(/^tu-dong-/, 'omegavi-')); fs.renameSync(tep, giu);
  const app = create({ dir, giuChip: !bat }); // mo theo che do CU de du bang, cot; Casino Live tu hoan cuoc treo vao vi o ban
  try {
    const kq = app.tx(() => {
      const r = (bat ? batLen : tatDi)(app, ghiNghi);
      app.audit('(dòng lệnh)', bat ? 'Bật máy chủ giữ chip' : 'Tắt máy chủ giữ chip', `Đóng ${r.van} ván dở, hoàn ${vi(r.chip)} chip${r.ket ? `, ${r.ket} ván không hoàn được` : ''}. Bản sao trước khi chuyển: ${path.basename(giu)}`);
      return r;
    });
    app.cheDo.nhan();
    return { ...kq, tep: giu };
  } finally { await app.close(); }
}
module.exports = { chuyen };
