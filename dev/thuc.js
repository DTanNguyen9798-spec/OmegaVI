// Chi ban DEV: mot lop chung cho dong ho dem nguoc. Con 5 giay cuoi thi so phong to thu nho, vien do nhap nhay thuc dat cuoc,
// va phat su kien 'ov-sap-het-gio' (dev/chatbn-web.js nghe de may noi). Chi doc chu tren man, khong dung toi van, chip hay ket qua.
(() => {
  const dlg = document.getElementById('dlg'); if (!dlg) return;
  // [chon phan tu, mau chu chua so giay]. Dong ho nao cung chi hien so khi con nhan cuoc / con trong luot
  const O = [
    ['#body .bc-gio', /(?:Đặt cược|Bet)\s+(\d+)s/i], ['#body .bc-go', /^(\d+)s$/], ['#lvGio b', /^(\d+)$/], ['#body .ch-gio i', /^(\d+)s?$/], ['.ch-lop .ch-gio i', /^(\d+)s?$/],
    ['#bnGo.rh-dongho', /^(\d+)s?$/], ['#body .msg, #body [data-chu], #body .go', /(?:còn|·)\s*(\d+)s$/],
  ];
  const vien = document.createElement('div'); vien.className = 'thuc-vien'; vien.setAttribute('aria-hidden', 'true'); dlg.append(vien);
  const cu = new WeakMap(); let sap = false;
  // Dong ho lon de len dong ho nho: so phong to thu nho lien tuc, tia xoay, vong song lan. Chi transform/opacity, khong chan tay bam
  const to = document.createElement('div'); to.className = 'thuc-to'; to.setAttribute('aria-hidden', 'true'); to.hidden = true;
  to.innerHTML = '<i class="tia"></i><i class="song"></i><i class="song s2"></i><i class="vong"></i><b></b><em>ĐẶT NHANH!</em>'; dlg.append(to);
  const so = to.querySelector('b');
  const veTo = moi => {
    let neo = null, n = 0;
    for (const [e, k] of moi) if (!neo || e.matches('.bc-go, #bnGo, .ch-gio i')) { neo = e; n = k; if (e.matches('.bc-go, #bnGo')) break; }
    to.hidden = !neo; if (!neo) return;
    const r = neo.getBoundingClientRect(), d = Math.round(Math.max(130, Math.min(230, Math.min(innerWidth, innerHeight) * .27)));
    const tron = neo.matches('.bc-go, #bnGo'), x = tron ? r.left + r.width / 2 : innerWidth / 2, y = tron ? r.top + r.height / 2 : innerHeight * .34;
    to.style.width = to.style.height = d + 'px';
    to.style.left = Math.max(4, Math.min(innerWidth - d - 4, x - d / 2)) + 'px'; to.style.top = Math.max(4, Math.min(innerHeight - d - 30, y - d / 2)) + 'px';
    so.style.fontSize = Math.round(d * .52) + 'px';
    const t = to.getBoundingClientRect(), lx = t.left - parseFloat(to.style.left), ly = t.top - parseFloat(to.style.top); // hop thoai co the la goc toa do cua phan tu fixed
    if (lx || ly) { to.style.left = parseFloat(to.style.left) - lx + 'px'; to.style.top = parseFloat(to.style.top) - ly + 'px'; }
    if (so.textContent !== String(n)) { so.textContent = n; to.classList.toggle('gap', n <= 3); }
  };
  const dong = () => {
    const moi = new Map(); // phan tu -> so giay. Mot phan tu co the khop nhieu dong trong O: chi can mot dong doc duoc so
    if (dlg.open && !document.hidden) for (const [chon, mau] of O) for (const e of document.querySelectorAll(chon)) {
      const m = mau.exec(e.textContent.trim()), n = m ? +m[1] : 0;
      if (n >= 1 && n <= 5 && e.getClientRects().length) moi.set(e, n);
    }
    for (const e of document.querySelectorAll('.thuc-gap')) if (!moi.has(e)) { e.classList.remove('thuc-gap'); cu.delete(e); }
    for (const [e, n] of moi) {
      e.classList.add('thuc-gap');
      if (cu.get(e) === n) continue;
      cu.set(e, n);
      if (!window.calm && !matchMedia('(prefers-reduced-motion: reduce)').matches) e.animate?.([{ scale: 1 }, { scale: n <= 3 ? 1.6 : 1.4, offset: .25 }, { scale: .92, offset: .65 }, { scale: 1 }], { duration: 850, easing: 'ease-out' });
    }
    veTo(moi);
    const con = moi.size;
    if (!!con !== sap) { sap = !!con; vien.classList.toggle('bat', sap); if (sap) dispatchEvent(new CustomEvent('ov-sap-het-gio')); }
  };
  setInterval(dong, 200);
})();
