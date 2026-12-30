// Chi ban DEV: man chon phong / muc cuoc. Dung chung cho trinh duyet (dev/phongcuoc-web.js) va may chu (dev/phongcuoc.js).
// Chi o tro ma game that co man nay: bai (luoi muc cuoc) va Xoc Dia (bon phong Tu Linh). Ban ca co sanh rieng. Moi tro khac vao thang, khong gioi han.
// Khong doi ti le hay cach tra. it: it nhat moi cua; toi: nhieu nhat; can: so chip phai co de vao; muc: chip chon san
(() => {
  const TEN = [['tapsu', 'Xích Phượng'], ['thuong', 'Huyền Quy'], ['caothu', 'Ngân Hổ'], ['daigia', 'Hoàng Long']]; // phong Xoc Dia
  // Tro moi muon co man nay thi them ten vao (window.phongCuoc.them)
  const BAI = ['tienlen', 'samloc', 'demla', 'phom', 'lieng', 'maubinh', 'baicao', 'poker', 'texas', 'xidach'], TRO = [...BAI, 'xocdia'];
  const DOI_KHANG = ['tienlen', 'samloc', 'demla', 'phom', 'lieng', 'texas']; // co phong choi chung: chi cac muc ban da co
  const TEXAS = [10, 20, 50, 100, 200, 500, 1000, 5000]; // nhu dev/phong-texas.js
  const DON = [10, 50, 100, 500, 1000, 5000, 1e4, 5e4, 1e5]; // ban rieng choi voi may, khi quan tri chua dat muc
  // So lan muc phai co de vao: ban nhieu nguoi (dung coc/toiThieu cua dev/phong-*.js, test canh) va ban mot nguoi (choi.js)
  const HE_CHUNG = { demla: 26, lieng: 4, texas: 10 }, HE_DON = { demla: 26, lieng: 2 };
  // Xoc Dia: chia muc co san, hay gap muoi lan moi phong toi tran
  const chia = ds => { const k = Math.min(4, ds.length); return TEN.slice(0, k).map(([id, ten], i) => { const m = ds.slice(Math.floor(i * ds.length / k), Math.floor((i + 1) * ds.length / k)); return { id, ten, it: m[0], toi: m.at(-1), can: i ? m[0] * 5 : m[0], muc: m, thang: false }; }); };
  const thang = (day, tran) => {
    const ra = [];
    for (let i = 0; i < 4; i++) {
      const it = day * 10 ** i; if (it > tran) break;
      const cuoi = i === 3 || it * 10 >= tran, toi = cuoi ? tran : it * 10;
      ra.push({ id: TEN[i][0], ten: TEN[i][1], it, toi, can: i ? it * 5 : it, muc: [1, 2, 5, 10].map(x => it * x).filter(v => v <= toi), thang: true });
      if (cuoi) break;
    }
    return ra;
  };
  // Moi muc cua tro bai la mot ban
  const ban1 = (tro, m, chung) => ({ id: `m${m}`, ten: `Bàn ${m.toLocaleString('vi-VN')}`, it: m, toi: m, can: m * ((chung ? HE_CHUNG : HE_DON)[tro] ?? 1), muc: [m], thang: false });
  // ban: [it, nhieu] cua ban chung; rieng: muc quan tri da dat cho tro (mucSanh), da phang; SANH: bang sanh cua config.js; chung: vao ban nhieu nguoi
  const phong = (tro, { ban, rieng, SANH, chung }) => !BAI.includes(tro) ? ban ? thang(ban[0], ban[1]) : rieng ? chia(rieng) : thang(10, 1e7)
    : (tro === 'texas' ? TEXAS : DOI_KHANG.includes(tro) ? rieng ?? SANH[tro].flatMap(s => s.muc) : rieng ?? DON).map(m => ban1(tro, m, chung && DOI_KHANG.includes(tro)));
  // cuoc: { muc } hay { cua: { cua: chip } }; da: so da dat truoc do trong van (ban chung)
  const hop = (p, cuoc, da = 0) => {
    if (cuoc.cua && typeof cuoc.cua === 'object') { const v = Object.values(cuoc.cua); return v.every(n => n >= p.it && (p.thang || n <= p.toi)) && (!p.thang || v.reduce((a, b) => a + b, da) <= p.toi); }
    return cuoc.muc === undefined || cuoc.muc >= p.it && cuoc.muc <= p.toi;
  };
  const vi = n => n.toLocaleString('vi-VN');
  const cau = p => p.it === p.toi ? `${p.ten} chỉ nhận mức ${vi(p.it)} chip. Đổi bàn để đặt mức khác.` : `Phòng ${p.ten} chỉ nhận cược từ ${vi(p.it)} đến ${vi(p.toi)} chip. Đổi phòng để đặt mức khác.`;
  const API = { TRO, BAI, DOI_KHANG, HE_CHUNG, phong, hop, cau };
  if (typeof module === 'object') module.exports = API; else window.PHONG_LUAT = API;
})();
