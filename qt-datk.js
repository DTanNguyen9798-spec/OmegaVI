// Quan tri xem dau hieu nhieu tai khoan, thong dong va khoa thuong. Moi phep tinh o may chu (datk.js). esc, GAMES: config.js
const $ = id => document.getElementById(id);
const MUC = { cao: 'Cao', vua: 'Vừa', thap: 'Thấp' };
async function api(path, body) {
  let r, d;
  try {
    r = await fetch('/api/admin/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    d = await r.json();
  } catch { throw new Error('Không nối được máy chủ. Kiểm tra node dev.js còn chạy không.'); }
  if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; if (t) $('bao').scrollIntoView({ block: 'nearest' }); };
const so = n => Math.round(n).toLocaleString('vi-VN'), pt = v => (v * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%', giay = ms => (ms / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' giây';
const lucVi = t => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }), tenTro = id => GAMES.find(g => g.id === id)?.name ?? id;
const nhanDinh = {
  lien: d => `Chơi liền ${so(d.dai / 36e5)} giờ từ ${lucVi(d.tu)}, ${so(d.lan)} lần bấm, không lần nào nghỉ đủ 10 phút.`,
  thuc: d => `Suốt ${so(d.dai / 36e5)} giờ từ ${lucVi(d.tu)} không có quãng nghỉ nào đủ 3 giờ để ngủ (${so(d.lan)} lần bấm).`,
  deu: d => `${tenTro(d.tro)}: ${pt(d.phan)} trong ${so(d.n)} quãng nghỉ giữa hai ván dài gần y hệt nhau, khoảng ${giay((d.tu + d.den) / 2)}, lệch không quá 0,06 giây. Người bấm tay thường lệch nhiều hơn.`,
  duoi: d => `${tenTro(d.tro)}: ${so(d.n)} ván mà không lần nào ngập ngừng lâu. Thường nghỉ ${giay(d.giua)}, 99% số lần không quá ${giay(d.lau)}. Người thật thỉnh thoảng dừng lâu hơn hẳn.`,
};
function thangChu(d) {
  const p = d.p < 1e-9 ? 'dưới 1 phần tỷ' : `không quá 1 phần ${so(1 / d.p)}`;
  return `${d.tro ? tenTro(d.tro) : 'Cộng mọi trò'}: ${so(d.n)} ván, đặt ${so(d.dat)} chip, nhận lại ${so(d.nhan)} (${pt(d.nhan / d.dat)}). Đúng luật thì trung bình chỉ nhận lại nhiều nhất khoảng ${so(d.cho)}; người này hơn ${so(d.nhan - d.cho)} chip, còn may rủi thường chỉ làm lệch cỡ ${so(d.lech)} chip.${d.deu > 0 ? ` Coi mỗi ván như nhau thì trung bình mỗi ván hơn ${pt(d.deu)} mức đặt.` : ''} Nếu mọi người chơi thật, khả năng có ai trong lượt soi này may đến vậy là ${p}.`;
}
const nghiHtml = (ds, chu) => ds.map(n => `<div class="card"><div class="hang"><b>${esc(n.ten)} (#${n.id})</b>${nut(n.id, n.khoa)}</div>${n.dau.map(d => `<p>${d.muc === 'cao' ? '<b class="loi">Mức Cao.</b> ' : ''}${esc(chu(d))}</p>`).join('')}</div>`).join('');
// Phan nay may chu tinh lau hon nen tai rieng, khong bat phan tren cho
async function taiNghi() {
  try {
    const d = await api('datk/nghi');
    $('nghi').innerHTML = `<p class="mo">Soi ${so(d.van)} dòng ván của ${so(d.nguoi)} người trong ${d.ngay} ngày, lúc ${lucVi(d.luc)}. Chỉ là dấu hiệu: không tự khóa, không trừ chip.</p>
      <h2>Nghi máy chơi hộ</h2><p class="mo">Không tính các trò có Tự quay và bắn cá, vì đó là tính năng của game. Hai người thay nhau chơi một tài khoản cũng có thể bị nêu.</p>${nghiHtml(d.may, x => nhanDinh[x.ma](x)) || '<p class="mo">Chưa thấy ai.</p>'}
      <h2>Thắng quá may</h2><p class="mo">Không tính Tiến Lên, Đếm Lá, Phỏm, Liêng, Xì Dách, vì người chơi giỏi thắng được thật. Trúng một giải lớn không bị nêu.</p>${nghiHtml(d.thang, thangChu) || '<p class="mo">Chưa thấy ai.</p>'}`;
    ganNut($('nghi'));
  } catch (e) { $('nghi').innerHTML = e.status === 401 ? '' : `<p class="loi">${esc(e.message)}</p>`; }
}
function ganNut(o) {
  for (const x of o.querySelectorAll('[data-id]')) x.onclick = async () => {
    const reason = prompt('Lý do (3 đến 200 ký tự):', ''); if (!reason) return;
    try { await api('datk/khoa', { id: +x.dataset.id, khoa: !!x.dataset.k, reason }); bao('Đã lưu.'); tai(); taiNghi(); } catch (e) { bao(e.message, true); }
  };
}
const nut = (id, khoa) => `<button data-id="${id}" data-k="${khoa ? '' : 1}">${khoa ? 'Mở thưởng' : 'Khóa thưởng'}</button>`;
async function tai() {
  try {
    const d = await api('datk');
    $('trang').innerHTML = `<p class="mo">Đây là dấu hiệu, chưa phải kết luận: cùng nhà, cùng quán cũng cùng mạng. Trang không tự trừ chip. Khóa thưởng chặn quà, mã, điểm danh, vòng quay và nhận hoa hồng. Hoa hồng vẫn cộng dồn trong lúc khóa; chuỗi điểm danh và quà hết hạn trong lúc khóa thì mất, nên chỉ khóa khi đã xem kỹ.</p>
      <h2>Vụ nghi (30 ngày)</h2>${d.vu.map(v => `<div class="card"><b class="${v.muc === 'cao' ? 'loi' : ''}">Mức ${MUC[v.muc]}</b><p>${v.lyDo.map(esc).join(' · ')}</p>${v.hoaHong ? `<p>Hoa hồng đã ghi giữa những người này: ${v.hoaHong.toLocaleString('vi-VN')} chip</p>` : ''}${v.nguoi.map(n => `<div class="hang"><span>${esc(n.ten)} (#${n.id})</span>${nut(n.id, n.khoa)}</div>`).join('')}</div>`).join('') || '<p class="mo">Chưa thấy vụ nào.</p>'}
      <h2>Đang khóa thưởng</h2>${d.khoa.map(k => `<div class="hang"><span>${esc(k.ten)} (#${k.id}) · ${esc(k.ai)}: ${esc(k.lydo)}</span>${nut(k.id, true)}</div>`).join('') || '<p class="mo">Không có ai.</p>'}`;
    ganNut($('trang'));
  } catch (e) {
    if (e.status === 401) $('trang').innerHTML = '<p class="card">Hãy đăng nhập ở trang quản trị rồi mở lại trang này.</p>';
    else { $('trang').textContent = ''; bao(e.message, true); }
  }
}
tai(); taiNghi();
