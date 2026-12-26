// Ban Xoc Dia Mini: dia son mai, bat up lac roi truot mo, quan hai mat, sau cua, Cuoc lai va Gap doi (hinh: assets/generated/nguon/xocdia_ban.py).
// Chi lo phan nhin: khong dung toi ket qua, so du hay muc tra. Nap sau mini.js, truoc g/choi.js.
{
  const ve = PLAY.xocdia, SO = { do3: 3, trang3: 1, do4: 4, trang4: 0 };
  const tong = c => Object.values(c).reduce((t, v) => t + v, 0);
  let truoc = {}; // cua dat cua van vua xoc
  let daGhi = null; // van da ghi vao lich su
  let vua = []; // ket qua va cua dat cua van dang ve

  // Nan bat: thay cho hdDien. Lop busy giau so du va cau bao, khong chuc mung, khong bay chip cho toi khi mo.
  window.xdNan = (ms, kind, net, bet, xong) => {
    const cuoi = () => bnHiemSau(xong); // trung 4 do, 4 trang: chip ve vi doi het canh rieng (g/ban.js)
    bnHiemDat('xocdia', ...vua, net, bet);
    if (!w.xdNan || still()) return hdDien(ms, kind, net, bet, cuoi);
    onLeave ||= hdDon;
    reveal(ms, kind, net, bet);
    clearTimeout(rvT); clearInterval(rvTick);
    const bat = document.querySelector('#body .xdbat');
    const mo = () => { stopReveal(); celebrate(net, bet); cuoi(); };
    if (!bat) return mo();
    nanBat(bat, mo);
  };

  PLAY.xocdia = (...a) => {
    ve(...a);
    if (a[2]?.cuoc) vua = [a[0], a[2].cuoc];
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
    // Cuoc lai, Gap doi chi xep lai cua dat; chip van chi tru khi bam Xoc
    if (a[2]?.cuoc) truoc = { ...a[2].cuoc };
    // Lich su: moi hat la so quan do cua mot van
    const m = w.live.xocdia ||= { done: true, ls: [] };
    if (a[2]?.cuoc && a[2].cuoc !== daGhi) { daGhi = a[2].cuoc; window.soVan?.('xocdia', 1); m.ls = [...(m.ls || []), a[0].reduce((t, v) => t + v, 0)].slice(-20); save(); }
    const ls = m.ls || [], dem = f => ls.filter(f).length;
    veLichSu(document.querySelector('#body .acts'), 'xdNan', ls.slice(-14).map(n => `<i class="${n % 2 ? 'le' : 'chan'}" title="${n} đỏ ${4 - n} trắng">${n}</i>`).join(''), ls.length,
      `<span>Chẵn ${dem(n => !(n % 2))}</span><span>Lẻ ${dem(n => n % 2)}</span><span>4 đỏ ${dem(n => n === 4)}</span><span>4 trắng ${dem(n => !n)}</span>`, window.soVan?.('xocdia'));
    const them = (id, chu, tat, moi) => {
      const n = document.createElement('button');
      n.className = 'go alt'; n.id = id; n.textContent = chu; n.disabled = tat;
      n.onclick = () => {
        const c = moi();
        if (tong(c) > w.chip) return PLAY.xocdia(a[0], need);
        xdBets = c; PLAY.xocdia(a[0], 'Đặt thêm hoặc bấm Xóc');
      };
      document.querySelector('#body .acts').insertBefore(n, $('shake'));
    };
    them('xdlai', 'Cược lại', !tong(truoc), () => ({ ...truoc }));
    them('xddoi', 'Gấp đôi', !tong(xdBets), () => Object.fromEntries(Object.entries(xdBets).map(([k, v]) => [k, v * 2])));
  };
}
