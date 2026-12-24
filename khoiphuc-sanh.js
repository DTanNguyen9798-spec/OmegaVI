// Sanh ban DEV: loi vao "Quen mat khau", hien ma khoi phuc mot lan sau khi dang ky, bao khi co yeu cau dat lai (LIVE khong nap tep nay)
(() => {
  document.getElementById('lobby').insertAdjacentHTML('beforebegin', '<p style="margin:6px 0;text-align:right"><a id="kpLink" href="khoiphuc.html">Quên mật khẩu?</a></p>');
  function hop(ma) {
    const d = document.createElement('dialog');
    d.innerHTML = '<h2>Mã khôi phục của bạn</h2><p style="font-size:20px;font-weight:800;user-select:all"></p><p>Chỉ hiện một lần. Chép ra giấy và cất kỹ: quên mật khẩu thì dùng mã này. Đừng gửi cho ai.</p><form method="dialog"><button class="go">Tôi đã chép lại</button></form>';
    d.querySelector('p').textContent = ma;
    d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }
  const goc = window.fetch;
  window.fetch = async (...a) => {
    const r = await goc(...a);
    if (String(a[0]).endsWith('api/register') && r.ok) r.clone().json().then(x => x.maKhoiPhuc && hop(x.maKhoiPhuc), () => {});
    return r;
  };
  goc('/api/kp/toi').then(r => r.ok ? r.json() : null).then(t => {
    if (t?.yeuCau.length) Object.assign(document.getElementById('kpLink'), { textContent: 'Có yêu cầu đặt lại mật khẩu tài khoản của bạn. Xem ngay', className: 'go' });
  }, () => {});
})();
