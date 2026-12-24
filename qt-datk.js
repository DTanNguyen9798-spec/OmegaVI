// Quan tri xem dau hieu nhieu tai khoan, thong dong va khoa thuong. Moi phep tinh o may chu (datk.js)
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MUC = { cao: 'Cao', vua: 'Vừa', thap: 'Thấp' };
async function api(path, body) {
  let r, d;
  try {
    r = await fetch('/api/admin/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    d = await r.json();
  } catch { throw new Error('Không nối được máy chủ. Kiểm tra node dev.js còn chạy không.'); }
  if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
const nut = (id, khoa) => `<button data-id="${id}" data-k="${khoa ? '' : 1}">${khoa ? 'Mở thưởng' : 'Khóa thưởng'}</button>`;
async function tai() {
  try {
    const d = await api('datk');
    $('trang').innerHTML = `<p class="mo">Đây là dấu hiệu, chưa phải kết luận: cùng nhà, cùng quán cũng cùng mạng. Trang không tự trừ chip. Khóa thưởng chặn quà, mã, điểm danh, vòng quay và nhận hoa hồng. Hoa hồng vẫn cộng dồn trong lúc khóa; chuỗi điểm danh và quà hết hạn trong lúc khóa thì mất, nên chỉ khóa khi đã xem kỹ.</p>
      <h2>Vụ nghi (30 ngày)</h2>${d.vu.map(v => `<div class="card"><b class="${v.muc === 'cao' ? 'loi' : ''}">Mức ${MUC[v.muc]}</b><p>${v.lyDo.map(esc).join(' · ')}</p>${v.hoaHong ? `<p>Hoa hồng đã ghi giữa những người này: ${v.hoaHong.toLocaleString('vi-VN')} chip</p>` : ''}${v.nguoi.map(n => `<div class="hang"><span>${esc(n.ten)} (#${n.id})</span>${nut(n.id, n.khoa)}</div>`).join('')}</div>`).join('') || '<p class="mo">Chưa thấy vụ nào.</p>'}
      <h2>Đang khóa thưởng</h2>${d.khoa.map(k => `<div class="hang"><span>${esc(k.ten)} (#${k.id}) · ${esc(k.ai)}: ${esc(k.lydo)}</span>${nut(k.id, true)}</div>`).join('') || '<p class="mo">Không có ai.</p>'}`;
    for (const x of document.querySelectorAll('[data-id]')) x.onclick = async () => {
      const reason = prompt('Lý do (3 đến 200 ký tự):', ''); if (!reason) return;
      try { await api('datk/khoa', { id: +x.dataset.id, khoa: !!x.dataset.k, reason }); bao('Đã lưu.'); tai(); } catch (e) { bao(e.message, true); }
    };
  } catch (e) {
    if (e.status === 401) $('trang').innerHTML = '<p class="card">Hãy đăng nhập ở trang quản trị rồi mở lại trang này.</p>';
    else { $('trang').textContent = ''; bao(e.message, true); }
  }
}
tai();
