// Mini Poker: khay 5 la (hinh: assets/generated/nguon/poker_ban.py), bo bai moi (bnLa, g/ban.js), 5 cot cuon roi dung, bang he so co dong sang.
// Chi lo phan nhin: khong dung toi ket qua, so du hay muc tra. Nap sau mini.js va g/ban.js.
{
  const ve = PLAY.poker;
  // So tay bai tren 2.598.960 cua tung dong trong PK (to hop chuan bo 52 la)
  const SO_TAY = [4, 36, 624, 3744, 5108, 10200, 54912, 123552, 337920];
  const CAP = [4, 4, 3, 3, 2, 2, 2, 1, 1]; // muc an mung cua tung dong
  const mat = c => c ? bnLa(c) : '<i class="pk-lung"></i>';
  let tay = null, trung = -1;
  PLAY.poker = (h = null, msg, hit = -1) => {
    ve(h, msg, hit);
    tay = h; trung = hit;
    const ban = document.querySelector('#body .table.hand');
    if (!ban) return;
    ban.classList.add('pk');
    if (hit >= 0) ban.classList.add('pktrung', `pkm${CAP[hit]}`);
    document.querySelectorAll('#body .pk-la').forEach((e, i) => { e.style.setProperty('--i', i); e.innerHTML = `<span class="pk-mat">${mat(h?.[i])}</span>`; });
    if (hit >= 0) ban.insertAdjacentHTML('beforeend', `<b class="pk-ten"><span>${PK[hit][0]}</span><em>x${PK[hit][1]}</em></b>`);
    document.querySelectorAll('#body .pays span').forEach((e, i) => e.insertAdjacentHTML('afterbegin', `<small title="Xác suất">1/${Math.round(2598960 / SO_TAY[i]).toLocaleString('vi-VN')}</small>`));
  };
  // La trang tri luot qua khi cuon, khong lien quan ket qua
  const laNgau = () => [2 + Math.random() * 13 | 0, Math.random() * 4 | 0];
  window.pkCuon = cu => {
    if (hdTat()) return;
    const la = document.querySelectorAll('#body .pk-la');
    hdChip(hdChon(), '.table.hand', { n: 3, ms: 280, nay: false }); const nhip = pkNhanh ? .4 : 1;
    window.sfx?.('deal', .6);
    // Nhip dung co dinh cho moi van: trai sang phai, cach 150 ms, khong keo dai cot cuoi
    la.forEach((e, i) => {
      const n = 7 + i * 2, khung = document.createElement('span'), ms = (760 + i * 150) * nhip;
      khung.className = 'pk-cuon';
      khung.innerHTML = `<span>${[laNgau(), null, ...Array.from({ length: n }, laNgau), 0].map((c, j) => j === 1 ? `<u>${mat(tay?.[i])}</u>` : `<u class="nhoe">${mat(c === 0 ? cu?.[i] : c)}</u>`).join('')}</span>`;
      e.classList.add('quay'); e.append(khung);
      const dai = n + 3, a = hdDien2(khung.firstChild, [
        { translate: `0 ${-(n + 1) / dai * 100}%`, easing: 'cubic-bezier(.3,.05,.6,.95)' },
        { offset: .86, translate: `0 ${4 / dai}%`, easing: 'ease-out' },
        { translate: '0 0' }], { duration: ms });
      const xong = () => { khung.remove(); e.classList.remove('quay'); };
      a.addEventListener('finish', xong); a.addEventListener('cancel', xong);
      hdSau(ms * .86, () => window.sfx?.('card', .7));
    });
  };
  // Muc 4 (thung pha sanh, sanh rong): 5 la xoe quat giua man, mua chip. Cham de bo qua
  window.pkMung = (k, tay) => {
    if (hdTat() || !(CAP[k] === 4) || !tay) return;
    const r = Math.min(innerWidth, 520, innerHeight * 1.1), e = hdThem('pk-quat', tay.map((c, i) => `<span style="--i:${i - 2}">${bnLa(c)}</span>`).join('') + `<b>${PK[k][0]}</b>`, { x: (innerWidth - r) / 2, y: innerHeight * .5 - r * .3, width: r, height: r * .6 });
    hdMan().mua(70);
    hdDien2(e, [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 3600, fill: 'both' }).addEventListener('finish', () => e.remove());
    e.querySelectorAll('span').forEach((s, i) => hdDien2(s, [{ rotate: '0deg', scale: .5 }, { rotate: `${(i - 2) * 13}deg`, scale: 1 }], { duration: 520, delay: 120, easing: 'cubic-bezier(.2,1.4,.4,1)' }));
    setTimeout(() => $('dlg').addEventListener('click', () => e.remove(), { once: true }));
  };
}
