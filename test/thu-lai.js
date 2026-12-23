// Windows ban thuong chi giu khoang 200 ket noi dang cho: mo 300 cai cung luc thi mot so bi tu choi ngay.
// Bi tu choi tuc la yeu cau chua toi may chu, nen noi lai khong lam mot viec thanh hai lan. Loi khac van bao nhu thuong.
module.exports = async function thuLai(fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= 20 || (e.code ?? e.cause?.code) !== 'ECONNREFUSED') throw e;
      await new Promise(r => setTimeout(r, 25 + Math.random() * 100));
    }
  }
};
