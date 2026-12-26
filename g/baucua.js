// Ban Bau Cua: xuc xac nga kham phap lam, dia va bat son mai, ti le ghi trong o, nhan x1 x2 x3, Cuoc lai va Gap doi
// (hinh: assets/generated/nguon/baucua_xx.py, baucua_xuat.py). Khong dung toi ket qua, so du hay muc tra: hai nut moi chi
// xep lai cua dat truoc khi lac, chip van chi tru luc lac. Ban DEV: nha cai tu lac theo dong ho, LIVE giu nut Lac. Nap sau games.js, truoc g/choi.js.
{
  const ve = PLAY.baucua, HINH = 'assets/generated/baucua/lop/', tongCuoc = b => Object.values(b).reduce((a, x) => a + x, 0);
  let truoc = {}; // cua dat cua van vua lac
  const LS = 20; // so van giu lai de ve dai lich su va dem
  let daGhi = null; // cuoc cua van da ghi, de ve lai ban khong ghi trung

  // ----- Nha cai tu lac (chi ban DEV, chu du an chot 26/12): dem nguoc GIAY giay, het gio ma da dat thi lac, chua dat thi dem lai -----
  const GIAY = 10, THEM = 'Đặt thêm hoặc bấm Lắc';
  let hen = 0, het = 0, luc = 0, daGhiSo = '', mat; // hen: dong ho dang chay; het: moc lac; luc: nhip truoc; mat: mat xuc xac dang ve
  const trongTro = () => $('dlg').open && $('dlg').classList.contains('g-baucua');
  const dangLac = () => $('body').inert || $('body').classList.contains('busy') || !!window.choiDangGui?.();
  const cat = () => { if (tongCuoc(bets)) truoc = { ...bets }; bets = {}; }; // cat cua dat: Cuoc lai van lay lai duoc
  // Lac ngay (dong ho goi; test va cong cu thu goi thang). Cua dat duoc cat ngay sau khi gui: lenh hong, mang cham hay mo lai tro thi
  // dong ho khong tu dat lai lan nua, nguoi choi phai tu dat
  window.bcLac = () => {
    if (!laDev() || !tongCuoc(bets) || dangLac() || !$('shake')) return false;
    if (tongCuoc(bets) > w.chip) { cat(); PLAY.baucua(mat, need); return false; }
    const cua = bets;
    $('shake').onclick();
    if (bets === cua) cat();
    return true;
  };
  const dung = () => { clearInterval(hen); hen = 0; cat(); }; // roi tro: khong lac, khong tru; mo lai cung khong tu dat cua cu
  const veGio = () => {
    const o = document.querySelector('#body .bcdh'), lac = dangLac(), con = Math.min(GIAY, Math.max(1, Math.ceil((het - performance.now()) / 1000)));
    const chu = $('body').classList.contains('nan') ? 'Kéo bát để mở' : lac ? 'Đang lắc' : `Lắc sau ${con} giây`;
    if (!o || (o.dataset.co && chu === daGhiSo)) return;
    o.dataset.co = 1; daGhiSo = chu; o.firstChild.textContent = chu; o.classList.toggle('gap', !lac && con <= 3);
  };
  const nhip = () => {
    if (!trongTro()) return dung();
    const t = performance.now(), qua = t - luc; luc = t;
    // Dang lac, dang nan, cho may chu, the bi an hay may vua ngu day: dem lai tu dau. Dang mo hop khac (tu dat so chip) hay canh Xem thu che kin man (g/xemthu.js): dung yen, khong lac luc nguoi choi khong thay ban
    if (dangLac() || document.hidden || qua > 3000) het = t + GIAY * 1000;
    else if (document.querySelector('dialog[open]:not(#dlg),#dlg>.xt')) het += qua;
    if (t >= het) { het = t + GIAY * 1000; bcLac(); }
    veGio();
  };
  const batGio = () => {
    const nut = $('shake'), o = document.createElement('span'), t = tongCuoc(bets);
    nut.hidden = true; o.className = 'bcdh'; o.setAttribute('role', 'timer'); o.innerHTML = `<b></b><small>${t ? `Đặt ${fmt(t)}` : ''}</small>`;
    nut.before(o);
    if (!hen) { luc = performance.now(); het = luc + GIAY * 1000; hen = setInterval(nhip, 200); }
    onLeave = dung; veGio();
  };

  PLAY.baucua = (res = ['bau', 'cua', 'ca'], msg, out = [], cu = {}) => {
    mat = res;
    if (laDev() && msg === THEM) msg = 'Đặt thêm, hết giờ nhà cái tự lắc';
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
    them('bclai', 'Cược lại', !tongCuoc(truoc), () => dat({ ...truoc }, THEM));
    them('bcdoi', 'Gấp đôi', !tongCuoc(bets), () => dat(Object.fromEntries(Object.entries(bets).map(([k, v]) => [k, v * 2])), THEM));
    if (laDev()) batGio();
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
    if (hen) nhip();
    // Giam chuyen dong thi ket qua da hien ngay, khong co gi de nan
    if (!w.bcNan || still() || kind !== 'roll bat' || !$('dlg').classList.contains('g-baucua')) return;
    const bat = document.querySelector('#body .batup');
    if (!bat) return;
    clearTimeout(rvT); clearInterval(rvTick);
    nanBat(bat, () => dien.ket?.());
    if (hen) nhip();
  };
}
