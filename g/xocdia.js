// Ban Xoc Dia Mini: dia son mai, bat up lac roi truot mo, quan hai mat, sau cua (hinh: assets/generated/nguon/xocdia_ban.py).
// Chi lo phan nhin: khong dung toi ket qua, so du hay muc tra. Nap sau mini.js, truoc dev/choi.js.
{
  const ve = PLAY.xocdia, SO = { do3: 3, trang3: 1, do4: 4, trang4: 0 };
  PLAY.xocdia = (...a) => {
    ve(...a);
    const body = $('body'), ban = document.querySelector('#body .table'), dia = ban?.querySelector('.plate');
    if (!dia) return;
    // Co ket qua thi bat da mo; dang dat cuoc thi bat up
    const mo = !!a[2];
    ban.classList.toggle('xdmo', mo);
    document.querySelector('#body .bc').classList.toggle('xdxong', mo);
    // Vi tri quan chi de nhin: bon goc quanh tam, xoay ngau nhien, khong chong nhau
    const goc = Math.random() * 360;
    dia.querySelectorAll('i').forEach((q, i) => {
      const g = (goc + i * 90 + Math.random() * 12 - 6) * Math.PI / 180, r = 17.8 + Math.random() * 3;
      q.style.left = `${39 + r * Math.cos(g)}%`;
      q.style.top = `${39 + r * Math.sin(g)}%`;
      q.style.rotate = `${Math.round(Math.random() * 40 - 20)}deg`;
    });
    dia.insertAdjacentHTML('beforeend', '<span class="xdbat" aria-hidden="true"></span>');
    for (const b of document.querySelectorAll('#body .bc button')) {
      const k = b.dataset.xd, [, ten, he] = String(b.firstChild?.textContent).trim().match(/^(.*) (x[\d.,]+)$/) || [];
      if (ten) b.firstChild.replaceWith(Object.assign(document.createElement('b'), { textContent: ten }), Object.assign(document.createElement('em'), { textContent: he }));
      if (k in SO) b.insertAdjacentHTML('afterbegin', `<span class="xdq" aria-hidden="true">${[0, 1, 2, 3].map(i => `<u${i < SO[k] ? ' class="r"' : ''}></u>`).join('')}</span>`);
      const o = b.querySelector('small'), muc = (a[2]?.cuoc || xdBets)[k];
      if (muc) o.dataset.muc = [500, 100, 50].find(m => muc >= m) || 10;
    }
    body.insertAdjacentHTML('beforeend', '<i class="xdkhung" aria-hidden="true"></i>');
  };
}
