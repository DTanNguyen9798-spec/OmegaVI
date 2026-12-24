// Dong goi may chu LIVE: chi chep tep co ten trong tep-live.js va hinh da dung. Khong co dev.js, dev/, docs/, test/, gioi thieu, dau tu.
//   node dong-goi.js [thu-muc-moi]    mac dinh dist/live. Chep nguyen thu muc do len may chu roi chay: node server.js
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { TRANG, G, MAYCHU } = require('./tep-live.js');
const ROOT = __dirname, KIEM = 'kiem-tra.txt';
const CAM = /(^|\/)(dev|test|docs|data)(\/|$)|(^|\/)dev\.js$|dautu|gioithieu|baocao-dev|phat-|khuyenmai|vanhanh|hotro|cuahang|naprut|nganhang|banvip|daily|dangky|\.db|khoa-bi-mat|\.env/; // nho khai nham vao danh sach thi dung lai

function hinh() {
  const goc = path.join(ROOT, 'assets/generated');
  return fs.readdirSync(goc).filter(d => /^[a-z0-9]+$/.test(d) && fs.existsSync(path.join(goc, d, 'lop'))).flatMap(d => fs.readdirSync(path.join(goc, d, 'lop')).filter(f => /^[a-z0-9_]+\.webp$/.test(f)).map(f => `assets/generated/${d}/lop/${f}`));
}
function dongGoi(ra) {
  ra = path.resolve(ra);
  const ma = [...TRANG, ...G.map(f => 'g/' + f), ...MAYCHU], sai = ma.filter(f => CAM.test(f));
  if (sai.length) throw new Error(`Tệp không được nằm trong gói LIVE: ${sai.join(', ')}. Sửa tep-live.js.`);
  if (fs.existsSync(ra) && fs.readdirSync(ra).length) { // chi ghi de len goi cu, va khong bao gio xoa thu muc dang co du lieu
    if (!fs.existsSync(path.join(ra, KIEM)) || fs.existsSync(path.join(ra, 'data'))) throw new Error(`Thư mục ${ra} đang có thứ khác. Chọn thư mục mới.`);
    fs.rmSync(ra, { recursive: true });
  }
  const ds = [...ma, ...hinh()], dong = [];
  for (const f of ds) {
    const b = fs.readFileSync(path.join(ROOT, f)), den = path.join(ra, f);
    fs.mkdirSync(path.dirname(den), { recursive: true }); fs.writeFileSync(den, b);
    dong.push(`${crypto.createHash('sha256').update(b).digest('hex')}  ${f}`);
  }
  fs.writeFileSync(path.join(ra, KIEM), dong.join('\n') + '\n'); // tren may chu: sha256sum -c kiem-tra.txt
  return { ra, ds };
}
module.exports = { dongGoi };
if (require.main === module) try { const { ra, ds } = dongGoi(process.argv[2] || path.join(ROOT, 'dist/live')); console.log(`Đã đóng gói ${ds.length} tệp vào ${ra}\nKiểm trên máy chủ: sha256sum -c ${KIEM}`); } catch (e) { console.error(e.message); process.exit(1); }
