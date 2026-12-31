// Chi ban DEV: dang ban bau duc cho cac tro bai. Chi gan lop, them anh dai dien, vong dem gio va hoat canh chip/bai len man do tro da ve;
// khong dung toi luat, chip, may chu. Kieu ve o dev/banbau.css.
(() => {
  const dlg = document.getElementById('dlg'), body = document.getElementById('body');
  if (!dlg || !body || !window.MutationObserver) return;
  const BAN = { tienlen: '.tl-felt', demla: '.tl-felt', samloc: '.tl-felt', phom: '.pm-felt', lieng: '.lg-ban', texas: '.tx-ban', baicao: '.bc-ban', maubinh: '.mb-ban', pokerdoi: '.pd-ban' };
  const LUOT = '.tx-ghe.luot,.lg-may.lg-luot,.lg-toi.lg-luot,.pm-seat.on,.pm-me.on,.tl-seat.tl-on';
  const yen = () => !!window.still?.() || !!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const tao = (lop, html) => { const e = document.createElement('span'); e.className = lop; e.setAttribute('aria-hidden', 'true'); if (html) e.innerHTML = html; return e; };

  // ----- Anh dai dien: chan dung ba may san co (g/phom.js), khong hop ten thi chu cai dau -----
  function mat(ten, b) {
    if (b && typeof pmChan === 'function' && typeof PM_WHO === 'object' && PM_WHO[b]?.[1]) return `<svg viewBox="0 0 100 100">${pmChan(PM_WHO[b][1])}</svg>`;
    const i = document.createElement('i'); i.textContent = [...ten.trim()][0]?.toUpperCase() ?? '?'; return i.outerHTML;
  }
  function anhGhe(ds, oTen) {
    const moi = ds.filter(o => !o.querySelector(':scope>.bb-ava'));
    if (!moi.length) return;
    const ten = ds.map(o => o.querySelector(oTen)?.textContent ?? '');
    const b = window.BIETDANH?.chanDung(ten, [[1, 'nam'], [2, 'nu'], [3, 'nam']]) ?? [];
    moi.forEach(o => { const i = ds.indexOf(o); o.prepend(tao('bb-ava', mat(ten[i], b[i]))); });
  }
  function trang() {
    const tro = Object.keys(BAN).find(t => dlg.classList.contains('g-' + t)), ban = tro && body.querySelector(BAN[tro]);
    if (dlg.classList.contains('bb') !== !!ban) dlg.classList.toggle('bb', !!ban);
    if (!ban) return;
    if (!ban.classList.contains('bb-ban')) ban.classList.add('bb-ban');
    if (tro === 'texas') anhGhe([...ban.querySelectorAll('.tx-doi>.tx-ghe')], '.tx-ten');
    if (tro === 'lieng') anhGhe([...ban.querySelectorAll('.lg-may')], '.diem');
    if (tro === 'baicao') { // nha cai tren, minh duoi
      const [cai, toi] = ban.querySelectorAll('.bc-ben');
      if (cai && !cai.querySelector('.bb-ava')) cai.prepend(tao('bb-ava', '<i>C</i>'));
      if (toi && !toi.querySelector('.bb-ava')) toi.append(tao('bb-ava', window.anhToi?.() || '<i>B</i>'));
    }
    veVong();
  }

  // ----- Vong dem gio quanh ghe dang toi luot (ban nhieu nguoi: may chu gui so giay con lai) -----
  let luot = null; // { khoa, het, tong }
  function veVong() {
    const o = luot && (body.querySelector(LUOT) ?? (luot.toi && body.querySelector('.tl-felt>.ava'))), cu = body.querySelector('.bb-vong');
    const cho = o && (o.querySelector('.tl-face,.pm-ava,.bb-ava') ?? o);
    if (cu && cu.parentElement === cho && cu.dataset.khoa === luot.khoa) return;
    cu?.remove();
    const con = o ? (luot.het - performance.now()) / 1000 : 0;
    if (!cho || con <= 0) return;
    const v = tao(cho === o ? 'bb-vong bb-khung' : 'bb-vong');
    v.dataset.khoa = luot.khoa; v.style.animationDuration = `${luot.tong}s`; v.style.animationDelay = `${con - luot.tong}s`;
    cho.append(v);
  }
  function datGio(d, giay) {
    const g = d?.g, khoa = d?.pha === 'choi' && g && !g.done && giay > 0 ? `${d.van}:${d.buoc}:${g.turn}` : '';
    if (!khoa) luot = null;
    else if (luot?.khoa !== khoa) luot = { khoa, toi: !!d.choi && g.turn === d.toi, tong: giay, het: performance.now() + giay * 1000 };
    veVong();
  }

  // ----- Chip bay tu ghe vao giua ban, bai Texas chia tu giua ra -----
  const giua = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  function chipBay(tu, toi) {
    const [x, y] = giua(tu), [u, v] = giua(toi), e = tao('bb-chip');
    if (!e.animate) return;
    e.style.left = `${x}px`; e.style.top = `${y}px`; dlg.append(e);
    e.animate([{ transform: 'translate(-50%,-50%) scale(1.1)' }, { transform: `translate(-50%,-50%) translate(${(u - x) / 2}px,${(v - y) / 2 - 36}px) scale(1.2) rotate(180deg)`, offset: .5 },
      { transform: `translate(-50%,-50%) translate(${u - x}px,${v - y}px) scale(.8) rotate(360deg)` }], { duration: 420, easing: 'cubic-bezier(.35,.5,.4,1)' }).onfinish = () => e.remove();
  }
  function chiaTu(tam, ds, cach) {
    const [x, y] = giua(tam);
    ds.forEach((e, i) => { const [u, v] = giua(e); e.animate?.([{ transform: `translate(${x - u}px,${y - v}px) rotate(-140deg) scale(.6)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none', opacity: 1 }],
      { duration: 340, delay: i * cach, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'backwards' }); });
  }
  function dien(tro, d, cu) {
    const g = d?.g, ban = body.querySelector('.bb-ban');
    if (!g || !ban || d === cu || yen() || tro !== 'texas' && tro !== 'lieng') return;
    const oGiua = ban.querySelector('.tx-pot,.lg-giua');
    if (tro === 'texas') {
      if (cu?.van !== d.van && d.pha === 'choi' && d.buoc === 0) chiaTu(oGiua, [...ban.querySelectorAll('.tx-tay .tx-la:not(.tx-trong)')], 80);
      else if (cu?.van === d.van && g.chung?.length > (cu.g?.chung.length ?? 0)) chiaTu(oGiua, [...ban.querySelectorAll('.tx-chung .tx-la:not(.tx-trong)')].slice(cu.g?.chung.length ?? 0), 120);
    }
    const moi = g.dat ?? g.cuoc, truoc = cu?.van === d.van ? cu.g?.dat ?? cu.g?.cuoc : null;
    if (!moi || !truoc || !oGiua) return;
    const ghe = [...ban.querySelectorAll('.tx-doi>.tx-ghe,.lg-may')], toi = ban.querySelector('.tx-toi,.lg-toi');
    moi.forEach((so, k) => { if (so > (truoc[k] ?? 0)) { const r = (k - d.toi + 4) % 4, e = r ? ghe[r - 1] : toi; if (e) chipBay(e.querySelector('.bb-ava') ?? e, oGiua); } });
  }

  const P = window.phongChung;
  if (P?.mo) {
    const mo = P.mo;
    let van = null;
    P.mo = (tro, ve, gio) => mo(tro, (d, cu, loi) => { van = d; ve(d, cu, loi); trang(); dien(tro, d, cu); }, giay => { gio?.(giay); datGio(van, giay); });
  }
  new MutationObserver(trang).observe(body, { childList: true, subtree: true });
  new MutationObserver(trang).observe(dlg, { attributes: true, attributeFilter: ['class'] });
  dlg.addEventListener('close', () => { luot = null; dlg.querySelectorAll('.bb-chip').forEach(e => e.remove()); });
})();
