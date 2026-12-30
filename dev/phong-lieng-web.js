// Chi ban DEV: man Lieng nhieu nguoi (dev/phong.js, dev/phong-lieng.js). Dung lai ban ni, la bai cua g/lieng.js. Trang chi co bai cua minh.
(() => {
  if (!window.phongChung || typeof PLAY !== 'object' || !PLAY.lieng) return;
  const { ten: tenGoc, nuoc: nuocVua } = window.phongChung;
  const goc = PLAY.lieng, TRAN = 4; // TRAN: cung so voi dev/phong-lieng.js
  let rieng = false;
  const mucDs = () => (window.mucSanh?.('lieng') ?? SANH.lieng).flatMap(s => s.muc);
  const toiDa = g => g.cao >= TRAN;
  const LUAT = () => `<details class="tl-rules"><summary>Luật chơi</summary>${[
    'Bàn có từ hai người thật: chỉ người thật được chia bài, ghế tự động ngồi ngoài.',
    'Đi vòng từ người thắng ván trước: úp, theo bằng mức đang tố (chưa ai tố thì xem bài, không mất thêm) hoặc tố thêm 1 mức.',
    'Mỗi người đặt nhiều nhất 4 mức một ván. Chỉ còn một người chưa úp thì người đó ăn gà.',
    'Bàn một người thật chơi như bàn riêng: bạn chọn trước (theo thêm 1 mức, tố thêm 3 mức), ba ghế tự động theo hoặc úp.',
    'Sáp (ba lá cùng số) lớn nhất, rồi Liêng (ba lá liên tiếp, Q K A lớn nhất, A 2 3 nhỏ nhất), rồi Ảnh (ba lá J, Q, K), cuối cùng tính điểm hàng đơn vị.',
    'Bằng nhau thì so lá to nhất, rồi chất: cơ, rô, chuồn, bích.',
    `Người thắng nhận ${String(100 - +phePt('lieng').replace(',', '.')).replace('.', ',')}% cả gà, làm tròn xuống.`,
    'Giữ trước 4 mức, cược bao nhiêu tính bấy nhiêu, phần dư trả lại khi xong ván.',
    'Hết giờ hay mất mạng: không phải thêm chip thì xem bài, phải thêm thì úp.',
    'Ván có từ hai người thật trở lên không tính vào điều kiện cược của khuyến mãi và nhiệm vụ.',
  ].map(x => `<p class="rule">${x}</p>`).join('')}</details>`;

  function ghe(d, r) {
    const k = (d.toi + r) % 4, x = d.ghe[k], g = d.g, choi = d.pha === 'choi', ngoai = g && !g.trong[k];
    const tt = x.vao ? `${tenGoc(x.vao)} <span>vào ván sau</span>` : !g ? x.san ? 'Sẵn sàng' : '' : ngoai ? 'Ngồi ngoài' : g.up[k] ? 'Úp' : g.done ? '' : g.turn === k ? 'Đang đi…' : x.roi ? 'Đánh tự động' : '';
    return `<div class="lg-may${g?.done && g.win === k ? ' an' : ''}${g && (ngoai || g.up[k]) ? ' kem' : ''}${choi && g.turn === k ? ' lg-luot' : ''}"><p class="diem"><span data-goc>${esc(x.ten)}</span></p>${lgHang(g?.done && !ngoai ? g.hands[k] : null)}
      <p class="lg-tt">${g?.done && !ngoai ? `<span>${lgXet(g.hands[k]).ten}</span>` : ''}${g && !ngoai ? `<span>Đặt ${fmt(g.cuoc[k] * d.muc)}</span>` : ''}${tt ? `<b>${tt}</b>` : ''}</p></div>`;
  }
  // HTML: chi ten nguoi nam trong data-goc
  function nhac(d, loi) {
    const g = d.g, say = nuocVua(d);
    if (loi || d.thongBao) return esc(loi || d.thongBao);
    if (d.pha === 'ket') return `${d.choi && g.win === d.toi ? 'Bạn thắng ván.' : `${tenGoc(d.ghe[g.win].ten)} <span>thắng ván</span>.`}${d.choi ? ` ${outcome(d.ket.find(x => x.ghe === d.toi).lai)}` : ''}`;
    if (d.pha !== 'choi') return d.san ? 'Đợi chia bài' : 'Bấm Ván mới để chơi tiếp';
    if (!d.choi) return 'Bạn vào ván sau, đang xem bàn này.';
    if (!g.done && g.turn === d.toi) return `${say ? say + '. ' : ''}<span>Đến lượt bạn</span>`;
    return say || (g.done ? '' : `Tới lượt: ${tenGoc(d.ghe[g.turn].ten)}`);
  }
  function ve(d, cu, loi) {
    if (!$('dlg').classList.contains('g-lieng') || rieng) return;
    $('dlg').classList.add('pb');
    if (!d || d.ngoai) return veSanh(d ?? { chip: w.chip }, loi);
    const g = d.g, choi = d.pha === 'choi', trongVan = choi && d.choi && !g.done, toi = trongVan && g.turn === d.toi, thieu = g ? g.cao - g.cuoc[d.toi] : 0;
    const them = g && (g.mot ? { theo: 1, to: 3 } : { theo: thieu, to: thieu + 1 }), tay = d.choi ? g.hand ?? g.hands?.[d.toi] : null, x = d.ghe[d.toi];
    const nut = (id, chu, tat) => `<button class="go${id === 'up' ? ' alt' : ''}" data-lg="${id}"${toi && !tat ? '' : ' disabled'}>${chu}</button>`;
    const duoi = trongVan ? `<div class="lg-nut">${nut('up', 'Úp')}${nut('theo', them.theo ? `Theo gà ${fmt(them.theo * d.muc)}` : 'Xem bài')}${nut('to', `Tố ${fmt(them.to * d.muc)}`, toiDa(g))}</div>`
      : choi ? '' : `<button class="go" id="pb-san" data-chu="${d.san ? 'Đã sẵn sàng' : 'Ván mới'}"${d.san ? ' disabled' : ''}>${d.san ? 'Đã sẵn sàng' : 'Ván mới'}</button>`;
    $('body').innerHTML = `<h2>Liêng</h2>${balance(d.chip)}<div class="lg-ban"><button class="pb-roi" id="pb-roi" type="button">Rời bàn</button><div class="lg-hang-may">${[1, 2, 3].map(r => ghe(d, r)).join('')}</div>
      <p class="lg-giua"><img src="${chipAnh(d.muc)}" alt=""><b>${g ? `Gà ${fmt(g.cuoc.reduce((s, n) => s + n, 0) * d.muc)}` : `Bàn ${gonMuc(d.muc)}`}</b></p>
      <div class="lg-toi${g?.done && g.win === d.toi && d.choi ? ' an' : ''}${toi ? ' lg-luot' : ''}${d.choi && g?.up[d.toi] ? ' kem' : ''}">${d.choi || !g ? lgHang(tay, 'toi') : lgHang(g.done && g.trong[d.toi] ? g.hands[d.toi] : null, 'toi')}
        <p class="diem">${!g || d.choi ? `${window.anhToi?.() ?? ''}Bạn${tay ? `: ${lgXet(tay).ten}` : ''}` : `<span data-goc>${esc(x.ten)}</span>`}</p>${g?.trong[d.toi] ? `<p class="lg-tt"><span>Đặt ${fmt(g.cuoc[d.toi] * d.muc)}</span>${g.up[d.toi] ? '<b>Úp</b>' : ''}</p>` : ''}</div></div>
      <p class="msg" id="pb-msg" role="status">${nhac(d, loi)}<span id="pb-gio"></span></p>${duoi}${LUAT()}`;
    window.kmGhi?.('lieng');
    $('pb-roi').onclick = () => { if (!choi || !d.choi || confirm('Rời bàn? Ván này được đánh tự động, chip đặt vẫn tính.')) window.phongChung.gui('roi'); };
    if ($('pb-san')) $('pb-san').onclick = () => window.phongChung.gui('san');
    document.querySelectorAll('#body [data-lg]').forEach(b => { b.onclick = () => window.phongChung.gui('danh', { van: d.van, buoc: d.buoc, lenh: { viec: b.dataset.lg } }); });
    // Chi dien van moi va luc lat bai
    const moi = d.van && cu?.van !== d.van, lat = g?.done && cu?.van === d.van && !cu.g?.done;
    if (moi && choi && d.buoc === 0) { window.sfx?.('deal', .5); if (!still()) { trongBody('.hang.toi .la').forEach((e, i) => chiaBai(e, i * 200)); trongBody('.lg-may:not(.kem) .la').forEach((e, i) => chiaBai(e, i * 60, { lat: false })); } }
    else if (lat && !still()) trongBody('.lg-may:not(.kem) .la').forEach((e, i) => chiaBai(e, i * 60, { bay: false }));
    else if (!moi && d.buoc > (cu?.buoc ?? 0)) window.sfx?.(d.nk.at(-1)?.lenh.viec === 'up' ? 'pass' : 'chip');
  }
  function veSanh(d, loi) {
    const ds = d.muc ?? mucDs();
    if (!ds.includes(stake)) stake = ds.filter(m => m <= stake).at(-1) ?? ds[0];
    $('body').innerHTML = `<h2>Liêng</h2>${balance(d.chip)}<div class="lg-ban"><div class="lg-hang-may">${LG_TEN.map(t => `<div class="lg-may"><p class="diem"><span data-goc>${t}</span></p>${lgHang(null)}</div>`).join('')}</div><p class="lg-giua">Bàn chung nhiều người</p></div>
      <p class="msg" role="status">${esc(loi || d.tin || 'Chọn mức rồi vào bàn')}</p>
      <div class="chips">${ds.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${gonMuc(s)}</button>`).join('')}</div>
      <button class="go" id="pb-vao">Vào bàn</button><p class="rule">Giữ trước 4 mức, cược bao nhiêu tính bấy nhiêu, phần dư trả lại khi xong ván.</p>
      <button class="pb-roi" id="pb-rieng" type="button">Chơi bàn riêng</button>${LUAT()}`;
    window.kmGhi?.('lieng');
    onStake(() => window.phongChung.ve());
    $('pb-vao').onclick = () => window.phongChung.gui('vao', { muc: stake });
    $('pb-rieng').onclick = () => { rieng = true; window.phongChung.dong(); $('dlg').classList.remove('pb'); PLAY.lieng(); }; // qua PLAY: g/tile.js boc sau tep nay de ghi dong muc rieng
  }
  const gio = giay => {
    const o = $('pb-gio'), nut = $('pb-san');
    if (o) { const t = giay > 0 && document.querySelector('#body [data-lg]:not([disabled])') ? ` · còn ${giay}s` : ''; if (o.textContent !== t) o.textContent = t; }
    if (nut) { const t = nut.dataset.chu + (giay > 0 ? ` · ${giay}s` : ''); if (nut.textContent !== t) nut.textContent = t; }
  };
  $('dlg').addEventListener('close', () => { rieng = false; });
  PLAY.lieng = msg => {
    const g = w.live.lieng;
    // Van choi rieng con do thi choi not, khong bo chip
    if (rieng || !window.phongChung.coPhong() || (g && !g.done)) return goc(msg);
    window.phongChung.mo('lieng', ve, gio);
  };
})();
