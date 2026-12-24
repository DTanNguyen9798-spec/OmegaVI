// Sanh ban DEV: muc diem danh, vong quay ghi va phat theo cau hinh quan tri (CFG.phat, phat-dev.js). LIVE khong nap tep nay.
(() => {
  const chu = n => n.toLocaleString('vi-VN'), cau = () => CFG.phat;
  const chuoiKe = () => w.day === day() ? w.streak : w.day === day(1) ? w.streak + 1 : 1;
  const mucNgay = n => cau()?.diemdanh.bat === false ? 0 : cau()?.diemdanh.muc[(Math.max(1, n) - 1) % 7] ?? DIEM_NGAY;
  const tat = () => cau()?.diemdanh.bat === false;
  // Chu "1.000 diem" ghi san o sanh: doi theo lan diem danh ke tiep
  const goc = new WeakMap();
  function sua(el) {
    if (!el) return;
    const g = goc.get(el), cu = g && el.textContent === g.moi ? g.cu : el.textContent;
    const moi = cu.replace(`${DIEM_NGAY_CHU} điểm`, tat() ? '(điểm danh đang tạm dừng)' : `${chu(mucNgay(chuoiKe()))} điểm`);
    goc.set(el, { cu, moi }); if (el.textContent !== moi) el.textContent = moi;
  }
  const chuSanh = () => document.querySelectorAll('.ticker span, [data-open=checkin] small').forEach(sua);
  // Banner diem danh va 6 o vong quay: sua tai cho cac mang cua app.js
  const banner = BANNERS.find(b => b[0] === 'checkin'), chuBanner = banner?.[2];
  function ap() {
    if (banner) banner[2] = tat() ? 'Điểm danh đang tạm dừng' : chuBanner.replace(DIEM_NGAY_CHU, chu(mucNgay(chuoiKe())));
    const v = cau()?.vongquay; if (v) PRIZES.splice(0, PRIZES.length, ...v.muc);
  }
  const doi = applyCfg; applyCfg = c => { CFG = c; ap(); doi(c); chuSanh(); };

  const checkin = views.checkin;
  views.checkin = () => {
    checkin();
    if (!cau()) return;
    const k = chuoiKe(), dau = Math.floor((Math.max(1, k) - 1) / 7) * 7;
    document.querySelectorAll('.week b').forEach((b, i) => { b.textContent = chu(mucNgay(dau + i + 1)); });
    const nut = $('act'); if (!nut || w.day === day()) return;
    nut.textContent = tat() ? 'Điểm danh đang tạm dừng' : `Nhận ${chu(mucNgay(k))} điểm`; nut.disabled = tat();
    // Khach (khong tai khoan): vi nam o trinh duyet, cong dung muc dang ghi. Co tai khoan thi may chu cong (g/net.js)
    if (!window.taiKhoan?.nguoi()) nut.onclick = () => {
      if (w.day === day() || tat()) return;
      const n = chuoiKe(); w.streak = n; w.day = day(); w.free += mucNgay(n); save(); beep(520, 660, 780); lobby(); views.checkin();
    };
  };
  const spin = views.spin;
  views.spin = () => {
    spin();
    if (cau()?.vongquay.bat !== false) return;
    const nut = $('act'); nut.disabled = true; nut.onclick = null; $('out').textContent = 'Vòng quay đang tạm dừng';
  };
  const veSanh = lobby; lobby = () => { veSanh(); chuSanh(); };
  new MutationObserver(() => document.querySelectorAll('[data-open=checkin] small').forEach(sua)).observe(document.getElementById('body'), { childList: true, subtree: true });
  ap(); drawBanner(); chuSanh();
})();
