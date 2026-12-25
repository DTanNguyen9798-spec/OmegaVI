// Quan tri duyet yeu cau dat lai mat khau. Moi quyen o may chu (khoiphuc.js)
const TT = { cho: 'Chờ duyệt', duyet: 'Đã duyệt', tuchoi: 'Từ chối', xong: 'Đã đặt lại', huy: 'Đã hủy' };
async function tai() {
  try {
    const d = await api('admin/kp');
    $('trang').innerHTML = `<p class="mo">Duyệt xong khách phải chờ ${fmt(d.choGio)} giờ. "Bị chiếm" thì khóa ngay mật khẩu cũ và đăng xuất mọi máy cho tới khi khách đặt mật khẩu mới bằng phiếu; chỉ khỏi chờ khi khách khai đúng số điện thoại đã lưu từ 7 ngày trước. Có thể có người báo giả để khóa người khác: chưa chắc thì đừng chọn.</p>`
      + (d.khoa.length ? '<h2>Đang khóa vì báo bị chiếm</h2>' + bang(['Tài khoản', 'Khóa lúc', 'Người duyệt', ''], d.khoa.map(k => [`${goc(k.name)} (#${k.pid})`, gio(k.at), goc(k.ai), `<button data-mo="${k.pid}">Báo giả: mở lại mật khẩu cũ</button>`]), '') : '') + bang(['Số', 'Tài khoản', 'Hồ sơ', 'Khách mô tả', 'Trạng thái', ''], d.ds.map(y => [
      `#${y.id}<br>${gio(y.luc)}`, `${goc(y.name)} (#${y.pid})${y.locked ? ' · khóa' : ''}${y.khoa ? ' · <span class="loi">đang khóa vì bị chiếm</span>' : ''}`,
      `tạo ${gio(y.created)}<br>dùng lần cuối ${gio(y.seen)}<br>SĐT: ${y.sdt === null ? 'không đối chiếu được' : y.sdt ? 'khớp' : '<span class="loi">không khớp</span>'}${y.sdt && !y.sdtTin ? ' (chưa đủ tin: số mới lưu, hoặc có từ trước lần bị chiếm)' : ''}<br>${fmt(y.soYc)} yêu cầu${y.conDung ? '<br><span class="loi">Vẫn có hoạt động sau khi gửi</span>' : ''}`,
      goc(y.nd), `${TT[y.tt]}${y.ai ? ' · ' + goc(y.ai) : ''}${y.tt === 'duyet' ? '<br>dùng từ ' + gio(y.tu) : ''}`,
      y.tt === 'cho' ? `<button data-x="1" data-id="${y.id}">Duyệt</button> <button data-x="2" data-id="${y.id}">Duyệt: bị chiếm, khóa mật khẩu cũ</button> <button data-x="0" data-id="${y.id}">Từ chối</button>` : y.tt === 'duyet' ? `<button data-x="0" data-id="${y.id}">Thu hồi</button>` : '']), 'Chưa có yêu cầu nào.');
    document.querySelectorAll('[data-mo]').forEach(b => b.onclick = async () => {
      const reason = prompt('Người đang biết mật khẩu cũ sẽ vào lại được, phiếu đã duyệt bị thu hồi. Lý do (ghi vào nhật ký):'); if (!reason) return;
      try { await api('admin/kp/mo', { pid: +b.dataset.mo, reason }); await tai(); bao('Đã mở lại.'); } catch (e) { bao(e.message, true); }
    });
    document.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => {
      const reason = prompt('Lý do (ghi vào nhật ký):'); if (!reason) return;
      try { await api('admin/kp/xu', { id: +b.dataset.id, duyet: b.dataset.x !== '0', chiem: b.dataset.x === '2', reason }); await tai(); bao('Đã ghi.'); } catch (e) { bao(e.message, true); }
    });
  } catch (e) { loiTrang(e, true); }
}
tai();
