// Trang Bao ve: xac thuc hai lop, mat khau, vai tro quan tri, canh bao, nhat ky. Nap sau admin.js. May chu: phongthu.js
const TRANG_VAI = { // muc nao vai tro nao mo duoc; chi de an nut, quyen that kiem o may chu
  hotro: ['overview', 'players', 'nghi', 'baove'], ketoan: ['overview', 'players', 'nghi', 'baove', 'mon', 'qc', 'baocao', 'audit', 'tile', 'ca', 'sanh', 'phao', 'hu', 'may', 'phat'],
};
const CHI_CHU = ['ban', 'maycap', 'loi'], LIEN_KET_VAI = { 'qt-hotro.html': ['quanly', 'hotro'], 'qt-cuahang.html': ['quanly', 'ketoan', 'hotro'] };
// Nut, bieu mau ghi va duong may chu no goi: vai khong co duong do thi an bang CSS (dung ca voi phan ve sau)
const NUT_GHI = [
  ['[data-new], [data-edit], [data-toggle], [data-qt="sksua"], [data-qt="skban"]', 'POST promo'], ['[data-qt="sklen"], [data-qt="skxuong"]', 'POST promo/order'], ['[data-del]', 'POST promo/delete'],
  ['[data-feat]', 'POST feature'], ['[data-game]', 'POST game'],
  ['#qchinh', 'POST qt/chinh'], ['details:has(> #qchuyen)', 'POST qt/chuyen'], ['details:has(> #qlech)', 'POST qt/lech'], ['details:has(> #qkhoa)', 'POST player/lock'],
  ['[data-moitro], [data-qt^="tl"], #tlLuu', 'POST qt/tile'], ['[data-qt="camd"], [data-qt="cave"], [data-qt="humd"], #tmLuu', 'POST qt/them'], ['[data-qt^="sanh"]', 'POST qt/sanh'], ['[data-qt^="phao"]', 'POST qt/phao'],
  ['#mTao', 'POST qt/may/tao'], ['#mCai .acts', 'POST qt/may/cai'], ['#mCap', 'POST qt/may/cap'], ['[data-qt="mbat"]', 'POST qt/may/bat'],
  ['[data-qt="mon"], [data-qt="monbat"]', 'POST qt/mon'], ['[data-qt="qc"], [data-qt="qcbat"]', 'POST qt/qc'], ['[data-phi]', 'POST qt/phi'], ['[data-bc="xoaphi"]', 'POST qt/phi/xoa'],
  ['[data-bkt="the"][data-v="ky"]', 'GET qt/bc/kytinh'], ['[data-ph="sua"]', 'POST phat'], ['[data-ph="huy"]', 'POST phat/huy'],
];
// O nhap cua trang chi xem: van doc duoc so dang chay nhung khong go vao
const O_NHAP = [['[data-muc]', 'POST qt/tile'], ['input[data-ca], tr[data-hu] input', 'POST qt/them'], ['[data-sanh]', 'POST qt/sanh'], ['[data-phao]', 'POST qt/phao'], ['#mCai label', 'POST qt/may/cai']];
const cssQuyen = document.head.appendChild(document.createElement('style'));
window.vaoQuanTri = r => {
  const chu = r.vai === 'chu';
  const thieu = d => !chu && !r.quyen?.includes(d);
  cssQuyen.textContent = NUT_GHI.filter(([, d]) => thieu(d)).map(([s]) => `:is(${s}) { display: none !important; }`).join('')
    + O_NHAP.filter(([, d]) => thieu(d)).map(([s]) => `:is(${s}) { pointer-events: none; opacity: .65; }`).join('');
  document.querySelectorAll('#side [data-page]').forEach(b => { const p = b.dataset.page; b.hidden = !chu && (CHI_CHU.includes(p) || !!TRANG_VAI[r.vai] && !TRANG_VAI[r.vai].includes(p)); });
  // Lien ket qt-*.html chi ban DEV co. Trang khong khai o day thi chi Chu mo duoc, giong QUYEN o phongthu.js
  document.querySelectorAll('#side a[href^="qt-"]').forEach(a => { const ai = LIEN_KET_VAI[a.getAttribute('href')] ?? a.dataset.vai?.split(' '); a.hidden = !chu && !ai?.includes(r.vai); });
  if (r.cai2) page = 'baove';
};
// Loi JavaScript o may nguoi choi (g/loi.js gui, nhatloi.js giu). Goi tinh khong co may chu thi khong co muc nay
if (!document.querySelector('script[src="dev/quantri-tinh.js"]')) document.querySelector('#side [data-page="audit"]')?.insertAdjacentHTML('afterend', '<button data-page="loi">Lỗi trang</button>');
pages.loi = async () => {
  const r = await api('loi');
  return `<div class="head"><h2>Lỗi trang</h2></div><p class="hint">Lỗi JavaScript trên máy người chơi, lỗi giống nhau gộp một dòng. Không ghi tên, ví hay địa chỉ mạng. Tự xóa sau 30 ngày không gặp lại, giữ tối đa ${num(r.toiDa)} dòng.</p>
    ${table(['Lần cuối', 'Lỗi', 'Ở đâu', 'Số lần'], r.list.map(x => `<tr><td class="nw">${when(x.cuoi)}<small>từ ${when(x.luc)}</small></td><td class="long"><b style="overflow-wrap:anywhere">${esc(x.nd)}</b>${x.vet ? `<details><summary>Vị trí trong mã</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.vet)}</pre></details>` : ''}</td><td>${esc(x.tro ? gameName(x.tro) : 'Sảnh')}<small>${esc(x.may)}${x.ban && x.ban !== r.ban ? ' · bản cũ' : ''}</small></td><td>${num(x.n)}</td></tr>`), 'Chưa có lỗi nào.')}`;
};
let ptTao = null, ptDu = null;
pages.baove = async () => {
  const r = await api('pt'), t = r.toi, mk = (n, nhan, ac) => `<label>${nhan}<input name="${n}" type="password" required maxlength="128" autocomplete="${ac}"></label>`, so = '<label>Mã 6 số<input name="ma" required inputmode="numeric" autocomplete="one-time-code" maxlength="12"></label>', cuoi = nut => `<p class="err" role="alert"></p><div class="acts"><button class="main">${nut}</button></div>`;
  return `<div class="head"><h2>Bảo vệ</h2></div>
    ${ptDu ? `<div class="card"><h3>Mã dự phòng của bạn</h3><p>Chép ra giấy ngay, trang chỉ hiện một lần. Mất điện thoại thì dùng một mã thay cho mã 6 số, mỗi mã một lần.</p><pre>${ptDu.map(esc).join('\n')}</pre></div>` : ''}
    <div class="card"><h3>Xác thực hai lớp: ${t.hai ? '<span class="st live">Đang bật</span>' : '<span class="st">Chưa bật</span>'}</h3>
      ${t.hai ? `<p>Mỗi lần đăng nhập cần thêm mã 6 số trên điện thoại.</p>${r.ep ? '' : `<details><summary>Tắt</summary><form data-pt="2lop/tat">${mk('pass', 'Mật khẩu', 'current-password')}${so}${cuoi('Tắt xác thực hai lớp')}</form></details>`}`
      : ptTao ? `<p>1. Mở ứng dụng xác thực trên điện thoại (Google Authenticator, Aegis...), chọn nhập khóa bằng tay, loại theo thời gian.</p><p>Khóa: <b style="overflow-wrap:anywhere">${esc(ptTao.ma.match(/.{1,4}/g).join(' '))}</b></p><p>2. Gõ mã 6 số ứng dụng đang hiện.</p><form data-pt="2lop/bat">${so}${mk('pass', 'Mật khẩu của bạn', 'current-password')}${cuoi('Bật')}</form>`
      : `<p>${r.ep ? '<b>Bắt buộc ở bản này.</b> ' : ''}Lộ mật khẩu thì người khác vẫn không vào được nếu thiếu điện thoại của bạn.</p><div class="acts"><button class="main" data-pt-tao>Cài đặt</button></div>`}</div>
    ${r.canhBao ? `<h3>Cảnh báo</h3>${table(['Lúc', 'Việc', 'Lần', ''], r.canhBao.map(x => `<tr><td class="nw">${when(x.luc)}</td><td class="long">${x.nang ? '<b class="del">Nặng.</b> ' : ''}${esc(x.nd)}</td><td>${num(x.n)}</td><td>${x.xem ? `<small>${esc(x.xem)} đã xem</small>` : `<button data-pt-xem="${x.id}">Đã xem</button>`}</td></tr>`), 'Chưa có cảnh báo nào.')}` : ''}
    ${r.cho ? `<h3>Lệnh chờ người thứ hai duyệt</h3><p class="hint">Cộng từ ${num(r.nguong)} chip hay điểm trong 24 giờ (một lệnh hoặc nhiều lệnh cộng dồn, tính theo người làm và theo người nhận) phải có người khác duyệt. Lệnh chờ quá 24 giờ thì hết hạn.</p>${r.motMinh ? '<p class="hint"><b class="del">Chưa có người thứ hai.</b> Bạn là người duy nhất duyệt được, nên lệnh lớn của bạn sẽ không ai duyệt. Tạo tài khoản vai trò Chủ hoặc Quản lý cho một người khác ở mục Thêm quản trị bên dưới. Đừng tự giữ cả hai tài khoản: làm vậy thì bước duyệt mất tác dụng.</p>' : ''}${table(['Lúc', 'Người xin', 'Lệnh', ''], r.cho.map(x => `<tr><td class="nw">${when(x.luc)}</td><td>${esc(x.ai)}</td><td class="long">#${x.id} ${esc(x.mota)}</td><td>${x.cuaToi ? '' : `<button data-pt-duyet="${x.id}">Duyệt</button> `}<button data-pt-huy="${x.id}">${x.cuaToi ? 'Rút lại' : 'Từ chối'}</button></td></tr>`), 'Không có lệnh nào.')}` : ''}
    ${r.nguoi ? `<h3>Quản trị</h3>${table(['Tên', 'Vai trò', 'Hai lớp', 'Đang đăng nhập', ''], r.nguoi.map(a => `<tr><td><b>${esc(a.ten)}</b></td><td><select data-pt-vai="${esc(a.ten)}" aria-label="Vai trò của ${esc(a.ten)}">${Object.entries(r.vai).map(([k, v]) => `<option value="${k}" ${k === a.vai ? 'selected' : ''}>${v}</option>`).join('')}</select></td><td>${a.hai ? 'Có' : '<b class="del">Chưa</b>'}</td><td>${num(a.phien)} máy</td><td><button data-pt-duoi="${esc(a.ten)}">Đăng xuất mọi máy</button></td></tr>`), '')}
      <p class="hint">Chủ làm được mọi việc. Quản lý: người chơi, sự kiện, trò chơi, quảng cáo; cộng trừ tối đa ${num(r.hanMuc)} mỗi ngày. Kế toán: chỉ xem số liệu và ghi chi phí. Hỗ trợ: xem và khóa người chơi. </p>
      <details><summary>Thêm quản trị</summary><form data-pt="pt/tao"><label>Tên đăng nhập<input name="ten" required minlength="3" maxlength="20" autocomplete="off" autocapitalize="none"></label><label>Mật khẩu cho tài khoản mới (từ 10 ký tự)<input name="pass" type="password" required minlength="10" maxlength="128" autocomplete="new-password"></label><label>Vai trò<select name="vai">${Object.entries(r.vai).map(([k, v]) => `<option value="${k}" ${k === 'quanly' ? 'selected' : ''}>${v}</option>`).join('')}</select></label>${mk('cua', 'Mật khẩu của bạn', 'current-password')}${t.hai ? so : ''}${cuoi('Tạo tài khoản')}</form></details>` : ''}
    ${r.nhatKy ? `<p class="hint">Nhật ký: ${num(r.nhatKy.so)} dòng, ${r.nhatKy.hong === null ? `liền mạch, dấu cuối <b>${esc(r.nhatKy.cuoi)}</b>` : `<b class="del">bị đứt ở dòng #${num(r.nhatKy.hong)}</b>`}.</p>` : ''}
    <details><summary>Đổi mật khẩu của tôi</summary><form data-pt="matkhau">${mk('cu', 'Mật khẩu hiện tại', 'current-password')}${mk('moi', 'Mật khẩu mới (từ 10 ký tự)', 'new-password')}${cuoi('Đổi mật khẩu')}</form></details>`;
};
document.addEventListener('submit', async e => {
  const f = e.target, duong = f.dataset.pt; if (!duong) return;
  e.preventDefault(); const b = f.querySelector('button.main'); if (b.disabled) return; b.disabled = true;
  try {
    const r = await api(duong, Object.fromEntries(new FormData(f)));
    ptDu = r.du ?? null; if (duong !== 'matkhau') ptTao = null;
    note({ matkhau: 'Đã đổi mật khẩu, các máy khác bị đăng xuất.', '2lop/bat': 'Đã bật. Chép mã dự phòng ngay.', '2lop/tat': 'Đã tắt xác thực hai lớp.', 'pt/tao': 'Đã tạo tài khoản quản trị.' }[duong]); await render();
  } catch (x) { if (f.isConnected) f.querySelector('.err').textContent = x.message; } finally { b.disabled = false; }
});
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.page && d.page !== 'baove') ptDu = ptTao = null;
  if ('ptTao' in d) act(b, async () => { ptTao = await api('2lop/tao', {}); });
  else if (d.ptDuyet) { if (confirm(`Duyệt và áp dụng lệnh #${d.ptDuyet}?`)) act(b, () => api('pt/duyet', { id: +d.ptDuyet, ok: true }), 'Đã duyệt, lệnh đã áp dụng.'); }
  else if (d.ptHuy) act(b, () => api('pt/duyet', { id: +d.ptHuy, ok: false }), 'Đã hủy lệnh chờ.');
  else if (d.ptXem) act(b, () => api('pt/xem', { id: +d.ptXem }));
  else if (d.ptDuoi) { const reason = prompt(`Đăng xuất ${d.ptDuoi} khỏi mọi máy. Lý do:`); if (reason) act(b, () => api('pt/duoi', { ten: d.ptDuoi, reason }), 'Đã đăng xuất.'); }
});
document.addEventListener('change', e => {
  const ten = e.target.dataset?.ptVai; if (!ten) return;
  const reason = prompt(`Đổi vai trò của ${ten}. Lý do:`); if (!reason) return render();
  act(e.target, () => api('pt/vai', { ten, vai: e.target.value, reason }), 'Đã đổi vai trò.').then(render);
});
