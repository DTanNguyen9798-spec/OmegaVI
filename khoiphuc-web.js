// Trang lay lai mat khau (chi ban DEV). Moi kiem tra o may chu (khoiphuc.js)
const hienMa = (ten, ma, ghiChu) => { $('bao').innerHTML = `${esc(ten)}: <b style="font-size:20px;user-select:all">${esc(ma)}</b><br>${esc(ghiChu)}`; $('bao').className = 'card'; $('bao').scrollIntoView({ block: 'nearest' }); };
const XONG = 'Đã đổi mật khẩu. Đây là mã khôi phục MỚI, chỉ hiện một lần: hãy chép lại. Giờ bạn đăng nhập ở sảnh.';
document.querySelectorAll('form[data-d]').forEach(f => f.onsubmit = async e => {
  e.preventDefault();
  const d = f.dataset.d, b = f.querySelector('button'); b.disabled = true;
  try {
    const r = await api('kp/' + d, Object.fromEntries(new FormData(f)));
    f.reset();
    if (d === 'yeucau') hienMa('Mã phiếu', r.phieu, 'Chỉ hiện một lần: hãy chép lại. Khi được duyệt, dùng mã này ở ô bên dưới. Nếu tên không đúng thì yêu cầu sẽ không được duyệt.');
    else hienMa('Mã khôi phục mới', r.ma, XONG);
  } catch (x) { bao(x.message, true); }
  b.disabled = false;
});
// Dang dang nhap: cap ma moi, xem va huy yeu cau dang cho
async function toi() {
  let t; try { t = await api('kp/toi'); } catch { return; }
  $('toi').innerHTML = `${t.yeuCau.length ? `<div class="card"><p class="loi">Đang có ${t.yeuCau.length} yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Không phải bạn gửi thì hủy ngay.</p><button id="huy">Hủy yêu cầu</button></div>` : ''}
    <form class="card" id="cap"><p>${t.maLuc ? `Mã khôi phục cấp lúc ${gio(t.maLuc)}. Đổi mật khẩu thì mã hết hiệu lực, hãy cấp mã mới.` : 'Bạn chưa có mã khôi phục.'}</p><label>Gõ mật khẩu để cấp mã mới<input name="pass" type="password" required maxlength="128" autocomplete="current-password"></label><div class="hang"><button>Cấp mã mới</button></div></form>`;
  if ($('huy')) $('huy').onclick = async () => { try { await api('kp/huy', {}); bao('Đã hủy.'); toi(); } catch (e) { bao(e.message, true); } };
  $('cap').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true;
    try { const r = await api('kp/cap', { uid: t.uid, pass: e.target.elements.pass.value }); await toi(); hienMa('Mã khôi phục', r.ma, 'Chỉ hiện một lần: hãy chép lại và cất nơi an toàn.'); } catch (x) { b.disabled = false; bao(x.message, true); }
  };
}
toi();
