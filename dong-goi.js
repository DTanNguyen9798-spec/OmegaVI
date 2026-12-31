// Dong goi may chu LIVE: chi chep tep co ten trong tep-live.js va hinh da dung. Khong co dev.js, dev/, docs/, test/, gioi thieu, dau tu.
//   node dong-goi.js [thu-muc-moi]    mac dinh dist/live. Chep nguyen thu muc do len may chu roi chay: node server.js
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), vm = require('node:vm');
const { TRANG, G, MAYCHU } = require('./tep-live.js');
const ROOT = __dirname, KIEM = 'kiem-tra.txt';
const CAM = /(^|\/)(dev|test|docs|data)(\/|$)|(^|\/)dev\.js$|dautu|gioithieu|baocao-(dev|them|kytinh)|(^|\/)(qt-|khoiphuc|dong-goi)|minhbach|datk|phat-|khuyenmai|khuyennap|xacminhkm|guima|giuchu|doicua|dkcuoc|vanhanh|hotro|cuahang|naprut|nganhang|banvip|daily|dangky|marketing|vanban-qt|qt-vanban|lehoi|vungtuoi|maychu-qt|may-chu|mophong|\.db|khoa-bi-mat|\.env/; // nho khai nham vao danh sach thi dung lai
const TRO_DEV = /khongchien|thietgiap|cadev/; // hai tro ban may bay, xe tang va hinh ca moi (cadev) chi co o DEV: khong chep hinh

function hinh() {
  const goc = path.join(ROOT, 'assets/generated');
  return fs.readdirSync(goc).filter(d => /^[a-z0-9]+$/.test(d) && fs.existsSync(path.join(goc, d, 'lop'))).flatMap(d => fs.readdirSync(path.join(goc, d, 'lop')).filter(f => /^[a-z0-9_]+\.webp$/.test(f) && !TRO_DEV.test(`${d}/${f}`)).map(f => `assets/generated/${d}/lop/${f}`));
}
// Tu dien g/ngu<ma>.js dung chung voi trang DEV. Trong goi LIVE bo cau chi trang DEV co: khoa cua vanhanh-dich.js ma g/en.js khong co.
// Cau nao trang LIVE can thi phai nam trong g/en.js (test/tep-live.test.js canh). g/en.js theo dinh nghia khong co cau nao phai bo
function cauDev() {
  const khoa = (f, n) => { const m = fs.readFileSync(path.join(ROOT, f), 'utf8').match(new RegExp(`const ${n} = \`([^\`]*)\``)); if (!m) throw new Error(`Không đọc được ${n} trong ${f}`); return m[1].trim().split(/\r?\n/).map(l => l.slice(0, l.indexOf('|'))); };
  const en = new Set(khoa('g/en.js', 'EN_TU')); return new Set(khoa('vanhanh-dich.js', 'VH_TU').filter(k => !en.has(k)));
}
// Dieu khoan, Rieng tu: bo phan chi trang DEV co (class="dev" trong html, dong "^" va phan "@dev" trong g/vb<ma>.js). Con sot hay doi hinh dang thi dung lai, khong chep
function boPhanDev(f, s) {
  const vb = /^g\/vb\w+\.js$/.test(f); if (!vb && f !== 'dieukhoan.html' && f !== 'riengtu.html') return s;
  const m = vb ? s.replace(/^\^.*\n/gm, '').replace(/\n@dev\n[^]*?(?<!\\)`/g, '`') : s.replace(/<(section|p|li) class="dev">[^]*?<\/\1>\n?/g, '');
  if (m === s || /\bDEV\b|@dev|_dev\b|class="dev"/.test(m)) throw new Error(`Không bỏ hết được phần riêng của bản DEV trong ${f}.`);
  return m;
}
// Ma ep bai, sap ket qua (chi DEV) trong choi.js, quantri.js: /*{DEV*/ ma DEV /*LIVE: ma thay the}*/. Goi LIVE bo han, khong chi tat (docs/yeu-cau-may-choi.md, phan B). Con sot thi dung lai
// Tep trinh duyet (admin-qt.js, g/tile.js...) khong thuoc MAYCHU cung dung /*{DEV*/ ... /*LIVE:...}*/ de bo phan rieng cua ban DEV. Con sot thi dung lai
function boDev(f, s) {
  const m = s.replace(/\/\*\{DEV\*\/[^]*?\/\*LIVE:([^]*?)\}\*\//g, (_, thay) => thay);
  if (/\/\*\{DEV\*\/|\/\*LIVE:/.test(m)) throw new Error(`Không bỏ hết được mã DEV trong ${f}.`);
  return m;
}
function boEpBai(f, s) {
  if (!s.includes('/*{DEV*/')) { if (f === 'choi.js') throw new Error('choi.js mất dấu /*{DEV*/ nên không bỏ được mã ép bài.'); return s; }
  const m = s.replace(/\/\*\{DEV\*\/[^]*?\/\*LIVE:([^]*?)\}\*\//g, (_, thay) => thay).replace(/\bbai \? \[\.\.\.bai\] : |\bbai \?\? /g, '');
  if (/\{DEV\*|\/\*LIVE:|\bcuDev\b|\bepSo\b|\bepTu\b|\bxong_\b|\bdevBu\b|\bcanThiep\b|epbai|\bsap\(|\.sap\b|\bme\.dev\b|\btay\?\./.test(m)) throw new Error(`Không bỏ hết được mã ép bài trong ${f}.`);
  try { new vm.Script(`(function (require, module, exports) {${m.replace(/^#!.*/, '')}\n})`, { filename: f }); } catch (e) { throw new Error(`Bỏ mã ép bài làm hỏng ${f}: ${e.message}`); }
  return m;
}
// Gop JS va CSS cua index.html: tra ve noi dung moi cua bon tep, cac tep khac chep nguyen (ban du phong ?roi=1 va trang quan tri van goi tung tep).
// Script noi nguyen van trong cung mot pham vi. Khac voi nap rieng: ham duoc nang len dau ca khoi va const co ten tu dau. Cho nao khac nghia vi the thi dung lai o day
function gop(doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8')) {
  const loi = s => { throw new Error(`Không gộp được: ${s}`); };
  let html = doc('index.html'); const css = [], js = [], [dau, than] = [html.slice(0, html.indexOf('<body')), html.slice(html.indexOf('<body'))];
  const dauMoi = dau.replace(/<link rel="stylesheet" href="([^"]+)">\n?/g, (_, f) => css.push(f) > 1 ? '' : '<link rel="stylesheet" href="g/gopma.css"><link rel="preload" href="g/gopma.js" as="script">');
  const hang = than.match(/(?:<script src="[^"]+"><\/script>\s*)+(?=<\/body>)/)?.[0] || loi('không thấy hàng script cuối index.html');
  for (const [, f] of hang.matchAll(/src="([^"]+)"/g)) js.push(f);
  html = dauMoi + than.replace(hang, () => '<script src="g/gop.js"></script>\n');
  if (/stylesheet/.test(html.replace('<link rel="stylesheet" href="g/gopma.css">', '')) || (than.match(/<script/g) || []).length !== js.length) loi('index.html có thẻ script hay CSS lạ (thuộc tính data-*, async...)');

  // Dong chi co chu thich thi de trong (giu so dong cho vet loi). Thu thay bang '//${': neu dong do nam trong chuoi `...` thi ma se gay, tep ay giu nguyen
  const CT = /^[ \t]*\/\/.*$/gm, boChuThich = s => { try { new vm.Script(s.replace(CT, () => '//${')); } catch { return s; } return s.replace(CT, ''); };
  let ma = '', dong = 1; const vi = [], ham = new Map();
  for (const f of js) {
    const s = doc(f); if (/^\s*['"]use strict['"]/m.test(s.split('\n', 5).join('\n'))) loi(`${f} dùng 'use strict'`);
    try { new vm.Script(s, { filename: f }); } catch (e) { loi(`${f}: ${e.message}`); }
    for (const [, k] of s.matchAll(/^(?:async )?function\*? *([\w$]+)/gm)) { if (ham.has(k) && ham.get(k) !== f) loi(`hàm ${k} khai ở cả ${ham.get(k)} và ${f}`); ham.set(k, f); }
    vi.push([dong, f]); const t = boChuThich(s) + '\n;\n'; ma += t; dong += t.split('\n').length - 1;
  }
  ma += 'GOP.xong = true;\n';
  try { new vm.Script(ma, { filename: 'g/gopma.js' }); } catch (e) { loi(`trùng tên giữa các tệp: ${e.message}`); }

  // CSS: duong dan url() tinh theo g/, @import dau tep thi chen thang vao, ngoac phai du de tep hong khong nuot tep sau
  const kieu = f => {
    const s = doc(f), trong = s.replace(/\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, ''); let sau = 0;
    for (const c of trong) if (c === '{') sau++; else if (c === '}' && --sau < 0) break;
    if (sau || /\/\*|["']|@charset/.test(trong)) loi(`${f} thiếu ngoặc, nháy hoặc có @charset`);
    const t = s.replace(/(url\(\s*["']?)([^"')]+)/g, (ca, mo, u) => /^(?:[a-z]+:|#|%23|\/)/i.test(u) ? ca : mo + path.posix.relative('g', path.posix.join(path.posix.dirname(f), u)))
      .replace(/^@import\s+["']([^"']+)["']\s*;/gm, (_, u) => kieu(path.posix.join(path.posix.dirname(f), u)));
    if (/@import/.test(t.replace(/\/\*[^]*?\*\//g, ''))) loi(`${f} có @import lạ`);
    return t.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\/\*[^]*?\*\//g, (_, chuoi) => chuoi || '').trim() + '\n';
  };
  const nap = doc('g/gop.js'), moi = nap.replace('JS = [], CSS = [];', () => `JS = ${JSON.stringify(vi)}, CSS = ${JSON.stringify(css)};`); if (moi === nap) loi('g/gop.js đổi dòng khai JS, CSS');
  return { 'index.html': html, 'g/gop.js': moi, 'g/gopma.js': ma, 'g/gopma.css': css.map(kieu).join('') };
}
function dongGoi(ra) {
  ra = path.resolve(ra);
  const ma = [...TRANG, ...G.map(f => 'g/' + f), ...MAYCHU], sai = ma.filter(f => CAM.test(f));
  if (sai.length) throw new Error(`Tệp không được nằm trong gói LIVE: ${sai.join(', ')}. Sửa tep-live.js.`);
  if (fs.existsSync(ra) && fs.readdirSync(ra).length) { // chi ghi de len goi cu, va khong bao gio xoa thu muc dang co du lieu
    if (!fs.existsSync(path.join(ra, KIEM)) || fs.existsSync(path.join(ra, 'data'))) throw new Error(`Thư mục ${ra} đang có thứ khác. Chọn thư mục mới.`);
    fs.rmSync(ra, { recursive: true });
  }
  const ds = [...ma, ...hinh()], dong = [], bo = cauDev(), moi = gop();
  for (const f of ds) {
    let b = moi[f] ? Buffer.from(moi[f]) : fs.readFileSync(path.join(ROOT, f)); const den = path.join(ra, f);
    if (/^g\/ngu\w+\.js$/.test(f)) b = Buffer.from(b.toString('utf8').split('\n').filter(l => !l.includes('|') || !bo.has(l.slice(0, l.indexOf('|')))).join('\n'));
    if (!moi[f] && /\.(js|html)$/.test(f)) { const s = b.toString('utf8'), m = boPhanDev(f, s); if (m !== s) b = Buffer.from(m); }
    if (MAYCHU.includes(f) && f.endsWith('.js')) { const s = b.toString('utf8'), m = boEpBai(f, s); if (m !== s) b = Buffer.from(m); }
    else if (/\.(js|html)$/.test(f) && b.toString('utf8').includes('/*{DEV*/')) { const s = b.toString('utf8'), m = boDev(f, s); if (m !== s) b = Buffer.from(m); }
    fs.mkdirSync(path.dirname(den), { recursive: true }); fs.writeFileSync(den, b);
    dong.push(`${crypto.createHash('sha256').update(b).digest('hex')}  ${f}`);
  }
  fs.writeFileSync(path.join(ra, KIEM), dong.join('\n') + '\n'); // tren may chu: sha256sum -c kiem-tra.txt
  return { ra, ds };
}
module.exports = { dongGoi, gop, boDev, CAM };
if (require.main === module) try { const { ra, ds } = dongGoi(process.argv[2] || path.join(ROOT, 'dist/live')); console.log(`Đã đóng gói ${ds.length} tệp vào ${ra}\nKiểm trên máy chủ: sha256sum -c ${KIEM}`); } catch (e) { console.error(e.message); process.exit(1); }
