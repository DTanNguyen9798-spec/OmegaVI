// Chi ban DEV: muc "Tự ngừng trò" trong quan tri. Khong khai o TRANG_CAN (admin-pt.js) nen chi Chu thay; may chu cung chi cho Chu goi (dev/phanquyen-dev.js)
(() => {
  const nav = document.createElement('button'); nav.dataset.page = 'caudao'; nav.textContent = 'Tự ngừng trò (DEV)';
  document.querySelector('nav').append(nav);
  const ve = d => `<div class="card"><h3>Tự ngừng khi tỉ lệ trả lệch: ${d.bat ? 'đang bật' : 'đang tắt'}</h3>
      <p>Trò trả lệch mức công bố quá ${d.nguong.z} lần sai số chuẩn và quá ${Math.round(d.nguong.lech * 100)} điểm phần trăm, sau ít nhất ${num(d.nguong.van)} ván, thì tự ngừng nhận cược mới. Ván đang dở vẫn chơi nốt và trả đủ. Đo 3 giờ một lần.</p>
      <p><button class="${d.bat ? '' : 'main'}" data-cdbat="${d.bat ? 0 : 1}">${d.bat ? 'Tắt tự ngừng' : 'Bật tự ngừng'}</button></p></div>
    <h3>Trò đang ngừng</h3>${table(['Trò', 'Từ lúc', 'Vì sao', ''], d.ngung.map(x => `<tr><td><b>${esc(x.ten)}</b></td><td class="nw">${when(x.luc)}</td><td class="long">${esc(x.nd)}</td><td><button data-cdmo="${esc(x.tro)}">Mở lại</button></td></tr>`), 'Không có trò nào bị tự ngừng.')}`;
  pages.caudao = async () => `<div class="head"><h2>Tự ngừng trò</h2></div><p class="hint">Chỉ có ở bản DEV, chỉ Chủ dùng được. Tắt công tắc không mở các trò đang ngừng: mỗi trò phải mở riêng. Mở lại rồi thì chỉ xét các ván từ lúc mở lại, nên hãy sửa luật hoặc bảng trả trước.</p><div id="cdXem" aria-live="polite">${ve(await api('caudao'))}</div>`;
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-cdbat], [data-cdmo]'); if (!b) return;
    const reason = prompt('Lý do (ít nhất 3 ký tự):'); if (reason === null) return;
    api(...b.dataset.cdmo ? ['caudao/mo', { tro: b.dataset.cdmo, reason }] : ['caudao/bat', { bat: b.dataset.cdbat === '1', reason }]).then(d => { const o = document.getElementById('cdXem'); if (o) o.innerHTML = ve(d); }, e => alert(e.message));
  });
})();
