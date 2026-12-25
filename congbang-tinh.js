// Phep tinh "tu kiem ket qua", dung chung cho may chu (congbang.js) va trang cua nguoi choi (dev/toi.js).
// So thu i cua van: HMAC-SHA256(khoa = hat may chu, thu "hatKhach:i:k"), lay 6 byte dau; roi vao phan du thi tang k cho khoi lech.
(function (G) {
  const NHA = 2 ** 48;
  const thu = (hatKhach, i, k) => `${hatKhach}:${i}:${k}`;
  function chon(b, n) { let x = 0; for (let j = 0; j < 6; j++) x = x * 256 + b[j]; return x < NHA - NHA % n ? x % n : null; }
  // luu: { c, h } trinh duyet ghi luc dat (localStorage 'ov_camket'). null: van bi ep hay da hoan, khong co ket qua nao de doi chieu
  function doiChieu(luu, b) {
    const c = b.congBang;
    if (c.trangThai === 'ep' || c.trangThai === 'hoan') return null;
    return !luu ? 'khong_luu' : c.camKet === luu.c && (b.live ? (c.hatCuaBan ?? '').split('.').includes(luu.h) : c.hatKhach === luu.h) ? 'khop' : 'khac';
  }
  const api = { thu, chon, doiChieu };
  if (typeof module !== 'undefined') module.exports = api; else G.congBangTinh = api;
})(globalThis);
