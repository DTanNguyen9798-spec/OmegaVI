// Ham dung chung cho trang ho tro va cua hang mo phong
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// data-goc: chu cua nguoi dung, ngay gio: bo dich (g/en.js) khong dung toi
const goc = s => `<span data-goc>${esc(s)}</span>`;
const gio = t => goc(new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }));
const usd = xu => (xu / 100).toLocaleString('vi-VN', { minimumFractionDigits: 2 });
const dich = s => typeof enDich === 'function' ? s.split('\n').map(x => NGU === 'vi' ? x : enDich(x)).join('\n') : s; // cho confirm/prompt
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
async function api(path, body) {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}).catch(() => { throw new Error('Mất kết nối máy chủ.'); });
  const d = await r.json().catch(() => { throw new Error('Máy chủ đang bận'); }); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status, xacNhan: d.xacNhan }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
const loiTrang = (e, quantri) => { $('trang').innerHTML = e.status === 401 ? (quantri ? '<p class="card">Hãy <a href="admin.html">đăng nhập quản trị</a> rồi mở lại trang này.</p>' : '<p class="card">Hãy đăng nhập ở sảnh (mục Tính năng) rồi mở lại trang này.</p>') : `<p class="loi">${esc(e.message)}</p>`; };
