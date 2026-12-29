// Ti le tra rieng (chi ban DEV; thu muc dev/ khong chep vao ban LIVE). Muc tra cua mot nguoi o mot tro = effectiveTile(pid, tro):
//   1. goc: ti le rieng tai khoan do (bang nr_tile_tk, quan tri dat) neu co, khong thi ti le chung cua tro (cfg.tile), khong thi mac dinh cua tro;
//   2. khuyen mai nap: nguoi dang co khuyen mai nap (nr_km tt = 'dang', cung dieu kien dangCua) bi giam diem cfg.kmTile.diem tren goc.
// Muc luon tren luoi 0,5 trong khoang 85..99 (hop() trong g/tile.js).
// Tro khong co mot muc co dinh (macDinh = null hay khong co trong danh sach) khong chinh rieng tung tai khoan duoc; khuyen mai van giam
// theo GOC ben duoi. Baccarat cac cua lech nhau hon 13 diem: chi giam khi quan tri da dat mot muc chung cho tro.
// Casino Live: moi nguoi mot muc rieng cho cuoc cua minh (live.js, cot lv_cuoc.tile).
const { nap } = require('../maychoi.js');
const KM_TOI_DA = 10, KM_BUOC = 0.5, MUC_THAP = 85, MUC_CAO = 99;

// Muc mac dinh cua tung tro (null = khong co mot muc duy nhat). Tinh mot lan trong luong sandbox; ban ca khong co trong danh sach
let mac = null;
const macDinh = () => mac ??= JSON.parse(nap()('JSON.stringify(TILE.macDinhKm())'));
// Tran rieng cua vai tro (TRO[id].tran trong g/tile.js, vd. Sam Loc 98) va danh sach moi tro dang mo o sanh
let tran = null, moiTro = null;
const tranCua = tro => (tran ??= JSON.parse(nap()('JSON.stringify(Object.fromEntries(Object.entries(TILE.TRO).filter(([, x]) => x.tran).map(([id, x]) => [id, x.tran])))')))[tro] ?? MUC_CAO;
const troSanh = () => moiTro ??= JSON.parse(nap()('JSON.stringify(GAMES.filter(g => g.ready).map(g => g.id))'));

// Goc cua tro khong co mot muc mac dinh: [muc thap nhat, muc cao nhat] giua cac cua, tren luoi 0,5. Giam tu muc thap (khong cua nao duoc tra
// cao hon truoc), tang (diem am) tu muc cao. Bai doi khang: phan tram nguoi thang nhan (95), rieng Xi Dach, Mau Binh la muc uoc tinh ma he so tra
// nhan theo ti le muc/goc (g/tile.js KM_BAI). Sam Loc: muc la ti le cua nguoi gioi nhat. test/kmtile-moi.test.js doi voi bang tra that
const CA = ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc'];
const GOC = { xocdia: [93.5, 95], thabi: [94, 96.5], thuyen: [96, 96], longho: [96, 97.5], sicbo: [96, 97.5], keno: [94.5, 96.5], duathu: [95, 96], samloc: [95, 95.5],
  tienlen: [95, 95], demla: [95, 95], phom: [95, 95], lieng: [95, 95], xidach: [96, 96], maubinh: [97, 97], ...Object.fromEntries(CA.map(t => [t, [95.5, 95.5]])) };
// Muc chung cua tro luc chua giam: quan tri dat, khong thi mac dinh, khong thi goc theo chieu cua diem
const chungCua = (cfg, tro, s) => cfg.tile?.[tro] ?? macDinh()[tro] ?? GOC[tro]?.[s < 0 ? 1 : 0] ?? null;

// Gia tri ve dung khoang -10..+10, luoi 0,5 (diem le hon luoi co the lam tron nguoc chieu). Khong phai so hoac gia tri la thi thanh 0 (khong tinh gi)
const kmDiem = v => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-KM_TOI_DA, Math.min(KM_TOI_DA, Math.round(v / KM_BUOC) * KM_BUOC)) : 0);
// Cau hinh doc tu cfg, luon tra ve dang hop le
const kmCau = cfg => ({ bat: cfg?.kmTile?.bat === true, diem: kmDiem(cfg?.kmTile?.diem) });
// Lam tron ve luoi 0,5 va kep trong khoang muc hop le cua tro
const luoi = (m, tro) => Math.min(tranCua(tro), Math.max(MUC_THAP, Math.round(m * 2) / 2)), le2 = v => Math.round(v * 100) / 100;
const hopMuc = m => typeof m === 'number' && Number.isFinite(m) && m >= MUC_THAP && m <= MUC_CAO && Number.isInteger(m * 2);
// Diem khuyen mai ap cho mot nguoi luc nay: 0 khi tat, khong co khuyen mai dang chay, hoac diem 0
function diemNguoi(store, cfg, pid) {
  const k = kmCau(cfg);
  if (!k.bat || !k.diem) return 0;
  return store.q("SELECT 1 FROM nr_km WHERE pid = ? AND tt = 'dang'").get(pid) ? k.diem : 0;
}
const docCfg = store => JSON.parse(store.q('SELECT json FROM config').get().json);
// Ti le rieng cua tai khoan cho mot tro (undefined = chua chinh, theo ti le chung)
// Bang ti le rieng tao khi can, mot lan cho moi kho (choi.js goi truoc khi duong quan tri DEV chay)
const CO_BANG = new WeakSet();
const bangTk = store => { if (!CO_BANG.has(store)) { store.q('CREATE TABLE IF NOT EXISTS nr_tile_tk(pid INTEGER NOT NULL, tro TEXT NOT NULL, muc REAL NOT NULL, PRIMARY KEY(pid, tro)) WITHOUT ROWID').run(); CO_BANG.add(store); } };
const tkMuc = (store, pid, tro) => { bangTk(store); return store.q('SELECT muc FROM nr_tile_tk WHERE pid = ? AND tro = ?').get(pid, tro)?.muc ?? undefined; };

// effectiveTile: muc tra cua mot tro cho mot nguoi. undefined = bang muc chung, choi.js dung muc chung nhu truoc.
// Muc rieng dung bang muc chung cung phai la undefined: tro dang o mac dinh thi trinh duyet gui tile null, tra ve so mac dinh la lech mai
function mucNguoi(store, cfg, pid, tro) {
  const m = macDinh(); if (!Object.hasOwn(m, tro) && !Object.hasOwn(GOC, tro)) return undefined;
  // cfg la publicCfg() cua choi.js, khong co kmTile: doc cau hinh day du de biet diem khuyen mai
  const rieng = tkMuc(store, pid, tro), s = diemNguoi(store, docCfg(store), pid);
  if (rieng === undefined && !s) return undefined;
  const chung = cfg.tile?.[tro] ?? m[tro], goc = rieng ?? chung ?? (s ? chungCua(cfg, tro, s) : null); if (goc == null) return undefined;
  const e = s ? luoi(goc - s, tro) : goc;
  return e === chung ? undefined : e;
}

// Ban ca: con ca quan tri chinh rieng cung giam theo ti le muc moi / muc chung, kep trong 85..99%
function caRieng(cfg, tro, e) {
  const ds = Object.entries(cfg.tile || {}).filter(([k]) => k.startsWith(`ca:${tro}:`)); if (!ds.length) return {};
  const chung = cfg.tile[tro] ?? GOC[tro][0];
  const m = JSON.parse(nap()(`luVg = ${JSON.stringify(tro)}; { const x = JSON.stringify(Object.fromEntries(luLoai().map(f => [f.id, f.m]))); luVg = 'luoi'; x; }`));
  return Object.fromEntries(ds.flatMap(([k, v]) => { const he = m[k.split(':')[2]]; return he ? [[k, Math.min(Math.floor(990000 / he), Math.max(Math.ceil(850000 / he), Math.round(v * e / chung)))]] : []; }));
}
// Cau hinh cua mot me ca cho nguoi choi nay: cfg khong doi thi tra ve chinh no
function cfgCa(store, cfg, pid, tro) {
  const e = mucNguoi(store, cfg, pid, tro); if (e === undefined) return cfg;
  return { ...cfg, tile: { ...cfg.tile, ...caRieng(cfg, tro, e), [tro]: e } };
}

// Gui kem cho nguoi choi (server.js, /api/state): chi tro co muc khac muc chung. null = khong co gi de bao. giam: so diem khuyen mai that su tru (am la cong), sau khi lam tron va cham san, tran
// Tro cac cua tra khac nhau ma quan tri chua dat muc: chung = null, khong ghi "ti le chung" hay so diem giam (khong co mot so nao dung)
function kmCho(store, pid) {
  const cfg = docCfg(store), m = macDinh(), s = diemNguoi(store, cfg, pid), tile = {}, chung = {}, giam = {}, rieng = [];
  for (const tro of new Set([...Object.keys(m), ...Object.keys(GOC)])) {
    const e = mucNguoi(store, cfg, pid, tro); if (e === undefined) continue;
    const r = tkMuc(store, pid, tro), nhieu = cfg.tile?.[tro] === undefined && m[tro] == null && GOC[tro] !== undefined && GOC[tro][0] !== GOC[tro][1], g = nhieu ? null : chungCua(cfg, tro, s);
    tile[tro] = e; chung[tro] = g; if (r !== undefined) rieng.push(tro);
    if (CA.includes(tro)) Object.assign(tile, caRieng(cfg, tro, e));
    const d = le2((r ?? g) - e); if (s && d && !nhieu) giam[tro] = d;
  }
  if (!Object.keys(tile).length) return null;
  return { diem: s, tile, chung, giam, rieng };
}
// Cho trang quan tri: voi so diem nay thi tung tro giam that bao nhieu, va tro nao khong bi giam (khong co muc nao de tru)
function kmBang(cfg, diem) {
  const bang = [], khong = [];
  for (const tro of troSanh()) {
    const chung = chungCua(cfg, tro, diem);
    if (chung == null) { khong.push(tro); continue; }
    const moi = diem ? luoi(chung - diem, tro) : chung;
    bang.push({ tro, chung, moi, giam: le2(chung - moi) });
  }
  return { bang, khong };
}

// Duong quan tri (DEV, dev.js gan qua THEM): khuyen mai giam, va ti le rieng tung tai khoan. Ghi thang bang config / nr_tile_tk; ghi nhat ky quan tri
function gan({ store, Err, admin, reason }) {
  const { q, audit } = store, bad = m => { throw new Err(400, m); };
  bangTk(store);
  const doc = () => docCfg(store);
  const routes = {
    'GET /api/admin/qt/kmtile': admin(c => { // ?diem=: xem truoc mot so diem chua luu
      const cfg = doc(), k = kmCau(cfg), xem = c?.query?.get('diem');
      return { kmTile: k, gioiHan: { min: -KM_TOI_DA, max: KM_TOI_DA, buoc: KM_BUOC }, san: MUC_THAP, ...kmBang(cfg, xem == null || xem === '' ? k.diem : kmDiem(Number(xem))) };
    }),
    'POST /api/admin/qt/kmtile': admin(c => {
      const lydo = reason(c), b = c.body || {};
      if (typeof b.bat !== 'boolean' || typeof b.diem !== 'number' || !Number.isFinite(b.diem)) bad('Cần bật/tắt và số điểm.');
      const moi = { bat: b.bat, diem: kmDiem(b.diem) }; // so ngoai -10..+10 thi lay muc gan nhat, khong bao loi
      const k = doc(); if (JSON.stringify(kmCau(k)) === JSON.stringify(moi)) bad('Mức mới giống mức đang chạy.');
      k.kmTile = moi; q('UPDATE config SET json = ?').run(JSON.stringify(k)); // route admin da mo giao dich san
      audit(c.admin.name, 'Đổi khuyến mãi giảm tỉ lệ trả', `${moi.bat ? 'Bật' : 'Tắt'}, ${moi.diem} điểm, chỉ người đang nhận khuyến mãi nạp. Lý do: ${lydo}`);
      return { kmTile: moi };
    }),
    // Ti le rieng tung tai khoan: xem tat ca, va dat / tra ve chung (muc null)
    'GET /api/admin/qt/tk': admin(() => ({ tk: q('SELECT pid, tro, muc FROM nr_tile_tk ORDER BY pid, tro').all(), mac: macDinh(), gioiHan: { min: MUC_THAP, max: MUC_CAO, buoc: 0.5 } })),
    'POST /api/admin/qt/tk': admin(c => {
      const lydo = reason(c), b = c.body || {}, pid = Number(b.pid), tro = String(b.tro || '');
      if (!Number.isInteger(pid) || !q('SELECT id FROM players WHERE id = ?').get(pid)) bad('Không có tài khoản này.');
      if (!Object.hasOwn(macDinh(), tro) || macDinh()[tro] == null) bad('Trò này không chỉnh tỉ lệ riêng được.');
      if (b.muc !== null && !hopMuc(b.muc)) bad('Mức từ 85 đến 99, lẻ nhiều nhất một chữ số thập phân 5.');
      const cu = tkMuc(store, pid, tro) ?? null;
      if (cu === b.muc) bad('Mức mới giống mức đang chạy.');
      if (b.muc === null) q('DELETE FROM nr_tile_tk WHERE pid = ? AND tro = ?').run(pid, tro);
      else q('INSERT OR REPLACE INTO nr_tile_tk(pid, tro, muc) VALUES(?, ?, ?)').run(pid, tro, b.muc);
      audit(c.admin.name, 'Đổi tỉ lệ trả riêng tài khoản', `#${pid} ${tro}: ${cu ?? 'chung'} → ${b.muc ?? 'chung'}. Lý do: ${lydo}`);
      return { pid, tro, muc: b.muc };
    }),
  };
  return { routes, file: () => null, html: (f, s) => s, dong: () => {} }; // module nay khong co tep giao dien rieng: muc tro vao trang Ti le tra (admin-qt.js)
}

module.exports = { KM_TOI_DA, KM_BUOC, kmDiem, kmCau, luoi, diemNguoi, tkMuc, mucNguoi, cfgCa, kmCho, kmBang, macDinh, GOC, gan };
