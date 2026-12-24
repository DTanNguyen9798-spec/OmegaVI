// Quan tri phan gioi thieu. Moi quyen va phep tinh o may chu (gioithieu.js)
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LOAI = { cuoc: 'Cược', nhan: 'Chip nhận', quanly: 'Quản lý', doanhso: 'Doanh số' };
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
let xem = '';
async function api(path, body) {
  let r, d;
  try {
    r = await fetch('/api/admin/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    d = await r.json();
  } catch { throw new Error('Không nối được máy chủ. Kiểm tra node dev.js còn chạy không.'); }
  if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
const o = (name, v, w = 90) => `<input name="${name}" value="${esc(v)}" style="width:${w}px;background:#0006;border:1px solid #6d52b8;border-radius:8px;padding:4px 8px">`;
const so = v => Number(String(v).trim().replace(/\./g, '').replace(',', '.'));
const phanTram = v => Number(String(v).trim().replace(',', '.'));
async function tai() {
  try {
    const [d, cay, s] = await Promise.all([api('gt'), api('gt/cay' + (xem ? '?q=' + encodeURIComponent(xem) : '')), api('gt/so')]), c = d.cau, t = d.tong;
    $('trang').innerHTML = `
      <div class="card so"><div><span>Có người giới thiệu</span><b>${fmt(t.coCha)}/${fmt(t.thanhVien)}</b></div><div><span>Doanh số hợp lệ 30 ngày</span><b>${fmt(t.doanhSo30)}</b></div><div><span>Vào sổ hôm nay</span><b>${fmt(t.homNay)}</b></div><div><span>Vào sổ 30 ngày</span><b>${fmt(t.ba_muoi)}</b></div><div><span>Đã nhận (mọi lúc)</span><b>${fmt(t.daNhan)}</b></div><div><span>Chờ nhận</span><b>${fmt(t.tatCa - t.daNhan)}</b></div><div><span>Nghi tài khoản ảo</span><b>${fmt(t.nghi)}</b></div></div>
      <div class="hang"><button class="main" id="chot">Chốt hoa hồng ngay</button></div>
      <h2>Cấu hình</h2><p class="${d.toiDa > 1 ? 'canh' : 'mo'}">Cấu hình đang lưu chi tối đa ${d.toiDa.toFixed(2).replace('.', ',')}% doanh số. Trên 1% có thể làm chip phình (nhà cái giữ ít nhất khoảng 1,06%).</p>
      <form id="cau" class="card">
        <label class="hang"><input type="checkbox" name="bat" ${c.bat ? 'checked' : ''}> Bật chương trình</label>
        <label class="hang"><input type="checkbox" name="chanCungMang" ${c.chanCungMang ? 'checked' : ''}> Không trả cho tài khoản đăng ký cùng địa chỉ mạng với người giới thiệu</label>
        <p class="hang">Tỉ lệ % theo tầng F1, F2…: ${o('tyLe', c.tyLe.join(' ; '), 180)} Trên chip nhận: ${o('tyLeNhan', c.tyLeNhan.join(' ; '), 120)}</p>
        <p class="mo">Cách nhau bằng dấu chấm phẩy; số lẻ dùng dấu phẩy hoặc chấm, ví dụ 0,3 ; 0,1 ; 0,05.</p>
        <p class="hang">F1 hoạt động từ (chip/30 ngày) ${o('f1Toi', c.f1Toi)} Giữ cấp (ngày) ${o('giuNgay', c.giuNgay, 60)}</p>
        <p class="hang">Trần mỗi người/ngày ${o('nguoiNgay', c.tran.nguoiNgay)} Trần hệ thống/ngày ${o('heThongNgay', c.tran.heThongNgay, 120)}</p>
        <h2>Cấp bậc</h2><p class="mo">Xóa tên để bỏ một cấp; dòng trống cuối để thêm cấp.</p>
        ${bang(['Tên', 'F1', 'Doanh số nhóm', 'Hệ số', 'Nhận tới tầng', 'Quản lý %'], [...c.cap, ...(c.cap.length < 8 ? [{ ten: '', f1: '', nhom: '', heSo: '', tang: '', ql: '' }] : [])].map(k => [o('cap_ten', k.ten, 110), o('cap_f1', k.f1, 60), o('cap_nhom', k.nhom, 110), o('cap_heSo', k.heSo, 60), o('cap_tang', k.tang, 50), o('cap_ql', k.ql, 60)]), '')}
        <h2>Thưởng doanh số (F1, theo tháng)</h2>
        ${bang(['Doanh số từ', 'Thưởng chip'], [...c.mocDs, ...(c.mocDs.length < 8 ? [{ ds: '', thuong: '' }] : [])].map(m => [o('moc_ds', m.ds, 130), o('moc_thuong', m.thuong, 110)]), '')}
        <div class="hang"><button class="main">Lưu cấu hình</button></div></form>
      <h2>Cây giới thiệu</h2><form id="tim" class="hang">${o('q', xem, 220)}<button>Xem tài khoản</button>${xem ? '<button type="button" id="goc">Về gốc</button>' : ''}</form>
      ${cay.nguoi ? `<div class="card"><p><b>${esc(cay.nguoi.ten)}</b> · #${cay.nguoi.id} · mã ${esc(cay.nguoi.ma)} · cấp ${esc(cay.nguoi.cap)}${cay.nguoi.khoa ? ' · <span class="loi">đang khóa hoa hồng</span>' : ''}${cay.nguoi.nghi ? ' · <span class="loi">nghi tài khoản ảo</span>' : ''}</p>
        <p class="mo">Tuyến trên: ${cay.nguoi.tren.map(esc).join(' ← ') || 'không có'}</p><p class="mo">Cược hợp lệ 30 ngày ${fmt(cay.nguoi.ds)} · F1 hoạt động ${fmt(cay.nguoi.f1)} · doanh số nhóm ${fmt(cay.nguoi.nhom)} · chờ nhận ${fmt(cay.nguoi.cho)}</p>
        <div class="hang"><button id="khoa">${cay.nguoi.khoa ? 'Mở khóa hoa hồng' : 'Khóa hoa hồng'}</button><button id="gan">Đổi người giới thiệu</button></div></div>
        ${bang(['F1', 'Cấp', 'Cược 30 ngày', 'Số F1 của họ', ''], cay.con.map(x => [`${esc(x.ten)}${x.nghi ? ' (nghi ảo)' : ''}${x.khoa ? ' (khóa)' : ''}`, esc(x.cap), fmt(x.ds), fmt(x.con), `<button data-xem="#${x.id}">Xem</button>`]), 'Chưa có F1.')}`
      : bang(['Tài khoản gốc', 'Số F1', ''], cay.goc.map(x => [esc(x.ten), fmt(x.con), `<button data-xem="#${x.id}">Xem</button>`]), 'Chưa có ai.')}
      <h2>Người nhận nhiều nhất (30 ngày)</h2>${bang(['Tên', 'Chip'], d.dau.map(x => [esc(x.ten), fmt(x.so)]), 'Chưa có.')}
      <h2>Sổ hoa hồng (50 dòng mới nhất)</h2>${bang(['Ngày', 'Người nhận', 'Khoản', 'Từ', 'Tính trên', 'Chip'], s.list.map(x => [x.ngay, esc(x.ten ?? '#' + x.pid), LOAI[x.loai], x.tang ? `F${x.tang} ${esc(x.tuTen ?? '')}` : '', fmt(x.goc), fmt(x.so)]), 'Sổ trống.')}`;
    const lam = async (fn, xong) => { try { const r = await fn(); bao(typeof xong === 'function' ? xong(r) : xong); await tai(); } catch (e) { bao(e.message, true); } };
    $('chot').onclick = () => lam(() => api('gt/chot', {}), r => `Đã chốt, thêm ${fmt(r.them)} chip vào sổ.`);
    $('tim').onsubmit = e => { e.preventDefault(); xem = e.target.elements.q.value.trim(); tai(); };
    if ($('goc')) $('goc').onclick = () => { xem = ''; tai(); };
    document.querySelectorAll('[data-xem]').forEach(b => b.onclick = () => { xem = b.dataset.xem; tai(); });
    if ($('khoa')) $('khoa').onclick = () => { const r = prompt('Lý do (ít nhất 3 ký tự):'); if (r !== null) lam(() => api('gt/khoa', { id: cay.nguoi.id, khoa: !cay.nguoi.khoa, reason: r }), 'Đã lưu.'); };
    if ($('gan')) $('gan').onclick = () => { const cha = prompt('Tên người giới thiệu mới (để trống = bỏ):'); if (cha === null) return; const r = prompt('Lý do:'); if (r !== null) lam(() => api('gt/gan', { id: cay.nguoi.id, cha: cha.trim(), reason: r }), 'Đã gắn.'); };
    $('cau').onsubmit = e => {
      e.preventDefault();
      const f = e.target, cot = n => [...f.querySelectorAll(`[name="${n}"]`)].map(i => i.value.trim());
      const day = v => v.split(';').map(x => x.trim()).filter(Boolean).map(phanTram);
      const ten = cot('cap_ten'), c2 = k => cot('cap_' + k), [f1, nhom, heSo, tang, ql] = ['f1', 'nhom', 'heSo', 'tang', 'ql'].map(c2), ds = cot('moc_ds'), thuong = cot('moc_thuong');
      const cauMoi = {
        bat: f.elements.bat.checked, chanCungMang: f.elements.chanCungMang.checked, f1Toi: so(f.elements.f1Toi.value), giuNgay: so(f.elements.giuNgay.value),
        tyLe: day(f.elements.tyLe.value), tyLeNhan: day(f.elements.tyLeNhan.value),
        cap: ten.map((t, i) => ({ ten: t, f1: so(f1[i]), nhom: so(nhom[i]), heSo: phanTram(heSo[i]), tang: so(tang[i]), ql: phanTram(ql[i]) })).filter(k => k.ten),
        mocDs: ds.map((v, i) => [v, thuong[i]]).filter(([v]) => v).map(([v, t]) => ({ ds: so(v), thuong: so(t) })),
        tran: { nguoiNgay: so(f.elements.nguoiNgay.value), heThongNgay: so(f.elements.heThongNgay.value) },
      };
      lam(() => api('gt/cau', { cau: cauMoi }), 'Đã lưu cấu hình.');
    };
  } catch (e) { $('trang').innerHTML = e.status === 401 ? '<p class="card">Hãy <a href="admin.html">đăng nhập quản trị</a> rồi mở lại trang này.</p>' : `<p class="loi">${esc(e.message)}</p>`; }
}
tai();
