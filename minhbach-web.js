// Trang minh bach cua nguoi choi. Moi so do may chu tinh (minhbach.js); trang chi trinh bay
const pt = (v, le = 2) => `${v.toLocaleString('vi-VN', { minimumFractionDigits: le, maximumFractionDigits: le })}%`;
const hep = ([a, b], le = 2) => a === b ? pt(a, le) : `${pt(a, le)} – ${pt(b, le)}`;
const ngay = s => goc(s.split('-').reverse().join('/'));
const KHONG = {
  xidach: 'Kết quả phụ thuộc lúc bạn rút hay dừng nên không có một con số chung.',
  demla: 'Bài đối kháng: kết quả do lá bài và cách đánh. Phế 5% tính trên số chip người nhất thu được.',
  khac: 'Bài đối kháng: kết quả do lá bài và cách đánh. Người thắng nhận 95% tổng cược.',
};
const LOAI = { chung: 'Mức chung', hu: 'Nổ hũ', phao: 'Pháo' };
function muc(x, v, macDinh) {
  if (x.loai === 'phao') return `<span>Giá</span> x${v.gia.toLocaleString('vi-VN')}<br><span>Bắt</span> x${v.bat.toLocaleString('vi-VN')}<br><span>Phí</span> ${fmt(v.phi)}`;
  if (x.loai === 'hu') return v ? `<span>${fmt(v.x)} lần, cơ hội 1/${fmt(v.n)}</span>` : '<span>Tắt</span>';
  if (v !== null) return pt(v);
  return x.loai === 'ca' ? '<span>Theo mức chung</span>' : `<span>Mặc định</span><br>${hep(macDinh)}`;
}
const o = (ten, v, chu) => `<div><span>${ten}</span>${chu ? `<p>${v}</p>` : `<b style="font-size:19px;white-space:nowrap">${v}</b>`}</div>`;
function doDuoc(d) {
  if (d.thieu) return o('Đo được', d.thieu === 'van' ? 'Chưa đủ ván để công bố' : 'Chưa đủ người chơi để công bố', true);
  return o('Đo được', pt(d.tiLe, 1)) + o('Khoảng sai số 95%', d.khoang ? hep(d.khoang, 1) : 'Không tính được: các ván trả y như nhau.', !d.khoang) + o('Số ván', `${fmt(d.van)}+`);
}
function the(g) {
  const ghi = [
    g.cua?.some(([t]) => t.includes('mỗi bước')) && 'Mức công bố tính cho từng bước. Ván đi nhiều bước thì tỉ lệ của cả ván thấp hơn.',
    g.hu && `Nổ hũ: cơ hội 1/${fmt(g.hu.n)} nhận thêm ${fmt(g.hu.x)} lần số chip đã đặt. Trung bình cộng thêm ${pt(g.hu.them)}, chưa nằm trong mức công bố nhưng có trong số đo được. Bàn Casino Live cùng tên áp cùng mức nổ hũ này.`,
    g.phao && `Pháo: ${hep(g.phao.muc)}, chưa trừ phí đổi ${fmt(g.phao.phi)} chip. Phí này tính vào chip đặt nên tỉ lệ đo được có thể thấp hơn mức công bố.`,
  ].filter(Boolean);
  return `<section class="card" data-tro="${esc(g.id)}"><h2 style="margin-top:0">${esc(g.ten)}</h2>
    <div class="so" style="grid-template-columns:repeat(auto-fit,minmax(135px,1fr))">${g.chinh ? o('Đang công bố', hep(g.muc)) : o('Đang công bố', 'Không có mức công bố', true)}${doDuoc(g.do)}</div>
    ${g.chinh ? '' : `<p>Trò này không chỉnh được tỉ lệ trả.</p><p class="mo">${KHONG[g.id] ?? KHONG.khac}</p>`}
    ${g.do.tu ? `<p class="mo"><span>Đo từ ngày</span> ${ngay(g.do.tu)}</p>` : ''}${ghi.map(x => `<p class="mo">${x}</p>`).join('')}
    ${g.cua?.length === 1 ? `<p class="mo">${esc(g.cua[0][0])}</p>` : ''}
    ${g.cua?.length > 1 ? `<details><summary>Mức công bố từng cửa</summary>${bang(['Cửa', 'Tỉ lệ trả'], g.cua.map(([t, v]) => [esc(t), pt(v)]))}</details>` : ''}
    ${g.suN ? `<details><summary>Lịch sử đổi tỉ lệ</summary>${bang(['Ngày', 'Mục', 'Cũ', 'Mới'], g.su.map(x => [ngay(x.ngay), LOAI[x.loai] ?? esc(x.con), muc(x, x.cu, g.macDinh), muc(x, x.moi, g.macDinh)]))}${g.suN > g.su.length ? `<p class="mo">Chỉ hiện ${g.su.length} lần đổi gần nhất.</p>` : ''}</details>` : '<p class="mo">Chưa đổi tỉ lệ lần nào.</p>'}</section>`;
}
const gon = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
async function tai() {
  try {
    const d = await api('minhbach');
    $('trang').innerHTML = `<details class="card"><summary><b>Cách đọc các con số</b></summary>
      <p>Đang công bố: mức tính bằng công thức từ luật và bảng trả của trò, áp dụng như nhau cho mọi người, trừ tài khoản có tỉ lệ trả riêng hoặc đang nhận khuyến mãi nạp có giảm tỉ lệ trả. Người đó thấy tỉ lệ thật của mình ngay dưới luật của trò. Trò có nhiều cửa thì ghi mức thấp nhất và cao nhất.</p>
      <p>Đo được: tổng chip trả chia tổng chip đặt của các ván đã xong trong ${d.ngay} ngày gần nhất, kể từ lần đổi tỉ lệ gần nhất.</p>
      <p>Khoảng sai số 95%: tính từ độ chênh thật giữa các ván. Khoảng rộng nghĩa là số đo còn dao động nhiều. Trò có giải lớn hiếm gặp thì sai số thật có thể rộng hơn.</p>
      <p>Cứ khoảng 20 trò thì có 1 trò mà tỉ lệ thật nằm ngoài khoảng, chỉ do ngẫu nhiên. Đo được cao hay thấp không cho biết ván tới thắng hay thua.</p>
      <p>Dưới ${fmt(d.nguong)} ván, hoặc tiền cược dồn vào quá ít ván, thì ghi chưa đủ ván. Dưới 3 người chơi, hoặc một người chiếm quá nửa số ván hay tiền cược, thì ghi chưa đủ người chơi. Số ván làm tròn xuống hàng trăm. Không tính tài khoản máy, tài khoản thử, ván bị ép kết quả và ván có tỉ lệ trả khác mức chung. Ở Casino Live, mỗi ván của bàn tính là một ván. Ở phòng chơi chung, chỉ tính ván có đúng một người chơi thật. Ván có từ hai người thật thì chip chạy giữa họ với nhau nên không tính.</p></details>
      <p class="mo"><span>Số liệu lúc</span> ${gio(d.luc)}</p><label>Tìm trò<input id="tim" type="search" autocomplete="off"></label>
      ${d.tro.map(the).join('')}<p id="trong" class="mo" hidden>Không tìm thấy trò nào.</p>`;
    $('tim').oninput = () => { const k = gon($('tim').value.trim()); let n = 0; for (const e of document.querySelectorAll('[data-tro]')) { e.hidden = !gon(e.querySelector('h2').textContent).includes(k); n += !e.hidden; } $('trong').hidden = n > 0; };
  } catch (e) { loiTrang(e); }
}
tai();
