// CUA PHU RONG HO (chi DEV, KHONG len LIVE): luat dung chung cho may chu (live.js, phan /*{DEV*/), trang (dev/rongho.js) va trang tinh lai (dev/tinhlai-tho.js).
// Khoa: <ben>_<loai>, ben d (Rong) hay t (Ho). Moi cua chi xet LA CUA BEN DO (giay 8 bo, A = 1, K = 13; chat 0 bich, 1 chuon, 2 ro, 3 co).
// tai: la 8..K; xiu: la A..6; LA 7 THUA CA HAI. chan: 2,4,6,8,10,Q; le: A,3,5,9,J,K (la 7 cung thua ca Chan va Le: moi cua 6/13, x2 = 92,31%). s0..s3: dung chat. do/den: dung mau la. Cac cua nay xet ca khi Hoa.
// tdo/tden: ben do THANG va la cua no do/den (Hoa thi thua). He so la TONG TRA (gom chip dat) nhan 100, lam tron xuong.
(g => {
  const HE = { tai: 200, xiu: 200, chan: 200, le: 200, s0: 380, s1: 380, s2: 380, s3: 380, do: 190, den: 190, tdo: 400, tden: 400 };
  const bac = c => c[0] === 14 ? 1 : c[0];
  const AN = { tai: c => bac(c) >= 8, xiu: c => bac(c) <= 6, chan: c => bac(c) % 2 === 0, le: c => bac(c) % 2 === 1 && bac(c) !== 7, s0: c => c[1] === 0, s1: c => c[1] === 1, s2: c => c[1] === 2, s3: c => c[1] === 3,
    do: c => c[1] > 1, den: c => c[1] < 2, tdo: (c, thang) => thang && c[1] > 1, tden: (c, thang) => thang && c[1] < 2 };
  const CUA = ['d', 't'].flatMap(b => Object.keys(HE).map(l => `${b}_${l}`));
  const trung = (k, kq) => CUA.includes(k) && AN[k.slice(2)](kq[k[0]], kq.win === k[0]);
  const tra = (cua, kq) => Object.entries(cua).reduce((s, [k, v]) => s + (trung(k, kq) ? Math.floor(v * HE[k.slice(2)] / 100) : 0), 0);
  const dat = cua => Object.entries(cua).reduce((s, [k, v]) => s + (CUA.includes(k) ? v : 0), 0); // phan chip o cua phu: khong tinh vao no hu
  const LOAI = { tai: 'Tài', xiu: 'Xỉu', chan: 'Chẵn', le: 'Lẻ', s0: 'bích', s1: 'chuồn', s2: 'rô', s3: 'cơ', do: 'Đỏ', den: 'Đen', tdo: 'thắng Đỏ', tden: 'thắng Đen' };
  const ten = k => CUA.includes(k) ? `${k[0] === 'd' ? 'Rồng' : 'Hổ'} ${LOAI[k.slice(2)]}` : undefined;
  const P = { HE, CUA, trung, tra, dat, ten };
  P.LONGHONI = { ...P, CUA: CUA.filter(k => !/_(chan|le|tdo|tden)$/.test(k)) }; // Long Ho Dai Chien: may chu chi nhan dung cac cua phu co ve tren ban
  if (typeof module === 'object' && module.exports) module.exports = P; else g.rhPhu = P;
})(typeof self !== 'undefined' ? self : this);
