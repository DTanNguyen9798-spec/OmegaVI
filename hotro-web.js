// Trang tro giup cua nguoi choi. May chu giu phieu va gioi han gui (hotro.js)
const q0 = new URLSearchParams(location.search);
const tinHtml = m => `<div class="tin ${m.vai === 'nv' ? 'nv' : ''}"><p class="mo"><span>${m.vai === 'nv' ? 'Hỗ trợ trả lời' : 'Bạn viết'}</span> · ${gio(m.at)}</p>${goc(m.nd)}</div>`;
// Khoa nut trong luc gui: bam hai lan khong thanh hai yeu cau. Loi thi giu nguyen chu dang go
async function lam(fn, xong, f) { // f: form vua gui, khong do lai chu cu
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { const r = await fn(); await tai(f); bao(typeof xong === 'function' ? xong(r) : xong); } catch (e) { nut.forEach(b => { b.disabled = false; }); bao(e.message, true); }
}
async function tai(xong) {
  try {
    const f = await api('ht/faq');
    let ds = null, chuaVao = null; try { ds = (await api('ht/toi')).ds; } catch (e) { if (e.status !== 401) throw e; chuaVao = true; }
    const don = q0.get('don'), van = q0.get('van'), chon = q0.get('loai');
    const cu = van && ds?.find(p => p.van === van); // van da khieu nai thi mo phieu cu, khong cho gui them
    const lai = giuChu(xong);
    $('trang').innerHTML = `<h2>Câu hỏi thường gặp</h2>${f.faq.map(([h, t]) => `<details class="card"><summary><b>${esc(h)}</b></summary><p>${esc(t)}</p></details>`).join('')}
      ${chuaVao ? '<p class="card">Hãy đăng nhập ở sảnh (mục Tính năng) để gửi yêu cầu và xem trả lời.</p>' : `${cu ? `<p class="card"><span>Ván này đã có yêu cầu số ${cu.id}.</span> <span>Hãy trả lời thêm trong yêu cầu đó.</span></p>` : `<h2>Gửi yêu cầu</h2><form id="gui" class="card" data-giu="gui">
        ${van ? `<p><span>Mã ván</span>: ${goc(van)}</p><input type="hidden" name="van" value="${esc(van)}">` : ''}
        <label>Loại yêu cầu<select name="loai">${f.loai.filter(([id]) => !van || id === 'khieuNai').map(([id, ten]) => `<option value="${id}" ${id === chon ? 'selected' : ''}>${esc(ten)}</option>`).join('')}</select></label>
        <label>Tiêu đề<input name="tieude" required minlength="5" maxlength="100" value="${don ? esc(dich(`Hoàn đơn số ${Number(don) || 0}`)) : van ? esc(dich('Khiếu nại ván này')) : ''}"></label>
        <label>Nội dung<textarea name="noidung" required minlength="10" maxlength="2000"></textarea></label>
        <div class="hang"><button class="main">Gửi yêu cầu</button></div></form>`}
      <h2>Yêu cầu của bạn</h2>${ds.map(p => `<details class="card" data-phieu="${p.id}" ${p === cu || p.tin.length > 1 && p.tt !== 'dong' ? 'open' : ''}><summary><b>#${p.id}</b> ${goc(p.tieude)} · <span>${esc(p.ttTen)}</span></summary>
        <p class="mo"><span>${esc(p.loai)}</span> · ${gio(p.luc)}</p>${p.van ? `<p class="mo"><span>Mã ván</span>: ${goc(p.van)}</p>` : ''}${p.han1 && p.tt !== 'dong' ? `<p class="mo"><span>Hạn trả lời</span>: ${gio(p.han1)}</p>` : ''}${p.tin.map(tinHtml).join('')}
        ${p.traLoiDuoc ? `<form data-them="${p.id}" data-giu="them${p.id}"><label>Trả lời thêm<textarea name="noidung" required minlength="2" maxlength="2000"></textarea></label><div class="hang"><button>Gửi trả lời</button></div></form>` : ''}
        ${p.tt === 'xong' || p.tt === 'dong' ? p.sao ? `<p class="mo">Bạn đã đánh giá ${p.sao} sao</p>` : `<div class="hang"><span>Bạn hài lòng mức nào?</span>${[1, 2, 3, 4, 5].map(n => `<button data-sao="${n}" data-id="${p.id}">${n} ★</button>`).join('')}</div>` : ''}</details>`).join('') || '<p class="mo">Bạn chưa gửi yêu cầu nào.</p>'}`}`;
    lai();
    if ($('gui')) $('gui').onsubmit = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); lam(() => api('ht/gui', v), r => `Đã nhận yêu cầu số ${r.id}. Chúng tôi sẽ trả lời trước hạn ghi trong yêu cầu.`, e.target); };
    document.querySelectorAll('[data-them]').forEach(x => x.onsubmit = e => { e.preventDefault(); lam(() => api('ht/them', { id: +x.dataset.them, noidung: x.elements.noidung.value }), 'Đã gửi trả lời.', x); });
    document.querySelectorAll('[data-sao]').forEach(b => b.onclick = () => lam(() => api('ht/danhgia', { id: +b.dataset.id, sao: +b.dataset.sao }), 'Cảm ơn bạn đã đánh giá.'));
  } catch (e) { loiTrang(e); }
}
tai();
