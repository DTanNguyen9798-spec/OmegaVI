// Quan tri dau tu mo phong: goi, hop dong, bao cao, day do thi (dautu.js)
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
async function api(path, body) {
  let r, d;
  try {
    r = await fetch('/api/admin/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    d = await r.json();
  } catch { throw new Error('Không nối được máy chủ. Kiểm tra node dev.js còn chạy không.'); }
  if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
const o = (name, v, w = 90) => `<input name="${name}" value="${esc(v)}" style="width:${w}px;background:#0006;border:1px solid #6d52b8;border-radius:8px;padding:4px 8px">`;
const so = v => Number(String(v).trim().replace(/\./g, ''));
const gio = t => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const COT = ['id', 'ten', 'gia', 'ky', 'phut', 'moiKy', 'cuoi', 'toiDa'];
const duong = ds => { const min = Math.min(...ds) - 2, max = Math.max(...ds) + 2; return `<svg viewBox="0 0 600 160"><polyline fill="none" stroke="#3ddc84" stroke-width="2" points="${ds.map((v, i) => `${(i * 600 / (ds.length - 1)).toFixed(1)},${(150 - (v - min) / (max - min) * 140).toFixed(1)}`).join(' ')}"/></svg>`; };
const cot = ds => { const m = Math.max(1, ...ds); return `<svg viewBox="0 0 600 120">${ds.map((v, i) => `<rect x="${i * 20 + 2}" y="${110 - v / m * 100}" width="16" height="${v / m * 100}" fill="#ffc62e"><title>Sau ${i} ngày: ${fmt(v)} chip</title></rect>`).join('')}<line x1="0" y1="110" x2="600" y2="110" stroke="#6d52b8"/></svg>`; };
async function tai() {
  try {
    const d = await api('dt'), b = d.baoCao, c = d.cau;
    $('trang').innerHTML = `
      <div class="card so"><div><span>Chip vào</span><b>${fmt(b.vao)}</b></div><div><span>Chip đã trả</span><b>${fmt(b.daTra)}</b></div><div><span>Còn phải trả</span><b>${fmt(b.conPhaiTra)}</b></div><div><span>Đến hạn chưa nhận</span><b>${fmt(b.denHan)}</b></div><div><span>Chip phình khi trả hết</span><b>${fmt(b.phinh)}</b></div><div><span>Hợp đồng đang chạy</span><b>${fmt(b.dangChay)}/${fmt(b.hopDong)}</b></div></div>
      <h2>Phải trả trong 30 ngày tới</h2><div class="card">${cot(b.duBao)}<p class="mo">Tổng ${fmt(b.duBao.reduce((s, x) => s + x, 0))} chip.</p></div>
      ${bang(['Gói', 'Đã bán', 'Đang chạy', 'Chip vào', 'Đã trả', 'Còn nợ'], b.theoGoi.map(t => [esc(t.ten), fmt(t.ban), fmt(t.chay), fmt(t.vao), fmt(t.daTra), fmt(t.conNo)]), 'Chưa bán gói nào.')}
      <h2>Đồ thị (chỉ để xem)</h2><div class="card">${duong(d.do)}<div class="hang">${[-10, -3, 3, 10].map(n => `<button data-day="${n}">${n > 0 ? 'Đẩy lên +' : 'Đẩy xuống '}${n}</button>`).join('')}</div><p class="mo">Chỉ số hiện tại ${fmt(d.do.at(-1))}. Đẩy đồ thị không đổi số chip gói trả.</p></div>
      ${bang(['Lúc', 'Ai', 'Đẩy'], d.day.map(x => [gio(x.at), esc(x.ai), (x.so > 0 ? '+' : '') + x.so]), 'Chưa đẩy lần nào.')}
      <h2>Gói</h2><div class="hang">${c.goi.map(g => `<button data-goi="${g.id}" data-bat="${g.bat ? '' : '1'}">${g.bat ? 'Tạm dừng' : 'Mở bán'} ${esc(g.ten)}</button>`).join('')}</div>
      <form id="cau" class="card"><label class="hang"><input type="checkbox" name="bat" ${c.bat ? 'checked' : ''}> Cho đăng ký mới</label><p class="hang">Trần tổng còn phải trả ${o('tranNo', c.tranNo, 130)}</p>
        ${bang(['Mã', 'Tên', 'Giá', 'Số kỳ', 'Phút/kỳ', 'Trả/kỳ', 'Thêm kỳ cuối', 'Tối đa/người', 'Bán', 'Tổng trả'], [...c.goi, ...(c.goi.length < 10 ? [{}] : [])].map(g => [...COT.map(k => o(k, g[k] ?? '', k === 'ten' ? 110 : 70)), `<input type="checkbox" name="gbat" ${g.bat ? 'checked' : ''}>`, g.id ? `${fmt(g.ky * g.moiKy + g.cuoi)} (${((g.ky * g.moiKy + g.cuoi) / g.gia * 100 - 100).toFixed(1).replace('.', ',')}%)` : '']), '')}
        <p class="mo">1440 phút = 1 ngày; đặt vài phút để thử nhanh. Đổi gói không đổi hợp đồng đã mua. Xóa mã để bỏ gói; dòng trống để thêm.</p><div class="hang"><button class="main">Lưu gói</button></div></form>
      <h2>Hợp đồng đang chạy</h2>${bang(['Người', 'Gói', 'Giá', 'Kỳ đã trả', 'Đã trả', 'Còn nợ', 'Kỳ tới'], d.hd.map(h => [esc(h.nguoi), esc(h.ten), fmt(h.gia), `${h.daKy}/${h.ky}`, fmt(h.daTra), fmt(h.conNo), gio(h.ke)]), 'Không có.')}`;
    const lam = async (fn, xong) => { try { await fn(); await tai(); bao(xong); } catch (e) { bao(e.message, true); } }; // loi thi giu nguyen o dang nhap
    document.querySelectorAll('[data-day]').forEach(x => x.onclick = () => lam(() => api('dt/day', { so: +x.dataset.day }), 'Đã đẩy đồ thị.'));
    document.querySelectorAll('[data-goi]').forEach(x => x.onclick = () => lam(() => api('dt/goi', { id: x.dataset.goi, bat: !!x.dataset.bat }), 'Đã lưu.'));
    $('cau').onsubmit = e => {
      e.preventDefault();
      const f = e.target, goi = [...f.querySelectorAll('tbody tr')].map(r => {
        const g = Object.fromEntries(COT.map(k => [k, r.querySelector(`[name="${k}"]`).value.trim()]));
        for (const k of COT.slice(2)) g[k] = so(g[k]);
        return { ...g, bat: r.querySelector('[name="gbat"]').checked };
      }).filter(g => g.id);
      lam(() => api('dt/cau', { cau: { bat: f.elements.bat.checked, tranNo: so(f.elements.tranNo.value), goi } }), 'Đã lưu gói.');
    };
  } catch (e) { $('trang').innerHTML = e.status === 401 ? '<p class="card">Hãy <a href="admin.html">đăng nhập quản trị</a> rồi mở lại trang này.</p>' : `<p class="loi">${esc(e.message)}</p>`; }
}
tai();
