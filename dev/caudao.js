// Chi ban DEV (dev.js THEM): ti le tra do duoc cua mot tro lech xa muc cong bo thi bao quan tri (muc Canh bao). CHI BAO: khong dung tro, khong dung toi chip.
// So do lay nguyen tu minhbach.js (van that cua nguoi that trong 28 ngay, tinh tu lan doi ti le gan nhat); o day chi so voi muc cong bo.
// Khong can du so nguoi nhu trang cong khai: mot nguoi tim ra lo cung phai thay. Canh bao chi co ten tro, so do, so van.
// Nguong va so lieu mo phong: docs/thieu-gi-de-van-hanh.md muc 4.3 y 14.
const { uocLuong } = require('../minhbach.js');
const Z = 5, Z_VE = 3; // bao khi lech qua 5 sai so chuan (kiem hon 40 tro, 8 lan moi ngay); da bao thi doi ve trong 3 moi het dot, khoi bao di bao lai quanh nguong
const LECH = .01, LECH_VE = .005; // lech duoi 1 diem phan tram thi khong bao du mau lon toi dau
const VAN_IT = 2000; // so van quy doi theo muc cuoc (vai van cuoc lon khong tinh la nhieu van)
const NHIP = 3 * 36e5, DAU = 2 * 60000;
// Do lech chuan mot van (lan muc cuoc) o cua dao dong manh nhat cua tung tro, lam tron len; tinh tu bang tra hoac choi thu bang maychoi.js.
// Chi dung cho chieu tra thap: giai lon chua ra thi mau nhin em hon that va ti le do thap, tin sai so cua mau se bao nham. Du mau (NGHIENG) thi moi dung sai so cua mau.
// Tro khong co ten o day chi bao khi tra cao: nguoi choi tu quyet (giu bai, dung luc nao) thi thu ve thap hon muc cong bo la binh thuong; ban ca thi vi phi doi phao tinh vao chip dat
const DAO_DONG = { taixiu: 1, hainhip: 2, baucua: 1.2, xocdia: 3.7, poker: 4.2, thabi: 2.7, ruong: 3.5, thantai: 5, khongoc: 3, baicao: 1, vongquay: 2, loto: 4, duathu: 4.4, caothe: 4, roulette: 6, baccarat: 4.7, longho: 3.6, sicbo: 14.5, keno: 11,
  denlong: 3.5, trungthu: 3, vuontrai: 3.8, caoboi: 4.3, movang: 15, rongbien: 4, xuongkeo: 2.6 };
const NGHIENG = 60; // can (60 x do lech chuan)^2 van quy doi; mot tro lech 3 diem van can nhieu hon the nen khong cham them
const BO_LE = ['hainhip', 'baccarat', 'longho']; // tra bo phan le (Math.floor), cac tro khac lam tron cong bang: moi van mat duoi 1 chip, cuoc 10 chip thi thay ngay trong ti le do

// Khoang ti le tra dung luat cua tro x (mot dong trong ket qua cua minhbach.js); null: tro khong co muc cong bo
function khoang(x) {
  if (!x.muc) return null;
  // Hu chi cong vao dau cao: giai hiem chua ra thi ti le do thap hon la binh thuong
  return { thap: DAO_DONG[x.id] ? x.muc[0] / 100 : null, dao: DAO_DONG[x.id], le: BO_LE.includes(x.id), cao: (Math.max(x.muc[1], x.phao?.muc[1] ?? 0) + (x.hu?.them ?? 0)) / 100 };
}
// s: tong gop cua minhbach.js. dang: chieu dang bao (1 cao, -1 thap, 0 khong). Tra ve chieu moi, null khi chua du van
function xet(s, { thap, cao, dao, le }, dang = 0) {
  const van = s.d > 0 ? s.d * s.d / s.dd : 0; if (van < VAN_IT) return null;
  const { tiLe, sai } = uocLuong(s), se = (sai ?? 0) / 1.96; // sai null: van nao cung tra y nhau (vd khong bao gio tra), ti le do la chac chan
  const qua = (lech, chieu, se) => lech > (dang === chieu ? Math.max(Z_VE * se, LECH_VE) : Math.max(Z * se, LECH));
  if (qua(tiLe - cao, 1, se)) return 1;
  return thap !== null && qua(thap - (le ? s.n / s.d : 0) - tiLe, -1, van < (NGHIENG * dao) ** 2 ? Math.max(se, dao / Math.sqrt(van)) : se) ? -1 : 0;
}

function gan({ store, them, bao }, { nhip = NHIP, dau = DAU } = {}) {
  const { db, q, tx } = store, pt = v => `${(v * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%`;
  db.exec('CREATE TABLE IF NOT EXISTS cau_dao(tro TEXT PRIMARY KEY, chieu INTEGER NOT NULL, luc INTEGER NOT NULL)'); // cac dot lech dang mo, giu qua lan mo may
  let dong = false;
  async function soi() {
    const kq = await them.find(x => x.soDo).soDo(); if (dong) return;
    tx(() => {
      for (const x of kq.tro) {
        const k = khoang(x), s = kq.tho[x.id]; if (!k) continue;
        let cu = q('SELECT chieu, luc FROM cau_dao WHERE tro = ?').get(x.id);
        if (cu && s.doi > cu.luc) { q('DELETE FROM cau_dao WHERE tro = ?').run(x.id); cu = null; } // vua doi ti le: do lai tu dau, dot cu khong con nghia
        const moi = xet(s, k, cu?.chieu); if (moi === null || moi === (cu?.chieu ?? 0)) continue;
        const { tiLe, sai } = uocLuong(s), so = `đo được ${pt(tiLe)}${sai === null ? '' : ` (sai số ${pt(sai)})`} qua ${s.n.toLocaleString('vi-VN')} ván, mức công bố ${k.thap === null ? 'cao nhất ' : k.thap === k.cao ? '' : `${pt(k.thap)} đến `}${pt(k.cao)}`;
        if (!moi) { q('DELETE FROM cau_dao WHERE tro = ?').run(x.id); bao(`tra_ve:${x.id}`, false, `Tỉ lệ trả của ${x.ten} đã về gần mức công bố: ${so}.`); continue; }
        q('INSERT INTO cau_dao VALUES(?, ?, ?) ON CONFLICT(tro) DO UPDATE SET chieu = excluded.chieu, luc = excluded.luc').run(x.id, moi, Date.now());
        bao(`tra_lech:${x.id}`, true, `${x.ten} đang trả ${moi > 0 ? 'cao' : 'thấp'} hơn mức công bố: ${so}. Trò vẫn chạy bình thường, hãy kiểm tra luật và bảng trả.`);
      }
    });
  }
  const chay = () => soi().catch(e => { if (!dong && e.status !== 503) console.error(e); }); // 503: minhbach.js da tu ghi loi, nhip sau do lai
  const mot = setTimeout(chay, dau), hen = setInterval(chay, nhip); mot.unref(); hen.unref();
  return { routes: {}, file: () => null, html: (f, d) => d, soi, dong: () => { dong = true; clearTimeout(mot); clearInterval(hen); } };
}
module.exports = { gan, khoang, xet };
