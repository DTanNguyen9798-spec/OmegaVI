// Phep tinh "tu kiem ket qua", dung chung cho may chu (dev/congbang.js) va trang cua nguoi choi (dev/toi.js).
// So thu i cua van: HMAC-SHA256(khoa = hat may chu, thu "hatKhach:i:k"), lay 6 byte dau; roi vao phan du thi tang k cho khoi lech.
(function (G) {
  const NHA = 2 ** 48;
  const thu = (hatKhach, i, k) => `${hatKhach}:${i}:${k}`;
  function chon(b, n) { let x = 0; for (let j = 0; j < 6; j++) x = x * 256 + b[j]; return x < NHA - NHA % n ? x % n : null; }
  const api = { thu, chon };
  if (typeof module !== 'undefined') module.exports = api; else G.congBangTinh = api;
})(globalThis);
