// Trang cho nap cua mot lenh: so tai khoan, so tien, ma chuyen khoan rieng. Tien ve thi tu quay ve trang nap. May chu giu moi con so va moi quyen (naprut.js)
const id = Number(new URLSearchParams(location.search).get('id'));
let uid = null, cuoi = '', quayVe = false;
const chep = (ten, v) => `<div class="chep"><div><small>${ten}</small><b data-goc>${esc(v)}</b></div><button type="button" data-chep="${esc(v)}">Chép</button></div>`;
function ve(l) {
  const cho = l.tt === 'cho';
  $('trang').innerHTML = `<div class="card">${chep('Ngân hàng', l.tk.ten)}${chep('Số tài khoản giả', l.tk.so)}${chep('Số tiền (đồng)', String(l.tien))}${chep('Nội dung chuyển khoản (mã lệnh)', l.ma)}
    <p>Nhận <b>${fmt(l.chip)} chip</b> khi tiền về đúng số tiền, đúng mã và đúng tài khoản.</p>
    <p class="mo">Ghi đúng số tiền và đúng mã, không thêm chữ nào khác. Sai một chỗ thì lệnh thành cần xem tay.</p>
    <p>Trạng thái: <span class="tt ${l.tt}">${esc(l.ttTen)}</span></p>
    <p class="mo">Hết hạn lúc ${gio(l.han)}. Lệnh vẫn còn khi bạn đi chơi tiếp; mở lại được ở mục Nạp, rút và VIP.</p>
    <div class="hang"><a href="nganhang.html?lenh=${l.id}" target="_blank" rel="noopener">Mở app ngân hàng giả lập</a><a href="naprut.html">Trở về</a>${cho ? '<button type="button" data-huy>Hủy lệnh</button>' : ''}</div></div>`;
  document.querySelectorAll('[data-chep]').forEach(b => { b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.chep); bao('Đã chép.'); } catch { bao('Hãy tự chép.', true); } }; });
  const huy = document.querySelector('[data-huy]'); if (huy) huy.onclick = async () => { try { await api('nr/lenh/huy', { uid, id }); bao('Đã hủy lệnh.'); await tai(true); } catch (x) { bao(x.message, true); } };
}
async function tai(het) {
  try {
    if (uid === null) uid = (await api('nr')).uid;
    const l = (await api('nr/lenh', { uid, id })).lenh, s = JSON.stringify(l);
    if (s === cuoi && !het) return; cuoi = s;
    if (l.tt === 'cong' && !quayVe) { quayVe = true; bao('Tiền đã về. Đang quay về trang nạp.'); setTimeout(() => location.replace(`naprut.html?da=${id}`), 1200); }
    ve(l);
  } catch (e) { if (het || e.status === 401) loiTrang(e); else bao(e.message, true); }
}
if (!Number.isSafeInteger(id)) bao('Không có lệnh nạp này.', true); else { tai(true); setInterval(() => { if (!document.hidden && !quayVe) tai(); }, 3000); }
