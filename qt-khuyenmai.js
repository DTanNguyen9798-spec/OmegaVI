// Quan tri ma khuyen mai theo dai ly. Moi quyen va phep tinh o may chu (khuyenmai.js)
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const DV = { chip: 'chip', point: 'điểm', spin: 'lượt quay' };
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
const loc = { tu: '', den: '' }; let sua = null, timMa = '', trang = 0;
async function api(path, body) {
  let r, d;
  try {
    r = await fetch('/api/admin/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    d = await r.json();
  } catch { throw new Error('Không nối được máy chủ. Kiểm tra node dev.js còn chạy không.'); }
  if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
// Khoa nut trong luc gui: bam hai lan khong gui hai lenh. Bo ma moi khong co khoa chong trung nen gui hai lan la thanh hai bo
const lam = async (path, body, t, f) => { // f: form vua gui, khong do lai chu cu
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { const r = await api(path, body); bao(t(r)); await tai(f); } catch (e) { bao(e.message, true); }
  nut.forEach(b => { b.disabled = false; });
};
const o = (name, nhan, v, w = 100, kieu = 'text') => `<input name="${name}" aria-label="${nhan}" type="${kieu}" value="${esc(v ?? '')}" style="width:${w}px">`;
const pt = (a, b) => b ? `${(a / b * 100).toFixed(1).replace('.', ',')}%` : '—';
const doi = (a, b) => b ? `${a >= b ? '+' : ''}${((a - b) / b * 100).toFixed(0)}%` : 'kỳ trước không có';
// Danh gia bang so that, khong du du lieu thi noi ro
function danhGia(b, t) {
  if (!b.luot) return ['Chưa có lượt đổi mã nào trong kỳ, chưa đủ dữ liệu để đánh giá.'];
  return [
    `Tỉ lệ dùng: ${fmt(b.luot)} lượt đổi trên ${fmt(b.sucChua)} lượt của các mã tạo trong kỳ (${pt(b.luot, b.sucChua)}).`,
    `So kỳ trước liền kề: lượt đổi ${doi(b.luot, t.luot)}, người đổi ${doi(b.nguoi, t.nguoi)}, chip phát ${doi(b.chip, t.chip)}.`,
    `${fmt(b.moi)} trên ${fmt(b.luot)} lượt đến từ tài khoản lập chưa quá 7 ngày.`,
    b.chip ? `Trong 7 ngày sau khi đổi mã, người đổi đã cược ${fmt(b.cuocSau)} chip, bằng ${(b.cuocSau / b.chip).toFixed(1).replace('.', ',')} lần chip phát ra. Đây là tương quan, chưa chứng minh mã làm họ chơi thêm.` : 'Kỳ này không phát chip qua mã.',
    b.sai > b.luot ? `Cảnh báo: ${fmt(b.sai)} lần nhập mã sai, nhiều hơn số lần đổi được. Nên xem nhật ký.` : `Số lần nhập mã sai: ${fmt(b.sai)}.`,
  ];
}
const nhomBang = (dau, ds, ten) => bang([dau, 'Lượt', 'Người', 'Chip phát', 'Điểm', 'Lượt quay', 'Cược 7 ngày sau'], ds.map(x => [ten(x), fmt(x.luot), fmt(x.nguoi), fmt(x.chip), fmt(x.point), fmt(x.spin), fmt(x.cuocSau)]), 'Chưa có.');
// Moi lan may chu dua 50 dong, dong cu hon tinh tu dong cuoi dang co
function nhatKy(ds, more) {
  $('nk').innerHTML = `${bang(['Lúc', 'Ai', 'Việc', 'Nội dung'], ds.map(x => [new Date(x.at).toLocaleString('vi-VN'), `${x.vai === 'qt' ? 'Quản trị' : x.vai === 'dl' ? 'Đại lý' : 'Người chơi'} ${esc(x.ai)}`, esc(x.viec) + (x.ma ? ` ${esc(x.ma)}` : ''), `<span style="overflow-wrap:anywhere">${esc(x.nd.slice(0, 300))}</span>`]), 'Chưa có.')}${more ? '<div class="hang"><button id="nkThem">Xem thêm</button></div>' : ''}`;
  if (more) $('nkThem').onclick = async e => {
    const nut = e.currentTarget; nut.disabled = true;
    try { const r = await api('km/nk?truoc=' + ds.at(-1).id); if (nut.isConnected) nhatKy([...ds, ...r.list], r.more); } catch (x) { bao(x.message, true); nut.disabled = false; }
  };
}
async function tai(xong) {
  try {
    const q = new URLSearchParams(Object.entries(loc).filter(([, v]) => v));
    const [d, m, nk] = await Promise.all([api('km?' + q), api(`km/ma?q=${encodeURIComponent(timMa)}&trang=${trang}`), api('km/nk')]);
    const b = d.baoCao, t = d.truoc, c = sua ?? { ten: '', reward: 'chip', amount: 100, luot: 1, moiDaiLy: 20, tong: 500, moiNguoi: 1, tu: '', den: '', chiNhanh: true, bat: true, caps: [1], dl: [] };
    const lai = globalThis.giuChu?.(xong); // giuchu.js; mo rieng tep nay (test) thi khong co
    $('trang').innerHTML = `
      <h2>Bộ mã</h2>${bang(['Tên', 'Thưởng', 'Cấp đại lý', 'Mã đã tạo', 'Lượt đã đổi', 'Hạn', 'Trạng thái', ''], d.bo.map(x => [esc(x.ten), `${fmt(x.amount)} ${DV[x.reward]}`, esc([...x.caps.map(i => d.cap[i]), ...x.dl].join(', ') || 'không đại lý nào'), `${fmt(x.daTao)}/${fmt(x.tong)}`, fmt(x.daDung), esc(x.den || '—'), x.bat ? 'Đang bật' : 'Đã tắt', `<button data-sua="${x.id}">Sửa</button> <button data-tao="${x.id}">Tạo mã</button>`]), 'Chưa có bộ mã.')}
      <form id="bo" class="card" data-giu="bo${sua?.id ?? ''}"><b>${sua ? `Sửa bộ #${sua.id}` : 'Bộ mã mới'}</b>
        <p class="hang">Tên ${o('ten', 'Tên bộ mã', c.ten, 200)} Thưởng <select name="reward" aria-label="Loại thưởng">${Object.entries(DV).map(([k, v]) => `<option value="${k}"${k === c.reward ? ' selected' : ''}>${v}</option>`).join('')}</select> mỗi lượt ${o('amount', 'Thưởng mỗi lượt', c.amount, 90, 'number')}</p>
        <p class="hang">Lượt tối đa mỗi mã ${o('luot', 'Lượt tối đa mỗi mã', c.luot, 80, 'number')} Số mã mỗi đại lý ${o('moiDaiLy', 'Số mã mỗi đại lý', c.moiDaiLy, 80, 'number')} Tổng số mã ${o('tong', 'Tổng số mã', c.tong, 90, 'number')} Số lần mỗi người ${o('moiNguoi', 'Số lần mỗi người', c.moiNguoi, 60, 'number')}</p>
        <p class="hang">Từ ngày ${o('tu', 'Từ ngày', c.tu, 150, 'date')} Đến ngày ${o('den', 'Đến ngày', c.den, 150, 'date')}</p>
        <p class="hang">Cấp đại lý được tạo mã: ${d.cap.map((x, i) => `<label><input type="checkbox" name="cap" value="${i}"${c.caps.includes(i) ? ' checked' : ''}> ${esc(x)}</label>`).join(' ')}</p>
        <p class="hang">Hoặc chỉ định đại lý (tên, cách nhau dấu phẩy) ${o('dl', 'Đại lý được chỉ định', c.dl.join(', '), 260)}</p>
        <p class="hang"><label><input type="checkbox" name="chiNhanh"${c.chiNhanh ? ' checked' : ''}> Mã của đại lý chỉ người trong nhánh đổi được</label><label><input type="checkbox" name="bat"${c.bat ? ' checked' : ''}> Bật</label></p>
        <div class="hang"><button class="main">Lưu bộ mã</button>${sua ? '<button type="button" id="boMoi">Bộ mới</button>' : ''}</div></form>
      <h2>Đại lý</h2>${bang(['Tên', 'Cấp', 'Số người trong nhánh', 'Mã đã tạo', 'Quyền mã', ''], d.daiLy.map(x => [esc(x.ten), esc(x.cap) + (x.chon ? ' · được chỉ định' : ''), fmt(x.nhanh), fmt(x.ma), x.khoa ? '<span class="loi">đang khóa</span>' : 'mở', `<button data-dl="${x.id}" data-k="${x.khoa ? '' : 1}">${x.khoa ? 'Mở quyền' : 'Khóa quyền'}</button>`]), 'Chưa có đại lý (đạt cấp từ bậc 2 trở lên, hoặc chỉ định bên dưới).')}
      <form id="chiDinh" class="hang" data-giu="chiDinh">Chỉ định đại lý (tên) ${o('ten', 'Tên đại lý cần chỉ định', '', 180)}<button>Chỉ định</button></form>
      <h2>Mã đã tạo</h2><form id="tim" class="hang">Mã hoặc tên người ${o('q', 'Mã hoặc tên người', timMa, 200)}<button>Tìm</button></form>
      ${bang(['Mã', 'Bộ', 'Đại lý', 'Riêng cho', 'Đã đổi', 'Hạn', ''], m.list.map(x => [`<b>${x.ma}</b>`, esc(x.ten), esc(x.chu ?? '(quản trị)'), esc(x.nhan ?? '—'), `${fmt(x.daDung)}/${fmt(x.luot)}`, esc(x.han || '—'), `<button data-ma="${x.ma}" data-k="${x.khoa === 2 ? '' : 1}">${x.khoa === 2 ? 'Mở' : 'Khóa'}</button>${x.khoa === 1 ? ' (đại lý khóa)' : ''}`]), 'Chưa có mã.')}
      <div class="hang">${trang ? '<button id="lui">‹ Mới hơn</button>' : ''}${m.more ? '<button id="toi">Cũ hơn ›</button>' : ''}</div>
      <h2>Báo cáo khuyến mãi</h2><form id="loc" class="hang">Từ ${o('tu', 'Báo cáo từ ngày', b.tu, 150, 'date')} Đến ${o('den', 'Báo cáo đến ngày', b.den, 150, 'date')}<button>Xem</button></form>
      <div class="card so"><div><span>Mã đã tạo</span><b>${fmt(b.maTao)}</b></div><div><span>Lượt đổi</span><b>${fmt(b.luot)}</b></div><div><span>Người đổi</span><b>${fmt(b.nguoi)}</b></div><div><span>Chip phát ra</span><b>${fmt(b.chip)}</b></div><div><span>Điểm</span><b>${fmt(b.point)}</b></div><div><span>Lượt quay</span><b>${fmt(b.spin)}</b></div></div>
      <div class="card">${danhGia(b, t).map(x => `<p>${x}</p>`).join('')}</div>
      <h2>Theo bộ mã</h2>${nhomBang('Bộ', b.theoBo, x => esc(x.ten))}
      <h2>Theo đại lý</h2>${nhomBang('Đại lý', b.theoDaiLy, x => esc(x.ten))}
      <h2>Theo ngày</h2>${nhomBang('Ngày', b.theoNgay, x => x.ngay)}
      <h2>Mã sự kiện chung (mục Sự kiện ở trang quản trị)</h2>${bang(['Sự kiện', 'Mã', 'Lượt đổi', 'Tổng thưởng'], b.suKien.map(x => [esc(x.ten), esc(x.ma), fmt(x.luot), fmt(x.so)]), 'Chưa có.')}
      <h2>Nhật ký mã</h2><div id="nk"></div>`;
    lai?.(); nhatKy(nk.list, nk.more);
    const moi = (id, f) => { for (const x of document.querySelectorAll(`[data-${id}]`)) x.onclick = () => f(x.dataset); };
    moi('sua', x => { sua = d.bo.find(y => y.id === +x.sua); tai(); });
    moi('tao', x => {
      const bo = d.bo.find(y => y.id === +x.tao), so = prompt(`Tạo bao nhiêu mã cho bộ "${bo.ten}"?`, '10'); if (!so) return;
      const chu = prompt('Giao cho đại lý nào (tên)? Để trống là mã của quản trị.', ''); if (chu === null) return;
      const nhan = prompt('Dành riêng cho người chơi nào (tên)? Để trống là ai cũng đổi được.', ''); if (nhan === null) return;
      lam('km/tao', { bo: bo.id, so: +so, luot: bo.luot, chu: chu.trim(), nhan: nhan.trim() }, r => `Đã tạo ${r.ds.length} mã: ${r.ds.slice(0, 10).join(' ')}${r.ds.length > 10 ? ' …' : ''}`);
    });
    moi('dl', x => { const reason = prompt('Lý do (3 đến 200 ký tự):', ''); if (reason) lam('km/daily', { id: +x.dl, khoa: !!x.k, reason }, () => 'Đã lưu.'); });
    moi('ma', x => lam('km/khoa', { ma: x.ma, khoa: !!x.k }, () => 'Đã lưu.'));
    $('bo').onsubmit = e => {
      e.preventDefault(); const f = e.target.elements, v = n => f[n].value;
      lam('km/bo', { bo: { id: sua?.id, cu: sua?.cu, ten: v('ten'), reward: v('reward'), amount: +v('amount'), luot: +v('luot'), moiDaiLy: +v('moiDaiLy'), tong: +v('tong'), moiNguoi: +v('moiNguoi'), tu: v('tu'), den: v('den'), chiNhanh: f.chiNhanh.checked, bat: f.bat.checked, caps: [...e.target.querySelectorAll('[name=cap]:checked')].map(x => +x.value), dl: v('dl').split(',').map(x => x.trim()).filter(Boolean) } }, () => { sua = null; return 'Đã lưu bộ mã.'; }, e.target);
    };
    if ($('boMoi')) $('boMoi').onclick = () => { sua = null; tai($('bo')); };
    $('chiDinh').onsubmit = e => { e.preventDefault(); const ten = e.target.elements.ten.value.trim(), reason = ten && prompt('Lý do (3 đến 200 ký tự):', ''); if (reason) lam('km/daily', { ten, chon: true, reason }, () => 'Đã chỉ định đại lý.', e.target); };
    $('tim').onsubmit = e => { e.preventDefault(); timMa = e.target.elements.q.value.trim(); trang = 0; tai(); };
    $('loc').onsubmit = e => { e.preventDefault(); loc.tu = e.target.elements.tu.value; loc.den = e.target.elements.den.value; bao(''); tai(); };
    if ($('lui')) $('lui').onclick = () => { trang--; tai(); };
    if ($('toi')) $('toi').onclick = () => { trang++; tai(); };
  } catch (e) {
    if (e.status === 401) $('trang').innerHTML = '<p class="card">Hãy đăng nhập ở trang quản trị rồi mở lại trang này.</p>';
    else { if ($('trang').textContent === 'Đang tải…') $('trang').textContent = ''; bao(e.message, true); }
  }
}
tai();
