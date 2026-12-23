const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), fmt = n => n.toLocaleString('vi-VN');
let tt = null, sua = null, hoiXoa = null, treo = null, noteT; // treo: lenh chip chua ro ket qua, giu khoa de gui lai

function bao(t) { $('note').textContent = t; clearTimeout(noteT); noteT = setTimeout(() => { $('note').textContent = ''; }, 6000); }
async function goi(path, body) {
  try {
    const r = await fetch('/api/dev/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    return { ...await r.json(), ok: r.ok, status: r.status };
  } catch { return { ok: false, status: 0, error: 'Không nối được máy chủ Dev.' }; }
}
async function lam(path, body, xong) {
  const r = await goi(path, body);
  bao(r.ok ? xong(r) : r.error);
  await nap();
  return r;
}

function veDs() {
  const loc = $('loc').value.trim().toLowerCase(), l = tt.ds.filter(p => p.ten.toLowerCase().includes(loc));
  $('ds').innerHTML = l.map(p => `<tr class="${p.id === tt.toi ? 'toi' : ''} ${p.xoa ? 'mo' : ''}"><td data-l="Tên"><b>${esc(p.ten)}</b><small>#${p.id}${p.id === tt.toi ? ' · đang đăng nhập' : ''}${p.xoa ? ' · đã xóa, giữ lịch sử' : p.khoa ? ' · bị khóa' : ''}</small></td>
    <td data-l="Chip">${fmt(p.chip)}</td><td data-l="Điểm">${fmt(p.diem)}</td><td data-l="Ván">${fmt(p.van)}</td><td data-l="Việc">${p.xoa ? '' : `<button data-vao="${p.id}" ${p.khoa ? 'disabled' : ''}>Vào sảnh</button><button data-ten="${p.id}">Đổi tên</button><button class="del" data-xoa="${p.id}">${hoiXoa === p.id ? 'Bấm lại để xóa' : 'Xóa'}</button>`}</td></tr>`).join('')
    || `<tr><td colspan="5" class="empty">${tt.ds.length ? 'Không thấy tài khoản nào.' : 'Chưa có tài khoản. Nhập số rồi bấm Tạo.'}</td></tr>`;
}
function giu(sel, html) { const v = sel.value; sel.innerHTML = html; if ([...sel.options].some(o => o.value === v)) sel.value = v; }
function veKb() {
  const f = $('fKe').elements, l = tt.kichban[f.tro.value];
  giu(f.kb, Object.entries(l).map(([k, x]) => `<option value="${k}">${x.noHu ? 'NỔ HŨ · ' : ''}${esc(x.ten)}</option>`).join(''));
  $('mota').textContent = l[f.kb.value].mota + '.' + (l[f.kb.value].noHu ? ' Trả từ 10 lần mức đặt thì mọi người đang mở sảnh Dev thấy thông báo nổ hũ.' : '');
}
async function nap() {
  const r = await goi('trang');
  if (!r.ok) return bao(r.error);
  tt = r;
  veDs();
  giu($('fChip').elements.pid, r.ds.filter(p => !p.xoa).map(p => `<option value="${p.id}">${esc(p.ten)} (${fmt(p.chip)} chip, ${fmt(p.diem)} điểm)</option>`).join(''));
  giu($('fKe').elements.tro, Object.entries(r.tro).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join(''));
  veKb();
  $('cho').innerHTML = r.cho.map(x => `<div class="doi"><span><b>${esc(r.tro[x.tro])}</b>: ${esc(r.kichban[x.tro][x.kb].ten)}</span><button data-huy="${x.tro}">Hủy</button></div>`).join('') || '<p class="hint">Không có ván nào đang chờ.</p>';
  $('so').innerHTML = r.so.map(s => `<tr><td data-l="Lúc" class="nw">${new Date(s.at).toLocaleString('vi-VN')}</td><td data-l="Tài khoản">${esc(s.ai) || '-'}</td><td data-l="Việc" class="long ${s.sapSan ? 'sap' : ''}">${esc(s.nd)}${s.key ? `<small>Khóa: ${esc(s.key)}</small>` : ''}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Sổ còn trống.</td></tr>';
}

$('loc').oninput = () => tt && veDs();
$('fTao').onsubmit = e => { e.preventDefault(); lam('seed', { n: +e.target.elements.n.value }, r => `Tạo mới ${r.tao}, đã có ${r.co}.${r.trung.length ? ` Bỏ qua ${r.trung.length} tên đã có người dùng.` : ''}`); };
document.addEventListener('click', async e => {
  const d = e.target.closest('button')?.dataset;
  if (!d) return;
  if (d.vao) { const r = await goi('login', { pid: +d.vao }); if (r.ok) location.assign('/'); else { bao(r.error); nap(); } }
  else if (d.ten) { sua = +d.ten; const f = $('fTen'); f.hidden = false; f.elements.ten.value = tt.ds.find(p => p.id === sua).ten; f.elements.ten.focus(); f.elements.ten.select(); }
  else if (d.xoa) {
    if (hoiXoa !== +d.xoa) { hoiXoa = +d.xoa; veDs(); return; }
    hoiXoa = null; lam('delete', { pid: +d.xoa }, r => r.han ? 'Đã xóa hẳn.' : 'Tài khoản có lịch sử: đã ẩn danh và khóa.');
  }
  else if (d.huy) lam('clear', { tro: d.huy }, () => 'Đã hủy ván đang chờ.');
});
$('thoiTen').onclick = () => { $('fTen').hidden = true; };
$('fTen').onsubmit = async e => { e.preventDefault(); const r = await lam('rename', { pid: sua, ten: e.target.elements.ten.value }, r => `Đã đổi tên thành ${r.ten}.`); if (r.ok) $('fTen').hidden = true; };
$('fChip').onsubmit = async e => {
  e.preventDefault();
  const f = e.target.elements, body = { viec: e.submitter?.dataset.viec ?? 'credit', pid: +f.pid.value, loai: f.loai.value, so: +f.so.value }, nd = JSON.stringify(body);
  const nut = e.target.querySelectorAll('button');
  if (treo?.nd !== nd) treo = { nd, key: crypto.randomUUID() };
  nut.forEach(b => { b.disabled = true; });
  const r = await lam('chip', { ...body, key: treo.key }, r => r.trung ? `Lệnh này đã áp dụng từ trước (${fmt(r.truoc)} → ${fmt(r.sau)}).` : `Xong: ${fmt(r.truoc)} → ${fmt(r.sau)}.`);
  if (r.status && r.status < 500) treo = null; // may chu da tra loi ro rang
  nut.forEach(b => { b.disabled = false; });
};
$('fKe').elements.tro.onchange = $('fKe').elements.kb.onchange = veKb;
$('fKe').onsubmit = e => { e.preventDefault(); const f = e.target.elements; lam('next', { tro: f.tro.value, kb: f.kb.value }, r => `Đã sắp: ${r.ten}.`); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) nap(); });
nap();
