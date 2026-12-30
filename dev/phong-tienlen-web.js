// Chi ban DEV: man Tien Len, Dem La, Sam Loc nhieu nguoi (dev/phong.js). Dung lai la bai, nen ni, hoat canh cua g/tienlen.js va luat, cach goi y
// cua tung tro (TL_THUONG, TL_DEMLA, TL_SAMLOC). Trang chi co bai cua minh.
(() => {
  if (!window.phongChung || typeof PLAY !== 'object' || !PLAY.tienlen) return;
  const { ten: goc_, nuoc, soNguoi, gopNguoi, luatHai, hoan, HOAN } = window.phongChung;
  let rieng = '', T = null, chon = new Set(), goiY = 0, loiBam = '';
  const MUC = () => (window.mucSanh?.(T.tro) ?? SANH[T.tro]).flatMap(s => s.muc);
  const thuong = muc => tlPrize(muc, typeof TILE === 'object' ? TILE.nay.tienlen : undefined);
  const heSam = i => x => fmt(Math.floor(x * SM_HE[i] + 1e-6));
  // K: bo luat cua tro o g/*.js; hu: chu o goc ni; cuoc: cau duoi nut Vao ban; ket: phan them cua cau bao ket qua; luat: dong them trong Luat choi
  const CHI_MOT = '<li>Ván có từ hai người thật trở lên không tính vào điều kiện cược của khuyến mãi và nhiệm vụ.</li>';
  const hai = (tro, rieng) => luatHai(tro, rieng).map(x => `<li>${x}</li>`).join('') + CHI_MOT;
  const KIEU = {
    tienlen: { K: TL_THUONG, hu: d => { const n = soNguoi(d); return `Bàn ${gonMuc(d.muc)} · ${fmt(n > 1 ? gopNguoi('tienlen', d.muc, n) : thuong(d.muc))}`; }, title: 'Về nhất nhận', cuoc: () => `Mỗi ván bốn nhà cùng góp ${fmt(stake)}, về nhất nhận ${fmt(thuong(stake))} chip.`, ket: () => '', luat: () => TL_THUONG.luat + hai('tienlen', 'Người thật về nhất nhận phần góp của người thật, trừ %PHE%.') },
    demla: typeof TL_DEMLA === 'object' && { K: TL_DEMLA, hu: d => `Mỗi lá ${fmt(d.muc)}`, title: 'Giá một lá', cuoc: () => TL_DEMLA.cuoc(), luat: () => TL_DEMLA.luat + hai('demla', 'Người thật về nhất thu phần thua của người thật khác, trừ %PHE%.'),
      ket: d => ` ${[0, 1, 2, 3].filter(k => k !== d.g.win).map(k => `${nguoi(d, k)} <span>${dlLa(d.g, k)} lá</span>`).join(', ')}.` },
    samloc: typeof TL_SAMLOC === 'object' && { K: TL_SAMLOC, hu: d => d.g?.sam == null ? `Bàn ${gonMuc(d.muc)}${soNguoi(d) > 1 ? '' : ` · ${heSam(0)(d.muc)}`}` : `<span>Người báo Sâm:</span> ${nguoi(d, d.g.sam)}`, title: 'Về nhất nhận', cuoc: () => TL_SAMLOC.cuoc(),
      ket: d => { const g = d.g, lai = d.choi && !hoan(d) && g.win !== d.toi ? d.ket.find(x => x.ghe === d.toi).lai + d.muc : 0; // so may chu da tra
        return (lai ? ` Hoàn ${fmt(lai)} chip cho ${SM_LA - g.hands[d.toi].length} lá bạn đã ra.` : '') + (g.sam == null ? '' : g.chan ? ` <span>Chặn được Sâm:</span> ${nguoi(d, g.win)}. <span>Người báo Sâm:</span> ${nguoi(d, g.sam)}.` : ` <span>Báo Sâm thành công:</span> ${nguoi(d, g.sam)}.`); },
      luat: () => `${TL_SAMLOC.luat.replace('bạn được hỏi trước, sau đó từng máy chỉ nhìn bài của mình mà quyết', 'hỏi lần lượt từng người thật tính từ ghế đi đầu, rồi tới các ghế tự động, ghế nào cũng chỉ nhìn bài của mình mà quyết')}
      <li>Các con số trên đo khi đấu với ba ghế tự động.</li>
      <li>Hết giờ hay mất mạng lúc đang hỏi thì tính là không báo Sâm.</li>
      ${hai('samloc', 'Người thật về nhất thu phần thua của người thật khác, trừ %PHE%. Mỗi lá chưa ra mất 1/10 mức; người khác báo Sâm trọn lọt hay mình báo hỏng thì mất cả mức.')}` },
  };
  const chuDau = t => esc([...t][0]?.toUpperCase() ?? '?');
  // Ghe tu dong dung mot trong ba chan dung hop voi ten, moi chan dung mot ghe; con lai la chu cai dau nhu nguoi that
  const mat = (d, k) => {
    const b = window.BIETDANH.chanDung(d.ghe.map((x, i) => x.may && i !== d.toi ? x.ten : null), [[1, 'nam'], [2, 'nu'], [3, 'nam']])[k];
    return b ? tlBadge(b) : `<span class="pb-chu" aria-hidden="true">${chuDau(d.ghe[k].ten)}</span>`;
  };
  const LUAT = () => `<details class="tl-rules"><summary>Luật chơi</summary><ul>${T.K.luatChung}
      <li>Người thật cùng mức ngồi chung bàn. Ghế trống có đối thủ tự động ngồi, nhường chỗ khi có người vào.</li>
      <li>Rời bàn, mất mạng hay hết giờ thì lượt được đánh tự động, chip của ván vẫn tính như thường.</li>
      ${T.luat().replace('5% phế', `${phePt(T.tro)}% phế`)}</ul></details>`;

  function ghe(d, k) {
    const r = (k - d.toi + 4) % 4, x = d.ghe[k], g = d.g, choi = d.pha === 'choi';
    if (!r) return '';
    const n = g ? g.left[k] : T.K.soLa, ten = esc(x.ten);
    const em = g?.done && g.win === k ? 'Nhất!' : x.roi ? 'Đánh tự động' : choi && g.sam === k ? 'Báo Sâm' : choi && g.passed[k] ? 'Bỏ lượt' : choi && g.turn === k ? 'Đang đi…' : x.san ? 'Sẵn sàng' : x.vao ? `${goc_(x.vao)} <span>vào ván sau</span>` : choi && n === 1 ? 'Báo 1' : '';
    return `<div class="tl-seat tl-s${r}${choi && g.turn === k ? ' tl-on' : ''}${choi && g.passed[k] ? ' tl-out' : ''}${g?.done && g.win === k ? ' tl-won' : ''}">
      <span class="tl-face">${mat(d, k)}${g ? `<i aria-label="Còn ${n} lá">${n}</i>` : ''}</span><span class="tl-info"><b data-goc>${ten}</b><em>${em}</em></span>
      ${g ? `<span class="tl-fan" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--i:${i - (n - 1) / 2}"></i>`).join('')}</span>` : ''}</div>`;
  }
  function bangKet(d) {
    const g = d.g, dong = k => {
      const nhat = k === g.win, la = !nhat || g.white ? g.hands[k] : g.table || [], lai = d.ket?.find(x => x.ghe === k)?.lai;
      return `<li${nhat ? ' class="tl-nhat"' : ''}><b${k === d.toi && d.choi ? '>Bạn' : ` data-goc>${esc(d.ghe[k].ten)}`}</b><span class="tl-con" style="--n:${Math.max(1, la.length - 1)}">${la.map(c => `<span>${tlCard(c)}</span>`).join('')}</span><em>${lai === undefined ? '' : (lai > 0 ? '+' : lai < 0 ? '-' : '') + gonMuc(Math.abs(lai))}</em></li>`;
    };
    return `<div class="tl-ket">${g.white ? `<h3>${g.white}</h3>` : ''}<ol>${[g.win, ...[0, 1, 2, 3].filter(k => k !== g.win)].map(dong).join('')}</ol></div>`;
  }
  // HTML: minh thi la chu 'Bạn' (duoc dich), nguoi khac thi ten giu nguyen
  const nguoi = (d, k) => k === d.toi && d.choi ? '<span>Bạn</span>' : goc_(d.ghe[k].ten);

  // Van nhin tu ghe minh (minh la 0), dang ma cac ham goi y o g/*.js doc. Bai nguoi khac chi co so la
  function xoay(d) {
    const g = d.g, doi = q => (q - d.toi + 4) % 4, theo = a => [0, 1, 2, 3].map(i => a[(d.toi + i) % 4]);
    return { ...g, bet: d.muc, hands: theo(g.left).map((n, i) => i ? Array(n).fill(null) : g.hand), turn: doi(g.turn), by: g.by < 0 ? -1 : doi(g.by), passed: theo(g.passed), sam: g.sam == null ? null : doi(g.sam), dau: doi(g.dau ?? 0), bq: (g.bq ?? []).map(([q, on]) => [doi(q), on]) };
  }

  function ve(d, cu, loi) {
    if (!$('dlg').classList.contains('g-' + T.tro) || rieng === T.tro) return; // play() goi PLAY truoc khi mo hop thoai
    $('dlg').classList.add('pb');
    // Chua co cau tra loi cua may chu: ve san ngay bang so dang co
    if (!d || d.ngoai) return veSanh(d ?? { chip: w.chip }, loi);
    const g = d.g, choi = d.pha === 'choi', trongVan = choi && d.choi, tay = d.choi && g?.hand ? g.hand : null;
    const moiVan = d.van && cu?.van !== d.van, buocMoi = !moiVan && cu?.van === d.van && d.buoc > (cu.buoc ?? 0) ? d.nk.at(-1) : null;
    const doTay = buocMoi ? new Map([...document.querySelectorAll('[data-tl]')].map(b => [+b.dataset.tl, hdO(b)])) : null;
    chon = new Set(trongVan ? [...chon].filter(c => tay.includes(c)) : []);
    if (moiVan || buocMoi) goiY = 0;
    const toiLuot = trongVan && !g.done && g.turn === d.toi, K = T.K;
    const giua = !g ? `${tlPile([48, 49, 50, 51], 'tl-khoe')}<p class="tl-logo">${K.logo}<small>${K.phu}</small></p>`
      : g.white ? tlPile(tlSort([...g.hands[g.win]]), 'tl-now')
        : g.table ? tlPile(g.prev, 'tl-old') + tlPile(g.table, 'tl-now') + `<p class="tl-tag">${nguoi(d, g.by)}: <span>${tlLabel(g.table)}</span></p>`
          : `<p class="tl-tag">${choi && !g.hoi ? 'Vòng mới' : ''}</p>`;
    // nhac la HTML: chi ten nguoi nam trong data-goc
    const bao = loiBam || loi || d.thongBao, say = nuoc(d);
    const nhac = bao ? esc(bao) : choi
      ? !d.choi ? 'Bạn vào ván sau, đang xem bàn này.' : g.hoi ? toiLuot ? 'Xem bài rồi chọn: báo Sâm hay không?' : `Đang xét báo Sâm: ${goc_(d.ghe[g.turn].ten)}` : toiLuot ? g.must ? 'Bạn giữ 3♠, hãy đánh trước' : `${say ? say + '. ' : ''}${g.table ? 'Tới bạn chặn' : 'Bạn được đánh tự do'}` : say || `Tới lượt: ${goc_(d.ghe[g.turn].ten)}`
      : d.pha === 'ket' ? `${g.white ? `${esc(g.white)}! ` : ''}${g.win === d.toi && d.choi ? 'Bạn về nhất.' : `${goc_(d.ghe[g.win].ten)} <span>về nhất.</span>`}${T.ket(d)}${hoan(d) ? ` ${HOAN}.` : d.choi ? ` ${outcome(d.ket.find(x => x.ghe === d.toi).lai)}` : ''}` : d.san ? 'Đợi chia bài' : 'Bấm Ván mới để chơi tiếp';
    const duoi = trongVan
      ? `<div class="tl-hand${toiLuot ? ' tl-turn' : ''}">${tlOrder(tay).map(([c, gap], i) => `<button data-tl="${c}" class="${gap ? 'tl-gap' : ''}" style="--i:${i}" aria-pressed="${chon.has(c)}" aria-label="${tlName(c)}">${tlCard(c)}</button>`).join('')}</div>
         ${g.hoi ? `<div class="tl-acts sm-hoi"><button class="go" id="pb-bao"${toiLuot ? '' : ' disabled'}>Báo Sâm</button><button class="go alt" id="pb-khong"${toiLuot ? '' : ' disabled'}>Không báo</button></div>
         <p class="rule">Báo Sâm: đi trước, ra hết bài mà không ai chặn được thì ${soNguoi(d) > 1 ? 'ăn cả mức của người thật khác' : `nhận x${smX(SM_HE[1])}`}, bị chặn là thua. ${g.dau === d.toi ? 'Không báo thì bạn đi trước.' : `Không báo thì người đi trước là: ${goc_(d.ghe[g.dau].ten)}.`}</p>` : `<div class="tl-acts"><button class="go" id="pb-danh">Đánh</button><button class="go alt" id="pb-bo">Bỏ lượt</button><button class="go alt" id="pb-xep" aria-pressed="${tlSorted}">${tlSorted ? 'Xếp số' : 'Xếp bộ'}</button><button class="go alt" id="pb-goiy">Gợi ý</button></div>`}`
      : choi ? '' : `<button class="go" id="pb-san" data-chu="${d.san ? 'Đã sẵn sàng' : 'Ván mới'}"${d.san ? ' disabled' : ''}>${d.san ? 'Đã sẵn sàng' : 'Ván mới'}</button>`;
    $('body').innerHTML = `<h2>${K.ten}</h2>${balance(d.chip)}      <div class="tl-felt"><span class="tl-den" aria-hidden="true"></span><span class="tl-in" aria-hidden="true">${K.logo}<small>♠ ♣ ♦ ♥</small></span>${[0, 1, 2, 3].map(k => ghe(d, k)).join('')}<div class="tl-mid">${giua}</div>
      <span class="tl-pot" title="${T.title}">${T.hu(d)}</span><button class="pb-roi" id="pb-roi" type="button">Rời bàn</button>${window.anhToi?.() ?? ''}<span class="tl-me">${choi && d.choi && g.passed[d.toi] ? 'Bạn đã bỏ lượt' : ''}</span>${d.pha === 'ket' ? bangKet(d) : ''}</div>
      <p class="msg${toiLuot ? ' tl-luot' : ''}" id="tl-msg" aria-live="polite">${nhac}</p>${duoi}${LUAT()}`;
    loiBam = '';
    window.kmGhi?.(T.tro);
    gan(d, toiLuot);
    hoatCanh(d, moiVan, buocMoi, doTay);
  }
  function gan(d, toiLuot) {
    const g = d.g, K = T.K;
    $('pb-roi').onclick = () => { if (d.pha !== 'choi' || !d.choi || confirm('Rời bàn? Ván này được đánh tự động, chip đặt vẫn tính.')) window.phongChung.gui('roi'); };
    if ($('pb-san')) $('pb-san').onclick = () => window.phongChung.gui('san');
    for (const [id, bao] of [['pb-bao', true], ['pb-khong', false]]) if ($(id)) $(id).onclick = () => window.phongChung.gui('danh', { van: d.van, buoc: d.buoc, lenh: { bao } });
    if (!$('pb-danh')) return;
    const nuoc = (la) => window.phongChung.gui('danh', { van: d.van, buoc: d.buoc, lenh: { la } });
    const nut = () => {
      const cards = [...chon], x = cards.length ? K.loai(cards) : null;
      const vi = !cards.length ? '' : !x ? 'Các lá này không thành bộ' : g.must && !chon.has(0) ? 'Nước đầu phải có 3♠' : g.table && !K.chan(x, K.loai(g.table)) ? `Không chặn được ${tlLabel(g.table)}` : '';
      $('pb-danh').disabled = !toiLuot || !cards.length || !!vi; $('pb-bo').disabled = !toiLuot || !g.table; $('pb-goiy').disabled = !toiLuot;
      if (toiLuot && cards.length) $('tl-msg').textContent = vi || `Đánh ${tlLabel(cards)}`;
    };
    document.querySelectorAll('[data-tl]').forEach(b => { b.onclick = () => { const c = +b.dataset.tl; chon.has(c) ? chon.delete(c) : chon.add(c); b.setAttribute('aria-pressed', chon.has(c)); window.sfx?.('pick'); nut(); }; });
    $('pb-danh').onclick = () => { const la = [...chon]; chon.clear(); nuoc(la); };
    $('pb-bo').onclick = () => { chon.clear(); nuoc(null); };
    $('pb-xep').onclick = () => { tlSorted = !tlSorted; window.phongChung.ve(); };
    $('pb-goiy').onclick = () => {
      const x = xoay(d), best = K.goiY(x), key = m => tlSort(m).join();
      const rest = K.nuoc(x).sort((a, b) => tlType(a).top - tlType(b).top), ds = best ? [best, ...rest.filter(m => key(m) !== key(best))] : rest;
      if (!ds.length) { chon.clear(); loiBam = 'Không chặn được, hãy bỏ lượt'; } else { chon = new Set(ds[goiY++ % ds.length]); if (!best) loiBam = 'Chặn được, nhưng nên giữ bài'; }
      window.phongChung.ve();
    };
    nut();
  }
  function hoatCanh(d, moiVan, buoc, doTay) {
    if (moiVan && d.pha === 'choi' && d.buoc === 0) { window.sfx?.('deal', .5); tlChia({ bet: d.muc }); return; }
    if (!buoc || hdTat()) { if (buoc) window.sfx?.(buoc.lenh.la ? 'place' : 'pass'); return; }
    const r = (buoc.ghe - d.toi + 4) % 4;
    if ('bao' in buoc.lenh) {
      if (buoc.lenh.bao) { tlShout('BÁO SÂM!'); window.sfx?.('chop'); } else window.sfx?.('pass', r);
      const o = hdO(r ? `.tl-s${r} .tl-face` : '.tl-me'); if (o) hdChu(buoc.lenh.bao ? 'Báo Sâm!' : 'Không báo', o); return;
    }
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
    $('body').innerHTML = `<h2>${T.K.ten}</h2>${balance(d.chip)}<div class="tl-felt"><span class="tl-den" aria-hidden="true"></span><div class="tl-mid">${tlPile([48, 49, 50, 51], 'tl-khoe')}<p class="tl-logo">${T.K.logo}<small>Bàn chung nhiều người</small></p></div></div>
      <p class="msg" id="tl-msg" aria-live="polite">${esc(loiBam || loi || d.tin || 'Chọn mức rồi vào bàn')}</p>
      <div class="chips">${ds.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${gonMuc(s)}</button>`).join('')}</div>
      <button class="go" id="pb-vao">Vào bàn</button><p class="rule">${T.cuoc()} ${luatHai(T.tro, '')[0]}</p>
      <button class="pb-roi" id="pb-rieng" type="button">Chơi bàn riêng</button>${LUAT()}`;
    loiBam = '';
    window.kmGhi?.(T.tro);
    onStake(() => window.phongChung.ve());
    $('pb-vao').onclick = () => window.phongChung.gui('vao', { muc: stake });
    $('pb-rieng').onclick = () => { rieng = T.tro; window.phongChung.dong(); $('dlg').classList.remove('pb'); T.goc(); };
  }
  // Dong ho: toi luot thi dem tren nut Danh, giua hai van thi tren nut Van moi
  const gio = giay => {
    const nut = $('pb-san') || $('pb-khong') || $('pb-danh'); if (!nut) return;
    const chu = nut.id === 'pb-san' ? nut.dataset.chu : nut.id === 'pb-khong' ? 'Không báo' : 'Đánh', hien = giay > 0 && (nut.id === 'pb-san' || document.querySelector('#body .tl-turn'));
    const t = hien ? `${chu} · ${giay}s` : chu;
    if (nut.textContent !== t) nut.textContent = t;
  };
  $('dlg').addEventListener('close', () => { rieng = ''; chon.clear(); $('dlg').classList.remove('pb'); });
  for (const [tro, kieu] of Object.entries(KIEU)) {
    const goc = PLAY[tro]; if (!kieu || !goc) continue;
    Object.assign(kieu, { tro, goc });
    PLAY[tro] = msg => {
      const g = w.live[tro];
      // Van choi rieng con do thi choi not, khong bo chip
      if (rieng === tro || !window.phongChung.coPhong() || (g && !g.done)) return goc(msg);
      tlStop(); T = kieu; tlKieu = kieu.K; $('dlg').classList.add('g-tienlen');
      window.phongChung.mo(tro, ve, gio);
    };
  }
})();
