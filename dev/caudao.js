// Chi ban DEV (dev.js THEM): ti le tra do duoc cua mot tro lech xa muc cong bo thi bao quan tri (muc Canh bao). Khong dung toi chip.
// Chu bat cong tac (mac dinh TAT) thi tro lech qua nguong NGUNG, chat hon nguong bao, tu ngung nhan cuoc: khong mo van moi, van dang do choi not va tra dung nhu khi quan tri tam dong tro.
// Ngung bang cach them tro vao danh sach dong cua server.js (dongTro), khong ghi vao cau hinh: ai co quyen dong mo tro cung khong mo duoc, chi Chu mo o muc "Tự ngừng trò" (dev/caudao-quantri.js).
// So do lay nguyen tu minhbach.js (van that cua nguoi that trong 28 ngay, tinh tu lan doi ti le gan nhat); o day chi so voi muc cong bo.
// Van o muc rieng cua nguoi choi (dev/kmtile.js), ca cuoc Casino Live, la nhom khac, moi (tro, muc) mot nhom, so voi dung muc cua no: gop chung thi hoac bao oan, hoac bi van thuong che mat.
// Khong can du so nguoi nhu trang cong khai: mot nguoi tim ra lo cung phai thay. Canh bao chi co ten tro, so do, so van.
// Nguong va so lieu mo phong: docs/thieu-gi-de-van-hanh.md muc 4.3 y 14.
const { uocLuong } = require('../minhbach.js'), { GAMES } = require('../server.js');
const Z = 5, Z_VE = 3; // bao khi lech qua 5 sai so chuan (kiem hon 40 tro, 8 lan moi ngay); da bao thi doi ve trong 3 moi het dot, khoi bao di bao lai quanh nguong
const LECH = .01, LECH_VE = .005; // lech duoi 1 diem phan tram thi khong bao du mau lon toi dau
// Tu ngung: 6 sai so chuan (phan phoi chuan: 1 tren 1 ti moi lan xet; ke ca moi (tro, muc rieng) mot phep, toi da khoang 1.200 phep x 2.920 lan do moi nam thi khoang 0,003 lan ngung oan moi nam), lech tu 2 diem, tu 5.000 van quy doi. Mo phong: docs/thieu-gi-de-van-hanh.md
const NGUNG = { z: 6, lech: .02, van: 5000 };
const VAN_IT = 2000; // so van quy doi theo muc cuoc (vai van cuoc lon khong tinh la nhieu van)
const NHIP = 3 * 36e5, DAU = 2 * 60000;
// Do lech chuan mot van (lan muc cuoc) o cua dao dong manh nhat cua tung tro, lam tron len; tinh tu bang tra hoac choi thu bang maychoi.js.
// Chi dung cho chieu tra thap: giai lon chua ra thi mau nhin em hon that va ti le do thap, tin sai so cua mau se bao nham. Du mau (NGHIENG) thi moi dung sai so cua mau.
// Tro khong co ten o day chi bao khi tra cao: nguoi choi tu quyet (giu bai, dung luc nao) thi thu ve thap hon muc cong bo la binh thuong; ban ca thi vi phi doi phao tinh vao chip dat
const DAO_DONG = { taixiu: 1, hainhip: 2, baucua: 1.2, xocdia: 3.7, poker: 4.2, thabi: 2.7, ruong: 3.5, thantai: 5, khongoc: 3, baicao: 1, vongquay: 2, loto: 4, duathu: 4.4, caothe: 4, roulette: 6, baccarat: 4.7, longho: 3.6, longhoni: 3.6, sicbo: 14.5, keno: 11,
  denlong: 3.5, trungthu: 3, vuontrai: 3.8, caoboi: 4.3, movang: 15, rongbien: 4, xuongkeo: 2.6 };
const NGHIENG = 60; // can (60 x do lech chuan)^2 van quy doi; mot tro lech 3 diem van can nhieu hon the nen khong cham them
const BO_LE = ['hainhip', 'baccarat', 'longho', 'longhoni']; // tra bo phan le (Math.floor), cac tro khac lam tron cong bang: moi van mat duoi 1 chip, cuoc 10 chip thi thay ngay trong ti le do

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
// Co phai ngung tro khong: 1 tra cao, -1 tra thap, 0 khong. Sai so lay so LON hon giua sai so cua mau va dao dong biet truoc cua tro, ca hai chieu va o moi co mau
function phaiNgung(s, { thap, cao, dao, le }) {
  const van = s.d > 0 ? s.d * s.d / s.dd : 0; if (van < NGUNG.van) return 0;
  const { tiLe, sai } = uocLuong(s), se = Math.max((sai ?? 0) / 1.96, dao ? dao / Math.sqrt(van) : 0), qua = lech => lech > Math.max(NGUNG.z * se, NGUNG.lech);
  return qua(tiLe - cao) ? 1 : thap !== null && qua(thap - (le ? s.n / s.d : 0) - tiLe) ? -1 : 0;
}

function gan({ store, them, bao, Err, admin, reason }, { nhip = NHIP, dau = DAU } = {}) {
  const { db, q, tx, audit } = store, pt = v => `${(v * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%`;
  db.exec('CREATE TABLE IF NOT EXISTS cau_dao(tro TEXT PRIMARY KEY, chieu INTEGER NOT NULL, luc INTEGER NOT NULL)'); // cac dot lech dang mo, giu qua lan mo may. tro: ma tro, hoac 'ma tro:muc...' cho nhom van o muc rieng (khoa cua doVan, minhbach.js)
  // co: ly do dang ngung, NULL la dang nhan cuoc. mo: lan Chu mo lai gan nhat, tu do chi xet cac van sau luc ay (khong thi van cu trong 28 ngay lam ngung lai ngay)
  db.exec('CREATE TABLE IF NOT EXISTS ngung_tro(tro TEXT PRIMARY KEY, co TEXT, luc INTEGER, mo INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS ngung_tro_bat(id INTEGER PRIMARY KEY CHECK(id = 1), bat INTEGER NOT NULL); INSERT OR IGNORE INTO ngung_tro_bat VALUES(1, 0)');
  const bat = () => !!q('SELECT bat FROM ngung_tro_bat').get().bat, ngungTro = () => q('SELECT tro FROM ngung_tro WHERE co IS NOT NULL').all().map(x => x.tro), tenTro = id => GAMES.find(g => g.id === id)?.name ?? (id === 'longhoni' ? 'Long Hổ Đại Chiến' : id);
  // Cau noi so do, dung chung cho canh bao va ly do ngung
  const cauDo = (s, k) => { const { tiLe, sai } = uocLuong(s); return `đo được ${pt(tiLe)}${sai === null ? '' : ` (sai số ${pt(sai)})`} qua ${s.n.toLocaleString('vi-VN')} ván, ${k.goi} ${k.thap === null ? 'cao nhất ' : k.thap === k.cao ? '' : `${pt(k.thap)} đến `}${pt(k.cao)}`; };
  // Goi trong giao dich cua soi()
  function xetNgung(x, ten, k, s, luc) {
    const cu = q('SELECT co, mo FROM ngung_tro WHERE tro = ?').get(x.id);
    if (cu?.co != null || luc <= (cu?.mo ?? 0)) return; // so do chup truoc luc mo lai thi bo
    const do_ = s.lai ?? s, chieu = phaiNgung(do_, k); if (!chieu) return;
    const nd = `đang trả ${chieu > 0 ? 'cao' : 'thấp'} hơn ${k.goi}: ${cauDo(do_, k)}`;
    q('INSERT INTO ngung_tro(tro, co, luc) VALUES(?, ?, ?) ON CONFLICT(tro) DO UPDATE SET co = excluded.co, luc = excluded.luc').run(x.id, nd, Date.now());
    audit('(máy chủ)', 'Tự ngừng nhận cược một trò', `${ten} ${nd}`);
    bao(`lech_so_tra:${x.id}`, true, `Đã tự ngừng nhận cược ở ${ten} vì ${nd}. Ván đang dở vẫn chơi nốt được. Chỉ Chủ mở lại được, ở mục Tự ngừng trò.`); // ma bat dau bang lech_so: ngung lan nua trong ngay thi hien lai la chua xem (phongthu.js)
  }
  let dong = false;
  async function soi() {
    const kq = await them.find(x => x.soDo).soDo(); if (dong) return;
    tx(() => {
      const tuNgung = bat();
      // Het van o mot muc rieng (qua 28 ngay, doi ti le) thi khong con gi de xet: bo dot cua nhom do
      const con = new Set(Object.values(kq.tho).flatMap(s => (s.rieng ?? []).map(r => r.khoa)));
      for (const { tro } of q("SELECT tro FROM cau_dao WHERE instr(tro, ':') > 0").all()) if (!con.has(tro)) q('DELETE FROM cau_dao WHERE tro = ?').run(tro);
      const nhom = kq.tro.flatMap(x => [{ x, khoa: x.id, ten: x.ten, k: khoang(x), goi: 'mức công bố', s: kq.tho[x.id] },
        ...(kq.tho[x.id].rieng ?? []).map(s => ({ x, khoa: s.khoa, ten: `${x.ten} (các ván ở mức riêng ${s.ten})`, k: khoang({ ...x, muc: s.muc, phao: s.phao }), goi: 'mức riêng', s }))]);
      for (const { x, khoa, ten, k: k0, goi, s } of nhom) {
        if (!k0) continue; const k = { ...k0, goi };
        if (tuNgung) xetNgung(x, ten, k, s, kq.luc);
        let cu = q('SELECT chieu, luc FROM cau_dao WHERE tro = ?').get(khoa);
        if (cu && s.doi > cu.luc) { q('DELETE FROM cau_dao WHERE tro = ?').run(khoa); cu = null; } // vua doi ti le: do lai tu dau, dot cu khong con nghia
        const moi = xet(s, k, cu?.chieu); if (moi === null || moi === (cu?.chieu ?? 0)) continue;
        const so = cauDo(s, k);
        if (!moi) { q('DELETE FROM cau_dao WHERE tro = ?').run(khoa); bao(`tra_ve:${khoa}`, false, `Tỉ lệ trả của ${ten} đã về gần ${goi}: ${so}.`); continue; }
        q('INSERT INTO cau_dao VALUES(?, ?, ?) ON CONFLICT(tro) DO UPDATE SET chieu = excluded.chieu, luc = excluded.luc').run(khoa, moi, Date.now());
        bao(`tra_lech:${khoa}`, true, `${ten} đang trả ${moi > 0 ? 'cao' : 'thấp'} hơn ${goi}: ${so}. ${ngungTro().includes(x.id) ? 'Trò đã ngừng nhận cược' : 'Trò vẫn chạy bình thường'}, hãy kiểm tra luật và bảng trả.`);
      }
    });
  }
  const chay = () => soi().catch(e => { if (!dong && e.status !== 503) console.error(e); }); // 503: minhbach.js da tu ghi loi, nhip sau do lai
  const mot = setTimeout(chay, dau), hen = setInterval(chay, nhip); mot.unref(); hen.unref();
  const xem = () => ({ bat: bat(), nguong: NGUNG, ngung: q('SELECT tro, co, luc FROM ngung_tro WHERE co IS NOT NULL ORDER BY luc').all().map(x => ({ tro: x.tro, ten: tenTro(x.tro), nd: x.co, luc: x.luc })) });
  const routes = admin ? { // chi Chu: CHI_CHU o dev/phanquyen-dev.js
    'GET /api/admin/caudao': admin(xem),
    // Tat cong tac khong mo cac tro dang ngung: moi tro phai mo rieng, co ly do
    'POST /api/admin/caudao/bat': admin(c => {
      const r = reason(c), moi = c.body.bat; if (typeof moi !== 'boolean') throw new Err(400, 'Dữ liệu không hợp lệ.');
      if (moi === bat()) return xem();
      q('UPDATE ngung_tro_bat SET bat = ?').run(+moi); audit(c.admin.name, moi ? 'Bật tự ngừng trò trả lệch' : 'Tắt tự ngừng trò trả lệch', `Lý do: ${r}`);
      if (moi) setImmediate(chay); // xet ngay, khong doi nhip sau
      return xem();
    }),
    'POST /api/admin/caudao/mo': admin(c => {
      const r = reason(c), { tro } = c.body, cu = typeof tro === 'string' && q('SELECT co FROM ngung_tro WHERE tro = ? AND co IS NOT NULL').get(tro);
      if (!cu) throw new Err(400, 'Trò này không bị tự ngừng.');
      q('UPDATE ngung_tro SET co = NULL, luc = NULL, mo = ? WHERE tro = ?').run(Date.now(), tro);
      audit(c.admin.name, 'Mở lại nhận cược một trò', `${tenTro(tro)} (${cu.co}). Lý do: ${r}`);
      return xem();
    }),
  } : {};
  return { routes, ngungTro, file: p => p === '/dev/caudao-quantri.js' ? 'dev/caudao-quantri.js' : null, html: (f, d) => f === 'admin.html' ? d.replace('</body>', '<script src="/dev/caudao-quantri.js"></script></body>') : d, soi, dong: () => { dong = true; clearTimeout(mot); clearInterval(hen); } };
}
module.exports = { gan, khoang, xet, phaiNgung, NGUNG };
