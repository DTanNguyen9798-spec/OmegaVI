// Quan tri quang cao cua chinh trang (popup, bang o sanh): noi them vao cuoi muc Quang cao san co cua admin.html. Chi DEV; kiem tra va quyen o may chu (lehoi.js)
(() => {
  if (typeof pages !== 'object' || !pages.qc) return;
  let D = null, vua = null; // vua: form vua luu hay xoa, khong do lai chu cu
  const op = (o, s) => Object.entries(o).map(([k, t]) => `<option value="${esc(k)}" ${k === s ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const the = x => {
    const k = D.sua ? '' : 'disabled';
    return `<form class="khoi" data-qct="${x.id ?? ''}" data-giu="qct${x.id ?? ''}">
      <b>${x.id ? esc(x.ten) : 'Quảng cáo mới'}</b> ${x.id ? `<span class="st ${x.chay ? 'live' : ''}">${x.chay ? 'Đang chạy' : x.bat ? 'Ngoài ngày chạy' : 'Đang tắt'}</span> <small>Lượt bấm: ${num(x.bam)}</small>` : ''}
      <label>Tiêu đề<input name="ten" required minlength="2" maxlength="60" value="${esc(x.ten)}" ${k}></label>
      <label>Lời<input name="loi" required minlength="2" maxlength="240" value="${esc(x.loi)}" ${k}></label>
      ${LeTruong.html(x, D.lienKet, k, D.tran)}
      <div class="two"><label>Chỗ hiện<select name="cho" ${k}>${op(D.cho, x.cho)}</select></label><label>Ưu tiên (số nhỏ trước)<input name="thutu" type="number" min="0" max="999" required value="${x.thutu}" ${k}></label></div>
      <div class="two"><label>Bắt đầu<input name="tu" type="date" value="${esc(x.tu)}" ${k}></label><label>Kết thúc<input name="den" type="date" value="${esc(x.den)}" ${k}></label></div>
      <label>Popup mỗi ngày (lần)<input name="moiNgay" type="number" min="1" max="10" required value="${x.moiNgay}" ${k}></label>
      <label class="check"><input name="bat" type="checkbox" ${x.bat ? 'checked' : ''} ${k}>Đang bật</label>
      <p class="err" role="alert"></p>
      <div class="acts">${D.sua ? `<button class="main">${x.id ? 'Lưu' : 'Tạo'}</button>` : ''}${x.id ? `${D.sua ? '<button type="button" data-qctxoa>Xóa</button>' : ''}<a href="index.html?xemtruoc=qc-${x.id}" target="_blank" style="color:#ffd97a">Xem trước như người chơi</a>` : ''}</div></form>`;
  };
  const mb = n => (n / 1048576).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  const khoTep = () => {
    const k = D.kho, t = D.tran, o = (ten, chu) => `<label>${chu}<input name="${ten}" type="number" min="1" step="1" required value="${t[ten]}" ${D.chuKho ? '' : 'disabled'}></label>`;
    return `<form class="khoi" id="qctkho" data-giu="qctkho"><b>Kho tệp: đang dùng ${mb(k.dung)} MB trên ${num(t.kho)} MB</b><p class="hint">${num(k.thua)} tệp không còn dùng (${mb(k.byteThua)} MB). Tệp nằm trên đĩa, không nằm trong bản sao lưu cơ sở dữ liệu.</p>
      <div class="two">${o('anh', 'Hình tĩnh tối đa (MB, trần 25)')}${o('dong', 'Hình động tối đa (MB, trần 50)')}</div><div class="two">${o('video', 'Video tối đa (MB, trần 200)')}${o('kho', 'Tổng kho (MB, trần 20480)')}</div><p class="err" role="alert"></p>
      <div class="acts">${D.chuKho ? '<button class="main">Lưu mức</button>' : ''}${D.sua && k.thua ? '<button type="button" data-qctdon>Dọn tệp không dùng</button>' : ''}</div></form>`;
  };
  const khoi = () => `<div id="qct"><div class="head"><h2>Popup và bảng quảng cáo của trang (DEV)</h2></div>
    <p class="luu-y">Quảng cáo của chính trang, liên kết tới mục trong trang hoặc link https bên ngoài. Mỗi lần mở trang hiện tối đa một popup, xếp chung với sự kiện lễ theo số ưu tiên (lễ mặc định 10). Không hiện khi đang chơi hay đang tự khóa cược.</p>
    ${khoTep()}
    <div class="dsqc">${D.ds.map(the).join('')}${D.sua ? the({ ten: '', loi: '', hinh: '', lienket: '', cho: 'ca', tu: '', den: '', thutu: 20, moiNgay: 1, bat: false, bia: '', nut: '', loai: '' }) : ''}</div></div>`;
  const goc = pages.qc;
  pages.qc = async () => {
    const dau = await goc();
    try { D = await api('qct'); } catch { return dau; } // vai khong co quyen: chi thay quang cao doi tac
    if (!document.querySelector('form[data-qct]')) giuKho.clear(); // tu muc khac sang, hay nguoi khac vua dang nhap: khong do lai chu nhap cu
    setTimeout(giuChu(vua)); vua = null;
    return dau + khoi();
  };
  async function luu(f) {
    const x = f.elements, loi = f.querySelector('.err'), nut = f.querySelector('.main'); loi.textContent = ''; nut.disabled = true;
    try {
      const cu = D.ds.find(y => y.id === +f.dataset.qct) ?? { hinh: '', bia: '' }, tep = await LeTruong.doc(f, cu, 'qct/tep');
      await api('qct', { ...(f.dataset.qct ? { id: +f.dataset.qct } : {}), ten: x.ten.value, loi: x.loi.value, cho: x.cho.value, tu: x.tu.value, den: x.den.value, thutu: +x.thutu.value, moiNgay: +x.moiNgay.value, bat: x.bat.checked, ...tep });
      vua = f; note('Đã lưu quảng cáo của trang.'); await render();
    } catch (e) { loi.textContent = e.message; } finally { nut.disabled = false; }
  }
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.dataset.qct !== undefined) { e.preventDefault(); luu(f); }
    else if (f.id === 'qctkho') { e.preventDefault(); act(f.querySelector('.main'), async () => { await api('qct/tran', Object.fromEntries(['anh', 'dong', 'video', 'kho'].map(k => [k, +f.elements[k].value]))); vua = f; }, 'Đã lưu mức dung lượng.'); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-qctxoa], [data-qctdon]'); if (!b) return;
    if (b.dataset.qctdon !== undefined) return void act(b, () => api('qct/don', {}), 'Đã dọn.');
    const f = b.closest('form'); if (confirm('Xóa quảng cáo này?')) act(b, async () => { await api('qct/xoa', { id: +f.dataset.qct }); vua = f; }, 'Đã xóa.');
  });
})();
