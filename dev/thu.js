// "Thu ket qua" cho ban DEV dong goi tinh: them kich ban (thua, thang nho, thang lon, mat/cua cu the),
// kho van dang cho dung chung giua trang choi va trang quan tri (localStorage), muc quan tri va o cho no hu ngay
// (tim tai khoan theo ten hoac ma; chip cong qua 'qt/nohu' trong dev/quantri-tinh.js).
// Chi nap trong goi DEV (docs/dang-do/donggoi.sh, goidevqt.sh). Live va server.js khong nap, khong phuc vu tep nay.
// Nap sau dev/kichban.js. Ham tao() chi chay o trang choi, dung bien cua cac tro.
(() => {
  // Chot an toan: khong phai goi DEV thi khong lam gi
  if (!(window.DEV_TINH || document.documentElement?.dataset?.moi === 'DEV') || typeof DEV_KICHBAN !== 'object') return;
  window.goiDev = true; // goi tinh khong co data-moi: bao cho laDev() (games.js) biet day la ban DEV
  const KB = DEV_KICHBAN, KHO = 'omegavi_thu', HU = 'omegavi_thu_hu';
  const CA = ['mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap']; // ban ca dung chung may voi Me Luoi Day

  // ----- Kho van cho: cho = { tro: kich ban }, lap = { tro: true } -----
  const doc = () => { let d; try { d = JSON.parse(localStorage.getItem(KHO)); } catch {} return { cho: { ...d?.cho }, lap: { ...d?.lap } }; };
  const ghi = d => { try { localStorage.setItem(KHO, JSON.stringify(d)); } catch {} };

  // ----- Tien ich dung trong tao() -----
  const tong = o => Object.values(o).reduce((a, b) => a + b, 0);
  const khoa = c => c[0] * 4 + c[1];
  const lap = (n, v) => Array(n).fill(v);
  const bai = (rut) => { const s = new Set(rut.map(khoa)); return [...deck().filter(c => !s.has(khoa(c))), ...rut.slice().reverse()]; }; // rut theo thu tu ghi
  const dau = l => { const s = new Set(l.map(khoa)); return [...l, ...deck().filter(c => !s.has(khoa(c)))]; }; // nam dau bo
  const giay = cards => ({ q: cards.map((c, i) => () => BN_SHOE.findIndex((x, j) => j >= i && khoa(x) === khoa(c)) - i) });
  const bong = muon => { const a = Array.from({ length: 40 }, (_, i) => i + 1); return { q: muon.map((t, i) => { const j = a.indexOf(t); [a[i], a[j]] = [a[j], a[i]]; return j - i; }) }; };
  const kenoHit = h => { const khac = Array.from({ length: 40 }, (_, i) => i + 1).filter(n => !knPicks.includes(n)); for (let i = khac.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [khac[i], khac[j]] = [khac[j], khac[i]]; } return bong([...knPicks.slice(0, h), ...khac].slice(0, 10)); };

  // Chon trong cac ket qua theo ti le tra/dat tren cua DANG DAT. muc: 'thua' | 'nho' | 'lon'
  function chon(ds, he, muc) {
    const l = ds.map(x => [x, he(x)]);
    let dich;
    if (muc === 'thua') dich = Math.min(...l.map(x => x[1]));
    else if (muc === 'lon') dich = Math.max(...l.map(x => x[1]));
    else { const hon = l.map(x => x[1]).filter(x => x > 1); dich = hon.length ? Math.min(...hon) : Math.max(...l.map(x => x[1])); }
    const hop = l.filter(x => Math.abs(x[1] - dich) < 1e-9);
    return hop[Math.floor(Math.random() * hop.length)][0];
  }
  const XX = []; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) XX.push([a, b, c]);
  const xx = d => ({ q: d.map(x => x - 1) });
  const sicbo = muc => () => xx(chon(XX, d => Object.entries(sbBets).reduce((s, [k, v]) => s + v * SB[k].mul(d), 0) / (tong(sbBets) || 1), muc));
  const BC_K = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'];
  const baucua = muc => () => ({ q: chon(XX.map(d => d.map(x => x - 1)), d => Object.entries(bets).reduce((s, [k, v]) => { const n = d.filter(i => BC_K[i] === k).length; return s + (n ? v * bcHe(n) : 0); }, 0) / (tong(bets) || 1), muc) });
  const xocdia = muc => () => { const n = chon([0, 1, 2, 3, 4], n => Object.entries(xdBets).reduce((s, [k, v]) => s + (XD[k][2](n) ? v * XD[k][1] : 0), 0) / (tong(xdBets) || 1), muc); return { q: [0, 1, 2, 3].map(i => i < n ? 1 : 0) }; };
  const VONG = Array.from({ length: 37 }, (_, i) => i);
  const roulette = muc => () => { const b = bnBets.roulette; return { q: [BN_WHEEL.indexOf(chon(VONG, n => Object.entries(b).reduce((s, [k, v]) => s + v * bnRouMul(k, n), 0) / (tong(b) || 1), muc))] }; };
  const BAC_BAI = { p: [[4, 0], [4, 1], [5, 2], [4, 3]], b: [[4, 0], [5, 1], [4, 2], [4, 3]], t: [[4, 0], [5, 1], [5, 2], [4, 3], [2, 0], [2, 1]] };
  const bacVan = l => { let i = 0; return bnBacPlay(() => l[i++]); }; // ca van cua bo bai sap: cua phu tinh theo la
  const baccarat = muc => () => { const b = bnBets.baccarat; return giay(BAC_BAI[chon(['p', 'b', 't'], w => bnBacBack(b, bacVan(BAC_BAI[w])) / (tong(b) || 1), muc)]); };
  const LH_BAI = { d: [[13, 3], [2, 0]], t: [[2, 3], [13, 0]], h: [[9, 3], [9, 0]] };
  const longho = muc => () => { const b = bnBets.longho; return giay(LH_BAI[chon(['d', 't', 'h'], w => bnLhBack(b, w) / (tong(b) || 1), muc)]); };
  const keno = muc => () => { const k = knPicks.length, h = chon(Array.from({ length: Math.min(k, 10) + 1 }, (_, i) => i), h => knMul(k, h), muc); return kenoHit(h); };

  // Nut cuoi cung nguoi choi bam (cua Tai/Xiu, Cao/Thap): de ket qua ep dung theo cua da chon
  const xiuXx = [1, 2, 3], taiXx = [6, 5, 4];
  const taixiu = thang => () => xx((window.DEV_CUA === 'xiu') === thang ? xiuXx : taiXx);
  // Cao Thap: la dau 8; moi lan doan, rut theo nut da bam. dung: ra la dung chieu, sai: ra la bang (luon thua)
  const caothap = dung => () => ({ q: [6, 0, ...Array.from({ length: 30 }, (_, i) => [() => { const r = w.live.caothap.c[0]; return (dung ? window.DEV_CUA === 'lo' ? Math.max(2, r - 1) : Math.min(14, r + 1) : r) - 2; }, i % 4]).flat()] });
  // Hai Nhip: vien dau ngau nhien, hai vien sau chon theo cac cua da dat
  const hainhip = muc => () => {
    let cap;
    const tra = (d, a, b) => { const tai = d + a + b >= 11; return w.live.hainhip.bets.reduce((s, x) => s + (x.tai === tai ? x.n * x.m : 0), 0) / w.live.hainhip.bets.reduce((s, x) => s + x.n, 0); };
    const chonCap = () => chon(XX.slice(0, 36).map(x => [x[1], x[2]]), ([a, b]) => tra(w.live.hainhip.d[0], a, b), muc);
    return { q: [() => Math.floor(Math.random() * 6), () => (cap = chonCap())[0] - 1, () => cap[1] - 1] };
  };

  // Quay hinh va Tha Bi: rut thu bang chinh ham tinh cua tro toi khi ra muc can, roi ep dung day so do
  const MUC = { thua: [x => x === 0, x => -x], nho: [x => x > 1 && x <= 3, x => -Math.abs(x - 1.5)], lon: [x => x >= 10, x => x] };
  function tim(fn, muc) {
    const [dung, diem] = MUC[muc];
    let tot = null;
    for (let i = 0; i < 20000; i++) {
      const q = [], x = fn(n => { const v = Math.floor(Math.random() * n); q.push(v); return v; });
      if (dung(x)) return { q };
      if (!tot || diem(x) > tot.d) tot = { q, d: diem(x) };
    }
    return { q: tot.q };
  }
  const quay = (id, muc) => () => tim(r => QY[id].round(stake, r).total / stake, muc);
  const slot = (id, muc) => () => tim(r => SL_GAME[id].round(stake, r).total / stake, muc);
  const ruong = muc => () => tim(r => { const g = Array.from({ length: 9 }, () => RV_BAG[r(RV_BAG.length)]); return RV_LINES.reduce((s, l) => s + rvLine(l.map(i => g[i])), 0) / 5; }, muc);
  const thantai = muc => () => tim(r => tnVan(stake, r).total / stake, muc);
  const khongoc = muc => () => tim(r => ncVan(stake, r).total / stake, muc);
  const thabi = muc => () => tim(r => { let p = 0; for (let i = 0; i < 8; i++) p += r(2); return TB[tbLv][1][p]; }, muc);

  // ----- Kich ban them. Ban ca: cung ba kich ban voi Me Luoi Day -----
  const them = (tro, khoaKb, ten, mota, tao) => { (KB[tro] ||= {})[khoaKb] = { ten, mota, tao }; };
  for (const id of CA) if (KB.luoi) KB[id] = { ...KB.luoi };
  const THEO = 'tính theo các cửa đang đặt';
  them('taixiu', 'thang', 'Thắng cửa vừa chọn', 'Ra đúng bên bạn bấm, ăn 1:1', taixiu(true));
  them('taixiu', 'thua', 'Thua cửa vừa chọn', 'Ra ngược bên bạn bấm', taixiu(false));
  for (const [tro, fn] of [['sicbo', sicbo], ['baucua', baucua], ['xocdia', xocdia], ['roulette', roulette], ['keno', keno]]) {
    them(tro, 'nho', 'Thắng nhỏ theo cửa đặt', `Mức trả nhỏ nhất mà vẫn lời, ${THEO}`, fn('nho'));
    if (tro !== 'keno' && tro !== 'baucua') them(tro, 'lon', 'Thắng lớn theo cửa đặt', `Mức trả cao nhất, ${THEO}`, fn('lon'));
    if (tro !== 'baucua' && tro !== 'keno') them(tro, 'thua', 'Thua theo cửa đặt', `Mức trả thấp nhất, ${THEO}`, fn('thua'));
  }
  for (const [tro, fn] of [['baccarat', baccarat], ['longho', longho]]) {
    them(tro, 'thang', 'Thắng nhỏ theo cửa đặt', `Mức trả nhỏ nhất mà vẫn lời, ${THEO}`, fn('nho'));
    them(tro, 'lon', 'Thắng lớn theo cửa đặt', `Mức trả cao nhất, ${THEO} (đặt Hòa mới lớn)`, fn('lon'));
    them(tro, 'thua', 'Thua theo cửa đặt', `Mức trả thấp nhất, ${THEO}`, fn('thua'));
  }
  them('hainhip', 'thang', 'Thắng theo cửa đã đặt', 'Hai viên sau ra có lợi nhất cho các cửa đã đặt', hainhip('lon'));
  them('hainhip', 'thua', 'Thua theo cửa đã đặt', 'Hai viên sau ra bất lợi nhất', hainhip('thua'));
  them('caothap', 'thang', 'Đoán gì cũng đúng', 'Lá đầu 8, bấm Cao hơn hay Thấp hơn đều đúng; bấm Dừng lúc muốn lấy', caothap(true));
  them('caothap', 'thua', 'Đoán gì cũng sai', 'Lá đầu 8, lần đoán đầu ra lá bằng nhau', caothap(false));
  them('xidach', 'thang', 'Thắng thường 20 điểm', 'Bạn 20, nhà cái 18: bấm Dằn, trả x1,9', () => ({ bai: bai([[10, 0], [13, 1], [10, 2], [8, 3]]) }));
  them('baicao', 'thang', 'Thắng 9 nút', 'Bạn 9 nút, nhà cái 5 nút: x1,9', () => ({ bai: bai([[4, 0], [2, 1], [3, 2], [2, 3], [2, 0], [14, 1]]) }));
  them('baicao', 'thua', 'Nhà cái 9 nút', 'Bạn 5 nút, nhà cái 9 nút', () => ({ bai: bai([[2, 1], [4, 0], [2, 3], [3, 2], [14, 1], [2, 0]]) }));
  them('poker', 'thua', 'Không có bộ', 'Năm lá rời', () => ({ bai: dau([[2, 0], [5, 1], [7, 2], [9, 3], [13, 0]]) }));
  them('poker', 'nho', 'Đôi J', 'Đôi J, x2', () => ({ bai: dau([[11, 0], [11, 1], [5, 2], [7, 3], [2, 0]]) }));
  for (const id of ['caoboi', 'movang', 'rongbien', 'xuongkeo']) {
    them(id, 'nho', 'Thắng nhỏ', 'Trúng nhẹ, khoảng 1 đến 3 lần mức đặt', quay(id, 'nho'));
    them(id, 'lon', 'Thắng lớn', 'Trả từ 10 lần mức đặt', quay(id, 'lon'));
  }
  them('movang', 'thua', 'Không trúng', 'Không trả gì', quay('movang', 'thua'));
  for (const id of ['denlong', 'trungthu']) {
    them(id, 'nho', 'Thắng nhỏ', 'Trúng nhẹ, khoảng 1 đến 3 lần mức đặt', slot(id, 'nho'));
    them(id, 'lon', 'Thắng lớn', 'Trả từ 10 lần mức đặt', slot(id, 'lon'));
  }
  them('denlong', 'thua', 'Không trúng', 'Không trả gì', slot('denlong', 'thua'));
  them('ruong', 'nho', 'Thắng nhỏ', 'Trúng nhẹ', ruong('nho'));
  them('ruong', 'lon', 'Thắng lớn', 'Trả từ 10 lần mức đặt', ruong('lon'));
  for (const [id, fn] of [['thantai', thantai], ['khongoc', khongoc]]) {
    them(id, 'nho', 'Thắng nhỏ', 'Trúng nhẹ, khoảng 1 đến 3 lần mức đặt', fn('nho'));
    them(id, 'lon', 'Thắng lớn', 'Trả từ 10 lần mức đặt', fn('lon'));
  }
  for (const [kb, ten, mota] of [['nho', 'Thắng nhỏ', 'Trúng nhẹ, khoảng 1 đến 3 lần mức đặt'], ['lon', 'Thắng lớn', 'Trả từ 10 lần mức đặt']]) them('vuontrai', kb, ten, mota, () => tim(r => VT.round(stake, r).total / stake, kb));
  them('thabi', 'nho', 'Thắng nhỏ', 'Rơi ô lời ít ở mức đang chọn', thabi('nho'));
  them('dieu', 'nho', 'Đứt ở 2.50x', 'Thu trước 2.50x thì thắng nhỏ', () => ({ q: [Math.floor(96 * DV_N / 250) - 1] }));

  // ----- Ket qua theo nhom, cho muc quan tri. null: tro khong co muc do, kem ly do -----
  const ca = { thua: 'truot', nho: 'batca', lon: null, hu: 'batca' };
  const N = (thua, nho, lon, hu) => ({ thua, nho, lon, hu });
  const NHOM = {
    taixiu: N('thua', 'thang', null, null), baucua: N('truot', 'nho', 'bacon', null), xidach: N('nhacai', 'thang', 'xiban', null),
    caothap: N('thua', 'thang', 'thang', 'leo'), xocdia: N('thua', 'nho', 'lon', 'bondo'), tienlen: N('suyt', 'toitrang', null, null), demla: N('suyt', 'toitrang', null, null), samloc: N('suyt', 'toitrang', 'sam', null),
    lieng: N('thua', 'thang', null, null), maubinh: N('thua', 'nho', 'thang', null), baicao: N('thua', 'thang', 'batay', null), vongquay: N('truot', 'nho', 'lon', null), caothe: N('truot', 'nho', 'lon', 'vuongmien'), pokerdoi: N('truot', 'haidoi', 'culu', 'sanhrong'), phom: N('mayu', 'u', null, null), poker: N('thua', 'nho', 'sanhnho', 'sanhrong'), denlong: N('thua', 'nho', 'lon', 'denthan'),
    caoboi: N('truot', 'nho', 'lon', 'canhtruong'), movang: N('thua', 'nho', 'lon', 'cuocbac'), rongbien: N('truot', 'nho', 'lon', 'barong'),
    xuongkeo: N('truot', 'nho', 'lon', 'timsao'), loto: N('truot', 'nho', 'kinhsom', 'kinhsom'), duathu: N('truot', 'nho', 'lon', null), ruong: N('truot', 'nho', 'lon', 'ngoc'), luoi: ca, mientay: ca, vucsau: ca, sanquai: ca, khongchien: ca, thietgiap: ca, longcung: ca, bangcuc: ca,
    dieu: N('dutngay', 'nho', 'bay10', 'tran'), thabi: N('giua', 'nho', 'trai', 'trai'), hainhip: N('thua', 'thang', 'latkeo', null),
    leothap: N('roi', 'dinh', 'dinh', 'dinh'),
    thuyen: N('lat', 'quahet', 'quahet', 'quahet'), trungthu: N('truot', 'nho', 'lon', 'trang30'), vuontrai: N('truot', 'nho', 'lon', 'duahau'), khobau: N('giua', 'hangdau', 'hangdau', 'hangdau'),
    roulette: N('thua', 'nho', 'lon', 'trungso'), baccarat: N('thua', 'thang', 'lon', 'hoa'), longho: N('thua', 'thang', 'lon', 'hoa'),
    thantai: N('truot', 'nho', 'lon', 'than'), khongoc: N('truot', 'nho', 'lon', 'bi'),
    sicbo: N('thua', 'nho', 'lon', 'boba'), keno: N('truothet', 'nho', 'trunghet', 'trunghet'),
  };
  const GHICHU = {
    lieng: 'Trả cao nhất x3,8 nên không có nổ hũ.', maubinh: 'Trả cao nhất x2,1 nên không có nổ hũ.', baicao: 'Trả cao nhất x3 nên không có nổ hũ.', duathu: 'Mức trả theo con được đặt, không có kịch bản nổ hũ riêng.', vongquay: 'Trả cao nhất x8 nên không có nổ hũ.', taixiu: 'Chỉ trả 1:1 nên không có thắng lớn hay nổ hũ.', baucua: 'Trả cao nhất x4 nên không có nổ hũ.', xidach: 'Trả cao nhất x4 nên không có nổ hũ.',
    samloc: 'Thắng lớn: bấm Báo Sâm rồi ra ba con 2, ba con A, ba con K, lá 3 sau cùng. Trả cao nhất x2,3 nên không có nổ hũ.', tienlen: 'Chỉ có một mức thắng (x3,8).', demla: 'Tiền theo số lá còn lại, cao nhất khoảng x3,85 số chip giữ trước nên không có nổ hũ.', phom: 'Chỉ có một mức thắng (x3,8).', hainhip: 'Hệ số thấp nên không có nổ hũ. Thắng lớn (Lật kèo) cần đặt Xỉu cả hai nhịp.',
    luoi: 'Số chip thắng tùy con cá viên đạn trúng; cá lớn mới đủ mức nổ hũ.', thabi: 'Nổ hũ chỉ đủ 10 lần khi chọn mức Vừa hoặc Gắt.',
    keno: 'Cần chọn số trước khi quay.', caothap: 'Nổ hũ: luôn bấm Cao hơn đủ 12 lần rồi Dừng.', khobau: 'Lật từ ô cuối lên để an toàn.',
    leothap: 'Thắng nhỏ: dừng sớm; thắng lớn: leo đủ 8 tầng.', thuyen: 'Thắng nhỏ: cập bến sớm; thắng lớn: đi đủ 10 sóng.', dieu: 'Phải bấm thu trước khi dây đứt.', sicbo: 'Các mức tính theo cửa đang đặt; nổ hũ ra bộ ba 6, cần đặt bộ ba.',
  };
  for (const id of CA) GHICHU[id] = GHICHU.luoi;

  // ----- Mat/cua cu the: kb = 'mat:' + cac gia tri. f: [nhan, [[gia tri, chu]]] -----
  const tu = (a, chu = x => x) => a.map(x => [String(x), String(chu(x))]);
  const BA_XX = ['Viên 1', 'Viên 2', 'Viên 3'].map(t => [t, tu([1, 2, 3, 4, 5, 6])]);
  const DT_TEN = ['Báo Đốm', 'Ngựa Ô', 'Sói Xám', 'Hươu Sừng', 'Hổ Vằn', 'Bò Tót'];
  const BC_TEN = { bau: 'Bầu', cua: 'Cua', tom: 'Tôm', ca: 'Cá', ga: 'Gà', nai: 'Nai' };
  const BAC_LA = [[2, 'A', 14], [3, '2', 2], [4, '3', 3], [5, '4', 4], [6, '5', 5], [7, '6', 6], [8, '7', 7], [9, '8', 8], [10, '9', 9], [11, '10', 10], [12, 'J', 11], [13, 'Q', 12], [14, 'K', 13]].map(([, t, r]) => [String(r), t]);
  const PK_BAI = [['Không có bộ', [[2, 0], [5, 1], [7, 2], [9, 3], [13, 0]]], ['Đôi J', [[11, 0], [11, 1], [5, 2], [7, 3], [2, 0]]], ['Hai đôi', [[11, 0], [11, 1], [5, 2], [5, 3], [2, 0]]], ['Ba lá', [[9, 0], [9, 1], [9, 2], [5, 3], [2, 0]]],
    ['Sảnh', [[5, 0], [6, 1], [7, 2], [8, 3], [9, 0]]], ['Thùng', [[2, 3], [5, 3], [7, 3], [9, 3], [13, 3]]], ['Cù lũ', [[9, 0], [9, 1], [9, 2], [5, 3], [5, 0]]], ['Tứ quý', [[12, 0], [12, 1], [12, 2], [12, 3], [5, 0]]],
    ['Thùng phá sảnh', [[5, 2], [6, 2], [7, 2], [8, 2], [9, 2]]], ['Sảnh rồng', [[10, 3], [11, 3], [12, 3], [13, 3], [14, 3]]]];
  const MAT = {
    taixiu: { f: BA_XX, tao: v => xx(v), ten: v => `Xúc xắc ${v.join('-')}` },
    sicbo: { f: BA_XX, tao: v => xx(v), ten: v => `Xúc xắc ${v.join('-')}` },
    hainhip: { f: BA_XX, tao: v => xx(v), ten: v => `Xúc xắc ${v.join('-')}` },
    baucua: { f: ['Viên 1', 'Viên 2', 'Viên 3'].map(t => [t, tu([0, 1, 2, 3, 4, 5], i => BC_TEN[BC_K[i]])]), tao: v => ({ q: v }), ten: v => v.map(i => BC_TEN[BC_K[i]]).join(', ') },
    xocdia: { f: [['Số mặt đỏ', tu([0, 1, 2, 3, 4], n => `${n} đỏ ${4 - n} trắng`)]], tao: ([n]) => ({ q: [0, 1, 2, 3].map(i => i < n ? 1 : 0) }), ten: ([n]) => `${n} đỏ ${4 - n} trắng` },
    roulette: { f: [['Bi rơi số', tu(VONG)]], tao: ([n]) => ({ q: [BN_WHEEL.indexOf(n)] }), ten: ([n]) => `Số ${n}` },
    baccarat: { f: [['Cửa thắng (0 Con, 1 Cái, 2 Hòa)', [['0', 'Con'], ['1', 'Cái'], ['2', 'Hòa']]]], tao: ([i]) => giay(BAC_BAI['pbt'[i]]), ten: ([i]) => `${['Con', 'Cái', 'Hòa'][i]} thắng` },
    longho: { f: [['Lá Rồng', BAC_LA], ['Lá Hổ', BAC_LA]], tao: ([a, b]) => giay([[a, 3], [b, 0]]), ten: v => `Rồng ${BAC_LA.find(x => +x[0] === v[0])?.[1]}, Hổ ${BAC_LA.find(x => +x[0] === v[1])?.[1]}` },
    keno: { f: [['Số trúng', tu([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])]], tao: ([h]) => kenoHit(Math.min(h, knPicks.length)), ten: ([h]) => `Trúng ${h} số (tối đa bằng số đã chọn)` },
    thabi: { f: [['Ô rơi (1 là trái nhất)', tu([0, 1, 2, 3, 4, 5, 6, 7, 8], i => i + 1)]], tao: ([o]) => ({ q: [...lap(o, 1), ...lap(8 - o, 0)] }), ten: ([o]) => `Ô thứ ${o + 1}` },
    duathu: { f: [['Con về nhất', tu([0, 1, 2, 3, 4, 5], i => DT_TEN[i])]], tao: ([i]) => ({ q: [DT.slice(0, i).reduce((s, x) => s + x[2], 0)] }), ten: ([i]) => `${DT_TEN[i]} về nhất` },
    poker: { f: [['Bộ bài', tu(PK_BAI.map((_, i) => i), i => PK_BAI[i][0])]], tao: ([i]) => ({ bai: dau(PK_BAI[i][1]) }), ten: ([i]) => PK_BAI[i][0] },
    dieu: { f: [['Dây đứt ở', tu([101, 150, 200, 500, 1000, 5000, 10000], c => `${(c / 100).toFixed(2)}x`)]], tao: ([c]) => ({ q: [c <= 101 ? DV_N - 1 : Math.floor(96 * DV_N / c) - 1] }), ten: ([c]) => `Đứt ở ${(c / 100).toFixed(2)}x` },
    thuyen: { f: [['Lật ở sóng', tu([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])]], tao: ([k]) => ({ q: [...lap(k - 1, 0), 99] }), ten: ([k]) => `Lật ở sóng ${k}` },
  };
  // Kich ban 'mat:' tao khi can, khong dua vao danh sach nut trong tro
  function lay(tro, kb) {
    const l = KB[tro]; if (!l || typeof kb !== 'string') return null;
    if (!kb.startsWith('mat:')) return Object.hasOwn(l, kb) ? l[kb] : null;
    if (Object.hasOwn(l, kb)) return l[kb];
    const M = MAT[tro], v = kb.slice(4).split(',').map(Number);
    if (!M || v.length !== M.f.length || !v.every((x, i) => M.f[i][1].some(o => +o[0] === x))) return null;
    Object.defineProperty(l, kb, { value: { ten: M.ten(v), mota: 'Mặt, cửa chọn từ trang quản trị', tao: () => M.tao(v) } }); // khong liet ke
    return l[kb];
  }

  // ----- Kho van cho (dev/khongmaychu.js goi) -----
  const API = {
    xem() { const d = doc(); for (const [t, k] of Object.entries(d.cho)) if (!lay(t, k)) { delete d.cho[t]; delete d.lap[t]; } return d; },
    dat(tro, kb, laplai) {
      if (!lay(tro, kb)) return false;
      const d = doc(); d.cho[tro] = kb;
      if (laplai !== undefined) { if (laplai) d.lap[tro] = true; else delete d.lap[tro]; }
      ghi(d); return true;
    },
    nhan(tro) { // van moi bat dau: lay kich ban, giu lai neu dang lap
      const d = API.xem(), kb = d.cho[tro]; if (!kb) return null;
      const l = !!d.lap[tro]; if (!l) { delete d.cho[tro]; ghi(d); }
      return { kb, lap: l };
    },
    huy(tro) { const d = doc(); if (tro) { delete d.cho[tro]; delete d.lap[tro]; ghi(d); } else ghi({ cho: {}, lap: {} }); },
    lay, NHOM, MAT, GHICHU,
  };
  window.DEV_THU = API;

  const thoatHtml = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const tenTro = id => GAMES.find(g => g.id === id)?.name ?? id;

  // ===================== Trang choi =====================
  if (!document.getElementById('side')) {
    document.addEventListener('click', e => { const id = e.target.closest?.('button')?.id; if (['tai', 'xiu', 'hi', 'lo'].includes(id)) window.DEV_CUA = id; }, true);
    const css = document.createElement('style');
    css.textContent = `#devThuNhan{position:fixed;left:50%;translate:-50% 0;top:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:6;max-width:96vw;padding:2px 12px;border:2px dashed #ffd23e;border-radius:12px;background:#7a0a1cee;color:#fff;font:800 12px/1.4 'Baloo 2',system-ui,sans-serif;text-align:center;pointer-events:none}#devThuNhan:empty{display:none}`;
    document.head.append(css);
    const pill = document.createElement('div'); pill.id = 'devThuNhan'; pill.setAttribute('role', 'status'); document.body.append(pill);
    let cu = '';
    const ve = () => {
      const d = API.xem(), ds = Object.keys(d.cho);
      const s = ds.length ? `CHẾ ĐỘ THỬ: ${ds.map(t => `${tenTro(t)}${d.lap[t] ? ' (lặp)' : ''}`).join(', ')}` : '';
      if (s !== cu) pill.textContent = cu = s;
    };
    // Cho no hu ngay: chi dien hieu ung va thong bao. Chip da duoc trang quan tri cong truoc khi gui tin
    API.noHu = x => {
      if (!x || !GAMES.some(g => g.id === x.tro) || !Number.isSafeInteger(x.chip) || x.chip <= 0) return;
      const bet = Math.max(10, Math.floor(x.chip / 100));
      play(x.tro);
      setTimeout(() => {
        window.noHu?.(x);
        if (typeof QY === 'object' && QY[x.tro]) qyBig(x.chip, bet, qyTok);
        else if (typeof SL_GAME === 'object' && SL_GAME[x.tro]) slBigWin(x.chip, bet, slTok);
        else { // khong goi celebrate(): no coi day la van cua ban va dem lai vi cua ban
          const o = document.createElement('div'); o.className = 'win big'; o.style.cssText = 'font-size:clamp(40px,12vw,92px);animation-duration:4s';
          o.innerHTML = `<small style="font-size:.5em">Nổ hũ</small><small style="font-size:.32em;padding:0 16px">${thoatHtml(x.ten)}</small>+${fmt(x.chip)}`;
          $('dlg').append(o); rain(130); if (typeof sfx === 'function') sfx('bigwin'); setTimeout(() => o.remove(), 4000);
        }
      }, 500);
    };
    addEventListener('storage', e => {
      if (e.key === KHO) ve();
      if (e.key === HU && e.newValue) try { API.noHu(JSON.parse(e.newValue)); } catch {}
    });
    setInterval(ve, 1000); ve();
    return;
  }

  // ===================== Trang quan tri: muc "Thu ket qua" =====================
  let chonTro = 'taixiu', laplai = false, nguoi = 0, huTim = '', huTro = '', huChi = -1, chipHu = 500000;
  const NHANH = [100000, 500000, 1000000, 5000000, 50000000];
  const khongDau = x => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  // Tai khoan de chon: khach (vi cua trinh duyet nay) va 300 may
  const taiKhoan = () => {
    const M = window.DEV_MAY; if (!M) return [];
    let chip = 0; try { chip = JSON.parse(localStorage.getItem('omegavi'))?.chip || 0; } catch {}
    return [{ id: 1, ma: M.ma(1), name: 'Khách', chip }, ...M.ds().map(m => ({ id: m.id, ma: m.ma, name: m.name, chip: m.chip, may: true }))];
  };
  const tenTk = a => `${thoatHtml(a.name)}${a.may ? ' <span class="nhanmay">Máy</span>' : ''}`;
  // Khop ten hoac ma, khong phan biet dau va hoa thuong: dung ma len dau, roi ten bat dau bang chu go
  function timTk(chu) {
    const q = khongDau(chu); if (!q) return [];
    const hang = a => khongDau(a.ma) === q ? 0 : khongDau(a.name).startsWith(q) || khongDau(a.ma).startsWith(q) ? 1 : 2;
    return taiKhoan().filter(a => khongDau(a.name).includes(q) || khongDau(a.ma).includes(q)).sort((a, b) => hang(a) - hang(b));
  }
  let goiY = [];
  const $id = id => document.getElementById(id);
  function veGoiY(mo) {
    const o = $id('huGoiY'), i = $id('huTim'); if (!o || !i) return;
    const het = mo ? timTk(huTim) : []; goiY = het.slice(0, 8);
    if (huChi >= goiY.length) huChi = goiY.length - 1;
    o.hidden = !(mo && khongDau(huTim));
    o.innerHTML = o.hidden ? '' : goiY.length
      ? goiY.map((a, k) => `<li role="option" id="huY${k}" data-thu="chon" data-id="${a.id}" aria-selected="${k === huChi}"><span><b>${tenTk(a)}</b> <code>${a.ma}</code></span><small>${num(a.chip)} chip</small></li>`).join('') + (het.length > 8 ? `<li class="them">Còn ${num(het.length - 8)} tài khoản nữa, gõ thêm để lọc.</li>` : '')
      : '<li class="them">Không có tài khoản nào khớp.</li>';
    i.setAttribute('aria-expanded', String(!o.hidden));
    i.setAttribute('aria-activedescendant', !o.hidden && huChi >= 0 ? 'huY' + huChi : '');
    if (huChi >= 0) $id('huY' + huChi)?.scrollIntoView({ block: 'nearest' });
  }
  function daChon() {
    const a = nguoi && taiKhoan().find(x => x.id === nguoi);
    return a ? `Đã chọn: <b>${tenTk(a)}</b> <code>${a.ma}</code> · đang có ${num(a.chip)} chip` : 'Chưa chọn tài khoản. Gõ tên hoặc mã rồi bấm vào gợi ý.';
  }
  function chonTk(id, phim) {
    const a = taiKhoan().find(x => x.id === id); if (!a) return;
    nguoi = id; huTim = `${a.name} · ${a.ma}`; huChi = -1;
    $id('huTim').value = huTim; veGoiY(false);
    $id('huChon').innerHTML = daChon(); $id('huNo').disabled = false; if (phim) $id('thuChip').focus(); // cham thi khong tu bat ban phim so
  }
  async function choNo(nut) {
    const chip = +$id('thuChip').value, tro = $id('huTro').value, id = nguoi;
    if (!id) return note('Chọn một tài khoản trong danh sách gợi ý.', true);
    if (!Number.isSafeInteger(chip) || chip < 1 || chip > 1e9) return note('Số chip là số nguyên từ 1 đến 1.000.000.000.', true);
    nut.disabled = true;
    try {
      const r = await api('qt/nohu', { id, tro, so: chip });
      const ten = `${r.name}${r.may ? ' (Máy)' : ''}`;
      localStorage.setItem(HU, JSON.stringify({ id: 'thu' + Date.now(), ten: `[THỬ] ${ten}`, tro, chip }));
      if (CHA) return CHA.qtDong();
      await render(); note(`[THỬ] ${ten} nổ hũ ở ${tenTro(tro)}: đã cộng ${num(chip)} chip. Hiệu ứng hiện ở trang chơi đang mở.`);
    } catch (e) { note(e.message, true); } finally { nut.disabled = false; }
  }
  const KQ = [['thua', 'Thua'], ['nho', 'Thắng nhỏ'], ['lon', 'Thắng lớn'], ['hu', 'Nổ hũ'], ['suyt', 'Suýt trúng']];
  const opt = (v, t, chonV) => `<option value="${thoatHtml(v)}" ${String(v) === String(chonV) ? 'selected' : ''}>${thoatHtml(t)}</option>`;
  function trang() {
    const d = API.xem(), ds = GAMES.filter(g => g.ready && KB[g.id]), n = NHOM[chonTro], M = MAT[chonTro];
    const khoaKq = k => k === 'suyt' ? KB[chonTro].suyt && 'suyt' : n[k];
    return `<div class="head"><h2>Thử kết quả</h2><span class="st live">CHẾ ĐỘ THỬ (DEV)</span></div>
      <p class="luu-y loi"><b>Đang ở chế độ thử.</b> Ép kết quả chỉ có trên bản DEV, chỉ trong trình duyệt này. Ván ép không tính vào thống kê. Bản LIVE không có mục này.</p>
      <div class="card"><label>Trò<select id="thuTro">${ds.map(g => opt(g.id, g.name, chonTro)).join('')}</select></label>
        <p><label><input type="checkbox" id="thuLap" ${laplai ? 'checked' : ''}> Lặp lại mọi ván (bỏ chọn: chỉ áp một ván)</label></p>
        <div class="acts" style="justify-content:flex-start">${KQ.map(([k, t]) => { const kb = khoaKq(k); return `<button type="button" data-thu="kq" data-kb="${kb || ''}" ${kb ? `title="${thoatHtml(KB[chonTro][kb].mota)}"` : 'disabled'} class="${kb && d.cho[chonTro] === kb ? 'main' : ''}">${t}</button>`; }).join('')}</div>
        ${GHICHU[chonTro] ? `<p class="hint">${thoatHtml(GHICHU[chonTro])}</p>` : ''}
        ${M ? `<h3>Mặt, cửa cụ thể</h3><div class="loc">${M.f.map(([t, o], i) => `<label>${t}<select data-mat="${i}">${o.map(([v, c]) => opt(v, c)).join('')}</select></label>`).join('')}</div><div class="acts" style="justify-content:flex-start"><button type="button" data-thu="mat">Ép đúng mặt này</button></div>` : ''}
        <h3>Kịch bản khác</h3><div class="loc"><label class="rong">Chọn kịch bản<select id="thuKb">${Object.entries(KB[chonTro]).map(([k, x]) => opt(k, x.ten, d.cho[chonTro])).join('')}</select></label></div>
        <div class="acts" style="justify-content:flex-start"><button type="button" data-thu="khac">Áp kịch bản</button><button type="button" data-thu="ngau">Trả trò này về ngẫu nhiên</button><button type="button" class="del" data-thu="het">Trả tất cả về ngẫu nhiên</button></div>
      </div>
      <h3>Đang ép kết quả</h3>${Object.keys(d.cho).length ? table(['Trò', 'Kết quả', 'Cách áp', ''], Object.entries(d.cho).map(([t, k]) => `<tr><td><b>${thoatHtml(tenTro(t))}</b></td><td>${thoatHtml(API.lay(t, k).ten)}</td><td>${d.lap[t] ? 'Lặp lại mọi ván' : 'Một ván'}</td><td><button type="button" data-thu="bo" data-tro="${t}">Trả về ngẫu nhiên</button></td></tr>`), '') : '<p class="empty">Mọi trò đang ngẫu nhiên.</p>'}
      <h3>Cho nổ hũ ngay</h3><div class="card" id="huThe"><p class="hint">Tìm tài khoản, chọn trò và số chip rồi bấm Cho nổ. Số chip được cộng vào tài khoản đó trong dữ liệu DEV và ghi nhật ký [THỬ].</p>
        <label for="huTim">Tìm tài khoản theo tên hoặc mã</label><input id="huTim" type="search" role="combobox" aria-expanded="false" aria-controls="huGoiY" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Ví dụ: tu seo, M001" value="${thoatHtml(huTim)}">
        <ul id="huGoiY" role="listbox" aria-label="Gợi ý tài khoản" hidden></ul><p id="huChon" role="status">${daChon()}</p>
        <div class="loc"><label class="rong">Trò nổ hũ<select id="huTro">${ds.map(g => opt(g.id, g.name, huTro || chonTro)).join('')}</select></label>
          <label>Số chip nổ hũ<input id="thuChip" type="number" inputmode="numeric" step="1" min="1" max="1000000000" value="${chipHu}"></label></div>
        <div class="acts huNhanh" role="group" aria-label="Chọn nhanh số chip">${NHANH.map(n => `<button type="button" data-thu="nhanh" data-so="${n}">${num(n)}</button>`).join('')}</div>
        <div class="acts" style="justify-content:flex-start;margin-top:14px"><button type="button" class="main" id="huNo" data-thu="nohu" ${nguoi ? '' : 'disabled'}>Cho nổ</button></div></div>`;
  }
  const CHA = (() => { try { return window.parent !== window && window.parent.qtDong ? window.parent : null; } catch { return null; } })();
  const dat = kb => { if (API.dat(chonTro, kb, laplai)) note(`Đã ép ${tenTro(chonTro)}: ${API.lay(chonTro, kb).ten}${laplai ? ', lặp lại mọi ván' : ', một ván'}.`); else note('Không áp được kịch bản này.', true); };
  addEventListener('DOMContentLoaded', () => {
    document.querySelector('[data-page=games]')?.insertAdjacentHTML('afterend', '<button data-page="thu">Thử kết quả</button>');
    pages.thu = async () => trang();
    const css = document.createElement('style');
    css.textContent = `#huGoiY{list-style:none;margin:6px 0 0;padding:4px;border:2px solid var(--line);border-radius:12px;background:#12063c;max-height:320px;overflow:auto}
#huGoiY li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 10px;min-height:44px;padding:6px 10px;border-radius:8px;cursor:pointer}
#huGoiY li:hover,#huGoiY li[aria-selected=true]{background:#3a1284;outline:2px solid var(--gold)}
#huGoiY li.them{cursor:default;background:none;outline:0;color:var(--soft);font-size:14px}
#huGoiY small{color:var(--soft)}
#huThe code{font-weight:800;color:var(--gold)}
#huChon{margin-top:8px}
.huNhanh{justify-content:flex-start;margin-top:10px}
.huNhanh button{min-height:44px}`;
    document.head.append(css);
    document.addEventListener('input', e => {
      if (e.target.id === 'huTim') { huTim = e.target.value; nguoi = 0; huChi = -1; $id('huNo').disabled = true; $id('huChon').innerHTML = daChon(); veGoiY(true); }
      else if (e.target.id === 'thuChip') chipHu = +e.target.value;
    });
    document.addEventListener('focusin', e => { if (e.target.id === 'huTim' && !nguoi) veGoiY(true); });
    document.addEventListener('keydown', e => {
      if (e.target.id !== 'huTim') return;
      const mo = !$id('huGoiY').hidden;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!mo) { huChi = 0; return veGoiY(true); }
        if (goiY.length) huChi = (huChi + (e.key === 'ArrowDown' ? 1 : huChi < 0 ? 0 : -1) + goiY.length) % goiY.length;
        veGoiY(true);
      } else if (e.key === 'Enter') { e.preventDefault(); if (mo && goiY.length) chonTk(goiY[Math.max(0, huChi)].id, true); }
      else if (e.key === 'Escape' && mo) { e.preventDefault(); huChi = -1; veGoiY(false); }
      else if (e.key === 'Tab') veGoiY(false);
    });
    document.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'thuTro') { chonTro = t.value; render(); }
      else if (t.id === 'thuLap') laplai = t.checked;
      else if (t.id === 'huTro') huTro = t.value;
    });
    document.addEventListener('click', e => {
      if ($id('huGoiY') && !e.target.closest('#huGoiY,#huTim')) veGoiY(false);
      const d = e.target.closest('[data-thu]')?.dataset; if (!d) return;
      if (d.thu === 'chon') return chonTk(+d.id);
      if (d.thu === 'nhanh') { chipHu = +d.so; $id('thuChip').value = d.so; return; }
      if (d.thu === 'nohu') return choNo($id('huNo'));
      if (d.thu === 'kq') dat(d.kb);
      else if (d.thu === 'khac') dat(document.getElementById('thuKb').value);
      else if (d.thu === 'mat') dat('mat:' + [...document.querySelectorAll('[data-mat]')].map(s => s.value).join(','));
      else if (d.thu === 'ngau') { API.huy(chonTro); note(`${tenTro(chonTro)}: trở lại ngẫu nhiên.`); }
      else if (d.thu === 'bo') { API.huy(d.tro); note(`${tenTro(d.tro)}: trở lại ngẫu nhiên.`); }
      else if (d.thu === 'het') { API.huy(); note('Mọi trò trở lại ngẫu nhiên.'); }
      render();
    });
  });
})();
