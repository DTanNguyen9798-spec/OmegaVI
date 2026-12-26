// Gui canh bao ra ngoai qua webhook. TAT mac dinh: chi gui khi may-chu.env co CANH_BAO_URL. server.js noi vao pt.bao().
// Chi gui LOAI canh bao va muc do. Ten nguoi choi, ten quan tri, IP, so chip o lai trong may chu (xem o muc Bao ve).
const LOAI = { do_mat_khau: 'Có thể đang bị dò mật khẩu', dang_ky: 'Đăng ký mới bất thường', thang: 'Có người thắng lớn bất thường', nhat_ky: 'Nhật ký quản trị bị đứt', du_phong: 'Quản trị dùng mã dự phòng', hai_sai: 'Sai mã xác thực quản trị', ip_moi: 'Quản trị đăng nhập từ địa chỉ lạ', do_qt: 'Có người dò tài khoản quản trị', chinh_lon: 'Lệnh cộng trừ chip lớn', tat_2lop: 'Xác thực hai lớp vừa bị tắt', tao_qt: 'Vừa có tài khoản quản trị mới', sao_luu: 'Sao lưu có vấn đề', may_nghi: 'Máy nghĩ bài đang chậm', may_nghi_ban: 'Máy nghĩ bài đang từ chối lượt', thu: 'Tin thử' };

// Chi https; http chi cho may nay (de thu). Sai thi nem loi ngay luc khoi dong
function kiemUrl(url) {
  if (!url) return '';
  let u; try { u = new URL(url); } catch { throw new Error('CANH_BAO_URL không phải địa chỉ hợp lệ.'); }
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname))) throw new Error('CANH_BAO_URL phải bắt đầu bằng https://');
  return u.href;
}
// Tra ve null khi tat. gui(ma, nang) khong bao gio nem loi, tra ve true neu gui duoc. Khong in URL ra: URL webhook thuong chua khoa
function taoGui(url, { goi = fetch, toiDa = 20, log = console, gio = Date.now } = {}) {
  if (!(url = kiemUrl(url))) return null;
  let cua = { het: 0, n: 0 };
  return async (ma, nang) => {
    const t = gio(); if (cua.het <= t) cua = { het: t + 36e5, n: 0 };
    if (cua.n >= (nang ? toiDa : toiDa / 2)) return false; // tin thuong chi duoc nua so tin, de ke pha khong lam het cho cua tin gap
    cua.n++;
    const goc = String(ma).split(':')[0], chu = `[OmegaVI]${nang ? ' GẤP:' : ''} ${LOAI[goc] ?? 'Cảnh báo'}. Mở trang quản trị, mục Bảo vệ để xem.`;
    try {
      const r = await goi(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: chu, content: chu }), redirect: 'error', signal: AbortSignal.timeout(5000) });
      if (!r.ok) log.error(`Gửi cảnh báo ra ngoài không được: mã ${r.status}.`);
      return r.ok;
    } catch (e) { log.error(`Gửi cảnh báo ra ngoài không được: ${e.name}.`); return false; }
  };
}
module.exports = { taoGui, kiemUrl, LOAI };
