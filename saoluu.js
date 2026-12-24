// Sao luu tu dong co so du lieu va kiem ban sao mo lai duoc. server.js goi. Chi ban LIVE chay theo lich.
// CHI xoa ban do chinh lich nay tao (tu-dong-*.db) trong thu muc sao-luu; ban chep tay (--sao-luu) va du lieu dang chay khong bi dong toi.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), { DatabaseSync } = require('node:sqlite');
const { TEP_KHOA } = require('./phongthu.js');
const TU_DONG = /^tu-dong-(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)-(\d{3})Z\.db$/;
const luc = f => { const m = TU_DONG.exec(f); return m ? Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}.${m[5]}Z`) : NaN; };
const tenLuc = t => new Date(t).toISOString().replace(/[:.]/g, '-');

// Khoi phuc thu: mo mot ban CHEP trong thu muc tam, khong dung toi du lieu dang chay. Tep hong hay khong phai OmegaVI thi nem loi
function kiemBanSao(openDb, tep, dir) {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'khoiphuc-'));
  try {
    const f = path.join(tam, 'omegavi.db'); fs.copyFileSync(tep, f);
    const k = path.join(dir, TEP_KHOA); if (fs.existsSync(k)) fs.copyFileSync(k, path.join(tam, TEP_KHOA));
    const tho = new DatabaseSync(f); // kiem truoc khi openDb, vi openDb tu tao bang con thieu nen tep rong cung "mo duoc"
    let ok; try { ok = tho.prepare('PRAGMA integrity_check').get().integrity_check; if (!tho.prepare("SELECT 1 FROM sqlite_master WHERE name = 'players'").get()) throw new Error('Tệp này không có dữ liệu OmegaVI.'); } finally { tho.close(); }
    const s = openDb(tam);
    try { const n = s.q('SELECT COUNT(*) n, MAX(seen) t FROM players').get(); return { ok, nguoi: n.n, lanCuoi: n.t, nk: s.kiemNhatKy() }; } finally { s.db.close(); }
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}

// Mot lan sao luu: chep -> khoi phuc thu -> doi ten -> bo ban cu. Ban moi khong dat thi giu nguyen moi ban cu
function saoLuu({ store, openDb, dir, giu, now = Date.now() }) {
  const ra = path.join(dir, 'sao-luu'); fs.mkdirSync(ra, { recursive: true, mode: 0o700 });
  const ten = `tu-dong-${tenLuc(now)}.db`, f = path.join(ra, ten), tam = f + '.tam';
  let kq;
  try {
    store.q('VACUUM INTO ?').run(tam); try { fs.chmodSync(tam, 0o600); } catch {}
    kq = kiemBanSao(openDb, tam, dir); if (kq.ok !== 'ok') throw new Error(`Bản sao hỏng: ${kq.ok}`);
    fs.renameSync(tam, f);
  } finally { fs.rmSync(tam, { force: true }); }
  const xoa = [];
  // Nhat ky dut thi van giu ban moi nhung khong bo ban cu: ban cu co the la ban cuoi con lanh
  if (kq.nk.hong === null) for (const cu of fs.readdirSync(ra).filter(x => TU_DONG.test(x) && x !== ten).sort().reverse().slice(giu - 1)) { fs.rmSync(path.join(ra, cu)); xoa.push(cu); }
  return { tep: f, xoa, ...kq };
}

// Den han khi ban tu dong gan nhat da cu hon `gio` gio. Tinh theo ten tep nen khoi dong lai may khong sao luu don
function denHan(dir, gio, now = Date.now()) {
  let ds = []; try { ds = fs.readdirSync(path.join(dir, 'sao-luu')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  return !ds.some(f => { const t = luc(f); return t <= now && now - t < gio * 36e5; });
}

// ponytail: VACUUM va kiem chay dong bo, may chu khung vai giay khi du lieu len hang GB; luc do chuyen sang worker_threads
function lenLich({ store, openDb, dir, gio, giu, bao, log = console, moi = 600000 }) {
  if (!gio) return () => {};
  const chay = () => {
    try {
      if (!denHan(dir, gio)) return;
      const r = saoLuu({ store, openDb, dir, giu }); log.log(`Đã sao lưu tự động: ${r.tep}`);
      if (r.nk.hong !== null) bao('sao_luu', true, `Bản sao lưu mới có nhật ký đứt ở dòng #${r.nk.hong}. Các bản cũ được giữ lại hết.`);
    } catch (e) { log.error(e); bao('sao_luu', true, `Sao lưu tự động thất bại: ${e.message}`); }
  };
  const hen = setInterval(chay, moi); hen.unref(); chay();
  return () => clearInterval(hen);
}
module.exports = { saoLuu, kiemBanSao, denHan, lenLich };
