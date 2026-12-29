// Quan tri dau tu mo phong: goi, hop dong, bao cao, day do thi. Moi phep tinh va quyen (chi Chu) o may chu (dautu.js)
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
async function api(path, body) {
  let r, d;
  try {
    r = await fetch('/api/admin/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    d = await r.json();
  } catch { throw new Error('Không nối được máy chủ. Kiểm tra node dev.js còn chạy không.'); }
  if (!r.ok) throw Object.assign(new Error(d.error || 'Máy chủ gặp lỗi, thử lại sau.'), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = !t ? '' : loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
const so = v => { v = String(v).trim().replace(/[.\s]/g, ''); return /^\d+$/.test(v) ? Number(v) : NaN; };
const phanTram = v => { v = String(v).trim().replace('%', '').replace(',', '.'); return /^[+-]?\d+(\.\d+)?$/.test(v) ? Number(v) : NaN; };
const le = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 4 });
const gio = t => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const O = [['ten', 'Tên gói'], ['gia', 'Giá (chip)'], ['lai', 'Lãi cả gói (%)'], ['ky', 'Số kỳ'], ['phut', 'Phút mỗi kỳ'], ['moiKy', 'Trả mỗi kỳ (trống: chia đều)'], ['suat', 'Tổng số suất'], ['toiDa', 'Tối đa mỗi người']];
// chia: dang chia deu thi de o trong, doi gia hay lai thi tu chia lai. Mot goi la mot khung o nhap: dien thoai doc van sua duoc ma khong phai keo ngang
const oGoi = (g, gt, moi, chia = gt && g.moiKy === Math.floor(gt.tong / g.ky)) => `<fieldset class="card goi" data-id="${moi ? '' : esc(g.id)}"><legend>${moi ? 'Gói mới' : `${esc(g.ten)} (${esc(g.id)})`}</legend>${gt ? `<p class="mo">Mua ${fmt(gt.gia)}, nhận ${fmt(gt.tong)}: ${gt.laiChip > 0 ? `người mua chắc chắn lời ${fmt(gt.laiChip)} chip` : gt.laiChip ? `người mua nhận ít hơn giá ${fmt(-gt.laiChip)} chip` : 'hòa vốn'}. Đã bán ${fmt(gt.daBan)}, còn ${fmt(gt.con)} suất, có thể sinh thêm <b>${fmt(gt.sinh)}</b> chip.</p>` : ''}
  <div class="o">${moi ? '<label>Mã gói (chữ thường, số)<input name="id" autocomplete="off"></label>' : ''}${O.map(([k, t]) => `<label>${t}<input name="${k}" autocomplete="off" ${k === 'ten' ? '' : 'inputmode="decimal"'} value="${esc(k === 'lai' ? (gt ? le(gt.lai) : '') : k === 'ten' ? g[k] ?? '' : g[k] === undefined || k === 'moiKy' && chia ? '' : fmt(g[k]))}"${k === 'moiKy' && chia ? ` placeholder="${fmt(g[k])}"` : ''}></label>`).join('')}</div>
  <div class="hang"><label><input type="checkbox" name="gbat" ${g.bat ? 'checked' : ''}> Cho bán</label>${moi ? '<button type="button" data-bo>Bỏ gói này</button>' : `<label><input type="checkbox" name="xoa"> Xóa gói khi lưu</label><button type="button" data-goi="${esc(g.id)}" data-bat="${g.bat ? '' : '1'}">${g.bat ? 'Tắt gói ngay' : 'Mở bán ngay'}</button>`}</div></fieldset>`;
const xemTruoc = x => `<div class="card"><h2 style="margin-top:0">Chi phí nếu lưu</h2>${bang(['Gói', 'Bán', 'Giá', 'Trả các kỳ', 'Tổng trả', 'Lãi', 'Còn suất', 'Chip sinh thêm'], x.goi.map(g => [esc(g.ten), g.bat ? 'có' : 'không', fmt(g.gia), `${fmt(g.ky)} × ${fmt(g.moiKy)}${g.cuoi ? ` + ${fmt(g.cuoi)} kỳ cuối` : ''}`, fmt(g.tong), `${le(g.lai)}%`, fmt(g.con), fmt(g.sinh)]), '')}
  <p>Tổng chip máy chủ có thể tự sinh ra: ${fmt(x.sinhCu)} → <b>${fmt(x.sinh)}</b>. Lệnh này thêm tối đa <b>${fmt(x.them)}</b> chip.</p>
  ${x.canDuyet ? '<p class="canh">Lệnh này phải qua duyệt ở mục Bảo vệ (Chủ tự duyệt được).</p>' : x.nguong ? `<p class="mo">Cộng với mọi sự kiện, mã khuyến mãi trong 24 giờ mà tới ${fmt(x.nguong)} thì cần người thứ hai duyệt.</p>` : ''}
  <p class="mo">Thay đổi: ${x.khac.map(esc).join('; ') || 'không có'}.</p><p class="mo">Hợp đồng đã mua giữ nguyên điều kiện cũ.</p></div>`;
const duong = ds => { const min = Math.min(...ds) - 2, max = Math.max(...ds) + 2; return `<svg viewBox="0 0 600 160"><polyline fill="none" stroke="#3ddc84" stroke-width="2" points="${ds.map((v, i) => `${(i * 600 / (ds.length - 1)).toFixed(1)},${(150 - (v - min) / (max - min) * 140).toFixed(1)}`).join(' ')}"/></svg>`; };
const cot = ds => { const m = Math.max(1, ...ds); return `<svg viewBox="0 0 600 120">${ds.map((v, i) => `<rect x="${i * 20 + 2}" y="${110 - v / m * 100}" width="16" height="${v / m * 100}" fill="#ffc62e"><title>Sau ${i} ngày: ${fmt(v)} chip</title></rect>`).join('')}<line x1="0" y1="110" x2="600" y2="110" stroke="#6d52b8"/></svg>`; };
let ban = false; // co cho sua chua luu
addEventListener('beforeunload', e => { if (ban) e.preventDefault(); });
async function tai() {
  try {
    const d = await api('dt'), b = d.baoCao, c = d.cau, loi = d.goi.filter(g => g.bat && g.laiChip > 0); ban = false;
    $('trang').innerHTML = `
      <div class="canh"><p>Chip các gói còn có thể sinh ra: ${fmt(d.sinh)}</p><p style="font-weight:500">${loi.length ? `${loi.length} gói đang bán chắc chắn lời cho người mua (${loi.map(g => `${esc(g.ten)} ${le(g.lai)}%`).join(', ')}). ` : ''}Số chip lời do máy chủ tự tạo, không lấy từ đâu cả: bán càng nhiều thì chip trong trò càng nhiều lên. Số suất là mức chặn.</p></div>
      <div class="card so"><div><span>Chip vào</span><b>${fmt(b.vao)}</b></div><div><span>Chip đã trả</span><b>${fmt(b.daTra)}</b></div><div><span>Còn phải trả</span><b>${fmt(b.conPhaiTra)}</b></div><div><span>Đến hạn chưa nhận</span><b>${fmt(b.denHan)}</b></div><div><span>Chip sinh ra từ gói đã bán</span><b>${fmt(b.phinh)}</b></div><div><span>Hợp đồng đang chạy</span><b>${fmt(b.dangChay)}/${fmt(b.hopDong)}</b></div></div>
      <h2>Phải trả trong 30 ngày tới</h2><div class="card">${cot(b.duBao)}<p class="mo">Tổng ${fmt(b.duBao.reduce((s, x) => s + x, 0))} chip.</p></div>
      ${bang(['Gói', 'Đã bán', 'Đang chạy', 'Chip vào', 'Đã trả', 'Còn nợ', 'Chip sinh ra'], b.theoGoi.map(t => [esc(t.ten), fmt(t.ban), fmt(t.chay), fmt(t.vao), fmt(t.daTra), fmt(t.conNo), fmt(t.daTra + t.conNo - t.vao)]), 'Chưa bán gói nào.')}
      <h2>Đồ thị (chỉ để xem)</h2><div class="card">${duong(d.do)}<div class="hang">${[-10, -3, 3, 10].map(n => `<button data-day="${n}">${n > 0 ? 'Đẩy lên +' : 'Đẩy xuống '}${n}</button>`).join('')}</div><p class="mo">Chỉ số hiện tại ${fmt(d.do.at(-1))}. Đẩy đồ thị không đổi số chip gói trả.</p></div>
      ${bang(['Lúc', 'Ai', 'Đẩy'], d.day.map(x => [gio(x.at), esc(x.ai), (x.so > 0 ? '+' : '') + x.so]), 'Chưa đẩy lần nào.')}
      <h2>Giá và lãi từng gói (chỉ Chủ)</h2>
      <form id="cau"><div class="card"><label class="hang"><input type="checkbox" name="bat" ${c.bat ? 'checked' : ''}> Cho đăng ký mới</label><div class="o"><label>Trần tổng còn phải trả (chip)<input name="tranNo" inputmode="decimal" value="${fmt(c.tranNo)}"></label></div></div>
        <div id="cacGoi">${c.goi.map((g, i) => oGoi(g, d.goi[i])).join('')}</div>
        <div class="hang"><button type="button" id="them">Thêm gói</button></div>
        <p class="mo">Lãi tính trên giá gói, làm tròn xuống chip nguyên; phần lẻ khi chia đều trả vào kỳ cuối. 1.440 phút là 1 ngày; đặt vài phút để thử nhanh. Tổng số suất tính cả suất đã bán. Đổi gói chỉ áp cho hợp đồng mua sau.</p>
        <div id="xem"></div><div class="hang"><button type="button" id="xemTruoc">Xem trước chi phí</button><button class="main">Lưu gói</button></div></form>
      <h2>Lịch sử đổi gói</h2>${bang(['Lúc', 'Ai', 'Việc', 'Trước → sau'], d.lichSu.map(x => [gio(x.at), esc(x.admin), esc(x.action), `<div class="nk">${esc(x.detail)}</div>`]), 'Chưa đổi lần nào.')}
      <h2>Hợp đồng đang chạy</h2>${bang(['Người', 'Gói', 'Giá', 'Kỳ đã trả', 'Đã trả', 'Còn nợ', 'Kỳ tới'], d.hd.map(h => [esc(h.nguoi), esc(h.ten), fmt(h.gia), `${h.daKy}/${h.ky}`, fmt(h.daTra), fmt(h.conNo), gio(h.ke)]), 'Không có.')}`;
    // Khoa nut trong luc gui: bam hai lan khong gui hai lenh. Loi thi giu nguyen o dang nhap
    const lam = async (fn, xong) => {
      const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
      try { await fn(); await tai(); bao(xong); } catch (e) { bao(e.message, true); }
      nut.forEach(b => { b.disabled = false; });
    };
    const f = $('cau'), chac = () => !ban || confirm('Có chỗ sửa chưa lưu, làm tiếp thì mất chỗ sửa đó. Tiếp tục?');
    document.querySelectorAll('[data-day]').forEach(x => x.onclick = () => chac() && lam(() => api('dt/day', { so: +x.dataset.day }), 'Đã đẩy đồ thị.'));
    document.querySelectorAll('[data-goi]').forEach(x => x.onclick = () => chac() && lam(() => api('dt/goi', { id: x.dataset.goi, bat: !!x.dataset.bat, cu: d.dau }), x.dataset.bat ? 'Đã mở bán.' : 'Đã tắt gói. Hợp đồng đã mua vẫn trả đủ.'));
    f.oninput = () => { ban = true; $('xem').innerHTML = ''; };
    $('them').onclick = () => {
      if (f.querySelectorAll('.goi').length >= 10) return bao('Tối đa 10 gói.', true);
      $('cacGoi').insertAdjacentHTML('beforeend', oGoi({ phut: 1440, toiDa: 2, suat: 100, bat: false }, null, true)); ban = true; const k = $('cacGoi').lastElementChild; k.querySelector('[data-bo]').onclick = () => k.remove(); k.querySelector('input').focus();
    };
    const doc = () => ({ bat: f.elements.bat.checked, tranNo: so(f.elements.tranNo.value), goi: [...f.querySelectorAll('.goi')].filter(k => !k.querySelector('[name="xoa"]')?.checked).map(k => {
      const v = n => k.querySelector(`[name="${n}"]`).value.trim();
      return { id: k.dataset.id || v('id'), ten: v('ten'), gia: so(v('gia')), lai: phanTram(v('lai')), ky: so(v('ky')), phut: so(v('phut')), moiKy: v('moiKy') === '' ? null : so(v('moiKy')), suat: so(v('suat')), toiDa: so(v('toiDa')), bat: k.querySelector('[name="gbat"]').checked };
    }) });
    // NaN qua JSON thanh null: may chu se hieu o "tra moi ky" go sai la de trong, nen chan ngay o day
    const kiem = c2 => { for (const g of c2.goi) for (const [k, t] of O.slice(1)) if (Number.isNaN(g[k])) throw new Error(`${g.ten || g.id || 'Gói mới'}: ô "${t}" phải là số.`); return c2; };
    const thu = async () => { const cau = kiem(doc()), x = await api('dt/xem', { cau }); $('xem').innerHTML = xemTruoc(x); return { cau, x }; };
    $('xemTruoc').onclick = async () => { try { await thu(); bao(''); $('xem').scrollIntoView({ block: 'nearest' }); } catch (e) { bao(e.message, true); } };
    f.onsubmit = async e => {
      e.preventDefault(); const nut = f.querySelector('button.main'); nut.disabled = true;
      try {
        const { cau, x } = await thu();
        if (!x.khac.length) return bao('Chưa có gì thay đổi.');
        if (!confirm(`Lưu gói? Chip có thể sinh ra: ${fmt(x.sinhCu)} → ${fmt(x.sinh)}, thêm tối đa ${fmt(x.them)}. Hợp đồng đã mua không đổi.${x.canDuyet ? ' Lệnh này phải qua duyệt ở mục Bảo vệ (Chủ tự duyệt được).' : ''}`)) return;
        await lam(() => api('dt/cau', { cau, cu: d.dau }), 'Đã lưu gói.');
      } catch (e2) { bao(e2.message, true); } finally { nut.disabled = false; }
    };
  } catch (e) { $('trang').innerHTML = e.status === 401 ? '<p class="card">Hãy <a href="admin.html">đăng nhập quản trị</a> rồi mở lại trang này.</p>' : `<p class="loi">${esc(e.message)}</p>`; }
}
tai();
