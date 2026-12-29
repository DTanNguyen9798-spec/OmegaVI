// Thanh thong bao no hu, dung chung cho ban Live va ban Dev. Tin do may chu phat o GET /api/nohu.
// Moi tin hien mot lan, xep hang, bo cham (pointer-events: none) nen khong che nut choi. noHu(tin) dua tin vao hang tu trong trang.
(() => {
  const NHIP = 2000, HIEN = 6500, DAI = 8, hang = [], thay = new Set();
  let moc = '', dang = false, cho = 0, doi = 0, huXoa = null;
  const thanh = document.createElement('div');
  thanh.id = 'noHu'; thanh.setAttribute('role', 'status');
  document.body.append(thanh);
  const anh = typeof NGU !== 'undefined' && NGU === 'en';
  const chu = (t, x) => { const e = document.createElement(t); e.textContent = x; return e; }; // textContent: ten nguoi choi khong thanh HTML
  // Tro dang dien thi doi, de tin va man no hu khong lo ket qua van cua chinh minh (TILE.anHu cung hoi ham nay).
  // Quay hu, quay so, vuon trai, nan bat, the cao chua cao khong khoa #body nen phai hoi rieng
  const dien = window.huDien = () => !!$('body')?.inert || !!document.querySelector('#body .chay, #body [aria-busy=true], #body.nan')
    || (typeof slBusy !== 'undefined' && slBusy) || (typeof qyBusy !== 'undefined' && qyBusy) || (typeof vtBusy !== 'undefined' && vtBusy)
    || (typeof ctCho === 'function' && !!$('dlg')?.classList.contains('g-caothe') && ctCho(w.live.caothe));

  // Ten rut gon tren bien: ten dai chi giu 6 ky tu dau
  const gon = t => t.length > 8 ? t.slice(0, 6) + '***' : t;
  function ve(x) {
    const tro = (typeof GAMES !== 'undefined' && GAMES.find(g => g.id === x.tro)?.name) || String(x.tro);
    const hinh = chu('span', ''); hinh.className = 'nh-hinh';
    if (typeof ANH !== 'undefined' && ANH[x.tro]) { const im = document.createElement('img'); im.alt = ''; im.src = `assets/generated/sanh/lop/o_${x.tro}.webp`; hinh.append(im); }
    const cau = document.createElement('p'), dau = chu('span', ''), duoi = chu('span', '');
    dau.append(chu('i', anh ? 'JACKPOT' : 'NỔ HŨ'), ' ', chu('b', anh && typeof enDich === 'function' ? enDich(tro) : tro));
    duoi.append(chu('b', gon(x.ten)), anh ? ' wins' : ' vừa nhận');
    cau.append(dau, duoi);
    const xu = [8, 24, 62, 78, 92].map((v, i) => { const u = chu('u', ''); u.style.cssText = `left:${v}%;top:${i % 2 ? -4 : 8}px;animation-delay:${i * .19}s`; return u; });
    thanh.replaceChildren(hinh, cau, chu('strong', fmt(x.chip)), ...xu);
  }
  function hien() {
    if (dang || doi || !hang.length || document.hidden) return;
    // Mot hen doi duy nhat: nhieu tin den cung luc khong lam het gio doi som. Man no hu cua minh dang hien thi bien cho
    if (huXoa || (dien() && cho++ < 240)) return void (doi = setTimeout(() => { doi = 0; hien(); }, 500));
    cho = 0; dang = true;
    ve(hang.shift());
    // Hop thoai tro choi o lop tren cung, nen thanh phai nam trong no khi dang mo
    const cha = $('dlg').open ? $('dlg') : document.body;
    if (thanh.parentNode !== cha) cha.append(thanh);
    const tinh = still() || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    void thanh.offsetWidth; // vua dung hay vua chuyen cho: chot vi tri ngoai man de con truot vao
    thanh.className = tinh ? 'hien tinh' : 'hien';
    if (typeof sfx === 'function') sfx('gift');
    setTimeout(() => { thanh.className = tinh ? '' : 'ra'; setTimeout(() => { thanh.className = ''; setTimeout(() => { dang = false; hien(); }, 460); }, 460); }, HIEN);
  }
  window.noHu = x => {
    if (!x || typeof x.ten !== 'string' || !Number.isSafeInteger(x.chip) || x.chip <= 0 || thay.has(x.id)) return;
    if (x.id !== undefined) thay.add(x.id);
    hang.push(x); if (hang.length > DAI) hang.shift();
    hien();
  };

  // Man no hu cua chinh minh: loe sang, tia quay, mua chip, so dem len, tieng. Giam chuyen dong: the dung yen; muc Nhe: it chip, tia khong quay.
  // Khong bat cu cham (pointer-events: none) nen nut choi van bam duoc; tu tat
  window.huLon = chip => {
    if (!Number.isSafeInteger(chip) || chip <= 0) return;
    huXoa?.();
    const tinh = still() || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, nhe = (window.DH?.cfg().tiet ?? 0) >= 2;
    const e = document.createElement('div'); e.id = 'huLon'; e.className = (tinh ? 'tinh' : '') + (nhe ? ' nhe' : ''); e.setAttribute('role', 'status');
    const so = chu('strong', tinh ? '+' + fmt(chip) : '+0'), hop = chu('div', ''); hop.className = 'hl-hop';
    hop.append(chu('b', anh ? 'JACKPOT' : 'NỔ HŨ'), so, chu('small', 'chip'));
    const cv = document.createElement('canvas'); e.append(chu('i', ''), cv, hop);
    ($('dlg').open ? $('dlg') : document.body).append(e);
    document.querySelectorAll('.win, .hd-toi').forEach(x => x.remove()); // chu thang thuong nhuong cho
    let raf = 0; const hen = [], keu = (t, ...a) => hen.push(setTimeout(() => window.sfx?.(...a), t));
    huXoa = () => { cancelAnimationFrame(raf); hen.forEach(clearTimeout); e.remove(); huXoa = null; };
    keu(0, 'bigwin'); hen.push(setTimeout(huXoa, tinh ? 4000 : 6500));
    if (tinh) return;
    keu(900, 'gift'); keu(2600, 'bigwin'); for (let t = 150; t < 2600; t += 130) keu(t, 'chip');
    if (w.sound) window.navigator?.vibrate?.([80, 60, 80, 60, 200]); // tat tieng thi khong rung, nhu rung() (fx.js)
    const d = Math.min(window.devicePixelRatio || 1, nhe ? 1 : 2), W = e.clientWidth || innerWidth, H = e.clientHeight || innerHeight, c = cv.getContext('2d');
    cv.width = W * d; cv.height = H * d;
    const MAU = ['#ffd83a', '#ff5a5a', '#4fd8ff', '#7dff8a', '#c88aff'], r = Math.random;
    const chips = Array.from({ length: nhe ? 45 : 190 }, (_, i) => { // nua ban tung tu giua, nua mua tu tren
      const no = i % 2, a = r() * 6.283, v = 180 + r() * 620;
      return { x: no ? W / 2 : r() * W, y: no ? H * .46 : -30 - r() * H * 1.6, vx: no ? Math.cos(a) * v : (r() - .5) * 60, vy: no ? Math.sin(a) * v - 260 : 140 + r() * 260, q: 9 + r() * 11, m: MAU[i % 7 % 5], g: r() * 7, w: 4 + r() * 8 };
    });
    let truoc = performance.now(); const t0 = truoc;
    const ve = t => {
      const dt = Math.min(.05, (t - truoc) / 1000), u = Math.min(1, (t - t0) / 2600); truoc = t;
      so.textContent = '+' + fmt(Math.round(chip * (1 - (1 - u) ** 3)));
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
      for (const k of chips) {
        k.vy += 520 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.g += k.w * dt;
        if (k.y > H + 30) { if (t - t0 > 4200) continue; k.x = r() * W; k.y = -20; k.vx = (r() - .5) * 60; k.vy = 120 + r() * 220; }
        const det = Math.max(.14, Math.abs(Math.cos(k.g)));
        c.save(); c.translate(k.x, k.y); c.scale(det, 1);
        c.beginPath(); c.arc(0, 0, k.q, 0, 7); c.fillStyle = k.m; c.fill(); c.lineWidth = k.q * .26; c.strokeStyle = '#fff'; c.setLineDash([k.q * .5, k.q * .55]); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(0, 0, k.q * .56, 0, 7); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.restore();
      }
      raf = requestAnimationFrame(ve);
    };
    raf = requestAnimationFrame(ve);
  };

  // Dong hop tro choi: go man no hu, khong de tieng va hen gio chay tiep o sanh
  $('dlg')?.addEventListener?.('close', () => { if (!$('dlg').open) huXoa?.(); });

  if (!('api' in (document.documentElement?.dataset || {}))) return; // chay khong co may chu
  async function hoi() {
    let nghi = NHIP;
    if (!document.hidden) try {
      const r = await fetch('/api/nohu?tu=' + moc), d = await r.json();
      if (d.tat || r.status === 404) return; // may chu tat thong bao: thoi hoi
      if (r.ok) { d.ds.forEach(window.noHu); moc = d.moc; }
    } catch { nghi = 10000; }
    setTimeout(hoi, nghi * (.9 + Math.random() * .2)); // lech nhip nhau cho may chu do don
  }
  document.addEventListener('visibilitychange', hien);
  hoi();
})();
