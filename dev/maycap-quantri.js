// Chi ban DEV: trang "Cấp máy" trong quan tri. Chon cap tung ghe, cho may tu dau, xem da hoc bao nhieu van, dat lai.
(() => {
  const TEN = { tienlen: 'Tiến Lên', demla: 'Tiến Lên Đếm Lá', samloc: 'Sâm Lốc', phom: 'Phỏm', lieng: 'Liêng' };
  const nav = document.createElement('button'); nav.dataset.page = 'maycap'; nav.textContent = 'Cấp máy (DEV)';
  document.querySelector('nav').append(nav);
  let hen;
  function ve(d) {
    const chon = (tro, i, c) => `<label>Ghế máy ${i + 1} <select data-mcghe="${tro}">${d.ten.map((t, k) => `<option value="${k + 1}"${k + 1 === c ? ' selected' : ''}>${k + 1}. ${esc(t)}</option>`).join('')}</select></label>`;
    return d.tro.map(t => `<div class="card"><h3>${TEN[t.tro]}</h3><p>${t.ghe.map((c, i) => chon(t.tro, i, c)).join(' ')}</p>
      <p class="hint">Cấp gốc của bản chơi: ${t.goc}. Đổi cấp có hiệu lực từ ván sau.${t.chan === null ? '' : ` Người thật chặn ${Math.round(t.chan * 100)}% số lần chặn được.`}</p>
      ${table(['Cấp', 'Tự đấu', 'Số lần đổi cách đánh', 'Ván với người thật', 'Máy thắng', 'Tham số', ''], t.hoc.map(h => `<tr><td>${h.cap}. ${esc(d.ten[h.cap - 1])}</td><td>${h.tudau} ván</td><td>${h.doi}</td><td>${h.that}</td><td>${h.that ? Math.round(h.maythang / h.that * 100) + '%' : ''}</td>
        <td><small>${Object.entries(h.th).map(([k, v]) => `${k} ${+v.toFixed(2)}`).join(', ')}</small></td><td>${h.cap === 1 || t.tro === 'lieng' ? '' : `<button data-mchoc="${t.tro}" data-cap="${h.cap}" ${h.dang ? 'disabled' : ''}>${h.dang ? 'Đang tự đấu…' : 'Tự đấu'}</button>`}</td></tr>`), '')}
      <p><button data-mclai="${t.tro}">Đặt lại việc học</button></p></div>`).join('');
  }
  const hienTai = d => {
    const o = document.getElementById('mcXem'); if (!o) return;
    o.innerHTML = ve(d); clearTimeout(hen);
    if (d.tro.some(t => t.hoc.some(h => h.dang))) hen = setTimeout(() => api('maycap').then(hienTai), 2000);
  };
  pages.maycap = async () => {
    const d = await api('maycap'); setTimeout(() => hienTai(d));
    return '<div class="head"><h2>Cấp máy</h2></div><p class="hint">Chỉ có ở bản DEV. Máy chỉ thấy bài của nó và những gì cả bàn thấy. Ván bị ép bài hay sắp sẵn không tính vào việc học. Tự đấu: cấp 4 và 5 chậm (có thể hơn 1 giây mỗi ván), nên thử 100 đến 500 ván.</p><div id="mcXem" aria-live="polite"></div>';
  };
  const goi = (p, body, xong) => api('maycap/' + p, body).then(d => { hienTai(d); note(xong); }, e => { note(e.message, true); return api('maycap').then(hienTai, () => {}); }); // loi: ve lai muc dang luu, khong de o chon giu muc chua luu
  document.addEventListener('change', e => { const t = e.target.dataset?.mcghe; if (t) goi('dat', { tro: t, ghe: [...document.querySelectorAll(`[data-mcghe="${t}"]`)].map(s => +s.value) }, 'Đã lưu. Có hiệu lực từ ván sau.'); });
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button'); if (!b) return;
    if (b.dataset.mchoc) { const n = prompt('Số ván tự đấu', +b.dataset.cap > 3 ? '200' : '2000'); if (n !== null) goi('hoc', { tro: b.dataset.mchoc, cap: +b.dataset.cap, van: +n }, 'Đã bắt đầu tự đấu.'); }
    if (b.dataset.mclai && confirm('Xóa mọi điều máy đã học ở trò này?')) goi('datlai', { tro: b.dataset.mclai }, 'Đã đặt lại việc học.');
  });
})();
