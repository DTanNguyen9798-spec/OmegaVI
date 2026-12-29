// Cau hinh may chu chinh duoc luc dang chay: tep may-chu.json trong thu muc du lieu (doi duong dan bang bien CAU_HINH). Trang quan tri DEV va cong cu ngoai cung ghi tep nay.
// Moi khoa deu tuy chon. Uu tien: bien moi truong, roi tep nay, roi may-chu.env (cauhinh.js), roi mac dinh. Khong co tep thi may chay y nhu truoc.
// Khoa "nong" doc lai khi tep doi; khoa con lai chi ap dung luc mo may. Gia tri sai hay JSON hong thi giu gia tri dang dung va ghi log, khong nem loi.
// Rieng luc mo may: tep hong hay baoTri sai kieu thi coi nhu dang bao tri.
const fs = require('node:fs'), path = require('node:path'), net = require('node:net'), crypto = require('node:crypto');
const MAY_NAY = ['localhost', '127.0.0.1', '::1'], CO_LON = 65536, NHIP = 1000; // NHIP: xem lai tep nhieu nhat moi giay mot lan
const THONG_BAO = 'Máy chủ đang bảo trì, tạm chưa nhận cược và nạp mới. Ván đang dở vẫn chơi nốt được.';
const TEN = /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/;

const loi = m => { throw new Error(m); };
const chu = max => v => { if (typeof v !== 'string') loi('phải là chữ'); const s = v.trim(); if (s.length > max || /\p{Cc}/u.test(s)) loi(`một dòng, tối đa ${max} ký tự`); return s; };
const so = (min, max) => v => Number.isInteger(v) && v >= min && v <= max ? v : loi(`số nguyên từ ${min.toLocaleString('vi-VN')} đến ${max.toLocaleString('vi-VN')}`);
const co = v => typeof v === 'boolean' ? v : loi('chỉ nhận true hoặc false');
function tenMien(v) {
  const ds = chu(1000)(v).toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
  if (!ds.every(x => TEN.test(x))) loi('chỉ ghi tên miền, không kèm https:// hay cổng; nhiều tên thì cách nhau bằng dấu phẩy'); return ds.join(', ');
}
function host(v) { const s = chu(253)(v).toLowerCase(); return net.isIP(s) || TEN.test(s) ? s : loi('phải là địa chỉ IP hoặc localhost'); }
function cdn(v) {
  const s = chu(300)(v); if (!s) return ''; let u; try { u = new URL(s); } catch { loi('phải là địa chỉ https'); }
  if (u.protocol !== 'https:' || u.username || u.password || u.pathname !== '/' || u.search || u.hash) loi('chỉ nhận địa chỉ gốc dạng https://ten-mien'); return u.origin;
}
// bien: bien moi truong thang khoa nay. DEV khong nen, khong cho dung lai anh cu tru khi tep noi khac, de sua hinh thay ngay
const KHOA = {
  tenMien: { ten: 'Tên miền', kieu: 'chu', mac: '', kiem: tenMien, bien: 'TEN_MIEN' },
  cong: { ten: 'Cổng', kieu: 'so', mac: 8123, macDev: 8130, min: 1024, max: 65535, bien: 'PORT' },
  host: { ten: 'Địa chỉ nghe', kieu: 'chu', mac: '127.0.0.1', kiem: host, bien: 'HOST' },
  https: { ten: 'Khách vào bằng HTTPS', kieu: 'co', mac: false, bien: 'HTTPS' },
  proxy: { ten: 'Có proxy đứng trước, cùng máy', kieu: 'co', mac: false, bien: 'PROXY' },
  cdn: { ten: 'CDN cho hình', kieu: 'chu', mac: '', kiem: cdn, nong: true },
  cacheAnhGiay: { ten: 'Trình duyệt giữ hình (giây)', kieu: 'so', mac: 3600, macDev: 0, min: 0, max: 31536000, nong: true },
  nen: { ten: 'Nén trang và mã', kieu: 'co', mac: true, macDev: false, nong: true },
  baoTri: { ten: 'Bảo trì', kieu: 'co', mac: false, nong: true },
  thongBaoBaoTri: { ten: 'Thông báo bảo trì', kieu: 'chu', mac: '', max: 200, kiem: chu(200), nong: true },
  dangKyMoiGio: { ten: 'Đăng ký mỗi giờ từ một mạng', kieu: 'so', mac: 10, min: 1, max: 1000 },
};
for (const x of Object.values(KHOA)) x.kiem ??= x.kieu === 'co' ? co : so(x.min, x.max);

function taoMayChu({ dir, laDev = false, env = process.env, ghiLog = m => console.warn(m) }) {
  const tep = env.CAU_HINH ? path.resolve(env.CAU_HINH) : path.join(dir, 'may-chu.json');
  const kiem = (k, v) => { const x = KHOA[k].kiem(v); if (laDev && k === 'host' && !MAY_NAY.includes(x)) loi('bản DEV chỉ nghe trên máy này: 127.0.0.1, ::1 hoặc localhost'); return x; };
  const val = Object.fromEntries(Object.entries(KHOA).map(([k, x]) => [k, laDev ? x.macDev ?? x.mac : x.mac])), macDinh = { ...val };
  let lanDau = true, dau = null, luc = -Infinity, tho = {}, ver = '', hong = null, sai = {};

  function doc() { // doc tep thanh { o, ver }. Nem loi khi khong doc duoc hay khong phai JSON
    let b; try { if (fs.statSync(tep).size > CO_LON) loi('tệp quá lớn'); b = fs.readFileSync(tep); } catch (e) { if (e.code === 'ENOENT') return { o: {}, ver: '' }; throw e; }
    let o; try { o = JSON.parse(b.toString('utf8').replace(/^\ufeff/, '')); } catch { loi('không phải JSON hợp lệ'); }
    if (o === null || typeof o !== 'object' || Array.isArray(o)) loi('phải là một đối tượng JSON');
    return { o, ver: crypto.createHash('sha256').update(b).digest('hex').slice(0, 16) };
  }
  function xem(ngay = false) {
    const nay = performance.now(); if (!ngay && nay - luc < NHIP) return; luc = nay;
    let moi; try { const s = fs.statSync(tep); moi = `${s.mtimeMs}-${s.size}`; } catch (e) { moi = e.code === 'ENOENT' ? '' : `loi-${e.code}`; }
    if (moi === dau && !(ngay && hong)) return;
    const dauTien = lanDau; lanDau = false;
    const dong = () => { if (dauTien) { val.baoTri = true; ghiLog('Không đọc được mục bảo trì lúc mở máy: coi như ĐANG BẢO TRÌ cho tới khi sửa tệp.'); } }; // chua biet chu dat gi thi khong mo cuoc
    let r; try { r = doc(); } catch (e) {
      // Dang bi chuong trinh khac giu (Windows) thi lan sau doc lai, khong nho dau moi
      if (!e.code) dau = moi; if (hong !== e.message) ghiLog(`Cấu hình ${tep}: ${e.message}. Giữ giá trị đang dùng.`); hong = e.message; dong(); return;
    }
    dau = moi; hong = null; tho = r.o; ver = r.ver; sai = {};
    for (const k of Object.keys(KHOA)) {
      if (!Object.hasOwn(tho, k) || tho[k] === null) { val[k] = macDinh[k]; continue; }
      try { val[k] = kiem(k, tho[k]); } catch (e) { sai[k] = e.message; if (k === 'baoTri') dong(); ghiLog(`Cấu hình ${tep}, mục ${k}: ${e.message}. Giữ ${JSON.stringify(val[k])}.`); }
    }
    const la = Object.keys(tho).filter(k => !Object.hasOwn(KHOA, k)); if (la.length) ghiLog(`Cấu hình ${tep}: bỏ qua mục lạ ${la.join(', ').slice(0, 200)}.`);
    if (!dauTien) ghiLog(`Đã đọc lại cấu hình ${tep}.`);
  }
  xem(true);
  const mo = { ...val }, coTrongTep = k => Object.hasOwn(tho, k) && tho[k] !== null; // mo: gia tri luc mo may
  const daGhi = Object.fromEntries(Object.keys(KHOA).map(k => [k, coTrongTep(k) && !sai[k]]));
  const lay = k => { if (!KHOA[k].nong) return mo[k]; xem(); return val[k]; };

  function luu(moi, verCu, truocKhiGhi = () => {}) { // tra ve cac muc da doi. truocKhiGhi(doi): ghi nhat ky, nem loi thi khong ghi tep
    xem(true); if (hong) throw Object.assign(new Error(`Tệp ${path.basename(tep)} đang hỏng (${hong}). Sửa hoặc xóa tệp rồi làm lại.`), { ma: 409 });
    if (verCu !== ver) throw Object.assign(new Error('Cấu hình vừa được đổi ở nơi khác. Tải lại trang rồi làm lại.'), { ma: 409 });
    const doi = [];
    for (const [k, v] of Object.entries(moi)) {
      if (!Object.hasOwn(KHOA, k)) loi('Có mục không hợp lệ.');
      let x; try { x = kiem(k, v); } catch (e) { loi(`${KHOA[k].ten}: ${e.message}.`); }
      if (x !== val[k] || sai[k]) doi.push({ k, ten: KHOA[k].ten, cu: sai[k] ? tho[k] : val[k], moi: x });
    }
    if (!doi.length) loi('Chưa đổi mục nào.');
    truocKhiGhi(doi);
    const tam = `${tep}.${process.pid}.tmp`;
    try {
      fs.writeFileSync(tam, JSON.stringify({ ...tho, ...Object.fromEntries(doi.map(x => [x.k, x.moi])) }, null, 2) + '\n', { mode: 0o600 });
      for (let i = 0; ; i++) try { fs.renameSync(tam, tep); break; } catch (e) { if (i >= 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); } // Windows: tep dang bi doc
    } catch (e) { fs.rmSync(tam, { force: true }); throw e; }
    xem(true); return doi;
  }
  return {
    tep, mo, lay, luu,
    baoTri: () => lay('baoTri') ? lay('thongBaoBaoTri') || THONG_BAO : '',
    // Cho cauHinh() cua ban LIVE: chi cac muc co trong tep, dang chu nhu may-chu.env
    choEnv: () => Object.fromEntries(Object.keys(KHOA).filter(k => KHOA[k].bien && daGhi[k]).map(k => [KHOA[k].bien, typeof mo[k] === 'boolean' ? String(+mo[k]) : String(mo[k])])),
    congTep: () => daGhi.cong ? mo.cong : 0,
    trang() {
      xem(true);
      return { ver, tep, hong, muc: Object.entries(KHOA).map(([k, x]) => ({ k, ten: x.ten, kieu: x.kieu, min: x.min, max: x.max, giaTri: val[k], macDinh: macDinh[k], sai: sai[k], nong: !!x.nong, cho: !x.nong && val[k] !== mo[k], bien: x.bien && env[x.bien] ? x.bien : undefined })) };
    },
  };
}
module.exports = { taoMayChu, KHOA, THONG_BAO };
