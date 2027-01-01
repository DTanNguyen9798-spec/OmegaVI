// Luat va he so (chi DEV): khoi luat nam duoi ban duoc ve lai vao mot bang noi, mo bang bang mot icon nho o goc tren cua tro.
// Khong sua tep cua tung tro: chi doc #body, an ban goc bang CSS (dev/nutluat.css) va chep ban sao vao bang khi #body doi.
// Bam lai icon, bam ra ngoai, hoac Esc thi tat bang. Bang cuon ben trong, khong day bo cuc vi dung position absolute.
(() => {
  const dlg = document.getElementById('dlg'); if (!dlg) return;
  // Tro dung chung bang khac (dev/banchung*, dev/rongho*, dev/xathan*, dev/bosslon*, dev/sanh*) va tro co ngan luat rieng (skf) thi bo qua
  const BO = /(^|\s)g-(taixiu|baucua|loto|longho|xathan|bosslon|sanh)/;
  const GOC = 'details.tl-rules, details.pm-rules, details.kndetail, details.bn-luat, details.lv-luat', CHON = `.rule, ${GOC}`;
  let nut = null, bang = null, noi = null, sig = '', hen = 0;
  const coTro = () => dlg.open && /(^|\s)g-\S/.test(dlg.className) && !dlg.classList.contains('skf') && !dlg.classList.contains('lu-tro') && !BO.test(dlg.className);
  function taoDom() {
    nut = document.createElement('button'); nut.type = 'button'; nut.className = 'nl-nut'; nut.hidden = true;
    nut.title = 'Luật và hệ số'; nut.setAttribute('aria-label', 'Luật và hệ số'); nut.setAttribute('aria-expanded', 'false');
    nut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 10.5v6.2"/><circle class="nl-dot" cx="12" cy="7" r="1.25"/></svg>';
    bang = document.createElement('section'); bang.className = 'nl-bang'; bang.hidden = true; bang.setAttribute('role', 'dialog'); bang.setAttribute('aria-label', 'Luật và hệ số');
    bang.innerHTML = '<header><h3>Luật và hệ số</h3><button type="button" class="nl-dong" aria-label="Đóng luật">×</button></header><div class="nl-noi"></div>';
    noi = bang.querySelector('.nl-noi');
    nut.onclick = () => bat(bang.hidden);
    bang.querySelector('.nl-dong').onclick = () => bat(false);
    dlg.append(nut, bang);
  }
  function bat(on) {
    if (!bang) return;
    bang.hidden = !on; nut.setAttribute('aria-expanded', String(on));
  }
  // Chep khoi luat ngoai cung thanh ban sao trong bang; ban goc bi an bang lop nl-dev tren #dlg
  function ve() {
    if (!dlg.contains(nut)) { nut = null; bang = null; }
    if (!nut) taoDom();
    const body = document.getElementById('body');
    // Chi ghi class khi doi: moi lan ghi class deu sinh mutation tren #dlg, ghi lap se quay vong
    const ghiAn = on => { if (dlg.classList.contains('nl-dev') !== on) dlg.classList.toggle('nl-dev', on); };
    if (!coTro() || !body) { nut.hidden = true; bat(false); ghiAn(false); sig = ''; return; }
    const goc = [...body.querySelectorAll(CHON)].filter(e => !e.parentElement?.closest(GOC));
    ghiAn(goc.length > 0);
    nut.hidden = goc.length === 0;
    if (!goc.length) { bat(false); sig = ''; return; }
    const moi = goc.map(e => e.outerHTML).join('');
    if (moi === sig) return;
    sig = moi; noi.innerHTML = '';
    for (const e of goc) { const c = e.cloneNode(true); if (c.tagName === 'DETAILS') c.open = true; noi.append(c); }
  }
  const lenVe = () => { if (!hen) hen = requestAnimationFrame(() => { hen = 0; ve(); }); };
  // Doi noi dung #body (tro ve lai, doi ban, doi mu tin) va doi trang thai mo cua #dlg
  const quanSat = new MutationObserver(lenVe);
  const mo = () => { const body = document.getElementById('body'); if (body) quanSat.observe(body, { childList: true, subtree: true, characterData: true }); };
  new MutationObserver(() => { if (!dlg.open) bat(false); lenVe(); }).observe(dlg, { attributes: true, attributeFilter: ['class', 'open'] });
  mo();
  // Bam ra ngoai thi tat; Esc thi chi tat bang, khong dong ca tro
  document.addEventListener('pointerdown', e => { if (bang && !bang.hidden && !bang.contains(e.target) && !nut.contains(e.target)) bat(false); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && bang && !bang.hidden) { e.preventDefault(); e.stopPropagation(); bat(false); } }, true);
  lenVe();
})();
