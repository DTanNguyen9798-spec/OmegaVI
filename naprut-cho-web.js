// Trang cho nap cua mot lenh: so tai khoan, so tien, ma chuyen khoan rieng. Tien ve thi tu quay ve trang nap. May chu giu moi con so va moi quyen (naprut.js)
const id = Number(new URLSearchParams(location.search).get('id'));
let uid = null, cuoi = '', quayVe = false;
// hien: chu hien thay cho v (nut chep van chep v), duoc dich; khong co thi hien nguyen v
const chep = (ten, v, hien) => `<div class="chep"><div><small>${ten}</small>${hien ? `<b>${esc(hien)}</b>` : `<b data-goc>${esc(v)}</b>`}</div><button type="button" data-chep="${esc(v)}">Chép</button></div>`;
function ve(l) {
  const cho = l.tt === 'cho';
  // Chi lenh con cho moi co huong dan chuyen; lenh da huy, het han, tu choi hay dang xem tay ma con hien thi nguoi choi chuyen nham
  $('trang').innerHTML = `<div class="card">${cho ? `${chep('Ngân hàng', l.tk.ten, l.tk.ten)}${chep('Số tài khoản giả', l.tk.so)}${chep('Số tiền (đồng)', String(l.tien), `${fmt(l.tien)} đ`)}${chep('Nội dung chuyển khoản (mã lệnh)', l.ma)}
    <p>Nhận ${fmt(l.chip)} chip khi tiền về đúng số tiền, đúng mã và đúng tài khoản.</p>
    <p class="mo">Ghi đúng số tiền và đúng mã, không thêm chữ nào khác. Sai một chỗ thì lệnh thành cần xem tay.</p>` : `<p><b>${fmt(l.tien)} đ</b> <span class="mo">${fmt(l.tt === 'cong' || l.tt === 'congKhac' ? l.nhan : l.chip)} chip</span></p><p class="mo">${goc(l.ma)} · ${esc(l.tk.ten)} ${esc(l.tk.so)}</p>`}
    <p>Trạng thái: <span class="tt ${l.tt}">${esc(l.ttTen)}</span></p>${l.lydo ? `<p class="mo"><span>Lý do từ chối</span>: ${goc(l.lydo)}</p>` : ''}
    ${cho ? `<p class="mo"><span>Hết hạn lúc</span>: ${gio(l.han)}</p><p class="mo">Lệnh vẫn còn khi bạn đi chơi tiếp; mở lại được ở mục Nạp, rút và VIP.</p>` : l.tt === 'cong' ? '' : '<p class="canh">Đừng chuyển tiền vào lệnh này nữa.</p>'}
    <div class="hang">${cho ? `<a href="nganhang.html?lenh=${l.id}" target="_blank" rel="noopener">Mở app ngân hàng giả lập</a>` : ''}<a href="naprut.html">Trở về</a>${cho ? '<button type="button" data-huy>Hủy lệnh</button>' : ''}</div></div>`;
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
