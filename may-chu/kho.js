// Sao luu, kiem, khoi phuc co so du lieu. Viec nang chay o luong phu (phu) de trang dieu khien van tra loi.
// Khong bao gio xoa hay ghi de du lieu dang co: khoi phuc thi doi cho tep cu vao thu muc giu-lai-<luc> canh do.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), { DatabaseSync } = require('node:sqlite');
const { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads'), { ghiJson } = require('./cau-hinh.js');
const DB = 'omegavi.db', KHOA = 'khoa-bi-mat', TIN = 'thong-tin.json', DO = 'dang-khoi-phuc.json', PHU = ['-wal', '-shm', '-journal'], DAU = { dev: 0x4f564456, thuong: 0x4f564c56 }, TRONG = 200 * 2 ** 20;
const TEN_BAN = /^\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z_(tay|tu-dong|chuyen)_(may-[a-z0-9]{1,16})$/;
const luc = () => new Date().toISOString().replace(/[:.]/g, '-');

// Tep hong thi SQLite khong tra loi duoc ve khoa: hoi thang he dieu hanh. Windows: xin mo doc quyen (co cua libuv), bi tu choi khi con ai mo. Linux: so khoa cua nhan theo inode
function tepBiGiu(f) {
  if (process.platform === 'win32') { try { fs.closeSync(fs.openSync(f, fs.constants.O_RDWR | 0x10000000)); return false; } catch (e) { if (e.code === 'ENOENT') return false; if (e.code === 'EBUSY') return true; throw e; } }
  if (process.platform !== 'linux') throw new Error(`Cơ sở dữ liệu ${f} hỏng và máy này không kiểm được có ai đang mở nó không.`);
  let i; try { i = fs.statSync(f, { bigint: true }).ino; } catch (e) { if (e.code === 'ENOENT') return false; throw e; }
  return fs.readFileSync('/proc/locks', 'utf8').split('\n').some(l => l.trim().split(/\s+/).some(x => /^[0-9a-f]+:[0-9a-f]+:\d+$/.test(x) && x.endsWith(`:${i}`)));
}
// Co ai dang mo co so du lieu khong. Che do WAL: moi ket noi giu khoa doc tren tep suot luc mo, nen xin khoa rieng la biet. Khong ghi gi
function dangMo(duLieu) {
  const f = path.join(duLieu, DB); if (!fs.existsSync(f)) return false;
  let hong = false; const d = new DatabaseSync(f);
  try { d.exec('PRAGMA busy_timeout=300; PRAGMA locking_mode=EXCLUSIVE; BEGIN EXCLUSIVE; ROLLBACK'); return false; }
  catch (e) { if (/locked|busy/i.test(e.message)) return true; if (![11, 26].includes(e.errcode & 255)) throw e; hong = true; } finally { d.close(); } // 11 CORRUPT, 26 NOTADB
  return hong && [f, f + '-wal', f + '-shm'].some(tepBiGiu);
}
// Dau van cua du lieu: so dong tung bang, bam cua vi va so cai, tong chip. Hai ban giong nhau thi khong mat dong nao
function dauVan(f) {
  const d = new DatabaseSync(f, { readOnly: true });
  try {
    d.exec('PRAGMA busy_timeout=5000; BEGIN');
    const bang = {}, co = d.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(x => x.name);
    if (!co.includes('players')) throw new Error('Tệp này không có dữ liệu OmegaVI.');
    for (const b of co) bang[b] = d.prepare(`SELECT COUNT(*) n FROM "${b.replace(/"/g, '""')}"`).get().n;
    const bam = {}, bamBang = (ten, sql, moi) => { const h = crypto.createHash('sha256'), s = d.prepare(sql); s.setReadBigInts(true); for (const x of s.iterate()) { h.update(JSON.stringify(Object.values(x), (_, v) => typeof v === 'bigint' ? `${v}n` : v) + '\n'); moi?.(x); } bam[ten] = h.digest('hex'); };
    let chip = 0, diem = 0; const so = v => Number.isFinite(v) ? v : 0;
    bamBang('players', 'SELECT id, name, w FROM players ORDER BY id', x => { let w = {}; try { w = JSON.parse(x.w); } catch {} chip += so(w.chip); diem += so(w.free) + so(w.paid) + so(w.locked); });
    if (co.includes('so_cai')) bamBang('so_cai', 'SELECT * FROM so_cai ORDER BY id');
    if (co.includes('lv_vi')) bamBang('lv_vi', 'SELECT * FROM lv_vi ORDER BY pid'); // chip o ban Casino Live
    return { nguoi: bang.players, chip, diem, bang, bam, dauUngDung: d.prepare('PRAGMA application_id').get().application_id, soCai: co.includes('so_cai') };
  } finally { d.close(); }
}
const khop = (a, b) => JSON.stringify([a.bang, a.bam]) === JSON.stringify([b.bang, b.bam]);
const lanh = f => { const d = new DatabaseSync(f, { readOnly: true }); try { return d.prepare('PRAGMA integrity_check').get().integrity_check; } catch (e) { return e.message; } finally { d.close(); } };
// Doi chieu so cai voi vi bang chinh luong doi chieu cua may chu (socai.js), chi doc. null: ban nay khong co so cai
const soChip = f => new Promise((ok, loi) => {
  if (!dauVan(f).soCai) return ok(null);
  const w = new Worker(path.join(__dirname, '..', 'socai.js'), { workerData: { doiChieu: f } });
  w.once('message', r => { w.terminate(); ok({ dong: r.dong, lech: r.lech.length, dut: r.dut.length, khongRo: r.khongRo.length }); }); w.once('error', loi); w.once('exit', () => loi(new Error('Đối chiếu sổ chip dừng giữa chừng.')));
});
const bamTep = f => { const h = crypto.createHash('sha256'), t = fs.openSync(f, 'r'), b = Buffer.alloc(2 ** 20); try { for (let n; (n = fs.readSync(t, b, 0, b.length));) h.update(b.subarray(0, n)); } finally { fs.closeSync(t); } return h.digest('hex'); };
const namHan = f => { const h = fs.openSync(f, 'r+'); try { fs.fsyncSync(h); } finally { fs.closeSync(h); } };
const duCho = (d, can) => { let s; try { s = fs.statfsSync(d); } catch { return; } if (s.bavail * s.bsize < can + TRONG) throw new Error(`Ổ đĩa chứa ${d} sắp đầy: cần trống ${Math.ceil((can + TRONG) / 2 ** 20)} MB.`); };
const coCua = d => [DB, DB + '-wal'].reduce((a, f) => { try { return a + fs.statSync(path.join(d, f)).size; } catch { return a; } }, 0);

// Tep quang cao, su kien le cua ban DEV (lehoi-tep.js): le-tep/ canh co so du lieu, ten la ma bam noi dung nen moi ban sao luu dung chung mot kho <thu muc sao luu>/le-tep.
// Chi them, khong bao gio xoa: ban cu con co the can. Khong co tep nao thi khong tao gi
const LE = 'le-tep', maLe = f => { const d = new DatabaseSync(f, { readOnly: true }); try { return d.prepare("SELECT 1 FROM sqlite_master WHERE name = 'le_tep'").get() ? d.prepare('SELECT ma FROM le_tep').all().map(x => x.ma).filter(x => /^[a-f0-9]{40}$/.test(x)) : []; } finally { d.close(); } };
function chepLe(tu, den, ds) { // tra ve so tep khong tim thay o noi chep
  let thieu = 0;
  for (const x of ds) {
    const a = path.join(tu, x), b = path.join(den, x), st = fs.statSync(a, { throwIfNoEntry: false }); if (!st) { if (!fs.existsSync(b)) thieu++; continue; }
    if (fs.statSync(b, { throwIfNoEntry: false })?.size === st.size) continue;
    fs.mkdirSync(den, { recursive: true, mode: 0o700 }); duCho(den, st.size); const tam = `${b}.${process.pid}.tam`;
    try { fs.copyFileSync(a, tam); namHan(tam); fs.renameSync(tam, b); } finally { fs.rmSync(tam, { force: true }); }
  }
  return thieu;
}

// Chep an toan khi may chu dang chay (VACUUM INTO tu ket noi chi doc), kiem xong moi dat ten that
function saoLuu({ duLieu, thuMuc, may, tenMay, loai, cheDo, cauHinh }) {
  const nguon = path.join(duLieu, DB); donDo(duLieu); // lan khoi phuc truoc bi ngat (co the da tra tep DB ma chua tra -wal): don cho xong roi moi chep
  if (!fs.existsSync(nguon)) throw new Error('Máy này chưa có dữ liệu để sao lưu.');
  fs.mkdirSync(thuMuc, { recursive: true, mode: 0o700 }); donTam(thuMuc); duCho(thuMuc, coCua(duLieu));
  const ten = `${luc()}_${loai}_${may}`; if (!TEN_BAN.test(ten)) throw new Error('Tên bản sao lưu không đúng.');
  const tam = fs.mkdtempSync(path.join(thuMuc, 'tam-sao-luu-')), f = path.join(tam, DB);
  try {
    const d = new DatabaseSync(nguon, { readOnly: true }); try { d.exec('PRAGMA busy_timeout=10000'); d.prepare('VACUUM INTO ?').run(f); } finally { d.close(); }
    const ok = lanh(f); if (ok !== 'ok') throw new Error(`Bản sao hỏng (${ok}), đã bỏ. Các bản cũ còn nguyên.`);
    const dau = dauVan(f); if (dau.dauUngDung !== DAU[cheDo]) throw new Error('Dữ liệu không đúng loại bản (DEV hay thường) của máy này.');
    const khoa = path.join(duLieu, KHOA), coKhoa = fs.existsSync(khoa); if (coKhoa) { fs.copyFileSync(khoa, path.join(tam, KHOA)); namHan(path.join(tam, KHOA)); }
    if (cauHinh && fs.existsSync(cauHinh)) fs.copyFileSync(cauHinh, path.join(tam, 'may-chu.json')); // de xem lai; khoi phuc khong dung toi
    for (const x of fs.readdirSync(tam)) try { fs.chmodSync(path.join(tam, x), 0o600); } catch {}
    namHan(f);
    const tin = { phienBan: 1, luc: Date.now(), may, tenMay, loai, cheDo, co: fs.statSync(f).size, bam: bamTep(f), bamKhoa: coKhoa ? bamTep(path.join(tam, KHOA)) : null, dau };
    ghiJson(path.join(tam, TIN), tin); fs.renameSync(tam, path.join(thuMuc, ten));
    let thieuLe = 0; try { thieuLe = chepLe(path.join(duLieu, LE), path.join(thuMuc, LE), maLe(path.join(thuMuc, ten, DB))); } catch (e) { throw new Error(`Cơ sở dữ liệu đã sao lưu (${ten}), nhưng chép tệp quảng cáo thất bại: ${e.message}`); }
    return { ten, ...tin, thieuLe };
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}
// Sao luu bi tat ngang con de lai thu muc tam (ban chep co so du lieu va khoa bi mat). Chi bo khi du ca bon dieu: dung dang ten saoLuu dat, la thu muc that (khong phai lien ket),
// ben trong chi co tep saoLuu ghi ra, va da mot gio khong ai ghi (may khac co the dang sao luu vao cung noi nay). Ten cu 'tam-' + 6 ky tu de trung ten nguoi dung dat,
// nen da co thong-tin.json (ban chep da du) thi khong dung toi. Ban that co ten TEN_BAN nen khong bao gio khop
const TAM_SL = /^tam-(sao-luu-)?[A-Za-z0-9]{6}$/, TEP_TAM = new Set([DB, DB + '-journal', KHOA, 'may-chu.json', TIN]), laTepTam = x => TEP_TAM.has(x) || /^thong-tin\.json\.[0-9a-f]{8}\.tam$/.test(x);
function donTam(thuMuc) {
  let ds = []; try { ds = fs.readdirSync(thuMuc, { withFileTypes: true }); } catch { return; }
  for (const x of ds) {
    const m = x.isDirectory() && TAM_SL.exec(x.name); if (!m) continue;
    try {
      const d = path.join(thuMuc, x.name), trong = fs.readdirSync(d, { withFileTypes: true });
      if (!trong.every(t => t.isFile() && laTepTam(t.name)) || !m[1] && (!trong.length || trong.some(t => t.name === TIN))) continue;
      if (Date.now() - Math.max(...[d, ...trong.map(t => path.join(d, t.name))].map(f => fs.statSync(f).mtimeMs)) > 36e5) fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {} // dang bi giu: lan sau don, khong chan sao luu
  }
}
function danhSach(thuMuc) {
  let ds = []; try { ds = fs.readdirSync(thuMuc, { withFileTypes: true }); } catch (e) { if (!['ENOENT', 'ENOTDIR'].includes(e.code)) throw e; }
  const ra = [];
  for (const x of ds) if (x.isDirectory() && TEN_BAN.test(x.name)) try { const t = JSON.parse(fs.readFileSync(path.join(thuMuc, x.name, TIN), 'utf8')); ra.push({ ten: x.name, luc: t.luc, may: t.may, tenMay: t.tenMay, loai: t.loai, cheDo: t.cheDo, co: t.co, nguoi: t.dau.nguoi, chip: t.dau.chip, soCai: t.dau.bang.so_cai ?? 0, coKhoa: !!t.bamKhoa }); } catch {}
  return ra.sort((a, b) => a.ten < b.ten ? 1 : -1);
}
// Chi bo ban tu dong cua chinh may do. Ban cu co nhieu nguoi hay nhieu dong so hon ban moi thi giu: du lieu dang chay co the da mat bot
function boCu({ thuMuc, may, giu }) {
  const ds = danhSach(thuMuc).filter(x => x.may === may && x.loai === 'tu-dong'), moi = ds[0], bo = [];
  for (const x of ds.slice(giu)) if (x.nguoi <= moi.nguoi && x.soCai <= moi.soCai) { fs.rmSync(path.join(thuMuc, x.ten), { recursive: true, force: true }); bo.push(x.ten); }
  return bo;
}
function kiemBan({ thuMuc, ten, cheDo }) {
  if (typeof ten !== 'string' || !TEN_BAN.test(ten)) throw new Error('Tên bản sao lưu không đúng.');
  const d = path.join(thuMuc, ten), f = path.join(d, DB); let tin;
  try { if (fs.lstatSync(d).isSymbolicLink()) throw 0; tin = JSON.parse(fs.readFileSync(path.join(d, TIN), 'utf8')); } catch { throw new Error('Không đọc được bản sao lưu này.'); }
  if (!fs.existsSync(f) || bamTep(f) !== tin.bam) throw new Error('Bản sao lưu đã bị đổi hoặc hỏng: mã kiểm không khớp.');
  const k = path.join(d, KHOA); if (tin.bamKhoa && (!fs.existsSync(k) || bamTep(k) !== tin.bamKhoa)) throw new Error('Tệp khóa trong bản sao lưu bị đổi hoặc thiếu.');
  if (tin.dau.dauUngDung !== DAU[cheDo]) throw new Error('Bản sao lưu này thuộc loại bản khác (DEV hay thường), không nạp vào máy này được.');
  return { d, f, k: tin.bamKhoa ? k : null, tin };
}
// Goi khi may chu da tat. Moi thu duoc chep va kiem o ten tam truoc, sau do moi doi ten; loi giua chung thi tra lai nhu cu
function khoiPhuc({ duLieu, thuMuc, ten, cheDo }) {
  const { f, k, tin } = kiemBan({ thuMuc, ten, cheDo }), t = luc();
  if (dangMo(duLieu)) throw new Error('Dữ liệu đang được một máy chủ mở. Tắt máy chủ rồi khôi phục.');
  donDo(duLieu); // lan truoc bi tat ngang: tra du lieu cu ve cho truoc, khong thi tep DO ben duoi ghi de mat duong ve
  fs.mkdirSync(duLieu, { recursive: true, mode: 0o700 }); duCho(duLieu, tin.co);
  const tam = fs.mkdtempSync(path.join(duLieu, 'tam-nap-')), giuLai = path.join(duLieu, `giu-lai-${t}`), daDoi = [], daDat = [];
  try {
    const g = path.join(tam, DB); fs.copyFileSync(f, g, fs.constants.COPYFILE_EXCL); if (k) fs.copyFileSync(k, path.join(tam, KHOA));
    for (const x of fs.readdirSync(tam)) { namHan(path.join(tam, x)); try { fs.chmodSync(path.join(tam, x), 0o600); } catch {} }
    const ok = lanh(g); if (ok !== 'ok') throw new Error(`Cơ sở dữ liệu chép sang bị hỏng: ${ok}`);
    if (!khop(dauVan(g), tin.dau)) throw new Error('Dữ liệu chép sang không khớp bản sao lưu.');
    const thieuLe = chepLe(path.join(thuMuc, LE), path.join(duLieu, LE), maLe(g)); // truoc khi doi co so du lieu; tep thua thi may chu tu don
    const cu = [DB, ...PHU.map(x => DB + x), ...(k ? [KHOA] : [])].filter(x => fs.existsSync(path.join(duLieu, x)));
    if (cu.length) fs.mkdirSync(giuLai, { mode: 0o700 });
    const truoc = [DB, ...PHU.map(x => DB + x), KHOA].filter(x => fs.existsSync(path.join(duLieu, x)));
    ghiJson(path.join(duLieu, DO), { giuLai: path.basename(giuLai), tam: path.basename(tam), truoc }); // mat dien giua luc doi ten thi lan mo sau biet duong ma don (donDo)
    try {
      for (const x of cu) { fs.renameSync(path.join(duLieu, x), path.join(giuLai, x)); daDoi.push(x); }
      for (const x of k ? [KHOA, DB] : [DB]) { fs.renameSync(path.join(tam, x), path.join(duLieu, x)); daDat.push(x); }
    } catch (e) {
      for (const x of daDat) fs.renameSync(path.join(duLieu, x), path.join(tam, x));
      for (const x of daDoi.reverse()) fs.renameSync(path.join(giuLai, x), path.join(duLieu, x));
      try { fs.rmdirSync(giuLai); } catch {}
      fs.rmSync(path.join(duLieu, DO), { force: true });
      throw new Error(`Không đổi được tệp dữ liệu (${e.code ?? e.message}). Dữ liệu cũ đã được đặt lại như trước.`);
    }
    fs.rmSync(path.join(duLieu, DO), { force: true });
    return { giuLai: cu.length ? giuLai : null, dau: tin.dau, thieuLe };
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}
// Lan khoi phuc truoc bi tat ngang luc doi ten. Co so du lieu luon doi di dau tien va dat vao sau cung.
// tam: thu muc tam. Co so du lieu moi con nam trong do nghia la chua dat vao: tep dang o cho cua no la do may chu mo tay luc do tao ra (rong), khong phai ban moi.
// truoc: cac tep co truoc khi khoi phuc. Co no moi biet tep dang nam do la cu hay moi; tep DO cua ban cong cu cu khong co muc nay
function donDo(duLieu) {
  const j = path.join(duLieu, DO); if (!fs.existsSync(j)) return donRac(duLieu);
  const { giuLai: ten, tam, truoc } = JSON.parse(fs.readFileSync(j, 'utf8')); if (!/^giu-lai-[\dTZ-]+$/.test(ten) || tam !== undefined && !/^tam-nap-[A-Za-z0-9]+$/.test(tam) || truoc !== undefined && !Array.isArray(truoc)) throw new Error(`Tệp ${j} không đúng dạng, xem lại bằng tay.`);
  if (dangMo(duLieu)) throw new Error('Lần khôi phục trước bị ngắt giữa chừng và dữ liệu đang được một máy chủ mở. Tắt máy chủ đó rồi thử lại.');
  const g = path.join(duLieu, ten), cu = fs.existsSync(g) ? fs.readdirSync(g) : [];
  const coDb = fs.existsSync(path.join(duLieu, DB)), xong = coDb && !(tam && fs.existsSync(path.join(duLieu, tam, DB))) && (cu.includes(DB) || (truoc ? !truoc.includes(DB) : !cu.length)), gat = f => { if (fs.existsSync(f)) fs.renameSync(f, `${f}.do-dang-${luc()}`); };
  if (!xong) {
    if (coDb && (cu.includes(DB) || truoc && !truoc.includes(DB))) for (const x of ['', ...PHU]) gat(path.join(duLieu, DB + x)); // tep rong va nhat ky cua no: de lai thi dinh vao co so du lieu cu
    if (truoc && !truoc.includes(KHOA)) gat(path.join(duLieu, KHOA)); // khoa cua ban sao luu, chua kip dat co so du lieu di kem
    for (const x of cu) { const den = path.join(duLieu, x); gat(den); fs.renameSync(path.join(g, x), den); }
  }
  fs.rmSync(j);
  donRac(duLieu);
}
// Khoi phuc bi tat ngang con de lai thu muc tam (ban chep co so du lieu va khoa bi mat) va tep dau viet do. Tep cu khong bao gio chuyen vao thu muc tam
// (chi ban chep tu sao luu, hay tep vua lay ra tra lai), nen khi khong con tep dau thi bo duoc. Chi dung dung dang ten do chinh khoiPhuc, ghiJson tao ra
function donRac(duLieu) {
  let ds = []; try { ds = fs.readdirSync(duLieu, { withFileTypes: true }); } catch (e) { if (!['ENOENT', 'ENOTDIR'].includes(e.code)) throw e; }
  for (const x of ds) if (x.isDirectory() ? /^tam-nap-[A-Za-z0-9]{6}$/.test(x.name) : /^dang-khoi-phuc\.json\.[0-9a-f]{8}\.tam$/.test(x.name))
    try { fs.rmSync(path.join(duLieu, x.name), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} // dang bi giu: lan sau don, khong chan viec bat may
}
// Mo thu ban CHEP bang chinh ma cua may chu: cau truc bang mo duoc, nhat ky quan tri lien mach voi tep khoa di kem
function moThu({ duLieu, cheDo }) {
  const { openDb } = require('../server.js'), r = require('../saoluu.js').kiemBanSao(d => openDb(d, cheDo === 'dev'), path.join(duLieu, DB), duLieu);
  return { ok: r.ok, nhatKyDut: r.nk.hong };
}

const VIEC = { saoLuu, khoiPhuc, dauVan: x => dauVan(x.tep), lanh: x => lanh(x.tep), soChip: x => soChip(x.tep), moThu, boCu };
const phu = (viec, tham) => new Promise((ok, loi) => {
  const w = new Worker(__filename, { workerData: { khoViec: viec, tham } }); let x;
  w.once('message', m => { x = m; w.terminate(); }); w.once('error', loi);
  w.once('exit', () => x ? ('loi' in x ? loi(new Error(x.loi)) : ok(x.kq)) : loi(new Error('Luồng phụ dừng giữa chừng.')));
});
module.exports = { phu, duCho, dangMo, donDo, donTam, dauVan, khop, danhSach, kiemBan, DB, KHOA, TEN_BAN };
if (!isMainThread && workerData?.khoViec) (async () => VIEC[workerData.khoViec](workerData.tham))().then(kq => parentPort.postMessage({ kq }), e => parentPort.postMessage({ loi: e.message }));
