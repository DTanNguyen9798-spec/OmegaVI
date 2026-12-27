// Quan tri marketing mo phong: chien dich, nuoc duoc duyet, so theo ngay, chi phi moi nguoi moi, quay lai, hoan von. Moi quyen va phep tinh o may chu (marketing.js)
let D, sua = null, mo = new Set(); // sua: chien dich dang mo trong bieu mau; mo: the dang mo, giu lai sau khi tai lai
const api2 = (p, b) => api('admin/mk' + p, b), ngayVn = d => d.split('-').reverse().join('/');
const pt = x => (x * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';
const giuHtml = g => g.ve === null ? `<span class="nguon">${g.thieu ? `chưa nhập ${fmt(g.thieu)} ngày` : 'chưa đủ ngày'}</span>` : `${pt(g.ve / g.nguoi)} <span class="nguon">(${fmt(g.ve)}/${fmt(g.nguoi)}${g.thieu ? `, thiếu ${fmt(g.thieu)} ngày` : ''})</span>`;
const vonHtml = h => ({ chua: () => 'Chưa có chi phí', khong: () => 'Chưa thấy đường hoàn vốn', xong: () => `Ngày thứ ${fmt(h.ngay)}`, uoc: () => `Ước ngày thứ ${fmt(h.ngay)}` })[h.tt]();
const giaMoi = x => x.giaMoi === null ? '-' : usd(Math.round(x.giaMoi)), COT = ['Chi (USD giả lập)', 'Người mới', 'Chi phí mỗi người mới (USD giả lập)', 'Quay lại 1 ngày', '7 ngày', '30 ngày', 'Thu lại sau phí'];
const cot = x => [usd(x.chi), fmt(x.moi), giaMoi(x), ...x.giu.map(giuHtml), x.hoi === null ? '-' : pt(x.hoi)];
const chon = (ds, v) => ds.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('');
const xu = v => Math.round(Number(v) * 100);
// Khoa nut trong luc gui: bam hai lan khong gui hai lenh. Loi thi giu nguyen o dang nhap
async function lam(fn, xong) {
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { const r = await fn(); await tai(); bao(typeof xong === 'function' ? xong(r) : xong); } catch (e) { bao(e.message, true); }
  nut.forEach(b => { b.disabled = false; });
}

const mauHtml = () => {
  const x = sua ?? { ten: '', kenh: 'google', nuoc: 'CW', tuoi: 18, nsNgay: 1000, tu: D.homNay, den: D.homNay, mau: '' }, khoa = x.batLuc ? 'disabled' : '';
  return `<h2 id="mauTen">${sua ? `Sửa chiến dịch #${sua.id}` : 'Tạo chiến dịch'}</h2><form id="cd" class="card oluoi">
    <label>Tên<input name="ten" required minlength="3" maxlength="60" value="${esc(x.ten)}"></label>
    <label>Kênh<select name="kenh" ${khoa}>${chon(Object.entries(D.kenh), x.kenh)}</select></label>
    <label>Nước<select name="nuoc" ${khoa}><optgroup label="Hỏi luật sư trước">${chon(D.nuoc.map(n => [n.ma, n.ten]), x.nuoc)}</optgroup><optgroup label="Không được chạy">${chon(D.cam.map(n => [n.ma, n.ten]))}</optgroup></select></label>
    <label>Từ tuổi<input name="tuoi" type="number" required min="18" max="99" value="${x.tuoi}"></label>
    <label>Ngân sách mỗi ngày (USD giả lập)<input name="nsNgay" type="number" required min="0" max="100000" step="0.01" value="${x.nsNgay / 100}"></label>
    <label>Chạy từ<input name="tu" type="date" required value="${x.tu}" ${khoa}></label><label>Đến<input name="den" type="date" required value="${x.den}"></label>
    <label class="het">Mẫu quảng cáo<textarea name="mau" required minlength="10" maxlength="500">${esc(x.mau)}</textarea></label>
    <p class="mo het">Câu luôn kèm theo: ${esc(D.cau)}<br>Luôn loại trừ: ${esc(D.loaiTru)}.<br>Bộ lọc chữ chỉ bắt được câu thường gặp: vẫn cần người duyệt mẫu trước khi dùng.${x.batLuc ? '<br>Đổi ngân sách thì tính từ hôm nay, các ngày trước giữ mức cũ.' : ''}</p>
    <div class="hang"><button class="main">${sua ? 'Lưu' : 'Tạo bản nháp'}</button>${sua ? '<button type="button" id="thoi">Thôi sửa</button>' : ''}</div></form>`;
};
const cdHtml = x => `<details class="card cd" data-cd="${x.id}" ${mo.has(x.id) ? 'open' : ''}><summary><b>${esc(x.ten)}</b> · ${esc(D.kenh[x.kenh])} · ${esc(D.nuoc.find(n => n.ma === x.nuoc).ten)} · <b>${x.tt}</b>${x.canh.some(c => c.nang) ? ' · <span class="loi">Có cảnh báo</span>' : ''}</summary>
  ${x.canh.map(c => `<p class="${c.nang ? 'loi' : 'canh'}">${esc(c.nd)}</p>`).join('')}${!x.bat && x.chan ? `<p class="loi">Chưa bật được: ${esc(x.chan)}</p>` : ''}
  <p class="mo">${ngayVn(x.tu)} đến ${ngayVn(x.den)}, từ ${x.tuoi} tuổi, ngân sách ${usd(x.nsNgay)} USD giả lập mỗi ngày.</p><p class="tin">${esc(x.mau)}\n${esc(D.cau)}</p>
  <div class="so" style="margin-top:10px">${[['Chi (USD giả lập)', usd(x.chi)], ['Người mới', fmt(x.moi)], ['Chi phí mỗi người mới', giaMoi(x)], ['Thu (USD giả lập)', usd(x.thu)], ['Thu lại sau phí', x.hoi === null ? '-' : pt(x.hoi)], ['Hoàn vốn', vonHtml(x.hoanVon)]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
  <p>Quay lại sau 1 ngày: ${giuHtml(x.giu[0])}; 7 ngày: ${giuHtml(x.giu[1])}; 30 ngày: ${giuHtml(x.giu[2])}.</p>
  ${D.sua ? `<div class="hang"><button data-bat="${x.id}" data-v="${x.bat ? '' : 1}">${x.bat ? 'Dừng' : 'Bật (mô phỏng)'}</button><button data-sua="${x.id}">Sửa</button>${x.batLuc ? '' : `<button data-xoa="${x.id}">Xóa bản nháp</button>`}${x.batLuc ? Object.entries(D.kb).map(([k, t]) => `<button data-mau="${x.id}" data-kb="${k}">Điền số mẫu: ${esc(t)}</button>`).join('') : ''}</div>` : ''}
  ${D.sua && x.batLuc ? `<h2>Nhập số một ngày (mô phỏng)</h2><form data-ngay="${x.id}" class="oluoi"><label>Ngày<input name="day" type="date" required min="${x.tu}" max="${D.homNay}" value="${D.homNay}"></label><label>Chi (USD giả lập)<input name="chi" type="number" required min="0" step="0.01"></label><label>Người mới<input name="moi" type="number" required min="0" max="500" step="1"></label>
    ${[1, 7, 30].map((n, i) => `<label>Quay lại sau ${n} ngày<input name="ve${i}" type="number" min="0" step="1" placeholder="để trống nếu chưa có"></label>`).join('')}<label>Thu (USD giả lập)<input name="thu" type="number" required min="0" step="0.01" value="0"></label><div class="hang"><button class="main">Lưu ngày này</button></div></form>` : ''}
  ${x.dong.length ? `<h2>31 ngày có số gần nhất</h2>` : ''}${bang(['Ngày', 'Chi', 'Ngân sách', 'Người mới', 'Quay lại 1/7/30', 'Thu', 'Nguồn số', ...D.sua ? [''] : []], x.dong.map(d => [ngayVn(d.day), d.chi > d.ns ? `<span class="loi">${usd(d.chi)} vượt</span>` : usd(d.chi), usd(d.ns), fmt(d.moi), d.ve.map(v => v === null ? '-' : fmt(v)).join(' / '), usd(d.thu), d.nguon === 'tay' ? 'Nhập tay, mô phỏng' : 'Số mẫu, mô phỏng', ...D.sua ? [`<button data-chep="${x.id}" data-day="${d.day}">Sửa</button>`] : []]), 'Chưa có số ngày nào.')}</details>`;
// Chu duyet; Quan ly chi bo duoc dau dang co
const nuocHtml = n => `<form class="card" data-nuoc="${n.ma}"><b>${esc(n.ten)}</b>${[['Duyệt', n.ai, n.at, n.ly], ['Bỏ duyệt', n.boAi, n.boAt, n.boLy]].map(([t, ai, at, ly]) => ai ? `<br><span class="nguon">${t}: ${esc(ai)}, ${gio(at)}: ${esc(ly)}</span>` : '').join('')}<div class="hang">${[['luat', 'Luật sư đã duyệt', n.luat], ['moBan', 'Đã mở bán', n.moBan], ...Object.entries(D.kenh).map(([k, t]) => ['k_' + k, t, n.kenh.includes(k)])].map(([k, t, v]) => `<label><input type="checkbox" name="${k}" ${v ? 'checked' : ''} ${D.chu || D.sua && v ? '' : 'disabled'}> ${esc(t)}</label>`).join('')}</div>${D.chu || D.sua && (n.luat || n.moBan || n.kenh.length) ? `<div class="hang"><button>${D.chu ? 'Lưu duyệt (mô phỏng)' : 'Lưu bỏ duyệt'}</button></div>` : ''}</form>`;

async function tai() {
  try { D = await api2(''); } catch (e) { return loiTrang(e, true); }
  const t = D.tong, nhom = (ten, ds) => `<h2>${ten}</h2>${bang(['', 'Chiến dịch', ...COT], ds.map(x => [esc(x.ten), fmt(x.so), ...cot(x)]), 'Chưa có chiến dịch.')}`;
  $('trang').innerHTML = `<div class="card so">${COT.map((a, i) => `<div><span>${a}</span><b>${cot(t)[i]}</b></div>`).join('')}</div>
    <p class="mo">Chi phí mỗi người mới = tổng chi chia số người mới. Quay lại chỉ tính ngày đã đủ 1, 7, 30 ngày và đã nhập số. Thu lại đã trừ phí ${D.phi}%. Hoàn vốn: ngày tính từ ngày chạy đầu; khi chưa đủ thì ước theo tiền thu 7 ngày gần nhất, coi như ngừng chi. Dưới 100 người thì tỉ lệ còn dao động mạnh.</p>
    <h2>Chiến dịch</h2>${D.cd.map(cdHtml).join('') || '<p class="mo">Chưa có chiến dịch.</p>'}
    ${D.sua ? mauHtml() : '<p class="mo">Vai trò của bạn chỉ xem.</p>'}
    ${nhom('Theo kênh', D.theoKenh)}${nhom('Theo nước', D.theoNuoc)}
    <h2>Nước được duyệt (mô phỏng)</h2><p class="mo">Ngoài đời chưa nước nào được duyệt; đánh dấu ở đây chỉ để thử, không phải ý kiến luật sư. Cần đủ ba điều: luật sư duyệt, đã mở bán, kênh cho phép. Chỉ Chủ duyệt được; Quản lý chỉ bỏ duyệt được. Bỏ một điều thì chiến dịch đang bật ở đó dừng ngay.</p>
    ${D.nuoc.map(nuocHtml).join('')}<details class="card"><summary>Nước không được chạy (${D.cam.length})</summary>${D.cam.map(n => `<p><b>${esc(n.ten)}</b>: ${esc(n.ly)}.</p>`).join('')}</details>`;
  gan();
}
function gan() {
  const nut = (ten, fn) => document.querySelectorAll(`[data-${ten}]`).forEach(b => b.onclick = () => fn(+b.dataset[ten], b.dataset));
  const veMau = x => { sua = x; tai().then(() => $('mauTen')?.scrollIntoView()); };
  document.querySelectorAll('details[data-cd]').forEach(d => d.ontoggle = () => mo[d.open ? 'add' : 'delete'](+d.dataset.cd));
  nut('bat', (id, d) => lam(() => api2('/bat', { id, bat: !!d.v }), d.v ? 'Đã bật chiến dịch mô phỏng.' : 'Đã dừng.'));
  nut('sua', id => veMau(D.cd.find(x => x.id === id)));
  nut('xoa', id => confirm('Xóa bản nháp này?') && lam(async () => { await api2('/xoa', { id }); if (sua?.id === id) sua = null; }, 'Đã xóa bản nháp.'));
  nut('mau', (id, d) => lam(() => api2('/mau', { id, kb: d.kb }), r => `Đã điền số mẫu cho ${fmt(r.n)} ngày. Số nhập tay giữ nguyên.`));
  nut('chep', (id, { day }) => {
    const d = D.cd.find(x => x.id === id).dong.find(x => x.day === day), f = document.querySelector(`[data-ngay="${id}"]`), e = f.elements;
    e.day.value = day; e.chi.value = d.chi / 100; e.moi.value = d.moi; e.thu.value = d.thu / 100; d.ve.forEach((v, i) => e['ve' + i].value = v ?? ''); f.scrollIntoView({ block: 'center' });
  });
  document.querySelectorAll('form[data-ngay]').forEach(f => f.onsubmit = ev => {
    ev.preventDefault(); const e = f.elements;
    lam(() => api2('/ngay', { id: +f.dataset.ngay, day: e.day.value, chi: xu(e.chi.value), moi: Number(e.moi.value), ve: [0, 1, 2].map(i => e['ve' + i].value === '' ? null : Number(e['ve' + i].value)), thu: xu(e.thu.value) }), 'Đã lưu số mô phỏng.');
  });
  document.querySelectorAll('form[data-nuoc]').forEach(f => f.onsubmit = ev => {
    ev.preventDefault(); const reason = prompt('Lý do (ít nhất 3 ký tự):'), e = f.elements; if (reason === null) return;
    lam(() => api2('/nuoc', { ma: f.dataset.nuoc, cu: D.nuoc.find(n => n.ma === f.dataset.nuoc).cu, luat: e.luat.checked, moBan: e.moBan.checked, kenh: Object.keys(D.kenh).filter(k => e['k_' + k].checked), reason }), r => r.dung.length ? `Đã lưu. Đã dừng ${r.dung.length} chiến dịch ở nước này.` : 'Đã lưu.');
  });
  if ($('thoi')) $('thoi').onclick = () => veMau(null);
  if ($('cd')) $('cd').onsubmit = ev => {
    ev.preventDefault(); const e = ev.target.elements, v = k => e[k].value;
    lam(async () => { const r = await api2('/cd', { ...sua && { id: sua.id }, ten: v('ten'), kenh: v('kenh'), nuoc: v('nuoc'), tuoi: Number(v('tuoi')), nsNgay: xu(v('nsNgay')), tu: v('tu'), den: v('den'), mau: v('mau') }); sua = null; mo.add(r.id); }, 'Đã lưu chiến dịch.');
  };
}
tai();
