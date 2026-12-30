// CHI BAN DEV (MOPHONG_CHI_DEV): hai cong tac trong trang quan tri. Quyen kiem o may chu (dev/phanquyen-dev.js). KHONG DUOC LEN LIVE.
(() => {
  const nav = document.createElement('button'); nav.dataset.page = 'mophong'; nav.textContent = 'Hũ số, suýt trúng (DEV)';
  document.querySelector('nav [data-page="hu"]').after(nav);
  TRANG_CAN.mophong = 'GET mophong';
  O_NHAP.push(['[data-mp]', 'POST mophong']);
  const o = (k, bat, ten, ta) => `<p><label class="check"><input type="checkbox" data-mp="${k}"${bat ? ' checked' : ''}>${ten}</label><br><small>${ta}</small></p>`;
  pages.mophong = async () => {
    const d = await api('mophong');
    return `<div class="head"><h2>Hiệu ứng mô phỏng để nghiên cứu</h2></div><p class="luu-y">Chỉ có ở bản DEV, không được đưa lên LIVE. Chỉ đổi hình: không đổi kết quả, số chip trả, sổ chip, hũ thật hay tỉ lệ. Trang đang mở nhận thay đổi sau vài giây.</p>
      ${o('hu', d.hu, 'Hũ nhảy số mô phỏng', 'Biển số lớn tăng liên tục ở sảnh và trong các trò quay. Số này không phải hũ thật, không ai nhận được.')}
      ${o('suyt', d.suyt, 'Suýt trúng', 'Khi một ván không trả chip nào: cột cuối dừng chậm, hình lớn trượt sát dòng (khoảng một nửa số ván thua). Kết quả giữ nguyên.')}`;
  };
  document.addEventListener('change', async e => {
    const k = e.target.dataset?.mp; if (!k) return;
    try { await api('mophong', { [k]: e.target.checked }); note('Đã lưu.'); } catch (x) { note(x.message); await render(); }
  });
})();
