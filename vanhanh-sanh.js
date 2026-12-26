// Loi vao "Nap, rut (gia lap)", "Tro giup" va "Cua hang chip (mo phong)" o sanh ban DEV (LIVE khong nap tep nay)
document.getElementById('lobby').insertAdjacentHTML('beforebegin', `<p style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0">${[['naprut', 'Nạp, rút, VIP (giả lập)'], ['cuahang', 'Cửa hàng chip (mô phỏng)'], ['hotro', 'Trợ giúp']].map(([f, t]) => `<a class="go" href="${f}.html" style="flex:1 1 150px;text-align:center;text-decoration:none">${t}</a>`).join('')}</p>`);
// Huy hieu va khung VIP canh ten. Khung mon do nguoi choi tu deo (g/sanhqt.js) dung outline, nam ngoai khung nay
// Khach thi khong hoi (may chu tra 401). net.js ve lai sanh moi khi dang nhap, dang xuat, doi tai khoan
(() => {
  let ai = null, h = null;
  const bo = () => { h?.remove(); h = null; const a = document.querySelector('.me .ava'); if (a) a.style.boxShadow = a.style.borderRadius = ''; };
  const hoi = () => {
    const id = window.taiKhoan?.nguoi()?.id ?? null; if (id === ai) return;
    ai = id; bo();
    if (id !== null) fetch('/api/nr/vip').then(r => r.ok ? r.json() : null).then(r => {
      const a = document.querySelector('.me .ava'), v = r?.vip; if (ai !== id || !v || !a) return;
      const [m1, m2] = { dong: ['#f2c9a0', '#c07a40'], bac: ['#ffffff', '#a9b8cc'], vang: ['#fff0b0', '#ffb400'], kimcuong: ['#e2fbff', '#59c8f5'] }[v.ma];
      a.style.boxShadow = `0 0 0 3px ${m2}, 0 0 14px 4px ${m2}`; a.style.borderRadius = '50%';
      h = document.createElement('small'); h.textContent = v.ten; h.title = 'Hạng VIP'; h.style.cssText = `display:inline-block;margin-left:6px;padding:0 8px;border-radius:99px;font-weight:800;color:#1a1036;background:linear-gradient(${m1},${m2})`;
      document.getElementById('lv').after(h);
    }).catch(() => {});
  };
  const sanh0 = lobby; lobby = () => { sanh0(); hoi(); }; hoi();
})();
