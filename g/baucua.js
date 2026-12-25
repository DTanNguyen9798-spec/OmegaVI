// Ban Bau Cua: xuc xac nga kham phap lam, dia va bat son mai, ti le ghi trong o, nhan x1 x2 x3, Cuoc lai va Gap doi
// (hinh: assets/generated/nguon/baucua_xx.py, baucua_xuat.py). Khong dung toi ket qua, so du hay muc tra: hai nut moi chi
// xep lai cua dat truoc khi lac, chip van chi tru khi bam Lac. Nap sau games.js, truoc g/choi.js.
{
  const ve = PLAY.baucua, HINH = 'assets/generated/baucua/lop/', tongCuoc = b => Object.values(b).reduce((a, x) => a + x, 0);
  let truoc = {}; // cua dat cua van vua lac
  const LS = 20; // so van giu lai de ve dai lich su va dem
  let daGhi = null; // cuoc cua van da ghi, de ve lai ban khong ghi trung

  PLAY.baucua = (res = ['bau', 'cua', 'ca'], msg, out = [], cu = {}) => {
    ve(res, msg, out, cu);
    const acts = document.querySelector('#body .acts');
    if (!acts) return;
    if (tongCuoc(cu)) truoc = { ...cu };
    const m = w.live.baucua ||= { done: true, ls: [] };
    if (out.length && tongCuoc(cu) && cu !== daGhi) { daGhi = cu; window.soVan?.('baucua', 1); m.ls = [...(m.ls || []), [...out]].slice(-LS); save(); }
    const ls = m.ls || [], con = k => `<img src="${HINH}con${k}.webp" alt="${BC[k][0]}">`;
    veLichSu(acts, 'bcNan', ls.slice(-8).map(v => `<i>${v.map(con).join('')}</i>`).join(''), ls.length,
      Object.keys(BC).map(k => `<span>${con(k)}${ls.flat().filter(x => x === k).length}</span>`).join(''), window.soVan?.('baucua'));
    // Sau mat cua moi vien: mat dau la ket qua (cung thu tu voi bcCube), CSS gan hinh theo data-con
    document.querySelectorAll('#body .table .cube').forEach((c, i) => {
      [res[i], ...Object.keys(BC).filter(k => k !== res[i])].forEach((k, j) => { c.firstElementChild.children[j].dataset.con = k; });
    });
    const so = x => String(+x.toFixed(2)).replace('.', ',');
    for (const b of document.querySelectorAll('#body .bc button')) {
      const k = b.dataset.bc, n = out.filter(x => x === k).length, o = b.querySelector('small'), muc = cu[k] || bets[k];
      b.querySelector('small').insertAdjacentHTML('beforebegin', `<em class="bchs" title="Ra 1, 2, 3 con">${[1, 2, 3].map(i => 'x' + so(bcHe(i) - 1)).join(' · ')}</em>`);
      if (muc) o.dataset.muc = [500, 100, 50].find(m => muc >= m) || 10;
      if (n) b.insertAdjacentHTML('beforeend', `<span class="bcn">${`<img src="${HINH}con${k}.webp" alt="">`.repeat(n)}<b>x${so(bcHe(n) - 1)}</b></span>`);
    }
    const them = (id, chu, tat, fn) => {
      const n = document.createElement('button');
      n.className = 'go alt'; n.id = id; n.textContent = chu; n.disabled = tat; n.onclick = fn;
      acts.insertBefore(n, $('shake'));
    };
    const dat = (moi, loi) => {
      if (tongCuoc(moi) > w.chip) return PLAY.baucua(res, need);
      bets = moi; PLAY.baucua(res, loi);
    };
    them('bclai', 'Cược lại', !tongCuoc(truoc), () => dat({ ...truoc }, 'Đặt thêm hoặc bấm Lắc'));
    them('bcdoi', 'Gấp đôi', !tongCuoc(bets), () => dat(Object.fromEntries(Object.entries(bets).map(([k, v]) => [k, v * 2])), 'Đặt thêm hoặc bấm Lắc'));
  };

  // Dai cuoi ban (dung chung voi Xoc Dia): o tick Nan bat, ket qua cac van (moi nhat o cuoi), so dem.
  // Dang lac hay nan thi CSS giau van moi nhat va ca so dem, khong de lo truoc khi mo.
  window.veLichSu = (sau, khoa, dai, n, dem, ma) => {
    sau.insertAdjacentHTML('afterend', `<div class="vls"><label><input type="checkbox" ${w[khoa] ? 'checked' : ''}>Nặn bát</label><div class="dai" aria-label="Các ván gần đây"${ma ? ` data-ma="${ma}"` : ''}>${dai}</div>${n ? `<div class="tk"><b>${n} ván gần nhất:</b>${dem}</div>` : ''}</div>`);
    const o = document.querySelector('#body .vls input');
    if (o) o.onchange = () => { w[khoa] = o.checked; save(); };
  };

  // Nan (nhu Tai Xiu): bat nam yen, keo du xa (hoac Enter) thi goi mo(). stopReveal (g/taixiu.js) go inert.
  window.nanBat = (bat, mo) => {
    for (const e of $('body').children) if (!e.matches('.table')) e.inert = true;
    $('body').inert = false; $('body').classList.add('nan');
    bat.removeAttribute('aria-hidden'); bat.setAttribute('role', 'button'); bat.setAttribute('aria-label', 'Kéo bát để mở'); bat.tabIndex = 0;
    let goc = null;
    bat.onpointerdown = e => { goc = [e.clientX, e.clientY]; bat.setPointerCapture(e.pointerId); };
    bat.onpointermove = e => {
      if (!goc) return;
      const x = e.clientX - goc[0], y = e.clientY - goc[1];
      bat.style.translate = `${x}px ${y}px`;
      if (Math.hypot(x, y) > bat.offsetWidth * .45) { goc = null; mo(); }
    };
    bat.onpointerup = bat.onpointercancel = () => { goc = null; bat.style.translate = ''; };
    bat.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo(); } };
  };

  const moCu = window.reveal;
  window.reveal = (ms, kind, net, bet) => {
    moCu(ms, kind, net, bet);
    // Giam chuyen dong thi ket qua da hien ngay, khong co gi de nan
    if (!w.bcNan || still() || kind !== 'roll bat' || !$('dlg').classList.contains('g-baucua')) return;
    const bat = document.querySelector('#body .batup');
    if (!bat) return;
    clearTimeout(rvT); clearInterval(rvTick);
    nanBat(bat, () => dien.ket?.());
  };
}
