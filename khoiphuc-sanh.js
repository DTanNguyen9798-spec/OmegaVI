// Sanh ban DEV: loi vao "Quen mat khau", bao khi co yeu cau dat lai (LIVE khong nap tep nay). Hop hien ma nam o g/net.js
(() => {
  document.getElementById('lobby').insertAdjacentHTML('beforebegin', '<p style="margin:6px 0;text-align:right"><a id="kpLink" href="khoiphuc.html">Quên mật khẩu?</a></p>');
  fetch('/api/kp/toi').then(r => r.ok ? r.json() : null).then(t => {
    if (t?.yeuCau.length) Object.assign(document.getElementById('kpLink'), { textContent: 'Có yêu cầu đặt lại mật khẩu tài khoản của bạn. Xem ngay', className: 'go' });
  }, () => {});
})();
