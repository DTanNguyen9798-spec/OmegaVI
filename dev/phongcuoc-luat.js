// Chi ban DEV: man chon phong / muc cuoc. Dung chung cho trinh duyet (dev/phongcuoc-web.js) va may chu (dev/phongcuoc.js).
// Moi tro deu co man chon ban / phong: bai la luoi muc cuoc, tro khac la bon phong theo muc, khong vuot tran san co cua tro; tro ban thi chia muc dan cua tro (Me Luoi Day giu ba cua).
// Khong doi ti le hay cach tra. it: it nhat moi cua; toi: nhieu nhat; can: so chip phai co de vao; muc: chip chon san
(() => {
  // Moi tro: [ten man chon, bon [hinh dai dien, ten phong]] xep tu phong nho toi phong to. Hinh dung chu de cua chinh tro do:
  // dai assets/generated/chuga/ban/<hinh>.webp (nguon/phong_chude.py dung tu hinh cua tro; linh-*, phi-*, quay-*, ban-*, bai-* la hinh chu du an gui)
  const bon = (tro, ...ten) => ten.map((t, i) => Array.isArray(t) ? t : [`${tro}-${i + 1}`, t]);
  const P = (tro, tieuDe, ...ten) => [tro, [tieuDe, bon(tro, ...ten)]];
  const PHONG = Object.fromEntries([
    P('taixiu', 'Sới Xúc Xắc', 'Đơn Kim', 'Song Kim', 'Tam Bảo', 'Bát Úp'),
    P('baucua', 'Hội Bầu Cua', 'Bầu Ngọc', 'Cua Son', 'Kim Kê', 'Nai Vàng'),
    P('xocdia', 'Chiếu Xóc Đĩa', 'Đôi Quân', 'Tứ Quân', 'Bát Sứ', 'Bát Son'),
    P('hainhip', 'Nhịp Sấm', 'Lam Nhịp', 'Tử Nhịp', 'Tam Lôi', 'Tứ Lôi'),
    P('sicbo', 'Lồng Sicbo', 'Đơn Ngọc', 'Song Tử', 'Tam Hoa', 'Tam Bảo Lục'),
    P('denlong', 'Phố Lồng Đèn', 'Đèn Son', 'Đèn Đôi', 'Đèn Ba Sắc', 'Hội Đèn'),
    P('trungthu', 'Hội Trăng Rằm', 'Bánh Trăng', 'Đèn Ông Sao', 'Mâm Cỗ', 'Trăng Vàng'),
    P('caoboi', 'Miền Bụi Đỏ', 'Giày Đinh', 'Ngựa Hoang', 'Song Súng', 'Nồi Lửa'),
    P('movang', 'Hầm Mỏ Vàng', 'Đèn Mỏ', 'Cuốc Chim', 'Tinh Thạch', 'Xe Vàng'),
    P('rongbien', 'Biển Mây', 'Cá Chép', 'Phượng Vũ', 'Long Châu', 'Thanh Long'),
    P('xuongkeo', 'Lò Kẹo Trái', 'Dâu Đỏ', 'Táo Caramel', 'Giỏ Ngọt', 'Kẹo Xoáy'),
    P('ruong', 'Vịnh Rương Báu', 'Rương Rêu', 'Rương Bạc', 'Rương Vàng', 'Rương Son'),
    P('vuontrai', 'Vườn Trái Ngọt', 'Chôm Chôm', 'Thanh Long', 'Xoài Vàng', 'Mâm Trái'),
    P('thantai', 'Cửa Tài Lộc', 'Đồng Tiền', 'Hồ Lô', 'Cóc Ngọc', 'Tụ Bảo'),
    P('khongoc', 'Kho Cổ Vật', 'Lam Ngọc', 'Hồng Ngọc', 'Đỉnh Đồng', 'Mặt Nạ Ngọc'),
    P('loto', 'Hội Lô Tô', 'Vé Son', 'Lồng Cầu', 'Vé Lộc', 'Kim Bảng'),
    P('duathu', 'Trường Đua', 'Ngựa Nâu', 'Ngựa Lam', 'Cúp Vàng', 'Cúp Son'),
    P('vongquay', 'Vòng Quay Lộc', 'Vòng Son', 'Vòng Ngọc', 'Vòng Kim', 'Vòng Hồng'),
    P('roulette', 'Bánh Xe Vịnh', 'Bánh Son', 'Bánh Ngọc', 'Bánh Kim', 'Bánh Tím'),
    P('baccarat', 'Sảnh Baccarat', 'Nhà Con', 'Nhà Cái', 'Ván Hòa', 'Bốn Lá'),
    P('longho', 'Đấu Trường Long Hổ', 'Long Đầu', 'Hổ Đầu', 'Song Kiếm', 'Vương Miện'),
    P('longhoni', 'Đại Chiến Long Hổ', 'Thanh Long', 'Tử Hổ', 'Kim Long Hổ', 'Song Vương'),
    P('keno', 'Lồng Cầu Keno', 'Đôi Bi', 'Ba Bi', 'Năm Bi', 'Sáu Bi'),
    P('dieu', 'Hội Thả Diều', 'Diều Thoi', 'Diều Bướm', 'Diều Ưng', 'Diều Bát Giác'),
    P('thabi', 'Bàn Thả Bi', 'Bi Đồng', 'Bi Ngọc', 'Bi Vàng', 'Mưa Bi'),
    P('thuyen', 'Bến Thuyền', 'Thuyền Ngọc', 'Thuyền Buồm Đỏ', 'Đôi Thuyền', 'Hạm Đội'),
    P('leothap', 'Tháp Cổ', 'Cổng Đá', 'Bẫy Chông', 'Người Leo', 'Đỉnh Tháp'),
    P('caothe', 'Quầy Thẻ Cào', 'Thẻ Đồng', 'Thẻ Chuông', 'Thẻ Kim Cương', 'Thẻ Vương Miện'),
    P('khobau', 'Đảo Kho Báu', 'Bãi Vắng', 'Rương Chìm', 'Rương Vàng', 'Kho Lớn'),
    // tro ban: hinh chinh la thu bi ban trong tro do
    ['luoi', ['Mẻ Lưới Đầy', [['quay-4', 'Cóc Vàng'], ['ban-3', 'Bạch Tuộc'], ['ban-2', 'Cá Nhà Táng']]]],
    P('mientay', 'Sông Miền Tây', 'Cá Lóc', 'Rắn Hổ', 'Trâu Nước', 'Cá Sấu Chúa'),
    P('vucsau', 'Đáy Vực Sâu', ['quay-3', 'Cá Đèn Lồng'], 'Cá Hồn Ma', 'Cá Dung Nham', 'Thủy Quái'),
    P('sanquai', 'Bãi Săn Thủy Quái', ['ban-1', 'Cơ Giáp Sa'], 'Mập U Linh', 'Cá Giáp Ngọc', 'Rắn Ba Đầu'),
    P('longcung', 'Long Cung', ['quay-1', 'Thất Sắc Ngư'], 'Rùa Rồng', 'Kim Long Ngư', 'Nghê Vàng'),
    P('bangcuc', 'Biển Băng', ['quay-2', 'Cá Băng Tinh'], 'Cá Pha Lê', 'Cá Mặt Trời', 'Cá Voi Trắng'),
    P('khongchien', 'Bầu Trời Lửa', ['phi-2', 'Tiêm Kích'], ['phi-1', 'Pháo Đài Bay'], 'Máy Bay Ra-đa', 'Phi Cơ Đỏ'),
    P('thietgiap', 'Chiến Trường Thép', ['phi-3', 'Chiến Xa Đỏ'], ['phi-4', 'Chiến Xa Đen'], 'Xe Ra-đa', 'Pháo Đài Xích'),
    ['bosslon', ['Hang Boss Lớn', [['linh-ho', 'Ngân Hổ'], ['linh-quy', 'Huyền Quy'], ['linh-rong', 'Hoàng Long'], ['quay-4', 'Cóc Vàng']]]],
    P('xathan', 'Đài Xạ Thần', ['linh-phuong', 'Xích Phượng'], 'Kim Phượng', 'Phượng Lam', 'Lôi Phượng'),
  ]);
  const BAI_BAN = [['bai-1', 'Lục Ngọc'], ['bai-2', 'Hồng Nhung'], ['bai-3', 'Kim Toạ'], ['bai-4', 'Xích Diễm']], CARD = ['xidach', 'caothap', 'tienlen', 'samloc', 'demla', 'phom', 'lieng', 'maubinh', 'baicao', 'poker', 'texas', 'pokerdoi'];
  for (const t of CARD) PHONG[t] = ['Sòng Bài Thượng Lưu', BAI_BAN];
  // Tro ban (luoi.js, bosslon.js, xathan.js): muc dan lay tu sanh cua tro
  const CA = ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap', 'bosslon', 'xathan'];
  const ID = ['tapsu', 'thuong', 'caothu', 'daigia'];
  const nhom = tro => { const [ten, ban] = PHONG[tro] ?? PHONG.taixiu; return { ten, ban }; };
  const TRO = Object.keys(PHONG), BAI = ['tienlen', 'samloc', 'demla', 'phom', 'lieng', 'maubinh', 'baicao', 'poker', 'texas', 'xidach'];
  const DOI_KHANG = ['tienlen', 'samloc', 'demla', 'phom', 'lieng', 'texas']; // co phong choi chung: chi cac muc ban da co
  const TEXAS = [10, 20, 50, 100, 200, 500, 1000, 5000]; // nhu dev/phong-texas.js
  const DON = [10, 50, 100, 500, 1000, 5000, 1e4, 5e4, 1e5]; // ban rieng choi voi may, khi quan tri chua dat muc
  // So lan muc phai co de vao: ban nhieu nguoi (dung coc/toiThieu cua dev/phong-*.js, test canh) va ban mot nguoi (choi.js)
  const HE_CHUNG = { demla: 26, lieng: 4, texas: 10 }, HE_DON = { demla: 26, lieng: 2 };
  // Xoc Dia: chia muc co san, hay gap muoi lan moi phong toi tran
  const chia = (ds, TEN) => { const k = Math.min(4, ds.length); return TEN.slice(0, k).map(([av, ten], i) => { const id = ID[i], m = ds.slice(Math.floor(i * ds.length / k), Math.floor((i + 1) * ds.length / k)); return { id, ten, av, it: m[0], toi: m.at(-1), can: i ? m[0] * 5 : m[0], muc: m, thang: false }; }); };
  const thang = (day, tran, TEN) => {
    const ra = [];
    for (let i = 0; i < 4; i++) {
      const it = day * 10 ** i; if (it > tran) break;
      const cuoi = i === 3 || it * 10 >= tran, toi = cuoi ? tran : it * 10;
      ra.push({ id: ID[i], av: TEN[i][0], ten: TEN[i][1], it, toi, can: i ? it * 5 : it, muc: [1, 2, 5, 10].map(x => it * x).filter(v => v <= toi), thang: true });
      if (cuoi) break;
    }
    return ra;
  };
  // Moi muc cua tro bai la mot ban
  const ban1 = (tro, m, chung, i, n) => ({ id: `m${m}`, av: BAI_BAN[Math.floor(i * 4 / n)][0], ten: `Bàn ${m.toLocaleString('vi-VN')}`, it: m, toi: m, can: m * ((chung ? HE_CHUNG : HE_DON)[tro] ?? 1), muc: [m], thang: false });
  // Phong cua tro ban. sanhCa: [{ muc }] cac sanh cua tro (quan tri dat, khong thi SANH.luoi)
  const phongCa = (tro, sanhCa) => {
    const T = nhom(tro).ban, ds = [...sanhCa].sort((a, b) => a.muc[0] - b.muc[0]);
    if (tro !== 'luoi') return chia(ds.flatMap(s => s.muc), T).map(p => ({ ...p, can: p.it }));
    // Me Luoi Day: dung ba cua cua dev/chuga.js (tach doi muc dan cua sanh cuoi)
    const cua = ds.map(s => s.muc);
    while (cua.length < 3 && cua.at(-1).length > 1) { const c = cua.pop(), g = Math.ceil(c.length / 2); cua.push(c.slice(0, g), c.slice(g)); }
    return cua.map((m, i) => ({ id: `c${i}`, ten: T[i % T.length][1], av: T[i % T.length][0], it: m[0], toi: m.at(-1), can: 0, muc: [...m], thang: false }));
  };
  // ban: [it, nhieu] cua ban chung; rieng: muc quan tri da dat cho tro (mucSanh), da phang; SANH: bang sanh cua config.js; chung: vao ban nhieu nguoi
  const phong = (tro, { ban, rieng, SANH, chung, sanhCa }) => {
    // Boss Lon co bang muc rieng (dev/phong-boss.js): hai phong la hai sanh, moi phong du 5 muc
    if (tro === 'bosslon') return (typeof module === 'object' ? require('./phong-boss.js') : window.PHONG_BOSS).SANH.map((s, i) => ({ id: ID[i + 1], av: nhom(tro).ban[i][0], ten: nhom(tro).ban[i][1], it: s.muc[0], toi: s.muc.at(-1), can: s.muc[0], muc: [...s.muc], thang: false }));
    if (CA.includes(tro)) return phongCa(tro, sanhCa ?? SANH.luoi);
    if (!BAI.includes(tro)) { const T = nhom(tro).ban; return ban ? thang(ban[0], ban[1], T) : rieng ? chia(rieng, T) : thang(10, 1e7, T); }
    const ds = tro === 'texas' ? TEXAS : DOI_KHANG.includes(tro) ? rieng ?? SANH[tro].flatMap(s => s.muc) : rieng ?? DON;
    return ds.map((m, i) => ban1(tro, m, chung && DOI_KHANG.includes(tro), i, ds.length));
  };
  // cuoc: { muc } hay { cua: { cua: chip } }; da: so da dat truoc do trong van (ban chung)
  const hop = (p, cuoc, da = 0) => {
    // muc luon phai trong khoang ban, ke ca khi lenh kem theo cua (cua rong khong duoc mo loi lach)
    if (cuoc.muc !== undefined && !(cuoc.muc >= p.it && cuoc.muc <= p.toi)) return false;
    if (cuoc.cua && typeof cuoc.cua === 'object') { const v = Object.values(cuoc.cua); return v.every(n => n >= p.it && (p.thang || n <= p.toi)) && (!p.thang || v.reduce((a, b) => a + b, da) <= p.toi); }
    return cuoc.muc === undefined || cuoc.muc >= p.it && cuoc.muc <= p.toi;
  };
  const vi = n => n.toLocaleString('vi-VN');
  const cau = p => p.it === p.toi ? `${p.ten} chỉ nhận mức ${vi(p.it)} chip. Đổi bàn để đặt mức khác.` : `Phòng ${p.ten} chỉ nhận cược từ ${vi(p.it)} đến ${vi(p.toi)} chip. Đổi phòng để đặt mức khác.`;
  const API = { TRO, BAI, CA, DOI_KHANG, HE_CHUNG, PHONG, nhom, phong, hop, cau };
  if (typeof module === 'object') module.exports = API; else window.PHONG_LUAT = API;
})();
