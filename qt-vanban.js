// Sua Dieu khoan va Rieng tu (vanban-qt.js). Quyen va kiem du lieu o may chu; moi chu cua nguoi dung deu qua esc
let D;
const ngayVn = d => d.split('-').reverse().join('/');
async function lam(fn, xong) { try { await fn(); await tai(); bao(xong); } catch (e) { bao(e.message, true); } } // loi thi giu nguyen chu dang go
const vanHtml = v => {
  const dang = v.lichSu.find(x => x.id === v.dang), chu = dang?.noidung ?? v.macDinh;
  return `<h2>${esc(v.ten)}</h2><p class="mo">Đang hiện: ${dang?.noidung != null ? `phiên bản #${dang.id}, hiệu lực ${ngayVn(dang.hieuluc)}` : 'bản mặc định'}. <a href="${v.muc}.html">Xem trang</a></p>
    <form class="card" data-van="${v.muc}"><label>Nội dung ("## " là tên mục, "- " là gạch đầu dòng, mỗi dòng một đoạn; tối đa ${fmt(D.dai[1])} ký tự)<textarea class="van" name="noidung" required minlength="${D.dai[0]}" maxlength="${D.dai[1]}">${esc(chu)}</textarea></label>
    <label>Ngày hiệu lực<input name="hieuluc" type="date" required min="${D.homNay}" value="${D.homNay}"></label><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label>
    <div class="hang"><button class="main">Lưu phiên bản mới</button><button type="button" data-macdinh="${v.muc}">Về mặc định</button></div></form>
    ${v.lichSu.length ? `<details class="card"><summary>20 phiên bản gần nhất</summary>${bang(['#', 'Lưu lúc', 'Ai', 'Hiệu lực', 'Loại', 'Lý do', ''], v.lichSu.map(x => [x.id, gio(x.luc), goc(x.admin), ngayVn(x.hieuluc) + (x.hieuluc > D.homNay ? ' (chờ)' : ''), x.noidung === null ? 'Về mặc định' : 'Sửa', goc(x.lydo), x.noidung === null ? '' : `<button data-nap="${v.muc}" data-id="${x.id}">Đưa vào ô sửa</button>`]), '')}</details>` : ''}`;
};
async function tai() {
  try { D = await api('admin/vanban'); } catch (e) { return loiTrang(e, true); }
  $('trang').innerHTML = `<h2>Đơn vị vận hành</h2><form id="donvi" class="card">${Object.entries(D.truongTen).map(([k, t]) => `<label>${esc(t.ten)}<input name="${k}" maxlength="${t.max}" value="${esc(D.truong[k])}"></label>`).join('')}
    <p class="mo">Để trống thì trang không hiện dòng đó. Chỉ điền thông tin có thật.</p><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><div class="hang"><button class="main">Lưu thông tin</button></div></form>${D.van.map(vanHtml).join('')}`;
  $('donvi').onsubmit = ev => {
    ev.preventDefault(); const e = ev.target.elements;
    lam(() => api('admin/vanban', { muc: 'donvi', ver: D.verDonVi, reason: e.reason.value, truong: Object.fromEntries(Object.keys(D.truongTen).map(k => [k, e[k].value])) }), 'Đã lưu thông tin đơn vị.');
  };
  for (const f of document.querySelectorAll('form[data-van]')) {
    const v = D.van.find(x => x.muc === f.dataset.van), e = f.elements, gui = them => ({ muc: v.muc, ver: v.ver, reason: e.reason.value, hieuluc: e.hieuluc.value, ...them });
    f.onsubmit = ev => { ev.preventDefault(); lam(() => api('admin/vanban', gui({ noidung: e.noidung.value })), 'Đã lưu phiên bản mới.'); };
    f.querySelector('[data-macdinh]').onclick = () => confirm('Đưa văn bản này về bản mặc định?') && lam(() => api('admin/vanban/macdinh', gui({})), 'Đã đưa về mặc định.');
  }
  for (const b of document.querySelectorAll('[data-nap]')) b.onclick = () => {
    const x = D.van.find(v => v.muc === b.dataset.nap).lichSu.find(y => y.id === +b.dataset.id), o = document.querySelector(`[data-van="${b.dataset.nap}"] textarea`);
    o.value = x.noidung; o.scrollIntoView({ block: 'center' });
  };
}
tai();
