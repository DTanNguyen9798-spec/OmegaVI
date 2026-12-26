// Chi ban DEV: trang "Muc cuoc ban Live" trong quan tri. Quyen that kiem o may chu (dev/phanquyen-dev.js, dev/mucban.js)
(() => {
  const nav = document.createElement('button'); nav.dataset.page = 'mucban'; nav.textContent = 'Mức cược Live (DEV)';
  document.querySelector('nav [data-page="sanh"]').after(nav);
  TRANG_CAN.mucban = 'GET mucban';
  NUT_GHI.push(['#mbForm .them, [data-mbmd]', 'POST mucban']);
  O_NHAP.push(['#mbForm input', 'POST mucban']);
  let d = null;
  const o = (b, i, nhan, min, max) => `<div class="muc"><input type="number" required min="${min}" max="${max}" step="1" data-mb="${esc(b.id)}" data-i="${i}" value="${b.muc[i]}" aria-label="${nhan}, ${esc(b.ten)}"></div>`;
  pages.mucban = async () => {
    d = await api('mucban');
    return `<div class="head"><h2>Mức cược bàn Live</h2></div><p class="luu-y">Mỗi bàn một mức: ít nhất cho mỗi cửa mỗi lần đặt, tối đa cho cả ván của một người. Bàn VIP cùng luật dùng chung mức. Ván đang nhận cược giữ mức cũ, mức mới áp từ ván sau. Chỉ Chủ đổi được.</p>
      <form id="mbForm">${table(['Bàn', 'Mặc định', 'Ít nhất mỗi cửa', 'Tối đa mỗi ván', ''], d.ban.map(b => `<tr><td><b>${esc(b.ten)}</b></td><td>${num(b.macDinh[0])} - ${num(b.macDinh[1])}</td><td>${o(b, 0, 'Ít nhất mỗi cửa', d.itNhat, d.tranIt)}</td><td>${o(b, 1, 'Tối đa mỗi ván', d.itNhat, d.toiDa)}</td><td><button type="button" data-mbmd="${esc(b.id)}">Mặc định</button></td></tr>`), '')}
      <div class="them"><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><p class="err" role="alert"></p><div class="acts"><button class="main">Lưu mức cược</button></div></div></form>`;
  };
  const oCua = (id, i) => document.querySelector(`[data-mb="${id}"][data-i="${i}"]`);
  document.addEventListener('click', e => {
    const id = e.target.closest?.('[data-mbmd]')?.dataset.mbmd;
    if (id) d.ban.find(b => b.id === id).macDinh.forEach((v, i) => { oCua(id, i).value = v; });
  });
  document.addEventListener('submit', async e => {
    const f = e.target; if (f.id !== 'mbForm') return;
    e.preventDefault();
    const nut = f.querySelector('.main'), loi = f.querySelector('.err'), doi = {};
    for (const b of d.ban) {
      const v = [0, 1].map(i => Number(oCua(b.id, i).value));
      if (v[0] > v[1]) { loi.textContent = `${b.ten}: mức tối đa không được nhỏ hơn mức ít nhất.`; return; }
      // Bang mac dinh thi xoa muc rieng
      if (v[0] !== b.muc[0] || v[1] !== b.muc[1]) doi[b.id] = v[0] === b.macDinh[0] && v[1] === b.macDinh[1] ? null : v;
    }
    if (!Object.keys(doi).length) { loi.textContent = 'Chưa đổi gì.'; return; }
    nut.disabled = true;
    try { await api('mucban', { doi, reason: f.elements.reason.value }); note('Đã lưu. Áp từ ván sau.'); await render(); } catch (x) { loi.textContent = x.message; } finally { nut.disabled = false; }
  });
})();
