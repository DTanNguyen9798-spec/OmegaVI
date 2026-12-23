// Ban Bau Cua: xuc xac nga kham phap lam, dia va bat son mai, ti le ghi trong o, nhan x1 x2 x3, Cuoc lai va Gap doi
// (hinh: assets/generated/nguon/baucua_xx.py, baucua_xuat.py). Khong dung toi ket qua, so du hay muc tra: hai nut moi chi
// xep lai cua dat truoc khi lac, chip van chi tru khi bam Lac. Nap sau games.js, truoc dev/choi.js.
{
  const ve = PLAY.baucua, HINH = 'assets/generated/baucua/lop/', tongCuoc = b => Object.values(b).reduce((a, x) => a + x, 0);
  let truoc = {}; // cua dat cua van vua lac
  PLAY.baucua = (res = ['bau', 'cua', 'ca'], msg, out = [], cu = {}) => {
    ve(res, msg, out, cu);
    const acts = document.querySelector('#body .acts');
    if (!acts) return;
    if (tongCuoc(cu)) truoc = { ...cu };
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
}
