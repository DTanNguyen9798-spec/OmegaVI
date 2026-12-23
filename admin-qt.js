// Cac trang quan tri mo rong: nguoi choi, ti le tra, tai khoan may, doi thuong, quang cao, bao cao. Nap sau admin.js, may chu: quantri.js.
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
    return `<div class="head"><h2>Tỉ lệ trả thưởng</h2></div><p class="luu-y">Mức trả là phần chip trung bình trả lại trên 100 chip đặt. Mức áp chung cho mọi người chơi, không theo người, số dư hay thắng thua. Bảng trả thưởng trong trò tự đổi theo. Ván đang dở giữ mức lúc bắt đầu, người đang mở trò thấy mức mới khi mở lại.</p>
      <form class="loc" data-moitro><label>Mức cho mọi trò (%)<input name="m" type="number" min="${tl.gioiHan.min}" max="${tl.gioiHan.max}" step="${tl.gioiHan.buoc}" placeholder="${tl.gioiHan.min} đến ${tl.gioiHan.max}" required></label><button>Điền cho mọi trò</button><button type="button" data-qt="tlve">Mọi trò về mặc định</button></form>
      ${table(['Trò', 'Đang chạy', 'Tỉ lệ thật', 'Mức mới (%)', ''], Object.keys(tl.bang).map(id => `<tr data-tro="${id}"><td><b>${esc(gameName(id))}</b>${tl.buoc?.includes?.(id) ? '<small>Trò nhiều bước: mức tính cho mỗi bước</small>' : ''}</td><td><span class="st ${tl.muc[id] ? 'live' : ''}">${muc(tl.muc[id])}</span></td><td>${khoangTi(tl.bang[id])}</td>
        <td><div class="muc"><input type="number" data-muc="${id}" aria-label="Mức mới của ${esc(gameName(id))}" min="${tl.gioiHan.min}" max="${tl.gioiHan.max}" step="${tl.gioiHan.buoc}" value="${tl.muc[id] ?? ''}" placeholder="Mặc định"></div><div class="xem" role="status"></div></td><td><button data-qt="tlxem" data-id="${id}">Xem trước</button> <button data-qt="tlmd" data-id="${id}">Mặc định</button></td></tr>`), '')}
      <div class="thanhluu" id="tlLuu" hidden><span></span><div class="acts"><button data-qt="tlbo">Bỏ thay đổi</button><button class="main" data-qt="tlluu">Xem lại và lưu</button></div></div>
      <h3>Trò không chỉnh được</h3>${table(['Trò', 'Lý do'], Object.entries(tl.khong).map(([id, l]) => `<tr><td><b>${esc(gameName(id))}</b><small>Không chỉnh được</small></td><td class="long">${esc(l)}</td></tr>`), '')}
      <h3>Lịch sử đổi</h3>${table(['Lúc', 'Trò', 'Đổi', 'Ai, lý do'], tl.lichsu.map(h => `<tr><td class="nw">${when(h.at)}</td><td>${esc(gameName(h.tro))}</td><td>${muc(h.truoc)} → <b>${muc(h.sau)}</b></td><td>${esc(h.ai)}<small>${esc(h.lydo)}</small></td></tr>`), 'Chưa đổi lần nào, mọi trò đang chạy mức mặc định.')}`;
  };
  function datMuc(id, v) { // v: chuoi trong o nhap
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
      ${bang(['Món', 'Nhận được', 'Giá (điểm)|', 'Đã đổi|', 'Trạng thái', ''], dsMon.mon.map(m => `<tr><td><b>${esc(m.ten)}</b><small>${LM[m.loai]}</small></td><td>${esc(monChu(m))}</td>${so(num(m.gia))}${so(num(m.n))}<td><span class="st ${m.bat ? 'live' : ''}">${m.bat ? 'Đang bật' : 'Đang tắt'}</span></td><td><button data-qt="monbat" data-id="${m.id}">${m.bat ? 'Tắt' : 'Bật'}</button> <button data-qt="mon" data-id="${m.id}">Sửa</button></td></tr>`), 'Chưa có món nào. Bấm Tạo món để bắt đầu.')}
      <h3>Lịch sử đổi</h3>${bang(['Lúc', 'Người chơi', 'Món', 'Giá (điểm)|'], dsMon.so.map(s => `<tr><td class="nw">${when(s.at)}</td><td>${esc(s.name ?? 'Đã xóa')}</td><td>${esc(s.ten)}<small>${esc(monChu(s))}</small></td>${so(num(s.gia))}</tr>`), 'Chưa ai đổi.')}`;
  };
  const monGoc = m => ({ id: m.id, ten: m.ten, loai: m.loai, gia: m.gia, giatri: m.loai === 'chip' ? +m.giatri : m.giatri, bat: !!m.bat, thutu: m.thutu });
  function suaMon(id) {
    const m = id ? dsMon.mon.find(x => x.id === id) : { ten: '', loai: 'chip', gia: 100, giatri: '1000', bat: 1, thutu: 0 };
    mo(`<h2>${id ? 'Sửa món' : 'Tạo món'}</h2><form id="monf"><label>Tên món<input name="ten" required minlength="2" maxlength="40" value="${esc(m.ten)}"></label><div class="two"><label>Loại<select name="loai" ${id ? 'disabled' : ''}>${Object.entries(LM).map(([k, t]) => `<option value="${k}" ${k === m.loai ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Giá (điểm)<input name="gia" type="number" min="1" max="1000000000" step="1" required value="${m.gia}"></label></div>
      <label data-l1="chip">Số chip nhận<input name="chip" type="number" min="1" max="1000000000" step="1" value="${m.loai === 'chip' ? m.giatri : 1000}"></label><label data-l1="khung">Khung ảnh${`<select name="khung" ${id ? 'disabled' : ''}>`}${Object.entries(dsMon.khung).map(([k, t]) => `<option value="${k}" ${k === m.giatri ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label data-l1="danhhieu">Danh hiệu<input name="danhhieu" maxlength="24" ${id ? 'disabled' : ''} value="${m.loai === 'danhhieu' ? esc(m.giatri) : ''}"></label>
      <label>Thứ tự hiện<input name="thutu" type="number" min="0" max="999" step="1" value="${m.thutu}"></label><label class="check"><input type="checkbox" name="bat" ${m.bat ? 'checked' : ''}>Đang bật</label><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu</button></div></form>`);
    const x = $('monf').elements, hien = () => hop.querySelectorAll('[data-l1]').forEach(e => { e.hidden = e.dataset.l1 !== x.loai.value; }); x.loai.onchange = hien; hien();
    gui($('monf'), 'qt/mon', x => ({ mon: { ...(id ? { id } : {}), ten: x.ten.value, loai: x.loai.value, gia: +x.gia.value, giatri: x.loai.value === 'chip' ? +x.chip.value : x[x.loai.value].value, bat: x.bat.checked, thutu: +x.thutu.value } }), () => { hop.close(); note('Đã lưu món.'); return render(); });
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
    mo(`<h2>Người nhận: ${esc(p.title)}</h2>${bang(['Lúc', 'Tên', 'Phần', 'Thưởng|'], r.list.map(x => { const m = +/-m(\d+)$/.exec(x.slot)?.[1]; return `<tr><td class="nw">${when(x.at)}</td><td>${esc(x.name ?? 'Đã xóa')}${may(x)}</td><td>${m ? esc(p.moc?.[m - 1]?.ten || `Mức ${m}`) : ''}</td>${so(`+${num(x.amount)} ${REWARDS[x.reward]}`)}</tr>`; }), 'Chưa có ai nhận.')}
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
      <div class="two"><label>Mỗi người tối đa (0: không giới hạn)${so1('gioihan', 0, 1000, v.gioihan)}</label><label>Tổng số suất (0: không giới hạn)${so1('suat', 0, 1000000, v.suat)}</label></div>
      <div class="two"><label>Ngày bắt đầu<input name="start" type="date" value="${v.start}"></label><label>Giờ bắt đầu<input name="gioTu" type="time" value="${v.gioTu}"></label></div><div class="two"><label>Ngày kết thúc<input name="end" type="date" value="${v.end}"></label><label>Giờ kết thúc<input name="gioDen" type="time" value="${v.gioDen}"></label></div>
      <label data-k="hien">Vị trí hiện<select name="noi">${gopY(SK_NOI, v.noi)}</select></label><div class="two" data-k="hien"><label>Nút dẫn tới<select name="toi">${gopY(TOI, v.toi)}</select></label><label>Chữ trên nút<input name="nut" maxlength="30" placeholder="Tham gia" value="${esc(v.nut)}"></label></div>
      <label class="check"><input type="checkbox" name="on" ${v.on ? 'checked' : ''}>Đang bật</label><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Hủy</button><button class="main">Lưu</button></div></form>
      <div class="sk-xt"><p class="hint">Xem trước như người chơi thấy</p><div class="sk-nd" id="skx" inert></div></div></div>`, true);
    const f = $('skf'), x = f.elements;
    const doc = () => { const loai = x.type.value, nv = loai === 'mission', co = nv && x.kieu.value !== 'anh', quaMa = loai === 'code'; return { ...(id && !ban ? { id } : {}), type: loai, title: x.title.value, desc: x.desc.value, noidung: x.noidung.value, hinh: ma, kieu: nv ? x.kieu.value : 'anh', code: quaMa ? x.code.value : '', game: nv && x.kieu.value !== 'nv' ? x.game.value : '', goal: nv && !co ? +x.goal.value : 1, reward: co ? moc[0].reward : x.reward.value, amount: co ? moc[0].amount : +x.amount.value, ...(co ? { moc } : {}), dk: x.dk.value, dkn: x.dk.value ? +x.dkn.value : 0, gioihan: +x.gioihan.value, suat: +x.suat.value, start: x.start.value, end: x.end.value, gioTu: x.start.value && x.gioTu.value, gioDen: x.end.value && x.gioDen.value, noi: quaMa ? '' : x.noi.value, toi: quaMa ? '' : x.toi.value, nut: x.nut.value, on: x.on.checked }; };
    const veMoc = () => { const nv = x.kieu.value === 'nv', o = (m, k, max) => `<input data-m="${k}" type="number" inputmode="numeric" min="1" max="${max}" step="1" required value="${m[k]}">`; $('skmoc').innerHTML = `<legend>${nv ? 'Danh sách nhiệm vụ' : 'Các mức thưởng, số ván tăng dần'}</legend>${moc.map((m, i) => `<div class="sk-m" data-i="${i}"><label>Tên (có thể bỏ trống)<input data-m="ten" maxlength="60" value="${esc(m.ten)}"></label>${nv ? `<label>Trò<select data-m="game">${troO(m.game)}</select></label>` : ''}<label>Số ván${o(m, 'goal', 100000)}</label><label>Thưởng${o(m, 'amount', 100000)}</label><label>Loại<select data-m="reward">${gopY(REWARDS, m.reward)}</select></label><button type="button" class="del" data-bomoc="${i}" ${moc.length > 1 ? '' : 'disabled'}>Bỏ</button></div>`).join('')}<button type="button" data-themmoc ${moc.length < 9 ? '' : 'disabled'}>Thêm phần thưởng</button>`; };
    // An o khong dung toi va tat luon, de trinh duyet khong bat dien
    const ve = () => {
      const loai = x.type.value, nv = loai === 'mission', co = nv && x.kieu.value !== 'anh', bat = { mission: nv, code: loai === 'code', tro: nv && x.kieu.value !== 'nv', van: nv && !co, don: !co, moc: co, dkn: !!x.dk.value, hien: loai !== 'code' };
      f.querySelectorAll('[data-k]').forEach(e => { e.hidden = !bat[e.dataset.k]; }); f.querySelectorAll('input,select,textarea').forEach(e => { e.disabled = !!e.closest('[data-k][hidden]'); });
      $('skx').innerHTML = skVe({ ...doc(), id: id || 'moi' }, { tt: () => 'ready', tien: m => Math.floor(m.goal / 2) });
    };
    veMoc(); ve();
    f.addEventListener('input', e => { const k = e.target.dataset.m; if (k) moc[+e.target.closest('.sk-m').dataset.i][k] = k === 'goal' || k === 'amount' ? +e.target.value : e.target.value; if (e.target === x.kieu || e.target === x.type) veMoc(); ve(); });
    f.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if ('themmoc' in d) moc.push({ ...moc.at(-1), ten: '', goal: Math.min(1e5, (moc.at(-1).goal || 1) * 2) }); else if (d.bomoc) moc.splice(+d.bomoc, 1); else if ('bohinh' in d) { ma = ''; x.tep.value = ''; } else return; veMoc(); ve(); });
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

  // ===== Bao cao =====
  let ky = { tu: day(29), den: day() }, bcLoai = 'nguoi', bcTrang = 0, bcSo = null;
  const MAU = ['#3987e5', '#c98500'], ngan = n => Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' tỷ' : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' tr' : Math.abs(n) >= 1e4 ? Math.round(n / 1e3) + ' N' : num(n);
  // Cot doi dat va tra cua nguoi that moi ngay
  function bieuDo(ds, tu, den) {
    const ng = []; for (let d = new Date(tu + 'T12:00'); ng.length < 92; d.setDate(d.getDate() + 1)) { const s = d.toLocaleDateString('sv'); if (s > den) break; ng.push(s); }
    const o = Object.fromEntries(ds.filter(x => x.loai === 'nguoi').map(x => [x.day, x])), W = 1000, H = 230, L = 62, D = 28, max = Math.max(0, ...ng.map(d => Math.max(o[d]?.dat || 0, o[d]?.tra || 0)));
    if (!max) return '<p class="empty">Chưa có ván nào của người thật trong khoảng này.</p>';
    const m10 = 10 ** Math.floor(Math.log10(max)), tr = [1, 2, 2.5, 5, 10].map(k => k * m10).find(k => k >= max), y = v => H - D - v / tr * (H - D - 10), b = (W - L) / ng.length, r = Math.max(2, Math.min(22, b * .36)), buoc = Math.ceil(ng.length / 8);
    const cot = (x, v, c) => { const h = H - D - y(v), k = Math.min(4, r / 2, h); return h > 0 ? `<path fill="${c}" d="M${x} ${H - D}v${-(h - k)}q0 ${-k} ${k} ${-k}h${r - 2 * k}q${k} 0 ${k} ${k}v${h - k}z"/>` : ''; };
    bcSo = ng.map(d => [d, o[d]?.dat || 0, o[d]?.tra || 0]);
    return `<div class="bieudo"><div class="chugiai"><span><i style="background:${MAU[0]}"></i>Chip đặt</span><span><i style="background:${MAU[1]}"></i>Chip trả</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Chip người thật đặt và nhận lại mỗi ngày">${[0, .5, 1].map(k => `<path d="M${L} ${y(tr * k)}H${W}" stroke="#ffffff22"/><text x="${L - 8}" y="${y(tr * k) + 4}" text-anchor="end">${ngan(tr * k)}</text>`).join('')}${bcSo.map(([d, a, t], i) => { const x = L + b * i + b / 2; return cot(x - r - 1, a, MAU[0]) + cot(x + 1, t, MAU[1]) + (i % buoc ? '' : `<text x="${x}" y="${H - 8}" text-anchor="middle">${d.slice(8)}/${d.slice(5, 7)}</text>`) + `<rect class="cot" tabindex="0" data-cot="${i}" x="${L + b * i}" y="0" width="${b}" height="${H - D}" aria-label="${dateVi(d)}: đặt ${num(a)}, trả ${num(t)}"/>`; }).join('')}</svg><div class="meo" hidden></div></div>`;
  }
  const meo = e => { const c = e.target.closest?.('[data-cot]'), k = document.querySelector('.bieudo .meo'); if (!k) return; k.hidden = !c; if (!c) return; const [d, a, t] = bcSo[+c.dataset.cot], g = k.parentElement.getBoundingClientRect(), r = c.getBoundingClientRect(); k.innerHTML = `<b>${dateVi(d)}</b><br>Đặt ${num(a)}<br>Trả ${num(t)}<br>Người chơi thua ${num(a - t)}`; k.style.top = '40px'; k.style.left = Math.max(4, Math.min(g.width - k.offsetWidth - 8, r.left - g.left + r.width / 2 - k.offsetWidth / 2)) + 'px'; };
  for (const v of ['pointermove', 'pointerdown', 'focusin']) document.addEventListener(v, meo);
  const csv = (b, t) => `<a class="nut" href="/api/admin/qt/baocao/csv?bang=${b}&tu=${ky.tu}&den=${ky.den}" download>${t}</a>`;
  async function bcNguoi() {
    const r = await api(`qt/baocao/nguoi?loai=${bcLoai}&trang=${bcTrang}&tu=${ky.tu}&den=${ky.den}`);
    return `${bang(['Tên', 'Chip đang có|', 'Đặt|', 'Trả|', 'Thua (âm là thắng)|', 'Chip nhận|', 'Ván|'], r.list.map(p => `<tr><td><button data-player="${p.id}">${esc(p.name)}</button>${may(p)}</td>${so(num(p.chip))}${so(num(p.dat))}${so(num(p.tra))}${so(num(p.dat - p.tra))}${so(num(p.nhan))}${so(num(p.van))}</tr>`), 'Chưa có ai chơi trong khoảng này.')}<div class="acts pager" ${bcTrang || r.more ? '' : 'hidden'}><button data-qt="bctr" data-v="-1" ${bcTrang ? '' : 'disabled'}>Trang trước</button><button data-qt="bctr" data-v="1" ${r.more ? '' : 'disabled'}>Trang sau</button></div>`;
  }
  pages.baocao = async () => {
    bcTrang = 0; const [r, ds] = await Promise.all([api(`qt/baocao?tu=${ky.tu}&den=${ky.den}`), bcNguoi()]);
    const tong = (l, k) => r.tro.filter(x => x.loai === l).reduce((s, x) => s + x[k], 0), nhan = l => r.nguon.filter(x => x.loai === l && x.dv === 'chip' && !['dau', 'lech', 'xoa'].includes(x.nguon)).reduce((s, x) => s + x.vao, 0), qc = r.qc.reduce((s, x) => s + x.tien, 0);
    const khoi = (l, t) => { const x = r.tong[l], sai = x.lech || x.lechDiem || x.lechSo || x.nlech; return `<div class="khoi"><h3>${t}</h3><dl><dd class="to">${num(x.chip)}</dd><dt>Chip trong ván dở</dt><dd>${num(x.cho)}</dd><dt>Chip ở bàn Casino Live</dt><dd>${num(x.live)}</dd><dt>Tổng phát ra</dt><dd>${num(x.vao)}</dd><dt>Tổng thu về</dt><dd>${num(x.ra)}</dd><dt>Tổng đặt</dt><dd>${num(x.dat)}</dd><dt>Tổng trả</dt><dd>${num(x.tra)}</dd><dt>Chênh lệch (đặt trừ trả)</dt><dd>${num(x.dat - x.tra)}</dd><dt>Số tài khoản</dt><dd>${num(x.n)}</dd></dl><div class="dc ${sai ? 'sai' : ''}">${sai ? `⚠ Lệch sổ: ${dau(x.lech)} chip, ${dau(x.lechDiem)} điểm, ở ${num(x.nlech)} tài khoản${x.lechSo ? `. Tổng theo ngày lệch ${dau(x.lechSo)} chip so với sổ từng người` : ''}` : '✓ Khớp sổ'}</div>${x.nlech ? `<div class="acts" style="margin-top:8px"><button data-qt="bclech" data-v="${l}">Xem tài khoản lệch</button></div>` : ''}</div>`; };
    const sauLoai = (ds, f) => ['nguoi', 'may'].flatMap(l => ds.filter(x => x.loai === l).map(f)), nl = x => x.loai === 'may' ? 'Máy' : 'Người thật';
    return `<div class="head"><h2>Báo cáo</h2></div><p class="luu-y">${TIN}</p><div class="haicot">${khoi('nguoi', 'Chip người chơi thật')}${khoi('may', 'Chip máy')}</div><p class="hint">Hai ô trên tính từ lúc mở sổ tới bây giờ. Các bảng dưới tính theo ngày đã chọn. Số đang giữ + trong ván + ở bàn Live = phát ra - thu về + trả - đặt.</p>
      <form class="loc" data-ky style="margin-top:18px"><label>Từ ngày<input type="date" name="tu" value="${ky.tu}" required></label><label>Đến ngày<input type="date" name="den" value="${ky.den}" required></label><button class="main">Xem</button><button type="button" data-qt="bcng" data-v="6">7 ngày</button><button type="button" data-qt="bcng" data-v="29">30 ngày</button></form>
      <div class="stats">${[['Người chơi thua (chip)', num(tong('nguoi', 'dat') - tong('nguoi', 'tra'))], ['Người chơi nhận (chip)', num(nhan('nguoi'))], ['Số ván của người thật', num(tong('nguoi', 'van'))], ['Doanh thu quảng cáo', tien(qc)]].map(([a, b]) => `<div class="card"><span>${a}</span><b>${b}</b></div>`).join('')}</div><p class="hint">Không có nạp tiền. "Nhận" là chip được tặng, từ mã quà, quản trị cộng, chuyển đến và đổi điểm.</p>
      <div class="dauh"><h3>Chip người thật đặt và nhận lại mỗi ngày</h3></div>${bieuDo(r.ngay, r.tu, r.den)}
      <div class="dauh"><h3>Theo ngày</h3>${csv('ngay', 'Xuất CSV')}</div>${bang(['Ngày', 'Loại', 'Phát ra|', 'Thu về|', 'Đặt|', 'Trả|', 'Chênh lệch|', 'Ván|'], r.ngay.map(x => `<tr><td class="nw">${dateVi(x.day)}</td><td>${nl(x)}</td>${[x.vao, x.ra, x.dat, x.tra, x.dat - x.tra, x.van].map(n => so(num(n))).join('')}</tr>`), 'Chưa có số liệu.')}
      <div class="dauh"><h3>Theo trò</h3>${csv('tro', 'Xuất CSV')}</div>${bang(['Trò', 'Loại', 'Đặt|', 'Trả|', 'Chênh lệch|', 'Tỉ lệ trả đo được|', 'Ván|'], sauLoai(r.tro, x => `<tr><td>${esc(gameName(x.tro))}</td><td>${nl(x)}</td>${[num(x.dat), num(x.tra), num(x.dat - x.tra), x.dat ? pt(x.tra / x.dat, 1) : '', num(x.van)].map(so).join('')}</tr>`), 'Chưa có ván nào.')}<p class="hint">Ít ván thì tỉ lệ đo được còn dao động nhiều quanh mức đã đặt.</p>
      <div class="dauh"><h3>Nguồn chip và điểm</h3>${csv('nguon', 'Xuất CSV')}</div>${bang(['Nguồn', 'Loại', 'Đơn vị', 'Phát ra|', 'Thu về|'], sauLoai(r.nguon, x => `<tr><td>${esc(x.ten)}</td><td>${nl(x)}</td><td>${DV[x.dv]}</td>${so(num(x.vao))}${so(num(x.ra))}</tr>`), 'Chưa có gì.')}
      <div class="dauh"><h3>Theo người</h3><div class="acts"><button data-qt="bcl" data-v="nguoi" class="${bcLoai === 'nguoi' ? 'main' : ''}">Người thật</button><button data-qt="bcl" data-v="may" class="${bcLoai === 'may' ? 'main' : ''}">Máy</button>${csv('nguoi', 'Xuất CSV')}</div></div><div id="bcn">${ds}</div>
      <div class="dauh"><h3>Doanh thu quảng cáo (tiền Việt)</h3>${csv('quangcao', 'Xuất CSV')}</div>${bang(['Đối tác', 'Đơn giá', 'Lượt hiện|', 'Lượt bấm|', 'Doanh thu|'], r.qc.map(x => `<tr><td>${esc(x.ten)}</td><td>${num(x.gia)} ${GIA[x.cach]}</td>${so(num(x.hien))}${so(num(x.bam))}${so(tien(x.tien))}</tr>`), 'Chưa có lượt nào trong khoảng này.')}<p class="hint">Tính từ số đếm thật và đơn giá đã nhập, tách khỏi chip. Đây là số ước tính để đối chiếu với đối tác.</p>`;
  };
  const veNguoi = async () => { $('bcn').innerHTML = await bcNguoi(); };

  // ===== Su kien =====
  document.addEventListener('submit', e => {
    const f = e.target, x = f.elements;
    if ('loc' in f.dataset) { e.preventDefault(); loc = { q: x.q.value.trim(), loai: x.loai.value, tt: x.tt.value, xep: x.xep.value }; from = 0; render(); }
    else if ('ky' in f.dataset) { e.preventDefault(); ky = { tu: x.tu.value, den: x.den.value }; render(); }
    else if ('moitro' in f.dataset) { e.preventDefault(); for (const id of Object.keys(tl.bang)) datMuc(id, x.m.value); }
  });
  document.addEventListener('change', e => { const d = e.target.dataset; if (d.muc) datMuc(d.muc, e.target.value); else if (e.target.closest('[data-loc]') && e.target.tagName === 'SELECT') e.target.form.requestSubmit(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-qt]'); if (!b) return;
    const { qt, id, v } = b.dataset, n = +id, lam = async fn => { b.disabled = true; try { await fn(); } catch (x) { note(x.message, true); } finally { b.disabled = false; } };
    if (qt === 'tlxem') lam(() => xemTile(id)); else if (qt === 'tlmd') datMuc(id, ''); else if (qt === 'tlve') Object.keys(tl.bang).forEach(i => datMuc(i, '')); else if (qt === 'tlbo') Object.keys(doi).forEach(i => datMuc(i, String(tl.muc[i] ?? ''))); else if (qt === 'tlluu') lam(luuTile);
    else if (qt === 'mbat') act(b, () => api('qt/may/bat', { id: n, bat: !!v }));
    else if (qt === 'mon') suaMon(n || 0); else if (qt === 'monbat') { const m = dsMon.mon.find(x => x.id === n); act(b, () => api('qt/mon', { mon: { ...monGoc(m), bat: !m.bat } })); }
    else if (qt === 'sksua') suaSk(id); else if (qt === 'skban') suaSk(id, true); else if (qt === 'sknhan') lam(() => skNhan(id)); else if (qt === 'sktr') lam(() => skNhan(id, +v)); else if (qt === 'sklen' || qt === 'skxuong') act(b, () => api('promo/order', { id, huong: qt === 'sklen' ? -1 : 1 }));
    else if (qt === 'qc') suaQc(n || 0); else if (qt === 'qcbat') { const x = dsQc.list.find(y => y.id === n); act(b, () => api('qt/qc', { qc: { ...qcGoc(x), bat: !x.bat } })); }
    else if (qt === 'bcng') { ky = { tu: day(+v), den: day() }; render(); } else if (qt === 'bcl') lam(async () => { bcLoai = v; bcTrang = 0; await veNguoi(); document.querySelectorAll('[data-qt=bcl]').forEach(x => x.classList.toggle('main', x.dataset.v === v)); }); else if (qt === 'bctr') lam(() => { bcTrang += +v; return veNguoi(); });
    else if (qt === 'bclech') { loc = { q: '', loai: v, tt: 'lech', xep: '' }; page = 'players'; from = 0; render(); }
  });
  // Dau moi truong: lay tu dau nam trong co so du lieu, de khong nham DEV voi LIVE
  if ('api' in document.documentElement.dataset) fetch('/api/state').then(r => r.json()).then(r => { const e = document.createElement('span'); e.className = 'moi' + (r.cfg.dev ? ' dev' : ''); e.textContent = r.cfg.dev ? 'DEV' : 'LIVE'; $('side').querySelector('h1').append(e); }).catch(() => {});
  return { hop };
})();
