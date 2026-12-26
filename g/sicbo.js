// Sicbo va Tai Xiu Hai Nhip: ban ni trong khung dung hinh (assets/generated/nguon/sicbo_ban.py), bat up, the cua.
// Chi lo phan nhin va nut Gap doi: khong dung toi ket qua, so du, he so hay muc tra. Nap sau g/so.js va g/taixiu.js, truoc g/choi.js.
{
  const ve = PLAY.sicbo, veHN = PLAY.hainhip, mo = window.reveal;
  const rong = window.matchMedia?.('(min-width:1000px) and (min-height:620px)');
  let cuoi = [], daDem = null;

  // Man rong: ca ban tren mot mat ni. Ve tung the cua so.js roi nhat cac nut (giu nguyen su kien) vao mot ban.
  const banRong = a => {
    const tab = sbTab, nut = {};
    for (const k of Object.keys(SB_TABS)) {
      sbTab = k; ve(...a);
      for (const b of document.querySelectorAll('#body [data-sb]')) nut[b.dataset.sb] = b;
    }
    sbTab = tab; ve(...a);
    const o = document.querySelector('#body .sbpanel');
    if (!o) return;
    const hang = (cls, ks) => { const d = document.createElement('div'); d.className = cls; d.append(...ks.map(k => nut[k]).filter(Boolean)); return d; };
    const so = [1, 2, 3, 4, 5, 6];
    const dau = document.createElement('div'); dau.className = 'sbh1';
    dau.append(hang('sbben', ['tai']), hang('sbdoi', ['chan', 'd1', 'd2', 'd3']), hang('sbba', ['b1', 'b2', 'b3']), hang('sbgiua', ['any']),
      hang('sbba', ['b4', 'b5', 'b6']), hang('sbdoi', ['le', 'd4', 'd5', 'd6']), hang('sbben', ['xiu']));
    const cap = Object.keys(SB).filter(k => SB[k].tab === 'cap');
    o.replaceChildren(dau, hang('sbh2', Object.keys(SB).filter(k => SB[k].tab === 'tong')), hang('sbh3', cap), hang('sbh4', so.map(n => 's' + n)));
  };

  PLAY.sicbo = (...a) => {
    cuoi = a;
    const day = !!rong?.matches;
    $('dlg').classList?.toggle('sbrong', day);
    if (day) banRong(a); else ve(...a);
    const ban = document.querySelector('#body .sbtable');
    if (!ban) return;
    const [dice, , done, cu] = a;
    // So van da lac tren may nay, hien o dau day lich su (cu la cua dat cua van vua lac, ve lai khong dem trung)
    if (done && cu && cu !== daDem) { daDem = cu; window.soVan?.('sicbo', 1); }
    const hist = document.querySelector('#body .sbhist'), so = window.soVan?.('sicbo');
    if (so && hist) hist.dataset.ma = so;
    if (!done) { ban.classList.add('up'); ban.insertAdjacentHTML('beforeend', '<i class="batup" aria-hidden="true"></i>'); }
    else {
      const s = dice[0] + dice[1] + dice[2], tong = ban.querySelector('.tong');
      if (tong) tong.dataset.cua = sbTriple(dice) ? 'Bộ ba' : s >= 11 ? 'Tài' : 'Xỉu';
      document.querySelector('#body .sbpanel')?.classList.add('xong');
    }
    for (const o of document.querySelectorAll('#body .sbdoor small')) {
      const muc = (cu || sbBets)[o.parentNode.dataset.sb];
      if (muc) o.dataset.muc = [500, 100, 50].find(m => muc >= m) || 10;
    }
    // Gap doi: chi xep lai cua truoc khi lac, chip van tru luc bam Lac. Moi cua duoc them nhieu nhat bang mot lan bam (CUOC_MAX)
    const lac = $('sbshake'), tong = sbSum(sbBets), doi = document.createElement('button');
    doi.className = 'go alt'; doi.id = 'sbdoi'; doi.textContent = 'Gấp đôi'; doi.disabled = !tong;
    doi.onclick = () => {
      if (tong * 2 > w.chip) return PLAY.sicbo(dice, need);
      if (Object.values(sbBets).some(v => v > CUOC_MAX)) return PLAY.sicbo(dice, `Mỗi lần đặt thêm tối đa ${fmt(CUOC_MAX)} chip một cửa`);
      sbBets = Object.fromEntries(Object.entries(sbBets).map(([k, v]) => [k, v * 2])); PLAY.sicbo(dice, 'Đặt thêm hoặc bấm Lắc');
    };
    lac.parentNode.insertBefore(doi, lac);
  };
  rong?.addEventListener?.('change', () => { if ($('dlg').open && $('dlg').classList.contains('g-sicbo') && !$('body').inert) PLAY.sicbo(...cuoi); });

  // Van Sicbo: up bat, lac, mo (giong Tai Xiu, giong nhau o moi ket qua)
  window.reveal = (ms, kind, net, bet) => {
    const ban = $('dlg').classList.contains('g-sicbo') && kind === 'roll long' && document.querySelector('#body .sbtable');
    if (!ban) return mo(ms, kind, net, bet);
    ban.insertAdjacentHTML('beforeend', '<i class="batup" aria-hidden="true"></i>');
    bnHiemDat('sicbo', cuoi[0], cuoi[3], net, bet); // trung bo ba: canh rieng truoc man chuc mung (g/ban.js)
    mo(1850, 'roll bat', net, bet);
  };

  // Hai Nhip: hai the cua lon ghi he so va tien da dat tung nhip, vien chua mo nam duoi bat, thanh ba buoc
  PLAY.hainhip = (...a) => {
    veHN(...a);
    const body = $('body'), ban = document.querySelector('#body .table'), tai = $('tai'), xiu = $('xiu');
    if (!ban?.insertAdjacentHTML) return;
    const g = w.live.hainhip, xong = !!g?.done, buoc = !g ? 0 : xong ? 2 : 1;
    ban.insertAdjacentHTML('beforebegin', `<ol class="hnbuoc" aria-label="Các bước của ván">${['Đặt nhịp 1', 'Đặt nhịp 2', 'Kết quả'].map((t, i) => `<li${i === buoc ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`);
    const tong = xong ? g.d[0] + g.d[1] + g.d[2] : 0;
    if (xong) ban.insertAdjacentHTML('beforeend', `<em class="tong" data-cua="${tong >= 11 ? 'Tài' : 'Xỉu'}">${tong}</em>`);
    for (const [nut, la] of [[tai, true], [xiu, false]]) {
      const [, ten, he] = String(nut.textContent).trim().match(/^(\S+) (x[\d.]+)$/) || [];
      if (!ten) continue;
      const dat = (g?.bets || []).map((b, i) => b.tai === la ? `<small>Nhịp ${i + 1}: <i>${fmt(b.n)}</i> ${'x' + b.m.toFixed(2)}</small>` : '').join('');
      nut.innerHTML = `<b>${ten}</b> <em>${he}</em><u>${la ? '11 – 18' : '3 – 10'}</u><span>${dat}</span>`;
      nut.classList.add('hncua');
      if (xong) nut.classList.add((tong >= 11) === la ? 'sang' : 'toi');
    }
    body.classList.toggle('hnvan', buoc === 1);
  };
}
