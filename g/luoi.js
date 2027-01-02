// Me Luoi Day: ban luoi bat ca tren canvas. Moi ten dung tien to lu/LU.
// Moi vien trung ca: xac suat bat = LU_RTP / (1000 * he so), tra he so * muc dan => tra ve ly thuyet 95,5%.
const LU_RTP = 955, luTile = () => window.tile?.(luVg) ?? LU_RTP, luPhan = () => (luTile() / 10).toFixed(1).replace('.', ',');
const LU_BETS = /*{DEV*/[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000]/*LIVE:[100, 200, 300, 500, 1000, 2000, 3000, 5000]}*/; // bac sung theo muc; ban DEV 15 bac, moi sanh 5 sung rieng. Goi LIVE tam bac sung: moi bac mot khau, mot vien dan (LU_KIT)
const luNhan = b => b >= 1000 ? String(b / 1000).replace('.', ',') + 'K' : String(b); // chu tren nut va bien sung
// Nhip ban (gap, ms giua hai vien) va toc do dan. Sung nguoi choi: moi muc dan cung mot nhip LU_BAN; LU_SUNG chi con cho sung May
const LU_SUNG = [{ gap: 30, toc: 2.2 }, { gap: 39, toc: 2 }, { gap: 51, toc: 1.8 }, { gap: 75, toc: 1.6 }]; // theo luCap
const LU_BAN = LU_SUNG[0];
// Phao: gia = so lan muc dan phai tra moi vien, bat = nhan xac suat bat, nhip = nhan gap, phi = chip tra moi lan doi sang phao. Quan tri dat qua window.phaoCa(id)
const LU_PHAO = { gia: 2, bat: 2, nhip: 3, phi: 5000 };
function luPhaoSo() {
  const q = window.phaoCa?.(luVg) || {}, ra = { ...LU_PHAO };
  for (const k of ['gia', 'bat', 'nhip']) if (Number.isFinite(q[k]) && q[k] > 0) ra[k] = q[k];
  if (Number.isSafeInteger(q.phi) && q.phi >= 0) ra.phi = q.phi;
  return ra;
}
const luGia = (bet, p) => p ? Math.max(1, Math.round(bet * p.gia)) : bet; // chip tru moi vien
// Sanh: chi gioi han muc dan duoc chon, khong doi he so hay ti le. Quan tri co the dat rieng cho tung tro qua window.mucSanh(id)
const LU_SANH = /*{DEV*/[{ id: 'thuong', ten: 'Sảnh Thường', muc: [50, 100, 200, 300, 400] }, { id: 'giua', ten: 'Sảnh Giữa', muc: [500, 600, 700, 800, 900] }, { id: 'lon', ten: 'Sảnh Lớn', muc: [1000, 2000, 3000, 4000, 5000] }]/*LIVE:[{ id: 'thuong', ten: 'Sảnh Thường', muc: [100, 200, 300, 500] }, { id: 'lon', ten: 'Sảnh Lớn', muc: [1000, 2000, 3000, 5000] }]}*/;
function luSanhDs() {
  const ds = window.mucSanh?.(luVg);
  const ok = (Array.isArray(ds) ? ds : []).map(x => ({ id: String(x?.id), ten: String(x?.ten ?? ''), muc: [...new Set(Array.isArray(x?.muc) ? x.muc : [])].filter(b => Number.isSafeInteger(b) && b > 0).sort((a, b) => a - b) })).filter(x => x.muc.length);
  return ok.length ? ok : LU_SANH;
}
/*{DEV*/// Muc dan -> hinh sung. Sanh Thuong 0,1,2,3,8; Giua 10..14; Lon 4,5,6,7,9 (8..14 ghep o cuoi khoi sung): ba sanh khong chung khau nao
const LU_BAC_MUC = [0, 1, 2, 3, 8, 10, 11, 12, 13, 14, 4, 5, 6, 7, 9];
/*LIVE:}*/const luBac = b => /*{DEV*/LU_BAC_MUC[Math.max(0, LU_BETS.findLastIndex(x => x <= b))]/*LIVE:Math.max(0, LU_BETS.findLastIndex(x => x <= b))}*/; // hinh sung theo muc dan, muc la thi lay bac gan nhat o duoi
const luCapBac = bac => /*{DEV*/[0, 0, 1, 1, 2, 2, 3, 3, 1, 3, 2, 2, 2, 2, 2][bac]/*LIVE:bac >> 1}*/;
const luCap = b => luCapBac(luBac(b)); // co hieu ung 0..3
const LU_NHANH = 1.8; // nhip song cua ca vung: ca boi, dan, no, xu deu nhanh them 80%
const LU_AIR = 40; // so vien toi da dang bay
// m: he so, len: chieu dai, spd: toc do, n: so con moi dan, max: toi da tren man, wt: do hay xuat hien
const LU_FISH = [
  { id: 'com', name: 'Cá cơm', m: 2, len: 64, spd: 70, n: 8, max: 12, wt: 26 },
  { id: 'he', name: 'Cá hề', m: 3, len: 86, spd: 58, n: 6, max: 8, wt: 20 },
  { id: 'buom', name: 'Cá bướm', m: 5, len: 98, spd: 50, n: 5, max: 6, wt: 16 },
  { id: 'noc', name: 'Cá nóc', m: 8, len: 106, spd: 36, n: 3, max: 4, wt: 12 },
  { id: 'duoi', name: 'Cá đuối', m: 12, len: 170, spd: 40, n: 1, max: 3, wt: 8 },
  { id: 'rua', name: 'Rùa biển', m: 20, len: 170, spd: 28, n: 1, max: 2, wt: 7 },
  { id: 'muc', name: 'Mực ống', m: 30, len: 188, spd: 46, n: 1, max: 2, wt: 5 },
  { id: 'kiem', name: 'Cá kiếm', m: 45, len: 246, spd: 84, n: 1, max: 1, wt: 4 },
  { id: 'map', name: 'Cá mập', m: 70, len: 296, spd: 34, n: 1, max: 1, wt: 2 },
  { id: 'rong', name: 'Rồng biển', m: 150, len: 150, spd: 38, n: 1, max: 1, wt: 0 },
];
// Dang cua tung hinh. cao: nua be cao vung trung dan, nhip: nhip quay moi giay, tren: nhin tu tren nen xoay han theo huong boi, uon: do mem than, trum: rong trum (dai khung nguyen con, khong uon anh, khong bi hut)
const LU_DANG = {
  com: { cao: 15, nhip: 2.1 }, neon: { cao: 17, nhip: 1.9 }, he: { cao: 26, nhip: 1.35 }, xanh: { cao: 27, nhip: 1.25 }, buom: { cao: 32, nhip: 1.1 }, noc: { cao: 28, nhip: 1 },
  duoi: { cao: 42, nhip: .55, tren: 1, uon: 0 }, rua: { cao: 40, nhip: .5, tren: 1, uon: 0 }, muc: { cao: 18, nhip: .8, tren: 1, uon: .5 }, kiem: { cao: 20, nhip: 1.2 }, map: { cao: 25, nhip: .8 },
  rong: { nhip: .4, dung: 1, trum: 1 },
  // Long Cung
  cavang: { nhip: 1.5 }, koi: { nhip: 1.1, tren: 1 }, tien: { nhip: 1 }, haima: { nhip: .9, uon: .3 }, cua: { cao: 40, nhip: 1.2, tren: 1, uon: 0 }, ocanh: { nhip: .7, uon: .3 }, bachtuoc: { nhip: .7, uon: .4 }, carong: { nhip: 1 }, nghe: { nhip: .8 }, quy: { nhip: .45, tren: 1 },
  // Bien Bang
  tuyet: { nhip: 1.8 }, krill: { nhip: 1.7 }, cobang: { nhip: 1.2 }, canhcut: { nhip: 1.4, tren: 1 }, haicau: { nhip: .9 }, cuatuyet: { nhip: 1.1, tren: 1 }, kylanbien: { nhip: .8 }, voitrang: { nhip: .65 }, satthu: { nhip: .75 }, lunggu: { nhip: .45 },
  // Song Nuoc Mien Tay: oc va ran dung thang, chi lat trai phai
  ocbuou: { nhip: .55, dung: 1 }, ech: { nhip: 1.1, tren: 1 }, tomcang: { nhip: 1.1 }, cuadong: { cao: 39.3948, nhip: 1.1, tren: 1, uon: 0 }, caloc: { nhip: 1.1 }, raica: { nhip: 1 }, trau: { nhip: .8, uon: .2 }, ran: { nhip: .7, dung: 1 }, baba: { nhip: .7, tren: 1 }, casau: { nhip: .65 },
  // San Thuy Quai: mao quy, ran ba dau dung thang
  quyrang: { nhip: 1.3 }, luondien: { cao: 13, nhip: 1.1 }, maoquy: { nhip: .9 }, bogiap: { nhip: .8, tren: 1, uon: .3 }, mapbua: { cao: 25, nhip: .85 }, ruagai: { cao: 38, nhip: .5, tren: 1, uon: 0 }, mucma: { cao: 17, nhip: .7, tren: 1, uon: .5 }, langbien: { cao: 18, nhip: .75 }, giapco: { cao: 24, nhip: .7 }, badau: { cao: 34, nhip: .45, dung: 1 },
/*{DEV*/  // may bay, xe tang: nhin tu tren, khong uon than; xich: chieu dai mot vong khung (mat xich, gai lop) tren than
  bdrone: { cao: 34, nhip: 1, tren: 1, uon: 0 }, btuan: { cao: 41, nhip: 1, tren: 1, uon: 0 }, btruc: { cao: 14, nhip: 1, tren: 1, uon: 0 }, bcanh: { cao: 36, nhip: 1, tren: 1, uon: 0 },
  bthuy: { cao: 44, nhip: 1, tren: 1, uon: 0 }, bphan: { cao: 44, nhip: 1, tren: 1, uon: 0 }, bvutrang: { cao: 24, nhip: 1, tren: 1, uon: 0 }, bvantai: { cao: 41, nhip: 1, tren: 1, uon: 0 },
  bkhicau: { cao: 20, nhip: 1, tren: 1, uon: 0 }, btang: { cao: 35, nhip: 1, tren: 1, uon: 0 }, boanhtac: { cao: 36, nhip: 1, tren: 1, uon: 0 }, bphaodai: { cao: 44, nhip: 1, tren: 1, uon: 0 },
  btrinhsat: { cao: 28, nhip: 1, tren: 1, uon: 0, xich: .067 }, bjeep: { cao: 27, nhip: 1, tren: 1, uon: 0, xich: .061 }, btai: { cao: 23, nhip: 1, tren: 1, uon: 0, xich: .049 }, bbanxich: { cao: 25, nhip: 1, tren: 1, uon: 0, xich: .052 },
  bbocthep: { cao: 27, nhip: 1, tren: 1, uon: 0, xich: .052 }, btangnhe: { cao: 27, nhip: 1, tren: 1, uon: 0, xich: .0281 }, btangchu: { cao: 29, nhip: 1, tren: 1, uon: 0, xich: .0652 }, bphaotu: { cao: 28, nhip: 1, tren: 1, uon: 0, xich: .0266 },
  btenlua: { cao: 29, nhip: 1, tren: 1, uon: 0, xich: .0268 }, btangnang: { cao: 35, nhip: 1, tren: 1, uon: 0, xich: .0234 }, btauhoa: { cao: 11, nhip: 1, tren: 1, uon: 0, xich: .04 }, bphaoxich: { cao: 37, nhip: 1, tren: 1, uon: 0, xich: .0318 },
/*LIVE:}*/  // Vuc Sau
  denlong: { nhip: 1.9 }, dailua: { nhip: 1.7 }, mamlua: { nhip: 1.1 }, suaden: { nhip: .8, uon: .3 }, canden: { nhip: .9 }, ruapha: { nhip: .55, tren: 1 }, muclua: { nhip: .7, uon: .5 }, kiemvang: { nhip: 1.1 }, taungam: { nhip: .6, uon: 0 }, thuyquai: { nhip: .5 },
};
const luDang = id => LU_DANG[id] || {};
// Moi vung nuoc la mot tro: cung bang he so LU_FISH, chi khac hinh, ten, nen va mau. loai: [hinh, ten, chieu dai neu khac]
const LU_VUNG = {
  luoi: { ten: 'Mẻ Lưới Đầy', thu: 'ca', canh: 'Vịnh cá', trum: 'Rồng biển xuất hiện!', nuoc: '#0b4a86', song: .32, nhuom: '#2a9ac830', kinh: ['#d8f4ff', '#2ab0ff', 13, 'giot'] },
  // kinh: kinh nut khi bat trum [mau vet nut, mau quang, so tia, kieu nhanh], xem luKinh
  // nhuom: lop mau phu nhe len nen, toi: hai mau toi dan ra mep, mang: mau vet nang, no: kieu no rieng, luoi: mau luoi bung
  longcung: { ten: 'Long Cung', thu: 'longcung', canh: 'Sân Long Cung', trum: 'Rùa rồng thức giấc!', nuoc: '#02303a', song: .28, nhuom: '#0a504c50', toi: ['#02202850', '#010e14e0'], mang: [120, 255, 214], no: 'xu', luoi: '#4affc8', kinh: ['#ffe9a0', '#10c890', 12, 'ngoc'],
    loai: [['cavang', 'Cá vàng', 78], ['koi', 'Cá chép hoa', 104], ['tien', 'Cá tiên', 104], ['haima', 'Hải mã ngọc', 118], ['cua', 'Cua giáp', 132], ['ocanh', 'Ốc anh vũ', 156], ['bachtuoc', 'Bạch tuộc đỏ', 184], ['carong', 'Cá rồng vàng', 236], ['nghe', 'Nghê biển', 268], ['quy', 'Rùa rồng', 350]] },
  bangcuc: { ten: 'Biển Băng', thu: 'bangcuc', canh: 'Đáy biển băng', trum: 'Cá voi lưng gù ngoi lên!', nuoc: '#24465a', song: .27, nhuom: '#ffffff18', toi: ['#1c405800', '#0a2038c8'], mang: [225, 246, 255], no: 'bot', luoi: '#ff9a3a', kinh: ['#ffffff', '#a8eaff', 18, 'bang'],
    loai: [['tuyet', 'Cá tuyết con', 70], ['krill', 'Tôm hồng', 82], ['cobang', 'Cá cờ băng', 104], ['canhcut', 'Chim cánh cụt', 118], ['haicau', 'Hải cẩu đốm', 160], ['cuatuyet', 'Cua tuyết', 158], ['kylanbien', 'Kỳ lân biển', 196], ['voitrang', 'Cá voi trắng', 240], ['satthu', 'Cá voi sát thủ', 292], ['lunggu', 'Cá voi lưng gù', 350]] },
  mientay: { ten: 'Sông Nước Miền Tây', thu: 'mientay', canh: 'Khúc sông miền Tây', trum: 'Cá sấu chúa nổi lên!', nuoc: '#0a5aa8', song: .3, nhuom: '#fff2c010', toi: ['#04142a70', '#020a16f0'], mang: [210, 240, 255], no: 'lua', luoi: '#38c8ff',
    loai: [['ocbuou', 'Ốc bươu', 104], ['ech', 'Ếch đồng', 122], ['tomcang', 'Tôm càng xanh', 128], ['cuadong', 'Cua đồng', 138], ['caloc', 'Cá lóc', 150], ['raica', 'Rái cá', 158], ['trau', 'Trâu nước', 178], ['ran', 'Rắn hổ mây', 194], ['baba', 'Ba ba núi', 220], ['casau', 'Cá sấu chúa', 330]] },
  vucsau: { ten: 'Vực Sâu', thu: 'vucsau', canh: 'Hội đèn dưới vực', trum: 'Thủy quái vực sâu trỗi dậy!', nuoc: '#0c0e44', song: .3, nhuom: '#4a2aff28', toi: ['#08083000', '#030318d8'], mang: [170, 120, 255], no: 'vang', luoi: '#c86aff', dom: '#d88aff', kinh: ['#e8c8ff', '#8a2aff', 11, 'set'],
    loai: [['denlong', 'Cá đèn lồng', 74], ['dailua', 'Cá dải lụa', 94], ['mamlua', 'Cá mâm lửa', 106], ['suaden', 'Sứa đèn', 116], ['canden', 'Cá cần câu', 146], ['ruapha', 'Rùa pha lê', 160], ['muclua', 'Mực lửa', 206], ['kiemvang', 'Cá kiếm vàng', 300], ['taungam', 'Tàu ngầm vàng', 270], ['thuyquai', 'Thủy quái', 380]/*{DEV*/, ['ldbachtuoc', 'Bạch tuộc khổng lồ', 200, { m: 200, wt: 3, max: 1, spd: 30, n: 1, boss: 1 }]/*LIVE:}*/] },
  // it ca nho, nhieu con to. day: so thu tu loai -> { n, max, wt } thay cua LU_FISH; tran: phan so con cung luc so voi vung khac; nhipTrum: giay giua hai lan trum ra; bac: ten rieng bon bac sung, nut cong tru di qua ca cac sanh.
  // He so, ti le bat (luChet) van chung mot bang LU_FISH: chi doi loai nao hay ra, khong doi muc tra moi vien
  sanquai: { ten: 'Săn Thủy Quái', thu: 'sanquai', canh: 'Nghĩa địa thủy quái', trum: 'Rắn biển ba đầu trồi lên!', nuoc: '#06262a', song: .22, nhuom: '#0a3a3820', toi: ['#04181c00', '#020a0ed0'], mang: [150, 235, 215], no: 'lua', luoi: '#ff5a2a', dom: '#ff7a3a', kinh: ['#ffe0c0', '#ff3a10', 15, 'set'], tran: .42, nhipTrum: [14, 24], bac: ['Lao Săn', 'Đại Bác', 'Pháo Xoay', 'Pháo Diệt Quái'],
    day: [{ n: 4, max: 3, wt: 9 }, { n: 3, max: 3, wt: 9 }, { n: 2, max: 3, wt: 10 }, { n: 2, max: 3, wt: 11 }, { max: 3, wt: 15 }, { max: 2, wt: 14 }, { max: 2, wt: 13 }, { max: 2, wt: 11 }, { max: 1, wt: 8 }, {}],
    loai: [['quyrang', 'Cá quỷ răng', 96], ['luondien', 'Lươn điện', 160], ['maoquy', 'Cá mao quỷ', 122], ['bogiap', 'Bọ giáp biển', 138], ['mapbua', 'Cá mập búa', 222], ['ruagai', 'Rùa gai', 206], ['mucma', 'Mực ma', 262], ['langbien', 'Thằn lằn biển', 300], ['giapco', 'Cá giáp cổ', 310], ['badau', 'Rắn biển ba đầu', 390]] },
/*{DEV*/  // Ban may bay, xe tang (nguon/xe.py, xe_nen.py): 12 loai, chia bang he so giong het Me Luoi Day (luMuoiHai). xe: 'bay' | 'dat' -> ve bang luXeVe
  khongchien: { ten: 'Bầu Trời Lửa', thu: 'khongchien', xe: 'bay', tran: .6, canh: 'Vùng trời chiến sự', trum: 'Pháo đài bay tiến vào!', nuoc: '#0a1a38', song: 0, nhuom: '#ff5a1a6a', toi: ['#2a0a0200', '#140408c8'], mang: [200, 225, 255], no: 'lua', luoi: '#5ac8ff', kinh: ['#e8f4ff', '#2a8aff', 14, 'set'], bac: ['Pháo Nòng Đơn', 'Pháo Nòng Kép', 'Pháo Ba Nòng', 'Pháo Sao Băng'],
    loai: [['bdrone', 'Máy bay không người lái', 70], ['btuan', 'Máy bay tuần tra', 76], ['btruc', 'Trực thăng nhẹ', 90], ['bcanh', 'Tiêm kích cánh quạt', 96], ['bthuy', 'Thủy phi cơ', 106], ['bphan', 'Tiêm kích phản lực', 126], ['bvutrang', 'Trực thăng vũ trang', 160], ['bvantai', 'Vận tải bốn động cơ', 165], ['bkhicau', 'Khí cầu bọc thép', 200], ['btang', 'Phản lực tàng hình', 195], ['boanhtac', 'Oanh tạc cơ hạng nặng', 215], ['bphaodai', 'Pháo đài bay', 260], ['ldtauxanh', 'Tàu xanh chiến hạm', 290, { m: 400, wt: 2, max: 1, spd: 30, n: 1, boss: 1 }]] },
  thietgiap: { ten: 'Chiến Trường Thép', thu: 'thietgiap', xe: 'dat', tran: .55, canh: 'Bãi chiến thiết giáp', trum: 'Pháo đài xích xuất trận!', nuoc: '#1a120a', song: 0, nhuom: '#c87a2a18', toi: ['#140c0400', '#0a0602c0'], mang: [255, 210, 160], no: 'lua', luoi: '#ff8a2a', kinh: ['#ffe8c8', '#ff6a10', 15, 'set'], bac: ['Pháo Chống Tăng', 'Pháo Nòng Đôi', 'Pháo Liên Hoàn', 'Đại Pháo Hỏa Thần'],
    loai: [['btrinhsat', 'Xe trinh sát', 68], ['bjeep', 'Xe jeep súng máy', 76], ['btai', 'Xe tải quân nhu', 98], ['bbanxich', 'Xe bán xích', 102], ['bbocthep', 'Xe bọc thép tám bánh', 118], ['btangnhe', 'Tăng hạng nhẹ', 130], ['btangchu', 'Tăng chủ lực', 165], ['bphaotu', 'Pháo tự hành', 165], ['btenlua', 'Tăng nòng đôi', 178], ['btangnang', 'Tăng hạng nặng', 215], ['btauhoa', 'Tàu hỏa bọc thép', 330], ['bphaoxich', 'Pháo đài xích', 280], ['ldxetang', 'Xe tăng hạng nặng', 260, { m: 600, wt: 2, max: 1, spd: 30, n: 1, boss: 1 }]] },
/*LIVE:}*/};
let luVg = 'luoi';
// Vinh san ho co them hai loai nho chia doi luot voi ca com va ca he, he so giu nguyen
const LU_THEM = [{ ...LU_FISH[0], id: 'neon', name: 'Cá neon', len: 70 }, { ...LU_FISH[1], id: 'xanh', name: 'Cá đuôi vàng', len: 92 }];
/*{DEV*/// Khong gioi han so loai cua mot tro. Loai thu i lay bang goc (LU_FISH; muoi hai cho cho ba tro xe), qua het bang thi lay o cuoi bang; phan tu thu 4 (vd. boss) ghi he so, trong so, so con... rieng
function luLoai(id = luVg) {
  const { loai: l, day, xe, muoiHai } = LU_VUNG[id];
  if (!l) return luMuoiHai();
  const goc = xe || muoiHai ? luMuoiHai() : LU_FISH; // muoiHai: tro dung muoi hai cho ma khong co bang xe (vd. Xa Than)
  return l.map((x, i) => { const g = goc[Math.min(i, goc.length - 1)]; return { ...g, ...day?.[i], ...x[3], id: x[0], name: x[1], len: x[2] || g.len }; });
}
/*LIVE:function luLoai(id = luVg) {
  const { loai: l, day } = LU_VUNG[id];
  if (!l) return luMuoiHai();
  return (l.length > LU_FISH.length ? luMuoiHai() : LU_FISH).map((f, i) => ({ ...f, ...day?.[i], id: l[i][0], name: l[i][1], len: l[i][2] || f.len }));
}
}*/
// Muoi hai cho: com, he chia doi luot cho hai loai moi cho (cung bang cua Me Luoi Day, may bay va xe tang)
function luMuoiHai() {
  const doi = f => ({ ...f, wt: f.wt / 2, max: f.max / 2 });
  return [doi(LU_FISH[0]), doi(LU_THEM[0]), doi(LU_FISH[1]), doi(LU_THEM[1]), ...LU_FISH.slice(2)];
}
// Chu rieng cua tro ban may bay, xe tang (mac dinh la chu cua tro ca)
const luW = (ca, xe) => LU_VUNG[luVg].xe ? xe : ca;

// ===== Toan va ke toan chip =====
// Quan tri chinh rieng tung loai (g/tile.js): co hoi bat tinh tren 1 trieu; khong chinh thi muc chung chia he so
const luRieng = id => window.caChet?.(luVg, id);
const luChet = f => luRieng(f.id) ?? luTile() * 1000 / f.m;
const luCoRieng = () => luLoai().some(f => luRieng(f.id) !== undefined);
/*{DEV*/// Muc rieng cua nguoi nay (khuyen mai nap, dev/kmtile.js) cho ban ca dang mo, ke ca chi mot loai ca
const luMucRieng = () => Object.keys(typeof CFG !== 'undefined' && CFG?.kmTile?.tile || {}).some(k => k === luVg || k.startsWith(`ca:${luVg}:`));
/*LIVE:}*/const luPt = v => v.toLocaleString('vi-VN', { maximumFractionDigits: 4 });
const luKhoang = () => { const a = luLoai().map(f => Math.round(f.m * luChet(f) / 100) / 100), lo = Math.min(...a), hi = Math.max(...a); return lo === hi ? `${luPt(lo)}%` : `từ ${luPt(lo)}% đến ${luPt(hi)}% tùy loài`; };
// bat: nhan xac suat (vien phao), qua mau so thi chac chan bat
const luRoll = (m, r = rnd, id, bat = 1) => { const c = id === undefined ? undefined : luRieng(id), k = x => bat === 1 ? x : Math.round(x * bat); return c === undefined ? r(1000 * m) < k(luTile()) : r(1e6) < k(c); };
const luFresh = () => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {}, ...window.tileMoi?.(luVg) });
const luCur = () => w.live[luVg] && !w.live[luVg].done ? w.live[luVg] : null;
const luChip = () => window.luChipMay?.() ?? w.chip; // chip con ban duoc: may chu giu chip thi bo ra cac vien dang bay, dang cho rut (g/choi.js)
// Ban mot vien: tru chip ngay, ghi vao me dang do
function luShoot(bet) {
  if (!Number.isSafeInteger(bet) || w.chip < bet) return false;
  const L = luCur() || (w.live[luVg] = luFresh());
  L.bet += bet; L.shots++; L.air += bet; L.airN++;
  if (pay(bet)) return true;
  L.bet -= bet; L.shots--; L.air -= bet; L.airN--; return false; // khong tru duoc chip thi khong co vien nao bay de hoan hay trung
}
// Con vien dang bay de tinh khong: vien da trung, da hoan hay da keo luoi thi goi lai khong duoc cong chip lan nua
const luBay = (L, tra, n = 1) => L.airN >= n && L.air >= tra;
// Vien trung ca: tra ve so chip thang (0 la truot). Vien phao: f.tra la so chip da tru, f.bat la he so nhan xac suat; thang van la muc dan nhan he so
// (de trong f chu khong them tham so, vi dev/sanh.js boc ham nay voi dung ba tham so)
function luHit(bet, f, r = rnd) {
  const L = luCur();
  if (!L || !luBay(L, f.tra ?? bet)) return 0;
  L.air -= f.tra ?? bet; L.airN--;
  let win = 0;
  if (luRoll(f.m, r, f.id, f.bat)) { win = bet * f.m; w.chip += win; L.back += win; L.got[f.id] = (L.got[f.id] || 0) + 1; }
  save();
  return win;
}
// Vien khong trung ca nao: hoan chip, coi nhu chua ban
function luRefund(bet, n = 1) {
  const L = luCur();
  if (!L || !n || !luBay(L, bet, n)) return;
  w.chip += bet; L.bet -= bet; L.shots -= n; L.air -= bet; L.airN -= n;
  save();
}
// Phi doi sang phao: tru mot lan, ghi vao me dang do (L.bet) nen vao lich su khi keo luoi; L.phi de soi.js tach phi khoi gia vien
function luPhi(phi) {
  if (!Number.isSafeInteger(phi) || phi < 0 || w.chip < phi) return false;
  if (!phi) return true;
  const L = luCur() || (w.live[luVg] = luFresh()), cu = L.phi || 0;
  L.bet += phi; L.phi = cu + phi;
  if (pay(phi)) return true;
  L.bet -= phi; L.phi = cu; return false;
}
const luLai = L => L.back - (L.bet - L.air); // lai lo cua me, ke ca phi phao; vien dang bay chua tinh
// Tai lai trang giua chung: hoan cac vien con dang bay
const luRecover = () => { const L = luCur(); if (L) luRefund(L.air, L.airN); };
// Dong me: hoan vien dang bay, ghi lich su mot lan. Chip da cong tung vien nen tru back truoc khi settle cong lai.
function luHaul() {
  const L = luCur();
  if (!L) return null;
  luRecover();
  L.done = true;
  if (!L.shots && !L.phi) { save(); return null; }
  w.chip -= L.back;
  settle(luVg, L.bet, L.back);
  return L;
}
for (luVg of Object.keys(LU_VUNG)) luRecover();
luVg = 'luoi';

// ===== Hinh ca: ve mot lan ra anh dem roi dung lai. Quay mat sang phai, than dai 100 =====
const LU_INK = '#3d0b2e';
function luRg(c, a, b, x = -12, y = -14, r = 70) {
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, a); g.addColorStop(1, b);
  return g;
}
function luP(c, d, fill, line = 3, ink = LU_INK) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (line) { c.strokeStyle = ink; c.lineWidth = line; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
  return p;
}
function luO(c, x, y, rx, ry, fill, line = 0, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7);
  c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = LU_INK; c.lineWidth = line; c.stroke(); }
}
function luEye(c, x, y, r) {
  luO(c, x, y, r, r * 1.1, '#fff', 2.2); luO(c, x + r * .22, y + 1, r * .6, r * .6, '#2a0a3a'); luO(c, x + r * .02, y - r * .28, r * .25, r * .25, '#fff');
}
const luGl = (c, x, y, rx, ry) => luO(c, x, y, rx, ry, '#ffffff99', 0, -.45);
const luCheek = (c, x, y) => luO(c, x, y, 6, 3.5, '#ff4d7a88');
// Ve mot bo phan hai lan, doi xung qua truc than
const luBoth = (c, f) => { f(); c.save(); c.scale(1, -1); f(); c.restore(); };
// Duong ve co vien: net to mau toi roi net mau
function luTube(c, d, col, wd) {
  const p = new Path2D(d);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = LU_INK; c.lineWidth = wd + 5; c.stroke(p);
  c.strokeStyle = col; c.lineWidth = wd; c.stroke(p);
}
// parts: [{x, y, amp, mirror, d(c)}] ve sau than, lac quanh diem (x, y)
const LU_ART = {
  com: {
    parts: [{ x: -34, y: 0, amp: .45, d: c => luP(c, 'M4 0L-22-20Q-12 0-22 20Z', luRg(c, '#d8fbff', '#2a86c8', -8, -6, 30)) }],
    body: c => {
      luP(c, 'M-6-16Q6-32 20-17Z', '#3a9ad0');
      luP(c, 'M48 0C34-24-14-20-38-5V5C-14 20 34 24 48 0Z', luRg(c, '#f4ffff', '#3aa0d8'));
      luP(c, 'M-36-3C-12-12 18-14 40-6', null, 4, '#1a5aa8'); luP(c, 'M-30 5Q0 10 26 7', null, 3, '#ffffffcc');
      luEye(c, 28, -3, 9); luP(c, 'M39 6q5 0 7-3', null, 2);
    },
  },
  he: {
    parts: [{ x: -32, y: 0, amp: .4, d: c => luP(c, 'M4-6Q-26-32-26 0T4 6Z', luRg(c, '#ffc04a', '#e8501a', -8, -6, 34)) }],
    body: c => {
      luP(c, 'M-20-24Q0-48 22-24Z', '#ff7a1f'); luP(c, 'M-10 24Q0 40 16 26Z', '#ff7a1f');
      const b = luP(c, 'M48 2C46-30 8-34-18-22-30-14-36-8-36 0-36 8-30 14-18 22 8 34 46 30 48 2Z', luRg(c, '#ffc04a', '#f0501a'));
      c.save(); c.clip(b);
      for (const d of ['M14-36Q30 0 14 36L4 36Q18 0 4-36Z', 'M-16-36Q-4 0-16 36L-26 36Q-14 0-26-36Z']) luP(c, d, '#fff6ec', 2.5);
      c.restore(); luP(c, 'M48 2C46-30 8-34-18-22-30-14-36-8-36 0-36 8-30 14-18 22 8 34 46 30 48 2Z', null);
      luGl(c, 24, -18, 9, 4); luEye(c, 31, -6, 10); luP(c, 'M38 12q6 3 9-4', null, 2.5); luCheek(c, 24, 9);
      luP(c, 'M-2 6q14-4 16 10-12 6-16-10Z', '#ffb02e');
    },
  },
  buom: {
    parts: [{ x: -28, y: 0, amp: .35, d: c => luP(c, 'M4 0L-22-22Q-14 0-22 22Z', luRg(c, '#fff39a', '#ffa000', -8, -6, 30)) }],
    body: c => {
      luP(c, 'M-22-26Q-18-58 22-30Z', '#ffd23e'); luP(c, 'M-22 26Q-18 56 22 30Z', '#ffd23e');
      const d = 'M50 4C40 0 34-30 6-36-18-38-32-16-32 0-32 16-18 38 6 36 34 30 40 10 50 4Z';
      const b = luP(c, d, luRg(c, '#fffbc0', '#ffb400'));
      c.save(); c.clip(b);
      luP(c, 'M-12-40Q4 0-12 40', null, 7, '#4a1a6a'); luP(c, 'M6-40Q22 0 6 40', null, 5, '#4a1a6a'); luP(c, 'M28-32Q34 0 26 32', null, 8, '#20083a');
      luO(c, -22, -10, 9, 9, '#20083a'); luO(c, -22, -10, 4, 4, '#5ff0ff');
      c.restore(); luP(c, d, null);
      luEye(c, 28, -8, 8.5); luP(c, 'M44 8q3 1 5-2', null, 2); luGl(c, 8, -24, 8, 3);
    },
  },
  noc: {
    parts: [{ x: -34, y: 0, amp: .3, d: c => luP(c, 'M4 0L-18-16Q-10 0-18 16Z', '#e8a020') }],
    body: c => {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * 6.283, x = Math.cos(a) * 36, y = Math.sin(a) * 36;
        luP(c, `M${x - Math.sin(a) * 6} ${y + Math.cos(a) * 6}L${x * 1.33} ${y * 1.33}L${x + Math.sin(a) * 6} ${y - Math.cos(a) * 6}Z`, '#f0b030', 2.5);
      }
      const b = new Path2D(); b.arc(0, 0, 38, 0, 7);
      c.fillStyle = luRg(c, '#fff6b0', '#d88a10'); c.fill(b);
      c.save(); c.clip(b); luO(c, 2, 30, 38, 26, '#fff6e0'); c.restore();
      c.strokeStyle = LU_INK; c.lineWidth = 3; c.stroke(b);
      for (const [x, y, r] of [[-20, -18, 4], [-6, -28, 3], [-26, -2, 3], [-8, -12, 2.5]]) luO(c, x, y, r, r, '#a85a10aa');
      luEye(c, 4, -12, 10); luEye(c, 27, -10, 9); luO(c, 28, 12, 7, 8, '#8a1030', 3); luCheek(c, 6, 8);
      luP(c, 'M-18 6q14-4 16 10-12 8-16-10Z', '#ffc62e'); luGl(c, -14, -24, 8, 4);
    },
  },
  duoi: {
    flap: .16,
    parts: [{ x: -26, y: 0, amp: .25, d: c => { luTube(c, 'M4 0C-14 2-24-6-44 2', '#6a5ad8', 4); luP(c, 'M-42-4L-56 2-42 8Z', '#6a5ad8', 2.5); } }],
    body: c => {
      luP(c, 'M46 0C30-8 20-22 0-58-8-40-18-20-34-8Q-40 0-34 8C-18 20-8 40 0 58 20 22 30 8 46 0Z', luRg(c, '#b8b0ff', '#3a2a9a', 0, -10, 70));
      luBoth(c, () => { luP(c, 'M4-42Q10-24 26-12', null, 3, '#ffffff77'); luO(c, -6, -20, 5, 5, '#ffffff99'); luO(c, -18, -8, 3, 3, '#ffffff99'); luEye(c, 26, -9, 6.5); });
      luP(c, 'M44-6q14-6 14 2M44 6q14 6 14-2', null, 4); luP(c, 'M-24 0H20', null, 2.5, '#2a1a7a');
    },
  },
  rua: {
    parts: [
      { x: 16, y: -26, amp: .45, mirror: true, d: c => { luP(c, 'M-8 4C-6-24 14-36 34-32 22-24 14-6 8 6Z', luRg(c, '#b8f56a', '#1f8a4a', 8, -18, 40)); luO(c, 8, -20, 3, 3, '#1a6a3a'); luO(c, 18, -26, 2.5, 2.5, '#1a6a3a'); } },
      { x: -24, y: -22, amp: .3, mirror: true, d: c => luP(c, 'M6 0C-4-20-18-24-26-18-18-12-12 0-6 8Z', '#3aa85a') },
    ],
    body: c => {
      luP(c, 'M-34-5L-50 0-34 5Z', '#3aa85a');
      luO(c, 40, 0, 17, 15, luRg(c, '#d0ff90', '#2a9a4a', 36, -5, 24), 3); luBoth(c, () => luEye(c, 46, -7, 6)); luP(c, 'M54-4q4 4 0 8', null, 2.5);
      luO(c, -4, 0, 38, 34, '#ffd97a', 3); luO(c, -4, 0, 33, 29, luRg(c, '#e8a84a', '#6a3a10', -14, -12, 46), 3);
      luP(c, 'M-16-12H8L18 0 8 12H-16L-26 0Z', luRg(c, '#ffd97a', '#b8701a', -8, -5, 30), 2.5);
      luP(c, 'M-16-12-24-23M8-12 16-23M18 0H29M8 12 16 23M-16 12-24 23M-26 0H-37', null, 2.5);
      luGl(c, -18, -18, 9, 4);
    },
  },
  muc: {
    parts: [-18, -9, 0, 9, 18].map((y, i) => ({ x: -10, y, amp: .22 * (i % 2 ? -1 : 1), d: c => luTube(c, `M4 0C-14 ${y * .5} -28 ${-y * .5} -50 ${y * .7}`, '#d860e8', 7) })),
    body: c => {
      luBoth(c, () => luP(c, 'M22-18Q34-40 54-4L40-10Z', '#b040d0'));
      luP(c, 'M58 0C46-22 20-24-8-23-20-20-20 20-8 23 20 24 46 22 58 0Z', luRg(c, '#ffc0f8', '#8a1ab0', 8, -12, 66));
      for (const [x, y, r] of [[20, -10, 3.5], [30, 6, 3], [38, -4, 2.5], [14, 12, 2.5]]) luO(c, x, y, r, r, '#ffffff88');
      luEye(c, -2, -9, 9.5); luEye(c, -2, 11, 9.5); luGl(c, 24, -16, 12, 3.5);
    },
  },
  kiem: {
    parts: [{ x: -32, y: 0, amp: .35, d: c => luP(c, 'M4 0C-10-6-18-20-22-30-8-22 0-12 6-3V3C0 12-8 22-22 30-18 20-10 6 4 0Z', '#1a3a8a') }],
    body: c => {
      luP(c, 'M-12-12C-8-46 14-40 24-14Z', luRg(c, '#6ac0ff', '#1a2a8a', 0, -30, 36));
      luP(c, 'M36-5L72-1 36 4Z', '#c8e0ff', 2.5);
      luP(c, 'M42 0C30-20-10-17-36-3V3C-10 17 30 18 42 0Z', luRg(c, '#8ad8ff', '#1a3aa0'));
      luP(c, 'M36 5C18 15-10 13-30 3 0 6 18 6 36 5Z', '#eef8ff', 0);
      for (const x of [-18, -6, 6]) luP(c, `M${x}-10q4 6 0 12`, null, 2.5, '#d0f0ff');
      luEye(c, 26, -3, 7); luP(c, 'M2 9q10 2 8 16-10-4-8-16Z', '#2a5ac8');
    },
  },
  map: {
    parts: [{ x: -34, y: 0, amp: .3, d: c => luP(c, 'M6-4C-8-10-16-26-24-36-8-30 2-14 6-4V4C0 12-4 20-16 26-10 14-4 6 6 4Z', luRg(c, '#8ab8e8', '#2a4a8a', -8, -12, 36)) }],
    body: c => {
      luBoth(c, () => luP(c, 'M2-18Q-6-42-30-42-16-28-16-16Z', '#3a68b0'));
      const d = 'M58 2C48-22 14-28-12-19-24-14-34-8-40-4V4C-34 8-24 14-12 19 14 28 48 24 58 2Z';
      const b = luP(c, d, luRg(c, '#a8d8ff', '#2a5098'));
      c.save(); c.clip(b); luP(c, 'M60 6C30 12-10 10-42 2V30H60Z', '#f4faff', 0); c.restore(); luP(c, d, null);
      luP(c, 'M53 9C42 22 26 20 20 8 32 12 42 12 53 9Z', '#8a1030', 2.5);
      luP(c, 'M24 10l3 6 4-5 3 6 4-6 3 5 4-5 3 3 3-6Z', '#fff', 1.5);
      for (const x of [2, 8, 14]) luP(c, `M${x}-6q-4 8 0 14`, null, 2.5);
      luEye(c, 33, -8, 7); luP(c, 'M25-19q9 0 16 8', null, 4); luGl(c, 8, -17, 14, 3.5);
    },
  },
  rong: {
    // than rong la chuoi dot (seg) noi sau dau
    parts: [],
    body: c => {
      luBoth(c, () => {
        luP(c, 'M-10-16C-16-42-34-44-48-44-36-36-32-26-28-12Z', '#ffd23e');
        luP(c, 'M2-20C0-38-12-48-26-54-18-42-16-32-12-18Z', luRg(c, '#fff6b8', '#e89a12', -10, -36, 30));
        luTube(c, 'M40-6C62-10 60-36 40-40', '#ffc62e', 3);
      });
      luP(c, 'M52-10C40-28 8-28-16-22-34-14-34 14-16 22 8 28 40 28 52 10 60 6 60-6 52-10Z', luRg(c, '#8affc0', '#067a5a'));
      luP(c, 'M22 14Q40 8 56 6 46 24 22 14Z', '#8a1030', 2.5); luP(c, 'M30 13l3 6 4-7 4 6 4-7 4 3 3-6Z', '#fff', 1.5);
      luBoth(c, () => { luEye(c, 18, -13, 9); luP(c, 'M6-22q12-10 24 0', null, 5); luO(c, 48, -5, 2.5, 2.5, LU_INK); });
      luO(c, -8, 0, 7, 7, luRg(c, '#ffffff', '#ff2d6a', -10, -3, 10), 2.5); luGl(c, 4, -20, 10, 3);
    },
    seg: c => {
      luBoth(c, () => luP(c, 'M-14-18C-16-34-28-36-34-34-22-26-24-18-20-10Z', '#ffc62e'));
      luO(c, 0, 0, 27, 25, luRg(c, '#8affc0', '#067a5a', -8, -10, 36), 3);
      luP(c, 'M-10-16Q8 0-10 16M4-20Q22 0 4 20', null, 2.5, '#d8ffb0');
      luP(c, 'M-12 0L4-8 14 0 4 8Z', '#ffd23e', 2);
    },
    tail: c => luP(c, 'M16 0C-4-6-14-28-34-30-24-12-24-6-30 0-24 6-24 12-34 30-14 28-4 6 16 0Z', luRg(c, '#ffe27a', '#e0301e', -6, -10, 40)),
  },
};
const LU_W = 156, LU_H = 128; // o anh dem, don vi thiet ke
function luImg(draw, k, x = 0, y = 0) {
  const e = document.createElement('canvas');
  e.width = Math.ceil(LU_W * k); e.height = Math.ceil(LU_H * k);
  const c = e.getContext('2d');
  c.translate(e.width / 2, e.height / 2); c.scale(k, k); c.translate(x, y);
  draw(c);
  return e;
}
// Manh ca 3D (dung tu hinh ve o tren); chua tai xong thi tam dung hinh ve
// Hinh 3D: moi loai mot dai khung boi (assets/generated/ca/lop). Chua tai xong thi ve hinh ve tay.
const LU_CA = {};
/*{DEV*/const LU_NHIN = {};/*LIVE:}*/ // hinh ngang (chi DEV co muc, xem Object.assign ben duoi): 1 mui quay phai, -1 quay trai, 0 chinh dien. Hinh do khong xoay theo huong boi
// [so khung, so cot, trai, tren, rong, cao]: vi tri khung quanh tam ca, don vi 1/100 chieu dai than. ghep.py in ra bang nay
const LU_ANH = {
  com: [44, 4, -57.37, -23.43, 113.13, 48.48],
  neon: [44, 5, -60.56, -37.38, 112.15, 67.29],
  he: [56, 6, -63.16, -42.71, 114.29, 78.2],
  xanh: [56, 7, -56.17, -36.88, 102.13, 73.76],
  buom: [56, 7, -57.75, -53.51, 111.26, 100.66],
  noc: [64, 7, -57.28, -45.44, 108.88, 85.21],
  duoi: [68, 8, -72.98, -59.18, 127.9, 125.39],
  rua: [68, 10, -58.38, -70.0, 118.92, 151.35],
  muc: [68, 5, -73.33, -29.05, 145.24, 61.9],
  kiem: [56, 6, -63.54, -48.97, 135.09, 88.65],
  map: [68, 7, -64.9, -43.33, 125.84, 88.09],
  rong: [40, 5, -143.09, -110.12, 288.62, 225.95],
  bachtuoc: [68, 7, -63.84, -37.71, 121.21, 78.11],
  carong: [56, 6, -65.9, -34.82, 123.42, 70.52],
  cavang: [56, 7, -80.0, -50.67, 126.67, 100.0],
  cua: [56, 8, -57.14, -64.47, 128.94, 134.8],
  haima: [56, 10, -36.92, -50.99, 74.73, 109.89],
  koi: [56, 7, -68.0, -41.0, 120.0, 85.0],
  nghe: [60, 6, -74.12, -49.02, 141.18, 98.04],
  ocanh: [60, 8, -32.33, -35.59, 84.9, 78.37],
  quy: [68, 8, -62.86, -64.13, 141.27, 131.75],
  tien: [56, 8, -57.0, -56.0, 95.0, 115.0],
  baba: [60, 8, -66.01, -56.5, 131.47, 117.48],
  caloc: [56, 5, -65.45, -25.97, 121.21, 51.95],
  casau: [68, 6, -66.17, -28.27, 133.83, 66.17],
  cuadong: [56, 8, -46.86, -57.14, 105.71, 117.14],
  ech: [56, 7, -70.64, -55.74, 127.66, 110.64],
  ocbuou: [56, 7, -28.0, -31.0, 70.0, 65.0],
  raica: [56, 5, -65.51, -23.05, 125.1, 55.97],
  ran: [60, 8, -32.57, -61.66, 79.05, 88.54],
  tomcang: [56, 5, -52.39, -21.93, 134.01, 56.85],
  trau: [60, 7, -58.45, -50.94, 120.82, 101.22],
  canhcut: [56, 7, -54.51, -55.38, 118.68, 114.29],
  cobang: [56, 7, -62.0, -49.0, 110.0, 80.0],
  cuatuyet: [56, 8, -50.37, -57.94, 111.93, 118.52],
  haicau: [60, 6, -64.06, -27.09, 121.12, 66.93],
  krill: [56, 6, -53.54, -23.31, 119.69, 62.99],
  kylanbien: [60, 5, -58.84, -25.81, 126.45, 56.77],
  lunggu: [68, 6, -68.64, -33.78, 127.45, 73.7],
  satthu: [64, 7, -64.78, -49.19, 113.23, 83.53],
  tuyet: [56, 6, -56.3, -28.89, 103.7, 59.26],
  voitrang: [68, 6, -63.14, -27.03, 114.59, 56.22],
  canden: [60, 7, -51.35, -42.27, 104.8, 76.86],
  dailua: [56, 6, -56.83, -26.48, 104.83, 55.17],
  denlong: [56, 6, -54.74, -27.37, 98.25, 56.14],
  kiemvang: [60, 5, -61.13, -38.1, 137.87, 65.31],
  mamlua: [56, 7, -50.73, -41.46, 92.68, 78.05],
  muclua: [68, 7, -73.66, -51.22, 136.59, 85.37],
  ruapha: [64, 8, -50.39, -56.06, 103.94, 113.39],
  suaden: [64, 6, -73.04, -34.78, 113.04, 69.57],
  taungam: [60, 7, -50.0, -43.75, 91.67, 70.83],
  thuyquai: [68, 7, -65.08, -67.62, 146.03, 115.87],
  badau: [44, 6, -80.0, -76.9, 153.55, 127.74],
  bogiap: [28, 4, -65.26, -44.63, 132.63, 88.42],
  giapco: [40, 5, -69.33, -40.53, 124.0, 82.67],
  langbien: [32, 4, -66.4, -31.47, 125.33, 74.67],
  luondien: [28, 3, -69.33, -24.57, 137.14, 47.62],
  maoquy: [28, 5, -61.78, -42.22, 108.89, 84.44],
  mapbua: [32, 5, -70.15, -43.54, 132.31, 89.23],
  mucma: [32, 4, -79.43, -38.86, 135.71, 82.86],
  quyrang: [28, 4, -60.0, -40.0, 115.0, 80.0],
  ruagai: [32, 5, -66.0, -53.33, 130.0, 110.0],
};
/*{DEV*/// ===== Ban may bay, xe tang: hinh nhin tu tren (nguon/xe.py, so lieu trong nguon/xe.json). Hai tro dung chung bo may, toan va chip cua ban ca =====
Object.assign(LU_ANH, { // [so khung, so cot, trai, tren, rong, cao]
  bdrone: [1, 1, -50.5, -62.61, 103.2, 125.22],
  btuan: [1, 1, -51.79, -75.2, 105.74, 150.4],
  btruc: [1, 1, -58.79, -24.6, 108.79, 49.2],
  bcanh: [1, 1, -52.8, -66.2, 107.1, 132.4],
  bthuy: [1, 1, -54.78, -81.7, 109.78, 163.4],
  bphan: [1, 1, -53.91, -53.63, 107.82, 107.25],
  bvutrang: [1, 1, -60.78, -44.7, 122.32, 89.4],
  bvantai: [1, 1, -54.78, -76.2, 107.78, 152.4],
  bkhicau: [1, 1, -54.78, -37.64, 107.78, 75.27],
  btang: [1, 1, -47.74, -64.51, 99.38, 129.03],
  boanhtac: [1, 1, -63.25, -39.05, 126.5, 78.1],
  bphaodai: [1, 1, -62.0, -65.47, 124, 130.94],
  btrinhsat: [8, 4, -49.1, -35.36, 98.8, 70.72],
  bjeep: [8, 4, -52.5, -33.83, 103.2, 67.66],
  btai: [8, 4, -53, -29.3, 107.7, 58.6],
  bbanxich: [8, 4, -52.5, -31.5, 102.2, 63],
  bbocthep: [8, 4, -53, -33.33, 108, 66.66],
  btangnhe: [1, 1, -51.97, -51.97, 103.93, 103.93],
  btangchu: [1, 1, -51.91, -49.06, 103.83, 98.12],
  bphaotu: [1, 1, -51.89, -47.67, 103.77, 95.35],
  btenlua: [1, 1, -51.89, -47.62, 103.77, 95.24],
  btangnang: [1, 1, -51.88, -47.47, 103.77, 94.94],
  btauhoa: [8, 4, -57.9, -13.5, 115.8, 27],
  bphaoxich: [1, 1, -56.0, -43.18, 112, 96.19],
});
// Phan chuyen dong ve luc choi, don vi 1/100 chieu dai, truc y huong len: q canh quat [x, y, ban kinh, so la], l lua phan luc [x, y, co], s khoi [x, y], bui [x, y],
// t thap phao [x, y, ti le], tr nua canh anh thap
const LU_XE = {
  bdrone: { q: [[-49, 0, 17, 2]] },
  btuan: { q: [[53, 0, 24, 3]] },
  btruc: { q: [[7, 0, 56, 3], [-52, 6, 11, 2]] },
  bcanh: { q: [[55, 0, 27, 4]] },
  bthuy: { q: [[30, 24, 17, 3], [30, -24, 17, 3]] },
  bphan: { l: [[-48.33, 12.59, 4.1], [-42.51, -7.69, 4.1]] },
  bvutrang: { q: [[2, 0, 62, 5], [-55, 7, 13, 3]] },
  bvantai: { q: [[16, -47, 13, 4], [20, -25, 13, 4], [20, 25, 13, 4], [16, 47, 13, 4]] },
  bkhicau: { q: [[10, 30, 13, 3], [10, -30, 13, 3]], s: [[-30, 0]] },
  btang: { l: [[-40, 14, 6], [-40, -14, 6]] },
  boanhtac: { q: [[15.06, 29.54, 4.65, 3], [21.82, 21.3, 4.76, 3], [27.95, 13.37, 4.65, 3], [27.95, -13.37, 4.65, 3], [21.82, -21.51, 4.76, 3], [15.06, -29.43, 4.65, 3]], l: [[-8.82, 29.64, 2.54], [-7.34, 20.77, 2.54], [-7.34, -20.87, 2.54], [-9.04, -29.12, 2.54]] },
  bphaodai: { q:  [[18.67, 51.68, 6.75, 4], [25.98, 39.86, 9.19, 4], [33.67, 21.48, 9.19, 4], [33.67, -21.39, 9.19, 4], [25.98, -39.96, 9.19, 4], [18.67, -52.53, 6.75, 4]] },
  btrinhsat: { s: [[-48, 8]], bui: [[-44, 25], [-44, -25]] },
  bjeep: { s: [[-49, -10]], bui: [[-42, 24], [-42, -24]] },
  btai: { s: [[18, -22]], bui: [[-46, 20], [-46, -20]] },
  bbanxich: { s: [[-48, 12]], bui: [[-46, 21], [-46, -21]] },
  bbocthep: { s: [[-50, -12]], bui: [[-45, 24], [-45, -24]], t: [[2, 0]], tr: 48.81 },
  btangnhe: { s: [[-50, 9]], bui: [[-46, 24], [-46, -24]], t: [[0, 0]], tr: 55.33, xi: [2.81, 8, [[-48.58, -25.86, 96.92, 2.66, 0], [-48.58, 23.45, 96.92, 2.66, 1]]] },
  btangchu: { s: [[-52, 10]], bui: [[-48, 23], [-48, -23]], t: [[1.48, 0]], tr: 63.83, xi: [6.52, 3, [[-11.64, -26.58, 51.91, 3.08, 0], [-11.64, 23.62, 51.91, 3.08, 1]]] },
  bphaotu: { s: [[-50, -10]], bui: [[-47, 25], [-47, -25]], t: [[0.11, 0]], tr: 71.81, xi: [2.66, 8, [[-47.12, -28.49, 98.01, 4.1, 0], [-47.12, 24.39, 98.01, 4.1, 1]]] },
  btenlua: { s: [[-52, 12], [-52, -12]], bui: [[-46, 24], [-46, -24]], t: [[-0.17, 0]], tr: 62.86, xi: [2.68, 3, [[-48.01, -28.46, 98.57, 12.63, 0], [-48.01, 15.84, 98.57, 12.63, 1]]] },
  btangnang: { s: [[-52, 11], [-52, -11]], bui: [[-49, 26], [-49, -26]], t: [[0, 0]], tr: 50.7, xi: [2.34, 3, [[-50.78, -27.38, 9.49, 9.05, 0], [-50.78, 18.55, 9.49, 9.16, 1], [41.29, -27.38, 9.6, 9.05, 0], [41.29, 18.55, 9.6, 9.16, 1]]] },
  btauhoa: { s: [[43, 0]], t: [[-36, 0], [-2.5, 0]], tr: 17.45 },
  bphaoxich: { s:  [[-54, 15], [-54, -15]], bui:  [[-50, 29], [-50, -29]], xi:  [3.18, 7, [[-54.84, -29.78, 26.8, 10.6, 0], [24.58, -29.78, 29.49, 10.6, 0], [-54.84, 19.18, 26.8, 10.6, 1], [24.58, 19.18, 29.49, 10.6, 1]]] },
};
// ===== Loai moi (bien the, chi DEV): GIU id, he so, ti le bat va cach tha cua loai goc, chi doi hinh, ten, co va cu dong.
// Hinh: ca o cadev/lop (khong vao goi LIVE), may bay va xe o thu muc cua tro; nguon/chuga.py va nguon/bienthe.py tao, so lieu nguon/bienthe.json
Object.assign(LU_ANH, {
  cduoiquat: [30, 6, -50.42, -36.08, 99.66, 74.04],
  ctre: [30, 6, -47.71, -24.1, 96.61, 58.83],
  csutu: [30, 6, -50.16, -52.44, 97.78, 90.92],
  cnganha: [30, 6, -64.67, -49.66, 121.33, 86.56],
  csua: [30, 6, -48.9, -37.58, 103.87, 81.88],
  clongden: [30, 6, -48.49, -38.95, 106.05, 72.56],
  cbachtuoc: [36, 6, -55.26, -47.76, 106.84, 94.47],
  crongvang: [30, 6, -48.69, -28.44, 97.17, 63.21],
  cmapmay: [30, 6, -51.09, -36.74, 99.53, 65.76],
  cnhatang: [30, 6, -53.3, -38.28, 100.9, 64.8],
  vtenlua: [1, 1, -52.88, -37, 105.88, 74],
  vbonquat: [1, 1, -52.4, -52.4, 104.8, 104.8],
  vbonloa: [1, 1, -50, -54.67, 100, 109.33],
  vhaithan: [1, 1, -53, -71.2, 101, 142.4],
  vcanhbao: [24, 6, -54.78, -65.2, 107.78, 130.4],
  vhaiquat: [1, 1, -50, -24.2, 100, 48.4],
  vmoto: [8, 4, -56, -29, 107.1, 61.51],
  vdemkhi: [16, 4, -53, -36.2, 106, 72.4],
  vrada: [32, 6, -53, -31.9, 106.7, 63.6],
  vphamin: [16, 4, -54.5, -33.1, 107.7, 66.2],
  vrocket: [8, 4, -54, -30.83, 107.7, 61.66],
  vgaidoi: [1, 1, -51, -28.33, 102, 56.67],
  vgaiquay: [1, 1, -51, -22.46, 102, 44.92],
  cbtuoc: [30, 6, -44.93, -32.28, 92.19, 58.36], cbtuocn: [24, 6, -47.26, -36.15, 108.46, 62.23], cbtuoch: [24, 6, -51.13, -58.1, 97.35, 99.16], crua: [30, 6, -68.96, -30.48, 117.05, 97.82],
  cruan: [24, 6, -54.06, -33.19, 114.07, 64.49], cruah: [24, 6, -68.96, -37.8, 117.33, 106.76], cheo: [30, 6, -45.74, -23.72, 93.18, 45.98], cheon: [24, 6, -51.61, -35.95, 99.05, 65.79],
  cheoh: [24, 6, -44.27, -65.79, 91.47, 96.61], csam: [30, 6, -53.39, -34.49, 100.91, 63.61], csamn: [24, 6, -53.13, -38.83, 101.93, 73.83], csamh: [24, 6, -63.61, -35.51, 123.13, 103.2],
  ctom: [30, 6, -55.05, -33.39, 104.43, 62.4], ctomn: [24, 6, -68.98, -68.98, 118.36, 103.14], ctomh: [24, 6, -48.61, -38.55, 101.34, 69.62], ckimlong: [30, 6, -52.38, -34.15, 100.84, 68.53],
  ckimlongn: [24, 6, -54.92, -39.69, 106.61, 77.53], ckimlongh: [24, 6, -68.53, -66.46, 137.3, 131.99], choinuoc: [30, 6, -50.71, -41.95, 97.7, 78.43], cphale: [30, 6, -68.95, -40.59, 118.07, 86.48],
  chonma: [30, 6, -68.97, -37.29, 120.49, 106.26], chonmah: [24, 6, -67.03, -68.97, 123.51, 134.5], cdungnham: [30, 6, -56.19, -45.74, 118.18, 81.03], cdungnhamh: [24, 6, -68.96, -68.96, 130.95, 124.91],
  ctrang: [30, 6, -58.13, -49.51, 113.79, 98.77], cneon: [30, 6, -55.19, -36.18, 104.66, 71.22], cneonh: [24, 6, -55.65, -45.12, 104.89, 101.91], cmattroi: [30, 6, -68.94, -68.94, 126.17, 122.8],
  cgiapngoc: [30, 6, -52.7, -33.68, 99.91, 68.51], cgiapngoch: [24, 6, -54.76, -55.22, 104.03, 107.24], culinh: [30, 6, -56.49, -37.89, 107.7, 72.56], culinhh: [24, 6, -47.99, -53.27, 102.18, 84.73],
  cconga: [30, 6, -50.23, -44.61, 101.86, 75.63], cgiapda: [30, 6, -56.22, -37.36, 116.11, 74.47], cgiapdah: [24, 6, -48.62, -42.01, 98.47, 99.45], cbtcon: [30, 6, -67.09, -25.63, 128.78, 87.06],
  cruacon: [30, 6, -48.93, -34.31, 97.22, 61.96], cheocon: [30, 6, -49.56, -32.91, 97.22, 55.44], csamcon: [30, 6, -52.39, -34.75, 99.59, 62.76], csamconh: [24, 6, -48.24, -34.75, 95.44, 67.17],
  ctomcon: [30, 6, -68.7, -53.87, 117.12, 82.62],
});
Object.assign(LU_XE, {
  vtenlua: { l: [[-49, 0, 6]] },
  vbonquat: { q: [[29, 29, 17, 3], [29, -29, 17, 3], [-29, 29, 17, 3], [-29, -29, 17, 3]] },
  vbonloa: { l: [[-47, 37.17, 7], [-47, -37.17, 7], [-50, 0, 8]] },
  vhaithan: { q: [[39, 25, 17, 3], [39, -25, 17, 3]] },
  vcanhbao: { l: [[-10, 25, 4], [-10, -25, 4]] },
  vhaiquat: { q: [[31, 0, 44, 3], [-34, 0, 44, 3]] },
  vmoto: { s: [[-52, 20]], bui: [[-44, 12], [-30, -24]] },
  vdemkhi: { s: [[-52, 0]], bui: [[-48, 30], [-48, -30]] },
  vrada: { s: [[18, -20]], bui: [[-46, 21], [-46, -21]] },
  vphamin: { s: [[-52, 10]], bui: [[-46, 21], [-46, -21], [42, 18], [42, -18]] },
  vrocket: { s: [[22, -20]], bui: [[-46, 22], [-46, -22]], t: [[-18, 0]], tr: 37 },
  vgaidoi: { s: [[-52, 8], [-52, -12]], bui: [[-48, 24], [-48, -24]], t: [[-4.89, 6.18]], tr: 51.26, xi: [3.48, 4, [[-32.97, 24.21, 66.97, 2.06, 0]]] },
  vgaiquay: { s: [[-52, 8], [-52, -12]], bui: [[-48, 24], [-48, -24]], t: [[-14.45, 4.9]], tr: 36.76, xi: [2.76, 4, [[-36.71, 19.2, 53.09, 1.63, 0]]] },
});
Object.assign(LU_DANG, { cduoiquat: { cao: 34, nhip: 1, uon: 0 }, ctre: { cao: 23, nhip: 1, uon: 0 }, csutu: { cao: 36, nhip: 1, uon: 0 }, cnganha: { cao: 29, nhip: 1, uon: 0 }, csua: { cao: 28, nhip: 0.9, uon: 0 }, clongden: { cao: 35, nhip: 1, uon: 0 }, cbachtuoc: { cao: 35, nhip: 1, uon: 0 }, crongvang: { cao: 25, nhip: 1, uon: 0 }, cmapmay: { cao: 26, nhip: 1, uon: 0 }, cnhatang: { cao: 24, nhip: 1, uon: 0 }, vtenlua: { cao: 32, nhip: 1, tren: 1, uon: 0 }, vbonquat: { cao: 45, nhip: 1, tren: 1, uon: 0 }, vbonloa: { cao: 47, nhip: 1, tren: 1, uon: 0 }, vhaithan: { cao: 50, nhip: 1, tren: 1, uon: 0 }, vcanhbao: { cao: 50, nhip: 1, tren: 1, uon: 0 }, vhaiquat: { cao: 21, nhip: 1, tren: 1, uon: 0 }, vmoto: { cao: 25, nhip: 1, tren: 1, uon: 0, xich: 0.05 }, vdemkhi: { cao: 31, nhip: 0.9, tren: 1, uon: 0 }, vrada: { cao: 27, nhip: 0.7, tren: 1, uon: 0 }, vphamin: { cao: 28, nhip: 1, tren: 1, uon: 0, xich: 0.04 }, vrocket: { cao: 27, nhip: 1, tren: 1, uon: 0, xich: 0.05 }, vgaidoi: { cao: 24, nhip: 1, tren: 1, uon: 0, xich: 0.0348 }, vgaiquay: { cao: 19, nhip: 1, tren: 1, uon: 0, xich: 0.0276 } });
Object.assign(LU_ANH, { crongthan: [30, 5, -141.33, -112.05, 290.16, 178.84], crongthanh: [24, 6, -148.52, -118.08, 312.44, 257.12] }); // trum rong moi (chuga_dot3.py): cung vong trung dan LU_VONG voi rong cu
LU_ANH.ckimlongbay = [48, 6, -50.00, -21.11, 100.00, 42.23]; LU_ANH.ckimlongbayn = [30, 6, -50.10, -21.93, 101.43, 44.17]; LU_ANH.ckimlongbayh = [24, 6, -51.74, -20.09, 102.15, 41.10]; LU_ANH.ckimlongbayz = [30, 6, -52.35, -30.21, 105.52, 53.78]; LU_DANG.ckimlongbay = { cao: 14, nhip: .7, uon: 0 }; // Kim Long bay: nguon/kimlongbay.py
Object.assign(LU_DANG, { crongthan: { nhip: 0.6, dung: 1, trum: 1 }, cbtuoc: { cao: 15, nhip: 0.8, uon: 0 }, crua: { cao: 17, nhip: 0.7, uon: 0 }, cheo: { cao: 19, nhip: 1, uon: 0 }, csam: { cao: 24, nhip: 0.9, uon: 0 }, ctom: { cao: 21, nhip: 1, uon: 0 }, ckimlong: { cao: 24, nhip: 1, uon: 0 }, choinuoc: { cao: 31, nhip: 1, uon: 0 }, cphale: { cao: 28, nhip: 1.1, uon: 0 }, chonma: { cao: 23, nhip: 1, uon: 0 }, cdungnham: { cao: 26, nhip: 1, uon: 0 }, ctrang: { cao: 33, nhip: 0.9, uon: 0 }, cneon: { cao: 21, nhip: 1.2, uon: 0 }, cmattroi: { cao: 50, nhip: 0.7, uon: 0 }, cgiapngoc: { cao: 23, nhip: 0.9, uon: 0 }, culinh: { cao: 29, nhip: 0.9, uon: 0 }, cconga: { cao: 30, nhip: 1, uon: 0 }, cgiapda: { cao: 24, nhip: 0.9, uon: 0 }, cbtcon: { cao: 16, nhip: 1, uon: 0 }, cruacon: { cao: 20, nhip: 0.8, uon: 0 }, cheocon: { cao: 18, nhip: 1.1, uon: 0 }, csamcon: { cao: 18, nhip: 1, uon: 0 }, ctomcon: { cao: 19, nhip: 1, uon: 0 } });
// tro -> loai goc -> [hinh, ten, chieu dai]
// Boss lon (bang boss trong dev, chi doc), tam cot, khong co bien the: khung la mot o cua tep chinh (cot x hang), ti le khung theo o. Tep anh o assets/generated/cadev/lop
Object.assign(LU_ANH, { ldbachtuoc: [48, 8, -80.59, -81.18, 148.82, 148.53], ldtauxanh: [7, 2, -50, -18.75, 100, 37.5], ldxetang: [7, 4, -50, -56.25, 100, 112.5], ldphuong: [72, 9, -50, -56.25, 100, 112.5] }); // tau xanh, xe tang 7 khung (o thu 8 cua tep 4x2 co dau sao, bo nhu Boss Lon); ldphuong ve lai 72 khung 9 cot (nguon/xathan_ld.py)
Object.assign(LU_NHIN, { ldbachtuoc: 0, ldphuong: -1, ldtauxanh: -1, ldxetang: -1 }); // ld* la hinh ngang: tau va xe mui sang trai, phuong hoang dau sang trai, bach tuoc chinh dien
// Boss va trum ca (x150 tro len), nguon/ca_trum.py: dai cadev rieng, boi 48 khung <id>v (bach tuoc: dai chinh), lao <id>n, trung don <id>h, chet <id>z
const LU_TRUMCA = new Set(['rong', 'crongthan', 'quy', 'lunggu', 'casau', 'thuyquai', 'badau', 'ldbachtuoc']);
Object.assign(LU_ANH, { badauh: [24, 6, -126.06, -120.04, 223.38, 189.01], badauv: [48, 8, -115.1, -119.67, 206.56, 184.99], badauz: [30, 6, -126.06, -122.97, 245.68, 219.36], casauh: [24, 6, -106.32, -68.42, 201.7, 144.98], casauv: [48, 8, -96.76, -66.83, 180.03, 124.27], casauz: [30, 6, -106.32, -68.42, 214.13, 146.26], crongthanh: [24, 6, -148.52, -118.08, 312.44, 257.12], crongthanv: [48, 8, -141.33, -112.29, 290.16, 179.08], crongthanz: [30, 6, -177.04, -175.12, 388.06, 344.42], ldbachtuoch: [24, 6, -80, -80.59, 142.35, 142.94], ldbachtuocn: [24, 6, -80.29, -61.47, 150.29, 122.06], ldbachtuocz: [30, 6, -72.94, -81.18, 161.18, 161.47], lungguh: [24, 6, -106.88, -72.02, 191.78, 145.05], lungguv: [48, 8, -97.77, -70.19, 171.45, 127.15], lungguz: [30, 6, -106.88, -72.02, 203.92, 150.21], quyh: [24, 6, -105.24, -101.8, 216.28, 181.97], quyv: [48, 8, -95.15, -103.15, 190.04, 181.97], quyz: [30, 6, -105.24, -106.51, 226.03, 215.27], rongh: [24, 6, -229.68, -191.9, 461.79, 349.09], rongv: [48, 8, -209.06, -191.21, 388.26, 336.72], rongz: [30, 6, -229.68, -196.71, 461.79, 399.26], thuyquaih: [24, 6, -108.89, -111.43, 220.09, 182.19], thuyquaiv: [48, 8, -98.46, -108.65, 196.45, 171.76], thuyquaiz: [30, 6, -108.89, -111.43, 233.65, 203.75] });
Object.assign(LU_ANH, { cmapmayh: [24, 6, -48, -36.74, 96.44, 85.62], cduoiquath: [24, 6, -50.18, -37.25, 101.54, 79.21], clongdenh: [24, 6, -46.4, -39.19, 104.42, 83.95], ctreh: [24, 6, -41.81, -61.68, 91.49, 99.36], csutuh: [24, 6, -53.97, -50.92, 105.9, 90.41], cnganhah: [24, 6, -54.91, -53.91, 109.82, 84.8], crongvangh: [24, 6, -45.01, -46.44, 94.51, 111.08], csuah: [24, 6, -52.51, -37.58, 106.99, 80.73], choinuoch: [24, 6, -54, -47.21, 101.65, 85.22], cphaleh: [24, 6, -54.19, -49.81, 104, 92.24], ctrangh: [24, 6, -53.94, -51.48, 108.37, 103.45], cneonn: [24, 6, -54.28, -38.93, 104.43, 74.43], cmattroih: [24, 6, -15.17, -68.94, 72.05, 105.94], ccongah: [24, 6, -47.18, -44.37, 101.39, 75.4], cbtconh: [24, 6, -67.09, -33.35, 116.16, 102.25], cruaconh: [24, 6, -49.88, -25.1, 98.81, 53.06], cheoconh: [24, 6, -51.48, -32.63, 100.49, 101.59], ctomconh: [24, 6, -53.87, -29.66, 106.22, 66.88] }); // nguon/ca_song.py: dai trung don, boi nhanh cua bien the ca
const LU_HONG = ['ldtauxanh', 'ldxetang']; // co tep khung hong (ten + 'h', tep h cung luoi voi tep chinh): tau xanh, xe tang. Bach tuoc va phuong hoang khong co

Object.assign(LU_XE, { ldtauxanh: {}, ldxetang: {} }); // xe, may bay: luXePha doc LU_XE[id] (khong co thi khong ve); chua co cot xich, canh quat, tru bao
const LU_BIENTHE = {
  longcung: { quy: [['ckimlongbay', 'Hoàng Long', 440]] },
  luoi: { rong: [['crongthan', 'Thần long lam', 150], ['ckimlongbay', 'Hoàng Long', 420]], he: [['ctom', 'Tôm hùm lửa', 112]], xanh: [['cduoiquat', 'Cá đuôi quạt', 108], ['cconga', 'Cá công', 108]], buom: [['ctre', 'Cá trê pha lê', 128]], noc: [['csutu', 'Cá sư tử', 116]], duoi: [['cnganha', 'Cá đuối ngân hà', 176], ['cheo', 'Cá heo xanh', 205]], rua: [['csua', 'Sứa phát sáng', 164], ['crua', 'Rùa ngọc bích', 200]], muc: [['clongden', 'Cá lồng đèn', 184], ['cbachtuoc', 'Bạch tuộc đắm tàu', 192], ['cbtuoc', 'Bạch tuộc san hô', 232]], kiem: [['crongvang', 'Cá rồng vàng', 240], ['ckimlong', 'Kim long', 250]], map: [['cmapmay', 'Cá mập máy', 286], ['cnhatang', 'Cá nhà táng giáp', 290], ['csam', 'Cá mập sấm', 330]] },
  vucsau: { dailua: [['cbtcon', 'Bạch tuộc con', 130]], mamlua: [['cdungnham', 'Cá dung nham', 112]], suaden: [['chonma', 'Cá hồn ma', 134]], canden: [['choinuoc', 'Cá máy hơi nước', 148]], kiemvang: [['cneon', 'Cá kiếm neon', 290]] },
  sanquai: { quyrang: [['csamcon', 'Cá mập sấm con', 108]], maoquy: [['cruacon', 'Rùa xanh', 136]], mapbua: [['culinh', 'Cá mập u linh', 232]], langbien: [['cgiapda', 'Cá giáp đá', 290]], giapco: [['cgiapngoc', 'Cá giáp ngọc', 300]] },
  bangcuc: { tuyet: [['cphale', 'Cá pha lê', 84]], krill: [['ctomcon', 'Tôm hùm con', 98]], cobang: [['ctrang', 'Cá trăng', 108]], canhcut: [['cheocon', 'Cá heo con', 140]], haicau: [['cmattroi', 'Cá mặt trời vàng', 164]] },
  khongchien: { bdrone: [['vtenlua', 'Tên lửa hành trình', 70]], btuan: [['vbonquat', 'Máy bay bốn cánh quạt', 88]], bcanh: [['vbonloa', 'Phi cơ bốn loa phụt', 90]], bthuy: [['vhaithan', 'Tiêm kích hai thân', 100]], bphan: [['vcanhbao', 'Máy bay cảnh báo sớm', 132]], bvutrang: [['vhaiquat', 'Trực thăng hai cánh quạt', 164]] },
  thietgiap: { btrinhsat: [['vmoto', 'Mô tô thùng', 72]], btai: [['vdemkhi', 'Xe đệm khí', 102]], bbanxich: [['vrada', 'Xe ra-đa', 104]], btangnhe: [['vphamin', 'Xe phá mìn', 132]], bphaotu: [['vrocket', 'Pháo phản lực', 166]], btangchu: [['vgaidoi', 'Tăng giáp nòng đôi', 172]], btangnang: [['vgaiquay', 'Tăng gai nòng xoay', 226]] },
};
// Moi lan tha: chia deu giua loai goc va cac bien the da tai xong hinh
function luBienThe(sp) {
  const ds = LU_BIENTHE[luVg]?.[sp.id], i = ds ? Math.random() * (ds.length + 1) | 0 : 0;
  if (!i || !LU_CA[ds[i - 1][0]]?.naturalWidth) return sp;
  const [hinh, name, len] = ds[i - 1]; return { ...sp, hinh, name, len, goc: sp };
}
// Hinh dot 2 (nguon/xedot2.py, so lieu cung o nguon/bienthe.json): loai moi voi khung that (xe khai hoa, may bay nghieng canh, dia bay xoay, nhen may buoc).
// LU_XE them: lap: khung/giay chay vong; muot: hoa hai khung ke; ban: chu ky khai hoa (dung yen o khung dau roi nha dan); than: hop than de va cham (khong tinh lua khoi)
Object.assign(LU_ANH, {
  kdo: [6, 4, -58.06, -56.54, 116.12, 113.09],
  klam: [6, 4, -64.26, -36.32, 128.53, 72.64],
  kluc: [6, 4, -57.89, -40.21, 115.79, 80.43],
  ktruc: [6, 4, -53.89, -35.01, 107.78, 70.02],
  kvang: [8, 4, -60.15, -23.33, 120.3, 46.66],
  ktim: [6, 4, -79.96, -59.06, 159.92, 118.11],
  kong: [1, 1, -54.22, -53.33, 108.44, 106.67],
  kbang: [1, 1, -53.82, -45.31, 107.65, 90.62],
  khoa: [1, 1, -53.39, -53.39, 106.78, 106.78],
  knem: [1, 1, -54.23, -57.42, 108.47, 114.85],
  kdia: [16, 4, -58.44, -58.11, 116.88, 116.22],
  kbach: [1, 1, -53.78, -57.94, 107.57, 115.89],
  kluot: [8, 4, -54.31, -42.24, 108.61, 84.48],
  tbuggy: [6, 4, -69.33, -36.96, 138.67, 73.91],
  tluc: [6, 4, -97.56, -36.25, 195.13, 72.5],
  tdo: [6, 4, -89.06, -35.86, 178.11, 71.72],
  txanh: [6, 4, -83.71, -37.73, 167.41, 75.46],
  ttim: [6, 4, -85.57, -36.85, 171.15, 73.71],
  tvang: [8, 4, -93.73, -38.09, 187.46, 76.18],
  tlua: [8, 4, -54.1, -43.58, 108.21, 87.17],
  tbang: [8, 4, -53.47, -54.45, 106.93, 108.89],
  tdien: [8, 4, -54.08, -43.2, 108.16, 86.4],
  tnhen: [8, 4, -58.93, -70.72, 117.87, 141.44],
  ttrum: [10, 4, -53.81, -51.7, 107.63, 103.4],
  tkep: [8, 4, -70.23, -32.82, 140.46, 65.65],
  tbon: [1, 1, -52.38, -35.53, 104.75, 71.05],
  tgai1: [8, 4, -83.28, -51, 166.56, 102.01],
  tgai2: [8, 4, -82.64, -52.4, 165.27, 104.81],
  tgai3: [16, 4, -97.76, -43.05, 195.53, 86.1],
  tgai4: [16, 4, -96.34, -44.74, 192.68, 89.49],
  tgai5: [8, 4, -80.22, -56.43, 160.43, 112.87],
});
Object.assign(LU_XE, {
  kdo: {lap: 9, than: [0, 0, -42.41, -51.5, 84.82, 102.99]},
  klam: {lap: 10, than: [0, 0, -52, -28.41, 104, 56.81]},
  kluc: {lap: 10, than: [0, 0, -52, -33.11, 104, 66.21]},
  ktruc: {lap: 18, than: [0, 0, -51.66, -32.78, 103.31, 65.56]},
  kvang: {lap: 12, than: [0, 0, -51.86, -21.92, 103.72, 43.85]},
  ktim: {lap: 5, muot: 1, than: [0, 0, -43.9, -51.48, 87.8, 102.95]},
  kong: {l: [[-26.06, -10.54, 3], [-25.67, 11.43, 3]], than: [0, 0, -51.33, -50.89, 102.67, 101.78]},
  kbang: {l: [[-31.99, -7.12, 3], [-31.86, 7.3, 3], [-23.41, 22.26, 3], [-30.13, 23.66, 3]], than: [0, 0, -51.7, -43.33, 103.39, 86.67]},
  khoa: {l: [[-28.73, -7.36, 3], [-28.77, 7.94, 3]], than: [0, 0, -51.69, -51.38, 103.38, 102.77]},
  knem: {l: [[-48, 0, 6]], than: [0, 0, -51.68, -55.51, 103.36, 111.02]},
  kdia: {lap: 14, muot: 1, than: [0, 0, -51.67, -51.17, 103.34, 102.35]},
  kbach: {l: [[-39.24, -13.86, 3], [-39.38, 14.08, 3], [-33.52, -26.03, 3], [-33.31, 26.19, 3]], than: [0, 0, -52, -56.16, 104, 112.32]},
  kluot: {lap: 12, l: [[-34.02, -16.85, 3], [-34.21, 17.16, 3], [-38.16, 0.71, 3]], than: [0, 0, -51.65, -40.11, 103.29, 80.22]},
  tbuggy: {bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], ban: 1, than: [0, 0, -52, -28.62, 104, 57.23]},
  tluc: {bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], ban: 1, than: [0, 0, -52, -27.1, 104, 54.2]},
  tdo: {bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], ban: 1, than: [0, 0, -52, -30.18, 104, 60.37]},
  txanh: {bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], ban: 1, than: [0, 0, -51.68, -27.59, 103.37, 55.17]},
  ttim: {bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], ban: 1, than: [0, 0, -52, -32.17, 104, 64.34]},
  tvang: {bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], ban: 1, than: [0, 0, -51.57, -32.95, 103.14, 65.91]},
  tlua: {lap: 10, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -51.7, -41.63, 103.4, 83.26]},
  tbang: {lap: 6, muot: 1, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -51.51, -52.65, 103.02, 105.3]},
  tdien: {lap: 14, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -51.68, -41.44, 103.36, 82.88]},
  tnhen: {lap: 14, s: [[-48, 0]], than: [0, 0, -51.65, -68.64, 103.31, 137.28]},
  ttrum: {lap: 7, muot: 1, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -51.7, -50.03, 103.4, 100.07]},
  tkep: {lap: 5, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -52, -26.72, 104, 53.44]},
  tbon: {bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -51.95, -34.99, 103.89, 69.98]},
  tgai1: {lap: 7, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -52, -30.88, 104, 61.76]},
  tgai2: {lap: 7, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -52, -33.05, 104, 66.11]},
  tgai3: {lap: 7, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -52, -32.19, 104, 64.37]},
  tgai4: {lap: 9, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -52, -26.6, 104, 53.21]},
  tgai5: {lap: 6, bui: [[-46, 24], [-46, -24]], s: [[-50, 0]], than: [0, 0, -52, -31.84, 104, 63.69]},
});
Object.assign(LU_DANG, {kdo: { cao: 41, nhip: 1, tren: 1, uon: 0 }, klam: { cao: 26, nhip: 1, tren: 1, uon: 0 }, kluc: { cao: 29, nhip: 1, tren: 1, uon: 0 }, ktruc: { cao: 25, nhip: 1, tren: 1, uon: 0 }, kvang: { cao: 17, nhip: 1, tren: 1, uon: 0 }, ktim: { cao: 43, nhip: 1, tren: 1, uon: 0 }, kong: { cao: 38, nhip: 1, tren: 1, uon: 0 }, kbang: { cao: 33, nhip: 1, tren: 1, uon: 0 }, khoa: { cao: 38, nhip: 1, tren: 1, uon: 0 }, knem: { cao: 41, nhip: 1, tren: 1, uon: 0 }, kdia: { cao: 42, nhip: 1, tren: 1, uon: 0 }, kbach: { cao: 42, nhip: 1, tren: 1, uon: 0 }, kluot: { cao: 30, nhip: 1, tren: 1, uon: 0 }, tbuggy: { cao: 27, nhip: 1, tren: 1, uon: 0 }, tluc: { cao: 26, nhip: 1, tren: 1, uon: 0 }, tdo: { cao: 26, nhip: 1, tren: 1, uon: 0 }, txanh: { cao: 27, nhip: 1, tren: 1, uon: 0 }, ttim: { cao: 27, nhip: 1, tren: 1, uon: 0 }, tvang: { cao: 27, nhip: 1, tren: 1, uon: 0 }, tlua: { cao: 31, nhip: 1, tren: 1, uon: 0 }, tbang: { cao: 39, nhip: 1, tren: 1, uon: 0 }, tdien: { cao: 31, nhip: 1, tren: 1, uon: 0 }, tnhen: { cao: 51, nhip: 1, tren: 1, uon: 0 }, ttrum: { cao: 37, nhip: 1, tren: 1, uon: 0 }, tkep: { cao: 24, nhip: 1, tren: 1, uon: 0 }, tbon: { cao: 26, nhip: 1, tren: 1, uon: 0 }, tgai1: { cao: 37, nhip: 1, tren: 1, uon: 0 }, tgai2: { cao: 38, nhip: 1, tren: 1, uon: 0 }, tgai3: { cao: 31, nhip: 1, tren: 1, uon: 0 }, tgai4: { cao: 32, nhip: 1, tren: 1, uon: 0 }, tgai5: { cao: 41, nhip: 1, tren: 1, uon: 0 } });
for (const [vung, ds] of Object.entries({
  khongchien: { bdrone: [['kong', 'Tiêm kích ong vàng', 76]], btuan: [['kdo', 'Phi cơ đỏ song thân', 88]], btruc: [['ktruc', 'Trực thăng Hắc Phong', 104]], bcanh: [['kluc', 'Tiêm kích lục bảo', 100], ['khoa', 'Phản lực hỏa diệm', 104]], bthuy: [['kluot', 'Chiến cơ lướt sóng', 106]], bphan: [['klam', 'Tiêm kích lam điện', 128], ['kbang', 'Phản lực băng giá', 132]], bkhicau: [['kdia', 'Đĩa bay tử quang', 170]], bvantai: [['knem', 'Cường kích ngọc lục', 170]], btang: [['ktim', 'Bóng ma tàng hình', 170]], boanhtac: [['kvang', 'Chiến hạm hoàng kim', 225]], bphaodai: [['kbach', 'Soái hạm bạch kim', 270]] },
  thietgiap: { bjeep: [['tbuggy', 'Xe đột kích sa mạc', 80]], btai: [['tkep', 'Xe hai nòng lục', 100]], bbanxich: [['tnhen', 'Nhện máy đỏ', 112]], bbocthep: [['tdien', 'Xe sấm sét', 120], ['tgai1', 'Xích gai liên thanh', 130]], btangnhe: [['tluc', 'Tăng lục dã chiến', 130], ['tbang', 'Tăng băng giá', 134]], btangchu: [['tdo', 'Tăng đỏ hỏa lực', 165], ['tgai2', 'Xích gai tên lửa', 170]], bphaotu: [['txanh', 'Xe phóng hỏa tiễn', 166], ['tgai4', 'Xích gai khai hỏa', 168]], btenlua: [['ttim', 'Tăng tím plasma', 180], ['tlua', 'Tăng phun lửa', 178]], btangnang: [['tvang', 'Đại tăng hoàng kim', 220], ['tgai3', 'Xích gai hạng nặng', 210]], btauhoa: [['ttrum', 'Quỷ vương thép', 300], ['tgai5', 'Thiết giáp bốc cháy', 270]], bphaoxich: [['tbon', 'Siêu tăng bốn nòng', 260]] },
})) for (const [goc, them] of Object.entries(ds)) (LU_BIENTHE[vung][goc] ||= []).push(...them);
// xe30:dau (nguon/xe30.py ghi, dung sua tay)
Object.assign(LU_ANH, {"bdrone": [1, 1, -54.43, -72.68, 108.87, 145.36], "btuan": [1, 1, -53.95, -69.82, 107.91, 139.64], "btruc": [1, 1, -54.26, -33.81, 108.52, 67.5], "bvutrang": [1, 1, -54.26, -33.81, 108.52, 67.5], "bphan": [1, 1, -53.41, -43.36, 106.82, 86.73], "bcanh": [1, 1, -53.39, -46.45, 106.77, 92.91], "bthuy": [1, 1, -53.59, -47.42, 107.19, 94.84], "kbang": [1, 1, -53.51, -55.4, 107.03, 110.81], "khoa": [1, 1, -53.56, -64.71, 107.13, 129.41], "bvantai": [1, 1, -53.4, -62.47, 106.79, 124.94], "bkhicau": [1, 1, -59.07, -58.12, 118.15, 116.24], "kbach": [1, 1, -53.41, -66.76, 106.81, 133.51], "btang": [1, 1, -53.79, -98.42, 107.57, 196.84], "bphaodai": [1, 1, -53.33, -67.78, 106.66, 135.57], "boanhtac": [1, 1, -52.42, -38.3, 104.83, 76.6], "bjeep": [1, 1, -53.61, -36.28, 107.22, 72.56], "btrinhsat": [1, 1, -53.61, -36.28, 107.22, 72.56], "btai": [1, 1, -53.48, -38.35, 106.95, 76.71], "bbanxich": [1, 1, -53.42, -49.33, 106.85, 98.66], "bbocthep": [1, 1, -53.22, -52.31, 106.45, 104.61], "btangnhe": [1, 1, -52.37, -27.23, 104.74, 54.46], "btangchu": [1, 1, -52.47, -27.6, 104.93, 55.2], "bphaotu": [1, 1, -52.45, -29.28, 104.9, 58.56], "btenlua": [1, 1, -52.45, -29.47, 104.9, 58.94], "btangnang": [1, 1, -52.45, -37.63, 104.9, 75.27], "btauhoa": [1, 1, -52.15, -12.83, 104.31, 25.66], "bphaoxich": [1, 1, -52.86, -25.82, 105.71, 51.63]});
Object.assign(LU_XE, {
  bdrone: {"l": [[-48.35, 15.51, 5.47, 0], [-48.35, -14.9, 5.47, 0]], "den": [[-24.63, 68.12, "#ff3a2a"], [-24.63, -68.12, "#3aff7a"]], "loi": [[-3.95, 20.98, 9.12, "#ffb020"], [-3.95, -20.37, 9.12, "#ffb020"]], "ta": [[-22.81, -26.46, -8.21, -28.89, -11.86, -42.27, -27.67, -56.87], [-22.81, 26.46, -8.21, 28.89, -11.86, 42.27, -27.67, 56.87]], "mui0": [[50.78, 20.37], [50.78, -19.77]], "than": [0, 0, -52, -70.25, 104, 140.49]},
  btuan: {"q": [[33.93, 33.2, 19.53, 3], [33.93, -32.71, 19.53, 3]], "den": [[11.96, 65.18, "#ff3a2a"], [11.96, -65.67, "#3aff7a"]], "s": [[-4.64, 33.2], [-4.64, -32.71]], "ta": [[-0.24, -40.04, 9.03, -40.04, 11.96, -58.59, 4.64, -60.54], [-0.24, 40.53, 9.03, 40.53, 11.96, 59.08, 4.64, 61.03]], "than": [0, 0, -52, -67.87, 104, 135.74]},
  btruc: {"q": [[19.19, 0.0, 33.59, 4], [-43.6, -2.91, 5.49, 2]], "den": [[-32.62, 14.21, "#ff3a2a"], [-32.62, -14.21, "#3aff7a"]], "s": [[-3.55, 9.69], [-3.55, -9.69]], "mui0": [[51.35, -6.14], [20.35, 16.8], [20.35, -16.8]], "than": [0, 0, -52, -31.33, 104, 62.66]},
  bvutrang: {"q": [[19.19, 0.0, 33.59, 4], [-43.6, -2.91, 5.49, 2]], "den": [[-32.62, 14.21, "#ff3a2a"], [-32.62, -14.21, "#3aff7a"]], "s": [[-3.55, 9.69], [-3.55, -9.69]], "mui0": [[51.35, -6.14], [20.35, 16.8], [20.35, -16.8]], "than": [0, 0, -52, -31.33, 104, 62.66]},
  bphan: {"l": [[-46.01, 6.35, 3.88, 1], [-46.01, -6.35, 3.88, 1]], "den": [[-25.91, 38.78, "#ff3a2a"], [-25.91, -38.78, "#3aff7a"]], "ta": [[-31.2, -16.92, -23.8, -17.63, -25.21, -34.55, -30.49, -35.25], [-50.94, -14.81, -45.3, -12.69, -44.6, -21.15, -50.94, -23.97], [-31.2, 16.92, -23.8, 17.63, -25.21, 34.55, -30.49, 35.25], [-50.94, 14.81, -45.3, 12.69, -44.6, 21.15, -50.94, 23.97]], "mui0": [[-2.64, 29.61], [-2.64, -29.61]], "than": [0, 0, -52, -41.95, 104, 83.91]},
  bcanh: {"l": [[-45.41, 6.59, 3.81, 0], [-45.41, -6.59, 3.81, 0]], "den": [[-28.77, 42.29, "#ff3a2a"], [-28.77, -42.29, "#3aff7a"]], "ta": [[-28.77, -18.37, -22.19, -17.68, -22.19, -34.32, -28.77, -38.48], [-50.61, -16.99, -43.68, -14.21, -43.68, -23.23, -50.61, -26.0], [-28.77, 18.37, -22.19, 17.68, -22.19, 34.32, -28.77, 38.48], [-50.61, 16.99, -43.68, 14.21, -43.68, 23.23, -50.61, 26.0]], "mui0": [[-6.24, 31.89], [-6.24, -31.89]], "than": [0, 0, -52, -45.07, 104, 90.13]},
  bthuy: {"l": [[-45.23, 19.52, 5.18, 1], [-45.23, -19.13, 5.18, 1]], "loi": [[-12.95, 19.52, 4.38, "#40e8ff"], [-12.95, -19.13, 4.38, "#40e8ff"], [27.3, 0.0, 7.97, "#40d8ff"]], "den": [[-40.84, 44.63, "#ff3a2a"], [-40.84, -44.63, "#3aff7a"]], "ta": [[-41.64, -30.28, -35.26, -29.49, -36.86, -43.83, -41.64, -44.63], [-41.64, 30.28, -35.26, 29.49, -36.86, 43.83, -41.64, 44.63]], "mui0": [[50.01, 19.13], [50.01, -19.13]], "than": [0, 0, -52, -45.82, 104, 91.65]},
  kbang: {"l": [[-45.95, 8.89, 4.92, 1], [-45.95, -8.89, 4.92, 1]], "loi": [[-8.51, 10.78, 5.29, "#50f0ff"], [-8.51, -10.78, 5.29, "#50f0ff"]], "den": [[-38.76, 52.19, "#ff3a2a"], [-38.76, -52.19, "#3aff7a"]], "ta": [[-30.44, -24.77, -22.88, -20.99, -26.66, -37.63, -34.98, -45.19], [-30.44, 24.77, -22.88, 20.99, -26.66, 37.63, -34.98, 45.19]], "mui0": [[-2.08, 39.9], [-2.08, -39.9]], "than": [0, 0, -52, -53.7, 104, 107.4]},
  khoa: {"l": [[-44.96, 10.36, 5.08, 0], [-44.96, -9.19, 5.08, 0], [-35.97, 47.5, 1.95, 0, 0.5], [-32.06, 37.34, 1.95, 0, 0.4], [-28.93, 28.74, 1.95, 0, 0.3], [-35.97, -47.5, 1.95, 0, -0.5], [-32.06, -37.34, 1.95, 0, -0.4], [-28.93, -28.74, 1.95, 0, -0.3]], "den": [[-39.1, 59.43, "#ff3a2a"], [-39.1, -59.43, "#3aff7a"]], "loi": [[-8.99, 13.49, 5.86, "#ff8020"], [-8.99, -13.49, 5.86, "#ff8020"]], "mui0": [[18.77, 22.48], [18.77, -22.48]], "than": [0, 0, -52, -63.14, 104, 126.29]},
  bvantai: {"l": [[-13.96, 47.81, 3.84, 3], [-13.96, 34.2, 3.84, 3], [-13.96, -47.81, 3.84, 3], [-13.96, -34.2, 3.84, 3]], "s": [[-13.96, 47.81], [-13.96, -47.81]], "den": [[-1.74, 59.33, "#ff3a2a"], [-1.74, -59.33, "#3aff7a"]], "ta": [[-5.58, -37.34, 0.7, -37.34, -0.7, -54.09, -6.28, -54.09], [-50.95, -10.82, -45.37, -10.82, -45.37, -21.99, -50.95, -21.99], [-5.58, 37.34, 0.7, 37.34, -0.7, 54.09, -6.28, 54.09], [-50.95, 10.82, -45.37, 10.82, -45.37, 21.99, -50.95, 21.99]], "mui0": [[20.94, 47.81], [20.94, -47.81], [51.65, 7.68], [51.65, -7.33]], "than": [0, 0, -52, -61.07, 104, 122.15]},
  bkhicau: {"xoay": 0.7, "loi": [[0.0, 0.0, 13.76, "#d040ff"], [48.18, 0.0, 7.65, "#d040ff"], [34.07, -34.07, 7.65, "#d040ff"], [0.0, -48.18, 7.65, "#d040ff"], [-34.07, -34.07, 7.65, "#d040ff"], [-48.18, -0.0, 7.65, "#d040ff"], [-34.07, 34.07, 7.65, "#d040ff"], [-0.0, 48.18, 7.65, "#d040ff"], [34.07, 34.07, 7.65, "#d040ff"]], "than": [0, 0, -52, -56.4, 104, 112.79]},
  kbach: {"l": [[-27.05, 47.43, 4.22, 0], [-50.95, 17.22, 5.97, 0], [-27.05, -47.43, 4.22, 0], [-50.95, -17.22, 5.97, 0], [-45.32, 29.51, 3.51, 0, -0.5], [-45.32, -29.51, 3.51, 0, 0.5]], "loi": [[-9.84, 0.0, 10.54, "#fff0b0"], [-15.11, 47.43, 4.22, "#60d0ff"], [-9.84, 28.11, 4.22, "#60d0ff"], [24.59, 23.89, 5.62, "#40d8ff"], [-15.11, -47.43, 4.22, "#60d0ff"], [-9.84, -28.11, 4.22, "#60d0ff"], [24.59, -23.89, 5.62, "#40d8ff"]], "den": [[-22.84, 62.54, "#ff3a2a"], [-22.84, -62.54, "#3aff7a"]], "mui0": [[14.41, 48.84], [24.95, 34.78], [24.95, 31.27], [14.41, 44.97], [14.41, -48.84], [24.95, -34.78], [24.95, -31.27], [14.41, -44.97]], "ta": [[-19.32, -27.41, -14.41, -23.19, -19.32, -37.95, -24.24, -40.05], [-19.32, 27.41, -14.41, 23.19, -19.32, 37.95, -24.24, 40.05]], "than": [0, 0, -52, -65.35, 104, 130.7]},
  btang: {"l": [[-37.72, 18.52, 6.25, 2], [-37.72, -18.52, 6.25, 2]], "den": [[-29.68, 87.26, "#d070ff"], [-29.68, -87.26, "#d070ff"]], "loi": [[35.93, 4.24, 6.25, "#a050ff"], [35.93, -4.24, 6.25, "#a050ff"], [-2.9, 18.52, 4.02, "#a050ff"], [-2.9, -18.52, 4.02, "#a050ff"]], "ta": [[-43.97, -81.91, -37.72, -89.05, -23.43, -59.59, -25.22, -53.34], [-43.97, 81.91, -37.72, 89.05, -23.43, 59.59, -25.22, 53.34]], "than": [0, 0, -52, -96.64, 104, 193.27]},
  bphaodai: {"l": [[-22.1, 42.2, 3.99, 0], [-14.12, 24.59, 3.99, 0], [-39.04, 12.96, 4.32, 0], [-22.1, -42.2, 3.99, 0], [-14.12, -24.59, 3.99, 0], [-39.04, -12.96, 4.32, 0]], "loi": [[4.49, 0.0, 7.31, "#ff3020"]], "den": [[-3.16, 62.47, "#ff3a2a"], [-3.16, -62.47, "#3aff7a"]], "ta": [[-20.77, -57.81, -15.78, -57.81, -7.14, -37.21, -12.46, -35.22], [-20.77, 57.81, -15.78, 57.81, -7.14, 37.21, -12.46, 35.22]], "mui0": [[20.1, 45.85], [21.43, 39.87], [42.7, 11.3], [20.1, -45.85], [21.43, -39.87], [42.7, -11.3]], "than": [0, 0, -52, -66.29, 104, 132.58]},
  boanhtac: {"mon": [[0, 0, 57, 44, 17.0, 21.6, -15.98, -0.1, 0, 0.5, 0.0, 1, 0], [59, 0, 57, 44, 17.0, 21.6, 19.31, -0.1, 0, 0.5, 2.1, 1, 0], [118, 0, 57, 44, 17.0, 21.6, 32.8, -0.1, 0, 0.5, 4.2, 1, 0]], "mk": 0.22376, "mui": [[0, 7.68, -0.83, 22], [0, 7.68, 1.25, 22], [1, 7.68, -0.83, 22], [1, 7.68, 1.25, 22], [2, 7.68, -0.83, 22], [2, 7.68, 1.25, 22]], "q": [[15.36, 28.96, 4.77, 3], [21.8, 21.17, 4.77, 3], [27.82, 13.18, 4.77, 3], [27.82, -13.08, 4.77, 3], [21.8, -21.17, 4.77, 3], [15.36, -28.96, 4.77, 3]], "l": [[-12.25, 28.85, 2.08, 0], [-10.07, 20.86, 2.08, 0], [-10.07, -20.86, 2.08, 0], [-12.25, -28.85, 2.08, 0]], "s": [[-12.25, 20.86], [-12.25, -20.86]], "den": [[-3.43, 36.43, "#ff3a2a"], [-3.43, -36.43, "#3aff7a"], [-50.65, -0.21, "#ffffff"]], "than": [0, 0, -52, -37.26, 104, 74.52]},
  bjeep: {"mon": [[0, 0, 87, 42, 16.6, 20.5, -8.06, -0.4, 0, 0.8, 0.0, 1, 0]], "mk": 0.62539, "mui": [[0, 38.7, 0.4, 16]], "s": [[-52.4, -10.88]], "bui": [[-48.37, 28.62], [-48.37, -28.62]], "den": [[48.37, 16.53, "#fff0c0"], [48.37, -16.53, "#fff0c0"], [-49.18, 0.0, "#ff3a2a"]], "gai": [[-45.95, -32.65, 21.77, 8.06], [15.32, -32.65, 20.96, 8.06], [-45.95, 24.99, 21.77, 8.47], [15.32, 24.99, 20.96, 8.47]], "than": [0, 0, -52, -34.67, 104, 69.33]},
  btrinhsat: {"mon": [[0, 0, 81, 39, 15.7, 19.3, -8.06, -0.4, 0, 0.8, 0.0, 1, 0]], "mk": 0.67751, "mui": [[0, 38.7, 0.4, 16]], "s": [[-52.4, -10.88]], "bui": [[-48.37, 28.62], [-48.37, -28.62]], "den": [[48.37, 16.53, "#c0e8ff"], [48.37, -16.53, "#c0e8ff"]], "gai": [[-45.95, -32.65, 21.77, 8.06], [15.32, -32.65, 20.96, 8.06], [-45.95, 24.99, 21.77, 8.47], [15.32, 24.99, 20.96, 8.47]], "than": [0, 0, -52, -34.67, 104, 69.33]},
  btai: {"mon": [[0, 0, 102, 57, 39.3, 28.7, -20.65, -11.43, 3, 1, 0, 1, 0], [104, 0, 102, 57, 39.3, 27.9, -20.65, 11.43, 3, 1, 1.3, 1, 0]], "mk": 0.4878, "mui": [[0, 25.82, 0.0, 22], [1, 25.82, 0.0, 22]], "s": [[-49.42, 7.01], [-49.42, -7.01]], "bui": [[-47.94, 25.45], [-47.94, -26.92]], "den": [[42.78, 20.28, "#c0e8ff"], [42.78, -20.28, "#c0e8ff"], [-46.47, 0.0, "#ff3a2a"]], "gai": [[-49.42, -29.87, 5.9, 11.8], [40.57, -29.87, 8.85, 11.8], [-49.42, 20.28, 5.9, 12.54], [40.57, 20.28, 8.85, 12.54]], "than": [0, 0, -52, -36.88, 104, 73.76]},
  bbanxich: {"mon": [[0, 0, 185, 110, 52.4, 56.3, -5.34, 0.89, 0, 0.3, 0.0, 1, 0]], "mk": 0.46019, "mui": [[0, 58.41, -8.55, 22], [0, 58.41, 8.9, 22]], "s": [[-48.79, 12.29], [-48.79, -14.07]], "bui": [[-48.79, 32.95], [-48.79, -35.44]], "den": [[-34.55, -0.89, "#ff9a2a"]], "loi": [[-11.75, 30.81, 5.7, "#ff7a20"], [-11.75, -32.59, 5.7, "#ff7a20"]], "gai": [[-50.93, -35.79, 14.96, 12.11], [31.7, -35.79, 12.11, 12.11], [-50.93, 26.18, 14.96, 12.11], [31.7, 26.18, 12.11, 12.11]], "than": [0, 0, -52, -47.9, 104, 95.81]},
  bbocthep: {"mon": [[0, 0, 103, 73, 33.5, 35.8, -8.26, -39.46, 0, 0.9, 0, 1, 0], [105, 0, 103, 75, 33.5, 38.1, -8.26, 39.46, 0, 0.9, 2.4, 1, 0], [210, 0, 114, 57, 16.7, 28.2, 13.76, 0.61, 3, 1, 3.4, 1, 0]], "mk": 0.39984, "mui": [[0, 22.64, -9.18, 18], [1, 22.64, 9.79, 18], [2, 34.87, 0.0, 30]], "s": [[-47.41, 16.21], [-47.41, -14.99]], "bui": [[-46.19, 35.79], [-46.19, -35.79]], "loi": [[-7.65, -0.31, 10.4, "#ff2020"], [35.18, -0.61, 7.95, "#ff3030"]], "gai": [[7.04, -40.68, 28.14, 12.24], [-49.25, -40.68, 23.25, 12.24], [7.04, 29.67, 28.14, 12.24], [-49.25, 29.67, 23.25, 12.24]], "than": [0, 0, -52, -51.08, 104, 102.16]},
  btangnhe: {"mon": [[0, 0, 238, 114, 83.5, 57.1, 0.0, -0.12, 0, 0.55, 0.0, 1, 163]], "mk": 0.36955, "mui": [[0, 55.3, 0.0, 60]], "xi": [2.86, 6, [[-48.8, -26.12, 97.35, 2.46, 0], [-48.8, 24.03, 97.35, 2.46, 1]]], "s": [[-53.23, 5.18]], "bui": [[-50.77, 23.66], [-50.77, -24.15]], "den": [[-51.01, 18.73, "#ff3a2a"], [-51.01, -18.48, "#ff3a2a"], [48.43, 13.8, "#fff0c0"]], "than": [0, 0, -52, -26.55, 104, 53.11]},
  btangchu: {"mon": [[0, 0, 316, 130, 98.3, 65.0, 1.46, -0.12, 0, 0.55, 0.0, 1, 188]], "mk": 0.29386, "mui": [[0, 62.27, 0.0, 60]], "xi": [3.32, 6, [[-11.35, -26.9, 52.17, 1.98, 0], [-11.35, 24.92, 52.17, 1.98, 1]]], "s": [[-52.35, 7.22], [-52.35, -6.75]], "bui": [[-46.53, 23.53], [-46.53, -23.53]], "den": [[-51.18, 13.04, "#ff3a2a"], [46.64, 10.71, "#fff0c0"], [46.64, -10.71, "#fff0c0"]], "than": [0, 0, -52, -27.08, 104, 54.15]},
  bphaotu: {"mon": [[0, 0, 321, 128, 92.7, 67.2, 0.11, -0.11, 0, 0.55, 0.0, 1, 166]], "mk": 0.29036, "mui": [[0, 66.0, 0.0, 60]], "xi": [2.71, 6, [[-47.59, -28.49, 99.25, 3.73, 0], [-47.59, 24.87, 99.25, 3.73, 1]]], "s": [[-50.98, 1.36]], "bui": [[-47.37, 26.68], [-47.37, -26.68]], "den": [[-47.59, 13.79, "#ff3a2a"], [-47.59, -13.34, "#ff3a2a"], [51.66, 12.66, "#fff0c0"]], "than": [0, 0, -52, -28.83, 104, 57.65]},
  btenlua: {"mon": [[0, 0, 336, 156, 104.6, 78.0, -0.17, -0.11, 0, 0.55, 0.0, 1, 200]], "mk": 0.271, "mui": [[0, 61.52, -4.32, 60], [0, 61.52, 4.51, 60]], "xi": [2.76, 6, [[-48.27, -28.57, 99.37, 4.63, 0], [-48.27, 23.49, 99.37, 5.19, 1]]], "s": [[-52.34, 6.1], [-52.34, -6.1]], "bui": [[-47.82, 25.07], [-47.82, -25.18]], "den": [[44.21, 13.78, "#fff0c0"], [44.21, -14.45, "#fff0c0"], [-47.82, 0.0, "#ff3a2a"]], "than": [0, 0, -52, -29.02, 104, 58.04]},
  btangnang: {"mon": [[0, 0, 378, 205, 166.9, 101.8, 0.06, -0.11, 0, 0.55, 0.0, 1, 276]], "mk": 0.22584, "mui": [[0, 46.06, -8.02, 60], [0, 46.06, 0.18, 60], [0, 46.06, 8.47, 60]], "xi": [1.01, 6, [[-51.55, -27.49, 9.01, 8.79, 0], [42.65, -27.49, 8.79, 8.79, 1], [-51.55, 18.7, 9.01, 8.79, 2], [42.65, 18.7, 8.79, 8.79, 3]]], "s": [[-52.56, 9.8], [-52.56, -8.79]], "bui": [[-51.44, 23.89], [-51.44, -23.89]], "den": [[-30.59, 33.46, "#ff3a2a"], [-30.59, -34.14, "#ff3a2a"], [47.15, 12.62, "#fff0c0"], [47.15, -12.62, "#fff0c0"]], "than": [0, 0, -52, -37.13, 104, 74.25]},
  btauhoa: {"mon": [[0, 0, 178, 84, 55.7, 41.7, -34.37, 0.0, 0, 0.55, 0, 1, 105], [180, 0, 181, 73, 52.7, 38.4, -0.17, 0.0, 0, 0.55, 2, 1, 94], [363, 0, 177, 97, 78.1, 48.1, 35.56, -0.08, 0, 0.55, 4, 1, 129]], "mk": 0.15853, "mui": [[0, 18.84, -1.32, 60], [0, 18.84, 1.38, 60], [1, 20.19, 0.0, 60], [2, 14.92, -2.6, 60], [2, 14.92, 0.06, 60], [2, 14.92, 2.74, 60]], "xi": [0.94, 6, [[-50.73, -9.72, 30.12, 1.58, 0], [-16.54, -9.72, 30.12, 1.58, 1], [-50.73, 7.99, 30.12, 1.77, 2], [-16.54, 7.99, 30.12, 1.77, 3]]], "s": [[22.42, 2.77], [22.42, -3.0], [20.11, 0.0]], "bui": [[-50.19, 8.53], [-50.19, -8.57]], "den": [[51.62, 3.53, "#fff0c0"], [51.62, -3.38, "#fff0c0"], [-51.73, 0.0, "#ff3a2a"], [-17.54, 8.14, "#ffb020"], [-17.54, -8.14, "#ffb020"]], "than": [0, 0, -52, -12.66, 104, 25.32]},
  bphaoxich: {"mon": [[0, 0, 436, 192, 107.8, 98.7, -11.01, -6.48, 0, 0.5, 0.0, 1, 229], [438, 0, 175, 78, 43.6, 40.0, -37.93, -15.91, 0, 1.1, 1.5, 1, 92], [615, 0, 175, 78, 43.6, 40.0, -37.93, 7.83, 0, 1.1, 3.6, 1, 92], [792, 0, 175, 78, 43.6, 40.0, 18.35, -15.91, 0, 1.1, 5.1, 1, 92], [969, 0, 175, 78, 43.6, 40.0, 18.35, 7.83, 0, 1.1, 0.4, 1, 92]], "mk": 0.17298, "mui": [[0, 52.09, -2.63, 60], [0, 52.09, 2.63, 60], [1, 20.59, 0.0, 40], [2, 20.59, 0.0, 40], [3, 20.59, 0.0, 40], [4, 20.59, 0.0, 40]], "xi": [1.51, 6, [[-38.54, 19.82, 63.62, 3.43, 0], [-38.54, -23.49, 63.62, 2.45, 1]]], "s": [[-51.27, 8.32], [-51.27, -3.3]], "bui": [[-47.11, 20.56], [-47.11, -19.82]], "den": [[-45.88, 18.72, "#ff7a20"], [-45.88, -16.76, "#ff7a20"], [44.66, 13.21, "#ff3a2a"], [44.66, -12.48, "#ff3a2a"]], "loi": [[-35.48, 20.56, 4.89, "#ff5a20"], [-35.48, -7.59, 4.89, "#ff5a20"], [21.41, 8.32, 4.16, "#ff6a20"], [21.41, -2.08, 4.16, "#ff6a20"]], "than": [0, 0, -52, -24.96, 104, 49.92]},
});
// xe30:cuoi
// Den, dia quay, chao ra-da cho bien the v* va hai boss ld* (hinh giu nguyen, gop them lop dong)
for (const [id, them] of Object.entries({
  vtenlua: { den: [[-30, 14, '#ff3a2a'], [-30, -14, '#3aff7a']], mui0: [[50, 0], [50, 0]] },
  vbonquat: { den: [[29, 0, '#ffffff'], [-29, 0, '#ff3a2a']], loi: [[0, 0, 12, '#40d8ff']] },
  vbonloa: { den: [[-10, 50, '#ff3a2a'], [-10, -50, '#3aff7a']] },
  vhaithan: { den: [[0, 66, '#ff3a2a'], [0, -66, '#3aff7a']] },
  vcanhbao: { den: [[0, 60, '#ff3a2a'], [0, -60, '#3aff7a']], ra: [[-6, 0, 22]] },
  vhaiquat: { den: [[-48, 0, '#ff3a2a'], [40, 8, '#ffffff']] },
  vmoto: { den: [[46, 12, '#fff0c0'], [-48, 12, '#ff3a2a']] },
  vdemkhi: { den: [[46, 20, '#c0e8ff'], [46, -20, '#c0e8ff'], [-48, 0, '#ff3a2a']] },
  vrada: { den: [[46, 18, '#fff0c0'], [46, -18, '#fff0c0']], ra: [[-14, 0, 22]] },
  vphamin: { den: [[10, 0, '#ffb020'], [48, 20, '#ff3a2a'], [48, -20, '#ff3a2a']] },
  vrocket: { den: [[46, 18, '#fff0c0'], [46, -18, '#fff0c0'], [-50, 0, '#ff3a2a']] },
  vgaidoi: { den: [[-40, 16, '#ff7a20'], [-40, -8, '#ff7a20'], [44, 4, '#ff3a2a']] },
  vgaiquay: { den: [[-40, 14, '#ff7a20'], [-40, -8, '#ff7a20'], [30, 4, '#ff3a2a']] },
  // tau xanh (mui trai, y len): lua day phut xuong, dong co lam, den cot, khoi ong, phao bao ban
  ldtauxanh: { lap: 9, muot: 1, l: [[-19, -12, 2.6, 1, 1.5708], [-12, -12, 2.6, 1, 1.5708], [23, -11, 2, 1, 1.5708], [31, -12, 2.6, 1, 1.5708]], s: [[19, 8]], den: [[17, 16, '#ff3a2a'], [12, 9, '#60d0ff'], [-38, 2, '#60d0ff'], [44, 4, '#3aff7a']], loi: [[25, -7, 7, '#30e0ff'], [-9, -6, 3, '#60d0ff']], mui0: [[-27, 2], [-12, 4]], ra: [[16, 13, 3.5]] },
  // xe tang hang nang (nhin cheo, mui trai): banh quay, khoi hai ong, chao ra-da quet, den pha, nong khai hoa
  ldxetang: { lap: 10, muot: 1, s: [[28, 10], [38, 17]], bui: [[34, -38], [6, -40]], den: [[-25, -20, '#a0f0ff'], [-12, -19, '#a0f0ff']], ra: [[-5, 15, 6], [9, 16, 6]], mui0: [[-40, -3], [-40, -3]] },
})) LU_XE[id] = { ...LU_XE[id], ...them };
// Khung dang ve: khai hoa moi 2,6 giay, chay vong theo dong ho, hay theo quang duong (dai xich, chan)
const luXePha = (x, f, t) => x.ban ? (u => u < .9 ? u / .9 : 0)((t + f.ph) % 2.6) : x.lap ? t * x.lap / LU_ANH[luV(f.sp)][0] + f.ph : f.pha;
// No theo dai khung chu du an (tro/lop/no.webp, noto.webp: cac o vuong mot hang), manh vo (manh.webp, o 64px, 12 cot) van tu xe bi ha
function luDaiNo(c, ten, thu, x, y, r, u) {
  const i = luNen(ten, thu); if (!i || u >= 1) return;
  const o = i.naturalHeight, n = Math.round(i.naturalWidth / o), q = Math.min(n - 1, Math.floor(u * n));
  c.drawImage(i, q * o, 0, o, o, x - r, y - r, r * 2, r * 2);
}
function luXeNo(c) {
  const { s } = lu, thu = LU_VUNG[luVg].thu, a = c.globalAlpha;
  let con = 8; for (let i = lu.nets.length - 1; i >= 0 && con > 0; i--) { const n = lu.nets[i], rieng = n.bac === 5 ? 'nodien' : n.bac === 7 && 'nocam'; if (n.t >= 0 && (n.got || rieng)) { con--; luDaiNo(c, rieng || 'no', thu, n.x, n.y, n.r * 1.15, n.t / .6); } } // dan dien, ten lua do co vu no rieng
  const manh = luTiet() < 2 && !still() && luNen('manh', 'thietgiap');
  for (const f of lu.fish) {
    if (!f.dead || f.tre > 0) continue;
    const L = f.sp.len * s, to = f.sp.m >= 30, u = f.dead / .8, seed = Math.floor(f.ph * 97);
    luDaiNo(c, to ? 'noto' : 'no', thu, f.x, f.y, L * (to ? .9 : .6), u);
    if (manh) for (let i = 0, n = to ? 12 : 6, so = manh.naturalWidth / 64 * manh.naturalHeight / 64; i < n; i++) {
      const g = f.ph + i * 2.4, d = L * (.15 + (i * 7 % 11) / 14) * (1 - (1 - u) ** 2), k = (seed + i * 13) % so, z = Math.max(9, L * (.11 + i % 3 * .03));
      c.save(); c.globalAlpha = a * Math.min(1, (1 - u) * 2); c.translate(f.x + Math.cos(g) * d, f.y + Math.sin(g) * d + u * u * 30 * s); c.rotate(g + u * (i % 2 ? 9 : -9)); c.drawImage(manh, k % 12 * 64, Math.floor(k / 12) * 64, 64, 64, -z / 2, -z / 2, z, z); c.restore();
    }
  }
}
// Chop nong va khoi (chop.webp, 8 khung) ngay mui sung cua nguoi choi, chay tu phat ban cuoi; goi trong he toa do da xoay theo sung
function luXeChop(c, D, bac) {
  if (lu.khoiT === undefined || luTiet() > 1 || still()) return;
  luDaiNo(c, 'chop', LU_VUNG[luVg].thu, 0, -D * .37, D * (.3 + bac * .03), (lu.T - lu.khoiT) / .5);
}
// The gioi thieu (the.webp: o 480x320, 4 cot): hinh nhin cheo, chinh dien cua chu du an. Hien khi trum ra va khi ha duoc muc tieu lon
function luXeThe(c) {
  const v = LU_VUNG[luVg], trum = lu.note?.s === v.trum ? lu.note : null, lon = !lu.note && lu.vong?.find(q => q.h >= 2 && q.t >= 0);
  const o = trum || lon, i = o && luNen('the', v.thu); if (!i) return;
  const cot = i.naturalWidth / 480, so = luVg === 'khongchien' ? 3 : 16, k = o.the ??= Math.random() * so | 0, t = trum ? 2.8 - trum.t : lon.t, het = trum ? trum.t : lon.dai - lon.t;
  const { W, H } = lu, w = Math.min(W * (trum ? .56 : .34), H * (trum ? .5 : .3), trum ? 420 : 260), h = w * 2 / 3, vao = still() ? 1 : Math.min(1, t * 4), x = trum ? (W - w) / 2 : W - w - 72 + (1 - vao) * w, y = trum ? H * .14 + Math.min(30, W / 13) + 10 : H * .1;
  // Chien Truong Thep: mot nua so lan hien the dong 8 khung (xe radar chay khi trum ra, xe boc chay khi ha muc tieu lon)
  const dong = luVg === 'thietgiap' && (o.dong ??= Math.random() < .5) && luNen(trum ? 'radar' : 'chay', v.thu), n = trum ? Math.floor(t * 10) % 8 : t < 1 ? Math.floor(t * 8) : 4 + Math.floor(t * 8) % 4;
  c.save(); c.globalAlpha = Math.max(0, Math.min(1, t * 4, het * 3)); c.beginPath(); c.roundRect(x, y, w, h, 12); c.save(); c.clip();
  c.drawImage(dong || i, dong ? n % 4 * 480 : k % cot * 480, dong ? Math.floor(n / 4) * 320 : Math.floor(k / cot) * 320, 480, 320, x, y, w, h); c.restore();
  c.lineWidth = 3; c.strokeStyle = '#ffd84a'; c.stroke(); c.restore();
}
/*LIVE:const LU_XE = {};
}*/// Dien thoai hay do hoa thap: dai khung nhe canho/lop (assets/generated/nguon/canho.py), net nhu hinh goc, chi giu khung chan (i.nua = 2)
const luNho = () => Math.min(innerWidth, innerHeight) <= 450 || luTiet() > 0;
const luSoKhung = (i, m) => m[0] / (i?.nua || 1);
/*{DEV*/// Ban net cua trum ca (cadevn/lop, nguon/ca_trum_net.py): cung o LU_ANH voi ban cadev, o to gap 1,7-2,6 lan nen trum khong bi phong mo.
// Chi tai cho trum DANG TREN MAN (luTuThe goi luTrumAnh), 8 giay khong ve thi tha. Do hoa Cao hoac Tu dong (ke ca khi tu ha muc), may tinh lan dien thoai;
// tru khi tiet kiem du lieu, may tu 2 GB tro xuong; may 4 GB hoac muc Nhe chi lay vong boi. Byte tinh vao tran cua luHD
const luCoNet = n => /^((thuyquai|badau|lunggu|quy|rong|crongthan)[vhz]|casau[hz]?|ldbachtuoc[nhz]?|ldxetang[hz]?)$/.test(n) && (!luTiet() || window.DH?.chonHien?.() === 'auto') && !window.navigator?.connection?.saveData && !(window.navigator?.deviceMemory <= 2) && !((window.navigator?.deviceMemory <= 4 || luTiet() > 1) && n !== 'casau' && n !== 'ldbachtuoc' && /[hzn]$/.test(n));
const LU_TA = {}; // ten -> { i: anh, ok: da giai ma, t: lan ve cuoi }
function luTrumAnh(n) { // anh de ve ten n: ban net neu da toi, khong thi ban thuong
  if (!luCoNet(n) || typeof Image === 'undefined') return LU_CA[n];
  let o = LU_TA[n];
  if (!o) {
    const i = new Image(), x = o = LU_TA[n] = { i };
    i.onload = () => { i.decode ? i.decode().then(() => x.ok = true, () => x.ok = true) : x.ok = true; };
    i.src = `assets/generated/cadevn/lop/${n}.webp`;
  }
  o.t = performance.now(); return o.ok ? o.i : LU_CA[n];
}
function luTrumTha(lau = 8000) { // tha ban net cua trum da roi man
  for (const n in LU_TA) if (performance.now() - LU_TA[n].t > lau) { const b = LU_BM.get(LU_TA[n].i); if (b) luBmBo(LU_TA[n].i, b); delete LU_TA[n]; }
}
/*LIVE:}*/
function luTai() {
  if (typeof Image === 'undefined') return;
  const v = LU_VUNG[luVg];
  // duoi b: bong do, duoi q: hao quang
  for (const n of luLoai().map(f => f.id).flatMap(i => [i, i + 'b', ...(LU_QUANG.includes(i) ? [i + 'q'] : []), ...(LU_XE[i]?.tr ? [i + 't'] : [])/*{DEV*/, ...(LU_XE[i]?.xi ? [i + 'x'] : []), ...(LU_XE[i]?.mon ? [i + 'm'] : [])/*LIVE:}*//*{DEV*/, ...(LU_HONG.includes(i) ? [i + 'h'] : []), ...(i === 'ldxetang' ? [i + 'z'] : [])/*LIVE:}*/])) {
    const cu = LU_CA[n], nho = luNho() && !v.xe && !n.startsWith('rong')/*{DEV*/ && !n.startsWith('ld') && !luMT(n) && !luLaMoi(n)/*LIVE:}*/; // may bay, xe: mot bo anh net dung chung moi may
    if (cu && (nho || !cu.nua || cu.doi || cu.hd && luDayDiem())) continue; // trum ban net: khong tai lai dai goc de len
    const i = new Image(), goc = `assets/generated/${/*{DEV*/(n.startsWith('ld') || luMT(n) || luLaMoi(n) ? 'cadev' : v.thu)/*LIVE:v.thu}*/}/lop/${/*{DEV*/LU_VL.includes(n) ? n + 'v' : /*LIVE:}*/n}.webp`;
    if (cu) { cu.doi = 1; i.onload = () => { if (LU_CA[n]?.hd && LU_HD[n]) LU_HD[n].cu = i; else { LU_CA[n] = i; /*{DEV*//*LIVE:delete LU_DO[n];}*/ } }; } else LU_CA[n] = i; // ban net toi truoc thi dai goc chi de du phong // man rong ra: ban nhe van ve cho toi khi hinh goc toi
    if (nho) { i.nua = 2; i.onload = luHD; i.onerror = () => { i.onerror = null; i.nua = 0; i.src = goc; }; } // ban nhe hong: dung hinh goc
    if (!nho && !cu) i.onload = luHD; // may tinh va trum rong: dai goc toi roi moi doi sang ban net // trum rong khong co ban nhe: dai goc 40 khung, man day diem doi sang ban net 20 khung
    i.src = nho ? `assets/generated/canho/lop/${n}.webp` : goc;
  }
  /*{DEV*/for (const [h] of Object.values(LU_BIENTHE[luVg] || {}).flat()) for (const n of [h, h + 'b', ...(LU_XE[h]?.tr ? [h + 't'] : []), ...(LU_XE[h]?.xi ? [h + 'x'] : []), ...(LU_XE[h]?.mon ? [h + 'm'] : []), ...(luTiet() > 1 || window.navigator?.deviceMemory <= 4 ? [] : [h + 'v', h + 'n', h + 'h', h + 'z'].filter(x => LU_ANH[x]))]) if (!LU_CA[n]) (LU_CA[n] = new Image()).src = `assets/generated/${v.xe ? v.thu : 'cadev'}/lop/${LU_VL.includes(n) ? n + 'v' : n}.webp`;
  if (!v.xe) for (const t of luLoai().map(f => f.id).filter(i => LU_TRUMCA.has(i) || LU_MT.includes(i))) for (const n of (luTiet() > 1 || window.navigator?.deviceMemory <= 4 ? ['v'] : ['v', 'n', 'h', 'z']).map(x => t + x).filter(x => LU_ANH[x])) if (!LU_CA[n]) (LU_CA[n] = new Image()).src = `assets/generated/cadev/lop/${n}.webp`;
  /*LIVE:}*/for (const k of LU_PHU.keys()) if (k !== 'phao' && !k.startsWith(luVg + '_')) LU_PHU.delete(k); // doi vung: tha sung dan vung cu
  /*{DEV*/if (v.xe) { luNen('manh', 'thietgiap'); for (const n of ['no', 'noto', 'the', 'chop', 'nodien', 'nocam', ...(v.thu === 'thietgiap' ? ['radar', 'chay'] : [])]) luNen(n, v.thu); }
  /*LIVE:}*/luNen('xu');
  luHD();
}
// Man may tinh, hoac dien thoai day diem; do hoa Cao, khong bat tiet kiem du lieu: ban thuong hien ra roi doi dan tung loai sang ban net canhd/lop (assets/generated/nguon/hd.py).
// Anh net hong, thieu hay vuot tran bo nho thi giu ban nhe
const luDayDiem = () => (window.devicePixelRatio >= 2 || !luNho()) && !luTiet() && !window.navigator?.connection?.saveData;
const luTranHD = () => (window.navigator?.deviceMemory <= 4 ? 110e6 : luNho() ? 200e6 : 400e6); // tran byte anh da giai ma cua ban net (may tinh ve ca to nen cao hon)
const LU_HD = {}; // ten -> { b: byte dang giu (0: khong doi duoc), cu: anh nhe }
let luHDDang = null; // moi lan tai mot anh
function luHD() {
  if (!lu || typeof Image === 'undefined') return;
  const ids = luLoai().map(f => f.id)/*{DEV*/.filter(i => !i.startsWith('ld') && !luMT(i) && !luLaMoi(i))/*LIVE:}*/, dung = luDayDiem(); // boss ld* khong co ban net
  const du = !luNho(); // man may tinh: bo du khung canhd40; dien thoai: bo to hon, nua khung canhd
  for (const n in LU_HD) if (!dung || !ids.includes(n) || LU_HD[n].du !== du) { if (LU_CA[n]?.hd) { LU_CA[n] = LU_HD[n].cu; /*{DEV*//*LIVE:delete LU_DO[n];}*/ } delete LU_HD[n]; } // doi vung, ha do hoa: tha anh net
  if (!dung || luHDDang || LU_VUNG[luVg].xe) return;
  // chua lai 16 MB cho sung dan cham noi (LU_PHU_TRAN) va xu net (2,7 MB), cung ban net cua trum chua toi luot, de ca tai truoc khong chiem het
  let tong = Object.values(LU_HD).reduce((a, x) => a + x.b, 16e6)/*{DEV*/ + Object.values(LU_TA).reduce((a, x) => a + (x.i.naturalWidth * x.i.naturalHeight * 4 || 0), 0)/*LIVE:}*/ + (ids.includes('rong') && !('rong' in LU_HD) && !LU_CA.rong?.naturalWidth ? 43e6 : 0);
  for (const n of [...ids].sort((a, b) => (b === 'rong') - (a === 'rong'))) { // trum truoc: to nhat man, de bi phong mo nhat
    const cu = LU_CA[n], trum = n === 'rong';
    if (n in LU_HD || !(du ? !trum : trum || cu?.nua === 2) || !cu?.naturalWidth || cu.hd) continue; // may tinh: trum rong giu dai goc du 40 khung
    const std = cu.naturalWidth * cu.naturalHeight * 4 * (du && cu.nua ? 2 : 1); // loai nho gap 2, loai to gap 1,75 (hd.py)
    if (tong + std * (du ? 2.25 : trum ? 1.6 : std < 2.5e6 ? 4 : 3.1) > luTranHD()) { LU_HD[n] = { b: 0, cu, du }; continue; } // rong: 20 khung to gap 1,75 = 1,53 lan dai goc
    const i = luHDDang = new Image();
    const xong = duoc => {
      if (luHDDang !== i) return;
      luHDDang = null;
      if (LU_CA[n] === cu) {
        LU_HD[n] = { b: duoc ? i.naturalWidth * i.naturalHeight * 4 : 0, cu, du };
        if (duoc) { i.nua = du ? 0 : 2; i.hd = true; LU_CA[n] = i; /*{DEV*//*LIVE:delete LU_DO[n];}*/ }
      }
      luHD();
    };
    i.onload = () => { i.decode ? i.decode().then(() => xong(true), () => xong(false)) : xong(true); }; // giai ma truoc de khung doi anh khong bi khung
    i.onerror = () => xong(false);
    i.src = `assets/generated/${du ? 'canhd40' : 'canhd'}/lop/${n}.webp`;
    return;
  }
}
// Nen: man hinh day diem thi ve nen thuong truoc, nen net toi thi ve lai; chi giu mot nen net
function luNenVung(huong, thu) {
  const thuong = luNen(huong, thu);
  if (typeof Image === 'undefined' || !luDayDiem() || LU_VUNG[thu]?.xe) return thuong;
  const k = `${thu}/hd/${huong}`;
  let i = LU_NEN[k];
  if (!i) {
    for (const x in LU_NEN) if (x.includes('/hd/')) delete LU_NEN[x];
    i = LU_NEN[k] = new Image(); i.onload = () => { if (lu && lu.W) lu.bg = luBackdrop(); }; i.src = `assets/generated/canhd/lop/${thu}_${huong}.webp`;
  }
  return i.naturalWidth ? i : thuong;
}
const LU_QUANG = ['badau', 'giapco', 'langbien', 'mapbua', 'map', 'kiem', 'muc', 'quy', 'nghe', 'carong', 'lunggu', 'satthu', 'cuatuyet', 'casau', 'baba', 'ran', 'thuyquai', 'taungam', 'kiemvang', 'muclua', 'ruapha'];
/*{DEV*/// Song Nuoc Mien Tay: bon loai ve tu khung chu du an gui (assets/generated/nguon/mientay_khung.py; ca sau chua: quai2.py): boi 48 khung, trung don 24 (h), ha 30 (z), o cadev/lop
const LU_MT = ['caloc', 'ran', 'trau', 'casau'], luMT = n => LU_MT.includes(n.replace(/[bhz]$/, ''));
const LU_MT_LIVE = Object.fromEntries(LU_MT.map(id => [id, [LU_ANH[id], LU_QUANG.includes(id)]])); // so cua ban LIVE (hinh cu), cho test anh net / anh nhe
Object.assign(LU_ANH, { caloc: [48, 8, -61.37, -37.79, 122.75, 75.57], caloch: [24, 6, -61.83, -30, 136.03, 119.54], calocz: [30, 6, -87.94, -53.82, 175.88, 144.73], ran: [48, 8, -39.49, -53.13, 78.97, 90.26], ranh: [24, 6, -45.5, -54.63, 105.68, 116.58], ranz: [30, 6, -58.29, -74.94, 129.74, 139.15], trau: [48, 8, -61.84, -54.13, 123.67, 104.26], trauh: [24, 6, -63.64, -57.74, 139.02, 138.57], trauz: [30, 6, -85.76, -78.05, 173.32, 160.68], casau: [48, 8, -70.03, -24.31, 140.07, 49.47], casauh: [24, 6, -72.7, -29.73, 143.23, 101.92], casauz: [30, 6, -84.55, -42.16, 172.1, 107.47] });
delete LU_ANH.casauv; // ca sau boi bang dai chinh
// hinh nhin ngang: boi ngang, khong uon them; cao: giu dung vung trung dan cua hinh cu; hinh cu co hao quang thi bo
for (const [id, cao] of [['caloc', 18.7], ['ran', 31.9], ['trau', 36.4], ['casau', 23.8]]) { LU_DANG[id] = { ...LU_DANG[id], dung: 1, uon: 0, cao }; if (LU_QUANG.includes(id)) LU_QUANG.splice(LU_QUANG.indexOf(id), 1); }
// Boss va trum ve lai tu anh net chu du an (nguon/boss_net.py + boss_net_hinh.py). LU_VL: dai chinh la dai boi <id>v o cadev/lop (mot bo anh cho moi may, ban net o cadevn).
// Rong bien doi thanh Hac Long (chi DEV). Vung trung dan, thanh diem, co va cham giu dung so cua hinh cu (LU_THANCU; trum rong van la chuoi vong LU_VONG)
const LU_VL = ['rong', 'quy', 'thuyquai', 'badau', 'lunggu', 'crongthan'], luLaMoi = n => LU_VL.includes(n.replace(/b$/, ''));
const LU_THANCU = Object.fromEntries([...LU_VL, 'ldbachtuoc', 'ldxetang'].map(id => [id, LU_ANH[id]]));
Object.assign(LU_ANH, {badauh: [24, 6, -86.22, -74.36, 162.03, 126.27], badauv: [48, 8, -81.63, -70.73, 149.85, 120.73], badauz: [30, 6, -101.1, -91.77, 191.15, 159.66], crongthanh: [24, 6, -156.97, -117.36, 310.94, 185.79], crongthanv: [48, 8, -143.23, -102.43, 282.56, 167.57], crongthanz: [30, 6, -184.74, -129.31, 365.6, 234.77], ldbachtuoc: [48, 8, -56.74, -30.56, 102.18, 72.37], ldbachtuoch: [24, 6, -59.15, -34.43, 107.51, 76.97], ldbachtuocn: [24, 6, -59.15, -25.33, 104.69, 68.19], ldbachtuocz: [30, 6, -66.99, -44.47, 123.62, 98.83], ldxetang: [48, 8, -50.08, -20.68, 98.04, 64.76], ldxetangh: [48, 8, -50.08, -20.68, 98.04, 64.76], ldxetangz: [30, 6, -65.57, -35.06, 132.43, 97.74], lungguh: [24, 6, -72.98, -28.0, 135.11, 65.95], lungguv: [48, 8, -67.45, -22.21, 122.9, 56.18], lungguz: [30, 6, -85.58, -30.57, 159.28, 80.6], quyh: [24, 6, -75.18, -72.15, 169.7, 120.78], quyv: [48, 8, -70.37, -61.24, 156.23, 108.43], quyz: [30, 6, -94.43, -85.78, 208.84, 165.05], rongh: [24, 6, -189.42, -134.23, 344.85, 232.19], rongv: [48, 8, -179.62, -110.71, 305.99, 203.78], rongz: [30, 6, -233.83, -161.33, 402.0, 288.68], thuyquaih: [24, 6, -66.85, -67.37, 157.55, 110.65], thuyquaiv: [48, 8, -62.55, -60.53, 145.95, 102.7], thuyquaiz: [30, 6, -83.22, -81.68, 188.24, 139.27]});
for (const id of LU_VL) { if (id !== 'crongthan') LU_MT_LIVE[id] = [LU_THANCU[id], LU_QUANG.includes(id)]; LU_ANH[id] = LU_ANH[id + 'v']; if (LU_QUANG.includes(id)) LU_QUANG.splice(LU_QUANG.indexOf(id), 1); }
LU_FISH.find(f => f.id === 'rong').name = 'Hắc Long'; LU_VUNG.luoi.trum = 'Hắc Long xuất hiện!';
/*LIVE:}*/const LU_NEN = {}; // nen, xu
function luNen(n, thu = 'ca') {
  if (typeof Image === 'undefined') return null;
  const k = thu + '/' + n;
  if (!LU_NEN[k]) { const i = LU_NEN[k] = new Image(); if (n.startsWith('nen')) i.onload = () => { if (lu && lu.W) lu.bg = luBackdrop(); }; i.src = `assets/generated/${thu}/lop/${n}.webp`; }
  return LU_NEN[k].naturalWidth ? LU_NEN[k] : null;
}
// Xu cham noi (nguon/xuthat.py): o 72px cho moi may, man day diem doi sang o 144px
function luXuAnh() {
  const thuong = luNen('xu');
  if (!thuong || !luDayDiem()) return thuong;
  return luNen('xu', 'bansung') || thuong;
}
const luHinh = id => luDang(id).dau || id;
const luV = sp => sp.hinh || sp.id; // ten hinh de ve
const luTiet = () => window.DH?.cfg().tiet ?? 0; // muc do hoa thap thi bo bot lop ve (g/dohoa.js)
const luCa = id => { const i = LU_CA[luHinh(id)]; return i?.naturalWidth ? i : null; };
// Dai khung to ve tu <img> thi trinh duyet phai giai ma / dung anh thu nho lai ngay trong khung ve (5 ms mot lan voi dai 3840x2160): giu san ban ImageBitmap.
// Co tran byte; chi tha ban lau khong ve (close() tra bo nho ngay), dai dang dung ma khong con cho thi ve thang tu <img> nhu cu
const LU_BM = new Map(); // anh -> { bm, b: byte, t: lan ve cuoi }
const luBmTran = () => (window.navigator?.deviceMemory <= 4 ? 96e6 : 192e6);
let luBmTong = 0, luBmCho = false;
function luBmBo(i, o) { o.bm?.close(); luBmTong -= o.b; LU_BM.delete(i); }
function luBm(i) {
  if (typeof createImageBitmap !== 'function' || !i.naturalWidth) return i;
  const t = performance.now(); let o = LU_BM.get(i);
  if (o) { o.t = t; return o.bm || i; }
  const b = i.naturalWidth * i.naturalHeight * 4;
  if (luBmCho || b < 2e6 || b > luBmTran() || !i.src) return i; // anh nho thi khoi; moi lan chi giai ma mot tam, ngoai luong ve (tu tep trong bo dem)
  for (const [k, x] of LU_BM) if (luBmTong + b > luBmTran() && t - x.t > 3000) luBmBo(k, x);
  if (luBmTong + b > luBmTran()) return i;
  LU_BM.set(i, o = { bm: null, b, t }); luBmTong += b; luBmCho = true;
  fetch(i.src).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(x => createImageBitmap(x)).then(bm => { if (LU_BM.get(i) === o) o.bm = bm; else bm.close(); }, () => {}).finally(() => { luBmCho = false; });
  return i;
}
const luBmTha = () => { for (const [i, o] of LU_BM) luBmBo(i, o); }; // roi tro
// Ve mot khung cua luoi anh. pha: 0..1 trong mot nhip quay; k: px moi don vi
// uon: do cong than (moi don vi); than uon theo khuc cua bang cac lat doc xo nghieng noi lien nhau
// vay: bien do song than (moi don vi) chay tu dau ra duoi, duoi quat manh nhat
// tron: khi nhip cham hon man hinh thi phu khung ke tiep len theo phan le cho chuyen dong lien mach
function luKhung(c, i, m, pha, k, uon = 0, chom = .7, vay = 0, tron = false) {
  if (tron) {
    const so = luSoKhung(i, m), le = ((pha % 1 + 1) % 1 * so) % 1, a = c.globalAlpha;
    luKhung(c, i, m, pha, k, uon, chom, vay);
    if (le > .08) { c.globalAlpha = a * le; luKhung(c, i, m, pha + 1 / so, k, uon, chom, vay); c.globalAlpha = a; }
    return;
  }
  const [, cot, x, y, w, h] = m, n = luSoKhung(i, m), q = Math.floor((pha % 1 + 1) % 1 * n) % n, sw = (i.naturalWidth || i.width) / cot, sh = (i.naturalHeight || i.height) / Math.ceil(n / cot);
  const sx = q % cot * sw, sy = Math.floor(q / cot) * sh, ve = luBm(i);
  if (luTiet() > 1 || Math.abs(uon) * k < 6e-4 && Math.abs(vay) * k < .6) { // cong duoi 1px thi ve mot lan cho nhe
    c.drawImage(ve, sx, sy, sw, sh, x * k, y * k, w * k, h * k); return; }
  const N = w * k > 260 ? 16 : w * k > 130 ? 11 : w * k > 80 ? 8 : 6, b = w / N;
  const lech = v => { const t = (x + w - v) / w; return uon * v * v / 2 + vay * t * t * Math.sin(pha * 12.566 - t * 5); };
  for (let j = 0; j < N; j++) {
    const a = x + j * b, d = lech(a), e = (lech(a + b) - d) / b, them = j < N - 1 ? chom / k : 0; // chom len lat sau de khong ho mach
    c.save(); c.transform(1, e, 0, 1, 0, (d - e * a) * k);
    c.drawImage(ve, sx + j * sw / N, sy, (b + them) / w * sw, sh, a * k, y * k, (b + them) * k, h * k);
    c.restore();
  }
}
const luSprite = (id, k) => {
  const a = LU_ART[id];
  return { body: luImg(a.body, k), parts: a.parts.map(p => ({ ...p, img: luImg(p.d, k) })), seg: a.seg && luImg(a.seg, k), tail: a.tail && luImg(a.tail, k) };
};
// Anh nho cho bang he so
function luThumb(f, to = 1) { // to: nhan do net cho the lon
  luTai();
  const e = document.createElement('canvas'); e.width = 112 * to; e.height = 80 * to;
  const c = e.getContext('2d'), a = LU_ART[f.id];
  const ve = () => {
    const i = luCa(f.id);
    c.setTransform(to, 0, 0, to, 0, 0); c.clearRect(0, 0, 112, 80);
    if (i) { const m = LU_ANH[f.id], k = Math.min(108 / m[4], 76 / m[5]); c.translate(56 - (m[2] + m[4] / 2) * k, 40 - (m[3] + m[5] / 2) * k); /*{DEV*/luXich(c, f.id, k, 0); /*LIVE:}*/luKhung(c, i, m, 0, k); luThap(c, f.id, k, 0); return; }
    if (!a) return;
    c.setTransform(.7 * to, 0, 0, .7 * to, 58 * to, 40 * to);
    a.parts.forEach(p => {
      const one = () => { c.save(); c.translate(p.x, p.y); p.d(c); c.restore(); };
      p.mirror ? luBoth(c, one) : one();
    });
    a.body(c);
  };
  ve();
  const i = LU_CA[f.id];
  if (i && !i.complete) i.addEventListener('load', ve);
  return e;
}

// ===== Man choi =====
let luBet = 100, luSanhId = null, lu = null;
const luSanh = () => { const ds = luSanhDs(); return ds.find(x => x.id === luSanhId) || ds.find(x => x.muc.includes(luBet)) || ds[0]; };
// Khong du chip cho mot vien: noi ro gia vien, so con lai va cach choi tiep
const luMin = () => Math.min(...luSanhDs().map(x => x.muc[0]));
const luThieu = can => `Không đủ chip: cần ${fmt(can)}, bạn còn ${fmt(luChip())}. ${luChip() >= luSanh().muc[0] ? 'Chọn mức đạn nhỏ hơn hoặc ' : luChip() >= luMin() ? 'Chọn sảnh có mức đạn nhỏ hơn hoặc ' : `Mức nhỏ nhất là ${fmt(luMin())} chip. `}<button class="go alt" data-open="shop">Đổi chip</button>`;
const luClamp = (v, a, b) => Math.max(a, Math.min(b, v));
function luBez(p, u) {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
  return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]];
}
// Vi tri (px) cua ca tai tham so u: duong cong Bezier cong them luon song (ca boi doc thi luon ngang)
function luPos(f, u) {
  if (f.doi) return luDoiPos(f.doi, u);
  const [x, y] = luBez(f.p, u), song = Math.sin(u * f.waves + (f.pd ?? f.ph)) * f.amp * lu.s; // pd: pha chung cua ca dan
  return f.doc ? [x * lu.W + song, y * lu.H] : [x * lu.W, y * lu.H + song];
}
// Huong boi: 0 trai sang phai, 1 phai sang trai, 2 tren xuong, 3 duoi len. Diem vao, ra o hai canh doi nhau, khoang 4/10 so duong di cheo
function luPath(f, dir) {
  const doc = dir > 1, margin = .02 + f.sp.len * lu.s / (doc ? lu.H : lu.W) * .68, day = doc ? .94 : .9; // than rong keo sau dau nen chi can tinh dau
  // nua so duong giu nguyen tang nuoc, nua kia cat cheo sang tang khac: rai deu tu mat nuoc toi day, khong duong nao bi keo ve giua
  const c0 = rand(.06, day), c3 = Math.random() < .5 ? luClamp(c0 + rand(-.18, .18), .06, day) : rand(.06, day), c1 = c0 + (c3 - c0) * .33 + rand(-.09, .09), c2 = c0 + (c3 - c0) * .67 + rand(-.09, .09);
  const t = [-margin, rand(.2, .42), rand(.58, .8), 1 + margin].map(v => dir % 2 ? 1 - v : v), c = [c0, c1, c2, c3];
  f.doc = doc; f.p = t.flatMap((v, i) => doc ? [c[i], v] : [v, c[i]]);
  let L = 0, q = [f.p[0] * lu.W, f.p[1] * lu.H];
  for (let i = 1; i <= 12; i++) { const [x, y] = luBez(f.p, i / 12), n = [x * lu.W, y * lu.H]; L += Math.hypot(n[0] - q[0], n[1] - q[1]); q = n; }
  f.L = L;
}
// Rong trum va con dung thang (oc, ran) chi boi ngang; con lai chon du bon phia, man cao thi boi doc nhieu hon
function luHuong(sp) {
  const d = luDang(luV(sp)), doc = !d.trum && !d.dung && Math.random() < luClamp(lu.H / (lu.W + lu.H), .35, .65);
  return (doc ? 2 : 0) + (Math.random() < .5 ? 1 : 0);
}
// Khung than ca (px): rong, cao
const luThan = sp => { const m = LU_XE[luV(sp)]?.than || /*{DEV*/LU_THANCU[luV(sp)] || /*LIVE:}*/LU_ANH[luV(sp)] || [0, 0, 0, 0, 100, 60], k = sp.len * lu.s / 100; return [m[4] * k, m[5] * k]; };
// Mot dan noi duoi nhau tren cung mot duong boi (ke ca song luon), cach nhau du de nhin ra tung con. Con to thi dan it con
function luDan(sp, u, n) {
  const dir = luHuong(sp), trum = luDang(luV(sp)).trum, [w] = luThan(sp), dan = [];
  const pd = rand(0, 6), t = rand(0, 9), cho = trum || LU_VUNG[luVg].xe === 'dat' ? null : rand(1, 7), waves = rand(3, 6), amp = LU_VUNG[luVg].xe === 'dat' ? 0 : trum ? 20 : rand(4, 14); // xe chay thang banh, khong lan song, khong lao vut
  const dau = { sp }; luPath(dau, dir);
  for (let i = 0; i < n; i++) {
    const f = { sp, u, ph: rand(0, 6), pd, t, hit: 0, dead: 0, waves, amp, x: -999, y: -999, a: 0, pha: rand(0, 1), nhip: rand(.9, 1.12), cho, doc: dau.doc, L: dau.L };
    f.p = dau.p;
    f.rate = sp.spd * lu.s * (still() ? .8 : 1) / f.L;
    luPlace(f); dan.push(f); u -= w * (LU_VUNG[luVg].xe ? 1.08 : .76) / f.dai; // may bay, xe: cach nhau han, khong chong len nhau
  }
  return dan;
}
// Cho cua ca o vai giay toi: [x, y, cos, sin, nua rong, nua cao]; ngoai man thi null
const LU_TOI = [0, 1.2, 2.5, 4, 6, 8];
function luToi(f) {
  const [w, h] = luThan(f.sp), dung = luDang(luV(f.sp)).dung;
  return LU_TOI.map(g => {
    const u = f.u + g * LU_NHANH * f.rate * f.L / (f.doi ? f.L : f.dai || f.L), [x, y] = luPos(f, u);
    if (u > 1.2 || x < -w * .3 || x > lu.W + w * .3 || y < -h * .3 || y > lu.H + h * .3) return null;
    const [x1, y1] = luPos(f, u + .01), a = dung ? 0 : Math.atan2(y1 - y, x1 - x); return [x, y, Math.cos(a), Math.sin(a), w * .46, h * .42];
  });
}
// Khoang cach hai con so voi tong hai than: duoi 1 la che nhau
function luHo(a, b) {
  const x = b[0] - a[0], y = b[1] - a[1], xa = 2 * (Math.max(a[4], a[5]) + Math.max(b[4], b[5])), d2 = x * x + y * y || 1;
  if (d2 > xa * xa) return 2; // xa han thi khoi tinh
  const r = q => { const u = (x * q[2] + y * q[3]) * q[4], v = (y * q[2] - x * q[3]) * q[5]; return Math.sqrt(u * u + v * v); };
  return d2 / (r(a) + r(b));
}
// Tha mot dan: thu vai duong boi, lay duong it che ca khac nhat trong 8 giay toi. thoang: chat qua thi thoi, tra ve false
function luSpawn(sp, u = 0, thoang = false) {
  /*{DEV*/sp = luBienThe(sp);
  /*LIVE:}*/const [w, h] = luThan(sp), cho = lu.fish.filter(f => f.tre > 0).length; // con da bat dang cho no khong chiem cho cua ca moi
  const n = Math.min(sp.n > 1 ? sp.n - (Math.random() * (sp.n > 4 ? 3 : 2) | 0) : 1, Math.max(1, Math.round(lu.W * lu.H * .1 / (w * h))), lu.cap + 1 - lu.fish.length + cho);
  if (n < 1) return false;
  // con nho luot qua truoc con khong lo thi van ro hinh nen tinh nhe hon
  const co = lu.fish.filter(f => !f.dead).map(luToi); let tot = null, it = 1e9;
  for (let k = thoang && !lu.filling ? 7 : 14; k--;) { // dang choi thi thu it hon moi lan cho nhe, chua duoc thi lan sau thu tiep
    const dan = luDan(sp, typeof u === 'function' ? u() : u, n), moi = dan.map(luToi); let diem = 0, so = 0;
    moi.forEach((m, i) => m.forEach((a, g) => {
      if (!a) return;
      so++;
      for (const q of co) if (q[g]) { const v = luHo(a, q[g]); if (v < 1) diem += (1 - v) * (q[g][4] > a[4] * 2.2 ? .7 : 2); if (v < 2) diem += (2 - v) * .02; }
      for (let j = 0; j < i; j++) if (moi[j][g]) { const v = luHo(a, moi[j][g]); if (v < .8) diem += .8 - v; }
    }));
    diem /= so || 1; if (diem < it) { it = diem; tot = dan; }
  }
  if (thoang && it > LU_CHAT) return false;
  lu.fish.push(...tot); lu.fish.sort((a, b) => b.sp.len - a.sp.len); // ca to nam phia sau
  return true;
}
const LU_CHAT = .25, LU_LAP = 130; // muc che nhau con chiu duoc khi tha them ca; so lan thu lap day be luc moi mo (phan dau rai khap be, phan sau la cac dan sap boi vao)
// Huong lay theo day cung dai bang than nen doi huong em; hieu huong nua truoc va nua sau cho do cong than
function luPlace(f) {
  const s = lu.s, k = f.sp.len * s / 100, h = 45 * k / f.L, a = luPos(f, f.u), b = luPos(f, f.u + h), z = luPos(f, f.u - h);
  f.x = a[0] + (f.kx || 0); f.y = a[1] + (f.ky || 0); f.a = Math.atan2(b[1] - z[1], b[0] - z[0]);
  f.dai = Math.max(f.L * .4, Math.hypot(b[0] - z[0], b[1] - z[1]) / h / 2); // px moi don vi u, de boi deu toc do
  let g = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(a[1] - z[1], a[0] - z[0]);
  g = Math.atan2(Math.sin(g), Math.cos(g));
  f.cong = luClamp(g / 45, -.011, .011);
}
// ===== Dot ca xep hinh: ca thuong cua vung (giu nguyen he so va ti le bat), chi doi duong boi =====
const LU_DOI = ['vong', 'chuv', 'hang', 'uon']; // vong tron, chu V, hai hang nguoc chieu, duong uon
// Moi con: b la khoang lui sau dau doi hinh (px), D la be sau ca doi, m la le ngoai man. u chay 0..1 thi ca doi vao roi ra het
function luDoiPos(d, u) {
  const A = d.doc ? lu.H : lu.W, B = d.doc ? lu.W : lu.H; // A: chieu boi, B: chieu ngang cua doi
  let x = u * (A + d.D + 2 * d.m) - d.m - d.b, y = d.y * B + d.oy;
  if (d.r) { const a = d.a + u * d.xoay; x += d.r * Math.cos(a); y += d.r * Math.sin(a); }
  if (d.uon) y += Math.sin(x / A * 6.2832) * d.uon * B;
  const doc = d.huong > 0 ? x : A - x;
  return d.doc ? [y, doc] : [doc, y];
}
function luDoi(kieu) {
  const { W, H, s } = lu, nho = lu.loai.filter(f => f.wt && f.m <= 8), lay = () => nho[Math.random() * nho.length | 0];
  const n = luTiet() > 1 || LU_VUNG[luVg].tran ? 7 : W * H < 250000 ? 9 : 12, sp = /*{DEV*/luBienThe(lay())/*LIVE:lay()}*/, sp2 = kieu === 'hang' ? /*{DEV*/luBienThe(lay())/*LIVE:lay()}*/ : sp; // muc Nhe: it con hon
  const gx = Math.max(luThan(sp)[0], luThan(sp2)[0]), huong = Math.random() < .5 ? 1 : -1, m = gx * .7 + 8;
  const doc = H > W && Math.random() < .5 && !luDang(luV(sp)).dung && !luDang(sp2.id).dung, A = doc ? H : W, B = doc ? W : H;
  const r = luClamp(n * gx * .85 / 6.2832, 60 * s, B * .34), hai = Math.ceil(n / 2), canh = Math.ceil((n - 1) / 2), ds = [];
  for (let i = 0; i < n; i++) {
    const d = { huong, m, b: 0, y: doc ? .5 : .42, oy: 0, doc };
    if (kieu === 'vong') Object.assign(d, { r, b: r, a: i * 6.2832 / n, xoay: still() ? 0 : 3.77 });
    else if (kieu === 'chuv') { const k = Math.ceil(i / 2); d.b = k * gx * .8; d.oy = (i % 2 ? 1 : -1) * k * Math.min(gx * .55, B * .3 / canh); }
    else if (kieu === 'hang') { const duoi = i >= hai; d.b = i % hai * gx * 1.1; d.y = duoi ? .6 : .24; if (duoi) d.huong = -huong; }
    else { d.b = i * gx * .95; d.uon = .2; }
    ds.push({ sp: i < hai ? sp : sp2, doi: d });
  }
  const D = kieu === 'vong' ? 2 * r : Math.max(...ds.map(x => x.doi.b)), L = A + D + 2 * m, toc = 62 * s * (still() ? .8 : 1);
  for (const x of ds) {
    x.doi.D = D;
    const f = { ...x, u: 0, ph: rand(0, 6), t: rand(0, 9), hit: 0, dead: 0, waves: 0, amp: 0, x: -999, y: -999, a: 0, pha: rand(0, 1), nhip: rand(.9, 1.12), cho: null, L, rate: toc / L };
    luPlace(f); lu.fish.push(f);
  }
  lu.fish.sort((a, b) => b.sp.len - a.sp.len);
}
// Hen gio: cach 60 den 90 giay, bao truoc 2 giay, moi luc mot doi. Tra ve 1 khi dang bao, 2 khi doi con tren man
function luDoiHen(dt, live) {
  if (live.some(f => f.doi)) return 2;
  if (lu.doiIn === undefined) return 0;
  lu.doiIn -= dt;
  if (!lu.doiBao && lu.doiIn <= 2) {
    if (lu.note || lu.bossIn < 5) { lu.doiIn = 6; return 0; } // nhuong bang bao trum
    lu.doiBao = LU_DOI[Math.random() * LU_DOI.length | 0]; lu.note = { t: 2.8, s: luW('Đàn cá xếp hình!', 'Đội hình tiến công!') };
  }
  if (!lu.doiBao) return 0;
  if (lu.doiIn > 0) return 1;
  luDoi(lu.doiBao); lu.doiBao = null; lu.doiIn = rand(60, 90);
  return 2;
}
// So ca cung luc theo dien tich san choi; muc do hoa Vua, Nhe thi bot
const luTran = dt => Math.round((LU_VUNG[luVg].tran || 1) * (dt < 250000 ? 46 : dt < 500000 ? 56 : 66) * [1, .85, .7, .6][luTiet()]);
function luStock(dt) {
  const live = lu.fish.filter(f => !f.dead);
  if ((lu.bossIn -= dt) <= 0 && !live.some(f => f.sp.m === 150)) {
    lu.bossIn = rand(...(LU_VUNG[luVg].nhipTrum || [30, 48])); luSpawn(/*{DEV*/lu.loai.filter(f => !f.boss).at(-1)/*LIVE:lu.loai[lu.loai.length - 1]}*/); lu.note = { t: 2.8, s: LU_VUNG[luVg].trum }; luSfx('push');
  }
  const doi = luDoiHen(dt, live); // dang bao thi ngung tha ca; dang co doi thi tha thua hon cho ro hinh
  if ((lu.tha = (lu.tha || 0) - dt) > 0) return; // vua thu ma chat: doi chut cho ca boi ra
  if (doi === 1 || live.length >= (doi ? lu.cap * .8 | 0 : lu.cap)) return;
  const day = Math.max(1, lu.cap / 22); // man dong hon thi tran moi loai tang theo, ca lon (x45 tro len) giu nguyen
  const ok = lu.loai.filter(s => s.wt && live.filter(f => (f.sp.goc || f.sp) === s).length < (s.m >= 45 ? s.max : Math.ceil(s.max * day)));
  let r = rand(0, ok.reduce((a, s) => a + s.wt, 0));
  const sp = ok.find(s => (r -= s.wt) <= 0) || ok[0];
  if (sp && !luSpawn(sp, lu.filling ? () => rand(...(lu.dau || [.08, 1])) : 0, true) && !lu.filling) lu.tha = .1;
}
// Cac hinh tron / elip de va cham
const LU_VONG = [[68, -57, 23], [56, 23, 23], [-64, 23, 23], [12, 19, 23], [-12, -25, 23], [76, -17, 21], [-52, -17, 19], [-100, 27, 15]]; // rong 26/12/2026: tong dien tich bang con cu, chi doi cho theo than moi
function luTouch(f, x, y) {
  const s = lu.s;
  if (luDang(luV(f.sp)).trum) { // rong: chuoi vong tron theo dang chu S trong khung hinh (don vi 1/100 chieu dai, mat quay phai)
    const k = f.sp.len * s / 100, trai = Math.cos(f.a) < 0, g = .16 * Math.tanh(Math.atan2(Math.sin(f.a), Math.abs(Math.cos(f.a))));
    const dx = (x - f.x) * (trai ? -1 : 1), dy = y - f.y, u = (dx * Math.cos(g) + dy * Math.sin(g)) / k, v = (-dx * Math.sin(g) + dy * Math.cos(g)) / k;
    return LU_VONG.some(([a, b, r]) => Math.hypot(u - a, v - b) < r);
  }
  const k = f.sp.len * s / 100, c = Math.cos(f.a), n = Math.sin(f.a), dx = x - f.x, dy = y - f.y;
  const tall = luDang(luV(f.sp)).cao || (/*{DEV*/LU_THANCU[luV(f.sp)]?.[5] || /*LIVE:}*/LU_ANH[luV(f.sp)]?.[5] || 72) * .36;
  return ((dx * c + dy * n) / (48 * k + 4)) ** 2 + ((-dx * n + dy * c) / (tall * k + 4)) ** 2 <= 1;
}

// ===== Am thanh: g/audio.js lo phan phat, o day chi gian nhip (toi da khoang 8 lan/giay) =====
let luSfxAt = 0;
function luSfx(name) {
  const t = performance.now();
  if (t - luSfxAt < 125) return;
  luSfxAt = t;
  window.sfx?.(name);
}

// ===== Sung luoi =====
const luGun = () => ({ x: lu.W * lu.gx, y: lu.H - 58 * lu.s });
// ----- Khoa muc tieu, tu ban -----
const LU_TU = 100; // so vien mac dinh cua mot lan tu ban; het thi tat, muon ban tiep phai bam lai
const LU_TU_SO = [100, 300, 1000]; // so vien duoc chon
let luTuSo = LU_TU, luTuDung = 0; // lua chon lan truoc. dung: so du xuong toi muc nay thi ngung tu ban (0: khong dat)
const luSong = f => f && !f.dead && f.x > 0 && f.x < lu.W && f.y > 0 && f.y < lu.H && lu.fish.includes(f);
// Con dang khoa; mat dau thi lay con he so cao nhat trong cac loai da chon (chua chon loai nao: ca tu x8)
function luMuc() {
  if (!lu.khoa) return null;
  if (luSong(lu.muc)) return lu.muc;
  lu.muc = null;
  for (const f of lu.fish) if (luSong(f) && (lu.chon.size ? lu.chon.has(f.sp.id) : f.sp.m >= 8) && (!lu.muc || f.sp.m > lu.muc.sp.m)) lu.muc = f;
  return lu.muc;
}
function luTat() { if (lu.tu) { lu.tu = 0; luNut(); } }
// Doc muc dung nguoi nhap: 100.000 la mot tram nghin (o kieu number se hieu thanh 100). Trong la 0; sai thi NaN, khong duoc lang le bo muc dung
const luTuDoc = s => String(s).trim() ? docMuc(s) : 0;
// Chon so vien va muc dung truoc khi tu ban. Dang ban thi bam la tat
function luTuChon() {
  if (lu.tu) { luTat(); return luSay(''); }
  if (lu.said?.includes('lu-tu-so')) return luSay('');
  luNha(); lu.said = null;
  luSay(`<div class="lu-tu-bang"><b>Tự bắn</b><label>Số viên <select id="lu-tu-so">${LU_TU_SO.map(n => `<option value="${n}"${n === luTuSo ? ' selected' : ''}>${fmt(n)}</option>`).join('')}</select></label><label>Dừng khi số dư còn <input id="lu-tu-dung" type="text" maxlength="15" autocomplete="off" inputmode="numeric" value="${luTuDung}"></label><small id="lu-tu-ghi" role="status">Để 0 là không dừng theo số dư.</small><button type="button" class="go" id="lu-tu-bat">Bắn</button> <button type="button" class="go alt" id="lu-tu-thoi">Thôi</button></div>`);
  $('lu-tu-bat').onclick = () => { const d = luTuDoc($('lu-tu-dung').value); if (!Number.isSafeInteger(d)) { $('lu-tu-ghi').textContent = 'Mức dừng phải là số nguyên, ví dụ 100000 hoặc 100.000'; return; } luTuBat(+$('lu-tu-so').value, d); };
  $('lu-tu-thoi').onclick = () => luSay('');
}
function luTuBat(so, dung) {
  luTuSo = LU_TU_SO.includes(so) ? so : LU_TU; luTuDung = Number.isSafeInteger(dung) && dung > 0 ? dung : 0;
  lu.tu = luTuSo; lu.dung = luTuDung; luSay(''); luNut();
}
// ===== Bo rieng cua tung tro: sung, dan, hieu ung trung va ba ky nang =====
// Ba nut giu ten noi bo: bang (khong che), bom (danh), moi (ho tro). Chi bom ton chip, moi con trung la mot vien cung muc dan.
// kieu khong che: dung (ca dung yen) | cham. kieu danh: dai | loi | mua | chai | tia. kieu ho tro: den | hut | ho | cam
const LU_BO = {
  luoi: { sung: 'Pháo lưới hải quân', dan: 'bọc lưới chì', kn: {
    bang: { ten: 'Sonar', kieu: 'cham', hoi: 32, dai: 8, mau: '#3affc0', d: 'M12 12l7-5M12 3a9 9 0 1 0 9 9M12 7.5a4.5 4.5 0 1 0 4.5 4.5' },
    bom: { ten: 'Lưới vét', kieu: 'dai', hoi: 14, r: 56, max: 10, mau: '#3ac8ff', d: 'M2 6h20M2 18h20M5 6l6 12M11 6l6 12M17 6l-6 12M11 6 5 18', goi: 'Kéo dải lưới tới luồng cá rồi thả tay' },
    moi: { ten: 'Đèn dụ', kieu: 'den', hoi: 30, dai: 5, mau: '#ffe07a', d: 'M9 17h6M10 21h4M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11' } } },
  longcung: { sung: 'Long pháo hoàng kim', dan: 'long châu và đinh ba', kn: {
    bang: { ten: 'Trấn Hải', kieu: 'dung', hoi: 40, dai: 6, mau: '#ffd23e', d: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM8 9h8M8 12h8M8 15h8' },
    bom: { ten: 'Lôi Long', kieu: 'loi', hoi: 16, max: 6, mau: '#ffe890', d: 'M14 2 5 13h6l-2 9 10-13h-6z', goi: 'Sét đánh các cá hệ số cao nhất đang hiện. Chạm màn để giáng sét' },
    moi: { ten: 'Long Châu', kieu: 'hut', hoi: 30, dai: 6, mau: '#8affd8', d: 'M12 6a6 6 0 1 0 .01 0M3 15q9 8 18-2M9 10q1-2 3-2' } } },
  bangcuc: { sung: 'Pháo băng hàn', dan: 'lao băng', kn: {
    bang: { ten: 'Bão tuyết', kieu: 'dung', hoi: 40, dai: 6, mau: '#bff0ff', d: 'M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 4l3 3 3-3M9 20l3-3 3 3' },
    bom: { ten: 'Mưa băng', kieu: 'mua', hoi: 14, r: 118, max: 10, mau: '#7ad8ff', d: 'M6 3 4 11M13 2l-3 13M20 3l-3 10M3 21l5-3 4 3 5-4 4 4', goi: 'Kéo vùng mưa băng tới đàn cá rồi thả tay' },
    moi: { ten: 'Hố băng', kieu: 'ho', hoi: 30, dai: 3, mau: '#e8fbff', d: 'M3 14q9-7 18 0-9 7-18 0M12 11V3M9 6l3-3 3 3' } } },
  mientay: { sung: 'Súng lao sông nước', dan: 'lao móc có dây', kn: {
    bang: { ten: 'Nước ròng', kieu: 'cham', hoi: 34, dai: 9, mau: '#ffc86a', d: 'M2 8q3-4 5 0t5 0 5 0 5 0M4 14q3-3 5 0t5 0 5 0M8 20q2-2 4 0t4 0' },
    bom: { ten: 'Quăng chài', kieu: 'chai', hoi: 12, r: 138, max: 8, mau: '#ffb02a', d: 'M12 2v5M12 7 3 20q9 4 18 0zM12 7 8 21M12 7l4 14M6 15q6 3 12 0', goi: 'Kéo miệng chài tới đàn cá rồi thả tay' },
    moi: { ten: 'Rải cám', kieu: 'cam', hoi: 28, dai: 4, mau: '#e8b060', d: 'M4 10h16l-2 10H6zM7 10a5 5 0 0 1 10 0M9 4v.1M12 2v.1M15 4v.1' } } },
  vucsau: { sung: 'Pháo plasma vực thẳm', dan: 'tia plasma', kn: {
    bang: { ten: 'Xung EMP', kieu: 'dung', hoi: 36, dai: 5, mau: '#b48aff', d: 'M2 12h4l2-7 4 14 3-10 2 3h5' },
    bom: { ten: 'Tia diệt', kieu: 'tia', hoi: 15, r: 34, max: 10, mau: '#ff5ae0', d: 'M3 21 9 15M8 12l4 4M11 13 21 3M15 3h6v6M13 8l1-3M16 11l3-1', goi: 'Kéo để ngắm tia từ nòng súng rồi thả tay' },
    moi: { ten: 'Hố xoáy', kieu: 'hut', hoi: 30, dai: 6, mau: '#8a6aff', d: 'M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 6 6 8 8 0 1 1-8-8' } } },
  sanquai: { sung: 'Giàn pháo săn quái', dan: 'lao thép và đạn nổ', kn: {
    bang: { ten: 'Xích neo', kieu: 'dung', hoi: 38, dai: 5, mau: '#ffb060', d: 'M12 2a2 2 0 1 0 .01 0M12 6v15M7 10h10M4 14c0 5 4 7 8 7s8-2 8-7M4 14l-2 3M20 14l2 3' },
    bom: { ten: 'Bom chìm', kieu: 'chim', hoi: 15, r: 150, max: 8, mau: '#ff6a2a', d: 'M7 6h10v12H7zM7 9h10M7 15h10M9 6V3h6v3M3 8v8M21 8v8', goi: 'Kéo vùng nổ tới bầy quái rồi thả tay' },
    moi: { ten: 'Mồi máu', kieu: 'mau', hoi: 28, dai: 4, to: 1, mau: '#ff3a3a', d: 'M12 2c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12M9 15a3 3 0 0 0 3 3' } } },
};
const luBo = () => LU_BO[luVg], luKn = () => LU_BO[luVg].kn;
// ----- Ky nang: khong doi xac suat, khong cong tru chip ngoai cac vien thuong -----
function luBang() { // khong che: dung hoac cham ca
  const k = luKn().bang; if (lu.hoi.bang > 0) return;
  lu.bang = k.dai; lu.hoi.bang = k.hoi; lu.fx.push({ k: k.kieu === 'cham' ? 'song' : 'no', t: 0, song: 1.4, x: lu.W / 2, y: lu.H * (k.kieu === 'cham' ? .8 : .45), mau: k.mau }); luSfx('push'); luNut();
}
function luMoi() { // ho tro: goi them ca hoac gom ca, mien phi
  const k = luKn().moi; if (lu.hoi.moi > 0) return;
  lu.hoi.moi = k.hoi;
  const x = lu.W * (k.kieu === 'hut' ? .5 : rand(.3, .7)), y = lu.H * (k.kieu === 'hut' ? .42 : rand(.3, .55));
  if (k.kieu !== 'hut') {
    const ds = lu.loai.filter(f => f.wt && (k.to ? f.m >= 8 && f.m <= 45 : f.m <= 12)), cu = lu.cap, truoc = new Set(lu.fish); lu.cap = cu + 8;
    for (let i = 0; i < 3; i++) luSpawn(ds[Math.random() * ds.length | 0], k.kieu === 'ho' ? .3 + i * .2 : .04 + i * .06);
    lu.cap = cu;
    if (k.kieu === 'ho') for (const f of lu.fish) if (!truoc.has(f) && !luDang(luV(f.sp)).trum) { f.kx = x - f.x; f.ky = y - f.y; luPlace(f); } // ca phun len tu ho
  }
  if (k.kieu === 'den' || k.kieu === 'hut') lu.hut = { x, y, t: 0, dai: k.dai };
  lu.fx.push({ k: k.kieu, t: 0, song: k.dai, x, y, mau: k.mau }); luSfx('wave'); luNut();
}
// Cac con bi don danh trung, toi da max con; moi con se la mot vien rieng
function luBomCa(x, y) {
  const k = luKn().bom, s = lu.s, ds = lu.fish.filter(luSong), gan = (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y), to = f => f.sp.len * s * .2;
  if (k.kieu === 'loi') return ds.sort((a, b) => b.sp.m - a.sp.m || gan(a, b)).slice(0, k.max);
  if (k.kieu === 'dai') return ds.filter(f => Math.abs(f.y - y) < k.r * s + to(f)).sort(gan).slice(0, k.max);
  if (k.kieu === 'tia') {
    const g = luGun(), a = Math.atan2(y - g.y, x - g.x), u = Math.cos(a), v = Math.sin(a), doc = f => (f.x - g.x) * u + (f.y - g.y) * v;
    return ds.filter(f => doc(f) > 0 && Math.abs((f.x - g.x) * v - (f.y - g.y) * u) < k.r * s + to(f)).sort((a, b) => doc(a) - doc(b)).slice(0, k.max);
  }
  return ds.filter(f => Math.hypot(f.x - x, f.y - y) < k.r * s + to(f)).sort(gan).slice(0, k.max);
}
function luBom(x, y) {
  const k = luKn().bom; lu.ngam = null; luNut();
  if (lu.hoi.bom > 0 || luLechMuc()) return 0;
  const ds = luBomCa(x, y);
  if (!ds.length) { luSay('Vùng đánh chưa có cá, không tốn chip'); return 0; }
  if (luChip() < ds.length * luBet) { luSay(luThieu(ds.length * luBet)); return 0; }
  lu.hoi.bom = k.hoi; luSay('');
  lu.fx.push({ k: k.kieu, t: 0, song: k.kieu === 'dai' ? 1.3 : 1.1, x, y, r: (k.r || 0) * lu.s, mau: k.mau, p: ds.map(f => [f.x, f.y]) }); if (!still()) lu.rung = .4;
  for (const f of ds) { if (!luShoot(luBet)) break; luTieu(luBet); const win = luHit(luBet, f.sp, undefined, f); f.hit = .35; /*{DEV*/f.trung = (f.trung || 0) + 1;/*LIVE:}*/ lu.nets.push({ x: f.x, y: f.y, t: -.12, r: [34, 50, 68, 86][luCap(luBet)] * lu.s, q: luCap(luBet), got: win > 0, bet: luBet }); if (win) luCatch(f, { bet: luBet }, win); }
  luSfx('push'); luHud(); luNut(); return ds.length;
}
// ----- May choi cung: chi de vui mat. Khong goi luShoot, luHit nen khong dung toi chip, me hay lich su cua nguoi choi -----
const LU_MAU = ['#ffb400', '#ff5ac8', '#5fe0ff'];
/*{DEV*/// Ban DEV: ghe may mang biet danh cho giong ban dong nguoi de chu du an thu; goi LIVE bo doan nay, ghe may van ghi "Máy 1..3". Chi doi chu
const LU_BIDANH = ['Tí Cá Lóc', 'Bé Na', 'Anh Tư Miền Tây', 'Dũng Béo', 'Út Mập', 'Cò Trắng', 'Tám Đen', 'Mít Ướt', 'Hải Sóng', 'Vy Cute', 'Khải 79', 'Chị Bảy', 'Phúc Lộc', 'Gấu Con', 'Thắng Đại Gia', 'Na Na 9x'];
let luBiDanhTu = Math.floor(Math.random() * LU_BIDANH.length);
const luBiDanh = i => LU_BIDANH[(luBiDanhTu + i * 5) % LU_BIDANH.length];
// So may va ten ngau nhien moi lan vao ban; trong luc choi thinh thoang mot may roi ban hoac may moi vao
const LU_TEN_THEM = ['Thằng Bờm', 'Cu Tèo', 'Bà Tám', 'Chú Sáu', 'Nhóc Ty', 'Lan Anh', 'Hùng Xì', 'Tuấn Cận', 'Mèo Lười', 'Sơn Đen', 'Bích Liên', 'Quốc Bảo', 'Nam Cao', 'Thu Cúc', 'Đại Gia Quê', 'Anh Bảy Nổ', 'Kim Ngân', 'Lộc Đỉnh', 'Cá Mập Con', 'Trùm Lưới', 'Ông Kẹ', 'Bé Bự', 'Hoàng Hôn', 'Tiến Bịp', 'Phát Tài', 'Gái Xóm Chài', 'Trai Miệt Vườn', 'Dì Út'];
const luMayTen = dang => { const ds = [...LU_BIDANH, ...LU_TEN_THEM].filter(t => !dang.includes(t)); return ds[Math.random() * ds.length | 0]; };
// Cho ngoi [x theo be ngang, canh tren (1) hay day (0)]; chua giua day cho nguoi choi
const luMayCho = doc => doc ? [[.9, 0], [.2, 1], [.8, 1], [.5, 1]] : [[.82, 0], [.3, 1], [.7, 1], [.5, 1], [.88, 1], [.17, 0]];
const luMayMoi = (ds, o) => ({ o, ten: luMayTen(ds.map(m => m.ten)), bet: 0, cho: .3 + Math.random() * 1.2, con: 0, muc: null, diem: 0, giat: 0 });
function luMayNgau() {
  if (!lu.coMay) { lu.may = []; return; }
  const { W, H, s } = lu, cho = luMayCho(W < H * 1.1);
  if (!lu.ngau) {
    const o = [...cho.keys()].sort(() => Math.random() - .5);
    lu.ngau = []; for (const i of o.slice(0, 2 + (Math.random() * (cho.length - 1) | 0))) lu.ngau.push(luMayMoi(lu.ngau, i));
    lu.ngauT = 7 + Math.random() * 11;
  }
  // Man hep it cho hon: may ngoi cho khong con thi don sang cho trong, qua so cho thi tam an
  const dung = new Set(lu.ngau.map(m => m.o).filter(i => i < cho.length)), ranh = [...cho.keys()].filter(i => !dung.has(i));
  lu.may = lu.ngau.map(m => [m, m.o < cho.length ? m.o : ranh.shift()]).filter(([, i]) => i != null).map(([m, i]) => { const [x, tren] = cho[i], y = tren ? 36 * s : H - 40 * s; return Object.assign(m, { x: x * W, y, ang: m.ang ?? (y > H / 2 ? -1.57 : 1.57) }); });
}
function luMayDoi(dt) {
  if (!lu.ngau || (lu.ngauT -= dt) > 0) return;
  lu.ngauT = 7 + Math.random() * 11;
  const cho = luMayCho(lu.W < lu.H * 1.1), trong = cho.map((_, i) => i).filter(i => !lu.ngau.some(m => m.o === i));
  if (trong.length && (lu.ngau.length <= 2 || Math.random() < .5)) lu.ngau.push(luMayMoi(lu.ngau, trong[Math.random() * trong.length | 0]));
  else if (lu.ngau.length > 2) lu.ngau.splice(Math.random() * lu.ngau.length | 0, 1);
  luMayNgau();
}
/*LIVE:}*/
function luBan() { // xep cho: nguoi choi giua day, ba may goc duoi phai va hai goc tren
  const { W, H, s } = lu, doc = W < H * 1.1, y = lu.H - 40 * s;
  lu.gx = .5; $('lu-cv').parentNode?.style?.setProperty?.('--gx', lu.gx * 100 + '%');
  { const e = $('lu-sanh'); if (e?.style) { e.style.top = (doc && lu.coMay ? 84 * s + 10 : 8) + 'px'; e.style.left = doc ? '8px' : '26px'; e.style.maxWidth = (doc || !lu.coMay ? 220 : Math.min(220, W * .3 - 48 * s - 28)) + 'px'; } } // man dung: nam duoi sung may goc trai
  const cho = lu.coMay ? [[doc ? .9 : .82, y], [doc ? .2 : .3, 36 * s], [doc ? .8 : .7, 36 * s]] : [];
  lu.may = cho.map(([x, y], i) => ({ ten: /*{DEV*/luBiDanh(i)/*LIVE:`Máy ${i + 1}`}*/, y, q: 0, ang: y > H / 2 ? -1.57 : 1.57, cho: rand(.5, 3), con: 0, muc: null, diem: 0, giat: 0, ...lu.may?.[i], x: x * W, y }));
  /*{DEV*/luMayNgau();/*LIVE:}*/
}
/*{DEV*/// May ban DEV: trang dai vao mot con toi khi no roi san; chi dung muc dan cua sanh dang ngoi; lau lau moi doi sung (con to len muc cao, con nho xuong);
// co ky nang; khoang 40% thoi gian mot may ban cung con voi nguoi choi. Chi de vui mat: khong goi luShoot, luHit nen khong dung toi chip, me hay lich su cua nguoi choi
const luMayDich = () => luSong(lu.muc) ? lu.muc : lu.vuaBan && lu.T - lu.vuaBan.T < 3 && luSong(lu.vuaBan.f) ? lu.vuaBan.f : null; // con nguoi choi dang khoa hay vua ban trung
function luMayHa(m, f, bet) { // may khong bao gio ha con nguoi choi dang ban; may ban day nen nua co hoi boc so, san khong bi quet sach
  if (f === luMayDich() || Math.random() < .5) return false;
  if (!luRoll(f.sp.m, n => Math.random() * n, f.sp.id)) return false;
  f.dead = .001; const win = bet * f.sp.m; m.diem += win; lu.texts.push({ x: f.x, y: f.y, t: 0, s: `${m.ten} +${fmt(win)}`, may: LU_MAU[lu.may.indexOf(m) % 3] || '#fff' });
  return true;
}
const luMayDan = (m, ang) => { const s = lu.s, g = LU_SUNG[luCap(m.bet)], v = (560 * s + 100) * g.toc, c = Math.cos(ang), n = Math.sin(ang); if (lu.dan.length < 40) lu.dan.push({ m, x: m.x + c * 34 * s, y: m.y + n * 34 * s, vx: c * v, vy: n * v, bet: m.bet, age: 0 }); };
function luMayKyNang(m) { // "Bom" cua tro ban vao cho may dang nham (chi hinh va boc so cho vui), hoac xoe mot chum dan
  const k = luKn()?.bom, f = m.muc, s = lu.s;
  const ds = k ? lu.fish.filter(x => luSong(x) && Math.hypot(x.x - f.x, x.y - f.y) < 120 * s).slice(0, 4) : [];
  if (ds.length && Math.random() < .6) { lu.fx.push({ k: k.kieu === 'tia' || k.kieu === 'dai' ? 'loi' : k.kieu, t: 0, song: 1.1, x: f.x, y: f.y, r: (k.r || 50) * s, mau: k.mau, p: ds.map(x => [x.x, x.y]) }); for (const x of ds) { x.hit = .3; luMayHa(m, x, m.bet); } }
  else for (let i = -3; i <= 3; i++) luMayDan(m, m.ang + i * .14);
  m.giat = 1; lu.texts.push({ x: m.x, y: m.y + (m.y < lu.H / 2 ? 90 * s : -90 * s), t: 0, s: `${m.ten}: ${ds.length ? k.ten : 'Loạt đạn'}!`, may: LU_MAU[lu.may.indexOf(m) % 3] || '#fff' });
}
function luMayBuoc(dt) {
  const s = lu.s, muc = luSanh().muc, dich = luMayDich();
  luMayDoi(dt);
  if (lu.theo && !lu.may.includes(lu.theo)) lu.theo = null;
  if (dich && lu.may.length && (lu.theoT = (lu.theoT ?? rand(3, 6)) - dt / LU_NHANH) <= 0) { lu.theo = lu.theo ? null : lu.may[Math.random() * lu.may.length | 0]; lu.theoT = lu.theo ? rand(6, 8) : rand(9, 12); } // 6-8 giay cung, 9-12 giay rieng
  for (const m of lu.may) {
    m.giat = Math.max(0, m.giat - dt * 6); m.doi = (m.doi ?? rand(12, 24)) - dt / LU_NHANH;
    if (!muc.includes(m.bet)) m.bet = muc[Math.random() * muc.length | 0];
    if (lu.theo === m && dich) m.muc = dich;
    else if (!luSong(m.muc) || m.muc === dich) { const ds = lu.fish.filter(f => luSong(f) && f !== dich).sort((a, b) => b.sp.m - a.sp.m); m.muc = ds[Math.random() * Math.min(4, ds.length) | 0] || null; }
    if (m.muc) { let d = Math.atan2(m.muc.y - m.y, m.muc.x - m.x) - m.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); m.ang += d * Math.min(1, dt * 7); }
    if (m.muc && (m.kn = (m.kn ?? rand(4, 10)) - dt / LU_NHANH) <= 0) { m.kn = rand(8, 15); luMayKyNang(m); }
    if ((m.cho -= dt) > 0 || !m.muc) continue;
    if (m.con <= 0) {
      m.con = 18 + (Math.random() * 22 | 0); m.cho = rand(.5, 1.6);
      if (m.doi <= 0) { const i = muc.indexOf(m.bet), len = m.muc.sp.m >= 20; m.bet = muc[len ? (i < muc.length - 1 ? i + 1 : i - 1) : i > 0 ? i - 1 : i + 1] ?? m.bet; m.doi = rand(14, 26); }
      continue;
    }
    m.con--; m.cho = rand(.2, .28) * LU_SUNG[luCap(m.bet)].gap / 140 + .06; m.giat = 1; luMayDan(m, m.ang);
  }
  lu.dan = lu.dan.filter(b => {
    b.age += dt; const n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / (10 * s)) || 1;
    for (let i = 0; i < n; i++) {
      b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      const f = lu.fish.find(f => !f.dead && luTouch(f, b.x, b.y)); if (!f) continue;
      f.hit = Math.max(f.hit, .2); lu.nets.push({ x: b.x, y: b.y, t: 0, r: 24 * s, got: luMayHa(b.m, f, b.bet), mo: .5 });
      return false;
    }
    return b.age < 3 && b.x > -20 && b.x < lu.W + 20 && b.y > -20 && b.y < lu.H + 20;
  });
}
/*LIVE:function luMayBuoc(dt) {
  const s = lu.s;
  for (const m of lu.may) {
    m.giat = Math.max(0, m.giat - dt * 6);
    if (!luSong(m.muc) || m.muc === lu.muc) { const ds = lu.fish.filter(f => luSong(f) && f !== lu.muc); m.muc = ds[Math.random() * ds.length | 0] || null; }
    if (m.muc) { let d = Math.atan2(m.muc.y - m.y, m.muc.x - m.x) - m.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); m.ang += d * Math.min(1, dt * 6); }
    if ((m.cho -= dt) > 0 || !m.muc) continue;
    if (m.con <= 0) { m.con = 4 + (Math.random() * 9 | 0); m.q = Math.random() * 4 | 0; m.cho = rand(1.2, 4); m.muc = null; continue; }
    m.con--; m.cho = rand(.28, .5) * LU_SUNG[m.q].gap / 140; m.giat = 1; const v = (560 * s + 100) * LU_SUNG[m.q].toc, c = Math.cos(m.ang), n = Math.sin(m.ang);
    if (lu.dan.length < 18) lu.dan.push({ m, x: m.x + c * 34 * s, y: m.y + n * 34 * s, vx: c * v, vy: n * v, bet: LU_BETS[m.q], age: 0 });
  }
  lu.dan = lu.dan.filter(b => {
    b.age += dt; const n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / (10 * s)) || 1;
    for (let i = 0; i < n; i++) {
      b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      const f = lu.fish.find(f => !f.dead && luTouch(f, b.x, b.y)); if (!f) continue;
      f.hit = Math.max(f.hit, .2); const got = luRoll(f.sp.m, n => Math.random() * n, f.sp.id); lu.nets.push({ x: b.x, y: b.y, t: 0, r: 24 * s, got, mo: .5 });
      if (got) { f.dead = .001; const win = b.bet * f.sp.m; b.m.diem += win; lu.texts.push({ x: f.x, y: f.y, t: 0, s: `${b.m.ten} +${fmt(win)}`, may: LU_MAU[lu.may.indexOf(b.m) % 3] || '#fff' }); }
      return false;
    }
    return b.age < 3 && b.x > -20 && b.x < lu.W + 20 && b.y > -20 && b.y < lu.H + 20;
  });
}}*/
// Doi sang phao: hoi lai truoc khi tru phi. Ve sung thuong thi mien phi, khong hoan phi
function luDoiPhao() {
  luNha();
  if (lu.phao) { lu.phao = null; lu.nang = 1; luNut(); return luSay('Đã về súng thường'); }
  const p = luPhaoSo(), x = v => 'x' + luPt(v);
  if (luChip() < p.phi) return luSay(`Không đủ chip để đổi pháo: phí ${fmt(p.phi)}, bạn còn ${fmt(luChip())}. <button class="go alt" data-open="shop">Đổi chip</button>`);
  const bat = () => { if (!lu || lu.phao) return; const r = luPhi(p.phi, p, xong); if (r === false) return luSay('Không đủ chip để đổi pháo.'); if (r) xong(); }; // null: may chu dang tru phi, tru xong moi goi xong
  const xong = () => { lu.phao = p; lu.nang = 1; lu.cool = 0; luNut(); luHud(); luSay(`Đang dùng pháo: mỗi viên ${fmt(luGia(luBet, p))} chip`); };
  if (!p.phi) return bat();
  lu.said = null; luSay(`<div style="max-width:min(440px,calc(100vw - 190px))"><b>Đổi sang pháo?</b><small>Phí ${fmt(p.phi)} chip, không hoàn. Mỗi viên trừ ${x(p.gia)} mức đạn, tỉ lệ bắt ${x(p.bat)}, bắn chậm hơn ${luPt(p.nhip)} lần.</small><button type="button" class="go" id="lu-phao-co">Đổi, trừ ${fmt(p.phi)} chip</button> <button type="button" class="go alt" id="lu-phao-thoi">Thôi</button></div>`);
  $('lu-phao-co').onclick = bat; $('lu-phao-thoi').onclick = () => luSay('');
}
function luAim(x, y) {
  const g = luGun();
  let a = Math.atan2(y - g.y, x - g.x);
  if (a > 0) a = x < g.x ? -Math.PI : 0;
  lu.ang = luClamp(a, /*{DEV*/-Math.PI, 0/*LIVE:-Math.PI + .12, -.12}*/); // DEV quay du 180 do
}
// May chu giu vi (window.luChipMay): quan tri doi muc sanh ma man con muc dan cu thi khong ban vien do (may chu tu choi va ghi nghi van).
// Chuyen sang muc gan nhat cua sanh moi (bang nhau thi lay muc nho), tat Tu ban va nha co: nguoi choi thay muc moi roi moi bam ban lai
function luLechMuc() {
  if (window.luChipMay?.() === undefined) return false;
  const ds = luSanhDs(); if (ds.some(x => x.muc.includes(luBet))) return false;
  luBet = ds.flatMap(x => x.muc).sort((a, b) => Math.abs(a - luBet) - Math.abs(b - luBet) || a - b)[0];
  luDoiSanh(ds.find(x => x.muc.includes(luBet)).id); luSay(BN_LECH);
  return true;
}
function luFire() {
  if (lu.cool > 0 || lu.shots.length >= LU_AIR || luLechMuc()) return;
  const p = lu.phao, tra = luGia(luBet, p), nhip = p ? p.nhip : 1;
  // tu ban co muc dung: khong ban vien lam so du xuong duoi muc da dat (ban tay thi khong xet). luChip(): may chu giu vi thi w.chip chua tru vien dang bay, dang cho gui
  if (lu.tu && !lu.hold && !lu.key && lu.dung > 0 && luChip() - tra < lu.dung) { luTat(); return luSay('Số dư đã tới mức dừng, tự bắn đã tắt'); }
  if (!luShoot(tra)) { lu.hold = lu.key = false; luTat(); return luSay(luThieu(tra)); }
  luTieu(tra);
  const muc = luMuc(); if (muc) luAim(muc.x, muc.y);
  lu.cool = Math.max(lu.cool || 0, -.05) + LU_BAN.gap * nhip / 1000; lu.kick = lu.loe = 1; /*{DEV*/lu.khoiT = lu.T; /*LIVE:}*/luSfx('pluck');
  const g = luGun(), v = (620 * lu.s + 120) * LU_BAN.toc, c = Math.cos(lu.ang), n = Math.sin(lu.ang);
  lu.shots.push(Object.assign(lu.kho?.pop() || {}, { x: g.x + c * 48 * lu.s, y: g.y + n * 48 * lu.s, vx: c * v, vy: n * v, bet: luBet, tra, bat: p ? p.bat : 1, phao: !!p, age: 0, bounce: 0, muc }));
  if (lu.tu && !lu.hold && !lu.key && !--lu.tu) { luNut(); luSay('Tự bắn đã hết lượt, bấm lại để bắn tiếp'); return luHud(); }
  if (lu.vt) lu.vt.t = Math.max(lu.vt.t, LU_VT - .35);
  luSay(''); luHud();
}
// Nhieu con chet cung luc (bom, loat vien may chu tra ve): con dau no ngay, con sau cho them, cach nhau thua roi day dan, khong qua 1,7 giay (gio that).
// Chi doi hinh: chip da cong truoc khi goi toi day. Giam chuyen dong thi khong cho
function luTre() {
  if (still()) return 0;
  const q = lu.loat; if (!q || Math.abs(lu.T - q.T) > .05 * LU_NHANH) { lu.loat = { T: lu.T, n: 0 }; return 0; }
  return 1.7 * (1 - .83 ** ++q.n);
}
function luCatch(f, b, win) {
  f.dead = .001; f.win = win;
  const m = f.sp.m, h = LU_HANG(m), em = still(), s = lu.s, L = luCur();
  // x20 den x45: huy hieu nho canh sung. Tren x45 va me dang lai that: vong lon ngay cho bat. Me dang lo thi cung chi huy hieu nho
  const v = h ? luVongDat({ t: 0, h, nho: m <= 45 || !L || luLai(L) <= 0, sp: f.sp, win, x: f.x, y: f.y, x0: f.x, y0: f.y, lat: Math.cos(f.a) < 0 }) : null, lon = v && !v.nho, tre = lon ? 0 : luTre() * LU_NHANH; // con lon co vong giua man thi no ngay
  f.tre = tre;
  lu.no.push({ x: f.x, y: f.y, t: -tre, r: Math.max(40 * s, Math.min(f.sp.len, 260) * s * (h ? .62 : .58)), cap: m >= 45 ? 3 : m >= 8 ? 2 : 1, g: Math.random() * 6 });
  if (v && luCa(luV(f.sp))/*{DEV*/ && !LU_CA[luV(f.sp) + 'z']?.naturalWidth/*LIVE:}*/) f.giu = true; // boss co dai chet: de con no tan tai cho
  if (!lon) luSoBay(f.x, f.y, win, h ? 30 : m >= 8 ? 26 : 22, tre);
  if (!em) {
    // xu trao ra quanh cho bat roi moi bay ve sung; ca nho ra xu bac, ca tu x8 ra xu vang
    /*{DEV*/const n = Math.round(h ? (30 + Math.min(20, m / 7)) * (luTiet() > 1 ? .4 : 1) : Math.min(16, 5 + m) * (window.DH?.cfg().hat ?? 1));
    /*LIVE:const n = Math.round((h ? lon ? 56 : 24 : Math.min(16, 5 + m)) * (window.DH?.cfg().hat ?? 1));
}*/    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + rand(-1.25, 1.25), l = rand(150, h ? 400 : 280) * s, x = lon ? v.x : f.x, y = lon ? v.y : f.y;
      lu.coins.push({ x, y, x0: x, y0: y, vx: Math.cos(a) * l, vy: Math.sin(a) * l, rai: rand(.5, .8), t: lon ? -.15 - i / n * v.dai * 1.1 : -tre - i * .012, s: (h ? 14 : 11) * s * rand(.85, 1.15), bac: m < 8, g: i * 1.1 });
    }
    /*{DEV*/if (h && n) luXuDem(n, win);
    if (h) (lu.xuno ||= []).push({ x: f.x, y: f.y, t: -tre, r: Math.max(70 * s, Math.min(f.sp.len, 220) * s * .8) });
    /*LIVE:}*/if (h) lu.rung = Math.max(lu.rung || 0, lon ? .6 : m >= 45 ? .3 : .15);
    if (lon) lu.chop = 1;
    if (lon && !lu.kinh && (luVg === 'mientay' || m >= 150)) { // Song Nuoc: moi con lon; vung khac: chi trum. Vang len kinh, vong hao quang don con ca ngay cho dap
      v.t = -.38 / LU_NHANH; v.x0 = v.x; v.y0 = v.y; lu.kinh = { t: 0, sp: f.sp, x: f.x, y: f.y, dx: v.x, dy: v.y, g: rand(0, 6), lat: v.lat, R: v.R }; f.dead = /*{DEV*/LU_CA[luV(f.sp) + 'z']?.naturalWidth ? .001 : /*LIVE:}*/.5;
    }
  }
  if (lon) { if (window.chime) window.chime(true); else luSfx('chip'); } else luSfx('chip');
}
// So thang cua nguoi choi: cac con bat gan nhau trong 0,4 giay gop thanh mot so
function luSoBay(x, y, win, k, tre = 0) { // tre: cho con ca no roi so moi hien
  const q = lu.texts.find(q => q.v && lu.T - q.tu < .4 * LU_NHANH && Math.hypot(q.x - x, q.y - y) < 170 * lu.s);
  if (q) { q.v += win; q.s = `+${fmt(q.v)}`; q.k = Math.min(36, Math.max(q.k, k) + 1); q.t = Math.min(q.t, 0); }
  else lu.texts.push({ x, y, t: -tre, tu: lu.T, v: win, k, s: `+${fmt(win)}` });
}
// Dat vong: nho thi canh sung nguoi choi, lon thi ngay cho bat nhung nam gon trong man va khong che sung. Moi loai chi mot vong mot luc, con moi thay con cu
function luVongDat(v) {
  const s = lu.s, g = luGun();
  if (v.nho) Object.assign(v, { R: Math.max(32, 44 * s), dai: 1.5, x: g.x + 158 * s, y: g.y - 112 * s });
  else { const R = v.R = (v.h > 2 ? 96 : 82) * s, o = R * 1.4; v.dai = v.h > 2 ? 3 : 2.3; v.x = luClamp(v.x, o, Math.max(o, lu.W - o - 56)); v.y = luClamp(v.y, o, Math.max(o, g.y - 100 * s - o)); }
  lu.vong = (lu.vong || []).filter(o => !o.nho !== !v.nho); lu.vong.push(v);
  return v;
}

function luStep(dt0) {
  const s = lu.s, dt = dt0 * LU_NHANH;
  lu.T += dt; lu.cool = Math.max(lu.cool - dt0, -dt0); // chi no toi da mot khung hinh: du nhip o may cham ma khong xa loat
  lu.kick = Math.max(0, lu.kick - dt * 6);
  for (const k in lu.hoi) lu.hoi[k] = Math.max(0, lu.hoi[k] - dt0);
  lu.bang = Math.max(0, lu.bang - dt0);
  for (let i = 0; i < 3 && lu.cool <= 0 && (lu.hold || lu.key || lu.tu && (!lu.khoa || luMuc())); i++) luFire(); // may cham van du nhip
  const kc = luKn().bang.kieu, dung = lu.bang > 0 && kc === 'dung', cham = lu.bang > 0 && kc === 'cham' ? .3 : 1; if (!dung) luStock(dt0);
  if (lu.hut && (lu.hut.t += dt0) > lu.hut.dai) lu.hut = null;
  lu.fx = lu.fx.filter(e => (e.t += dt0) < e.song);
  if (lu.khoa && luMuc() && !lu.hold) luAim(lu.muc.x, lu.muc.y);
  luMayBuoc(dt);
  /*{DEV*/luTrumTha();
  /*LIVE:}*/  for (const f of lu.fish) {
    f.t += dt; f.hit -= dt; // trung dan khong doi nhip boi: cá giữ nguyên tốc độ và nhịp đuôi
    // luc nhanh luc cham nhu ca that (ca dan cung nhip cho khoi don vao nhau), con nho thinh thoang lao vut; bi trung dan thi khung lai roi vot di
    if (f.cho != null) {
      f.lao = Math.max(0, (f.lao || 0) - dt);
      // trung dan khong lao vut: toc do giu nguyen
      if ((f.cho -= dt) <= 0) { f.cho = 4 + 7 * Math.abs(Math.sin((f.pd ?? f.ph) * 91 + (f.lan = (f.lan || 0) + 1) * 2.7)); if (f.sp.len < 200) f.lao = rand(.7, 1.3); }
    }
    const da = f.doi ? 1 : (1 + (LU_VUNG[luVg].xe === 'dat' ? .1 : .28) * Math.sin(f.t * .8 + (f.pd ?? f.ph))) * (f.lao > 0 ? 2.1 : 1);
    if (!f.dead && !luDang(luV(f.sp)).trum) { // hut: ca don ve tam, het thi tra ve duong boi
      const h = lu.hut;
      if (h) { const k = Math.min(1, dt0 * 1.6), goc = f.ph * 7; f.kx = (f.kx || 0) + (h.x + Math.cos(goc) * 170 * s - f.x) * k; f.ky = (f.ky || 0) + (h.y + Math.sin(goc) * 105 * s - f.y) * k; }
      else if (f.kx || f.ky) { const k = Math.max(0, 1 - dt0 * 1.2); f.kx *= k; f.ky *= k; }
      if (dung && (h || f.kx || f.ky)) luPlace(f);
    }
    if (dung && !f.dead) continue; // dung: ca dung yen, dan van bay
    f.v = (f.v ?? 1) + (da - (f.v ?? 1)) * Math.min(1, dt * (da > (f.v ?? 1) ? 3.2 : 1.8)); // tang toc dut khoat, giam toc troi dai
    const buoc = f.dead ? 0 : f.rate * f.v * cham * f.L; // px moi don vi dt
    // nhip duoi theo quang duong boi: moi nhip di duoc khoang 3/4 than, them chut khua nhe khi dung troi
    const dang = luDang(luV(f.sp)), vong = dang.trum ? 1.5 * (dang.nhip || 1) * (.45 + .55 * f.v) * cham : Math.min(2, .3 * (dang.nhip || 1) * cham + buoc / (f.sp.len * s * .75));
    const nhip = f.dead ? 2.5 * 1.5 * (dang.nhip || 1) : vong * (f.nhip || 1);
    const lan = dang.xich ? f.dead ? 0 : Math.min(6 / LU_NHANH, buoc / (f.sp.len * s * dang.xich)) : nhip; // xe: mot vong khung = mot mat xich (toi da 6 vong/giay cho khoi nhin lui)
    f.pha = (f.pha || 0) + dt * lan; f.hz = lan * LU_NHANH;
    if (f.dead) { if (f.tre > 0) f.tre -= dt; else f.dead += dt/*{DEV*/ * (LU_TRUMCA.has(luV(f.sp)) ? .55 : 1)/*LIVE:}*/; continue; } // tre: da bat, dung giay cho toi luot no
    f.u += buoc * dt / (f.doi ? f.L : f.dai || f.L);
    luPlace(f);
    // quay dau: ben mat va goc boi doi dan, khong lat phat mot
    const cs = Math.cos(f.a), huong = cs < -.3 ? -1 : cs > .3 ? 1 : f.huong || (cs < 0 ? -1 : 1); // boi gan doc thi giu mat cu, khong lat qua lat lai
    f.huong = huong; f.quay = f.quay == null ? huong : f.quay + luClamp(huong - f.quay, -dt * 3.2, dt * 3.2);
    f.goc = f.goc == null ? f.a : f.goc + Math.atan2(Math.sin(f.a - f.goc), Math.cos(f.a - f.goc)) * Math.min(1, dt * 6);
    // vet bot khi lao nhanh
    if (f.lao > 0 && f.v > 1.45 && !LU_VUNG[luVg].xe && !still() && !luTiet() && (f.bot = (f.bot || 0) - dt) <= 0) {
      const l = f.sp.len * s * .42; f.bot = .045;
      (lu.bot ||= []).push({ x: f.x - Math.cos(f.a) * l + rand(-5, 5) * s, y: f.y - Math.sin(f.a) * l + rand(-7, 7) * s, t: 0, r: rand(1.4, 3.6) * s });
    }
  }
  lu.fish = lu.fish.filter(f => f.dead < .8 && f.u < (luDang(luV(f.sp)).trum ? 1 + 1.7 * f.sp.len * s / f.L : 1));
  let changed = false;
  const bo = b => { if (Object.getOwnPropertyDescriptor(b, 'bet')?.writable) (lu.kho ||= []).push(b); return false; }; // dung lai doi tuong dan (ban DEV gan getter thi bo qua)
  lu.shots = lu.shots.filter(b => {
    b.age += dt;
    if (b.muc && !luSong(b.muc)) b.muc = null; // muc tieu khong con: bay tiep nhu vien thuong
    if (b.muc) { const v = Math.hypot(b.vx, b.vy), a = Math.atan2(b.muc.y - b.y, b.muc.x - b.x); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; }
    const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / (7 * s)) || 1, h = dt / steps;
    for (let i = 0; i < steps; i++) {
      b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < 0 || b.x > lu.W) { b.vx = -b.vx; b.x = luClamp(b.x, 0, lu.W); b.bounce++; }
      if (b.y < 0 || b.y > lu.H) { b.vy = -b.vy; b.y = luClamp(b.y, 0, lu.H); b.bounce++; }
      for (let j = lu.fish.length - 1; j >= 0; j--) {
        const f = lu.fish[j];
        if (f.dead || b.muc && b.muc !== f || !luTouch(f, b.x, b.y)) continue;
        /*{DEV*/lu.vuaBan = { f, T: lu.T };
/*LIVE:}*/        const win = luHit(b.bet, b.phao ? { ...f.sp, tra: b.tra, bat: b.bat } : f.sp, undefined, f); // f: may chu rut thi sau moi biet con nay co bi bat khong
        lu.nets.push({ x: b.x, y: b.y, t: 0, r: LU_CO[luBac(b.bet)].net * s * (b.phao ? 1.5 : 1), q: luCap(b.bet), bac: luBac(b.bet), got: win > 0 });
        if (luCap(b.bet) > 2 && !still()) lu.rung = Math.max(lu.rung || 0, .07);
        f.hit = .35; /*{DEV*/f.trung = (f.trung || 0) + 1;/*LIVE:}*/
        /*{DEV*/if (f.sp.m >= 150 && !still() && luTiet() < 2) lu.rung = Math.max(lu.rung || 0, 2.5 / (9 * s)); // dan no trung trum: rung 2-3px
        /*LIVE:}*/if (win) luCatch(f, b, win); else luSfx('wave');
        changed = true;
        return bo(b);
      }
    }
    if (b.bounce > 2 || b.age > 4) { luRefund(b.tra ?? b.bet); lu.texts.push({ x: b.x, y: b.y, t: .3, s: 'Hoàn', dim: true }); changed = true; return bo(b); }
    return true;
  });
  if (changed) luHud();
  lu.nets = lu.nets.filter(n => (n.t += dt) < .6);
  if (lu.bot) { lu.bot = lu.bot.filter(q => (q.t += dt) < .8); if (lu.bot.length > 48) lu.bot.splice(0, lu.bot.length - 48); }
  lu.texts = lu.texts.filter(t => (t.t += dt) < 1.3);
  if (lu.nets.length > 16) lu.nets.splice(0, lu.nets.length - 16); // ban nhanh: gioi han hieu ung cho may nhe
  if (lu.texts.length > 24) lu.texts.splice(0, lu.texts.length - 24);
  if (lu.coins.length > 140) lu.coins.splice(0, lu.coins.length - 140);
  lu.coins = lu.coins.filter(c => {
    if ((c.t += dt) < 0) return true;
    if (c.rai) { // trao ra theo cung nem roi xuong, het thi gom ve sung
      const t = Math.min(c.t, c.rai), g = luGun(); c.x = c.x0 + c.vx * t; c.y = Math.min(c.y0 + c.vy * t + 460 * lu.s * t * t, lu.H - 8);
      if (c.t < c.rai) return true;
      c.t -= c.rai; c.rai = 0; c.p = [c.x, c.y, (c.x + g.x) / 2 + (c.x - g.x) * .25, Math.min(c.y, g.y) - 70 * lu.s, g.x, g.y];
    }
    const u = Math.min(1, c.t / .75), /*{DEV*/v = c.v === undefined ? u * u * (3 - 2 * u) : u ** 2.4/*LIVE:v = u * u * (3 - 2 * u)}*/, q = 1 - v, p = c.p;
    c.x = q * q * p[0] + 2 * q * v * p[2] + v * v * p[4]; c.y = q * q * p[1] + 2 * q * v * p[3] + v * v * p[5];
    if (u >= 1) lu.nhan = 1;
/*{DEV*/    if (u >= 1 && c.v !== undefined) luXuToi(c);
/*LIVE:}*/    return u < 1;
  });
  /*{DEV*/luDemBuoc(dt0);
  if (lu.xuno) lu.xuno = lu.xuno.filter(q => (q.t += dt) < .56);
  /*LIVE:}*/lu.no = lu.no.filter(n => (n.t += dt) < 1.9);
  if (lu.vong) lu.vong = lu.vong.filter(v => { if ((v.t += dt0) < v.dai) return true; if (!v.nho) lu.no.push({ x: v.x, y: v.y, t: 0, r: v.R * .8, cap: 2, g: v.x, phu: true }); return false; });
  if (lu.chop) lu.chop = Math.max(0, lu.chop - dt0 * 6);
  if (lu.vt && (lu.vt.t += dt0) > LU_VT) lu.vt = null;
  if (lu.kinh && (lu.kinh.t += dt) > 1.35) lu.kinh = null;
  lu.loe = Math.max(0, (lu.loe || 0) - dt * 11); lu.nhan = Math.max(0, (lu.nhan || 0) - dt * 5); lu.rung = Math.max(0, (lu.rung || 0) - dt); lu.nang = Math.max(0, (lu.nang || 0) - dt * 2.2);
  if (lu.note && (lu.note.t -= dt0) <= 0) lu.note = null;
}

// ===== Ve =====
// Nen tinh: nuoc, mat song, day bien
function luBackdrop() {
  const e = document.createElement('canvas'), { W, H, d, s } = lu;
  e.width = W * d; e.height = H * d;
  const c = e.getContext('2d'); c.scale(d, d); c.imageSmoothingQuality = 'high';
  const v = LU_VUNG[luVg], anh = /*{DEV*/!v.xe && luNen(`nen_${luVg}_${W > H ? 'ngang' : 'doc'}`, 'cadev') || /*LIVE:}*/luNenVung(W > H ? 'nenngang' : 'nendoc', v.thu);
  lu.anhNen = !!anh;
  if (v.xe) { // troi va dat: anh nen giu mau that, chi toi nhe ra mep
    if (anh) { const k = Math.max(W / anh.naturalWidth, H / anh.naturalHeight), w2 = anh.naturalWidth * k, h2 = anh.naturalHeight * k; c.drawImage(anh, (W - w2) / 2, (H - h2) / 2, w2, h2); c.globalCompositeOperation = 'soft-light'; c.fillStyle = v.nhuom; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
    else { c.fillStyle = v.nuoc; c.fillRect(0, 0, W, H); }
    const toi = c.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .3, W / 2, H * .5, Math.hypot(W, H) * .6);
    toi.addColorStop(0, v.toi[0]); toi.addColorStop(1, v.toi[1]); c.fillStyle = toi; c.fillRect(0, 0, W, H);
    return e;
  }
  if (anh) { // nhin tu tren xuong: phu kin, them mot lop nuoc mau rieng cua vung va toi dan ra mep cho ca noi len
    const k = Math.max(W / anh.naturalWidth, H / anh.naturalHeight), w2 = anh.naturalWidth * k, h2 = anh.naturalHeight * k;
    c.drawImage(anh, (W - w2) / 2, (H - h2) / 2, w2, h2);
    /*{DEV*/if (anh.src?.includes('/cadev/')) { // to nen chu du an gui: giu mau tuoi, chi diu nhe cho ca noi va toi ra mep
      c.globalCompositeOperation = 'multiply'; c.fillStyle = '#b4bcd8'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
      const mep = c.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .35, W / 2, H * .5, Math.hypot(W, H) * .6);
      mep.addColorStop(0, v.nuoc + '00'); mep.addColorStop(1, v.nuoc + 'a0'); c.fillStyle = mep; c.fillRect(0, 0, W, H);
      return e;
    }
    /*LIVE:}*/c.globalCompositeOperation = 'soft-light'; c.fillStyle = v.nhuom || '#ff9a3c70'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'multiply'; const sau = c.createRadialGradient(W * .5, H * .42, 0, W * .5, H * .5, Math.hypot(W, H) * .6); // nen sau, toi: chi con mot vung sang giua cho ca noi khoi
    sau.addColorStop(0, '#9aa6c8'); sau.addColorStop(.5, '#56608e'); sau.addColorStop(1, '#262a52'); c.fillStyle = sau; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    const toi = c.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .3, W / 2, H * .5, Math.hypot(W, H) * .58);
    toi.addColorStop(0, v.nuoc + '00'); toi.addColorStop(.55, v.toi?.[0] || '#1a144030'); toi.addColorStop(1, v.toi?.[1] || '#0a0a34d8'); c.fillStyle = toi; c.fillRect(0, 0, W, H);
    return e;
  }
  const sea = c.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#4fe0f0'); sea.addColorStop(.25, '#1488cc'); sea.addColorStop(.65, '#10438f'); sea.addColorStop(1, '#130a44');
  c.fillStyle = sea; c.fillRect(0, 0, W, H);
  c.fillStyle = luRg(c, '#d8fff4aa', '#d8fff400', W * .65, 0, H * .5); c.fillRect(0, 0, W, H);
  // Day nui xa
  for (const [col, base, amp, n] of [['#0f3a78', .84, .1, 7], ['#0c2458', .9, .08, 5]]) {
    c.beginPath(); c.moveTo(0, H);
    for (let i = 0; i <= n; i++) c.quadraticCurveTo((i - .5) * W / n, H * (base - amp * (i % 2 ? 1.2 : .4)), i * W / n, H * base);
    c.lineTo(W, H); c.fillStyle = col; c.fill();
  }
  // Cat
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 34 * s);
  c.bezierCurveTo(W * .25, H - 60 * s, W * .4, H - 8 * s, W * .55, H - 26 * s); c.bezierCurveTo(W * .7, H - 46 * s, W * .85, H - 14 * s, W, H - 40 * s);
  c.lineTo(W, H); const sand = c.createLinearGradient(0, H - 50 * s, 0, H); sand.addColorStop(0, '#d8a860'); sand.addColorStop(1, '#6a3a4a'); c.fillStyle = sand; c.fill();
  for (let i = 0; i < 70; i++) luO(c, rand(0, W), rand(H - 24 * s, H), rand(1, 3), rand(1, 2), i % 2 ? '#ffe6b055' : '#4a205055');
  // San ho, da, vo oc
  for (const [x, col, k] of [[.07, '#ff3f6c', 1.2], [.19, '#ff9d1f', .7], [.83, '#b860ff', 1], [.95, '#ff5a8a', 1.3]]) {
    c.save(); c.translate(x * W, H - 24 * s); c.scale(s * k, s * k);
    luTube(c, 'M0 12V-28M0-8-18-22V-40M0-18 18-30V-52M-18-30-28-36M18-42 28-50', col, 8);
    c.restore();
  }
  for (const [x, rx] of [[.13, 30], [.28, 18], [.74, 24], [.9, 36]]) luO(c, x * W, H - 10 * s, rx * s, rx * .6 * s, luRg(c, '#8a70c8', '#2a1a60', x * W - 8, H - 20 * s, rx * 1.6 * s), 2.5);
  return e;
}
// Mang sang duoi day nuoc: LU_MK o vuong lap lien nhau, cac diem goc chay vong nen mang gon va khep lai sau mot vong. Moi khung hinh tinh them mot o
const LU_MK = 20, luMangO = {};
function luMang(i) {
  const [r0, g0, b0] = LU_VUNG[luVg].mang || [190, 240, 255], kho = luMangO[luVg] ||= { P: Array.from({ length: 15 }, () => [rand(0, 192), rand(0, 192), rand(0, 6.283), rand(8, 15)]), o: [] };
  if (kho.o[i]) return kho.o[i];
  const n = 192, e = document.createElement('canvas'), w = i / LU_MK * 6.2832, P = kho.P.map(([x, y, g, r]) => [x + Math.cos(g + w) * r, y + Math.sin(g + w) * r]); e.width = e.height = n;
  const c = e.getContext('2d'), d = c.createImageData(n, n), S = Array.from({ length: n }, (_, k) => 6 * Math.sin(k * Math.PI / 48) + 3 * Math.sin(k * Math.PI / 24 + w));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let a = 1e9, b = 1e9;
    for (const [u, v] of P) {
      let dx = Math.abs(x + S[y] - u) % n, dy = Math.abs(y + S[x] - v) % n; if (dx > 96) dx = n - dx; if (dy > 96) dy = n - dy;
      const r = dx * dx + dy * dy; if (r < a) { b = a; a = r; } else if (r < b) b = r;
    }
    const v = Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 24), k = (y * n + x) * 4; // quang rong mo, loi manh sang
    d.data[k] = r0; d.data[k + 1] = g0; d.data[k + 2] = b0; d.data[k + 3] = 255 * (.42 * v * v + .58 * v ** 7);
  }
  c.putImageData(d, 0, 0); return kho.o[i] = e;
}
function luMangVe(c, t) {
  const { W, H, s } = lu, al = LU_VUNG[luVg].song, tiet = luTiet(), P = lu.mau ||= [], mau = i => P[i] ||= c.createPattern(luMang(i), 'repeat');
  if (!still() && tiet < 2 && P.length < LU_MK) mau(P.length);
  const du = P.length >= LU_MK && tiet < 2, v = du ? t * 3.2 % LU_MK : 0, i = v | 0, f = v - i;
  // lop to hai khung lien nhau hoa vao nhau cho mang gon lien mach; lop nho troi nguoc. Muc Nhe: mot lop dung hinh, chi troi
  const lop = tiet > 1 ? [[0, 2, al * 1.2, 9, 5]] : [[i, 2.1, al * (1 - f), 10, 6], ...(du ? [[(i + 1) % LU_MK, 2.1, al * f, 10, 6]] : []), ...(tiet ? [] : [[du ? (i + 9) % LU_MK : 0, 1.35, al * .45, -12, 9]])];
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [o, k, a, vx, vy] of lop) {
    const z = k * s, w = 192 * z, x = ((t * vx) % w + w) % w, y = ((t * vy) % w + w) % w;
    c.save(); c.globalAlpha = a; c.fillStyle = mau(o); c.translate(x, y); c.scale(z, z); c.fillRect(-x / z, -y / z, W / z, H / z); c.restore();
  }
  c.restore();
}
function luRays() {
  const e = document.createElement('canvas'), { W, H } = lu;
  e.width = Math.max(1, W / 3 | 0); e.height = Math.max(1, H / 3 | 0);
  const c = e.getContext('2d'); c.scale(1 / 3, 1 / 3);
  const g = c.createLinearGradient(0, 0, 0, H * .85);
  g.addColorStop(0, 'rgba(230,255,250,.55)'); g.addColorStop(1, 'rgba(230,255,250,0)');
  c.fillStyle = g;
  for (const [x, wd] of [[.12, .05], [.3, .09], [.52, .04], [.66, .11], [.86, .06]]) {
    c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + wd), 0); c.lineTo(W * (x + wd * 2.4) - H * .22, H * .85); c.lineTo(W * x - H * .22, H * .85); c.fill();
  }
  return e;
}
function luWeeds(c, T) {
  const { W, H, s } = lu;
  c.lineCap = 'round';
  [.02, .05, .1, .24, .7, .78, .88, .92, .98].forEach((x, i) => {
    const h = (70 + (i * 37) % 80) * s, sway = Math.sin(T * 1.3 + i) * 16 * s, bx = x * W, by = H - 14 * s;
    c.strokeStyle = i % 3 ? '#14a060' : '#3fd080'; c.lineWidth = (5 + i % 3 * 2) * s;
    c.beginPath(); c.moveTo(bx, by); c.bezierCurveTo(bx - sway, by - h * .35, bx + sway * 1.4, by - h * .65, bx + sway, by - h); c.stroke();
  });
}
// Ca 3D: nhin ngang thi lat trai phai va nghieng theo duong boi; duoi, rua nhin tu tren nen xoay han theo huong boi
/*{DEV*/// Trung dan: chinh hinh do cong sang len (khong phu mau de, nen hinh van ro) roi tat trong 0,11 giay. Bi ban lien tuc thi cach nhau it nhat 0,45 giay: khong mo lau, khong nhay qua ba lan mot giay (lu.T nhanh gap 1,8 gio that)
function luLoeTrung(f) {
  if (f.hit > .22 && !f.dead && !(lu.T - f.loe < .8) || f.dead && !f.loeChet) { f.loe = lu.T; f.loeChet = !!f.dead; }
  const u = (lu.T - f.loe) / .2; return u >= 0 && u < 1 ? (still() ? .2 : .55) * (1 - u) : 0;
}
/*LIVE:// Ban nhuom do nho cua luoi anh, lam mot lan khi ca trung dan lan dau
const LU_DO = {};
function luDo(ten, img) {
  if (LU_DO[ten]) return LU_DO[ten];
  const e = document.createElement('canvas'); e.width = img.naturalWidth >> 1; e.height = img.naturalHeight >> 1; e.nua = img.nua;
  const c = e.getContext('2d'); c.drawImage(img, 0, 0, e.width, e.height);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ff1a10c0'; c.fillRect(0, 0, e.width, e.height);
  return LU_DO[ten] = e;
}
}*/
/*{DEV*/// Loai moi co khung that: trung don chay mot luot dai <ten>h, boi nhanh doi sang dai <ten>n. Chua tai xong thi giu dai boi
function luTuThe(f, ten, anh) {
  // trum bi ban lien tuc: chi dien dang trung don 0,8 giay, cach nhau it nhat 3 giay (kem tia set), khoi giat qua lai
  const trum = luDang(ten).trum || LU_TRUMCA.has(ten);
  if (trum && f.hit > 0 && !f.dead && !(lu.T - f.hcu < 3)) f.hcu = lu.T;
  const hn = luTrumAnh(ten + 'h'), zn = luTrumAnh(ten + 'z'); // goi ca luc dang boi: ban net trung don, chet toi truoc phat trung dau
  const z = f.dead && zn; // chet: mot luot dai <ten>z (giat, nut sang, vo tan)
  if (z?.naturalWidth) return [z, ten + 'z', luClamp(f.dead / .8, 0, .999)];
  const h = (f.dead || (trum ? lu.T - f.hcu < .8 : f.hit > 0)) && hn;
  if (h?.naturalWidth) return [h, ten + 'h', luClamp(f.dead ? f.dead * 1.6 : trum ? (lu.T - f.hcu) / .8 : (.35 - f.hit) / .35, 0, .999)];
  const n = (f.lao > 0 || f.v > 1.2) && LU_CA[ten + 'n'] && luTrumAnh(ten + 'n');
  if (n?.naturalWidth) return [n, ten + 'n', f.pha];
  const v = luTrumAnh(ten + 'v');
  return v?.naturalWidth ? [v, ten + 'v', f.pha] : [luTrumAnh(ten) || anh, ten, f.pha]; // ca sau: boi bang dai chinh
}
// ----- Hieu ung tu hinh dot 3 (assets/generated/hieuung/) -----
// Cac ham ve nam o dev/hieuung-ban.js (HieuUng), dung chung voi tro khac
function luXuNo(c) { for (const q of lu.xuno || []) window.HieuUng?.veNo(c, q.x, q.y, q.r, q.t); }
function luRongSet(c) { // than long lam bi ban thi phun tia set tu mieng (chi la hinh, khong trung ca nao)
  if (still() || luTiet() > 1) return;
  for (const f of lu.fish) {
    if (f.sp.hinh !== 'crongthan' || f.dead) continue;
    const k = f.sp.len * lu.s / 100, d = Math.cos(f.a) < 0 ? -1 : 1;
    window.HieuUng?.veSet(c, f.x + 100 * k * d, f.y - 52 * k, d < 0 ? Math.PI : 0, 130 * k, lu.T - f.hcu);
  }
}
/*LIVE:}*/function luFish3d(c, f, img) {
  if (LU_VUNG[luVg].xe) return luXeVe(c, f, img);
  const sp = f.sp, k = sp.len * lu.s / 100, gone = /*{DEV*/LU_CA[luV(sp) + 'z']?.naturalWidth ? 0 : /*LIVE:}*/f.dead / .8, g3 = luDang(luV(sp)), ten = luV(sp), m = LU_ANH[ten];
  c.save();
  if (gone) c.globalAlpha = gone < .5 ? 1 : 2 - gone * 2;
  c.translate(f.x, f.y);
  const spin = (f.hit > 0 && !f.dead ? Math.sin(f.t * 14) * .07 * Math.min(1, f.hit * 5) : 0) + gone * gone * 4, goc = g3.trum ? f.a : f.goc ?? f.a, quay = g3.trum ? 0 : f.quay ?? 0, trai = quay ? quay < 0 : Math.cos(f.a) < 0;
  let uon = f.cong || 0;
  /*{DEV*/const nhin = LU_NHIN[ten]; // hinh ngang: chi lat ngang khi boi nguoc chieu nhin, khong xoay (boi xoay se lon nguoc)
  if (nhin !== undefined) { const lat = nhin && Math.sign(Math.cos(f.a)) !== nhin ? -1 : 1; if (lat < 0) uon = -uon; c.rotate(spin); c.scale(lat, 1); }
  else if (g3.tren) c.rotate(goc + spin);
  /*LIVE:if (g3.tren) c.rotate(goc + spin);}*/
  else {
    const be = quay ? Math.max(.16, Math.abs(quay)) : 1; // dang quay dau thi than thu lai theo phoi canh
    if (trai) { c.scale(-be, 1); uon = -uon; } else if (be < 1) c.scale(be, 1);
    const g = g3.dung ? .16 * Math.tanh(Math.atan2(Math.sin(goc), Math.abs(Math.cos(goc)))) : Math.atan2(Math.sin(goc), Math.cos(goc) * (trai ? -1 : 1)); // nhin tu tren xuong: than xoay han theo huong boi, ke ca doc va cheo
    c.rotate(g + spin);
  }
  const co = 1 - gone * .55; c.scale(co, co);
  const vay = g3.dung || still() ? 0 : m[5] * (g3.uon === 0 ? 0 : g3.tren ? .06 : .11) * luClamp(.35 + .65 * (f.v ?? 1), .5, 1.6); // boi nhanh quat manh, troi thi nhe
  const tron = /*{DEV*/sp.hinh ? !luTiet() : /*LIVE:}*/!g3.trum && sp.m >= 12 && f.hz * luSoKhung(img, m) < 60 && !luTiet(); // ca nho dong dan: khung ke nhau lech duoi 1px, khoi hoa hai khung (nguong 60: them khung hinh mượt)
  if (g3.dung) uon = 0; else uon *= g3.uon ?? 1;
  const bong = LU_CA[ten + 'b'], q = LU_CA[ten + 'q'];
  if (bong?.naturalWidth && !luTiet()/*{DEV*/ && !(LU_TRUMCA.has(ten) && LU_CA[ten + 'v']?.naturalWidth) /* bong cua hinh cu khac tu the: trong nhu con thu hai */ && !(f.dead && LU_CA[ten + 'z']?.naturalWidth)/*LIVE:}*/) { // bong do lech xuong duoi ben phai man hinh, doi nguoc ve truc cua ca
    const M = c.getTransform(), a = c.globalAlpha, h = (10 + sp.len * .09) * lu.s * lu.d;
    c.globalAlpha = a * .42; c.setTransform(M.a, M.b, M.c, M.d, M.e + h * .55, M.f + h); luKhung(c, bong, m, f.pha, k, 0, .7, g3.trum ? vay : 0); c.setTransform(M); c.globalAlpha = a;
  }
  if (q?.naturalWidth && luTiet() < 2/*{DEV*/ && !LU_CA[ten + 'v']?.naturalWidth/*LIVE:}*/) { const a = c.globalAlpha; c.globalAlpha = a * (.8 + .2 * Math.sin(f.t * 3)); luKhung(c, q, m, f.pha, k, uon, .15, vay); c.globalAlpha = a; }
  let hinh = img, tn = ten, pha = f.pha;
  /*{DEV*/if (sp.hinh || LU_TRUMCA.has(ten) || LU_MT.includes(ten)) [hinh, tn, pha] = luTuThe(f, ten, img);
  if (tn === 'ldbachtuocn' && Math.cos(f.a) > 0) c.scale(-1, 1); // bach tuoc lao: than di truoc
  /*LIVE:}*/const tuThe = tn !== ten && (tn.endsWith('h') || tn.endsWith('z')); // chi bien the DEV (sp.hinh) moi co duoi h; ca goc nhu ocanh, xanh, ech khong duoc tinh (nhu ban chinh)
  luKhung(c, hinh, LU_ANH[tn], pha, k, uon, .7, vay, tron && !tuThe);
  /*{DEV*/const sang = !(tuThe && LU_TRUMCA.has(ten)) && tn !== ten + 'z' && luLoeTrung(f); if (sang) { c.globalCompositeOperation = 'lighter'; c.globalAlpha *= sang; luKhung(c, hinh, LU_ANH[tn], pha, k, uon, .7, vay); }
  /*LIVE:if (f.hit > .22 || f.dead && f.dead < .2) { const i = luDo(tn, hinh); c.globalAlpha *= (f.dead ? .6 : sp.m >= 20 ? .28 : .5) * (tuThe ? .5 : 1); luKhung(c, i, LU_ANH[tn], pha, k, uon, .7, vay); }}*/
  c.restore();
}
// Ca gia tri cao: tia sang quay va quang mau phia sau, hat sang va sao lap lanh phia truoc. Hang cang cao cang nhieu lop
const LU_HANG = m => m >= 150 ? 3 : m >= 45 ? 2 : m >= 20 ? 1 : 0;
const LU_TIAMAU = { 1: ['#3aa8ff'], 2: ['#ffb01a'], 3: ['#ffc23a', '#ff3a1a'] }, LU_TIA = {};
function luTia(col) {
  if (LU_TIA[col]) return LU_TIA[col];
  const e = LU_TIA[col] = document.createElement('canvas'), n = 256; e.width = e.height = n; const c = e.getContext('2d'); c.translate(n / 2, n / 2);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r = n / 2 * (i % 2 ? .98 : .72), w = i % 2 ? .1 : .16, g = c.createRadialGradient(0, 0, r * .15, 0, 0, r); g.addColorStop(0, col + 'c0'); g.addColorStop(.6, col + '50'); g.addColorStop(1, col + '00');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * r, Math.sin(a - w) * r); c.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r); c.fill();
  }
  return e;
}
let luSaoO = null;
function luSao(c, x, y, r) {
  if (!luSaoO) { const e = luSaoO = document.createElement('canvas'); e.width = e.height = 64; const q = e.getContext('2d'); luDom(q, 32, 32, 20, '#ffe9a0'); q.translate(32, 32); luP(q, 'M0-31Q2.5-2.5 31 0 2.5 2.5 0 31-2.5 2.5-31 0-2.5-2.5 0-31Z', '#ffffff', 0); }
  c.drawImage(luSaoO, x - r, y - r, r * 2, r * 2);
}
// Vong xoay om quanh con to: hai vanh sang va bon vet cuon, mau theo hang, ve san mot lan
const LU_VONGMAU = { 1: ['#38d0ff', '#9a5aff'], 2: ['#ffc23a', '#ff4ab0'], 3: ['#ff5a2a', '#ffe27a'] };
const luHaoVong = h => luAnhVe('haovong' + h, 256, 256, 128, 128, c => {
  const [a, b] = LU_VONGMAU[h], g = c.createRadialGradient(0, 0, 72, 0, 0, 126);
  g.addColorStop(0, a + '00'); g.addColorStop(.55, a + '70'); g.addColorStop(.78, b + '90'); g.addColorStop(1, b + '00'); luO(c, 0, 0, 126, 126, g);
  c.lineCap = 'round';
  for (const [r, w, m] of [[108, 5, '#ffffffd0'], [96, 9, a], [116, 6, b]]) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * 1.5708 + r * .05, i * 1.5708 + r * .05 + .95); c.strokeStyle = m; c.lineWidth = w; c.stroke(); }
});
function luHaoSau(c, f) {
  const h = LU_HANG(f.sp.m); if (!h || f.dead || luTiet() > 1) return;
  const s = lu.s, R = f.sp.len * s * (h > 2 ? .82 : .7), em = still(), T = em ? 0 : f.t, l = LU_TIAMAU[h];
  c.save(); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = .34 + .08 * Math.sin(T * 2.4); luDom(c, f.x, f.y, R * 1.15, l[0]);
  { const r = f.sp.len * s * (h > 2 ? .62 : .56) * (1 + .04 * Math.sin(T * 3)); c.save(); c.globalAlpha = .9; c.translate(f.x, f.y); c.rotate(T * 1.6); c.drawImage(luHaoVong(h), -r, -r, r * 2, r * 2); c.restore(); }
  l.forEach((m, i) => { const r = R * (1 + i * .16 + .05 * Math.sin(T * 2 + i)); c.save(); c.globalAlpha = .5; c.translate(f.x, f.y); c.rotate(T * (i % 2 ? -.35 : .28) + i * .4); c.drawImage(luTia(m), -r, -r, r * 2, r * 2); c.restore(); });
  if (h > 1 && !em) for (let i = 1; i < 12; i++) { // vet hat sang keo theo duong boi
    const k = i / 12, u = f.u - (.34 + k * .5) * f.sp.len * s / (f.dai || f.L), [x, y] = luPos(f, u), n = f.t * 3 + i * 2.1; c.globalAlpha = (1 - k) * .8; luDom(c, x + Math.sin(n) * 13 * s, y + Math.cos(n * 1.3) * 13 * s, (9 - 5 * k) * s, l[i % l.length]);
  }
  c.restore();
}
function luHaoTruoc(c, f) {
  const h = LU_HANG(f.sp.m); if (f.dead) return;
  if (h && !still() && luTiet() < 2) {
    const s = lu.s, m = LU_XE[luV(f.sp)]?.than || /*{DEV*/LU_THANCU[luHinh(luV(f.sp))] || /*LIVE:}*/LU_ANH[luHinh(luV(f.sp))] || [0, 0, -50, -30, 100, 60], a = f.sp.len * s / 100 * m[4] * .36, b = f.sp.len * s / 100 * m[5] * .26, co = Math.cos(f.a), si = Math.sin(f.a), dung = luDang(luV(f.sp)).dung;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2 + h * 2; i++) { // sao nhay sang luan phien tren minh ca
      const v = f.t * .9 + i * .37 + f.ph, u = v % 1, n = Math.floor(v) * 7 + i * 13, p = Math.cos(n * 2.4) * a, q = Math.sin(n * 1.7) * b, r = Math.sin(u * Math.PI) ** 2 * (7 + 4 * h) * s; if (r > 1) luSao(c, f.x + (dung ? p : p * co - q * si), f.y + (dung ? q : p * si + q * co), r);
    }
    if (h > 2) for (let i = 0; i < 7; i++) { const g = f.t * 1.5 + i * .898, z = Math.sin(g); c.globalAlpha = .55 + .45 * z; luDom(c, f.x + Math.cos(g) * a * 1.35, f.y + z * b * 1.25, (9 + 4 * z) * s, LU_TIAMAU[3][i % 2]); }
    c.restore();
  }
  if (f.sp.m >= 12 && f !== lu.ngamCa && f.x > 0 && f.x < lu.W) luNhanVe(c, f);
}
// Bien he so tren lung ca: ca tu x12 luon co, ca nho hon chi khi dang ngam hay dang khoa
function luNhanVe(c, f) {
  const h = LU_HANG(f.sp.m), h2 = Math.max(1, h), z = (12 + h2 * 3) * Math.max(.85, lu.s), y = Math.max(z * .7, f.y - (luDang(luV(f.sp)).xich ? luDang(luV(f.sp)).cao : (/*{DEV*/LU_THANCU[luV(f.sp)]?.[5] || /*LIVE:}*/LU_ANH[luV(f.sp)]?.[5] || 70) * .4) * f.sp.len * lu.s / 100 - z * .4), w = z * (String(f.sp.m).length * .58 + 1.5), x = luClamp(f.x, w / 2, lu.W - w / 2);
  c.save(); c.beginPath(); c.roundRect(x - w / 2, y - z * .62, w, z * 1.24, z * .62); c.fillStyle = ['', '#0c3a8ae0', '#a01436e8', '#6a10b0f0'][h2]; c.fill(); c.lineWidth = 1.6; c.strokeStyle = h > 1 ? '#ffe28a' : '#9ae8ff'; c.stroke(); luSo(c, `x${f.sp.m}`, x, y + z * .06, z); c.restore();
}
function luFishDraw(c, f) {
  if (f.giu && !(f.tre > 0)) return; // vong hao quang dang giu va ve con nay
  const bia = f.sp.len * lu.s * (luDang(luV(f.sp)).trum ? 1.8 : .95);
  if (f.x < -bia || f.x > lu.W + bia || f.y < -bia || f.y > lu.H + bia) return; // ngoai man thi khoi ve
  const anh = luCa(luV(f.sp));
  if (anh) { luHaoSau(c, f); luFish3d(c, f, anh); return luHaoTruoc(c, f); }
  const sp = f.sp, img = lu.sprites[sp.id], a = LU_ART[sp.id];
  if (!img) return; // vung moi chi co hinh 3D, doi tai xong
  const dw = img.body.width / lu.d, dh = img.body.height / lu.d, k = sp.len * lu.s / 100;
  const put = i => c.drawImage(i, -dw / 2, -dh / 2, dw, dh);
  const gone = f.dead / .8;
  c.save();
  if (gone) c.globalAlpha = gone < .5 ? 1 : 2 - gone * 2;
  if (img.seg) {
    const gap = 30 * lu.s / f.L;
    for (let i = 9; i; i--) {
      const u = f.u - i * gap, [x, y] = luPos(f, u), [nx, ny] = luPos(f, u + .004), sc = 1 - i * .055;
      c.save(); c.translate(x, y); c.rotate(Math.atan2(ny - y, nx - x)); c.scale(sc, sc * (1 - gone)); put(i === 9 ? img.tail : img.seg); c.restore();
    }
  }
  const shake = f.hit > 0 || f.dead ? Math.sin(f.t * 30) * .22 : 0;
  c.translate(f.x, f.y); c.rotate(f.a + shake + gone * gone * 5);
  if (Math.cos(f.a) < 0) c.scale(1, -1);
  const pulse = 1 - gone * .55;
  c.scale(pulse, pulse * (a.flap ? 1 + Math.sin(f.t * 4) * a.flap : 1));
  const beat = f.t * (sp.id === 'com' ? 14 : sp.len > 120 ? 4 : 7);
  for (const p of img.parts) {
    const one = () => { c.save(); c.translate(p.x * k, p.y * k); c.rotate(Math.sin(beat) * p.amp); c.drawImage(p.img, -dw / 2, -dh / 2, dw, dh); c.restore(); };
    one();
    if (p.mirror) { c.save(); c.scale(1, -1); one(); c.restore(); }
  }
  put(img.body);
  if (f.hit > .15) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; put(img.body); }
  c.restore();
  if (sp.m >= 30 && !f.dead && f !== lu.ngamCa) luText(c, `x${sp.m}`, f.x, f.y - 40 * k - 6, 13 + sp.m / 30, '#ffe27a');
}
function luText(c, s, x, y, size, col) {
  c.font = `800 ${size}px 'Baloo 2',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size / 5 + 1; c.strokeStyle = LU_INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y);
}
// Chu so vang: chuyen mau tu kem xuong cam, vien nau dam
function luSo(c, s, x, y, size) {
  c.font = `800 ${size}px 'Baloo 2',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * .24; c.strokeStyle = '#3a1400'; c.strokeText(s, x, y + size * .05);
  const g = c.createLinearGradient(0, y - size * .4, 0, y + size * .4); g.addColorStop(0, '#fffbe0'); g.addColorStop(.45, '#ffd840'); g.addColorStop(.55, '#ffab10'); g.addColorStop(1, '#ff7a00');
  c.fillStyle = g; c.fillText(s, x, y);
}
// Luoi bung ve san ra anh dem: suong, hai lop day, nut luoi sang
const LU_LUOI = {};
function luNetAnh(col) {
  if (LU_LUOI[col]) return LU_LUOI[col];
  const e = document.createElement('canvas'), n = 256, m = n / 2; e.width = e.height = n;
  const c = e.getContext('2d'), g = c.createRadialGradient(m, m, 0, m, m, m);
  g.addColorStop(0, col + 'b0'); g.addColorStop(.45, col + '50'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, n, n);
  c.translate(m, m); const R = m * .84, V = [.3, .56, .8, 1], diem = [];
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, b = a + Math.PI / 5, k = i % 2 ? .9 : 1, k2 = i % 2 ? 1 : .9;
    p.moveTo(0, 0); p.lineTo(Math.cos(a) * R * k, Math.sin(a) * R * k);
    for (const q of V) { const x = Math.cos(a) * R * q * k, y = Math.sin(a) * R * q * k; diem.push([x, y, q]); p.moveTo(x, y); p.quadraticCurveTo(Math.cos(a + Math.PI / 10) * R * q * .8, Math.sin(a + Math.PI / 10) * R * q * .8, Math.cos(b) * R * q * k2, Math.sin(b) * R * q * k2); }
  }
  c.lineCap = 'round'; c.strokeStyle = col + '90'; c.lineWidth = 7; c.stroke(p); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(p);
  for (const [x, y, q] of diem) { luO(c, x, y, 6.5 - q, 6.5 - q, col); luO(c, x, y, 3.2, 3.2, '#ffffff'); }
  return LU_LUOI[col] = e;
}
function luNet(c, x, y, r, rot, col = '#4fdcff') {
  c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(luNetAnh(col), -r * 1.18, -r * 1.18, r * 2.36, r * 2.36); c.restore();
}
// Dom sang tron mem, dung chung cho chop no, lua nong va quang
const LU_DOM = {};
function luDom(c, x, y, r, col) {
  let e = LU_DOM[col];
  if (!e) {
    e = LU_DOM[col] = document.createElement('canvas'); e.width = e.height = 96;
    const q = e.getContext('2d'), g = q.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, '#ffffff'); g.addColorStop(.22, col); g.addColorStop(.55, col + '55'); g.addColorStop(1, col + '00'); q.fillStyle = g; q.fillRect(0, 0, 96, 96);
  }
  c.drawImage(e, x - r, y - r, r * 2, r * 2);
}
// Kieu no rieng cua tung vung, ve chong len no thuong. xu: xu tung roi roi; bot: qua cau trang va bong bong; lua: vom lua va khoi; vang: vong vang no cham kem bui
function luNoVung(c, n, kieu) {
  const s = lu.s, em = still(), R = n.r, q = (i, k) => (i * k % 17) / 17;
  if (kieu === 'xu' && n.cap > 2 && !em) {
    const u = n.t / 1.9, d = 1 - (1 - Math.min(1, n.t / .55)) ** 3; c.save(); c.globalAlpha = Math.min(1, (1 - u) * 3);
    for (let i = 0; i < 44; i++) { const a = n.g + i * 2.4, l = R * (.4 + 1.9 * q(i, 7)) * d; luXu(c, { x: n.x + Math.cos(a) * l, y: n.y + Math.sin(a) * l * .8 + 260 * s * Math.max(0, n.t - .35) ** 2 * (.6 + q(i, 5)), s: (8 + 7 * q(i, 11)) * s, t: n.t * (1 + q(i, 3)), g: i }); }
    c.restore();
  }
  if (kieu === 'bot') {
    const u = n.t / .75; if (u >= 1) return; const d = 1 - (1 - u) ** 3; c.save(); c.globalAlpha = 1 - u;
    const g = c.createRadialGradient(n.x, n.y, R * d * .2, n.x, n.y, R * d); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#e8f8ffc0'); g.addColorStop(.85, '#8ad8ff80'); g.addColorStop(1, '#8ad8ff00'); c.fillStyle = g; c.beginPath(); c.arc(n.x, n.y, R * d, 0, 7); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.6 * s; if (!em) for (let i = 0; i < 16; i++) { const a = i * 2.4 + n.g, l = R * d * (.5 + .9 * q(i, 7)), r = (3 + 8 * q(i, 5)) * s * (1 - u * .4), x = n.x + Math.cos(a) * l, y = n.y + Math.sin(a) * l - 60 * s * u * u; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.fillStyle = '#ffffffb0'; c.fillRect(x - r * .45, y - r * .5, r * .3, r * .3); }
    c.restore();
  }
  if (kieu === 'lua') {
    const u = n.t / .62; if (u >= 1) return; const d = 1 - (1 - u) ** 3, r = R * (.35 + .95 * d); c.save(); c.globalAlpha = Math.min(1, (1 - u) * 1.8);
    const g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffd23a'); g.addColorStop(.68, '#ff7a10e0'); g.addColorStop(.9, '#d8300880'); g.addColorStop(1, '#d8300800'); c.fillStyle = g; c.beginPath(); c.ellipse(n.x, n.y - r * .12, r, r * .88, 0, 0, 7); c.fill();
    if (!em) for (let i = 0; i < 9; i++) { const a = n.g + i * .698, l = r * (.75 + .35 * q(i, 7)), b = R * (.16 + .16 * q(i, 5)) * (.6 + u); luO(c, n.x + Math.cos(a) * l, n.y + Math.sin(a) * l * .8 - R * .3 * u, b, b, i % 2 ? '#5a3a30a0' : '#ffb04ab0'); }
    c.restore();
  }
  if (kieu === 'vang') {
    const u = n.t / 1.1; if (u >= 1) return; const d = 1 - (1 - u) ** 2; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u;
    for (const [k, w, m] of [[1.1, 12, '#ff9a20'], [1.1, 4, '#fff4b0'], [.72, 6, '#ff5ac8']]) { c.strokeStyle = m; c.lineWidth = w * s * (1 - u * .6); c.beginPath(); c.arc(n.x, n.y, R * k * (.2 + d), 0, 7); c.stroke(); }
    if (!em) for (let i = 0; i < 26; i++) { const a = i * 2.4 + n.g, l = R * (.3 + 1.2 * q(i, 7)) * d, r = (4 + 5 * q(i, 5)) * s * (1 - u * .5); luDom(c, n.x + Math.cos(a) * l, n.y + Math.sin(a) * l + 24 * s * u, r, i % 3 ? '#ffc040' : '#ff7ae0'); }
    c.restore();
  }
}
// Vet nut rieng cua tung vung, ve tai goc (0, 0). R: ban kinh, g: goc xoay. Quang mau nhat phia sau, roi tia va chi tiet
function luVetNut(c, [mau, quang, n, kieu], R, g, s) {
  const q = (i, k) => (i * k % 17) / 17, goc = i => g + i * 6.2832 / n + (q(i, 5) - .5) * .22, dai = i => R * (.62 + .38 * q(i, 7)), net = (w, m = mau) => { c.strokeStyle = m; c.lineWidth = w * s; c.stroke(); };
  // giua tam la vong hao quang co hinh trum va so thang: trong do chi de net manh, quang mau don ra vanh ngoai
  const loang = (m, a0, a1, a2) => { const v = c.createRadialGradient(0, 0, 0, 0, 0, R); v.addColorStop(0, m + a0); v.addColorStop(.46, m + a0); v.addColorStop(.66, m + a1); v.addColorStop(1, m + a2); return v; };
  c.fillStyle = loang(quang, '00', kieu === 'bang' ? '90' : '60', '00'); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
  c.lineCap = c.lineJoin = 'round';
  const tia = new Path2D(), nho = new Path2D(), o = (p, a, l, dau) => p[dau ? 'moveTo' : 'lineTo'](Math.cos(a) * l, Math.sin(a) * l);
  for (let i = 0; i < n; i++) {
    const a = goc(i), l = dai(i), z = i % 2 ? 1 : -1; o(tia, a, 0, true);
    if (kieu === 'set') for (let j = 1; j < 7; j++) o(tia, a + (j % 2 ? z : -z) * .13 * (1 - j / 9), l * j / 6); // gay khuc nhu tia dien
    else { o(tia, a + z * .03, l * .5); o(tia, a - z * .07, l); }
    if (kieu === 'bang') for (const v of [.45, .62, .8]) for (const y of [-1, 1]) { const x0 = Math.cos(a) * l * v, y0 = Math.sin(a) * l * v, d = l * .26 * (1.1 - v); nho.moveTo(x0, y0); nho.lineTo(x0 + Math.cos(a + y * .85) * d, y0 + Math.sin(a + y * .85) * d); } // hoa suong
    else { o(nho, a + z * .03, l * .5, true); o(nho, a + z * .24, l * .78); }
  }
  c.save(); c.translate(1.5 * s, 2 * s); c.strokeStyle = loang('#000000', '00', '70', '70'); c.lineWidth = 3.4 * s; c.stroke(tia); c.restore(); // bong mo cho vet noi tren nen sang
  c.strokeStyle = loang(quang, '00', 'ff', 'c0'); c.lineWidth = 5 * s; c.stroke(tia); c.strokeStyle = mau; c.lineWidth = 1.3 * s; c.stroke(tia); c.stroke(nho); c.strokeStyle = loang(mau, '00', 'ff', 'ff'); c.lineWidth = 2.2 * s; c.stroke(tia);
  for (const [r, w] of [[.17, 1], [.34, 1], [.6, 1.5]]) { // vong ran noi cac tia; bang ran dut quang
    c.beginPath(); for (let i = 0; i <= n; i++) { const k = i % n, l = R * r * (.86 + .28 * q(k, 11)); if (i && kieu === 'bang' && k % 3 === 0) c.moveTo(Math.cos(goc(k)) * l, Math.sin(goc(k)) * l); else c.lineTo(Math.cos(goc(k)) * l, Math.sin(goc(k)) * l); } net(w);
  }
  if (kieu === 'giot') for (let i = 0; i < 16; i++) { const a = goc(i) + .3, l = R * (.25 + .7 * q(i, 3)), r = (3 + 5 * q(i, 9)) * s, x = Math.cos(a) * l, y = Math.sin(a) * l; c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, 7); c.fillStyle = '#bfeaff80'; c.fill(); net(1.1); c.fillStyle = '#fff'; c.fillRect(x - r * .4, y - r * .6, r * .4, r * .4); } // giot nuoc bam kinh
  else if (kieu === 'ngoc') for (let i = 0; i < n; i++) { const a = goc(i) + .2, l = R * (.4 + .45 * q(i, 3)), r = (6 + 7 * q(i, 9)) * s; c.save(); c.translate(Math.cos(a) * l, Math.sin(a) * l); c.rotate(a); luDg(c, [r, 0, 0, r * .55, -r * .8, 0, 0, -r * .55], i % 2 ? '#ffd860' : '#3ae0a8', '#fff6d0', 1.2 * s); c.restore(); } // manh vang va ngoc
  else if (kieu === 'set') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) luDom(c, Math.cos(goc(i)) * dai(i), Math.sin(goc(i)) * dai(i), 13 * s, i % 2 ? '#ff5ae0' : '#8a6aff'); c.restore(); } // dau tia phat sang
}
// Con lon bi hat van thang vao man hinh, kinh nut (mau va kieu vet theo vung) roi truot xuong
function luKinh(c) {
  const v = lu.kinh, im = luCa(luV(v.sp)), m = LU_ANH[luV(v.sp)], { W, H, s } = lu, bay = Math.min(1, v.t / .38), sau = Math.max(0, v.t - .38), x = v.x + (v.dx - v.x) * bay, y = v.y + (v.dy - v.y) * bay - 90 * s * Math.sin(bay * Math.PI) + 170 * s * sau ** 2;
  c.save(); c.globalAlpha = .95 * Math.min(1, (1.35 - v.t) * 3.5);
  if (im && !sau) { c.save(); const k = v.sp.len * s / 100 * (1 + Math.max(0, H * .36 / (v.sp.len * s) - 1) * bay) * (sau > 0 && sau < .1 ? 1.06 : 1); c.translate(x, y); c.rotate(bay * 6.283 + v.g * .05); if (v.lat) c.scale(-1, 1); /*{DEV*/luXich(c, luV(v.sp), k, v.t); /*LIVE:}*/luKhung(c, im, m, v.t, k); /*{DEV*/luQuatQuay(c, luV(v.sp), k, v.t); /*LIVE:}*/c.restore(); }
  const vet = LU_VUNG[luVg].kinh; // Song Nuoc khong khai: vet kinh trang
  if (sau > 0 && vet) { c.save(); c.translate(v.dx, v.dy); luVetNut(c, vet, Math.max(v.R * 1.9, Math.min(H, W) * .34), v.g, s); c.restore(); } // to hon vong hao quang de vet nut khong bi che
  else if (sau > 0) {
    c.save(); c.translate(v.dx, v.dy); c.strokeStyle = '#ffffffd0'; c.lineCap = 'round';
    for (let i = 0; i < 13; i++) { const a = v.g + i * .4833, l = H * (.16 + .13 * (i * 7 % 5) / 5), b = a + .16 * (i % 2 ? 1 : -1); c.lineWidth = (i % 3 ? 1.3 : 2.4) * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l * .5, Math.sin(a) * l * .5); c.lineTo(Math.cos(b) * l, Math.sin(b) * l); c.stroke(); }
    c.lineWidth = 1.1 * s; for (const r of [.055, .1, .15]) { c.beginPath(); for (let i = 0; i <= 13; i++) { const a = v.g + i * .4833, l = H * r * (.86 + .28 * (i * 5 % 4) / 4); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.stroke(); }
    c.restore();
  }
  c.restore();
}
// Cum khoi/bun mem, ve san
function luKhoi(c, x, y, r, col) {
  c.drawImage(luAnhVe('khoi' + col, 128, 128, 64, 64, q => { for (let i = 0; i < 9; i++) { const a = i * 2.4, l = i ? 26 : 0, R = 34 - i % 3 * 5, g = q.createRadialGradient(Math.cos(a) * l, Math.sin(a) * l, 0, Math.cos(a) * l, Math.sin(a) * l, R); g.addColorStop(0, col + '70'); g.addColorStop(.6, col + '34'); g.addColorStop(1, col + '00'); q.fillStyle = g; q.fillRect(-64, -64, 128, 128); } }), x - r, y - r, r * 2, r * 2);
}
// No ba co: khoi, chop trang, vong song, tia va manh sang. phu: vu no nho luc vong hao quang tan
function luNo(c, n) {
  const kieu = LU_VUNG[luVg].no, s = lu.s, em = still(), tiet = luTiet(), R = n.r, cap = n.cap;
  if (n.bom) luNoVung(c, n, 'lua'); else if (kieu && !n.phu) luNoVung(c, n, kieu);
  const song = [.95, 1.25, 1.7][cap - 1], u = n.t / song; if (u >= 1) return;
  const e = 1 - (1 - u) ** 3, mo = 1 - u, mau = cap > 1 ? ['#ffb020', '#fff2b8', '#ff6a1a'] : ['#5fe0ff', '#e8fcff', '#2aa0ff'], q = (i, k) => (i * k % 17) / 17;
  c.save();
  if (!em && !n.phu) { // khoi no ra roi noi len
    const m = [4, 7, 11][cap - 1] >> (tiet > 1 ? 1 : 0); c.globalAlpha = Math.min(1, u * 8) * mo * .85;
    for (let i = 0; i < m; i++) { const a = n.g + i * 2.4, l = R * (.25 + .75 * q(i, 7)) * e; luKhoi(c, n.x + Math.cos(a) * l, n.y + Math.sin(a) * l * .8 - R * .35 * u, R * (.35 + .3 * q(i, 5) + .4 * e), i % 2 ? '#8a94b8' : cap > 1 ? '#c08a60' : '#7ab0d0'); }
  }
  c.globalCompositeOperation = 'lighter';
  const n1 = n.t / .42; if (n1 < 1) { // qua cau sang, loi trang
    c.globalAlpha = (1 - n1) ** .7; luDom(c, n.x, n.y, R * (1 + n1 * .9), mau[0]); if (!em) { luDom(c, n.x, n.y, R * (.95 - n1 * .4), '#ffffff'); luDom(c, n.x, n.y, R * (.6 - n1 * .3), '#ffffff'); }
  }
  for (let i = 0; i < (em ? 1 : cap); i++) { // vong song lan dan, vien trong sang vien ngoai mau
    const v = Math.min(1, n.t / song * 1.5 - i * .16); if (v <= 0 || v >= 1) continue; const l = R * (.25 + (1 - (1 - v) ** 2.4) * (1.35 + i * .28));
    c.globalAlpha = (1 - v) * .55; c.strokeStyle = mau[i % 2 ? 2 : 0]; c.lineWidth = (4 + cap * 5) * s * (1 - v) + 1; c.beginPath(); c.arc(n.x, n.y, l, 0, 7); c.stroke();
    c.globalAlpha = 1 - v; c.strokeStyle = mau[1]; c.lineWidth = (1.5 + cap) * s * (1 - v) + .5; c.beginPath(); c.arc(n.x, n.y, l, 0, 7); c.stroke();
  }
  if (!em) {
    const m = [10, 18, 30][cap - 1] >> (tiet > 1 ? 1 : 0); c.globalAlpha = Math.min(1, mo * 1.6);
    for (let i = 0; i < m; i++) { // manh sang nhon, bay cham dan roi roi xuong
      const a = n.g + i * 6.283 / m + q(i, 3) * .3, d = R * (.2 + e * (.8 + 1.1 * q(i, 7))), l = R * (.16 + .2 * q(i, 5)) * mo + 2, x = Math.cos(a), y = Math.sin(a), w = (2 + 2.6 * q(i, 11)) * s * mo + .5, px = n.x + x * d, py = n.y + y * d + 70 * s * u * u;
      c.fillStyle = mau[i % 3]; c.beginPath(); c.moveTo(px - y * w, py + x * w); c.lineTo(px + x * l, py + y * l); c.lineTo(px + y * w, py - x * w); c.lineTo(px - x * l * 1.6, py - y * l * 1.6); c.fill();
      if (cap > 1 && tiet < 2 && i % 2) luDom(c, px, py, (7 + 6 * q(i, 9)) * s * mo, mau[0]);
    }
  }
  c.restore();
}
// Vong hao quang giu ca lon: dia toi khac mat troi 14 canh, vanh men nhieu mau, tua lua cuon. Ve san ba lop cho tung hang, R = 100
const LU_VMAU = { 1: ['#28d8ff', '#2affb0', '#ffe27a', '#3a7aff'], 2: ['#ffc62e', '#ff5a2a', '#ff4ab0', '#ffe9a0'], 3: ['#ff3a3a', '#ffc62e', '#2affc0', '#b04aff', '#ff7ae0', '#3ab0ff'] };
const luVongLop = (h, lop) => luAnhVe('vong' + h + lop, 340, 340, 170, 170, c => {
  const M = LU_VMAU[h], ot = (r, m, d) => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.strokeStyle = m; c.lineWidth = d; c.stroke(); };
  if (lop === 0) for (let i = 0; i < 24; i++) { // tua lua cuon theo mot chieu
    const g = c.createRadialGradient(0, 0, 104, 0, 0, 166), m = M[i % M.length]; g.addColorStop(0, m + 'f0'); g.addColorStop(.5, m + '80'); g.addColorStop(1, m + '00');
    c.save(); c.rotate(i * Math.PI / 12); c.fillStyle = g; c.beginPath(); c.moveTo(104, -17); c.quadraticCurveTo(142, -12, i % 2 ? 166 : 146, 34); c.quadraticCurveTo(128, 14, 104, 15); c.fill(); c.restore();
  } else if (lop === 1) {
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 104); g.addColorStop(0, '#5a3aa8e8'); g.addColorStop(.6, '#1c0c4ee8'); g.addColorStop(1, '#080320f0'); luO(c, 0, 0, 104, 104, g);
    c.fillStyle = '#ffd87038'; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, r = i % 2 ? 24 : 66; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = '#ffe49070'; c.lineWidth = 1.5; c.stroke();
    ot(72, '#ffe49060', 1.5); ot(78, '#ffe49040', 1);
  } else {
    const n = 24; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; c.beginPath(); c.arc(0, 0, 97, a + .025, a + 6.2832 / n - .025); c.strokeStyle = M[i % M.length]; c.lineWidth = 15; c.stroke(); c.beginPath(); c.arc(0, 0, 101, a + .05, a + 6.2832 / n - .05); c.strokeStyle = '#ffffff70'; c.lineWidth = 3; c.stroke(); }
    for (const r of [87, 107]) { ot(r, '#4a2400', 6); ot(r, luKl(c, -r, r, 'vang'), 4); }
    for (let i = 0; i < 8; i++) { const a = i * .7854 + .13; luNgoc(c, Math.cos(a) * 107, Math.sin(a) * 107, 6, M[i % M.length], '#ffffff'); }
  }
});
function luVongVe(c, v) {
  if (v.t < 0) return;
  const { s } = lu, em = still(), t = em ? 0 : v.t, R = v.R, vao = em ? 1 : Math.min(1, v.t / .28), ra = Math.min(1, (v.dai - v.t) / .25), M = LU_VMAU[v.h];
  const co = (em ? 1 : 1 + 2.7 * (vao - 1) ** 3 + 1.7 * (vao - 1) ** 2) * (em ? 1 : .55 + .45 * ra), lop = (i, a, k = 1) => { const z = 170 / 100 * R * k; c.save(); c.rotate(a); c.drawImage(luVongLop(v.h, i), -z, -z, z * 2, z * 2); c.restore(); };
  c.save(); c.globalAlpha = Math.max(0, ra); c.translate(v.x0 + (v.x - v.x0) * vao, v.y0 + (v.y - v.y0) * vao); c.scale(co, co);
  /*{DEV*/if (!v.nho) window.HieuUng?.veKhung(c, 0, 0, R * 4.6); // con lon: canh vang va dong vang cua khung thang lon om lay vong
  /*LIVE:}*/c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, 0, 0, R * 2, M[1]);
  if (luTiet() < 2) { c.save(); c.globalAlpha *= .6; c.rotate(-t * .6); const z = R * 2.3; c.drawImage(luTia(M[0]), -z, -z, z * 2, z * 2); c.restore(); }
  lop(0, t * 1.9, 1 + .05 * Math.sin(t * 7)); c.restore();
  lop(1, 0); lop(2, -t * 1.2);
  if (!em) { // hat sang chay quanh vong, keo duoi
    c.save(); c.globalCompositeOperation = 'lighter'; const a0 = c.globalAlpha, n = v.h + 1, duoi = luTiet() > 1 ? 1 : 7;
    for (let i = 0; i < n; i++) for (let j = 0; j < duoi; j++) { const a = t * 4.2 + i * 6.283 / n - j * .11; c.globalAlpha = a0 * (1 - j / duoi); luDom(c, Math.cos(a) * R * 1.17, Math.sin(a) * R * 1.17, (15 - j * 1.4) * s, M[i % M.length]); }
    c.restore();
  }
  const im = luCa(luV(v.sp)), m = LU_ANH[luV(v.sp)];
  if (im) { // ca quay tron trong vong, thoat dau to roi thu ve vua vong
    const k = Math.min(R * 2.1 / m[4], R * 1.7 / m[5]) * (1 + .5 * (1 - vao)); c.save(); c.rotate(t * 2.6 * (v.lat ? -1 : 1)); if (v.lat) c.scale(-1, 1); c.translate(-(m[2] + m[4] / 2) * k, -(m[3] + m[5] / 2) * k); /*{DEV*/luXich(c, luV(v.sp), k, t * 1.6); /*LIVE:}*/luKhung(c, im, m, t * 1.6 * (luDang(luV(v.sp)).nhip || 1), k);/*{DEV*/ luQuatQuay(c, luV(v.sp), k, t);/*LIVE:}*/
    if (!em && v.t < .16) { c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 1 - v.t / .16; luKhung(c, im, m, 0, k); } c.restore();
  }
  if (!em && luTiet() < 2) for (let i = 0; i < 3 + v.h; i++) { const a = i * 2.4 + v.x, p = (t * 1.3 + i * .37) % 1; luSao(c, Math.cos(a) * R * (.5 + i % 3 * .3), Math.sin(a) * R * (.5 + i % 3 * .3), 15 * s * Math.sin(p * Math.PI)); }
  const dem = em ? 1 : Math.min(1, v.t / Math.min(1.3, v.dai * .55)), xong = em ? 0 : Math.max(0, 1 - Math.abs(dem < 1 ? 1 : v.t - Math.min(1.3, v.dai * .55)) * 6), chu = `+${fmt(Math.round(v.win * (1 - (1 - dem) ** 3)))}`;
  luSo(c, chu, 0, R * .62, Math.min(R * .56, R * 3.6 / chu.length) * (1 + .22 * xong));
  luText(c, `${v.sp.name}  x${v.sp.m}`, 0, R * 1.12, Math.max(11, R * .2), '#fff6d8');
  c.restore();
}
/*{DEV*/// Xu cua con lon: bung toa .3s roi bay nhanh dan ve sung. Moi xu mang mot phan tien thang (cong du dung so da tra), cham be thi loe vong vang va so dem tang
function luXuDem(n, win) {
  const moi = lu.coins.slice(-n), phan = Math.floor(win / n);
  moi.forEach((q, i) => { q.rai = .3; q.v = i < n - 1 ? phan : win - phan * (n - 1); });
  if (!lu.dem) lu.dem = { so: 0, tong: 0, t: 0 };
  lu.dem.tong += win; lu.dem.t = 0;
}
function luXuToi(q) {
  if (lu.dem) { lu.dem.so = Math.min(lu.dem.tong, lu.dem.so + q.v); lu.dem.t = 0; }
  (lu.toi ||= []).push({ t: 0 }); if (lu.toi.length > (luTiet() ? 3 : 8)) lu.toi.shift();
}
function luDemBuoc(dt) {
  if (lu.toi) lu.toi = lu.toi.filter(v => (v.t += dt) < .3);
  if (!lu.dem || lu.coins.some(q => q.v !== undefined)) return;
  lu.dem.so = lu.dem.tong; // het xu (ke ca xu bi bo vi qua dong): so dung bang tong
  if ((lu.dem.t += dt) > 1.4) lu.dem = null;
}
function luDemVe(c) {
  if (!lu.dem && !lu.toi?.length) return;
  const g = luGun(), s = lu.s;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const v of lu.toi || []) { const u = v.t / .3; c.globalAlpha = 1 - u; c.strokeStyle = '#ffd040'; c.lineWidth = 5 * s * (1 - u) + 1; c.beginPath(); c.arc(g.x, g.y, (30 + 56 * u) * s, 0, 7); c.stroke(); luDom(c, g.x, g.y, 34 * s * (1 - u * .5), '#ffb020'); }
  c.restore();
  if (lu.dem?.so) luSo(c, `+${fmt(lu.dem.so)}`, Math.max(70, g.x - 135 * s), g.y - 34 * s, Math.max(18, 30 * s) * (lu.toi?.length ? 1.1 : 1));
}
/*LIVE:}*/function luXu(c, q) {
  /*{DEV*/if (!q.bac && window.HieuUng?.veXu(c, q.x, q.y, q.s * 1.15, q.t * 1.5 + (q.g || 0) * .1)) return;
  /*LIVE:}*/const im = luXuAnh(), r = q.s;
  if (!im) { const k = Math.max(.2, Math.abs(Math.cos(q.t * 12))); luO(c, q.x, q.y, r * k, r, q.bac ? '#c8d4e4' : '#ffc62e', 2); return; }
  const o = im.naturalWidth / 16, i = Math.floor(((q.t * 1.5 + q.g * .1) % 1 + 1) % 1 * 16); c.drawImage(im, i * o, q.bac ? o : 0, o, o, q.x - r * 1.15, q.y - r * 1.15, r * 2.3, r * 2.3);
}
// ===== Sung, dan, hieu ung: ve san ra anh dem, moi tro mot bo =====
const LU_MUC = [['#5f8ab0', '#dceaf6'], ['#e0762a', '#ffd8a8'], ['#12d86a', '#d8ffb0'], ['#18c8ff', '#dcfaff'], ['#7a5aff', '#e0d4ff'], ['#ffb000', '#fff0a0'], ['#ff4a14', '#ffd0a0'], ['#ff1e8a', '#ffd27a']]; // mau theo bac dan
const LU_TEN_SUNG = ['Thép Xanh', 'Lục Bảo', 'Hoàng Kim', 'Hỏa Long']; // bon bac sung theo muc dan
const luTenSung = q => (LU_VUNG[luVg].bac || LU_TEN_SUNG)[q];
const LU_KIM = {
  tim: ['#1a0636', '#5a1a9a', '#e0b8ff', '#8a2ad0', '#240844'],
  thep: ['#0d1015', '#4a535f', '#e4ebf2', '#77838f', '#171b21'], dong: ['#2e1604', '#8a5a1c', '#ffe6a8', '#b07c2c', '#3a1e06'], vang: ['#4a2a00', '#c48a10', '#fff6c0', '#e8b020', '#5a3400'],
  go: ['#1e0c04', '#5a2c12', '#b0703a', '#7a4320', '#241006'], bang: ['#123248', '#5aa8cc', '#ffffff', '#9ad8ee', '#1c4866'], den: ['#020208', '#1a1830', '#6a6498', '#24203e', '#04030c'], suong: ['#2a3440', '#9aaab8', '#ffffff', '#c4d2de', '#3a4654'],
};
function luKl(c, x0, x1, kim) { const g = c.createLinearGradient(x0, 0, x1, 0); LU_KIM[kim].forEach((m, i) => g.addColorStop([0, .2, .42, .7, 1][i], m)); return g; }
// Da giac: danh sach toa do x, y; doi xung thi chi can dua nua phai
function luDg(c, p, fill, ink = '#05070acc', line = 3) {
  c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = ink; c.lineWidth = line; c.lineJoin = 'round'; c.stroke(); }
}
const luNong = (c, x, y0, y1, w, kim, w1 = w) => luDg(c, [x - w, y0, x + w, y0, x + w1, y1, x - w1, y1], luKl(c, x - Math.max(w, w1), x + Math.max(w, w1), kim));
function luNgoc(c, x, y, r, m, sang) {
  c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, x, y, r * 2.6, m); c.restore();
  const g = c.createRadialGradient(x - r * .3, y - r * .35, 1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, sang); g.addColorStop(1, m);
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#000a'; c.stroke();
}
function luNet2(c, p, m, w) { const d = new Path2D(p); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = m; c.lineWidth = w; c.stroke(d); }
const luDinh = (c, ds, r = 3.5) => ds.forEach(([x, y]) => { for (const z of [-1, 1]) { luO(c, x * z, y, r, r, '#e8eef4'); luO(c, x * z + 1, y + 1, r * .55, r * .55, '#39424c'); } });
// Sung huong len tren, truc quay o (0, 0), dau nong quanh y = -165. q: muc 0..3
const LU_SUNGVE = {
  luoi(c, q, m, sang) { // phao phong luoi tren tau: nong thep loe mieng dong, tang cuon luoi, cap dan
    const nong = [[0], [-20, 20], [-25, 25], [-34, 0, 34]][q], w = [22, 15, 19, 15][q];
    for (const x of nong) {
      luNong(c, x, -20, -130, w, 'thep', w * .85); luNong(c, x, -130, -163, w * .9, 'dong', w * 1.45); luO(c, x, -163, w * 1.45, w * .5, '#05070a'); luO(c, x, -163, w * .9, w * .28, m + 'cc');
      for (const y of [-48, -92]) luNong(c, x, y, y - 11, w * 1.12, 'dong');
    }
    luDg(c, [-52, -30, 52, -30, 66, 20, 46, 68, -46, 68, -66, 20], luKl(c, -66, 66, 'thep'));
    luNet2(c, 'M-46-24 0 6 46-24M0 6V62', '#0008', 4); luDinh(c, [[52, 14], [38, 56], [42, -18]]);
    luO(c, 0, 30, 32, 32, luKl(c, -32, 32, 'dong'), 0); c.save(); c.beginPath(); c.arc(0, 30, 25, 0, 7); c.fillStyle = '#10161c'; c.fill(); c.clip();
    for (let i = -48; i <= 48; i += 9) luNet2(c, `M${i - 30} 0L${i + 30} 60M${i + 30} 0L${i - 30} 60`, '#d8c49a', 1.6); c.restore(); luNgoc(c, 0, 30, 9, m, sang);
    for (const z of [-1, 1]) if (q > 0) { luNong(c, z * 66, 44, -34, 11, 'thep'); luNong(c, z * 66, -34, -52, 13, 'dong', 4); if (q > 1) luNgoc(c, z * 66, 6, 6, m, sang); }
  },
  longcung(c, q, m, sang) { // rong vang ngam long chau, muc cao kem dinh ba hai ben
    if (q > 1) for (const z of [-1, 1]) {
      luNong(c, z * 62, 40, -112, 7, 'dong'); luDg(c, [z * 62, -172, z * 72, -132, z * 62, -138, z * 52, -132], luKl(c, z * 62 - 10, z * 62 + 10, 'vang'));
      for (const d of [-1, 1]) luNet2(c, `M${z * 62} -112q${d * 24} -2 ${d * 22} -34`, '#ffd860', 6);
    }
    luNong(c, 0, 62, -84, 34 + q * 3, 'vang', 24 + q * 2);
    for (let y = 46; y > -80; y -= 17) for (let x = -20; x <= 20; x += 20) { const xx = x + (Math.round(y / 17) % 2 ? 9 : -9); luNet2(c, `M${xx - 10} ${y}q10 14 20 0`, '#6a3c00cc', 3); luNet2(c, `M${xx - 7} ${y - 1}q7 9 14 0`, '#fff6b0aa', 1.5); }
    for (const z of [-1, 1]) {
      luDg(c, [z * 20, -66, z * (64 + q * 6), -28, z * 46, -34, z * (58 + q * 4), -2, z * 30, -18], luKl(c, z * 20 - 40, z * 20 + 40, 'dong')); // bom
      luNet2(c, `M${z * 14} -92q${z * 30} 12 ${z * (28 + q * 4)} 52t${z * 8} 40`, '#ffe9a0', 4 - q * .2); // sung
      luDg(c, [z * 26, -100, z * (52 + q * 5), -74, z * 34, -82, z * 22, -70], luKl(c, z * 36 - 20, z * 36 + 20, 'vang')); // sung dau
      luDg(c, [z * 8, -148, z * 30, -166, z * 34, -134, z * 30, -96, z * 10, -84], luKl(c, z * 20 - 18, z * 20 + 18, 'vang')); // ham
      for (const y of [-148, -136, -124]) luDg(c, [z * 11, y, z * 4, y + 4, z * 12, y + 9], '#fffdf0', '#0006', 1.5);
      luO(c, z * 24, -106, 7, 9, '#2a0600'); luO(c, z * 24, -108, 3.5, 6, '#ff3a1a'); c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, z * 24, -107, 16, '#ff5a1a'); c.restore();
    }
    luDg(c, [0, -98, 14, -80, 0, -58, -14, -80], luKl(c, -14, 14, 'dong')); luNgoc(c, 0, -143, 17 + q * 2, m, sang);
    luO(c, 0, 26, 30, 30, luKl(c, -30, 30, 'dong'), 0); luNgoc(c, 0, 26, 15, m, sang);
  },
  bangcuc(c, q, m, sang) { // khung thep phu suong, loi tinh the bang, binh khi lanh
    for (const z of [-1, 1]) for (let i = 0; i <= (q > 1); i++) { // binh khi lanh
      const x = z * (54 + i * 24); luNong(c, x, 56 - i * 8, -26 + i * 10, 11, 'bang'); luNong(c, x, -26 + i * 10, -38 + i * 10, 7, 'thep'); luNet2(c, `M${x} ${-38 + i * 10}Q${x} ${-66} ${z * 22} -58`, '#1c2a36', 6); luO(c, x, 10, 4, 12, m);
    }
    const dai = [-150, -156, -164, -172][q], w = 15 + q * 3;
    const g = luKl(c, -w, w, 'bang');
    luDg(c, [0, dai, w, dai + 34, w * .75, -40, -w * .75, -40, -w, dai + 34], g, '#e8fcff', 2.5);
    luNet2(c, `M0 ${dai}V-40M0 ${dai}L${-w * .5} ${dai + 40}V-44M${-w * .5} ${dai + 40} ${-w} ${dai + 34}`, '#ffffffc0', 1.5);
    for (const z of [-1, 1]) {
      luDg(c, [z * (w + 4), -34, z * (w + 16), -42, z * (w + 12), -118 - q * 6, z * (w + 2), -100], luKl(c, z * w - 30, z * w + 30, 'suong'));
      for (let i = 0; i < 1 + q; i++) luDg(c, [z * (w + 12), -46 - i * 20, z * (w + 34 - i * 3), -70 - i * 22, z * (w + 9), -62 - i * 20], g, '#dff8ff', 1.5);
    }
    luDg(c, [-40, -46, 40, -46, 54, 8, 42, 66, -42, 66, -54, 8], luKl(c, -54, 54, 'suong'));
    luDg(c, [-30, -34, 30, -34, 38, 8, 28, 52, -28, 52, -38, 8], luKl(c, -38, 38, 'thep')); luDinh(c, [[42, 6], [32, 56], [30, -38]]);
    for (const y of [-52, -86, -116].slice(0, 2 + (q > 1))) { luNong(c, 0, y, y - 10, w + 5, 'thep'); luNet2(c, `M${-w - 4} ${y - 5}H${w + 4}`, m, 3); }
    luNgoc(c, 0, 10, 15 + q, m, sang);
  },
  mientay(c, q, m, sang) { // sung lao go mun, day thun, mui lao ngoi sat co ngach
    const mui = (x, y, k) => {
      luNong(c, x, -20, y + 24 * k, 4.5 * k, 'thep'); luDg(c, [x, y, x + 7 * k, y + 24 * k, x, y + 19 * k, x - 7 * k, y + 24 * k], luKl(c, x - 8 * k, x + 8 * k, 'thep'));
      for (const z of [-1, 1]) luDg(c, [x + z * 2, y + 24 * k, x + z * 15 * k, y + 48 * k, x + z * 4, y + 39 * k], luKl(c, x - 16, x + 16, 'thep'), '#05070a', 1.5);
    };
    luDg(c, [-24, -96, 24, -96, 30, 8, 46, 40, 40, 74, -40, 74, -46, 40, -30, 8], luKl(c, -46, 46, 'go'));
    for (const x of [-18, -8, 7, 19]) luNet2(c, `M${x} -90Q${x + 7} -30 ${x - 3} 10T${x * 1.4} 70`, '#2a120488', 2);
    luNong(c, 0, -20, -108, 9, 'thep');
    if (q === 0) mui(0, -166, 1.25); else if (q === 1) { mui(-17, -160, 1.1); mui(17, -160, 1.1); }
    else { luDg(c, [-46, -84, 46, -84, 46, -68, -46, -68], luKl(c, -46, 46, q > 2 ? 'dong' : 'thep')); for (const x of [-34, 34]) mui(x, -146, 1.05); mui(0, -172, q > 2 ? 1.45 : 1.25); }
    for (const z of [-1, 1]) { // day thun va co sung
      luNet2(c, `M${z * 26} -92Q${z * (50 + q * 7)} -46 ${z * 8} -8`, '#140806', 9); luNet2(c, `M${z * 26} -92Q${z * (50 + q * 7)} -46 ${z * 8} -8`, '#b02414', 5);
      luO(c, z * 26, -92, 8, 8, luKl(c, z * 26 - 8, z * 26 + 8, 'dong'), 0);
    }
    for (const y of [-78, -2, 56]) luNong(c, 0, y, y - 9, y > 0 ? 40 : 27, 'dong');
    for (let r = 25; r > 8; r -= 5) { c.beginPath(); c.arc(0, 30, r, 0, 7); c.strokeStyle = '#3a2408'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = '#d8b878'; c.lineWidth = 3; c.stroke(); }
    luNgoc(c, 0, 30, 9, m, sang);
  },
  vucsau(c, q, m, sang) { // phao dien tu: hai gong ray, vong cuon day phat sang, loi plasma
    const hai = 24 + q * 4;
    for (const z of [-1, 1]) {
      luDg(c, [z * 12, 10, z * (hai + 18), 0, z * (hai + 10), -110, z * hai, -170, z * 11, -132, z * 14, -60], luKl(c, z * hai - 30, z * hai + 30, 'den'), '#8a78ffaa', 2);
      luNet2(c, `M${z * (hai - 2)} -156L${z * (hai + 2)} -108 ${z * (hai + 6)} -20`, m, 3);
      if (q > 0) luDg(c, [z * (hai + 16), 10, z * (hai + 46 + q * 4), 34, z * (hai + 36), -40 - q * 8, z * (hai + 14), -34], luKl(c, z * hai, z * (hai + 60), 'den'), '#8a78ffaa', 2);
      if (q > 1) luNgoc(c, z * (hai + 30), 6, 7, m, sang);
    }
    c.save(); c.globalCompositeOperation = 'lighter'; luNet2(c, 'M0-40V-150', m + '70', 16); luNet2(c, 'M0-40l-7-22 12-18-13-24 11-20-3-24', sang, 2); c.restore();
    for (const y of [-58, -82, -106, -130].slice(0, 2 + Math.min(2, q))) { c.beginPath(); c.ellipse(0, y, hai + 2, 9, 0, 0, Math.PI); c.strokeStyle = '#06040e'; c.lineWidth = 11; c.stroke(); c.strokeStyle = m; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke(); }
    luDg(c, [-34, -42, 34, -42, 58, 4, 48, 66, 18, 76, -18, 76, -48, 66, -58, 4], luKl(c, -58, 58, 'den'), '#8a78ffcc', 2.5);
    luNet2(c, 'M-44 10-24 30V62M44 10 24 30V62M-20-32H20', m, 2.5);
    luNgoc(c, 0, -152, 9 + q * 3, m, sang); luNgoc(c, 0, 18, 17 + q, m, sang);
  },
};
// San Thuy Quai: bon khau khac han dang. 0 no lao, 1 dai bac hai nong, 2 phao xoay sau nong, 3 dau quai phun lua; ve tron ven, khong nhuom, khong gan canh
LU_SUNGVE.sanquai = (c, q, m, sang) => {
  const hai = f => { for (const z of [-1, 1]) f(z); };
  if (q === 0) { // no lao: bang go, day cang, mui lao ngach
    hai(z => { luNet2(c, `M${z * 14} -58Q${z * 74} -76 ${z * 104} -22`, '#120a04', 17); luNet2(c, `M${z * 14} -58Q${z * 74} -76 ${z * 104} -22`, '#8a5228', 11); luNet2(c, `M${z * 20} -62Q${z * 70} -76 ${z * 98} -34`, '#d89a5a', 3); luNet2(c, `M${z * 104} -22L0 26`, '#e8dcc0', 2.5); luO(c, z * 104, -22, 7, 7, luKl(c, z * 104 - 7, z * 104 + 7, 'thep')); });
    luDg(c, [-17, -78, 17, -78, 24, 30, 34, 72, -34, 72, -24, 30], luKl(c, -34, 34, 'go')); for (const y of [-70, -30, 34]) luNong(c, 0, y, y - 10, y > 0 ? 28 : 21, 'thep');
    luNong(c, 0, 26, -142, 5, 'thep'); luDg(c, [0, -182, 13, -142, 26, -118, 8, -130, -8, -130, -26, -118, -13, -142], luKl(c, -26, 26, 'thep')); luNgoc(c, 0, 48, 9, m, sang); return;
  }
  if (q === 1) { // dai bac tau chien hai nong
    hai(z => { luNong(c, z * 27, 10, -118, 21, 'dong', 17); luNong(c, z * 27, -118, -146, 19, 'dong', 26); luO(c, z * 27, -146, 26, 9, '#0a0604'); luO(c, z * 27, -146, 16, 5, m + 'd0'); for (const y of [-30, -72, -106]) luNong(c, z * 27, y, y - 11, 23, 'thep'); luNong(c, z * 74, 58, -18, 13, 'thep'); luNong(c, z * 74, -18, -30, 16, 'dong'); });
    luDg(c, [-62, -14, 62, -14, 78, 26, 54, 74, -54, 74, -78, 26], luKl(c, -78, 78, 'thep')); luDg(c, [-40, 0, 40, 0, 46, 28, 32, 60, -32, 60, -46, 28], luKl(c, -46, 46, 'dong')); luDinh(c, [[60, 6], [62, 30], [46, 64]]); luNgoc(c, 0, 30, 14, m, sang); return;
  }
  if (q === 2) { // phao xoay: sau nong chum quanh truc, hom dan, bang dan
    hai(z => { luDg(c, [z * 48, -26, z * 112, -38, z * 122, 34, z * 58, 58], luKl(c, z * 85 - 40, z * 85 + 40, 'den'), '#ffb83a', 2.5); luDg(c, [z * 62, -14, z * 102, -22, z * 108, 6, z * 66, 16], luKl(c, z * 85 - 30, z * 85 + 30, 'vang')); for (let i = 0; i < 5; i++) luDg(c, [z * (38 + i * 7), -38 + i * 5, z * (44 + i * 7), -52 + i * 5, z * (50 + i * 7), -36 + i * 5, z * (44 + i * 7), -22 + i * 5], luKl(c, z * 60 - 30, z * 60 + 30, 'vang'), '#2a1400', 1.5); });
    for (const x of [-30, 30, -18, 18, 0]) { luNong(c, x, -10, -158, 10, Math.abs(x) === 18 ? 'den' : 'thep'); luO(c, x, -158, 10, 5, '#05060a'); luO(c, x, -158, 6, 3, m); }
    for (const [y, w] of [[-44, 44], [-94, 43], [-140, 42]]) { luNong(c, 0, y, y - 13, w, 'vang'); luNet2(c, `M${-w + 4} ${y - 6}H${w - 4}`, '#3a1e00', 2); }
    luDg(c, [-54, -26, 54, -26, 66, 18, 44, 74, -44, 74, -66, 18], luKl(c, -66, 66, 'den'), '#ffb83a', 3); luDinh(c, [[52, 0], [40, 60]]); luNgoc(c, 0, 24, 20, m, sang); return;
  }
  // dau quai: sung, vay lung hai ben, ham mo, hong ruc lua
  hai(z => {
    luDg(c, [z * 40, 10, z * 128, -96, z * 116, -34, z * 160, -30, z * 120, 6, z * 146, 40, z * 96, 38, z * 104, 78, z * 44, 62], luKl(c, z * 95 - 65, z * 95 + 65, 'tim'), '#160008', 3); for (const [x, y] of [[128, -96], [160, -30], [146, 40]]) luNet2(c, `M${z * 48} 22L${z * x * .94} ${y * .92}`, m, 3.5);
    luNet2(c, `M${z * 40} -30Q${z * 92} -60 ${z * 80} -150`, '#1a0a04', 24); luNet2(c, `M${z * 40} -30Q${z * 92} -60 ${z * 80} -150`, '#e8c890', 16); luNet2(c, `M${z * 44} -36Q${z * 88} -64 ${z * 79} -140`, '#fff6da', 4); // sung
  });
  luDg(c, [0, -46, 30, -70, 50, -30, 66, 20, 44, 76, -44, 76, -66, 20, -50, -30, -30, -70], luKl(c, -66, 66, 'den'), '#ff5a2a', 3);
  hai(z => { luDg(c, [z * 8, -52, z * 46, -58, z * 56, -108, z * 36, -178, z * 26, -120, z * 16, -92], luKl(c, z * 32 - 28, z * 32 + 28, 'tim'), '#160008', 3); luDg(c, [z * 40, -62, z * 54, -106, z * 38, -168, z * 46, -108], '#ff5a2a', '', 0); for (const y of [-100, -122, -144]) luDg(c, [z * 26, y - 8, z * 6, y - 14, z * 24, y + 8], '#fff4d8', '#0008', 1.5); luO(c, z * 38, -74, 10, 7, '#1a0004'); luO(c, z * 38, -75, 7, 5, '#ffe23a'); luO(c, z * 37, -75, 2, 5, '#200000'); });
  c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, 0, -112, 46, '#ff6a1a'); luDom(c, 0, -96, 28, '#ffe070'); luNet2(c, 'M0-60Q8-90 0-120T4-168', '#ffb040a0', 8); c.restore();
  for (let i = 0; i < 4; i++) luDg(c, [0, -46 + i * 26, 15 - i, -30 + i * 26, 0, -18 + i * 26, -15 + i, -30 + i * 26], luKl(c, -15, 15, 'vang'), '#2a0a00', 2); luNgoc(c, 0, 64, 9, m, sang);
};
// De sung: cung chat lieu voi sung, co bien so phia duoi
const LU_DEMAU = { luoi: ['thep', 'dong', '#5ac8ff'], longcung: ['dong', 'vang', '#ffd23e'], bangcuc: ['suong', 'bang', '#bff0ff'], mientay: ['go', 'dong', '#ffb02a'], vucsau: ['den', 'den', '#b48aff'], sanquai: ['thep', 'dong', '#ff7a3a'] };
const LU_DANH = {};
function luAnhVe(key, w, h, ox, oy, ve, K = 1) { // K > 1: ve san net gap K, noi goi phai drawImage kem co (w, h) thiet ke
  if (K > 1) key += '@' + K;
  if (LU_DANH[key]) return LU_DANH[key];
  const e = document.createElement('canvas'); e.width = w * K; e.height = h * K; const c = e.getContext('2d'); c.scale?.(K, K); c.translate(ox, oy); ve(c);
  return LU_DANH[key] = e;
}
const luK = () => (lu?.d ?? 1) >= 1.5 ? 2 : 1;
// Nhuom than sung theo bac: giu sang toi cua hinh goc, chi doi mau
function luNhuom(anh, mau, kieu, a) {
  const e = document.createElement('canvas'); e.width = anh.width; e.height = anh.height; const c = e.getContext('2d');
  c.drawImage(anh, 0, 0); c.globalCompositeOperation = kieu; c.globalAlpha = a; c.fillStyle = mau; c.fillRect(0, 0, e.width, e.height);
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(anh, 0, 0); return e;
}
// Canh giap sau lung sung: bac 0 khong co gi, bac 1 hai vay nho, bac 2 canh vang ba luoi, bac 3 canh tim vang nam luoi co loi nang luong
function luCanh(c, q, m, sang) {
  if (!q) return;
  for (const z of [-1, 1]) {
    const la = (x0, y0, x1, y1, x2, y2, kim, vien) => luDg(c, [z * x0, y0, z * x1, y1, z * x2, y2], luKl(c, z * x1 - 40, z * x1 + 40, kim), vien, 3);
    if (q === 1) { la(34, 4, 104, -34, 62, 34, 'thep', '#04200e'); la(40, 30, 96, 30, 48, 58, 'thep', '#04200e'); luNet2(c, `M${z * 44} 8L${z * 94} -27`, m, 4); continue; }
    const la5 = q === 2 ? [[134, -88, 30], [152, -30, 46], [130, 34, 60]] : [[126, -164, 2], [170, -100, 22], [192, -26, 42], [172, 46, 62], [124, 98, 72]];
    la5.forEach(([x, y, goc], i) => {
      la(28, goc - 44, x, y, 46, goc + 6, q === 2 ? 'vang' : i % 2 ? 'vang' : 'tim', q === 2 ? '#3a1e00' : '#12002a');
      luNet2(c, `M${z * 46} ${goc - 24}L${z * x * .93} ${y * .95 + (goc - 24) * .05}`, i % 2 ? sang : m, q === 2 ? 3 : 4);
    });
    if (q === 3) luGiap(c, z, m, sang);
    else luNgoc(c, z * 98, -14, 9, m, sang);
  }
}
// Giap vai cua dai phao (bac cao nhat): mang tim vien vang, o dan tron loi lam, mot nua ben z
function luGiap(c, z, m, sang) {
  const da = (p, kim, vien, day = 5) => luDg(c, p.map((v, i) => i % 2 ? v : z * v), luKl(c, z * 40, z * 180, kim), vien, day);
  da([34, -92, 92, -122, 160, -92, 184, -10, 166, 72, 104, 104, 46, 70], 'tim', '#ffd840', 7);
  da([52, -70, 94, -94, 142, -72, 158, -14, 142, 48, 100, 70, 58, 46], 'den', '#e8b020', 4);
  da([96, -122, 122, -178, 132, -108], 'vang', '#3a1e00', 3); da([142, -100, 188, -130, 168, -74], 'vang', '#3a1e00', 3);
  luO(c, z * 118, -10, 42, 42, luKl(c, z * 118 - 42, z * 118 + 42, 'vang'), 3); luO(c, z * 118, -10, 31, 31, '#16042c', 2);
  luNgoc(c, z * 118, -10, 21, '#18b8ff', '#d8fbff');
  for (const [x, y] of [[82, 62], [146, 44]]) luNgoc(c, z * x, y, 10, '#18b8ff', '#d8fbff');
  luNet2(c, `M${z * 60} -82L${z * 96} -104 ${z * 150} -80M${z * 66} 62L${z * 104} 86 ${z * 152} 62`, m, 5);
}
// Phu kien nam tren than sung: vong mieng nong, nong phu, mao va loi ngoc
function luMui(c, q, m, sang) {
  if (q === 2) { for (const y of [-118, -142]) { c.beginPath(); c.ellipse(0, y, 40, 10, 0, 0, Math.PI); c.strokeStyle = '#3a1e00'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#ffd840'; c.lineWidth = 7; c.stroke(); } luNgoc(c, 0, -60, 13, m, sang); }
  if (q < 3) return;
  for (const z of [-1, 1]) { // hai dai bac hai ben
    luNong(c, z * 54, 30, -128, 15, 'tim', 12); luNong(c, z * 54, -128, -158, 13, 'vang', 22); luO(c, z * 54, -158, 22, 8, '#12000a'); luO(c, z * 54, -158, 13, 5, m);
    for (const y of [-20, -66, -108]) luNong(c, z * 54, y, y - 10, 18, 'vang');
  }
  luDg(c, [0, -196, 16, -150, 38, -172, 30, -128, -30, -128, -38, -172, -16, -150], luKl(c, -38, 38, 'vang'), '#3a1e00', 3); // mao
  c.save(); c.globalCompositeOperation = 'lighter'; luNet2(c, 'M0 -30V-140', m + '80', 18); luNet2(c, 'M0 -30V-140', sang, 5); c.restore();
  // giap nguc va loi lon giua than
  luDg(c, [0, -104, 48, -70, 56, -8, 30, 34, -30, 34, -56, -8, -48, -70], luKl(c, -56, 56, 'tim'), '#ffd840', 6);
  luO(c, 0, -38, 35, 35, luKl(c, -35, 35, 'vang'), 3);
  luNgoc(c, 0, -38, 27, m, '#ffd8ff'); luNgoc(c, 0, -150, 14, '#ff7a10', sang);
}
// ===== Bo phu kien theo muc dan (0..7): ghep len sung va dan cua tro, moi muc mot dang rieng. Chi la hinh: moi lan ban van la mot vien =====
const LU_KIT = ['', 'Song Nòng', 'Tam Nòng', 'Băng Tinh', 'Lôi Điện', 'Hoàng Kim', 'Hỏa Tiễn', 'Long Thần'];
// d: co sung, de: co de, dan: co vien dan, net: ban kinh vu trung, giat: do giat
const LU_CO = [
  { d: 116, de: 100, dan: .46, net: 32, giat: 5 }, { d: 128, de: 108, dan: .5, net: 39, giat: 6 }, { d: 142, de: 122, dan: .54, net: 47, giat: 8 }, { d: 154, de: 130, dan: .58, net: 55, giat: 9 },
  { d: 168, de: 138, dan: .62, net: 64, giat: 11 }, { d: 182, de: 144, dan: .66, net: 73, giat: 13 }, { d: 196, de: 150, dan: .7, net: 83, giat: 16 }, { d: 210, de: 156, dan: .74, net: 94, giat: 19 },
];
const luTenDu = b => [luTenSung(luCap(b)), LU_KIT[luBac(b)]].filter(Boolean).join(' ');
const luHai = f => { f(-1); f(1); };
// Nong phu dung thang: than, ba dai, mieng loe va long nong
function luOng(c, x, y0, y1, w, kim, m) {
  luNong(c, x, y0, y1, w, kim); luNong(c, x, y1, y1 - 18, w, kim, w * 1.45); luO(c, x, y1 - 18, w * 1.45, w * .55, '#05070a'); luO(c, x, y1 - 18, w * .8, w * .3, m);
  for (const y of [y0 - 14, (y0 + y1) / 2, y1 + 10]) luNong(c, x, y, y - 9, w + 4, 'thep');
  luNet2(c, `M${x - w * .45} ${y0 - 24}V${y1 + 16}`, '#ffffff90', 3);
}
// Canh: day luoi cong tu vai ra, ben z. ds: [dinh x, dinh y, goc y]
function luLongCanh(c, z, ds, mau, vien) {
  ds.forEach(([x, y, g]) => { const p = new Path2D(`M${z * 34} ${g - 22}Q${z * (x * .55)} ${y - 26} ${z * x} ${y}Q${z * (x * .6)} ${g - 4} ${z * 40} ${g + 16}Z`);
    const gr = c.createLinearGradient(z * 34, g, z * x, y); gr.addColorStop(0, mau[0]); gr.addColorStop(.55, mau[1]); gr.addColorStop(1, mau[2]); c.fillStyle = gr; c.fill(p); c.lineWidth = 3; c.strokeStyle = vien; c.stroke(p); });
}
const luToa = (c, x, y, r, mau) => { c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, x, y, r, mau); c.restore(); };
// Phan nam sau sung
const LU_KITSAU = [null, null,
  (c, m, sang) => luHai(z => { c.save(); c.translate(z * 30, -6); c.rotate(z * .5); luOng(c, 0, 40, -138, 14, 'dong', m); luNgoc(c, 0, -66, 11, m, sang); c.restore(); }),
  (c, m, sang) => { for (const [a, l, w] of [[-1.9, 150, 20], [-1.35, 188, 24], [-.8, 160, 18], [.8, 160, 18], [1.35, 188, 24], [1.9, 150, 20]]) { c.save(); c.rotate(a); luDg(c, [0, -l, w, -l * .62, w * .55, -30, -w * .55, -30, -w, -l * .62], '#8fe4ff', '#eafcff', 3); luDg(c, [0, -l, w, -l * .62, 0, -40], '#ffffffd0', '#8ad0f0', 1.5); c.restore(); } luToa(c, 0, 0, 150, '#18c8ff'); },
  (c, m, sang) => { luToa(c, 0, -20, 170, m); luHai(z => { luDg(c, [z * 40, 34, z * 130, -14, z * 160, 30, z * 118, 74, z * 46, 66], luKl(c, z * 100 - 60, z * 100 + 60, 'den'), '#c8b8ff', 3); for (let i = 0; i < 4; i++) luNet2(c, `M${z * (66 + i * 20)} ${24 - i * 9}l${z * 14} 36`, m, 6); }); },
  (c, m, sang) => { c.save(); c.translate(0, -18); for (const [r, w, k] of [[176, 12, '#ffd840'], [160, 4, '#fff6c0']]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.strokeStyle = k; c.lineWidth = w; c.stroke(); } for (let i = 0; i < 16; i++) { const a = i * .3927; luDg(c, [Math.cos(a - .09) * 176, Math.sin(a - .09) * 176, Math.cos(a) * (i % 2 ? 196 : 206), Math.sin(a) * (i % 2 ? 196 : 206), Math.cos(a + .09) * 176, Math.sin(a + .09) * 176], '#ffd840', '#7a4a00', 2); } c.restore();
    luHai(z => luLongCanh(c, z, [[190, -108, -26], [196, -52, 6], [182, 4, 38], [150, 54, 66]], ['#7a3c00', '#ffc62e', '#fff8c8'], '#5a2c00')); },
  (c, m, sang) => luHai(z => { for (let i = 0; i < 3; i++) luO(c, z * (98 + i * 30), 112 + i * 2, 13 - i, 34 - i * 6, i % 2 ? '#ffd23a' : '#ff6a10'); luToa(c, z * 128, 110, 62, '#ff4a14'); luDg(c, [z * 78, -20, z * 190, 52, z * 182, 92, z * 80, 66], '#8a0e14', '#ffb020', 4); }),
  (c, m, sang) => { luToa(c, 0, -30, 196, '#ff1e8a'); luHai(z => { // canh rong: mang da giua cac nan xuong
    luDg(c, [z * 30, -20, z * 104, -150, z * 196, -172, z * 168, -96, z * 196, -44, z * 148, -34, z * 170, 34, z * 112, 16, z * 112, 90, z * 46, 46], luKl(c, z * 110 - 90, z * 110 + 90, 'tim'), '#ffd840', 5);
    for (const [x, y] of [[196, -172], [196, -44], [170, 34], [112, 90]]) luNet2(c, `M${z * 34} -8Q${z * (x * .5)} ${y * .5 - 40} ${z * x} ${y}`, '#ffd840', 7); }); },
];
// Phan nam truoc sung
const LU_KITTRUOC = [
  (c, m, sang) => { luNong(c, 0, -96, -108, 17, 'thep'); luO(c, 0, -102, 6, 4, m); },
  (c, m, sang) => luHai(z => { luOng(c, z * 60, 56, -112, 16, 'dong', m); luNong(c, z * 34, 30, 8, 18, 'dong'); }),
  (c, m, sang) => { luOng(c, 0, -78, -166, 15, 'thep', m); luHai(z => luNgoc(c, z * 48, 26, 14, m, sang)); luNgoc(c, 0, -100, 12, m, sang); },
  (c, m, sang) => { luHai(z => { luDg(c, [z * 34, -40, z * 82, -86, z * 66, -188, z * 44, -104], '#bfeeff', '#ffffff', 3); luDg(c, [z * 66, -188, z * 64, -92, z * 44, -104], '#ffffffc0', '#8ad0f0', 1.5); luDg(c, [z * 56, 20, z * 112, -16, z * 82, 46], '#9ae0ff', '#eafcff', 2); }); luNgoc(c, 0, -34, 24, m, sang); luToa(c, 0, -150, 40, '#8ae8ff'); },
  (c, m, sang) => { luHai(z => { luNong(c, z * 62, 40, -148, 10, 'thep'); for (let y = 16; y > -130; y -= 22) { luO(c, z * 62, y, 23, 8, luKl(c, z * 62 - 23, z * 62 + 23, 'dong'), 2); } luToa(c, z * 62, -164, 46, m); luO(c, z * 62, -164, 18, 18, luKl(c, z * 62 - 18, z * 62 + 18, 'thep'), 2); luNgoc(c, z * 62, -164, 11, m, '#e8e0ff'); });
    luSet(c, -62, -164, 62, -164, 26, 3, '#b8a0ff', 4); luSet(c, -62, -100, 0, -176, 16, 7, '#8ad8ff', 2.5); luSet(c, 62, -100, 0, -176, 16, 11, '#8ad8ff', 2.5); luNgoc(c, 0, -46, 20, m, '#e8e0ff'); },
  (c, m, sang) => { luHai(z => { luOng(c, z * 68, 48, -84, 19, 'vang', '#ff8a10'); luNgoc(c, z * 68, -14, 12, '#ff2a4a', '#ffd0c0'); });
    luDg(c, [-46, -124, -40, -188, -18, -154, 0, -198, 18, -154, 40, -188, 46, -124], luKl(c, -46, 46, 'vang'), '#5a2c00', 3); luNgoc(c, 0, -142, 14, '#ff2a4a', '#ffd0c0'); },
  (c, m, sang) => { luHai(z => { c.save(); c.translate(z * 108, 8); c.rotate(z * .1);
      luDg(c, [-44, -70, 44, -70, 50, 70, -50, 70], luKl(c, -50, 50, 'thep'), '#1a0a04', 4); for (const y of [-50, 46]) luDg(c, [-48, y, 48, y, 48, y + 16, -48, y + 16], '#b81a1a', '#3a0000', 2);
      for (const x of [-22, 22]) for (const y of [-72, -36]) { luO(c, x, y + 4, 19, 12, '#100806'); luDg(c, [x - 13, y + 2, x - 13, y - 26, x, y - 52, x + 13, y - 26, x + 13, y + 2], luKl(c, x - 13, x + 13, 'thep'), '#1a0a04', 2); luDg(c, [x - 13, y - 26, x, y - 52, x + 13, y - 26], '#e8241c', '#3a0000', 2); }
      luNgoc(c, 0, 18, 15, '#ffb020', '#fff0c0'); c.restore(); }); },
  (c, m, sang) => { // dau rong ngam nong
    luHai(z => { luNet2(c, `M${z * 34} -100Q${z * 104} -104 ${z * 118} -184`, '#5a2c00', 20); luNet2(c, `M${z * 34} -100Q${z * 104} -104 ${z * 118} -184`, '#ffe9a0', 12); luNet2(c, `M${z * 76} -112q${z * 30} -6 ${z * 62} -30`, '#ffd860', 8);
      luDg(c, [z * 10, -196, z * 40, -160, z * 62, -126, z * 70, -78, z * 40, -44, z * 26, -84, z * 16, -130], luKl(c, z * 40 - 34, z * 40 + 34, 'vang'), '#4a1400', 4);
      for (let i = 0; i < 4; i++) luDg(c, [z * (14 + i * 4), -176 + i * 26, z * (2 + i * 3), -164 + i * 26, z * (17 + i * 4), -158 + i * 26], '#fff6e0', '#8a5a20', 1.5);
      luO(c, z * 44, -104, 14, 10, '#2a0000', 2, z * .5); luO(c, z * 44, -104, 9, 7, '#ff3a10', 0, z * .5); luO(c, z * 42, -106, 3, 5, '#ffe060'); luNet2(c, `M${z * 54} -74q${z * 46} 14 ${z * 58} 58`, '#ffd860', 6); });
    luToa(c, 0, -150, 56, '#ff5a10'); luO(c, 0, -152, 15, 15, '#ff8a10'); luO(c, 0, -154, 8, 8, '#fff6c0');
    luDg(c, [0, -112, 26, -82, 0, -52, -26, -82], luKl(c, -26, 26, 'vang'), '#4a1400', 3); luNgoc(c, 0, -82, 15, m, '#ffd8ff'); luNgoc(c, 0, -26, 24, m, '#ffd8ff'); },
];
// Phao (mua bang Doi Phao): them vanh hop kim vang va hai can tiep dan, khac han sung thuong
const luPhaoAnh = () => luPhu('phao', luPhaoVe);
const luPhaoVe = () => luAnhVe('phaovanh', 400, 400, 200, 200, c => {
  luHai(z => { luDg(c, [z * 58, 62, z * 104, 40, z * 112, 104, z * 70, 124], luKl(c, z * 85 - 30, z * 85 + 30, 'vang'), '#5a2c00', 4); for (let i = 0; i < 3; i++) luNet2(c, `M${z * 68} ${72 + i * 14}L${z * 104} ${56 + i * 14}`, '#3a1e00', 4); });
  for (const [y, w] of [[-58, 52], [-86, 46]]) { c.beginPath(); c.ellipse(0, y, w, 13, 0, 0, Math.PI); c.strokeStyle = '#5a2c00'; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#ffe070'; c.lineWidth = 9; c.stroke(); }
  luNgoc(c, 0, -46, 13, '#ff2a4a', '#ffd0c0');
}, luK());
// Dan theo muc: goc(y, x, ti le) ve vien cua tro. Moi muc mot dang: don, doi, chum ba, vo bang, cau dien, canh vang, hoa tien, dau rong
const LU_DANKIT = [
  (c, goc) => goc(8, 0, 1.3),
  (c, goc) => { goc(-21, 8, .88); goc(21, 8, .88); luNet2(c, 'M-26-19V19', '#d8742a', 4); luO(c, -26, 0, 5, 5, '#ffe0b0', 2); },
  (c, goc) => { goc(-28, -20, .7); goc(28, -20, .7); goc(0, 22, .9); luNet2(c, 'M-44-28-4 0-44 28', '#12d86a', 3); },
  (c, goc, m) => { luToa(c, 4, 0, 44, m); luHai(z => { luDg(c, [8, z * 14, -18, z * 44, -34, z * 14], '#9ae0ff', '#eafcff', 2); luDg(c, [-30, z * 12, -66, z * 34, -64, z * 8], '#9ae0ffc0', '#eafcff', 1.5); }); luDg(c, [68, 0, 28, -23, -20, -19, -44, 0, -20, 19, 28, 23], '#bfeeff60', '#eafcff', 2.5); goc(0, -4, .7); luDg(c, [68, 0, 36, -9, 40, 9], '#fff', '#8ad0f0', 1.5); },
  (c, goc, m) => { luToa(c, 6, 0, 56, m); goc(0, 0, .72); c.strokeStyle = '#d8c8ff'; c.lineWidth = 3; for (const a of [.55, -.55]) { c.beginPath(); c.ellipse(6, 0, 46, 17, a, 0, 7); c.stroke(); } for (const [x, y] of [[44, -25], [-32, 25]]) { luToa(c, x, y, 13, '#8ad8ff'); luO(c, x, y, 5, 5, '#fff'); } luSet(c, -130, -14, -18, 0, 16, 5, '#a890ff', 3); luSet(c, -108, 24, -12, 8, 14, 9, '#8ad8ff', 2); },
  (c, goc) => { for (let i = 0; i < 16; i++) luSao(c, -30 - i * 41 % 130, (i * 29 % 61) - 30, 7 - i % 3); luHai(z => { luDg(c, [18, z * 12, -30, z * 56, -74, z * 52, -44, z * 36, -82, z * 30, -48, z * 18, -26, z * 8], '#ffd23e', '#7a4a00', 2.5); }); luToa(c, 10, 0, 50, '#ffb800'); c.strokeStyle = '#ffe070'; c.lineWidth = 4; for (const x of [34, -14]) { c.beginPath(); c.ellipse(x, 0, 9, 31, 0, 0, 7); c.stroke(); } goc(0, 6, .8); },
  (c, goc) => { luToa(c, -96, 0, 40, '#ff6a10'); luDg(c, [-78, -13, -160, 0, -78, 13], '#ff8a10', '', 0); luDg(c, [-78, -8, -126, 0, -78, 8], '#fff2a0', '', 0);
    luHai(z => luDg(c, [-48, z * 16, -92, z * 44, -74, z * 14], '#c8161c', '#3a0000', 2.5)); luDg(c, [-80, -17, 30, -18, 30, 18, -80, 17], luKl(c, -80, 30, 'thep'), '#1a1008', 2.5);
    for (const x of [-56, -10]) luDg(c, [x, -18, x + 13, -18, x + 13, 18, x, 18], '#c8161c', '#3a0000', 1.5); luDg(c, [30, -18, 68, 0, 30, 18], '#e8241c', '#3a0000', 2.5); luNet2(c, 'M-70-10H22', '#ffffffb0', 3); goc(0, -2, .42); },
  (c, goc, m) => { luToa(c, -10, 0, 58, '#ff1e8a'); for (let i = 0; i < 3; i++) luNet2(c, `M-160 ${i * 20 - 20}Q-110 ${38 - i * 34} -60 ${i * 14 - 14}T0 ${i * 8 - 8}`, ['#ff1e8a', '#ffb020', '#ff5a10'][i], 11 - i * 2);
    luHai(z => { luDg(c, [-18, z * 20, -76, z * 52, -44, z * 26, -66, z * 24, -30, z * 8], '#ffd860', '#5a2c00', 2); luDg(c, [68, z * 8, 34, z * 40, -6, z * 36, -34, z * 14, -10, 0, 30, z * 4], '#ffc030', '#6a0028', 3); luDg(c, [44, z * 6, 36, z * 18, 28, z * 5], '#fff6e0', '', 0); luO(c, 12, z * 22, 7, 5, '#5a0000'); luO(c, 13, z * 22, 3.5, 3, '#ffe060'); });
    goc(0, 34, .5); },
];
// Sung cua tro (than theo co q) cong bo phu kien cua bac
function luSungGoc(c, q, mau) {
  if (LU_VUNG[luVg].bac) return LU_SUNGVE[luVg](c, q, ...mau);
  const goc = luAnhVe(luVg + 'sg' + q + mau[0], 360, 360, 180, 180, g => LU_SUNGVE[luVg](g, q, ...mau), luK());
  const than = q === 0 ? luNhuom(goc, '#7a8894', 'saturation', .85) : q === 2 ? luNhuom(goc, '#ffb414', 'color', .6) : q === 3 ? luNhuom(goc, '#8a20d8', 'color', .62) : goc;
  luCanh(c, q, ...mau);
  c.save(); if (!q) c.scale(.72, .84); c.drawImage(than, -180, -180, 360, 360); c.restore(); // co nho nhat: nong manh, ngan, khong giap
  luMui(c, q, ...mau);
}
// Phu dieu kim loai cham noi cho sung, de va dan (assets/generated/nguon/sungphu.py, dung tu chinh cac hinh ve ma duoi day).
// bansungnho: ban nhe cho moi may; bansung: ban net cho man day diem, tai sau ban nhe. Chua tai xong hay hong thi ve bang ma.
// Ban net giu toi da LU_PHU_TRAN byte giai ma (mot khung can nhieu nhat: sung, de, vanh phao, 8 loai dan ~ 11 MB). Day thi tha hinh lau khong dung nhat;
// hinh vua ve trong LU_PHU_NGHI khung thi khong tha, hinh moi ve ban nhe cho toi khi co cho (khong tai, tha lien tuc)
const LU_PHU = new Map(), LU_PHU_TRAN = 13e6, LU_PHU_NGHI = 60;
let luPhuKhung = 0; // dem khung ve (luDraw)
const luPhuByte = ten => ten === 'phao' ? 800 * 800 * 4 : 4 * { s: 880 * 880, b: 600 * 600, d: 480 * 240 }[ten[ten.lastIndexOf('_') + 1]];
function luPhuCho(can) { // tha ban net cu cho du cho; false: chua du
  const co = [...LU_PHU].filter(([, x]) => x.net).sort((a, b) => a[1].dung - b[1].dung);
  let tong = co.reduce((a, [ten]) => a + luPhuByte(ten), can);
  const bo = [];
  for (const [ten, x] of co) { if (tong <= LU_PHU_TRAN || luPhuKhung - x.dung < LU_PHU_NGHI) break; bo.push(x); tong -= luPhuByte(ten); }
  if (tong > LU_PHU_TRAN) return false;
  for (const x of bo) { x.net = null; x.ok = false; }
  return true;
}
function luVeLaiSung() { const e = lu && $('lu-sung-to'); if (e?.getContext) luSungThe(e, luBet); } // o "Chon sung" ve mot lan: anh toi thi ve lai
function luPhu(ten, ve, net = true) {
  if (typeof Image === 'undefined') return ve();
  let o = LU_PHU.get(ten);
  if (!o) { LU_PHU.set(ten, o = { nhe: new Image() }); o.nhe.onload = luVeLaiSung; o.nhe.src = `assets/generated/bansungnho/lop/${ten}.webp`; }
  if (!o.nhe.naturalWidth) return ve();
  if (!net || !luDayDiem()) return o.nhe;
  o.dung = luPhuKhung;
  if (!o.net && luPhuCho(luPhuByte(ten))) {
    const i = o.net = new Image(), xong = () => { if (o.net === i) { o.ok = true; luVeLaiSung(); } }; // anh da tha roi moi giai ma xong thi bo
    i.onload = () => { i.decode ? i.decode().then(xong, () => {}) : xong(); };
    i.src = `assets/generated/bansung/lop/${ten}.webp`;
  }
  return o.ok ? o.net : o.nhe;
}
const luSungAnh = (bac, net) => /*{DEV*/bac > 7 || luHinhRieng('s', bac) ? luHinhRieng('s', bac) || (bac > 9 ? luSungAnh(bac - 8, net) : luSungMoi(bac, net)) : /*LIVE:}*/luPhu(`${luVg}_s${bac}`, () => luSungVe(bac), net);
const luDeAnh = (tron, net) => luPhu(`${luVg}_b${tron ? 0 : 1}`, () => luDeVe(tron), net);
const luDanAnh = bet => /*{DEV*/luHinhRieng('d', luBac(bet)) || (luBac(bet) > 9 ? luDanAnh(luMucBac(luBac(bet) - 8)) : luBac(bet) > 7 ? luDanMoi(bet) : null) || /*LIVE:}*/luPhu(`${luVg}_d${luBac(bet)}`, () => luDanVeSan(bet));
const luSungVe = bac => luAnhVe(luVg + 's' + bac, 440, 440, 220, 220, c => {
  const mau = LU_MUC[bac];
  if (bac < 2) c.scale(1.4, 1.4); // hai bac dau than nho: phong to cho ro tren dien thoai, van nho hon cac bac sau
  LU_KITSAU[bac]?.(c, ...mau); luSungGoc(c, bac >> 1, mau); LU_KITTRUOC[bac](c, ...mau);
}, luK());
// tron: de cua bac sung thap nhat, chi mot dia thep va bien so
const luDeVe = tron => tron ? luAnhVe(luVg + 'det', 300, 300, 150, 150, c => {
  luO(c, 0, 0, 92, 92, luKl(c, -92, 92, 'thep'), 3); luO(c, 0, 0, 74, 74, '#0c1016e0');
  c.beginPath(); c.roundRect(-60, 68, 120, 56, 10); c.fillStyle = '#0a0a14'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#77838f'; c.stroke();
}, luK()) : luAnhVe(luVg + 'de', 300, 300, 150, 150, c => {
  const [than, vien, den] = LU_DEMAU[luVg], bat = (r, fill, ink) => { const p = []; for (let i = 0; i < 12; i++) p.push(Math.cos(i * .5236 + .2618) * r, Math.sin(i * .5236 + .2618) * r); luDg(c, p, fill, ink, 3); };
  bat(128, luKl(c, -128, 128, vien)); bat(112, luKl(c, -112, 112, than));
  c.beginPath(); c.arc(0, 0, 88, 0, 7); c.fillStyle = '#05060cd0'; c.fill(); c.lineWidth = 8; c.strokeStyle = luKl(c, -88, 88, vien); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * .5236; luO(c, Math.cos(a) * 101, Math.sin(a) * 101, 4.5, 4.5, i % 2 ? den : '#e8eef4'); }
  c.beginPath(); c.roundRect(-52, 64, 104, 56, 14); c.fillStyle = '#0a0a14'; c.fill(); c.lineWidth = 5; c.strokeStyle = luKl(c, -52, 52, 'vang'); c.stroke();
}, luK());
// Dan ve san, mui huong sang phai, tam o (168, 60)
function luDanVeSan(bet) {
  const bac = luBac(bet), q = bac >> 1;
  return luAnhVe(luVg + 'd' + bac, 240, 120, 168, 60, c => {
    const [a, b] = LU_MUC[bac];
    LU_DANKIT[bac](c, (y, x, k) => { c.save(); c.translate(x, y); c.scale(k, k); luDanThan(c, q, a, b); c.restore(); }, a, b);
  }, luK());
}
// Vien dan cua tro theo co q (0..3), tam o (0, 0)
function luDanThan(c, q, a, b) {
    const L = [80, 105, 130, 155][q], r = [10, 12, 15, 18][q];
    const duoi = (mau, ruot, day = 1) => { const g = c.createLinearGradient(-L, 0, r, 0); g.addColorStop(0, mau + '00'); g.addColorStop(.65, mau + 'a0'); g.addColorStop(1, ruot); c.fillStyle = g; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(-L * .3, -r * day, 4, -r * .8 * day); c.arc(4, 0, r * .8 * day, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(-L * .3, r * day, -L, 0); c.fill(); };
    const toa = (x, y, rr, mau) => { c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, x, y, rr, mau); c.restore(); };
    if (luVg === 'sanquai') { // bon loai dan khac han: lao thep, dan trai pha doi, chum dan lua, cau lua dau quai
      if (q === 0) { duoi('#bfe0e8', '#ffffffb0', .5); c.fillStyle = luKl(c, -60, 30, 'thep'); c.fillRect(-62, -3, 74, 6); luDg(c, [46, 0, 14, -11, 2, -20, 8, -3, 8, 3, 2, 20, 14, 11], '#e8eef4', '#1a2028', 2); luDg(c, [-62, 0, -76, -10, -52, -3, -52, 3, -76, 10], '#c83a1a', '#1a2028', 1.5); }
      else if (q === 1) for (const y of [-14, 14]) { c.save(); c.translate(0, y); duoi(a, b, .7); toa(0, 0, 24, a); luDg(c, [24, 0, 10, -9, -16, -9, -16, 9, 10, 9], '#d8a04a', '#2a1400', 2); luDg(c, [24, 0, 10, -9, 4, -9, 4, 9, 10, 9], '#4a5a62', '#10161a', 1.5); c.restore(); }
      else if (q === 2) for (const [x, y] of [[18, 0], [-10, -20], [-10, 20], [-40, -9], [-40, 9]]) { c.save(); c.translate(x, y); c.scale(.62, .62); duoi('#ff8a10', '#fff4b0', .9); luDg(c, [40, 0, 12, -10, -18, -8, -18, 8, 12, 10], '#ffe070', '#7a3000', 2); toa(16, 0, 24, '#ffb020'); c.restore(); }
      else { duoi('#ff2a10', '#ffd040', 2.2); duoi('#ff8a10', '#fff2c0', 1.4); toa(4, 0, 58, '#ff3a10'); toa(10, 0, 36, '#ffb020'); luDg(c, [54, 0, 30, -7, 34, -22, 6, -20, -8, -34, -18, -16, -44, -18, -28, 0, -44, 18, -18, 16, -8, 34, 6, 20, 34, 22, 30, 7], '#ff8a1a', '#6a0010', 2.5); luDg(c, [50, -3, 18, -12, -10, -7, -18, 0, -10, 7, 18, 12, 50, 3, 24, 0], '#fff2a8', '', 0); for (const z of [-1, 1]) luO(c, 14, z * 9, 5, 3.5, '#5a0000', 0, z * .5); }
      return;
    }
    if (q === 3) { duoi('#ff3a10', '#ffd040', 2.3); duoi('#ff1e6a', '#fff2c0', 1.5); for (let i = 0; i < 22; i++) luO(c, -(i * 41 % L), (i * 29 % 41 - 20) * 1.7, 2.6 - i % 3 * .6, 2.6 - i % 3 * .6, i % 2 ? '#ffd040' : '#ff5a20'); toa(2, 0, r * 3.1, '#ff1e6a'); toa(8, 0, r * 2, '#ff9a10'); }
    else if (q === 2) { duoi('#ffa800', '#fff4b0', 1.55); toa(2, 0, r * 2.4, '#ffb414'); }
    if (luVg === 'luoi') { // boc luoi: day keo, bon qua chi, goi luoi cuon
      duoi(a, b, .8);
      for (const [x, y] of [[-16, -r * 1.7], [-16, r * 1.7], [6, -r * 1.35], [6, r * 1.35]]) { luNet2(c, `M0 0Q${x * .3} ${y * .9} ${x} ${y}`, '#e8d8b0', 2); luO(c, x, y, 3 + q, 3 + q, luKl(c, x - 6, x + 6, 'thep')); }
      luO(c, 2, 0, r * 1.15, r, '#2a2012'); c.save(); c.beginPath(); c.ellipse(2, 0, r * 1.15, r, 0, 0, 7); c.clip(); for (let i = -36; i < 40; i += 7) luNet2(c, `M${i - 20}-24L${i + 20} 24M${i + 20}-24L${i - 20} 24`, '#f0dcae', 1.6); c.restore(); toa(6, 0, r, a);
    } else if (luVg === 'longcung') {
      duoi('#ffb010', '#fff2a0'); for (const z of [-1, 1]) luNet2(c, `M${-L} 0C${-L * .7} ${z * r * 1.6} ${-L * .45} ${-z * r * 1.5} ${-L * .2} 0S0 ${z * r} ${r} 0`, z > 0 ? '#ffe890' : b, 2.5);
      if (q < 2) { toa(0, 0, r * 3, '#ffb010'); luNgoc(c, 2, 0, r + 2, a, b); luNet2(c, `M${-r * .6} 3q${r * .6} -${r} ${r * 1.4} -4`, '#fff', 2); }
      else { // dinh ba vang
        luNong(c, 0, -2.5, 2.5, L * .6, 'vang'); c.fillStyle = luKl(c, -30, 40, 'vang'); c.fillRect(-L * .6, -3.5, L * .6 + 4, 7);
        for (const z of [-1, 1]) luDg(c, [0, z * 3, 6, z * (r + 4), 30, z * (r + 2), 18, z * (r - 3), 10, z * (r - 6), 9, z * 3], '#ffd840', '#5a2c00', 2);
        luDg(c, [0, -5, 26, -7, 48, 0, 26, 7, 0, 5], '#ffe878', '#5a2c00', 2); luNgoc(c, 1, 0, 6, a, b); toa(40, 0, 16, '#ffd840');
      }
    } else if (luVg === 'bangcuc') { // lao bang
      duoi('#5ac8ff', '#e8fcff', .9); for (let i = 0; i < 9 + q * 3; i++) luO(c, -(i * 37 % L), (i * 53 % 29 - 14) * (1 + q * .15), 1.6, 1.6, '#ffffffc0');
      const dai = 34 + q * 8; toa(8, 0, r * 2.2, a);
      luDg(c, [dai, 0, 4, -r * .7, -L * .45, 0, 4, r * .7], '#bfeeff', '#ffffff', 2); luDg(c, [dai, 0, 4, -r * .7, -L * .45, 0], '#ffffffd0', '#8ad0f0', 1);
      for (const z of [-1, 1]) for (let i = 0; i < 1 + (q > 1); i++) luDg(c, [6 - i * 18, z * r * .5, -14 - i * 18, z * (r + 7), -16 - i * 18, z * r * .3], '#9ae0ff', '#e8fcff', 1.5);
    } else if (luVg === 'mientay') { // lao moc
      duoi('#bfe8ff', '#ffffffa0', .55); c.fillStyle = luKl(c, -60, 30, 'thep'); c.fillRect(-L * .65, -3, L * .65 + 16, 6); c.fillStyle = '#7a4320'; c.fillRect(-L * .65, -4.5, 20, 9); luNet2(c, `M${-L * .65 + 4}-5v10M${-L * .65 + 12}-5v10`, '#d8b878', 2);
      for (const y of q > 1 ? [-r, 0, r] : [0]) {
        const x = y ? 4 : 14; if (y) luNet2(c, `M-8 0Q-2 ${y} ${x} ${y}`, '#c8d4de', 4);
        luDg(c, [x + 26, y, x, y - 8, x + 6, y, x, y + 8], '#e8eef4', '#20262e', 1.8); for (const z of [-1, 1]) luDg(c, [x + 4, y + z * 2, x - 10, y + z * 9, x - 1, y + z * 2], '#c8d0da', '#20262e', 1.2);
      }
      luO(c, -4, 0, 6, 6, a); toa(-4, 0, 12 + q * 3, a);
    } else { // tia plasma
      duoi(a, b, 1.1); duoi('#6a3aff', '#c8a0ff', .7); toa(2, 0, r * 3.2, a); toa(2, 0, r * 1.9, '#8a4aff');
      for (let i = 0; i <= q; i++) { c.save(); c.translate(2, 0); c.rotate(i * 1.3 + .4); c.beginPath(); c.ellipse(0, 0, r * 1.5, r * .5, 0, 0, 7); c.strokeStyle = b + 'd0'; c.lineWidth = 1.8; c.stroke(); c.restore(); }
      luNgoc(c, 4, 0, r * .8, a, '#ffffff');
    }
    if (q === 2) { c.strokeStyle = '#ffd840'; c.lineWidth = 3; c.beginPath(); c.ellipse(4, 0, r * .7, r * 1.75, 0, 0, 7); c.stroke(); }
    if (q === 3) { // mui dai bang lua bao ngoai
      luDg(c, [58, 0, 18, -20, 26, -8, -8, -26, 2, -9, -30, -15, -14, 0, -30, 15, 2, 9, -8, 26, 26, 8, 18, 20], '#ffb020', '#8a0028', 2.5);
      luDg(c, [50, 0, 16, -9, -8, 0, 16, 9], '#fff6d8', '', 0); toa(30, 0, 22, '#ff5a20');
    }
}
// Mot vien dang bay: anh ve san cong phan dong (day lao, luoi xoay, tia dien)
function luDanVe(c, b, k, day) {
  const s = lu.s, a = Math.atan2(b.vy, b.vx), im = luDanAnh(b.bet), t = lu.T;
  if (luVg === 'mientay' && day) { // day keo lao noi ve sung
    const dx = b.x - day.x, dy = b.y - day.y, L = Math.hypot(dx, dy) || 1, v = Math.sin(t * 22) * 9 * s;
    c.beginPath(); c.moveTo(day.x + dx / L * 40 * s, day.y + dy / L * 40 * s); c.quadraticCurveTo((day.x + b.x) / 2 - dy / L * v, (day.y + b.y) / 2 + dx / L * v, b.x - dx / L * 24 * s, b.y - dy / L * 24 * s);
    c.strokeStyle = '#d8b878b0'; c.lineWidth = 2 * s; c.stroke();
  }
  c.save(); c.translate(b.x, b.y); c.rotate(a);
  /*{DEV*/const rieng = luThu('d', luBac(b.bet), 240 * k * (lu.d || 1)); if (rieng) { c.drawImage(rieng, -168 * k, -60 * k, 240 * k, 120 * k); return c.restore(); } // dan hinh rieng: khong ve them net ve len
  /*LIVE:}*/c.drawImage(im, -168 * k, -60 * k, 240 * k, 120 * k);
  if (b.phao) { c.beginPath(); c.ellipse(4 * k, 0, 16 * k, 40 * k, 0, 0, 7); c.strokeStyle = '#ffd840'; c.lineWidth = 5 * k; c.stroke(); } // vien phao mua: them vanh vang
  const q = luCap(b.bet);
  if (q > 1 && !luTiet()) { // vong sang quay theo dan; bac cao nhat them hai tia set
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < q * 2 - 2; i++) { const g = t * 11 + i * 6.283 / (q * 2 - 2); luSao(c, Math.cos(g) * 22 * k, Math.sin(g) * 34 * k, (q > 2 ? 17 : 11) * k); }
    if (q > 2) for (const z of [-1, 1]) luSet(c, 30 * k, 0, -60 * k, z * 30 * k, 13 * k, Math.floor(t * 24) + z, '#ff3a90', 2.2 * k);
    c.restore();
  }
  if (luVg === 'luoi') { c.globalAlpha *= .55; luNet(c, 0, 0, 26 * k, t * 9, '#8ad8ff'); }
  else if (luVg === 'vucsau') {
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#f0d8ff'; c.lineWidth = 1.4 * s;
    for (let i = 0; i < 3; i++) { const g = t * 13 + i * 2.1 + b.bet; c.beginPath(); c.moveTo(0, 0); for (let j = 1; j <= 3; j++) c.lineTo(Math.cos(g + j * .7) * j * 12 * k, Math.sin(g * 1.7 + j * 2) * j * 10 * k); c.stroke(); }
  }
  c.restore();
}
// Set dien gay khuc tu (x0,y0) toi (x1,y1)
function luSet(c, x0, y0, x1, y1, lech, hat, mau, day) {
  const n = 9, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i < n; i++) { const v = (Math.sin(hat * 12.9 + i * 78.2) * 43758.5 % 1) * lech; c.lineTo(x0 + dx * i / n - dy / L * v, y0 + dy * i / n + dx / L * v); }
  c.lineTo(x1, y1); c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = mau; c.lineWidth = day * 3; const a = c.globalAlpha; c.globalAlpha = a * .45; c.stroke(); c.globalAlpha = a; c.lineWidth = day; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = day * .4; c.stroke();
}
// Hieu ung tai diem trung (cung dung cho con bi bat). u: 0..1
function luTrung(c, x, y, r, u, got, hat = 0) {
  const s = lu.s, e = 1 - (1 - Math.min(1, u * 2.4)) ** 3, mo = c.globalAlpha, vang = got ? '#ffb830' : null;
  const vong = (R, mau, w) => { c.beginPath(); c.arc(x, y, R, 0, 7); c.strokeStyle = mau; c.lineWidth = w; c.stroke(); };
  if (luVg === 'luoi') luNet(c, x, y, r * e, u * 1.4, vang || LU_VUNG.luoi.luoi || '#38c8ff');
  else if (luVg === 'longcung') { // an vang: vong kep, tam mui nhon
    vong(r * e, vang || '#5affd0', 4 * s * (1 - u) + 1); vong(r * e * .62, '#fff0a0', 2 * s);
    c.fillStyle = vang || '#ffd860'; for (let i = 0; i < 8; i++) { const a = i * .785 + u * 1.5 + hat, R = r * e * (i % 2 ? 1.15 : 1.5); luDg(c, [x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(a + .22) * r * .4, y + Math.sin(a + .22) * r * .4, x + Math.cos(a - .22) * r * .4, y + Math.sin(a - .22) * r * .4], c.fillStyle, '', 0); }
    luDom(c, x, y, r * (1 - u) * .9, '#ffc020');
  } else if (luVg === 'bangcuc') { // bang vo vun
    luDom(c, x, y, r * (1.1 - u * .5), vang || '#8ad8ff'); vong(r * e, '#dff8ff', 2.5 * s);
    for (let i = 0; i < 11; i++) { const a = i * .571 + hat, d = r * e * (.7 + i * 37 % 10 / 12), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + u * u * 46 * s, l = r * (.2 + i % 3 * .09), q = a + u * 7; luDg(c, [px + Math.cos(q) * l, py + Math.sin(q) * l, px + Math.cos(q + 2.3) * l * .4, py + Math.sin(q + 2.3) * l * .4, px + Math.cos(q - 2.3) * l * .4, py + Math.sin(q - 2.3) * l * .4], vang && i % 2 ? vang : '#c8f2ff', '#fff', 1); }
  } else if (luVg === 'mientay') { // nuoc ban tung toe
    for (let i = 0; i < 3; i++) { const v = Math.min(1, Math.max(0, u * 1.7 - i * .18)); if (!v) continue; c.globalAlpha = mo * (1 - v); c.beginPath(); c.ellipse(x, y, r * 1.4 * v, r * .8 * v, 0, 0, 7); c.strokeStyle = vang || '#e8f8ff'; c.lineWidth = 3 * s; c.stroke(); }
    c.globalAlpha = mo; for (let i = 0; i < 13; i++) { const a = -Math.PI * (i + .5) / 13 + Math.sin(hat + i) * .2, v = r * (1.1 + i * 29 % 10 / 9), px = x + Math.cos(a) * v * u * 1.6, py = y + Math.sin(a) * v * u * 2.4 + u * u * r * 2.6; luO(c, px, py, 2.6 * s, (5 - u * 3) * s, vang && i % 3 === 0 ? vang : '#d8f4ff'); }
    luDom(c, x, y, r * (1 - u), '#bfe8ff');
  } else if (luVg === 'sanquai' || LU_VUNG[luVg].xe) { // manh giap vang va tia lua, mot vong song nuoc
    luDom(c, x, y, r * (1.15 - u * .7), vang || '#ff6a2a'); vong(r * e * 1.1, '#ffd0a0', 3 * s * (1 - u) + 1);
    for (let i = 0; i < 10; i++) { const a = i * .628 + hat, d = r * e * (.55 + i * 37 % 10 / 9), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, l = r * (.24 + i % 3 * .1) * (1 - u); luDg(c, [px + Math.cos(a) * l, py + Math.sin(a) * l, px + Math.cos(a + 2.2) * l * .35, py + Math.sin(a + 2.2) * l * .35, px + Math.cos(a - 2.2) * l * .35, py + Math.sin(a - 2.2) * l * .35], i % 3 ? vang || '#ff7a2a' : '#ffe8b0', '', 0); }
  } else { // plasma no: cau sang va tia dien
    luDom(c, x, y, r * (1.3 - u * .6), vang || '#c040ff'); vong(r * e * 1.2, '#7a5aff', 6 * s * (1 - u) + 1);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + hat + Math.floor(u * 12), R = r * e * (1.1 + i % 3 * .25); luSet(c, x, y, x + Math.cos(a) * R, y + Math.sin(a) * R, 14 * s, i + Math.floor(u * 18), vang || '#b060ff', 2 * s); }
  }
  c.globalAlpha = mo;
}
// Vu no rieng theo bac dan (ve chong len hieu ung cua vung), ve san mot lan: bac 1 vong ngoc, bac 2 no vang hinh sao, bac 3 qua cau lua tua gai
const luNoAnh = (q, bac = q * 2 + 1) => luAnhVe('nomuc' + q + '_' + bac, 256, 256, 128, 128, c => {
  const [m, sang] = LU_MUC[bac], gai = (n, r0, r1, mau) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? r0 : r1 * (i % 4 ? .72 : 1); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = mau; c.fill(); };
  const vong = (r, mau, w) => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.strokeStyle = mau; c.lineWidth = w; c.stroke(); };
  if (q === 1) { vong(96, m, 7); vong(70, sang, 3); for (let i = 0; i < 6; i++) luSao(c, Math.cos(i * 1.047) * 96, Math.sin(i * 1.047) * 96, 20); return; }
  if (q === 2) { luDom(c, 0, 0, 100, m); gai(12, 34, 124, '#ffb414e0'); gai(8, 22, 86, '#fff0a0'); vong(104, '#ffd840', 6); luDom(c, 0, 0, 46, '#fff0a0'); return; }
  luDom(c, 0, 0, 128, m); gai(16, 56, 126, '#d8105ae8'); gai(13, 46, 102, '#ff6a10'); gai(10, 34, 74, '#ffd23a'); luDom(c, 0, 0, 62, '#ffd040'); vong(112, '#ff9ad0', 5); vong(122, '#8a2ad0', 7);
  for (let i = 0; i < 16; i++) luO(c, Math.cos(i * 2.4) * (60 + i * 37 % 62), Math.sin(i * 2.4) * (60 + i * 37 % 62), 5, 5, i % 2 ? '#fff2b0' : '#ff7a20');
});
function luNoMuc(c, x, y, r, u, q, hat, set, bac) {
  if (!q) return;
  const e = 1 - (1 - Math.min(1, u * 1.7)) ** 3, R = r * (.5 + .55 * e), a = c.globalAlpha;
  c.save(); c.globalAlpha = a * (q > 2 ? .8 : .7); c.translate(x, y); c.rotate(hat % 6.283 + u * .9); c.drawImage(luNoAnh(q, bac), -R, -R, R * 2, R * 2); c.restore();
  if (q < 3) return;
  c.globalAlpha = a * (1 - u); c.beginPath(); c.arc(x, y, r * (.5 + e), 0, 7); c.strokeStyle = '#ffd27a'; c.lineWidth = 4 * lu.s * (1 - u) + 1; c.stroke(); // song xung kich
  if (set && u < .6 && !luTiet()) for (let i = 0; i < 4; i++) { const g = hat + i * 1.571 + Math.floor(u * 14); luSet(c, x, y, x + Math.cos(g) * R * 1.5, y + Math.sin(g) * R * 1.5, 18 * lu.s, g, i % 2 ? '#ff3a90' : '#a040ff', 2.4 * lu.s); }
  c.globalAlpha = a;
}
/*{DEV*/// ----- May bay, xe tang -----
Object.assign(LU_BO, {
  khongchien: { sung: 'Tổ hợp pháo phòng không', dan: 'đạn phòng không', kn: {
    bang: { ten: 'Nhiễu điện từ', kieu: 'dung', hoi: 38, dai: 5, mau: '#5ac8ff', d: 'M2 12h4l2-7 4 14 3-10 2 3h5M4 4l3 3M20 4l-3 3' },
    bom: { ten: 'Mưa tên lửa', kieu: 'mua', hoi: 14, r: 130, max: 10, mau: '#ff9a3a', d: 'M6 3v10l-2 3M6 13l2 3M12 7v10l-2 3M12 17l2 3M18 3v10l-2 3M18 13l2 3', goi: 'Kéo vùng tên lửa tới tốp máy bay rồi thả tay' },
    moi: { ten: 'Pháo sáng', kieu: 'den', hoi: 30, dai: 5, mau: '#ff7a5a', d: 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3M12 9a3 3 0 1 0 .01 0' } } },
  thietgiap: { sung: 'Trận địa pháo chống tăng', dan: 'đạn xuyên giáp', kn: {
    bang: { ten: 'Bãi từ trường', kieu: 'dung', hoi: 38, dai: 5, mau: '#ffb02a', d: 'M6 3v9a6 6 0 0 0 12 0V3M6 8h4M14 8h4M10 3v9a2 2 0 0 0 4 0V3' },
    bom: { ten: 'Pháo kích', kieu: 'chim', hoi: 15, r: 150, max: 8, mau: '#ff6a2a', d: 'M9 3q3-2 6 0l1 8v5H8v-5zM8 13h8M10 19l-1 3M14 19l1 3M12 19v3', goi: 'Kéo vùng pháo kích tới đội hình rồi thả tay' },
    moi: { ten: 'Đèn hiệu giả', kieu: 'den', hoi: 30, dai: 5, mau: '#ffd23a', d: 'M12 8v13M8 21h8M9 8h6l-1-4h-4zM5 4q-3 4 0 8M19 4q3 4 0 8' } } },
});
// Hinh ve ma chi hien trong luc anh cham noi (bansungnho) chua tai xong
LU_SUNGVE.khongchien = LU_SUNGVE.thietgiap = (c, q, a, b) => LU_SUNGVE.sanquai(c, q, a, b);
LU_DEMAU.khongchien = ['thep', 'thep', '#40c0ff']; LU_DEMAU.thietgiap = ['thep', 'dong', '#ff5a20'];
// Canh quat nhin tu tren: canh quat lon nam ngang la dia quay; canh quat mui (dung dung) chi con mot vet ngang nhap nhoang
function luCanhQuat(c, x, y, r, la, goc, t) {
  if (r / c.luK > 20) {
    c.save(); c.translate(x, y);
    const g = c.createRadialGradient(0, 0, r * .1, 0, 0, r); g.addColorStop(0, '#c8d4e000'); g.addColorStop(.8, '#c8d4e030'); g.addColorStop(.96, '#e8f0ff58'); g.addColorStop(1, '#e8f0ff00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    c.rotate(goc);
    for (let i = 0; i < la; i++) { c.rotate(6.2832 / la); for (const [lui, mo] of [[.22, .16], [.11, .3], [0, .95]]) { c.save(); c.rotate(-lui); c.globalAlpha *= mo; c.fillStyle = '#141820'; c.beginPath(); c.roundRect(r * .08, -r * .05, r * .9, r * .1, r * .04); c.fill(); c.fillStyle = '#ffd23a'; c.fillRect(r * .84, -r * .05, r * .12, r * .1); c.restore(); } }
    c.fillStyle = '#8a94a0'; c.beginPath(); c.arc(0, 0, r * .09, 0, 7); c.fill(); c.restore();
    return;
  }
  const doc = t; c.save(); c.translate(x, y); if (doc) c.rotate(1.5708);
  const a = c.globalAlpha; c.fillStyle = '#e8f0ff'; c.globalAlpha = a * .22; c.beginPath(); c.ellipse(0, 0, r * .14, r, 0, 0, 7); c.fill();
  c.fillStyle = '#10141c'; for (let i = 0; i < la; i++) { const v = Math.cos(goc + i * 6.2832 / la); c.globalAlpha = a * .7; c.beginPath(); c.ellipse(0, v * r / 2, r * .07, Math.abs(v) * r / 2 + .5, 0, 0, 7); c.fill(); }
  c.restore();
}
// Thap phao quay cham quanh tru, ve sau than
function luThap(c, ten, k, t) {
  const x = LU_XE[ten], i = LU_CA[ten + 't'];
  if (!x?.tr || !i?.naturalWidth) return;
  x.t.forEach(([px, py, co = 1], j) => { const R = x.tr * k * co; c.save(); c.translate(px * k, -py * k); c.rotate(t ? Math.sin(t * .55 + j * 2.6) * .75 : 0); c.drawImage(i, -R, -R, R * 2, R * 2); c.restore(); });
}
// Canh quat ve luc choi, goc quay tinh theo thoi gian nen doi o moi khung man hinh. t null: tat chuyen dong
function luQuatQuay(c, ten, k, t) {
  const q = LU_XE[ten]?.q; if (!q) return;
  c.luK = k; for (const [px, py, r, la] of q) luCanhQuat(c, px * k, -py * k, r * k, la, (t === null ? .4 : t * (r > 20 ? 9 : 23)) + px, r <= 15 && px < -45 && py !== 0);
}
// Hinh chu du an gui (nguon/chuga.py): dai xich la anh rieng, cuon lien mach duoi than dung theo quang duong nen muot theo khung man hinh, khong luu san khung nao
function luXich(c, ten, k, pha) {
  const xi = LU_XE[ten]?.xi, i = LU_CA[ten + 'x'];
  if (!xi || !i?.naturalWidth) return;
  const [p, n, lo] = xi, rong = p * n * k, hang = i.naturalHeight / 2;
  for (const [x, y, w, h, j] of lo) {
    c.save(); c.beginPath(); c.rect(x * k, y * k, w * k, h * k); c.clip();
    for (let d = (pha % 1 + 1) % 1 * p * k - p * k; d < w * k; d += rong) c.drawImage(i, 0, j * hang, i.naturalWidth, hang, x * k + d, y * k, rong + .6, h * k);
    c.restore();
  }
}
// May bay, xe (nguon/xe30.py): than la mot anh, moi phan dong la mot lop rieng ve theo dong ho nen doi o moi khung man hinh:
// mon = thap phao / nong giat / gian ten lua (<id>m.webp), ta = canh ta, l = lua dong co, q = canh quat, xi = xich / banh lan, den = den nhay, loi = loi nang luong,
// mui = chop dau nong, s = khoi, bui = bui, gai = gai lop / mat xich chay, ra = chao ra-da. Muc Nhe (tiet 2) chi giu than, thap, xich, canh quat, lua.
const LU_LUA = ['#ffb030', '#30b0ff', '#c060ff', '#50ff90'];
function luXeLua(c, x, k, t, it, ph) {
  c.save(); c.globalCompositeOperation = 'lighter';
  x.l.forEach(([px, py, r, mau = 0, g = 0], j) => {
    const n = 1 + .24 * Math.sin(t * 41 + j * 2.1 + ph) + .14 * Math.sin(t * 67 + j), L = r * 3.6 * n * k, R = r * k, col = LU_LUA[mau];
    const im = luAnhVe('lua' + mau, 128, 32, 124, 16, q => { const d = q.createLinearGradient(0, 0, -124, 0); d.addColorStop(0, '#fff8e0'); d.addColorStop(.28, col + 'e0'); d.addColorStop(1, col + '00'); q.fillStyle = d; q.beginPath(); q.moveTo(0, -10); q.quadraticCurveTo(-60, -12, -124, 0); q.quadraticCurveTo(-60, 12, 0, 10); q.fill(); });
    c.save(); c.translate(px * k, -py * k); if (g) c.rotate(-g); c.drawImage(im, -L, -R * .75, L * 1.032, R * 1.5);
    if (it < 2) luDom(c, 0, 0, R * (1 + .2 * n), col); c.restore();
  });
  c.restore();
}
// Cac lop roi: [x, y, rong, cao trong tep m, truc x, truc y, cho dat x, y, kieu, bien do, pha, lat, cho bat dau nong]
function luXeMon(c, ten, x, k, t, it, ph, chet) {
  const i = LU_CA[ten + 'm']; if (!x.mon || !i?.naturalWidth) return;
  x.mon.forEach(([sx, sy, w, h, px, py, vx, vy, kieu, bien, pha, lat, nong], j) => {
    const z = x.mk * k, u = (t * .9 + ph + pha) % 2.4, giat = !chet && t && u < .3 ? Math.sin(u / .3 * Math.PI) : 0;
    const quay = !t || chet ? 0 : kieu === 0 ? bien * Math.sin(t * .55 + pha + ph) : kieu === 2 ? t * bien : kieu === 1 ? bien * .3 * Math.sin(t * 7 + pha) : 0;
    c.save(); c.translate(vx * k, vy * k); c.rotate(quay); c.scale(1, lat);
    const L = -px * z, T = -py * z;
    if (nong > 0 && nong < w) { // chi nong giat lui, than thap dung yen
      const lui = giat * (w - nong) * .16 * z;
      c.drawImage(i, sx + nong, sy, w - nong, h, L + nong * z - lui, T, (w - nong) * z, h * z); c.drawImage(i, sx, sy, nong, h, L, T, nong * z, h * z);
    } else c.drawImage(i, sx, sy, w, h, L - (kieu === 3 ? giat * 5 * k : 0), T, w * z, h * z);
    c.restore();
    if (!giat || u > .16 || it > 1 || !x.mui) return;
    c.save(); c.translate(vx * k, vy * k); c.rotate(quay); c.globalCompositeOperation = 'lighter';
    for (const [m, mx, my] of x.mui) if (m === j) { luDom(c, mx * k, my * k, 9 * k * (1 - u * 3), '#ff9a20'); c.fillStyle = '#fff0b0'; c.beginPath(); c.moveTo(mx * k, (my - 2) * k); c.lineTo((mx + 14 - u * 40) * k, my * k); c.lineTo(mx * k, (my + 2) * k); c.fill(); }
    c.restore();
  });
}
// Canh ta: cat dung mieng canh tu than, day ra vao theo nhip lai
function luXeTa(c, img, m, x, k, t, ph) {
  x.ta.forEach((p, j) => {
    c.save(); c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i] * k, p[i + 1] * k); c.closePath(); c.clip();
    c.fillStyle = '#05070c'; c.fill(); c.translate((Math.sin(t * 2.6 + j * 2.2 + ph) - 1) * 1.7 * k, 0); luKhung(c, img, m, 0, k); c.restore();
  });
}
function luXeDen(c, x, k, t, ph, m, bay) {
  c.save(); c.globalCompositeOperation = 'lighter';
  (x.den || (bay ? [[0, m[5] * .3, '#ff3a2a'], [0, -m[5] * .3, '#3aff7a']] : [[m[4] * .34, m[5] * .2, '#fff0c0'], [m[4] * .34, -m[5] * .2, '#fff0c0']])).forEach(([px, py, col], j) => { const a = Math.max(0, Math.sin(t * 5.2 + j * 2.4 + ph)) ** 3; c.globalAlpha = .25 + .75 * a; luDom(c, px * k, -py * k, (3 + 3.5 * a) * k, col); });
  (x.loi || []).forEach(([px, py, r, col], j) => { const a = .5 + .5 * Math.sin(t * 4.6 + j * 1.3 + ph); c.globalAlpha = .22 + .42 * a; luDom(c, px * k, -py * k, r * (.75 + .35 * a) * k, col); });
  (x.mui0 || []).forEach(([px, py], j) => { const u = (t * .8 + ph + (j >> 1) * .31) % 1.9; if (u > .34 || (u * 18 | 0) % 2) return; c.globalAlpha = .95; luDom(c, px * k, -py * k, 6 * k, '#ffc030'); c.fillStyle = '#fff4c0'; c.fillRect(px * k, -py * k - .7 * k, 13 * k, 1.4 * k); });
  (x.ra || []).forEach(([px, py, r], j) => { const a = t * 3 + j * 2; c.globalAlpha = .6; c.strokeStyle = '#6affc0'; c.lineWidth = Math.max(1, k * .9); c.beginPath(); c.ellipse(px * k, -py * k, r * k, r * .6 * k, 0, a, a + 1.5); c.stroke(); });
  c.restore();
}
// Gai lop, mat xich cua xe nhin tu tren: van toi sang chay trong khung banh theo quang duong da di
function luXeGai(c, x, k, pha) {
  const d = 5.2, le = ((pha * 7) % 1 + 1) % 1 * d;
  for (const [px, py, w, h] of x.gai) {
    c.save(); c.beginPath(); c.rect(px * k, py * k, w * k, h * k); c.clip();
    for (let u = le - d; u < w; u += d) { c.fillStyle = '#04050699'; c.fillRect((px + u) * k, py * k, d * .36 * k, h * k); c.fillStyle = '#d8dce438'; c.fillRect((px + u + d * .36) * k, py * k, d * .16 * k, h * k); }
    c.restore();
  }
}
// Trung don roi thi mang vet chay va khoi toi luc no: xe khong tu lanh lai (f.trung chi tang)
function luXeHong(c, f, m, k, t, it) {
  const n = Math.min(f.trung || 0, 5); if (!n || it > 1) return;
  for (let i = 0; i < n; i++) {
    const px = ((i * .61 + f.ph * .13) % 1 - .5) * m[4] * .6 * k, py = ((i * .37 + f.ph * .29) % 1 - .5) * m[5] * .4 * k;
    c.globalAlpha = 1; luKhoi(c, px, py, (10 + i) * k, '#000000'); luKhoi(c, px, py, (8 + i) * k, '#000000');
    if (i > 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8; luDom(c, px, py, (3.4 + 1.4 * Math.sin(t * 17 + i * 3)) * k, '#ff6a10'); c.restore(); }
    for (let j = 0; j < 2; j++) { const u = (t * .8 + j / 2 + i * .27) % 1; c.globalAlpha = .95 * (1 - u) * Math.min(1, u * 5); luKhoi(c, px - u * 30 * k, py - u * 16 * k, (7 + 15 * u) * k, '#161210'); }
  }
  c.globalAlpha = 1;
}
function luXeVe(c, f, img) {
  const sp = f.sp, s = lu.s, k = sp.len * s / 100, ten = luV(sp), m = LU_ANH[ten], x = LU_XE[ten], bay = LU_VUNG[luVg].xe === 'bay', gone = f.dead / .8, em = still(), it = luTiet(), t = em ? 0 : f.t;
  const pha = luXePha(x, f, t), spin = (f.hit > 0 && !f.dead ? Math.sin(f.t * 30) * (bay ? .05 : .025) * Math.min(1, f.hit * 4) : 0) + (bay ? gone * gone * 3 : 0), goc = (f.goc ?? f.a) + spin, co = 1 - gone * (bay ? .5 : .12);
  const nhin = LU_NHIN[ten], lat = nhin ? (Math.sign(Math.cos(f.goc ?? f.a)) !== nhin ? -1 : 1) : 1, xoay = nhin === undefined ? goc : spin; // hinh ngang (ld*): khong xoay theo huong boi, chi lat
  const dd = nhin === undefined ? 1 : -1; // mui ld* quay trai (x am): duoi o x duong; may bay khac giu nguyen
  const tu = x.xoay && !f.dead ? t * x.xoay : 0; // dia bay tu xoay
  c.save();
  if (gone) c.globalAlpha = gone < .5 ? 1 : 2 - gone * 2;
  c.translate(f.x, f.y);
  const bong = LU_CA[ten + 'b'];
  if (bong?.naturalWidth && !it) { // may bay: bong roi xa phia duoi; xe: bong sat gam
    const h = bay ? (16 + sp.len * .13) * s : (3 + sp.len * .014) * s, a = c.globalAlpha;
    c.save(); c.globalAlpha = a * (bay ? .34 : .65); c.translate(h * .7, h); c.rotate(xoay + tu); c.scale(co * lat, co); luKhung(c, bong, m, pha, k); c.restore();
  }
  c.rotate(xoay); c.scale(co * lat, co);
  if (!em && !gone && it < 2) {
    const chay = f.hz > .2; // xe dung thi het bui
    if (x.bui && chay) x.bui.forEach(([px, py], j) => { for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3 + j * .17) % 1, r = (5 + 13 * u) * k; c.globalAlpha = .5 * (1 - u); luKhoi(c, px * k - u * 30 * k, -py * k + Math.sin(u * 7 + j) * 4 * k, r, '#9a825c'); } c.globalAlpha = 1; });
    if (x.s) x.s.forEach(([px, py], j) => { for (let i = 0, n = it ? 2 : 3; i < n; i++) { const u = (t * .9 + i / n + j * .37) % 1, r = (4 + 12 * u) * k * (sp.len > 300 ? .7 : 1); c.globalAlpha = .6 * (1 - u) * Math.min(1, u * 6); luKhoi(c, px * k - u * 36 * k, -py * k + Math.sin(u * 5 + i) * 5 * k, r, bay ? '#4a5060' : '#3a3634'); } c.globalAlpha = 1; });
    if (bay && sp.m >= 45) { c.save(); c.globalAlpha = .2; c.strokeStyle = '#ffffff'; c.lineWidth = 1.6 * s; c.beginPath(); for (const z of [-1, 1]) { c.moveTo(dd * m[2] * k * .35, z * m[5] * k * .44); c.lineTo(dd * m[2] * k * 1.6, z * m[5] * k * .44); } c.stroke(); c.restore(); } // vet ngung dau canh
  }
  if (tu) c.rotate(tu);
  if (x.l && !gone) luXeLua(c, x, k, t, it, f.ph);
  const tron = (x.lap || !x.ban && f.hz * m[0] < 60) && m[0] > 1 && it < 2 && !f.dead; // dai 8 khung: hoa hai khung ke nhau nen hinh doi o moi khung man hinh (tru do hoa thap nhat)
  luXich(c, ten, k, f.pha);
  // Khung hong theo so lan trung (f.trung: 1 la khung dau, toi khung thu 7); bi ha thi chay het dai no tren chinh tep hong
  const hongH = LU_HONG.includes(ten) && LU_CA[ten + 'h'], hinh = hongH?.naturalWidth && (f.dead || f.trung > 0) ? hongH : img;
  const phaHinh = hinh === img ? pha : f.dead ? Math.min(gone, .999) : (Math.min(f.trung, 7) - 1) / 7 + .01;
  const vo = f.dead && LU_CA[ten + 'z'] && luTrumAnh(ten + 'z'); // xe tang ve lai: bi ha chay het dai vo rieng
  if (ten === 'ldxetang') img = luTrumAnh(hinh === img ? ten : ten + 'h'); const ve_ = ten === 'ldxetang' ? img : hinh;
  if (vo?.naturalWidth) luKhung(c, vo, LU_ANH[ten + 'z'], Math.min(gone, .999), k); else
  luKhung(c, ve_, m, phaHinh, k, 0, .7, 0, tron);
  const sang = vo?.naturalWidth ? 0 : luLoeTrung(f); if (sang) { const a = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * sang; luKhung(c, hinh, m, phaHinh, k); c.globalAlpha = a; c.globalCompositeOperation = 'source-over'; }
  if (x.gai) luXeGai(c, x, k, f.pha);
  if (x.ta && !it && !f.dead && img.naturalWidth) luXeTa(c, img, m, x, k, t, f.ph);
  luThap(c, ten, k, t + f.ph);
  luXeMon(c, ten, x, k, t, it, f.ph, !!f.dead);
  if (!gone) luQuatQuay(c, ten, k, em ? null : f.t);
  if (!gone && it < 2) { const a = c.globalAlpha; luXeDen(c, x, k, t, f.ph, m, bay); c.globalAlpha = a; }
  if (!gone) { if (!hongH) luXeHong(c, f, m, k, t, it); }
  if (!gone && !em && f.hit > 0 && sp.m >= 100 && it < 2) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const u = 1 - f.hit / .35, a = i * 2.4 + f.ph + (f.trung || 0); luDom(c, Math.cos(a) * m[4] * .3 * k + Math.cos(a * 3) * u * 20 * k, Math.sin(a) * m[5] * .25 * k, (9 - 7 * u) * k, '#ffa020'); } c.restore(); } // boss trung don: toe lua
  if (gone && sp.m >= 100) for (let i = 0; i < 6; i++) luDaiNo(c, 'no', LU_VUNG[luVg].thu, Math.cos(i * 2.4 + f.ph) * m[4] * .36 * k, Math.sin(i * 2.4 + f.ph) * m[5] * .3 * k, (15 + i % 3 * 6) * k, gone * 1.7 - i * .13); // trum no day chuyen
  if (gone && bay) { for (let i = 0; i < 3; i++) { c.globalAlpha = (1 - gone) * .8; luKhoi(c, -dd * i * 16 * k, Math.sin(i * 9) * 8 * k, (14 + 6 * i) * k, '#2a2220'); } }
  c.restore();
}
// Lop troi song giua nen va muc tieu. Bau Troi Lua: ba tang may troi lech toc, ria troi chay, tia lua bay, chop phao cao xa, set. Chien Truong Thep: lua, cot khoi,
// den pha quet, tia dien, manh vo troi, no xa. Toan hinh nho ve san (luDom, luKhoi, luAnhVe) cho nhe; muc Vua bot mot nua, muc Nhe bo het, tat chuyen dong thi dung yen
const LU_LUADAT = [[.06, .24], [.92, .37], [.34, .8], [.78, .9]];
function luKhiTroi(c, t) {
  const { W, H, s } = lu, it = luTiet(); if (it > 1) return;
  if (still()) t = 1.3;
  const q = (i, k) => (i * k % 1 + 1) % 1, lap = (v, d) => ((v % d) + d) % d;
  c.save();
  if (LU_VUNG[luVg].xe === 'bay') {
    c.globalCompositeOperation = 'lighter'; // ria troi chay hai ben
    for (let i = 0; i < (it ? 2 : 4); i++) { c.globalAlpha = .2 + .07 * Math.sin(t * (1.3 + i * .4) + i * 2); luDom(c, i % 2 ? W : 0, H * (.2 + q(i, .37) * .75), (150 + 40 * (i % 3)) * s, i % 2 ? '#ff3a08' : '#ff7a10'); }
    c.globalCompositeOperation = 'source-over';
    for (let tang = 0; tang < (it ? 2 : 3); tang++) for (let i = 0; i < 3; i++) { // tang thap: nho, cham; tang cao: to, nhanh
      const R = (46 + tang * 30 + i * 11) * s, v = (10 + tang * tang * 17 + i * 3) * s, x = lap(q(i + tang * 3, .371) * W - t * v, W + 3 * R) - 1.5 * R, y = q(i + tang * 3 + 1, .618) * H;
      c.globalAlpha = .2 + tang * .03; luKhoi(c, x, y, R, ['#3a2030', '#c8603a', '#e8d0c8'][tang]); luKhoi(c, x + R * .9, y + R * .2, R * .7, ['#241420', '#8a3a2a', '#b8a8b0'][tang]);
    }
    for (let i = 0; i < (it ? 1 : 3); i++) { // chop phao cao xa: loe roi dong lai dum khoi den
      const u = (t * .55 + i * .37) % 1, n = Math.floor(t * .55 + i * .37) + i * 7, x = q(n, .618) * W, y = q(n, .381) * H * .85;
      c.globalAlpha = .5 * (1 - u); luKhoi(c, x, y, (10 + 22 * u) * s, '#141014');
      if (u < .2) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u * 5; luDom(c, x, y, (14 + 60 * u) * s, '#ffa030'); c.globalCompositeOperation = 'source-over'; }
    }
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .85;
    for (let i = 0; i < (it ? 8 : 18); i++) { const u = (t * (.07 + i % 5 * .018) + i * .137) % 1; luDom(c, lap(q(i, .618) * W - u * 90 * s + Math.sin(t * 2 + i) * 10 * s, W), H * (1 - u), (2 + i % 3) * s, i % 3 ? '#ff8a30' : '#ffd070'); }
    const set = t % 5.3; if (set < .22 && !it) { const n = Math.floor(t / 5.3); luXeSet(c, q(n, .618) * W, 0, q(n, .618) * W + (q(n, .29) - .5) * W * .4, H * (.25 + q(n, .53) * .3), n, s, '#b8d8ff'); }
  } else {
    const lua = LU_LUADAT.slice(0, it ? 2 : 4);
    for (const [px, py] of lua) for (let i = 0; i < (it ? 3 : 5); i++) { const u = (t * .16 + i / 5 + px) % 1; c.globalAlpha = .75 * (1 - u) * Math.min(1, u * 5); luKhoi(c, px * W + u * 70 * s, py * H - u * 110 * s, (22 + 56 * u) * s, '#0c0a08'); }
    c.globalCompositeOperation = 'lighter';
    for (const [px, py] of lua) for (let i = 0; i < 3; i++) { const u = (t * 1.7 + i / 3 + px * 7) % 1; c.globalAlpha = .75 * (1 - u); luDom(c, px * W + Math.sin(t * 9 + i * 2) * 5 * s, py * H - u * 24 * s, (26 - 18 * u) * s, i ? '#ff6a10' : '#ffb030'); }
    c.globalAlpha = .8; for (let i = 0; i < (it ? 6 : 14); i++) { const u = (t * (.09 + i % 4 * .02) + i * .137) % 1; luDom(c, q(i, .618) * W + Math.sin(t + i) * 14 * s, H * (1 - u), (2 + i % 3) * s, '#ffb050'); }
    const den = luAnhVe('denpha', 256, 128, 2, 64, g => { const d = g.createLinearGradient(0, 0, 254, 0); d.addColorStop(0, '#fff2c0aa'); d.addColorStop(1, '#fff2c000'); g.fillStyle = d; g.beginPath(); g.moveTo(0, -3); g.lineTo(254, -60); g.lineTo(254, 60); g.lineTo(0, 3); g.fill(); });
    for (let i = 0; i < (it ? 1 : 2); i++) { c.save(); c.translate(i ? W : 0, H * (i ? .12 : .62)); c.rotate((i ? Math.PI : 0) + Math.sin(t * (.42 + i * .13) + i * 2) * .6); c.globalAlpha = .3; const L = Math.min(W, H) * .75; c.drawImage(den, 0, -L / 4, L, L / 2); c.restore(); }
    const dien = t % 1.9; if (dien < .25 && !it) { const n = Math.floor(t / 1.9), px = q(n, .618) * W, py = q(n, .381) * H; luXeSet(c, px, py, px + (q(n, .29) - .5) * 150 * s, py + (q(n, .53) - .5) * 150 * s, n + Math.floor(t * 20), s, '#80e0ff'); }
    for (let i = 0; i < (it ? 1 : 2); i++) { // no xa: chop sang, vong ap luc, dum khoi
      const u = (t * .38 + i * .53) % 1, n = Math.floor(t * .38 + i * .53) + i * 11, x = q(n, .618) * W, y = q(n, .755) * H;
      if (u < .45) { c.globalAlpha = .8 * (1 - u / .45); luDom(c, x, y, (20 + 80 * u) * s, '#ff8a20'); c.strokeStyle = '#ffd0a0'; c.lineWidth = 2 * s; c.globalAlpha *= .5; c.beginPath(); c.arc(x, y, (8 + 130 * u) * s, 0, 7); c.stroke(); }
    }
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#16100a';
    for (let i = 0; i < (it ? 5 : 12); i++) { // manh vo, giay cuon theo gio nong
      const v = (26 + i * 13 % 31) * s, x = lap(q(i, .618) * W + t * v, W + 20) - 10, y = lap(q(i, .377) * H - t * v * .35, H), r = (2 + i % 4) * s, g = t * (2 + i % 3) + i;
      c.globalAlpha = .7; c.beginPath(); c.moveTo(x + Math.cos(g) * r, y + Math.sin(g) * r); c.lineTo(x + Math.cos(g + 2.2) * r * 1.6, y + Math.sin(g + 2.2) * r); c.lineTo(x + Math.cos(g + 4.1) * r, y + Math.sin(g + 4.1) * r * 1.5); c.fill();
    }
  }
  c.restore();
}
// Tia set gay khuc giua hai diem, hinh theo so hat
function luXeSet(c, x0, y0, x1, y1, hat, s, mau) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i <= 8; i++) { const u = i / 8, d = i < 8 ? Math.sin(hat * 13.7 + i * 5.3) * 18 * s : 0; c.lineTo(x0 + (x1 - x0) * u + d, y0 + (y1 - y0) * u + d * .4); }
  c.strokeStyle = mau; c.globalAlpha = .35; c.lineWidth = 6 * s; c.stroke(); c.globalAlpha = .9; c.lineWidth = 1.6 * s; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
}
/*LIVE:const luXeVe = () => {}, luThap = luXeVe, luKhiTroi = luXeVe;
}*/// Hinh cua ky nang: don danh va ho tro
function luFx(c, e) {
  const s = lu.s, { W, H } = lu, u = e.t / e.song, mo = Math.min(1, (1 - u) * 3), T = lu.T;
  c.save(); c.globalAlpha = Math.max(0, mo);
  if (e.k === 'dai') { // tam luoi vet quet ngang
    const x = -.25 * W + Math.min(1, u * 1.35) * W * 1.5, h = e.r * 1.25, wd = W * .24;
    c.save(); c.beginPath(); c.moveTo(x, e.y - h); c.quadraticCurveTo(x + wd * .5, e.y, x, e.y + h); c.lineTo(x - wd, e.y + h * .5); c.lineTo(x - wd, e.y - h * .5); c.closePath(); c.fillStyle = '#2a9ad845'; c.fill(); c.clip(); c.beginPath();
    for (let i = -wd - h * 2; i < wd; i += 18 * s) { c.moveTo(x + i, e.y - h); c.lineTo(x + i + h * 2, e.y + h); c.moveTo(x + i + h * 2, e.y - h); c.lineTo(x + i, e.y + h); }
    c.strokeStyle = '#e8d8b0d0'; c.lineWidth = 1.6 * s; c.stroke(); c.restore();
    luNet2(c, `M${x} ${e.y - h}Q${x + wd * .5} ${e.y} ${x} ${e.y + h}`, '#8a6a30', 7 * s); for (let i = 0; i <= 6; i++) { const v = i / 6; luO(c, x + wd * v * (1 - v), e.y - h + 2 * h * v, 7 * s, 7 * s, i % 2 ? '#ff8a2a' : '#c8d4de'); }
    for (const z of [-1, 1]) luNet2(c, `M${x - wd} ${e.y + z * h * .5}L-10 ${e.y + z * h * .8}M${x} ${e.y + z * h}L${x - wd} ${e.y + z * h * .5}`, '#d8c49a', 3 * s);
  } else if (e.k === 'loi') { // loi long giang set
    c.globalCompositeOperation = 'lighter';
    if (u < .25) { c.fillStyle = '#ffe07a'; c.globalAlpha = .4 * (1 - u * 4); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    c.globalAlpha = Math.max(0, mo) * (Math.floor(e.t * 22) % 3 ? 1 : .55);
    e.p.forEach(([x, y], i) => { luSet(c, x + Math.sin(i * 7) * 90 * s, -20, x, y, 46 * s, i * 3 + Math.floor(e.t * 16), '#ffc020', 5 * s); luDom(c, x, y, (70 - 30 * u) * s, '#ffb020'); });
  } else if (e.k === 'mua') { // lao bang roi tu tren xuong
    const p = e.p.concat(Array.from({ length: 12 }, (_, i) => [e.x + Math.cos(i * 2.4) * e.r * Math.sqrt((i + 1) / 13), e.y + Math.sin(i * 2.4) * e.r * Math.sqrt((i + 1) / 13)]));
    p.forEach(([x, y], i) => {
      const v = (u - i % 6 * .045) * 3.2; if (v < 0) return;
      if (v < 1) { const h = (1 - v * v) * (y + 120 * s), px = x + h * .28, py = y - h; luNet2(c, `M${px + 20 * s} ${py - 72 * s}L${px} ${py}`, '#bfeeff80', 7 * s); luDg(c, [px, py, px + 2 * s, py - 34 * s, px + 19 * s, py - 66 * s, px + 16 * s, py - 28 * s], '#dff8ff', '#5ac0f0', 2); }
      else luTrung(c, x, y, 36 * s, Math.min(1, (v - 1) / 1.8), false, i);
    });
  } else if (e.k === 'chai') { // chai bay tu sung, bung tron roi tum lai
    const g = luGun(), bay = Math.min(1, u * 3), x = g.x + (e.x - g.x) * bay, y = g.y + (e.y - g.y) * bay - Math.sin(bay * Math.PI) * 90 * s, R = e.r * (.15 + .85 * bay) * (u > .6 ? 1 - (u - .6) * 1.4 : 1);
    luNet2(c, `M${g.x} ${g.y - 40 * s}Q${(g.x + x) / 2} ${(g.y + y) / 2 + 30 * s} ${x} ${y}`, '#d8b878', 3 * s);
    c.translate(x, y); c.rotate(u * 2.2);
    c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * .3927; c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); for (const v of [.3, .55, .8, 1]) { c.moveTo(Math.cos(a) * R * v, Math.sin(a) * R * v); c.quadraticCurveTo(Math.cos(a + .196) * R * v * .9, Math.sin(a + .196) * R * v * .9, Math.cos(a + .3927) * R * v, Math.sin(a + .3927) * R * v); } }
    c.strokeStyle = '#f4e4bcd0'; c.lineWidth = 1.7 * s; c.stroke(); for (let i = 0; i < 16; i++) luO(c, Math.cos(i * .3927) * R, Math.sin(i * .3927) * R, 5 * s, 5 * s, '#9aa4ae');
  } else if (e.k === 'chim') { // bom chim: hai thung thuoc roi xuong roi no nuoc
    const v = Math.min(1, u * 4.5), R = e.r, n = (u - .22) / .78;
    if (v < 1) for (const z of [-1, 1]) { c.save(); c.translate(e.x + z * R * .28, e.y - (1 - v * v) * (e.y + 60 * s)); c.rotate(z * v * 5); luNong(c, 0, 24 * s, -24 * s, 17 * s, 'thep'); for (const y of [16, 0, -16]) luNong(c, 0, (y + 3) * s, (y - 3) * s, 19 * s, 'dong'); c.restore(); }
    if (n > 0) {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, 1 - n) ** 1.4; for (const z of [-1, 1]) luDom(c, e.x + z * R * .28, e.y, R * (.7 + n * .7), '#ff6a1a'); luDom(c, e.x, e.y, R * (.9 - n * .4), '#ffe0a0'); c.restore();
      for (let i = 0; i < 3; i++) { const w = Math.min(1, n * 1.5 - i * .16); if (w <= 0 || w >= 1) continue; c.globalAlpha = 1 - w; c.beginPath(); c.arc(e.x, e.y, R * (.25 + w), 0, 7); c.strokeStyle = i ? '#ffb060' : '#ffffff'; c.lineWidth = (12 - i * 3) * s * (1 - w) + 1; c.stroke(); }
      c.globalAlpha = Math.max(0, 1 - n); for (let i = 0; i < 22; i++) { const a = i * 2.4, d = R * (.3 + (i * 7 % 17) / 17 * .9) * Math.min(1, n * 2), r = (4 + i * 5 % 9) * s; luO(c, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d - n * 40 * s, r, r, i % 3 ? '#d8f4ffa0' : '#ffb060c0'); }
    }
  } else if (e.k === 'tia') { // tia diet tu nong
    const g = luGun(), a = Math.atan2(e.y - g.y, e.x - g.x), L = Math.hypot(W, H), x0 = g.x + Math.cos(a) * 60 * s, y0 = g.y + Math.sin(a) * 60 * s, x1 = g.x + Math.cos(a) * L, y1 = g.y + Math.sin(a) * L, to = Math.min(1, u * 8) * (1 - u * .5);
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const [w, m] of [[84, '#6a20ff40'], [46, '#d030ff90'], [22, '#ff8af0'], [9, '#ffffff']]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = m; c.lineWidth = w * s * to * (1 + .12 * Math.sin(T * 50)); c.stroke(); }
    for (let i = 0; i < 2; i++) luSet(c, x0, y0, x1, y1, 52 * s, i * 5 + Math.floor(e.t * 20), '#b060ff', 2.4 * s);
    luDom(c, x0, y0, 70 * s * to, '#d040ff'); for (const [x, y] of e.p) luDom(c, x, y, 54 * s * to, '#ff60e0');
  } else if (e.k === 'song' || e.k === 'no') { // vong lan cua sonar, tran hai, xung dien
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const v = u * 1.6 - i * .22; if (v <= 0 || v >= 1) continue; c.globalAlpha = 1 - v; c.beginPath(); c.arc(e.x, e.y, v * Math.hypot(W, H) * .7, 0, 7); c.strokeStyle = e.mau; c.lineWidth = (12 - i * 3) * s; c.stroke(); }
  } else {
    const R = 46 * s, p = 1 + .08 * Math.sin(T * 6);
    if (e.k === 'den') { // den cau dem tha xuong
      luNet2(c, `M${e.x} 0V${e.y - 22 * s}`, '#20262e', 3 * s); c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, e.x, e.y, R * 3 * p, '#ffc83a'); luDom(c, e.x, e.y, R, '#fff0b0'); c.restore();
      luDg(c, [e.x - 20 * s, e.y - 24 * s, e.x + 20 * s, e.y - 24 * s, e.x + 11 * s, e.y - 6 * s, e.x - 11 * s, e.y - 6 * s], '#2a323c'); luO(c, e.x, e.y + 4 * s, 10 * s, 13 * s, '#fffbe0');
    } else if (e.k === 'den' && LU_VUNG[luVg].xe) { // phao sang: qua cau lua do treo du, khoi boc len
      c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, e.x, e.y, R * 3.4 * p, e.mau); luDom(c, e.x, e.y, R * .9, '#fff2e0'); for (let i = 0; i < 10; i++) { const a = i * 2.4 + T * 5, d = R * (.4 + (T * 1.7 + i * .31) % 1); luDom(c, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 6 * s, '#ffd080'); } c.restore();
      c.globalAlpha *= .4; for (let i = 1; i < 6; i++) luKhoi(c, e.x + Math.sin(T + i) * 6 * s, e.y - i * 22 * s - (T * 30 % 22) * s, (16 + i * 7) * s, '#8a8a94');
    } else if (e.k === 'hut' && luVg === 'longcung') { // long chau
      c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, e.x, e.y, R * 2.6 * p, '#20e0a0'); for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(e.x, e.y, R * 1.7, R * .6, T * (i ? -2 : 2), 0, 5); c.strokeStyle = '#ffe890'; c.lineWidth = 3 * s; c.stroke(); } c.restore(); luNgoc(c, e.x, e.y, R * .55 * p, '#10b890', '#d8fff0');
    } else if (e.k === 'hut') { // ho xoay
      c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, e.x, e.y, R * 2.8, '#5a20d0'); c.restore();
      c.translate(e.x, e.y); c.rotate(-T * 4); for (let i = 0; i < 4; i++) { c.rotate(1.571); c.beginPath(); for (let j = 0; j <= 14; j++) { const d = R * (.45 + j * .18), a = j * .24; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.strokeStyle = i % 2 ? '#c89aff' : '#5ac8ff'; c.lineWidth = 3 * s; c.stroke(); } luO(c, 0, 0, R * .6, R * .6, '#02010a'); c.beginPath(); c.arc(0, 0, R * .6, 0, 7); c.strokeStyle = '#e0c8ff'; c.lineWidth = 2.5 * s; c.stroke();
    } else if (e.k === 'ho') { // ho bang nut ra
      const v = Math.min(1, e.t * 3);
      c.beginPath(); c.ellipse(e.x, e.y, R * 1.5 * v, R * .8 * v, 0, 0, 7); c.fillStyle = '#04283ecc'; c.fill(); c.strokeStyle = '#eafcff'; c.lineWidth = 5 * s; c.stroke();
      for (let i = 0; i < 9; i++) { const a = i * .698; luSet(c, e.x + Math.cos(a) * R * 1.4 * v, e.y + Math.sin(a) * R * .76 * v, e.x + Math.cos(a) * R * 2.7 * v, e.y + Math.sin(a) * R * 1.6 * v, 16 * s, i, '#8ad8ff', 1.8 * s); }
    } else if (e.k === 'mau') { // vet mau loang goi quai toi
      const v = Math.min(1, e.t * .9); for (let i = 0; i < 9; i++) { const a = i * 2.4 + T * .15, d = R * (.3 + i * .24) * v; c.globalAlpha = Math.max(0, mo) * .5; luKhoi(c, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * .75, R * (1.1 + .8 * v - i * .06), i % 2 ? '#d01020' : '#7a0014'); }
      c.globalAlpha = Math.max(0, mo) * (1 - v * .6); luO(c, e.x, e.y, 15 * s, 11 * s, '#e8303a', 0, .4); luO(c, e.x - 4 * s, e.y - 3 * s, 6 * s, 4 * s, '#ff9a90', 0, .4);
    } else if (e.k === 'cam') { // cam rai xuong mat nuoc
      for (let i = 0; i < 46; i++) { const v = Math.min(1, Math.max(0, e.t * 1.8 - i % 9 * .08)); if (!v) continue; const a = i * 2.4, d = Math.sqrt(i / 46) * R * 2.4, x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * .7 - (1 - v) * 130 * s; luO(c, x, y, 3.4 * s, 3 * s, i % 3 ? '#d8a050' : '#f0c880'); if (v >= 1 && i % 5 === 0) { const q = (e.t * 1.4 + i * .13) % 1; c.beginPath(); c.ellipse(x, y, q * 20 * s, q * 11 * s, 0, 0, 7); c.strokeStyle = `rgba(230,245,255,${.6 * (1 - q)})`; c.lineWidth = 1.5; c.stroke(); } }
    }
  }
  c.restore();
}
// Vao ban: quang sang duoi sung nguoi choi, mui ten va chu. Tat sau LU_VT giay hoac khi ban vien dau
const LU_VT = 6;
function luViTri(c, tren) {
  const q = lu.vt, g = luGun(), s = Math.max(.8, lu.s), em = still(), t = em ? 0 : q.t; c.save();
  c.globalAlpha = Math.max(0, Math.min(1, q.t * 4, (LU_VT - q.t) / .35)); c.translate(g.x, g.y);
  if (!tren) { // quang va hai vong lan
    c.globalCompositeOperation = 'lighter'; const a = c.globalAlpha; luDom(c, 0, 0, 170 * lu.s, '#ffc040');
    for (let i = 0; i < 2; i++) { const v = em ? .35 + i * .4 : (t * .7 + i * .5) % 1; c.globalAlpha = a * (1 - v) * .9; c.strokeStyle = '#ffe9a0'; c.lineWidth = 3.5 * s; c.beginPath(); c.arc(0, 0, (78 + 62 * v) * lu.s, 0, 7); c.stroke(); }
  } else {
    // man thap: ha mui ten va chu xuong de khong chui duoi o chon sanh (cao toi 48px)
    const k = s, y = Math.max(-100 * lu.s - 6, 66 + 60 * k - g.y) + Math.sin(t * 5) * 7 * s;
    const p = new Path2D(`M0 ${y}L${-20 * k} ${y - 22 * k}H${-9 * k}V${y - 42 * k}H${9 * k}V${y - 22 * k}H${20 * k}Z`), m = c.createLinearGradient(0, y - 42 * k, 0, y);
    m.addColorStop(0, '#fff6c8'); m.addColorStop(.5, '#ffc030'); m.addColorStop(1, '#ff6a10'); c.lineJoin = 'round'; c.strokeStyle = '#3a1400'; c.lineWidth = 6 * k; c.stroke(p); c.fillStyle = m; c.fill(p);
    luSo(c, 'Vị trí của bạn', 0, y - 60 * k, 24 * k);
  }
  c.restore();
}
function luCannon(c) {
  const g = luGun(), s = lu.s, bac = luBac(luBet), q = luCapBac(bac), co = LU_CO[bac], [col, sang] = LU_MUC[bac], D = Math.min(co.d * s, lu.H * .52 * co.d / 210) * 1.1, B = Math.min(co.de * s, lu.H * .38 * co.de / 156), t = still() ? 0 : lu.T;
  c.save(); c.translate(g.x, g.y);
  luO(c, 4 * s, 12 * s, 68 * s, 62 * s, '#02061a80');
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = ([0, .24, .42, .68][q] + (q ? .06 * Math.sin(lu.T * 2) : 0))/*{DEV*/ * (luHinhRieng('q', bac) ? .4 : 1)/*LIVE:}*/; luDom(c, 0, 0, [70, 96, 128, 176][q] * s, col);
  if (lu.nhan > 0 || lu.nang > 0) { c.globalAlpha = Math.min(1, lu.nhan * .5 + lu.nang); luDom(c, 0, 0, (95 + 60 * lu.nang) * s, lu.nang > 0 ? col : '#ffd040'); }
  c.restore();
  const de = luDeAnh(!q); c.drawImage(de, -B / 2, -B / 2, B, B);
  if (/*{DEV*/!luQuang(c, bac, D) && /*LIVE:}*/q > 1 && luTiet() < 2) { // hao quang quay duoi sung: bac 2 mot vong vang, bac 3 hai vong nguoc chieu va tia set quanh de
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [m, R, v, a] of q > 2 ? [['#ff1e6a', 148, .7, .6], ['#ffc23a', 112, -1.1, .55]] : [['#ffb01a', 108, .5, .4]]) { c.save(); c.globalAlpha = a; c.rotate(t * v); c.drawImage(luTia(m), -R * s, -R * s, R * 2 * s, R * 2 * s); c.restore(); }
    if (q > 2) for (let i = 0; i < 4; i++) { const g1 = t * 2.4 + i * 1.571, g2 = g1 + 1.1, R = 98 * s; luSet(c, Math.cos(g1) * R, Math.sin(g1) * R, Math.cos(g2) * R, Math.sin(g2) * R, 20 * s, Math.floor(lu.T * 14) + i, i % 2 ? '#ff3a90' : '#a040ff', 2.4 * s); }
    c.restore();
  }
  c.save(); c.rotate(lu.ang + Math.PI / 2); c.translate(0, /*{DEV*/still() ? 0 : LU_VUNG[luVg].xe ? luGiatXe(lu.kick) * (10 + co.giat * .5) * s : lu.kick * Math.max(10, co.giat) * s/*LIVE:lu.kick * co.giat * s}*/);
  const to = (lu.phao ? 1.2 : 1) + .12 * Math.sin(Math.min(1, lu.nang) * Math.PI); c.scale(to, to);
  c.drawImage(luSungAnh(bac), -D / 2, -D / 2, D, D);
  if (lu.phao) c.drawImage(luPhaoAnh(), -D * .46, -D * .46, D * .92, D * .92);
  if (lu.loe > 0) { // loe nong: bac cao to hon han, co sao va vong lua
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = lu.loe; const y = -D * .43, R = (10 + co.giat * 2.3) * s * (1.3 - lu.loe * .3);
    luDom(c, 0, y, R, col); luDom(c, 0, y, R * .42, '#ffffff'); if (q > 1) luSao(c, 0, y, R * 1.25);
    if (q > 2) { const z = R * 1.1; c.drawImage(luNoAnh(3, bac), -z / 2, y - z / 2, z, z); c.strokeStyle = sang; c.lineWidth = 4 * s * lu.loe; c.beginPath(); c.arc(0, y, R * (1.6 - lu.loe * .6), 0, 7); c.stroke(); }
  }
  /*{DEV*/if (LU_VUNG[luVg].xe) luXeChop(c, D, bac);
  /*LIVE:}*/c.restore();
  // bien so: ve lai phan duoi cua de de nam tren sung
  c.save(); c.beginPath(); c.rect(-B * .2, B * .2, B * .4, B * .22); c.clip(); c.drawImage(de, -B / 2, -B / 2, B, B); c.restore();
  luSo(c, luNhan(luGia(luBet, lu.phao)), 0, B * .31, 19 * s); c.restore();
}
/*{DEV*/// Thap phao xe, may bay: giat lui het co trong 0,05s roi hoi ve (k chay 1 -> 0, moi giay giam 6)
const luGiatXe = k => k > .7 ? (1 - k) / .3 : k / .7;
/*LIVE:}*/// Sung may: cung bo sung cua tro, thu nho, ghi ro ten "May"; hai sung tren quay nguoc xuong
function luMayVe(c) {
  const s = lu.s, de = luDeAnh(false, false);
  lu.may.forEach((m, i) => {
    const tren = m.y < lu.H / 2, B = 96 * s, D = /*{DEV*/[104, 116, 130, 142][luCap(m.bet || luSanh().muc[0])] * s/*LIVE:[104, 116, 130, 142][m.q] * s}*/, d = m.x < lu.W / 2 ? 1 : -1;
    c.save(); c.translate(m.x, m.y);
    c.save(); if (tren) c.rotate(Math.PI); c.drawImage(de, -B / 2, -B / 2, B, B); c.restore(); /*{DEV*/luQuang(c, luBac(m.bet || luSanh().muc[0]), D); /*LIVE:}*/c.save(); c.rotate(m.ang + Math.PI / 2); c.translate(0, /*{DEV*/LU_VUNG[luVg].xe ? luGiatXe(m.giat) * 10 * s : /*LIVE:}*/m.giat * 7 * s); c.drawImage(luSungAnh(/*{DEV*/luBac(m.bet || luSanh().muc[0])/*LIVE:m.q * 2}*/, false), -D / 2, -D / 2, D, D); c.restore();
    const z = Math.max(11, 13 * s), y = tren ? -m.y + z * .85 : lu.H - m.y - z * .85, x = tren ? d * (B * .5 + z * 2.6) : 0, chu = tren ? `${m.ten} · ${fmt(m.diem)}` : m.ten; c.font = `800 ${z}px 'Baloo 2',sans-serif`; const w = c.measureText?.(chu)?.width + z || 60;
    const xx = tren ? d * (B * .45 + w / 2) : 0; c.beginPath(); c.roundRect(xx - w / 2, y - z * .75, w, z * 1.5, z * .75); c.fillStyle = '#12032ed0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = LU_MAU[i % 3]; c.stroke(); luText(c, chu, xx, y + 1, z * .92, '#fff');
    c.restore();
  });
}
// Con dang khoa; khong khoa thi con duoi con tro hay ngon tay; ngam bang phim hoac tu ban thi con dau tien tren duong dan. Dang ngam bom thi thoi, bom co hinh rieng
function luNgamCa() {
  if (lu.ngam) return null;
  if (lu.khoa && luSong(lu.muc)) return lu.muc;
  if (lu.tro) return lu.fish.filter(f => luSong(f) && luTouch(f, lu.tro.x, lu.tro.y)).sort((a, b) => b.sp.m - a.sp.m)[0] || null;
  if (!lu.phim && !lu.key && !lu.tu) return null;
  const g = luGun(), b = 14 * lu.s, u = Math.cos(lu.ang) * b, v = Math.sin(lu.ang) * b, ds = lu.fish.filter(luSong);
  for (let x = g.x + u * 3, y = g.y + v * 3; x > 0 && x < lu.W && y > 0; x += u, y += v) { const f = ds.find(f => luTouch(f, x, y)); if (f) return f; }
  return null;
}
function luNgamVe(c, f) { // vong ngam quanh con dang khoa va day cham tu sung toi
  const s = lu.s, g = luGun(), r = Math.max(30 * s, f.sp.len * s * .42), q = still() ? 0 : lu.T; c.save();
  c.strokeStyle = '#ff3a4ab0'; c.lineWidth = 3 * s; c.setLineDash?.([4 * s, 9 * s]); c.lineDashOffset = -q * 40; c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(f.x, f.y); c.stroke(); c.setLineDash?.([]);
  c.translate(f.x, f.y); c.rotate(q * .8); for (const [m, w] of [['#4a0010', 6], ['#ff4a5a', 3]]) { c.strokeStyle = m; c.lineWidth = w * s; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * 1.571 + .25, i * 1.571 + 1.32); c.stroke(); c.beginPath(); c.moveTo(Math.cos(i * 1.571) * r * .82, Math.sin(i * 1.571) * r * .82); c.lineTo(Math.cos(i * 1.571) * r * 1.16, Math.sin(i * 1.571) * r * 1.16); c.stroke(); } }
  c.restore();
}
function luBomVe(c) { // dang ngam: ve vung danh theo kieu, ghi ro so con va so chip se tru
  const { x, y } = lu.ngam, s = lu.s, k = luKn().bom, r = (k.r || 0) * s, ds = luBomCa(x, y); c.save(); c.beginPath();
  if (k.kieu === 'dai') c.rect(-10, y - r, lu.W + 20, r * 2);
  else if (k.kieu === 'tia') { const g = luGun(), a = Math.atan2(y - g.y, x - g.x), L = Math.hypot(lu.W, lu.H), u = Math.cos(a), v = Math.sin(a); c.moveTo(g.x - v * r, g.y + u * r); c.lineTo(g.x + u * L - v * r, g.y + v * L + u * r); c.lineTo(g.x + u * L + v * r, g.y + v * L - u * r); c.lineTo(g.x + v * r, g.y - u * r); c.closePath(); }
  else if (k.kieu !== 'loi') c.arc(x, y, r, 0, 7);
  c.fillStyle = k.mau + '30'; c.fill(); c.strokeStyle = k.mau; c.lineWidth = 3; c.setLineDash?.([10, 7]); c.lineDashOffset = -lu.T * 30; c.stroke(); c.setLineDash?.([]);
  for (const f of ds) { const R = k.kieu === 'loi' ? Math.max(24 * s, f.sp.len * s * .3) : 9 * s; c.beginPath(); c.arc(f.x, f.y, R, 0, 7); c.lineWidth = 3 * s; if (k.kieu === 'loi') { c.strokeStyle = k.mau; c.stroke(); } else { c.fillStyle = k.mau + 'd0'; c.fill(); } }
  const tx = k.kieu === 'dai' || k.kieu === 'loi' ? lu.W / 2 : x, ty = k.kieu === 'loi' ? lu.H * .16 : k.kieu === 'tia' ? y - 30 * s : y - r - 14 * s;
  luSo(c, `${ds.length} con, ${fmt(ds.length * luBet)} chip`, luClamp(tx, 90, lu.W - 90), Math.max(20, ty), 20 * Math.max(.85, s)); c.restore();
}
function luBangVe(c) { // man khong che, moi kieu mot ve
  const { W, H, s, T } = lu, k = luKn().bang, a = Math.min(1, lu.bang * 2, (k.dai - lu.bang) * 4 + .2); c.save(); c.globalAlpha = a;
  const vien = (r0, m1, m2) => { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * r0, W / 2, H / 2, Math.hypot(W, H) * .56); g.addColorStop(0, m1 + '00'); g.addColorStop(.6, m1 + '40'); g.addColorStop(1, m2); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  if (luVg === 'bangcuc') {
    vien(.25, '#a8eaff', '#f0fdffd8');
    c.strokeStyle = '#ffffffd0'; c.lineWidth = 2 * s; c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const p = i * .618 % 1 * 2 * (W + H), x = p < W ? p : p < W + H ? W : p < 2 * W + H ? 2 * W + H - p : 0, y = p < W ? 0 : p < W + H ? p - W : p < 2 * W + H ? H : 2 * (W + H) - p, r = (16 + i * 7 % 22) * s; c.beginPath(); for (let j = 0; j < 6; j++) { const b = j * 1.047 + i, u = Math.cos(b), v = Math.sin(b); c.moveTo(x, y); c.lineTo(x + u * r, y + v * r); for (const z of [-.6, .6]) { c.moveTo(x + u * r * .6, y + v * r * .6); c.lineTo(x + u * r * .6 + Math.cos(b + z) * r * .3, y + v * r * .6 + Math.sin(b + z) * r * .3); } } c.stroke(); }
    for (let i = 0; i < 90; i++) luO(c, (i * 97 + T * (420 + i % 7 * 40)) % (W + 40) - 20, (i * 53 + T * (90 + i % 5 * 22)) % H, (3 + i % 4) * s, (1 + i % 3 * .5) * s, '#ffffffc0', 0, .2);
  } else if (luVg === 'longcung') { // an tran hai xoay giua man
    vien(.3, '#ffc830', '#8a5a00b0'); c.translate(W / 2, H * .46); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .7;
    const R = Math.min(W, H) * .4;
    for (const [v, n, tg] of [[1, 8, .3], [.66, 6, -.5]]) { c.save(); c.rotate(T * tg); c.strokeStyle = '#ffd860'; c.lineWidth = 3 * s; c.beginPath(); c.arc(0, 0, R * v, 0, 7); c.stroke(); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(Math.cos(i * 6.283 / n) * R * v * .9, Math.sin(i * 6.283 / n) * R * v * .9); c.stroke(); for (let i = 0; i < n; i++) { c.save(); c.rotate(i * 6.283 / n); c.fillStyle = '#ffe890'; for (let j = 0; j < 3; j++) c.fillRect(-13 * s, -R * v - (8 + j * 7) * s, 26 * s, 3.5 * s); c.restore(); } c.restore(); }
    c.setTransform(lu.d, 0, 0, lu.d, 0, 0); c.globalAlpha = a; c.globalCompositeOperation = 'source-over';
  } else if (luVg === 'vucsau' || LU_VUNG[luVg].xe) { // dien giat tren tung con ca
    vien(.35, k.mau, LU_VUNG[luVg].xe ? k.mau + '60' : '#2a0a70c0'); c.globalCompositeOperation = 'lighter';
    for (const f of lu.fish) if (luSong(f)) { const r = f.sp.len * s * .36, n = Math.floor(T * 14) + f.t; for (let i = 0; i < 3; i++) luSet(c, f.x + Math.cos(n + i * 2.1) * r, f.y + Math.sin(n * 1.3 + i * 2.1) * r * .6, f.x + Math.cos(n + i * 2.1 + 2.4) * r, f.y + Math.sin(n + i * 4) * r * .6, 18 * s, n + i, '#8a5aff', 1.7 * s); }
    c.globalCompositeOperation = 'source-over';
  } else if (luVg === 'sanquai') { // xich neo cang tu mep man ghim tung con
    vien(.35, '#c85a20', '#2a0c04c0'); c.lineCap = 'round';
    for (const f of lu.fish) if (luSong(f)) for (const z of f.sp.m < 12 ? [0] : [-1, 1]) {
      const y1 = f.y < H / 2 ? -10 : H + 10, x1 = f.x + z * f.sp.len * s * .7 + (z ? 0 : 40 * s), k = Math.min(1, (luKn().bang.dai - lu.bang) * 4), x0 = x1 + (f.x + z * f.sp.len * s * .2 - x1) * k, y0 = y1 + (f.y - y1) * k, day = f.sp.m < 12 ? 4 : 7;
      c.setLineDash?.([]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x0, y0); c.strokeStyle = '#120a08'; c.lineWidth = (day + 4) * s; c.stroke(); c.setLineDash?.([day * 1.6 * s, day * 1.5 * s]); c.strokeStyle = '#c8ced6'; c.lineWidth = day * s; c.stroke(); c.lineDashOffset = day * 1.55 * s; c.strokeStyle = '#6a737e'; c.lineWidth = day * .5 * s; c.stroke(); c.lineDashOffset = 0;
      c.setLineDash?.([]); luO(c, x0, y0, day * 1.3 * s, day * 1.3 * s, '#ff8a3a'); luO(c, x0, y0, day * .6 * s, day * .6 * s, '#fff0c0');
    }
  } else if (luVg === 'mientay') { // nuoc rut: anh chieu am, gon song ngang
    vien(.2, '#ff9a30', '#7a3a08b0'); c.strokeStyle = '#ffe8c070'; c.lineWidth = 2 * s;
    for (let i = 0; i < 7; i++) { c.beginPath(); for (let x = 0; x <= W; x += 24) c.lineTo(x, H * (i + .5) / 7 + Math.sin(x * .025 + T * 2 + i) * 9 * s + (T * 18) % (H / 7)); c.stroke(); }
  } else { // sonar quet
    vien(.3, '#20e0a0', '#043a2ab0'); const g = luGun(), R = Math.hypot(W, H), g0 = -Math.PI + (T * 1.8) % Math.PI; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(g.x, g.y); c.arc(g.x, g.y, R, g0 - (i + 1) * .03, g0 - i * .03); c.fillStyle = '#20ffb0'; c.globalAlpha = a * .2 * (1 - i / 14); c.fill(); }
    c.globalAlpha = a * .5; c.strokeStyle = '#4affc0'; c.lineWidth = 1.5; for (let r = 90 * s; r < R; r += 90 * s) { c.beginPath(); c.arc(g.x, g.y, r, Math.PI, 0); c.stroke(); }
    for (const f of lu.fish) if (luSong(f)) { c.beginPath(); c.arc(f.x, f.y, Math.max(14 * s, f.sp.len * s * .28), 0, 7); c.stroke(); }
    c.globalCompositeOperation = 'source-over';
  }
  c.globalAlpha = a; if (!lu.ngam) luSo(c, `${k.ten} ${Math.ceil(lu.bang)}`, W / 2, H * .1, 22 * Math.max(.85, s)); c.restore();
}
function luDraw() {
  luPhuKhung++;
  const c = lu.c, { W, H, d, s, T } = lu, calm = still(), t = calm ? 0 : T;
  c.setTransform(d, 0, 0, d, 0, 0);
  if (lu.rung > 0 && !calm) c.translate(Math.sin(T * 70) * 9 * lu.rung * s, Math.cos(T * 83) * 9 * lu.rung * s);
  c.drawImage(lu.bg, 0, 0, W, H);
  if (LU_VUNG[luVg].xe) luKhiTroi(c, t);
  else if (lu.anhNen) luMangVe(c, t);
  else {
  if (luTiet() < 2) {
  c.save(); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = .28 + .08 * Math.sin(t * .7); c.drawImage(lu.rays, Math.sin(t * .25) * 24, 0, W, H);
  c.globalAlpha = .14 + .08 * Math.sin(t * .9 + 2); if (!luTiet()) c.drawImage(lu.rays, 40 - Math.sin(t * .18) * 40, 0, W * 1.1, H);
  c.restore();
  }
  luWeeds(c, t);
  }
  if (!calm && !LU_VUNG[luVg].xe) {
    c.strokeStyle = '#ffffff88'; c.lineWidth = 1.2; c.beginPath();
    for (const b of lu.bubbles) {
      const y = H - (b[1] * H + T * b[3]) % H, x = b[0] * W + Math.sin(T * 2 + b[2] * 3) * 4;
      c.moveTo(x + b[2], y); c.arc(x, y, b[2], 0, 7);
    }
    c.stroke();
    const dom = LU_VUNG[luVg].dom;
    if (dom) { c.save(); c.globalCompositeOperation = 'lighter'; for (const b of lu.bubbles) { c.globalAlpha = .35 + .3 * Math.sin(T * 1.7 + b[2] * 9); luDom(c, ((b[1] + T * b[3] / 9000) % 1) * W, b[0] * H + Math.sin(T * .6 + b[2] * 5) * 12, b[2] * 2.6 * s, dom); } c.restore(); }
  }
  if (lu.note) { c.globalAlpha = .35 * Math.min(1, lu.note.t * 2, (2.8 - lu.note.t) * 3); c.fillStyle = '#02061a'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  if (lu.bot?.length) { c.save(); c.strokeStyle = '#e8fbff'; c.lineWidth = 1.2 * s; for (const q of lu.bot) { c.globalAlpha = .7 * (1 - q.t / .8); c.beginPath(); c.arc(q.x, q.y - q.t * 22 * s, q.r * (1 + q.t), 0, 7); c.stroke(); } c.restore(); }
  lu.ngamCa = luNgamCa();
  for (const f of lu.fish) luFishDraw(c, f);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const f of lu.fish) if (f.dead && !(f.tre > 0)) { c.globalAlpha = 1 - f.dead / .8; luTrung(c, f.x, f.y, f.sp.len * s * .46, f.dead / .8, true, f.ph); }
  const moNet = n => Math.min(1, (1 - n.t / .6) * 1.6) * (n.mo || 1);
  for (const n of lu.nets) if (n.t >= 0) { c.globalAlpha = moNet(n) * [1, .8, .55, .35][n.q || 0]; luTrung(c, n.x, n.y, n.r, n.t / .6, n.got, n.x); }
  c.restore();
  let set = 2, day = 5; // vu no theo bac ve de binh thuong (khong cong sang) cho khoi trang man; chi vai vu moi nhat, tia set chi hai vu
  for (let i = lu.nets.length - 1; i >= 0 && day > 0; i--) { const n = lu.nets[i]; if (n.q && n.t >= 0) { day--; c.globalAlpha = moNet(n); luNoMuc(c, n.x, n.y, n.r, n.t / .6, n.q, n.x, n.q > 2 && set-- > 0, n.bac); } }
  c.globalAlpha = 1;
  /*{DEV*/if (LU_VUNG[luVg].xe) luXeNo(c);
  /*LIVE:}*/for (const n of lu.no) if (n.t >= 0) luNo(c, n);
/*{DEV*/  luRongSet(c);
/*LIVE:}*/  if (lu.chop > 0 && !calm) { c.globalAlpha = lu.chop * .3; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  { const g = luGun(), q = b => LU_CO[luBac(b.bet)].dan * s * (b.phao ? 1.45 : 1);
    for (const b of lu.shots) luDanVe(c, b, q(b), g);
    for (const b of lu.dan) { c.save(); c.globalAlpha = .75; luDanVe(c, b, .46 * s, b.m); c.restore(); }
  }
  if (lu.bang > 0) luBangVe(c);
  luMayVe(c);
  if (lu.khoa && luSong(lu.muc)) luNgamVe(c, lu.muc);
  if (lu.ngamCa) luNhanVe(c, lu.ngamCa);
  if (lu.ngam) luBomVe(c);
  if (lu.vt) luViTri(c, false);
  luCannon(c);
  if (lu.vt) luViTri(c, true);
  for (const e of lu.fx) luFx(c, e);
  for (const q of lu.coins) if (q.t >= 0) luXu(c, q);
/*{DEV*/  luDemVe(c);
  luXuNo(c);
/*LIVE:}*/  if (lu.vong) for (const v of lu.vong) luVongVe(c, v); // tren xu de con so luon doc duoc
  for (const q of lu.texts) {
    if (q.t < 0) continue;
    c.globalAlpha = Math.min(1, (1.3 - q.t) * 2.5);
    const pop = q.dim ? 1 : 1 + Math.max(0, .2 - q.t) * 3;
    if (q.may) { c.globalAlpha *= .6; luText(c, q.s, luClamp(q.x, 60, W - 60), q.y - q.t * 34, 11, q.may); } else if (q.dim) luText(c, q.s, luClamp(q.x, 40, W - 40), q.y - q.t * 34, 13, '#cfe4ff'); else luSo(c, q.s, luClamp(q.x, 40, W - 40), q.y - q.t * 34, (q.k || 21) * pop);
  }
  c.globalAlpha = 1;
  if (lu.kinh) luKinh(c);
  if (lu.note) { // bang bao trum: dai mo hai dau, hai net vang
    const vao = Math.min(1, lu.note.t * 3, (2.8 - lu.note.t) * 4), y = H * .14, h = Math.min(30, W / 13), g = c.createLinearGradient(0, 0, W, 0);
    c.save(); c.globalAlpha = Math.max(0, vao); g.addColorStop(0, '#a0102800'); g.addColorStop(.3, '#a01028e0'); g.addColorStop(.7, '#a01028e0'); g.addColorStop(1, '#a0102800'); c.fillStyle = g; c.fillRect(0, y - h, W, h * 2);
    const v = c.createLinearGradient(0, 0, W, 0); v.addColorStop(.05, '#ffd84000'); v.addColorStop(.5, '#ffe890'); v.addColorStop(.95, '#ffd84000'); c.fillStyle = v; c.fillRect(0, y - h, W, 2.5); c.fillRect(0, y + h - 2.5, W, 2.5);
    luSo(c, lu.note.s, W / 2, y + 1, h * .95 * (calm ? 1 : 1 + .03 * Math.sin(T * 7))); c.restore();
  }
  /*{DEV*/if (LU_VUNG[luVg].xe) luXeThe(c);
  /*LIVE:}*/}

// ===== Khung, dieu khien, don dep =====
function luSay(html) {
  const e = $('lu-msg');
  if (e && lu.said !== html) { lu.said = html; e.innerHTML = html; }
}
// Trang thai cac nut trong man choi
function luNut() {
  if (!lu) return;
  const dat = (id, on) => $(id)?.setAttribute?.('aria-pressed', !!on);
  dat('lu-khoa', lu.khoa); dat('lu-tu', lu.tu); dat('lu-bom', lu.ngam); dat('lu-phao', lu.phao); luHoiVe();
  const e = $('lu-phao'), h = lu.phao ? '<b>Súng thường</b><small style="display:block;font-size:11px">miễn phí</small>' : `<b>Đổi Pháo</b><small style="display:block;font-size:11px">${luPhaoSo().phi ? `phí ${fmt(luPhaoSo().phi)}` : 'miễn phí'}</small>`; if (e && lu.nho.phao !== h) { lu.nho.phao = h; e.innerHTML = h; }
}
function luHoiVe() { // so giay hoi va so vien tu ban con lai, chi ghi khi doi
  const ghi = (id, v) => { const e = $(id); if (e && lu.nho[id] !== v) { lu.nho[id] = v; e.dataset.so = v; e.disabled = !!v && id !== 'lu-tu'; } };
  for (const k in luKn()) ghi('lu-' + k, lu.hoi[k] > 0 ? String(Math.ceil(lu.hoi[k])) : '');
  ghi('lu-tu', lu.tu ? String(lu.tu) : '');
}
// Loi giai thich ba ky nang cua tro dang mo, sinh tu cau hinh
function luMoTa() {
  const { bang: a, bom: b, moi: m } = luKn();
  const danh = { dai: 'một dải lưới quét ngang cả màn', loi: 'sét đánh các con hệ số cao nhất đang hiện', mua: luW('mưa lao băng trong một vòng tròn', 'dội tên lửa xuống một vòng tròn'), chai: 'quăng chài chụp một vòng rộng', tia: 'tia plasma xuyên thẳng từ nòng súng', chim: luW('thả bom chìm nổ trong một vòng rộng', 'pháo kích nổ trong một vòng rộng') };
  const ho = { den: luW('thả đèn gọi thêm đàn cá và dụ cá tụ quanh đèn', 'bắn pháo sáng gọi thêm mục tiêu và dụ tụ lại quanh đó'), hut: 'hút cá đang bơi về một chỗ (trừ con rồng dài)', ho: 'phá hố băng cho đàn cá ùa lên', cam: 'rải cám gọi thêm đàn cá', mau: 'thả mồi máu gọi thêm quái cỡ lớn' };
  return [[a.ten, `${a.kieu === 'dung' ? luW('cá đứng yên', 'mục tiêu đứng yên') : 'cá bơi chậm lại'} ${a.dai} giây, miễn phí, hồi ${a.hoi} giây.`],
    [b.ten, `${danh[b.kieu]}. ${b.kieu === 'loi' ? 'Bấm nút rồi chạm màn' : 'Bấm nút, kéo tới chỗ muốn rồi thả tay'}. Mỗi con trúng tính là một viên cùng mức đạn, tối đa ${b.max} con; số chip trừ hiện trên màn trước khi thả. Hồi ${b.hoi} giây.`],
    [m.ten, `${ho[m.kieu]}, miễn phí, hồi ${m.hoi} giây.`]];
}
// Cam nang: tung con kem hinh, he so, ti le bat, tien nhan theo muc dan; bam vao con nao thi dua vao danh sach khoa
const luBatPhao = (f, p = lu?.phao || luPhaoSo()) => Math.min(100, luChet(f) * p.bat / 1e4); // phan tram bat cua mot vien phao
function luPhaoMoTa() {
  const p = lu.phao || luPhaoSo(), a = luLoai().map(f => Math.round(f.m * luBatPhao(f, p) / p.gia * 100) / 100), lo = Math.min(...a), hi = Math.max(...a);
  return `<h3>Pháo</h3><p>Phí mỗi lần đổi sang pháo: ${fmt(p.phi)} chip. Phí không hoàn khi về súng thường hoặc rời bàn. Mỗi viên pháo trừ x${luPt(p.gia)} mức đạn. Tỉ lệ bắt nhân x${luPt(p.bat)}, cao nhất 100%. Pháo bắn chậm hơn ${luPt(p.nhip)} lần. Tiền thắng vẫn là mức đạn nhân hệ số của ${luW('cá', 'mục tiêu')}. Viên trượt được hoàn đúng số chip đã trừ. Trả về lý thuyết mỗi viên pháo trúng ${luW('cá', 'mục tiêu')}, chưa tính phí đổi: ${lo === hi ? `${luPt(lo)}%` : `từ ${luPt(lo)}% đến ${luPt(hi)}% tùy ${luW('loài', 'loại')}`}.</p>`;
}
/*{DEV*/// Hai khau them cua ban DEV: than la phu dieu san co (chua tai xong thi ve bang ma) nhuom mau rieng, them vanh va ngoc. Chi la hinh
LU_MUC.push(['#14e0b8', '#d0fff4'], ['#ff2a2a', '#fff0b0']); LU_KIT.push('Ngọc Bích', 'Thiên Vương');
LU_CO.push({ d: 160, de: 134, dan: .6, net: 60, giat: 10 }, { d: 222, de: 160, dan: .77, net: 102, giat: 20 });
LU_DANKIT.push(
  (c, goc, m) => { luToa(c, 0, 0, 50, m); luHai(z => { goc(z * 17, -6, .8); luNet2(c, `M-90 ${z * 30}Q-40 ${z * 44} 24 ${z * 10}`, m, 5); }); goc(0, 16, .55); },
  (c, goc, m) => { luToa(c, 0, 0, 62, m); c.strokeStyle = '#ffd840'; c.lineWidth = 5; c.beginPath(); c.ellipse(8, 0, 34, 36, 0, 0, 7); c.stroke(); luHai(z => { goc(z * 24, -18, .6); luDg(c, [40, z * 12, -20, z * 48, -50, z * 16], '#ffd840', '#7a1000', 3); }); goc(0, 10, 1.05); },
);
const LU_MOI = { 8: { than: 1, nhuom: .8, ve: (c, m, sang) => { luToa(c, 0, -20, 170, m); luHai(z => luLongCanh(c, z, [[172, -96, -20], [180, -30, 14], [150, 40, 48]], ['#003a30', m, sang], '#002a22')); }, tren: (c, m, sang) => { luHai(z => luNgoc(c, z * 70, 6, 15, m, sang)); luNgoc(c, 0, -150, 17, m, sang); } },
  9: { than: 7, nhuom: .6, ve: (c, m) => { luToa(c, 0, -30, 205, m); c.save(); c.translate(0, -20); for (let i = 0; i < 12; i++) { const a = i * .5236; luDg(c, [Math.cos(a - .12) * 150, Math.sin(a - .12) * 150, Math.cos(a) * 214, Math.sin(a) * 214, Math.cos(a + .12) * 150, Math.sin(a + .12) * 150], '#ffd840', '#7a2000', 3); } c.restore(); }, tren: (c, m, sang) => { luDg(c, [-44, -148, -52, -206, -20, -178, 0, -218, 20, -178, 52, -206, 44, -148], luKl(c, -52, 52, 'vang'), '#5a1000', 4); luNgoc(c, 0, -164, 15, m, sang); luHai(z => luNgoc(c, z * 84, 34, 14, m, sang)); } } };
// Nam khau Sanh Giua (500..900, bac 10..14): hinh rieng cua chu du an; chua tai xong thi tam dung khau cu (bac - 8)
LU_MUC.push(['#2ee88a', '#d8ffe8'], ['#ff7a1a', '#ffe0b8'], ['#5ae4ff', '#e4fbff'], ['#b060ff', '#ecd8ff'], ['#ff4a28', '#ffd8a0']);
LU_KIT.push('Lục Tinh', 'Tam Long', 'Hải Vương', 'Tử Lôi', 'Hỏa Phượng');
// Co sung tang deu theo 15 muc (tu khau 50 toi khau 5.000)
LU_BAC_MUC.forEach((bac, k) => { const t = k / 14, n = (a, b) => Math.round((a + (b - a) * t) * 100) / 100; LU_CO[bac] = { d: n(116, 222), de: n(100, 160), dan: n(.46, .77), net: n(32, 102), giat: n(5, 20) }; });
// Hinh sung, dan, hao quang rieng theo muc (assets/generated/nguon/sungphong.py). Chi tai khi ve toi (phong dang ngoi), roi phong thi tha
const LU_RIENG = [500, 600, 700, 800, 900, 5000], LU_RIENG_TAI = new Map();
const luMucBac = bac => LU_BETS[LU_BAC_MUC.indexOf(bac)];
function luHinhRieng(loai, bac) { // loai: 's' sung, 'd' dan, 'q' hao quang. null: muc khong co hinh rieng hay chua tai xong
  const muc = luMucBac(bac);
  if (!LU_RIENG.includes(muc) || typeof Image === 'undefined') return null;
  let o = LU_RIENG_TAI.get(loai + muc);
  if (!o) { LU_RIENG_TAI.set(loai + muc, o = { i: new Image(), thu: {} }); o.i.onload = luVeLaiSung; o.i.src = `dev/sungphong/${loai}${muc}.webp`; }
  return o.i.naturalWidth ? o.i : null;
}
function luThu(loai, bac, px) { // ban thu san dung co ve (pixel that), buoc 32: khong thu anh to moi khung
  const im = luHinhRieng(loai, bac);
  if (!im) return null;
  const o = LU_RIENG_TAI.get(loai + luMucBac(bac)), w = Math.min(im.naturalWidth, Math.ceil(px / 32) * 32);
  return o.thu[w] ||= (() => { const e = document.createElement('canvas'); e.width = w; e.height = Math.round(w * im.naturalHeight / im.naturalWidth); const g = e.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, e.width, e.height); return e; })();
}
const luRiengTha = () => LU_RIENG_TAI.clear();
function luQuang(c, bac, D) { // hao quang duoi sung: xoay cham, phap phong. false: khong co
  const im = luThu('q', bac, D * 1.36 * (lu.d || 1));
  if (!im) return false;
  const t = still() ? 0 : lu.T, R = D * .68 * (1 + .045 * Math.sin(t * 2.6));
  c.save(); c.globalAlpha *= .6 + .12 * Math.sin(t * 2.6); c.rotate(t * .35); c.drawImage(im, -R, -R, R * 2, R * 2); c.restore();
  return true;
}
function luSungMoi(bac, net) {
  const x = LU_MOI[bac], goc = luPhu(`${luVg}_s${x.than}`, () => luSungVe(x.than), net), anh = goc.naturalWidth !== undefined; // anh da tai hay canvas ve tam
  return luAnhVe(luVg + 'sm' + bac + (anh ? 'a' + goc.naturalWidth : ''), 440, 440, 220, 220, c => {
    const [m, sang] = LU_MUC[bac], tam = document.createElement('canvas'); tam.width = tam.height = 880;
    tam.getContext('2d').drawImage(goc, 0, 0, 880, 880);
    x.ve(c, m, sang); c.drawImage(luNhuom(tam, m, 'color', x.nhuom), -220, -220, 440, 440); x.tren(c, m, sang);
  }, luK());
}
function luDanMoi(bet) {
  const bac = luBac(bet), q = luCapBac(bac);
  return luAnhVe(luVg + 'd' + bac, 240, 120, 168, 60, c => { const [a, b] = LU_MUC[bac]; LU_DANKIT[bac](c, (y, x, k) => { c.save(); c.translate(x, y); c.scale(k, k); luDanThan(c, q, a, b); c.restore(); }, a, b); }, luK());
}
/*LIVE:}*/
// O chon sung: bac sung va vien dan cua muc dang ban, nut tru cong di qua moi muc dan cua cac sanh
const luMoiMuc = () => [...new Set(luSanhDs().flatMap(x => x.muc))].sort((a, b) => a - b);
function luSungThe(cv, bet) {
  const c = cv.getContext('2d'), bac = luBac(bet), q = luCapBac(bac), [m] = LU_MUC[bac], w = cv.width, h = cv.height;
  c.clearRect(0, 0, w, h); if (q) { c.save(); c.globalCompositeOperation = 'lighter'; luDom(c, w / 2, h * .5, h * [0, .38, .46, .58][q], m); c.restore(); }
  if (q > 1) { c.save(); c.globalAlpha = .55; const R = h * (q > 2 ? .5 : .42); c.drawImage(luTia(m), w / 2 - R, h * .5 - R, R * 2, R * 2); c.restore(); }
  const D = h * (.78 + bac * .06); c.drawImage(luSungAnh(bac), w / 2 - D / 2, h * .53 - D / 2, D, D);
  const k = LU_CO[bac].dan * .78 * h / 200; c.save(); c.translate(w * .88, h * .46); c.rotate(-Math.PI / 2); c.drawImage(luDanAnh(bet), -168 * k + 40 * k, -60 * k, 240 * k, 120 * k); c.restore();
}
// Doi muc dan tu cam nang: di dung duong cua nut muc dan (doi sanh neu can), khong tinh chip o day
function luChonMuc(b) {
  const sh = luSanhDs().find(x => x.muc.includes(b));
  if (!sh) return;
  if (!luSanh().muc.includes(b)) luDoiSanh(sh.id);
  if (luBet !== b) { lu.nang = 1; luTat(); }
  luBet = b; luSay('');
  document.querySelectorAll('[data-lu]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.lu === b));
}
const LU_NHOM = [['Cá nhỏ', f => f.m < 5, 'Mục tiêu nhỏ'], ['Cá vừa', f => f.m >= 5 && f.m < 20, 'Mục tiêu vừa'], ['Cá lớn', f => f.m >= 20 && f.m < 45, 'Mục tiêu lớn'], ['Đặc biệt', f => f.m >= 45, 'Đặc biệt']];
/*{DEV*/// Ban DEV: nut nho tren cot ky nang mo bang noi tren san, chi co hinh, ten, he so (khong co doan chu dai; doan do nam o nhanh LIVE).
// Moi loai that su ra san, sinh tu du lieu: luLoai (loai goc, boss) va LU_BIENTHE cua tro. Them loai vao hai cho do la bang tu co
const luBangLoai = (id = luVg) => luLoai(id).flatMap(f => [f, ...(LU_BIENTHE[id]?.[f.id] || []).map(([hinh, name, len]) => ({ ...f, hinh, name, len, goc: f }))]);
const luBangNhom = id => [...LU_NHOM.map(([n, k, x]) => [luW(n, x), f => !f.boss && k(f)]), ['Boss', f => !!f.boss]].map(([n, k]) => [n, luBangLoai(id).filter(k).sort((a, b) => a.m - b.m)]).filter(x => x[1].length);
function luCamNang() {
  const e = $('lu-cam'), nut = $('lu-hoi'); if (!e.hidden) return luCamTat();
  const nhom = luBangNhom(), rieng = luCoRieng(), km = document.querySelector('#body>.km-chu')?.textContent; // km: ti le rieng cua tai khoan nay (g/tile.js)
  e.classList.add('co-x'); e.innerHTML = `<div class="lu-cam-dau co-x"><b>Luật và hệ số</b><button type="button" class="lu-cam-may" id="lu-may" aria-pressed="${lu.coMay}">${lu.coMay ? 'Tắt máy' : 'Bật máy'}</button><button type="button" class="lu-cam-x" id="lu-dong" aria-label="Đóng bảng">×</button></div>${km ? '<p class="lu-cam-km"></p>' : ''}
  ${nhom.map(([n, ds]) => `<h3>${n}</h3><div class="lu-ds">${ds.map(f => `<button type="button" class="h${LU_HANG(f.m)}" data-chon="${f.id}" data-loai="${luV(f)}" aria-pressed="${lu.chon.has(f.id)}" title="Bấm để ưu tiên khi Khóa"><canvas width="168" height="120" aria-hidden="true"></canvas><b>${f.name}</b><em>×${f.m}</em>${rieng ? `<small>bắt ${luPt(luChet(f) / 1e4)}%</small>` : ''}</button>`).join('')}</div>`).join('')}`;
  if (km) e.querySelector('.lu-cam-km').textContent = km;
  const o = nhom.flatMap(x => x[1]); lu.camO = [...e.querySelectorAll('.lu-ds>button')].map((b, i) => ({ b, cv: b.firstElementChild, sp: o[i], ph: i * .37 })); lu.camT = -1;
  e.querySelectorAll('[data-chon]').forEach(b => b.onclick = () => {
    const i = b.dataset.chon; lu.chon.has(i) ? lu.chon.delete(i) : lu.chon.add(i); lu.muc = null;
    e.querySelectorAll(`[data-chon="${i}"]`).forEach(x => x.setAttribute('aria-pressed', lu.chon.has(i)));
  });
  $('lu-dong').onclick = () => luCamTat();
  $('lu-may').onclick = () => { luCoMay = lu.coMay = !lu.coMay; lu.dan = []; lu.may = null; luBan(); const b = $('lu-may'); b.setAttribute('aria-pressed', lu.coMay); b.textContent = lu.coMay ? 'Tắt máy' : 'Bật máy'; };
  e.hidden = false; e.scrollTop = 0; nut.setAttribute('aria-expanded', 'true');
  document.addEventListener('pointerdown', luCamNgoai, true); document.addEventListener('keydown', luCamPhim, true); luCamVe(0);
}
function luCamTat(veNut = true) {
  document.removeEventListener('pointerdown', luCamNgoai, true); document.removeEventListener('keydown', luCamPhim, true);
  const e = $('lu-cam'); if (!e || e.hidden) return;
  e.hidden = true; e.innerHTML = ''; if (lu) lu.camO = null;
  $('lu-hoi')?.setAttribute('aria-expanded', 'false'); if (veNut) $('lu-hoi')?.focus?.({ preventScroll: true });
}
// Cham ra ngoai: tat bang. Cham vao san thi cu cham do chi de tat, khong ban ra vien nao
function luCamNgoai(ev) {
  if (ev.target.closest?.('#lu-cam,#lu-hoi')) return;
  if (ev.target.id === 'lu-cv') { ev.preventDefault(); ev.stopPropagation(); }
  luCamTat(false);
}
function luCamPhim(ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); luCamTat(); } } // khong de Esc dong ca tro
// Ve cac o dang thay bang chinh ham ve con do tren san (luFish3d, luXeVe) nen cu dong y het; 24 lan moi giay, do hoa thap 10 lan
function luCamVe(t) {
  const ds = lu.camO, e = $('lu-cam'); if (!ds || !e || e.hidden || lu.camT >= 0 && t - lu.camT < (luTiet() ? 100 : 41)) return;
  lu.camT = t; const a = e.scrollTop, b = a + e.clientHeight, T = still() ? 0 : t / 1000;
  for (const o of ds) {
    if (o.b.offsetTop > b || o.b.offsetTop + o.b.offsetHeight < a) continue;
    const sp = o.sp, ten = luV(sp), anh = luCa(ten), c = o.cv.getContext('2d'), W = o.cv.width, H = o.cv.height;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); if (!anh) continue;
    const g = luDang(ten), m = LU_ANH[luHinh(ten)], k = Math.min((W - 8) / m[4], (H - 8) / m[5]), lat = LU_NHIN[ten] === -1 ? -1 : 1, hz = g.nhip || 1;
    const f = { sp: { ...sp, len: k * 100 / lu.s }, x: W / 2 - lat * (m[2] + m[4] / 2) * k, y: H / 2 - (m[3] + m[5] / 2) * k, a: 0, goc: 0, v: 1, hz, t: T + o.ph, ph: o.ph, pha: T * hz + o.ph, hit: 0, dead: 0, trung: 0, hcu: -9 };
    luFish3d(c, f, anh);
  }
}
/*LIVE:function luCamNang() {
  const e = $('lu-cam'), muc = luMoiMuc(), i = muc.indexOf(luBet), q = luCap(luBet);
  e.innerHTML = `<div class="lu-cam-dau"><b>${luW('Bảng cá', 'Bảng mục tiêu')}</b><button type="button" class="go" id="lu-dong">Đóng</button></div>
  <div class="lu-bang">${LU_NHOM.map(([n, k, x], g) => `<section class="lu-nhom n${g}"><h3>${luW(n, x)}</h3><div class="lu-ds">${lu.loai.filter(k).sort((a, b) => a.m - b.m).map(f => `<button type="button" class="h${LU_HANG(f.m)}" data-chon="${f.id}" aria-pressed="${lu.chon.has(f.id)}"><i data-hinh="${f.id}"></i><b>${f.name}</b><em>×${f.m}</em></button>`).join('')}</div></section>`).join('')}
  <section class="lu-chon-sung" data-q="${q}"><h3>Chọn súng</h3><canvas id="lu-sung-to" width="460" height="300" aria-hidden="true"></canvas><div class="lu-sung-nut"><b style="color:${LU_MUC[luBac(luBet)][0]};text-shadow:0 0 10px ${LU_MUC[luBac(luBet)][0]},0 1px 2px #000">${luTenDu(luBet)}</b>
  <div><button type="button" data-sung="-1" aria-label="Giảm súng"${i > 0 ? '' : ' disabled'}>−</button><output>${fmt(luBet)}</output><button type="button" data-sung="1" aria-label="Tăng súng"${i >= 0 && i < muc.length - 1 ? '' : ' disabled'}>+</button></div></div></section></div>
  <p>Đang bắn ${luBet} chip mỗi viên. Bấm vào con muốn ưu tiên khi khóa mục tiêu.</p>
  <h3>Luật và hệ số</h3><ul class="lu-tile">${lu.loai.map(f => `<li><b>${f.name}</b> <em>×${f.m}</em> <small>Tỉ lệ bắt ${luPt(luChet(f) / 1e4)}% · Pháo ${luPt(luBatPhao(f))}%</small> <small>Bắt được nhận ${fmt(f.m * luBet)}</small></li>`).join('')}</ul>
  <h3>Súng và đạn</h3><p><b>${luBo().sung}</b>, bắn ${luBo().dan}. Mỗi mức đạn có một khẩu súng và một kiểu đạn riêng; nòng đôi hay chùm đạn chỉ là hình, mỗi lần bắn vẫn là một viên. Mọi mức đạn bắn cùng một nhịp. Các sảnh chỉ khác nhau ở mức đạn, hệ số và tỉ lệ bắt như nhau.</p>${luPhaoMoTa()}<h3>Nút và kỹ năng</h3><ul><li><b>Khóa</b>: đạn đuổi theo đúng con đã chọn, bỏ qua con khác. Chạm vào ${luW('cá', 'mục tiêu')} để đổi con.</li><li><b>Tự bắn</b>: chọn số viên (mặc định ${LU_TU}) và mức số dư để dừng, mỗi viên vẫn trừ chip như thường. Tắt khi đổi súng, hết chip hoặc rời trò.</li>${luMoTa().map(([n, t]) => `<li><b>${n}</b>: ${t}</li>`).join('')}</ul><p>Kỹ năng không đổi tỉ lệ bắt: mỗi viên trúng ${luW('cá', 'mục tiêu')} luôn trả về lý thuyết ${luKhoang()}.</p>
  <h3>Bàn chơi</h3><p>Ba súng còn lại do máy điều khiển, không phải người thật. Điểm của máy chỉ để xem, không lấy và không cộng chip của bạn. Con nào ai bắt được thì người đó nhận; viên của bạn vẫn đúng tỉ lệ như khi chơi một mình.</p><button type="button" class="go" id="lu-may" aria-pressed="${lu.coMay}">${lu.coMay ? 'Tắt máy chơi cùng' : 'Bật máy chơi cùng'}</button>`;
  for (const f of lu.loai) e.querySelector?.(`[data-hinh="${f.id}"]`)?.append(luThumb(f, 2));
  const to = $('lu-sung-to'); if (to?.getContext) luSungThe(to, luBet);
  e.querySelectorAll?.('[data-sung]').forEach(b => b.onclick = () => { const moi = muc[i + +b.dataset.sung]; if (moi === undefined) return; const y = e.scrollTop; luChonMuc(moi); luCamNang(); e.scrollTop = y; });
  e.querySelectorAll?.('[data-chon]').forEach(b => b.onclick = () => { const i = b.dataset.chon; lu.chon.has(i) ? lu.chon.delete(i) : lu.chon.add(i); b.setAttribute('aria-pressed', lu.chon.has(i)); lu.muc = null; });
  $('lu-dong').onclick = () => { e.hidden = true; $('lu-cv').focus?.(); };
  $('lu-may').onclick = () => { luCoMay = lu.coMay = !lu.coMay; lu.dan = []; lu.may = null; luBan(); luCamNang(); $('lu-may').focus?.(); };
  e.hidden = false;
}
}*/// Nut muc dan cua sanh dang chon
const luMucHtml = () => luSanh().muc.map(b => `<button data-lu="${b}" data-q="${luCap(b)}" style="--k:${LU_MUC[luBac(b)][0]}" aria-label="${fmt(b)} chip" aria-pressed="${b === luBet}">${luNhan(b)}</button>`).join('');
function luMucNut() {
  document.querySelectorAll('[data-lu]').forEach(b => b.onclick = () => {
    if (luBet !== +b.dataset.lu && lu) { lu.nang = 1; luTat(); }
    luBet = +b.dataset.lu; luSay('');
    document.querySelectorAll('[data-lu]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
}
// Doi sanh ngay trong ban: chi doi muc dan duoc chon. Vien dang bay giu muc da ban (b.bet)
function luDoiSanh(id) {
  luSanhId = id; const x = luSanh(); luSanhId = x.id; /*{DEV*/luRiengTha(); /*LIVE:}*/
  if (!x.muc.includes(luBet)) luBet = x.muc[0];
  lu.nang = 1; lu.hold = lu.key = false; lu.ngam = null; luTat(); luNut();
  $('lu-sanh').value = x.id; document.querySelector('.lu-bets').innerHTML = luMucHtml(); luMucNut();
  luSay(`${x.ten}: đạn ${x.muc.map(fmt).join(', ')} chip`);
}
let luCoMay = true;
function luHud() {
  const L = luCur(), net = L ? luLai(L) : 0;
  $('lu-chip').textContent = fmt(luChip());
  $('lu-net').textContent = `${net > 0 ? '+' : ''}${fmt(net)}`;
  $('lu-shots').textContent = fmt(L ? L.shots : 0);
  $('lu-haul').disabled = !(L && (L.shots || L.phi));
}
// Chip ban ra moi giay: chi dem de hien, khong dung toi chip. Gom theo o nua giay, trung binh LU_TIEU.o o gan nhat (gio that cua khung hinh);
// het vien trong LU_TIEU.nghi o thi ve 0. Khong tinh phi doi phao; vien duoc hoan van tinh la da ban
const LU_TIEU = { nhip: 500, o: 6, nghi: 3 };
function luTieu(chip) { (lu.tieu ||= { tu: lu.prev || 0, chip: 0, ds: [] }).chip += chip; }
function luTieuBuoc(t) { // goi moi khung, nhung chi tra so moi hai lan moi giay; con lai, va luc khong ban, tra undefined
  const q = lu.tieu; if (!q || t - q.tu < LU_TIEU.nhip) return;
  q.ds.push([q.chip, t - q.tu]); q.tu = t; q.chip = 0;
  if (q.ds.length > LU_TIEU.o) q.ds.shift();
  let chip = 0, ms = 0; for (const [c, m] of q.ds) { chip += c; ms += m; }
  if (q.ds.slice(-LU_TIEU.nghi).every(o => !o[0])) { lu.tieu = null; chip = 0; }
  return Math.round(chip * 1000 / Math.max(1000, ms)); // it nhat mot giay: cham mot phat khong nhay vot
}
function luSize() {
  luTai();
  const e = $('lu-cv'), W = e.clientWidth, H = e.clientHeight, d = window.DH?.dprCa?.(W, H) ?? window.DH?.dpr() ?? 1;
  if (W && H) lu.cap = luTran(W * H); // may yeu bi ha muc do hoa giua chung: bot ca ngay, con du tu boi ra
  if (!W || !H || (W === lu.W && H === lu.H && d === lu.d)) return;
  const fx = W / (lu.W || W), fy = H / (lu.H || H);
  Object.assign(lu, { W, H, d, s: luClamp(Math.sqrt(W * H) / 660, .62, 1.45) });
  e.width = W * d; e.height = H * d; e.parentNode?.style?.setProperty?.('--s', lu.s); lu.mau = null;
  if (lu.c) lu.c.imageSmoothingQuality = luTiet() ? 'low' : 'high'; // doi co canvas la mat trang thai ve
  luBan(); lu.bg = luBackdrop(); lu.rays = luRays();
  for (const f of LU_FISH) if (LU_ART[f.id] && !LU_VUNG[luVg].loai) lu.sprites[f.id] = luSprite(f.id, f.len * lu.s / 100 * d);
  for (const b of lu.shots) { b.x *= fx; b.y *= fy; }
  for (const f of lu.fish) luPlace(f);
}
function luFrame(t) {
  if (!lu) return;
  const dt = Math.min(.05, Math.max(0, (t - lu.prev) / 1000)); lu.prev = t;
  luSize();
  if (!lu.W) return;
  if (lu.filling) { for (let i = 0; i < LU_LAP && lu.fish.length < lu.cap; i++) { lu.dau = i < LU_LAP * .6 ? [.08, 1] : [-.5, .05]; luStock(0); } lu.filling = false; }
  luStep(dt); luDraw(); luHoiVe(); /*{DEV*/luCamVe(t); /*LIVE:}*/
  const g = luTieuBuoc(t); if (g !== undefined) $('lu-giay').textContent = fmt(g);
}
function luRun(on) {
  if (!lu) return;
  window.DH?.thoi(lu.raf); lu.raf = 0; lu.hold = lu.key = false; if (!on) luTat();
  if (on) { lu.prev = performance.now(); lu.raf = window.DH?.vong(luFrame, () => DH.cfg().tro); }
}
const luVis = () => luRun(!document.hidden);
const luNha = () => { if (lu) { lu.hold = lu.key = false; luTat(); } }; // roi cua so hay mo bang: ngung ban ngay
function luQuit() {
  if (!lu) return;
  luRun(false); /*{DEV*/luCamTat(false); /*LIVE:}*/
  /*{DEV*/luTrumTha(-1);
  /*LIVE:}*/luBmTha();
  document.removeEventListener('visibilitychange', luVis);
  window.removeEventListener?.('blur', luNha);
  lu = null;
  luHaul();
}
function luSummary(L) {
  const got = luLoai().filter(f => L.got[f.id]).map(f => `${f.name} ×${L.got[f.id]}`).join(', ');
  return `${luW('Kéo lưới', 'Thu quân')}: ${fmt(L.shots)} viên, bắn ${fmt(L.bet - (L.phi || 0))}, thu ${fmt(L.back)} chip. ${L.phi ? `Phí đổi pháo ${fmt(L.phi)} chip. ` : ''}${outcome(luLai(L))}.${got ? `<small>${got}</small>` : ''}`;
}

function luMo(id) {
  luQuit(); luVg = id;
  { const x = luSanh(); luSanhId = x.id; if (!x.muc.includes(luBet)) luBet = x.muc[0]; }
  const v = LU_VUNG[id], loai = luLoai();
  $('body').innerHTML = `<h2>${v.ten}</h2>
    <div class="lu-hud"><span>Chip <b id="lu-chip"></b></span><span>Viên <b id="lu-shots"></b></span><span>Lãi lỗ <b id="lu-net"></b></span><span>Chip/giây <b id="lu-giay">0</b></span>${window.DH?.dangTrongTro?.() ? '<label class="dh-nut" id="lu-dh"></label>' : ''}</div>
    <div class="lu-stage"><canvas id="lu-cv" tabindex="0" role="application" aria-label="${v.canh}. Chạm hoặc giữ để bắn; phím mũi tên xoay súng, phím cách để bắn"></canvas><select id="lu-sanh" aria-label="Chọn sảnh" style="position:absolute;left:26px;top:8px;z-index:3;width:auto;max-width:220px;height:40px;margin:0;border-radius:12px;border:2px solid #ffe08a;background:#12032ee6;color:#ffe9b0;cursor:pointer">${luSanhDs().map(x => `<option value="${x.id}" ${x.id === luSanhId ? 'selected' : ''} style="background:#12032e;color:#fff">${x.ten} · ${x.muc.length > 2 ? `${luNhan(x.muc[0])} – ${luNhan(x.muc.at(-1))}` : x.muc.map(luNhan).join(', ')}</option>`).join('')}</select><button type="button" class="lu-doi tru" data-doi="-1" aria-label="Giảm súng">−</button><button type="button" class="lu-doi cong" data-doi="1" aria-label="Tăng súng">+</button>${/*{DEV*/''/*LIVE:'<button type="button" class="lu-hoi" id="lu-hoi" aria-label="Cẩm nang: danh sách cá, hệ số và kỹ năng">?</button>'}*/}<div class="lu-kn" role="group" aria-label="Khóa mục tiêu và kỹ năng">${/*{DEV*/'<button type="button" id="lu-hoi" data-so="" aria-expanded="false" aria-controls="lu-cam" aria-label="Luật và hệ số"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zM12 6v14"/></svg><span>Luật</span></button>' + /*LIVE:}*/[['khoa', 'Khóa', 'M12 3v5M12 16v5M3 12h5M16 12h5M12 6.5a5.5 5.5 0 1 0 .01 0'], ['tu', 'Tự bắn', 'M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5'], ...Object.entries(LU_BO[id].kn).map(([k, v]) => [k, v.ten, v.d, v.mau])].map(([k, n, d, m]) => `<button type="button" id="lu-${k}" aria-pressed="false" data-so=""${m ? ` style="--kn:${m}"` : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${n}</span></button>`).join('')}</div><div class="lu-cam" id="lu-cam" role="region" aria-label="${/*{DEV*/'Luật và hệ số'/*LIVE:'Cẩm nang'}*/}" hidden></div><div class="msg" id="lu-msg" aria-live="polite"></div></div>
    <div class="lu-bar"><div class="lu-bets" role="group" aria-label="Chip mỗi viên">${luMucHtml()}</div><button type="button" class="go alt" id="lu-phao" style="line-height:1.1;padding:4px 12px"></button><button class="go" id="lu-haul">${v.xe ? 'Thu quân' : 'Kéo lưới'}</button></div>
    ${/*{DEV*/''/*LIVE:`<details class="lu-help"><summary>Luật và hệ số</summary><div class="lu-pays">${loai.map(f => `<figure data-fish="${f.id}"><figcaption>${f.name}<b>x${f.m}</b>${luCoRieng() ? `<small>bắt ${luPt(luChet(f) / 1e4)}%</small>` : ''}</figcaption></figure>`).join('')}</div>
    <p class="rule">${v.ten} dùng ${LU_BO[id].sung.toLowerCase()}, bắn ${LU_BO[id].dan}, kỹ năng ${Object.values(LU_BO[id].kn).map(k => k.ten).join(', ')}. Chạm vào đâu súng bắn về đó, giữ tay để bắn liên tục. Mỗi viên súng thường tốn đúng mức đã chọn, viên pháo tốn theo giá ghi trong cẩm nang. ${luCoRieng() ? `Tỉ lệ bắt mỗi viên trúng của từng loài ghi dưới tên loài ở trên; bắt được thì nhận mức đạn nhân hệ số. Trả về lý thuyết trên mỗi viên trúng cá ${luKhoang()}` : `Viên trúng cá có tỉ lệ bắt bằng ${luPhan()}% chia cho hệ số của cá; bắt được thì nhận mức đạn nhân hệ số. Trả về lý thuyết ${luPhan()}% trên mỗi viên trúng cá`}, không phụ thuộc người chơi hay các viên trước. Mỗi viên chỉ tính một con, hiệu ứng lan rộng chỉ là hình. Đạn nảy tường, không trúng con nào thì được hoàn chip. Kỹ năng, khóa mục tiêu và súng máy không đổi tỉ lệ này. Bấm Kéo lưới hoặc đóng trò để ghi mẻ vào lịch sử.</p></details>`}*/}`;
  if ($('lu-dh')) window.DH?.napNut?.($('lu-dh'), 'lu-dohoa'); // nut Do hoa dung chung (g/dohoa.js), chi khi DEV bat
  $('dlg').classList.add('lu-tro', 'g-luoi'); // g-luoi: moi vung dung chung kieu nut va be rong
  if (v.xe) { const p = document.querySelector?.('.lu-help .rule'); if (p?.textContent) p.textContent = p.textContent.replace(/trúng cá/g, 'trúng mục tiêu').replace(/(từng |dưới tên )loài/g, '$1mục tiêu'); }
/*{DEV*/  if (luMucRieng()) { const p = document.querySelector?.('.lu-help .rule'); if (p) p.textContent = p.textContent.replace(', không phụ thuộc người chơi hay các viên trước', ', không phụ thuộc các viên trước'); } // muc rieng thi phu thuoc nguoi choi
/*LIVE:}*/  $('dlg').dataset.vung = id;
  lu = { gx: .5, may: [], coMay: luCoMay, dan: [], khoa: false, tu: 0, muc: null, chon: new Set(), hoi: { bang: 0, bom: 0, moi: 0 }, bang: 0, ngam: null, nho: {}, fx: [], hut: null, loai, no: [], phao: null, vong: [], doiIn: rand(35, 50), doiBao: null, dung: 0, vt: { t: 0 }, kinh: null, loe: 0, nhan: 0, rung: 0, nang: 0, c: $('lu-cv').getContext('2d'), sprites: {}, fish: [], shots: [], nets: [], texts: [], coins: [], W: 0, H: 0, d: 1, s: 1, cap: 19, ang: -Math.PI / 2, cool: 0, kick: 0, T: 0, bossIn: v.nhipTrum ? 6 : 9, filling: true, hold: false, key: false, raf: 0, prev: 0, note: null, said: '',
    bubbles: Array.from({ length: 34 }, () => [Math.random(), Math.random(), rand(1.5, 4.5), rand(18, 46)]) };
  /*{DEV*//*LIVE:for (const f of loai) document.querySelector(`[data-fish="${f.id}"]`).prepend(luThumb(f));}*/
  const cv = $('lu-cv'), diem = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * lu.W / r.width, (e.clientY - r.top) * lu.H / r.height]; };
  const at = e => { const [x, y] = diem(e); if (lu.ngam) Object.assign(lu.ngam, { x, y }); else { luAim(x, y); lu.tro = { x, y }; } lu.phim = false; };
  cv.onpointerdown = e => {
    if (!lu.W || e.button > 0) return;
    e.preventDefault(); cv.setPointerCapture?.(e.pointerId); at(e); lu.pid = e.pointerId;
    if (lu.ngam) { lu.ngam.giu = true; luSay(''); return; }
    if (lu.khoa) { const [x, y] = diem(e); lu.muc = lu.fish.filter(f => luSong(f) && luTouch(f, x, y)).sort((a, b) => b.sp.m - a.sp.m)[0] || lu.muc; }
    lu.hold = true; luFire();
  };
  cv.onpointermove = e => { if (lu.W && (e.pointerType === 'mouse' || e.pointerId === lu.pid && (lu.hold || lu.ngam?.giu))) at(e); };
  cv.onpointerleave = () => { if (lu) lu.tro = null; };
  cv.onpointerup = e => { if (lu && e.pointerType !== 'mouse') lu.tro = null; if (e.pointerId !== lu?.pid) return; lu.hold = false; if (lu.ngam?.giu) luBom(lu.ngam.x, lu.ngam.y); };
  cv.onpointercancel = cv.onlostpointercapture = e => { if (e.pointerId === lu?.pid) { lu.hold = false; if (lu.ngam) lu.ngam.giu = false; } };
  cv.oncontextmenu = e => e.preventDefault();
  cv.onkeydown = e => {
    if (/^(Arrow|Enter$| $)/.test(e.key)) { lu.phim = true; lu.tro = null; }
    if (lu.ngam && /^(Arrow|Enter$| $|Escape$)/.test(e.key)) { // bom bang ban phim: mui ten doi vong, phim cach tha, Esc thoi
      e.preventDefault(); e.stopPropagation(); const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (v) { lu.ngam.x = luClamp(lu.ngam.x + v[0] * 24, 0, lu.W); lu.ngam.y = luClamp(lu.ngam.y + v[1] * 24, 0, lu.H); } else if (e.key === 'Escape') { lu.ngam = null; luNut(); } else if (!e.repeat) luBom(lu.ngam.x, lu.ngam.y);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); lu.ang = luClamp(lu.ang + (e.key === 'ArrowLeft' ? -.09 : .09), /*{DEV*/-Math.PI, 0/*LIVE:-Math.PI + .12, -.12}*/); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { lu.key = true; luFire(); } }
  };
  cv.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') lu.key = false; };
  cv.onblur = () => { lu && (lu.key = lu.phim = false); };
  $('lu-phao').onclick = luDoiPhao; luNut();
  luMucNut(); $('lu-sanh').onchange = e => luDoiSanh(e.target.value);
  document.querySelectorAll('[data-doi]').forEach(b => b.onclick = () => {
    const m = v.bac ? luMoiMuc() : luSanh().muc, i = m.indexOf(luBet) + +b.dataset.doi;
    if (v.bac) { if (m[i] != null) { luChonMuc(m[i]); luSay(`${luTenDu(m[i])}: ${lu.phao ? 'mỗi viên' : 'đạn'} ${fmt(lu.phao ? luGia(m[i], lu.phao) : m[i])} chip`); luSfx('push'); } return; }
    if (m[i] != null) document.querySelector(`[data-lu="${m[i]}"]`).onclick();
  });
  $('lu-hoi').onclick = () => { /*{DEV*/luCamNang(); /*LIVE:luNha(); luCamNang();}*/ };
  $('lu-khoa').onclick = () => { lu.khoa = !lu.khoa; lu.muc = null; for (const b of lu.shots) b.muc = null; luSay(lu.khoa ? luW('Chạm vào cá để khóa', 'Chạm vào mục tiêu để khóa') : ''); luNut(); };
  $('lu-tu').onclick = luTuChon;
  $('lu-bang').onclick = luBang; $('lu-moi').onclick = luMoi;
  $('lu-bom').onclick = () => { if (lu.hoi.bom > 0) return; lu.ngam = lu.ngam ? null : { x: lu.W / 2, y: lu.H * .42 }; if (lu.ngam) { luTat(); luSay(luKn().bom.goi); $('lu-cv').focus?.(); } else luSay(''); luNut(); };
  $('lu-haul').onclick = () => {
    luTat(); lu.ngam = null; lu.shots = []; lu.hold = lu.key = false;
    const L = luHaul();
    luHud();
    if (L) { luSay(luSummary(L)); celebrate(luLai(L), L.bet); }
  };
  document.addEventListener('visibilitychange', luVis);
  window.addEventListener?.('blur', luNha);
  onLeave = luQuit;
  save(); luHud();
  if (luCur()?.shots || luCur()?.phi) luSay(luW('Mẻ dở vẫn còn, bắn tiếp hoặc bấm Kéo lưới', 'Đợt bắn dở vẫn còn, bắn tiếp hoặc bấm Thu quân'));
  else luSay(luW('Chạm vào cá để bắn', 'Chạm vào mục tiêu để bắn'));
  luRun(!document.hidden);
}
for (const id of Object.keys(LU_VUNG)) { PLAY[id] = () => luMo(id); if (id !== 'luoi') ART[id] ||= () => ART.luoi(); }

ART.luoi = () => halo(80, 62, 74) + '<path d="M70 62Q96 2 152 14 150 66 104 96Z" fill="#ffffff22" stroke="#ffe9b0" stroke-width="3"/><path d="M84 40l52 36M100 22l46 34M126 12l24 20M74 58q40 4 74-42M86 80q34-8 66-46" stroke="#ffe9b0" stroke-width="2" fill="none" opacity=".85"/>'
  + fish(118, 40, .78) + fish(126, 80, .6, '#ff4d7a') + fish(30, 26, .5, '#2fd0ff')
  + mascot('vit', 54, 66, .92) + '<path d="M70 104 104 82" stroke="#3d0b2e" stroke-width="22" stroke-linecap="round"/><path d="M70 104 104 82" stroke="#ffc62e" stroke-width="15" stroke-linecap="round"/><path d="M98 74l18 24" stroke="#3d0b2e" stroke-width="10" stroke-linecap="round"/><path d="M98 74l18 24" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round"/>'
  + puff('<circle cx="64" cy="110" r="17" fill="#7a35e8"/><circle cx="64" cy="110" r="6" fill="#ffd95e"/>') + coin(18, 108, 12) + coin(142, 108, 12, 16) + spark(20, 62, 8) + spark(144, 56, 7);
