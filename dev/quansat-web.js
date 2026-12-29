// Chi ban DEV (dev/quansat.js): bao may chu tro dang mo, va hien nhan khi quan tri dang xem ban Live nay.
(() => {
  const tab = Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  let cu = null, luc = 0;
  const troNay = () => {
    const d = $('dlg'); if (!d?.open) return '';
    const lop = (x, dau) => new RegExp(`(?:^| )${dau}-(\\w+)`).exec(x?.className ?? '')?.[1] ?? '', id = lop(d, 'g');
    return id === 'live' ? lop(d.querySelector('.lvr'), 'lv') : id;
  };
  // Doi tro thi bao ngay, con lai 15 giay mot lan. Chua dang nhap thi khong bao
  setInterval(() => {
    if (!window.taiKhoan?.nguoi()) { cu = null; return; }
    const tro = troNay(), nay = Date.now(); if (tro === cu && nay - luc < 15000) return;
    cu = tro; luc = nay;
    fetch('/api/dev/hiendien', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tab, tro }) }).catch(() => {});
  }, 2000);
  // g/live.js goi khi may chu bao so nguoi quan tri dang xem ban
  window.hdQuanSat = n => {
    const san = document.querySelector('.lvr'); let e = san?.querySelector('.qs-nhan');
    if (!n) return e?.remove();
    if (!san) return;
    if (!e) {
      e = document.createElement('p'); e.className = 'qs-nhan'; e.setAttribute('role', 'status'); e.textContent = '👁 Quản trị đang xem';
      e.style.cssText = 'position:absolute;top:4px;left:50%;transform:translateX(-50%);z-index:50;margin:0;padding:4px 14px;border-radius:99px;background:#b3122f;color:#fff;font:700 13px system-ui,sans-serif;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px #0008';
      san.append(e);
    }
  };
})();
