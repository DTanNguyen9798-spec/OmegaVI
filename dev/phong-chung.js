// Chi ban DEV (dev/phong.js, dev/tinhlai-tho.js): tien cua mot ghe khi van xong. Tep nay chay ca o trang /toi nen khong goi gi cua may chu.
//
// Van co MOT nguoi that: an thua voi nha nhu ban mot nguoi, tien do chinh bo noi tinh (noi.tra).
// Van co tu HAI nguoi that: nguoi that chi an chip cua nhau, ghe may khong gop cung khong thu, nen biet bai nhau hay nhuong nhau khong lay duoc chip cua nha.
//   - Ghe may ve nhat: hoan du chip giu truoc cho moi nguoi, khong tinh la cuoc (khong vao so dem, hoa hong, hu).
//   - Nguoi that ve nhat, tro gop chung (Tien Len, Phom): nhan tile% (mac dinh 95%) tong phan gop cua nguoi that.
//   - Nguoi that ve nhat, tro tinh theo la (noi.theoLa: Dem La, Sam Loc): lay lai chip giu truoc va tile% phan nguoi that khac thua.
//     So dem chi ghi phan thua that: ghi ca chip giu truoc thi hoa hong gioi thieu (tinh theo tong cuoc) co the lon hon phe khi nguoi thua chi con mot la.
//   - Tro tu gop (noi.tuGop: Lieng) da chi co nguoi that trong ga nen dung noi.tra nhu thuong.
const soNguoi = nguoi => nguoi?.filter(Boolean).length ?? 0;

// nguoi: [ghe nao la nguoi that luc chia]. Tra ve { dat, tra, so: [dat, tra] ghi vao so dem, hoan }
function tinhTien(noi, g, ghe, muc, tile, nguoi) {
  const coc = noi.coc(muc);
  if (noi.tap?.(g)) return { dat: g.vao[ghe], tra: g.vao[ghe], so: [0, 0], hoan: true }; // van tap (Texas mot nguoi): tra lai dung so mang vao
  if (soNguoi(nguoi) < 2 || noi.tuGop) { const dat = noi.dat ? noi.dat(g, ghe, muc) : coc, tra = noi.tra(g, ghe, muc, tile); return { dat, tra, so: [dat, tra], hoan: false }; }
  const nhat = noi.thang(g), pt = tile ?? 95, mat = i => noi.mat ? noi.mat(g, i, muc) : coc - noi.tra(g, i, muc);
  if (!nguoi[nhat] || !nguoi[ghe]) return { dat: coc, tra: coc, so: [0, 0], hoan: !nguoi[nhat] }; // ghe may khong an thua, nhung chi goi la hoan chip khi ghe may ve nhat
  if (ghe !== nhat) return { dat: coc, tra: coc - mat(ghe), so: [noi.theoLa ? mat(ghe) : coc, 0], hoan: false };
  if (!noi.theoLa) { const tra = Math.floor(coc * soNguoi(nguoi) * pt / 100); return { dat: coc, tra, so: [coc, tra], hoan: false }; }
  const lai = Math.floor(nguoi.reduce((s, x, i) => s + (x && i !== ghe ? mat(i) : 0), 0) * pt / 100);
  return { dat: coc, tra: coc + lai, so: [0, lai], hoan: false };
}
module.exports = { soNguoi, tinhTien };
