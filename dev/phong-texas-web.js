// Chi ban DEV: man Texas Hold'em o phong choi chung (dev/phong.js, dev/phong-texas.js). Trang chi co bai cua minh va bai chung da mo.
// Tro nay chi co o DEV nen tu them vao sanh tai day, khong dong vao config.js, art.js cua ban LIVE.
(() => {
  if (!window.phongChung || typeof PLAY !== 'object' || typeof GAMES !== 'object') return;
  const { ten: tenGoc, nuoc: nuocVua } = window.phongChung;
  const MUC = [10, 20, 50, 100, 200, 500, 1000, 5000]; // cung danh sach voi dev/phong-texas.js, dung khi may chu chua tra loi
  const VONG = ['Preflop', 'Flop', 'Turn', 'River'];
  let muc = 100, to = { khoa: '', so: 0 };
  try { const m = +localStorage.getItem('ov_texas_muc'); if (MUC.includes(m)) muc = m; } catch {}

  GAMES.push({ id: 'texas', name: "Texas Hold'em", cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#12695a,#04150f' });
  // Hinh tu ve: hai la bai va chong chip
  ART.texas = () => `<ellipse cx="80" cy="84" rx="72" ry="46" fill="#0b4a39" stroke="#d9ab5c" stroke-width="5"/><g transform="rotate(-12 66 70)"><rect x="44" y="34" width="42" height="60" rx="6" fill="#fbf6ea" stroke="#2a1503" stroke-width="2"/><text x="52" y="54" font-size="20" font-weight="800" fill="#15151c">A</text><text x="65" y="80" font-size="28" text-anchor="middle" fill="#15151c">♠</text></g><g transform="rotate(11 96 72)"><rect x="76" y="36" width="42" height="60" rx="6" fill="#fbf6ea" stroke="#2a1503" stroke-width="2"/><text x="84" y="56" font-size="20" font-weight="800" fill="#c81f2a">K</text><text x="97" y="82" font-size="28" text-anchor="middle" fill="#c81f2a">♥</text></g>${[0, 1, 2, 3].map(i => `<ellipse cx="34" cy="${112 - i * 6}" rx="17" ry="7" fill="${i % 2 ? '#a3202c' : '#1d1a18'}" stroke="#f0d08a" stroke-width="2"/>`).join('')}`;

  const la = c => `<span class="tx-la">${c ? typeof bnLa === 'function' ? bnLa(c) : cardSvg(c) : '<i class="tx-lung"></i>'}</span>`;
  const oTrong = '<span class="tx-la tx-trong"></span>';
  const tongPot = g => g.tong.reduce((s, x) => s + x, 0);
  const LUAT = () => `<details class="tl-rules"><summary>Luật chơi</summary>${[
    'Mỗi người hai lá riêng, năm lá chung mở dần: flop ba lá, turn một lá, river một lá. Chọn năm lá mạnh nhất trong bảy lá.',
    `Mức bàn là mù lớn, mù nhỏ bằng nửa. Mỗi ván mang vào nhiều nhất 100 mù lớn, ít nhất 10; phần không cược trả lại khi xong ván.`,
    'Xem, theo, tố, úp hay tất tay. Tố ít nhất bằng lần tố gần nhất; tất tay nhỏ hơn mức đó không mở lại quyền tố cho người đã nói.',
    'Người tất tay chỉ ăn phần mỗi người khác góp bằng mình; phần dư vào pot phụ. Chip không ai theo thì trả lại.',
    'Thứ tự: thùng phá sảnh, tứ quý, cù lũ, thùng, sảnh, sám cô, hai đôi, một đôi, mậu thầu. Át đứng được đầu hoặc cuối sảnh. Chất không phân cao thấp, bằng nhau thì chia pot.',
    `Từ hai người thật: chỉ người thật được chia bài, ghế tự động ngồi ngoài, nhà thu ${phePt('texas')}% phế trên toàn phần pot mỗi người nhận được (gồm cả chip mình góp, kể cả khi hòa chia pot). Chip không ai theo trả lại nguyên, không thu phế.`,
    'Ván xong thì lật hết bài của mọi ghế, kể cả ghế đã úp, và đủ năm lá chung: biên lai mở hạt để ai cũng kiểm được ván công bằng.',
    'Một người thật: bàn tập với đối thủ tự động, xong ván hoàn đủ chip, không ăn thua và không tính vào khuyến mãi, nhiệm vụ.',
    'Hết giờ hay mất mạng: không phải thêm chip thì xem bài, phải thêm thì úp.',
  ].map(x => `<p class="rule">${x}</p>`).join('')}</details>`;

  const nhan = (g, k) => `${g.nut === k ? '<i class="tx-nut" title="Nút chia">D</i>' : ''}${g.sb === k ? '<i class="tx-mu">SB</i>' : g.bb === k ? '<i class="tx-mu">BB</i>' : ''}`;
  const thang = (g, k) => !!g?.done && g.pots.some(p => p.win.includes(k));
  function trangThai(d, k) {
    const x = d.ghe[k], g = d.g;
    if (x.vao) return `${tenGoc(x.vao)} <span>vào ván sau</span>`;
    if (!g) return x.san ? '<span>Sẵn sàng</span>' : '';
    if (!g.trong[k]) return '<span>Ngồi ngoài</span>';
    if (g.up[k]) return '<span>Úp</span>';
    if (g.done) return g.ten[k] ? `<span>${g.ten[k]}</span>` : '';
    if (!g.con[k]) return '<span>Tất tay</span>';
    return g.turn === k ? '<span>Đang nghĩ…</span>' : x.roi ? '<span>Đánh tự động</span>' : '';
  }
  function ghe(d, r) {
    const k = (d.toi + r) % 4, x = d.ghe[k], g = d.g, trong = g && !g.trong[k];
    const bai = !g || trong ? oTrong + oTrong : g.done && g.hands[k] ? g.hands[k].map(la).join('') : g.up[k] ? oTrong + oTrong : la() + la();
    return `<div class="tx-ghe${thang(g, k) ? ' an' : ''}${g && (trong || g.up[k]) ? ' kem' : ''}${d.pha === 'choi' && g.turn === k ? ' luot' : ''}">
      <p class="tx-ten"><span data-goc>${esc(x.ten)}</span></p>${x.may ? '<p class="tx-may">Tự động</p>' : ''}
      <div class="tx-tay">${bai}</div>
      <p class="tx-tt">${g && !trong ? `${nhan(g, k)}<span>${gonMuc(g.con[k])}</span>` : ''}</p>
      <p class="tx-tt">${g?.dat[k] && !g.done ? `<b>Đặt ${gonMuc(g.dat[k])}</b>` : trangThai(d, k)}</p></div>`;
  }
  // Ket qua: ai thang, bang bai gi, va so chip THUC NHAN (da tru phe, lay tu ket qua may chu tra). Ban tap khong co chip that nen chi noi ai thang
  function ketQua(d) {
    const g = d.g, ten = k => d.choi && k === d.toi ? '<span>Bạn</span>' : tenGoc(d.ghe[k].ten);
    return [...new Set(g.pots.flatMap(p => p.win))].map(k => {
      const x = !g.mot && d.ket?.find(x => x.ghe === k);
      return `<span class="tx-kq">${ten(k)} <span>${x ? `ăn ${fmt(x.lai + g.tong[k] - g.hoan[k])}` : 'thắng'}${g.lat ? ` (${g.ten[k]})` : ''}</span></span>`;
    }).join('');
  }
  function nhac(d, loi) {
    if (loi || d.thongBao) return esc(loi || d.thongBao);
    const g = d.g;
    if (!g) return d.san ? 'Đợi chia bài' : 'Bấm Ván mới để chơi';
    if (g.done) {
      const k = d.choi && d.ket?.find(x => x.ghe === d.toi);
      return `${ketQua(d)}${!k ? '' : g.mot ? '<span class="tx-kq">Bàn tập: đã hoàn đủ chip.</span>' : `<span class="tx-kq">${outcome(k.lai)}</span>`}`;
    }
    if (!d.choi) return 'Bạn vào ván sau, đang xem bàn này.';
    const say = nuocVua(d);
    return g.turn === d.toi ? `${say ? say + '. ' : ''}<span>Đến lượt bạn</span>` : say || `<span>Tới lượt:</span> ${tenGoc(d.ghe[g.turn].ten)}`;
  }

  function ve(d, cu, loi) {
    if (!$('dlg').classList.contains('g-texas')) return;
    $('dlg').classList.add('pb');
    if (!d || d.ngoai) return veSanh(d ?? { chip: w.chip }, loi);
    const g = d.g, choi = d.pha === 'choi', trongVan = choi && d.choi && !g.done && !g.up[d.toi], c = trongVan && g.turn === d.toi ? g.chon : null;
    const tay = d.choi ? g.hand ?? g.hands?.[d.toi] : null, x = d.ghe[d.toi];
    const khoa = g ? `${d.van}:${d.buoc}` : '';
    if (c?.toMin != null && to.khoa !== khoa) to = { khoa, so: c.toMin };
    const pot = g ? tongPot(g) : 0;
    const chu = so => so >= c.toMax ? `Tất tay ${fmt(c.toMax)}` : `Tố lên ${fmt(so)}`;
    // Muc to nhanh: theo pot sau khi da theo
    const sauTheo = c ? pot + c.theo : 0, kep = n => Math.max(c.toMin, Math.min(c.toMax, Math.round(n)));
    const nhanh = c?.toMin != null ? [['Tối thiểu', c.toMin], ['½ pot', kep(g.cao + sauTheo / 2)], ['Pot', kep(g.cao + sauTheo)], ['Tất tay', c.toMax]] : [];
    const duoi = trongVan ? `<div class="tx-to"${c?.toMin != null && c.toMax > c.toMin ? '' : ' hidden'}>${c?.toMin != null ? `<input type="range" id="tx-keo" min="${c.toMin}" max="${c.toMax}" step="1" value="${to.so}" aria-label="Mức tố">
        <div class="tx-nhanh">${nhanh.map(([t, so]) => `<button type="button" data-so="${so}">${t}</button>`).join('')}</div>` : ''}</div>
      <div class="tx-lenh"><button class="go alt" data-tx="up"${c ? '' : ' disabled'}>Úp</button>
        <button class="go" data-tx="${c?.theo ? 'theo' : 'xem'}"${c ? '' : ' disabled'}>${!c?.theo ? 'Xem bài' : c.theo >= g.con[d.toi] ? `Tất tay ${fmt(c.theo)}` : `Theo ${fmt(c.theo)}`}</button>
        <button class="go" data-tx="to" id="tx-nut-to"${c?.toMin != null ? '' : ' disabled'}>${c?.toMin != null ? chu(to.so) : 'Tố'}</button></div>`
      : choi ? '' : `<button class="go" id="pb-san" data-chu="${d.san ? 'Đã sẵn sàng' : 'Ván mới'}"${d.san ? ' disabled' : ''}>${d.san ? 'Đã sẵn sàng' : 'Ván mới'}</button>`;
    // Ke ca nguoi dang doi vao van sau: co hai nguoi that thi van toi an chip that, phai noi truoc khi bam Van moi
    const that = d.ghe.filter(x => !x.may || x.vao).length >= 2, vanToi = !g || g.done;
    const banTap = vanToi ? !that : g.mot;
    const bao = banTap ? 'Chưa đủ hai người thật: bàn tập, xong ván hoàn đủ chip.' : vanToi && (!g || g.mot) ? 'Đã đủ hai người thật: ván tới ăn thua chip thật.' : '';
    $('body').innerHTML = `<h2>Texas Hold'em</h2>${balance(d.chip)}
      <div class="tx-ban"><div class="tx-doi">${[1, 2, 3].map(r => ghe(d, r)).join('')}</div>
        <div class="tx-giua"><p class="tx-pot">${g ? `<img src="${chipAnh(10)}" alt=""><b>Pot ${fmt(pot)}</b>` : `<b>Mù ${gonMuc(Math.floor(d.muc / 2))}/${gonMuc(d.muc)}</b>`}</p>
          <div class="tx-chung">${[0, 1, 2, 3, 4].map(i => g?.chung[i] ? la(g.chung[i]) : oTrong).join('')}</div>
          <p class="tx-vong">${g ? `<span>${g.done ? 'Kết thúc' : VONG[g.vong]}</span> · <span>Mù ${gonMuc(Math.floor(d.muc / 2))}/${gonMuc(d.muc)}</span>` : ''}${banTap ? ' · <b>Bàn tập</b>' : ''}</p></div>
        <div class="tx-ghe tx-toi${thang(g, d.toi) && d.choi ? ' an' : ''}${c ? ' luot' : ''}${d.choi && g?.up[d.toi] ? ' kem' : ''}">
          <div class="tx-tay">${d.choi && tay ? tay.map(la).join('') : oTrong + oTrong}</div>
          <div class="tx-ten-toi"><p class="tx-ten">${!g || d.choi ? `${window.anhToi?.() ?? ''}<span>Bạn</span>` : `<span data-goc>${esc(x.ten)}</span>`}</p>
          <p class="tx-tt">${g && d.choi ? `${nhan(g, d.toi)}<span>Còn ${fmt(g.con[d.toi])}</span>${g.dat[d.toi] && !g.done ? `<b>Đặt ${fmt(g.dat[d.toi])}</b>` : ''}` : ''}</p>
          <p class="tx-tt">${g?.done && d.choi && g.ten[d.toi] ? `<b>${g.ten[d.toi]}</b>` : g?.up[d.toi] && d.choi ? '<b>Úp</b>' : ''}</p></div></div>
        <button class="pb-roi" id="pb-roi" type="button">Rời bàn</button></div>
      <div class="tx-duoi"><p class="msg" id="pb-msg" role="status">${nhac(d, loi)}<span id="pb-gio"></span></p><div class="tx-nut-day">${duoi}</div>${bao ? `<p class="rule">${bao}</p>` : ''}${LUAT()}</div>`;
    window.kmGhi?.('texas');
    $('pb-roi').onclick = () => { if (!choi || !d.choi || confirm(g.mot ? 'Rời bàn? Ván này được đánh tự động.' : 'Rời bàn? Ván này được đánh tự động, chip đặt vẫn tính.')) window.phongChung.gui('roi'); };
    if ($('pb-san')) $('pb-san').onclick = () => window.phongChung.gui('san');
    const dat = so => { to.so = so; $('tx-keo').value = so; $('tx-nut-to').textContent = chu(so); };
    if ($('tx-keo')) $('tx-keo').oninput = e => dat(+e.target.value);
    document.querySelectorAll('#body [data-so]').forEach(b => { b.onclick = () => dat(+b.dataset.so); });
    document.querySelectorAll('#body [data-tx]').forEach(b => { b.onclick = () => window.phongChung.gui('danh', { van: d.van, buoc: d.buoc, lenh: { viec: b.dataset.tx, ...(b.dataset.tx === 'to' && { so: to.so }) } }); });
    // Chi dien luc chia, luc mo them la chung va luc xong van
    const cg = cu?.van === d.van ? cu?.g : null;
    if (d.van && cu?.van !== d.van && choi && d.buoc === 0) { window.sfx?.('deal', .5); if (!still()) trongBody('.tx-ban .tx-tay .tx-la:not(.tx-trong)').forEach((e, i) => chiaBai(e, i * 90, { lat: false })); }
    else if (cg && g.chung.length > cg.chung.length) { window.sfx?.('deal', .5); if (!still()) trongBody('.tx-chung .tx-la:not(.tx-trong)').slice(cg.chung.length).forEach((e, i) => chiaBai(e, i * 140)); }
    else if (cg && d.buoc > cu.buoc) window.sfx?.(d.nk.at(-1)?.lenh.viec === 'up' ? 'pass' : 'chip');
  }
  function veSanh(d, loi) {
    const ds = d.muc ?? MUC;
    if (!ds.includes(muc)) muc = ds.filter(m => m <= muc).at(-1) ?? ds[0];
    $('body').innerHTML = `<h2>Texas Hold'em</h2>${balance(d.chip)}
      <div class="tx-ban"><div class="tx-giua"><div class="tx-chung">${[[14, 0], [13, 0], [12, 0], [11, 0], [10, 0]].map(la).join('')}</div><p class="tx-vong">Bàn chung bốn ghế</p></div></div>
      <div class="tx-duoi"><p class="msg" role="status">${esc(loi || d.tin || 'Chọn mức mù rồi vào bàn')}</p>
      <div class="tx-muc">${ds.map(s => `<button type="button" data-mu="${s}" aria-pressed="${s === muc}">${gonMuc(Math.floor(s / 2))}/${gonMuc(s)}</button>`).join('')}</div>
      <button class="go" id="pb-vao">Vào bàn</button><p class="rule">Mang vào nhiều nhất 100 mù lớn (${gonMuc(muc * 100)}), ít nhất 10. Phần không cược trả lại khi xong ván.</p><p class="rule">Chưa đủ hai người thật thì là bàn tập: xong ván hoàn đủ chip.</p>${LUAT()}</div>`;
    window.kmGhi?.('texas');
    document.querySelectorAll('#body [data-mu]').forEach(b => { b.onclick = () => { muc = +b.dataset.mu; try { localStorage.setItem('ov_texas_muc', muc); } catch {} window.phongChung.ve(); }; });
    $('pb-vao').onclick = () => window.phongChung.gui('vao', { muc });
  }
  const gio = giay => {
    const o = $('pb-gio'), nut = $('pb-san');
    if (o) { const t = giay > 0 && document.querySelector('#body [data-tx]:not([disabled])') ? ` · còn ${giay}s` : ''; if (o.textContent !== t) o.textContent = t; }
    if (nut) { const t = nut.dataset.chu + (giay > 0 ? ` · ${giay}s` : ''); if (nut.textContent !== t) nut.textContent = t; }
  };
  PLAY.texas = () => {
    if (window.phongChung.coPhong()) return window.phongChung.mo('texas', ve, gio);
    $('body').innerHTML = `<h2>Texas Hold'em</h2><p>Đăng nhập để vào bàn chung. Máy chủ chia bài và giữ chip.</p>${LUAT()}`;
  };
  if (typeof lobby === 'function') lobby();
})();
