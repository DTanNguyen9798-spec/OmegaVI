// Trang Bao ve: xac thuc hai lop, mat khau, vai tro quan tri, canh bao, nhat ky. Nap sau admin.js. May chu: phongthu.js
// Moi muc can doc duoc nhung duong nao: phai du het moi hien. Muc khong khai o day thi chi Chu thay. Chi de an nut: quyen that kiem o may chu (phanquyen.js)
const TRANG_CAN = { overview: 'GET overview', promos: ['GET config', 'GET qt/sukien'], games: ['GET config', 'GET plays'], players: ['GET qt/nguoi', 'GET players'], tile: 'GET qt/tile', ca: 'GET qt/them', hu: 'GET qt/them', sanh: 'GET qt/sanh', phao: 'GET qt/phao', may: 'GET qt/may', mon: 'GET qt/mon', qc: 'GET qt/qc', baocao: 'GET qt/bc', nghi: 'GET nghivan', audit: 'GET audit', baove: 'GET pt', phat: 'GET phat', loi: 'GET loi', ban: 'GET ban/ds', maycap: 'GET maycap', maynghi: 'GET maynghi', phanquyen: ['GET pt/quyen', 'GET pt'] };
// Nut, bieu mau ghi va duong may chu no goi: vai khong co duong do thi an bang CSS (dung ca voi phan ve sau)
const NUT_GHI = [
  ['[data-new], [data-edit], [data-toggle], [data-qt="sksua"], [data-qt="skban"]', 'POST promo'], ['[data-qt="sklen"], [data-qt="skxuong"]', 'POST promo/order'], ['[data-del]', 'POST promo/delete'],
  ['[data-feat]', 'POST feature'], ['[data-game]', 'POST game'],
  ['#qchinh', 'POST qt/chinh'], ['details:has(> #qchuyen)', 'POST qt/chuyen'], ['details:has(> #qlech)', 'POST qt/lech'], ['details:has(> #qkhoa)', 'POST player/lock'],
  ['[data-moitro], [data-qt^="tl"], #tlLuu', 'POST qt/tile'], ['[data-qt="camd"], [data-qt="cave"], [data-qt="humd"], #tmLuu', 'POST qt/them'], ['[data-qt^="sanh"]', 'POST qt/sanh'], ['[data-qt^="phao"]', 'POST qt/phao'],
  ['#mTao', 'POST qt/may/tao'], ['#mCai .acts', 'POST qt/may/cai'], ['#mCap', 'POST qt/may/cap'], ['[data-qt="mbat"]', 'POST qt/may/bat'],
  ['[data-qt="mon"], [data-qt="monbat"]', 'POST qt/mon'], ['[data-qt="qc"], [data-qt="qcbat"]', 'POST qt/qc'], ['[data-phi]', 'POST qt/phi'], ['[data-bc="xoaphi"]', 'POST qt/phi/xoa'],
  ['[data-bkt="the"][data-v="ky"]', 'GET qt/bc/kytinh'], ['button[data-player]:not(.bc-ten)', 'GET player'], ['[data-ph="sua"]', 'POST phat'], ['[data-ph="huy"]', 'POST phat/huy'],
];
// O nhap cua trang chi xem: van doc duoc so dang chay nhung khong go vao
const O_NHAP = [['.bc-ten', 'GET player'], ['[data-muc]', 'POST qt/tile'], ['input[data-ca], tr[data-hu] input', 'POST qt/them'], ['[data-sanh]', 'POST qt/sanh'], ['[data-phao]', 'POST qt/phao'], ['#mCai label', 'POST qt/may/cai']];
const cssQuyen = document.head.appendChild(document.createElement('style'));
window.vaoQuanTri = r => {
  const chu = r.vai === 'chu';
  const thieu = d => !chu && !r.quyen?.includes(d);
  cssQuyen.textContent = NUT_GHI.filter(([, d]) => thieu(d)).map(([s]) => `:is(${s}) { display: none !important; }`).join('')
    + O_NHAP.filter(([, d]) => thieu(d)).map(([s]) => `:is(${s}) { pointer-events: none; opacity: .65; }`).join('');
  const an = d => !chu && (!d || [d].flat().some(thieu));
  document.querySelectorAll('#side [data-page]').forEach(b => { b.hidden = an(TRANG_CAN[b.dataset.page]); });
  document.querySelectorAll('#side a[href^="qt-"]').forEach(a => { a.hidden = !chu && !r.lienKet?.includes(a.getAttribute('href')); }); // chi ban DEV co lien ket va lienKet
  if (r.cai2) page = 'baove';
  else if (document.querySelector(`#side [data-page="${page}"]`)?.hidden) page = document.querySelector('#side [data-page]:not([hidden])')?.dataset.page ?? 'baove'; // vai khong xem duoc muc dang mo
};
// Loi JavaScript o may nguoi choi (g/loi.js gui, nhatloi.js giu). Goi tinh khong co may chu thi khong co muc nay
if (!document.querySelector('script[src="dev/quantri-tinh.js"]')) document.querySelector('#side [data-page="audit"]')?.insertAdjacentHTML('afterend', '<button data-page="loi">Lỗi trang</button>');
if (!document.querySelector('script[src="dev/quantri-tinh.js"]')) document.querySelector('#side [data-page="baove"]')?.insertAdjacentHTML('afterend', '<button data-page="phanquyen">Phân quyền</button>');
pages.loi = async () => {
  const r = await api('loi');
  return `<div class="head"><h2>Lỗi trang</h2></div><p class="hint">Lỗi JavaScript trên máy người chơi, lỗi giống nhau gộp một dòng. Không ghi tên, ví hay địa chỉ mạng. Tự xóa sau 30 ngày không gặp lại, giữ tối đa ${num(r.toiDa)} dòng.</p>
    ${table(['Lần cuối', 'Lỗi', 'Ở đâu', 'Số lần'], r.list.map(x => `<tr><td class="nw">${when(x.cuoi)}<small>từ ${when(x.luc)}</small></td><td class="long"><b style="overflow-wrap:anywhere">${esc(x.nd)}</b>${x.vet ? `<details><summary>Vị trí trong mã</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.vet)}</pre></details>` : ''}</td><td>${esc(x.tro ? gameName(x.tro) : 'Sảnh')}<small>${esc(x.may)}${x.ban && x.ban !== r.ban ? ' · bản cũ' : ''}</small></td><td>${num(x.n)}</td></tr>`), 'Chưa có lỗi nào.')}`;
};
let ptTao = null, ptDu = null;
// Bang tai khoan quan tri, dung o Bao ve va Phan quyen. r.vai: { ma: ten }, ten do Chu dat nen luon qua esc
const bangQt = r => table(['Tên', 'Vai trò', 'Hai lớp', 'Đang đăng nhập', ''], r.nguoi.map(a => `<tr><td><b>${esc(a.ten)}</b></td><td><select data-pt-vai="${esc(a.ten)}" aria-label="Vai trò của ${esc(a.ten)}">${Object.hasOwn(r.vai, a.vai) ? '' : '<option selected disabled>Vai trò không còn</option>'}${Object.entries(r.vai).map(([k, v]) => `<option value="${esc(k)}" ${k === a.vai ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></td><td>${a.hai ? 'Có' : '<b class="del">Chưa</b>'}</td><td>${num(a.phien)} máy</td><td><button data-pt-duoi="${esc(a.ten)}">Đăng xuất mọi máy</button></td></tr>`), '');

// ===== Phan quyen: Chu tick tung quyen cho tung vai tro (phanquyen.js giu danh sach muc va kiem lai het) =====
document.head.appendChild(document.createElement('style')).textContent = `.pq-vai{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}.pq-vai .card{margin:0;display:flex;flex-direction:column;gap:8px;overflow-wrap:anywhere}.pq-vai .acts{margin-top:auto;justify-content:flex-start}.pq-vai p{font-size:15px}
  .pq-muc{border:2px solid var(--line);border-radius:14px;padding:8px 14px 12px;margin:0 0 10px;min-width:0;background:#1a0745b0}.pq-muc legend{font-weight:800;padding:0 6px;color:var(--gold)}.pq-o{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 16px}
  .pq-o label,.pq-o p{margin:0;display:grid;grid-template-columns:24px minmax(0,1fr);gap:2px 10px;align-items:start;font-weight:500;padding:6px 0;min-height:44px;font-size:15px}.pq-o label{cursor:pointer}.pq-o small{display:block;color:var(--soft);font-size:14px;line-height:1.35}.pq-o p{color:var(--soft)}
  @media(max-width:760px){.pq-o{grid-template-columns:minmax(0,1fr)}}`;
const PQ_VIEC = { xem: 'Xem', sua: 'Sửa', duyet: 'Duyệt' };
let pq = null, pqSua = null; // pq: du lieu may chu; pqSua: vai dang sua { ma?, ten, ver, coSan, quyen, goc }
const pqTom = v => { const o = pq.muc.map(x => [x.ten, Object.keys(x.quyen).filter(k => v.quyen.includes(`${x.ma}.${k}`)).map(k => PQ_VIEC[k].toLowerCase())]).filter(([, k]) => k.length); return o.length ? o.map(([t, k]) => `<b>${esc(t)}</b> ${k.join(', ')}`).join(' · ') : 'Chưa có quyền nào, chỉ mở được mục Bảo vệ.'; };
pages.phanquyen = async () => {
  if (pqSua) return pqForm();
  const [d, r] = await Promise.all([api('pt/quyen'), api('pt')]); pq = d;
  return `<div class="head"><h2>Phân quyền</h2><button class="main" data-pq="moi">Tạo vai trò</button></div>
    <p class="hint">Mỗi tài khoản quản trị có một vai trò. Tick quyền cho vai trò thì mọi người giữ vai trò đó làm theo ngay, không cần đăng nhập lại. Mọi lần đổi đều ghi vào Nhật ký. Chỉ Chủ mở được mục này.</p>
    <h3>Vai trò</h3><div class="pq-vai">${d.vaiTro.map(v => `<div class="card"><h3 style="margin:0">${esc(v.ten)}</h3><small>${v.nguoi ? `${num(v.nguoi)} người đang giữ` : 'Chưa ai giữ'}${v.coSan ? ' · có sẵn' : ''}${v.coSan && v.quyen && !v.macDinh ? ' · đã sửa' : ''}</small>
      <p>${v.quyen ? pqTom(v) : 'Mọi quyền. Không sửa, không xóa được.'}</p>${v.quyen ? `<div class="acts"><button data-pq="sua" data-ma="${esc(v.ma)}">Sửa quyền</button>${v.coSan ? v.macDinh ? '' : `<button data-pq="macdinh" data-ma="${esc(v.ma)}">Về mặc định</button>` : `<button class="del" data-pq="xoa" data-ma="${esc(v.ma)}">Xóa</button>`}</div>` : ''}</div>`).join('')}</div>
    <h3>Ai giữ vai trò nào</h3>${r.nguoi ? bangQt(r) : ''}
    <details><summary>Việc luôn chỉ Chủ làm được</summary><ul style="padding-left:20px">${d.chiChu.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>
    <p class="hint">Dù tick quyền gì, người không phải Chủ vẫn bị hạn mức ${num(r.hanMuc)} chip và điểm mỗi ngày. Hạn mức gồm: cộng, trừ, chuyển số dư; cấp chip cho máy; phần sự kiện và món đổi thưởng được phép phát thêm (phải khai tổng số suất hoặc tổng chip, để trống thì chỉ Chủ lưu được)${esc(r.hanMucThem ?? '')}.</p>${r.nguong ? `
    <p class="hint">Lệnh cộng từ ${num(r.nguong)} chip trong 24 giờ (một lệnh hoặc nhiều lệnh cộng dồn, tính theo người làm và theo người nhận) phải có người khác duyệt; riêng Chủ tự duyệt được lệnh của mình.${r.nguongNap ? ` Cộng nạp, duyệt rút và tạo thẻ cào thì từ ${num(r.nguongNap.lenh)} chip.` : ''} Các ngưỡng của cả hệ thống ghi ở mục Bảo vệ.</p>` : ''}`;
};
function pqForm() {
  const v = pqSua, nhom = [...new Set(pq.muc.map(x => x.nhom))];
  return `<form data-pq-form novalidate><div class="head"><h2>${v.ma ? `Sửa vai trò: ${esc(v.ten)}` : 'Tạo vai trò'}</h2><button type="button" data-pq="thoi">Quay lại</button></div>
    ${v.coSan ? '<p class="hint">Vai trò có sẵn: sửa được quyền, không đổi tên được.</p>' : `<label>Tên vai trò<input name="ten" required minlength="2" maxlength="30" autocomplete="off" value="${esc(v.ten)}"></label>`}
    ${v.ma ? '' : `<label>Chép quyền từ<select data-pq-chep><option value="">(bắt đầu trống)</option>${pq.vaiTro.filter(x => x.quyen).map(x => `<option value="${esc(x.ma)}">${esc(x.ten)}</option>`).join('')}</select></label>`}
    <p class="hint">Tick Sửa hoặc Duyệt thì quyền Xem cần kèm được tick theo. Ô không có dấu tick được là việc chỉ Chủ làm.</p>
    ${nhom.map(n => `<h3>${esc(n)}</h3>${pq.muc.filter(x => x.nhom === n).map(x => `<fieldset class="pq-muc"><legend>${esc(x.ten)}</legend><div class="pq-o">${Object.entries(x.quyen).map(([k, mota]) => `<label><input type="checkbox" data-quyen="${x.ma}.${k}" ${v.quyen.includes(`${x.ma}.${k}`) ? 'checked' : ''}><span><b>${PQ_VIEC[k]}</b><small>${esc(mota)}</small></span></label>`).join('')}${x.chu ? `<p><span aria-hidden="true">–</span><span><b>Chỉ Chủ</b><small>${esc(x.chu)}</small></span></p>` : ''}</div></fieldset>`).join('')}`).join('')}
    <h3>Sẽ đổi</h3><p data-pq-doi role="status">${pqDoi(v.quyen)}</p>
    <label>Lý do<input name="reason" required minlength="3" maxlength="200" autocomplete="off"></label><p class="err" role="alert"></p><div class="acts"><button type="button" data-pq="thoi">Hủy</button><button class="main">Lưu vai trò</button></div></form>`;
}
const pqTen = k => { const [a, b] = k.split('.'); return `${esc(pq.muc.find(x => x.ma === a).ten)} (${PQ_VIEC[b].toLowerCase()})`; };
function pqDoi(ds) { const them = ds.filter(k => !pqSua.goc.includes(k)), bot = pqSua.goc.filter(k => !ds.includes(k)); return [them.length && `<b>Thêm:</b> ${them.map(pqTen).join(', ')}.`, bot.length && `<b>Bỏ:</b> ${bot.map(pqTen).join(', ')}.`].filter(Boolean).join('<br>') || 'Chưa đổi quyền nào.'; }
const pqTick = f => [...f.querySelectorAll('[data-quyen]:checked')].map(i => i.dataset.quyen);
function pqKem(f, k, bat) { // quyen nay can quyen nao kem: tick thi tick theo, bo quyen Xem thi bo luon cac quyen dua vao no
  const o = x => f.querySelector(`[data-quyen="${x}"]`), can = x => { const [a, b] = x.split('.'), muc = pq.muc.find(y => y.ma === a); return [...(b !== 'xem' && muc.quyen.xem ? [`${a}.xem`] : []), ...(muc.can ?? [])]; };
  if (bat) for (const x of can(k)) { if (!o(x).checked) { o(x).checked = true; pqKem(f, x, true); } }
  else for (const i of f.querySelectorAll('[data-quyen]:checked')) if (can(i.dataset.quyen).includes(k)) { i.checked = false; pqKem(f, i.dataset.quyen, false); }
}
document.addEventListener('change', e => {
  const f = e.target.closest?.('[data-pq-form]'); if (!f) return;
  if (e.target.dataset.quyen) pqKem(f, e.target.dataset.quyen, e.target.checked);
  else if ('pqChep' in e.target.dataset) { const ds = pq.vaiTro.find(x => x.ma === e.target.value)?.quyen ?? []; f.querySelectorAll('[data-quyen]').forEach(i => { i.checked = ds.includes(i.dataset.quyen); }); }
  f.querySelector('[data-pq-doi]').innerHTML = pqDoi(pqTick(f));
});
document.addEventListener('submit', async e => {
  const f = e.target; if (!('pqForm' in f.dataset)) return;
  e.preventDefault(); const b = f.querySelector('button.main'), x = f.elements; if (b.disabled) return; b.disabled = true;
  try {
    await api('pt/vaitro', { ...(pqSua.ma && { ma: pqSua.ma, ver: pqSua.ver }), ...(x.ten && { ten: x.ten.value }), quyen: pqTick(f), reason: x.reason.value });
    pqSua = null; note('Đã lưu vai trò. Có hiệu lực ngay.'); await render(); scrollTo(0, 0);
  } catch (y) { if (f.isConnected) f.querySelector('.err').textContent = y.message; } finally { b.disabled = false; }
});
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.page) { pqSua = null; return; } if (!d.pq) return;
  const v = pq.vaiTro.find(x => x.ma === d.ma), veDau = () => { render(); scrollTo(0, 0); };
  if (d.pq === 'moi') { pqSua = { ten: '', quyen: [], goc: [] }; veDau(); }
  else if (d.pq === 'sua') { pqSua = { ...v, goc: v.quyen }; veDau(); }
  else if (d.pq === 'thoi') { pqSua = null; veDau(); }
  else {
    const xoa = d.pq === 'xoa', reason = prompt(xoa ? `Xóa vai trò ${v.ten}. Lý do:` : `Đưa quyền của ${v.ten} về mặc định. Lý do:`);
    if (reason) act(b, () => api(xoa ? 'pt/vaitro/xoa' : 'pt/vaitro/macdinh', { ma: v.ma, ver: v.ver, reason }), xoa ? 'Đã xóa vai trò.' : 'Đã về quyền mặc định.');
  }
}, true); // truoc admin.js: bam sang muc khac thi bo phan dang sua roi moi ve
// Nguong nguoi thu hai duyet (chi DEV): dang dung bao nhieu trong 24 gio, va hai so chi Chu doi duoc. x: r.nguongHe (phongthu.js xemNguong)
let ptNguong = null;
function veNguong(x, rieng) {
  ptNguong = x; const g = x.dung, hon = Math.max(g.rut, g.tu), con = Math.max(0, x.tong - g.tong);
  return `<h3>Ngưỡng duyệt trong 24 giờ gần nhất</h3><div class="card">
      <p><b>Cả hệ thống: ${num(g.tong)} / ${num(x.tong)} chip</b></p><progress max="${x.tong}" value="${Math.min(g.tong, x.tong)}" aria-label="Phần ngưỡng cả hệ thống đã dùng" style="width:100%;height:16px;accent-color:${con ? 'var(--gold)' : '#ff6b6b'}"></progress>
      <p>${con ? `Còn ${num(con)} chip nữa thì mọi lệnh cộng kế tiếp phải qua duyệt.` : '<b class="del">Đã chạm ngưỡng.</b> Mọi lệnh cộng đều phải qua duyệt, đơn mua và nạp vào hàng chờ xem tay, cho tới khi tổng 24 giờ giảm xuống.'}</p>
      <p>Phần bạn đã cộng mà chưa qua duyệt: <b>${num(x.toi)}</b> / ${num(rieng)} chip. 1 điểm tính là ${num(x.heSo)} chip.</p>
      <details><summary>Chia theo nguồn</summary>${table(['Nguồn', 'Chưa qua duyệt', 'Đã duyệt'], [...x.nguon.map(n => `<tr><td>${esc(n.ten)}</td><td>${num(n.chua)}</td><td>${num(n.daDuyet)}</td></tr>`), ...(g.tu ? [`<tr><td>Chip tự vào ví (mua gói, nạp tự cộng)</td><td>${num(g.tu)}</td><td>0</td></tr>`] : [])], 'Chưa có lệnh nào.')}
        <p class="hint">Mọi số quy ra chip. ${hon ? 'Duyệt rút và chip tự vào ví chỉ tính bên lớn hơn. ' : ''}Sự kiện, mã và mức phát tính theo phần có thể phát lúc đặt, người chơi nhận thì không tính lại.</p></details>
      ${x.sua ? `<details><summary>Đổi hệ số điểm và ngưỡng</summary><form data-pt-nguong novalidate>
        <label>1 điểm tính bằng bao nhiêu chip<input name="heSo" required inputmode="numeric" autocomplete="off" maxlength="6" value="${num(x.heSo)}"></label>
        <label>Ngưỡng cả hệ thống trong 24 giờ (chip)<input name="tong" required inputmode="numeric" autocomplete="off" maxlength="20" value="${num(x.tong)}"></label>
        <p class="hint">Mặc định: ${num(x.macDinh.heSo)} chip và ${num(x.macDinh.tong)} chip. Lệnh trong 24 giờ qua được tính lại theo hệ số mới.</p>
        <p data-pt-doi role="status">Chưa đổi số nào.</p><label>Lý do<input name="reason" required minlength="3" maxlength="200" autocomplete="off"></label><p class="err" role="alert"></p><div class="acts"><button class="main">Lưu hai số</button></div></form></details>` : ''}</div>`;
}
const ptSo = v => { const s = v.replace(/[\s.,]/g, ''); return /^\d{1,15}$/.test(s) ? +s : NaN; }; // go 50.000.000 hay 50000000 deu duoc
function ptDoi(f) { // siet hay noi, noi truoc khi bam Luu
  const h = ptSo(f.elements.heSo.value), t = ptSo(f.elements.tong.value), x = ptNguong; if (!(h > 0 && t > 0)) return ['Nhập số nguyên từ 1 trở lên.'];
  if (h === x.heSo && t === x.tong) return ['Chưa đổi số nào.'];
  const noi = h < x.heSo || t > x.tong, so = `${num(x.heSo)} → ${num(h)} chip một điểm, ${num(x.tong)} → ${num(t)} chip cả hệ thống.`;
  return [`${so} ${noi ? 'Có số được nới nên cả lệnh chờ duyệt ở mục Lệnh lớn chờ duyệt (bạn tự duyệt được).' : 'Siết: áp dụng ngay. Muốn nới lại thì phải qua duyệt.'}`, { heSo: h, tong: t, noi }];
}
document.addEventListener('input', e => { const f = e.target.closest?.('[data-pt-nguong]'); if (f && e.target.name !== 'reason') f.querySelector('[data-pt-doi]').textContent = ptDoi(f)[0]; });
document.addEventListener('submit', async e => {
  const f = e.target; if (!('ptNguong' in f.dataset)) return; e.preventDefault();
  const b = f.querySelector('button.main'), loi = f.querySelector('.err'), [chu, x] = ptDoi(f), reason = f.elements.reason.value; if (b.disabled) return;
  if (!x) { loi.textContent = chu; return; } if (reason.trim().length < 3) { loi.textContent = 'Ghi lý do.'; return; }
  if (!x.noi && !confirm(chu)) return; b.disabled = true;
  try { await api('pt/nguong', { heSo: x.heSo, tong: x.tong, cu: ptNguong.cu, reason }); note('Đã đổi, có hiệu lực ngay.'); await render(); }
  catch (y) { if (/#\d+/.test(y.message)) { note(y.message); await render(); } else if (f.isConnected) loi.textContent = y.message; } finally { b.disabled = false; }
});
pages.baove = async () => {
  const r = await api('pt'), t = r.toi, mk = (n, nhan, ac) => `<label>${nhan}<input name="${n}" type="password" required maxlength="128" autocomplete="${ac}"></label>`, so = '<label>Mã 6 số<input name="ma" required inputmode="numeric" autocomplete="one-time-code" maxlength="12"></label>', cuoi = nut => `<p class="err" role="alert"></p><div class="acts"><button class="main">${nut}</button></div>`;
  return `<div class="head"><h2>Bảo vệ</h2></div>${t.tenVai ? `<p class="hint">Vai trò của bạn: <b>${esc(t.tenVai)}</b>.</p>` : ''}
    ${ptDu ? `<div class="card"><h3>Mã dự phòng của bạn</h3><p>Chép ra giấy ngay, trang chỉ hiện một lần. Mất điện thoại thì dùng một mã thay cho mã 6 số, mỗi mã một lần.</p><pre>${ptDu.map(esc).join('\n')}</pre></div>` : ''}
    <div class="card"><h3>Xác thực hai lớp: ${t.hai ? '<span class="st live">Đang bật</span>' : '<span class="st">Chưa bật</span>'}</h3>
      ${t.hai ? `<p>Mỗi lần đăng nhập cần thêm mã 6 số trên điện thoại.</p>${r.ep ? '' : `<details><summary>Tắt</summary><form data-pt="2lop/tat">${mk('pass', 'Mật khẩu', 'current-password')}${so}${cuoi('Tắt xác thực hai lớp')}</form></details>`}`
      : ptTao ? `<p>1. Mở ứng dụng xác thực trên điện thoại (Google Authenticator, Aegis...), chọn nhập khóa bằng tay, loại theo thời gian.</p><p>Khóa: <b style="overflow-wrap:anywhere">${esc(ptTao.ma.match(/.{1,4}/g).join(' '))}</b></p><p>2. Gõ mã 6 số ứng dụng đang hiện.</p><form data-pt="2lop/bat">${so}${mk('pass', 'Mật khẩu của bạn', 'current-password')}${cuoi('Bật')}</form>`
      : `<p>${r.ep ? '<b>Bắt buộc ở bản này.</b> ' : ''}Lộ mật khẩu thì người khác vẫn không vào được nếu thiếu điện thoại của bạn.</p><div class="acts"><button class="main" data-pt-tao>Cài đặt</button></div>`}</div>
    ${r.canhBao ? `<h3>Cảnh báo</h3>${table(['Lúc', 'Việc', 'Lần', ''], r.canhBao.map(x => `<tr><td class="nw">${when(x.luc)}</td><td class="long">${x.nang ? '<b class="del">Nặng.</b> ' : ''}${esc(x.nd)}</td><td>${num(x.n)}</td><td>${x.xem ? `<small>${esc(x.xem)} đã xem</small>` : `<button data-pt-xem="${x.id}">Đã xem</button>`}</td></tr>`), 'Chưa có cảnh báo nào.')}` : ''}
    ${r.cho ? `<h3>Lệnh lớn chờ duyệt</h3><p class="hint">Cộng từ ${num(r.nguong)} chip trong 24 giờ (một lệnh hoặc nhiều lệnh cộng dồn, tính theo người làm và theo người nhận) ${t.vai === 'chu' ? 'phải qua duyệt; Chủ tự duyệt được lệnh của mình.' : 'phải có người khác duyệt.'}${r.nguongNap ? ` Riêng cộng nạp, duyệt rút và tạo thẻ cào: từ ${num(r.nguongNap.lenh)} chip, hoặc khi nạp, rút, mua gói, thẻ của cả hệ thống tới ${num(r.nguongNap.he)} chip.` : ''}${r.nguongHe ? ` Cả hệ thống tới ${num(r.nguongHe.tong)} chip thì mọi lệnh cộng phải qua duyệt. 1 điểm tính là ${num(r.nguongHe.heSo)} chip.` : ''} Nới ngưỡng, hoặc nâng mức ở nguồn không có trần, cũng phải qua duyệt. Lệnh chờ quá 24 giờ thì hết hạn.</p>${r.motMinh ? '<p class="hint"><b class="del">Nhờ Chủ duyệt.</b> Chưa có ai khác đủ quyền duyệt lệnh lớn của bạn.</p>' : ''}${table(['Lúc', 'Người xin', 'Lệnh', ''], r.cho.map(x => `<tr><td class="nw">${when(x.luc)}</td><td>${esc(x.ai)}</td><td class="long">#${x.id} ${esc(x.mota)}</td><td>${x.cuaToi && t.vai !== 'chu' ? '' : `<button data-pt-duyet="${x.id}">Duyệt</button> `}<button data-pt-huy="${x.id}"${x.cuaToi ? ' data-cuatoi' : ''}>${x.cuaToi ? 'Rút lại' : 'Từ chối'}</button></td></tr>`), 'Không có lệnh nào.')}` : ''}
    ${r.nguongHe ? veNguong(r.nguongHe, r.nguong) : ''}
    ${r.nguoi ? `<h3>Quản trị</h3>${bangQt(r)}
      <p class="hint">Chủ làm được mọi việc. Vai trò khác được làm gì: xem và sửa ở mục Phân quyền. Người không phải Chủ cộng trừ tối đa ${num(r.hanMuc)} chip và điểm mỗi ngày.</p>
      <details><summary>Thêm quản trị</summary><form data-pt="pt/tao"><label>Tên đăng nhập<input name="ten" required minlength="3" maxlength="20" autocomplete="off" autocapitalize="none"></label><label>Mật khẩu cho tài khoản mới (từ 10 ký tự)<input name="pass" type="password" required minlength="10" maxlength="128" autocomplete="new-password"></label><label>Vai trò<select name="vai">${Object.entries(r.vai).map(([k, v]) => `<option value="${esc(k)}" ${k === 'quanly' ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>${mk('cua', 'Mật khẩu của bạn', 'current-password')}${t.hai ? so : ''}${cuoi('Tạo tài khoản')}</form></details>` : ''}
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
  else if (d.ptHuy) act(b, () => 'cuatoi' in d ? api('pt/rutlai', { id: +d.ptHuy }) : api('pt/duyet', { id: +d.ptHuy, ok: false }), 'Đã hủy lệnh chờ.');
  else if (d.ptXem) act(b, () => api('pt/xem', { id: +d.ptXem }));
  else if (d.ptDuoi) { const reason = prompt(`Đăng xuất ${d.ptDuoi} khỏi mọi máy. Lý do:`); if (reason) act(b, () => api('pt/duoi', { ten: d.ptDuoi, reason }), 'Đã đăng xuất.'); }
});
// Nang len Chu hay ha mot Chu: may chu doi lai mat khau, nen dung bieu mau chu khong dung prompt (prompt hien ro mat khau)
function hoiChuDoi(ten, vai, tenVai) {
  const len = vai === 'chu', nut = len ? 'Nâng lên Chủ' : 'Hạ vai trò';
  const h = document.createElement('dialog'); document.body.append(h); h.addEventListener('close', () => { h.remove(); render(); });
  h.innerHTML = `<form><h2>${len ? `Nâng ${esc(ten)} lên Chủ` : `Hạ ${esc(ten)} từ Chủ xuống ${esc(tenVai)}`}</h2><p>${len ? 'Chủ làm được mọi việc, kể cả hạ vai trò của bạn. Chỉ nâng người bạn tin hẳn.' : 'Người này mất quyền Chủ ngay lập tức. Nếu đây là tài khoản của bạn thì chính bạn mất quyền.'}</p><label>Lý do<input name="reason" required minlength="3" maxlength="200" autocomplete="off"></label><label>Mật khẩu của bạn<input name="cua" type="password" required maxlength="128" autocomplete="current-password"></label><label>Mã 6 số (nếu bạn đã bật hai lớp)<input name="ma" inputmode="numeric" maxlength="12" autocomplete="one-time-code"></label><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Hủy</button><button class="main">${nut}</button></div></form>`;
  const f = h.querySelector('form'); h.showModal();
  f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector('.main'), x = f.elements; if (b.disabled) return; b.disabled = true;
    try { await api('pt/vai', { ten, vai, reason: x.reason.value, cua: x.cua.value, ma: x.ma.value }); h.close(); note(len ? 'Đã nâng lên Chủ.' : 'Đã đổi vai trò.'); } catch (y) { f.querySelector('.err').textContent = y.message; } finally { b.disabled = false; }
  };
}
document.addEventListener('change', e => {
  const ten = e.target.dataset?.ptVai; if (!ten) return;
  const s = e.target; if (s.value === 'chu' || s.querySelector('option[selected]')?.value === 'chu') return hoiChuDoi(ten, s.value, s.selectedOptions[0].textContent);
  const reason = prompt(`Đổi vai trò của ${ten}. Lý do:`); if (!reason) return render();
  act(e.target, () => api('pt/vai', { ten, vai: e.target.value, reason }), 'Đã đổi vai trò.').then(render);
});
