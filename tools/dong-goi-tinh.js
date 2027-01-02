// Dong goi ban DEV tinh: chay duoc tren may chu tep tinh bat ky, khong can dev.js. Chi dong vao mot thu muc, khong dang di dau.
//   node tools/dong-goi-tinh.js [thu-muc]     mac dinh dist/tinh-dev
// Chip tinh bang dung choi.js (dev/may-gia.js). Anh nhung vao goi-anh*.js vi noi dang chi nhan it tep.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..'), KIEM = 'goi-dev.txt', MANH = 8e6; // MANH: so chu toi da moi tep anh
const doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const the = f => `<script src="${f}"></script>`;
const sua = (s, cu, moi) => { if (!s.includes(cu)) throw new Error(`Không thấy chỗ cần sửa: ${cu}`); return s.replace(cu, () => moi); };

// Ma ma maychoi.js nap vao hop luat (tru cach choi cua may): bat tu chinh nap() de khong lech khi doi danh sach tep
function hopLuat() {
  const ra = [], chay = vm.runInContext;
  vm.runInContext = (ma, ctx, o) => { if (o?.filename !== 'cachchoi') ra.push(ma); return chay(ma, ctx, o); };
  try { require(path.join(ROOT, 'maychoi.js')).nap(); } finally { vm.runInContext = chay; }
  return [...ra, doc('dev/kichban.js'), doc('dev/thu.js')];
}
const luatGoi = () => `window.LUAT_GOI = { hop: ${JSON.stringify(hopLuat())}, cjs: {${['choi.js', 'soi.js'].map(f => `\n'${f}': function (module, exports, require, setImmediate) {\n${doc(f)}\n}`)} } };\n`;

function css(f) {
  return doc(f)
    .replace(/@import (?:url\()?["']([\w./-]+)["']\)?;/g, (_, x) => doc(path.posix.join(path.posix.dirname(f), x)))
    .replace(/url\((["']?)(?:\.\.\/)?(assets\/[^)"']+)\1\)/g, (_, q, a) => `url(data:image/webp;base64,${fs.readFileSync(path.join(ROOT, a)).toString('base64')})`);
}

function dongGoi(ra) {
  ra = path.resolve(ra);
  if (fs.existsSync(ra) && fs.readdirSync(ra).length) { // chi ghi de goi cu cua chinh no
    if (!fs.existsSync(path.join(ra, KIEM))) throw new Error(`Thư mục ${ra} đang có thứ khác. Chọn thư mục mới.`);
    fs.rmSync(ra, { recursive: true });
  }
  const ds = new Set();
  const ghi = (f, b) => { ds.add(f); fs.mkdirSync(path.dirname(path.join(ra, f)), { recursive: true }); fs.writeFileSync(path.join(ra, f), b); };
  const chep = f => ghi(f, f.endsWith('.css') ? css(f) : doc(f));

  // Anh: moi manh la mot tep, goi.js doi duong dan thanh du lieu luc man choi gan vao trang
  const goc = path.join(ROOT, 'assets/generated'), manh = [{}];
  let dai = 0;
  for (const d of fs.readdirSync(goc).sort()) {
    const lop = path.join(goc, d, 'lop');
    if (!fs.existsSync(lop) || d === 'canhd' || d === 'canhd40' || d === 'bansung') continue; // anh net chi cho may chu that: goi tinh nhung anh vao JS, qua nang; thieu thi game dung ban thuong
    for (const f of fs.readdirSync(lop).filter(f => f.endsWith('.webp')).sort()) {
      const u = 'data:image/webp;base64,' + fs.readFileSync(path.join(lop, f)).toString('base64');
      if (dai && dai + u.length > MANH) { manh.push({}); dai = 0; }
      manh.at(-1)[`assets/generated/${d}/lop/${f}`] = u; dai += u.length;
    }
  }
  for (const d of fs.readdirSync(path.join(goc, 'hieuung')).sort()) for (const f of fs.readdirSync(path.join(goc, 'hieuung', d)).sort()) { // hinh hieu ung dung chung (dev/hieuung-ban.js)
    const k = `assets/generated/hieuung/${d}/${f}`; manh.at(-1)[k] = 'data:image/webp;base64,' + fs.readFileSync(path.join(ROOT, k)).toString('base64');
  }
  const tepAnh = manh.map((m, i) => { const f = `goi-anh${i + 1}.js`; ghi(f, `Object.assign(GOI, ${JSON.stringify(m)});\n`); return f; });
  ghi('goi.js', `const GOI = {};
(() => {
  const doi = s => typeof s === 'string' && s.includes('assets/generated/') ? s.replace(/assets\\/generated\\/[\\w/]+\\.webp/g, k => GOI[k] || k) : s;
  const bao = (P, k) => { const D = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { ...D, set(v) { D.set.call(this, doi(v)); } }); };
  bao(Element.prototype, 'innerHTML'); bao(Element.prototype, 'outerHTML'); bao(HTMLImageElement.prototype, 'src');
  const c = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (v, s) { return c.call(this, v, doi(s)); };
  const a = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { return a.call(this, k, doi(v)); }; // hinh SVG (Tha Bi) dat qua href
})();
`);
  const anh = ['goi.js', ...tepAnh].map(the).join('');

  let trang = doc('index.html'), qt = doc('admin.html');
  for (const h of [trang, qt]) for (const [, f] of h.matchAll(/(?:src|href)="(?!https?:)([^"]+\.(?:js|css|svg))"/g)) chep(f);
  for (const f of fs.readdirSync(path.join(ROOT, 'g'))) if (/^ngu\w+\.js$/.test(f)) chep('g/' + f); // tep ngon ngu: tai khi nguoi choi chon
  for (const f of ['dieukhoan.html', 'riengtu.html', 'dieukhoan.css', 'vanban.js']) ghi(f, doc(f)); // lien ket o chan sanh
  for (const f of fs.readdirSync(path.join(ROOT, 'g'))) if (/^vb\w+\.js$/.test(f)) chep('g/' + f);
  for (const f of fs.readdirSync(path.join(ROOT, 'assets/phong'))) ghi('assets/phong/' + f, fs.readFileSync(path.join(ROOT, 'assets/phong', f))); // phong.js goi
  const dev = ['khongmaychu', 'kichban', 'thu', 'sanh', 'cuaso-gialap', 'tenban', 'biet-danh', 'phongcuoc-luat', 'phongcuoc-web'], may = ['quantri-tinh', 'may', 'may-cau', 'may-chat-cau', 'may-chat']; // may-chat phai sau may va may-cau
  for (const f of [...dev, ...may, 'may-gia', 'bc-gialap']) chep(`dev/${f}.js`);
  ghi('dev/choi.js', doc('g/choi.js')); // giu duong dan cu trong goi
  chep('dev/thangvan.js'); chep('dev/thangvan.css'); // hieu ung thang van chung, nap sau cung
  chep('dev/slotkhung.js'); chep('dev/slotkhung.css'); // khung tro quay man ngang
  chep('dev/hieuung-ban.js'); // hieu ung ban sung dung chung
  chep('dev/xeban.css'); // mau rieng cua khongchien, thietgiap
  chep('dev/chuga.js'); chep('dev/chuga.css'); ghi('dev/chuga/khung-hu.webp', fs.readFileSync(path.join(ROOT, 'dev/chuga/khung-hu.webp'))); for (const f of ['bach-tuoc', 'ca-nha-tang', 'chia-aodai', 'chia-do', 'coc-vang', 'logo-me-luoi']) ghi(`dev/chuga/${f}.webp`, fs.readFileSync(path.join(ROOT, `assets/generated/chuga/${f}.webp`))); // hinh chu du an gui
  for (const f of ['khung-jackpot', 'ban-ni']) ghi(`dev/chuga/${f}.webp`, fs.readFileSync(path.join(ROOT, `dev/chuga/${f}.webp`)));
  for (const [f, goc] of [['chia-ghe-do', 'co-gai-ghe-do'], ['bach-tuoc-lon', 'bach-tuoc-lon'], ['coc-vang-lon', 'coc-vang-lon'], ['chia-ao-do', 'co-gai-ao-do'], ['chia-vay-do', 'co-gai-vay-do'], ['linh-quy', 'huyen-quy'], ['linh-ho', 'ngan-ho'], ['linh-rong', 'hoang-long'], ['linh-phuong', 'phuong-bay'], ['linh-phuong-dung', 'phuong-dung']]) ghi(`dev/chuga/${f}.webp`, fs.readFileSync(path.join(ROOT, `assets/generated/chuga/linh/${goc}.webp`)));
  chep('dev/khungdoc.js'); trang = sua(trang, '<head>', '<head><script src="dev/khungdoc.js"></script>'); chep('dev/khungman.css'); // khung man: phu kin man may tinh, khong de; nap sau cung
  for (const f of fs.readdirSync(path.join(ROOT, 'assets/generated/chuga/ban'))) ghi(`dev/chuga/ban/${f}`, fs.readFileSync(path.join(ROOT, 'assets/generated/chuga/ban', f))); // hinh dai dien ban (dev/phongcuoc-web.js)
  chep('dev/sanhmoi.js'); chep('dev/sanhmoi.css'); // sanh chinh kieu moi, nap sau chuga.js
  for (const f of fs.readdirSync(path.join(ROOT, 'dev/chu'))) ghi('dev/chu/' + f, fs.readFileSync(path.join(ROOT, 'dev/chu', f))); // phong chu, chu.css/js, giay phep OFL: nap sau cung
  ghi('dev/luat-goi.js', luatGoi());

  trang = sua(trang, '<script src="g/en.js">', anh + '<script src="g/en.js">');
  trang = trang.replace(/<title>[^<]*<\/title>/, '<title>OmegaVI Dev</title>');
  trang = sua(trang, '</body>', [...dev.map(f => `dev/${f}.js`), 'dev/hieuung-ban.js', 'dev/luat-goi.js', 'dev/may-gia.js', 'dev/choi.js', ...may.map(f => `dev/${f}.js`)].map(the).join('') + '<link rel="stylesheet" href="dev/thangvan.css">' + the('dev/thangvan.js') + '<link rel="stylesheet" href="dev/slotkhung.css">' + the('dev/slotkhung.js') + '<link rel="stylesheet" href="dev/xeban.css"><link rel="stylesheet" href="dev/khungman.css"><link rel="stylesheet" href="dev/chuga.css">' + the('dev/chuga.js') + '<link rel="stylesheet" href="dev/sanhmoi.css">' + the('dev/sanhmoi.js') + '<link rel="stylesheet" href="dev/chu/chu.css">' + the('dev/chu/chu.js') + '</body>');
  chep('dev/thuc.js'); chep('dev/thuc.css'); trang = sua(trang, '</body>', '<link rel="stylesheet" href="dev/thuc.css">' + the('dev/thuc.js') + '</body>'); // lop chung ban cuoc: dem nguoc, nut bat dau, chong boi xanh
  ghi('index.html', trang);
  qt = sua(qt, '<html lang="vi">', '<html lang="vi" data-api data-moi="DEV">');
  qt = sua(qt, '<script src="admin.js">', anh + ['may', 'bc-gialap', 'quantri-tinh', 'kichban', 'thu'].map(f => the(`dev/${f}.js`)).join('') + '<script src="admin.js">');
  ghi('admin.html', qt);
  ghi(KIEM, 'Gói DEV tĩnh của OmegaVI. Chip chỉ để thử.\n');
  return { ra, ds: [...ds] };
}
module.exports = { dongGoi };
if (require.main === module) try {
  const { ra, ds } = dongGoi(process.argv[2] || path.join(ROOT, 'dist/tinh-dev'));
  console.log(`Đã đóng gói ${ds.length} tệp vào ${ra}\nChạy thử: python3 -m http.server -d "${ra}" 8441`);
} catch (e) { console.error(e.message); process.exit(1); }
