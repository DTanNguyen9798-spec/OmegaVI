// Sao luu tu dong co so du lieu va kiem ban sao mo lai duoc. LIVE (server.js): TAT mac dinh, chi chay khi may-chu.env co SAO_LUU_GIO. DEV (dev.js): bat san, chinh bang DEV_SAO_LUU_GIO.
// SAO_LUU_THU_HAI (tat san): ban da dat duoc chep them sang thu muc thu hai, o mot tien trinh rieng.
// CHI xoa ban do chinh lich nay tao (tu-dong-*.db) trong thu muc sao-luu va thu muc thu hai; ban chep tay (--sao-luu, cung chep sang thu muc thu hai) va du lieu dang chay khong bi dong toi.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto'), { fork } = require('node:child_process'), { DatabaseSync } = require('node:sqlite'), { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads');
const { TEP_KHOA, noiNhatKy } = require('./phongthu.js');
const TU_DONG = /^tu-dong-(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)-(\d{3})Z\.db$/;
const luc = f => { const m = TU_DONG.exec(f); return m ? Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}.${m[5]}Z`) : NaN; };
const tenLuc = t => new Date(t).toISOString().replace(/[:.]/g, '-');

// Khoi phuc thu: mo mot ban CHEP trong thu muc tam, khong dung toi du lieu dang chay. Tep hong hay khong phai OmegaVI thi nem loi
function kiemBanSao(openDb, tep, dir, mau = path.join(os.tmpdir(), 'khoiphuc-')) {
  const tam = fs.mkdtempSync(mau);
  try {
    const f = path.join(tam, 'omegavi.db'); fs.copyFileSync(tep, f);
    const k = path.join(dir, TEP_KHOA); if (fs.existsSync(k)) fs.copyFileSync(k, path.join(tam, TEP_KHOA));
    const tho = new DatabaseSync(f); // kiem truoc khi openDb, vi openDb tu tao bang con thieu nen tep rong cung "mo duoc"
    let ok; try { ok = tho.prepare('PRAGMA integrity_check').get().integrity_check; if (!tho.prepare("SELECT 1 FROM sqlite_master WHERE name = 'players'").get()) throw new Error('Tệp này không có dữ liệu OmegaVI.'); } finally { tho.close(); }
    const s = openDb(tam);
    try { const n = s.q('SELECT COUNT(*) n, MAX(seen) t FROM players').get(); return { ok, nguoi: n.n, lanCuoi: n.t, nk: s.kiemNhatKy() }; } finally { s.db.close(); }
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}

const DU_PHONG = 200 * 2 ** 20; // cho trong chua lai cho du lieu dang chay
const conTrong = d => { try { const s = fs.statfsSync(d); return s.bavail * s.bsize; } catch { return Infinity; } }; // o khong tra loi duoc thi cu chep, day thi VACUUM tu bao loi
// DEV xoa han duoc tai khoan thu nen dem theo ma so lon nhat tung cap (khong giam khi xoa), neu khong moi lan xoa la mot lan keu "mat du lieu"
const dem = (f, laDev) => { const d = new DatabaseSync(f, { readOnly: true }); try { return d.prepare(`SELECT (${laDev ? "SELECT TOTAL(seq) FROM sqlite_sequence WHERE name = 'players'" : 'SELECT COUNT(*) FROM players'}) nguoi, (SELECT COUNT(*) FROM audit) nk`).get(); } finally { d.close(); } };
// Do dang cua lan truoc bi tat ngang (mat dien, tat may chu): chi don ten do chinh tep nay dat va da qua mot gio
const don = (d, dung) => { for (const x of fs.readdirSync(d)) if (dung(x)) try { const f = path.join(d, x); if (Date.now() - fs.statSync(f).mtimeMs > 36e5) fs.rmSync(f, { recursive: true, force: true }); } catch {} };
const laTam = x => /\.tam(-journal)?$/.test(x) && TU_DONG.test(x.replace(/(\.\d+)?\.tam(-journal)?$/, '').replace(/^omegavi-/, 'tu-dong-')); // omegavi-: do dang cua chep tay
function donDoDang(dir, ra) { don(ra, laTam); don(dir, x => /^tam-tu-dong-[A-Za-z0-9]{6}$/.test(x)); }

// Ban sao chac chan co tu SAU cho dut: nhat ky dut, nhung dong cuoi van do khoa dang dung ky. Con lanh, thieu tep khoa, hay dong cuoi do khoa khac ky (mat khoa roi tao lai) thi khong chac: false
function dutChac(f, dir, hong) {
  if (!fs.existsSync(path.join(dir, TEP_KHOA))) return false; // noiNhatKy se tao khoa moi
  const db = new DatabaseSync(f, { readOnly: true });
  try {
    const q = s => db.prepare(s), nk = noiNhatKy({ db, q, dir }), k = nk.kiemNhatKy(); if (k.hong === null) return false;
    if (k.so > 0 && k.hong === hong) return true;
    const [d, truoc] = q('SELECT a.*, b.bam FROM audit a JOIN audit_bam b ON b.id = a.id ORDER BY a.id DESC LIMIT 2').all();
    return !!truoc && crypto.createHmac('sha256', nk.khoa).update(truoc.bam + JSON.stringify([d.id, d.at, d.admin, d.action, d.detail])).digest('hex') === d.bam; // cach bam cua noiNhatKy (phongthu.js)
  } finally { db.close(); }
}
// Bo ban tu dong cu trong thu muc ra, giu `giu` ban ke ca ban vua tao (ten)
function boCu(ra, ten, giu, laDev, hong, dir) {
  const xoa = [], giuLai = [], moi = dem(path.join(ra, ten), laDev);
  // Ban mang gio sau ban moi (dong ho may tung chay sai): khong duoc chiem cho cua ban that, giu lai va bao
  const ds = fs.readdirSync(ra).filter(x => TU_DONG.test(x) && x !== ten).sort().reverse(), sau = ds.filter(x => luc(x) > luc(ten)); giuLai.push(...sau);
  for (const cu of ds.slice(sau.length).slice(giu - 1)) {
    // Ban cu co nhieu nguoi hay nhieu dong nhat ky hon ban moi: du lieu dang chay da mat bot (tep bi mat, bi thay). Khong bo ban cu do
    // Nhat ky dut: chi bo ban cu chac chan cung da dut, ban cu khac co the la ban cuoi con lanh
    try { const g = path.join(ra, cu); if (hong !== null && !dutChac(g, dir, hong)) continue; const d = dem(g, laDev); if (d.nguoi > moi.nguoi || d.nk > moi.nk) { giuLai.push(cu); continue; } fs.rmSync(g); xoa.push(cu); } catch { giuLai.push(cu); }
  }
  return { xoa, giuLai };
}

// Thu muc thu hai khong duoc la thu muc du lieu hay nam trong no. So theo so tep nen lien ket tat, chu hoa chu thuong cung khong lach duoc
function trongGoc(dich, dir) {
  const goc = fs.statSync(dir, { bigint: true });
  for (let d = fs.realpathSync(dich); ; d = path.dirname(d)) {
    const s = fs.statSync(d, { bigint: true }); if (s.dev === goc.dev && s.ino === goc.ino) return true;
    if (d === path.dirname(d)) return false;
  }
}
// Chep ban da dat (tep) sang thu muc thu hai. KHONG tu tao thu muc: o ngoai chua cam thi phai bao loi, khong am tham ghi vao o chinh
// bu: chep bu luc mo may, da co o do roi thi thoi. Ten tam kem ma tien trinh: may chu sap thi lan chep cu co the van dang chay
function chepThuHai({ dir, tep, dich, giu, laDev = false, hong = null, bu = false, trong = conTrong }) {
  if (!fs.statSync(dich, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`Không thấy thư mục ${dich}. Kiểm tra ổ đĩa đã gắn và thư mục đã tạo chưa.`);
  if (trongGoc(dich, dir) || trongGoc(dich, path.dirname(tep))) throw new Error(`Thư mục ${dich} trùng hoặc nằm trong thư mục dữ liệu hay thư mục sao lưu của ${dir}. Chọn thư mục ở nơi khác.`);
  don(dich, laTam);
  const ten = path.basename(tep), f = path.join(dich, ten), tam = `${f}.${process.pid}.tam`, can = fs.statSync(tep).size + DU_PHONG;
  if (bu && fs.existsSync(f)) return { tep: f, xoa: [], giuLai: [], roi: true };
  if (trong(dich) < can) throw new Error(`Ổ đĩa đích sắp đầy: cần trống ${Math.ceil(can / 2 ** 20)} MB. Chưa chép, các bản cũ ở đó còn nguyên.`);
  try {
    fs.copyFileSync(tep, tam); try { fs.chmodSync(tam, 0o600); fs.utimesSync(tam, new Date(), new Date()); } catch {} // Windows giu gio cua tep goc: don() se tuong la do dang cu
    const h = fs.openSync(tam, 'r+'); try { fs.fsyncSync(h); } finally { fs.closeSync(h); }
    // Kiem truoc khi dat ten that: ban hong ma mang ten that se chiem cho trong `giu` ban va day ban tot ra
    let ok; try { const d = new DatabaseSync(tam, { readOnly: true }); try { ok = d.prepare('PRAGMA integrity_check').get().integrity_check; } finally { d.close(); } dem(tam, laDev); } catch (e) { ok = e.message; }
    if (ok !== 'ok') throw new Error(`Bản chép sang bị hỏng (${ok}), đã bỏ. Các bản cũ ở đó còn nguyên.`);
    fs.renameSync(tam, f);
  } finally { fs.rmSync(tam, { force: true }); }
  return { tep: f, ...(giu ? boCu(dich, ten, giu, laDev, hong, dir) : { xoa: [], giuLai: [] }) }; // khong dua giu (chep tay): khong bo ban nao
}

// Chep -> khoi phuc thu -> dat ten that. Bi ngat hay khong dat thi khong co tep nao mang ten that. dau: 'tu-dong' hay 'omegavi' (chep tay)
function chepDat({ store, openDb, dir, dau, now = Date.now(), trong = conTrong }) {
  const ra = path.join(dir, 'sao-luu'); fs.mkdirSync(ra, { recursive: true, mode: 0o700 }); donDoDang(dir, ra);
  const ten = `${dau}-${tenLuc(now)}.db`, f = path.join(ra, ten), tam = f + '.tam';
  // Can hai lan co du lieu (ban sao va ban khoi phuc thu). Khong du thi dung truoc khi ghi, vi day o dia la may chu cung khong ghi duoc
  const can = Number(store.q('PRAGMA page_count').get().page_count) * Number(store.q('PRAGMA page_size').get().page_size) * 2 + DU_PHONG;
  if (trong(ra) < can) throw new Error(`Ổ đĩa sắp đầy: cần trống ${Math.ceil(can / 2 ** 20)} MB. Chưa chép, các bản cũ còn nguyên.`);
  let kq;
  try {
    store.q('VACUUM INTO ?').run(tam); try { fs.chmodSync(tam, 0o600); } catch {}
    kq = kiemBanSao(openDb, tam, dir, path.join(dir, 'tam-tu-dong-')); if (kq.ok !== 'ok') throw new Error(`Bản sao hỏng: ${kq.ok}`);
    const h = fs.openSync(tam, 'r+'); try { fs.fsyncSync(h); } finally { fs.closeSync(h); } // nam han tren dia roi moi bo ban cu
    fs.renameSync(tam, f);
  } finally { for (const x of [tam, tam + '-journal']) fs.rmSync(x, { force: true }); }
  return { tep: f, ...kq };
}
// Mot lan sao luu tu dong: ban moi dat roi moi bo ban cu, khong dat thi giu nguyen moi ban cu
function saoLuu({ store, openDb, dir, giu, laDev = false, now, trong }) {
  const kq = chepDat({ store, openDb, dir, dau: 'tu-dong', now, trong });
  return { ...boCu(path.dirname(kq.tep), path.basename(kq.tep), giu, laDev, kq.nk.hong, dir), ...kq };
}
// Mot viec o luong phu. Tra ve Promise, co them ham dung()
function luongPhu(viec) {
  const w = new Worker(__filename, { workerData: viec });
  const p = new Promise((r, j) => {
    let x; w.once('message', m => { x = m; w.terminate(); }); // phai tu tat: maychoi.js nap trong luong phu thi cho lenh mai
    w.once('error', j); w.once('exit', m => x?.kq ? r(x.kq) : j(new Error(x?.loi ?? `Luồng sao lưu dừng giữa chừng (mã ${m}).`)));
  });
  p.dung = () => w.terminate(); return p;
}
// Nhu saoLuu nhung o luong phu voi ket noi rieng, may chu van tra loi trong luc chep
const saoLuuPhu = ({ dir, giu, laDev = false }) => luongPhu({ saoLuu: { dir, giu, laDev } });
// Nhu chepThuHai nhung o tien trinh rieng: o mang cham hay treo khong lam may chu dung, cung khong hoan lan sao luu chinh ke tiep.
// Khong dung luong phu: luong ket trong lenh doc ghi thi process.exit cho no mai, may chu khong tat duoc
function chepPhu({ dir, tep, dich, giu, hong, bu }) {
  const c = fork(__filename, ['--chep-thu-hai'], { stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  const p = new Promise((r, j) => {
    c.once('message', x => { if (c.connected) c.disconnect(); x.kq ? r(x.kq) : j(new Error(x.loi)); }); // ngat kenh thi tien trinh con tu het
    c.once('error', j); c.once('exit', (m, th) => j(new Error(`Tiến trình chép dừng giữa chừng (${th ?? `mã ${m}`}).`)));
    c.send({ dir, tep, dich, giu, hong, bu }, e => { if (e) j(e); });
  });
  p.dung = () => c.kill('SIGKILL'); return p;
}

// Den han khi ban tu dong gan nhat da cu hon `gio` gio. Tinh theo ten tep nen khoi dong lai may khong sao luu don
function denHan(dir, gio, now = Date.now()) {
  let ds = []; try { ds = fs.readdirSync(path.join(dir, 'sao-luu')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  return !ds.some(f => { const t = luc(f); return t <= now && now - t < gio * 36e5; });
}

// lam: ham lam mot lan sao luu. May chu dua saoLuuPhu vao; loi thi mot gio sau moi thu lai
function lenLich({ store, openDb, dir, gio, giu, bao, log = console, moi = 600000, lam = saoLuu, thuHai = '', chep = chepPhu }) {
  if (!gio) return () => {};
  let dang = null, dangChep = null, nghi = 0, dong = false, bu = !!thuHai;
  // O dia day thi bao() cung khong ghi duoc: khong de loi do lam sap may chu
  // Ma rieng cho thu muc thu hai: cung ma thi dong sau de mat dong truoc trong ngay (vd. nhat ky dut)
  const keu = (nd, ma = 'sao_luu') => { try { bao(ma, true, nd); } catch (e) { log.error(e); } };
  const loiChep = e => { dangChep = null; if (dong) return; log.error(e); keu(`Chép bản sao lưu sang thư mục thứ hai thất bại: ${/disk is full|ENOSPC/.test(e.message) ? 'ổ đĩa đích đầy giữa lúc chép. Các bản cũ ở đó còn nguyên.' : e.message} Bản ở thư mục chính vẫn đạt.`, 'sao_luu:2'); };
  const chepXong = r => {
    dangChep = null; if (dong || r.roi) return; log.log(`Đã chép sang thư mục thứ hai: ${r.tep}`);
    if (r.giuLai.length) keu(`Thư mục thứ hai: giữ lại ${r.giuLai.length} bản cũ quá hạn (nhiều dữ liệu hơn bản mới, mang giờ ở tương lai, hoặc không đọc hay không xóa được). Bản cũ nhất: ${r.giuLai.at(-1)}`, 'sao_luu:2');
  };
  // Lan truoc co the bi tat giua luc chep sang thu muc thu hai: mo may thi chep bu ban moi nhat, mot lan. Khong dua giu nen khong bo ban nao
  const chepBu = () => {
    if (!bu) return; bu = false;
    const ra = path.join(dir, 'sao-luu'), ten = fs.readdirSync(ra).filter(f => luc(f) <= Date.now()).sort().at(-1);
    if (ten) chepSang({ tep: path.join(ra, ten), bu: true });
  };
  const chepSang = r => {
    if (!thuHai) return;
    if (dangChep) return keu('Lần chép trước sang thư mục thứ hai vẫn chưa xong, bỏ qua bản này. Kiểm tra ổ đĩa đích.', 'sao_luu:2');
    try {
      const p = chep(r.bu ? { dir, tep: r.tep, dich: thuHai, bu: true } : { dir, tep: r.tep, dich: thuHai, giu, hong: r.nk.hong });
      if (p instanceof Promise) { dangChep = p; p.then(chepXong, loiChep); } else chepXong(p);
    } catch (e) { loiChep(e); }
  };
  const xong = r => {
    dang = null; if (dong) return; bu = false; log.log(`Đã sao lưu tự động: ${r.tep}`);
    if (r.nk.hong !== null) keu(`Bản sao lưu mới có nhật ký đứt ở dòng #${r.nk.hong}. Bản cũ còn liền mạch, hoặc không chắc đã đứt, được giữ lại hết.`);
    else if (r.giuLai.length) keu(`Giữ lại ${r.giuLai.length} bản sao lưu cũ quá hạn: bản cũ có nhiều dữ liệu hơn bản mới, mang giờ ở tương lai, hoặc không đọc hay không xóa được. Kiểm tra xem dữ liệu đang chạy có bị mất không. Bản cũ nhất: ${r.giuLai.at(-1)}`);
    chepSang(r);
  };
  const hong = e => { dang = null; if (dong) return; nghi = Date.now() + 36e5; log.error(e); keu(`Sao lưu tự động thất bại: ${/disk is full|ENOSPC/.test(e.message) ? 'ổ đĩa đầy giữa lúc chép. Các bản cũ còn nguyên.' : e.message}`); try { chepBu(); } catch (x) { log.error(x); } }; // ban chinh moi khong co: van chep bu ban tot gan nhat
  const chay = () => {
    if (dang || Date.now() < nghi) return;
    try {
      if (!denHan(dir, gio)) { donDoDang(dir, path.join(dir, 'sao-luu')); return chepBu(); } // tat ngang giua luc chep co the de lai hai lan co du lieu: khong doi toi lan chep sau
      const r = lam({ store, openDb, dir, giu });
      if (r instanceof Promise) { dang = r; r.then(xong, hong); } else xong(r);
    } catch (e) { hong(e); }
  };
  const hen = setInterval(chay, moi); hen.unref(); chay();
  return () => { dong = true; clearInterval(hen); dang?.dung?.(); dangChep?.dung?.(); };
}
module.exports = { chepDat, saoLuu, saoLuuPhu, chepThuHai, chepPhu, kiemBanSao, denHan, lenLich };
if (require.main === module && process.send && process.argv[2] === '--chep-thu-hai') process.on('message', v => {
  let tra; try { tra = { kq: chepThuHai(v) }; } catch (e) { tra = { loi: e.message }; }
  if (process.connected) process.send(tra, () => {}); // may chu da tat thi thoi
});
if (!isMainThread && workerData?.saoLuu) {
  const { dir, giu, laDev } = workerData.saoLuu, { openDb } = require('./server.js'); let tra; // dong het tep roi moi tra loi, vi luong chinh tat luong nay ngay khi nhan
  try {
    const db = new DatabaseSync(path.join(dir, 'omegavi.db'), { readOnly: true });
    try { db.exec('PRAGMA busy_timeout=5000'); tra = { kq: saoLuu({ store: { q: s => db.prepare(s) }, openDb: d => openDb(d, laDev), dir, giu, laDev }) }; } finally { db.close(); }
  } catch (e) { tra = { loi: e.message }; }
  parentPort.postMessage(tra);
}
