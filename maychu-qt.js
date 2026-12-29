// Trang Cau hinh may chu, chi ban DEV (dev.js THEM) va chi Chu (dev/phanquyen-dev.js). Doc, kiem, ghi tep may-chu.json do cauhinh-may.js lam.
const TEP = { '/qt-cauhinh.html': 'qt-cauhinh.html', '/qt-cauhinh.js': 'qt-cauhinh.js' };
// Dang bao tri thi khong nhan nap, mua moi. Gui lap mot lenh da xong (trung) van tra ket qua cu
const NAP_MOI = ['POST /api/nr/nap', 'POST /api/nr/chuyen', 'POST /api/nr/the', 'POST /api/ch/mua', 'POST /api/dt/mua', 'POST /api/dev/nap'];
// Muc co trong tep nhung ban DEV hay ma hien nay khong dung toi
const KHONG_DUNG = { tenMien: 'Bản DEV không dùng, chỉ bản LIVE đọc.', https: 'Bản DEV không dùng, chỉ bản LIVE đọc.', proxy: 'Bản DEV không dùng, chỉ bản LIVE đọc.', cdn: 'Chưa áp dụng: máy chủ mới chỉ nhận và giữ giá trị này.' };

function gan({ Err, store, admin, reason, mayChu, baoTri }) {
  const goi = fn => { try { return fn(); } catch (e) { if (e instanceof Err || e.code) throw e; throw new Err(e.ma ?? 400, e.message); } }; // e.code: loi o dia, de may chu ghi log
  const trang = () => { const t = mayChu.trang(); return { ...t, muc: t.muc.map(x => ({ ...x, ghiChu: KHONG_DUNG[x.k] })) }; };
  return {
    routes: {
      'GET /api/admin/maychu': admin(trang),
      'POST /api/admin/maychu': admin(c => {
        const lyDo = reason(c), { doi, ver } = c.body; if (doi === null || typeof doi !== 'object' || Array.isArray(doi)) throw new Err(400, 'Dữ liệu không hợp lệ');
        goi(() => mayChu.luu(doi, ver, ds => store.audit(c.admin.name, 'Đổi cấu hình máy chủ', `${ds.map(x => `${x.ten}: ${JSON.stringify(x.cu)} → ${JSON.stringify(x.moi)}`).join('; ')}. Lý do: ${lyDo}`)));
        return trang();
      }),
    },
    // Lenh cua nguoi choi chay trong mot giao dich: nem loi sau khi chay thi moi thay doi deu huy
    boc(routes) { for (const d of NAP_MOI) { const r = routes[d], fn = r?.fn; if (fn) routes[d] = { ...r, fn: c => { const ra = fn(c); if (ra?.trung !== true) baoTri(); return ra; } }; } },
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'admin.html' ? d.replace('<a href="index.html">', () => '<a href="qt-cauhinh.html">Cấu hình máy chủ</a><a href="index.html">') : d,
    dong() {},
  };
}
module.exports = { gan, NAP_MOI };
