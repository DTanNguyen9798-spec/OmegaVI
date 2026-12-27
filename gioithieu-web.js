// Trang thanh vien: ma gioi thieu, cap bac, hoa hong. Moi phep tinh o may chu (gioithieu.js)
// Chua tu khai du 18 tuoi o sanh (app.js, omegavi_tuoi) thi ve sanh tra loi
try { if (localStorage.getItem('omegavi_tuoi') !== 'du') throw 0; } catch { document.documentElement.hidden = true; location.replace('index.html'); throw new Error('Chưa tự khai đủ 18 tuổi, về sảnh'); }
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LOAI = { cuoc: 'Cược', nhan: 'Chip quà', quanly: 'Thưởng quản lý', doanhso: 'Thưởng doanh số' };
const bang = (dau, dong, trong) => dong.length ? `<div class="wrap"><table><thead><tr>${dau.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${dong.map(d => `<tr>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="mo">${trong}</p>`;
// data-goc: ten nguoi, ma va duong dan giu nguyen, bo dich (g/en.js) khong dung toi
const goc = s => `<span data-goc>${esc(s)}</span>`;
const tyLe = ds => ds.map((x, i) => x ? `F${i + 1} ${x.toLocaleString('vi-VN')}%` : '').filter(Boolean).join(' · ');
async function api(path, body) {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}).catch(() => { throw new Error('Mất kết nối máy chủ.'); });
  const d = await r.json().catch(() => { throw new Error('Máy chủ đang bận'); }); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
// Chep vao bo nho tam; trang khong chay qua https (mang noi bo) thi dung cach cu
async function chep(nut, chu) {
  let ok = false;
  try { await navigator.clipboard.writeText(chu); ok = true; } catch {
    const o = Object.assign(document.createElement('textarea'), { value: chu }); document.body.append(o); o.select();
    try { ok = document.execCommand('copy'); } catch {} o.remove();
  }
  nut.textContent = ok ? 'Đã sao chép' : 'Không sao chép được, hãy bôi đen để chép';
}
// Mot cap: dieu kien, quyen loi dung nhu may chu tra, con thieu bao nhieu
function theCap(k, i, d) {
  const thieuF1 = Math.max(0, k.f1 - d.f1Du), thieuDs = Math.max(0, k.nhom - d.nhom);
  const tinh = i === d.cap ? '<p class="canh">Bạn đang ở cấp này</p>' : i < d.cap ? '<p class="mo">Bạn đã qua cấp này</p>'
    : thieuF1 || thieuDs ? `${thieuF1 ? `<p class="loi">Còn thiếu ${fmt(thieuF1)} F1 hoạt động</p>` : ''}${thieuDs ? `<p class="loi">Còn thiếu ${fmt(thieuDs)} doanh số nhóm</p>` : ''}` : '<p class="canh">Đã đủ điều kiện</p>';
  return `<div class="card"><b style="font-size:19px">${esc(k.ten)}</b>${tinh}
    <p class="mo">Điều kiện</p>${k.f1 || k.nhom ? `<p>Từ ${fmt(k.f1)} F1 hoạt động</p><p>Doanh số nhóm từ ${fmt(k.nhom)}</p>` : '<p>Không cần điều kiện</p>'}
    <p class="mo">Quyền lợi</p>${tyLe(k.cuoc) ? `<p class="mo">Hoa hồng trên cược</p><p><b>${tyLe(k.cuoc)}</b></p>` : '<p>Không có hoa hồng trên cược</p>'}
    ${tyLe(k.nhan) ? `<p class="mo">Hoa hồng trên chip quà</p><p><b>${tyLe(k.nhan)}</b></p>` : ''}${k.ql ? `<p>Thưởng quản lý ${k.ql.toLocaleString('vi-VN')}% hoa hồng của F1</p>` : ''}</div>`;
}
async function tai(bao = '') {
  try {
    const d = await api('gt/toi'), k = d.ds[d.cap], link = `${location.origin}/index.html?gt=${d.ma}`, moc = d.mocDs.find(m => d.dsThang < m.ds), n = d.nguon;
    const nguon = [...n.tang.map((so, i) => [`Từ F${i + 1}`, fmt(so)]), ['Thưởng quản lý', fmt(n.quanly)], ['Thưởng doanh số', fmt(n.doanhso)], ['<b>Tổng cộng</b>', `<b>${fmt(n.tong)}</b>`]];
    $('trang').innerHTML = `${bao ? `<p class="canh" role="status">${esc(bao)}</p>` : ''}${d.bat ? '' : '<p class="canh">Chương trình đang tạm dừng.</p>'}${d.khoa ? '<p class="canh">Hoa hồng của bạn đang bị khóa.</p>' : ''}
      <div class="card"><p class="mo">Mã giới thiệu của bạn</p><p class="ma" data-goc>${esc(d.ma)}</p><div class="hang"><button class="main" id="chepMa">Sao chép mã</button></div>
        <p class="mo">Đường dẫn mời</p><p data-goc style="overflow-wrap:anywhere">${esc(link)}</p><div class="hang"><button id="chepLink">Sao chép đường dẫn mời</button></div>${d.cha ? `<p class="mo"><span>Người giới thiệu bạn</span>: ${goc(d.cha)}</p>` : ''}</div>
      <div class="card so"><div><span>Tổng hoa hồng</span><b>${fmt(n.tong)}</b></div><div><span>Chờ nhận</span><b>${fmt(d.cho)}</b></div><div><span>Đã nhận</span><b>${fmt(d.daNhan)}</b></div><div><span>Cấp của bạn</span><b>${esc(k.ten)}</b></div></div>
      <div class="hang"><button class="main" id="nhan" ${d.cho && !d.khoa ? '' : 'disabled'}>Nhận ${fmt(d.cho)} chip</button></div>
      <p><a class="go" href="daily.html">Đại lý và mã khuyến mãi ›</a></p>
      <h2>Người bạn giới thiệu</h2>${bang(['Tên', 'Cược hợp lệ 30 ngày', 'Trạng thái', 'Hoa hồng bạn nhận'], d.f1.map(x => [goc(x.ten), fmt(x.ds), x.chua ? 'Chưa được tính vì cùng địa chỉ mạng' : x.hoatDong ? 'Hoạt động' : 'Chưa hoạt động', fmt(x.hh)]), 'Chưa có ai nhập mã của bạn.')}
      <h2>Hoa hồng theo nguồn</h2>${bang(['Nguồn', 'Chip'], nguon, '')}
      <h2>Đội của bạn trong 30 ngày</h2><div class="card so">${d.tang.map((s, i) => `<div><span>Tầng ${i + 1}</span><b>${fmt(s)}</b></div>`).join('')}<div><span>F1 hoạt động</span><b>${fmt(d.f1Du)}</b></div><div><span>Doanh số nhóm</span><b>${fmt(d.nhom)}</b></div></div>
      <h2>Các cấp bậc</h2><div class="luoi">${d.ds.map((x, i) => theCap(x, i, d)).join('')}</div>
      <p class="mo">F1 hoạt động là F1 cược hợp lệ từ ${fmt(d.f1Toi)} chip trong 30 ngày.</p><p class="mo">Lên cấp ngay khi đủ. Không còn đủ thì được giữ ${d.giuNgay} ngày rồi xuống một bậc.</p>
      <h2>Thưởng doanh số F1 trong tháng, cấp nào cũng được</h2><div class="card">${d.mocDs.map(m => `<p>Đạt ${fmt(m.ds)} thưởng ${fmt(m.thuong)} chip</p>`).join('') || '<p>Chưa có mốc thưởng.</p>'}<p class="mo">Doanh số F1 tháng này: ${fmt(d.dsThang)}</p>${moc ? `<p class="mo">Còn ${fmt(moc.ds - d.dsThang)} nữa đến mốc kế tiếp</p>` : ''}<p class="mo">Chỉ lấy mốc cao nhất đạt được, không cộng dồn.</p></div>
      <p class="mo">Tối đa ${fmt(d.tran.nguoiNgay)} chip mỗi ngày cho mỗi người.</p><p class="mo">Cả hệ thống tối đa ${fmt(d.tran.heThongNgay)} chip mỗi ngày.</p><p class="mo">Vượt trần thì phần dư có thể không được trả.</p><p class="mo">Mỗi khoản làm tròn xuống đến chip nguyên.</p><p class="mo">Chỉ tính cược ở bàn do máy chủ rút kết quả và chip quà sự kiện.</p><p class="mo">Hoa hồng chỉ là chip chơi, không đổi ra tiền.</p>
      <h2>Sổ hoa hồng</h2>${bang(['Ngày', 'Khoản', 'Từ', 'Tính trên', 'Chip'], d.so.map(x => [x.ngay, LOAI[x.loai], x.tang ? `F${x.tang} ${goc(x.tu)}` : '', fmt(x.goc), '+' + fmt(x.so)]), 'Chưa có khoản nào.')}`;
    $('chepMa').onclick = e => chep(e.target, d.ma);
    $('chepLink').onclick = e => chep(e.target, link);
    $('nhan').onclick = async () => {
      $('nhan').disabled = true;
      try {
        const s = await api('state'); if (!s.user) throw Object.assign(new Error('Phiên đã hết, hãy đăng nhập lại.'), { status: 401 });
        const r = await api('gt/nhan', { uid: s.user.id, ver: s.ver });
        await tai(`Đã nhận ${fmt(r.so)} chip vào ví.${r.con ? ` Còn ${fmt(r.con)} chip chờ nhận: hôm nay đã đủ mức, mai nhận tiếp.` : ''}`);
      } catch (e) { await tai(e.message); }
      $('trang').scrollIntoView({ block: 'start' }); // cau bao o dau trang
    };
  } catch (e) { $('trang').innerHTML = e.status === 401 ? '<p class="card">Hãy đăng nhập ở sảnh, mục Tính năng, rồi mở lại trang này.</p>' : `<p class="loi">${esc(e.message)}</p>`; }
}
tai();
