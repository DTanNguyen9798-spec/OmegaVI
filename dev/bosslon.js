// Chi ban DEV: tro Boss Lon (dev/bosslon-may-chu.js). Trinh duyet ve boss va bao phat ban nao trung con nao; may chu (choi.js banCa, tro 'bosslon') roll, tru va tra chip.
// Hinh: assets/generated/boss/ (WebP chu du an gui). Luoi [cot, hang] cua tung tep ghi trong BOSS_BANG (khop dev/boss-lon.js; test/bosslon.test.js kiem tra), kich thuoc o = kich thuoc tep / luoi.
// Khung cuoi (o 8) cua moi luoi 4x2 bo vi co dau sao cua hang goc. Hieu ung: 6 tep 4x2 trong HIEU (khung cuoi cung bo, cung ly do).
(() => {
  if (typeof PLAY !== 'object' || typeof GAMES !== 'object' || typeof luLoai !== 'function') return;
  const ID = 'bosslon', TEN = 'Boss Lớn', A = n => `dev/boss/${n}`;
  const BOSS_LU_RTP = 955; // cung gia tri LU_RTP cua g/luoi.js
  GAMES.splice(GAMES.findIndex(g => g.id === 'luoi') + 1, 0, { id: ID, name: TEN, cat: 'fun', sec: 1, ready: 1, chiDev: 1, fresh: 1, bg: '#7a1a1a,#1a0410' });
  ART[ID] = () => `<image href="${A('phuong-hoang-01.webp')}" x="0" y="0" width="160" height="160"/>`;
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
  // Hieu ung: [tep, cot, hang], nen den (cong sang 'lighter'). Dung khi: nhay = phat trung; no = boss bi ha; laser = tia tu nong sung; tim = trung nhung chua ha; dien = phat truot
  const HIEU = {
    nhay: ['hieu-ung-sung-no-01.webp', 4, 2],
    no: ['hieu-ung-no-lua-01.webp', 4, 2],
    laser: ['hieu-ung-laser-01.webp', 4, 2],
    tim: ['hieu-ung-laser-tim-01.webp', 4, 2],
    dien: ['hieu-ung-dien-01.webp', 4, 2],
    lua: ['hieu-ung-lua-xoay-01.webp', 4, 2],
  };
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

  // ===== Hinh =====
  const anh = {};
  const tai = n => anh[n] ||= Object.assign(new Image(), { src: A(n), decoding: 'async' });
  const co_ = (n, nen) => { const i = tai(n); if (!(i.complete && i.naturalWidth > 0)) return null; return nen === 'trang' ? sachNen(n, i) : i; };
  const soKhung = (cot, hang) => cot * hang > 1 ? cot * hang - 1 : 1; // luoi 4x2 chi dung 7 khung dau
  // Tep co nen trang dac (tau): doi mau gan trang thanh trong suot, cache; san toi moi ve duoc
  const khu = {};
  function sachNen(n, im) {
    if (khu[n]) return khu[n];
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const mn = Math.min(p[i], p[i + 1], p[i + 2]); if (mn >= 236) p[i + 3] = 0; else if (mn >= 214) p[i + 3] = Math.round(p[i + 3] * (236 - mn) / 22); }
    g.putImageData(d, 0, 0); return (khu[n] = cv);
  }
  // Ve o k cua tep (cot x hang) tai tam (x, y), cao h. Tra ve chieu rong da ve.
  function veLuoi(c, im, cot, hang, k, x, y, h) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, cw = iw / cot, ch = ih / hang, w = h * cw / ch;
    c.drawImage(im, (k % cot) * cw, Math.floor(k / cot) * ch, cw, ch, x - w / 2, y - h / 2, w, h);
    return w;
  }
  const giamDong = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const dh = () => window.DH?.cfg() ?? { hat: 1, tiet: 0, tro: 60 };
  const ngau = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.max(a, Math.min(b, v));
  const mucDs = () => [...new Set((window.mucSanh?.(ID) ?? LU_SANH).flatMap(s => s.muc))].sort((a, b) => a - b);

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
    if (!r.ok) { if (san) { san.noi(r.thieu ? 'Không đủ chip. Chọn mức đạn nhỏ hơn.' : r.error); } return; }
    const trung = new Map(r.kq.trung); // chi phat nao boss trung moi co thang; phat con lai thua, boss van dung
    ds.forEach((x, i) => san?.kq(x, trung.get(i) ?? 0));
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
  function mo(cv, o) {
    const c = cv.getContext('2d');
    let W = 0, H = 0, U = 0, dpr = 1, t = 0, truoc = 0, raf = 0, dong = false, khoi = false, nong = 0;
    let bos = [], fx = [], chu = [];
    const cung = () => ({ x: W / 2, y: H - Math.min(U * .05, 28) });
    function do_() {
      const d = window.DH?.dpr() ?? Math.min(window.devicePixelRatio || 1, 1.5);
      const w2 = Math.round(cv.clientWidth || cv.getBoundingClientRect().width), h2 = Math.round(cv.clientHeight || cv.getBoundingClientRect().height);
      if (!w2 || !h2 || (w2 === W && h2 === H && d === dpr)) return;
      W = w2; H = h2; dpr = d; U = Math.sqrt(W * H); cv.width = W * dpr; cv.height = H * dpr;
    }
    // Boss moi: vao tu mot mep (hoac rai rac tren san luc mo) va bay ngang. Chieu cao theo len cua loai
    function sinh(f, giua) {
      const h = U * f.len / 1000, chieu = Math.random() < .5 ? 1 : -1;
      bos.push({ f, h, w: 0, x: giua ? ngau(W * .15, W * .85) : chieu > 0 ? -h : W + h, y: ngau(h * .6, Math.max(h * .6 + 1, H * .7 - h * .4)), vx: U * ngau(.05, .09) * chieu, t0: Math.random() * 9, hong: 0, het: 0, chet: 0 });
    }
    // Chon loai theo trong so, khong vuot so con toi da cua loai
    function chon() {
      const co = id => bos.filter(b => b.f.id === id && !b.chet).length;
      const ds = BOSS_BANG.filter(f => co(f.id) < f.max);
      let r = Math.random() * ds.reduce((s, f) => s + f.wt, 0);
      return ds.find(f => (r -= f.wt) <= 0) ?? null;
    }
    const hieu = (ten, x, y, h, thoi = .5, goc = 0) => { if (fx.length < (giamDong() ? 4 : 16)) fx.push({ ten, x, y, h, t: 0, thoi, goc }); };
    const noiChu = (s, x, y, mau = '#ffd83a') => chu.push({ s, x, y, t: 0, mau });

    function buoc(dt) {
      t += dt;
      for (const b of bos) { if (b.chet) b.het += dt; else b.x += b.vx * dt; }
      bos = bos.filter(b => b.chet ? b.het < 1.1 : b.x > -b.h * 1.4 && b.x < W + b.h * 1.4);
      const dem = bos.filter(b => !b.chet).length, nhieu = W < 600 || H < 330 ? 3 : 4;
      if (!khoi) { khoi = true; for (let i = 0; i < nhieu; i++) { const f = chon(); if (f) sinh(f, true); } }
      else if (dem < nhieu && Math.random() < dt * 1.2) { const f = chon(); if (f) sinh(f, false); }
      for (const q of fx) q.t += dt;
      fx = fx.filter(q => q.t < q.thoi);
      for (const q of chu) q.t += dt;
      chu = chu.filter(q => q.t < 1.4);
      nong = Math.max(0, nong - dt * 4);
    }

    function ve() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a0a0a'); g.addColorStop(.6, '#12040a'); g.addColorStop(1, '#050208');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (const b of bos) {
        // Chua trung: khung dong (bo o cuoi). Trung roi: hinh hong dan, moi lan trung them mot muc hong (dung khung do cua tep hong)
        // Bi ha (co tep hong): chay het dai no tren tep hong trong 0,8 giay roi mo dan 0,3 giay. Khong co tep hong: mo dan nhu cu, dai no nam o hieu ung 'no'
        const hong = (b.hong > 0 || b.chet) && b.f.hu, tep = hong ? b.f.hu : b.f.hinh, [cot, hang] = hong ? b.f.luoiHu : b.f.luoi, im = co_(tep, b.f.nen);
        if (!im) continue;
        const n = soKhung(cot, hang), k = b.chet && hong ? Math.min(n - 1, Math.floor(kep(b.het / .8, 0, .999) * n)) : hong ? Math.min(b.hong - 1, n - 1) : giamDong() ? 0 : Math.floor((b.t0 + t) * 10) % n;
        c.save(); c.globalAlpha = !b.chet ? 1 : hong ? kep(1 - (b.het - .8) / .3, 0, 1) : kep(1 - b.het / 1.1, 0, 1);
        b.w = veLuoi(c, im, cot, hang, k, b.x, b.y, b.h);
        c.restore();
      }
      for (const q of fx) {
        const [tep, cot, hang] = HIEU[q.ten], im = co_(tep); if (!im) continue;
        const f = Math.floor(kep(q.t / q.thoi, 0, .999) * soKhung(cot, hang)), cw = im.naturalWidth / cot, ch = im.naturalHeight / hang;
        c.save(); c.translate(q.x, q.y); c.rotate(q.goc); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - kep((q.t - q.thoi * .6) / (q.thoi * .4), 0, 1) * .8;
        c.drawImage(im, (f % cot) * cw, Math.floor(f / cot) * ch, cw, ch, -q.h / 2, -q.h / 2, q.h, q.h * ch / cw); c.restore();
      }
      c.globalAlpha = 1;
      // Nong sung o duoi giua san: no sang khi co phat
      const m = Math.min(U * .09, H * .22), p = cung();
      c.fillStyle = '#2a1408'; c.beginPath(); c.arc(p.x, p.y, m * .42, 0, 6.283); c.fill();
      c.fillStyle = '#ffb040'; c.beginPath(); c.arc(p.x, p.y, m * (.14 + nong * .05), 0, 6.283); c.fill();
      for (const q of chu) {
        const k = q.t / 1.4, y = q.y - k * U * .08; c.globalAlpha = kep(1 - k * 1.2, 0, 1);
        c.font = `800 ${Math.max(15, U * .03)}px system-ui,sans-serif`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#000a';
        c.strokeText(q.s, q.x, y); c.fillStyle = q.mau; c.fillText(q.s, q.x, y);
      }
      c.globalAlpha = 1;
    }

    function khung(luc) {
      if (dong) return false;
      do_(); if (!W) return;
      const dt = kep((luc - truoc) / 1000, 0, .05); truoc = luc;
      buoc(dt); ve();
    }
    function bat() { truoc = performance.now(); const chay = luc => { if (khung(luc) !== false) raf = requestAnimationFrame(chay); }; raf = requestAnimationFrame(chay); }
    const toaDo = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    // Trung boss: diem nam trong e-lip o than boss. Boss chua ve lan nao thi chua trung duoc
    const trong = (b, x, y) => b.w > 0 && ((x - b.x) / (b.w * .42)) ** 2 + ((y - b.y) / (b.h * .42)) ** 2 <= 1;
    function banVao(x, y) {
      if (!W) return;
      const b = [...bos].reverse().find(q => !q.chet && trong(q, x, y));
      if (!b) { hieu('dien', x, y, U * .08, .45); return; } // truot: khong gui, khong mat chip
      if (!o.dan()) return; // thieu chip hoac chua dang nhap: khong ban
      const p = cung(), goc = Math.atan2(y - p.y, x - p.x);
      nong = 1; hieu('laser', p.x, p.y, U * .3, .35, goc);
      hieu('nhay', x, y, U * .12, .4);
      b.hong = (b.hong || 0) + 1; // boss bi trung: hinh hong dan (neu co). Server quyet ket qua; trung ma thua thi boss van con
      o.gui({ muc: o.muc(), ca: b.f.id, uid: ai(), boss: b });
    }
    cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture?.(e.pointerId); const d = toaDo(e); banVao(d.x, d.y); };
    cv.oncontextmenu = e => e.preventDefault();
    cv.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); const b = bos.filter(q => !q.chet && q.w && q.x > 0 && q.x < W).at(-1); if (b) banVao(b.x, b.y); };
    bat();
    return {
      // Ket qua may chu cho mot phat: thang thi boss no; thua thi boss van con (chi hien hong)
      kq(ds, thang) {
        const b = ds.boss; if (!b) return;
        if (thang) { b.chet = 1; b.het = 0; hieu('no', b.x, b.y, b.h * 1.4, .8); noiChu(`+${fmt(thang)}`, b.x, b.y - b.h * .45); o.ha(); }
        else hieu('tim', b.x, b.y, b.h * .6, .35);
      },
      hud: () => o.hud(), noi: s => o.noi(s),
      dong() { dong = true; cancelAnimationFrame(raf); },
      xem: () => ({ bos: bos.map(b => ({ id: b.f.id, x: Math.round(b.x), y: Math.round(b.y), chet: !!b.chet })), fx: fx.length, W, H }),
    };
  }
  let bet = 0;
  PLAY[ID] = () => {
    san?.dong(); san = null;
    const dlg = $('dlg'), ds = mucDs(); dlg.className = 'bsl-dlg'; // khong dung lop g-<tro>: veChip (g/choi.js) se goi HUD cua ban ca
    if (!ds.includes(bet)) bet = ds[0];
    $('body').innerHTML = `<div class="bsl"><h2>${TEN}</h2>
      <div class="bsl-hud"><span>Chip <b id="bsl-chip">0</b></span><span>Lãi lỗ <b id="bsl-net">0</b></span><span>Phát <b id="bsl-shots">0</b></span><span>Đã hạ <b id="bsl-ha">0</b></span></div>
      <div class="bsl-san"><canvas id="bsl-cv" tabindex="0" role="img" aria-label="Sân boss lớn. Chạm vào boss để bắn; trượt không mất chip."></canvas><div id="bsl-msg" role="status" aria-live="polite"></div>
        <div id="bsl-bang" hidden><h3>Bảng boss</h3><p>Mỗi phát trúng boss nào thì tốn mức đạn đã chọn, và nếu thắng thì nhận hệ số của boss đó. Trượt không mất chip. Tỉ lệ trả lý thuyết ${(tile() / 10).toLocaleString('vi-VN')}%.</p>
          <ul>${BOSS_BANG.map(f => `<li><span>${f.ten}</span><span>mỗi phát ${chance(f).toLocaleString('vi-VN', { maximumFractionDigits: 3 })}%</span><b>×${f.m}</b></li>`).join('')}</ul><button type="button" id="bsl-dong" class="go">Đóng bảng</button></div></div>
      <div class="bsl-thanh"><div class="bsl-mucs" role="group" aria-label="Mức mỗi phát">${ds.map(m => `<button type="button" data-muc="${m}" aria-pressed="${m === bet}">${m >= 1000 ? `${String(m / 1000).replace('.', ',')}K` : m}</button>`).join('')}</div>
        <button type="button" id="bsl-thu" class="go" disabled>Thu thưởng</button><button type="button" id="bsl-xem">Bảng boss</button></div></div>`;
    const msg = $('bsl-msg'); let henMsg = 0, daHa = 0;
    const noiChu = s => { msg.textContent = s || ''; clearTimeout(henMsg); if (s) henMsg = setTimeout(() => { msg.textContent = ''; }, 4200); };
    const hud = () => {
      if (!$('bsl-chip')) return;
      const L = meDo(), net = L ? L.back - L.bet : 0;
      $('bsl-chip').textContent = fmt(Math.max(0, conChip())); $('bsl-net').textContent = `${net > 0 ? '+' : ''}${fmt(net)}`; $('bsl-shots').textContent = fmt(L ? L.shots : 0);
      $('bsl-thu').disabled = !L && !hang.length;
    };
    const muon = mo($('bsl-cv'), {
      muc: () => bet,
      dan: () => {
        if (!coMay()) { noiChu('Đăng nhập để bắn: chip và kết quả do máy chủ giữ.'); return false; }
        if (conChip() < bet) { noiChu('Không đủ chip cho mức này.'); return false; }
        return true;
      },
      gui: ds => { treo += ds.muc; hang.push(ds); henGui(); hud(); },
      noi: noiChu, hud, ha: () => { $('bsl-ha').textContent = ++daHa; },
    });
    san = muon;
    $('body').querySelector('.bsl-thanh').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.muc) { bet = +b.dataset.muc; $('body').querySelectorAll('[data-muc]').forEach(x => x.setAttribute('aria-pressed', x === b)); window.sfx?.('chip'); }
      else if (b.id === 'bsl-thu') thu();
      else if (b.id === 'bsl-xem') $('bsl-bang').hidden = !$('bsl-bang').hidden;
    };
    $('bsl-dong').onclick = () => { $('bsl-bang').hidden = true; };
    hud(); noiChu(coMay() ? 'Chạm vào boss để bắn.' : 'Đăng nhập để bắn: chip và kết quả do máy chủ giữ.');
    onLeave = () => { muon.dong(); clearTimeout(henMsg); if (san === muon) san = null; if (hang.length || meDo()) thu(true); };
  };
  window.BOSSLON = { BOSS_BANG, tiGui, chance };
})();
