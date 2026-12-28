const tienDong = n => fmt(n) + ' đ'; // gia, han muc: dong nguyen. Chip = dong / 1.000 (xem naprut.js)
// Cua hang chip MO PHONG. Khong co o nhap the hay thong tin tra tien. May chu giu so don, han muc va 18+ (cuahang.js)
const KB = [['ok', 'Thành công'], ['cho', 'Đang chờ'], ['huy', 'Khách hủy'], ['loi', 'Lỗi thanh toán']];
let kichban = 'ok';
async function lam(fn, xong) {
  document.querySelectorAll('button').forEach(b => { b.disabled = true; });
  try { const r = await fn(); await tai(); bao(typeof xong === 'function' ? xong(r) : xong); } catch (e) { await tai(); bao(e.message, true); }
}
// Moi lan bam co mot khoa rieng: gui lai cung khoa khong cong chip hai lan
async function mua(g) {
  const s = await api('state'); if (!s.user) throw Object.assign(new Error('Phiên đã hết, hãy đăng nhập lại.'), { status: 401 });
  const body = { uid: s.user.id, ver: s.ver, goi: g.id, dau: g.dau, key: crypto.randomUUID(), kichban };
  try { return await api('ch/mua', body); } catch (e) {
    if (e.xacNhan && confirm(dich('Đây là lần mua thêm trong ngày. Bạn vẫn muốn mua?'))) return api('ch/mua', { ...body, lan2: true });
    throw e;
  }
}
const ketQua = r => r.lon ? 'Số chip mua trong ngày đã lớn, đơn chờ nhân viên giao.' : ({ ok: 'Đã giao chip vào ví (mô phỏng, không thu tiền).', cho: 'Đơn đang chờ thanh toán giả lập, chưa cộng chip.', huy: 'Đã hủy, không cộng chip.', loi: 'Thanh toán giả lập bị lỗi, không cộng chip.' })[r.tt] ?? 'Đơn này đã xử lý rồi.';
async function tai() {
  try {
    const d = await api('ch');
    if (!d.tuoi) {
      $('trang').innerHTML = `<form id="tuoi" class="card"><h2>Xác nhận độ tuổi</h2><label><input type="checkbox" name="du18">Tôi xác nhận mình đã đủ 18 tuổi trở lên.</label><div class="hang"><button class="main">Vào cửa hàng</button></div></form>`;
      $('tuoi').onsubmit = e => { e.preventDefault(); if (!e.target.elements.du18.checked) return bao('Cửa hàng chỉ dành cho người từ 18 tuổi.', true); lam(() => api('ch/tuoi', { du18: true }), ''); };
      return;
    }
    const khoa = d.khoaQt ? '<p class="canh">Tài khoản này đang bị khóa mua.</p>' : d.khoaDen ? (d.khoaLuon ? '<p class="canh">Bạn đã tự khóa mua vĩnh viễn.</p>' : `<p class="canh"><span>Bạn đang tự khóa mua đến</span> ${gio(d.khoaDen)}</p>`) : d.khoaCuoc ? '<p class="canh">Bạn đang tự khóa đặt cược nên không mua được.</p>' : '';
    $('trang').innerHTML = `${khoa}<p class="mo">Bạn luôn có chip miễn phí mỗi ngày, không mua vẫn chơi được.</p>
      <label>Kịch bản thanh toán giả lập (để thử)<select id="kb">${KB.map(([v, t]) => `<option value="${v}" ${v === kichban ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="so">${d.goi.map(g => `<div class="card"><b style="font-size:19px">${esc(g.ten)}</b><span>${fmt(g.chip)} chip</span><p class="gia">${tienDong(g.gia)} giả lập</p><button class="main" data-mua="${g.id}" ${khoa ? 'disabled' : ''}>Mua (mô phỏng)</button></div>`).join('')}</div>
      <h2>Hạn mức mua</h2><form id="han" class="card"><p>Hôm nay đã dùng ${tienDong(d.daMua.ngay)} / ${tienDong(d.han.ngay)} giả lập</p><p>Tháng này đã dùng ${tienDong(d.daMua.thang)} / ${tienDong(d.han.thang)} giả lập</p>
        <label>Hạn mức ngày (đồng giả lập)<input name="ngay" type="number" min="0" max="${d.tran.ngay}" step="1" value="${d.han.ngay}" required></label>
        <label>Hạn mức tháng (đồng giả lập)<input name="thang" type="number" min="0" max="${d.tran.thang}" step="1" value="${d.han.thang}" required></label>
        <p class="mo">Hạ mức có tác dụng ngay. Nâng mức phải chờ 24 giờ rồi bấm lưu lại để xác nhận.</p>${d.cho ? `<p class="mo"><span>Xác nhận nâng mức từ</span> ${gio(d.cho.luc)}</p>` : ''}<div class="hang"><button>Lưu hạn mức</button></div></form>
      <h2>Tự khóa mua</h2><div class="card"><p class="mo">Đã khóa thì không mở sớm được.</p><div class="hang">${[['24h', '24 giờ'], ['7d', '7 ngày'], ['30d', '30 ngày'], ['mai', 'Vĩnh viễn']].map(([v, t]) => `<button data-khoa="${v}">${t}</button>`).join('')}</div></div>
      <h2>Lịch sử đơn</h2>${bang(['Đơn', 'Lúc', 'Gói chip', 'Chip', 'Đồng giả lập', 'Trạng thái'], d.don.map(x => [`#${x.id}`, gio(x.at), esc(x.ten), fmt(x.chip), tienDong(x.gia), x.tt === 'hoan' ? `<span>${esc(x.ttTen)}</span> <span>(thu ${fmt(x.thu)} chip)</span>` : x.tt === 'ok' ? `<span>${esc(x.ttTen)}</span><br><a href="hotro.html?loai=hoanTien&amp;don=${x.id}">Yêu cầu hoàn</a>` : esc(x.ttTen)]), 'Chưa có đơn nào.')}
      <p><a href="hotro.html">Trung tâm hỗ trợ</a></p>`;
    $('kb').onchange = e => { kichban = e.target.value; };
    document.querySelectorAll('[data-mua]').forEach(b => b.onclick = () => {
      const g = d.goi.find(x => x.id === b.dataset.mua);
      if (confirm(dich(`Mô phỏng, không thu tiền.\nBạn nhận ${fmt(g.chip)} chip.\nChip không đổi ra tiền.`))) lam(() => mua(g), ketQua);
    });
    $('han').onsubmit = e => { e.preventDefault(); const f = e.target.elements; lam(() => api('ch/han', { ngay: Math.round(f.ngay.value), thang: Math.round(f.thang.value) }), r => r.cho ? 'Mức nâng sẽ chờ 24 giờ.' : 'Đã lưu hạn mức.'); };
    document.querySelectorAll('[data-khoa]').forEach(b => b.onclick = () => { if (confirm(dich('Khóa mua và không thể mở sớm. Bạn chắc chứ?'))) lam(() => api('ch/khoa', { thoi: b.dataset.khoa }), 'Đã khóa mua.'); });
  } catch (e) { loiTrang(e); }
}
tai();
