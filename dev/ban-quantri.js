// Chi ban DEV: trang "Ban bai" trong quan tri. Danh sach ban, vao ghe may, xem bai, ep bai van sau, chon la sap ra, danh thay may.
(() => {
  const B = DEV_BAN;
  let ban = null, x = null, veDieu = '';
  // Lua chon dang soan: ghe nao dat mau hay la gi, la sap ra, la dang chon de danh
  let soan = { ghe: {}, dich: '0', rut: [] }, chonDanh = new Set(), dang = false;
  const la = c => `<span class="bq-la${c[1] > 1 ? ' do' : ''}">${esc(B.ten(c))}</span>`;
  const ds = l => l?.length ? l.map(la).join('') : '<small>chưa có</small>';
  const nutLa = (c, chon, data, tat) => `<button type="button" class="bq-la${c[1] > 1 ? ' do' : ''}" aria-pressed="${chon}" ${data}="${esc(c[0])}.${esc(c[1])}" ${tat ? 'disabled' : ''}>${esc(B.ten(c))}</button>`;
  const tuMa = s => s.split('.').map(Number);
  const bo52 = [0, 1, 2, 3].flatMap(s => [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 2].map(r => [r, s]));

  // Texas (phong choi chung cua DEV) va Xa Than khong nam trong GAMES cua trang nay: them dong dong / mo vao muc Tro choi
  window.TEN_BAN = { ...window.TEN_BAN, texas: "Texas Hold'em", xathan: 'Xạ Thần', bosslon: 'Boss Lớn', longhoni: 'Long Hổ Đại Chiến' };
  const veTro = pages.games;
  const dongTro = (id, nhom) => { const off = CFG.off.includes(id); return `<h3>${nhom}</h3><p><b>${window.TEN_BAN[id]}</b> <span class="st ${off ? '' : 'live'}">${off ? 'Tạm đóng' : 'Đang mở'}</span> <button data-game="${id}">${off ? 'Mở lại' : 'Tạm đóng'}</button></p>`; };
  pages.games = async () => `${await veTro()}${dongTro('texas', 'Phòng chơi chung (chỉ DEV)')}${dongTro('longhoni', 'Bàn chung chỉ DEV')}${dongTro('xathan', 'Trò bắn chỉ DEV')}${dongTro('bosslon', 'Trò bắn chỉ DEV')}`;

  const nav = document.createElement('button'); nav.dataset.page = 'ban'; nav.textContent = 'Bàn bài (DEV)';
  document.querySelector('nav').append(nav);
  pages.ban = async () => {
    veDieu = '';
    setTimeout(nhip);
    return '<div class="head"><h2>Bàn bài</h2></div><p class="hint">Chỉ có ở bản DEV. Mở một trò bài ở sảnh thì bàn hiện ở đây. Vào bàn là bạn ngồi vào một ghế máy còn trống.</p><div id="bqXem" aria-live="polite"></div><div id="bqChinh"></div>';
  };

  function veDs(list) {
    return table(['Trò', 'Người chơi', 'Ghế máy', 'Tình trạng', ''], list.map(b => `<tr><td><b>${esc(b.ten)}</b></td><td>${esc(b.nguoi)}</td>
      <td>${b.ghe.map(g => `${esc(g.ten)}: ${g.qt ? `<b>${esc(g.qt)}</b>` : 'máy'}`).join('<br>')}</td>
      <td>${b.ep ? '<span class="bq-ep">ĐANG ÉP BÀI</span>' : 'Bình thường'}</td><td><button class="main" data-bqvao="${esc(b.ban)}">Vào bàn</button></td></tr>`), 'Chưa có bàn bài nào đang mở.');
  }
  function veXem() {
    const { tt, info, toi } = x, toiGhe = x.ghe.find(g => g.i === toi);
    const tu = !!toiGhe?.tu, denLuot = info.danh && !tt.xong && tt.luot === toi;
    const the = i => {
      const g = x.ghe.find(g => g.i === i), l = tt.bai?.[i];
      return `<div class="card bq-ghe${i === toi ? ' toi' : ''}${info.danh && !tt.xong && tt.luot === i ? ' luot' : ''}"><b>${esc(info.ghe[i])}</b>
        <small>${i === 0 ? esc(x.nguoi) : g?.qt ? `quản trị ${esc(g.qt)}${info.danh ? g.tu ? ', tự đánh' : ', máy tự chơi' : ''}` : 'máy'}${tt.boLuot?.[i] ? ' · bỏ lượt' : ''}</small>
        <div>${info.la[i] || l?.length ? ds(l) : '<small>ghế này không cầm bài</small>'}</div>
        ${tt.phom?.[i]?.length ? `<div>Phỏm đã hạ: ${tt.phom[i].map(ds).join(' | ')}</div>` : ''}${tt.daDanh?.[i]?.length ? `<div>Đã đánh: ${ds(tt.daDanh[i])}</div>` : ''}</div>`;
    };
    let danh = '';
    if (info.danh) {
      const cong = `<div class="bq-hang"><b>Ghế ${esc(info.ghe[toi])}:</b><button data-bqche="1" class="${tu ? 'main' : ''}" aria-pressed="${tu}">Tự đánh</button><button data-bqche="0" class="${tu ? '' : 'main'}" aria-pressed="${!tu}">Máy tự chơi</button></div>`;
      let nuoc = '';
      if (B.TRO[x.tro].datTruoc) {
        if (tu) nuoc = tt.xong || !tt.ma ? '<p class="hint">Chờ người chơi chia bài. Có bài rồi thì chọn theo hay úp trước khi người chơi đi.</p>'
          : [['theo', 'theo gà'], ['to', 'tố']].map(([khi, ten], k) => { const c = x.chon?.[khi];
            return `<div class="bq-hang"><b>Nếu người chơi ${ten}:</b>${[['theo', 'Theo', c === true], ['up', 'Úp', c === false], ['may', `Để máy (${tt.mayTheo?.[toi - 1]?.[k] ? 'theo' : 'úp'})`, c == null]].map(([v, t, chon]) => `<button data-bqlg="${khi}.${v}" class="${chon ? 'main' : ''}" aria-pressed="${chon}">${t}</button>`).join('')}</div>`; }).join('')
            + '<p class="hint">Người chơi đi là ván xong ngay. Chưa chọn thì máy của ghế này quyết.</p>';
      } else if (tu && denLuot && tt.hoi) {
        nuoc = `<p class="ok">Ghế của bạn có báo Sâm không?${tt.han != null ? ` (còn ${Math.ceil(tt.han / 1000)} giây, hết giờ máy trả lời hộ)` : ''}${x.nuocCho ? ' Đã gửi, đang chờ bàn nhận' : ''}</p>
          <div>${ds(tt.bai[toi])}</div><div class="bq-hang"><button class="main" data-bqnuoc="bao">Báo Sâm</button><button data-bqnuoc="khong">Không báo</button></div>`;
      } else if (tu && denLuot) {
        const han = tt.han != null ? ` (còn ${Math.ceil(tt.han / 1000)} giây, hết giờ máy đánh hộ)` : '';
        chonDanh = new Set([...chonDanh].filter(k => tt.bai[toi].some(c => c.join('.') === k)));
        const tay = tt.bai[toi].slice().sort((a, b) => (a[0] === 2 ? 15 : a[0]) - (b[0] === 2 ? 15 : b[0]) || a[1] - b[1]);
        const boc = x.tro === 'phom' && tt.buoc === 'take';
        nuoc = `<p class="ok">Tới lượt bạn${han}${x.nuocCho ? '. Đã gửi, đang chờ bàn nhận' : ''}</p>
          ${boc ? `<div class="bq-hang"><button class="main" data-bqnuoc="boc">Bốc nọc</button><button data-bqnuoc="an" ${tt.an ? '' : 'disabled'}>Ăn</button></div>`
          : `<div>${tay.map(c => nutLa(c, chonDanh.has(c.join('.')), 'data-bqtay', x.tro === 'phom' && !tt.duocDanh.some(d => B.khoa(d) === B.khoa(c)))).join('')}</div>
            <div class="bq-hang"><button class="main" data-bqnuoc="danh" ${chonDanh.size ? '' : 'disabled'}>Đánh</button>${x.tro === 'phom' ? '' : `<button data-bqnuoc="bo" ${tt.giua?.length ? '' : 'disabled'}>Bỏ lượt</button>`}</div>`}`;
      }
      danh = cong + nuoc;
    } else danh = `<p class="hint">Nhà cái đánh theo luật cố định nên không có nước để chọn. Bạn xem bài${info.rut ? ' và chọn lá sắp ra' : info.la.some(Boolean) ? ' và ép bài ván sau' : ''}.</p>`;
    return `<div class="bq-hang"><button data-bqra>← Rời bàn</button><b>${esc(x.ten)}</b><span>người chơi ${esc(x.nguoi)}</span>${x.ep ? '<span class="bq-ep">BÀN ĐANG ÉP BÀI</span>' : ''}</div>
      ${tt.loi ? `<p class="err">${esc(tt.loi)}</p>` : ''}${danh}
      ${tt.giua?.length ? `<p>Trên bàn: ${ds(tt.giua)}</p>` : ''}${tt.ke?.length ? `<p>Sắp ra theo thứ tự: ${ds(tt.ke)}${tt.noc != null ? ` <small>nọc còn ${+tt.noc}</small>` : ''}</p>` : ''}
      ${info.ghe.map((_, i) => the(i)).join('')}
      ${x.dat ? `<p><span class="bq-ep">Ván sau đã đặt</span> bởi ${esc(x.dat.qt)}: ${Object.entries(x.dat.ghe).map(([i, v]) => `${esc(info.ghe[i])}: ${v.mau ? esc(info.mau[v.mau]) : ds(v.la)}`).join('; ')}</p>` : ''}
      ${x.rut.length ? `<p><span class="bq-ep">Lá sắp ra đã chọn</span> ${ds(x.rut)}</p>` : ''}
      ${x.nk.length ? `<h3>Diễn biến</h3><p class="hint">${x.nk.slice(-8).reverse().map(esc).join('<br>')}</p>` : ''}`;
  }
  // Khung dieu chinh chi ve lai khi bam, de nhip khong lam mat lua chon
  function veChinh() {
    const o = $('bqChinh');
    if (!o) return;
    if (!ban || !x) return void (o.innerHTML = '');
    const { info } = x, mau = Object.entries(info.mau);
    const opt = chon => `<option value="">Ngẫu nhiên</option>${mau.map(([k, t]) => `<option value="${k}" ${chon === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}`;
    const dich = +soan.dich, tay = soan.ghe[dich]?.la || [], dung = new Set(Object.entries(soan.ghe).filter(([i]) => +i !== dich).flatMap(([, v]) => v.la || []).map(B.khoa));
    const gheChon = info.ghe.map((_, i) => i).filter(i => info.la[i]);
    o.innerHTML = `${gheChon.length ? `<h3>Ép bài ván sau</h3>
      ${mau.length ? `<div class="bq-hang">${info.may.length > 1 ? `<label>Tất cả máy<select data-bqall>${opt('')}</select></label>` : ''}${info.may.filter(i => info.la[i]).map(i => `<label>${esc(info.ghe[i])}<select data-bqmau="${i}">${opt(soan.ghe[i]?.mau)}</select></label>`).join('')}</div>` : ''}
      <div class="bq-hang"><label>Hoặc tự chọn lá cho<select data-bqdich>${gheChon.map(i => `<option value="${i}" ${i === dich ? 'selected' : ''}>${esc(info.ghe[i])} (tối đa ${info.la[i]} lá)</option>`).join('')}</select></label></div>
      <div class="bq-luoi">${bo52.map(c => nutLa(c, tay.some(d => B.khoa(d) === B.khoa(c)), 'data-bqla', dung.has(B.khoa(c)) || !info.la[dich])).join('')}</div>
      <div class="bq-hang"><button class="main" data-bqdat>Đặt cho ván sau</button><button data-bqbo>Bỏ ép</button></div>` : ''}
      ${info.rut ? `<h3>${esc(info.rut)}</h3><p class="hint">Bấm theo thứ tự muốn ra, tối đa 8 lá. Lá còn lại vẫn ngẫu nhiên.</p>
      <div class="bq-luoi">${bo52.map(c => nutLa(c, soan.rut.some(d => B.khoa(d) === B.khoa(c)), 'data-bqrut')).join('')}</div>
      <p>Đang chọn: ${ds(soan.rut)}</p><div class="bq-hang"><button class="main" data-bqdatrut>Đặt lá sắp ra</button></div>` : ''}`;
  }
  function ve() {
    const o = $('bqXem');
    if (!o || !x) return;
    const s = veXem();
    if (s !== veDieu) o.innerHTML = veDieu = s;
  }
  function veBoDi(msg) { ban = x = null; veDieu = ''; soan = { ghe: {}, dich: '0', rut: [] }; chonDanh.clear(); veChinh(); if (msg) note(msg, true); }

  let roiCho = null; // ban dang ngoi, de tra ghe khi chuyen sang trang khac
  async function nhip() {
    if (document.body.className === 'out') return;
    if (page !== 'ban') { if (roiCho) { const b = roiCho; roiCho = null; veBoDi(); api('ban/ra', { ban: b }).catch(() => {}); } return; }
    const o = $('bqXem');
    if (!o || dang) return;
    dang = true;
    try {
      if (!ban) { const s = veDs((await api('ban/ds')).list); if (!ban && s !== veDieu && $('bqXem')) $('bqXem').innerHTML = veDieu = s; }
      else {
        const id = ban, moi = await api('ban/xem?ban=' + encodeURIComponent(id));
        if (ban !== id) return;
        const dau = !x; x = moi; ve(); if (dau) veChinh();
      }
    } catch (e) { if (ban) { roiCho = null; veBoDi(e.message); } } finally { dang = false; }
  }
  setInterval(nhip, 800);

  async function gui(path, body, ok) {
    try { await api(path, body); if (ok) note(ok); await nhip(); } catch (e) { note(e.message, true); }
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.page && b.dataset.page !== 'ban') return void setTimeout(nhip);
    const d = b.dataset;
    if (d.bqvao) {
      try { await api('ban/vao', { ban: d.bqvao }); ban = roiCho = d.bqvao; x = null; veDieu = ''; dang = false; await nhip(); } catch (y) { note(y.message, true); }
    } else if ('bqra' in d) { const id = ban; roiCho = null; veBoDi(); await gui('ban/ra', { ban: id }); }
    else if (!ban || !x) return;
    else if (d.bqche) await gui('ban/che', { ban, tu: d.bqche === '1' });
    else if (d.bqlg) { const [khi, viec] = d.bqlg.split('.'); await gui('ban/nuoc', { ban, ma: x.tt.ma, khi, viec }); }
    else if (d.bqtay) { if (x.tro === 'phom') chonDanh = new Set([d.bqtay]); else chonDanh.has(d.bqtay) ? chonDanh.delete(d.bqtay) : chonDanh.add(d.bqtay); ve(); }
    else if (d.bqnuoc) { await gui('ban/nuoc', { ban, ma: x.tt.ma, viec: d.bqnuoc, la: d.bqnuoc === 'danh' ? [...chonDanh].map(tuMa) : null }); chonDanh.clear(); }
    else if (d.bqla) {
      const i = +soan.dich, c = tuMa(d.bqla), tay = soan.ghe[i]?.la || [], co = tay.findIndex(y => B.khoa(y) === B.khoa(c));
      if (co >= 0) tay.splice(co, 1); else if (tay.length < x.info.la[i]) tay.push(c); else return note(`Ghế này tối đa ${x.info.la[i]} lá.`, true);
      if (tay.length) soan.ghe[i] = { la: tay }; else delete soan.ghe[i];
      veChinh();
    } else if (d.bqrut) {
      const c = tuMa(d.bqrut), co = soan.rut.findIndex(y => B.khoa(y) === B.khoa(c));
      if (co >= 0) soan.rut.splice(co, 1); else if (soan.rut.length < 8) soan.rut.push(c); else return note('Tối đa 8 lá.', true);
      veChinh();
    } else if ('bqdat' in d) await gui('ban/dat', { ban, ghe: soan.ghe }, 'Đã đặt cho ván sau.');
    else if ('bqbo' in d) { soan.ghe = {}; soan.rut = []; veChinh(); await gui('ban/dat', { ban, ghe: null }, 'Đã bỏ ép bài.'); }
    else if ('bqdatrut' in d) await gui('ban/rut', { ban, la: soan.rut }, 'Đã đặt lá sắp ra.');
  });
  document.addEventListener('change', e => {
    const d = e.target.dataset, v = e.target.value;
    if (!ban || !x || !d) return;
    if ('bqdich' in d) soan.dich = v;
    else if ('bqmau' in d) { if (v) soan.ghe[d.bqmau] = { mau: v }; else delete soan.ghe[d.bqmau]; }
    else if ('bqall' in d) for (const i of x.info.may.filter(i => x.info.la[i])) { if (v) soan.ghe[i] = { mau: v }; else delete soan.ghe[i]; }
    else return;
    veChinh();
  });
})();
