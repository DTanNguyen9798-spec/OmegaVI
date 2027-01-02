// Chi ban DEV: hinh chu du an gui (assets/generated/chuga/, xem NGUON trong docs/nhat-ky-quyet-dinh.md). Chi la hinh: khong doi luat, muc dan, he so, ti le.
// 1) Man mo Me Luoi Day: logo phong vao, loe sang, hat; ba cua chon sanh voi ba con trum. 2) Nguoi chia bai Xoc Dia. 3) Nguoi chia bai Rong Ho ban ni.
// 4) Co gai ghe do chia bai 34 khung o hai ban bai Live (Baccarat, Rong Ho). Khung JACKPOT, ban ni, Coc Vang lon chi can chuga.css.
(() => {
  if (typeof PLAY !== 'object' || !PLAY.luoi) return;
  const A = n => `dev/chuga/${n}.webp`, TRUM = ['coc-vang', 'bach-tuoc-lon', 'ca-nha-tang'], TEN = ['Cóc Vàng', 'Bạch Tuộc', 'Cá Nhà Táng'];
  const yen = () => (typeof still === 'function' && still()) || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // Moi sanh mot cua
  function cua(ds) {
    const ra = ds.map(s => ({ id: s.id, ten: s.ten, muc: s.muc }));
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
  // Nguoi chia 34 khung (chuga.css): chi CSS; khuat man hoac bang tro dang che sanh thi dung
  const thay = window.IntersectionObserver && new IntersectionObserver(ds => { for (const d of ds) { d.target.classList.toggle('cg-ngung', !d.isIntersecting); if (!d.target.isConnected) thay.unobserve(d.target); } });
  const che = () => document.documentElement.classList.toggle('cg-dlg', !!$('dlg').open);
  if ($('dlg')) new MutationObserver(che).observe($('dlg'), { attributes: true, attributeFilter: ['open'] });
  // Anh goc cua ban giu nguyen (an bang CSS), them lop hoat hinh ngay sau no, muon dung cho va co cua no
  function chiaBai(img) {
    const e = document.createElement('i'); e.className = img.className + ' cg-ghe cg-chiabai';
    if (img.alt) { e.setAttribute('role', 'img'); e.setAttribute('aria-label', img.alt); } else e.setAttribute('aria-hidden', 'true');
    img.after(e); thay?.observe(e);
  }
  // Ban Baccarat chung (ban ma nguoi choi DEV vao duoc): co gai ngoi giua hai tay bai, sau la bai, mep ban ngay tren dong thong bao.
  // Ban ve lai lien tuc: dung mot the, giu nhip theo dong ho
  const bc = document.createElement('i'); bc.className = 'cg-chiabai cg-bc'; bc.setAttribute('aria-hidden', 'true');
  let cho = 0;
  function ganBc() {
    const san = document.querySelector('#dlg.g-baccarat #body .bn-san');
    if (!san?.querySelector('.msg')) return;
    if (bc.parentNode !== san) { bc.style.animationDelay = `-${Math.round(performance.now() % 4680)}ms`; san.append(bc); thay?.observe(bc); }
    cho ||= requestAnimationFrame(() => { cho = 0; doBc(); }); // do sau khi trang xep xong
  }
  // Day co o ngay tren dong thong bao dang hien (luc mo bai la dong .bn-cho-mo)
  function doBc() {
    const san = bc.parentNode, tin = san && [...san.querySelectorAll(':scope > :is(.msg,.bn-cho-mo)')].find(e => e.offsetHeight);
    if (!tin) return;
    const day = tin.offsetTop, cao = Math.min(220, day - (san.offsetWidth >= 900 ? 24 : 0)); // man rong: chua ten ban o tren
    if (bc.style.height !== `${cao}px`) bc.style.height = `${cao}px`;
    if (bc.style.top !== `${day - cao}px`) bc.style.top = `${day - cao}px`;
    bc.hidden = cao < 70;
  }
  addEventListener('resize', () => { if (bc.isConnected) doBc(); });
  function gan() {
    ganBc();
    // Lop thay cho #body:has(> .cg-sanh): cau :has do bat tinh lai kieu ca khung moi lan them mot the
    if ($('body').classList.contains('cg-mo') && !$('body').querySelector(':scope > .cg-sanh')) $('body').classList.remove('cg-mo');
    for (const i of document.querySelectorAll('[data-live=baccarat] img.lvc-ng, [data-live=longho] img.lvc-ng, .lvr:is(.lv-baccarat, .lv-longho) img.lv-nguoi'))
      if (!i.nextElementSibling?.classList.contains('cg-chiabai')) chiaBai(i);
    const ban = document.querySelector('#dlg.g-xocdia #body .table');
    if (ban && chia.parentNode !== ban) { const i = chia.firstChild; if (!i.src.endsWith('.webp')) i.src = A('chia-ao-do'); nhip(i); ban.append(chia); }
    const rh = document.querySelector('#body .rh-nguoichia'), i = rh?.querySelector('img');
    if (i && !rh.classList.contains('cg-do')) { rh.classList.add('cg-do'); i.src = A('chia-vay-do'); nhip(i); }
  }
  new MutationObserver(gan).observe($('body'), { childList: true, subtree: true });
})();
