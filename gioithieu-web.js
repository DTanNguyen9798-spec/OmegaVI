// Trang thanh vien: ma gioi thieu, cap bac, hoa hong. Moi phep tinh o may chu (gioithieu.js)
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LOAI = { cuoc: 'Cược', nhan: 'Chip nhận', quanly: 'Thưởng quản lý', doanhso: 'Thưởng doanh số' };
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
async function api(path, body) {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const d = await r.json(); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
async function tai(bao = '') {
  try {
    const d = await api('gt/toi'), k = d.ds[d.cap], sau = d.ds[d.cap + 1], link = `${location.origin}/index.html?gt=${d.ma}`;
    $('trang').innerHTML = `${bao ? `<p class="canh" role="status">${esc(bao)}</p>` : ''}${d.bat ? '' : '<p class="canh">Chương trình đang tạm dừng.</p>'}${d.khoa ? '<p class="canh">Hoa hồng của bạn đang bị khóa.</p>' : ''}
      <div class="card"><p class="mo">Mã của bạn</p><p class="ma">${esc(d.ma)}</p><p class="mo">Đường dẫn mời: ${esc(link)}</p><div class="hang"><button id="chep">Chép đường dẫn</button></div>${d.cha ? `<p class="mo">Người giới thiệu bạn: ${esc(d.cha)}</p>` : ''}</div>
      <div class="card so"><div><span>Chờ nhận</span><b>${fmt(d.cho)}</b></div><div><span>Đã nhận</span><b>${fmt(d.daNhan)}</b></div><div><span>Cấp</span><b>${esc(k.ten)}</b></div></div>
      <div class="hang"><button class="main" id="nhan" ${d.cho && !d.khoa ? '' : 'disabled'}>Nhận ${fmt(d.cho)} chip</button></div>
      <h2>Đội của bạn (30 ngày)</h2><div class="card so">${d.tang.map((n, i) => `<div><span>Tầng ${i + 1} (F${i + 1})</span><b>${fmt(n)}</b></div>`).join('')}<div><span>F1 hoạt động</span><b>${fmt(d.f1Du)}</b></div><div><span>Doanh số nhóm</span><b>${fmt(d.nhom)}</b></div></div>
      ${sau ? `<p class="mo">Lên ${esc(sau.ten)}: cần ${fmt(sau.f1)} F1 hoạt động (còn thiếu ${fmt(Math.max(0, sau.f1 - d.f1Du))}) và doanh số nhóm ${fmt(sau.nhom)} (còn thiếu ${fmt(Math.max(0, sau.nhom - d.nhom))}). F1 hoạt động là F1 cược hợp lệ từ ${fmt(d.f1Toi)} chip.</p>` : '<p class="mo">Bạn đang ở cấp cao nhất.</p>'}
      ${bang(['F1', 'Cược hợp lệ 30 ngày'], d.f1.map(x => [esc(x.ten), fmt(x.ds)]), 'Chưa có ai nhập mã của bạn.')}
      <h2>Các cấp và mức hưởng</h2>${bang(['Cấp', 'F1', 'Doanh số nhóm', 'Hệ số', 'Nhận tới', 'Quản lý'], d.ds.map(x => [esc(x.ten), fmt(x.f1), fmt(x.nhom), 'x' + x.heSo, x.tang ? 'F' + x.tang : '-', x.ql + '%']), '')}
      <p class="mo">Trên cược hợp lệ: ${d.tyLe.map((x, i) => `F${i + 1} ${x}%`).join(', ')}. Trên chip nhận từ sự kiện: ${d.tyLeNhan.map((x, i) => `F${i + 1} ${x}%`).join(', ') || 'không có'}. Thưởng doanh số F1 trong tháng: ${d.mocDs.map(m => `${fmt(m.ds)} → ${fmt(m.thuong)}`).join(', ') || 'không có'}. Tối đa ${fmt(d.tran.nguoiNgay)} chip mỗi ngày. Chỉ tính bàn do máy chủ rút kết quả (Casino Live).</p>
      <h2>Sổ hoa hồng</h2>${bang(['Ngày', 'Khoản', 'Từ', 'Tính trên', 'Chip'], d.so.map(x => [x.ngay, LOAI[x.loai], x.tang ? `F${x.tang} ${esc(x.tu)}` : '', fmt(x.goc), '+' + fmt(x.so)]), 'Chưa có khoản nào.')}`;
    $('chep').onclick = () => navigator.clipboard?.writeText(link).then(() => { $('chep').textContent = 'Đã chép'; });
    $('nhan').onclick = async () => {
      $('nhan').disabled = true;
      try {
        const s = await api('state');
        const r = await api('gt/nhan', { uid: s.user.id, ver: s.ver });
        tai(`Đã nhận ${fmt(r.so)} chip vào ví.`);
      } catch (e) { tai(e.message); }
    };
  } catch (e) { $('trang').innerHTML = e.status === 401 ? '<p class="card">Hãy đăng nhập ở sảnh (mục Tính năng) rồi mở lại trang này.</p>' : `<p class="loi">${esc(e.message)}</p>`; }
}
tai();
