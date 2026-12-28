// Trang cua dai ly: ma khuyen mai va bao cao nhanh cua chinh minh. Moi quyen va con so o may chu (khuyenmai.js)
// Chua tu khai du 18 tuoi o sanh (app.js, omegavi_tuoi) thi ve sanh tra loi
try { if (localStorage.getItem('omegavi_tuoi') !== 'du') throw 0; } catch { document.documentElement.hidden = true; location.replace('index.html'); throw new Error('Chưa tự khai đủ 18 tuổi, về sảnh'); }
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const goc = s => `<span data-goc>${esc(s)}</span>`;
const DV = { chip: 'chip', point: 'điểm', spin: 'lượt quay' };
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
const loc = { tu: '', den: '', id: '' };
async function api(path, body) {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}).catch(() => { throw new Error('Mất kết nối máy chủ.'); });
  const d = await r.json().catch(() => { throw new Error('Máy chủ đang bận'); }); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
// Khoa nut trong luc gui: bam hai lan khong tao ma hai lan
const lam = async (path, body, t) => {
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { const r = await api(path, body); bao(t(r)); await tai(); } catch (e) { bao(e.message, true); }
  nut.forEach(b => { b.disabled = false; });
};
const nguoiBang = ds => bang(['Tên', 'Tầng', 'Chip đã dùng trong kỳ', 'Chip đã dùng từ trước tới nay', 'Cả nhánh trong kỳ'], ds.map(x => [goc(x.ten) + (x.nhanh.nguoi > 1 ? `<br><button data-xem="${x.id}">Xem nhánh</button>` : ''), `F${x.tang}`, fmt(x.rieng.dat), fmt(x.tatCa), fmt(x.nhanh.dat)]), 'Chưa có ai.');
function baoCao(d) {
  const b = d.baoCao, t = b.tong;
  return `<h2>Doanh thu nhánh</h2>
    <form id="loc" class="hang"><label>Từ <input type="date" name="tu" value="${b.tu}"></label><label>Đến <input type="date" name="den" value="${b.den}"></label><button>Xem</button></form>
    ${d.xem ? `<p class="canh"><span>Đang xem nhánh của</span> ${goc(d.xem.ten)} <button id="veToi">Về nhánh của tôi</button></p>` : ''}
    <div class="card so"><div><span>Người trong nhánh</span><b>${fmt(t.nguoi)}</b></div><div><span>Chip đã dùng</span><b>${fmt(t.dat)}</b></div><div><span>Chip thu về</span><b>${fmt(t.thu)}</b></div><div><span>Số ván</span><b>${fmt(t.van)}</b></div><div><span>Hoa hồng trong kỳ</span><b>${fmt(b.hoaHong)}</b></div><div><span>Chip phát qua mã</span><b>${fmt(b.maPhat)}</b></div></div>
    <p class="mo">Chip đã dùng là tổng chip đặt cược. Chip thu về là chip đã dùng trừ chip trả thưởng, có thể âm.</p>
    <p class="mo">Ván chơi một mình do trình duyệt báo lên, chỉ để tham khảo.</p>
    ${bang(['Tầng', 'Số người', 'Chip đã dùng', 'Chip thu về'], b.tang.map(x => [`F${x.tang}`, fmt(x.nguoi), fmt(x.dat), fmt(x.thu)]), 'Chưa có ai.')}
    <h2>Người được giới thiệu trực tiếp</h2>${nguoiBang(b.f1)}
    <h2>Đại lý cấp con</h2>${nguoiBang(b.capCon)}
    <h2>Theo thời gian</h2>${bang(['Thời gian', 'Chip đã dùng', 'Chip thu về'], b.theoKy.map(x => [x.ky, fmt(x.dat), fmt(x.thu)]), 'Chưa có ván nào trong khoảng này.')}`;
}
async function tai() {
  try {
    const d = await api('dl?' + new URLSearchParams(Object.entries(loc).filter(([, v]) => v)));
    const toi = `<h2>Mã dành cho bạn</h2>${d.anMa ? '<p class="mo">Danh sách mã đang tạm ẩn trong thời gian bạn tự khóa đặt cược và sẽ hiện lại khi hết khóa. Mã không bị hủy, hạn dùng giữ nguyên.</p>' : bang(['Mã', 'Bộ', 'Thưởng', 'Hạn'], d.cuaToi.map(m => [`<b data-goc>${m.ma}</b>`, `<div class="dai">${goc(m.ten)}</div>`, `${fmt(m.amount)} ${DV[m.reward]}`, m.han || '—']), 'Chưa có mã nào.') + '<p class="mo">Đổi mã ở sảnh, mục Sự kiện, ô nhập mã.</p>'}`;
    if (!d.daiLy) { $('trang').innerHTML = `<p class="card">Tài khoản này chưa phải đại lý. Lên cấp giới thiệu hoặc được quản trị chỉ định thì mục đại lý sẽ mở.</p>${toi}`; return; }
    $('trang').innerHTML = `<div class="card so"><div><span>Cấp của bạn</span><b>${esc(d.cap)}</b></div></div>${d.khoa ? '<p class="loi">Quản trị đang khóa quyền tạo mã của bạn.</p>' : ''}${toi}
      <h2>Bộ mã được dùng</h2>${d.bo.length ? '' : '<p class="mo">Chưa có bộ nào dành cho bạn.</p>'}
      ${d.bo.map(b => `<form class="card tao" data-bo="${b.id}"><b data-goc>${esc(b.ten)}</b><p>Mỗi lượt đổi được ${fmt(b.amount)} ${DV[b.reward]}</p><p class="mo">Bạn đã tạo ${fmt(b.daTao)} trên ${fmt(b.hanMuc)} mã. Còn tạo được ${fmt(b.con)} mã.</p>${b.chiNhanh ? '<p class="mo">Chỉ người trong nhánh của bạn đổi được.</p>' : ''}
        <div class="hang"><label>Số mã <input name="so" type="number" min="1" max="${b.con}" value="1" style="width:80px"></label><label>Lượt mỗi mã <input name="luot" type="number" min="1" max="${b.luot}" value="1" style="width:80px"></label><label>Hạn <input name="han" type="date" min="${new Date().toLocaleDateString('sv')}" max="${b.den}"></label><label>Riêng cho (tên) <input name="nhan" maxlength="20" style="width:130px"></label><button class="main" ${b.con ? '' : 'disabled'}>Tạo mã</button></div></form>`).join('')}
      <h2>Mã bạn đã tạo</h2>${bang(['Mã', 'Bộ', 'Đã đổi', 'Riêng cho', 'Hạn'], d.ma.map(m => [`<b data-goc>${m.ma}</b><br>${m.khoa === 2 ? 'Quản trị đã khóa' : `<button data-khoa="${m.ma}" data-v="${m.khoa ? '' : 1}">${m.khoa ? 'Mở khóa mã' : 'Khóa mã'}</button>`}`, `<div class="dai">${goc(m.ten)}</div>`, `${fmt(m.daDung)}/${fmt(m.luot)}`, m.nhan ? goc(m.nhan) : '—', m.han || '—']), 'Chưa tạo mã nào.')}
      ${baoCao(d)}`;
    for (const f of document.querySelectorAll('.tao')) f.onsubmit = e => {
      e.preventDefault(); const v = n => f.elements[n].value;
      lam('dl/tao', { bo: +f.dataset.bo, so: +v('so'), luot: +v('luot'), han: v('han'), nhan: v('nhan').trim() }, r => `Đã tạo ${r.ds.length} mã.`);
    };
    for (const b of document.querySelectorAll('[data-khoa]')) b.onclick = () => lam('dl/khoa', { ma: b.dataset.khoa, khoa: !!b.dataset.v }, () => 'Đã lưu.');
    for (const b of document.querySelectorAll('[data-xem]')) b.onclick = () => { loc.id = b.dataset.xem; tai(); };
    if ($('veToi')) $('veToi').onclick = () => { loc.id = ''; tai(); };
    $('loc').onsubmit = e => { e.preventDefault(); loc.tu = e.target.elements.tu.value; loc.den = e.target.elements.den.value; bao(''); tai(); };
  } catch (e) {
    if (e.status === 401) $('trang').innerHTML = '<p class="card">Hãy đăng nhập ở sảnh, mục Tính năng, rồi mở lại trang này.</p>';
    else { if ($('trang').textContent === 'Đang tải…') $('trang').textContent = ''; bao(e.message, true); } // khong de chu Dang tai dung mai duoi cau bao loi
  }
}
tai();
