// Chi ban DEV: Xa Than, ban phuong hoang. Trinh duyet chi ve va bao mui ten nao trung con nao; may chu (choi.js banCa, tro 'xathan') tru chip va rut.
// Hinh va khung do chu du an gui (nguon/xathan_dot2.py, xathan.py). Muoi hai cho dung dung muoi hai cho cua Me Luoi Day (luLoai('luoi')): cung he so, cung ti le bat. Mui ten truot khong mat chip.
(() => {
  if (typeof PLAY !== 'object' || typeof GAMES !== 'object' || typeof luLoai !== 'function') return;
  const ID = 'xathan', TEN = 'Xạ Thần', A = n => `dev/xathan/${n}.webp`;
  GAMES.splice(GAMES.findIndex(g => g.id === 'luoi') + 1, 0, { id: ID, name: TEN, cat: 'fun', sec: 1, ready: 1, chiDev: 1, fresh: 1, bg: '#ff7a1a,#24043c' });
  ART[ID] = () => `<image href="${A('o')}" x="0" y="0" width="160" height="160"/>`;
  // Dang ky muc tra cho window.tile(ID) (g/tile.js): muc rieng cua nguoi choi (kmCho) moi ap len duoc; khong co thi tile() van la 95,5
  if (typeof TILE === 'object' && TILE.caThem) TILE.caThem(ID);

  // Khoa la id cho cua Me Luoi Day (he so). to: chieu cao so voi san. v: toc do (san/giay). ds: cac loai chim cung mot cho.
  // Moi loai: hinh (dai khung), no (hang mau trong no.webp), nhin: hinh quay mat sang dau (1 phai, -1 trai, 0 chinh dien)
  const B = (ten, hinh, no, them) => ({ ten, hinh, no, nhin: 0, ...them });
  const V = (to, v, mau, ds, them) => ({ to, v, mau, ds, ...them });
  const LOAI = {
    com: V(.15, .17, ['#ffd23c', '#ff9a1a', '#fff0b0'], [B('Sẻ Vàng', 'c-41', 9), B('Hoàng Yến', 'c-49', 2)]),
    neon: V(.16, .18, ['#7affb0', '#12c878', '#e0ffb0'], [B('Én Lục', 'c-51', 5), B('Đại Bàng', 'c-daibang', 9)]),
    he: V(.18, .16, ['#ff6a3a', '#1ac8e0', '#ffd23c'], [B('Vẹt Lửa', 'c-50', 7), B('Vẹt Ngũ Sắc', 'c-vet', 6)]),
    xanh: V(.17, .165, ['#b08aff', '#6a6aff', '#e0d0ff'], [B('Cú Lam', 'c-45', 4)]),
    buom: V(.21, .15, ['#e8f4ff', '#a8c8e0', '#ffffff'], [B('Hạc Trắng', 'c-48', 8), B('Hạc Đỉnh Đỏ', 'c-43', 8)]),
    noc: V(.22, .13, ['#ffffff', '#bfe8ff', '#8ab8ff'], [B('Thiên Nga', 'c-44', 8)]),
    duoi: V(.26, .11, ['#6ad8ff', '#2a7aff', '#c8f4ff'], [B('Phượng Lam', 'c-02', 1), B('Bạch Tuộc', 'tuoc', 7, { nhin: 1, to: .27, v: .09 })]),
    rua: V(.3, .09, ['#4affa0', '#1ac8b0', '#ffe27a'], [B('Khổng Tước', 'c-21', 5), B('Khổng Tước Ngọc', 'c-47', 5), B('Huyền Quy', 'rua', 5, { nhin: -1, to: .31, v: .07 })]),
    muc: V(.29, .085, ['#ffb01a', '#ff5a1a', '#ffe27a'], [B('Phượng Ô', 'c-20', 3), B('Hỏa Ô', 'c-46', 3), B('Cóc Vàng', 'coc', 9, { to: .32, v: .065 })]),
    kiem: V(.34, .09, ['#ff7a2a', '#ff2a3a', '#ffd23c'], [B('Phượng Đỏ', 'c-04', 0), B('Chu Tước', 'c-ca12', 7), B('Ngân Hổ', 'ho', 8, { nhin: -1, to: .36, v: .12, mau: ['#c8ecff', '#4ab0ff', '#ffffff'] })]),
    map: V(.4, .07, ['#ffe86a', '#ff9a00', '#ffffff'], [B('Phượng Vàng', 'c-01', 2), B('Kim Phượng', 'c-05', 9), B('Hoàng Long', 'rong', 2, { to: .43 })]),
    ldphuong: V(.5, .05, ['#ff7a1a', '#ffd23c', '#fff0b0'], [B('Phượng Hoàng Lửa', 'ldphuong', 4, { nhin: -1 })]), // hinh quay dau sang trai
    rong: V(.68, .055, ['#fff0a0', '#ffb01a', '#ff3a1a', '#ff4ab0'], [B('Phượng Hoàng Chúa', 'phuong', 6)], { trum: 1 }),
  };
  const chim = h => h === 'phuong' || h.startsWith('c-') || h === 'ldphuong';
  // Cap sung theo muc ten: [nong sung, hang dan trong dan.webp, huy hieu he]
  const SUNG = [['sung1', 0, 'huy-lua'], ['sung2', 0, 'huy-phuong'], ['sung3', 1, 'huy-tuyet'], ['sung4', 4, 'huy-dich'], ['sung5', 2, 'huy-canh'], ['sung6', 3, 'huy-gio'], ['sung7', 5, 'huy-ngam']];
  // May: [hinh, neo x, neo y (ti le san), rong (ti le san), lac, lop truoc hay sau]
  const MAY_GOC = [['may7', 0, 1, .2, .6, 1], ['may8', 1, 1, .26, -.6, 1], ['may5', 1, 0, .11, .5, 1], ['may4', .1, 1, .24, 1, 1], ['may6', .76, 1.02, .2, -1, 1]];
  const MAY_TROI = [['may1', .12, .12, .15, 9, 0], ['may2', .6, .24, .1, 14, 0], ['may3', .3, .55, .2, -11, 0], ['may1', .85, .46, .11, -7, 0], ['may3', .05, .72, .3, 24, 1], ['may2', .55, .66, .17, -19, 1]];
  const HE = { ...Object.fromEntries(luLoai('luoi').map(f => [f.id, { m: f.m, max: f.max, wt: f.wt }])), ldphuong: { m: 300, max: 1, wt: 2 } }; // boss: he so 300 nhu bang boss trong dev, trong so va max rieng cua tro nay (dong bo voi dev/xathan-may-chu.js)
  // Hinh: [so cot, so khung, khung/giay, o rong, o cao, phan o ma con vat chiem theo rong va cao]
  const DAI = { ...window.XATHAN_DAI, phuong: [6, 36, 22, 270, 372, .94, .86], rua: [4, 16, 12, 424, 424, .88, .76], ho: [4, 16, 12, 424, 424, .86, .84], rong: [4, 16, 11, 424, 424, .88, .86], ldphuong: [4, 7, 12, 336, 378, .9, .86], tuoc: [4, 16, 12, 424, 328, .9, .86], coc: [4, 16, 10, 424, 424, .86, .84] };
  const LOAT = 40, CHO = 60, TU = 100;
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
  const anh = {};
  const tai = n => anh[n] ||= Object.assign(new Image(), { src: A(n), decoding: 'async' });
  const xong = i => i.complete && i.naturalWidth > 0;
  const co_ = n => { const i = tai(n); return xong(i) ? i : null; };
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
    let con = [], ten = [], hat = [], song = [], chu = [], xu = [], phaoHoa = [], giatT = 1, lac = 0, demXu = { tong: 0, hien: 0, tat: 0 }, sang = 0, loeXu = -9, keng = -9, khoa = null, giu = false, diem = null, tu = 0, nhip = 0, hoiTrum = 7, rung = 0, choang = 0, choangLuc = -9, bang = null, haDem = 0, hudLuc = 0, khoi = false;
    const caoSung = () => Math.min(U * .25, H * .3);
    const cung = () => ({ x: W / 2, y: H - caoSung() * .42 });
    const cao = l => Math.min(l.to * U, H * (l.trum ? .8 : .62));
    const nhe = () => dh().tiet >= 2;
    for (const n of ['xu', 'chum-xu', 'cot', 'khung-vang', 'troi', 'troi2', 'suong', 'khoi1', 'khoi2', 'bui', 'no', 'dan', 'tran', 'tam', 'khung-ngang', 'khung-tron', ...MAY_GOC.map(m => m[0]), ...MAY_TROI.map(m => m[0]), SUNG[o.cap()][0]]) tai(n);

    // Nen thien dinh cua chu du an: phu kin san, cho phep bop toi da 1,35 lan de giu them cung dien tren man doc
    function veNen(i) {
      const im = co_(i ? 'troi2' : 'troi'); if (!im) return null;
      const cv2 = document.createElement('canvas'); cv2.width = W * dpr; cv2.height = H * dpr;
      const g = cv2.getContext('2d'); g.scale(dpr, dpr);
      const sx = W / im.width, sy = H / im.height, s = Math.max(sx, sy), kx = kep(sx, s / 1.35, s), ky = kep(sy, s / 1.35, s);
      g.drawImage(im, (W - im.width * kx) / 2, (H - im.height * ky) / 2, im.width * kx, im.height * ky);
      return cv2;
    }
    function do_() {
      const r = cv.getBoundingClientRect(), d = window.DH?.dpr() ?? Math.min(window.devicePixelRatio || 1, 1.5);
      const w2 = Math.round(cv.clientWidth || r.width), h2 = Math.round(cv.clientHeight || r.height);
      if (!w2 || !h2 || (w2 === W && h2 === H && d === dpr)) return;
      if (W) for (const f of con) { f.x *= w2 / W; f.y0 *= h2 / H; f.y *= h2 / H; }
      W = w2; H = h2; dpr = d; U = Math.sqrt(W * H); cv.width = W * dpr; cv.height = H * dpr; nen = [];
    }

    // ---- Muc tieu ----
    function sinh(id, giua) {
      const s0 = LOAI[id], l = { ...s0, ...s0.ds[nhe() ? 0 : Math.random() * s0.ds.length | 0] }, h = cao(l), [, , , ow, oh] = DAI[l.hinh], wd = h * ow / oh, chieu = Math.random() < .5 ? 1 : -1;
      tai(l.hinh);
      const x = giua ? ngau(W * .08, W * .92) : chieu > 0 ? -wd * .55 : W + wd * .55;
      const y0 = l.trum ? H * .42 : ngau(h * .5 + 4, Math.max(h * .5 + 5, H * .74 - h * .2));
      con.push({ id, l, h, w: wd, x, y: y0, y0, vx: chieu * l.v * U * ngau(.85, 1.25), a: l.trum ? H * .04 : ngau(.02, .09) * H, f: ngau(.7, 1.6), ph: ngau(0, 7), k: ngau(0, 40), loe: -9, day: 0, hat: 0, nghieng: 0 });
    }
    function chon() {
      const co = id => con.filter(f => f.id === id).length;
      const ds = Object.keys(LOAI).filter(id => HE[id].wt && co(id) < HE[id].max);
      let r = Math.random() * ds.reduce((s, id) => s + HE[id].wt, 0);
      return ds.find(id => (r -= HE[id].wt) <= 0) ?? 'com';
    }
    const soCon = () => W < 600 ? 7 : H < 330 ? 7 : 11;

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
    function banTen(x, y) {
      const muc = o.muc();
      if (!coMay()) return o.noi('Đăng nhập để bắn: chip và kết quả do máy chủ giữ.'), thoiBan();
      if (hang.length >= CHO) return o.noi('Đang chờ máy chủ, cung tạm nghỉ');
      if (conChip() < muc) return o.noi('Không đủ chip. Chọn mức tên nhỏ hơn.'), thoiBan();
      const g = cung(), dx = x - g.x, dy = Math.min(y - g.y, -H * .06), d = Math.hypot(dx, dy) || 1, v = U * 1.8, m = caoSung() * .62;
      const x0 = g.x + dx / d * m, y0 = g.y + dy / d * m;
      ten.push({ x: x0, y: y0, vx: dx / d * v, vy: dy / d * v, muc, uid: ai(), khoa, hang: SUNG[o.cap()][1], nay: 0 }); bay += muc; goc = Math.atan2(dy, dx); nhip = .17; giatT = 0;
      khoi_(x0, y0, 2, U * .035, .03);
      window.sfx?.('tap'); if (tu > 0 && !--tu) o.veTu(0);
    }
    function thoiBan() { giu = false; tu = 0; o.veTu(0); }
    const trong = (f, x, y, noi = 1) => { const [, , , , , rx, ry] = DAI[f.l.hinh]; return ((x - f.x) / (f.w * rx * .36 * noi)) ** 2 + ((y - f.y) / (f.h * ry * .42 * noi)) ** 2 <= 1; };
    function trungTen(f, a) {
      bay -= a.muc; treo += a.muc; hang.push({ muc: a.muc, ca: f.id, uid: a.uid, f, x: a.x, y: a.y }); henGui();
      if (t - f.loe > .4) f.loe = t; // loe toi da 2,5 lan/giay moi con
      f.day = 1; toe(a.x, a.y, f.l.mau, 8, U * .28);
      if (f.l.trum && !giamDong()) lac = .12; // no trung trum: rung khung hinh 2-3px, ngan
      hieuUng({ dan: a.hang, x: a.x, y: a.y, c: U * .13, s: .34 });
      if (chim(f.l.hinh)) long_(a.x, a.y, f.l.mau, 2);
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
      toe(x, y, l.mau, [44, 80, 140, 120][bac], U * [.5, .65, .85, 1.05][bac], 1 + bac * .25);
      toe(x, y, ['#ffffff', '#5ae8ff', '#ff5ad8', '#aaff5a', '#ffd83a'], [10, 24, 24, 24][bac], U * [.3, .45, .6, .8][bac]);
      long_(x, y, l.mau, [6, 12, 20, 36][bac]);
      if (!l.trum) hieuUng({ no: l.no, x, y, c: kep(f.h * [1.5, 1.6, 1, 1][bac], U * .2, bac >= 2 ? U * .3 : U * .5), s: .75 + bac * .2 });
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

    // ---- Vong ve ----
    function buoc(dt) {
      t += dt; nhip -= dt;
      const cham = giamDong() ? .6 : 1;
      tg += dt * (giamDong() ? 0 : 1);
      if (W && (hoiTrum -= dt) <= 0 && !con.some(f => f.l.trum)) { hoiTrum = ngau(30, 46); sinh('rong'); bang = { s: 'Phượng Hoàng Chúa giáng thế!', t: 0, x: W / 2, y: H * .3, m: LOAI.rong.mau }; window.sfx?.('wave'); }
      if (W && con.filter(f => !f.l.trum).length < soCon() && Math.random() < dt * 3) sinh(chon());
      for (const f of con) {
        const nhanh = chim(f.l.hinh) && !f.l.trum && Math.sin(t * .6 + f.ph * 3) > .93 ? 2.2 : 1, ycu = f.y;
        f.x += f.vx * dt * cham * nhanh; f.y = f.y0 + Math.sin(t * f.f * cham + f.ph) * f.a + (chim(f.l.hinh) ? Math.sin(t * 4 + f.ph) * f.h * .012 : 0); f.day = Math.max(0, f.day - dt * 5);
        f.nghieng += (kep(f.vx / U * 1.1 + (f.y - ycu) / Math.max(dt, .001) / U * .5 * Math.sign(f.vx), -.3, .3) - f.nghieng) * Math.min(1, dt * 4);
        if (f.vx > 0 ? f.x > W + f.w * .6 : f.x < -f.w * .6) { if (f.l.trum) f.vx *= -1; else f.chet = true; }
        // Vet lua keo theo canh va duoi
        if ((f.hat -= dt) <= 0 && !giamDong()) {
          const p = chim(f.l.hinh); f.hat = (p ? .07 : .12) / Math.max(.35, dh().hat) * (f.l.trum ? .4 : 1);
          them({ x: f.x - Math.sign(f.vx) * f.w * ngau(.05, .3), y: f.y + f.h * ngau(-.05, p ? .4 : .3), vx: -f.vx * ngau(.1, .5), vy: ngau(-.03, .05) * U, g: p ? U * .05 : -U * .04, m: f.l.mau[Math.random() * f.l.mau.length | 0], r: ngau(2.5, 6.5) * (f.l.trum ? 1.7 : 1), s: ngau(.5, 1.1), t: 0 });
        }
      }
      con = con.filter(f => !f.chet);
      if ((giu || tu > 0) && nhip <= 0) {
        if (khoa && (khoa.chet || !con.includes(khoa))) khoa = null;
        let d = khoa || (giu && diem);
        if (!d) { const trongSan = con.filter(f => f.x > 0 && f.x < W); d = trongSan.sort((a, b) => Math.hypot(a.x - W / 2, a.y - H) - Math.hypot(b.x - W / 2, b.y - H))[0]; }
        if (d) banTen(d.x, d.y);
      }
      for (const a of ten) {
        if (a.khoa && !a.khoa.chet) { const dx = a.khoa.x - a.x, dy = a.khoa.y - a.y, d = Math.hypot(dx, dy) || 1, v = U * 1.8; a.vx = dx / d * v; a.vy = dy / d * v; }
        for (let k = 0; k < 3 && !a.het; k++) {
          a.x += a.vx * dt / 3; a.y += a.vy * dt / 3;
          for (let i = con.length - 1; i >= 0; i--) { const f = con[i]; if ((!a.khoa || a.khoa.chet || f === a.khoa) && trong(f, a.x, a.y)) { a.het = true; trungTen(f, a); break; } }
        }
        if (!a.het && (a.x < -40 || a.x > W + 40 || a.y < -40 || a.y > H + 20)) { a.het = true; bay -= a.muc; }
        if (!a.het && !giamDong() && (a.nay -= dt) <= 0) { a.nay = .05; khoi_(a.x, a.y, 1, U * .022, .01); }
      }
      ten = ten.filter(a => !a.het);
      for (const p of hat) { p.t += dt; p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.long !== undefined) p.long += p.xoay * dt; }
      hat = hat.filter(p => p.t < p.s);
      for (const x of fx) x.t += dt; fx = fx.filter(x => x.t < x.s);
      // Khoi quanh nong sung: luon bay len nhe
      if (W && !giamDong() && !nhe() && Math.random() < dt * 5) { const g0 = cung(), m = caoSung(); khoi_(g0.x + ngau(-.45, .45) * m, g0.y + ngau(-.1, .15) * m, 1, m * .22, .015); }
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
    function veCon(f) {
      const [cot, n, fps] = DAI[f.l.hinh], im = co_(f.l.hinh);
      const k = Math.floor(t * fps * (giamDong() ? .6 : 1) + f.k) % n, lat = f.l.nhin && Math.sign(f.vx) !== f.l.nhin ? -1 : 1, nay = 1 + f.day * .06;
      c.save(); c.translate(f.x, f.y - f.day * 4);
      // Hao quang sau lung: con he so cao sang to hon, tho cham (duoi 1 lan/giay)
      if (HE[f.id].m >= 12 && !nhe()) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .18 + .07 * Math.sin(t * 2 + f.ph); const r = f.h * .72; c.drawImage(dom(f.l.mau[1]), -r, -r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      c.rotate(f.nghieng * (chim(f.l.hinh) ? 1 : .25)); c.scale(lat * nay, nay);
      if (im) {
        const ow = im.width / cot, oh = im.height / Math.ceil(n / cot), ve = () => c.drawImage(im, k % cot * ow, Math.floor(k / cot) * oh, ow, oh, -f.w / 2, -f.h / 2, f.w, f.h);
        ve();
        const loe = t - f.loe;
        if (loe < .16 && !giamDong()) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6 * (1 - loe / .16); ve(); }
      } else { c.globalCompositeOperation = 'lighter'; c.drawImage(dom(f.l.mau[1]), -f.h / 3, -f.h / 3, f.h / 1.5, f.h / 1.5); }
      c.restore();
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
    function veTroi() {
      nen[0] ||= veNen(0);
      if (nen[0]) c.drawImage(nen[0], -6, -6, W + 12, H + 12); else { c.fillStyle = '#1b1b5c'; c.fillRect(-20, -20, W + 40, H + 40); }
      // Khi Phuong Hoang Chua hien ra, troi doi sang dai ngan ha
      const coTrum = con.some(f => f.l.trum); troiTrum = kep(troiTrum + (coTrum ? 1 : -1) * kep(t - troiLuc, 0, .1) * 1.8, 0, 1); troiLuc = t; // doi troi trong nua giay, khong de hai nen chong nhau lau
      if (troiTrum > 0 && (nen[1] ||= veNen(1))) { c.globalAlpha = troiTrum; c.drawImage(nen[1], -6, -6, W + 12, H + 12); c.globalAlpha = 1; }
      if (nhe()) return;
      c.save(); c.globalCompositeOperation = 'lighter';
      const s = co_('suong'); if (s) { const w = W * 1.5, h = Math.max(H, w * s.height / s.width); c.globalAlpha = .34 + .08 * Math.sin(tg * .4); c.drawImage(s, -W * .25 + Math.sin(tg * .07) * W * .2, -h * .05 + Math.cos(tg * .09) * H * .05, w, h); }
      // Tia sang troi
      for (let i = 0; i < 5; i++) {
        const x0 = W * (.16 + .17 * i), lech = Math.sin(tg * .18 + i * 2.2) * W * .07 + (i - 2) * W * .09, r = W * (.035 + .02 * (i % 3));
        const gr = c.createLinearGradient(0, 0, 0, H * .85); gr.addColorStop(0, 'rgba(255,230,170,.2)'); gr.addColorStop(1, 'rgba(255,230,170,0)');
        c.globalAlpha = .55 + .4 * Math.sin(tg * .5 + i * 1.9); c.fillStyle = gr; c.beginPath(); c.moveTo(x0 - r * .25, -10); c.lineTo(x0 + r * .25, -10); c.lineTo(x0 + lech + r, H * .85); c.lineTo(x0 + lech - r, H * .85); c.fill();
      }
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
    function chuVang(s, x, y, co, mau) {
      c.font = `900 ${Math.round(co)}px 'Paytone One','Baloo 2',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = co * .24; c.strokeStyle = '#3a0c00'; c.strokeText(s, x, y);
      const g = c.createLinearGradient(0, y - co / 2, 0, y + co / 2); g.addColorStop(0, '#fffbe6'); g.addColorStop(.5, mau); g.addColorStop(1, '#ff6a00'); c.fillStyle = g; c.fillText(s, x, y);
    }
    function ve() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rung > 0) c.translate(Math.sin(t * 61) * rung * 12, Math.cos(t * 47) * rung * 9);
      else if (lac > 0) c.translate(Math.sin(t * 90) * 2.5, Math.cos(t * 70) * 2);
      veTroi();
      if (!nhe()) veKhoi('khoi1', H * .12, H * .55, 7, .42);
      if (!nhe()) veMay(MAY_TROI, 0);
      if (bang?.tia && !giamDong()) { c.save(); c.translate(bang.x, bang.y); c.rotate(t * .5); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, 1 - bang.t / 2) * .2; for (let i = 0; i < 14; i++) { c.rotate(6.283 / 14); c.fillStyle = bang.m[i % bang.m.length]; c.beginPath(); c.moveTo(0, 0); c.lineTo(U, -U * .06); c.lineTo(U, U * .06); c.fill(); } c.restore(); }
      for (const f of con) if (f.l.trum) tranPhap(1, f.x, f.y, f.h * 1.15, .5, tg * .3);
      for (const f of [...con].sort((a, b) => !!b.l.trum - !!a.l.trum)) veCon(f);
      if (!nhe()) veKhoi('khoi2', H * .52, H * .5, -15, .3);
      veMay(MAY_GOC, 1);
      if (!nhe()) veMay(MAY_TROI, 1);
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
      for (const a of ten) {
        c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(a.vy, a.vx)); const L = U * .15; oLuoi('dan', 5, 6, 1, a.hang, -L * .26, 0, L, L * 128 / 176); c.restore();
      }
      c.globalCompositeOperation = 'source-over';
      if (khoa && !khoa.chet) { const r = Math.min(khoa.w, khoa.h) * .8, im = co_('tam'); if (im) { c.save(); c.translate(khoa.x, khoa.y); c.rotate(giamDong() ? 0 : t * 1.2); c.globalAlpha = .9; c.drawImage(im, -r / 2, -r / 2, r, r); c.restore(); c.globalAlpha = 1; } }
      veSung();
      const dongXu = co_('xu');
      if (dongXu) for (const q of xu) { const r = Math.max(9, U * .024); c.drawImage(dongXu, (Math.floor(q.t * 14 + q.p) % 6) * 96, 0, 96, 96, q.x - r, q.y - r, r * 2, r * 2); }
      if (demXu.tong) { const g = cung(), co = Math.max(15, U * .032); c.globalAlpha = 1 - kep((demXu.tat - 1) / .4, 0, 1); chuVang(`+${fmt(Math.round(demXu.hien))}`, g.x - caoSung() * .95, g.y - co * .2, co, '#ffd83a'); c.globalAlpha = 1; }
      for (const x of chu) { const k = x.t / x.song; c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; const to = giamDong() ? 1 : 1 + Math.max(0, .18 - x.t) * 3; chuVang(x.s, kep(x.x, x.co * 2, W - x.co * 2), x.y - k * U * .09, x.co * to, x.mau); }
      c.globalAlpha = 1;
      if (bang) veKhung(bang);
      if (choang > 0) { c.fillStyle = `rgba(255,236,190,${choang})`; c.fillRect(-20, -20, W + 40, H + 40); }
    }
    // Nong sung phuong: xoay theo huong ban, giat nhe; duoi chan la vong tran phap, canh la huy hieu he cua cap sung
    let goc = -1.5708, troiTrum = 0, troiLuc = 0;
    function veSung() {
      const g = cung(), m = caoSung(), [ten_, , huy] = SUNG[o.cap()], im = co_(ten_);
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
      do_(); if (!W) return;
      if (!khoi) { khoi = true; for (let i = 0; i < soCon(); i++) sinh(chon(), true); } // play() goi PLAY truoc khi mo hop thoai: luc dung man chua co kich thuoc
      const dt = kep((luc - truoc) / 1000, 0, .05); truoc = luc;
      buoc(dt); ve();
    }
    function bat() {
      truoc = performance.now();
      if (window.DH) vong = window.DH.vong(khung, () => window.DH.cfg().tro);
      else { const chay = luc => { if (khung(luc) !== false) raf = requestAnimationFrame(chay); }; raf = requestAnimationFrame(chay); }
    }
    const cho = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    cv.onpointerdown = e => {
      e.preventDefault(); cv.setPointerCapture?.(e.pointerId); diem = cho(e); giu = true; o.noi('');
      khoa = [...con].reverse().find(f => trong(f, diem.x, diem.y, 1.15)) ?? null;
      if (nhip <= 0) { const d = khoa || diem; banTen(d.x, d.y); }
    };
    cv.onpointermove = e => { if (giu) diem = cho(e); };
    cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = () => { giu = false; if (!tu) khoa = null; };
    cv.oncontextmenu = e => e.preventDefault();
    cv.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (nhip > 0 || !con.length) return; const d = con.filter(f => f.x > 0 && f.x < W).at(-1); if (d) banTen(d.x, d.y); };
    const an = () => { if (document.hidden) thoiBan(); };
    document.addEventListener('visibilitychange', an); window.addEventListener('blur', thoiBan);
    bat();
    return {
      ha, thoiBan, noi: s => o.noi(s), hud: () => o.hud(),
      tu() { tu = tu ? 0 : TU; o.veTu(tu); },
      // Cho test va chup anh
      xem: () => ({ con: con.map(f => ({ id: f.id, x: f.x, y: f.y, w: f.w, h: f.h })), ten: ten.length, hat: hat.length, xu: xu.length, fx: fx.map(p => p.cot ? 'cot' : p.xu8 ? 'chum' : p.no !== undefined ? 'no' + p.no : p.dan !== undefined ? 'dan' : 'tran'), dem: demXu.tong, W, H }),
      dong() { dong = true; if (vong) window.DH.thoi(vong); cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', an); window.removeEventListener('blur', thoiBan); bay = 0; }, // ten dang bay chua tru chip
    };
  }

  // ===== Man tro =====
  const H = n => `<img src="${A(n)}" alt="" width="18" height="18">`;
  const hinhNho = n => { const [cot, so, , w, h] = DAI[n]; return `<i style="background-image:url(${A(n)});background-size:${cot * 100}% ${Math.ceil(so / cot) * 100}%;aspect-ratio:${w}/${h}"></i>`; };
  let bet = 0;
  PLAY[ID] = () => {
    san?.dong(); san = null;
    const dlg = $('dlg'), ds = mucDs(); dlg.className = 'xth-dlg'; // khong dung lop g-<tro>: veChip (g/choi.js) se goi HUD cua ban ca
    if (!ds.includes(bet)) bet = ds[0];
    $('body').innerHTML = `<div class="xth"><h2>${TEN}</h2>
      <div class="xth-hud"><span>${H('huy-bang')}Chip <b id="xth-chip">0</b></span><span>${H('huy-lua')}Lãi lỗ <b id="xth-net">0</b></span><span>${H('huy-gio')}Đạn <b id="xth-shots">0</b></span><span>${H('huy-dich')}Đã hạ <b id="xth-ha">0</b></span></div>
      <div class="xth-san"><canvas id="xth-cv" tabindex="0" role="img" aria-label="Sân bắn phượng hoàng. Chạm hoặc giữ để bắn, chạm vào một con để khóa mục tiêu."></canvas><div id="xth-msg" role="status" aria-live="polite"></div>
        <div id="xth-bang" hidden><h3>Bảng thưởng</h3><p>Mỗi mũi tên trúng: cơ hội hạ = ${(tile() / 10).toLocaleString('vi-VN')}% chia hệ số; hạ được nhận hệ số × mức tên. Tỉ lệ trả lý thuyết ${(tile() / 10).toLocaleString('vi-VN')}%. Mũi tên trượt không mất chip. Mức mỗi phát càng cao, nòng súng phượng càng mạnh (chỉ đổi hình).</p>
          <div class="xth-diu" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="background-position:${i % 6 * 20}% ${i < 6 ? 0 : 100}%"></i>`).join('')}</div>
          <ul>${Object.entries(LOAI).map(([id, l]) => `<li><span class="xth-hinh">${l.ds.map(d => hinhNho(d.hinh)).join('')}</span><span>${l.ds.map(d => d.ten).join(', ')}</span><b>×${HE[id].m}</b></li>`).join('')}</ul><button type="button" id="xth-dong" class="go alt">Đóng bảng</button></div></div>
      <div class="xth-thanh"><div class="xth-mucs" role="group" aria-label="Mức mỗi mũi tên">${ds.map(m => `<button type="button" data-muc="${m}" aria-pressed="${m === bet}">${m >= 1000 ? `${String(m / 1000).replace('.', ',')}K` : m}</button>`).join('')}</div>
        <button type="button" id="xth-tu" aria-pressed="false">${H('huy-canh')}<span>Tự bắn</span></button><button type="button" id="xth-thu" class="go" disabled>${H('huy-phuong')}<span>Thu thưởng</span></button><button type="button" id="xth-xem">${H('huy-ngam')}<span>Bảng thưởng</span></button></div></div>`;
    const msg = $('xth-msg'); let henMsg = 0, daHa = 0;
    const noiChu = s => { msg.textContent = s || ''; clearTimeout(henMsg); if (s) henMsg = setTimeout(() => { msg.textContent = ''; }, 4200); };
    const hud = () => {
      if (!$('xth-chip')) return;
      const L = meDo(), net = L ? L.back - L.bet : 0;
      $('xth-chip').textContent = fmt(Math.max(0, conChip())); $('xth-net').textContent = `${net > 0 ? '+' : ''}${fmt(net)}`; $('xth-shots').textContent = fmt(L ? L.shots : 0);
      $('xth-thu').disabled = !L && !hang.length;
    };
    const muon = mo($('xth-cv'), {
      muc: () => bet, cap: () => Math.round(ds.indexOf(bet) / Math.max(1, ds.length - 1) * (SUNG.length - 1)), noi: noiChu, hud, ha: () => { $('xth-ha').textContent = ++daHa; }, veTu: n => { const b = $('xth-tu'); if (!b) return; b.setAttribute('aria-pressed', !!n); b.lastElementChild.textContent = n ? 'Dừng tự bắn' : 'Tự bắn'; },
    });
    san = muon;
    $('body').querySelector('.xth-thanh').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.muc) { bet = +b.dataset.muc; $('body').querySelectorAll('[data-muc]').forEach(x => x.setAttribute('aria-pressed', x === b)); window.sfx?.('chip'); }
      else if (b.id === 'xth-tu') muon.tu();
      else if (b.id === 'xth-thu') { muon.thoiBan(); thu(); }
      else if (b.id === 'xth-xem') { muon.thoiBan(); $('xth-bang').hidden = !$('xth-bang').hidden; }
    };
    $('xth-dong').onclick = () => { $('xth-bang').hidden = true; };
    hud(); noiChu(coMay() ? 'Chạm để bắn. Chạm vào một con để khóa mục tiêu.' : 'Đăng nhập để bắn: chip và kết quả do máy chủ giữ.');
    onLeave = () => { muon.dong(); clearTimeout(henMsg); if (san === muon) san = null; if (hang.length || meDo()) thu(true); };
  };
  window.XATHAN = { xem: () => san?.xem(), cho: () => chuoi, LOAI };
})();
