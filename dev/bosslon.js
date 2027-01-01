// Chi ban DEV: tro Boss Lon (dev/bosslon-may-chu.js). Trinh duyet ve boss va bao phat ban nao trung con nao; may chu (choi.js banCa, tro 'bosslon') roll, tru va tra chip.
// Hinh: assets/generated/boss/. Moi boss ba dai dai-<ten>-{di,dau,ha}.webp (nguon/boss_dai.py: 48 khung di, 20 trung don, 30 bi ha, dung tu hinh chu du an gui);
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
  const BOSS_BANG = [
    { id: 'bossbachtuoc', ten: 'Bạch tuộc khổng lồ', m: 200, wt: 30, max: 3, len: 200, hinh: 'bach-tuoc-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null },
    { id: 'bossphuong', ten: 'Phượng hoàng lửa', m: 300, wt: 24, max: 2, len: 220, hinh: 'phuong-hoang-khung-hinh.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: null, luoiHu: null },
    { id: 'bosstauxanh', ten: 'Tàu xanh chiến hạm', m: 400, wt: 17, max: 2, len: 290, hinh: 'tau-xanh-01.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-02.webp', luoiHu: [2, 4] },
    { id: 'bossxetang', ten: 'Xe tăng hạng nặng', m: 600, wt: 9, max: 1, len: 260, hinh: 'xe-tang-sheet.webp', luoi: [4, 2], o: [336, 378], nen: null, hu: 'xe-tang-hu-hong-sheet.webp', luoiHu: [4, 2] },
    { id: 'bosstauxanh2', ten: 'Chiến hạm đuôi đỏ', m: 700, wt: 12, max: 2, len: 110, hinh: 'tau-xanh-02.webp', luoi: [2, 4], o: [576, 216], nen: 'trang', hu: 'tau-xanh-hu-hong-01.webp', luoiHu: [2, 4] },
    { id: 'bossrongbien', ten: 'Rồng biển', m: 800, wt: 8, max: 1, len: 240, hinh: 'rong-bien.webp', luoi: [1, 1], o: [224, 672], nen: null, hu: null, luoiHu: null },
    { id: 'bosshuyenquy', ten: 'Huyền Quy', m: 1000, wt: 7, max: 1, len: 240, hinh: 'huyen-quy.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
    { id: 'bossnganho', ten: 'Ngân Hổ', m: 1200, wt: 6, max: 1, len: 240, hinh: 'ngan-ho.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
    { id: 'bosscocvang', ten: 'Cóc Vàng', m: 1500, wt: 5, max: 1, len: 240, hinh: 'coc-vang.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
    { id: 'bosshoanglong', ten: 'Hoàng Long', m: 2000, wt: 4, max: 1, len: 260, hinh: 'hoang-long.webp', luoi: [4, 4], o: [424, 424], nen: null, hu: null, luoiHu: null },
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
    bachtuoc: { di: [8, 48, 312, 259], dau: [5, 20, 250, 207, 1.0, 0.0, 0.0], ha: [6, 30, 356, 308, 1.4244, 0.0922, 0.0689] },
    phuong: { di: [8, 48, 336, 344], dau: [5, 20, 272, 275, 1.0115, 0.0057, 0.0], ha: [6, 30, 303, 298, 1.1264, 0.0747, -0.0402] },
    tauxanh: { di: [6, 48, 470, 188], dau: [5, 20, 376, 153, 1.0, 0.0, 0.004], ha: [6, 30, 551, 193, 1.4663, -0.028, 0.0288] },
    xetang: { di: [8, 48, 336, 235], dau: [5, 20, 269, 189, 1.0, 0.0, 0.0], ha: [6, 30, 377, 272, 1.4017, -0.0188, 0.0533] },
    tauxanh2: { di: [6, 48, 470, 187], dau: [5, 20, 376, 155, 1.0, 0.0, 0.0079], ha: [6, 30, 519, 192, 1.3796, -0.058, 0.051] },
    rongbien: { di: [8, 48, 394, 148], dau: [5, 20, 322, 125, 1.0205, 0.0103, -0.0103], ha: [6, 30, 187, 366, 0.5931, -0.0205, 0.0244] },
    huyenquy: { di: [8, 48, 302, 232], dau: [5, 20, 242, 186, 1.0, 0.0, 0.0], ha: [6, 30, 359, 251, 1.486, 0.0119, 0.0616] },
    nganho: { di: [8, 48, 313, 284], dau: [5, 20, 254, 232, 1.0143, -0.0072, -0.0102], ha: [6, 30, 308, 333, 1.2275, 0.0318, 0.0482] },
    cocvang: { di: [8, 48, 303, 212], dau: [5, 20, 251, 171, 1.0373, 0.0186, 0.0032], ha: [6, 30, 352, 225, 1.4538, 0.0357, 0.0592], xu: { w: 0.1394, di: [[-0.2557,0.0676],[-0.2575,0.0744],[-0.2595,0.0815],[-0.2609,0.0869],[-0.261,0.0892],[-0.2597,0.0882],[-0.2574,0.0842],[-0.2545,0.0785],[-0.2498,0.0669],[-0.2412,0.0449],[-0.2332,0.0242],[-0.226,0.0053],[-0.22,-0.0119],[-0.215,-0.0272],[-0.2113,-0.0407],[-0.209,-0.0521],[-0.2082,-0.0613],[-0.209,-0.0681],[-0.2113,-0.0724],[-0.215,-0.0742],[-0.2198,-0.0734],[-0.2255,-0.0703],[-0.2317,-0.065],[-0.238,-0.0579],[-0.2442,-0.0493],[-0.25,-0.0396],[-0.2551,-0.0293],[-0.2595,-0.0188],[-0.2632,-0.0087],[-0.2662,0.0009],[-0.2683,0.0095],[-0.2698,0.017],[-0.2704,0.0233],[-0.2703,0.0284],[-0.2693,0.0324],[-0.2674,0.0355],[-0.2647,0.0381],[-0.2613,0.0409],[-0.2576,0.0448],[-0.2544,0.0506],[-0.2553,0.0561],[-0.2586,0.0613],[-0.261,0.0656],[-0.2615,0.0671],[-0.2602,0.0656],[-0.2578,0.0628],[-0.2557,0.0612],[-0.2549,0.0628]], dau: [[-0.2421,0.0661],[-0.2302,0.0713],[-0.2207,0.0767],[-0.2154,0.081],[-0.2119,0.0829],[-0.209,0.082],[-0.2067,0.0788],[-0.2052,0.074],[-0.2028,0.0637],[-0.1973,0.0432],[-0.1931,0.0237],[-0.1903,0.0056],[-0.1888,-0.0112],[-0.1885,-0.0263],[-0.1895,-0.0398],[-0.1917,-0.0513],[-0.1952,-0.0607],[-0.1999,-0.0677],[-0.2058,-0.0722],[-0.2127,-0.0741]] } },
    hoanglong: { di: [8, 48, 287, 181], dau: [5, 20, 230, 145, 1.0, 0.0, 0.0], ha: [6, 30, 334, 205, 1.4526, 0.0183, 0.0291] },
    canhatang: { di: [6, 48, 437, 239], dau: [5, 20, 352, 197, 1.0083, -0.0042, -0.0021], ha: [6, 30, 428, 236, 1.2264, -0.0271, 0.0257] },
  };
  // co: be ngang boss so voi be ngang san dien thoai; chu de nen; lat: quay mat theo huong boi (hinh goc quay sang trai); dat: xe, coc di thap va it nhap nho
  const KIEU = {
    bachtuoc: { co: .42, nen: 'bien', lat: 1 }, phuong: { co: .48, nen: 'lua', lat: 1 }, tauxanh: { co: .66, nen: 'tran', lat: 1 }, xetang: { co: .58, nen: 'tran', lat: 1, dat: 1 },
    tauxanh2: { co: .7, nen: 'tran', lat: 1 }, rongbien: { co: .84, nen: 'bien', lat: 1 }, huyenquy: { co: .66, nen: 'bien', lat: 1 }, nganho: { co: .68, nen: 'tuyet', lat: 1 },
    cocvang: { co: .86, nen: 'vang', lat: 1, dat: 1 }, hoanglong: { co: .84, nen: 'vang', lat: 1 }, canhatang: { co: .9, nen: 'bien', lat: 1 },
  };
  const tenCua = f => f.id.slice(4);
  const kho = {}; // anh da tai: giu theo ten tep
  const tai = n => kho[n] ||= Object.assign(new Image(), { decoding: 'async', src: A(n) });
  const san_ = im => im && im.complete && im.naturalWidth > 0;
  const taiBoss = ten => ({ di: tai(`dai-${ten}-di.webp`), dau: tai(`dai-${ten}-dau.webp`), ha: tai(`dai-${ten}-ha.webp`), xu: DAI[ten].xu ? tai(`xu-${ten}.webp`) : null });
  const boBoss = ten => ['di', 'dau', 'ha'].forEach(k => { delete kho[`dai-${ten}-${k}.webp`]; }); // con cuoi roi san: nha bo nho giai ma
  const giamDong = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const dh = () => window.DH?.cfg() ?? { hat: 1, tiet: 0, tro: 60 };
  const ngau = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.max(a, Math.min(b, v));
  const mucDs = () => [...new Set((window.mucSanh?.(ID) ?? LU_SANH).flatMap(s => s.muc))].sort((a, b) => a - b);
  const gon = m => m >= 1e6 ? `${String(m / 1e6).replace('.', ',')}M` : m >= 1000 ? `${String(m / 1000).replace('.', ',')}K` : String(m);
  const so = v => Math.round(v).toLocaleString('vi-VN');

  // ===== Nen nhieu lop theo chu de cua boss lon nhat tren san =====
  // Tam nen ghep san nen-<chu de>-<doc|ngang>.webp (nguon/nen_boss.py) ve mot lan vao khung an; moi khung hinh chi dan anh (khong tao gradient, shadow, filter).
  // tia: mau chum sang [mau, tam x, rong, be cao so voi H]; may: [mau, do cao, be cao, toc do px/giay, do dam]; hat: loai hat; loe: mau chop (null: khong co)
  const CHU_DE = {
    bien: { day: '#04263f', tia: ['#8ff0ff', .30, 1.5, .95], may: [['#3fb4cc', .60, .22, 7, .30], ['#1c7f9c', .74, .26, -11, .34]], hat: 'bot', loe: null },
    lua: { day: '#3a0a04', tia: ['#ff8a2a', .5, 1.3, .7], may: [['#3a0c08', .30, .20, 9, .50], ['#ff7a1c', .58, .16, -14, .22]], hat: 'than', loe: '#ff9a40' },
    tran: { day: '#1a1a20', tia: null, may: [['#4a3a36', .50, .24, 10, .42], ['#1c1a1e', .68, .26, -16, .46]], hat: 'tan', loe: '#ffc890' },
    tuyet: { day: '#0a2350', tia: ['#8fffe0', .5, 1.4, .45], may: [['#dff6ff', .56, .18, 12, .30], ['#f4fcff', .72, .24, -20, .30]], hat: 'tuyet', loe: null },
    vang: { day: '#3d1305', tia: ['#ffd978', .5, 1.5, .9], may: [['#ffcf6a', .62, .20, 8, .20], ['#8a4408', .76, .22, -10, .26]], hat: 'vang', loe: null },
  };
  function daGiac(c, ds, mau) { c.fillStyle = mau; c.beginPath(); ds.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
  function quang(c, x, y, r, mau, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mau); g.addColorStop(1, 'transparent'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
  const tepNen = (ten, W, H) => tai(`nen-${ten}-${W > H ? 'ngang' : 'doc'}.webp`);
  const khungAn = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  // To mau mot anh trang (giu do trong suot) hoac anh nen den (nhan mau)
  function nhuom(im, w, h, mau, nhan) { const k = khungAn(w, h), c = k.getContext('2d'); c.drawImage(im, 0, 0, k.width, k.height); c.globalCompositeOperation = nhan ? 'multiply' : 'source-in'; c.fillStyle = mau; c.fillRect(0, 0, k.width, k.height); return k; }
  // Hat ve san mot lan, moi khung chi drawImage
  const hatSan = {};
  function hatCua(loai) {
    if (hatSan[loai]) return hatSan[loai];
    const k = khungAn(48, 48), c = k.getContext('2d');
    if (loai === 'bot') { const g = c.createRadialGradient(24, 24, 12, 24, 24, 20); g.addColorStop(0, '#bff6ff08'); g.addColorStop(.8, '#9fe8ff55'); g.addColorStop(1, '#eaffffd0'); c.fillStyle = g; c.beginPath(); c.arc(24, 24, 20, 0, 6.3); c.fill(); c.fillStyle = '#fffd'; c.beginPath(); c.ellipse(17, 16, 5, 3, -.7, 0, 6.3); c.fill(); }
    else { const [loi, ria] = { than: ['#fff0b0', '#ff6a10'], tan: ['#ffd9a0', '#ff7a20'], tuyet: ['#ffffff', '#bfe8ff'], vang: ['#fffbe0', '#ffb52e'] }[loai]; quang(c, 24, 24, 23, ria, .75); quang(c, 24, 24, 10, loi, 1); }
    return hatSan[loai] = k;
  }
  // null: anh chua tai xong (goi lai o khung sau)
  function veTinh(ten, W, H, dpr) {
    const im = tepNen(ten, W, H), sg = tai('suong.webp'), tg = tai('tia.webp'), C = CHU_DE[ten]; if (!san_(im)) return null;
    const cv = khungAn(W * dpr, H * dpr), c = cv.getContext('2d'), k = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w_ = im.naturalWidth * k, h_ = im.naturalHeight * k;
    c.imageSmoothingQuality = 'high'; c.drawImage(im, (cv.width - w_) / 2, (cv.height - h_) * .55, w_, h_);
    cv.may = san_(sg) ? C.may.map(m => nhuom(sg, 768, 192, m[0])) : []; cv.tia = C.tia && san_(tg) ? nhuom(tg, 320, 320, C.tia[0], true) : null; cv.du = san_(sg) && san_(tg);
    return cv;
  }

  // ===== Tien: giu cho phia trinh duyet cho toi khi may chu tru (nhu Xa Than). Song qua ca luc dong man =====
  let hang = [], treo = 0, bay = 0, chuoi = Promise.resolve(), hen = 0, san = null;
  const coMay = () => !!window.choiMayChu?.co();
  const ai = () => window.taiKhoan?.nguoi()?.id;
  const conChip = () => w.chip - treo - bay;
  const meDo = () => { const L = w.live[ID]; return L?.may && !L.done ? L : null; };
  const noi = f => (chuoi = chuoi.then(f).catch(e => console.error(e)));
  async function xa() { while (hang.length) await guiLoat(hang.splice(0, 40)); }
  const henGui = () => { hen ||= setTimeout(() => { hen = 0; noi(xa); }, 220); };
  async function guiLoat(ds) {
    const tong = ds.reduce((s, x) => s + x.muc, 0); let r;
    try { r = await window.choiMayChu.dat(ID, { viec: 'ban', ti: tiGui(), hu: null, dan: ds.map(x => [x.muc, x.ca, 0]) }, ds[0].uid); }
    finally { treo -= tong; }
    if (!r.ok) { if (san) { san.ngung(); san.noi(r.thieu ? 'Không đủ chip. Chọn mức đạn nhỏ hơn.' : r.error); san.hud(); } return; }
    const trung = new Map(r.kq.trung); // chi phat nao boss trung moi co thang; phat con lai thua, boss van dung
    ds.forEach((x, i) => { if (trung.get(i)) san?.ha(x, trung.get(i)); });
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

  // ===== San ban =====
  // Ky nang chi giup ngam, khong dung toi xac suat hay he so: [ten, giay tac dung, giay hoi]
  const KY = { bang: ['Đóng băng', 6, 25], duoi: ['Đạn đuổi', 10, 28], ngam: ['Thiên nhãn', 12, 20] };
  function mo(cv, o) {
    const c = cv.getContext('2d');
    let W = 0, H = 0, U = 0, R = 0, dpr = 1, t = 0, truoc = 0, raf = 0, dong = false, khoi = false;
    let bos = [], dan = [], fx = [], chu = [], xu = [], hat = [];
    let cho = null, henSinh = 0, giu = false, tu = false, khoa = null, coKhoa = false, nhip = 0, giat = 0, rung = 0, goc = -Math.PI / 2;
    let diem = null, nenTen = 'bien', nenCu = null, nenMo = 1, tinh = {}, baoVao = null, dem = { tong: 0, hien: 0, tat: 0 };
    const ky = { bang: { con: 0, hoi: 0 }, duoi: { con: 0, hoi: 0 }, ngam: { con: 0, hoi: 0 } };
    const coSung = () => Math.min(R * .3, H * .22, 190);
    const cung = () => ({ x: W / 2, y: H - coSung() * .42 });
    const nongDai = () => coSung() * .62;
    function do_() {
      const d = window.DH?.dpr() ?? Math.min(window.devicePixelRatio || 1, 1.5);
      const w2 = Math.round(cv.clientWidth || cv.getBoundingClientRect().width), h2 = Math.round(cv.clientHeight || cv.getBoundingClientRect().height);
      if (!w2 || !h2 || (w2 === W && h2 === H && d === dpr)) return;
      W = w2; H = h2; dpr = d; U = Math.sqrt(W * H); R = Math.min(W, H * 1.35); /* may tinh: san ngang nen boss to theo chieu cao */ cv.width = W * dpr; cv.height = H * dpr; tinh = {};
    }

    // ---- Boss ----
    const coB = f => KIEU[tenCua(f)].co;
    const song_ = () => bos.filter(b => !b.chet);
    function kich(f) { const d = DAI[tenCua(f)].di, w = Math.min(R * coB(f), (H - coSung()) * .86 * d[2] / d[3]); return { w, h: w * d[3] / d[2] }; } // khong cao qua san
    // Vung tam boss duoc di: con rong hon san thi dao quanh giua
    function diemDen(b) {
      const le = Math.min(b.w * .42, W * .44), tren = Math.min(b.h * .5 + 6, H * .4), duoi = Math.max(tren + 1, H - coSung() - b.h * .38);
      const y = KIEU[b.ten].dat ? ngau((tren + duoi) / 2, duoi) : ngau(tren, duoi);
      return { x: ngau(le, Math.max(le + 1, W - le)), y };
    }
    // Chon loai theo trong so, khong vuot so con toi da cua loai va khong chat san
    function chon() {
      const con = song_(), chat = con.reduce((s, b) => s + coB(b.f), 0);
      const ds = BOSS_BANG.filter(f => con.filter(b => b.f.id === f.id).length < f.max && (!con.length || chat + coB(f) <= (H > W ? 1.55 : 2.2)));
      let r = Math.random() * ds.reduce((s, f) => s + f.wt, 0);
      return ds.find(f => (r -= f.wt) <= 0) ?? null;
    }
    function sinh(f, dau) {
      const ten = tenCua(f), { w, h } = kich(f), lon = f.m >= 600, chieu = Math.random() < .5 ? 1 : -1;
      const b = { f, ten, w, h, anh: taiBoss(ten), vx: 0, vy: 0, t0: Math.random() * 9, mat: 0, huong: chieu, dau: -1, loe: 0, chet: false, het: 0, tuoi: 0, vao: 0, song: ngau(22, 40), doi: 0 };
      const d = diemDen(b);
      if (lon) { b.x = d.x; b.y = d.y; b.dich = diemDen(b); b.huong = b.dich.x > b.x ? 1 : -1; } // trum: hien ra giua cot sang
      else { b.x = chieu > 0 ? -w * .6 : W + w * .6; b.y = d.y; b.dich = d; b.vx = chieu * U * .35; }
      if (dau && !lon) { b.x = d.x; b.vao = 1; }
      b.mat = b.huong;
      bos.push(b);
      if (lon) {
        baoVao = { s: f.ten.toUpperCase(), phu: `×${f.m}`, t: 0 }; if (!giamDong()) rung = .7;
        fx.push({ loai: 'cot', x: b.x, y: Math.min(H, b.y + h * .45), c: w * .8, t: 0, thoi: 1.3 }); window.sfx?.('wave');
      }
    }
    function diChuyen(b, dt) {
      const cham = ky.bang.con > 0 ? .06 : 1, d2 = dt * cham;
      b.tuoi += d2; b.t0 += dt * (ky.bang.con > 0 ? .25 : 1); b.vao = Math.min(1, b.vao + dt / 1.3);
      let dx = b.dich.x - b.x, dy = b.dich.y - b.y, d = Math.hypot(dx, dy);
      if ((b.doi += d2) > 7 || d < b.w * .22) {
        b.doi = 0;
        if (b.tuoi > b.song) b.dich = { x: b.huong > 0 ? W + b.w * 1.2 : -b.w * 1.2, y: b.y + ngau(-.1, .1) * H, ra: 1 }; else b.dich = diemDen(b);
        dx = b.dich.x - b.x; dy = b.dich.y - b.y; d = Math.hypot(dx, dy);
      }
      // Lai mem: van toc doi tu tu ve huong dich nen duong bay cong, khong gap khuc
      const v = U * (.13 - coB(b.f) * .07) * (b.dich.ra ? 1.8 : 1), lai = Math.min(1, d2 * .8);
      b.vx += (dx / (d || 1) * v - b.vx) * lai; b.vy += (dy / (d || 1) * v * (KIEU[b.ten].dat ? .35 : .8) - b.vy) * lai;
      b.x += b.vx * d2; b.y += b.vy * d2 + (KIEU[b.ten].dat ? 0 : Math.sin(b.t0 * 1.7) * b.h * .035 * d2);
      if (Math.abs(b.vx) > v * .25) b.huong = Math.sign(b.vx);
      b.mat += kep(b.huong - b.mat, -dt * 3.5 * cham, dt * 3.5 * cham);
      if (b.dau >= 0 && (b.dau += dt) > .5) b.dau = -1;
      b.loe = Math.max(0, b.loe - dt);
    }
    const trong = (b, x, y) => !b.chet && b.vao > .45 && ((x - b.x) / (b.w * .4)) ** 2 + ((y - b.y) / (b.h * .4)) ** 2 <= 1;
    const taiDiem = (x, y) => [...bos].reverse().find(b => trong(b, x, y));
    const thay = b => !b.chet && b.x > 0 && b.x < W && b.vao > .45;

    // ---- Dan ----
    function mucTieu() {
      if (khoa && (khoa.chet || !bos.includes(khoa))) khoa = null;
      if (khoa) return khoa;
      const g = cung(); return bos.filter(thay).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0];
    }
    function huongToi(x, y) { const g = cung(); let a = Math.atan2(y - g.y, x - g.x); if (a > 0) a = x < g.x ? -Math.PI + .12 : -.12; return kep(a, -Math.PI + .12, -.12); }
    function banMot() {
      const m = khoa && !khoa.chet ? khoa : giu && diem ? diem : tu ? mucTieu() : null;
      if (!m) return;
      if (!o.duocBan()) return ngung();
      const muc = o.muc(), g = cung(); goc = huongToi(m.x, m.y);
      const v = U * 1.9, x = g.x + Math.cos(goc) * nongDai(), y = g.y + Math.sin(goc) * nongDai();
      dan.push({ x, y, vx: Math.cos(goc) * v, vy: Math.sin(goc) * v, muc, uid: ai(), cap: o.cap(), dich: khoa, t: 0 });
      bay += muc; nhip = .2; giat = 1;
      fx.push({ loai: 'nong', x, y, goc, c: coSung() * .9, t: 0, thoi: .22 });
      window.sfx?.('tap'); o.hud();
    }
    function trungDan(b, a) {
      bay -= a.muc; treo += a.muc; hang.push({ muc: a.muc, ca: b.f.id, uid: a.uid, b, x: b.x, y: b.y }); henGui();
      if (b.dau < 0 || b.dau > .3) { b.dau = 0; b.loe = .07; }
      fx.push({ loai: 'no', hang: a.cap === 2 ? 0 : a.cap === 1 ? 0 : 1, x: a.x, y: a.y, c: R * (.2 + a.cap * .05), t: 0, thoi: .34, quay: ngau(0, 6.3) });
      tia(a.x, a.y, ['#d59bff', '#7dffb0', '#ffd35a'][a.cap], 7);
      if (b.f.m >= 1000 && !giamDong()) rung = Math.max(rung, .1);
    }
    function tia(x, y, mau, n) { n = Math.round(n * dh().hat * (giamDong() ? .3 : 1)); for (let i = 0; i < n && hat.length < 140; i++) { const a = Math.random() * 6.3, v = ngau(.15, .6) * U; hat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, mau, t: 0, s: ngau(.25, .55), r: ngau(1.5, 3.5) }); } }

    // May chu bao ha: boss con tren san thi no tai cho; da bay khuat hay vua no thi chi bay xu o cho trung
    function ha(v, thang) {
      if (dong) return;
      const b = v.b, con = !b.chet && bos.includes(b), x = kep(con ? b.x : v.x, 40, W - 40), y = kep(con ? b.y : v.y, 50, H - 60), m = b.f.m;
      if (con) {
        b.chet = true; b.het = 0; if (khoa === b) khoa = null;
        fx.push({ loai: 'chum', x, y, c: Math.min(b.w * 1.5, Math.max(W, H)), t: 0, thoi: 1.2 });
        tia(x, y, '#ffd35a', 40); if (!giamDong()) rung = .6; window.sfx?.('hit', 6);
      }
      chu.push({ s: `+${so(thang)}`, x, y, t: 0, co: kep(U * (m >= 1000 ? .1 : .075), 22, 64) });
      // Xu toe ra roi bay cong ve be sung. Moi xu cam mot phan cua so may chu tra (chi de dem len tren man, khong tinh lai)
      const muon = Math.round(kep(10 + m / 60, 12, 44) * Math.max(.4, dh().hat)), n = Math.max(1, Math.min(muon, 140 - xu.length));
      if (xu.length >= 140 || giamDong()) dem.tong += thang;
      else for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, vv = ngau(.2, .75) * U; xu.push({ x, y, vx: Math.cos(a) * vv, vy: Math.sin(a) * vv - U * .15, t: 0, cho: .45 + i * .018, dai: ngau(.55, .75), cong: ngau(-.25, .25), pha: ngau(0, 6), tien: Math.floor(thang / n) + (i < thang % n ? 1 : 0) }); }
      if (m >= 600) { baoVao = { s: 'HẠ ' + b.f.ten.toUpperCase(), phu: `+${so(thang)}`, t: 0 }; window.sfx?.('bigwin'); }
      o.ha(); o.hud();
    }

    // ---- Vong tinh ----
    function buoc(dt) {
      t += dt; nhip -= dt; giat = Math.max(0, giat - dt * 7); rung = Math.max(0, rung - dt);
      for (const k in ky) { const q = ky[k]; if (q.con > 0) q.con = Math.max(0, q.con - dt); else q.hoi = Math.max(0, q.hoi - dt); }
      // Sinh boss: chi tai hinh cua con sap ra; hinh di chuyen ve xong moi cho vao san
      const n = song_().length;
      henSinh -= dt;
      if (!cho && n < 3 && (n === 0 || henSinh <= 0)) { const f = chon(); if (f) { cho = f; taiBoss(tenCua(f)); const n_ = KIEU[tenCua(f)].nen; tepNen(n_, W, H); if (!bos.length && !khoi) { nenTen = n_; nenCu = null; nenMo = 1; } } henSinh = n < 1 ? ngau(1.2, 2.5) : ngau(3, 8); }
      if (cho) { const im = tai(`dai-${tenCua(cho)}-di.webp`); if (im.complete && !im.naturalWidth) { boBoss(tenCua(cho)); cho = null; henSinh = 3; } } // tai hong: bo, thu lai sau
      if (cho && san_(tai(`dai-${tenCua(cho)}-di.webp`))) { sinh(cho, !khoi); khoi = true; cho = null; }
      for (const b of bos) if (b.chet) b.het += dt; else diChuyen(b, dt);
      const truocDo = bos;
      bos = bos.filter(b => b.chet ? b.het < 1.4 : !(b.dich.ra && (b.x < -b.w * .6 || b.x > W + b.w * .6)));
      if (bos.length < truocDo.length) for (const b of truocDo) if (!bos.includes(b) && !bos.some(q => q.ten === b.ten) && cho?.id !== b.f.id) boBoss(b.ten);
      // Sung xoay theo tay / muc tieu
      const m = khoa && !khoa.chet ? khoa : giu && diem ? diem : tu ? mucTieu() : diem;
      if (m) { let d = huongToi(m.x, m.y) - goc; goc += d * Math.min(1, dt * 18); }
      if ((giu || tu) && nhip <= 0) banMot();
      for (const a of dan) {
        a.t += dt;
        const q = a.dich && !a.dich.chet && bos.includes(a.dich) ? a.dich : ky.duoi.con > 0 ? bos.filter(thay).sort((p, r) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(r.x - a.x, r.y - a.y))[0] : null;
        if (q) { const h = Math.atan2(q.y - a.y, q.x - a.x), v = U * 1.9; let d = h - Math.atan2(a.vy, a.vx); d = Math.atan2(Math.sin(d), Math.cos(d)); const moi = Math.atan2(a.vy, a.vx) + kep(d, -dt * 9, dt * 9); a.vx = Math.cos(moi) * v; a.vy = Math.sin(moi) * v; }
        for (let k = 0; k < 4 && !a.het; k++) {
          a.x += a.vx * dt / 4; a.y += a.vy * dt / 4;
          const b = a.dich && !a.dich.chet && bos.includes(a.dich) ? (trong(a.dich, a.x, a.y) ? a.dich : null) : taiDiem(a.x, a.y); // da khoa: dan xuyen qua con khac
          if (b) { a.het = true; trungDan(b, a); }
        }
        if (!a.het && (a.t > 2.5 || a.x < -30 || a.x > W + 30 || a.y < -30 || a.y > H + 30)) { a.het = true; bay -= a.muc; o.hud(); } // truot: khong mat chip
      }
      dan = dan.filter(a => !a.het);
      for (const q of fx) q.t += dt; fx = fx.filter(q => q.t < q.thoi);
      for (const q of hat) { q.t += dt; q.vx *= 1 - dt * 2.2; q.vy *= 1 - dt * 2.2; q.x += q.vx * dt; q.y += q.vy * dt; } hat = hat.filter(q => q.t < q.s);
      for (const q of chu) q.t += dt; chu = chu.filter(q => q.t < 1.8);
      if (baoVao && (baoVao.t += dt) > 2.2) baoVao = null;
      const g = cung(); let toi = false;
      for (const q of xu) {
        q.t += dt;
        if (q.t < q.cho) { const ham = Math.max(0, 1 - dt * 4); q.vx *= ham; q.vy = q.vy * ham + U * .9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; continue; }
        q.x0 ??= q.x; q.y0 ??= q.y;
        const k = Math.min(1, (q.t - q.cho) / q.dai), e = k * k * (.35 + .65 * k), cx = (q.x0 + g.x) / 2 + q.cong * W, cy = Math.min(q.y0, g.y) - Math.abs(q.cong) * H * .5;
        q.x = (1 - e) ** 2 * q.x0 + 2 * (1 - e) * e * cx + e * e * g.x; q.y = (1 - e) ** 2 * q.y0 + 2 * (1 - e) * e * cy + e * e * g.y;
        if (k >= 1) { q.het = true; dem.tong += q.tien; dem.tat = 0; toi = true; tia(g.x, g.y - coSung() * .2, '#ffe08a', 2); }
      }
      if (toi) { xu = xu.filter(q => !q.het); window.sfx?.('chip'); o.hud(); }
      if (dem.tong) { dem.hien = Math.min(dem.tong, dem.hien + Math.max((dem.tong - dem.hien) * dt * 10, dt * 60)); if (!xu.length && dem.hien === dem.tong && (dem.tat += dt) > 2.5) dem = { tong: 0, hien: 0, tat: 0 }; }
      // Nen theo boss lon nhat
      const lon = song_().sort((a, b) => coB(b.f) - coB(a.f))[0];
      if (lon && KIEU[lon.ten].nen !== nenTen && nenMo >= 1) { nenCu = nenTen; nenTen = KIEU[lon.ten].nen; nenMo = 0; }
      nenMo = Math.min(1, nenMo + dt / .6);
    }

    // ---- Ve ----
    const lopTinh = ten => { const cu = tinh[ten]; if (cu?.du) return cu; return tinh[ten] = veTinh(ten, W, H, dpr) || cu; };
    function veNen() {
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      const A_ = nenCu && nenMo < 1 && lopTinh(nenCu), B = lopTinh(nenTen), C = CHU_DE[nenTen], tiet = dh().tiet, tg = giamDong() ? 0 : t;
      if (A_) c.drawImage(A_, 0, 0, W, H); else if (!B || nenMo < 1) { c.fillStyle = C.day; c.fillRect(0, 0, W, H); }
      if (!B) { nenMo = Math.min(nenMo, .01); return; }                            // dang tai: giu nen cu hoac mau tron
      c.globalAlpha = nenMo; c.drawImage(B, 0, 0, W, H);
      if (nenMo >= 1 && nenCu) { delete tinh[nenCu]; nenCu = null; }                // chi giu mot tam nen trong bo nho
      if (tiet >= 2) { c.globalAlpha = 1; return; }
      // Chum sang dung dua cham (1 anh; che do nhe thi dung yen vi da co san trong tam nen)
      if (B.tia && !tiet) { const [, x, r, h] = C.tia; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = nenMo * (.30 + .12 * Math.sin(tg * .7)); c.translate(W * x, -H * .04); c.rotate(Math.sin(tg * .22) * .10); c.drawImage(B.tia, -W * r / 2, 0, W * r, H * h); c.restore(); }
      // May, khoi, suong: hai dai lien mep troi nguoc chieu
      for (let i = 0; i < (tiet ? 1 : B.may.length); i++) { const [, y, h, v, a] = C.may[i], ca = H * h, rg = Math.max(W, ca * 4), lx = ((tg * v) % rg + rg) % rg; c.globalAlpha = nenMo * a; c.drawImage(B.may[i], lx - rg, H * y - ca / 2, rg + 1, ca); c.drawImage(B.may[i], lx, H * y - ca / 2, rg + 1, ca); }
      // Chop loe o chan troi: 5,2 giay mot lan, mot nhip len roi tat, khong nhay
      if (C.loe && tg) { const u = (tg % 5.2) / .7, n_ = Math.floor(tg / 5.2); if (u < 1) { c.globalCompositeOperation = 'lighter'; const s = hatCua(nenTen === 'lua' ? 'than' : 'tan'), r = W * (.5 + .25 * u); c.globalAlpha = .55 * Math.sin(Math.PI * u); c.drawImage(s, W * ((n_ * .381 + .2) % 1) - r / 2, H * .58 - r / 2, r, r); c.globalCompositeOperation = 'source-over'; } }
      // Hat: bot noi, tan lua bay len, tuyet roi, bui vang. Khong qua 34 hat
      const s = hatCua(C.hat), len = C.hat !== 'tuyet' && C.hat !== 'vang', n = Math.round((tiet ? 10 : 24) * (W > 700 ? 1.4 : 1)); if (C.hat !== 'bot' && C.hat !== 'tuyet') c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const p = (i * .6180339) % 1, q = (i * .7548776) % 1, xa_ = (i * .5698403) % 1, v = .035 + xa_ * .085, y = (((q + (len ? -1 : 1) * tg * v) % 1 + 1) % 1) * (H + 30) - 15, x = p * W + Math.sin(tg * (.5 + p) + i) * (10 + xa_ * 16), r = 4 + xa_ * xa_ * 15;
        c.globalAlpha = nenMo * (.35 + .5 * xa_) * (C.hat === 'than' || C.hat === 'tan' ? kep(y / (H * .5), .15, 1) : 1); c.drawImage(s, x - r / 2, y - r / 2, r, r);
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }

    function veBoss(b) {
      const K = KIEU[b.ten], M = DAI[b.ten];
      let dai = 'di', im = b.anh.di, k;
      if (b.chet && san_(b.anh.ha)) { dai = 'ha'; im = b.anh.ha; k = Math.min(M.ha[1] - 1, Math.floor(b.het / 1.35 * M.ha[1])); }
      else if (b.dau >= 0 && san_(b.anh.dau)) { dai = 'dau'; im = b.anh.dau; k = Math.min(M.dau[1] - 1, Math.floor(b.dau / .5 * M.dau[1])); }
      else k = giamDong() ? 0 : Math.floor(b.t0 * (b.f.m >= 1500 ? 20 : 25)) % M.di[1];
      if (!san_(im)) return;
      const [cot, , cw, ch, rs = 1, lx = 0, ly = 0] = M[dai], e = b.vao, s = b.f.m >= 600 && e < 1 ? .25 + .75 * (1 - (1 - e) ** 3) + Math.sin(e * Math.PI) * .08 : 1;
      const rong = b.w * rs, cao = rong * ch / cw, lat = K.lat ? (Math.abs(b.mat) < .12 ? (b.mat < 0 ? -.12 : .12) : b.mat) : -1;
      c.save(); c.translate(b.x, b.y); c.scale(-lat * s, s); c.rotate(kep(b.vy / (U * .1) * .14, -.16, .16) * (K.lat ? -1 : 0));
      c.globalAlpha = b.chet ? (dai === 'ha' ? 1 : kep(1 - b.het / 1.2, 0, 1)) : b.f.m >= 600 ? Math.min(1, e * 2) : 1;
      const ve = () => c.drawImage(im, (k % cot) * cw, Math.floor(k / cot) * ch, cw, ch, b.w * lx - rong / 2, b.w * ly - cao / 2, rong, cao);
      ve();
      const X = M.xu;
      if (X && san_(b.anh.xu)) { // dong xu lon la lop rieng: doi cho theo huong boi nhung khong bao gio lat chu; bi ha thi roi xuong
        const [x, y] = dai === 'dau' ? X.dau[k] : X.di[dai === 'di' ? k : 0], r = b.w * X.w, cx = r * b.anh.xu.naturalHeight / b.anh.xu.naturalWidth;
        c.save(); c.translate(b.w * x, b.w * y + (b.chet ? b.w * .5 * b.het * b.het : 0)); c.scale(Math.sign(-lat) || 1, 1);
        if (b.chet) c.globalAlpha = kep(1 - b.het, 0, 1);
        c.drawImage(b.anh.xu, -r / 2, -cx / 2, r, cx); c.restore();
      }
      if (b.loe > 0 && !b.chet) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45; ve(); } // loe trung dan: 70 ms
      c.restore();
      if (b.chet || e < .6) return;
      c.font = `900 ${Math.max(12, U * .026)}px system-ui,sans-serif`; c.textAlign = 'center'; c.lineWidth = 3.5; c.strokeStyle = '#000c'; c.fillStyle = '#ffd95a';
      const ty = Math.min(H - coSung() - 4, b.y + b.h * .46); c.strokeText(`×${b.f.m}`, b.x, ty); c.fillText(`×${b.f.m}`, b.x, ty);
      if (ky.bang.con > 0) { c.save(); c.globalCompositeOperation = 'lighter'; quang(c, b.x, b.y, b.w * .55, '#5ac8ff', .35); c.restore(); }
    }

    // O (cot, hang) cua fx.webp (200x200, nen den: cong sang)
    function oFx(cot, hang_, x, y, co, quay = 0) { const im = tai('fx.webp'); if (!san_(im)) return; c.save(); c.translate(x, y); c.rotate(quay); c.globalCompositeOperation = 'lighter'; c.drawImage(im, cot * 200, hang_ * 200, 200, 200, -co / 2, -co / 2, co, co); c.restore(); }
    function veFx(q) {
      const k = q.t / q.thoi;
      if (q.loai === 'no') { oFx(1 + Math.min(3, Math.floor(k * 4)), q.hang, q.x, q.y, q.c * (.7 + k * .5), q.quay); }
      else if (q.loai === 'nong') { oFx(Math.min(5, Math.floor(k * 6)), 3, q.x + Math.cos(q.goc) * q.c * .1, q.y + Math.sin(q.goc) * q.c * .1, q.c * .8, q.goc + Math.PI); }
      else if (q.loai === 'chum') { oFx(Math.min(7, Math.floor(k * 8)), 2, q.x, q.y, q.c * (.8 + k * .4)); if (k < .5) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffd98a'; c.globalAlpha = 1 - k * 2; c.lineWidth = 6 * (1 - k); c.beginPath(); c.arc(q.x, q.y, q.c * k, 0, 6.3); c.stroke(); c.restore(); } }
      else if (q.loai === 'cot') { const im = tai('cot.webp'); if (!san_(im)) return; const o_ = k < .18 ? 0 : k < .45 ? 1 : 2, cao = q.y + 30, rong = q.c * (k < .8 ? 1 : 1 - (k - .8) * 4); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = kep((1 - k) * 2.5, 0, 1); c.drawImage(im, o_ * 200, 0, 200, 600, q.x - rong / 2, q.y - cao + rong * .15, rong, cao); c.restore(); }
    }

    function veDan(a) {
      const goc_ = Math.atan2(a.vy, a.vx), co = Math.max(54, R * .17), mau = ['#c77bff', '#5dff9a', '#ffb52e'][a.cap];
      c.save(); c.translate(a.x, a.y); c.rotate(goc_); c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(-co * 1.5, 0, 0, 0); g.addColorStop(0, 'transparent'); g.addColorStop(1, mau); c.strokeStyle = g; c.lineWidth = co * .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-co * 1.5, 0); c.lineTo(0, 0); c.stroke();
      if (a.cap === 1) { daGiac(c, [[co * .42, 0], [0, -co * .14], [-co * .34, 0], [0, co * .14]], '#3cf08a'); daGiac(c, [[co * .36, 0], [0, -co * .06], [-co * .2, 0], [0, co * .06]], '#eafff2'); quang(c, 0, 0, co * .36, '#3cf08a', .8); }
      c.restore();
      if (a.cap !== 1) oFx(0, a.cap === 2 ? 0 : 1, a.x, a.y, co * (a.cap === 2 ? 1.15 : 1), goc_ + Math.PI / 2);
    }

    function veSung() {
      const g = cung(), S = coSung(), cap = o.cap(), mau = ['#b066ff', '#3cf08a', '#ffc23a'][cap];
      // Be: dia kim loai, vong ren xoay, quang theo mau sung
      c.save(); c.translate(g.x, g.y);
      const be = c.createLinearGradient(0, -S * .2, 0, S * .45); be.addColorStop(0, '#5a4a3a'); be.addColorStop(.45, '#241a14'); be.addColorStop(1, '#060403');
      daGiac(c, [[-S * 1.15, S * .46], [-S * .82, S * .05], [-S * .45, -S * .12], [S * .45, -S * .12], [S * .82, S * .05], [S * 1.15, S * .46]], be);
      c.strokeStyle = '#d9a63a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-S * 1.15, S * .46); c.lineTo(-S * .82, S * .05); c.lineTo(-S * .45, -S * .12); c.lineTo(S * .45, -S * .12); c.lineTo(S * .82, S * .05); c.lineTo(S * 1.15, S * .46); c.stroke();
      for (let i = -3; i <= 3; i++) { c.fillStyle = mau; c.globalAlpha = .35 + .65 * Math.max(0, Math.sin(t * 5 - Math.abs(i))); c.beginPath(); c.arc(i * S * .27, S * .32, S * .025, 0, 6.3); c.fill(); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; quang(c, 0, 0, S * .75, mau, .35);
      c.strokeStyle = mau; c.globalAlpha = .75; c.lineWidth = S * .025; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, S * .52, t * .9 + i * 1.047, t * .9 + i * 1.047 + .6); c.stroke(); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      // Sung: than xoay theo tay, nong giat lui
      const im = tai('sung.webp');
      if (san_(im)) {
        const k = S / 300, cat = [215, 190, 228][cap], lui = giat * S * .11;
        c.rotate(goc + Math.PI / 2); c.scale(k, k);
        c.drawImage(im, cap * 360, 0, 360, cat + 30, -180, -330 + lui / k, 360, cat + 30);
        c.drawImage(im, cap * 360, cat, 360, 520 - cat, -180, cat - 330 + lui * .25 / k, 360, 520 - cat);
      }
      c.restore();
      // Muc dan duoi be
      const s = gon(o.muc()); c.font = `900 ${Math.max(13, S * .14)}px system-ui,sans-serif`; c.textAlign = 'center'; const rw = c.measureText(s).width + 22;
      c.fillStyle = '#120a04e0'; c.strokeStyle = '#e8b648'; c.lineWidth = 2; c.beginPath(); c.roundRect(g.x - rw / 2, H - S * .2 - 4, rw, S * .2, 9); c.fill(); c.stroke(); c.fillStyle = '#ffe38a'; c.fillText(s, g.x, H - S * .06 - 4);
    }

    function veNgam() {
      if (khoa && !khoa.chet && bos.includes(khoa)) vongNgam(khoa.x, khoa.y, Math.min(khoa.w, khoa.h) * .34, '#ff4a3a');
      if (ky.ngam.con <= 0) return;
      // Thien nhan: duong ngam toi het san va vong ngam tren con se trung
      const g = cung(); let x = g.x + Math.cos(goc) * nongDai(), y = g.y + Math.sin(goc) * nongDai(), b = null;
      const x0 = x, y0 = y;
      while (x > 0 && x < W && y > 0 && !b) { x += Math.cos(goc) * 8; y += Math.sin(goc) * 8; b = taiDiem(x, y); }
      c.save(); c.strokeStyle = b ? '#ff6a4a' : '#7df0ff'; c.lineWidth = 2; c.setLineDash([10, 8]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); c.restore();
      if (b) vongNgam(x, y, R * .07, '#ff6a4a');
      for (const q of bos.filter(thay)) vongNgam(q.x + q.vx * .35, q.y + q.vy * .35, R * .035, '#7df0ff');
    }
    function vongNgam(x, y, r, mau) { c.save(); c.translate(x, y); c.rotate(t * 1.6); c.strokeStyle = mau; c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * 1.571 + .3, i * 1.571 + 1.25); c.stroke(); c.beginPath(); c.moveTo(r * .7, 0); c.lineTo(r * 1.25, 0); c.stroke(); c.rotate(1.571); } c.restore(); }

    function chuVang(s, x, y, co) {
      c.font = `900 ${co}px system-ui,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; const w = c.measureText(s).width; x = kep(x, w / 2 + 6, Math.max(w / 2 + 7, W - w / 2 - 6));
      const g = c.createLinearGradient(0, y - co, 0, y); g.addColorStop(0, '#fffbe0'); g.addColorStop(.55, '#ffd23a'); g.addColorStop(1, '#c97a08');
      c.lineWidth = co * .16; c.strokeStyle = '#3a1400'; c.strokeText(s, x, y); c.fillStyle = g; c.fillText(s, x, y);
    }

    function ve() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      veNen();
      c.save(); if (rung > 0 && !giamDong()) c.translate(ngau(-1, 1) * rung * 9, ngau(-1, 1) * rung * 9);
      for (const q of fx) if (q.loai === 'cot') veFx(q);
      for (const b of [...bos].sort((a, b) => coB(b.f) - coB(a.f))) veBoss(b); // con to ve truoc, con nho khong bi che
      for (const a of dan) veDan(a);
      for (const q of fx) if (q.loai !== 'cot') veFx(q);
      c.globalCompositeOperation = 'lighter';
      for (const q of hat) { c.globalAlpha = 1 - q.t / q.s; c.strokeStyle = q.mau; c.lineWidth = q.r; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .04, q.y - q.vy * .04); c.stroke(); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.restore();
      veNgam(); veSung();
      const im = tai('xu.webp'), cx = Math.max(20, R * .065);
      if (san_(im)) for (const q of xu) { const k = Math.floor(t * 14 + q.pha) % 6; c.drawImage(im, k * 96, 0, 96, 96, q.x - cx / 2, q.y - cx / 2, cx, cx); }
      for (const q of chu) { const k = q.t / 1.8; c.globalAlpha = kep((1 - k) * 3, 0, 1); chuVang(q.s, q.x, q.y - k * U * .08, q.co * (k < .1 ? .6 + k * 4 : 1)); }
      c.globalAlpha = 1;
      if (dem.tong) chuVang(`+${so(dem.hien)}`, W / 2, H - coSung() * 1.22, kep(U * .055, 18, 40));
      if (baoVao) { const k = baoVao.t / 2.2, y = H * .15, co = kep(U * .06, 19, 44); c.globalAlpha = kep(Math.min(k * 8, (1 - k) * 4), 0, 1); const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.5, '#5a0a00d0'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, y - co * 1.25, W, co * 2.5); chuVang(baoVao.s, W / 2 + (1 - Math.min(1, k * 6)) * W * .4, y, Math.min(co, W * 1.5 / baoVao.s.length)); chuVang(baoVao.phu, W / 2, y + co * 1.02, co * .85); c.globalAlpha = 1; }
    }

    function khung(luc) {
      if (dong) return;
      do_(); if (!W) return;
      const dt = kep((luc - truoc) / 1000, 0, .05); truoc = luc;
      buoc(dt); ve(); o.ky(ky);
    }
    function bat() {
      truoc = performance.now();
      if (window.DH?.vong) { raf = window.DH.vong(khung, () => window.DH.cfg().tro); return; }
      const chay = luc => { if (dong) return; khung(luc); raf = requestAnimationFrame(chay); }; raf = requestAnimationFrame(chay);
    }
    function ngung() { giu = false; if (tu) { tu = false; o.tu(false); } }
    const toaDo = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    // Cham, giu de ban lien; re ngon tay thi nong xoay theo. Che do khoa: cham boss de khoa, sung tu bam theo
    cv.onpointerdown = e => {
      e.preventDefault(); if (!W) return; cv.setPointerCapture?.(e.pointerId); diem = toaDo(e);
      if (coKhoa) { const b = taiDiem(diem.x, diem.y); if (b) khoa = b; }
      giu = true; goc = huongToi((khoa ?? diem).x, (khoa ?? diem).y); if (nhip <= 0) banMot();
    };
    cv.onpointermove = e => { if (giu || e.pointerType === 'mouse') diem = toaDo(e); };
    cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = () => { giu = false; };
    cv.oncontextmenu = e => e.preventDefault();
    cv.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); const b = mucTieu(); if (b) { diem = { x: b.x, y: b.y }; goc = huongToi(b.x, b.y); giu = true; if (nhip <= 0) banMot(); giu = false; } };
    bat();
    return {
      ha, ngung, hud: () => o.hud(), noi: s => o.noi(s),
      xuDangBay: () => xu.reduce((s, q) => s + q.tien, 0),
      tu(v) { tu = v; },
      khoa(v) { coKhoa = v; khoa = v ? bos.filter(thay).sort((a, b) => b.f.m - a.f.m)[0] ?? null : null; },
      ky(k) { const q = ky[k]; if (q.con > 0 || q.hoi > 0) return; q.con = KY[k][1]; q.hoi = KY[k][2]; window.sfx?.('wave'); },
      dong() { dong = true; if (window.DH?.vong) window.DH.thoi(raf); else cancelAnimationFrame(raf); for (const a of dan) bay -= a.muc; dan = []; },
      xem: () => ({ bos: bos.map(b => ({ id: b.f.id, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h), huong: b.huong, chet: b.chet, dau: b.dau >= 0 })), dan: dan.length, xu: xu.length, dem: { ...dem }, goc, fx: fx.length, W, H }),
    };
  }

  let bet = 0;
  PLAY[ID] = () => {
    san?.dong(); san = null;
    const dlg = $('dlg'), ds = mucDs(); dlg.className = 'bsl-dlg'; // khong dung lop g-<tro>: veChip (g/choi.js) se goi HUD cua ban ca
    if (!ds.includes(bet)) bet = ds[0];
    $('body').innerHTML = `<div class="bsl"><h2>${TEN}</h2>
      <div class="bsl-hud"><span>Chip <b id="bsl-chip">0</b></span><span>Lãi lỗ <b id="bsl-net">0</b></span><span>Phát <b id="bsl-shots">0</b></span><span>Đã hạ <b id="bsl-ha">0</b></span></div>
      <div class="bsl-san"><canvas id="bsl-cv" tabindex="0" role="img" aria-label="Sân boss lớn. Chạm giữ vào boss để bắn; trượt không mất chip."></canvas><div id="bsl-msg" role="status" aria-live="polite"></div>
        <div id="bsl-bang" hidden><h3>Bảng boss</h3><p>Mỗi phát trúng boss nào thì tốn mức đạn đã chọn, và nếu thắng thì nhận hệ số của boss đó. Trượt không mất chip. Kỹ năng chỉ giúp ngắm. Tỉ lệ trả lý thuyết ${(tile() / 10).toLocaleString('vi-VN')}%.</p>
          <ul>${BOSS_BANG.map(f => `<li><span>${f.ten}</span><span>mỗi phát ${chance(f).toLocaleString('vi-VN', { maximumFractionDigits: 3 })}%</span><b>×${f.m}</b></li>`).join('')}</ul><button type="button" id="bsl-dong" class="go">Đóng bảng</button></div></div>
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
    muon = mo($('bsl-cv'), {
      muc: () => bet,
      cap: () => Math.min(2, Math.floor(Math.max(0, ds.indexOf(bet)) * 3 / Math.max(1, ds.length))),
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
      if (v === 'giam' || v === 'tang') { bet = ds[kep(ds.indexOf(bet) + (v === 'tang' ? 1 : -1), 0, ds.length - 1)]; $('bsl-muc').textContent = gon(bet); window.sfx?.('chip'); }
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
