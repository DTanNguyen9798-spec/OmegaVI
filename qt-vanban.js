// Sua Dieu khoan va Rieng tu (vanban-qt.js). Quyen va kiem du lieu o may chu; moi chu cua nguoi dung deu qua esc
let D;
const ngayVn = d => d.split('-').reverse().join('/');
// Khoa nut trong luc gui: bam hai lan khong gui hai lenh. Loi thi giu nguyen chu dang go
async function lam(fn, xong, f) {
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { await fn(); await tai(f); bao(xong); } catch (e) { bao(e.message, true); }
  nut.forEach(b => { b.disabled = false; });
}
const vanHtml = v => {
  const dang = v.lichSu.find(x => x.id === v.dang), chu = dang?.noidung ?? v.macDinh;
  return `<h2>${esc(v.ten)}</h2><p class="mo">Đang hiện: ${dang?.noidung != null ? `phiên bản #${dang.id}, hiệu lực ${ngayVn(dang.hieuluc)}` : 'bản mặc định'}. <a href="${v.muc}.html">Xem trang</a></p>
    <form class="card" data-van="${v.muc}"><label>Nội dung ("## " là tên mục, "- " là gạch đầu dòng, mỗi dòng một đoạn; tối đa ${fmt(D.dai[1])} ký tự)<textarea class="van" name="noidung" required minlength="${D.dai[0]}" maxlength="${D.dai[1]}">${esc(chu)}</textarea></label>
    <label>Ngày hiệu lực<input name="hieuluc" type="date" required min="${D.homNay}" value="${D.homNay}"></label><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label>
    <p class="mo">Bản mới thay luôn các bản đang chờ có ngày hiệu lực bằng hoặc sau ngày này.</p>
    <div class="hang"><button class="main">Lưu phiên bản mới</button><button type="button" data-macdinh="${v.muc}">Về mặc định</button></div></form>
    ${v.lichSu.length ? `<details class="card"><summary>20 phiên bản gần nhất</summary>${bang(['#', 'Lưu lúc', 'Ai', 'Hiệu lực', 'Loại', 'Lý do', ''], v.lichSu.map(x => [x.id, gio(x.luc), goc(x.admin), ngayVn(x.hieuluc) + (x.hieuluc <= D.homNay ? '' : v.lichSu.some(y => y.id > x.id && y.hieuluc <= x.hieuluc) ? ' (đã bị thay)' : ' (chờ)'), x.noidung === null ? 'Về mặc định' : 'Sửa', goc(x.lydo), x.noidung === null ? '' : `<button data-nap="${v.muc}" data-id="${x.id}">Đưa vào ô sửa</button>`]), '')}</details>` : ''}`;
};
// Luu mot form thi ca trang ve lai: chu dang go do o form khac phai con, kem so phien ban luc bat dau go (nguoi khac vua luu thi may chu van bao 409, khong de len)
const oCua = f => [...f.elements].filter(o => o.name), khoaCua = f => f.dataset.van ?? 'donvi';
function dangGo(xong) {
  return [...document.querySelectorAll('#donvi,form[data-van]')].filter(f => f !== xong && oCua(f).some(o => o.value !== o.defaultValue))
    .map(f => ({ khoa: khoaCua(f), ver: f.dataset.van ? D.van.find(x => x.muc === f.dataset.van).ver : D.verDonVi, chu: Object.fromEntries(oCua(f).map(o => [o.name, o.value])) }));
}
function traLai(ds) {
  for (const f of document.querySelectorAll('#donvi,form[data-van]')) {
    const x = ds.find(y => y.khoa === khoaCua(f)); if (!x) continue;
    for (const o of oCua(f)) o.value = x.chu[o.name];
    if (f.dataset.van) D.van.find(y => y.muc === x.khoa).ver = x.ver; else D.verDonVi = x.ver;
  }
}
async function tai(xong) {
  let moi; try { moi = await api('admin/vanban'); } catch (e) { return loiTrang(e, true); }
  const giu = D ? dangGo(xong) : []; D = moi;
  $('trang').innerHTML = `<h2>Đơn vị vận hành</h2><form id="donvi" class="card">${Object.entries(D.truongTen).map(([k, t]) => `<label>${esc(t.ten)}<input name="${k}" maxlength="${t.max}" value="${esc(D.truong[k])}"></label>`).join('')}
    <p class="mo">Để trống thì trang không hiện dòng đó. Chỉ điền thông tin có thật.</p><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><div class="hang"><button class="main">Lưu thông tin</button></div></form>${D.van.map(vanHtml).join('')}`;
  traLai(giu);
  $('donvi').onsubmit = ev => {
    ev.preventDefault(); const e = ev.target.elements;
    lam(() => api('admin/vanban', { muc: 'donvi', ver: D.verDonVi, reason: e.reason.value, truong: Object.fromEntries(Object.keys(D.truongTen).map(k => [k, e[k].value])) }), 'Đã lưu thông tin đơn vị.', ev.target);
  };
  for (const f of document.querySelectorAll('form[data-van]')) {
    const v = D.van.find(x => x.muc === f.dataset.van), e = f.elements, gui = them => ({ muc: v.muc, ver: v.ver, reason: e.reason.value, hieuluc: e.hieuluc.value, ...them });
    f.onsubmit = ev => { ev.preventDefault(); lam(() => api('admin/vanban', gui({ noidung: e.noidung.value })), 'Đã lưu phiên bản mới.', f); };
    f.querySelector('[data-macdinh]').onclick = () => confirm('Đưa văn bản này về bản mặc định?') && lam(() => api('admin/vanban/macdinh', gui({})), 'Đã đưa về mặc định.', f);
  }
  for (const b of document.querySelectorAll('[data-nap]')) b.onclick = () => {
    const x = D.van.find(v => v.muc === b.dataset.nap).lichSu.find(y => y.id === +b.dataset.id), o = document.querySelector(`[data-van="${b.dataset.nap}"] textarea`);
    o.value = x.noidung; o.scrollIntoView({ block: 'center' });
  };
}
tai();
