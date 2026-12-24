// Quan tri duyet yeu cau dat lai mat khau. Moi quyen o may chu (khoiphuc.js)
const TT = { cho: 'Chờ duyệt', duyet: 'Đã duyệt', tuchoi: 'Từ chối', xong: 'Đã đặt lại', huy: 'Đã hủy' };
async function tai() {
  try {
    const d = await api('admin/kp');
    $('trang').innerHTML = `<p class="mo">Duyệt xong khách phải chờ ${fmt(d.choGio)} giờ, trừ tài khoản bị chiếm.</p>` + bang(['Số', 'Tài khoản', 'Hồ sơ', 'Khách mô tả', 'Trạng thái', ''], d.ds.map(y => [
      `#${y.id}<br>${gio(y.luc)}`, `${goc(y.name)} (#${y.pid})${y.locked ? ' · khóa' : ''}`,
      `tạo ${gio(y.created)}<br>dùng lần cuối ${gio(y.seen)}<br>SĐT: ${y.sdt === null ? 'không đối chiếu được' : y.sdt ? 'khớp' : '<span class="loi">không khớp</span>'}<br>${fmt(y.soYc)} yêu cầu${y.conDung ? '<br><span class="loi">Vẫn có hoạt động sau khi gửi</span>' : ''}`,
      goc(y.nd), `${TT[y.tt]}${y.ai ? ' · ' + goc(y.ai) : ''}${y.tt === 'duyet' ? '<br>dùng từ ' + gio(y.tu) : ''}`,
      y.tt === 'cho' ? `<button data-x="1" data-id="${y.id}">Duyệt</button> <button data-x="2" data-id="${y.id}">Duyệt: bị chiếm, không chờ</button> <button data-x="0" data-id="${y.id}">Từ chối</button>` : y.tt === 'duyet' ? `<button data-x="0" data-id="${y.id}">Thu hồi</button>` : '']), 'Chưa có yêu cầu nào.');
    document.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => {
      const reason = prompt('Lý do (ghi vào nhật ký):'); if (!reason) return;
      try { await api('admin/kp/xu', { id: +b.dataset.id, duyet: b.dataset.x !== '0', chiem: b.dataset.x === '2', reason }); await tai(); bao('Đã ghi.'); } catch (e) { bao(e.message, true); }
    });
  } catch (e) { loiTrang(e, true); }
}
tai();
