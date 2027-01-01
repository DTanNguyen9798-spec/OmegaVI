// Chi ban DEV: man chon phong / muc cuoc. Dung chung cho trinh duyet (dev/phongcuoc-web.js) va may chu (dev/phongcuoc.js).
// Moi tro (tru cac tro ban ca, co sanh rieng) deu co man chon ban / phong: bai la luoi muc cuoc, tro khac la bon phong theo muc, khong vuot tran san co cua tro.
// Khong doi ti le hay cach tra. it: it nhat moi cua; toi: nhieu nhat; can: so chip phai co de vao; muc: chip chon san
(() => {
  // Nhom tro (theo loai o config.js). Moi nhom mot bo bon hinh dai dien dong (assets/generated/chuga/ban/<av>.webp), xep tu ban nho toi ban to
  const NHOM = {
    dice: { tro: ['taixiu', 'baucua', 'xocdia', 'hainhip', 'sicbo'], ten: 'Tứ Linh Hội', ban: [['linh-phuong', 'Xích Phượng'], ['linh-quy', 'Huyền Quy'], ['linh-ho', 'Ngân Hổ'], ['linh-rong', 'Hoàng Long']] },
    card: { tro: ['xidach', 'caothap', 'tienlen', 'samloc', 'demla', 'phom', 'lieng', 'maubinh', 'baicao', 'poker', 'texas', 'pokerdoi'], ten: 'Sòng Bài Thượng Lưu', ban: [['bai-1', 'Lục Ngọc'], ['bai-2', 'Hồng Nhung'], ['bai-3', 'Kim Toạ'], ['bai-4', 'Xích Diễm']] },
    reel: { tro: ['denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'ruong', 'vuontrai', 'thantai', 'khongoc'], ten: 'Phát Tài Môn', ban: [['quay-1', 'Thất Sắc Ngư'], ['quay-2', 'Thủy Tinh Long'], ['quay-3', 'Dạ Minh Ngư'], ['quay-4', 'Kim Thiềm']] },
    table: { tro: ['loto', 'duathu', 'vongquay', 'roulette', 'baccarat', 'longho', 'longhoni', 'keno'], ten: 'Đại Dương Hội', ban: [['ban-1', 'Cơ Giáp Sa'], ['ban-4', 'Chiến Hạm'], ['ban-2', 'Kình Ngư'], ['ban-3', 'Bạch Tuộc Chúa']] },
    fun: { tro: ['dieu', 'thabi', 'thuyen', 'leothap', 'caothe', 'khobau'], ten: 'Binh Chủng Hội', ban: [['phi-2', 'Tiêm Kích'], ['phi-1', 'Pháo Đài Bay'], ['phi-3', 'Chiến Xa Đỏ'], ['phi-4', 'Chiến Xa Đen']] },
  };
  const ID = ['tapsu', 'thuong', 'caothu', 'daigia'];
  const nhom = tro => Object.values(NHOM).find(n => n.tro.includes(tro)) ?? NHOM.dice;
  const TRO = Object.values(NHOM).flatMap(n => n.tro), BAI = ['tienlen', 'samloc', 'demla', 'phom', 'lieng', 'maubinh', 'baicao', 'poker', 'texas', 'xidach'];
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
  const ban1 = (tro, m, chung, i, n) => ({ id: `m${m}`, av: NHOM.card.ban[Math.floor(i * 4 / n)][0], ten: `Bàn ${m.toLocaleString('vi-VN')}`, it: m, toi: m, can: m * ((chung ? HE_CHUNG : HE_DON)[tro] ?? 1), muc: [m], thang: false });
  // ban: [it, nhieu] cua ban chung; rieng: muc quan tri da dat cho tro (mucSanh), da phang; SANH: bang sanh cua config.js; chung: vao ban nhieu nguoi
  const phong = (tro, { ban, rieng, SANH, chung }) => {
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
  const API = { TRO, BAI, DOI_KHANG, HE_CHUNG, NHOM, nhom, phong, hop, cau };
  if (typeof module === 'object') module.exports = API; else window.PHONG_LUAT = API;
})();
