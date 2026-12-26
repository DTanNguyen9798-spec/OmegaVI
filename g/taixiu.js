// Ban Tai Xiu: xuc xac nga, dia son mai, bat up (hinh dung o assets/generated/nguon/taixiu_ban.py).
// Chi lo phan nhin: khong dung toi ket qua, so du hay muc tra. Nap sau games.js, truoc g/choi.js.
{
  const ve = PLAY.taixiu, mo = window.reveal, dung = window.stopReveal;
  const TX_SO = 17; // so van giu trong lich su
  let lanTruoc = null; // ket qua da ghi, de ve lai ban (doi chip) khong ghi trung
  // So van da choi tren may nay, hien o dau day cham (ca Sicbo, Bau Cua, Xoc Dia). Chi de nhin nen giu rieng, khong nam trong vi gui len may chu
  window.soVan = (tro, tang = 0) => {
    try { const k = 'omegavi.van.' + tro, n = (+localStorage.getItem(k) || 0) + tang; if (tang) localStorage.setItem(k, n); return n; } catch { return 0; }
  };
  PLAY.taixiu = (...a) => {
    ve(...a);
    const [dice, , kq] = a;
    // Khung vat goc om ca ban lan hai nut; nut duoi hai cua ghi "Dat cuoc" (ten cua da ghi to tren o)
    // Cuoi ban, khong dau ban: CSS gan vi xuc xac theo nth-of-type (dien.css), chen truoc se lech so thu tu
    document.querySelector('#body .table')?.insertAdjacentHTML?.('beforeend', '<span class="cs-khung" aria-hidden="true"></span>');
    for (const id of ['tai', 'xiu']) { const b = $(id); if (b?.setAttribute) { b.setAttribute('aria-label', 'Đặt cược ' + b.textContent); b.textContent = 'Đặt cược'; } }
    // Danh so sau mat de CSS gan hinh: mat dau la ket qua, hai mat doi nhau cong lai bang 7
    for (const c of document.querySelectorAll('#body .table .cube')) {
      const n = +c.getAttribute('aria-label'), [x, y] = [1, 2, 3].filter(v => v !== n && v !== 7 - n);
      [n, x, y, 7 - y, 7 - x, 7 - n].forEach((v, i) => { c.firstElementChild.children[i].dataset.n = v; });
    }
    // Cham thang vao o Tai, Xiu giua ban: goi dung nut ben duoi (mot duong dat chip duy nhat). Nut dang khoa (dang dien, dang nan) thi thoi
    for (const [o, nut] of [['txt', 'tai'], ['txx', 'xiu']]) {
      const e = $(o); if (e) e.onclick = () => { const b = $(nut); if (b && !b.disabled && !b.closest?.('[inert]')) b.click(); };
    }
    const chip = document.querySelector('#body .txben small');
    if (chip && kq) chip.dataset.muc = [500, 100, 50].find(m => kq.bet >= m) || 10;
    // Lich su: moi hat la tong mot van, so am la bo ba
    const m = w.live.taixiu ||= { done: true, ls: [] };
    if (kq && kq !== lanTruoc) {
      lanTruoc = kq;
      const tong = dice[0] + dice[1] + dice[2], ba = dice[0] === dice[1] && dice[1] === dice[2];
      soVan('taixiu', 1);
      m.ls = [...(m.ls || []), ba ? -tong : tong].slice(-TX_SO);
      save();
    }
    const hat = (m.ls || []).map(t => `<i class="${t < 0 ? 'ba' : t >= 11 ? 'tai' : 'xiu'}">${Math.abs(t)}</i>`).join('');
    document.querySelector('#body .acts')?.insertAdjacentHTML('afterend',
      `<label class="txnan"><input type="checkbox" id="txnan" ${w.txNan ? 'checked' : ''}>Nặn bát</label><div class="txls" aria-label="Các ván gần đây"${soVan('taixiu') ? ` data-ma="${soVan('taixiu')}"` : ''}>${hat}</div>`);
    const o = $('txnan'); if (o) o.onchange = () => { w.txNan = o.checked; save(); };
  };

  // Nan: bat nam yen tren dia, nguoi choi keo ra. Keo du xa hoac bam bo qua thi mo ket qua.
  function nan(bat) {
    const khoa = [...document.querySelectorAll('#body :is(.chips,.acts,.txnan)')];
    khoa.forEach(e => { e.inert = true; });
    $('body').inert = false; $('body').classList.add('nan');
    bat.removeAttribute('aria-hidden'); bat.setAttribute('role', 'button'); bat.setAttribute('aria-label', 'Kéo bát để mở'); bat.tabIndex = 0;
    let goc = null;
    const mo1 = () => { const k = dien.ket; if (k) k(); };
    bat.onpointerdown = e => { goc = [e.clientX, e.clientY]; bat.setPointerCapture(e.pointerId); };
    bat.onpointermove = e => {
      if (!goc) return;
      const x = e.clientX - goc[0], y = e.clientY - goc[1];
      bat.style.translate = `${x}px ${y}px`;
      if (Math.hypot(x, y) > bat.offsetWidth * .45) { goc = null; mo1(); }
    };
    bat.onpointerup = bat.onpointercancel = () => { goc = null; bat.style.translate = ''; };
    bat.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo1(); } };
  }
  window.stopReveal = () => {
    for (const e of document.querySelectorAll('#body [inert]')) e.inert = false;
    dung();
  };

  // Moi van: up bat, lac, mo roi xuc xac moi lan ra (giong nhau o moi ket qua)
  window.reveal = (ms, kind, net, bet) => {
    const ban = $('dlg').classList.contains('g-taixiu') && kind === 'roll' && document.querySelector('#body .table');
    if (!ban) return mo(ms, kind, net, bet);
    ban.insertAdjacentHTML('beforeend', '<i class="batup" aria-hidden="true"></i>');
    mo(1850, 'roll bat', net, bet);
    // Giam chuyen dong thi mo() da hien ket qua ngay, khong co gi de nan
    if (w.txNan && !still()) { clearTimeout(rvT); clearInterval(rvTick); nan(ban.querySelector('.batup')); }
  };

  // Thang lon: lai tu 20% so du truoc van (w.chip luc nay da cong tien tra)
  const mung = window.celebrate;
  window.celebrate = (net, bet) => {
    const lon = $('dlg').classList.contains('g-taixiu') && net > 0 && net * 5 >= w.chip - net;
    mung(net, bet);
    const bien = lon && document.querySelector('#dlg>.win:not(.big)');
    if (!bien) return;
    bien.classList.add('big'); bien.insertAdjacentHTML('afterbegin', '<small>Thắng lớn</small>');
    rain(130); window.sfx?.('bigwin');
  };
}
