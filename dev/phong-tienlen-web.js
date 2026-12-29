// Chi ban DEV: man Tien Len nhieu nguoi (dev/phong.js). Dung lai la bai, nen ni, hoat canh cua g/tienlen.js. Trang chi co bai cua minh.
(() => {
  if (!window.phongChung || typeof PLAY !== 'object' || !PLAY.tienlen) return;
  const goc = PLAY.tienlen;
  let rieng = false, chon = new Set(), goiY = 0, loiBam = '';
  const MUC = () => (window.mucSanh?.('tienlen') ?? SANH.tienlen).flatMap(s => s.muc);
  const thuong = muc => tlPrize(muc, typeof TILE === 'object' ? TILE.nay.tienlen : undefined);
  const chuDau = t => esc([...t][0]?.toUpperCase() ?? '?');
  const mat = x => {
    const b = TL_BOTS.findIndex(a => a?.[0] === x.ten);
    return b > 0 ? tlBadge(b) : `<span class="pb-chu" aria-hidden="true">${chuDau(x.ten)}</span>`;
  };
  const LUAT = () => `<details class="tl-rules"><summary>Luật chơi</summary><ul>${TL_THUONG.luatChung}
      <li>Người thật cùng mức ngồi chung bàn. Ghế trống có đối thủ tự động ngồi, nhường chỗ khi có người vào.</li>
      <li>Rời bàn, mất mạng hay hết giờ thì lượt được đánh tự động, chip của ván vẫn tính như thường.</li>
      ${TL_THUONG.luat.replace('5% phế', `${phePt('tienlen')}% phế`)}</ul></details>`;

  function ghe(d, k) {
    const r = (k - d.toi + 4) % 4, x = d.ghe[k], g = d.g, choi = d.pha === 'choi';
    if (!r) return '';
    const n = g ? g.left[k] : 13, ten = esc(x.ten);
    const em = g?.done && g.win === k ? 'Nhất!' : x.roi ? 'Đánh tự động' : choi && g.passed[k] ? 'Bỏ lượt' : choi && g.turn === k ? 'Đang đi…' : x.san ? 'Sẵn sàng' : x.vao ? `${esc(x.vao)} vào ván sau` : choi && n === 1 ? 'Báo 1' : '';
    return `<div class="tl-seat tl-s${r}${choi && g.turn === k ? ' tl-on' : ''}${choi && g.passed[k] ? ' tl-out' : ''}${g?.done && g.win === k ? ' tl-won' : ''}">
      <span class="tl-face">${mat(x)}${g ? `<i aria-label="Còn ${n} lá">${n}</i>` : ''}</span><span class="tl-info"><b data-goc>${ten}</b><em>${em}</em></span>
      ${g ? `<span class="tl-fan" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--i:${i - (n - 1) / 2}"></i>`).join('')}</span>` : ''}</div>`;
  }
  function bangKet(d) {
    const g = d.g, dong = k => {
      const nhat = k === g.win, la = !nhat || g.white ? g.hands[k] : g.table || [], lai = d.ket?.find(x => x.ghe === k)?.lai;
      return `<li${nhat ? ' class="tl-nhat"' : ''}><b data-goc>${k === d.toi && d.choi ? 'Bạn' : esc(d.ghe[k].ten)}</b><span class="tl-con" style="--n:${Math.max(1, la.length - 1)}">${la.map(c => `<span>${tlCard(c)}</span>`).join('')}</span><em>${lai === undefined ? '' : (lai > 0 ? '+' : lai < 0 ? '-' : '') + gonMuc(Math.abs(lai))}</em></li>`;
    };
    return `<div class="tl-ket">${g.white ? `<h3>${g.white}</h3>` : ''}<ol>${[g.win, ...[0, 1, 2, 3].filter(k => k !== g.win)].map(dong).join('')}</ol></div>`;
  }
  const tenGhe = (d, k) => k === d.toi && d.choi ? 'Bạn' : d.ghe[k].ten;

  function ve(d, cu, loi) {
    if (!$('dlg').classList.contains('g-tienlen') || rieng) return; // play() goi PLAY truoc khi mo hop thoai
    $('dlg').classList.add('pb');
    // Chua co cau tra loi cua may chu: ve san ngay bang so dang co
    if (!d || d.ngoai) return veSanh(d ?? { chip: w.chip }, loi);
    const g = d.g, choi = d.pha === 'choi', trongVan = choi && d.choi, tay = d.choi && g?.hand ? g.hand : null;
    const moiVan = d.van && cu?.van !== d.van, buocMoi = !moiVan && cu?.van === d.van && d.buoc > (cu.buoc ?? 0) ? d.nk.at(-1) : null;
    const doTay = buocMoi ? new Map([...document.querySelectorAll('[data-tl]')].map(b => [+b.dataset.tl, hdO(b)])) : null;
    chon = new Set(trongVan ? [...chon].filter(c => tay.includes(c)) : []);
    if (moiVan || buocMoi) goiY = 0;
    const toiLuot = trongVan && !g.done && g.turn === d.toi;
    const giua = !g ? `${tlPile([48, 49, 50, 51], 'tl-khoe')}<p class="tl-logo">TIẾN LÊN<small>Miền Nam</small></p>`
      : g.white ? tlPile(tlSort([...g.hands[g.win]]), 'tl-now')
        : g.table ? tlPile(g.prev, 'tl-old') + tlPile(g.table, 'tl-now') + `<p class="tl-tag" data-goc>${esc(tenGhe(d, g.by))}: ${tlLabel(g.table)}</p>`
          : `<p class="tl-tag">${choi ? 'Vòng mới' : ''}</p>`;
    const nhac = loiBam || loi || d.thongBao || (choi
      ? !d.choi ? 'Bạn vào ván sau, đang xem bàn này.' : toiLuot ? g.must ? 'Bạn giữ 3♠, hãy đánh trước' : `${d.say ? d.say + '. ' : ''}${g.table ? 'Tới bạn chặn' : 'Bạn được đánh tự do'}` : d.say || `Tới lượt ${d.ghe[g.turn].ten}`
      : d.pha === 'ket' ? `${g.white ? `${g.white}! ` : ''}${tenGhe(d, g.win)} về nhất.${d.choi ? ` ${outcome(d.ket.find(x => x.ghe === d.toi).lai)}` : ''}` : d.san ? 'Đợi chia bài' : 'Bấm Ván mới để chơi tiếp');
    const duoi = trongVan
      ? `<div class="tl-hand${toiLuot ? ' tl-turn' : ''}">${tlOrder(tay).map(([c, gap], i) => `<button data-tl="${c}" class="${gap ? 'tl-gap' : ''}" style="--i:${i}" aria-pressed="${chon.has(c)}" aria-label="${tlName(c)}">${tlCard(c)}</button>`).join('')}</div>
         <div class="tl-acts"><button class="go" id="pb-danh">Đánh</button><button class="go alt" id="pb-bo">Bỏ lượt</button><button class="go alt" id="pb-xep" aria-pressed="${tlSorted}">${tlSorted ? 'Xếp số' : 'Xếp bộ'}</button><button class="go alt" id="pb-goiy">Gợi ý</button></div>`
      : choi ? '' : `<button class="go" id="pb-san" data-chu="${d.san ? 'Đã sẵn sàng' : 'Ván mới'}"${d.san ? ' disabled' : ''}>${d.san ? 'Đã sẵn sàng' : 'Ván mới'}</button>`;
    $('body').innerHTML = `<h2>Tiến Lên</h2>${balance(d.chip)}      <div class="tl-felt"><span class="tl-den" aria-hidden="true"></span><span class="tl-in" aria-hidden="true">TIẾN LÊN<small>♠ ♣ ♦ ♥</small></span>${[0, 1, 2, 3].map(k => ghe(d, k)).join('')}<div class="tl-mid">${giua}</div>
      <span class="tl-pot" title="Về nhất nhận">Bàn ${gonMuc(d.muc)} · ${fmt(thuong(d.muc))}</span><button class="pb-roi" id="pb-roi" type="button">Rời bàn</button>${window.anhToi?.() ?? ''}<span class="tl-me">${choi && d.choi && g.passed[d.toi] ? 'Bạn đã bỏ lượt' : ''}</span>${d.pha === 'ket' ? bangKet(d) : ''}</div>
      <p class="msg${toiLuot ? ' tl-luot' : ''}" id="tl-msg" aria-live="polite" data-goc>${esc(nhac)}</p>${duoi}${LUAT()}`;
    loiBam = '';
    window.kmGhi?.('tienlen');
    gan(d, toiLuot);
    hoatCanh(d, moiVan, buocMoi, doTay);
  }
  function gan(d, toiLuot) {
    const g = d.g;
    $('pb-roi').onclick = () => { if (d.pha !== 'choi' || !d.choi || confirm('Rời bàn? Ván này được đánh tự động, chip đặt vẫn tính.')) window.phongChung.gui('roi'); };
    if ($('pb-san')) $('pb-san').onclick = () => window.phongChung.gui('san');
    if (!$('pb-danh')) return;
    const nuoc = (la) => window.phongChung.gui('danh', { van: d.van, buoc: d.buoc, lenh: { la } });
    const nut = () => {
      const cards = [...chon], x = cards.length ? tlType(cards) : null;
      const vi = !cards.length ? '' : !x ? 'Các lá này không thành bộ' : g.must && !chon.has(0) ? 'Nước đầu phải có 3♠' : g.table && !tlBeats(x, tlType(g.table)) ? `Không chặn được ${tlLabel(g.table)}` : '';
      $('pb-danh').disabled = !toiLuot || !cards.length || !!vi; $('pb-bo').disabled = !toiLuot || !g.table; $('pb-goiy').disabled = !toiLuot;
      if (toiLuot && cards.length) $('tl-msg').textContent = vi || `Đánh ${tlLabel(cards)}`;
    };
    document.querySelectorAll('[data-tl]').forEach(b => { b.onclick = () => { const c = +b.dataset.tl; chon.has(c) ? chon.delete(c) : chon.add(c); b.setAttribute('aria-pressed', chon.has(c)); window.sfx?.('pick'); nut(); }; });
    $('pb-danh').onclick = () => { const la = [...chon]; chon.clear(); nuoc(la); };
    $('pb-bo').onclick = () => { chon.clear(); nuoc(null); };
    $('pb-xep').onclick = () => { tlSorted = !tlSorted; window.phongChung.ve(); };
    $('pb-goiy').onclick = () => {
      const view = { hand: g.hand, table: g.table, must: g.must, left: g.left, me: d.toi }, best = tlBot(view), key = m => tlSort(m).join();
      const rest = tlLegal(g.hand, g.table, g.must).sort((a, b) => tlType(a).top - tlType(b).top), ds = best ? [best, ...rest.filter(m => key(m) !== key(best))] : rest;
      if (!ds.length) { chon.clear(); loiBam = 'Không chặn được, hãy bỏ lượt'; } else { chon = new Set(ds[goiY++ % ds.length]); if (!best) loiBam = 'Chặn được, nhưng nên giữ bài'; }
      window.phongChung.ve();
    };
    nut();
  }
  function hoatCanh(d, moiVan, buoc, doTay) {
    if (moiVan && d.pha === 'choi' && d.buoc === 0) { window.sfx?.('deal', .5); tlChia({ bet: d.muc }); return; }
    if (!buoc || hdTat()) { if (buoc) window.sfx?.(buoc.lenh.la ? 'place' : 'pass'); return; }
    const r = (buoc.ghe - d.toi + 4) % 4;
    document.querySelectorAll('[data-tl]').forEach(b => hdTruot(b, doTay.get(+b.dataset.tl)));
    if (buoc.lenh.la) {
      const la = [...document.querySelectorAll('.tl-now span')];
      la.forEach((e, i) => hdDen(e, r ? tlGhe(r) : doTay.get(tlSort(buoc.lenh.la)[i]), { ms: 210, cho: i * 18, xoay: r ? 200 : -25, cong: r ? 26 : 44 }));
      const chat = /^CHẶT/.test(buoc.say);
      window.sfx?.(chat ? 'chop' : 'place', r);
      if (chat) tlShout(buoc.say.split('!')[0] + '!');
    } else { window.sfx?.('pass', r); const o = r ? tlGhe(r) : null; if (o) hdChu('Bỏ lượt', o); }
    if (d.g.done) window.sfx?.('tlend');
  }
  function veSanh(d, loi) {
    const ds = d.muc ?? MUC();
    if (!ds.includes(stake)) stake = ds.filter(m => m <= stake).at(-1) ?? ds[0];
    $('body').innerHTML = `<h2>Tiến Lên</h2>${balance(d.chip)}<div class="tl-felt"><span class="tl-den" aria-hidden="true"></span><div class="tl-mid">${tlPile([48, 49, 50, 51], 'tl-khoe')}<p class="tl-logo">TIẾN LÊN<small>Bàn chung nhiều người</small></p></div></div>
      <p class="msg" id="tl-msg" aria-live="polite" data-goc>${esc(loiBam || loi || d.tin || 'Chọn mức rồi vào bàn')}</p>
      <div class="chips">${ds.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${gonMuc(s)}</button>`).join('')}</div>
      <button class="go" id="pb-vao">Vào bàn</button><p class="rule">Mỗi ván bốn nhà cùng góp ${fmt(stake)}, về nhất nhận ${fmt(thuong(stake))} chip.</p>
      <button class="pb-roi" id="pb-rieng" type="button">Chơi bàn riêng</button>${LUAT()}`;
    loiBam = '';
    window.kmGhi?.('tienlen');
    onStake(() => window.phongChung.ve());
    $('pb-vao').onclick = () => window.phongChung.gui('vao', { muc: stake });
    $('pb-rieng').onclick = () => { rieng = true; window.phongChung.dong(); $('dlg').classList.remove('pb'); goc(); };
  }
  // Dong ho: toi luot thi hien tren ni (cho cua .tl-me), giua hai van thi hien tren nut
  const gio = giay => {
    const nut = $('pb-san'), me = document.querySelector('#body .tl-me');
    if (nut) { const t = `${nut.dataset.chu}${giay > 0 ? ` · ${giay}s` : ''}`; if (nut.textContent !== t) nut.textContent = t; }
    else if (me && document.querySelector('#body .tl-turn')) { const t = giay > 0 ? `Còn ${giay}s` : ''; if (me.textContent !== t) me.textContent = t; }
  };
  $('dlg').addEventListener('close', () => { rieng = false; chon.clear(); $('dlg').classList.remove('pb'); });
  PLAY.tienlen = msg => {
    const g = w.live.tienlen;
    // Van choi rieng con do thi choi not, khong bo chip
    if (rieng || !window.phongChung.coPhong() || (g && !g.done)) return goc(msg);
    window.phongChung.mo('tienlen', ve, gio);
  };
})();
