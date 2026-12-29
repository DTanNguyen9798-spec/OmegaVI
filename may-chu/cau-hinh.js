// Tep may-chu.json: hop dong chung giua may chu va cong cu dieu khien. Moi khoa deu tuy chon; khoa la thi giu nguyen, khong xoa.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { KHOA } = require('../cauhinh-may.js'); // cung mot bang luat voi may chu
const NONG = Object.keys(KHOA).filter(k => KHOA[k].nong); // may chu tu doc lai khi tep doi; khoa khac can khoi dong lai
const loi = s => { throw new Error(s); };

// null trong phan sua: bo khoa do, may chu ve mac dinh
function kiemSua(sua, cheDo) {
  if (!sua || typeof sua !== 'object' || Array.isArray(sua)) loi('Cấu hình gửi lên không đúng dạng.');
  const ra = {};
  for (const [k, v] of Object.entries(sua)) {
    if (!Object.hasOwn(KHOA, k)) loi(`Không có mục cấu hình ${k.slice(0, 40)}.`);
    try { ra[k] = v === null ? null : KHOA[k].kiem(v); } catch (e) { loi(`${KHOA[k].ten}: ${e.message}.`); }
  }
  if (cheDo === 'dev' && ra.host && !['127.0.0.1', '::1', 'localhost'].includes(ra.host)) loi('Bản DEV chỉ được nghe trên máy này: địa chỉ nghe phải là 127.0.0.1.');
  return ra;
}
function doc(tep) {
  let s; try { s = fs.readFileSync(tep, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return {}; throw e; }
  let o; try { o = JSON.parse(s.replace(/^\ufeff/, '')); } catch { loi(`Tệp ${tep} hỏng, không phải JSON. Sửa hoặc đổi tên tệp này rồi thử lại.`); }
  return o && typeof o === 'object' && !Array.isArray(o) ? o : loi(`Tệp ${tep} không đúng dạng.`);
}
// Ghi ra tep tam roi doi ten: may chu khong bao gio doc phai nua tep
function ghiTep(tep, nd) {
  fs.mkdirSync(path.dirname(tep), { recursive: true, mode: 0o700 });
  const tam = `${tep}.${crypto.randomBytes(4).toString('hex')}.tam`;
  try {
    const h = fs.openSync(tam, 'wx', 0o600); try { fs.writeFileSync(h, nd); fs.fsyncSync(h); } finally { fs.closeSync(h); }
    for (let i = 0; ; i++) try { fs.renameSync(tam, tep); break; } catch (e) { // Windows: ai do dang doc tep thi doi ten bi tu choi, cho mot chut
      if (i >= 20 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  } finally { fs.rmSync(tam, { force: true }); }
}
const ghiJson = (tep, o) => ghiTep(tep, JSON.stringify(o, null, 2) + '\n');
// Tra ve cac khoa thuc su doi
function sua(tep, phan, cheDo) {
  const moi = kiemSua(phan, cheDo), cu = doc(tep), doi = Object.keys(moi).filter(k => moi[k] === null ? k in cu : cu[k] !== moi[k]);
  if (doi.length) { const o = { ...cu, ...moi }; for (const k in moi) if (moi[k] === null) delete o[k]; ghiJson(tep, o); }
  return doi;
}
module.exports = { doc, sua, kiemSua, ghiTep, ghiJson, NONG, KHOA };
