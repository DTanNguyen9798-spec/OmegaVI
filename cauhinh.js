// MOT cho cau hinh dia chi may chu va moi truong cua ban LIVE. Uu tien: bien moi truong, roi tep may-chu.env canh tep nay, roi mac dinh (chi may nay, cong 8123).
// Trinh duyet khong can biet dia chi: moi trang goi /api/... cung noi da mo trang. Ban DEV (dev.js) khong doc tep nay va tu choi HOST ngoai, HTTPS, TEN_MIEN.
const fs = require('node:fs'), path = require('node:path'), { kiemUrl } = require('./canhbao.js');
const MUC = ['HOST', 'PORT', 'TEN_MIEN', 'HTTPS', 'PROXY', 'OMEGAVI_DATA', 'TZ', 'SAO_LUU_GIO', 'SAO_LUU_GIU', 'SAO_LUU_THU_HAI', 'CANH_BAO_URL', 'MAY_CHU_GIU_CHIP', 'CAPTCHA_DANG_KY'];
function docTep(tep) {
  let s; try { s = fs.readFileSync(tep, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return {}; throw e; }
  const o = {};
  s.replace(/^\ufeff/, '').split(/\r?\n/).forEach((l, i) => {
    if (!(l = l.trim()) || l[0] === '#') return;
    const m = /^([A-Z_]+)\s*=\s*(.*)$/.exec(l), loi = t => { throw new Error(`${path.basename(tep)}, dòng ${i + 1}: ${t}`); };
    if (!m) loi('cần dạng TÊN=giá trị'); if (!MUC.includes(m[1])) loi(`không có mục ${m[1]}. Có: ${MUC.join(', ')}`);
    o[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2').trim();
  });
  return o;
}
function cauHinh(env = process.env, tep = path.join(__dirname, 'may-chu.env'), json = {}) { // json: cac muc lay tu may-chu.json trong thu muc du lieu (cauhinh-may.js), thang may-chu.env
  const t = docTep(tep), l = k => env[k] || json[k] || t[k] || '', port = Number(l('PORT') || 8123);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT phải là số từ 0 đến 65535.');
  const so = (k, macDinh, min) => { const n = Number(l(k) || macDinh); if (!Number.isInteger(n) || n < min || n > 8760) throw new Error(`${k} phải là số nguyên từ ${min} đến 8760.`); return n; };
  // Ban LIVE de may chu giu chip (docs/live-may-chu-giu-chip.md). Dang thu, mac dinh tat. Doi gia tri thi lan mo may ke tiep tu chuyen du lieu (chuyenvi.js)
  const batTat = (k, macDinh) => { const v = l(k) || macDinh; if (v !== '0' && v !== '1') throw new Error(`${k} chỉ nhận 1 (bật) hoặc 0 (tắt), đang ghi: ${v}`); return v === '1'; };
  // SAO_LUU_THU_HAI: noi chep them ban sao luu, tat san. Phai ghi duong dan day du; thu muc co that hay khong thi saoluu.js kiem luc chep
  const thuHai = l('SAO_LUU_THU_HAI'); if (thuHai && !path.isAbsolute(thuHai)) throw new Error(`SAO_LUU_THU_HAI phải là đường dẫn đầy đủ, đang ghi: ${thuHai}`);
  // CAPTCHA_DANG_KY: mac dinh bat, vi chi hoi khi mot mang hay ca may chu co nhieu tai khoan moi (captcha.js)
  return { giuChip: batTat('MAY_CHU_GIU_CHIP', '0'), captcha: batTat('CAPTCHA_DANG_KY', '1'), saoLuuGio: so('SAO_LUU_GIO', 0, 0), saoLuuGiu: so('SAO_LUU_GIU', 14, 1), saoLuuThuHai: thuHai && path.resolve(thuHai), canhBaoUrl: kiemUrl(l('CANH_BAO_URL')), dir: l('OMEGAVI_DATA') ? path.resolve(l('OMEGAVI_DATA')) : path.join(__dirname, 'data'), host: l('HOST') || '127.0.0.1', port, https: l('HTTPS') === '1', proxy: l('PROXY') === '1', hosts: l('TEN_MIEN').split(',').map(x => x.trim()).filter(Boolean), tz: l('TZ') };
}
module.exports = { cauHinh, MUC };
