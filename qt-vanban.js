// Sua Dieu khoan va Rieng tu (vanban-qt.js). Quyen va kiem du lieu o may chu; moi chu cua nguoi dung deu qua esc
let D;
const ngayVn = d => d.split('-').reverse().join('/');
// Khoa nut trong luc gui: bam hai lan khong gui hai lenh. Loi thi giu nguyen chu dang go
async function lam(fn, xong, f) {
  const nut = [...document.querySelectorAll('button:not(:disabled)')]; nut.forEach(b => { b.disabled = true; });
  try { await fn(); await tai(f); bao(xong); } catch (e) { bao(e.message, true); }
  nut.forEach(b => { b.disabled = false; });
}
const TINH = { may: 'Máy dịch', sua: 'Đã sửa, khớp', thieu: 'Còn thiếu', cu: 'Cũ hơn bản tiếng Việt' }, can = x => x === 'thieu' || x === 'cu';
const tinhHtml = (v, n) => v.tinh[n].map((x, i) => `${i ? `Từ ${ngayVn(v.moc[i])}: ` : ''}${can(x) ? `<span class="loi">${TINH[x]}</span>` : TINH[x]}`).join('<br>');
function nguHtml() {
  const ds = Object.keys(D.nguTen).filter(n => n !== 'vi'), thieu = n => D.van.some(v => v.tinh[n].some(can)), so = ds.filter(thieu).length;
  return `<h2>Ngôn ngữ</h2><div class="card"><label>Đang sửa bản<select id="ngon">${Object.entries(D.nguTen).map(([n, ten]) => `<option value="${n}"${n === D.ngu ? ' selected' : ''}>${esc(ten)}${n !== 'vi' && thieu(n) ? ' (cần dịch)' : ''}</option>`).join('')}</select></label>
    <p class="mo">Sửa bản tiếng Việt thì các bản dịch thành còn thiếu hoặc cũ: người xem tiếng đó thấy bản tiếng Việt kèm lời báo, cho tới khi lưu bản dịch mới.</p>
    <details${so ? ' open' : ''}><summary>${so ? `${so} tiếng còn thiếu hoặc cũ` : 'Mọi tiếng đều khớp bản tiếng Việt'}</summary>${bang(['Tiếng', ...D.van.map(v => esc(v.ten))], ds.map(n => [esc(D.nguTen[n]), ...D.van.map(v => tinhHtml(v, n))]), '')}</details></div>`;
}
// Ban dich: tinh trang va ban tieng Viet de doi chieu
const dichHtml = v => D.ngu === 'vi' ? '' : `<p>${tinhHtml(v, D.ngu)}</p>${v.vi.map((chu, i) => `<details><summary>Bản tiếng Việt ${i ? `từ ${ngayVn(v.moc[i])}` : 'đang hiện'}</summary><pre class="van" lang="vi" data-goc>${esc(chu)}</pre></details>`).join('')}
    <p class="mo">Bản dịch được ghi là dịch từ bản tiếng Việt có hiệu lực vào ngày chọn ở dưới. Bản cũ mà vẫn đúng thì bấm lưu lại.</p>`;
const vanHtml = v => {
  const dang = v.lichSu.find(x => x.id === v.dang), chu = dang?.noidung ?? v.macDinh;
  return `<h2>${esc(v.ten)}${D.ngu === 'vi' ? '' : ` · ${esc(D.nguTen[D.ngu])}`}</h2><p class="mo">${D.ngu === 'vi' ? 'Đang hiện' : 'Bản dịch đang dùng'}: ${dang?.noidung != null ? `phiên bản #${dang.id}, hiệu lực ${ngayVn(dang.hieuluc)}` : D.ngu === 'vi' ? 'bản mặc định' : 'bản máy dịch'}. <a href="${v.muc}.html">Xem trang</a></p>
    <form class="card" data-van="${v.muc}">${dichHtml(v)}<label>Nội dung ("## " là tên mục, "- " là gạch đầu dòng, mỗi dòng một đoạn; tối đa ${fmt(D.dai[1])} ký tự)<textarea class="van" name="noidung" lang="${{ zhcn: 'zh-Hans', zhtw: 'zh-Hant' }[D.ngu] ?? D.ngu}"${D.ngu === 'ar' ? ' dir="rtl"' : ''} ${D.sua ? '' : 'readonly'} required minlength="${D.dai[0]}" maxlength="${D.dai[1]}">${esc(chu)}</textarea></label>
    ${D.sua ? `<label>Ngày hiệu lực<input name="hieuluc" type="date" required min="${D.homNay}" value="${D.homNay}"></label><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label>
    <p class="mo">Bản mới thay luôn các bản đang chờ có ngày hiệu lực bằng hoặc sau ngày này.</p>
    <div class="hang"><button class="main">Lưu phiên bản mới</button><button type="button" data-macdinh="${v.muc}">${D.ngu === 'vi' ? 'Về mặc định' : 'Về bản máy dịch'}</button></div>` : ''}</form>
    ${v.lichSu.length ? `<details class="card"><summary>20 phiên bản gần nhất</summary>${bang(['#', 'Lưu lúc', 'Ai', 'Hiệu lực', 'Loại', 'Lý do', ''], v.lichSu.map(x => [x.id, gio(x.luc), goc(x.admin), ngayVn(x.hieuluc) + (x.hieuluc <= D.homNay ? '' : v.lichSu.some(y => y.id > x.id && y.hieuluc <= x.hieuluc) ? ' (đã bị thay)' : ' (chờ)'), x.noidung === null ? 'Về mặc định' : 'Sửa', goc(x.lydo), x.noidung === null || !D.sua ? '' : `<button data-nap="${v.muc}" data-id="${x.id}">Đưa vào ô sửa</button>`]), '')}</details>` : ''}`;
};
// Luu mot form thi ca trang ve lai: chu dang go do o form khac phai con, kem so phien ban luc bat dau go (nguoi khac vua luu thi may chu van bao 409, khong de len)
const oCua = f => [...f.elements].filter(o => o.name), khoaCua = f => f.dataset.van ? `${f.dataset.van}/${D.ngu}` : 'donvi';
function dangGo(xong) {
  return [...document.querySelectorAll('#donvi,form[data-van]')].filter(f => f !== xong && oCua(f).some(o => o.value !== o.defaultValue))
    .map(f => ({ khoa: khoaCua(f), ver: f.dataset.van ? D.van.find(x => x.muc === f.dataset.van).ver : D.verDonVi, verVi: D.van.find(x => x.muc === f.dataset.van)?.verVi, chu: Object.fromEntries(oCua(f).map(o => [o.name, o.value])) }));
}
function traLai(ds) {
  for (const f of document.querySelectorAll('#donvi,form[data-van]')) {
    const x = ds.find(y => y.khoa === khoaCua(f)); if (!x) continue;
    for (const o of oCua(f)) o.value = x.chu[o.name];
    if (f.dataset.van) Object.assign(D.van.find(y => y.muc === f.dataset.van), { ver: x.ver, verVi: x.verVi }); else D.verDonVi = x.ver;
  }
}
async function tai(xong, ngu = D?.ngu ?? 'vi') {
  let moi; try { moi = await api(`admin/vanban?ngu=${ngu}`); } catch (e) { return D && ngu !== D.ngu && e.status !== 401 ? bao(e.message, true) : loiTrang(e, true); } // doi tieng hong thi giu trang dang mo
  const giu = D ? dangGo(xong) : []; D = moi; const khoa = D.sua ? '' : 'disabled'; // vai chi xem
  $('trang').innerHTML = `<h2>Đơn vị vận hành</h2><form id="donvi" class="card">${Object.entries(D.truongTen).map(([k, t]) => `<label>${esc(t.ten)}<input name="${k}" maxlength="${t.max}" value="${esc(D.truong[k])}" ${khoa}></label>`).join('')}
    <p class="mo">Để trống thì trang không hiện dòng đó. Chỉ điền thông tin có thật.</p>${D.sua ? '<label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><div class="hang"><button class="main">Lưu thông tin</button></div>' : ''}</form>${nguHtml()}${D.van.map(vanHtml).join('')}`;
  traLai(giu);
  $('ngon').onchange = ev => {
    const n = ev.target.value; ev.target.value = D.ngu; // tai xong moi doi that
    if (!dangGo().some(x => x.khoa !== 'donvi') || confirm('Chữ đang gõ chưa lưu sẽ mất. Đổi sang tiếng khác?')) tai(null, n);
  };
  $('donvi').onsubmit = ev => {
    ev.preventDefault(); const e = ev.target.elements;
    lam(() => api('admin/vanban', { muc: 'donvi', ver: D.verDonVi, reason: e.reason.value, truong: Object.fromEntries(Object.keys(D.truongTen).map(k => [k, e[k].value])) }), 'Đã lưu thông tin đơn vị.', ev.target);
  };
  if (D.sua) for (const f of document.querySelectorAll('form[data-van]')) {
    const v = D.van.find(x => x.muc === f.dataset.van), e = f.elements, gui = them => ({ muc: v.muc, ngu: D.ngu, ver: v.ver, verVi: v.verVi, reason: e.reason.value, hieuluc: e.hieuluc.value, ...them });
    f.onsubmit = ev => { ev.preventDefault(); lam(() => api('admin/vanban', gui({ noidung: e.noidung.value })), 'Đã lưu phiên bản mới.', f); };
    f.querySelector('[data-macdinh]').onclick = () => confirm(D.ngu === 'vi' ? 'Đưa văn bản này về bản mặc định?' : 'Bỏ bản dịch đã sửa, dùng lại bản máy dịch?') && lam(() => api('admin/vanban/macdinh', gui({})), 'Đã đưa về mặc định.', f);
  }
  for (const b of document.querySelectorAll('[data-nap]')) b.onclick = () => {
    const x = D.van.find(v => v.muc === b.dataset.nap).lichSu.find(y => y.id === +b.dataset.id), o = document.querySelector(`[data-van="${b.dataset.nap}"] textarea`);
    o.value = x.noidung; o.scrollIntoView({ block: 'center' });
  };
}
tai();
