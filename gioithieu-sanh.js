// Gan vao sanh ban DEV: o ma gioi thieu o form dang ky (g/net.js gui kem), va o "Gioi thieu" trong muc Tinh nang
(() => {
  const goc = new URLSearchParams(location.search).get('gt') || '';
  let ma = goc.slice(0, 20);
  const body = document.getElementById('body');
  document.getElementById('lobby').insertAdjacentHTML('beforebegin', '<p style="margin:10px 0"><a class="go" href="gioithieu.html" style="display:block;text-align:center;text-decoration:none">Mã giới thiệu và hoa hồng</a></p>');
  new MutationObserver(() => {
    const f = body.querySelector('form.tkf');
    if (f?.elements.pass?.autocomplete === 'new-password' && !f.elements.ma_gt) { // chi form dang ky (g/net.js); dang nhap la current-password
      f.querySelector('.rule').insertAdjacentHTML('beforebegin', '<label>Mã giới thiệu (nếu có)<input name="ma_gt" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>');
      f.elements.ma_gt.value = ma; f.elements.ma_gt.oninput = e => { ma = e.target.value; };
    }
    const g = body.querySelector('.grid2');
    if (g?.querySelector('[data-open="checkin"]') && !g.querySelector('[href="gioithieu.html"]')) g.insertAdjacentHTML('beforeend', '<a class="cell" href="gioithieu.html" style="text-decoration:none;color:inherit">Giới thiệu bạn bè</a>');
  }).observe(body, { childList: true, subtree: true });
})();
