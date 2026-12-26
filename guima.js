// Gui ma xac minh qua tin nhan cho nguoi NHAN khuyen mai nap (xacminhkm.js). CHI ban DEV; goi LIVE khong chep tep nay.
// Chua chon nha cung cap nao. Muon noi nha cung cap that: them mot muc vao NHA co { ma, ten, sanSang: true, gui({ so, ma }) tra ve Promise, loi thi nem }.
// Khoa bi mat cua nha cung cap doc tu bien moi truong, khong ghi vao kho ma.
const HAN_GUI = 10000;
const CHUA = { ma: 'chua', ten: 'Chưa cấu hình', sanSang: false, gui: async () => { throw new Error('Chưa cấu hình nhà cung cấp tin nhắn'); } };
// Ban gia: khong gui di dau, khong goi mang. Ma hien ngay tren trang, nen chi duoc dung tren co so du lieu DEV
const GIA = { ma: 'gia', ten: 'Giả lập (DEV, không gửi tin nhắn nào)', sanSang: true, gui: async () => {} };
const NHA = { chua: CHUA, gia: GIA };

// DEV: tat xac minh tru khi DEV_XAC_MINH_SDT=1; nha gui ma la ban gia, dat DEV_GUI_MA=chua de thu luc chua co nha cung cap.
// Khong phai DEV: luon bat, khong bien nao tat duoc, va chua co nha cung cap nen khuyen mai khong mo
function cauGui(laDev, env = process.env) {
  if (!laDev) return { bat: true, nha: CHUA };
  const ten = env.DEV_GUI_MA?.trim() || 'gia';
  return { bat: env.DEV_XAC_MINH_SDT?.trim() === '1', nha: Object.hasOwn(NHA, ten) ? NHA[ten] : CHUA };
}
function guiMa(nha, tin, han = HAN_GUI) {
  let hen; const qua = new Promise((_, sai) => { hen = setTimeout(() => sai(new Error('Nhà cung cấp tin nhắn không trả lời')), han); });
  return Promise.race([Promise.resolve().then(() => nha.gui(tin)), qua]).finally(() => clearTimeout(hen));
}
module.exports = { cauGui, guiMa, NHA };
