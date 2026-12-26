// Sanh ban DEV: loi vao "Quen mat khau", bao khi co yeu cau dat lai (LIVE khong nap tep nay). Hop hien ma nam o g/net.js
(() => {
  document.getElementById('lobby').insertAdjacentHTML('beforebegin', '<p style="margin:6px 0;text-align:right"><a id="kpLink" href="khoiphuc.html"></a></p>');
  const kieu = 'display:inline-block;padding:8px 4px;color:#ffe27a;font-weight:700', ve = co => Object.assign(document.getElementById('kpLink'), co ? { textContent: 'Có yêu cầu đặt lại mật khẩu tài khoản của bạn. Xem ngay', className: 'go', style: '' } : { textContent: 'Quên mật khẩu?', className: '', style: kieu });
  // Khach thi khong hoi (may chu tra 401). net.js ve lai sanh moi khi dang nhap, dang xuat, doi tai khoan
  let ai = null;
  const hoi = () => {
    const id = window.taiKhoan?.nguoi()?.id ?? null; if (id === ai) return;
    ai = id; ve(false);
    if (id !== null) fetch('/api/kp/toi').then(r => r.ok ? r.json() : null).then(t => { if (ai === id && t?.yeuCau?.length) ve(true); }, () => {});
  };
  ve(false); const sanh0 = lobby; lobby = () => { sanh0(); hoi(); }; hoi();
})();
