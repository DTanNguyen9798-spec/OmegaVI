// Chi ban DEV: ban moi cho cac tro bai (theo hinh chu du an gui). Chi gan lop va do kich thuoc ban; kieu ve o dev/bansang.css.
// Khong dung toi luat, chip, may chu. Hai dang: bau duc (nhieu nguoi) va chu nhat (dau voi nha cai, theo mau Mau Binh).
(() => {
  const dlg = document.getElementById('dlg'), body = document.getElementById('body');
  if (!dlg || !body || !window.ResizeObserver) return;
  const BAU = { tienlen: '.tl-felt', demla: '.tl-felt', samloc: '.tl-felt', phom: '.pm-felt', lieng: '.lg-ban', texas: '.tx-ban' };
  const NHAT = { maubinh: '.mb-ban', baicao: '.bc-ban', xidach: '.xdban', poker: '.table.pk', pokerdoi: '.pd-ban', caothap: '.ct-khu' };
  let ban = null;
  const doCo = new ResizeObserver(() => { if (ban) { dlg.style.setProperty('--sw', `${ban.clientWidth}px`); dlg.style.setProperty('--sh', `${ban.clientHeight}px`); } });
  function trang() {
    const lop = [...dlg.classList].find(c => c.startsWith('g-'))?.slice(2), chon = BAU[lop] ?? NHAT[lop];
    const moi = chon ? body.querySelector(chon) : null;
    dlg.classList.toggle('bs', !!moi);
    dlg.classList.toggle('bs-bau', !!moi && lop in BAU);
    dlg.classList.toggle('bs-nhat', !!moi && lop in NHAT);
    if (moi && !moi.classList.contains('bs-ban')) moi.classList.add('bs-ban');
    if (moi !== ban) { doCo.disconnect(); ban = moi; if (ban) doCo.observe(ban); }
  }
  new MutationObserver(trang).observe(body, { childList: true, subtree: true });
  new MutationObserver(() => trang()).observe(dlg, { attributes: true, attributeFilter: ['class'] });
  trang();
})();
