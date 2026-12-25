// Chi ban DEV: mau bai va cach xep bo bai cho cong cu "Ban bai" cua quan tri. Dung chung cho may chu Dev (require)
// va trinh duyet. LIVE khong phuc vu thu muc dev/ nen khong nap tep nay.
// La bai: [bac 2..14, chat 0..3], 14 la A. Ghe 0 la nguoi choi, cac ghe trong "may" la may (hoac nha cai, nguoi chia).
const DEV_BAN = (() => {
  const khoa = c => c[0] * 4 + c[1];
  const ten = c => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[c[0]] || c[0]) + '♠♣♦♥'[c[1]];
  const BO = () => { const d = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) d.push([r, s]); return d; };
  const ngau = n => Math.floor(Math.random() * n); // chi de chon mau, khong dung cho van that
  const xao = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ngau(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chon = a => a.length ? a[ngau(a.length)] : null;

  // ----- Cac mau. con: cac la con trong bo; tra ve cac la cua mau, null neu khong du la -----
  const bac = (con, r, n) => { const l = xao(con.filter(c => c[0] === r)); return l.length >= n ? l.slice(0, n) : null; };
  const cacBac = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // Tien Len: khong tinh heo
  const thong = k => con => {
    for (const a of xao(cacBac.slice(0, 13 - k))) { const l = Array.from({ length: k }, (_, i) => bac(con, a + i, 2)); if (l.every(Boolean)) return l.flat(); }
    return null;
  };
  const tuQuy = con => chon(cacBac.map(r => bac(con, r, 4)).filter(Boolean));
  const doRong = con => { const l = cacBac.map(r => bac(con, r, 1)); return l.every(Boolean) ? l.flat() : null; };
  const sanh10 = con => { for (const a of xao([3, 4, 5])) { const l = Array.from({ length: 10 }, (_, i) => bac(con, a + i, 1)); if (l.every(Boolean)) return l.flat(); } return null; }; // Sam Loc
  const namDoi = con => { const l = xao(cacBac).map(r => bac(con, r, 2)).filter(Boolean); return l.length >= 5 ? l.slice(0, 5).flat() : null; };
  const sauDoi = con => { const l = xao(cacBac).map(r => bac(con, r, 2)).filter(Boolean); return l.length >= 6 ? l.slice(0, 6).flat() : null; };
  // Phom: A la 1. Mot phom la ba la cung bac hoac day ba la cung chat
  const boBa = con => chon([
    ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(r => bac(con, r, 3)).filter(Boolean),
    ...[0, 1, 2, 3].flatMap(s => Array.from({ length: 11 }, (_, i) => [0, 1, 2].map(j => { const v = i + 1 + j; return con.find(c => c[1] === s && c[0] === (v === 1 ? 14 : v)); })).filter(l => l.every(Boolean))),
  ]);
  const phom = n => con => { const ra = []; for (let i = 0; i < n; i++) { const m = boBa(con.filter(c => !ra.includes(c))); if (!m) return null; ra.push(...m); } return ra; };
  const ganU = con => {
    const a = phom(2)(con); if (!a) return null;
    const du = con.filter(c => !a.includes(c)), d = chon([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(r => bac(du, r, 2)).filter(Boolean));
    return d ? [...a, ...d] : null;
  };
  // Moi la lay tu mot nhom bac
  const theoBac = (...ds) => con => { const ra = []; for (const d of ds) { const c = chon(con.filter(c => d.includes(c[0]) && !ra.includes(c))); if (!c) return null; ra.push(c); } return ra; };
  const tim = (con, n, dung) => { for (let lan = 0; lan < 400; lan++) { const l = xao(con).slice(0, n); if (l.length === n && dung(l)) return l; } return null; };
  const muoi = [10, 11, 12, 13], tay = [11, 12, 13];
  const chinNut = con => tim(con, 3, l => l.reduce((s, [r]) => s + (r === 14 ? 1 : r <= 9 ? r : 0), 0) % 10 === 9);
  const tuNhien = d => con => tim(con, 2, l => l.reduce((s, [r]) => s + (r === 14 ? 1 : r >= 10 ? 0 : r), 0) % 10 === d);

  // Lieng: sap la ba la cung bac; lieng la ba bac lien tiep (A 2 3 toi Q K A); anh la ba la hinh co dung mot doi (J Q K du ba bac da la lieng); 9 diem khong duoc lot thanh sap hay lieng
  const lgSap = con => chon([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(r => bac(con, r, 3)).filter(Boolean));
  const lgLieng = con => { for (const a of xao([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])) { const l = [0, 1, 2].map(i => bac(con, a + i === 1 ? 14 : a + i, 1)); if (l.every(Boolean)) return l.flat(); } return null; };
  const lgBac = l => l.map(c => c[0]).sort((a, b) => a - b), lgAnh = con => tim(con.filter(c => tay.includes(c[0])), 3, l => { const r = lgBac(l); return r[0] !== r[2] && (r[0] === r[1] || r[1] === r[2]); });
  const lgChin = con => tim(con, 3, l => { const [a, b, c] = lgBac(l); return [a, b, c].reduce((s, r) => s + (r === 14 ? 1 : r <= 9 ? r : 0), 0) % 10 === 9 && a !== c && !(b === a + 1 && c === b + 1); });
  // Mau Binh: cac mau chi la mot phan cua 13 la, phan con lai van ngau nhien
  const mbBac = [2, ...cacBac];
  const mbTps = con => { for (const s of xao([0, 1, 2, 3])) for (const a of xao([2, 3, 4, 5, 6, 7, 8, 9, 10])) { const l = [0, 1, 2, 3, 4].map(i => con.find(c => c[0] === a + i && c[1] === s)); if (l.every(Boolean)) return l; } return null; };
  const mbQuy = n => con => { const l = xao(mbBac).map(r => bac(con, r, 4)).filter(Boolean); return l.length >= n ? l.slice(0, n).flat() : null; };
  // Dong dien bien cua van Lieng; van da xong thi co nuoc, theo, win
  const lgNoi = g => { const t = TRO.lieng.ghe; return !g.done ? 'Chia bài, chờ người chơi' : g.nuoc === 'up' ? 'Người chơi úp' : `Người chơi ${g.nuoc === 'to' ? 'tố' : 'theo'}; ${g.theo.map((x, i) => `${t[i + 1]} ${x ? 'theo' : 'úp'}`).join(', ')}; ${t[g.win]} thắng`; };

  const TL = { '3thong': ['3 đôi thông', thong(3)], '4thong': ['4 đôi thông', thong(4)], tuquy: ['Tứ quý', tuQuy],
    '3heo': ['3 con heo', con => bac(con, 2, 3)], '4heo': ['4 con heo', con => bac(con, 2, 4)], rong: ['Sảnh rồng 3 đến A', doRong], '6doi': ['Sáu đôi', sauDoi] };
  const MAY3 = ['Bảy Phong', 'Út Diễm', 'Năm Khôi'];
  // may: cac ghe may; la: so la moi ghe duoc dat truoc (ghe 0 truoc); rut: ten cua "la sap ra" neu tro co boc, rut giua van
  // danh: may co nuoc de chon (quan tri cam ghe thi tu danh duoc). Nha cai danh theo luat co dinh nen khong co.
  // datTruoc: ghe may khong co luot rieng, quan tri chon san nuoc truoc khi nguoi choi di
  const TRO = {
    tienlen: { ten: 'Tiến Lên', may: [1, 2, 3], ghe: ['Người chơi', ...MAY3], la: [13, 13, 13, 13], mau: TL, danh: true },
    demla: { ten: 'Đếm Lá', may: [1, 2, 3], ghe: ['Người chơi', ...MAY3], la: [13, 13, 13, 13], mau: TL, danh: true },
    samloc: { ten: 'Sâm Lốc', may: [1, 2, 3], ghe: ['Người chơi', ...MAY3], la: [10, 10, 10, 10], danh: true,
      mau: { tuquy: TL.tuquy, '3heo': TL['3heo'], '4heo': TL['4heo'], sanh10: ['Sảnh mười lá', sanh10], '5doi': ['Năm đôi', namDoi] } },
    phom: { ten: 'Phỏm', may: [1, 2, 3], ghe: ['Người chơi', 'Tuyết Lan', 'Tám Nghĩa', 'Hai Thành'], la: [9, 9, 9, 9], rut: 'Lá bốc kế tiếp từ nọc', danh: true,
      mau: { u: ['Ù (ba phỏm sẵn)', phom(3)], ganu: ['Gần ù (hai phỏm và một đôi)', ganU] } },
    xidach: { ten: 'Xì Dách', may: [1], ghe: ['Người chơi', 'Nhà cái'], la: [2, 2], rut: 'Lá rút kế tiếp',
      mau: { xidach: ['Xì dách (A và 10, J, Q, K)', theoBac([14], muoi)], xiban: ['Xì bàng (hai lá A)', theoBac([14], [14])], hai0: ['20 điểm', theoBac(muoi, muoi)] } },
    baicao: { ten: 'Bài Cào', may: [1], ghe: ['Người chơi', 'Nhà cái'], la: [3, 3], mau: { batay: ['Ba tây', theoBac(tay, tay, tay)], chin: ['9 nút', chinNut] } },
    // Mau Binh: nha cai xep bang luat co dinh luc chot nen khong danh tay; chi xem bai va ep bai
    maubinh: { ten: 'Mậu Binh', may: [1], ghe: ['Người chơi', 'Nhà cái'], la: [13, 13], mau: { tps: ['Thùng phá sảnh', mbTps], tuquy: ['Tứ quý', mbQuy(1)], haiquy: ['Hai tứ quý', mbQuy(2)] } },
    // Lieng: ba may quyet cung luc ngay sau nuoc cua nguoi choi nen khong co luot de nhuong: quan tri chon san theo hay up cho tung truong hop
    // (nguoi choi theo, nguoi choi to); chua chon thi may cua ghe quyet theo nguong cua cap (g/lieng.js)
    lieng: { ten: 'Liêng', may: [1, 2, 3], ghe: ['Người chơi', 'Tuyết Lan', 'Tám Nghĩa', 'Hai Thành'], la: [3, 3, 3, 3], danh: true, datTruoc: true,
      mau: { sap: ['Sáp (ba lá cùng số)', lgSap], lieng: ['Liêng (ba lá liên tiếp)', lgLieng], anh: ['Ảnh (ba lá J, Q, K)', lgAnh], chin: ['9 điểm', lgChin] } },
    baccarat: { ten: 'Baccarat', may: [1], ghe: ['Con (Player)', 'Nhà cái (Banker)'], la: [2, 2], rut: 'Lá thứ ba của ván sau', mau: { cai9: ['Cái 9 tự nhiên', tuNhien(9)], cai8: ['Cái 8 tự nhiên', tuNhien(8)] } },
    longho: { ten: 'Rồng Hổ', may: [1], ghe: ['Rồng', 'Hổ (nhà cái)'], la: [1, 1], mau: { hok: ['Hổ ra K', theoBac([13])] } },
    poker: { ten: 'Poker', may: [1], ghe: ['Người chơi', 'Người chia'], la: [5, 0], mau: {} },
    pokerdoi: { ten: 'Poker Đổi Bài', may: [1], ghe: ['Người chơi', 'Người chia'], la: [5, 0], rut: 'Lá đổi kế tiếp', mau: {} },
    caothap: { ten: 'Cao Thấp', may: [1], ghe: ['Người chơi', 'Người chia'], la: [0, 0], rut: 'Lá lật kế tiếp', mau: {} },
  };

  const laDung = c => Array.isArray(c) && c.length === 2 && Number.isInteger(c[0]) && c[0] >= 2 && c[0] <= 14 && Number.isInteger(c[1]) && c[1] >= 0 && c[1] <= 3;
  const dsLa = (l, toiDa) => Array.isArray(l) && l.length <= toiDa && l.every(laDung) && new Set(l.map(khoa)).size === l.length;
  // yc: { <ghe>: { mau } hoac { la: [[r, s]] } }. Tra ve { ghe: { <ghe>: [la] } } hoac { loi }
  function chonBai(tro, yc) {
    const t = Object.hasOwn(TRO, tro) ? TRO[tro] : null;
    if (!t) return { loi: 'Trò này không ép bài được.' };
    if (!yc || typeof yc !== 'object' || !Object.keys(yc).length) return { loi: 'Chưa chọn gì để ép.' };
    const rieng = [], mau = [];
    for (const [k, v] of Object.entries(yc)) {
      const i = +k;
      if (!/^[0-3]$/.test(k) || i >= t.ghe.length || !v || typeof v !== 'object') return { loi: 'Ghế không hợp lệ.' };
      if (v.mau !== undefined) {
        if (!t.may.includes(i) || typeof v.mau !== 'string' || !Object.hasOwn(t.mau, v.mau)) return { loi: 'Mẫu bài không hợp lệ cho ghế này.' };
        mau.push([i, v.mau]);
      } else {
        if (!dsLa(v.la, t.la[i]) || !v.la.length) return { loi: `${t.ghe[i]}: chọn từ 1 đến ${t.la[i]} lá, không trùng nhau.` };
        rieng.push([i, v.la]);
      }
    }
    const daChon = rieng.flatMap(x => x[1]).map(khoa);
    if (new Set(daChon).size !== daChon.length) return { loi: 'Một lá không thể nằm ở hai ghế.' };
    let hong;
    for (let lan = 0; lan < 60; lan++) { // mau chon ngau nhien: thu lai neu vi tri chon truoc chan mau sau
      let con = BO().filter(c => !daChon.includes(khoa(c)));
      const ghe = Object.fromEntries(rieng.map(([i, l]) => [i, l.map(c => [...c])]));
      hong = null;
      for (const [i, m] of mau) {
        const l = t.mau[m][1](con);
        if (!l) { hong = `${t.ghe[i]}: không đủ lá trong bộ cho mẫu "${t.mau[m][0]}" (một bộ 52 lá, mỗi bậc chỉ có 4 lá).`; break; }
        ghe[i] = l; con = con.filter(c => !l.includes(c));
      }
      if (!hong) return { ghe };
    }
    return { loi: hong };
  }

  // Xep bo bai dung theo cach tro chia. ghe: ket qua cua chonBai; d: bo da xao that (lam phan ngau nhien).
  // ke: la thu ba cua Baccarat. first: ghe duoc 10 la (Phom)
  function chia(tro, ghe, d, { first = 0, ke = [] } = {}) {
    const t = TRO[tro], dat = new Set([...Object.values(ghe).flat(), ...ke].map(khoa));
    const con = d.filter(c => !dat.has(khoa(c)));
    const soLa = i => tro === 'phom' ? (i === first ? 10 : 9) : t.la[i];
    const tay = t.ghe.map((_, i) => (ghe[i] || []).slice(0, soLa(i)));
    tay.forEach((l, i) => { while (l.length < soLa(i)) l.push(con.shift()); });
    if (tro === 'tienlen' || tro === 'demla') return tay.flat(); // ghe i nhan 13 la lien tiep
    if (tro === 'samloc') return [...tay.flat(), ...con]; // ghe i nhan 10 la lien tiep, 12 la khong dung
    if (tro === 'phom') return [...con, ...tay.slice().reverse().flat()]; // ghe 0 lay tu cuoi bo truoc
    if (tro === 'poker' || tro === 'pokerdoi') return [...tay[0], ...con]; // nam la dau bo
    if (tro === 'xidach') { const [[m0, m1], [c0, c1]] = tay; return [...con, c1, c0, m1, m0]; } // rut tu cuoi: nguoi choi truoc
    if (tro === 'baicao') { const [m, c] = tay; return [...con, c[2], m[2], c[1], m[1], c[0], m[0]]; } // rut xen ke tu cuoi
    if (tro === 'maubinh') { const [m, c] = tay; return [...con, ...m.map((_, i) => [c[i], m[i]]).reverse().flat()]; } // rut xen ke tu cuoi: nguoi choi truoc
    if (tro === 'lieng') return [...con, ...[2, 1, 0].flatMap(i => [3, 2, 1, 0].map(p => tay[p][i]))]; // rut xen ke tu cuoi: nguoi choi, may 1, 2, 3
    if (tro === 'baccarat') { const [p, b] = tay; return [p[0], b[0], p[1], b[1], ...[0, 1].map(i => ke[i] || con.shift())]; }
    if (tro === 'longho') return [tay[0][0], tay[1][0]];
    return d;
  }
  // Dua cac la da chon len dau noc (la rut tiep theo la phan tu cuoi). Tra ve cac la khong con trong noc
  function dayLen(noc, la) {
    const thieu = [];
    for (let i = la.length - 1; i >= 0; i--) { const j = noc.findIndex(c => khoa(c) === khoa(la[i])); if (j < 0) thieu.push(la[i]); else noc.push(...noc.splice(j, 1)); }
    return thieu;
  }
  return { TRO, chonBai, chia, dayLen, dsLa, khoa, ten, lgNoi };
})();
if (typeof module === 'object') module.exports = DEV_BAN;
