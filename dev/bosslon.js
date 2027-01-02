// Chi ban DEV: tro Boss Lon (dev/bosslon-may-chu.js). Trinh duyet ve boss va bao phat ban nao trung con nao; may chu (choi.js banCa, tro 'bosslon') roll, tru va tra chip.
// San dung chung: phong o may chu (SSE /api/dev/boss/nghe, dev/phong-boss.js) quyet boss nao ra, duong di, mau, ai ha; mat ket noi thi thoi ban toi khi noi lai.
// Ve: dev/boss-gl.js (WebGL2, boss co luoi thi bien dang theo nhip man hinh; khong co WebGL2 thi cung canh do ve bang canvas 2D).
// Hinh: assets/generated/boss/. Boss chua co luoi: ba dai dai-<ten>-{di,dau,ha}.webp (nguon/boss_dai.py: 48 khung di, 20 trung don, 30 bi ha, dung tu hinh chu du an gui);
// be sung, dan, no, xu: sung.webp, fx.webp, xu.webp, cot.webp (nguon/boss_sung.py). Bang BOSS_BANG khop dev/boss-lon.js (test/bosslon.test.js); cot hinh, luoi, o la anh hien o bang quan tri.
(() => {
  if (typeof PLAY !== 'object' || typeof GAMES !== 'object' || typeof luLoai !== 'function') return;
  const ID = 'bosslon', TEN = 'Boss Lớn', A = n => `dev/boss/${n}`;
  const BOSS_LU_RTP = 955; // cung gia tri LU_RTP cua g/luoi.js
  GAMES.splice(GAMES.findIndex(g => g.id === 'luoi') + 1, 0, { id: ID, name: TEN, cat: 'fun', sec: 1, ready: 1, chiDev: 1, fresh: 1, bg: '#7a1a1a,#1a0410' });
  ART[ID] = () => `<image href="${A('o-bosslon.webp')}" x="0" y="-20" width="160" height="200"/>`;
  if (typeof TILE === 'object' && TILE.caThem) TILE.caThem(ID); // muc tra rieng cua nguoi choi (kmCho) ap len duoc, nhu Xa Than

  // Bang loai, khop dev/boss-lon.js. m: he so; wt: trong so xuat hien; max: so con toi da tren san; len: chieu cao ve tren san (phan nghin cua U = can canh man)
  // hinh, luoi: tep chinh va luoi [cot, hang]; o: [rong, cao] mot o; nen: 'trang' thi khu nen trang khi ve; hu, luoiHu: tep khi hong va luoi cua no (null: khong co)
  // Dung thu tu va so lieu cua dev/boss-lon.js: lech mot so la may chu tu choi (ti khong khop)
  const BOSS_BANG = [
    { id: 'bossbachtuoc', ten: 'Bạch tuộc khổng lồ', m: 200, wt: 30, max: 3, len: 200, hinh: 'bach-tuoc-moi.webp', luoi: [1, 1], o: [544, 386], nen: null, hu: null, luoiHu: null },
    { id: 'bossphuong', ten: 'Phượng hoàng lửa', m: 300, wt: 24, max: 2, len: 220, hinh: 'phuong-hoang-moi.webp', luoi: [1, 1], o: [500, 364], nen: null, hu: null, luoiHu: null },
    { id: 'bosstauxanh', ten: 'Tàu xanh chiến hạm', m: 400, wt: 17, max: 2, len: 290, hinh: 'tau-xanh-01.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-02.webp', luoiHu: [2, 4] },
    { id: 'bosstre', ten: 'Cá Trê Pha Lê', m: 450, wt: 14, max: 1, len: 240, hinh: 'tinh-trephale.webp', luoi: [1, 1], o: [420, 167], nen: null, hu: null, luoiHu: null },
    { id: 'bosslongden', ten: 'Quỷ Lồng Đèn', m: 500, wt: 13, max: 1, len: 240, hinh: 'long-den-to.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null },
    { id: 'bosstiemkich', ten: 'Tiêm Kích Bão Lửa', m: 550, wt: 12, max: 1, len: 240, hinh: 'mb-tiem-kich.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null },
    { id: 'bossxetang', ten: 'Xe tăng hạng nặng', m: 600, wt: 9, max: 1, len: 260, hinh: 'xe-tang-moi.webp', luoi: [1, 1], o: [456, 302], nen: null, hu: null, luoiHu: null },
    { id: 'bossbangphuong', ten: 'Băng Phượng', m: 650, wt: 10, max: 1, len: 240, hinh: 'chim-02.webp', luoi: [1, 1], o: [1344, 756], nen: null, hu: null, luoiHu: null },
    { id: 'bosstauxanh2', ten: 'Chiến hạm đuôi đỏ', m: 700, wt: 12, max: 2, len: 110, hinh: 'tau-xanh-02.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-01.webp', luoiHu: [2, 4] },
    { id: 'bossrongbien', ten: 'Hắc Long', m: 800, wt: 8, max: 1, len: 240, hinh: 'hac-long.webp', luoi: [1, 1], o: [490, 326], nen: null, hu: null, luoiHu: null },
    { id: 'bossphaodai', ten: 'Pháo Đài Bay', m: 850, wt: 8, max: 1, len: 240, hinh: 'phao-dai-bay.webp', luoi: [1, 1], o: [661, 698], nen: null, hu: null, luoiHu: null },
    { id: 'bossmapmay', ten: 'Cá Mập Máy', m: 900, wt: 8, max: 1, len: 240, hinh: 'map-may-to.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null },
    { id: 'bosshuyenquy', ten: 'Huyền Quy', m: 1000, wt: 7, max: 1, len: 240, hinh: 'huyen-quy.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
    { id: 'bosskimphuong', ten: 'Kim Phượng', m: 1000, wt: 7, max: 1, len: 240, hinh: 'chim-01.webp', luoi: [1, 1], o: [1344, 756], nen: null, hu: null, luoiHu: null },
    { id: 'bossnganho', ten: 'Ngân Hổ', m: 1200, wt: 6, max: 1, len: 240, hinh: 'ngan-ho.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null, sieu: 1 },
    { id: 'bossxeden', ten: 'Hắc Long Chiến Xa', m: 1300, wt: 5, max: 1, len: 240, hinh: 'trum-xe-den.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null },
    { id: 'bosscocvang', ten: 'Cóc Vàng', m: 1500, wt: 5, max: 1, len: 240, hinh: 'coc-vang.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
    { id: 'bossxedo', ten: 'Trùm Xích Long', m: 1600, wt: 4, max: 1, len: 240, hinh: 'trum-xe-do.webp', luoi: [1, 1], o: [1024, 1024], nen: null, hu: null, luoiHu: null },
    { id: 'bosshoanglong', ten: 'Hoàng Long', m: 2000, wt: 4, max: 1, len: 260, hinh: 'hoang-long.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null, sieu: 1 },
    { id: 'bosskimlong', ten: 'Kim Long', m: 2000, wt: 4, max: 1, len: 260, hinh: 'tinh-kimlong.webp', luoi: [1, 1], o: [420, 169], nen: null, hu: null, luoiHu: null },
    { id: 'bosscanhatang', ten: 'Cá Nhà Táng', m: 3000, wt: 2, max: 1, len: 200, hinh: 'ca-nha-tang.webp', luoi: [1, 1], o: [1200, 587], nen: null, hu: null, luoiHu: null },
  ];
  const tile = () => window.tile?.(ID) ?? BOSS_LU_RTP; // cung bieu thuc voi luChet o may chu
  // ti gui len may chu: luChet tung loai, tinh voi luVg = ID nhu may chu (theoCa), de hai ben khop tung so
  const tiGui = () => { const was = luVg; luVg = ID; try { return luLoai(ID).map(f => luChet(f)); } finally { luVg = was; } };
  // Ghi de luLoai chi cho vung nay, dung moi loai trong bang boss; cac vung khac di qua ham cu. Chi chen mot lan.
  if (!window.__bossLuLoai) {
    window.__bossLuLoai = 1;
    const goc = luLoai;
    luLoai = function (id = luVg) { return id === ID ? BOSS_BANG.map(f => ({ ...f, name: f.ten })) : goc(id); };
  }
  // %: xac suat trung mot phat = tile() * 1000 / he so / 1e4. Khong doc caChet: Boss Lon khong nhan muc rieng (quantri.js tu choi ca:bosslon:*), nen khop voi may chu
  const chance = f => (tile() * 1000 / f.m) / 1e4;

  // ===== Hinh dong =====
  // Moi dai: [cot, so khung, rong o, cao o]; dai trung don va bi ha them [rong so voi o di, lech x, lech y] (theo be rong o di)
  const DAI = {
    tauxanh: { di: [6, 48, 470, 188], dau: [5, 20, 376, 153, 1.0, 0.0, 0.004], ha: [6, 30, 551, 193, 1.4663, -0.028, 0.0288] },
    tauxanh2: { di: [6, 48, 470, 187], dau: [5, 20, 376, 155, 1.0, 0.0, 0.0079], ha: [6, 30, 519, 192, 1.3796, -0.058, 0.051] },
    huyenquy: { di: [8, 48, 302, 232], dau: [5, 20, 242, 186, 1.0, 0.0, 0.0], ha: [6, 30, 359, 251, 1.486, 0.0119, 0.0616] },
    nganho: { di: [8, 48, 313, 284], dau: [5, 20, 254, 232, 1.0143, -0.0072, -0.0102], ha: [6, 30, 308, 333, 1.2275, 0.0318, 0.0482] },
    cocvang: { di: [8, 48, 303, 212], dau: [5, 20, 251, 171, 1.0373, 0.0186, 0.0032], ha: [6, 30, 352, 225, 1.4538, 0.0357, 0.0592], xu: { w: 0.1394, di: [[-0.2557,0.0676],[-0.2575,0.0744],[-0.2595,0.0815],[-0.2609,0.0869],[-0.261,0.0892],[-0.2597,0.0882],[-0.2574,0.0842],[-0.2545,0.0785],[-0.2498,0.0669],[-0.2412,0.0449],[-0.2332,0.0242],[-0.226,0.0053],[-0.22,-0.0119],[-0.215,-0.0272],[-0.2113,-0.0407],[-0.209,-0.0521],[-0.2082,-0.0613],[-0.209,-0.0681],[-0.2113,-0.0724],[-0.215,-0.0742],[-0.2198,-0.0734],[-0.2255,-0.0703],[-0.2317,-0.065],[-0.238,-0.0579],[-0.2442,-0.0493],[-0.25,-0.0396],[-0.2551,-0.0293],[-0.2595,-0.0188],[-0.2632,-0.0087],[-0.2662,0.0009],[-0.2683,0.0095],[-0.2698,0.017],[-0.2704,0.0233],[-0.2703,0.0284],[-0.2693,0.0324],[-0.2674,0.0355],[-0.2647,0.0381],[-0.2613,0.0409],[-0.2576,0.0448],[-0.2544,0.0506],[-0.2553,0.0561],[-0.2586,0.0613],[-0.261,0.0656],[-0.2615,0.0671],[-0.2602,0.0656],[-0.2578,0.0628],[-0.2557,0.0612],[-0.2549,0.0628]], dau: [[-0.2421,0.0661],[-0.2302,0.0713],[-0.2207,0.0767],[-0.2154,0.081],[-0.2119,0.0829],[-0.209,0.082],[-0.2067,0.0788],[-0.2052,0.074],[-0.2028,0.0637],[-0.1973,0.0432],[-0.1931,0.0237],[-0.1903,0.0056],[-0.1888,-0.0112],[-0.1885,-0.0263],[-0.1895,-0.0398],[-0.1917,-0.0513],[-0.1952,-0.0607],[-0.1999,-0.0677],[-0.2058,-0.0722],[-0.2127,-0.0741]] } },
    hoanglong: { di: [8, 48, 287, 181], dau: [5, 20, 230, 145, 1.0, 0.0, 0.0], ha: [6, 30, 334, 205, 1.4526, 0.0183, 0.0291] },
    canhatang: { di: [6, 48, 437, 239], dau: [5, 20, 352, 197, 1.0083, -0.0042, -0.0021], ha: [6, 30, 428, 236, 1.2264, -0.0271, 0.0257] },
  };
  // Boss ve lai tu anh net chu du an (nguon/boss_net.py): dai 2D thay luoi WebGL cu. ti: cao/rong cua khung ve (giu dung ti le luoi cu nen co tren man va vung trung nhu cu);
  // net: bo dai-> dain-*.webp cho man to, chi tai khi boss dang tren san
  const VE_MOI = {
    rongbien: { di: [8, 48, 278, 186, 0.816, 0.0009, -0.0009], dau: [5, 20, 292, 214, 0.8595, -0.0052, -0.0192], ha: [6, 30, 386, 254, 1.1347, -0.0139, -0.0165], ti: 0.5812,
      net: { di: [8, 48, 490, 326, 0.816, 0.0009, -0.0009], dau: [5, 20, 372, 274, 0.8595, -0.0052, -0.0192], ha: [6, 30, 490, 322, 1.1347, -0.0139, -0.0165] } },
    bachtuoc: { di: [8, 48, 282, 200, 0.9068, -0.0111, -0.0042], dau: [5, 20, 296, 212, 0.9477, -0.0056, -0.02], ha: [6, 30, 342, 274, 1.0971, -0.007, -0.0102], ti: 0.8362,
      net: { di: [8, 48, 544, 386, 0.9068, -0.0111, -0.0042], dau: [5, 20, 410, 294, 0.9477, -0.0056, -0.02], ha: [6, 30, 474, 378, 1.0971, -0.007, -0.0102] } },
    phuong: { di: [8, 48, 288, 210, 0.9617, -0.0447, -0.002], dau: [5, 20, 292, 220, 0.9754, -0.0524, -0.0097], ha: [6, 30, 310, 296, 1.0343, -0.0085, 0.0371], ti: 1.1171,
      net: { di: [8, 48, 500, 364, 0.9617, -0.0447, -0.002], dau: [5, 20, 366, 276, 0.9754, -0.0524, -0.0097], ha: [6, 30, 388, 370, 1.0343, -0.0085, 0.0371] } },
    xetang: { di: [8, 48, 280, 184, 0.8769, -0.0148, -0.0063], dau: [5, 20, 302, 196, 0.9425, -0.0018, -0.0054], ha: [6, 30, 380, 280, 1.1845, 0.0004, 0.0126], ti: 0.8031,
      net: { di: [8, 48, 456, 302, 0.8769, -0.0148, -0.0063], dau: [5, 20, 352, 230, 0.9425, -0.0018, -0.0054], ha: [6, 30, 444, 328, 1.1845, 0.0004, 0.0126] } },
  };
  for (const [k, v] of Object.entries(VE_MOI)) DAI[k] = v;
  // co: be ngang boss so voi be ngang san dien thoai; chu de nen; lat: quay mat theo huong boi (hinh goc quay sang trai); dat: xe, coc di thap va it nhap nho
  const KIEU = {
    bachtuoc: { co: 1.05, nen: 'bien', lat: 1, to: 1 }, phuong: { co: .48, nen: 'lua', lat: 1, am: 1 }, tauxanh: { co: .66, nen: 'tran', lat: 1 }, xetang: { co: .58, nen: 'tran', lat: 1, dat: 1 },
    tauxanh2: { co: .7, nen: 'tran', lat: 1 }, rongbien: { co: .84, nen: 'bien', lat: 1 }, huyenquy: { co: .66, nen: 'bien', lat: 1 }, nganho: { co: .68, nen: 'tuyet', lat: 1 },
    cocvang: { co: .86, nen: 'vang', lat: 1, dat: 1, am: 1 }, hoanglong: { co: .84, nen: 'vang', lat: 1, am: 1 }, canhatang: { co: .9, nen: 'bien', lat: 1 },
    // 9 boss moi: chi ve bang luoi (dev/boss-gl.js), chua co luoi thi anh tinh
    mapmay: { co: .74, nen: 'bien' }, longden: { co: .58, nen: 'bien' }, xedo: { co: .74, nen: 'tran', am: 1 }, tre: { co: .72, nen: 'tuyet', toi: 'tuyet' }, tiemkich: { co: .6, nen: 'tran' },
    bangphuong: { co: .62, nen: 'tuyet' }, phaodai: { co: .8, nen: 'tran', bong: 1 }, kimphuong: { co: .7, nen: 'lua', am: 1 }, kimlong: { co: .98, nen: 'vang', am: 1 }, xeden: { co: .72, nen: 'tran' },
  };
  // Duong bay rieng: phong-boss.js kieuBay (phong cung dung de gian cach)
  const kieuDuong = b => window.PHONG_BOSS.kieuBay(b.ten, b.duong, b.f.sieu);
  const loaiCua = id => BOSS_BANG.find(f => f.id === id);
  const tenCua = f => f.id.slice(4);
  const tenVe = ten => ten === 'tre' ? 'trephale' : ten; // ten tep luoi, anh tinh va khoa BOSS_GL (may chu goi Ca Tre la bosstre)
  const giamDong = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const dh = () => window.DH?.cfg() ?? { hat: 1, tiet: 0, tro: 60 };
  const kep = (v, a, b) => Math.max(a, Math.min(b, v)), mem = v => { v = kep(v, 0, 1); return v * v * (3 - 2 * v); }, ngau = (a, b) => a + Math.random() * (b - a);
  const bam = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const SANH_ = () => window.PHONG_BOSS?.SANH ?? LU_SANH; // muc rieng cua Boss Lon (dev/phong-boss.js)
  const mucDs = () => [...new Set((window.mucSanh?.(ID) ?? SANH_()).flatMap(s => s.muc))].sort((a, b) => a - b);
  // Phong san o may chu theo sanh LU_SANH. Khong hoi mucSanh: khi da chon phong cuoc (dev/phongcuoc-web.js) no tra id 'phong' ma may chu khong co
  const phongCua = muc => SANH_().find(s => s.muc.includes(muc))?.id ?? 'thuong';
  const gon = m => m >= 1e6 ? `${String(m / 1e6).replace('.', ',')}M` : m >= 1000 ? `${String(m / 1000).replace('.', ',')}K` : String(m);
  const so = v => Math.round(v).toLocaleString('vi-VN');

  // ===== May ve 2D: cung mat ham voi dev/boss-gl.js, dung khi khong co WebGL2 (khong luoi, khong kinh vo) =====
  function may2d(cv) {
    const c = cv.getContext('2d'); if (!c) return null;
    const nhuom = (t, mau) => t.mau?.[mau] ?? ((t.mau ||= {})[mau] = (() => { const k = document.createElement('canvas'); k.width = t.w; k.height = t.h; const x = k.getContext('2d'); x.drawImage(t.im, 0, 0, t.w, t.h); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${mau & 255},${mau >> 8 & 255},${mau >> 16 & 255})`; x.fillRect(0, 0, t.w, t.h); x.globalCompositeOperation = 'destination-in'; x.drawImage(t.im, 0, 0, t.w, t.h); return k; })());
    const cham = document.createElement('canvas'); cham.width = cham.height = 64; { const x = cham.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
    let d_ = 1;
    return {
      cham: { im: cham, w: 64, h: 64 }, so: {},
      taiHinh: url => new Promise((ok, loi) => { const im = new Image(); im.onload = () => ok({ im, w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => loi(new Error(url)); im.src = url; }),
      boHinh() { }, boBoss() { }, dong() { }, hong: () => false, vo() { }, veKinh() { }, xaLo() { },
      moKhung(w, h, d) { d_ = d; const a = Math.round(w * d), b = Math.round(h * d); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#05070e'; c.fillRect(0, 0, w, h); },
      anh(t, o, x, y, w, h, quay = 0, a = 1, cong = false, mau = 0xffffff) {
        c.setTransform(d_, 0, 0, d_, x * d_, y * d_); c.rotate(quay); c.scale(Math.sign(w) || 1, 1); c.globalAlpha = kep(a, 0, 1); c.globalCompositeOperation = cong ? 'lighter' : 'source-over';
        c.drawImage(mau === 0xffffff ? t.im : nhuom(t, mau), o[0], o[1], o[2], o[3], -Math.abs(w) / 2, -h / 2, Math.abs(w), h);
      },
    };
  }

  // ===== San ban =====
  // Ky nang chi giup ngam, khong dung toi xac suat hay he so: [ten, giay tac dung, giay hoi]
  const KY = { bang: ['Đóng băng', 6, 25], duoi: ['Đạn đuổi', 10, 28], ngam: ['Thiên nhãn', 12, 20] };
  // Hat troi theo chu de nen: [mau 0xBBGGRR, di len (-1) hay roi xuong (1), cong sang]
  const DAN_MINH = 36, NHIP_BAN = .11; // dan minh dang bay toi da; giay giua hai phat
  const HAT_NEN = { bien: [0xfff0b0, -1, false], lua: [0x30a0ff, -1, true], tran: [0x50b0ff, -1, true], tuyet: [0xffffff, 1, false], vang: [0x50d0ff, 1, true] };
  const SUONG = { bien: 0xffe8b0, lua: 0x3070c0, tran: 0xb09a8a, tuyet: 0xffffff, vang: 0x60c0ff };
  function mo(goc_, o) {
    let cv = goc_.cv; const cv2 = goc_.cv2, bangEl = goc_.bang, c = cv2.getContext('2d');
    let M = null, gl2 = false, W = 0, H = 0, R = 0, dpr = 1, t = 0, truoc = 0, raf = 0, dong = false, doiHz = 0;
    const bos = new Map(), ra_ = [], tex = {}, T = {};
    let dongSan = false, dan = [], fx = [], hat = [], xu = [], chu = [], sungs = [], nen = null, nenTen = '', nenCu = null, nenMo = 1, khe = null, dongKinh = 0, nut = null;
    let demTrung = 0, giu = false, tu = false, khoa = null, coKhoa = false, diem = null, nhip = 0, giat = 0, rung = 0, sieuBao = null, goc = -Math.PI / 2, dem = { tong: 0, hien: 0, tat: 0 }, baoVao = null, bat_ = performance.now();
    const ky = { bang: { con: 0, hoi: 0 }, duoi: { con: 0, hoi: 0 }, ngam: { con: 0, hoi: 0 } };

    // ---- Phong san o may chu (SSE): mat ket noi thi thoi ban cho toi khi noi lai ----
    let es = null, henLai = 0, lech = Infinity, cheDo = '', phongId = '', soNguoi = 0, matCu = -1, bang = [], cuaToi = 0, tenToi = '', xh = { st: [], th: [] }, toiXh = { st: [0, 0], th: [0, 0] }, tabXh = 'st';
    const gio = () => Date.now() - (lech === Infinity ? 0 : lech);
    const doGio = t_ => { if (Number.isFinite(t_)) lech = Math.min(lech, Date.now() - t_); }; // lan den tre it nhat la gan dung nhat
    function xoaHet() { for (const b of bos.values()) boSan(b); bos.clear(); khach.clear(); khoa = null; bang = []; cuaToi = 0; xh = { st: [], th: [] }; toiXh = { st: [0, 0], th: [0, 0] }; lech = Infinity; }
    function ngatPhong() { clearTimeout(henLai); es?.close(); es = null; cheDo = 'cho'; }
    function noiPhong(id) {
      ngatPhong(); xoaHet(); phongId = id;
      try {
        const s = es = new window.EventSource(`/api/dev/boss/nghe?phong=${encodeURIComponent(id)}`);
        const nghe = (ten, fn) => s.addEventListener(ten, e => { if (dong || es !== s) return; let g; try { g = JSON.parse(e.data); } catch { return; } fn(g); });
        for (const k of ['chup', 'ra', 'mau', 'di', 'ha', 'bang', 'nhip', 'ban']) nghe(k, g => goi(k, g));
        nghe('het', () => { ngatPhong(); xoaHet(); o.noi('Phòng Boss Lớn đã đóng.'); });
        s.onerror = () => {
          if (es !== s) return; cheDo = 'cho'; o.noi('Đang nối lại phòng Boss…');
          if (s.readyState === 2) { es = null; henLai = setTimeout(() => { if (!dong && phongId === id) noiPhong(id); }, 5000); } // may chu tu choi: trinh duyet khong tu noi lai
        };
      } catch { o.noi('Chưa nối được phòng Boss Lớn.'); }
    }
    function goi(k, g) {
      if (g?.nay != null) doGio(g.nay);
      if (k === 'chup') { cheDo = 'may'; soNguoi = g.nguoi ?? 0; tenToi = g.ten ?? ''; const giu_ = new Set(g.con.map(x => x.cid)); for (const b of [...bos.values()]) if (!giu_.has(b.cid) && !b.chet) { boSan(b); bos.delete(b.cid); } for (const x of g.con) raBoss(x); datKhach(g.ng); veBang(); }
      else if (k === 'ra') { doGio(g.t0); raBoss(g); }
      else if (k === 'mau') { for (const [cid, v] of g) { const b = bos.get(cid); if (b && !b.chet) b.mauCon = v; } }
      else if (k === 'di') { const b = bos.get(g.cid); if (b && !b.chet) { boSan(b); bos.delete(g.cid); } }
      else if (k === 'ha') { doGio(g.luc - 220); khaiTu(g); }
      else if (k === 'ban') { const [ten, sung, cid, n] = g; if (ten === tenToi) return; const q = themKhach(ten, sung); q.cid = cid; q.cho = Math.min(12, q.cho + n); }
      else if (k === 'bang') { datKhach(g.ng); bang = g.ds; soNguoi = g.nguoi; cuaToi = g.toi ?? 0; if (g.xh) { xh = g.xh; toiXh = g.toiXh; } veBang(); }
    }
    // ---- Nguoi that khac trong phong: may chu chi cho ten hien thi, so sung va loat vua ban. Chi de ve, khong dung toi dan hay chip cua minh ----
    const khach = new Map();
    function themKhach(ten, sung) { let q = khach.get(ten); if (!q) khach.set(ten, q = { ten, sung, ghe: null, goc: -Math.PI / 2, giat: 0, nhip: 0, cho: 0, cid: 0 }); q.sung = sung; return q; }
    function datKhach(ds = []) {
      const con_ = new Set();
      for (const [ten, sung] of ds) if (ten !== tenToi) { themKhach(ten, sung); con_.add(ten); }
      for (const ten of [...khach.keys()]) if (!con_.has(ten)) khach.delete(ten);
    }
    // Khach ngoi vao cho sung may o canh duoi, gan minh truoc; cho do tam khong ve may
    function xepKhach() {
      const day = sungs.filter(s => s.g0 === -Math.PI / 2).sort((a, b) => Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2) || a.x - b.x);
      const dung = new Set();
      for (const q of khach.values()) { if (!day.includes(q.ghe) || dung.has(q.ghe)) q.ghe = null; else dung.add(q.ghe); }
      for (const q of khach.values()) if (!q.ghe) { q.ghe = day.find(s => !dung.has(s)) ?? null; if (q.ghe) dung.add(q.ghe); }
      for (const s of sungs) s.khach = dung.has(s);
    }
    function khachBan(dt, ds) {
      xepKhach();
      for (const q of khach.values()) {
        const s = q.ghe; if (!s) continue;
        q.x = s.x; q.y = s.y - s.s * .45; // sung nguoi that to hon sung may: nhac len cho khoi bi mep san cat
        q.giat = Math.max(0, q.giat - dt * 9); q.nhip = Math.max(0, q.nhip - dt);
        const t_ = bos.get(q.cid), b = t_ && !t_.chet && !t_.bo ? t_ : ds[0];
        if (!b) continue;
        let d = Math.atan2(b.y - q.y, b.x - q.x) - q.goc; d = Math.atan2(Math.sin(d), Math.cos(d)); q.goc += d * Math.min(1, dt * 12);
        if (!q.cho || q.nhip > 0) continue;
        q.cho--; q.nhip = NHIP_BAN; q.giat = 1;
        const x = q.x + Math.cos(q.goc) * s.s * 1.1, y = q.y + Math.sin(q.goc) * s.s * 1.1;
        dan.push({ may: 1, khach: 1, x, y, x0: x, y0: y, b, dx: ngau(-.22, .22), dy: ngau(-.22, .22), t: 0, dai: .34, s: q.sung, k: q.sung % 3 === 1 ? 1 : 0, vx: 1, vy: 0 });
        if (fx.length < 70) fx.push({ loai: 'nong', x, y, goc: q.goc, c: s.s * 1.4, t: 0, thoi: .22 });
      }
    }

    // Goc phong: so sung dang tham chien. Bang xep: sat thuong boss / thuong san boss, cuon len xuong, dong cua minh luon hien
    function veBang() {
      matCu = -1; // o mat cap nhat o mayBan (theo cho may dang ngoi)
      const ds = bangEl.querySelector?.('.bsl-ds'); if (!ds) return;
      const h = xh[tabXh].map(([ten, v, may], i) => `<div${!may && ten === tenToi ? ' class="ta"' : ''}><i>${i + 1}</i><span>${!may && ten === tenToi ? 'Bạn' : String(ten).replace(/[<&>]/g, '')}</span><b>${so(v)}</b></div>`).join('') || '<div><span>Chưa có ai</span></div>';
      if (ds._h !== h) { const y = ds.scrollTop; ds.innerHTML = h; ds._h = h; ds.scrollTop = y; } // so voi chuoi da ghi: doc lai innerHTML moi goi tin ton cong dung chuoi
      const [hang, v] = toiXh[tabXh]; const e = bangEl.querySelector('.bsl-toi'), c = hang ? `#${hang} · ${so(v)}` : 'chưa có'; if (e.textContent !== c) e.textContent = c; // cua minh
    }
    bangEl.onclick = e => {
      const q = e.target.closest('button'); if (!q) return;
      if (q.dataset.xh) { tabXh = q.dataset.xh; for (const n of bangEl.querySelectorAll('[data-xh]')) n.setAttribute('aria-pressed', n === q); const ds = bangEl.querySelector('.bsl-ds'); ds.scrollTop = 0; veBang(); }
      else if ('mo' in q.dataset) { const m = bangEl.classList.toggle('mo'); q.setAttribute('aria-expanded', m); q.setAttribute('aria-label', m ? 'Thu bảng xếp' : 'Mở bảng xếp'); }
      else if (q.dataset.cuon) { const ds = bangEl.querySelector('.bsl-ds'); ds.scrollBy({ top: +q.dataset.cuon * (ds.clientHeight - 14), behavior: 'smooth' }); }
    };

    // ---- Boss ----
    const coSung = () => Math.min(R * .2, 120);
    const cung = () => ({ x: W / 2, y: H - coSung() * .5 });
    const nongDai = () => coSung() * .8;
    function raBoss(g) {
      const f = loaiCua(g.id); if (!f || !KIEU[tenCua(f)]) return;
      const cu = bos.get(g.cid); if (cu?.chet) return; if (cu) { Object.assign(cu, { t0: g.t0, dai: g.dai, duong: g.hat, tang: g.tang, mauCon: g.mau }); return; }
      const ten = tenCua(f), b = { cid: g.cid, f, ten, K: KIEU[ten], duong: g.hat, tang: g.tang, t0: g.t0, dai: g.dai, mauCon: g.mau, mauHien: g.mau, mauTre: g.mau, thu: 1, x: -1e4, y: -1e4, vx: 0, vy: 0, rong: 100, cao: 80, mat: 0, t: Math.random() * 9, lech: 0, loe: 0, lx: 0, ly: 0, lvx: 0, lvy: 0, chet: null, het: 0, san: 0, gl: null, dinh: [], bo: false };
      bos.set(g.cid, b); napBoss(b);
      if (f.sieu) { if (gio() - g.t0 < 4000) { sieuBao = { s: f.ten.toUpperCase(), phu: `BOSS SIÊU CẤP ×${f.m}`, t: 0 }; window.sfx?.('bigwin'); } }
      else if (f.m >= 1000 && !giamDong()) baoVao = { s: f.ten.toUpperCase(), phu: `×${f.m}`, t: 0 };
    }
    // Tai hinh cua mot boss: luoi neu co, khong thi dai khung cu (boss cu) hay anh tinh (boss moi)
    function hinh(url) { let h = tex[url]; if (!h) { h = tex[url] = { n: 0, t: null, p: M.taiHinh(url) }; h.p.then(t_ => { h.t = t_; }).catch(() => { delete tex[url]; }); } return h; }
    async function napBoss(b) {
      const may = M;
      if (gl2 && !DAI[b.ten]?.ti && window.BOSS_GL.CU[tenVe(b.ten)]) {
        try {
          const L = await M.taiBoss(tenVe(b.ten), A('')); if (dong || may !== M || b.bo) return;
          const g = b.gl = new M.Boss(L, bam(b.duong) + .1); // Diem trung dan chi lay tren lop than (lop nhieu dinh nhat): lua, khoi, chop nong cung la dinh luoi nhung khong ban vao duoc
          const than = L.lop.reduce((a, l) => l.d.length > a.d.length ? l : a); for (let i = 0; i < 40; i++) b.dinh.push(than.o + Math.floor(bam(i * 3.3 + b.duong) * than.d.length / 2)); g.mauCon = b.mauCon; b.san = 1; return;
        } catch (e) { console.warn('boss-gl: thieu luoi', b.ten, e.message); }
      }
      let cu = DAI[b.ten], duoi = '';
      // ban net: man du lon (diem that), khong bat tiet kiem du lieu, may tren 2 GB, do hoa khong o muc thap
      if (cu?.net && Math.min(W, H * 1.35) * dpr >= 600 && !dh().tiet && !navigator.connection?.saveData && !(navigator.deviceMemory <= 2)) { cu = cu.net; duoi = 'n'; }
      b.d = cu;
      const urls = cu ? (DAI[b.ten].ti ? ['di', 'ha', 'dau'] : ['di', 'ha']).map(k => A(`dai${duoi}-${b.ten}-${k}.webp`)).concat(cu.xu ? A(`xu-${b.ten}.webp`) : []) : [A(`tinh-${tenVe(b.ten)}.webp`)];
      b.urls = urls; for (const u of urls) hinh(u).n++; b.san = 1;
      if (!cu) hinh(urls[0]).p.catch(() => { if (b.bo || may !== M) return; b.urls = [A(b.f.hinh)]; hinh(b.urls[0]).n++; }); // khong co anh tinh: dung hinh goc trong bang
    }
    function boSan(b) {
      b.bo = true; b.gl?.bo(); b.gl = null;
      for (const u of b.urls ?? []) { const h = tex[u]; if (h && --h.n <= 0) { delete tex[u]; h.p.then(x => M?.boHinh(x)).catch(() => 0); } }
      b.urls = null;
    }
    // Luoi khong dung qua 60 giay thi nha (tai ve lai tu bo nho dem cua trinh duyet)
    const dungLuc = {};
    function donLuoi() { for (const b of bos.values()) if (b.gl) dungLuc[tenVe(b.ten)] = t; for (const k in dungLuc) if (t - dungLuc[k] > 60) { M.boBoss(k); delete dungLuc[k]; } }
    function khaiTu(g) {
      const b = bos.get(g.cid); if (!b) return;
      if (gio() - g.luc > 2000) { boSan(b); bos.delete(g.cid); return; } // tab vua hien lai: bo qua cai chet cu
      if (b.chet) { if (!b.chet.no) Object.assign(b.chet, { hat: g.hat, mau: g.mau, chiMang: g.chiMang, that: 1 }); return; }
      b.chet = { luc: g.luc, hat: g.hat ?? b.duong % 997, mau: g.mau ?? b.mauCon, chiMang: g.chiMang ?? b.mauCon >= .4, ai: g.ai };
      if (khoa === b) khoa = null;
    }
    const thay = b => b.san && !b.chet && b.x > 0 && b.x < W && b.y > 0 && b.y < H && b.a > .3;
    const song = () => [...bos.values()].filter(thay);
    function diChuyen(b, dt) {
      const B = window.PHONG_BOSS, tre = ky.bang.con > 0 && !b.chet;
      b.lech = tre ? b.lech + dt * 940 : Math.max(0, b.lech - dt * 700); // dong bang chi lam cham hinh tren may nay, het thi duoi kip
      const dai = DAI[b.ten], g = b.gl, ti = g ? g.M.h / g.M.w : dai ? dai.ti ?? dai.di[3] / dai.di[2] : .75;
      const rong0 = b.f.sieu ? (b.ten === 'hoanglong' ? Math.min(W * 1.12, H * .82 / ti, R * 1.35) : Math.min(W * .94, H * .68 / ti, R * 1.05)) : b.K.to ? Math.min(R * b.K.co * (W > H ? .8 : 1), H * .9 / ti) // bach tuoc: to gap 2,5 lan, cho tran ra mep
        : Math.min(g || !dai || dai.ti ? R * b.K.co * (W > H ? (b.K.dat ? .66 : .78) : 1) : R * b.K.co * (W > H ? .82 : 1), (H - coSung()) * .8 / ti), cao0 = rong0 * ti;
      const D = B.duong(b.duong, ((b.chet ? b.chet.luc : gio() - b.lech) - b.t0) / b.dai, b.K.dat, rong0 * 1.25 / 2 / W, b.dai, b.tang, kieuDuong(b), cao0 * 1.25 / 2 / H); // duong tinh theo co boss tren man nay (chua thu nho khi dong)
      b.thu += kep((dongSan ? .9 : 1) - b.thu, -dt * .25, dt * .25); b.rong = rong0 * D.z * b.thu; b.cao = b.rong * ti; b.a = D.a; b.nhanh = kep(D.toc, .55, 2.1); // vao trong / ra ngoai; chay nhanh thi cu dong nhanh theo
      const tren = H * .09 + b.cao * .5, duoi = H - R * .2 - b.cao * .42;
      b.x = D.x * W; b.y = D.thang ? D.y * H : b.K.dat ? H - R * .2 - b.cao * .46 - (.78 - D.y) * H * .25 : tren + (D.y - .24) / .48 * Math.max(20, duoi - tren);
      b.vx = D.vx * 1000 / b.dai / .036; b.vy = D.thang ? 0 : D.vy * 1000 / b.dai / .09;
      b.quay = D.thang && !D.vx && D.vy ? (D.vy > 0 ? -1.5708 : 1.5708) : 0; // Phao Dai bay doc: mui (quay trai) huong xuong hay len
      const huong = D.vx > 0 ? 1 : -1; b.mat ||= huong; b.mat += kep(huong - b.mat, -dt * 3.5, dt * 3.5);
      const d = Math.min(dt, .034); // lo xo lui khi trung don (boss ve bang dai khung): chi cong them vao duong di, khong bao gio dung boi
      b.lvx += (-b.lx * 120 - b.lvx * 11) * d; b.lx = kep(b.lx + b.lvx * d, -22, 22); b.lvy += (-b.ly * 120 - b.lvy * 11) * d; b.ly = kep(b.ly + b.lvy * d, -18, 18);
      b.t += dt * (tre ? .25 : b.nhanh); b.loe = Math.max(0, b.loe - dt * 6);
    }
    const trong = (b, x, y) => ((x - b.x) / (b.rong * .4)) ** 2 + ((y - b.y) / (b.cao * .4)) ** 2 <= 1;
    const taiDiem = (x, y) => song().reverse().find(b => trong(b, x, y));

    // ---- Dan ----
    function mucTieu() {
      if (khoa && (khoa.chet || khoa.bo)) khoa = null;
      if (khoa) return khoa;
      const g = cung(); return song().sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0];
    }
    function huongToi(x, y) { const g = cung(); let a = Math.atan2(y - g.y, x - g.x); if (a > 0) a = x < g.x ? -Math.PI : 0; return kep(a, -Math.PI, 0); }
    // Boss dau tien tren duong dan: neu no bi ha truoc khi dan toi, vien dan van tinh la da ban vao no
    function tren(x, y, a) { let b; for (let i = 0; i < 200 && !b && x > 0 && x < W && y > 0; i++) { x += Math.cos(a) * 10; y += Math.sin(a) * 10; b = taiDiem(x, y); } return { x, y, b }; }
    function banMot() {
      const m = khoa && !khoa.chet ? khoa : giu && diem ? diem : tu ? mucTieu() : null;
      if (!m) return;
      if (cheDo !== 'may') return;
      if (!o.duocBan()) return ngung();
      if (dan.filter(a => !a.may).length >= DAN_MINH) return; // dan dang bay da giu cho chip (bay), khong ban qua so chip
      const muc = o.muc(), g = cung(); goc = huongToi(m.x, m.y);
      const v = Math.sqrt(W * H) * 1.9, x = g.x + Math.cos(goc) * nongDai(), y = g.y + Math.sin(goc) * nongDai();
      dan.push({ x, y, vx: Math.cos(goc) * v, vy: Math.sin(goc) * v, muc, uid: ai(), cap: o.cap(), s: o.sung(), nay: 0, dich: khoa, nham: khoa ?? tren(x, y, goc).b, t: 0 });
      bay += muc; nhip = NHIP_BAN; giat = 1;
      fx.push({ loai: 'nong', x, y, goc, c: coSung() * .9, t: 0, thoi: .22 });
      window.sfx?.('tap'); o.hud();
    }
    function nayTuong(a) {
      if (a.x < 3 || a.x > W - 3) { a.vx = a.x < 3 ? Math.abs(a.vx) : -Math.abs(a.vx); a.x = kep(a.x, 3, W - 3); }
      if (a.y < 3 || a.y > H - 3) { a.vy = a.y < 3 ? Math.abs(a.vy) : -Math.abs(a.vy); a.y = kep(a.y, 3, H - 3); }
      const q = ngau(-.1, .1), c_ = Math.cos(q), s_ = Math.sin(q); [a.vx, a.vy] = [a.vx * c_ - a.vy * s_, a.vx * s_ + a.vy * c_]; // lech mot chut de khong nay mai mot vong
      a.nay++; a.nham = null;
      if (fx.length < 70) fx.push({ loai: 'no', hang: a.cap === 0 ? 1 : 0, x: a.x, y: a.y, c: R * .09, t: 0, thoi: .18, quay: ngau(0, 6.3) });
    }
    function trungDan(b, a) {
      bay -= a.muc; treo += a.muc; hang.push({ muc: a.muc, ca: b.f.id, uid: a.uid, b, cid: b.cid, x: b.x, y: b.y }); henGui();
      if (b.chet) return; // dan toi sau khi boss bi ha: van gui len may chu, khong hoan
      trungHinh(b, a.x, a.y, Math.atan2(a.vy, a.vx), 1);
      fx.push({ loai: 'no', hang: a.cap === 0 ? 1 : 0, x: a.x, y: a.y, c: R * (.2 + a.cap * .03), t: 0, thoi: .32, quay: ngau(0, 6.3) });
      tia(a.x, a.y, a.cap === 0 ? 0xff9bd5 : 0x5ad3ff, 6);
    }
    // Phan ung trung don: lom, lac, loe; khong dung boi, khong doi dai
    function trungHinh(b, x, y, a, luc) {
      if (b.gl) { let v = b.dinh[0], gan = Infinity; for (const i of b.dinh) { const [px, py] = b.gl.diem(i), q = (px - x) ** 2 + (py - y) ** 2; if (q < gan) { gan = q; v = i; } } b.gl.trung(v, luc, Math.cos(a), Math.sin(a)); }
      else { b.lvx += Math.cos(a) * 130 * luc; b.lvy += Math.sin(a) * 130 * luc; b.loe = Math.max(b.loe, .5 * luc); if (!(b.t - b.tr < 1.6)) b.tr = b.t; }
    }
    function tia(x, y, mau, n) { n = Math.round(n * dh().hat * (giamDong() ? .3 : 1)); for (let i = 0; i < n && hat.length < 150; i++) { const a = Math.random() * 6.3, v = R * ngau(.2, .9); hat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, mau, t: 0, s: ngau(.2, .5), r: R * .007 }); } }
    function noXu(x, y, thang, m) {
      chu.push({ s: `+${so(thang)}`, x, y, t: 0, co: kep(R * (m >= 1000 ? .1 : .075), 22, 60), mau: '#ffd23a' });
      const muon = Math.round(kep(10 + m / 60, 12, 44) * Math.max(.4, dh().hat)), n = Math.max(1, Math.min(muon, 140 - xu.length));
      if (xu.length >= 140 || giamDong()) dem.tong += thang;
      else for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = ngau(.3, 1) * R; xu.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - R * .2, t: 0, cho: .45 + i * .018, dai: ngau(.55, .75), cong: ngau(-.25, .25), pha: ngau(0, 6), tien: Math.floor(thang / n) + (i < thang % n ? 1 : 0) }); }
    }
    // May chu bao vien cua minh ha boss: dien cai chet (neu phong chua bao) roi xu bay ve
    function ha(v, thang) {
      if (dong) return;
      const b = v.b, m = b.f.m;
      if (!b.chet && !b.bo) khaiTu({ cid: b.cid, luc: gio() + 220 });
      const song_ = !b.bo && b.chet, x = kep(song_ ? b.x : v.x, 40, W - 40), y = kep(song_ ? b.y : v.y, 50, H - 60);
      if (song_ && !b.chet.no) b.chet.thang = (b.chet.thang ?? 0) + thang; else noXu(x, y, thang, m);
      window.sfx?.('hit', 6); if (m >= 600) window.sfx?.('bigwin');
      o.ha(); o.hud();
    }
    // ---- Sung may: 32 cho chia deu bon canh (dien thoai ve 22 cho dau), canh duoi chua rong quanh sung minh. Ai ngoi, sung gi, luc nao ban: PHONG_BOSS.gheMay ----
    const sanhSo = () => phongId === 'lon' ? 1 : 0;
    const demMay = () => window.PHONG_BOSS.dsMay(gio(), sanhSo()).length;
    function xepSung() {
      const ngang = W > H, n = ngang ? { d: 4, t: 12, c: 6 } : { d: 2, t: 4, c: 7 }; // d: moi ben canh duoi; t: canh tren; c: moi canh ben
      const s = Math.min(R * (ngang ? .08 : .1), 50), cho = [];
      const chua = Math.max(coSung() * 1.25, W * .2), rongD = W / 2 - chua; // canh duoi: tu mep toi vung chua
      for (let i = 0; i < n.d; i++) { const x = (i + .5) * rongD / n.d; cho.push([x, H - s * .55, -Math.PI / 2], [W - x, H - s * .55, -Math.PI / 2]); }
      const trai = ngang ? 130 : 100, phai = W - (ngang ? 220 : 150); // canh tren: giua o mat (trai) va bang xep (phai)
      for (let i = 0; i < n.t; i++) cho.push([trai + (phai - trai) * i / (n.t - 1), s * .58, Math.PI / 2]);
      const y0 = H * (ngang ? .27 : .22), y1 = H * (ngang ? .78 : .84);
      for (let i = 0; i < n.c; i++) { const y = y0 + (y1 - y0) * i / (n.c - 1); cho.push([s * .5, y, 0], [W - s * .5, y, Math.PI]); }
      // so cho ngoi trai deu cac canh: buoc 7 qua danh sach
      sungs = cho.map((_, i) => { const [x, y, g] = cho[i * 7 % cho.length]; return { i, x, y, s, g0: g, goc: g, giat: 0, nhip: bam(i * 3.7) * .2, dich: null, loai: -1, doi: 0, vao: 0, ra: 0, ten: '', co: null, muc: 0 }; });
    }
    function mayBan(dt, ds) {
      const toiDa = dh().tiet ? 80 : 170, luc = gio();
      for (const s of sungs) {
        const m = window.PHONG_BOSS.gheMay(s.i, luc, sanhSo());
        s.giat = Math.max(0, s.giat - dt * 9); s.doi = Math.max(0, s.doi - dt); s.vao = Math.max(0, s.vao - dt); s.ra = Math.max(0, s.ra - dt);
        if (s.co !== null) { // doi cho ngoi hay doi sung thi loe sang
          if (m.co && (!s.co || m.ten !== s.ten)) s.vao = .9; else if (!m.co && s.co) s.ra = .6; else if (m.co && m.sung !== s.loai) s.doi = 1.5;
        }
        s.co = m.co && !s.khach; s.ten = m.ten; s.loai = m.sung; s.muc = m.muc;
        if (!s.co || !ds.length) continue;
        if (!s.dich || !ds.includes(s.dich) || Math.random() < dt * .25) s.dich = ds.reduce((a, b) => { const q = (b.f.sieu ? 2 : 1.2 - b.mauCon) * (.4 + Math.random()); return q > a[1] ? [b, q] : a; }, [null, -1])[0];
        const b = s.dich; if (!b) continue;
        let d = Math.atan2(b.y - s.y, b.x - s.x) - s.goc; d = Math.atan2(Math.sin(d), Math.cos(d)); s.goc += d * Math.min(1, dt * 9);
        s.nhip -= dt;
        if (!m.ban || s.nhip > 0) { s.nhip = Math.max(0, s.nhip); continue; }
        s.nhip += 1 / m.nhip; s.giat = 1;
        if (dan.length < toiDa) { const x = s.x + Math.cos(s.goc) * s.s * .8, y = s.y + Math.sin(s.goc) * s.s * .8; dan.push({ may: 1, x, y, x0: x, y0: y, b, dx: ngau(-.28, .28), dy: ngau(-.28, .28), t: 0, dai: .26 + Math.random() * .16, s: s.loai, k: s.loai % 3 === 1 ? 1 : 0, vx: 1, vy: 0 }); }
      }
      const n = demMay() + soNguoi;
      if (n !== matCu) { matCu = n; const mat = bangEl.parentNode?.querySelector?.('#bsl-mat b'); if (mat) mat.textContent = so(n); }
    }

    // ---- Hieu ung sung: sanh Thuong sam set, sanh Lon boc chay, xi khoi. Tinh thang tu thoi gian, khong can luu hat ----
    const MAU_SUNG = [0xffc060, 0xffe070, 0xff9a90, 0xff80c8, 0xffd040, 0x5050ff, 0x30a0ff, 0x2070ff, 0x7060ff, 0x30d8ff]; // 0xBBGGRR theo tung sung
    function luaKhoi(x, y, s, g, k, i, manh) { // sung 5-9: lua phut o nong, khoi boc len
      if (k < 5 || dh().tiet >= 2 || giamDong()) return;
      const ux = Math.cos(g), uy = Math.sin(g), nl = dh().tiet ? 2 : 3;
      if (k !== 5) for (let j = 0; j < 2; j++) { const p = (t * .8 + j / 2 + i * .37) % 1; M.anh(M.cham, [0, 0, 64, 64], x + ux * s * .35 + Math.sin(t * 2 + i + j * 3) * s * .18, y + uy * s * .35 - p * s * 1.1, s * (.3 + p * .6), s * (.3 + p * .6), 0, .3 * (1 - p), false, 0x404448); }
      for (let j = 0; j < nl; j++) { const p = (t * 2.3 + j / nl + i * .53) % 1, lech = Math.sin(t * 11 + i * 5 + j * 2.4) * s * .14, xa = s * (.45 + p * .6 * manh); M.anh(M.cham, [0, 0, 64, 64], x + ux * xa - uy * lech, y + uy * xa + ux * lech - p * s * .15, s * .46 * (1 - p * .6), s * .62 * (1 - p * .5), g + Math.PI / 2, (1 - p) * .85, true, p < .35 ? 0x80f0ff : MAU_SUNG[k]); }
    }
    function set_(x, y, s, g, k, i, manh) { // sung 1-4 (va sung cuoi): tia set nhay quanh nong
      if (!((k >= 1 && k <= 4) || k === 9) || dh().tiet >= 2 || giamDong()) return;
      const nhip_ = Math.floor(t * 14 + i * 3), n = manh > 1 || k >= 3 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        if (manh <= 1 && bam(nhip_ * 3.1 + j + i) < .45) continue;
        const a = g + (bam(nhip_ + j * 7.7 + i) - .5) * 2.4, dai = s * (.55 + bam(nhip_ * 1.7 + j) * .55) * manh; let px = x + Math.cos(g) * s * .35, py = y + Math.sin(g) * s * .35;
        c.beginPath(); c.moveTo(px, py);
        for (let m = 1; m <= 4; m++) { const q = (bam(nhip_ * 5.3 + m * 2.9 + j + i) - .5) * s * .32; px += Math.cos(a) * dai / 4; py += Math.sin(a) * dai / 4; c.lineTo(px - Math.sin(a) * q, py + Math.cos(a) * q); }
        c.strokeStyle = k === 9 ? '#ffd84a88' : k === 3 ? '#c080ff88' : '#40c8ff88'; c.lineWidth = Math.max(2.5, s * .08); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke();
      }
    }

    // ---- Kich thuoc, may ve ----
    function dungMay() {
      M = null; gl2 = false;
      if (window.BOSS_GL) { try { M = window.BOSS_GL.tao(cv, { muot: document.documentElement.dataset.dohoa !== 'nhe' }); gl2 = !!M; } catch (e) { console.warn('boss-gl', e); } }
      if (!M) { let k = cv; if (cv.getContext('webgl2')) { k = cv.cloneNode(); cv.replaceWith(k); cv = k; } M = may2d(cv); }
      if (!M) return; // trinh duyet khong ve duoc canvas
      for (const k in tex) delete tex[k]; for (const k in T) delete T[k]; nen = nenCu = null; nenTen = '';
      for (const k of ['sung10', 'fx', 'xu', 'suong', 'tia']) M.taiHinh(A(`${k}.webp`)).then(x => T[k] = x).catch(() => 0);
      for (const b of bos.values()) { b.gl = null; b.urls = null; b.san = 0; b.dinh = []; napBoss(b); }
    }
    function datNen(k) {
      if (nenTen === k) return; nenTen = k; const may = M;
      M.taiHinh(A(`nen-${k}-${W > H ? 'ngang' : 'doc'}.webp`)).then(x => { if (dong || may !== M || nenTen !== k) return; if (nenCu) M.boHinh(nenCu); nenCu = nen; nen = x; nenMo = nenCu ? 0 : 1; }).catch(() => { nenTen = ''; });
    }
    function do_() {
      const w2 = Math.round(cv2.clientWidth || cv2.getBoundingClientRect().width), h2 = Math.round(cv2.clientHeight || cv2.getBoundingClientRect().height), d = window.DH?.dpr() ?? Math.min(window.devicePixelRatio || 1, 1.5);
      if (!w2 || !h2 || (w2 === W && h2 === H && d === dpr)) return;
      const doi = (w2 > h2) !== (W > H); W = w2; H = h2; dpr = d; R = Math.min(W, H * 1.35); cv2.width = W * dpr; cv2.height = H * dpr; xepSung(); if (doi) nenTen = '';
    }

    // ---- Vong tinh ----
    function buoc(dt) {
      t += dt; nhip -= dt; giat = Math.max(0, giat - dt * 7); rung = Math.max(0, rung - dt * 1.7);
      for (const k in ky) { const q = ky[k]; if (q.con > 0) q.con = Math.max(0, q.con - dt); else q.hoi = Math.max(0, q.hoi - dt); }
      const nay = gio();
      // Dong (tu 3 con tren man, hay co boss sieu cap giua man cung con khac): thu nhe 10% cho doc ro tung con
      const dang = [...bos.values()].filter(b => !b.chet && b.san && b.x > 0 && b.x < W); dongSan = dang.length >= 3 || (dang.length > 1 && dang.some(b => b.f.sieu));
      for (const b of [...bos.values()]) {
        diChuyen(b, dt);
        const g = b.gl;
        if (!b.chet) { if (g) { g.quayThem = b.quay; g.mo = b.a; g.buoc(dt * b.nhanh, b.vx, b.vy); g.mauCon = b.mauCon; } }
        else { // chet: 0-.16 dung hinh va loe, .16-.55 giat du, nut; .55 no + vo man hinh; tan dan
          const k = (nay - b.chet.luc) / 1000; if (k < 0) { g?.buoc(dt, b.vx, b.vy); continue; } b.het = k;
          if (g) { g.buoc(0, b.vx, b.vy); if (!giamDong()) { g.loe = k < .16 ? 1 - k / .16 * .6 : Math.max(0, .4 - (k - .16)); if (k > .12) { g.t += dt * 1.3; g.h = Math.sin(k * 46) * .5; } rung = Math.max(rung, k < .5 ? k * .7 : 0); } g.mauCon = .0001; g.tan = giamDong() ? kep(k / .6, 0, 1) : kep((k - .5) / .7, 0, 1); }
          if (!b.chet.bao) { b.chet.bao = 1; const y = b.y - b.cao * .3; chu.push({ s: b.chet.chiMang ? 'CHÍ MẠNG!' : 'KẾT LIỄU!', x: b.x, y, t: 0, co: Math.min(R * .1, W * .095), mau: b.chet.chiMang ? '#ff5a3a' : '#ffd23a' }, { s: `−${Math.max(1, Math.round(b.chet.mau * 100))}%`, x: b.x, y: y + R * .09, t: 0, co: Math.min(R * .065, W * .07), mau: '#fff2c8' }); window.sfx?.('wave'); }
          if (k > .55 && !b.chet.no) { b.chet.no = 1; khe = b; if (b.chet.thang) noXu(kep(b.x, 40, W - 40), kep(b.y, 50, H - 60), b.chet.thang, b.f.m); }
          if (k > 1.35) { boSan(b); bos.delete(b.cid); }
        }
      }
      // Sung xoay theo tay / muc tieu
      const m = khoa && !khoa.chet ? khoa : giu && diem ? diem : tu ? mucTieu() : diem;
      if (m) goc += (huongToi(m.x, m.y) - goc) * Math.min(1, dt * 18);
      if ((giu || tu) && nhip <= 0) banMot();
      const ds = song(); khachBan(dt, ds); mayBan(dt, ds);
      const U = Math.sqrt(W * H);
      for (const a of dan) {
        a.t += dt;
        if (a.may) { // dan trang tri cua dam dong: bay toi mot cho tren than boss
          const b = a.b, k = a.t / a.dai; if (b.bo) { a.het = true; continue; }
          const bx = b.x + a.dx * b.rong, by = b.y + a.dy * b.cao; a.x = a.x0 + (bx - a.x0) * k; a.y = a.y0 + (by - a.y0) * k; a.vx = bx - a.x0; a.vy = by - a.y0;
          if (k >= 1) { a.het = true; const manh = ++demTrung % 3 === 0; if (manh && !b.chet) trungHinh(b, bx, by, Math.atan2(a.vy, a.vx), .3); if (manh && fx.length < 50) fx.push({ loai: 'no', hang: a.k === 1 ? 1 : 0, x: bx, y: by, c: R * .078, t: 0, thoi: .24, quay: ngau(0, 6.3) }); }
          continue;
        }
        const q = a.dich && !a.dich.chet && !a.dich.bo ? a.dich : ky.duoi.con > 0 && !a.nham?.chet ? ds.slice().sort((p, r) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(r.x - a.x, r.y - a.y))[0] : null;
        if (q) { if (!a.dich) a.nham = q; const h = Math.atan2(q.y - a.y, q.x - a.x), v = U * 1.9; let d = h - Math.atan2(a.vy, a.vx); d = Math.atan2(Math.sin(d), Math.cos(d)); const moi = Math.atan2(a.vy, a.vx) + kep(d, -dt * 9, dt * 9); a.vx = Math.cos(moi) * v; a.vy = Math.sin(moi) * v; }
        for (let k = 0; k < 4 && !a.het; k++) {
          a.x += a.vx * dt / 4; a.y += a.vy * dt / 4;
          const n = a.nham;
          // Truot thi nay tuong, bay toi khi trung; sau khi nay khong con tinh boss da guc (chi tim boss con song)
          if (a.x < 3 || a.x > W - 3 || a.y < 3 || a.y > H - 3) nayTuong(a);
          const b = n?.chet && trong(n, a.x, a.y) ? n : a.dich && !a.dich.chet && !a.dich.bo ? (trong(a.dich, a.x, a.y) ? a.dich : null) : taiDiem(a.x, a.y); // da khoa: dan xuyen qua con khac
          if (b) { a.het = true; trungDan(b, a); }
        }
        // khong het han: chip chi tru khi trung; dong man, doi sanh thi bo dan va nha cho giu
      }
      dan = dan.filter(a => !a.het);
      // Tia lua o cho hong khi mau duoi 50%
      for (const b of ds) if (b.mauCon < .5 && b.gl && Math.random() < dt * 14 * (1 - b.mauCon) && hat.length < 150) { const p = b.gl.diem(b.dinh[Math.floor(Math.random() * 6)]); hat.push({ x: p[0], y: p[1], vx: ngau(-30, 30), vy: ngau(-110, -40), mau: 0x40b0ff, t: 0, s: .9, r: R * .012, lua: 1 }); }
      for (const q of fx) q.t += dt; fx = fx.filter(q => q.t < q.thoi);
      for (const q of hat) { q.t += dt; if (!q.lua) { q.vx *= 1 - dt * 3; q.vy = q.vy * (1 - dt * 3) + R * 1.1 * dt; } q.x += q.vx * dt; q.y += q.vy * dt; } hat = hat.filter(q => q.t < q.s);
      for (const q of chu) q.t += dt; chu = chu.filter(q => q.t < 1.6);
      if (baoVao && (baoVao.t += dt) > 2.2) baoVao = null;
      if (sieuBao && (sieuBao.t += dt) > 3.5) sieuBao = null;
      for (const b of ds) if (b.f.sieu && b.a < .9 && (nay - b.t0) > b.dai / 2) for (let i = 0; i < 2 && hat.length < 150; i++) hat.push({ x: b.x + ngau(-.4, .4) * b.rong, y: b.y + ngau(-.4, .4) * b.cao, vx: ngau(-40, 40), vy: ngau(-90, -20), r: ngau(2, 5), t: 0, s: .9, lua: 1, mau: 0xffe0a0 }); // tan bien
      const g = cung(); let toi = false;
      for (const q of xu) {
        q.t += dt;
        if (q.t < q.cho) { const ham = Math.max(0, 1 - dt * 4); q.vx *= ham; q.vy = q.vy * ham + R * 1.1 * dt; q.x += q.vx * dt; q.y += q.vy * dt; continue; }
        q.x0 ??= q.x; q.y0 ??= q.y;
        const k = Math.min(1, (q.t - q.cho) / q.dai), e = k * k * (.35 + .65 * k), cx = (q.x0 + g.x) / 2 + q.cong * W, cy = Math.min(q.y0, g.y) - Math.abs(q.cong) * H * .5;
        q.x = (1 - e) ** 2 * q.x0 + 2 * (1 - e) * e * cx + e * e * g.x; q.y = (1 - e) ** 2 * q.y0 + 2 * (1 - e) * e * cy + e * e * g.y;
        if (k >= 1) { q.het = true; dem.tong += q.tien; dem.tat = 0; toi = true; tia(g.x, g.y - coSung() * .2, 0x8ae0ff, 2); }
      }
      if (toi) { xu = xu.filter(q => !q.het); window.sfx?.('chip'); o.hud(); }
      if (dem.tong) { dem.hien = Math.min(dem.tong, dem.hien + Math.max((dem.tong - dem.hien) * dt * 10, dt * 60)); if (!xu.length && dem.hien === dem.tong && (dem.tat += dt) > 2.5) dem = { tong: 0, hien: 0, tat: 0 }; }
      const lon = [...bos.values()].filter(b => !b.chet && !b.f.sieu).sort((a, b) => (b.t0 + b.dai - nay > 3500) - (a.t0 + a.dai - nay > 3500) || b.K.co - a.K.co)[0]; if (lon) datNen(lon.K.nen); else if (!nenTen) datNen('bien');
      nenMo = Math.min(1, nenMo + dt * 1.8);
      donLuoi();
    }

    // ---- Ve san (WebGL2 hay 2D, cung lenh) ----
    const oFx = (cot, hang_, x, y, co, quay = 0, a = 1, cao = co, mau) => T.fx && M.anh(T.fx, [cot * 200, hang_ * 200, 200, 200], x, y, co, cao, quay, a, true, mau);
    function veNen(rx, ry) {
      const ve = (x, a) => { const k = Math.max(W / x.w, H / x.h) * 1.05; M.anh(x, [0, 0, x.w, x.h], W / 2 + Math.sin(t * .13) * W * .015 + rx * .5, H / 2 + Math.cos(t * .1) * H * .012 + ry * .5, x.w * k, x.h * k, 0, a); };
      if (nenCu && nenMo < 1) ve(nenCu, 1); if (nen) ve(nen, nenMo);
      const k = nenTen || 'bien', tiet = dh().tiet, tg = giamDong() ? 0 : t;
      if (tiet >= 2) return;
      if (T.tia && !tiet && k !== 'tran') M.anh(T.tia, [0, 0, T.tia.w, T.tia.h], W * (k === 'bien' ? .3 : .5), H * .55, W * 1.4, H * 1.2, Math.sin(tg * .22) * .1, .22 + .1 * Math.sin(tg * .7), true, SUONG[k]);
      if (T.suong) for (const [y, v, a] of [[.62, 9, .16], [.78, -14, .2]]) { const ca = H * .26, rg = Math.max(W, ca * 4), lx = ((tg * v) % rg + rg) % rg; for (const q of [lx - rg / 2, lx + rg / 2, lx - rg * 1.5]) M.anh(T.suong, [0, 0, T.suong.w, T.suong.h], q, H * y, rg, ca, 0, a, false, SUONG[k]); }
      const [mau, huong, cong] = HAT_NEN[k], n = Math.round((tiet ? 10 : 24) * (W > 700 ? 1.4 : 1));
      for (let i = 0; i < n; i++) {
        const p = (i * .6180339) % 1, q = (i * .7548776) % 1, xa = (i * .5698403) % 1, v = .035 + xa * .085, y = (((q + huong * tg * v) % 1 + 1) % 1) * (H + 30) - 15, x = p * W + Math.sin(tg * (.5 + p) + i) * (10 + xa * 16), r = 3 + xa * xa * 10;
        M.anh(M.cham, [0, 0, 64, 64], x, y, r, r, 0, .25 + .45 * xa, cong, mau);
      }
    }
    function veBoss(b, rx, ry) {
      const x = b.x + rx, y = b.y + ry;
      if (b.K.dat && !b.chet?.no) M.anh(M.cham, [0, 0, 64, 64], x, y + b.cao * .36, b.rong * 1.1, b.cao * .5, 0, .75, false, 0); // bong tiep dat
      if (b.K.bong && !b.chet?.no) M.anh(M.cham, [0, 0, 64, 64], x + b.rong * .06, H - R * .13, b.rong * .85, b.rong * .16, 0, .5, false, 0); // bay cao: bong nam duoi dat
      if (ky.bang.con > 0 && !b.chet) M.anh(M.cham, [0, 0, 64, 64], x, y, b.rong * 1.15, b.cao * 1.15, 0, .35, true, 0xffc85a);
      // Boss tong am (lua, vang) tren nen lua/vang bi chim: quang toi sau lung va (may ve luoi) vien sang lanh; khong doi hinh goc
      const am = b.K.am && (nenTen === 'lua' || nenTen === 'vang') && !b.chet;
      const toi = am ? .72 : b.K.toi === nenTen && !b.chet ? .45 : 0; // Ca Tre trong suot tren nen tuyet trang: chi can quang toi
      if (toi) M.anh(M.cham, [0, 0, 64, 64], x, y, b.rong * 1.35, b.cao * 1.4, 0, toi, false, 0);
      if (b.f.sieu && !b.chet) for (let i = 0; i < 2; i++) M.anh(M.cham, [0, 0, 64, 64], x, y, b.rong * (1.5 - i * .6), b.rong * (1.1 - i * .4) * (1 + .08 * Math.sin(t * 5)), Math.sin(t * .6) * .3, .34 * b.a, true, b.ten === 'nganho' ? 0xffd0a0 : 0x30c0ff); // hao quang boss sieu cap
      if (b.gl) { Object.assign(b.gl, { x, y, rong: b.rong, vien: am ? 1 : 0 }); b.gl.ve(); return; }
      const dai = b.d ?? DAI[b.ten], lat = -(Math.abs(b.mat) < .12 ? (b.mat < 0 ? -.12 : .12) : b.mat), nghieng = kep(b.vy, -1, 1) * .12 * -lat * (b.K.dat ? .2 : 1) + (b.quay || 0);
      const bx = x + b.lx, by = y + b.ly, a = b.chet ? kep(1.3 - b.het, 0, 1) : b.a ?? 1;
      if (!dai) { const h = tex[b.urls?.[0]]?.t; if (h) { const tho = 1 + Math.sin(b.t * 2.2) * .02; M.anh(h, [0, 0, h.w, h.h], bx, by + Math.sin(b.t * 1.7) * b.cao * .025, b.rong * lat, b.rong * h.h / h.w * tho, nghieng, a); if (b.loe > 0) M.anh(h, [0, 0, h.w, h.h], bx, by, b.rong * lat, b.rong * h.h / h.w, nghieng, b.loe * .6, true); } return; }
      const hu = b.chet && b.het >= 0 && tex[b.urls?.[1]]?.t;
      // boss ve lai co dai trung don 20 khung: chay mot luot 0,8 giay, ban lien tuc thi cach nhau it nhat 1,6 giay
      const qua = b.t - (b.tr ?? -9), dau = !b.chet && DAI[b.ten].ti && qua < .8 && tex[b.urls?.[2]]?.t;
      const ten = hu ? 'ha' : dau ? 'dau' : 'di', h = hu || dau || tex[b.urls?.[0]]?.t; if (!h) return;
      const [cot, n, cw, ch, rs = 1, lx = 0, ly = 0] = dai[ten], k = ten === 'ha' ? Math.min(n - 1, Math.floor(b.het / 1.35 * n)) : ten === 'dau' ? Math.min(n - 1, Math.floor(qua / .8 * n)) : giamDong() ? 0 : Math.floor(b.t * (b.f.m >= 1500 ? 20 : 25)) % n;
      const rong = b.rong * rs, cao = rong * ch / cw, o_ = [(k % cot) * cw, Math.floor(k / cot) * ch, cw, ch], cx = bx + b.rong * lx * lat, cy = by + b.rong * ly;
      M.anh(h, o_, cx, cy, rong * lat, cao, nghieng, hu ? 1 : a);
      if (b.loe > 0 && !b.chet) M.anh(h, o_, cx, cy, rong * lat, cao, nghieng, b.loe * .55, true); // loe trung dan
      const X = dai.xu, xuT = X && tex[b.urls?.[2]]?.t;
      if (xuT) { const [px, py] = X.di[ten === 'di' ? k : 0], r = b.rong * X.w; M.anh(xuT, [0, 0, xuT.w, xuT.h], bx + b.rong * px * lat, by + b.rong * py + (b.chet ? b.rong * .5 * b.het * b.het : 0), r * (Math.sign(lat) || 1), r * xuT.h / xuT.w, 0, b.chet ? kep(1 - b.het, 0, 1) : 1); } // dong xu khong bao gio lat chu
    }
    function ve(dt) {
      const may = M; may.moKhung(W, H, dpr);
      const r_ = giamDong() ? 0 : rung * rung * 26, rx = (bam(t * 91) - .5) * r_, ry = (bam(t * 57) - .5) * r_;
      veNen(rx, ry);
      for (const b of [...bos.values()].sort((a, b) => (a.f.sieu ?? 0) - (b.f.sieu ?? 0) || b.K.co - a.K.co)) if (b.san) veBoss(b, rx, ry); // con to ve truoc; boss sieu cap ve tren cung
      const veS = (x, y, s, g, gi, k, a) => T.sung10 && M.anh(T.sung10, [(k % 5) * 220, Math.floor(k / 5) * 300, 220, 300], x - Math.cos(g) * gi * s * .12, y - Math.sin(g) * gi * s * .12, s * 1.3, s * 1.773, g + Math.PI / 2, a);
      for (const s of sungs) { // lop sang truoc (cung mot tam cham): cho trong, vua vao, vua ra, vua doi sung, loe nong
        if (!s.co && !s.khach) M.anh(M.cham, [0, 0, 64, 64], s.x, s.y, s.s * .9, s.s * .9, 0, .22, true, 0x808080);
        if (s.doi > 0) { const k = 1 - s.doi / 1.5; M.anh(M.cham, [0, 0, 64, 64], s.x, s.y, s.s * (1.4 + k * 2.4), s.s * (1.4 + k * 2.4), 0, 1 - k, true, 0x40d8ff); M.anh(M.cham, [0, 0, 64, 64], s.x, s.y, s.s * 1.3, s.s * 1.3, 0, 1 - k, true, MAU_SUNG[s.loai]); }
        if (s.vao > 0) M.anh(M.cham, [0, 0, 64, 64], s.x, s.y, s.s * (1 + s.vao * 2.5), s.s * (1 + s.vao * 2.5), 0, s.vao, true, 0xa0ffb0);
        if (s.ra > 0) M.anh(M.cham, [0, 0, 64, 64], s.x, s.y, s.s * (2.2 - s.ra * 2), s.s * (2.2 - s.ra * 2), 0, s.ra, true, 0x4060ff);
        if (s.giat > .2) M.anh(M.cham, [0, 0, 64, 64], s.x + Math.cos(s.goc) * s.s * .75, s.y + Math.sin(s.goc) * s.s * .75, s.s * .7, s.s * .7, 0, s.giat * .8, true, MAU_SUNG[s.loai]);
      }
      for (const s of sungs) if (s.co) veS(s.x, s.y, s.s * (1 + .08 * (s.loai % 5)) * (1 + .45 * Math.sin(Math.PI * Math.min(1, s.doi / 1.5)) * (s.doi > 0) - .6 * s.vao), s.goc, s.giat, Math.max(0, s.loai), .97);
      for (const s of sungs) if (s.co) luaKhoi(s.x, s.y, s.s, s.goc, s.loai, s.i, 1);
      for (const q of khach.values()) if (q.ghe && q.y) { const s = q.ghe, co = s.s * 1.5; M.anh(M.cham, [0, 0, 64, 64], q.x, q.y, co * 2.1, co * 2.1, 0, .6, true, 0x30b0ff); veS(q.x, q.y, co, q.goc, q.giat, q.sung, 1); luaKhoi(q.x, q.y, co, q.goc, q.sung, s.i, 1); }
      const g = cung(), S = coSung(), cap = o.cap(), sg = o.sung();
      M.anh(M.cham, [0, 0, 64, 64], g.x, g.y, S * 2.4, S * 1.5, 0, .5, true, [0xff66b0, 0x8af03c, 0x3ac2ff][cap]);
      veS(g.x, g.y, S * (1 + .06 * (sg % 5)), goc, giat, sg, 1); luaKhoi(g.x, g.y, S, goc, sg, 99, 1.5);
      for (const a of dan) { const gc = Math.atan2(a.vy, a.vx) + Math.PI / 2, co = R * (a.khach ? .095 : a.may ? .06 : .13); M.anh(M.cham, [0, 0, 64, 64], a.x, a.y, co * (a.may ? .9 : .8), co * (a.may ? 2.2 : 1.7), gc, a.may ? .6 : .85, true, MAU_SUNG[a.s]); }
      for (const a of dan) { const gc = Math.atan2(a.vy, a.vx) + Math.PI / 2, k = a.may ? a.k : a.cap, co = R * (a.khach ? .095 : a.may ? .06 : .13); oFx(0, k === 1 ? 1 : 0, a.x, a.y, co, gc, 1, co * (a.may ? 3 : 2.2), !a.may && k === 1 ? 0x70ffa0 : undefined); }
      for (const q of fx) { const k = q.t / q.thoi;
        if (q.loai === 'no') oFx(1 + Math.min(3, Math.floor(k * 4)), q.hang, q.x, q.y, q.c * (.7 + k * .5), q.quay, 1 - k * k);
        else if (q.loai === 'nong') oFx(Math.min(5, Math.floor(k * 6)), 3, q.x + Math.cos(q.goc) * q.c * .1, q.y + Math.sin(q.goc) * q.c * .1, q.c * .8, q.goc + Math.PI);
        else if (q.loai === 'chum') oFx(1 + Math.min(6, Math.floor(k * 7)), 2, q.x, q.y, q.c * (.8 + k * .4), 0, 1 - k * k); }
      for (const q of hat) { const v = Math.hypot(q.vx, q.vy); M.anh(M.cham, [0, 0, 64, 64], q.x, q.y, q.r * 2, q.r * 2 + v * .045, Math.atan2(q.vy, q.vx) + Math.PI / 2, 1 - q.t / q.s, true, q.mau); }
      const cx = Math.max(20, R * .065);
      if (T.xu) for (const q of xu) M.anh(T.xu, [(Math.floor(t * 14 + q.pha) % 6) * 96, 0, 96, 96], q.x, q.y, cx, cx);
      if (khe) { // boss no: lua, tia, roi chup khung vua ve thanh kinh vo. Hai cai chet cach nhau duoi 3 giay thi cai sau chi no
        const b = khe; khe = null;
        if (!giamDong()) {
          oFx(2, 0, b.x, b.y, b.rong * 1.1, 0, .6); const gan = gio() - dongKinh < 3000;
          if (!gan) { dongKinh = gio(); M.vo(b.x, b.y, b.chet.hat); if (!gl2) nut = { x: b.x, y: b.y, hat: b.chet.hat, t: 0 }; }
          rung = 1;
          for (let i = 0; i < 46 && hat.length < 150; i++) { const p = b.gl ? b.gl.diem(b.dinh[i % 40]) : [b.x + ngau(-.35, .35) * b.rong, b.y + ngau(-.35, .35) * b.cao], a = Math.atan2(p[1] - b.y, p[0] - b.x), v = R * ngau(.5, 2); hat.push({ x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - R * .3, mau: 0x5ac8ff, t: 0, s: ngau(.6, 1.3), r: R * .013 }); }
          fx.push({ loai: 'chum', x: b.x, y: b.y, c: b.rong, t: 0, thoi: .8 });
        }
      }
      M.veKinh(dt); M.xaLo();
    }

    // ---- Lop chu (canvas rieng, ngoai phan vo): thanh mau, ten, so chu, vong ngam ----
    function chuVien(s, x, y, co, mau) { c.font = `900 ${co}px system-ui,sans-serif`; const w = c.measureText(s).width; x = kep(x, w / 2 + 6, Math.max(w / 2 + 7, W - w / 2 - 6)); c.lineWidth = co * .16; c.strokeStyle = '#2a0800'; c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y); }
    function veChu(dt) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.lineJoin = 'round';
      if (nut && (nut.t += dt) < .9) { c.save(); c.strokeStyle = '#cff4ff'; c.globalAlpha = .8 * (1 - nut.t / .9); c.lineWidth = 1.5; for (let i = 0; i < 14; i++) { let a = i / 14 * 6.283 + bam(nut.hat + i), x = nut.x, y = nut.y; c.beginPath(); c.moveTo(x, y); for (let j = 1; j < 5; j++) { a += (bam(nut.hat + i * 7 + j) - .5) * .6; x += Math.cos(a) * R * .22; y += Math.sin(a) * R * .22; c.lineTo(x, y); } c.stroke(); } c.restore(); } else nut = null;
      // O da chiem: bang sat thuong o goc tren; hai thanh gan nhau thi day xuong, khong de len nhau
      const r0 = cv2.getBoundingClientRect(), cho_ = [...cv2.parentNode.querySelectorAll('.bsl-phong, .bsl-mat'), ...(cv2.closest('dialog')?.querySelectorAll('#pcNut') ?? [])].map(e => { const r = e.getBoundingClientRect(); return [r.left - r0.left, r.top - r0.top, r.width, r.height]; });
      for (const b of bos.values()) {
        if (!b.san || b.chet?.no || b.x < -b.rong * .3 || b.x > W + b.rong * .3) continue;
        b.mauHien += (b.mauCon - b.mauHien) * Math.min(1, dt * 9); b.mauTre += (b.mauHien - b.mauTre) * Math.min(1, dt * (b.chet ? 6 : 1.6));
        const w = kep(b.rong * .62, 120, 280), h = 11, x = kep(b.x, w / 2 + 8, W - w / 2 - 8) - w / 2, lo = b.mauCon < .25, mh = Math.max(b.chet ? 0 : 3 / w, b.mauHien);
        let y = kep(b.y - b.cao * .5 - 8, 24, H - coSung() - 40);
        for (let v = 0; v < 4; v++) for (const [a, by, e, cao = 34] of cho_) if (x < a + e + 8 && x + w > a - 8 && y - 18 < by + cao && y + h + 16 > by) y = by + cao + 20;
        cho_.push([x, y - 18, w, h + 34]);
        c.font = '800 13px system-ui'; c.lineWidth = 3; c.strokeStyle = '#000c'; const he = `×${b.f.m}`;
        c.textAlign = 'right'; c.fillStyle = '#ffd24a'; c.strokeText(he, x + w, y - 6); c.fillText(he, x + w, y - 6);
        c.textAlign = 'left'; c.fillStyle = '#ffe9b8'; const toiDa = w - c.measureText(he).width - 8; c.strokeText(b.f.ten, x, y - 6, toiDa); c.fillText(b.f.ten, x, y - 6, toiDa);
        c.fillStyle = '#000b'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#fff3d0'; c.fillRect(x, y, w * b.mauTre, h);
        const mau = b.mauHien > .5 ? ['#7dffa0', '#169a4a'] : b.mauHien > .25 ? ['#ffe07a', '#d98a10'] : ['#ff8a6a', '#c81e10'];
        c.fillStyle = mau[1]; c.fillRect(x, y, w * mh, h); c.fillStyle = mau[0]; c.fillRect(x, y, w * mh, 3.5); c.fillStyle = '#0008'; for (let i = 1; i < 10; i++) c.fillRect(x + w * i / 10, y, 1, h);
        c.strokeStyle = lo ? `rgb(255,${Math.round(120 + 80 * Math.sin(t * 9))},60)` : '#d9a63a'; c.lineWidth = 1.5; c.strokeRect(x - 2, y - 2, w + 4, h + 4);
        const pt = b.mauCon * 100, s = b.chet && b.het > 0 ? '0%' : pt < 1 ? '<1%' : Math.floor(pt) + '%';
        c.font = '800 10px system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2.5; c.strokeText(s, x + w / 2, y + 9); c.fillText(s, x + w / 2, y + 9);
      }
      c.textAlign = 'center';
      for (const s of sungs) if (s.co && (s.doi > 0 || (s.giat > .5 && s.i % 2 === 0))) set_(s.x, s.y, s.s, s.goc, s.loai, s.i, s.doi > 0 ? 1.4 : 1);
      // Muc dan cua tung may: nhin la biet no vua doi sung
      for (const s of sungs) {
        if (!s.co) continue;
        const moi = s.doi > 0, co = moi ? 11 + 7 * Math.min(1, s.doi) : 9, y = s.y + (s.g0 === Math.PI / 2 ? s.s * .75 : -s.s * .6), x = kep(s.x, moi ? 24 : 14, W - (moi ? 24 : 14));
        c.font = `900 ${co}px system-ui,sans-serif`; c.lineWidth = moi ? 3.5 : 2.5; c.strokeStyle = '#000d'; c.fillStyle = moi ? '#ffe23a' : '#d8cfb8'; const chu_ = (moi ? '⟳ ' : '') + gon(s.muc); c.strokeText(chu_, x, y); c.fillText(chu_, x, y);
      }
      // Ten va muc dan cua nguoi that khac (the vang); hai the canh nhau so le cao thap
      for (const q of khach.values()) {
        const s = q.ghe; if (!s || !q.y) continue;
        c.beginPath(); c.arc(q.x, q.y, s.s * .72, 0, 6.2832); c.strokeStyle = '#ffd24a'; c.lineWidth = 2; c.stroke(); // vong vang: day la nguoi that
        c.font = '800 10px system-ui,sans-serif';
        const muc = gon(window.PHONG_BOSS.SANH[Math.floor(q.sung / 5)].muc[q.sung % 5]), chu_ = `${q.ten} · ${muc}`, ngoai = Math.abs(s.x - W / 2) > W * .36;
        const w = Math.min(c.measureText(chu_).width, 100) + 12, x = kep(s.x, w / 2 + 3, W - w / 2 - 3), y = q.y - s.s * 1.45 - (ngoai ? 19 : 0);
        c.fillStyle = '#170e03e6'; c.strokeStyle = '#ffd24a'; c.lineWidth = 1.5; c.beginPath(); c.rect(x - w / 2, y - 11, w, 16); c.fill(); c.stroke();
        c.fillStyle = '#ffe9a0'; c.fillText(chu_, x, y + 1, 100);
      }
      set_(cung().x, cung().y, coSung(), goc, o.sung(), 99, 1.4);
      veNgam();
      // Muc dan duoi sung
      const g = cung(), S = coSung(), s = gon(o.muc()); c.font = `900 ${Math.max(13, S * .16)}px system-ui,sans-serif`; const rw = c.measureText(s).width + 22, rh = Math.max(20, S * .22);
      c.fillStyle = '#120a04e0'; c.strokeStyle = '#e8b648'; c.lineWidth = 2; c.beginPath(); c.rect(g.x - rw / 2, H - rh - 3, rw, rh); c.fill(); c.stroke(); c.fillStyle = '#ffe38a'; c.fillText(s, g.x, H - rh * .28 - 3);
      for (const q of chu) { const k = q.t / 1.6, z = q.t < .12 ? 2.2 - q.t / .12 * 1.2 : 1; c.globalAlpha = kep((1 - k) * 3, 0, 1); chuVien(q.s, kep(q.x, W * .25, W * .75), kep(q.y, 90, H * .7) - k * 24, q.co * (giamDong() ? 1 : z), q.mau); }
      c.globalAlpha = 1;
      const sieu = [...bos.values()].find(b => b.f.sieu && !b.chet), con_ = sieu ? Math.ceil((sieu.t0 + sieu.dai - gio()) / 1000) : 0;
      if (sieuBao) { const k = sieuBao.t / 3.5, co = kep(R * .075, 24, 52) * (sieuBao.t < .25 ? 2 - sieuBao.t * 4 : 1 + .05 * Math.sin(t * 12)); c.globalAlpha = kep((1 - k) * 4, 0, 1); chuVien(`⚡ ${sieuBao.s} XUẤT HIỆN ⚡`, W / 2, H * .2, Math.min(co, W * .062), '#ffe23a'); chuVien(sieuBao.phu, W / 2, H * .2 + co * 1.15, co * .6, '#ff7a4a'); c.globalAlpha = 1; }
      if (con_ > 0) chuVien(`${sieu.f.ten} tan biến sau ${con_}s`, W / 2, H - coSung() * 1.35, kep(R * .036, 13, 22) * (con_ <= 5 ? 1 + .25 * Math.abs(Math.sin(t * 6)) : 1), con_ <= 5 ? '#ff5a3a' : '#bfefff');
      if (dem.tong) chuVien(`+${so(dem.hien)}`, W / 2, H - coSung() * 1.7, kep(R * .055, 18, 40), '#ffd23a');
      if (baoVao && !sieuBao) { const k = baoVao.t / 2.2, y = H * .17, co = kep(R * .055, 18, 40); c.globalAlpha = kep(Math.min(k * 8, (1 - k) * 4), 0, 1); chuVien(baoVao.s, W / 2, y, co, '#ffd23a'); chuVien(baoVao.phu, W / 2, y + co * 1.05, co * .85, '#fff2c8'); c.globalAlpha = 1; }
    }
    function veNgam() {
      if (khoa && !khoa.chet && !khoa.bo) vongNgam(khoa.x, khoa.y, Math.min(khoa.rong, khoa.cao) * .34, '#ff4a3a');
      if (ky.ngam.con <= 0) return;
      // Thien nhan: duong ngam toi het san va vong ngam tren con se trung
      const g = cung(), x0 = g.x + Math.cos(goc) * nongDai(), y0 = g.y + Math.sin(goc) * nongDai(), { x, y, b } = tren(x0, y0, goc);
      c.save(); c.strokeStyle = b ? '#ff6a4a' : '#7df0ff'; c.lineWidth = 2; c.setLineDash([10, 8]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); c.restore();
      if (b) vongNgam(x, y, R * .07, '#ff6a4a');
    }
    function vongNgam(x, y, r, mau) { c.save(); c.translate(x, y); c.rotate(t * 1.6); c.strokeStyle = mau; c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, .3, 1.25); c.stroke(); c.beginPath(); c.moveTo(r * .7, 0); c.lineTo(r * 1.25, 0); c.stroke(); c.rotate(1.571); } c.restore(); }

    function khung(luc) {
      if (dong) return false;
      do_(); if (!W || !M) return;
      if (M.hong()) { const k = cv.cloneNode(); cv.replaceWith(k); cv = k; for (const b of bos.values()) b.gl = null; dungMay(); return; } // mat ngu canh WebGL: dung lai san
      const dt = kep((luc - truoc) / 1000, 0, .05); truoc = luc;
      buoc(dt); ve(dt); veChu(dt); o.ky(ky);
    }
    // Boss Lon ve 60 khung/giay ca o muc Vua (bot hat chu khong bot nhip); chi Nhe, Rat nhe moi 30
    const hz = () => dh().tiet >= 2 ? 30 : 60;
    function bat() {
      truoc = performance.now();
      if (window.DH?.vong) { raf = window.DH.vong(khung, hz); return; }
      const chay = luc => { if (dong) return; raf = requestAnimationFrame(chay); khung(luc); }; raf = requestAnimationFrame(chay);
    }
    function ngung() { giu = false; if (tu) { tu = false; o.tu(false); } }
    const toaDo = e => { const r = cv2.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    // Cham, giu de ban lien; re ngon tay thi nong xoay theo. Che do khoa: cham boss de khoa, sung tu bam theo
    cv2.onpointerdown = e => {
      e.preventDefault(); if (!W) return; cv2.setPointerCapture?.(e.pointerId); diem = toaDo(e);
      if (coKhoa) { const b = taiDiem(diem.x, diem.y); if (b) khoa = b; }
      giu = true; goc = huongToi((khoa ?? diem).x, (khoa ?? diem).y); if (nhip <= 0 && M) banMot();
    };
    cv2.onpointermove = e => { if (giu || e.pointerType === 'mouse') diem = toaDo(e); };
    cv2.onpointerup = cv2.onpointercancel = cv2.onlostpointercapture = () => { giu = false; };
    cv2.oncontextmenu = e => e.preventDefault();
    cv2.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); const b = mucTieu(); if (b && M) { diem = { x: b.x, y: b.y }; goc = huongToi(b.x, b.y); giu = true; if (nhip <= 0) banMot(); giu = false; } };
    queueMicrotask(() => { if (dong) return; dungMay(); if (!M) return o.noi('Máy này không vẽ được sân.'); noiPhong(goc_.phong); bat(); });
    return {
      ha, ngung, hud: () => o.hud(), noi: s => o.noi(s),
      // May chu tu choi ca loat vi boss khong con trong phong (khong tru chip): bo dan dang bay, noi lai de lay san moi
      lamLai() { for (const a of dan) if (!a.may) bay -= a.muc; dan = []; noiPhong(phongId); o.noi('Boss vừa đổi: loạt đạn đó không tính, không trừ chip.'); o.hud(); },
      sanh(id) { if (id !== phongId) { for (const a of dan) if (!a.may) bay -= a.muc; dan = []; noiPhong(id); o.hud(); } },
      xuDangBay: () => xu.reduce((s, q) => s + q.tien, 0) + [...bos.values()].reduce((s, b) => s + (b.chet && !b.chet.no && b.chet.thang || 0), 0),
      tu(v) { tu = v; },
      khoa(v) { coKhoa = v; khoa = v ? song().sort((a, b) => b.f.m - a.f.m)[0] ?? null : null; },
      ky(k) { const q = ky[k]; if (q.con > 0 || q.hoi > 0) return; q.con = KY[k][1]; q.hoi = KY[k][2]; window.sfx?.('wave'); },
      dong() { dong = true; if (window.DH?.vong) window.DH.thoi(raf); else cancelAnimationFrame(raf); ngatPhong(); for (const a of dan) if (!a.may) bay -= a.muc; dan = []; for (const b of bos.values()) boSan(b); bos.clear(); M?.dong(); },
      xem: () => ({ khach: [...khach.values()].map(q => ({ ten: q.ten, sung: q.sung, cid: q.cid, x: q.ghe && Math.round(q.ghe.x), y: q.ghe && Math.round(q.ghe.y) })), danKhach: dan.filter(a => a.khach).length, cheDo, gl2, may: demMay(), nguoi: soNguoi, ghe: sungs.map(s => ({ co: !!s.co, sung: s.loai, muc: s.muc })), bang, bos: [...bos.values()].map(b => ({ cid: b.cid, id: b.f.id, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.rong), h: Math.round(b.cao), mau: b.mauCon, chet: !!b.chet, san: !!b.san, luoi: !!b.gl })), dan: dan.filter(a => !a.may).length, xu: xu.length, dem: { ...dem }, goc, fx: fx.length, mb: M?.mb?.(), ve: M?.so.ve, W, H }),
    };
  }

  // ===== Tien: giu cho phia trinh duyet cho toi khi may chu tru (nhu Xa Than). Song qua ca luc dong man =====
  let hang = [], treo = 0, bay = 0, chuoi = Promise.resolve(), hen = 0, san = null;
  const coMay = () => !!window.choiMayChu?.co();
  const ai = () => window.taiKhoan?.nguoi()?.id;
  const conChip = () => w.chip - treo - bay;
  const meDo = () => { const L = w.live[ID]; return L?.may && !L.done ? L : null; };
  const noi = f => (chuoi = chuoi.then(f).catch(e => console.error(e)));
  async function xa() { while (hang.length) await guiLoat(hang.splice(0, 40)); }
  const henGui = () => { hen ||= setTimeout(() => { hen = 0; noi(xa); }, 250); }; // gom loat: ban nhanh van duoi muc 600 lenh moi phut cua may chu
  async function guiLoat(ds) {
    const tong = ds.reduce((s, x) => s + x.muc, 0); let r;
    try { r = await window.choiMayChu.dat(ID, { viec: 'ban', ti: tiGui(), hu: null, dan: ds.map(x => [x.muc, x.ca, 0]), con: ds.map(x => x.cid) }, ds[0].uid); }
    finally { treo -= tong; }
    if (!r.ok && r.boss) { treo -= hang.reduce((s, x) => s + x.muc, 0); hang.length = 0; san?.lamLai(); return; }
    if (!r.ok) { if (san) { san.ngung(); san.noi(r.thieu ? 'Không đủ chip. Chọn mức đạn nhỏ hơn.' : r.error); san.hud(); } return; }
    const trung = new Map(r.kq.trung); // chi phat nao boss trung moi co thang; phat con lai thua, boss van dung
    ds.forEach((x, i) => { if (trung.get(i)) san?.ha(x, trung.get(i)); });
    if (r.kq.mat?.length) san?.noi(`${r.kq.mat.length} viên tới sau khi boss đã bị hạ: mất.`);
    san?.hud();
  }
  const thu = roi => noi(async () => {
    const uid = ai(); await xa();
    if (!coMay() || !meDo()) return;
    const r = await window.choiMayChu.dat(ID, { viec: 'keo', ...(roi && { roi: 1 }) }, uid);
    if (!r.ok) return san?.noi(r.error);
    const L = r.kq.live;
    if (san && L) { san.hud(); san.noi(`Thu thưởng: ${fmt(L.shots)} phát, bắn ${fmt(L.bet)}, thu ${fmt(L.back)} chip.`); }
  });

  let bet = 0;
  PLAY[ID] = () => {
    san?.dong(); san = null;
    const dlg = $('dlg'), ds = mucDs(); dlg.className = 'bsl-dlg'; // khong dung lop g-<tro>: veChip (g/choi.js) se goi HUD cua ban ca
    if (!ds.includes(bet)) bet = ds[0];
    $('body').innerHTML = `<div class="bsl"><h2>${TEN}</h2>
      <div class="bsl-hud"><span>Chip <b id="bsl-chip">0</b></span><span>Lãi lỗ <b id="bsl-net">0</b></span><span>Phát <b id="bsl-shots">0</b></span><span>Đã hạ <b id="bsl-ha">0</b></span></div>
      <div class="bsl-san"><canvas id="bsl-cv" aria-hidden="true"></canvas><canvas id="bsl-cv2" tabindex="0" role="img" aria-label="Sân boss lớn. Chạm giữ vào boss để bắn."></canvas>
        <div class="bsl-mat" title="Số người đang tham chiến" id="bsl-mat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.500 7 10.500 7-4 7-10.5 7S1.5 12 1.5 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.400" fill="currentColor"/></svg><b>0</b></div>
        <div class="bsl-phong" id="bsl-phong"><div class="bsl-tab"><button type="button" data-xh="st" aria-pressed="true">Sát thương boss</button><button type="button" data-xh="th" aria-pressed="false">Thưởng săn boss</button></div><div class="bsl-ds"></div>
          <div class="bsl-cuon"><button type="button" data-cuon="-1" aria-label="Cuộn lên">▲</button><span class="bsl-toi" title="Hạng của bạn"></span><button type="button" data-cuon="1" aria-label="Cuộn xuống">▼</button><button type="button" class="bsl-mo" data-mo aria-expanded="false" aria-label="Mở bảng xếp">🏆</button></div></div><div id="bsl-msg" role="status" aria-live="polite"></div>
        <div id="bsl-bang" hidden><h3>Luật Boss Lớn</h3><p><b>Mỗi viên được bốc thăm có cơ may hạ như nhau, dù thanh máu còn nhiều hay ít.</b> Thanh máu cho biết cả phòng đã bắn boss nhiều tới đâu, không làm tăng cơ may. Boss có thể gục vì đòn chí mạng khi máu còn cao. Phần lớn súng trong phòng là máy của nhà.</p>
          <p><b>Đạn tới sau khi boss đã bị hạ thì mất: không hoàn chip và không được tính trúng thưởng.</b></p>
          <p>Mỗi phát trúng boss nào thì tốn mức đạn đã chọn, và nếu thắng thì nhận hệ số của boss đó. Đạn trượt chạm mép sân thì nảy lại, bay tới khi trúng boss mới trừ chip; đổi sảnh hoặc đóng sân thì đạn còn bay bị bỏ, không trừ. Súng mức cao gây sát thương (thanh máu, bảng xếp) nhỉnh hơn, không đổi cơ may hạ. Ngân Hổ và Hoàng Long là boss siêu cấp, chỉ hiện giữa sân 15 giây. Kỹ năng chỉ giúp ngắm.</p>
          <ul>${BOSS_BANG.map(f => `<li><span>${f.ten}${f.sieu ? ' (siêu cấp)' : ''}</span><b>×${f.m}</b></li>`).join('')}</ul><button type="button" id="bsl-dong" class="go">Đóng bảng</button></div></div>
      <div class="bsl-thanh">
        <div class="bsl-muc" role="group" aria-label="Mức đạn"><button type="button" data-b="giam" aria-label="Giảm mức đạn">−</button><output id="bsl-muc">${gon(bet ?? 0)}</output><button type="button" data-b="tang" aria-label="Tăng mức đạn">+</button></div>
        <button type="button" data-b="tu" aria-pressed="false">Tự bắn</button><button type="button" data-b="khoa" aria-pressed="false" aria-label="Khóa mục tiêu">Khóa</button>
        <div class="bsl-ky">${Object.entries(KY).map(([k, v]) => `<button type="button" data-ky="${k}"><i></i><span>${v[0]}</span></button>`).join('')}</div>
        <button type="button" data-b="thu" id="bsl-thu" class="go" disabled>Thu thưởng</button><button type="button" data-b="xem" id="bsl-xem">Luật</button></div></div>`;
    const msg = $('bsl-msg'); let henMsg = 0, daHa = 0, muon = null;
    const noiChu = s => { msg.textContent = s || ''; clearTimeout(henMsg); if (s) henMsg = setTimeout(() => { msg.textContent = ''; }, 3200); };
    const nutB = k => $('body').querySelector(`[data-b="${k}"]`);
    const hud = () => {
      if (!$('bsl-chip')) return;
      const L = meDo(), choNhan = muon?.xuDangBay() ?? 0, net = L ? L.back - L.bet - choNhan : 0; // xu chua bay toi thi chua cong vao so tren man
      $('bsl-chip').textContent = fmt(Math.max(0, conChip() - choNhan)); $('bsl-net').textContent = `${net > 0 ? '+' : ''}${fmt(net)}`; $('bsl-shots').textContent = fmt(L ? L.shots : 0);
      $('bsl-thu').disabled = !L && !hang.length;
    };
    const kyCu = {};
    muon = mo({ cv: $('bsl-cv'), cv2: $('bsl-cv2'), bang: $('bsl-phong'), phong: phongCua(bet) }, {
      muc: () => bet,
      cap: () => Math.min(2, Math.floor((window.PHONG_BOSS.sungCua(bet) % 5) * 3 / 5)),
      sung: () => window.PHONG_BOSS.sungCua(bet),
      duocBan: () => {
        if (!coMay()) { noiChu('Đăng nhập để bắn.'); return false; }
        if (conChip() < bet) { noiChu('Không đủ chip cho mức này.'); return false; }
        return true;
      },
      noi: noiChu, hud, ha: () => { $('bsl-ha').textContent = ++daHa; },
      tu: v => nutB('tu')?.setAttribute('aria-pressed', v),
      ky: ky => {
        for (const k in ky) {
          const q = ky[k], s = q.con > 0 ? `c${Math.ceil(q.con)}` : q.hoi > 0 ? `h${Math.ceil(q.hoi)}` : '';
          if (kyCu[k] === s) continue;
          kyCu[k] = s; const b = $('body').querySelector(`[data-ky="${k}"]`); if (!b) continue;
          b.classList.toggle('dang', s[0] === 'c'); b.classList.toggle('hoi', s[0] === 'h'); b.querySelector('i').textContent = s.slice(1);
        }
      },
    });
    san = muon;
    $('body').querySelector('.bsl-thanh').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ky) return muon.ky(b.dataset.ky);
      const v = b.dataset.b;
      if (v === 'giam' || v === 'tang') { bet = ds[kep(ds.indexOf(bet) + (v === 'tang' ? 1 : -1), 0, ds.length - 1)]; $('bsl-muc').textContent = gon(bet); muon.sanh(phongCua(bet)); window.sfx?.('chip'); }
      else if (v === 'tu' || v === 'khoa') { const bat_ = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', bat_); muon[v](bat_); }
      else if (v === 'thu') { muon.ngung(); thu(); }
      else if (v === 'xem') $('bsl-bang').hidden = !$('bsl-bang').hidden;
    };
    $('bsl-dong').onclick = () => { $('bsl-bang').hidden = true; };
    hud(); noiChu(coMay() ? 'Chạm giữ để bắn' : 'Đăng nhập để bắn.');
    onLeave = () => { muon.dong(); clearTimeout(henMsg); if (san === muon) san = null; if (hang.length || meDo()) thu(true); };
  };
  window.BOSSLON = { BOSS_BANG, tiGui, chance, DAI, KIEU, xem: () => san?.xem() };
})();
