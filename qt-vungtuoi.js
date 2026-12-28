// Chan theo nuoc va hoi ngay sinh (vungtuoi.js). Quyen va kiem du lieu o may chu
async function tai() {
  let d; try { d = await api('admin/vungtuoi'); } catch (e) { return loiTrang(e, true); }
  $('trang').innerHTML = `<form class="card" id="vt"><fieldset ${d.sua ? '' : 'disabled'} style="border:0;padding:0;margin:0;min-width:0">
    <label>Mã nước bị chặn (hai chữ cái ISO 3166, cách nhau bằng dấu cách hoặc dấu phẩy; để trống là không chặn)<input name="nuoc" maxlength="800" autocapitalize="characters" spellcheck="false" value="${esc(d.nuoc.join(' '))}"></label>
    <p class="mo">Máy chủ không tự đoán nước và không gọi dịch vụ ngoài: chỉ đọc header CF-IPCountry do proxy cùng máy đặt, khi bật PROXY=1. Proxy phải tự ghi đè header này. Không rõ nước thì không chặn; VPN qua mặt được. Bản DEV không chạy sau proxy nên ở đây việc chặn chưa có tác dụng. Trang quản trị không bao giờ bị chặn.</p>
    <p class="mo">Nước máy chủ đọc được của bạn: ${d.nuocCuaBan ? goc(d.nuocCuaBan) : 'không rõ'}.</p>
    <label><input type="checkbox" name="hoi" ${d.hoiNgaySinh ? 'checked' : ''}> Hỏi ngày sinh khi đăng ký tài khoản mới (dưới 18 thì từ chối)</label>
    <p class="mo">Người chơi tự khai, không phải kiểm tuổi; ngày sinh không lưu lại; khách chơi không đăng ký thì không bị hỏi. Bật thì nhớ sửa Chính sách riêng tư: bản mặc định đang ghi "không hỏi ngày sinh".</p>
    ${d.sua ? '<label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><div class="hang"><button class="main">Lưu</button></div>' : ''}</fieldset></form>`;
  $('vt').onsubmit = async ev => {
    ev.preventDefault(); const e = ev.target.elements, nut = ev.target.querySelector('button'), nuoc = e.nuoc.value.toUpperCase().split(/[\s,;]+/).filter(Boolean);
    if (nut.disabled) return; nut.disabled = true; // bam hai lan chi gui mot lenh
    try { await api('admin/vungtuoi', { ver: d.ver, nuoc, hoiNgaySinh: e.hoi.checked, reason: e.reason.value }); await tai(); bao('Đã lưu.'); } catch (x) { bao(x.message, true); nut.disabled = false; }
  };
}
tai();
