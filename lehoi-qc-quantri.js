// Quan tri quang cao cua chinh trang (popup, bang o sanh): noi them vao cuoi muc Quang cao san co cua admin.html. Chi DEV; kiem tra va quyen o may chu (lehoi.js)
(() => {
  if (typeof pages !== 'object' || !pages.qc) return;
  let D = null;
  const op = (o, s) => Object.entries(o).map(([k, t]) => `<option value="${esc(k)}" ${k === s ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const hinh = ma => ma ? `<img class="anhqc" src="/api/qc/hinh?ma=${encodeURIComponent(ma)}" alt="">` : '<p class="hint">Chưa tải hình: sảnh dùng hình vẽ sẵn.</p>';
  const the = x => {
    const k = D.sua ? '' : 'disabled';
    return `<form class="khoi" data-qct="${x.id ?? ''}" data-hinh="${esc(x.hinh)}">
      <b>${x.id ? esc(x.ten) : 'Quảng cáo mới'}</b> ${x.id ? `<span class="st ${x.chay ? 'live' : ''}">${x.chay ? 'Đang chạy' : x.bat ? 'Ngoài ngày chạy' : 'Đang tắt'}</span>` : ''}
      <div data-xem>${hinh(x.hinh)}</div>
      <label>Tiêu đề<input name="ten" required minlength="2" maxlength="60" value="${esc(x.ten)}" ${k}></label>
      <label>Lời<input name="loi" required minlength="2" maxlength="240" value="${esc(x.loi)}" ${k}></label>
      <label>Hình (PNG, JPG, WebP, tối đa 400 KB, nên 1280 x 480, vật chính bên phải)<input name="tep" type="file" accept="image/png,image/jpeg,image/webp" ${k}></label>
      <div class="two"><label>Chỗ hiện<select name="cho" ${k}>${op(D.cho, x.cho)}</select></label><label>Liên kết trong trang<select name="lienket" ${k}>${op({ '': 'Không (chỉ xem chi tiết)', ...D.lienKet }, x.lienket)}</select></label></div>
      <div class="two"><label>Bắt đầu<input name="tu" type="date" value="${esc(x.tu)}" ${k}></label><label>Kết thúc<input name="den" type="date" value="${esc(x.den)}" ${k}></label></div>
      <div class="two"><label>Ưu tiên (số nhỏ trước)<input name="thutu" type="number" min="0" max="999" required value="${x.thutu}" ${k}></label><label>Popup mỗi ngày (lần)<input name="moiNgay" type="number" min="1" max="10" required value="${x.moiNgay}" ${k}></label></div>
      <label class="check"><input name="bat" type="checkbox" ${x.bat ? 'checked' : ''} ${k}>Đang bật</label>
      <p class="err" role="alert"></p>
      ${D.sua ? `<div class="acts"><button class="main">${x.id ? 'Lưu' : 'Tạo'}</button>${x.id ? '<button type="button" data-qctxoa>Xóa</button>' : ''}</div>` : ''}</form>`;
  };
  const khoi = () => `<div id="qct"><div class="head"><h2>Popup và bảng quảng cáo của trang (DEV)</h2></div>
    <p class="luu-y">Quảng cáo của chính trang, liên kết chỉ tới mục trong trang. Mỗi lần mở trang hiện tối đa một popup, xếp chung với sự kiện lễ theo số ưu tiên (lễ mặc định 10). Không hiện khi đang chơi hay đang tự khóa cược.</p>
    <div class="dsqc">${D.ds.map(the).join('')}${D.sua ? the({ ten: '', loi: '', hinh: '', lienket: '', cho: 'ca', tu: '', den: '', thutu: 20, moiNgay: 1, bat: false }) : ''}</div></div>`;
  const goc = pages.qc;
  pages.qc = async () => {
    const dau = await goc();
    try { D = await api('qct'); } catch { return dau; } // vai khong co quyen: chi thay quang cao doi tac
    return dau + khoi();
  };
  async function luu(f) {
    const x = f.elements, loi = f.querySelector('.err'), nut = f.querySelector('.main'), t = x.tep.files[0]; loi.textContent = ''; nut.disabled = true;
    try {
      let ma = f.dataset.hinh;
      if (t) { if (t.size > 400 * 1024) throw new Error('Hình tối đa 400 KB.'); const b = new Uint8Array(await t.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); ma = (await api('qct/hinh', { data: btoa(s) })).ma; }
      await api('qct', { ...(f.dataset.qct ? { id: +f.dataset.qct } : {}), ten: x.ten.value, loi: x.loi.value, hinh: ma, lienket: x.lienket.value, cho: x.cho.value, tu: x.tu.value, den: x.den.value, thutu: +x.thutu.value, moiNgay: +x.moiNgay.value, bat: x.bat.checked });
      note('Đã lưu quảng cáo của trang.'); await render();
    } catch (e) { loi.textContent = e.message; } finally { nut.disabled = false; }
  }
  document.addEventListener('submit', e => { if (e.target.dataset.qct === undefined) return; e.preventDefault(); luu(e.target); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-qctxoa]'); if (!b) return; const f = b.closest('form');
    if (confirm('Xóa quảng cáo này?')) act(b, () => api('qct/xoa', { id: +f.dataset.qct }), 'Đã xóa.');
  });
})();
