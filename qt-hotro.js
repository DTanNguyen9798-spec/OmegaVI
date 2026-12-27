// Quan tri ho tro. Moi quyen o may chu (hotro.js)
let gocMau, loc = { tt: 'mo' }, mo = 0, tab = 'hop', quyen; // quyen: cac duong vai nay goi duoc, Chu thi khong co (goi duoc het)
const lamDuoc = d => !quyen || quyen.includes(d); // chi de an nut, quyen that kiem o may chu (phongthu.js)
const api2 = (p, b) => api('admin/ht' + p, b);
// Khoa nut trong luc gui: bam hai lan khong gui khach hai tin giong nhau. Loi thi giu nguyen chu dang go
async function lam(fn, xong, f) { // f: form vua gui, khong do lai chu cu
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { await fn(); await tai(f); bao(xong); } catch (e) { bao(e.message, true); }
  nut.forEach(b => { b.disabled = false; });
}
const NHAN = { tt: 'Trạng thái', muc: 'Mức', loai: 'Loại yêu cầu', nguoi: 'Người nhận', id: 'Mẫu cần sửa' };
const chon = (ten, o, v, trong) => `<select name="${ten}"${NHAN[ten] ? ` aria-label="${NHAN[ten]}"` : ''}>${trong === undefined ? '' : `<option value="">${trong}</option>`}${o.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const so = v => v === null ? 'chưa đủ số liệu' : v.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const pt = v => v === null ? 'chưa đủ số liệu' : so(v) + '%';
async function hop(xong) {
  const d = await api2('?' + new URLSearchParams(loc)), mau = (await api2('/mau')).ds;
  const loai = Object.entries(d.loai).map(([k, v]) => [k, v[0]]), muc = Object.entries(d.muc), tt = Object.entries(d.tt), nguoi = (d.admin.length ? d.admin : [d.toi]).map(a => [a, a]), suaMau = d.suaMau, suaPhieu = lamDuoc('POST ht/sua'), traLoi = lamDuoc('POST ht/traloi'); // Ho tro khong sua mau, khong nap phieu mau
  let ct = '', thay;
  if (mo) {
    const x = await api2('/phieu?id=' + mo), p = x.phieu; thay = p.thay;
    ct = `<div class="card"><p><b>#${p.id} ${esc(p.tieude)}</b>${p.tre ? ' <span class="loi">QUÁ HẠN</span>' : ''}</p>
      <p class="mo">${x.khach ? `${esc(x.khach.name)} (#${x.khach.id})${x.khach.locked ? ', đang bị khóa' : ''}` : p.mau ? 'Khách mẫu' : 'Tài khoản đã xóa'} · tạo ${gio(p.luc)} · hạn trả lời ${gio(p.han1)}${p.tra1 ? ' (đã trả ' + gio(p.tra1) + ')' : ''} · hạn xử lý ${gio(p.hanx)}${p.sao ? ` · khách chấm ${p.sao} sao` : ''}</p>
      ${p.van ? `<p>Mã ván: <b>${esc(p.van)}</b></p>` : ''}
      ${suaPhieu ? `<form id="sua" class="hang">${chon('tt', tt, p.tt)}${chon('muc', muc, p.muc)}${chon('loai', loai, p.loai)}${chon('nguoi', !p.nguoi || nguoi.some(([a]) => a === p.nguoi) ? nguoi : [...nguoi, [p.nguoi, p.nguoi]], p.nguoi, '(chưa giao)')}<button>Lưu</button><button type="button" id="nhan">Tôi nhận</button></form>` : ''}
      ${x.tin.map(m => `<div class="tin ${m.vai === 'khach' ? '' : m.vai}"><p class="mo">${m.vai === 'noibo' ? 'Ghi chú nội bộ · ' : ''}${esc(m.ai)} · ${gio(m.at)}</p>${esc(m.nd)}</div>`).join('')}
      ${traLoi ? `<form id="tl" data-giu="tl${p.id}"><label>Mẫu trả lời ${chon('mau', mau.map(m => [String(m.id), m.ten]), '', '(chọn mẫu)')}</label><textarea name="noidung" aria-label="Nội dung trả lời" required minlength="2" maxlength="2000"></textarea>
        <div class="hang"><label>Sau khi trả lời ${chon('sau', tt.filter(([k]) => k !== 'moi'), 'cho')}</label><button class="main" name="gui" value="khach">Gửi cho khách</button><button name="gui" value="noibo">Lưu ghi chú nội bộ</button></div></form>` : ''}
      <details><summary>Nhật ký phiếu</summary>${bang(['Lúc', 'Ai', 'Việc'], x.log.map(l => [gio(l.at), esc(l.ai), esc(l.viec)]), '')}</details></div>`;
  }
  const lai = giuChu(xong);
  $('noi').innerHTML = `<div class="card so"><div><span>Đang mở</span><b>${fmt(d.dem.mo)}</b></div><div><span>Quá hạn</span><b>${fmt(d.dem.tre)}</b></div><div><span>Chưa ai nhận</span><b>${fmt(d.dem.chuaNhan)}</b></div></div>
    <form id="loc" class="hang">${chon('tt', [['mo', 'Đang mở'], ...tt], loc.tt, 'Mọi trạng thái')}${chon('muc', muc, loc.muc, 'Mọi mức')}${chon('loai', loai, loc.loai, 'Mọi loại')}${chon('nguoi', nguoi, loc.nguoi, 'Mọi người nhận')}<label><input type="checkbox" name="tre" value="1" ${loc.tre ? 'checked' : ''}> Quá hạn</label><input name="q" aria-label="Tìm yêu cầu" placeholder="Tìm tên, tiêu đề, số, mã ván" value="${esc(loc.q ?? '')}"><button>Lọc</button>${suaMau ? '<button type="button" id="mauPhieu">Nạp 20 phiếu mẫu</button>' : ''}</form>
    ${ct}
    ${bang(['Số', 'Khách', 'Loại', 'Tiêu đề', 'Mức', 'Trạng thái', 'Người nhận', 'Hạn xử lý', ''], d.ds.map(p => [`#${p.id}`, `${esc(p.ten)}${p.vip ? ` <span class="huy">VIP ${esc(p.vip)}</span>` : ''}`, `<div class="dai">${esc(d.loai[p.loai][0])}</div>`, `<div class="dai">${esc(p.tieude)}${p.van ? `<br><span class="mo">Ván ${esc(p.van)}</span>` : ''}</div>`, esc(d.muc[p.muc]), esc(d.tt[p.tt]), esc(p.nguoi || '-'), `${gio(p.hanx)}${p.tre ? ' <span class="loi">trễ</span>' : ''}`, `<button data-mo="${p.id}">Mở</button>`]), 'Không có yêu cầu nào.')}${d.tong > d.ds.length ? `<p class="mo">Đang hiện ${d.ds.length}/${d.tong}, hãy lọc thêm.</p>` : ''}
    ${!suaMau ? '' : `<h2>Mẫu trả lời</h2><form id="mauMoi" class="card" data-giu="mau">${chon('id', mau.map(m => [String(m.id), m.ten]), '', '(mẫu mới)')}<input name="ten" aria-label="Tên mẫu" placeholder="Tên mẫu" required maxlength="60"><textarea name="noidung" aria-label="Nội dung mẫu" required maxlength="2000"></textarea><div class="hang"><button class="main">Lưu mẫu</button><button type="button" id="xoaMau">Xóa mẫu đang chọn</button></div></form>`}`;
  lai();
  $('loc').onsubmit = e => { e.preventDefault(); loc = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v)); tai(); };
  if (suaMau) $('mauPhieu').onclick = () => lam(() => api2('/phieumau', {}), 'Đã nạp 20 phiếu mẫu.');
  document.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { mo = +b.dataset.mo; tai(); });
  if (mo && suaPhieu) {
    $('sua').onsubmit = e => { e.preventDefault(); const f = e.target.elements; lam(() => api2('/sua', { id: mo, thay, tt: f.tt.value, muc: f.muc.value, loai: f.loai.value, nguoi: f.nguoi.value }), 'Đã lưu.'); };
    $('nhan').onclick = () => lam(() => api2('/sua', { id: mo, thay, nguoi: d.toi }), 'Đã nhận phiếu.');
  }
  if (mo && traLoi) {
    const tl = $('tl');
    tl.elements.mau.onchange = e => { const m = mau.find(x => String(x.id) === e.target.value); if (m) tl.elements.noidung.value = m.nd; };
    tl.onsubmit = e => { e.preventDefault(); const noibo = e.submitter?.value === 'noibo'; lam(() => api2('/traloi', { id: mo, noidung: tl.elements.noidung.value, noibo, ...(noibo ? {} : { thay, tt: tl.elements.sau.value }) }), noibo ? 'Đã ghi chú.' : 'Đã gửi.', tl); };
  }
  const mm = $('mauMoi'); if (!mm) return;
  mm.elements.id.onchange = e => { const m = mau.find(x => String(x.id) === e.target.value); gocMau = m; mm.elements.ten.value = m?.ten ?? ''; mm.elements.noidung.value = m?.nd ?? ''; };
  const cuMau = () => { const m = mm.elements.id.value && gocMau; return m ? { id: m.id, cu: `${m.ten}\n${m.nd}` } : {}; }; // cu: noi dung luc chon mau, khong lay ban vua tai lai: chu dang go duoc giu qua lan tai
  mm.onsubmit = e => { e.preventDefault(); const f = mm.elements; lam(() => api2('/mau', { ...cuMau(), ten: f.ten.value, noidung: f.noidung.value }), 'Đã lưu mẫu.', mm); };
  $('xoaMau').onclick = () => { if (mm.elements.id.value && confirm('Xóa mẫu này?')) lam(() => api2('/mau', { ...cuMau(), xoa: true }), 'Đã xóa mẫu.', mm); };
}
let khoang = {};
async function baoCao() {
  const d = await api2('/baocao?' + new URLSearchParams(khoang));
  const theo = (ten, ds) => `<h2>${ten}</h2>${bang(['Nhóm', 'Số phiếu', 'Đang mở', 'Quá hạn'], ds.map(x => [esc(x.ten), fmt(x.so), fmt(x.mo), fmt(x.tre)]), 'Chưa có.')}`;
  giuChu();
  $('noi').innerHTML = `<form id="ky" class="hang"><label>Từ <input type="date" name="tu" value="${esc(khoang.tu ?? '')}"></label><label>Đến <input type="date" name="den" value="${esc(khoang.den ?? '')}"></label><button>Xem</button><span class="mo">Bỏ trống là 30 ngày qua.</span></form>
    ${d.mau ? `<p class="canh">Có ${d.mau} phiếu mẫu trong số liệu.</p>` : ''}
    <div class="card so">${[['Số phiếu', fmt(d.so)], ['Đã xong', fmt(d.xong)], ['Quá hạn', fmt(d.tre)], ['Trả lời đầu đúng hạn (muốn từ 95%)', pt(d.traDungHan)], ['Phiếu tiền xong trong 1 ngày (muốn từ 90%)', pt(d.tienTrong1Ngay)], ['Phải mở lại (muốn dưới 10%)', pt(d.moLai)], ['Giờ tới trả lời đầu', so(d.gioTraDau)], ['Giờ tới khi xong', so(d.gioXong)], [`Hài lòng trên 5 (${d.soDanhGia} đánh giá)`, so(d.sao)]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    ${theo('Theo loại', d.theoLoai)}${theo('Theo mức', d.theoMuc)}${theo('Theo người nhận', d.theoNguoi)}<h2>Theo ngày</h2>${bang(['Ngày', 'Số phiếu'], d.theoNgay.map(x => [esc(x.ngay), fmt(x.so)]), 'Chưa có.')}`;
  $('ky').onsubmit = async e => { // khoang ngay nguoc: bao loi, giu nguyen trang va khoang truoc
    e.preventDefault(); const cu = khoang; bao(''); khoang = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v));
    try { await baoCao(); } catch (x) { if (x.status !== 400) return loiTrang(x, true); khoang = cu; bao(x.message, true); }
  };
}
async function tai(xong) {
  try {
    if (!$('noi')) {
      $('trang').innerHTML = '<div class="hang"><button data-tab="hop">Hộp xử lý</button><button data-tab="bc">Báo cáo</button></div><div id="noi"></div>';
      document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; bao(''); tai(); });
    }
    quyen = (await api('admin/me')).quyen;
    await (tab === 'bc' ? baoCao() : hop(xong));
  } catch (e) { loiTrang(e, true); }
}
tai();
