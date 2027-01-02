// Cac trang quan tri mo rong: nguoi choi, ti le tra, tai khoan may, doi thuong, quang cao (bao cao o admin-bc.js). Nap sau admin.js, may chu: quantri.js.
const QT = (() => {
  const DV = { chip: 'chip', diem: 'điểm' }, dau = n => (n > 0 ? '+' : '') + num(n), khoa = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  const pt = (x, le = 2) => (x * 100).toFixed(le).replace('.', ',') + '%', muc = m => m == null ? 'Mặc định' : String(m).replace('.', ',') + '%';
  const tien = n => Math.round(n / 1000).toLocaleString('vi-VN') + ' đ'; // may chu giu bang phan nghin dong
  const may = p => p.loai === 'may' ? '<span class="nhanmay">Máy</span>' : '', lech = n => `<span class="${n ? 'am' : ''}">${n ? `⚠ ${dau(n)}` : 'Khớp'}</span>`;
  const so = x => `<td class="so">${x}</td>`, bang = (h, r, e) => table(h, r, e).replace(/<th>([^<]*)\|<\/th>/g, '<th class="so">$1</th>').replace(/data-l="([^"]*)\|"/g, 'data-l="$1"'); // ten cot ket thuc bang | la cot so
  const VIEC = { cong: 'Cộng', tru: 'Trừ', dat: 'Đặt đúng', chuyendi: 'Chuyển đi', chuyenden: 'Nhận chuyển', doithuong: 'Đổi thưởng', capmay: 'Cấp cho máy', lech: 'Xác nhận lệch' };
  const TIN = 'Chip chỉ dùng để chơi, không có giá trị tiền. Bàn Casino Live do máy chủ tính. Ví và các trò còn lại do trình duyệt gửi về máy chủ, nên số của người thật chỉ đáng tin tới mức đó. Phần không giải thích được sẽ hiện là lệch.';
  const hop = document.createElement('dialog'); hop.id = 'qdlg'; hop.innerHTML = '<div id="qbody"></div>'; document.body.append(hop);
  const mo = (h, rong) => { $('qbody').innerHTML = h; hop.className = rong ? 'rong' : ''; if (!hop.open) hop.showModal(); hop.scrollTop = 0; };

  // Gui bieu mau: khoa chong ap hai lan giu nguyen khi gui lai, doi khi sua noi dung
  function gui(form, path, body, xong) {
    let key = khoa(); form.addEventListener('input', () => { key = khoa(); });
    form.onsubmit = async e => {
      e.preventDefault(); const b = form.querySelector('button:not([type=button])'), loi = form.querySelector('.err'); if (b.disabled) return;
      b.disabled = true; loi.textContent = '';
      try { const r = await api(path, { key, ...(form.elements.reason ? { reason: form.elements.reason.value } : {}), ...body(form.elements) }); key = khoa(); await xong(r); } catch (x) { loi.textContent = x.message; } finally { b.disabled = false; }
    };
  }
  const lyDo = '<label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><p class="err" role="alert"></p>';

  // ===== Nguoi choi =====
  let loc = { q: '', loai: '', tt: '', xep: '' };
  const chon = (n, o, v) => `<select name="${n}">${Object.entries(o).map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  pages.players = async () => {
    const r = await api(`qt/nguoi?trang=${from}&${new URLSearchParams(loc)}`);
    return `<div class="head"><h2>Người chơi</h2></div><form class="loc" data-loc><label class="rong">Tìm theo tên<input type="search" name="q" maxlength="40" value="${esc(loc.q)}"></label><label>Loại${chon('loai', { '': 'Tất cả', nguoi: 'Người thật', may: 'Máy' }, loc.loai)}</label><label>Trạng thái${chon('tt', { '': 'Tất cả', mo: 'Bình thường', khoa: 'Đang khóa', lech: 'Lệch sổ' }, loc.tt)}</label><label>Sắp xếp${chon('xep', { '': 'Mới hoạt động', chip: 'Nhiều chip', it: 'Ít chip', moi: 'Mới đăng ký', ten: 'Tên A-Z' }, loc.xep)}</label><button class="main">Lọc</button></form>
      ${bang(['Tên', 'Chip|', 'Điểm|', 'Ván|', 'Sổ', 'Lần cuối', ''], r.list.map(p => `<tr><td><b>${esc(p.name)}</b>${may(p)}${p.locked ? '<small class="del">Đang khóa</small>' : ''}</td>${so(num(p.chip))}${so(num(p.diem))}${so(num(p.van))}<td>${lech(p.lech)}</td><td>${when(p.seen)}</td><td><button data-player="${p.id}">Xem và chỉnh</button></td></tr>`), 'Không có tài khoản nào khớp bộ lọc.')}${pager(from > 0, r.more)}`;
  };
  openPlayer = async (id, msg = '') => {
    const [p, c] = await Promise.all([api('player?id=' + id), api('qt/chitiet?id=' + id)]), dong = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`, diem = p.free + p.paid;
    $('pbody').innerHTML = `<h2>${esc(p.name)}${may(c)}</h2><p class="ok" role="status">${esc(msg)}</p>
      ${table([], [dong('Trạng thái', p.locked ? '<b class="am">Đang khóa</b>' : 'Bình thường'), dong('Chip', num(p.chip) + (c.cho ? ` (và ${num(c.cho)} trong ván dở)` : '') + (c.live ? ` (và ${num(c.live)} ở bàn Casino Live)` : '')), dong('Điểm dùng được', num(diem)), dong('Điểm khóa', num(p.lockedPoints)), dong('Số ván', num(p.played)), dong('Đăng ký', when(p.created)), dong('Lần cuối', when(p.seen)), dong('Đối chiếu sổ', c.lech || c.lechDiem ? `${lech(c.lech)} chip, ${lech(c.lechDiem)} điểm` : 'Khớp')])}
      <form id="qchinh"><h3>Chỉnh chip hoặc điểm</h3><div class="chon3">${[['cong', 'Cộng'], ['tru', 'Trừ'], ['dat', 'Đặt đúng số']].map(([v, t], i) => `<label><input type="radio" name="viec" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div>
        <div class="two"><label>Loại<select name="dv"><option value="chip">Chip</option><option value="diem">Điểm</option></select></label><label>Số lượng<input name="so" type="number" inputmode="numeric" step="1" min="0" max="1000000000" required></label></div><p class="sau" role="status"></p>${lyDo}<div class="acts"><button class="main">Áp dụng</button></div></form>
      <details><summary>Chuyển sang tài khoản khác</summary><form id="qchuyen"><label>Tìm tài khoản nhận<input type="search" name="tim" maxlength="40" autocomplete="off" placeholder="Gõ tên rồi chọn bên dưới"></label><label>Tài khoản nhận<select name="den" required></select></label>
        <div class="two"><label>Loại<select name="dv"><option value="chip">Chip</option><option value="diem">Điểm</option></select></label><label>Số lượng<input name="so" type="number" inputmode="numeric" step="1" min="1" max="1000000000" required></label></div>${lyDo}<div class="acts"><button class="main">Chuyển</button></div></form></details>
      ${c.lech || c.lechDiem ? `<details><summary>Xác nhận phần lệch sổ</summary><form id="qlech"><p class="hint">Ghi phần lệch vào sổ để tổng khớp lại. Số dư của người chơi không đổi.</p>${lyDo}<div class="acts"><button class="main">Xác nhận lệch</button></div></form></details>` : ''}
      <details ${c.so.length ? 'open' : ''}><summary>Sổ chỉnh số dư (${c.so.length === 30 ? '30 dòng mới nhất' : c.so.length})</summary>${bang(['Lúc', 'Việc', 'Trước|', 'Sau|', 'Ai, lý do'], c.so.map(s => `<tr><td class="nw">${when(s.at)}</td><td>${VIEC[s.viec] ?? esc(s.viec)}<small>${dau(s.so)} ${DV[s.dv]}</small></td>${so(num(s.truoc))}${so(num(s.sau))}<td>${esc(s.ai)}<small>${esc(s.lydo)}</small></td></tr>`), 'Chưa có lần chỉnh nào.')}</details>
      <details><summary>Nguồn chip và điểm</summary>${bang(['Nguồn', 'Nhận|', 'Trừ|'], c.nguon.map(n => `<tr><td>${esc(n.nguon)}<small>${DV[n.dv]}</small></td>${so(num(n.vao))}${so(num(n.ra))}</tr>`), 'Chưa có gì.')}</details>
      <details><summary>Theo trò</summary>${bang(['Trò', 'Đặt|', 'Trả|', 'Thua (âm là thắng)|', 'Ván|'], c.tro.map(t => `<tr><td>${esc(gameName(t.tro))}</td>${so(num(t.dat))}${so(num(t.tra))}${so(num(t.dat - t.tra))}${so(num(t.van))}</tr>`), 'Chưa chơi ván nào từ khi có sổ.')}</details>
      <details><summary>${p.locked ? 'Mở khóa' : 'Khóa'} tài khoản</summary><form id="qkhoa"><p class="hint">${p.locked ? 'Người chơi đăng nhập lại được ngay.' : 'Người chơi bị đăng xuất ngay và không đăng nhập được cho tới khi mở khóa. Số dư giữ nguyên.'}</p>${lyDo}<div class="acts"><button class="${p.locked ? 'main' : 'del'}">${p.locked ? 'Mở khóa' : 'Khóa tài khoản'}</button></div></form></details>
      <div class="acts" style="margin-top:14px"><button type="button" data-close>Đóng</button></div>`;
    const lai = m => { render(); return openPlayer(id, m); }, f = $('qchinh'), x = f.elements;
    const sau = () => { const t = x.dv.value === 'chip' ? p.chip : diem, n = +x.so.value, v = x.viec.value, s = v === 'cong' ? t + n : v === 'tru' ? t - n : n; f.querySelector('.sau').innerHTML = x.so.value === '' ? '' : s < 0 ? `<span class="am">Chỉ có ${num(t)} ${DV[x.dv.value]}, không trừ được.</span>` : `${num(t)} → <b>${num(s)}</b> ${DV[x.dv.value]}`; };
    f.addEventListener('input', sau); f.addEventListener('change', sau);
    gui(f, 'qt/chinh', x => ({ id, viec: x.viec.value, dv: x.dv.value, so: +x.so.value }), r => lai(r.trung ? 'Lệnh này đã áp dụng từ trước, không áp lần nữa.' : `Đã chỉnh: ${num(r.truoc)} → ${num(r.sau)}.`));
    const g = $('qchuyen'); let hen;
    const tim = async () => { try { const l = (await api('qt/nguoi?q=' + encodeURIComponent(g.elements.tim.value))).list.filter(y => y.id !== id); g.elements.den.innerHTML = l.map(y => `<option value="${y.id}">${esc(y.name)}${y.loai === 'may' ? ' (Máy)' : ''} · ${num(y.chip)} chip</option>`).join(''); } catch {} };
    g.closest('details').ontoggle = () => { if (!g.elements.den.options.length) tim(); }; g.elements.tim.oninput = () => { clearTimeout(hen); hen = setTimeout(tim, 250); };
    gui(g, 'qt/chuyen', x => ({ tu: id, den: +x.den.value, dv: x.dv.value, so: +x.so.value }), r => lai(r.trung ? 'Lệnh này đã áp dụng từ trước, không áp lần nữa.' : 'Đã chuyển và ghi sổ hai bên.'));
    if ($('qlech')) gui($('qlech'), 'qt/lech', () => ({ id }), () => lai('Đã ghi phần lệch vào sổ.'));
    gui($('qkhoa'), 'player/lock', () => ({ id, locked: !p.locked }), () => lai(p.locked ? 'Đã mở khóa.' : 'Đã khóa và đăng xuất người chơi này.'));
    if (!$('pdlg').open) $('pdlg').showModal(); $('pdlg').scrollTop = 0;
  };

  // ===== Ti le tra =====
  let tl = null, doi = {};
  const khoangTi = c => { const v = c.map(x => x[1]), a = Math.min(...v), b = Math.max(...v); return b - a < .0005 ? pt(b) : `${pt(a)} đến ${pt(b)}`; };
  const cuaChu = c => c.map(([n, v]) => `${esc(n)}: <b>${pt(v)}</b>`).join(' · ');
  const thanh = () => { const n = Object.keys(doi).length; $('tlLuu').hidden = !n; $('tlLuu').querySelector('span').textContent = `${n} trò có mức mới, chưa lưu`; };
  pages.tile = async () => {
    tl = await api('qt/tile'); doi = {};
/*{DEV*/    km = await api('qt/kmtile').catch(() => null); if (km) km = { ...km, tk: await api('qt/tk') };
/*LIVE:}*/    return `<div class="head"><h2>Tỉ lệ trả thưởng</h2></div><p class="luu-y">Mức trả là phần chip trung bình trả lại trên 100 chip đặt. Mức áp chung cho mọi người chơi, không theo người, số dư hay thắng thua. Bảng trả thưởng trong trò tự đổi theo. Ván đang dở giữ mức lúc bắt đầu, người đang mở trò thấy mức mới khi mở lại.</p>
      <form class="loc" data-moitro><label>Mức cho mọi trò (%)<input name="m" type="number" min="${tl.gioiHan.min}" max="${tl.gioiHan.max}" step="${tl.gioiHan.buoc}" placeholder="${tl.gioiHan.min} đến ${tl.gioiHan.max}" required></label><button>Điền cho mọi trò</button><button type="button" data-qt="tlve">Mọi trò về mặc định</button></form>
      ${table(['Trò', 'Đang chạy', 'Tỉ lệ thật', 'Mức mới (%)', ''], Object.keys(tl.bang).map(id => `<tr data-tro="${id}"><td><b>${esc(gameName(id))}</b>${tl.buoc?.includes?.(id) ? '<small>Trò nhiều bước: mức tính cho mỗi bước</small>' : ''}${Object.keys(tl.muc).some(k => k.startsWith(`ca:${id}:`)) ? '<small>Có cá chỉnh riêng ở mục Cá bắn</small>' : ''}${tl.muc[`hu:${id}`]?.bat ? '<small>Đang bật hũ, xem mục Nổ hũ</small>' : ''}</td><td><span class="st ${tl.muc[id] ? 'live' : ''}">${muc(tl.muc[id])}</span></td><td>${khoangTi(tl.bang[id])}</td>
        <td><div class="muc"><input type="number" data-muc="${id}" aria-label="Mức mới của ${esc(gameName(id))}" min="${tl.gioiHan.min}" max="${tl.gioiHan.max}" step="${tl.gioiHan.buoc}" value="${tl.muc[id] ?? ''}" placeholder="Mặc định"></div><div class="xem" role="status"></div></td><td><button data-qt="tlxem" data-id="${id}">Xem trước</button> <button data-qt="tlmd" data-id="${id}">Mặc định</button></td></tr>`), '')}
      <div class="thanhluu" id="tlLuu" hidden><span></span><div class="acts"><button data-qt="tlbo">Bỏ thay đổi</button><button class="main" data-qt="tlluu">Xem lại và lưu</button></div></div>
      ${/*{DEV*/km ? kmHtml() : ''/*LIVE:''}*/}
      <h3>Trò không chỉnh được</h3>${table(['Trò', 'Lý do'], Object.entries(tl.khong).map(([id, l]) => `<tr><td><b>${esc(gameName(id))}</b><small>Không chỉnh được</small></td><td class="long">${esc(l)}</td></tr>`), '')}
      <h3>Lịch sử đổi</h3>${table(['Lúc', 'Trò', 'Đổi', 'Ai, lý do'], tl.lichsu.map(h => `<tr><td class="nw">${when(h.at)}</td><td>${esc(gameName(h.tro))}</td><td>${muc(h.truoc)} → <b>${muc(h.sau)}</b></td><td>${esc(h.ai)}<small>${esc(h.lydo)}</small></td></tr>`), 'Chưa đổi lần nào, mọi trò đang chạy mức mặc định.')}`;
  };
/*{DEV*/let km = null; // khuyen mai giam ti le tra (dev/kmtile.js), chi ban DEV
  const tile0 = pages.tile; pages.tile = async () => (await tile0()).replace('không theo người, số dư hay thắng thua.', s => s + (km ? ' Ngoại lệ ở bản DEV: tài khoản có tỉ lệ trả riêng, và người đang nhận khuyến mãi nạp khi bật giảm tỉ lệ trả, hai mục ở cuối trang này.' : ''));
  const kmDoi = d => d > 0 ? `giảm ${num(d)} điểm` : d < 0 ? `tăng ${num(-d)} điểm` : 'không đổi';
  // Tro nhieu cua, ban ca co loai chinh rieng: khoang [thap, cao]. Dem La: phe chi cat chip thang, khong phai ti le tra
  const kmMuc = (x, v, k) => x.tro === 'demla' ? `Phế ${num(100 - v)}% trên chip thắng` : k && k[0] !== k[1] ? `${num(k[0])}% đến ${num(k[1])}% tùy ${x.loai}` : `${num(k ? k[0] : v)}%`;
  const kmGiam = x => { if (x.tro === 'demla') return 'phế ' + kmDoi(-x.giam); const [a, b] = x.giamKhoang ?? [x.giam, x.giam]; return a === b ? kmDoi(a) : `${b <= 0 ? `tăng ${num(-b)} đến ${num(-a)}` : `giảm ${num(a)} đến ${num(b)}`} điểm tùy ${x.loai}`; };
  const kmKhong = r => [...r.khong, ...r.bang.filter(x => !x.giam).map(x => x.tro)].map(id => esc(gameName(id))).join(', '); // khong co mot muc co dinh, hoac da cham san, tran
  // Tro doi khac so diem da dat: lam tron luoi 0,5 hoac cham san, tran
  const kmBangHtml = r => `<p><b>Không đổi tỉ lệ ở:</b> ${kmKhong(r) || 'không trò nào'}. Bàn cá và Casino Live cũng áp.</p>${table(['Trò', 'Tỉ lệ chung', 'Khi nhận khuyến mãi', 'Thật sự'], r.bang.filter(x => x.giam).map(x => `<tr><td><b>${esc(gameName(x.tro))}</b></td><td>${kmMuc(x, x.chung, x.khoang)}</td><td>${kmMuc(x, x.moi, x.khoangMoi)}</td><td>${kmGiam(x)}</td></tr>`), 'Điểm đang là 0, không trò nào đổi.')}`;
  const kmHtml = () => `<h3>Khuyến mãi nạp: giảm tỉ lệ trả</h3><p class="luu-y">Chỉ áp cho người chơi đang nhận khuyến mãi nạp, không áp cho mọi người. Điểm dương làm giảm tỉ lệ trả của người đó, điểm âm thì tăng (trừ Tiến Lên, Đếm Lá, Phỏm). Số giảm thật có thể khác số điểm đã đặt: mức mới làm tròn về bước 0,5 và không xuống dưới ${num(km.san)}%. Người có tỉ lệ riêng thì tính từ tỉ lệ riêng đó. Người đó thấy tỉ lệ thật của mình ngay dưới luật trò. Riêng Đếm Lá chỉ đổi phế trên chip thắng nên ghi theo mức phế, tỉ lệ trả đổi ít hơn số điểm.</p>
    <details><summary>${km.kmTile.bat ? 'Đang bật' : 'Đang tắt'}, ${num(km.kmTile.diem)} điểm: từng trò đổi bao nhiêu, trò nào không đổi</summary>${kmBangHtml(km)}</details>
    <form class="loc" data-kmform><label><input type="checkbox" name="bat" ${km.kmTile.bat ? 'checked' : ''}> Bật</label><label>Điểm (từ ${-km.gioiHan.max} đến ${km.gioiHan.max})<input name="diem" type="number" min="${-km.gioiHan.max}" max="${km.gioiHan.max}" step="${km.gioiHan.buoc}" value="${km.kmTile.diem}" required></label><button type="button" data-qt="kmxem">Xem lại và lưu</button></form>${tkHtml()}`;
  // Ti le rieng tung tai khoan (chi cho tro co muc co dinh): dat ma tai khoan, tro, muc; de trong thi tra ve muc chung
  const tkHtml = () => `<h3>Tỉ lệ trả riêng từng tài khoản</h3><p class="luu-y">Chỉ chỉnh được trò có một mức cố định. Để trống mức để trả về tỉ lệ chung của trò. Tài khoản có tỉ lệ riêng thấy tỉ lệ thật của mình ngay dưới luật trò.</p>
    <form class="loc" data-tkform><label>Mã tài khoản<input name="pid" type="number" min="1" step="1" required></label><label>Trò<select name="tro">${Object.keys(km.tk.mac).filter(id => km.tk.mac[id] != null).map(id => `<option value="${id}">${esc(gameName(id))}</option>`).join('')}</select></label><label>Mức (85 đến 99, lẻ 0,5)<input name="muc" type="number" min="85" max="99" step="0.5" placeholder="Theo tỉ lệ chung"></label><button type="button" data-qt="tkxem">Xem lại và lưu</button></form>
    ${table(['Tài khoản', 'Trò', 'Mức riêng'], km.tk.tk.map(x => `<tr><td>#${x.pid}</td><td>${esc(gameName(x.tro))}</td><td>${muc(x.muc)}</td></tr>`), 'Chưa tài khoản nào có mức riêng.')}`;
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-qt="tkxem"]'); if (t) {
      const f = t.closest('form'); if (!f.reportValidity()) return;
      const pid = +f.elements.pid.value, tro = f.elements.tro.value, muc = f.elements.muc.value === '' ? null : +f.elements.muc.value;
      mo(`<h2>Lưu tỉ lệ trả riêng</h2><p>Tài khoản #${pid}, ${esc(gameName(tro))}: ${muc === null ? 'trả về tỉ lệ chung' : `đặt ${num(muc)}%`}. Các tài khoản khác không đổi.</p><form id="tkf">${lyDo}<div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu</button></div></form>`);
      gui($('tkf'), 'qt/tk', () => ({ pid, tro, muc }), () => { hop.close(); note('Đã lưu tỉ lệ trả riêng.'); return render(); });
      return;
    }
    const b = e.target.closest('[data-qt="kmxem"]'); if (!b) return;
    const f = b.closest('form'); if (!f.reportValidity()) return;
    const bat = f.elements.bat.checked, diem = +f.elements.diem.value, cu = km.kmTile;
    if (bat === cu.bat && diem === cu.diem) return note('Mức mới giống mức đang chạy.', true);
    let r = null; if (bat) try { r = await api('qt/kmtile?diem=' + diem); } catch (x) { return note(x.message, true); }
    mo(`<h2>Lưu khuyến mãi giảm tỉ lệ trả</h2>${bat ? `<p>Bật ${num(diem)} điểm: chỉ người đang nhận khuyến mãi nạp bị đổi tỉ lệ trả, như bảng dưới. Người khác không đổi.</p>${kmBangHtml(r)}` : '<p>Tắt: không ai bị đổi tỉ lệ trả vì khuyến mãi.</p>'}<form id="kmf">${lyDo}<div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu</button></div></form>`);
    gui($('kmf'), 'qt/kmtile', () => ({ bat, diem }), () => { hop.close(); note('Đã lưu khuyến mãi giảm tỉ lệ trả.'); return render(); });
  });
  /*LIVE:}*/  function datMuc(id, v) { // v: chuoi trong o nhap
    const i = document.querySelector(`[data-muc="${id}"]`), m = v === '' ? null : +v; i.value = v; if (m === (tl.muc[id] ?? null)) delete doi[id]; else doi[id] = m;
    i.closest('tr').classList.toggle('doi', id in doi); i.closest('tr').querySelector('.xem').textContent = ''; thanh();
  }
  async function xemTile(id) {
    const i = document.querySelector(`[data-muc="${id}"]`), o = i.closest('tr').querySelector('.xem'); if (!i.reportValidity()) return;
    if (i.value === '') { o.innerHTML = `Mặc định. ${cuaChu(tl.macdinh[id])}`; return; }
    o.textContent = 'Đang tính và chơi thử…';
    const r = await api('qt/tile/xem', { id, muc: +i.value }); o.innerHTML = `Công thức: ${cuaChu(r.cua)}${r.thu ? `<br>Máy chơi thử ${num(r.thu.van)} ván: <b>${pt(r.thu.ti)}</b> (sai số khoảng ±${pt(r.thu.sai)})` : ''}`;
  }
  async function luuTile() {
    const sai = [...document.querySelectorAll('[data-muc]')].find(i => !i.checkValidity()); if (sai) return sai.reportValidity();
    const d = { ...doi }, b = (await api('qt/tile/bang', { doi: d })).bang;
    mo(`<h2>Lưu mức trả mới</h2><p>Áp ngay cho mọi người chơi.</p>${table(['Trò', 'Đổi', 'Tỉ lệ thật sau khi đổi'], Object.keys(d).map(id => `<tr><td><b>${esc(gameName(id))}</b></td><td>${muc(tl.muc[id])} → <b>${muc(d[id])}</b></td><td>${khoangTi(b[id])}</td></tr>`), '')}<form id="tlf">${lyDo}<div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu ${Object.keys(d).length} trò</button></div></form>`, true);
    gui($('tlf'), 'qt/tile', () => ({ doi: d }), () => { hop.close(); note('Đã lưu mức trả mới.'); return render(); });
  }

  // ===== Muc dan, muc cuoc cua tung sanh (SANH, kiemSanh o config.js) =====
  let ms = null;
  const mucChu = (id, v) => v ? SANH[id].filter(s => v[s.id]).map(s => (SANH[id].length > 1 ? s.ten + ': ' : '') + v[s.id].map(num).join(', ')).join(' · ') : 'Mặc định';
  pages.sanh = async () => {
    ms = await api('qt/sanh');
    const chua = Object.keys(SANH).filter(id => !SANH_NOI.includes(id));
    return `<div class="head"><h2>Mức sảnh</h2></div><p class="luu-y">Mức đạn mỗi viên của trò bắn cá, mức cược mỗi ván của trò bài (Đếm Lá: giá một lá). Nhập các mức tăng dần, cách nhau bằng dấu phẩy. Để trống là mặc định. Trò bài đặt mức riêng thì người chơi chỉ chọn được các mức đó, không còn nút tự nhập. Hệ số và tỉ lệ trả không đổi. Ván đang dở giữ mức cũ.</p>
      ${table(['Trò', 'Sảnh', 'Đang chạy', 'Mức mới', ''], SANH_NOI.flatMap(id => SANH[id].map(s => { const m = ms.muc[id]?.[s.id], g = sanhGioi(id); return `<tr><td><b>${esc(gameName(id))}</b></td><td>${esc(s.ten)}</td><td><span class="st ${m ? 'live' : ''}">${m ? m.map(num).join(', ') : ms.muc[id] ? 'Không mở' : `Mặc định (${s.muc.map(num).join(', ')}${coPhao(id) ? '' : ', tự nhập'})`}</span></td>
        <td><div class="muc"><input data-sanh="${id}:${s.id}" style="width:200px!important" maxlength="70" autocomplete="off" aria-label="Mức mới của ${esc(gameName(id))}, ${esc(s.ten)}" value="${m ? m.join(', ') : ''}" placeholder="${s.muc.join(', ')}"></div><small>${g.tu} đến ${g.den} mức, từ ${num(g.min)} đến ${num(g.max)}</small></td><td><button data-qt="sanhmd" data-id="${id}">Mặc định</button></td></tr>`; })), '')}
      <div class="acts" style="margin-top:12px"><button class="main" data-qt="sanhluu">Xem lại và lưu</button></div>
      ${chua.length ? `<p class="hint">Chưa chỉnh được ở đây: ${chua.map(id => esc(gameName(id))).join(', ')}.</p>` : ''}
      <h3>Lịch sử đổi</h3>${table(['Lúc', 'Trò', 'Đổi', 'Ai, lý do'], ms.lichsu.map(h => `<tr><td class="nw">${when(h.at)}</td><td>${esc(gameName(h.tro))}</td><td>${mucChu(h.tro, h.truoc)} → <b>${mucChu(h.tro, h.sau)}</b></td><td>${esc(h.ai)}<small>${esc(h.lydo)}</small></td></tr>`), 'Chưa đổi lần nào.')}`;
  };
  // "1.000, 5000" -> [1000, 5000]; chu la thi NaN de kiemSanh bao loi
  const docDs = s => s.split(/[,;\s]+/).filter(Boolean).map(x => /^(\d+|\d{1,3}(\.\d{3})+)$/.test(x) ? +x.replace(/\./g, '') : NaN);
  async function luuSanh() {
    const d = {};
    for (const id of SANH_NOI) {
      const ds = SANH[id].map(s => [s, docDs(document.querySelector(`[data-sanh="${id}:${s.id}"]`).value)]).filter(([s, m]) => m.length || s.id !== 'giua' || !ms.muc[id] || ms.muc[id].giua), // muc hai sanh cu: de trong sanh Giua thi giu khong mo
         v = ds.some(([, m]) => m.length) ? Object.fromEntries(ds.map(([s, m]) => [s.id, m.length ? m : s.muc])) : null, loi = v && kiemSanh(id, v);
      if (loi) throw new Error(`${gameName(id)}: ${loi}`);
      if (JSON.stringify(v) !== JSON.stringify(ms.muc[id] ?? null)) d[id] = v;
    }
    if (!Object.keys(d).length) return note('Chưa đổi gì.', true);
    mo(`<h2>Lưu mức sảnh</h2><p>Áp cho mọi người chơi từ ván sau.</p>${table(['Trò', 'Đổi'], Object.keys(d).map(id => `<tr><td><b>${esc(gameName(id))}</b></td><td>${mucChu(id, ms.muc[id])} → <b>${mucChu(id, d[id])}</b></td></tr>`), '')}<form id="tlf">${lyDo}<div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu ${Object.keys(d).length} trò</button></div></form>`, true);
    gui($('tlf'), 'qt/sanh', () => ({ doi: d }), () => { hop.close(); note('Đã lưu mức sảnh.'); return render(); });
  }

  // ===== Phao cua tro ban ca (PHAO_GOC, tiLePhao o config.js) =====
  let mp = null;
  const x2 = v => 'x' + String(v).replace('.', ','), phaoChu = v => v ? `giá ${x2(v.gia)}, bắt ${x2(v.bat)}, nhịp ${x2(v.nhip)}, phí ${num(v.phi)}` : 'Mặc định';
  const khoang2 = ([a, b]) => b - a < .0005 ? pt(b) : `${pt(a)} đến ${pt(b)}`;
  const phaoTi = (id, v) => { const r = tiLePhao(mp, id, v); return `<b class="${phaoLo(r) ? 'am' : ''}">${khoang2(r.phao)}</b>${phaoLo(r) ? '<small class="am">⚠ TRÊN 100%: người chơi lãi dài hạn</small>' : ''}${r.tran ? '<small>Có loài đã chắc chắn bắt được, thực tế trả thấp hơn</small>' : ''}`; };
  const docPhao = r => Object.fromEntries(Object.keys(PHAO_GH).map(k => { const s = r.querySelector(`[data-phao="${k}"]`).value; return [k, s === '' ? PHAO_GOC[k] : +s]; }));
  pages.phao = async () => {
    mp = await api('qt/phao');
    return `<div class="head"><h2>Pháo bắn cá</h2></div><p class="luu-y">Giá mỗi viên = giá × mức đạn. Tỉ lệ trả của pháo = tỉ lệ trả súng thường × bắt / giá, đã gồm hũ nếu đang bật, chưa trừ phí đổi pháo. Trên 100% là người chơi lãi dài hạn. Đổi tỉ lệ trả hoặc cá bắn thì tỉ lệ của pháo đổi theo, hãy xem lại trang này.</p>
      ${table(['Trò', 'Pháo trả', 'Súng thường', ...Object.values(PHAO_GH).map(x => x[0]), ''], Object.keys(SANH).filter(coPhao).map(id => { const v = mp.phao[id] || PHAO_GOC; return `<tr data-phaotro="${id}"><td><b>${esc(gameName(id))}</b><small>${mp.phao[id] ? 'Đặt riêng' : 'Mặc định'}</small></td><td class="pti" role="status">${phaoTi(id, v)}</td><td>${khoang2(tiLePhao(mp, id, v).sung)}</td>${Object.entries(PHAO_GH).map(([k, [t, a, b, buoc]]) => `<td><div class="muc"><input type="number" style="width:88px!important" data-phao="${k}" aria-label="${t}, ${esc(gameName(id))}" min="${a}" max="${b}" step="${buoc}" value="${v[k]}" placeholder="${PHAO_GOC[k]}"></div></td>`).join('')}<td><button data-qt="phaomd" data-id="${id}">Mặc định</button></td></tr>`; }), '')}
      <div class="acts" style="margin-top:12px"><button class="main" data-qt="phaoluu">Xem lại và lưu</button></div>
      <h3>Lịch sử đổi</h3>${table(['Lúc', 'Trò', 'Đổi', 'Ai, lý do'], mp.lichsu.map(h => `<tr><td class="nw">${when(h.at)}</td><td>${esc(gameName(h.tro))}</td><td>${phaoChu(h.truoc)} → <b>${phaoChu(h.sau)}</b></td><td>${esc(h.ai)}<small>${esc(h.lydo)}</small></td></tr>`), 'Chưa đổi lần nào.')}`;
  };
  const vePhao = r => { r.querySelector('.pti').innerHTML = phaoTi(r.dataset.phaotro, docPhao(r)); };
  document.addEventListener('input', e => { const r = e.target.dataset.phao && e.target.closest('[data-phaotro]'); if (r) vePhao(r); });
  async function luuPhao() {
    const d = {};
    for (const r of document.querySelectorAll('[data-phaotro]')) {
      const id = r.dataset.phaotro, x = docPhao(r), loi = kiemPhao(id, x), v = JSON.stringify(x) === JSON.stringify(PHAO_GOC) ? null : x;
      if (loi) throw new Error(`${gameName(id)}: ${loi}`);
      if (JSON.stringify(v) !== JSON.stringify(mp.phao[id] ?? null)) d[id] = v;
    }
    const ids = Object.keys(d); if (!ids.length) return note('Chưa đổi gì.', true);
    const lo = ids.filter(id => phaoLo(tiLePhao(mp, id, d[id] ?? PHAO_GOC)));
    mo(`<h2>Lưu pháo bắn cá</h2><p>Áp cho mọi người chơi.</p>${table(['Trò', 'Đổi', 'Pháo trả'], ids.map(id => `<tr><td><b>${esc(gameName(id))}</b></td><td>${phaoChu(mp.phao[id])} → <b>${phaoChu(d[id])}</b></td><td>${phaoTi(id, d[id] ?? PHAO_GOC)}</td></tr>`), '')}<form id="tlf">${lo.length ? `<p class="am"><b>⚠ ${lo.map(id => esc(gameName(id))).join(', ')}: pháo trả trên 100%, càng bắn người chơi càng lãi.</b></p><label class="check"><input type="checkbox" name="xacnhan" required>Tôi hiểu và vẫn muốn lưu</label>` : ''}${lyDo}<div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu ${ids.length} trò</button></div></form>`, true);
    gui($('tlf'), 'qt/phao', x => ({ doi: d, xacnhan: !!x.xacnhan?.checked }), () => { hop.close(); note('Đã lưu pháo bắn cá.'); return render(); });
  }

  // ===== Ca ban va no hu =====
  let tm = null, sua2 = {}, caTro = 'luoi'; // sua2: { khoa: gia tri moi hoac null = mac dinh } chua luu
  const nay2 = k => k in sua2 ? sua2[k] : tm.muc[k] ?? null;
  const dat2 = (k, v) => { if (JSON.stringify(v) === JSON.stringify(tm.muc[k] ?? null)) delete sua2[k]; else sua2[k] = v; const n = Object.keys(sua2).length; $('tmLuu').hidden = !n; $('tmLuu').querySelector('span').textContent = `${n} mục mới, chưa lưu`; };
  const so4 = v => (+v).toLocaleString('vi-VN', { maximumFractionDigits: 4 });
  const thanhLuu = '<div class="thanhluu" id="tmLuu" hidden><span></span><div class="acts"><button data-qt="tmbo">Bỏ thay đổi</button><button class="main" data-qt="tmluu">Xem lại và lưu</button></div></div>';
  const tenKhoa = k => { const [loai, id, f] = k.split(':'); return loai === 'ca' ? `${gameName(id)}: ${tm.ca[id]?.ds.find(x => x.id === f)?.ten ?? f}` : `${gameName(id)}: nổ hũ`; };
  const giaTri = (k, v) => v === null ? 'Mặc định' : k.startsWith('ca:') ? `chết ${so4(v / 1e4)}%` : `${v.bat ? 'Bật' : 'Tắt'}, 1/${num(v.n)}, x${num(v.x)}`;
  const lichSu = loai => `<h3>Lịch sử đổi</h3>${table(['Lúc', 'Mục', 'Đổi', 'Ai, lý do'], tm.lichsu.filter(h => h.khoa.startsWith(loai)).slice(0, 60).map(h => `<tr><td class="nw">${when(h.at)}</td><td>${esc(tenKhoa(h.khoa))}</td><td>${giaTri(h.khoa, h.truoc)} → <b>${giaTri(h.khoa, h.sau)}</b></td><td>${esc(h.ai)}<small>${esc(h.lydo)}</small></td></tr>`), 'Chưa đổi lần nào.')}`;
  const tai = async () => { tm = await api('qt/them'); sua2 = {}; };

  // Anh ca: o dau tien cua bang khung hinh
  const anhCa = f => { const k = Math.min(72 / f.rong, 48 / f.cao); return `<span class="caanh"><i style="width:${Math.round(f.rong * k)}px;height:${Math.round(f.cao * k)}px;background-image:url('${esc(f.anh)}');background-size:${f.cot * 100}% ${f.hang * 100}%"></i></span>`; };
  const traCa = f => { const c = nay2(`ca:${caTro}:${f.id}`) ?? f.chung; return { c, tra: f.m * c / 1e6, sai: c !== f.chung && (c < f.min || c > f.max) }; };
  const oTra = f => { const x = traCa(f); return `<b class="${x.sai ? 'am' : ''}">${pt(x.tra)}</b>${x.sai ? '<small class="am">Ngoài khoảng cho phép</small>' : ''}`; };
  pages.ca = async () => {
    await tai();
    const v = tm.ca[caTro], [lo, hi] = tm.khoang;
    return `<div class="head"><h2>Cá bắn</h2></div><p class="luu-y">Tỉ lệ chết là cơ hội một viên trúng cá bắt được con đó. Tỉ lệ trả = hệ số × tỉ lệ chết, phải nằm trong ${pt(lo, 0)} đến ${pt(hi, 0)}. Áp chung cho mọi người chơi, không theo người, số dư hay thắng thua. Bảng trong trò đổi theo; người đang mở trò thấy mức mới khi mở lại. Để trống là theo mức chung của trò ở mục Tỉ lệ trả thưởng.</p>
      <div class="acts chontro" role="group" aria-label="Chọn trò bắn cá">${Object.entries(tm.ca).map(([id, x]) => `<button data-qt="catro" data-id="${id}" aria-pressed="${id === caTro}">${esc(x.ten)}</button>`).join('')}</div>
      <div class="acts" style="justify-content:flex-start"><button data-qt="cave">Trả mặc định cả trò này</button></div>
      ${table(['Cá', 'Hệ số', 'Chết mỗi viên (%)', 'Tỉ lệ trả', ''], v.ds.map(f => { const c = nay2(`ca:${caTro}:${f.id}`); return `<tr data-ca="${f.id}" class="${`ca:${caTro}:${f.id}` in sua2 ? 'doi' : ''}"><td><div class="caten">${anhCa(f)}<b>${esc(f.ten)}</b></div></td><td>x${f.m}</td>
        <td><div class="muc"><input type="number" data-ca="${f.id}" aria-label="Tỉ lệ chết của ${esc(f.ten)}" step="0.0001" min="${f.min / 1e4}" max="${f.max / 1e4}" value="${c === null ? '' : c / 1e4}" placeholder="${+(f.chung / 1e4).toFixed(4)}"></div><small>${so4(f.min / 1e4)} đến ${so4(f.max / 1e4)}</small></td><td class="tra">${oTra(f)}</td><td><button data-qt="camd" data-id="${f.id}">Mặc định</button></td></tr>`; }), '')}
      ${thanhLuu}${lichSu(`ca:${caTro}:`)}`;
  };
  function datCa(id, chu) {
    const f = tm.ca[caTro].ds.find(x => x.id === id), k = `ca:${caTro}:${id}`, tr = document.querySelector(`tr[data-ca="${id}"]`), i = tr.querySelector('input');
    if (i.value !== chu) i.value = chu;
    dat2(k, chu === '' ? null : Math.round(+chu * 1e4));
    tr.classList.toggle('doi', k in sua2); tr.querySelector('.tra').innerHTML = oTra(f);
  }

  const huCua = id => nay2(`hu:${id}`);
  const oTong = id => {
    const g = tm.hu[id], h = huCua(id), bat = h?.bat && h.n > 0 && h.x > 0, them = bat ? h.x / h.n : 0, [a, b] = g.goc.map(v => v + them), sai = bat && (a < tm.khoang[0] - 1e-9 || b > tm.khoang[1] + 1e-9);
    const chu = (x, y) => y - x < .00005 ? pt(y) : `${pt(x)} đến ${pt(y)}`;
    return `<b class="${sai ? 'am' : ''}">${chu(a, b)}</b><small>Trò gốc ${g.uoc ? 'ước tính ' : ''}${chu(...g.goc)}, ${bat ? `hũ +${pt(them, 3)}` : 'hũ đang tắt'}</small>${sai ? '<small class="am">Vượt khoảng cho phép, chưa lưu được</small>' : ''}`;
  };
  pages.hu = async () => {
    await tai();
    const [lo, hi] = tm.khoang;
    return `<div class="head"><h2>Nổ hũ</h2></div><p class="luu-y">Mỗi ván chơi xong, máy rút ngẫu nhiên với cơ hội 1/N; trúng thì nhận thêm số lần mức đặt. Trò bắn cá tính theo mỗi mẻ lưới. Tổng tỉ lệ trả (trò gốc cộng hũ) phải nằm trong ${pt(lo, 0)} đến ${pt(hi, 0)}; muốn hũ to hơn thì hạ mức trả của trò trước. Áp chung cho mọi người chơi. ${MOI === 'DEV' ? 'Bản DEV bật sẵn; muốn tắt thì bỏ ô Bật rồi lưu.' : 'Mặc định tắt.'} Luật trong trò tự ghi đúng cơ hội và mức thưởng.</p>
      <p class="luu-y">${MOI === 'DEV' ? 'Bàn Casino Live (kể cả bàn VIP) áp cùng mức hũ của trò cùng tên, mỗi người mỗi ván một lượt, đổi mức thì từ ván sau.' : 'Chưa áp hũ: bàn Casino Live (kết quả do máy chủ rút).'} Xì Dách, Tiến Lên, Phỏm không có tỉ lệ cố định nên mức trò gốc là ước tính. Tiến Lên và Đếm Lá tạm không bật được hũ (chưa đo được dưới 100%).</p>
      ${table(['Trò', 'Bật', 'Cơ hội 1/N ván', 'Thưởng (lần cược)', 'Tổng tỉ lệ trả', ''], Object.keys(tm.hu).map(id => { const h = huCua(id); return `<tr data-hu="${id}"><td><b>${esc(gameName(id))}</b></td><td><input type="checkbox" class="hubat" aria-label="Bật hũ ${esc(gameName(id))}" ${h?.bat ? 'checked' : ''}></td>
        <td><div class="muc"><input type="number" class="hun" aria-label="N của ${esc(gameName(id))}" min="10" max="10000000" step="1" value="${h?.n ?? ''}" placeholder="10000"></div></td><td><div class="muc"><input type="number" class="hux" aria-label="Thưởng của ${esc(gameName(id))}" min="1" max="100000" step="1" value="${h?.x ?? ''}" placeholder="100"></div></td><td class="tra">${oTong(id)}</td><td><button data-qt="humd" data-id="${id}">Mặc định</button></td></tr>`; }), '')}
      ${thanhLuu}${lichSu('hu:')}`;
  };
  function datHu(tr, md) {
    const id = tr.dataset.hu, bat = tr.querySelector('.hubat'), n = tr.querySelector('.hun'), x = tr.querySelector('.hux');
    if (md) { bat.checked = false; n.value = x.value = ''; }
    else if (bat.checked) { n.value ||= n.placeholder; x.value ||= x.placeholder; }
    dat2(`hu:${id}`, !bat.checked && !n.value && !x.value ? null : { n: +(n.value || n.placeholder), x: +(x.value || x.placeholder), bat: bat.checked });
    tr.classList.toggle('doi', `hu:${id}` in sua2); tr.querySelector('.tra').innerHTML = oTong(id);
  }
  function luuThem() {
    const sai = [...document.querySelectorAll('#page .muc input')].find(i => !i.checkValidity()); if (sai) return sai.reportValidity();
    const d = { ...sua2 };
    mo(`<h2>Lưu mức mới</h2><p>Áp ngay cho mọi người chơi.</p>${table(['Mục', 'Đổi'], Object.keys(d).map(k => `<tr><td><b>${esc(tenKhoa(k))}</b></td><td>${giaTri(k, tm.muc[k] ?? null)} → <b>${giaTri(k, d[k])}</b></td></tr>`), '')}<form id="tlf">${lyDo}<div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu ${Object.keys(d).length} mục</button></div></form>`, true);
    gui($('tlf'), 'qt/them', () => ({ doi: d }), () => { hop.close(); sua2 = {}; note('Đã lưu.'); return render(); });
  }
  document.addEventListener('input', e => { const i = e.target; if (i.matches('input[data-ca]')) datCa(i.dataset.ca, i.value); else if (i.closest('tr[data-hu]')) datHu(i.closest('tr')); });

  // ===== Tai khoan may =====
  pages.may = async () => {
    const r = await api('qt/may?trang=' + from), c = r.cai;
    setTimeout(() => {
      if ($('mTao')) gui($('mTao'), 'qt/may/tao', x => ({ n: +x.n.value, chip: +x.chip.value }), k => { note(`Đã tạo ${k.n} tài khoản máy.`); return render(); });
      if ($('mCai')) gui($('mCai'), 'qt/may/cai', x => ({ bat: x.bat.checked, giay: +x.giay.value, van: +x.van.value, moi: +x.moi.value }), () => { note('Đã lưu cài đặt tự chơi.'); return render(); });
      if ($('mCap')) gui($('mCap'), 'qt/may/cap', x => ({ chip: +x.chip.value }), k => { note(`Đã cấp chip cho ${k.n} máy.`); return render(); });
    });
    const o = (n, t, v, a, b) => `<label>${t}<input name="${n}" type="number" inputmode="numeric" step="1" min="${a}" max="${b}" value="${v}" required></label>`;
    return `<div class="head"><h2>Tài khoản máy</h2><span class="st ${c.bat ? 'live' : ''}">${c.bat ? 'Đang tự chơi' : 'Đang nghỉ'}</span></div>
      <p class="luu-y">Máy chơi bằng đúng luật và mức trả đang chạy. Chip máy tách riêng trong báo cáo, không tính vào người thật. ${r.dev ? 'Bản DEV: người chơi thấy tên máy như tên thường.' : 'Bản LIVE: người chơi luôn thấy chữ "Máy" sau tên.'}</p>${r.loi ? `<p class="luu-y loi">${esc(r.loi)}</p>` : ''}
      <div class="stats">${[['Tài khoản máy', r.n], ['Được phép chơi', r.bat], ['Hết chip', r.het], ['Chip máy đang giữ', r.chip]].map(([a, b]) => `<div class="card"><span>${a}</span><b>${num(b)}</b></div>`).join('')}</div>
      <div class="haicot" style="margin:14px 0"><form class="khoi" id="mCai"><h3>Tự chơi</h3><label class="check"><input type="checkbox" name="bat" ${c.bat ? 'checked' : ''}>Bật máy tự chơi</label>${o('giay', 'Mỗi lượt cách nhau (giây)', c.giay, 2, 3600)}<div class="two">${o('moi', 'Số máy mỗi lượt', c.moi, 1, 200)}${o('van', 'Số ván mỗi máy', c.van, 1, 20)}</div><p class="err" role="alert"></p><div class="acts"><button class="main">Lưu</button></div></form>
        <div class="khoi"><form id="mTao"><h3>Tạo thêm máy</h3><div class="two">${o('n', 'Số lượng', 10, 1, 200)}${o('chip', 'Chip mỗi máy', 100000, 0, 10000000)}</div><p class="err" role="alert"></p><div class="acts"><button class="main">Tạo</button></div></form><form id="mCap"><h3>Cấp cho máy hết chip</h3>${o('chip', 'Chip mỗi máy', 100000, 1, 10000000)}<p class="err" role="alert"></p><div class="acts"><button ${r.het ? '' : 'disabled'}>Cấp chip</button></div></form></div></div>
      ${bang(['Tên', 'Chip|', 'Ván|', 'Tự chơi', ''], r.list.map(p => `<tr><td><b>${esc(p.name)}</b>${may({ loai: 'may' })}</td>${so(num(p.chip))}${so(num(p.van))}<td><span class="st ${p.bat && !p.locked ? 'live' : ''}">${p.locked ? 'Đang khóa' : p.bat ? p.chip < 10 ? 'Hết chip' : 'Bật' : 'Tắt'}</span></td><td><button data-qt="mbat" data-id="${p.id}" data-v="${p.bat ? '' : 1}">${p.bat ? 'Tắt' : 'Bật'}</button> <button data-player="${p.id}">Xem</button></td></tr>`), 'Chưa có tài khoản máy nào.')}${pager(from > 0, r.more)}`;
  };

  // ===== Doi thuong =====
  let dsMon = null; const LM = { chip: 'Chip', khung: 'Khung ảnh', danhhieu: 'Danh hiệu' }, monChu = m => m.loai === 'chip' ? `${num(+m.giatri)} chip` : m.loai === 'khung' ? dsMon.khung[m.giatri] ?? m.giatri : `Danh hiệu "${m.giatri}"`;
  pages.mon = async () => {
    dsMon = await api('qt/mon');
    return `<div class="head"><h2>Đổi thưởng</h2><button class="main" data-qt="mon">Tạo món</button></div><p class="luu-y">Người chơi dùng điểm đổi lấy chip, khung ảnh hoặc danh hiệu trong trò. Không có tiền, thẻ hay quà có giá trị thật.</p>
      ${bang(['Món', 'Nhận được', 'Giá (điểm)|', 'Đã đổi|', ...(dsMon.coTran ? ['Đã phát / tối đa|'] : []), 'Trạng thái', ''], dsMon.mon.map(m => `<tr><td><b>${esc(m.ten)}</b><small>${LM[m.loai]}</small></td><td>${esc(monChu(m))}</td>${so(num(m.gia))}${so(num(m.n))}${dsMon.coTran ? so(m.loai !== 'chip' ? '' : m.tran == null ? `${num(m.da)} / ${dsMon.tuyTran ? 'không giới hạn' : 'chưa đặt'}` : `${num(m.da)} / ${num(m.tran)}`) : ''}<td><span class="st ${m.bat ? 'live' : ''}">${m.bat ? 'Đang bật' : 'Đang tắt'}</span></td><td><button data-qt="monbat" data-id="${m.id}">${m.bat ? 'Tắt' : 'Bật'}</button> <button data-qt="mon" data-id="${m.id}">Sửa</button></td></tr>`), 'Chưa có món nào. Bấm Tạo món để bắt đầu.')}
      <h3>Lịch sử đổi</h3>${bang(['Lúc', 'Người chơi', 'Món', 'Giá (điểm)|'], dsMon.so.map(s => `<tr><td class="nw">${when(s.at)}</td><td>${esc(s.name ?? 'Đã xóa')}</td><td>${esc(s.ten)}<small>${esc(monChu(s))}</small></td>${so(num(s.gia))}</tr>`), 'Chưa ai đổi.')}`;
  };
  const monGoc = m => ({ id: m.id, ten: m.ten, loai: m.loai, gia: m.gia, giatri: m.loai === 'chip' ? +m.giatri : m.giatri, bat: !!m.bat, thutu: m.thutu, ...(m.cu && { cu: m.cu }) });
  function suaMon(id) {
    const m = id ? dsMon.mon.find(x => x.id === id) : { ten: '', loai: 'chip', gia: 100, giatri: '1000', bat: 1, thutu: 0 };
    mo(`<h2>${id ? 'Sửa món' : 'Tạo món'}</h2><form id="monf"><label>Tên món<input name="ten" required minlength="2" maxlength="40" value="${esc(m.ten)}"></label><div class="two"><label>Loại<select name="loai" ${id ? 'disabled' : ''}>${Object.entries(LM).map(([k, t]) => `<option value="${k}" ${k === m.loai ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Giá (điểm)<input name="gia" type="number" min="1" max="1000000000" step="1" required value="${m.gia}"></label></div>
      <label data-l1="chip">Số chip nhận<input name="chip" type="number" min="1" max="1000000000" step="1" value="${m.loai === 'chip' ? m.giatri : 1000}"></label>${dsMon.coTran ? `<label data-l1="chip">Tổng chip được phát (tính cả phần đã phát)<input name="tran" type="number" min="1" max="1000000000" step="1" value="${m.tran ?? (id ? '' : 100000)}"><small>Hết mức thì món tự ẩn. ${dsMon.tuyTran ? 'Phần cho phép phát thêm tính vào hạn mức mỗi ngày của người không phải Chủ. Bỏ trống là không giới hạn, chỉ Chủ lưu được.' : 'Mức cho phép phát thêm tính vào hạn mức 24 giờ; mọi món cộng lại từ 10 triệu phải qua duyệt.'}</small></label>` : ''}<label data-l1="khung">Khung ảnh${`<select name="khung" ${id ? 'disabled' : ''}>`}${Object.entries(dsMon.khung).map(([k, t]) => `<option value="${k}" ${k === m.giatri ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label data-l1="danhhieu">Danh hiệu<input name="danhhieu" maxlength="24" ${id ? 'disabled' : ''} value="${m.loai === 'danhhieu' ? esc(m.giatri) : ''}"></label>
      <label>Thứ tự hiện<input name="thutu" type="number" min="0" max="999" step="1" value="${m.thutu}"></label><label class="check"><input type="checkbox" name="bat" ${m.bat ? 'checked' : ''}>Đang bật</label><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu</button></div></form>`);
    const x = $('monf').elements, hien = () => hop.querySelectorAll('[data-l1]').forEach(e => { e.hidden = e.dataset.l1 !== x.loai.value; }); x.loai.onchange = hien; hien();
    gui($('monf'), 'qt/mon', x => ({ mon: { ...(id ? { id } : {}), ten: x.ten.value, loai: x.loai.value, gia: +x.gia.value, giatri: x.loai.value === 'chip' ? +x.chip.value : x[x.loai.value].value, bat: x.bat.checked, thutu: +x.thutu.value, ...(m.cu && { cu: m.cu }), ...(x.tran?.value && x.loai.value === 'chip' ? { tran: +x.tran.value } : dsMon.tuyTran && x.loai.value === 'chip' ? { tran: null } : {}) } }), () => { hop.close(); note('Đã lưu món.'); return render(); });
  }

  // ===== Su kien =====
  let sk = {}; const skRong = { xem: 0, bam: 0, nguoi: 0, luot: 0, chip: 0, point: 0, spin: 0 }, gopY = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}" ${k === String(v ?? '') ? 'selected' : ''}>${t}</option>`).join('');
  const troCo = GAMES.filter(g => g.ready).map(g => [g.id, g.name]), TOI = Object.fromEntries([['', 'Theo trò của nhiệm vụ'], ['checkin', 'Điểm danh'], ['spin', 'Vòng quay'], ['shop', 'Đổi chip'], ...troCo]);
  const skTt = p => { const n = `${day()} ${new Date().toLocaleTimeString('sv').slice(0, 5)}`; return promoLive(p) ? 'Đang chạy' : !p.on ? 'Đang tắt' : p.start && `${p.start} ${p.gioTu || '00:00'}` > n ? 'Chưa tới giờ' : 'Đã kết thúc'; };
  const phat = x => [['chip', 'chip'], ['point', 'điểm'], ['spin', 'lượt quay']].filter(([k]) => x[k]).map(([k, t]) => `${num(x[k])} ${t}`).join(', ') || '0';
  pages.promos = async () => {
    [CFG, sk] = [await api('config'), (await api('qt/sukien')).so]; const l = CFG.promos, t = { ...skRong }; for (const x of Object.values(sk)) for (const k in t) t[k] += x[k] || 0;
    return `<div class="head"><h2>Sự kiện</h2><button class="main" data-qt="sksua">Tạo sự kiện</button></div>
      <div class="stats">${[['Đang chạy', l.filter(promoLive).length], ['Lượt xem', t.xem], ['Lượt bấm', t.bam], ['Lượt nhận thưởng', t.luot]].map(([a, b]) => `<div class="card"><span>${a}</span><b>${num(b)}</b></div>`).join('')}</div>
      <p class="luu-y">Tổng đã phát: ${phat(t)}. Máy chủ cấp thưởng và chặn nhận hai lần. Số ván của nhiệm vụ do trình duyệt đếm (trừ trò máy chủ rút kết quả), nên hãy đặt thưởng nhiệm vụ vừa phải. Mỗi người xem chỉ đếm một lần trong 30 phút.</p>
      ${l.length ? `<div class="dssk">${l.map((p, i) => { const x = { ...skRong, ...sk[p.id] }, id = esc(p.id); return `<div class="khoi"><div class="sk-dong"><div class="sk-thu"><button data-qt="sklen" data-id="${id}" ${i ? '' : 'disabled'} aria-label="Đưa ${esc(p.title)} lên">▲</button><button data-qt="skxuong" data-id="${id}" ${i < l.length - 1 ? '' : 'disabled'} aria-label="Đưa ${esc(p.title)} xuống">▼</button></div>
        <div class="sk-tin"><b>${esc(p.title)}</b> <span class="st ${promoLive(p) ? 'live' : ''}">${skTt(p)}</span><small>${PROMO_TYPES[p.type]}${p.type === 'code' ? ` ${esc(p.code)}` : ''} · ${p.moc?.length ? `${p.moc.length} phần thưởng` : rewardText(p)} · ${SK_NOI[p.noi || '']}</small><small>${p.start ? `${dateVi(p.start)} ${esc(p.gioTu || '')}` : 'Từ bây giờ'} đến ${p.end ? `${dateVi(p.end)} ${esc(p.gioDen || '')}` : 'không giới hạn'}${skDkChu(p) ? ` · ${skDkChu(p)}` : ''}</small></div></div>
        <dl class="sk-so"><div><dt>Lượt xem</dt><dd>${num(x.xem)}</dd></div><div><dt>Lượt bấm</dt><dd>${num(x.bam)}</dd></div><div><dt>Người nhận</dt><dd>${num(x.nguoi)}</dd></div><div><dt>Lượt nhận</dt><dd>${num(x.luot)}${p.suat ? `/${num(p.suat)}` : ''}</dd></div><div><dt>Đã phát</dt><dd>${phat(x)}</dd></div></dl>
        <div class="acts"><button data-toggle="${id}">${p.on ? 'Tắt' : 'Bật'}</button><button data-qt="sknhan" data-id="${id}">Người nhận</button><button data-qt="skban" data-id="${id}">Nhân bản</button><button data-qt="sksua" data-id="${id}">Sửa và xem trước</button><button class="del" data-del="${id}">Xóa</button></div></div>`; }).join('')}</div>` : '<p class="empty">Chưa có sự kiện nào. Bấm Tạo sự kiện để bắt đầu.</p>'}`;
  };
  async function skNhan(id, trang = 0) {
    const p = CFG.promos.find(x => x.id === id), r = await api(`qt/sukien/nhan?id=${encodeURIComponent(id)}&trang=${trang}`);
    mo(`<h2>Người nhận: ${esc(p.title)}</h2>${bang(['Lúc', 'Tên', 'Phần', 'Thưởng|'], r.list.map(x => { const m = +/-m(\d+)$/.exec(x.slot)?.[1]; return `<tr><td class="nw">${when(x.at)}</td><td>${esc(x.name ?? 'Đã xóa')}${may(x)}</td><td>${m ? esc(p.moc?.find((y, i) => (y.so ?? i + 1) === m)?.ten || `Mức ${m}`) : ''}</td>${so(`+${num(x.amount)} ${REWARDS[x.reward]}`)}</tr>`; }), 'Chưa có ai nhận.')}
      <div class="acts" style="margin-top:12px">${trang ? `<button data-qt="sktr" data-id="${esc(id)}" data-v="${trang - 1}">Mới hơn</button>` : ''}${r.more ? `<button data-qt="sktr" data-id="${esc(id)}" data-v="${trang + 1}">Cũ hơn</button>` : ''}<button data-close>Đóng</button></div>`, true);
  }
  function suaSk(id, ban) {
    const v = { type: 'gift', title: '', desc: '', noidung: '', reward: 'chip', amount: 100, start: '', end: '', gioTu: '', gioDen: '', code: '', game: '', goal: 10, noi: 'ca', kieu: 'anh', hinh: '', toi: '', nut: '', dk: '', dkn: 0, gioihan: 0, suat: 0, on: true, moc: [], ...(id ? CFG.promos.find(x => x.id === id) : {}) };
    if (ban) { v.title = `${v.title.slice(0, 48)} (bản sao)`; v.on = false; v.code = ''; }
    let ma = v.hinh, moc = (v.moc.length ? v.moc : [{ ten: '', game: '', goal: 10, reward: 'chip', amount: 100 }]).map(m => ({ ...m }));
    const troO = x => gopY({ '': 'Trò bất kỳ', ...Object.fromEntries(troCo) }, x), so1 = (n, min, max, val) => `<input name="${n}" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" required value="${val}">`;
    mo(`<h2>${ban ? 'Nhân bản sự kiện' : id ? 'Sửa sự kiện' : 'Tạo sự kiện'}</h2><div class="sk-hai"><form id="skf">
      <label>Tên sự kiện<input name="title" required maxlength="60" value="${esc(v.title)}"></label><label>Mô tả ngắn<input name="desc" maxlength="200" value="${esc(v.desc)}"></label><label>Nội dung chi tiết<textarea name="noidung" rows="3" maxlength="1000">${esc(v.noidung)}</textarea></label>
      <label>Hình (PNG, JPG hoặc WebP, tối đa 400 KB, nên dùng 1200 x 400)<input name="tep" type="file" accept="image/png,image/jpeg,image/webp"></label><button type="button" data-bohinh>Dùng hình có sẵn</button>
      <div class="two"><label>Loại<select name="type">${gopY(PROMO_TYPES, v.type)}</select></label><label data-k="mission">Cách trình bày<select name="kieu">${gopY(SK_KIEU, v.kieu)}</select></label><label data-k="code">Mã quà<input name="code" required maxlength="20" pattern="[A-Za-z0-9]{4,20}" title="4 đến 20 chữ cái không dấu hoặc số" value="${esc(v.code)}"></label></div>
      <div class="two"><label data-k="tro">Trò chơi<select name="game">${troO(v.game)}</select></label><label data-k="van">Số ván cần chơi${so1('goal', 1, 1000, v.goal)}</label></div>
      <div class="two" data-k="don"><label>Phần thưởng<select name="reward">${gopY(REWARDS, v.reward)}</select></label><label>Số lượng${so1('amount', 1, 100000, v.amount)}</label></div>
      <fieldset data-k="moc" id="skmoc"></fieldset>
      <div class="two"><label>Ai được nhận<select name="dk">${gopY(SK_DK, v.dk)}</select></label><label data-k="dkn">Số ngày${so1('dkn', 1, 365, v.dkn || 7)}</label></div>
      <div class="two"><label>Mỗi người tối đa (0: không giới hạn)${so1('gioihan', 0, 1000, v.gioihan)}</label><label>Tổng số suất (${MOI !== 'DEV' ? '0: không giới hạn, chỉ Chủ lưu được' : v.suat || !id || ban ? 'bắt buộc, từ 1' : '0: chỉ sửa được chữ, hình hoặc tắt'})${MOI === 'DEV' && (v.suat || !id || ban) ? so1('suat', 1, 1000000, v.suat || '') : so1('suat', 0, 1000000, v.suat)}</label></div>
      <div class="two"><label>Ngày bắt đầu<input name="start" type="date" value="${v.start}"></label><label>Giờ bắt đầu<input name="gioTu" type="time" value="${v.gioTu}"></label></div><div class="two"><label>Ngày kết thúc<input name="end" type="date" value="${v.end}"></label><label>Giờ kết thúc<input name="gioDen" type="time" value="${v.gioDen}"></label></div>
      <label data-k="hien">Vị trí hiện<select name="noi">${gopY(SK_NOI, v.noi)}</select></label><div class="two" data-k="hien"><label>Nút dẫn tới<select name="toi">${gopY(TOI, v.toi)}</select></label><label>Chữ trên nút<input name="nut" maxlength="30" placeholder="Tham gia" value="${esc(v.nut)}"></label></div>
      <label class="check"><input type="checkbox" name="on" ${v.on ? 'checked' : ''}>Đang bật</label><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu</button></div></form>
      <div class="sk-xt"><p class="hint">Xem trước như người chơi thấy</p><div class="sk-nd" id="skx" inert></div></div></div>`, true);
    const f = $('skf'), x = f.elements;
    const doc = () => { const loai = x.type.value, nv = loai === 'mission', co = nv && x.kieu.value !== 'anh', quaMa = loai === 'code'; return { ...(id && !ban ? { id, ...(v.cu && { cu: v.cu }) } : {}), type: loai, title: x.title.value, desc: x.desc.value, noidung: x.noidung.value, hinh: ma, kieu: nv ? x.kieu.value : 'anh', code: quaMa ? x.code.value : '', game: nv && x.kieu.value !== 'nv' ? x.game.value : '', goal: nv && !co ? +x.goal.value : 1, reward: co ? moc[0].reward : x.reward.value, amount: co ? moc[0].amount : +x.amount.value, ...(co ? { moc } : {}), dk: x.dk.value, dkn: x.dk.value ? +x.dkn.value : 0, gioihan: +x.gioihan.value, suat: +x.suat.value, start: x.start.value, end: x.end.value, gioTu: x.start.value && x.gioTu.value, gioDen: x.end.value && x.gioDen.value, noi: quaMa ? '' : x.noi.value, toi: quaMa ? '' : x.toi.value, nut: x.nut.value, on: x.on.checked }; };
    const veMoc = () => { const nv = x.kieu.value === 'nv', o = (m, k, max) => `<input data-m="${k}" type="number" inputmode="numeric" min="1" max="${max}" step="1" required value="${m[k]}">`; $('skmoc').innerHTML = `<legend>${nv ? 'Danh sách nhiệm vụ' : 'Các mức thưởng, số ván tăng dần'}</legend>${moc.map((m, i) => `<div class="sk-m" data-i="${i}"><label>Tên (có thể bỏ trống)<input data-m="ten" maxlength="60" value="${esc(m.ten)}"></label>${nv ? `<label>Trò<select data-m="game">${troO(m.game)}</select></label>` : ''}<label>Số ván${o(m, 'goal', 100000)}</label><label>Thưởng${o(m, 'amount', 100000)}</label><label>Loại<select data-m="reward">${gopY(REWARDS, m.reward)}</select></label><button type="button" class="del" data-bomoc="${i}" ${moc.length > 1 ? '' : 'disabled'}>Bỏ</button></div>`).join('')}<button type="button" data-themmoc ${moc.length < 9 ? '' : 'disabled'}>Thêm phần thưởng</button>`; };
    // An o khong dung toi va tat luon, de trinh duyet khong bat dien
    const ve = () => {
      const loai = x.type.value, nv = loai === 'mission', co = nv && x.kieu.value !== 'anh', bat = { mission: nv, code: loai === 'code', tro: nv && x.kieu.value !== 'nv', van: nv && !co, don: !co, moc: co, dkn: !!x.dk.value, hien: loai !== 'code' };
      f.querySelectorAll('[data-k]').forEach(e => { e.hidden = !bat[e.dataset.k]; }); f.querySelectorAll('input,select,textarea').forEach(e => { e.disabled = !!e.closest('[data-k][hidden]'); });
      $('skx').innerHTML = skVe({ ...doc(), id: id || 'moi' }, { tt: () => 'ready', tien: m => Math.floor(m.goal / 2) });
    };
    veMoc(); ve();
    f.addEventListener('input', e => { const k = e.target.dataset.m; if (k) moc[+e.target.closest('.sk-m').dataset.i][k] = k === 'goal' || k === 'amount' ? +e.target.value : e.target.value; if (e.target === x.kieu || e.target === x.type) veMoc(); ve(); });
    f.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if ('themmoc' in d) moc.push({ ...moc.at(-1), so: undefined, ten: '', goal: Math.min(1e5, (moc.at(-1).goal || 1) * 2) }); else if (d.bomoc) moc.splice(+d.bomoc, 1); else if ('bohinh' in d) { ma = ''; x.tep.value = ''; } else return; veMoc(); ve(); });
    x.tep.onchange = () => taiHinh(x.tep, f, m => { ma = m; ve(); });
    gui(f, 'promo', () => ({ promo: doc() }), () => { hop.close(); note('Đã lưu sự kiện.'); return render(); });
  }

  // ===== Quang cao =====
  async function taiHinh(o, f, xong) {
    const t = o.files[0], loi = f.querySelector('.err'), nut = f.querySelector('.main'); if (!t) return; loi.textContent = ''; nut.disabled = true;
    try { if (t.size > 400 * 1024) throw new Error('Hình tối đa 400 KB.'); const b = new Uint8Array(await t.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); xong((await api('qt/qc/hinh', { data: btoa(s) })).ma); } catch (x) { loi.textContent = x.message; o.value = ''; } finally { nut.disabled = false; }
  }
  let dsQc = null; const hinhQc = ma => '/api/qc/hinh?ma=' + encodeURIComponent(ma), GIA = { thang: 'đ mỗi tháng', nghin: 'đ cho 1.000 lượt hiện', bam: 'đ mỗi lượt bấm' };
  pages.qc = async () => {
    dsQc = await api('qt/qc');
    return `<div class="head"><h2>Quảng cáo</h2><button class="main" data-qt="qc">Tạo chiến dịch</button></div><p class="luu-y">Sảnh luôn ghi chữ "Quảng cáo", mở link ở thẻ mới và không hiện giữa ván. Mỗi người xem chỉ được đếm một lần hiện trong 30 phút và một lần bấm trong 1 giờ. Không lưu thông tin người xem.</p>
      ${dsQc.list.length ? `<div class="dsqc">${dsQc.list.map(x => `<div class="khoi">${x.hinh ? `<img class="anhqc" src="${hinhQc(x.hinh)}" alt="">` : '<p class="empty">Chưa có hình</p>'}<div><b>${esc(x.ten)}</b> <span class="st ${x.chay ? 'live' : ''}">${x.chay ? 'Đang chạy' : x.bat ? 'Ngoài ngày chạy' : 'Đang tắt'}</span></div><small>${dsQc.vitri[x.vitri]} · ${x.tu ? dateVi(x.tu) : 'từ bây giờ'} đến ${x.den ? dateVi(x.den) : 'không giới hạn'}</small><small>${esc(x.link)}</small>
        <dl><dt>Lượt hiện</dt><dd>${num(x.hien)}</dd><dt>Lượt bấm</dt><dd>${num(x.bam)}${x.hien ? ` (${pt(x.bam / x.hien, 1)})` : ''}</dd><dt>Đơn giá</dt><dd>${num(x.gia)} ${GIA[x.cach]}</dd><dt>Doanh thu</dt><dd>${tien(x.tien)}</dd></dl><div class="acts"><button data-qt="qcbat" data-id="${x.id}">${x.bat ? 'Tắt' : 'Bật'}</button><button data-qt="qc" data-id="${x.id}">Sửa và xem trước</button></div></div>`).join('')}</div>` : '<p class="empty">Chưa có chiến dịch nào. Sảnh không chừa chỗ trống khi không có quảng cáo.</p>'}`;
  };
  const qcGoc = x => Object.fromEntries(['id', 'ten', 'hinh', 'link', 'vitri', 'tu', 'den', 'thutu', 'cach', 'gia'].map(k => [k, x[k]]).concat([['bat', !!x.bat]]));
  function suaQc(id) {
    const v = id ? dsQc.list.find(x => x.id === id) : { ten: '', hinh: '', link: 'https://', vitri: 'dau', tu: '', den: '', thutu: 0, bat: 1, cach: 'thang', gia: 0 }, op = (o, s) => Object.entries(o).map(([k, t]) => `<option value="${k}" ${k === s ? 'selected' : ''}>${t}</option>`).join('');
    let ma = v.hinh;
    mo(`<h2>${id ? 'Sửa chiến dịch' : 'Tạo chiến dịch'}</h2><form id="qcf"><label>Tên đối tác<input name="ten" required minlength="2" maxlength="60" value="${esc(v.ten)}"></label><label>Hình (PNG, JPG hoặc WebP, tối đa 400 KB, nên dùng 1200 x 300)<input name="tep" type="file" accept="image/png,image/jpeg,image/webp"></label><div id="qcx"></div>
      <label>Link<input name="link" type="url" required maxlength="500" pattern="https://.+" title="Link bắt đầu bằng https://" value="${esc(v.link)}"></label><div class="two"><label>Vị trí<select name="vitri">${op(dsQc.vitri, v.vitri)}</select></label><label>Thứ tự<input name="thutu" type="number" min="0" max="999" step="1" value="${v.thutu}"></label></div><div class="two"><label>Bắt đầu<input name="tu" type="date" value="${v.tu}"></label><label>Kết thúc<input name="den" type="date" value="${v.den}"></label></div>
      <div class="two"><label>Cách tính tiền<select name="cach">${op(dsQc.cach, v.cach)}</select></label><label>Đơn giá (đồng)<input name="gia" type="number" min="0" max="10000000000" step="1" required value="${v.gia}"></label></div><p class="hint">Đổi đơn giá chỉ áp cho lượt đếm sau lúc lưu. Giá tháng chia đều theo ngày.</p><label class="check"><input type="checkbox" name="bat" ${v.bat ? 'checked' : ''}>Đang bật</label><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu</button></div></form>`);
    const f = $('qcf'), ve = () => { $('qcx').innerHTML = ma ? `<p class="hint">Xem trước</p><img class="anhqc" src="${hinhQc(ma)}" alt="Hình quảng cáo">` : ''; }; ve();
    f.elements.tep.onchange = e => taiHinh(e.target, f, m => { ma = m; ve(); });
    gui(f, 'qt/qc', x => ({ qc: { ...(id ? { id } : {}), ten: x.ten.value, hinh: ma, link: x.link.value, vitri: x.vitri.value, tu: x.tu.value, den: x.den.value, thutu: +x.thutu.value, bat: x.bat.checked, cach: x.cach.value, gia: +x.gia.value } }), () => { hop.close(); note('Đã lưu chiến dịch.'); return render(); });
  }

  // ===== Su kien =====
  document.addEventListener('submit', e => {
    const f = e.target, x = f.elements;
    if ('loc' in f.dataset) { e.preventDefault(); loc = { q: x.q.value.trim(), loai: x.loai.value, tt: x.tt.value, xep: x.xep.value }; from = 0; render(); }
    else if ('moitro' in f.dataset) { e.preventDefault(); for (const id of Object.keys(tl.bang)) datMuc(id, x.m.value); }
  });
  document.addEventListener('change', e => { const d = e.target.dataset; if (d.muc) datMuc(d.muc, e.target.value); else if (e.target.closest('[data-loc]') && e.target.tagName === 'SELECT') e.target.form.requestSubmit(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-qt]'); if (!b) return;
    const { qt, id, v } = b.dataset, n = +id, lam = async fn => { b.disabled = true; try { await fn(); } catch (x) { note(x.message, true); } finally { b.disabled = false; } };
    if (qt === 'catro') { if (Object.keys(sua2).length) return note('Lưu hoặc bỏ thay đổi trước khi đổi trò.', true); caTro = id; render(); }
    else if (qt === 'camd') datCa(id, ''); else if (qt === 'cave') tm.ca[caTro].ds.forEach(f => datCa(f.id, ''));
    else if (qt === 'humd') datHu(b.closest('tr'), true); else if (qt === 'tmbo') { sua2 = {}; render(); } else if (qt === 'tmluu') lam(async () => luuThem());
    else if (qt === 'tlxem') lam(() => xemTile(id)); else if (qt === 'tlmd') datMuc(id, ''); else if (qt === 'tlve') Object.keys(tl.bang).forEach(i => datMuc(i, '')); else if (qt === 'tlbo') Object.keys(doi).forEach(i => datMuc(i, String(tl.muc[i] ?? ''))); else if (qt === 'tlluu') lam(luuTile);
    else if (qt === 'sanhmd') document.querySelectorAll(`[data-sanh^="${id}:"]`).forEach(i => { i.value = ''; }); else if (qt === 'sanhluu') lam(luuSanh);
    else if (qt === 'phaomd') { const r = b.closest('tr'); r.querySelectorAll('[data-phao]').forEach(i => { i.value = PHAO_GOC[i.dataset.phao]; }); vePhao(r); } else if (qt === 'phaoluu') lam(luuPhao);
    else if (qt === 'mbat') act(b, () => api('qt/may/bat', { id: n, bat: !!v }));
    else if (qt === 'mon') suaMon(n || 0); else if (qt === 'monbat') { const m = dsMon.mon.find(x => x.id === n); act(b, () => api('qt/mon', { mon: { ...monGoc(m), bat: !m.bat } })); }
    else if (qt === 'sksua') suaSk(id); else if (qt === 'skban') suaSk(id, true); else if (qt === 'sknhan') lam(() => skNhan(id)); else if (qt === 'sktr') lam(() => skNhan(id, +v)); else if (qt === 'sklen' || qt === 'skxuong') act(b, () => api('promo/order', { id, huong: qt === 'sklen' ? -1 : 1 }));
    else if (qt === 'qc') suaQc(n || 0); else if (qt === 'qcbat') { const x = dsQc.list.find(y => y.id === n); act(b, () => api('qt/qc', { qc: { ...qcGoc(x), bat: !x.bat } })); }
  });
  // Dau moi truong: lay tu dau nam trong co so du lieu, de khong nham DEV voi LIVE
  if ('api' in document.documentElement.dataset) fetch('/api/state').then(r => r.json()).then(r => { const e = document.createElement('span'); e.className = 'moi' + (r.cfg.dev ? ' dev' : ''); e.textContent = r.cfg.dev ? 'DEV' : 'LIVE'; $('side').querySelector('h1').append(e); }).catch(() => {});
  const xemLech = l => { loc = { q: '', loai: l, tt: 'lech', xep: '' }; page = 'players'; from = 0; render(); };
  return { hop, xemLech, gui, bang, so, may, lech, pt, tien, TIN, DV };
})();
