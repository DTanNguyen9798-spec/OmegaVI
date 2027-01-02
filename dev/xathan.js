// Chi ban DEV: Xa Than, ban phuong hoang. Trinh duyet chi ve va bao mui ten nao trung con nao; may chu (choi.js banCa, tro 'xathan') tru chip va rut.
// Hinh va khung do chu du an gui (nguon/xathan_dot2.py, xathan.py). Muoi hai cho dung dung muoi hai cho cua Me Luoi Day (luLoai('luoi')): cung he so, cung ti le bat. Mui ten truot khong mat chip.
(() => {
  if (typeof PLAY !== 'object' || typeof GAMES !== 'object' || typeof luLoai !== 'function') return;
  const ID = 'xathan', TEN = 'Xạ Thần', A = n => `dev/xathan/${n}.webp`;
  GAMES.splice(GAMES.findIndex(g => g.id === 'luoi') + 1, 0, { id: ID, name: TEN, cat: 'fun', sec: 1, ready: 1, chiDev: 1, fresh: 1, bg: '#ff7a1a,#24043c' });
  ART[ID] = () => `<image href="${A('o')}" x="0" y="0" width="160" height="160"/>`;
  // Dang ky muc tra cho window.tile(ID) (g/tile.js): muc rieng cua nguoi choi (kmCho) moi ap len duoc; khong co thi tile() van la 95,5
  if (typeof TILE === 'object' && TILE.caThem) TILE.caThem(ID);

  // Khoa la id cho cua Me Luoi Day (he so, ti le bat cua may chu): chi doi chim hien tren cho do. Tat ca la chim.
  // to: chieu cao o hinh so voi san. v: toc do (san/giay). ds: cac loai chim cung mot cho. dan: so con mot dan.
  // Moi loai: hinh (dai khung: ten = bay, tenh = trung don, tenx = ha), no (hang mau trong no.webp), nhin: chim ve nghieng quay dau sang dau (-1 trai); 0 la chim nhin tu tren, dau huong len
  const B = (ten, hinh, no, them) => ({ ten, hinh, no, nhin: 0, ...them });
  const V = (to, v, dan, mau, ds, them) => ({ to, v, dan, mau, ds, ...them });
  const LOAI = {
    com: V(.11, .22, [3, 6], ['#ffd23c', '#ff9a1a', '#fff0b0'], [B('Sẻ Vàng', 'c-se', 9), B('Hoàng Yến', 'c-hoangyen', 2)]),
    neon: V(.12, .23, [3, 6], ['#7affb0', '#12c878', '#e0ffb0'], [B('Én Lục', 'c-en', 5), B('Bói Cá Lửa', 'c-boica', 7)]),
    he: V(.14, .2, [2, 4], ['#ff6a3a', '#1ac8e0', '#ffd23c'], [B('Vẹt Ngũ Sắc', 'c-vet', 6), B('Gõ Kiến Bạc', 'c-gokien', 8)]),
    xanh: V(.15, .18, [2, 3], ['#b08aff', '#6a6aff', '#e0d0ff'], [B('Cú Lam', 'c-cu', 4)]),
    buom: V(.17, .17, [2, 3], ['#e8f4ff', '#a8c8e0', '#ffffff'], [B('Hạc Trắng', 'c-hac', 8)]),
    noc: V(.19, .15, [2, 3], ['#ffffff', '#bfe8ff', '#8ab8ff'], [B('Thiên Nga', 'c-thiennga', 8)]),
    duoi: V(.22, .13, [1, 2], ['#6ad8ff', '#2a7aff', '#c8f4ff'], [B('Phượng Băng', 'c-phuonglam', 1), B('Thanh Loan', 'c-thanhloan', 5)]),
    rua: V(.24, .115, [1, 2], ['#4affa0', '#1ac8b0', '#ffe27a'], [B('Khổng Tước', 'c-khongtuoc', 5), B('Khổng Tước Ngọc', 'c-congngoc', 5)]),
    muc: V(.24, .12, [1, 1], ['#ffb01a', '#ff5a1a', '#ffe27a'], [B('Phượng Ô', 'c-phuongo', 3), B('Đại Bàng Vàng', 'c-daibang', 9)]),
    kiem: V(.26, .11, [1, 1], ['#ff7a2a', '#ff2a3a', '#ffd23c'], [B('Lôi Phượng', 'c-loiphuong', 1), B('Hỏa Phượng', 'c-hoaphuong', 0)]),
    map: V(.31, .095, [1, 1], ['#ffe86a', '#ff9a00', '#ffffff'], [B('Phượng Ngũ Sắc', 'c-nguson', 6), B('Phượng Vàng', 'c-phuongvang', 2), B('Kim Phượng', 'c-kimphuong', 9)]),
    ldphuong: V(.42, .085, [1, 1], ['#ff7a1a', '#ffd23c', '#fff0b0'], [B('Phượng Hoàng Lửa', 'ldphuong', 4, { nhin: -1 })]), // hinh quay dau sang trai
    rong: V(.52, .065, [1, 1], ['#fff0a0', '#ffb01a', '#ff3a1a', '#ff4ab0'], [B('Phượng Hoàng Chúa', 'phuong', 6, { ngang: -1 })], { trum: 1 }),
  };
  // Cap sung theo muc ten: [nong sung, hang dan trong dan.webp, huy hieu he]
  // 15 khau theo muc (LU_BETS): 0..4 Sanh Thuong, 5..9 Giua, 10..14 Lon, moi muc mot khau, ba sanh khong chung khau. Cot 4: mau nhuom (dung lai hinh)
  // CHO THAY HINH SAU: khau 500..900 va 5.000 dang nhuom lai; co hinh rieng thi doi cot 1 sang ten tep moi va bo cot 4
  const SUNG = [['sung1', 0, 'huy-lua'], ['sung2', 0, 'huy-phuong'], ['sung3', 1, 'huy-tuyet'], ['sung1', 1, 'huy-tuyet', '#2a8cff'], ['sung6', 3, 'huy-gio'],
    ['sung2', 2, 'huy-phuong', '#ff5ad8'], ['sung3', 3, 'huy-tuyet', '#2a62ff'], ['sung4', 4, 'huy-gio', '#78d800'], ['sung5', 2, 'huy-canh', '#c8d4ea'], ['sung7', 5, 'huy-ngam', '#b81cff'],
    ['sung4', 4, 'huy-dich'], ['sung5', 2, 'huy-canh'], ['sung7', 5, 'huy-ngam'], ['sung6', 2, 'huy-canh', '#ff3aa0'], ['sung4', 5, 'huy-ngam', '#e81818']];
  const capMuc = muc => Math.min(SUNG.length - 1, Math.max(0, LU_BETS.findLastIndex(x => x <= muc)));
  // May: [hinh, neo x, neo y (ti le san), rong (ti le san), lac, lop truoc hay sau]
  const MAY_GOC = [['may7', 0, 1, .2, .6, 1], ['may8', 1, 1, .26, -.6, 1], ['may5', 1, 0, .11, .5, 1], ['may4', .1, 1, .24, 1, 1], ['may6', .76, 1.02, .2, -1, 1]];
  const MAY_TROI = [['may1', .12, .12, .15, 9, 0], ['may2', .6, .24, .1, 14, 0], ['may3', .3, .55, .2, -11, 0], ['may1', .85, .46, .11, -7, 0], ['may3', .05, .72, .3, 24, 1], ['may2', .55, .66, .17, -19, 1]];
  const HE = { ...Object.fromEntries(luLoai('luoi').map(f => [f.id, { m: f.m, max: f.max, wt: f.wt }])), ldphuong: { m: 300, max: 1, wt: 2 } }; // boss: he so 300 nhu bang boss trong dev, trong so va max rieng cua tro nay (dong bo voi dev/xathan-may-chu.js)
  // Hinh: [so cot, so khung, khung/giay, o rong, o cao, phan o ma con vat chiem theo rong va cao] (nguon/xathan_chim.py, xathan_ld.py)
  // CHAM: dan bay va nhip ban cham lai 25% (chu du an chot), gom tu ban, ky nang va may choi cung
  const CHAM = .75;
  const DAI = window.XATHAN_DAI;
  const LOAT = 40, CHO = 60, TU = 400;
  // Ky nang [id, ten, hinh, hoi chieu (giay), keo dai (giay)]. Van Tien va Thien Loi: moi con trung la mot mui ten thuong o muc dang chon (may chu tru va rut y nhu ban tay)
  const KY = [['khoa', 'Khóa', 'huy-ngam', 6, 10], ['tu', 'Tự bắn', 'huy-canh', 2, 0], ['van', 'Vạn Tiễn', 'huy-phuong', 10, 0], ['loi', 'Thiên Lôi', 'huy-dich', 18, 0]];
  const tile = () => window.tile?.(ID) ?? LU_RTP; // cung bieu thuc voi luChet o may chu (g/luoi.js)
  // 13 loai theo dung thu tu may chu (luLoai('xathan') trong dev/xathan-may-chu.js): 12 cho cua Me Luoi Day roi boss phuong hoang.
  // Moi muc = tile() * 1000 / he so. Khong doc caChet: may chu khong nhan muc rieng cho Xa Than (quantri.js tu choi ca:xathan:*), nen hai ben khop. Sai thu tu hay thieu loai la may chu tra 400.
  const THU = [...luLoai('luoi').map(f => f.id), 'ldphuong'];
  const tiGui = () => THU.map(id => tile() * 1000 / HE[id].m);
  window.XATHAN_TI = { tiGui, THU }; // de test/xathan-sua-review.test.js kiem tiGui so voi may chu
  const giamDong = () => still() || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const dh = () => window.DH?.cfg() ?? { hat: 1, tiet: 0, tro: 60 };
  const ngau = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.max(a, Math.min(b, v));
  const mucDs = () => [...new Set((window.mucSanh?.(ID) ?? LU_SANH).flatMap(s => s.muc))].sort((a, b) => a - b);

  // ===== Hinh: tai mot lan, khi can =====
  // Dai khung (co trong DAI) giai ma ngoai luong ve thanh ImageBitmap: khong giai ma giua chung luc dang ve (nguyen nhan khung). anh[n] giu mot lan cho ca phien
  const anh = {};
  const banNhe = () => (window.innerWidth || 1280) < 600 || dh().tiet >= 1 || (navigator.deviceMemory || 8) <= 4; // dien thoai, chip onboard: o 65%
  // Trum phuong hoang o do hoa Cao / Tu dong: luon ban du net, ke ca dien thoai (ban nhe 65% bi phong mo)
  const trumNet = n => /^(ld)?phuong[hx]?$/.test(n) && (!dh().tiet || window.DH?.chonHien?.() === 'auto') && !navigator.connection?.saveData && !(navigator.deviceMemory <= 2);
  const duong = n => DAI[n] && banNhe() && !trumNet(n) ? `dev/xathan/nhe/${n}.webp` : A(n);
  function tai(n) {
    if (anh[n]) return anh[n];
    const o = anh[n] = { im: null };
    if (DAI[n] && window.createImageBitmap) fetch(duong(n)).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => createImageBitmap(b)).then(b => { o.im = b; }).catch(() => { setTimeout(() => { if (anh[n] === o) delete anh[n]; }, 3000); }); // loi mang: 3 giay sau moi thu lai
    else { const i = new Image(); i.decoding = 'async'; i.onload = () => { (i.decode?.() ?? Promise.resolve()).then(() => { o.im = i; }, () => { o.im = i; }); }; i.src = duong(n); }
    return o;
  }
  const co_ = n => tai(n).im;
  // Roi tro thi tra bo nho cac dai khung da giai ma (hang tram MB); mo lai thi doc tu bo dem cua trinh duyet
  const boAnh = () => { for (const n in anh) if (DAI[n]) { anh[n].im?.close?.(); delete anh[n]; } };
  const taiBo = n => { tai(n); tai(n + 'h'); if (DAI[n + 'x']) tai(n + 'x'); };
  const DOM = {};
  function dom(mau) { // dom sang dung lai cho moi hat: re hon shadowBlur nhieu
    return DOM[mau] ||= (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, '#fff'); g.addColorStop(.18, mau); g.addColorStop(.45, mau + '66'); g.addColorStop(1, mau + '00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return cv;
    })();
  }

  // ===== Tien: giu cho phia trinh duyet cho toi khi may chu tru (nhu g/choi.js). Song qua ca luc dong man =====
  let hang = [], treo = 0, bay = 0, chuoi = Promise.resolve(), hen = 0, san = null;
  const coMay = () => !!window.choiMayChu?.co();
  const ai = () => window.taiKhoan?.nguoi()?.id;
  const conChip = () => w.chip - treo - bay;
  const meDo = () => { const L = w.live[ID]; return L?.may && !L.done ? L : null; };
  const noi = f => (chuoi = chuoi.then(f).catch(e => console.error(e)));
  async function xa() { while (hang.length) await guiLoat(hang.splice(0, LOAT)); }
  const henGui = () => { hen ||= setTimeout(() => { hen = 0; noi(xa); }, 220); };
  async function guiLoat(ds) {
    const tong = ds.reduce((s, x) => s + x.muc, 0); let r;
    try { r = await window.choiMayChu.dat(ID, { viec: 'ban', ti: tiGui(), hu: null, dan: ds.map(x => [x.muc, x.ca, 0]) }, ds[0].uid); }
    finally { treo -= tong; }
    if (!r.ok) { if (san) { san.thoiBan(); san.noi(r.thieu ? 'Không đủ chip. Chọn mức tên nhỏ hơn.' : r.error); } return; }
    for (const [i, thang] of r.kq.trung) san?.ha(ds[i], thang);
    san?.hud();
  }
  const thu = roi => noi(async () => {
    const uid = ai(); await xa();
    if (!coMay() || !meDo()) return;
    const r = await window.choiMayChu.dat(ID, { viec: 'keo', ...(roi && { roi: 1 }) }, uid);
    if (!r.ok) return san?.noi(r.error);
    const L = r.kq.live;
    if (san && L) { san.hud(); san.noi(`Thu thưởng: ${fmt(L.shots)} mũi tên, bắn ${fmt(L.bet)}, thu ${fmt(L.back)} chip. ${outcome(L.back - L.bet)}.`); celebrate(L.back - L.bet, L.bet); }
  });

  // ===== San choi =====
  function mo(cv, o) {
    const c = cv.getContext('2d'), hatMax = () => Math.round(650 * dh().hat * (giamDong() ? .35 : 1));
    let W = 0, H = 0, U = 0, dpr = 1, nen = [], fx = [], tg = 0, t = 0, truoc = 0, vong = 0, raf = 0, dong = false;
    let con = [], xac = [], set_ = [], hoi = {}, khoaDen = 0, kTap = -9, ten = [], hat = [], song = [], chu = [], xu = [], phaoHoa = [], giatT = 1, lac = 0, demXu = { tong: 0, hien: 0, tat: 0 }, sang = 0, loeXu = -9, keng = -9, khoa = null, giu = false, diem = null, tu = 0, nhip = 0, hoiTrum = 7, rung = 0, choang = 0, choangLuc = -9, bang = null, haDem = 0, hudLuc = 0, khoi = false;
    const dm = Math.random;
    const capSung = () => capMuc(o.muc()); // moi muc mot khau sung: bam − + la doi sung
    const nhuom_ = {}, anhSung = i => { const [n, , , mau] = SUNG[i], im = co_(n); if (!im || !mau) return im; return nhuom_[i] ??= luNhuom(ve_(im.width, im.height, g => g.drawImage(im, 0, 0)), mau, 'color', .85); };
    let may = [], danMay = [], dem = 0;
    const caoSung = () => Math.min(U * .25, H * .3);
    const cung = () => ({ x: W / 2, y: H - caoSung() * .42 });
    const cao = l => Math.min(l.to * U, H * (l.trum ? .7 : .55));
    // Toc do ten va nhip ban lay dung cua Me Luoi Day (g/luoi.js: LU_BAN, LU_NHANH, he so co man nhu lu.s)
    const vTen = () => (620 * kep(U / 660, .62, 1.45) + 120) * LU_BAN.toc * LU_NHANH * CHAM;
    const chonLoai = {}; for (const id in LOAI) chonLoai[id] = LOAI[id].ds[Math.random() * LOAI[id].ds.length | 0]; // man hep: moi cho chi mot loai trong mot luot choi, do ton bo nho
    const nhe = () => dh().tiet >= 2;
    for (const n of ['xu', 'chum-xu', 'cot', 'khung-vang', 'troi', 'troi2', 'suong', 'khoi1', 'khoi2', 'bui', 'no', 'dan', 'tran', 'tam', 'khung-ngang', 'khung-tron', ...MAY_GOC.map(m => m[0]), ...MAY_TROI.map(m => m[0]), ...SUNG.map(s => s[0]), ...SUNG.map(s => s[2]), ...KY.map(k => k[2])]) tai(n);
    // Tai va giai ma truoc moi loai se hien (bay va trung don): may yeu, man nho moi cho mot loai
    const motLoai = () => W < 600 || banNhe();
    function taiTruoc() { for (const id in LOAI) for (const l of motLoai() ? [chonLoai[id]] : LOAI[id].ds) taiBo(l.hinh); }

    // Nen thien dinh cua chu du an: phu kin san, cho phep bop toi da 1,35 lan de giu them cung dien tren man doc
    function veNen(i) {
      const im = co_(i ? 'troi2' : 'troi'); if (!im) return null;
      const rong = W + 12, cao_ = H + 12, cv2 = document.createElement('canvas'); cv2.width = rong * dpr; cv2.height = cao_ * dpr;
      const g = cv2.getContext('2d'); g.scale(dpr, dpr);
      const sx = rong / im.width, sy = cao_ / im.height, s = Math.max(sx, sy), kx = kep(sx, s / 1.35, s), ky = kep(sy, s / 1.35, s);
      g.drawImage(im, (rong - im.width * kx) / 2, (cao_ - im.height * ky) / 2, im.width * kx, im.height * ky);
      return cv2;
    }
    function do_() {
      const r = cv.getBoundingClientRect(), d = window.DH?.dpr() ?? Math.min(window.devicePixelRatio || 1, 1.5);
      const w2 = Math.round(cv.clientWidth || r.width), h2 = Math.round(cv.clientHeight || r.height);
      if (!w2 || !h2 || (w2 === W && h2 === H && d === dpr)) return;
      if (W) for (const f of con) { for (const q of f.P) { q.x *= w2 / W; q.y *= h2 / H; } f.x *= w2 / W; f.y *= h2 / H; f.h = Math.min(f.h, h2 * .7); }
      W = w2; H = h2; dpr = d; U = Math.sqrt(W * H); cv.width = W * dpr; cv.height = H * dpr; nen = []; tiaSang = null;
      xepMay(); taiTruoc();
    }

    // ---- Muc tieu ----
    // Duong bay: Bezier bac ba tu mep nay sang mep kia; ca dan cung mot duong, moi con lech mot quang va mot khoang ben
    const diemB = (P, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return { x: a * P[0].x + b * P[1].x + d * P[2].x + e * P[3].x, y: a * P[0].y + b * P[1].y + d * P[2].y + e * P[3].y }; };
    const docB = (P, u) => { const v = 1 - u; return { x: 3 * (v * v * (P[1].x - P[0].x) + 2 * v * u * (P[2].x - P[1].x) + u * u * (P[3].x - P[2].x)), y: 3 * (v * v * (P[1].y - P[0].y) + 2 * v * u * (P[2].y - P[1].y) + u * u * (P[3].y - P[2].y)) }; };
    const giuaSan = () => ({ x: ngau(.18, .82) * W, y: ngau(.1, .66) * H });
    function duong(le) { // le: lui ra ngoai mep bao nhieu
      const trai = Math.random() < .5, tren = Math.random() < .18;
      const p0 = tren ? { x: ngau(.1, .9) * W, y: -le } : { x: trai ? -le : W + le, y: ngau(.06, .68) * H };
      const p3 = { x: (tren ? Math.random() < .5 : !trai) ? W + le : -le, y: ngau(.06, .68) * H };
      return [p0, giuaSan(), giuaSan(), p3];
    }
    const datVi = (f, dt) => {
      const u = kep(f.u, 0, 1), d = docB(f.P, u), dai = Math.hypot(d.x, d.y) || 1, du = f.u - u, b = diemB(f.P, u), lech = f.ben + Math.sin(t * f.f + f.ph) * f.a;
      const x = b.x + d.x * du - d.y / dai * lech, y = b.y + d.y * du + d.x / dai * lech;
      if (dt) {
        const h = Math.atan2(y - f.y, x - f.x), dh_ = Math.atan2(Math.sin(h - f.huong), Math.cos(h - f.huong)), m = Math.min(1, dt * 8);
        f.huong += dh_ * m; f.nghieng += (kep(dh_ * m / dt * .55, -1, 1) - f.nghieng) * Math.min(1, dt * 3);
      } else f.huong = Math.atan2(d.y, d.x);
      f.x = x; f.y = y;
    };
    function sinh(id, giua) {
      const s0 = LOAI[id], l = { ...s0, ...(motLoai() ? chonLoai[id] : s0.ds[Math.random() * s0.ds.length | 0]) }, h = cao(l), [, , , ow, oh] = DAI[l.hinh], wd = h * ow / oh;
      taiBo(l.hinh);
      if (!co_(l.hinh)) return false; // chua giai ma xong thi chua cho vao san (khong hien cham sang thay chim)
      const n = Math.min(HE[id].max - con.filter(f => f.id === id).length || 1, s0.dan[0] + Math.random() * (s0.dan[1] - s0.dan[0] + 1) | 0);
      const le = Math.max(wd, h) * .6, P = duong(le), v = l.v * U * ngau(.85, 1.2), u0 = giua ? ngau(.2, .7) : s0.trum ? .22 : .04, dai0 = Math.hypot(docB(P, 0).x, docB(P, 0).y) || 1;
      for (let i = 0; i < n; i++) { // doi hinh chu V: con dau dan di truoc, hai hang theo sau
        const hang_ = Math.ceil(i / 2), ve = i % 2 ? 1 : -1;
        const f = { id, l, h, w: wd, x: 0, y: 0, P, u: u0 - hang_ * wd * .85 / dai0, ben: ve * hang_ * wd * .8 + ngau(-.15, .15) * wd, v, a: h * ngau(.05, .14), f: ngau(1.1, 2.2), ph: ngau(0, 7), k: ngau(0, 40), loe: -9, don: -9, day: 0, hat: 0, nghieng: 0, huong: 0 };
        datVi(f, 0); con.push(f);
      }
      return true;
    }
    // Boss phun lua xuong: luc don dap, luc tha cham. Chi la hinh: khong trung sung, khong dung toi chip
    let lua = [];
    function bossPhun(f, dt) {
      if (f.x < 0 || f.x > W || f.y < 0 || f.y > H * .6 || (f.phun = (f.phun ?? 1) - dt) > 0) return;
      if (!f.loatB) { f.don_ = !f.don_; f.loatB = f.don_ ? 5 + (Math.random() * 5 | 0) : 2 + (Math.random() * 2 | 0); }
      const v = U * (f.don_ ? ngau(.6, .85) : ngau(.28, .4)), a = Math.atan2(H - f.y, W * ngau(.1, .9) - f.x);
      if (lua.length < 40) lua.push({ x: f.x, y: f.y + f.h * .15, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, hat: 0, r: U * (f.l.trum ? .04 : .028) });
      f.phun = --f.loatB ? (f.don_ ? ngau(.09, .16) : ngau(.35, .6)) : f.don_ ? ngau(.7, 1.4) : ngau(1.8, 3.2);
    }
    function buocChim(f, dt, cham) {
      const u = kep(f.u, 0, 1), d = docB(f.P, u);
      f.u += f.v * dt * cham / (Math.hypot(d.x, d.y) || 1);
      if (f.u >= 1) {
        if (!f.l.trum) { f.chet = true; return; }
        const [, , p2, p3] = f.P; f.P = [p3, { x: p3.x * 2 - p2.x, y: p3.y * 2 - p2.y }, giuaSan(), giuaSan()]; f.u -= 1; // trum luon quanh trong san, khong bo di
      }
      const y = f.y; datVi(f, dt);
      // Vo canh nhanh hon khi bay len, luot cham khi ha
      if (t - f.don < daiDon(f)) f.k = 0; // dai trung don ket thuc o tu the khung bay 0
      else f.k += dt * DAI[f.l.hinh][2] * cham * kep(1 + (y - f.y) / Math.max(dt, .001) / U * 3, .8, 1.25);
    }
    const daiDon = f => DAI[f.l.hinh + 'h'][1] / DAI[f.l.hinh + 'h'][2];
    // Trung don: chay dai khung tu dau; dang chay qua .3 giay thi giat lai tu khung 2 (khong dung hinh). Them cu day lui theo huong ten
    function giat_(f, vx = 0, vy = -1) {
      f.day = 1; const qua = t - f.don, fps = DAI[f.l.hinh + 'h'][2];
      // Giat lai bat dau o khung 5 (het chop trang) de ban lien tuc khong choa; giam chuyen dong: bo han doan chop
      if (qua >= daiDon(f)) f.don = t - (giamDong() ? 7 / fps : 0); else if (qua > .3) f.don = t - (giamDong() ? 7 : 5) / fps;
      const d = Math.hypot(vx, vy) || 1; f.gx = vx / d; f.gy = vy / d; f.gt = t;
    }
    function chon() {
      const co = id => con.filter(f => f.id === id).length;
      const ds = Object.keys(LOAI).filter(id => HE[id].wt && co(id) < HE[id].max);
      let r = Math.random() * ds.reduce((s, id) => s + HE[id].wt, 0);
      return ds.find(id => (r -= HE[id].wt) <= 0) ?? 'com';
    }
    const soCon = () => W < 600 ? 9 : H < 330 ? 9 : 15;

    // ---- Hat, song, chu ----
    const them = p => { if (hat.length < hatMax()) hat.push(p); };
    function toe(x, y, mau, n, luc, co = 1) {
      n = Math.round(n * dh().hat * (giamDong() ? .35 : 1));
      for (let i = 0; i < n; i++) { const g = Math.random() * 6.283, v = luc * (.25 + Math.random()); them({ x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: U * .35, m: mau[i % mau.length], r: ngau(3, 9) * co, s: ngau(.35, .9), t: 0 }); }
    }
    function long_(x, y, mau, n) { // long vu xoay roi
      n = Math.round(n * dh().hat * (giamDong() ? .35 : 1));
      for (let i = 0; i < n; i++) them({ x, y, vx: ngau(-.3, .3) * U, vy: ngau(-.4, .1) * U, g: U * .28, m: mau[i % mau.length], r: ngau(.012, .028) * U, s: ngau(.9, 1.8), t: 0, long: ngau(0, 7), xoay: ngau(-8, 8) });
    }
    const khoi_ = (x, y, n, to, v = .05) => { n = Math.round(n * dh().hat * (giamDong() ? .3 : 1)); for (let i = 0; i < n; i++) them({ x: x + ngau(-.3, .3) * to, y: y + ngau(-.2, .2) * to, vx: ngau(-v, v) * U, vy: ngau(-v * 1.3, .01) * U, g: -U * .02, r: to * ngau(.5, 1), s: ngau(.8, 1.7), t: 0, khoi: 1 }); };
    const hieuUng = p => { if (fx.length < (nhe() ? 8 : 22)) fx.push({ t: 0, ...p }); };
    const vongSong = (x, y, r, mau, s = .55) => song.push({ x, y, r, m: mau, s, t: 0 });
    const chuBay = (x, y, s, co, mau = '#ffd83a') => chu.push({ x, y, s, co, mau, t: 0, song: 1.3 });

    // ---- Ban ----
    // Tra ve muc ten neu duoc ban n mui nua, khong thi bao ly do
    function duocBan(n = 1) {
      const muc = o.muc();
      if (!coMay()) return o.noi('Đăng nhập để bắn.'), thoiBan(), 0;
      if (hang.length + n > CHO || ten.length + n > LU_AIR + 12) return o.noi('Đang chờ máy chủ…'), 0;
      if (conChip() < muc * n) return o.noi('Không đủ chip. Chọn mức tên nhỏ hơn.'), thoiBan(), 0;
      return muc;
    }
    function phong(a, muc, khoa_) { // mot mui ten roi be sung theo goc a
      const g = cung(), v = vTen(), m = caoSung() * .62, x0 = g.x + Math.cos(a) * m, y0 = g.y + Math.sin(a) * m;
      ten.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, muc, uid: ai(), khoa: khoa_, hang: SUNG[capSung()][1], nay: .03, tuoi: 0 }); bay += muc; goc = a; giatT = 0;
    }
    function banTen(x, y) {
      if (ten.length >= LU_AIR) return;
      const muc = duocBan(); if (!muc) { nhip = .25; return; }
      const g = cung(), a = Math.atan2(Math.min(y - g.y, 0), x - g.x);
      phong(a, muc, khoa); nhip = Math.max(nhip, -.05) + LU_BAN.gap / 1000 / CHAM;
      if (t - kTap > .09) { kTap = t; khoi_(g.x + Math.cos(a) * caoSung() * .62, g.y + Math.sin(a) * caoSung() * .62, 1, U * .035, .03); window.sfx?.('tap'); }
      if (tu > 0 && !--tu) { hoi.tu = KY[1][3]; o.veTu(0); }
    }
    function thoiBan() { giu = false; if (tu) hoi.tu = KY[1][3]; tu = 0; o.veTu(0); }
    const trongSan = () => con.filter(f => f.x > 0 && f.x < W && f.y > 0 && f.y < H * .85);
    // Dung ky nang; tra ve true neu da dung
    function ky(id) {
      const k = KY.find(k => k[0] === id);
      if (id === 'tu') { if (tu) { tu = 0; hoi.tu = k[3]; } else if (!(hoi.tu > 0) && duocBan()) tu = TU; o.veTu(tu); return true; }
      if (hoi[id] > 0) return false;
      if (id === 'khoa') { khoaDen = t + k[4]; hoi.khoa = k[4] + k[3]; khoa = null; if (!tu) o.noi('Chạm vào một con để khóa'); return true; }
      const ds = trongSan().sort((a, b) => HE[b.id].m - HE[a.id].m).slice(0, id === 'van' ? 12 : 6), muc = o.muc();
      if (!ds.length || !duocBan(ds.length)) return false;
      hoi[id] = k[3]; window.sfx?.('wave');
      if (id === 'van') ds.forEach((f, i) => phong(-Math.PI / 2 + (i - (ds.length - 1) / 2) * .17, muc, f));
      else { // Thien Loi: set danh thang xuong tung con
        bay += muc * ds.length;
        for (const f of ds) { set_.push({ x: f.x, y: f.y, t: 0, g: Math.random() * 99 }); vongSong(f.x, f.y, f.h * .5, '#9fd8ff', .45); trungTen(f, { muc, uid: ai(), x: f.x, y: f.y, hang: 2 }); }
        if (!giamDong()) { choang = .22; lac = .2; }
      }
      return true;
    }
    function trung_(f, x, y, noi = 1) { // diem (x,y) co nam trong than con chim (hinh da xoay theo huong bay)
      const [, , , , , rx, ry] = DAI[f.l.hinh], a = f.l.nhin ? 0 : f.huong + Math.PI / 2, dx = x - f.x, dy = y - f.y, c_ = Math.cos(a), s_ = Math.sin(a);
      return ((dx * c_ + dy * s_) / (f.w * rx * .46 * noi)) ** 2 + ((dy * c_ - dx * s_) / (f.h * ry * .48 * noi)) ** 2 <= 1;
    }
    function trungTen(f, a) {
      vuaTrung = { f, t };
      bay -= a.muc; treo += a.muc; hang.push({ muc: a.muc, ca: f.id, uid: a.uid, f, x: a.x, y: a.y }); henGui();
      giat_(f, a.vx, a.vy);
      if (t - f.loe > .25) { f.loe = t; toe(a.x, a.y, f.l.mau, 9, U * .3); hieuUng({ dan: a.hang, x: a.x, y: a.y, c: U * .11, s: .28 }); long_(a.x, a.y, f.l.mau, f.l.trum ? 7 : 4); vongSong(a.x, a.y, U * .05, f.l.mau[2] ?? '#fff', .22); }
      if (f.l.trum && !giamDong()) lac = Math.max(lac, .08); // trung trum: rung khung hinh 2-3px, ngan
    }
    // May chu bao ha: con con tren san thi no tai cho, da bay khuat hay vua no thi chi bay xu o cho trung
    function ha(v, thang) {
      if (dong) return;
      const f = v.f, l = f.l, m = HE[f.id].m, tien = thang, con_ = !f.chet && con.includes(f), x = kep(con_ ? f.x : v.x, 30, W - 30), y = kep(con_ ? f.y : v.y, 40, H - 40), bac = m >= 150 ? 3 : m >= 45 ? 2 : m >= 12 ? 1 : 0;
      chuBay(x, y, `+${fmt(thang)}`, U * [.04, .052, .068, .09][bac]);
      // Xu: bung toa 0,3 giay roi tang toc bay cong ve be sung. Moi xu cam mot phan cua so may chu tra (chi de dem len tren man, khong tinh lai)
      const muon = [6, 14, 34, 48][bac], nXu = Math.max(1, Math.min(160 - xu.length, giamDong() ? Math.min(6, muon) : Math.round(muon * (nhe() ? .35 : 1))));
      if (xu.length < 160) for (let i = 0; i < nXu; i++) { const g = Math.random() * 6.283, v = ngau(.25, .75) * U * (bac >= 2 ? 1 : .6); xu.push({ x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v - U * .12, t: 0, cho: .3 + i * .012, dai: ngau(.5, .7), cong: ngau(-.22, .22), p: ngau(0, 6), tien: Math.floor(thang / nXu) + (i < thang % nXu ? 1 : 0) }); }
      else demXu.tong += thang;
      haDem++; o.ha(haDem);
      if (!con_) return;
      f.chet = true; if (khoa === f) khoa = null;
      xac.push({ f, t: 0, dai: DAI[l.hinh + 'x'] ? DAI[l.hinh + 'x'][1] / 26 : .55, xoay: ngau(3, 7) * (Math.random() < .5 ? -1 : 1) });
      toe(x, y, l.mau, [44, 80, 140, 120][bac], U * [.5, .65, .85, 1.05][bac], 1 + bac * .25);
      toe(x, y, ['#ffffff', '#5ae8ff', '#ff5ad8', '#aaff5a', '#ffd83a'], [10, 24, 24, 24][bac], U * [.3, .45, .6, .8][bac]);
      long_(x, y, l.mau, [6, 12, 20, 36][bac]);
      if (!DAI[l.hinh + 'x']) hieuUng({ no: l.no, x, y, c: kep(f.h * [1.5, 1.6, 1, 1][bac], U * .2, bac >= 2 ? U * .3 : U * .5), s: .75 + bac * .2 });
      // Con lon: vong tran phap va chum xu no. Trum: cot sang thay cho no mau, do cho sang chong len nhau
      if (bac >= 2) { hieuUng({ tran: 0, x, y, c: f.h * 1.5, s: 1.5 }); hieuUng({ xu8: 1, x, y, c: kep(f.h * 1.4, U * .3, U * .5), s: .9 }); }
      if (l.trum) hieuUng({ cot: 1, x, y: kep(y + f.h * .3, H * .45, H * .92), s: 1.3 }); // ha trum: cot sang vang tu troi xuong
      khoi_(x, y, [5, 8, 14, 24][bac], f.h * .3, .07);
      if (bac) vongSong(x, y, f.h, l.mau[1], .8);
      window.sfx?.('hit', 2 + bac * 3);
      if (bac >= 2) {
        bang = { s: `${l.ten} ×${m}`, phu: `+${fmt(tien)}`, trum: !!l.trum, he: `×${m}`, ten: l.ten, t: 0, x, y, m: l.mau, tia: 1 };
        window.sfx?.('bigwin');
        if (!giamDong()) { rung = .5; if (t - choangLuc > 1) { choang = .3; choangLuc = t; } for (let i = 1; i <= (bac === 3 ? 8 : 4); i++) phaoHoa.push({ t: i * .22, x: ngau(.12, .88) * W, y: ngau(.12, .55) * H, m: Object.values(LOAI)[i % 12].mau }); }
      }
    }

    // ---- May choi cung: chi de vui mat (nhu luMayBuoc o g/luoi.js). Khong goi trungTen, khong vao hang gui, khong dung toi chip, treo, bay hay so lieu cua nguoi choi ----
    // So may va ten ngau nhien; trong luc choi thinh thoang mot may roi ban hoac may moi vao
    let choMay = null, doiMay = 0;
    // May chi dung muc cua dung sanh dang ngoi (sanh chua muc ten dang chon), khong thay sung cua sanh khac
    const mucMay = () => (window.mucSanh?.(ID) ?? LU_SANH).find(s => s.muc.includes(o.muc()))?.muc ?? o.mucs;
    // Khoang 40% thoi gian (6-8 giay tren moi 9-12 giay) mot may ban cung con voi nguoi choi. May khong bao gio ha con do
    let theoM = null, theoT = ngau(3, 6), vuaTrung = null, chiDiem = null;
    const mucToi = () => coSong(khoa) ? khoa : vuaTrung && t - vuaTrung.t < 2 && coSong(vuaTrung.f) ? vuaTrung.f : null;
    const viTriMay = doc => doc ? [[.88, 0], [.17, 1], [.68, 1], [.45, 1]] : [[.82, 0], [.24, 1], [.74, 1], [.5, 1], [.89, 1], [.13, 0]];
    const tenMay = () => typeof luMayTen === 'function' ? luMayTen(may.map(m => m.ten)) : `Máy ${++dem}`;
    function xepMay() {
      const doc = W < H * 1.1, cho = viTriMay(doc);
      if (!coMayChoi) { may = []; danMay = []; return; }
      if (!choMay) { const o = [...cho.keys()].sort(() => Math.random() - .5); choMay = o.slice(0, 2 + (Math.random() * (cho.length - 1) | 0)); doiMay = ngau(7, 18); }
      const cu = may; may = [];
      for (const i of choMay) {
        if (i >= cho.length) continue;
        const [x, tren] = cho[i], y = tren ? 34 : H - 46;
        may.push(Object.assign(cu.find(m => m.o === i) || { o: i, ten: tenMay(), mau: ['#ffb400', '#ff5ac8', '#5fe0ff'][i % 3], ang: y > H / 2 ? -1.57 : 1.57, cho: ngau(.2, .9), con: 0, muc: null, bet: mucMay()[dm() * mucMay().length | 0], doi: ngau(12, 24), kn: ngau(5, 12), diem: 0, giat: 0 }, { x: x * W, y }));
      }
    }
    function mayVaoRa(dt) {
      if (!choMay || !coMayChoi || (doiMay -= dt) > 0) return;
      doiMay = ngau(7, 18);
      const cho = viTriMay(W < H * 1.1), trong = [...cho.keys()].filter(i => !choMay.includes(i));
      if (trong.length && (choMay.length <= 2 || Math.random() < .5)) choMay.push(trong[Math.random() * trong.length | 0]);
      else if (choMay.length > 2) choMay.splice(Math.random() * choMay.length | 0, 1);
      xepMay(); danMay = danMay.filter(a => may.includes(a.m));
    }
    const coSong = f => f && !f.chet && f.x > 0 && f.x < W && f.y > 0 && f.y < H * .85 && con.includes(f);
    const banMay = (m, ang) => { const v = vTen() * .85, c_ = Math.cos(ang), s_ = Math.sin(ang), r = coMayCo() * .5; if (danMay.length < 34) danMay.push({ m, x: m.x + c_ * r, y: m.y + s_ * r, vx: c_ * v, vy: s_ * v, hang: SUNG[capMuc(m.bet)][1], tuoi: 0 }); };
    function kyMay(m) { // ky nang cua may: chi la hinh, khong dung chip
      const ds = trongSan().sort((a, b) => HE[b.id].m - HE[a.id].m).slice(0, 3);
      if (!ds.length) return;
      const loi = dm() < .5;
      if (loi) for (const f of ds) { set_.push({ x: f.x, y: f.y, t: 0, g: dm() * 99 }); vongSong(f.x, f.y, f.h * .5, '#9fd8ff', .45); mayTrung(f, { m, x: f.x, y: f.y, vx: 0, vy: 1, hang: 2 }); }
      else for (let i = -3; i <= 3; i++) banMay(m, m.ang + i * .14);
      m.giat = 1; chuBay(m.x, m.y + (m.y < H / 2 ? U * .12 : -U * .16), `${m.ten}: ${loi ? 'Thiên Lôi' : 'Vạn Tiễn'}!`, U * .028, m.mau);
    }
    function buocMay(dt) {
      mayVaoRa(dt);
      const dich = mucToi(), muc = mucMay();
      if (theoM && !may.includes(theoM)) theoM = null;
      if (dich && may.length && (theoT -= dt) <= 0) { theoM = theoM ? null : may[dm() * may.length | 0]; theoT = theoM ? ngau(6, 8) : ngau(9, 12); }
      for (const m of may) {
        m.giat = Math.max(0, m.giat - dt * 6); m.doi -= dt;
        if (!muc.includes(m.bet)) m.bet = muc[dm() * muc.length | 0];
        if (theoM === m && dich) m.muc = dich;
        else if (!coSong(m.muc) || m.muc === dich) { const ds = con.filter(f => coSong(f) && f !== dich).sort((a, b) => HE[b.id].m - HE[a.id].m); m.muc = ds[dm() * Math.min(4, ds.length) | 0] || null; } // ban mai mot con toi khi no roi san
        if (m.muc) { let d = Math.atan2(m.muc.y - m.y, m.muc.x - m.x) - m.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); m.ang += d * Math.min(1, dt * 7); }
        if (m.muc && (m.kn -= dt) <= 0) { m.kn = ngau(8, 15); kyMay(m); }
        if ((m.cho -= dt) > 0 || !m.muc) continue;
        if (m.con <= 0) { // het trang: nghi ngan; lau lau moi doi sung, con to thi len muc cao, con nho thi xuong
          m.con = 18 + (dm() * 22 | 0); m.cho = ngau(.35, 1.1);
          if (m.doi <= 0) { const i = muc.indexOf(m.bet), len = HE[m.muc.id].m >= 20; m.bet = muc[len ? (i < muc.length - 1 ? i + 1 : i - 1) : i > 0 ? i - 1 : i + 1] ?? m.bet; m.doi = ngau(14, 26); }
          continue;
        }
        m.con--; m.cho = ngau(.11, .16) / CHAM; m.giat = 1; banMay(m, m.ang);
      }
      danMay = danMay.filter(a => {
        a.tuoi += dt; const n = Math.ceil(Math.hypot(a.vx, a.vy) * dt / (U * .025)) || 1;
        for (let i = 0; i < n; i++) {
          a.x += a.vx * dt / n; a.y += a.vy * dt / n;
          const f = con.find(f => !f.chet && trung_(f, a.x, a.y)); if (!f) continue;
          mayTrung(f, a); return false;
        }
        return a.tuoi < 2.2 && a.x > -40 && a.x < W + 40 && a.y > -40 && a.y < H + 40;
      });
    }
    function mayTrung(f, a) {
      const m = HE[f.id].m, mayChu_ = a.m;
      giat_(f, a.vx, a.vy);
      if (t - f.loe > .25) { f.loe = t; toe(a.x, a.y, f.l.mau, 5, U * .22, .8); hieuUng({ dan: a.hang, x: a.x, y: a.y, c: U * .08, s: .25 }); long_(a.x, a.y, f.l.mau, 2); }
      // Con nao may ha thi roi khoi san (may khong ha boss va con nguoi choi dang khoa); diem may chi de xem
      if (m >= 150 || f === khoa || f === mucToi() || dm() >= tile() / 1000 / m * .5) return; // ban day gap boi nen nua co hoi: san khong bi may quet sach
      f.chet = true; xac.push({ f, t: 0, dai: .6, xoay: ngau(3, 7) * (dm() < .5 ? -1 : 1) });
      mayChu_.diem += mayChu_.bet * m; chuBay(f.x, f.y, `${mayChu_.ten} +${fmt(mayChu_.bet * m)}`, U * .026, mayChu_.mau);
      toe(f.x, f.y, f.l.mau, 26, U * .4); long_(f.x, f.y, f.l.mau, 6);
    }
    const coMayCo = () => kep(U * .15, 44, 118);
    // Nong va bang ten may ve san vao canvas nho: xoay va thu nho hinh goc moi khung hinh ton nhat tren chip onboard
    function veMayChoi() {
      const D = coMayCo(), px = Math.round(D * dpr);
      for (const m of may) {
        const tren = m.y < H / 2, cap = capMuc(m.bet), im = anhSung(cap), z = kep(U * .022, 10, 14), chu_ = `${m.ten} · ${fmt(m.bet)}`;
        if (im && (m.nong?.width !== px || m.nongCap !== cap)) { m.nongCap = cap; m.nong = ve_(px, px, g => g.drawImage(im, 0, 0, px, px)); }
        const khoaBang = chu_ + z + dpr;
        if (m.khoaBang !== khoaBang) {
          m.khoaBang = khoaBang; c.font = `800 ${z}px 'Baloo 2',sans-serif`; m.rong = Math.ceil(c.measureText(chu_).width + z) + 4;
          m.bang = ve_(m.rong * dpr, z * 1.5 * dpr + 4, g => { g.scale(dpr, dpr); g.fillStyle = '#12032ed8'; g.strokeStyle = m.mau; g.lineWidth = 1.5; g.beginPath(); g.roundRect?.(2, 1, m.rong - 4, z * 1.5, z * .75); g.fill(); g.stroke(); g.font = `800 ${z}px 'Baloo 2',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(chu_, m.rong / 2, z * .75 + 2); });
        }
        c.fillStyle = '#12032ec0'; c.beginPath(); c.arc(m.x, m.y, D * .34, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = m.mau; c.stroke();
        if (m.nong) { c.save(); c.translate(m.x, m.y); c.rotate(m.ang + Math.PI / 2); c.drawImage(m.nong, -D / 2, -D * .62 + m.giat * 6, D, D); c.restore(); }
        const y = tren ? m.y + D * .34 + z : m.y - D * .62 - z, x = kep(m.x, m.rong / 2 + 4, W - m.rong / 2 - 4);
        c.drawImage(m.bang, x - m.rong / 2, y - z * .75 - 1, m.rong, m.bang.height / dpr);
      }
    }

    // ---- Vong ve ----
    function buoc(dt) {
      t += dt; nhip -= dt;
      const cham = giamDong() ? .6 : 1;
      tg += dt * (giamDong() ? 0 : 1);
      if (W && (hoiTrum -= dt) <= 0 && !con.some(f => f.l.trum)) { hoiTrum = 1; if (sinh('rong')) { hoiTrum = ngau(30, 46); bang = { s: 'Phượng Hoàng Chúa giáng thế!', t: 0, x: W / 2, y: H * .3, m: LOAI.rong.mau }; window.sfx?.('wave'); } }
      if (W && con.filter(f => !f.l.trum).length < soCon() && Math.random() < dt * 4) sinh(chon());
      for (const k in hoi) hoi[k] = Math.max(0, hoi[k] - dt);
      for (const f of con) {
        const boss = f.l.trum || f.id === 'ldphuong';
        buocChim(f, dt, boss && !giamDong() ? cham * (1 + .6 * Math.sin(t * 1.3 + f.ph)) : cham); if (boss && !f.chet) bossPhun(f, dt); f.day = Math.max(0, f.day - dt * 7);
        // Vet lua keo theo duoi
        if ((f.hat -= dt) <= 0 && !giamDong() && HE[f.id].m >= 12) {
          f.hat = .09 / Math.max(.35, dh().hat) * (f.l.trum ? .5 : 1);
          const c_ = Math.cos(f.huong), s_ = Math.sin(f.huong), lui = f.h * ngau(.15, .4);
          them({ x: f.x - c_ * lui + ngau(-.1, .1) * f.h, y: f.y - s_ * lui + ngau(-.1, .1) * f.h, vx: -c_ * U * ngau(.01, .06), vy: -s_ * U * ngau(.01, .06), g: -U * .02, m: f.l.mau[Math.random() * f.l.mau.length | 0], r: ngau(2.5, 6) * (f.l.trum ? 1.7 : 1), s: ngau(.4, .9), t: 0 });
        }
      }
      buocMay(dt);
      for (const q of lua) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!giamDong() && (q.hat -= dt) <= 0) { q.hat = .05; them({ x: q.x, y: q.y, vx: -q.vx * .12, vy: -q.vy * .12, g: -U * .02, m: '#ff8a20', r: ngau(2, 5), s: .35, t: 0 }); } if (q.y > H * .84) { q.het = true; toe(q.x, q.y, ['#ff7a1a', '#ffd23c'], 8, U * .18, .5); } }
      lua = lua.filter(q => !q.het && q.t < 4 && q.x > -40 && q.x < W + 40);
      con = con.filter(f => !f.chet);
      for (const q of xac) q.t += dt; xac = xac.filter(q => q.t < q.dai);
      for (const q of set_) q.t += dt; set_ = set_.filter(q => q.t < .45);
      if (khoa && (khoa.chet || !con.includes(khoa))) khoa = null;
      const dangKhoa = t < khoaDen;
      if (dangKhoa && !khoa && (giu || tu > 0)) khoa = trongSan().sort((a, b) => HE[b.id].m - HE[a.id].m)[0] ?? null;
      for (let i = 0; i < 3 && (giu || tu > 0) && nhip <= 0; i++) { // may cham van du nhip
        let d = khoa || (giu && diem);
        if (!d) { const g0 = cung(); d = trongSan().sort((a, b) => Math.hypot(a.x - g0.x, a.y - g0.y) - Math.hypot(b.x - g0.x, b.y - g0.y))[0]; }
        if (!d) break;
        banTen(d.x, d.y);
      }
      nhip = Math.max(nhip, -.05);
      for (const a of ten) {
        a.tuoi += dt; if (a.khoa && !a.khoa.chet && a.tuoi > .04) { const dx = a.khoa.x - a.x, dy = a.khoa.y - a.y, d = Math.hypot(dx, dy) || 1, v = vTen(); a.vx = dx / d * v; a.vy = dy / d * v; }
        const buocT = Math.ceil(vTen() * dt / (U * .025)) || 1; // ten nhanh: chia nho de khong xuyen qua chim
        for (let k = 0; k < buocT && !a.het; k++) {
          a.x += a.vx * dt / buocT; a.y += a.vy * dt / buocT;
          for (let i = con.length - 1; i >= 0; i--) { const f = con[i]; if ((!a.khoa || a.khoa.chet || f === a.khoa) && trung_(f, a.x, a.y)) { a.het = true; trungTen(f, a); break; } }
        }
        if (!a.het && (a.tuoi > 2.1 || a.x < -40 || a.x > W + 40 || a.y < -40 || a.y > H + 20)) { a.het = true; bay -= a.muc; } // ten truot: khong mat chip
        if (!a.het && !giamDong() && (a.nay -= dt) <= 0) { a.nay = .05; khoi_(a.x, a.y, 1, U * .022, .01); }
      }
      ten = ten.filter(a => !a.het);
      for (const p of hat) { p.t += dt; p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.long !== undefined) p.long += p.xoay * dt; }
      hat = hat.filter(p => p.t < p.s);
      for (const x of fx) x.t += dt; fx = fx.filter(x => x.t < x.s);
      // Khoi quanh nong sung: luon bay len nhe
      if (W && !giamDong() && !nhe() && Math.random() < dt * 5) { const g0 = cung(), m = caoSung(); khoi_(g0.x + ngau(-.45, .45) * m, g0.y + ngau(-.1, .15) * m, 1, m * .22, .015); }
      // Khoi huong bay len tu hai goc san
      if (W && !giamDong() && !nhe() && Math.random() < dt * (dh().tiet ? 2 : 5)) khoi_(Math.random() < .5 ? W * .03 : W * .97, H * ngau(.86, .98), 1, U * .07, .02);
      for (const x of song) x.t += dt; song = song.filter(x => x.t < x.s);
      for (const x of chu) x.t += dt; chu = chu.filter(x => x.t < x.song);
      const g = cung();
      for (const q of xu) {
        q.t += dt;
        if (q.t < q.cho) { const ham = Math.max(0, 1 - dt * (q.t < .3 ? 6 : 14)); q.vx *= ham; q.vy *= ham; q.x += q.vx * dt; q.y += q.vy * dt; continue; }
        // Duong cong bac hai tu cho dang dung ve be sung, cang gan cang nhanh
        q.x0 ??= q.x; q.y0 ??= q.y;
        const k = Math.min(1, (q.t - q.cho) / q.dai), e = k * k * (.4 + .6 * k), cx = (q.x0 + g.x) / 2 + q.cong * W, cy = Math.min(q.y0, g.y) - Math.abs(q.cong) * H * .4;
        q.x = (1 - e) ** 2 * q.x0 + 2 * (1 - e) * e * cx + e * e * g.x; q.y = (1 - e) ** 2 * q.y0 + 2 * (1 - e) * e * cy + e * e * g.y;
        if (k >= 1) {
          q.het = true; demXu.tong += q.tien; demXu.tat = 0;
          if (giamDong()) continue;
          sang = Math.min(1, sang + .2);
          if (t - loeXu >= .34) { loeXu = t; vongSong(g.x, g.y, caoSung() * .55, '#ffd83a', .3); } // vong loe toi da 3 lan/giay
          if (t - keng > .14) { keng = t; window.sfx?.('chip'); }
        }
      }
      xu = xu.filter(q => !q.het);
      sang = Math.max(0, sang - dt * .9); lac = Math.max(0, lac - dt); giatT += dt;
      if (demXu.tong) {
        demXu.hien = Math.min(demXu.tong, demXu.hien + Math.max((demXu.tong - demXu.hien) * dt * 9, dt * 40));
        if (!xu.length && demXu.hien === demXu.tong && (demXu.tat += dt) > 1.4) demXu = { tong: 0, hien: 0, tat: 0 };
      }
      for (const p of phaoHoa) if ((p.t -= dt) <= 0) { toe(p.x, p.y, p.m, 60, U * .42); vongSong(p.x, p.y, U * .1, p.m[0]); }
      phaoHoa = phaoHoa.filter(p => p.t > 0);
      rung = Math.max(0, rung - dt); choang = Math.max(0, choang - dt * .9);
      if (bang && (bang.t += dt) > 2.4) bang = null;
      if ((hudLuc -= dt) <= 0) { hudLuc = .15; o.hud(); }
    }
    // Ve khung k cua dai n vao o w x h quanh goc toa do; nghieng: hai canh dai ngan khac nhau khi lien
    function veO(n, k, w, h, b = 0) {
      const im = co_(n); if (!im) return false;
      const [cot, so] = DAI[n], ow = im.width / cot, oh = im.height / Math.ceil(so / cot), sx = k % cot * ow, sy = Math.floor(k / cot) * oh;
      const le = window.XATHAN_LE?.[n.replace(/[hx]$/, '')] ?? 1; w *= le; h *= le;   // o noi rong cho canh khong bi cat, co con chim giu nguyen
      if (Math.abs(b) < .06) c.drawImage(im, sx, sy, ow, oh, -w / 2, -h / 2, w, h);
      else { const t_ = w / 2 * (1 + b * .2), p = w / 2 * (1 - b * .2); c.drawImage(im, sx, sy, ow / 2, oh, -t_, -h / 2, t_ + .5, h); c.drawImage(im, sx + ow / 2, sy, ow / 2, oh, 0, -h / 2, p, h); }
      return true;
    }
    function xoayChim(f) { // chim nhin tu tren: dau theo huong bay. Chim ve nghieng: lat theo ben, chuc len xuong. Trum: chi nghieng theo huong lien
      if (f.l.trum) { c.rotate(kep(Math.cos(f.huong) * .3 + f.nghieng * .12, -.4, .4)); if (f.l.ngang && Math.cos(f.huong) > 0) c.scale(-1, 1); }
      else if (f.l.nhin) { const phai = Math.cos(f.huong) > 0, chuc = kep(Math.asin(Math.sin(f.huong)), -.5, .5); c.rotate(phai ? chuc : -chuc); if (phai) c.scale(-1, 1); }
      else c.rotate(f.huong + Math.PI / 2);
    }
    function veCon(f) {
      const h_ = f.l.hinh + 'h', don = (t - f.don) * DAI[h_][2], dung = don < DAI[h_][1] && co_(h_);
      const n = dung ? h_ : f.l.hinh, k = dung ? don | 0 : Math.floor(f.k) % DAI[f.l.hinh][1], nay = 1 + f.day * .06;
      // Cu day lui theo huong ten, tat dan va rung nguoc lai
      const q = t - (f.gt ?? -9), day_ = q < .5 && !giamDong() ? Math.exp(-q * 11) * Math.cos(q * 34) * Math.min(f.h * .12, U * .022) : 0;
      c.save(); c.translate(f.x + (f.gx || 0) * day_, f.y + (f.gy || 0) * day_);
      // Hao quang sau lung: con he so cao sang to hon, tho cham (duoi 1 lan/giay)
      if (HE[f.id].m >= 12 && !dh().tiet) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .18 + .07 * Math.sin(t * 2 + f.ph); const r = f.h * .6; c.drawImage(dom(f.l.mau[1]), -r, -r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      xoayChim(f); c.scale(nay * (1 - Math.abs(f.nghieng) * .1), nay);
      const b = f.l.nhin || f.l.ngang ? 0 : f.nghieng;
      if (veO(n, k, f.w, f.h, b)) {
        const loe = t - f.loe;
        if (loe < .13 && !giamDong() && !dh().tiet) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * (1 - loe / .13); veO(n, k, f.w, f.h, b); } // muc thap: khung trung don da co chop sang san, khong ve cong them
      } else { c.globalCompositeOperation = 'lighter'; c.drawImage(dom(f.l.mau[1]), -f.h / 3, -f.h / 3, f.h / 1.5, f.h / 1.5); }
      c.restore();
    }
    // Chim bi ha: trum chay khung 'x' (guc, chay thanh than hong); con thuong giat, lon vong roi xuong
    function veXac(q) {
      const f = q.f, x_ = f.l.hinh + 'x', k = q.t / q.dai;
      c.save(); c.translate(f.x, f.y);
      if (DAI[x_]) { c.translate(0, k * k * f.h * .15); xoayChim(f); veO(x_, Math.min(DAI[x_][1] - 1, k * DAI[x_][1] | 0), f.w, f.h); }
      else { const h_ = f.l.hinh + 'h'; c.globalAlpha = 1 - k * k; c.translate(0, k * k * f.h * .9); c.rotate(q.xoay * q.t); xoayChim(f); c.scale(1 - k * .45, 1 - k * .45); veO(h_, Math.min(DAI[h_][1] - 1, k * DAI[h_][1] | 0), f.w, f.h); }
      c.restore();
    }
    function veSet(q) {
      const a = 1 - q.t / .45; c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round';
      for (const [rong_, mau] of [[14, '#3a7aff55'], [6, '#8fd0ffcc'], [2, '#ffffff']]) {
        c.globalAlpha = a; c.strokeStyle = mau; c.lineWidth = rong_; c.beginPath(); c.moveTo(q.x + Math.sin(q.g) * W * .08, -10);
        for (let i = 1; i <= 8; i++) { const lech = i === 8 ? 0 : Math.sin(q.g * i * 7 + Math.floor(q.t * 30) * 2.3) * U * .035; c.lineTo(q.x + Math.sin(q.g) * W * .08 * (1 - i / 8) + lech, q.y * i / 8); }
        c.stroke();
      }
      c.drawImage(dom('#7ab8ff'), q.x - U * .08, q.y - U * .08, U * .16, U * .16); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    // Mot o trong tam luoi cot x hang, ve giua (x,y)
    function oLuoi(n, cot, hang, i, j, x, y, rw, rh = rw) { const im = co_(n); if (im) { const w = im.width / cot, h = im.height / hang; c.drawImage(im, i * w, j * h, w, h, x - rw / 2, y - rh / 2, rw, rh); } }
    function tranPhap(hang, x, y, r, alpha, quay, det = 1) {
      c.save(); c.translate(x, y); c.scale(1, det); c.rotate(quay); c.globalCompositeOperation = 'lighter'; c.globalAlpha = alpha;
      oLuoi('tran', 5, 3, Math.floor(tg * 3) % 5, hang, 0, 0, r); c.restore();
    }
    function veMay(ds, truocChim) {
      for (const [n, ax, ay, rong, v, lop] of ds) {
        if (lop !== truocChim) continue;
        const im = co_(n); if (!im) continue;
        const goc_ = ds === MAY_GOC, w = rong * Math.max(W, H * .9) * (goc_ ? 1 : 1.1), h = w * im.height / im.width;
        let x, y;
        if (goc_) { x = ax * (W - w) + Math.sin(tg * .16 * Math.abs(v) + ax * 5) * 9 * v + (ax < .02 ? -10 : ax > .98 ? 10 : 0); y = ay ? H * ay - h + 8 + Math.sin(tg * .23 + ax * 9) * 5 : -8 + Math.sin(tg * .21) * 5; }
        else { x = ((ax * (W + w) + tg * v * Math.max(.5, W / 1100)) % (W + w) + W + w) % (W + w) - w; y = H * ay + Math.sin(tg * .3 + ax * 7) * 7; }
        c.globalAlpha = goc_ ? 1 : lop ? .82 : .7; c.drawImage(im, x, y, w, h); c.globalAlpha = 1;
      }
    }
    function veKhoi(n, y, cao_, v, alpha) {
      const im = co_(n); if (!im) return;
      const w = Math.max(900, W * 1.3), x = ((tg * v) % w + w) % w;
      c.globalAlpha = alpha; for (const dx of [x - w, x]) c.drawImage(im, dx, y, w + 1, cao_); c.globalAlpha = 1;
    }
    // Hinh nho ve san mot lan: den troi, canh hoa dao, quang sang, chum tia sang
    const ve_ = (w, h, f) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); f(k.getContext('2d'), k.width, k.height); return k; };
    const denTroi = ve_(64, 80, g => {
      const q = g.createRadialGradient(32, 40, 4, 32, 40, 34); q.addColorStop(0, 'rgba(255,190,80,.75)'); q.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 80);
      const th = g.createLinearGradient(18, 0, 46, 0); th.addColorStop(0, '#8a1408'); th.addColorStop(.5, '#ffb03a'); th.addColorStop(1, '#a01e0a');
      g.fillStyle = th; g.beginPath(); g.moveTo(22, 22); g.quadraticCurveTo(32, 16, 42, 22); g.quadraticCurveTo(50, 40, 40, 56); g.lineTo(24, 56); g.quadraticCurveTo(14, 40, 22, 22); g.fill();
      g.strokeStyle = '#ffd86a'; g.lineWidth = 1.5; for (const x of [27, 32, 37]) { g.beginPath(); g.moveTo(x, 20); g.quadraticCurveTo(x + (x - 32) * 1.4, 39, x, 56); g.stroke(); }
      g.fillStyle = '#e8a92a'; g.fillRect(23, 55, 18, 4); g.fillRect(25, 18, 14, 4); g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(32, 52, 5, 3, 0, 0, 7); g.fill();
      g.strokeStyle = '#d2481a'; g.beginPath(); for (const x of [28, 32, 36]) { g.moveTo(x, 59); g.lineTo(x, 72); } g.stroke();
    });
    const canhHoa = ['#ffc4d8', '#ff93b8', '#ffe6ee'].map(mau => ve_(24, 24, g => { const q = g.createLinearGradient(4, 4, 20, 20); q.addColorStop(0, '#fff'); q.addColorStop(1, mau); g.fillStyle = q; g.beginPath(); g.moveTo(3, 12); g.bezierCurveTo(6, 2, 19, 2, 22, 10); g.lineTo(18, 12); g.lineTo(22, 14); g.bezierCurveTo(19, 22, 6, 22, 3, 12); g.fill(); }));
    let tiaSang = null;
    const veTia = () => ve_(W / 2, H / 2, (g, w, h) => {
      g.scale(w / W, h / H);
      for (let i = 0; i < 5; i++) {
        const x0 = W * (.16 + .17 * i), lech = (i - 2) * W * .09, r = W * (.035 + .02 * (i % 3)), gr = g.createLinearGradient(0, 0, 0, H * .85);
        gr.addColorStop(0, 'rgba(255,230,170,.24)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - r * .25, 0); g.lineTo(x0 + r * .25, 0); g.lineTo(x0 + lech + r, H * .85); g.lineTo(x0 + lech - r, H * .85); g.fill();
      }
    });
    // Moi vi tri tinh thang tu dong ho tg (khong can luu trang thai); tg dung yen khi nguoi choi chon giam chuyen dong
    const le_ = v => v - Math.floor(v), hg = i => le_(Math.sin(i * 127.1 + 3.7) * 43758.5453);
    function veDen() {
      const n = [7, 4, 0, 0][dh().tiet] ?? 0;
      for (let i = 0; i < n; i++) {
        const s = kep(U * (.035 + .045 * hg(i)), 16, 70), y = H * 1.15 - le_(hg(i + 9) + tg * (.012 + .016 * hg(i + 3))) * H * 1.35, x = W * (.04 + .92 * hg(i + 5)) + Math.sin(tg * .5 + i * 2) * W * .025;
        c.globalAlpha = .6 + .4 * hg(i); c.drawImage(denTroi, x - s / 2, y - s * .62, s, s * 1.25);
      }
      c.globalAlpha = 1;
    }
    function veHoa() {
      const n = [30, 15, 7, 0][dh().tiet] ?? 0;
      for (let i = 0; i < n; i++) {
        const s = kep(U * (.012 + .016 * hg(i + 2)), 7, 24), v = .035 + .05 * hg(i + 4);
        const y = le_(hg(i) + tg * v) * (H + 40) - 20, x = le_(hg(i + 7) + tg * v * .45 + Math.sin(tg * .7 + i) * .025) * (W + 40) - 20;
        c.save(); c.translate(x, y); c.rotate(tg * (1 + hg(i + 1) * 2) + i); c.scale(1, Math.cos(tg * (2 + hg(i + 6) * 2) + i) * .8 + .2); c.globalAlpha = .88; c.drawImage(canhHoa[i % 3], -s / 2, -s / 2, s, s); c.restore();
      }
      c.globalAlpha = 1;
    }
    function veDomSang() {
      const n = [22, 10, 0, 0][dh().tiet] ?? 0; if (!n) return;
      c.globalCompositeOperation = 'lighter'; const d = dom('#ffd86a');
      for (let i = 0; i < n; i++) { const r = kep(U * .006 * (1 + hg(i)), 3, 12), y = H - le_(hg(i + 11) + tg * (.02 + .03 * hg(i + 2))) * H, x = W * hg(i + 13) + Math.sin(tg * .8 + i) * 12; c.globalAlpha = .35 + .55 * Math.abs(Math.sin(tg * (1.2 + hg(i)) + i)); c.drawImage(d, x - r, y - r, r * 2, r * 2); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    function veTroi() {
      nen[0] ||= veNen(0);
      if (nen[0]) c.drawImage(nen[0], -6, -6, W + 12, H + 12); else { c.fillStyle = '#1b1b5c'; c.fillRect(-20, -20, W + 40, H + 40); }
      // Khi Phuong Hoang Chua hien ra, troi doi sang dai ngan ha
      const coTrum = con.some(f => f.l.trum); troiTrum = kep(troiTrum + (coTrum ? 1 : -1) * kep(t - troiLuc, 0, .1) * 1.8, 0, 1); troiLuc = t; // doi troi trong nua giay, khong de hai nen chong nhau lau
      if (troiTrum > 0 && (nen[1] ||= veNen(1))) { c.globalAlpha = troiTrum; c.drawImage(nen[1], -6, -6, W + 12, H + 12); c.globalAlpha = 1; }
      if (nhe()) return;
      c.save(); c.globalCompositeOperation = 'lighter';
      const s = !dh().tiet && co_('suong'); if (s) { const w = W * 1.5, h = Math.max(H, w * s.height / s.width); c.globalAlpha = .34 + .08 * Math.sin(tg * .4); c.drawImage(s, -W * .25 + Math.sin(tg * .07) * W * .2, -h * .05 + Math.cos(tg * .09) * H * .05, w, h); }
      // Quang mat troi tho cham tren dinh va chum tia sang (ve san mot lan, moi khung chi dich va doi do dam)
      const rq = Math.max(W, H) * .5; c.globalAlpha = .2 + .07 * Math.sin(tg * .7); c.drawImage(dom('#ffb43a'), W / 2 - rq, -rq, rq * 2, rq * 2);
      tiaSang ||= veTia(); c.globalAlpha = .7 + .25 * Math.sin(tg * .5); c.drawImage(tiaSang, Math.sin(tg * .18) * W * .06 - W * .04, -4, W * 1.08, H);
      c.restore();
    }
    // Khung thang lon: ha trum dung khung canh vang (dot 3), con lon dung khung tron, loi bao trum dung khung ngang
    function veKhung(b) {
      const loai = b.trum ? 'khung-vang' : b.phu ? 'khung-tron' : 'khung-ngang', im = co_(loai), a = kep(Math.min(b.t * 5, (2.4 - b.t) * 2.5), 0, 1), no = giamDong() ? 1 : 1 + Math.max(0, .25 - b.t) * 1.2;
      const ti = im ? im.height / im.width : .5, w = (loai === 'khung-vang' ? Math.min(W * .92, H * .66 / ti, 620) : loai === 'khung-tron' ? Math.min(W * .7, H * .6, 420) : Math.min(W * .94, H * 1.5, 640)) * no, h = w * ti;
      const x = W / 2, y = loai === 'khung-ngang' ? Math.max(h * .42, H * .17) : H * .4;
      c.globalAlpha = a; if (im) c.drawImage(im, x - w / 2, y - h / 2, w, h);
      const vua = (s2, co, hop) => Math.min(co, hop / s2.length * 1.75);
      if (loai === 'khung-vang') { chuVang(b.phu, x, y + h * .02, vua(b.phu, w * .085, w * .4), '#ffd83a'); const s2 = `${b.ten} ${b.he}`; chuVang(s2, x, y + h * .265, vua(s2, w * .042, w * .34), '#ffd83a'); }
      else if (loai === 'khung-tron') { chuVang(b.he, x, y - h * .085, w * .075, '#ffd83a'); chuVang(b.phu, x, y + h * .045, vua(b.phu, w * .11, w * .34), '#ffd83a'); chuVang(b.ten, x, y + h * .44, Math.min(w * .09, w / b.ten.length * 1.6), '#ffd83a'); }
      else chuVang(b.s, x, y, vua(b.s, w * .055, w * .5), '#ffd83a');
      c.globalAlpha = 1;
    }
    // Chu vien day va chuyen mau ton CPU neu ve lai moi khung: ve mot lan vao canvas nho roi dan (toi da 60 chu gan nhat)
    const chuKho = new Map(); let demChu = '', demLuc = -9; // so dem xu doi toi da 10 lan/giay de khong ve chu moi moi khung
    function chuVang(s, x, y, co, mau, to = 1) {
      const cc = Math.max(8, Math.round(co / 3) * 3), khoa_ = `${s}|${mau}|${cc}|${dpr}`;
      let k = chuKho.get(khoa_);
      if (!k) {
        const font = `900 ${cc}px 'Paytone One','Baloo 2',sans-serif`; c.font = font;
        const rong = Math.ceil(c.measureText(s).width + cc * .6), cao_ = Math.ceil(cc * 1.7);
        k = ve_(rong * dpr, cao_ * dpr, g => {
          g.scale(dpr, dpr); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = cc * .24; g.strokeStyle = '#3a0c00'; g.strokeText(s, rong / 2, cao_ / 2);
          const q = g.createLinearGradient(0, cao_ / 2 - cc / 2, 0, cao_ / 2 + cc / 2); q.addColorStop(0, '#fffbe6'); q.addColorStop(.5, mau); q.addColorStop(1, '#ff6a00'); g.fillStyle = q; g.fillText(s, rong / 2, cao_ / 2);
        });
        k.w = rong; k.h = cao_; chuKho.set(khoa_, k); if (chuKho.size > 60) chuKho.delete(chuKho.keys().next().value);
      }
      const ti = co / cc * to; c.drawImage(k, x - k.w * ti / 2, y - k.h * ti / 2, k.w * ti, k.h * ti);
    }
    function ve() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rung > 0) c.translate(Math.sin(t * 61) * rung * 12, Math.cos(t * 47) * rung * 9);
      else if (lac > 0) c.translate(Math.sin(t * 90) * 2.5, Math.cos(t * 70) * 2);
      veTroi();
      if (!nhe()) veKhoi('khoi1', H * .12, H * .55, 7, .42);
      if (!nhe()) veMay(MAY_TROI, 0);
      veDen();
      if (bang?.tia && !giamDong()) { c.save(); c.translate(bang.x, bang.y); c.rotate(t * .5); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, 1 - bang.t / 2) * .2; for (let i = 0; i < 14; i++) { c.rotate(6.283 / 14); c.fillStyle = bang.m[i % bang.m.length]; c.beginPath(); c.moveTo(0, 0); c.lineTo(U, -U * .06); c.lineTo(U, U * .06); c.fill(); } c.restore(); }
      for (const f of con) if (f.l.trum) tranPhap(1, f.x, f.y, f.h * 1.15, .5, tg * .3);
      for (const f of [...con].sort((a, b) => !!b.l.trum - !!a.l.trum || HE[b.id].m - HE[a.id].m)) veCon(f); // con lon o duoi de khong che dan nho
      for (const q of xac) veXac(q);
      if (lua.length) { c.save(); c.globalCompositeOperation = 'lighter'; for (const q of lua) { const r = q.r * (1 + .15 * Math.sin(q.t * 30)); c.drawImage(dom('#ff5a10'), q.x - r * 2, q.y - r * 2, r * 4, r * 4); c.drawImage(dom('#ffe27a'), q.x - r, q.y - r, r * 2, r * 2); } c.restore(); }
      if (!nhe()) veKhoi('khoi2', H * .52, H * .5, -15, .3);
      veMay(MAY_GOC, 1);
      if (!nhe()) veMay(MAY_TROI, 1);
      veDomSang(); veHoa();
      // Khoi: ve binh thuong (khong cong sang) de ra lan khoi that
      const bui = co_('bui');
      if (bui) for (const p of hat) if (p.khoi) { const k = p.t / p.s, r = p.r * (.6 + k * 1.4); c.globalAlpha = Math.min(1, k * 6) * (1 - k) * .55; c.drawImage(bui, p.x - r, p.y - r, r * 2, r * 2); }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter';
      for (const p of hat) {
        if (p.khoi) continue;
        const k = 1 - p.t / p.s; c.globalAlpha = Math.min(1, k * 1.6);
        if (p.long !== undefined) { c.save(); c.translate(p.x, p.y); c.rotate(p.long); c.fillStyle = p.m; c.beginPath(); c.ellipse(0, 0, p.r, p.r * .26, 0, 0, 7); c.fill(); c.fillStyle = '#ffffffaa'; c.fillRect(-p.r, -.6, p.r * 2, 1.2); c.restore(); }
        else { const r = p.r * (.6 + k); c.drawImage(dom(p.m), p.x - r * 1.6, p.y - r * 1.6, r * 3.2, r * 3.2); }
      }
      for (const x of song) { const k = x.t / x.s; c.globalAlpha = (1 - k) * .9; c.strokeStyle = x.m; c.lineWidth = 2 + (1 - k) * 9; c.beginPath(); c.arc(x.x, x.y, x.r * (.2 + .8 * (1 - (1 - k) ** 3)), 0, 7); c.stroke(); }
      c.globalAlpha = 1;
      // No trung va no ha muc tieu (hinh chu du an, nen den, ve cong sang); hai khung ke nhau tan vao nhau
      for (const p of fx) {
        const k = p.t / p.s;
        if (p.tran !== undefined) { tranPhap(p.tran, p.x, p.y, Math.min(p.c, U * .6) * (.5 + .6 * Math.min(1, k * 3)), Math.min(1, (1 - k) * 2) * .45, k * 1.6); c.globalCompositeOperation = 'lighter'; continue; }
        if (p.xu8 || p.cot) { // cot sang (5 khung) va chum xu no (8 khung), hai khung ke nhau tan vao nhau
          const n = p.cot ? 5 : 8, i = k * (n - 1), i0 = i | 0, du = i - i0, diu = (p.cot ? (giamDong() ? .5 : .85) : (giamDong() ? .6 : .9)) * (k > .8 ? (1 - k) / .2 : 1);
          const tron = c.globalCompositeOperation; c.globalCompositeOperation = 'source-over';
          for (const [j, a] of [[i0, 1 - du], [Math.min(n - 1, i0 + 1), du]]) {
            c.globalAlpha = a * diu;
            if (p.xu8) oLuoi('chum-xu', 8, 1, j, 0, p.x, p.y, p.c);
            else { const cao_ = p.y * 1.14, rong = cao_ * 192 / 544; oLuoi('cot', 5, 1, j, 0, p.x, p.y - cao_ * .36, rong, cao_); }
          }
          c.globalCompositeOperation = tron; continue;
        }
        const i = p.dan !== undefined ? 2 + k * 3 : k * 5, i0 = Math.min(4, i | 0), du = Math.min(1, i - i0), mo_ = k > .75 ? (1 - k) / .25 : 1;
        const rw = p.c * (.75 + .35 * k), y = p.y - (p.no !== undefined && i0 === 0 ? i * p.c * .12 : 0);
        for (const [j, a] of [[i0, (1 - du) * mo_], [Math.min(4, i0 + 1), du * mo_]]) {
          c.globalAlpha = a * (giamDong() || p.c > U * .35 ? .65 : 1); // no lon thi diu lai de khong choa mat
          if (p.dan !== undefined) oLuoi('dan', 5, 6, j, p.dan, p.x, p.y, rw, rw * 128 / 176); else oLuoi('no', 5, 10, j, p.no, p.x, y, rw);
        }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
      for (const a of danMay) { c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(a.vy, a.vx)); const L = U * .1; c.globalAlpha = .8; oLuoi('dan', 5, 6, 1, a.hang, -L * .26, 0, L, L * 128 / 176); c.restore(); }
      c.globalAlpha = 1;
      for (const a of ten) {
        c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(a.vy, a.vx)); const L = U * .15; oLuoi('dan', 5, 6, 1, a.hang, -L * .26, 0, L, L * 128 / 176); c.restore();
      }
      c.globalCompositeOperation = 'source-over';
      if (khoa && !khoa.chet) { const r = Math.min(khoa.w, khoa.h) * .42, im = co_('tam'); if (im) { c.save(); c.translate(khoa.x, khoa.y); c.rotate(giamDong() ? 0 : t * 1.2); c.globalAlpha = .75; c.drawImage(im, -r / 2, -r / 2, r, r); c.restore(); c.globalAlpha = 1; } }
      for (const q of set_) veSet(q);
      veMayChoi(); veSung();
      const dongXu = co_('xu');
      if (dongXu) for (const q of xu) { const r = Math.max(9, U * .024); c.drawImage(dongXu, (Math.floor(q.t * 14 + q.p) % 6) * 96, 0, 96, 96, q.x - r, q.y - r, r * 2, r * 2); }
      if (demXu.tong) { const g = cung(), co = Math.max(15, U * .032); c.globalAlpha = 1 - kep((demXu.tat - 1) / .4, 0, 1); if (t - demLuc > .1 || demXu.hien === demXu.tong) { demLuc = t; demChu = `+${fmt(Math.round(demXu.hien))}`; } chuVang(demChu, g.x - caoSung() * .95, g.y - co * .2, co, '#ffd83a'); c.globalAlpha = 1; }
      for (const x of chu) { const k = x.t / x.song; c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; const to = giamDong() ? 1 : 1 + Math.max(0, .18 - x.t) * 3; chuVang(x.s, kep(x.x, x.co * 2, W - x.co * 2), x.y - k * U * .09, x.co, x.mau, to); }
      c.globalAlpha = 1;
      if (chiDiem) { const f = [...con].reverse().find(f => trung_(f, chiDiem.x, chiDiem.y, 1.15)); if (f) chuVang(`×${HE[f.id].m}`, kep(f.x, 30, W - 30), Math.max(18, f.y - f.h * .42), kep(U * .05, 17, 34), '#ffd23c'); } // tro vao con nao thi hien he so cua con do
      if (bang) veKhung(bang);
      if (choang > 0) { c.fillStyle = `rgba(255,236,190,${choang})`; c.fillRect(-20, -20, W + 40, H + 40); }
    }
    // Nong sung phuong: xoay theo huong ban, giat nhe; duoi chan la vong tran phap, canh la huy hieu he cua cap sung
    let goc = -1.5708, troiTrum = 0, troiLuc = 0;
    function veSung() {
      const g = cung(), m = caoSung(), [, , huy] = SUNG[capSung()], im = anhSung(capSung());
      // Giat lui 10px trong 0,05 giay roi hoi ve trong 0,1 giay
      const giat = giamDong() ? 0 : giatT < .05 ? giatT / .05 * 10 : Math.max(0, 1 - (giatT - .05) / .1) * 10;
      tranPhap(2, g.x, g.y + m * .2, m * 1.6, .5, tg * .35, .42);
      c.save(); c.translate(g.x, g.y); c.rotate(kep(goc + 1.5708, -1.15, 1.15)); c.translate(0, giat);
      if (im) { const s = m * 1.25; c.drawImage(im, -s / 2, -s * .68, s, s); }
      c.restore();
      if (sang > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = sang * .45; c.drawImage(dom('#ffc83a'), g.x - m * .6, g.y - m * .6, m * 1.2, m * 1.2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      const h = co_(huy); if (h) { const s = m * .34; c.drawImage(h, g.x + m * .66, g.y - s * .2, s, s); }
    }

    function khung(luc) {
      if (dong) return false;
      if (!W || !(dem++ % 10)) do_(); if (!W) return;
      // play() goi PLAY truoc khi mo hop thoai: luc dung man chua co kich thuoc. Do san lan dau khi da giai ma duoc vai loai (toi da cho 3 giay)
      if (!khoi && (Object.values(chonLoai).filter(l => co_(l.hinh)).length >= 6 || dem > 180)) { khoi = true; for (let i = 0; i < 24 && con.length < soCon(); i++) sinh(chon(), true); }
      const dt = kep((luc - truoc) / 1000, 0, .05); truoc = luc;
      buoc(dt); ve();
    }
    function bat() {
      truoc = performance.now();
      if (window.DH) vong = window.DH.vong(khung, () => window.DH.cfg().tiet >= 2 ? window.DH.cfg().tro : 60); // muc Vua (chip onboard) truoc day chi 30 khung/giay
      else { const chay = luc => { if (khung(luc) !== false) raf = requestAnimationFrame(chay); }; raf = requestAnimationFrame(chay); }
    }
    const cho = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    cv.onpointerdown = e => {
      e.preventDefault(); cv.setPointerCapture?.(e.pointerId); diem = chiDiem = cho(e); giu = true; o.noi('');
      const trungCon = [...con].reverse().find(f => trung_(f, diem.x, diem.y, 1.2)) ?? null;
      khoa = t < khoaDen ? trungCon ?? khoa : trungCon;
      if (nhip <= 0) { const d = khoa || diem; banTen(d.x, d.y); }
    };
    cv.onpointerleave = () => { chiDiem = null; };
    cv.onpointermove = e => { chiDiem = cho(e); if (giu) { diem = cho(e); if (t >= khoaDen && khoa && !trung_(khoa, diem.x, diem.y, 2.5)) khoa = null; } };
    cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => { if (e?.pointerType === 'touch') chiDiem = null; giu = false; if (!tu && t >= khoaDen) khoa = null; };
    cv.oncontextmenu = e => e.preventDefault();
    cv.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (nhip > 0) return; const d = trongSan().at(-1); if (d) banTen(d.x, d.y); };
    const an = () => { if (document.hidden) thoiBan(); };
    document.addEventListener('visibilitychange', an); window.addEventListener('blur', thoiBan);
    bat();
    return {
      ha, thoiBan, noi: s => o.noi(s), hud: () => o.hud(),
      ky, may: () => may.map(m => ({ ten: m.ten, diem: m.diem, bet: m.bet })), batMay(b) { coMayChoi = b; may = []; danMay = []; if (W) xepMay(); },
      hoi: () => ({ khoa: [hoi.khoa || 0, t < khoaDen], tu: [hoi.tu || 0, tu > 0], van: [hoi.van || 0, false], loi: [hoi.loi || 0, false] }),
      // Cho test va chup anh
      xem: () => ({ con: con.map(f => ({ id: f.id, hinh: f.l.hinh, x: f.x, y: f.y, w: f.w, h: f.h, huong: f.huong })), xac: xac.length, ten: ten.length, hat: hat.length, xu: xu.length, danMay: danMay.length, may: may.length, sung: capSung, fx: fx.map(p => p.cot ? 'cot' : p.xu8 ? 'chum' : p.no !== undefined ? 'no' + p.no : p.dan !== undefined ? 'dan' : 'tran'), dem: demXu.tong, W, H }),
      dong() { dong = true; if (vong) window.DH.thoi(vong); cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', an); window.removeEventListener('blur', thoiBan); bay = 0; boAnh(); }, // ten dang bay chua tru chip
    };
  }

  // ===== Man tro =====
  const H = n => `<img src="${A(n)}" alt="" width="18" height="18">`;
  const hinhNho = n => { const [cot, so, , w, h] = DAI[n]; return `<i style="background-image:url(${duong(n)});background-size:${cot * 100}% ${Math.ceil(so / cot) * 100}%;aspect-ratio:${w}/${h}"></i>`; };
  let bet = 0, coMayChoi = true;
  const gonMuc = m => m >= 1000 ? `${String(m / 1000).replace('.', ',')}K` : String(m);
  PLAY[ID] = () => {
    san?.dong(); san = null;
    const dlg = $('dlg'), ds = mucDs(); dlg.className = 'xth-dlg'; // khong dung lop g-<tro>: veChip (g/choi.js) se goi HUD cua ban ca
    if (!ds.includes(bet)) bet = ds[0];
    $('body').innerHTML = `<div class="xth"><h2>${TEN}</h2>
      <div class="xth-hud"><span>${H('huy-bang')}Chip <b id="xth-chip">0</b></span><span>${H('huy-lua')}Lãi lỗ <b id="xth-net">0</b></span><span>${H('huy-gio')}Đạn <b id="xth-shots">0</b></span><span>${H('huy-dich')}Đã hạ <b id="xth-ha">0</b></span></div>
      <div class="xth-san"><canvas id="xth-cv" tabindex="0" role="img" aria-label="Sân bắn phượng hoàng. Chạm hoặc giữ để bắn, chạm vào một con để khóa mục tiêu."></canvas><div id="xth-msg" role="status" aria-live="polite"></div>
        <button type="button" id="xth-xem" aria-label="Bảng thưởng" aria-expanded="false">?</button>
        <div id="xth-bang" hidden><h3>Bảng thưởng</h3><p>Trúng là có cơ hội hạ; hạ được nhận hệ số × mức tên. Trượt không mất chip.</p>
          <ul>${Object.entries(LOAI).flatMap(([id, l]) => l.ds.map(d => `<li>${hinhNho(d.hinh)}<span>${d.ten}</span><b>×${HE[id].m}</b></li>`)).join('')}</ul><p>Các khẩu súng ở góc do máy điều khiển, không phải người thật. Điểm của máy chỉ để xem, không lấy và không cộng chip của bạn.</p><button type="button" id="xth-may" class="go alt" aria-pressed="${coMayChoi}">${coMayChoi ? 'Tắt máy' : 'Bật máy'}</button> <button type="button" id="xth-dong" class="go alt">Đóng</button></div></div>
      <div class="xth-thanh"><div class="xth-muc" role="group" aria-label="Mức mỗi mũi tên"><button type="button" data-doi-muc="-1" aria-label="Giảm mức tên">−</button><output id="xth-muc" aria-live="polite"></output><button type="button" data-doi-muc="1" aria-label="Tăng mức tên">+</button></div>
        <div class="xth-kys">${KY.map(([id, ten_, hinh]) => `<button type="button" class="xth-ky" data-ky="${id}" aria-pressed="false">${H(hinh)}<span>${ten_}</span><em></em></button>`).join('')}</div>
        <button type="button" id="xth-thu" class="go" disabled>Thu thưởng</button></div></div>`;
    const msg = $('xth-msg'); let henMsg = 0, daHa = 0;
    const noiChu = s => { msg.textContent = s || ''; clearTimeout(henMsg); if (s) henMsg = setTimeout(() => { msg.textContent = ''; }, 4200); };
    const veKy = () => {
      const h = san?.hoi(); if (!h) return;
      for (const b of $('body').querySelectorAll('[data-ky]')) {
        const [con_, dang] = h[b.dataset.ky], [, , , lau, dai] = KY.find(k => k[0] === b.dataset.ky);
        b.setAttribute('aria-pressed', dang); b.style.setProperty('--hoi', dang ? 0 : Math.min(1, con_ / (lau + dai))); b.lastElementChild.textContent = !dang && con_ > .05 ? Math.ceil(con_) : '';
      }
    };
    const veMuc = () => { const i = ds.indexOf(bet); $('xth-muc').textContent = gonMuc(bet); const [tru, cong] = $('body').querySelectorAll('[data-doi-muc]'); tru.disabled = i <= 0; cong.disabled = i >= ds.length - 1; };
    const hud = () => {
      if (!$('xth-chip')) return;
      const L = meDo(), net = L ? L.back - L.bet : 0;
      $('xth-chip').textContent = fmt(Math.max(0, conChip())); $('xth-net').textContent = `${net > 0 ? '+' : ''}${fmt(net)}`; $('xth-shots').textContent = fmt(L ? L.shots : 0);
      $('xth-thu').disabled = !L && !hang.length;
      veKy();
    };
    const muon = mo($('xth-cv'), {
      muc: () => bet, mucs: ds, noi: noiChu, hud, ha: () => { $('xth-ha').textContent = ++daHa; }, veTu: () => veKy(),
    });
    san = muon;
    $('body').querySelector('.xth').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.doiMuc) { const m = ds[ds.indexOf(bet) + +b.dataset.doiMuc]; if (m !== undefined) { bet = m; veMuc(); window.sfx?.('chip'); } }
      else if (b.id === 'xth-may') { coMayChoi = !coMayChoi; muon.batMay(coMayChoi); b.setAttribute('aria-pressed', coMayChoi); b.textContent = coMayChoi ? 'Tắt máy' : 'Bật máy'; }
      else if (b.dataset.ky) { if (muon.ky(b.dataset.ky)) veKy(); }
      else if (b.id === 'xth-thu') { muon.thoiBan(); thu(); }
      else if (b.id === 'xth-xem' || b.id === 'xth-dong') { muon.thoiBan(); const bg = $('xth-bang'); bg.hidden = b.id === 'xth-dong' || !bg.hidden; $('xth-xem').setAttribute('aria-expanded', !bg.hidden); }
    };
    veMuc(); hud(); if (!coMay()) noiChu('Đăng nhập để bắn.');
    onLeave = () => { muon.dong(); clearTimeout(henMsg); if (san === muon) san = null; if (hang.length || meDo()) thu(true); };
  };
  window.XATHAN = { xem: () => san?.xem(), may: () => san?.may(), cho: () => chuoi, LOAI, CHAM };
})();
