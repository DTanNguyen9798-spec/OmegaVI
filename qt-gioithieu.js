// Quan tri phan gioi thieu. Moi quyen va phep tinh o may chu (gioithieu.js): chi Chu mo duoc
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
  if (!r.ok) throw Object.assign(new Error(d.error || 'Máy chủ gặp lỗi, thử lại sau.'), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = !t ? '' : loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
const le = n => typeof n === 'number' ? n.toLocaleString('vi-VN', { maximumFractionDigits: 6 }) : n ?? '';
const o = (name, nhan, v, w = 90) => `<input name="${name}" aria-label="${esc(nhan)}" inputmode="${/ten$|^q$/.test(name) ? 'text' : 'decimal'}" value="${esc(v)}" style="width:${w}px;background:#0006;border:1px solid #6d52b8;border-radius:8px;padding:4px 8px">`;
// O trong: null, may chu bao loi. Go sai: bao ngay, khong gui NaN
const doc = (v, sach) => { v = sach(String(v).trim()); if (v === '') return null; if (!/^\d+(\.\d+)?$/.test(v)) throw new Error(`"${v}" không phải là số.`); return Number(v); };
const so = v => doc(v, x => x.replace(/[.\s]/g, '')), phanTram = v => doc(v, x => x.replace('%', '').replace(',', '.'));
const xemTruoc = x => `<div class="card"><h2 style="margin-top:0">Chi phí nếu lưu</h2>${x.moi.ngay ? bang(['30 ngày qua nếu dùng', 'Đang chạy', 'Bản mới'], [['Trên cược', 'cuoc'], ['Trên chip nhận', 'nhan'], ['Quản lý', 'quanly'], ['Doanh số', 'doanhso'], ['<b>Tổng chip</b>', 'tong'], ['Bỏ vì vượt trần', 'vuotTran']].map(([t, k]) => [t, fmt(x.cu[k]), fmt(x.moi[k])]), '') + `<p class="mo">Tính trên ${fmt(x.moi.ds)} doanh số của ${x.moi.ngay} ngày có người chơi. Đây là ước tính, xét cấp theo thành tích hiện tại.</p>` : '<p class="mo">Chưa có ngày nào trọn vẹn để ước tính.</p>'}
  <p>Chi tối đa trên doanh số: ${le(+x.toiDaCu.toFixed(2))}% → <b>${le(+x.toiDa.toFixed(2))}%</b>. Trần cả hệ thống: ${fmt(x.tran.heThongNgay)} chip mỗi ngày, ${fmt(x.tran.heThongNgay * 30)} chip mỗi 30 ngày.</p>
  ${x.canDuyet ? '<p class="canh">Lệnh này phải qua duyệt ở mục Bảo vệ (Chủ tự duyệt được).</p>' : x.them && x.nguong ? `<p class="mo">Lần nâng này tính ${fmt(x.them)} chip (trần hệ thống × 30 ngày). Cộng với mọi sự kiện, mã khuyến mãi, gói đầu tư trong 24 giờ mà tới ${fmt(x.nguong)} thì cần người thứ hai duyệt.</p>` : ''}
  <p class="mo">Thay đổi: ${x.khac.map(esc).join('; ') || 'không có'}.</p></div>`;
let ban = false; // co cho sua chua luu
addEventListener('beforeunload', e => { if (ban) e.preventDefault(); });
async function tai() {
  try {
    const [d, cay, s] = await Promise.all([api('gt'), api('gt/cay' + (xem ? '?q=' + encodeURIComponent(xem) : '')), api('gt/so')]), c = d.cau, t = d.tong; ban = false;
    $('trang').innerHTML = `
      <div class="card so"><div><span>Có người giới thiệu</span><b>${fmt(t.coCha)}/${fmt(t.thanhVien)}</b></div><div><span>Doanh số hợp lệ 30 ngày</span><b>${fmt(t.doanhSo30)}</b></div><div><span>Vào sổ hôm nay</span><b>${fmt(t.homNay)}</b></div><div><span>Vào sổ 30 ngày</span><b>${fmt(t.ba_muoi)}</b></div><div><span>Đã nhận (mọi lúc)</span><b>${fmt(t.daNhan)}</b></div><div><span>Chờ nhận</span><b>${fmt(t.tatCa - t.daNhan)}</b></div><div><span>Nghi tài khoản ảo</span><b>${fmt(t.nghi)}</b></div></div>
      <div class="hang"><button class="main" id="chot">Chốt hoa hồng ngay</button></div>
      <h2>Cấu hình (chỉ Chủ)</h2><p class="${d.toiDa > 1 ? 'canh' : 'mo'}">Cấu hình đang lưu chi tối đa ${le(+d.toiDa.toFixed(2))}% doanh số. Trên 1% có thể làm chip phình (nhà cái giữ ít nhất khoảng 1,06%).</p>
      <form id="cau" class="card">
        <label class="hang"><input type="checkbox" name="bat" ${c.bat ? 'checked' : ''}> Bật chương trình</label>
        <label class="hang"><input type="checkbox" name="chanCungMang" ${c.chanCungMang ? 'checked' : ''}> Không trả cho tài khoản đăng ký cùng địa chỉ mạng với người giới thiệu</label>
        <h2>Tỉ lệ hoa hồng từng tầng</h2>
        ${bang(['Tầng', '% trên cược', '% trên chip nhận'], [0, 1, 2, 3, 4].map(i => [`F${i + 1}`, o('tyLe', `F${i + 1}, % trên cược`, le(c.tyLe[i]), 90), o('tyLeNhan', `F${i + 1}, % trên chip nhận`, le(c.tyLeNhan[i]), 90)]), '')}
        <p class="mo">Để trống các tầng cuối là không dùng tầng đó. Số lẻ dùng dấu phẩy hoặc chấm, ví dụ 0,3. Mức trả thật còn nhân hệ số của cấp.</p>
        <p class="hang">F1 hoạt động từ (chip/30 ngày) ${o('f1Toi', 'F1 hoạt động từ (chip/30 ngày)', fmt(c.f1Toi))} Giữ cấp (ngày) ${o('giuNgay', 'Giữ cấp (ngày)', c.giuNgay, 60)}</p>
        <p class="hang">Trần mỗi người/ngày ${o('nguoiNgay', 'Trần mỗi người/ngày', fmt(c.tran.nguoiNgay))} Trần hệ thống/ngày ${o('heThongNgay', 'Trần hệ thống/ngày', fmt(c.tran.heThongNgay), 120)}</p>
        <h2>Cấp bậc</h2><p class="mo">Xóa tên để bỏ một cấp; dòng trống cuối để thêm cấp.</p>
        ${bang(['Tên', 'F1', 'Doanh số nhóm', 'Hệ số', 'Nhận tới tầng', 'Quản lý %'], [...c.cap, ...(c.cap.length < 8 ? [{ ten: '', f1: '', nhom: '', heSo: '', tang: '', ql: '' }] : [])].map((k, i) => [o('cap_ten', `Cấp ${i + 1}, tên`, k.ten, 110), o('cap_f1', `Cấp ${i + 1}, F1`, le(k.f1), 60), o('cap_nhom', `Cấp ${i + 1}, doanh số nhóm`, le(k.nhom), 110), o('cap_heSo', `Cấp ${i + 1}, hệ số`, le(k.heSo), 60), o('cap_tang', `Cấp ${i + 1}, nhận tới tầng`, k.tang, 50), o('cap_ql', `Cấp ${i + 1}, quản lý %`, le(k.ql), 60)]), '')}
        <h2>Thưởng doanh số (F1, theo tháng)</h2>
        ${bang(['Doanh số từ', 'Thưởng chip'], [...c.mocDs, ...(c.mocDs.length < 8 ? [{ ds: '', thuong: '' }] : [])].map((m, i) => [o('moc_ds', `Mốc ${i + 1}, doanh số từ`, le(m.ds), 130), o('moc_thuong', `Mốc ${i + 1}, thưởng chip`, le(m.thuong), 110)]), '')}
        <p class="mo">Bản mới áp cho cả ngày hôm nay và các ngày sau. Các ngày trước giữ mức của ngày đó, khoản đã ghi sổ không đổi.</p>
        <div id="xem"></div><div class="hang"><button type="button" id="xemTruoc">Xem trước chi phí</button><button class="main">Lưu cấu hình</button></div></form>
      <h2>Lịch sử đổi cấu hình</h2>${bang(['Lúc', 'Ai', 'Trước → sau'], d.lichSu.map(x => [new Date(x.at).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }), esc(x.admin), `<div class="nk">${esc(x.detail)}</div>`]), 'Chưa đổi lần nào.')}
      <h2>Cây giới thiệu</h2><form id="tim" class="hang">${o('q', 'Tài khoản cần xem', xem, 220)}<button>Xem tài khoản</button>${xem ? '<button type="button" id="goc">Về gốc</button>' : ''}</form>
      ${cay.nguoi ? `<div class="card"><p><b>${esc(cay.nguoi.ten)}</b> · #${cay.nguoi.id} · mã ${esc(cay.nguoi.ma)} · cấp ${esc(cay.nguoi.cap)}${cay.nguoi.khoa ? ' · <span class="loi">đang khóa hoa hồng</span>' : ''}${cay.nguoi.nghi ? ' · <span class="loi">nghi tài khoản ảo</span>' : ''}</p>
        <p class="mo">Tuyến trên: ${cay.nguoi.tren.map(esc).join(' ← ') || 'không có'}</p><p class="mo">Cược hợp lệ 30 ngày ${fmt(cay.nguoi.ds)} · F1 hoạt động ${fmt(cay.nguoi.f1)} · doanh số nhóm ${fmt(cay.nguoi.nhom)} · chờ nhận ${fmt(cay.nguoi.cho)}</p>
        <div class="hang"><button id="khoa">${cay.nguoi.khoa ? 'Mở khóa hoa hồng' : 'Khóa hoa hồng'}</button><button id="gan">Đổi người giới thiệu</button></div></div>
        ${bang(['F1', 'Cấp', 'Cược 30 ngày', 'Số F1 của họ', ''], cay.con.map(x => [`${esc(x.ten)}${x.nghi ? ' (nghi ảo)' : ''}${x.khoa ? ' (khóa)' : ''}`, esc(x.cap), fmt(x.ds), fmt(x.con), `<button data-xem="#${x.id}">Xem</button>`]), 'Chưa có F1.')}`
      : bang(['Tài khoản gốc', 'Số F1', ''], cay.goc.map(x => [esc(x.ten), fmt(x.con), `<button data-xem="#${x.id}">Xem</button>`]), 'Chưa có ai.')}
      <h2>Người nhận nhiều nhất (30 ngày)</h2>${bang(['Tên', 'Chip'], d.dau.map(x => [esc(x.ten), fmt(x.so)]), 'Chưa có.')}
      <h2>Sổ hoa hồng (50 dòng mới nhất)</h2>${bang(['Ngày', 'Người nhận', 'Khoản', 'Từ', 'Tính trên', 'Chip'], s.list.map(x => [x.ngay, esc(x.ten ?? '#' + x.pid), LOAI[x.loai], x.tang ? `F${x.tang} ${esc(x.tuTen ?? '')}` : '', fmt(x.goc), fmt(x.so)]), 'Sổ trống.')}`;
    // Khoa nut trong luc gui: bam hai lan khong gui hai lenh
    const lam = async (fn, xong) => {
      const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
      try { const r = await fn(); await tai(); bao(typeof xong === 'function' ? xong(r) : xong); } catch (e) { bao(e.message, true); }
      nut.forEach(b => { b.disabled = false; });
    };
    const f = $('cau'), chac = () => !ban || confirm('Có chỗ sửa chưa lưu, làm tiếp thì mất chỗ sửa đó. Tiếp tục?');
    f.oninput = () => { ban = true; $('xem').innerHTML = ''; };
    $('chot').onclick = () => chac() && lam(() => api('gt/chot', {}), r => `Đã chốt, thêm ${fmt(r.them)} chip vào sổ.`);
    $('tim').onsubmit = e => { e.preventDefault(); if (!chac()) return; xem = e.target.elements.q.value.trim(); tai(); };
    if ($('goc')) $('goc').onclick = () => { if (!chac()) return; xem = ''; tai(); };
    document.querySelectorAll('[data-xem]').forEach(b => b.onclick = () => { if (!chac()) return; xem = b.dataset.xem; tai(); });
    if ($('khoa')) $('khoa').onclick = () => { if (!chac()) return; const r = prompt('Lý do (ít nhất 3 ký tự):'); if (r !== null) lam(() => api('gt/khoa', { id: cay.nguoi.id, khoa: !cay.nguoi.khoa, reason: r }), 'Đã lưu.'); };
    if ($('gan')) $('gan').onclick = () => { if (!chac()) return; const cha = prompt('Tên người giới thiệu mới (để trống = bỏ):'); if (cha === null) return; const r = prompt('Lý do:'); if (r !== null) lam(() => api('gt/gan', { id: cay.nguoi.id, cha: cha.trim(), reason: r }), 'Đã gắn.'); };
    const docCau = () => {
      const cot = n => [...f.querySelectorAll(`[name="${n}"]`)].map(i => i.value.trim());
      // Tang giua de trong la 0; cac tang cuoi de trong thi bo
      const tang = n => { const l = cot(n).map(phanTram); while (l.length && l.at(-1) === null) l.pop(); return l.map(x => x ?? 0); };
      const ten = cot('cap_ten'), c2 = k => cot('cap_' + k), [f1, nhom, heSo, toi, ql] = ['f1', 'nhom', 'heSo', 'tang', 'ql'].map(c2), ds = cot('moc_ds'), thuong = cot('moc_thuong');
      return {
        bat: f.elements.bat.checked, chanCungMang: f.elements.chanCungMang.checked, f1Toi: so(f.elements.f1Toi.value), giuNgay: so(f.elements.giuNgay.value),
        tyLe: tang('tyLe'), tyLeNhan: tang('tyLeNhan'),
        cap: ten.map((t, i) => ({ ten: t, f1: so(f1[i]), nhom: so(nhom[i]), heSo: phanTram(heSo[i]), tang: so(toi[i]), ql: phanTram(ql[i]) })).filter(k => k.ten),
        mocDs: ds.map((v, i) => [v, thuong[i]]).filter(([v]) => v).map(([v, t]) => ({ ds: so(v), thuong: so(t) })),
        tran: { nguoiNgay: so(f.elements.nguoiNgay.value), heThongNgay: so(f.elements.heThongNgay.value) },
      };
    };
    const thu = async () => { const cau = docCau(), x = await api('gt/xem', { cau }); $('xem').innerHTML = xemTruoc(x); return { cau, x }; };
    $('xemTruoc').onclick = async () => { try { await thu(); bao(''); $('xem').scrollIntoView({ block: 'nearest' }); } catch (e) { bao(e.message, true); } };
    f.onsubmit = async e => {
      e.preventDefault(); const nut = f.querySelector('button.main'); nut.disabled = true;
      try {
        const { cau, x } = await thu();
        if (!x.khac.length) return bao('Chưa có gì thay đổi.');
        if (!confirm(`Lưu cấu hình hoa hồng? ${x.moi.ngay ? `30 ngày qua: ${fmt(x.cu.tong)} → ${fmt(x.moi.tong)} chip. ` : ''}Chi tối đa ${le(+x.toiDaCu.toFixed(2))}% → ${le(+x.toiDa.toFixed(2))}% doanh số.${x.canDuyet ? ' Lệnh này phải qua duyệt ở mục Bảo vệ (Chủ tự duyệt được).' : ''}`)) return;
        await lam(() => api('gt/cau', { cau, cu: d.phienBan }), 'Đã lưu cấu hình.');
      } catch (e2) { bao(e2.message, true); } finally { nut.disabled = false; }
    };
  } catch (e) { $('trang').innerHTML = e.status === 401 ? '<p class="card">Hãy <a href="admin.html">đăng nhập quản trị</a> rồi mở lại trang này.</p>' : `<p class="loi">${esc(e.message)}</p>`; }
}
tai();
