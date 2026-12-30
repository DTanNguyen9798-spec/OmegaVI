// Chi ban DEV: MOT bo hieu ung thang van cho moi tro, theo co thang. Nap sau cung nen boc ngoai celebrate cua moi tep khac.
// Bac tinh theo lai rong so voi tien dat: 1 nho, 2 lon (tu 8 lan, cung moc "Thang lon" cu), 3 cuc lon (tu 25 lan). Lai <= 0 khong dien gi them.
// Chi doi hinh va am: so lay dung tu cho goi, khong dung toi vi, ket qua hay ti le. Goi luc ket qua da lo (celebrate) nen khong lo som.
// Lop phu khong nhan cu cham (tru man quay hu phai cham de qua), giam chuyen dong thi chi hien bang dung yen.
(() => {
  const TEN = [, '', 'Thắng Lớn', 'Đại Thắng'], MS = [0, 1100, 2100, 3200], DEM = [0, 0, 650, 1300];
  const bac = (net, bet) => !(net > 0) ? 0 : bet > 0 && net >= bet * 25 ? 3 : bet > 0 && net >= bet * 8 ? 2 : 1;
  const tinh = () => !!w.calm || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  let dang = null; // man dang hien: { dong }

  const don = () => dang?.dong();

  // tuy: { net, so (chu so hien), cong (co dau +), k (bac), nhan (dong nho tren so), cham (cho cham moi dong), con() (van con dung man), xong() }
  function hien({ so, cong = '+', k, nhan = '', cham = false, con, xong }) {
    don();
    const dlg = $('dlg'), yen = tinh(), e = document.createElement('div'), chu = v => cong + fmt(v);
    e.className = `tvan tv${k}${yen ? ' tinh' : ''}${cham ? ' tv-cham' : ''}`; e.setAttribute('role', cham ? 'button' : 'status');
    e.style.setProperty('--n', Math.max(5, chu(so).length));
    e.innerHTML = `${k > 1 ? '<div class="tv-nen"><i class="hd-tia"></i></div>' : ''}<div class="tv-bang"><div class="tv-khung">${k > 1 ? `<strong>${TEN[k]}</strong>` : ''}${nhan ? `<small>${nhan}</small>` : ''}<b>${chu(yen || !DEM[k] ? so : 0)}</b>${cham ? '<small class="tv-nhac">Chạm để tiếp tục</small>' : ''}</div></div>`;
    dlg.append(e);
    const oSo = e.querySelector('b'), hen = [], sau = (ms, fn) => hen.push(setTimeout(fn, ms)), luc = performance.now();
    let demXong = yen || !DEM[k], raf = 0;
    const het = () => { demXong = true; cancelAnimationFrame(raf); oSo.textContent = chu(so); };
    const dong = () => {
      if (dang !== m) return;
      dang = null; cancelAnimationFrame(raf); hen.forEach(clearTimeout); clearInterval(canh);
      document.removeEventListener('pointerdown', boQua, true); e.remove(); xong?.();
    };
    const boQua = ev => { // cham bat ky dau de qua nhanh, cu cham van toi nut ben duoi
      if (cham || performance.now() - luc < 260 || ev.target.closest?.('#close')) return;
      dong();
    };
    const canh = setInterval(() => { if (!e.isConnected || (con && !con())) dong(); }, 120);
    const m = dang = { dong };
    document.addEventListener('pointerdown', boQua, true);
    if (cham) e.onclick = () => { if (performance.now() - luc < 260) return; if (demXong) dong(); else het(); };
    if (!demXong) {
      const ve = t => {
        const u = Math.min(1, Math.max(0, t - luc) / DEM[k]);
        if (u >= 1) return het();
        oSo.textContent = chu(Math.round(so * (1 - (1 - u) ** 3))); raf = requestAnimationFrame(ve);
      };
      raf = requestAnimationFrame(ve);
      sau(DEM[k] + 120, het); // the an thi khong co khung hinh: van hien du so
    }
    sau(cham ? (yen ? 3000 : DEM[k] + 2600) : yen ? 1500 : MS[k], dong);
    if (!yen) phu(k, sau);
  }

  // Xu, tia lua, loe sang (man ve chung hdMan cua mini.js) va vai tieng nhan them cho bac cao. Muc do hoa thap thi hdMan tu bot hat
  function phu(k, sau) {
    if (typeof hdMan !== 'function' || hdTat()) return;
    const x = innerWidth / 2, y = innerHeight * .42, man = hdMan();
    if (k === 1) return man.no(x, y, { n: 10, luc: 80, to: 6, vong: false });
    man.no(x, y, { n: 40, luc: k > 2 ? 250 : 190, to: 9 }); man.bui(k > 2 ? 80 : 40);
    hdRung($('body'), k > 2 ? 8 : 5, k > 2 ? 520 : 340, 40);
    if (k < 3) return;
    man.no(x - innerWidth * .26, y - 40, { n: 20, luc: 130, cho: 380 }); man.no(x + innerWidth * .26, y - 20, { n: 20, luc: 130, cho: 640 });
    man.mua(46, [innerWidth * .1, innerHeight * .9]); man.mua(46, [innerWidth * .9, innerHeight * .9]);
    sau(900, () => { window.sfx?.('gift'); man.no(x, y, { n: 34, luc: 230, to: 10 }); man.mua(50); });
    for (let t = 120; t < DEM[3]; t += 130) sau(t, () => window.sfx?.('chip'));
  }

  // Cac man rieng cu cua mini.js nhuong cho bo chung
  window.hdThangLon = () => {};

  const mung = window.celebrate;
  window.celebrate = (net, bet = 10) => {
    const dlg = $('dlg'), truoc = new Set(dlg.querySelectorAll(':scope>.win'));
    mung(net, bet);
    const moi = [...dlg.querySelectorAll(':scope>.win')].filter(e => !truoc.has(e));
    let k = bac(net, bet);
    if (!k) return don(); // chia bai, hoa hay lo: khong dien nhu thang, va go bang cua van truoc
    if (k === 1 && moi.some(e => e.classList.contains('big'))) k = 2; // Tai Xiu: lai tu 20% so du cung la thang lon (g/taixiu.js)
    moi.forEach(e => e.remove());
    if (!dlg.open || document.getElementById('huLon')) return; // man no hu to hon, khong chong len
    hien({ so: net, k });
  };
  const dung = window.stopReveal;
  window.stopReveal = () => { don(); dung(); };
  if (window.huLon) { const no = window.huLon; window.huLon = chip => { don(); no(chip); }; }
  $('dlg').addEventListener('close', () => { if (!$('dlg').open) don(); });

  // Man thang lon cua cac tro quay hu (g/slot.js, g/quay.js): giu cach cu (cho cham, tra Promise, van cu thi thoi), chi doi hinh
  const quayHu = (conVan, keu) => (total, bet, tok) => new Promise(ok => {
    hien({ so: total, cong: '', k: bac(total - bet, bet) > 2 ? 3 : 2, nhan: 'Nhận', cham: true, con: () => conVan(tok), xong: ok });
    keu(); rain(130); if (typeof rung === 'function') rung();
  });
  if (typeof slBigWin === 'function') window.slBigWin = quayHu(tok => tok === slTok, () => slSfx('bigwin'));
  if (typeof qyBig === 'function') window.qyBig = quayHu(tok => tok === qyTok, () => qySfx('bigwin'));

  window.thangVan = { bac, don };
})();
