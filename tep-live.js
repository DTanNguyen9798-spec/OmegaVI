// DANH SACH CHO PHEP cua ban LIVE. Tep nao khong co ten o day thi may chu LIVE khong phuc vu va goi LIVE (dong-goi.js) khong chep.
// Truoc khi them mot dong, tu hoi: tep nay co phai cong cu DEV (ep bai, sap ket qua, gia lap) khong? Co thi KHONG them.
// test/tep-live.test.js bao loi khi index.html, admin.html goi tep chua khai, hay khi LIVE co duong API chua duyet.
const TRANG = ['index.html', 'admin.html', 'bieutuong.svg', 'phong.js', 'style.css', 'admin.css', 'config.js', 'art.js', 'sym.js', 'app.js', 'fx.js', 'games.js', 'mini.js', 'admin.js', 'admin-qt.js', 'admin-qt.css', 'baocao-tinh.js', 'admin-bc.js', 'admin-pt.js', 'dieukhoan.html', 'riengtu.html', 'dieukhoan.css', 'vanban.js',
  // Phong chu va giay phep cua no
  'assets/phong/phong.css', 'assets/phong/OFL-baloo2.txt', 'assets/phong/OFL-paytone.txt',
  ...['baloo2-5.3.1-hindi', 'baloo2-5.3.1-viet', 'baloo2-5.3.1-latin-ext', 'baloo2-5.3.1-latin', 'paytone-5.3.1-viet', 'paytone-5.3.1-latin-ext', 'paytone-5.3.1-latin'].map(f => `assets/phong/${f}.woff2`)];
const G = [
  'gop.js', 'gopma.js', 'gopma.css', 'anh.css', 'anh.js', 'audio.js', 'baicao.css', 'baicao.js', 'lieng.css', 'lieng.js', 'maubinh.css', 'maubinh.js', 'ban.css', 'ban.js', 'baucua.css', 'baucua.js', 'bay.css', 'bay.js', 'caothap.css',
  'caothe.css', 'caothe.js', 'cuaso.css', 'cuaso.js', 'demla.js', 'samloc.js', 'dien.css', 'dohoa.css', 'dohoa.js', 'en.js', 'giaodien.css', 'hanhdong.css', 'khongoc.css', 'khongoc.js', 'leothap.css',
  'leothap.js', 'live.css', 'live.js', 'loi.js', 'longho.css', 'luoi.css', 'luoi.js', 'net.js', 'ngang.css', 'nohu.css', 'nohu.js', 'phom.css', 'phom.js', 'sanh.css',
  'phu.js', 'poker.css', 'poker.js', 'pokerdoi.css', 'pokerdoi.js', 'quangcao.css', 'quangcao.js', 'quay.css', 'quay.js', 'loto.css', 'loto.js', 'duathu.css', 'duathu.js', 'sanhqt.css', 'sanhqt.js',
  'sanhsong.js', 'sicbo.css', 'sicbo.js', 'slot.css', 'slot.js', 'so.css', 'so.js', 'sukien.css', 'sukien.js', 'taixiu.css', 'taixiu.js', 'thabi.css',
  'thabi.js', 'thantai.css', 'thantai.js', 'thu.js', 'tienlen.css', 'tienlen.js', 'tile.js', 'trong.css', 'vongquay.css', 'vongquay.js',
  'vuontrai.css', 'vuontrai.js', 'xemthu.css', 'xemthu.js', 'xidach.css', 'xocdia.css', 'xocdia.js',
  // Ban dich, chi nap khi nguoi choi chon ngon ngu do
  ...'zhcn zhtw hi es fr ar bn pt ru id ja de ko th nl pap'.split(' ').map(m => `ngu${m}.js`),
  // Dieu khoan va Rieng tu may dich, vanban.js nap theo ngon ngu
  ...'en zhcn zhtw hi es fr ar bn pt ru id ja de ko th nl pap'.split(' ').map(m => `vb${m}.js`),
];
// Chi phuc vu va chen vao index.html khi bat MAY_CHU_GIU_CHIP (docs/live-may-chu-giu-chip.md). Co tat thi 404, du tep nam trong goi
const GIU_CHIP = ['g/choi.js'];
// Ban dich chi DEV (km, lo): co tep g/ngu*.js nhung KHONG nam trong G, dong-goi.js khong chep vao LIVE
const NGU_DEV = ['ngukm.js', 'ngulo.js'];
// Ma chay o may chu, khong bao gio phat ra trinh duyet. Dong hai: chi nap khi may chu giu chip
const MAYCHU = ['server.js', 'cauhinh.js', 'cauhinh-may.js', 'tep-live.js', 'phongthu.js', 'phanquyen.js', 'quantri.js', 'live.js', 'soi.js', 'maychoi.js', 'saoluu.js', 'canhbao.js', 'nhatloi.js', 'captcha.js', 'makhoiphuc.js',
  'chuyenvi.js', 'vi.js', 'choi.js', 'maynghi.js', 'socai.js', 'congbang.js', 'congbang-tinh.js', 'tinhlai.js', ...GIU_CHIP]; // GIU_CHIP: de o day cho dong-goi.js chep theo
module.exports = { TRANG, G, MAYCHU, GIU_CHIP, NGU_DEV };
