// Luat va he so (chi DEV): khoi luat nam duoi ban duoc ve lai vao mot bang noi, mo bang bang mot icon nho o goc tren cua tro.
// Khong sua tep cua tung tro: chi doc #body, an ban goc bang CSS (dev/nutluat.css) va chep ban sao vao bang khi #body doi.
// Bam lai icon, bam ra ngoai, hoac Esc thi tat bang. Bang cuon ben trong, khong day bo cuc vi dung position absolute.
(() => {
  const dlg = document.getElementById('dlg'); if (!dlg) return;
  // Moi tro khong de chu thich duoi ban (ke ca tro ban chung va Rong Ho). Xa Than, Boss Lon, sanh co bang rieng; khe quay man ngang (skf) co nut ? rieng
  const BO = /(^|\s)g-(xathan|bosslon|sanh)/;
  const GOC = 'details.tl-rules, details.pm-rules, details.kndetail, details.bn-luat, details.lv-luat, details.sl-help, details.qy-help, details.vt-help, .g-caothap details.ct-bang', CHON = `.rule, .tq-cau, ${GOC}`;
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
    // So theo chu, khong theo the: cau goi y khe quay doi lop lien tuc
    const moi = goc.map(e => e.textContent).join('|');
    if (moi === sig) return;
    sig = moi; noi.innerHTML = '';
    for (const e of goc) { const c = e.cloneNode(true); if (c.tagName === 'DETAILS') c.open = true; noi.append(c); }
  }
  // Ban ca va ban may bay (lu-tro) co nut Luat rieng tren canh: chep dong no hu, ti le duoi ban vao bang do (#lu-cam)
  function veLu() {
    const cam = dlg.classList.contains('lu-tro') && document.getElementById('lu-cam');
    if (!cam || cam.hidden) return;
    const chu = [...document.querySelectorAll('#body>.rule')].map(e => e.textContent);
    let them = cam.querySelector('.nl-lu');
    if (!them) { them = document.createElement('div'); them.className = 'nl-lu'; cam.append(them); }
    const moi = chu.join('|');
    if (them.dataset.sig === moi) return;
    them.dataset.sig = moi; them.replaceChildren(...chu.map(t => Object.assign(document.createElement('p'), { textContent: t })));
  }
  const lenVe = () => { if (!hen) hen = requestAnimationFrame(() => { hen = 0; ve(); veLu(); }); };
  // Doi noi dung #body (tro ve lai, doi ban, doi mu tin) va doi trang thai mo cua #dlg
  const quanSat = new MutationObserver(lenVe);
  const mo = () => { const body = document.getElementById('body'); if (body) quanSat.observe(body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); };
  new MutationObserver(() => { if (!dlg.open) bat(false); lenVe(); }).observe(dlg, { attributes: true, attributeFilter: ['class', 'open'] });
  mo();
  // Bam ra ngoai thi tat; Esc thi chi tat bang, khong dong ca tro
  document.addEventListener('pointerdown', e => { if (bang && !bang.hidden && !bang.contains(e.target) && !nut.contains(e.target)) bat(false); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && bang && !bang.hidden) { e.preventDefault(); e.stopPropagation(); bat(false); } }, true);
  lenVe();
})();

// Bien bao NO HU tren dien thoai (chi DEV): thu gon thanh mot vien nho va dat vao cho TRONG dau tien tinh tu tren xuong,
// khong che ten tro, nut dong, nut Luat, so chip hay nut nao. May tinh giu nguyen bien cu.
(() => {
  const dt = matchMedia('(max-width:599px), (max-height:500px)');
  const CAN = 'h2,h3,button,summary,select,label,input,p,.lu-hud,.qy-bal,.bc-ban,.mp-hu,.dt-dau,.lh-dau,strong,b';
  let thanh = null, hen = 0;
  // Moi the co chu cua rieng no cung la vat can: HUD cua Boss Lon ghi "Chip <b>so</b>" trong span, chi tinh <b> thi bien de len o Chip
  const coChu = e => [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
  const bo = () => { clearInterval(hen); hen = 0; };
  const hopCua = e => {
    const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < .05) return null;
    let r = e.getBoundingClientRect(); if (!r.width || !r.height) return null;
    if (/^(H2|H3|P)$/.test(e.tagName)) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); } // khoi chu rong ca hang: chi tinh phan co chu
    return r.width && r.height && r.height < innerHeight * .4 ? r : null; // khung rat to (mat ban) khong tinh
  };
  function dat() {
    if (!thanh.classList.contains('hien')) return bo(); // giu cho cu trong luc mo dan
    const goc = thanh.parentElement, ds = [];
    for (const e of goc.querySelectorAll('*')) if (!thanh.contains(e) && (e.matches(CAN) || coChu(e))) { const r = hopCua(e); if (r && r.bottom > 0 && r.top < innerHeight) ds.push(r); }
    const W = thanh.offsetWidth, H = thanh.offsetHeight, le = 4;
    const ngang = [(innerWidth - W) / 2, 6, innerWidth - W - 6, (innerWidth - W) / 4, (innerWidth - W) * .75];
    for (let x = 10; x < innerWidth - W - 6; x += 8) ngang.push(x); // man kin (Banh Xe Vinh mot man): do het chieu ngang truoc khi chiu de len nut
    const trong = (x, y, m = 6) => !ds.some(r => x < r.right + 2 && x + W > r.left - 2 && y < r.bottom + m && y + H > r.top - m);
    // Cho dang dung con trong thi giu nguyen, khong nhay
    if (thanh.style.top && trong(parseFloat(thanh.style.left), parseFloat(thanh.style.top), 0)) return;
    let cho = null;
    for (const m of [6, 0]) for (let y = le; !cho && y <= innerHeight - H - le; y += m ? 4 : 1) for (const x of ngang) if (trong(x, y, m)) { cho = [x, y]; break; }
    const [x, y] = cho ?? [(innerWidth - W) / 2, innerHeight - H - le];
    thanh.style.setProperty('left', `${Math.round(x)}px`, 'important'); thanh.style.setProperty('top', `${Math.round(y)}px`, 'important');
  }
  function doi() {
    if (!dt.matches) { if (thanh.dataset.gon !== undefined) { delete thanh.dataset.gon; thanh.style.removeProperty('left'); thanh.style.removeProperty('top'); } return bo(); }
    if (thanh.dataset.gon === undefined) thanh.dataset.gon = '';
    if (thanh.classList.contains('hien') && !hen) { dat(); hen = setInterval(dat, 300); }
  }
  const theoDoi = () => {
    thanh = document.getElementById('noHu'); if (!thanh) return;
    new MutationObserver(() => { if (!thanh.classList.contains('hien') && !thanh.classList.contains('ra')) bo(); doi(); }).observe(thanh, { attributes: true, attributeFilter: ['class'] });
    // lehoi-web.js (tranh hang chu o sanh) xoa style.top moi lan bien doi lop: bien nhay ve mac dinh tren cung, de len o Chip. Mat top thi dat lai ngay, truoc khi ve
    new MutationObserver(() => { if (thanh.dataset.gon !== undefined && thanh.classList.contains('hien') && !thanh.style.top) dat(); }).observe(thanh, { attributes: true, attributeFilter: ['style'] });
    dt.addEventListener?.('change', doi); doi();
  };
  if (document.getElementById('noHu')) theoDoi(); else addEventListener('DOMContentLoaded', theoDoi);
})();
