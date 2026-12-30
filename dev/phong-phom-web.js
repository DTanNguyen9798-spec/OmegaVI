// Chi ban DEV: man Phom nhieu nguoi (dev/phong.js, dev/phong-phom.js). Dung lai ban ni, la bai, xep phom va hoat canh cua g/phom.js: van duoc xoay cho ghe minh la 0.
// Trang chi co bai cua minh; bai nha khac chi la so la.
(() => {
  if (!window.phongChung || typeof PLAY !== 'object' || !PLAY.phom) return;
  const { ten: tenGoc, nuoc: nuocVua, soNguoi, gopNguoi, luatHai, hoan, HOAN } = window.phongChung;
  const goc = PLAY.phom, BON = [0, 1, 2, 3];
  let rieng = false, chon = null, loiBam = '';
  const mucDs = () => (window.mucSanh?.('phom') ?? SANH.phom).flatMap(s => s.muc);
  const thuong = (muc, n = 1) => n > 1 ? gopNguoi('phom', muc, n) : pmPrize(muc, typeof TILE === 'object' ? TILE.nay.phom : undefined);
  const mat = (ten, k) => `<span class="pm-ava">${k ? `<svg viewBox="0 0 100 100" aria-hidden="true">${pmChan(k)}</svg>` : `<span class="pb-chu" aria-hidden="true">${esc([...ten][0]?.toUpperCase() ?? '?')}</span>`}</span>`;
  // Ghe tu dong dung chan dung hop voi ten (dev/biet-danh.js), nguoi that la chu cai dau
  const chanMay = d => window.BIETDANH.chanDung(d.ghe.map((x, i) => x.may && i !== d.toi ? x.ten : null), [['lan', 'nu'], ['nghia', 'nam'], ['thanh', 'nam']]);
  const LUAT = () => PM_RULE.replace('5% phế', `${phePt('phom')}% phế`).replace('</details>', `
    <p class="rule">Người thật cùng mức ngồi chung bàn. Ghế trống có đối thủ tự động ngồi, nhường chỗ khi có người vào. Ván đầu của bàn thì rút ngẫu nhiên người đi đầu, các ván sau người nhất đi đầu.</p>
    <p class="rule">Rời bàn, mất mạng hay hết giờ thì lượt được đánh tự động, chip của ván vẫn tính như thường.</p>
    ${luatHai('phom', 'Người thật về nhất nhận phần góp của người thật, trừ %PHE%.').map(x => `<p class="rule">${x}</p>`).join('')}
    <p class="rule">Ván có từ hai người thật trở lên không tính vào điều kiện cược của khuyến mãi và nhiệm vụ.</p></details>`);

  // Van nhin tu ghe minh (minh la 0), dang ma cac ham o g/phom.js doc
  function xoay(d) {
    const g = d.g, doi = q => (q - d.toi + 4) % 4, theo = a => BON.map(i => a[(d.toi + i) % 4]);
    return { ...g, bet: d.muc, stock: Array(g.noc).fill(null), hands: g.hands ? theo(g.hands) : theo(g.left).map((n, i) => i || !g.hand ? Array(n).fill(null) : g.hand),
      eaten: theo(g.eaten), discards: theo(g.discards), melds: theo(g.melds), turns: theo(g.turns), sent: g.sent.map(s => ({ ...s, by: doi(s.by) })), order: g.order.map(doi),
      turn: doi(g.turn), last: g.last && { ...g.last, p: doi(g.last.p) }, ...(g.done && { winner: doi(g.winner) }), ...(g.u !== undefined && { u: doi(g.u) }) };
  }
  const oGhe = (d, r) => d.ghe[(d.toi + r) % 4], laToi = (d, r) => !r && d.choi;
  // HTML: minh thi la chu 'Bạn' (duoc dich), nguoi khac thi ten giu nguyen
  const ten = (d, r) => laToi(d, r) ? '<span>Bạn</span>' : tenGoc(oGhe(d, r).ten);

  function ghe(d, g, r) {
    const x = oGhe(d, r), on = g && !g.done && g.turn === r;
    const phu = g?.done ? pmScoreText(g, pmRank(g).find(y => y.p === r)) : g ? `${g.hands[r].length} lá${g.turns[r] === 4 ? ' · đã hạ' : ''}` : x.san ? 'Sẵn sàng' : '';
    const them = x.vao ? `${tenGoc(x.vao)} <span>vào ván sau</span>` : x.roi && !g?.done ? 'Đánh tự động' : '';
    return `<div class="pm-seat ${on ? 'on' : ''} ${g?.done && g.winner === r ? 'win1' : ''}" data-ghe="${r}">${mat(x.ten, chanMay(d)[(d.toi + r) % 4])}<b data-goc>${esc(x.ten)}</b>
      ${phu ? `<small${g && !g.done ? ' class="con"' : ''}>${phu}</small>` : ''}${them ? `<small class="pb-them">${them}</small>` : ''}
      ${g?.done && g.hands[r].length ? `<div class="pm-left">${[...g.hands[r]].sort(pmBySuit).map(c => pmMini(c)).join('')}</div>` : ''}${g ? pmMeldHtml(g, r) + pmPile(g, r) : ''}</div>`;
  }
  // Tra ve HTML: chi ten nguoi nam trong data-goc
  function nhac(d, g, loi) {
    if (loiBam || loi || d.thongBao) return esc(loiBam || loi || d.thongBao);
    const say = nuocVua(d);
    if (d.pha === 'ket') {
      const r = g.u ?? g.winner, u = g.u !== undefined;
      return `${laToi(d, r) ? u ? 'Bạn ù!' : 'Bạn về nhất.' : `${ten(d, r)} <span>${u ? 'ù!' : 'về nhất.'}</span>`}${hoan(d) ? ` ${HOAN}.` : d.choi ? ` ${outcome(d.ket.find(x => x.ghe === d.toi).lai)}` : ''}`;
    }
    if (d.pha !== 'choi') return d.san ? 'Đợi chia bài' : 'Bấm Ván mới để chơi tiếp';
    if (!d.choi) return 'Bạn vào ván sau, đang xem bàn này.';
    if (g.done) return say;
    if (g.turn) return say || `Tới lượt: ${ten(d, g.turn)}`;
    if (g.phase === 'take') return `${say ? say + '. ' : ''}Đến lượt bạn: ${pmEatable(g) ? 'ăn được đấy!' : 'bốc nọc'}`;
    return g.turns[0] === 3 ? 'Lượt cuối: đánh 1 lá, phỏm tự hạ và gửi' : 'Chọn 1 lá rồi bấm Đánh';
  }

  function ve(d, cu, loi) {
    if (!$('dlg').classList.contains('g-phom') || rieng) return;
    $('dlg').classList.add('pb');
    if (!d || d.ngoai) return veSanh(d ?? { chip: w.chip }, loi);
    const g = d.g && xoay(d), choi = d.pha === 'choi', trongVan = choi && d.choi && !g.done, toiLuot = trongVan && g.turn === 0, can = toiLuot && g.phase === 'discard';
    const moiVan = d.van && cu?.van !== d.van, buoc = !moiVan && d.van && d.buoc > (cu.buoc ?? 0) ? d.nk.at(-1) : null, truoc = pmDo();
    const view = trongVan ? pmHandView(g) : null, duoc = can ? new Set(pmDiscards(g.hands[0], g.eaten[0]).map(i => pmKey(g.hands[0][i]))) : null, an = new Set(trongVan ? g.eaten[0].map(pmKey) : []), anDuoc = toiLuot && pmEatable(g);
    if (!view?.order.some(c => pmKey(c) === chon)) chon = null;
    const tay = view?.order.map(c => {
      const k = pmKey(c), m = view.group.get(k);
      return `<button class="pm-card ${m === undefined ? '' : `meld m${m}`} ${chon === k ? 'sel' : ''} ${an.has(k) ? 'ate' : ''} ${can && !duoc.has(k) ? 'lock' : ''}" data-pm="${k}" aria-pressed="${chon === k}" aria-label="${pmName(c)}">${pmLa(c)}</button>`;
    }).join('');
    const giua = !g ? `<p class="pm-hello">Bàn chung mức ${gonMuc(d.muc)}<br>Về nhất nhận ${fmt(thuong(d.muc, soNguoi(d)))}</p>`
      : g.done ? `<ol class="pm-res">${pmRank(g).map(r => `<li class="${r.p === g.winner ? 'first' : ''}">${ten(d, r.p)}<b>${pmScoreText(g, r)}</b></li>`).join('')}</ol>`
        : `<div class="pm-mid"><button class="pb-roi" type="button">Rời bàn</button><span class="pm-stock" style="--d:${(g.stock.length / 10).toFixed(2)}px">${pmLa(null)}<small>Nọc ${g.stock.length}</small></span>
      <span class="pm-last ${anDuoc ? 'hot' : ''}">${g.last ? pmLa(g.last.c) : '<i></i>'}<small>${!g.last ? 'Chưa có lá' : laToi(d, g.last.p) ? 'Bạn đánh' : `${ten(d, g.last.p)} <span>vừa đánh</span>`}</small></span></div>`;
    const minh = !g ? '' : `<div class="pm-me ${toiLuot ? 'on' : ''}">${d.choi ? '' : `<small class="pb-them" data-goc>${esc(oGhe(d, 0).ten)}</small>`}${pmPile(g, 0)}${pmMeldHtml(g, 0)}${g.done && g.hands[0].length ? `<div class="pm-left">${[...g.hands[0]].sort(pmBySuit).map(c => pmMini(c)).join('')}</div>` : ''}</div>`;
    const duoi = trongVan ? `<div class="pm-hand">${tay}</div><p class="pm-info">${window.anhToi?.() ?? ''}Điểm lẻ: <b>${view.pts}</b> · Đặt ${gonMuc(d.muc)} · Lượt ${Math.min(4, g.turns[0] + 1)}/4<span id="pb-gio"></span></p>
      <div class="acts pm-acts"><button class="go" id="pb-boc" ${toiLuot && g.phase === 'take' ? '' : 'disabled'}>Bốc</button><button class="go alt" id="pb-an" ${anDuoc ? '' : 'disabled'}>Ăn</button><button class="go" id="pb-danh" ${can && duoc.has(chon) ? '' : 'disabled'}>Đánh</button><button class="go alt" id="pb-xep">Xếp bài</button></div>`
      : choi ? '' : `<div class="acts pb-hang"><button class="go" id="pb-san" data-chu="${d.san ? 'Đã sẵn sàng' : 'Ván mới'}"${d.san ? ' disabled' : ''}>${d.san ? 'Đã sẵn sàng' : 'Ván mới'}</button><button class="pb-roi" type="button">Rời bàn</button></div>`;
    $('body').innerHTML = `<h2>Phỏm</h2>${balance(d.chip)}<div class="pm-felt"><div class="pm-foes">${[3, 2, 1].map(r => ghe(d, g, r)).join('')}</div>${giua}${minh}</div>
      <p class="msg" id="pb-msg" aria-live="polite">${nhac(d, g, loi)}</p>${duoi}${LUAT()}`;
    loiBam = '';
    window.kmGhi?.('phom');
    gan(d, g, can, duoc, an);
    if (g) hoatCanh(d, g, cu, moiVan, buoc, truoc);
  }
  function gan(d, g, can, duoc, an) {
    const nuoc = lenh => { chon = null; window.phongChung.gui('danh', { van: d.van, buoc: d.buoc, lenh }); };
    document.querySelector('#body .pb-roi')?.addEventListener('click', () => { if (d.pha !== 'choi' || !d.choi || confirm('Rời bàn? Ván này được đánh tự động, chip đặt vẫn tính.')) window.phongChung.gui('roi'); });
    if ($('pb-san')) $('pb-san').onclick = () => window.phongChung.gui('san');
    if (!$('pb-danh')) return;
    document.querySelectorAll('[data-pm]').forEach(b => { b.onclick = () => {
      const k = +b.dataset.pm;
      if (can && !duoc.has(k)) return void ($('pb-msg').textContent = an.has(k) ? 'Lá đã ăn phải giữ lại trong phỏm' : 'Đánh lá này sẽ phá phỏm có lá đã ăn');
      chon = chon === k ? null : k; window.sfx?.('pick');
      document.querySelectorAll('[data-pm]').forEach(x => { const co = +x.dataset.pm === chon; x.classList.toggle('sel', co); x.setAttribute('aria-pressed', co); });
      $('pb-danh').disabled = !(can && duoc.has(chon));
    }; });
    $('pb-boc').onclick = () => nuoc({ viec: 'boc' });
    $('pb-an').onclick = () => nuoc({ viec: 'an' });
    $('pb-danh').onclick = () => nuoc({ viec: 'danh', la: chon });
    $('pb-xep').onclick = () => { pmSort = (pmSort + 1) % 3; window.phongChung.ve(); };
  }
  // Chi dien nuoc moi nhat. La vua boc: so tay bai cu voi tay bai moi cua chinh minh
  function hoatCanh(d, g, cu, moiVan, buoc, truoc) {
    if (moiVan && d.pha === 'choi' && d.buoc === 0) { hdDon(); window.sfx?.('deal', .5); return pmBay(g, { p: g.turn, deal: true }, truoc); }
    if (!buoc) return;
    const p = (buoc.ghe - d.toi + 4) % 4, { viec, la } = buoc.lenh, fx = { p, type: { boc: 'draw', an: 'eat', danh: 'out' }[viec], lay: viec === 'danh' && g.turns[p] === 4 };
    if (viec === 'danh') fx.c = [la >> 2, la & 3];
    if (viec === 'an') { fx.c = cu.g.last?.c; if (!fx.c) return; }
    if (!p && viec !== 'danh' && cu.g.hand && d.g.hand) { const co = new Set(cu.g.hand.map(pmKey)); fx.got = d.g.hand.map(pmKey).find(k => !co.has(k)); }
    if (p || d.choi) { pmTieng(fx); pmBay(g, fx, truoc); }
  }
  function veSanh(d, loi) {
    const ds = d.muc ?? mucDs();
    if (!ds.includes(stake)) stake = ds.filter(m => m <= stake).at(-1) ?? ds[0];
    $('body').innerHTML = `<h2>Phỏm</h2>${balance(d.chip)}<div class="pm-felt"><div class="pm-foes">${[3, 2, 1].map(r => `<div class="pm-seat">${mat(PM_WHO[r][0], PM_WHO[r][1])}<b data-goc>${PM_WHO[r][0]}</b></div>`).join('')}</div><p class="pm-hello">Bàn chung nhiều người</p></div>
      <p class="msg" aria-live="polite">${esc(loiBam || loi || d.tin || 'Chọn mức rồi vào bàn')}</p>
      <div class="chips">${ds.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${gonMuc(s)}</button>`).join('')}</div>
      <button class="go" id="pb-vao">Vào bàn</button><p class="rule">Mỗi ván bốn nhà cùng góp ${fmt(stake)}, về nhất nhận ${fmt(thuong(stake))} chip. ${luatHai('phom', '')[0]}</p>
      <button class="pb-roi" id="pb-rieng" type="button">Chơi bàn riêng</button>${LUAT()}`;
    loiBam = '';
    window.kmGhi?.('phom');
    onStake(() => window.phongChung.ve());
    $('pb-vao').onclick = () => window.phongChung.gui('vao', { muc: stake });
    $('pb-rieng').onclick = () => { rieng = true; window.phongChung.dong(); $('dlg').classList.remove('pb'); goc(); };
  }
  const gio = giay => {
    const o = $('pb-gio'), nut = $('pb-san');
    if (o) { const t = giay > 0 && document.querySelector('#body .pm-me.on') ? ` · còn ${giay}s` : ''; if (o.textContent !== t) o.textContent = t; }
    if (nut) { const t = nut.dataset.chu + (giay > 0 ? ` · ${giay}s` : ''); if (nut.textContent !== t) nut.textContent = t; }
  };
  $('dlg').addEventListener('close', () => { rieng = false; chon = null; });
  PLAY.phom = msg => {
    const g = w.live.phom;
    // Van choi rieng con do thi choi not, khong bo chip
    if (rieng || !window.phongChung.coPhong() || (g && !g.done)) return goc(msg);
    clearTimeout(pmTimer); pmPhat = null; window.phongChung.mo('phom', ve, gio);
  };
})();
