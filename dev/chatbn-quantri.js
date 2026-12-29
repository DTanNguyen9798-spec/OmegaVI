// Chi ban DEV: trang "Chat trong trò" o quan tri: xem tin moi, xoa tin, cam va go cam chat
(() => {
  const nav = document.createElement('button'); nav.dataset.page = 'chatbn'; nav.textContent = 'Chat trong trò (DEV)';
  document.querySelector('nav').append(nav);
  const gio = t => new Date(t).toLocaleString('vi-VN');
  pages.chatbn = async () => {
    const d = await api('chatbn');
    return `<div class="head"><h2>Chat trong trò</h2><button data-page="chatbn">Cập nhật</button></div>
      ${table(['Lúc', 'Trò', 'Người chơi', 'Tin', ''], d.list.map(t => `<tr><td>${gio(t.at)}</td><td>${esc(gameName(t.tro))}</td><td>${esc(t.ten)}</td><td>${esc(t.nd)}</td><td><button data-chxoa="${t.id}">Xóa</button> <button data-chcam="${t.pid}" data-phut="60">Cấm 1 giờ</button></td></tr>`), 'Chưa có tin nào.')}
      <h3>Đang bị cấm chat</h3>${table(['Người chơi', 'Đến', ''], d.cam.map(c => `<tr><td>${esc(c.ten)}</td><td>${gio(c.den)}</td><td><button data-chcam="${c.pid}" data-phut="0">Gỡ cấm</button></td></tr>`), 'Không ai.')}`;
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-chxoa],[data-chcam]'); if (!b) return;
    const reason = prompt('Lý do (3 đến 200 ký tự):'); if (reason === null) return;
    try {
      if (b.dataset.chxoa) await api('chatbn/xoa', { id: +b.dataset.chxoa, reason }); else await api('chatbn/cam', { pid: +b.dataset.chcam, phut: +b.dataset.phut, reason });
      note('Đã làm.'); render();
    } catch (x) { note(x.message, true); }
  });
})();
