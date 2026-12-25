// Sao luu tu dong co so du lieu va kiem ban sao mo lai duoc. LIVE (server.js): TAT mac dinh, chi chay khi may-chu.env co SAO_LUU_GIO. DEV (dev.js): bat san, chinh bang DEV_SAO_LUU_GIO.
// CHI xoa ban do chinh lich nay tao (tu-dong-*.db) trong thu muc sao-luu; ban chep tay (--sao-luu) va du lieu dang chay khong bi dong toi.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), { DatabaseSync } = require('node:sqlite'), { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads');
const { TEP_KHOA } = require('./phongthu.js');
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
function donDoDang(dir, ra) {
  const don = (d, dung) => { for (const x of fs.readdirSync(d)) if (dung(x)) try { const f = path.join(d, x); if (Date.now() - fs.statSync(f).mtimeMs > 36e5) fs.rmSync(f, { recursive: true, force: true }); } catch {} };
  don(ra, x => /\.tam(-journal)?$/.test(x) && TU_DONG.test(x.replace(/\.tam(-journal)?$/, ''))); don(dir, x => /^tam-tu-dong-[A-Za-z0-9]{6}$/.test(x));
}

// Mot lan sao luu: chep -> khoi phuc thu -> doi ten -> bo ban cu. Ban moi khong dat thi giu nguyen moi ban cu
function saoLuu({ store, openDb, dir, giu, laDev = false, now = Date.now(), trong = conTrong }) {
  const ra = path.join(dir, 'sao-luu'); fs.mkdirSync(ra, { recursive: true, mode: 0o700 }); donDoDang(dir, ra);
  const ten = `tu-dong-${tenLuc(now)}.db`, f = path.join(ra, ten), tam = f + '.tam';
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
  const xoa = [], giuLai = [], moi = dem(f, laDev);
  // Nhat ky dut thi van giu ban moi nhung khong bo ban cu: ban cu co the la ban cuoi con lanh
  if (kq.nk.hong === null) for (const cu of fs.readdirSync(ra).filter(x => TU_DONG.test(x) && x !== ten).sort().reverse().slice(giu - 1)) {
    // Ban cu co nhieu nguoi hay nhieu dong nhat ky hon ban moi: du lieu dang chay da mat bot (tep bi mat, bi thay). Khong bo ban cu do
    try { const g = path.join(ra, cu), d = dem(g, laDev); if (d.nguoi > moi.nguoi || d.nk > moi.nk) { giuLai.push(cu); continue; } fs.rmSync(g); xoa.push(cu); } catch { giuLai.push(cu); }
  }
  return { tep: f, xoa, giuLai, ...kq };
}
// Nhu saoLuu nhung o luong phu voi ket noi rieng, may chu van tra loi trong luc chep. Tra ve Promise, co them ham dung()
function saoLuuPhu({ dir, giu, laDev = false }) {
  const w = new Worker(__filename, { workerData: { saoLuu: { dir, giu, laDev } } });
  const p = new Promise((r, j) => {
    let x; w.once('message', m => { x = m; w.terminate(); }); // phai tu tat: maychoi.js nap trong luong phu thi cho lenh mai
    w.once('error', j); w.once('exit', m => x?.kq ? r(x.kq) : j(new Error(x?.loi ?? `Luồng sao lưu dừng giữa chừng (mã ${m}).`)));
  });
  p.dung = () => w.terminate(); return p;
}

// Den han khi ban tu dong gan nhat da cu hon `gio` gio. Tinh theo ten tep nen khoi dong lai may khong sao luu don
function denHan(dir, gio, now = Date.now()) {
  let ds = []; try { ds = fs.readdirSync(path.join(dir, 'sao-luu')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  return !ds.some(f => { const t = luc(f); return t <= now && now - t < gio * 36e5; });
}

// lam: ham lam mot lan sao luu. May chu dua saoLuuPhu vao; loi thi mot gio sau moi thu lai
function lenLich({ store, openDb, dir, gio, giu, bao, log = console, moi = 600000, lam = saoLuu }) {
  if (!gio) return () => {};
  let dang = null, nghi = 0, dong = false;
  // O dia day thi bao() cung khong ghi duoc: khong de loi do lam sap may chu
  const keu = nd => { try { bao('sao_luu', true, nd); } catch (e) { log.error(e); } };
  const xong = r => {
    dang = null; if (dong) return; log.log(`Đã sao lưu tự động: ${r.tep}`);
    if (r.nk.hong !== null) keu(`Bản sao lưu mới có nhật ký đứt ở dòng #${r.nk.hong}. Các bản cũ được giữ lại hết.`);
    else if (r.giuLai.length) keu(`Giữ lại ${r.giuLai.length} bản sao lưu cũ quá hạn: bản cũ có nhiều dữ liệu hơn bản mới, hoặc không đọc hay không xóa được. Kiểm tra xem dữ liệu đang chạy có bị mất không. Bản cũ nhất: ${r.giuLai.at(-1)}`);
  };
  const hong = e => { dang = null; if (dong) return; nghi = Date.now() + 36e5; log.error(e); keu(`Sao lưu tự động thất bại: ${/disk is full|ENOSPC/.test(e.message) ? 'ổ đĩa đầy giữa lúc chép. Các bản cũ còn nguyên.' : e.message}`); };
  const chay = () => {
    if (dang || Date.now() < nghi) return;
    try {
      if (!denHan(dir, gio)) return donDoDang(dir, path.join(dir, 'sao-luu')); // tat ngang giua luc chep co the de lai hai lan co du lieu: khong doi toi lan chep sau
      const r = lam({ store, openDb, dir, giu });
      if (r instanceof Promise) { dang = r; r.then(xong, hong); } else xong(r);
    } catch (e) { hong(e); }
  };
  const hen = setInterval(chay, moi); hen.unref(); chay();
  return () => { dong = true; clearInterval(hen); dang?.dung?.(); };
}
module.exports = { saoLuu, saoLuuPhu, kiemBanSao, denHan, lenLich };
if (!isMainThread && workerData?.saoLuu) {
  const { dir, giu, laDev } = workerData.saoLuu, { openDb } = require('./server.js'); let tra; // dong het tep roi moi tra loi, vi luong chinh tat luong nay ngay khi nhan
  try {
    const db = new DatabaseSync(path.join(dir, 'omegavi.db'), { readOnly: true });
    try { db.exec('PRAGMA busy_timeout=5000'); tra = { kq: saoLuu({ store: { q: s => db.prepare(s) }, openDb: d => openDb(d, laDev), dir, giu, laDev }) }; } finally { db.close(); }
  } catch (e) { tra = { loi: e.message }; }
  parentPort.postMessage(tra);
}
