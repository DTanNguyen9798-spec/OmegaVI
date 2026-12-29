// Chi ban DEV: trang "May o ban chung" trong quan tri. Quyen that kiem o may chu (dev/phanquyen-dev.js, dev/banmay.js)
(() => {
  const nav = document.createElement('button'); nav.dataset.page = 'banmay'; nav.textContent = 'Máy ở bàn chung (DEV)';
  document.querySelector('nav [data-page="sanh"]').after(nav);
  TRANG_CAN.banmay = 'GET banmay';
  NUT_GHI.push(['#bmForm .them', 'POST banmay']);
  O_NHAP.push(['#bmForm input', 'POST banmay']);
  let d = null;
  pages.banmay = async () => {
    d = await api('banmay');
    return `<div class="head"><h2>Máy ở bàn chung</h2></div><p class="luu-y">Máy ngồi vào ghế trống, đặt chip ảo cho bàn có người. Người chơi thấy biệt danh. Thêm người thật thì máy nhường ghế. Cược của máy không đụng chip, tỉ lệ trả, giới hạn, hũ hay báo cáo tiền. Đặt 0 là tắt.</p>
      <form id="bmForm">${table(['Trò', 'Số máy'], d.tro.map(t => `<tr><td><b>${esc(t.ten)}</b></td><td><input type="number" required min="0" max="${d.toiDa}" step="1" data-bm="${esc(t.id)}" value="${t.so}" aria-label="Số máy, ${esc(t.ten)}"></td></tr>`), '')}
      <div class="them"><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><p class="err" role="alert"></p><div class="acts"><button class="main">Lưu số máy</button></div></div></form>`;
  };
  document.addEventListener('submit', async e => {
    const f = e.target; if (f.id !== 'bmForm') return;
    e.preventDefault();
    const nut = f.querySelector('.main'), loi = f.querySelector('.err'), doi = {};
    for (const t of d.tro) { const v = Number(f.querySelector(`[data-bm="${t.id}"]`).value); if (v !== t.so) doi[t.id] = v; }
    if (!Object.keys(doi).length) { loi.textContent = 'Chưa đổi gì.'; return; }
    nut.disabled = true;
    try { await api('banmay', { doi, reason: f.elements.reason.value }); note('Đã lưu. Áp từ ván sau.'); await render(); } catch (x) { loi.textContent = x.message; } finally { nut.disabled = false; }
  });
})();
