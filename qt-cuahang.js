// Quan tri cua hang chip mo phong: so don, hoan don, khoa mua, gia goi. Moi quyen va phep tinh o may chu (cuahang.js)
let loc = {}, quyen; // quyen: cac duong vai nay goi duoc, Chu thi khong co (goi duoc het)
const lamDuoc = d => !quyen || quyen.includes(d); // chi de an nut, quyen that kiem o may chu (phongthu.js)
const api2 = (p, b) => api('admin/ch' + p, b);
// Khoa nut trong luc gui: bam hai lan khong gui hai lenh. Loi thi giu nguyen o dang nhap
async function lam(fn, xong) {
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { const r = await fn(); await tai(); bao(typeof xong === 'function' ? xong(r) : xong); } catch (e) { bao(e.message, true); }
  nut.forEach(b => { b.disabled = false; });
}
const lyDo = () => prompt('Lý do (ít nhất 3 ký tự):');
async function tai(cu) { // cu: bo loc truoc, co khi vua bam Loc. Loc sai (vd khoang ngay nguoc) thi bao loi va giu nguyen trang
  try {
    quyen = (await api('admin/me')).quyen;
    const d = await api2('?' + new URLSearchParams(loc)), t = d.tong, ql = lamDuoc('POST ch/hoan'), khoa = d.khoaDuoc; // khoa va mo khoa chung mot duong, may chu noi vai nay co khoa duoc khong
    const nhom = (ten, ds) => `<h2>${ten}</h2>${bang(['Nhóm', 'Đơn', 'Đã giao', 'Đang chờ', 'Đã hoàn', 'Gộp (đ giả lập)', 'Hoàn (đ giả lập)', 'Chip giao', 'Chip thu lại'], ds.map(x => [esc(x.ten), fmt(x.don), fmt(x.giao), fmt(x.cho), fmt(x.hoan), fmt(x.gop), fmt(x.hoanTien), fmt(x.chip), fmt(x.thu)]), 'Chưa có đơn.')}`;
    $('trang').innerHTML = `<form id="loc" class="hang"><label>Từ <input type="date" name="tu" value="${esc(loc.tu ?? '')}"></label><label>Đến <input type="date" name="den" value="${esc(loc.den ?? '')}"></label><select name="tt" aria-label="Trạng thái đơn"><option value="">Mọi trạng thái</option>${Object.entries(d.ttTen).map(([k, v]) => `<option value="${k}" ${loc.tt === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select><input name="q" aria-label="Tên hoặc số đơn" placeholder="Tên hoặc số đơn" value="${esc(loc.q ?? '')}"><button>Lọc</button></form>
      <div class="card so">${[['Gộp (đ giả lập)', fmt(t.gop)], ['Hoàn (đ giả lập)', fmt(t.hoanTien)], ['Còn lại (đ giả lập)', fmt(t.gop - t.hoanTien)], ['Số đơn đã giao', fmt(t.giao)], ['Người có đơn chưa hoàn', fmt(t.nguoi)], ['Chip giao', fmt(t.chip)], ['Chip thu lại', fmt(t.thu)], ['Chip không thu được', fmt(t.thieu)]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
      <p class="${d.doiSoat.lech ? 'loi' : 'mo'}">Đối soát toàn bộ: chip theo sổ đơn ${fmt(d.doiSoat.don)}, theo sổ chip ${fmt(d.doiSoat.so)}, lệch ${fmt(d.doiSoat.lech)}.</p>
      <h2>Sổ đơn</h2>${bang(['Đơn', 'Lúc', 'Người chơi', 'Gói', 'Chip', 'đ giả lập', 'Trạng thái', 'Việc'], d.don.map(x => [`#${x.id}`, gio(x.at), esc(x.nguoi ?? '#' + x.pid), esc(x.ten), fmt(x.chip), fmt(x.gia), x.tt === 'hoan' ? `Đã hoàn: ${esc(d.ly[x.ly])} (thu ${fmt(x.thu)}${x.thieu ? `, thiếu ${fmt(x.thieu)}` : ''}). ${esc(x.lydo)}` : esc(d.ttTen[x.tt]),
        x.tt === 'ok' ? `${ql ? `<select data-ly="${x.id}" aria-label="Trường hợp hoàn đơn #${x.id}"><option value="">(chọn trường hợp)</option>${Object.entries(d.ly).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select> <button data-hoan="${x.id}">Hoàn đơn</button> ` : ''}${khoa ? `<button data-khoa="${x.pid}">Khóa mua</button>` : ''}` : x.tt === 'cho' && ql ? `<button data-duyet="${x.id}">Giả lập: đã trả</button> <button data-huy="${x.id}">Giả lập: hủy</button>` : '']), 'Chưa có đơn.')}
      ${nhom('Theo gói', d.theoGoi)}${nhom('Theo ngày', d.theoNgay)}
      <h2>Đang khóa mua</h2>${bang(['Người chơi', 'Kiểu', ''], d.khoa.map(x => [esc(x.ten), x.khoaQt ? 'Quản trị khóa' : 'Tự khóa', x.khoaQt && ql ? `<button data-mokhoa="${x.id}">Mở khóa</button>` : '']), 'Không có ai.')}
      ${lamDuoc('POST ch/goi') ? `<h2>Gói chip</h2><form id="goi" class="card">${bang(['Mã', 'Tên', 'Giá (đ giả lập)', 'Chip', 'Bán'], d.goi.map(g => [esc(g.id), `<input name="ten" aria-label="Tên gói ${esc(g.id)}" value="${esc(g.ten)}" maxlength="30">`, `<input name="gia" aria-label="Giá gói ${esc(g.id)} (đ giả lập)" value="${g.gia}" type="number" min="1" ${g.gia > 20000000 ? '' : 'max="20000000"'} step="1">${g.gia > 20000000 ? '<p class="canh">Giá vượt trần 20 triệu đ một ngày nên không ai mua được: gói đang tắt. Đặt lại giá rồi mới bật.</p>' : ''}`, `<input name="chip" aria-label="Chip gói ${esc(g.id)}" value="${g.chip}" type="number" min="1">`, `<input name="bat" aria-label="Bán gói ${esc(g.id)}" type="checkbox" ${g.bat ? 'checked' : ''}>`]), '')}<div class="hang"><button class="main">Lưu gói</button></div></form>` : ''}`;
    $('loc').onsubmit = e => { e.preventDefault(); const cu = loc; loc = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v)); bao(''); tai(cu); };
    const nut = (ten, fn) => document.querySelectorAll(`[data-${ten}]`).forEach(b => b.onclick = () => { const r = lyDo(); if (r !== null) fn(+b.dataset[ten], r); });
    nut('hoan', (don, reason) => lam(() => api2('/hoan', { don, reason, ly: document.querySelector(`[data-ly="${don}"]`).value }), r => `Đã hoàn, thu ${fmt(r.thu)} chip, thiếu ${fmt(r.thieu)}.`));
    nut('duyet', (don, reason) => lam(() => api2('/cho', { don, reason, duyet: true }), 'Đã giao chip.'));
    nut('huy', (don, reason) => lam(() => api2('/cho', { don, reason, duyet: false }), 'Đã hủy đơn.'));
    nut('khoa', (id, reason) => lam(() => api2('/khoa', { id, reason, khoa: true }), 'Đã khóa mua.'));
    nut('mokhoa', (id, reason) => lam(() => api2('/khoa', { id, reason, khoa: false }), 'Đã mở khóa.'));
    if ($('goi')) $('goi').onsubmit = e => {
      e.preventDefault();
      const cot = n => [...e.target.querySelectorAll(`[name="${n}"]`)], [ten, gia, chip, bat] = ['ten', 'gia', 'chip', 'bat'].map(cot);
      lam(() => api2('/goi', { cu: d.cuGoi, goi: d.goi.map((g, i) => ({ id: g.id, ten: ten[i].value, gia: Number(gia[i].value), chip: Number(chip[i].value), bat: bat[i].checked })) }), 'Đã lưu gói.');
    };
  } catch (e) { if (!cu || e.status !== 400) return loiTrang(e, true); loc = cu; bao(e.message, true); }
}
tai();
