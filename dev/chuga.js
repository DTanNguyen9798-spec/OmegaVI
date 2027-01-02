// Chi ban DEV: hinh chu du an gui (assets/generated/chuga/, xem NGUON trong docs/nhat-ky-quyet-dinh.md). Chi la hinh: khong doi luat, muc dan, he so, ti le.
// 1) Man mo Me Luoi Day: logo phong vao, loe sang, hat; ba cua chon sanh voi ba con trum. 2) Nguoi chia bai Xoc Dia. 3) Nguoi chia bai Rong Ho ban ni.
// 4) Co gai ghe do chia bai o hai ban bai Live (Baccarat, Rong Ho). Khung JACKPOT, ban ni, Coc Vang lon chi can chuga.css.
(() => {
  if (typeof PLAY !== 'object' || !PLAY.luoi) return;
  const A = n => `dev/chuga/${n}.webp`, TRUM = ['coc-vang', 'bach-tuoc-lon', 'ca-nha-tang'], TEN = ['Cóc Vàng', 'Bạch Tuộc', 'Cá Nhà Táng'];
  const yen = () => (typeof still === 'function' && still()) || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // Ba cua tu cac sanh dang co. It hon ba sanh thi tach doi muc dan cua sanh cuoi (van la sanh do, chi chon san muc dan)
  function cua(ds) {
    const ra = ds.map(s => ({ id: s.id, ten: s.ten, muc: s.muc }));
    while (ra.length < 3 && ra.at(-1).muc.length > 1) { const c = ra.pop(), g = Math.ceil(c.muc.length / 2); ra.push({ ...c, muc: c.muc.slice(0, g) }, { ...c, ten: `${c.ten} · đạn to`, muc: c.muc.slice(g) }); }
    return ra;
  }
  function moSanh() {
    const e = document.createElement('div'), ds = cua(luSanhDs()); e.className = 'cg-sanh' + (yen() ? ' cg-yen' : '');
    e.innerHTML = `<div class="cg-logo"><i class="cg-loe" aria-hidden="true"></i><img src="${A('logo-me-luoi')}" alt="Mẻ Lưới Đầy">${Array.from({ length: 22 }, (_, i) => `<u aria-hidden="true" style="--g:${i * 137.5 % 360}deg;--x:${34 + i * 7 % 26}vmin;--t:${.5 + i % 5 * .07}s"></u>`).join('')}</div>
      <div class="cg-cua" role="group" aria-label="Chọn sảnh">${ds.map((s, i) => `<button type="button" data-cua="${i}" style="--i:${i}"><span class="cg-trum t${i % 3}"><img src="${A(TRUM[i % 3])}" alt="${TEN[i % 3]}"></span><b>${s.ten}</b><small>${s.muc.length > 1 ? `${fmt(s.muc[0])} – ${fmt(s.muc.at(-1))}` : fmt(s.muc[0])} chip mỗi viên</small></button>`).join('')}</div>`;
    e.onclick = v => {
      const s = ds[v.target.closest('[data-cua]')?.dataset.cua]; if (!s) return;
      luBet = s.muc.includes(luBet) ? luBet : s.muc[0]; luDoiSanh(s.id); e.remove(); $('body').classList.remove('cg-mo'); $('lu-cv')?.focus({ preventScroll: true });
    };
    $('body').append(e); $('body').classList.add('cg-mo'); e.querySelector('button').focus({ preventScroll: true });
  }
  const luoi0 = PLAY.luoi; PLAY.luoi = (...a) => { const r = luoi0(...a); if ($('lu-cv')) moSanh(); return r; };

  // Ban ve lai lien tuc: dung lai mot the hinh, nhip tho tiep theo dong ho nen khong giat
  const chia = document.createElement('div'); chia.className = 'cg-chia'; chia.setAttribute('aria-hidden', 'true'); chia.innerHTML = `<img src="" alt="">`;
  const nhip = e => { if (e.style) e.style.animationDelay = `-${Math.round(performance.now() % 4200)}ms`; };
  function gan() {
    // Lop thay cho #body:has(> .cg-sanh): cau :has do bat tinh lai kieu ca khung moi lan them mot the
    if ($('body').classList.contains('cg-mo') && !$('body').querySelector(':scope > .cg-sanh')) $('body').classList.remove('cg-mo');
    for (const i of document.querySelectorAll('[data-live=baccarat] .lvc-ng, [data-live=longho] .lvc-ng, .lvr:is(.lv-baccarat, .lv-longho) .lv-nguoi'))
      if (!i.classList.contains('cg-ghe')) { i.classList.add('cg-ghe'); i.src = A('chia-ghe-do'); }
    const ban = document.querySelector('#dlg.g-xocdia #body .table');
    if (ban && chia.parentNode !== ban) { const i = chia.firstChild; if (!i.src.endsWith('.webp')) i.src = A('chia-ao-do'); nhip(i); ban.append(chia); }
    const rh = document.querySelector('#body .rh-nguoichia'), i = rh?.querySelector('img');
    if (i && !rh.classList.contains('cg-do')) { rh.classList.add('cg-do'); i.src = A('chia-vay-do'); nhip(i); }
  }
  new MutationObserver(gan).observe($('body'), { childList: true, subtree: true });
})();
