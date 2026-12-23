// Ban Tai Xiu: xuc xac nga, dia son mai, bat up (hinh dung o assets/generated/nguon/taixiu_ban.py).
// Chi lo phan nhin: khong dung toi ket qua, so du hay muc tra. Nap sau games.js, truoc dev/choi.js.
{
  const ve = PLAY.taixiu, mo = window.reveal;
  PLAY.taixiu = (...a) => {
    ve(...a);
    // Danh so sau mat de CSS gan hinh: mat dau la ket qua, hai mat doi nhau cong lai bang 7
    for (const c of document.querySelectorAll('#body .table .cube')) {
      const n = +c.getAttribute('aria-label'), [x, y] = [1, 2, 3].filter(v => v !== n && v !== 7 - n);
      [n, x, y, 7 - y, 7 - x, 7 - n].forEach((v, i) => { c.firstElementChild.children[i].dataset.n = v; });
    }
    const chip = document.querySelector('#body .txben small'), kq = a[2];
    if (chip && kq) chip.dataset.muc = [500, 100, 50].find(m => kq.bet >= m) || 10;
  };
  // Moi van: up bat, lac, mo roi xuc xac moi lan ra (giong nhau o moi ket qua)
  window.reveal = (ms, kind, net, bet) => {
    const ban = $('dlg').classList.contains('g-taixiu') && kind === 'roll' && document.querySelector('#body .table');
    if (!ban) return mo(ms, kind, net, bet);
    ban.insertAdjacentHTML('beforeend', '<i class="batup" aria-hidden="true"></i>');
    mo(1850, 'roll bat', net, bet);
  };
}
