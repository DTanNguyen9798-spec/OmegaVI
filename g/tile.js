// Ti le tra thuong do quan tri dat, nap sau cac tro. CFG.tile = { tro: muc phan tram }; tro khong co trong do thi giu nguyen nhu cu.
// Mot muc ap chung cho moi nguoi: khong nhin nguoi choi, so du hay lich su thang thua. Chi doi HE SO TRA, khong doi cach rut ket qua
// (rieng Dieu va ban ca he so la co dinh nen doi co hoi, dung nhu luat cua hai tro do da ghi).
// Muc moi chi ap khi mo hoac dong mot tro, nen bang tra dang nhin luon la bang dang tinh. Van nhieu buoc ghi muc luc bat dau (truong tile).
const TILE = (() => {
  const co = typeof SL_DL !== 'undefined' && typeof QY !== 'undefined' && typeof SB !== 'undefined' && typeof BN_OUT !== 'undefined'; // test co the chi nap vai tro
  const lam = m => m >= 100 ? Math.round(m) : m >= 20 ? Math.round(m * 10) / 10 : Math.round(m * 100) / 100;
  const tong = a => a.reduce((s, x) => s + x, 0), vi = (x, le = 2) => x.toFixed(le).replace('.', ',').replace(/,?0+$/, '');
  const to = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  const nay = {}; // muc dang ap { tro: phan tram }
  const TRO = {}, tt = (id, x) => { TRO[id] = x; };
  // Chinh tung loai ca va no hu, cung nam trong CFG.tile: 'ca:<tro>:<ca>' = co hoi bat moi vien tinh tren 1 trieu; 'hu:<tro>' = { n: 1/n moi van, x: lan muc dat, bat }
  const ca = {}, hu = {}; // dang ap { tro: { ca: phan trieu } }, { tro: { n, x, bat } }

  // ----- Xac suat tung cua (dem het moi ket qua) -----
  const XX = []; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) XX.push([a, b, c]);
  const BC_P = { 1: 75 / 216, 2: 15 / 216, 3: 1 / 216 };
  const PK_P = [4, 36, 624, 3744, 5108, 10200, 54912, 123552, 337920].map(n => n / 2598960);
  const TB_P = [1, 8, 28, 56, 70, 56, 28, 8, 1].map(n => n / 256);
  const BAC = { p: .4462466, b: .4585974, t: .095156 }, LH = 31 / 415; // giay 8 bo
  // Cua phu Baccarat, giay 8 bo, dem het: doi 31/415; con lai la so cach chia bon la dau tren 416.415.414.413
  const BAC_PHU = { pp: 31 / 415, bp: 31 / 415, ep: 4245234240 / 29518332480, pf: 987395136 / 29518332480, tai: 1 - 11183566080 / 29518332480, xiu: 11183566080 / 29518332480 };
  const KN_P = (k, h) => to(k, h) * to(40 - k, 10 - h) / to(40, 10);
  const RV_P = () => { const n = {}; for (const a of RV_BAG) for (const b of RV_BAG) for (const c of RV_BAG) { const s = [a, b, c].filter(k => k !== 'trai'), k = !s.length ? 'trai' : s.every(x => x === s[0]) ? s[0] : ''; if (k) n[k] = (n[k] || 0) + 1 / RV_BAG.length ** 3; } return n; };

  // ----- Tro nhan he so theo cua -----
  // dat(L): L la ti le (0,95) hoac undefined de ve mac dinh; cua(): [[ten cua, ti le that]] tinh lai tu chinh bang dang ap
  let tx, bc, bac, lh, so36 = 36; // he so dang ap cua tro khong co bang rieng
/*{DEV*/let lhn;
  const lhnBack = (b, win) => win === 'h' ? (lhn ? tron((b.h || 0) * lhn.h) : Math.floor((b.h || 0) * 128 / 10)) + Math.floor((b.d || 0) / 2) + Math.floor((b.t || 0) / 2) : lhn ? tron((b[win] || 0) * lhn.d) : (b[win] || 0) * 2;
/*LIVE:}*/  tt('taixiu', { dat: L => { tx = L && lam(L / (105 / 216)); }, cua: () => [['Tài hoặc Xỉu', 105 / 216 * (tx ?? 2)]], chu: () => [['Thắng ăn 1:1', `Thắng nhận lại x${tx} mức đặt`]] });
  tt('baucua', { dat: L => { const k = L / tong([1, 2, 3].map(n => BC_P[n] * (n + 1))); bc = L && { 1: lam(2 * k), 2: lam(3 * k), 3: lam(4 * k) }; }, cua: () => [['Mỗi con vật', tong([1, 2, 3].map(n => BC_P[n] * (bc?.[n] ?? n + 1)))]],
    chu: () => [['thì ăn 1, 2, 3 lần tiền đặt', `thì nhận lại x${bc[1]}, x${bc[2]}, x${bc[3]} tiền đặt`]] });
  const goc = o => structuredClone(o);
  const XDp = { chan: .5, le: .5, do3: .25, trang3: .25, do4: 1 / 16, trang4: 1 / 16 }, XDg = Object.fromEntries(Object.keys(XD).map(k => [k, XD[k][1]]));
  tt('xocdia', { dat: L => { for (const k in XD) XD[k][1] = L ? lam(L / XDp[k]) : XDg[k]; }, cua: () => Object.keys(XD).map(k => [XD[k][0], XDp[k] * XD[k][1]]) });
  const PKg = PK.map(x => x[1]), pkT = () => tong(PK.map((x, i) => x[1] * PK_P[i]));
  tt('poker', { dat: L => { PK.forEach((x, i) => { x[1] = PKg[i]; }); if (L) { const k = L / pkT(); PK.forEach((x, i) => { x[1] = lam(PKg[i] * k); }); } }, cua: () => [['Mỗi ván', pkT()]] });
  let rvp; const RVg = Object.fromEntries(Object.keys(RV).map(k => [k, RV[k][2]])), rvT = () => { rvp ??= RV_P(); return tong(Object.keys(rvp).map(k => rvp[k] * RV[k][2])); };
  tt('ruong', { dat: L => { for (const k in RV) RV[k][2] = RVg[k]; if (L) { const x = L / rvT(); for (const k in RV) RV[k][2] = lam(RVg[k] * x); } }, cua: () => [['Mỗi đường', rvT()]] });
  const TBg = goc(Object.fromEntries(Object.keys(TB).map(k => [k, TB[k][1]]))), tbT = a => tong(a.map((m, i) => m * TB_P[i]));
  tt('thabi', { dat: L => { for (const k in TB) TB[k][1] = L ? TBg[k].map(m => lam(m * L / tbT(TBg[k]))) : TBg[k]; }, cua: () => Object.values(TB).map(([n, a]) => [`Mức ${n}`, tbT(a)]) });

  // ----- Tro nhieu buoc: he so = muc / xac suat -----
  const buoc = (id, macDinh, doi, cua, chu) => tt(id, { buoc: 1, dat() {}, macDinh, doi, cua: () => cua((nay[id] ?? macDinh) / 100), chu });
  buoc('caothap', 96, p => p / 100, L => [...new Set([12, 10, 8, 6, 4, 2, 1])].map(n => [`Còn ${n} bậc thắng, mỗi bước`, n / 13 * Math.max(1.01, L * 13 / n)]));
  buoc('hainhip', 97, p => p / 100, () => [['Nhịp 1', hnDau() / 2], ...[1, 2, 3, 4, 5, 6].map(d => [`Nhịp 2, viên đầu ${d}, cửa Tài`, hnMul(d, true) * hnTai(d)])]);
  buoc('thuyen', 96, p => p / 100, () => Object.entries(TV).map(([k, [n, p]]) => [`${n}, dừng sau 3 sóng`, tvMul(k, 3) * p ** 3]));
  if (co) {
    buoc('dieu', 96, p => p, L => [['Thu ở x2', dvThat(200, L)], ['Thu ở x10', dvThat(1000, L)]], L => [['là 0,96 / x', `là ${vi(L, 3)} / x`]]);
    const dvThat = (m, L) => L * 100 / m * m / 100;
    buoc('khobau', 96, p => p, () => KB_TRAPS.map(n => [`${n} bẫy, dừng sau 3 ô`, kbMul(n, 3) / 100 * kbC(22, n) / kbC(25, n)]), L => [['0,96 chia cho', `${vi(L, 3)} chia cho`]]);
    for (const { id } of GAMES.filter(g => LU_VUNG[g.id])) buoc(id, 95.5, p => Math.round(p * 10), L => caCua(id, L));

    // ----- Ban choi -----
    const OUTp = k => { let n = 0; for (let i = 0; i < 37; i++) if (BN_OUT[k][2](i)) n++; return n / 37; };
    const OUTg = Object.fromEntries(Object.keys(BN_OUT).map(k => [k, BN_OUT[k][1]])), rouG = BN_DRAW.roulette;
    tt('roulette', { dat: L => { for (const k in BN_OUT) BN_OUT[k][1] = L ? lam(L / OUTp(k)) : OUTg[k]; so36 = L ? lam(L * 37) : 36;
      BN_DRAW.roulette = L ? () => { const n = BN_WHEEL[rnd(37)]; return { res: n, code: n, back: b => tong(Object.entries(b).map(([k, v]) => k[0] === 'n' ? +k.slice(1) === n ? tron(v * so36) : 0 : tron(v * bnRouMul(k, n)))) }; } : rouG; },
      cua: () => [['Số đơn', so36 / 37], ['Đỏ/Đen, Chẵn/Lẻ, 1-18/19-36', OUTp('red') * BN_OUT.red[1]], ['Tá và Cột', OUTp('d1') * BN_OUT.d1[1]]],
      chu: () => [['Số đơn ăn 35:1', `Số đơn nhận lại x${so36}`], ['1-18/19-36 ăn 1:1', `1-18/19-36 nhận lại x${BN_OUT.red[1]}`], ['Tá và Cột ăn 2:1', `Tá và Cột nhận lại x${BN_OUT.d1[1]}`], [/ Cửa nào cũng trả về trung bình [\d,]+%\./, ''], [/^2:1$/, `x${BN_OUT.d1[1]}`]] });
    const bacG = bnBacBack, lhG = bnLhBack;
    bnBacBack = (b, kq) => {
      if (!bac) return bacG(b, kq);
      const win = kq.win ?? kq;
      return (win === 't' ? tron((b.t || 0) * bac.t) + (b.p || 0) + (b.b || 0) : tron((b[win] || 0) * bac[win]))
        + tong(Object.keys(BAC_PHU).map(k => b[k] && bnBacTrung(k, kq) ? tron(b[k] * bac[k]) : 0));
    };
    bnLhBack = (b, win) => !lh ? lhG(b, win) : win === 'h' ? tron((b.h || 0) * lh.h) + Math.floor((b.d || 0) / 2) + Math.floor((b.t || 0) / 2) : tron((b[win] || 0) * lh.d);
    const bacMacDinh = () => ({ p: 2, b: 1.95, t: 9, ...Object.fromEntries(Object.keys(BAC_PHU).map(k => [k, BN_PHU[k][1] / 100])) });
    tt('baccarat', { dat: L => { bac = L && { p: lam((L - BAC.t) / BAC.p), b: lam((L - BAC.t) / BAC.b), t: lam(L / BAC.t), ...Object.fromEntries(Object.entries(BAC_PHU).map(([k, p]) => [k, lam(L / p)])) }; },
      cua: () => { const m = bac || bacMacDinh(); return [['Con', BAC.p * m.p + BAC.t], ['Cái', BAC.b * m.b + BAC.t], ['Hòa', BAC.t * m.t], ...Object.entries(BAC_PHU).map(([k, p]) => [BN_PHU[k][0], p * m[k]])]; },
      // Chu he so cua phu nam trong cau luat (bnLuatPhu) va tren o cuoc
      chu: () => [[bnLuatPhu(), bnLuatPhu(k => `nhận x${bac[k]}`)], [/^ăn 1:1$/, `nhận x${bac.p}`], [/^ăn 0,95:1$/, `nhận x${bac.b}`], [/^ăn 8:1$/, `nhận x${bac.t}`], ...Object.keys(BAC_PHU).map(k => [new RegExp(`^${BN_PHU[k][2]}$`), `nhận x${bac[k]}`]), [/<br>[\s\S]*$/, '']] });
    tt('longho', { dat: L => { lh = L && { d: lam((L - LH / 2) / ((1 - LH) / 2)), h: lam(L / LH) }; }, cua: () => { const m = lh || { d: 2, h: 13 }; return [['Rồng, Hổ', (1 - LH) / 2 * m.d + LH / 2], ['Hòa', LH * m.h]]; },
      chu: () => [[/^ăn 1:1$/, `nhận x${lh.d}`], [/^ăn 12:1$/, `nhận x${lh.h}`], [/<br>[\s\S]*$/, '']] });

/*{DEV*/    // Long Ho Dai Chien (dev/longhoni.js): nhu Rong Ho, rieng cua Hoa tra x12,8 (LUAT.longhoni o live.js). Muc rieng (khuyen mai) dua moi cua chinh ve dung L.
    // Ti le co dinh: quan tri khong chinh, khong co hu
    tt('longhoni', { dat: L => { lhn = L && { d: lam((L - LH / 2) / ((1 - LH) / 2)), h: lam(L / LH) }; }, cua: () => { const m = lhn || { d: 2, h: 12.8 }; return [['Rồng, Hổ', (1 - LH) / 2 * m.d + LH / 2], ['Hòa', LH * m.h]]; },
      chu: () => [[/^ăn 1:1$/, `nhận x${lhn.d}`], [/^ăn 11,8:1$/, `nhận x${lhn.h}`], [/<br>[\s\S]*$/, '']] });
/*LIVE:}*/    // ----- Sicbo, Keno -----
    const sbG = Object.fromEntries(Object.keys(SB).map(k => [k, [SB[k].m, SB[k].mul]])), donG = [...SB_SINGLE], tabG = goc(SB_TABS), sbP = {};
    const don = [0, 75 / 216, 15 / 216, 1 / 216], donT = () => tong(don.map((p, i) => p * SB_SINGLE[i])), motMat = k => k[0] === 's';
    for (const k in SB) if (!motMat(k)) sbP[k] = XX.filter(d => sbG[k][1](d)).length / 216;
    tt('sicbo', { dat: L => {
      donG.forEach((m, i) => { SB_SINGLE[i] = m; }); if (L) { const x = L / donT(); donG.forEach((m, i) => { SB_SINGLE[i] = lam(m * x); }); }
      for (const k in SB) if (!motMat(k)) { const m = L ? lam(L / sbP[k]) : sbG[k][0]; SB[k].m = m; SB[k].mul = L ? d => sbG[k][1](d) ? m : 0 : sbG[k][1]; }
      SB_TABS.mat[1] = L ? `Mặt ra 1 viên x${SB_SINGLE[1]}, 2 viên x${SB_SINGLE[2]}, 3 viên x${SB_SINGLE[3]}.` : tabG.mat[1]; SB_TABS.cap[1] = L ? `Cả hai số cùng xuất hiện: x${SB.c12.m}.` : tabG.cap[1];
    }, cua: () => [...Object.keys(sbP).filter(k => !/^(xiu|le|[dbc][2-6]\d?|t1[1-7])$/.test(k) && !/^c1[3-6]$/.test(k)).map(k => [SB[k].name, sbP[k] * SB[k].m]), ['Một mặt', donT()]] });
    const KNg = goc(KN_PAY), knT = k => tong(Object.entries(KN_PAY[k]).map(([h, m]) => m * KN_P(k, +h)));
    tt('keno', { dat: L => { for (const k in KN_PAY) { Object.assign(KN_PAY[k], KNg[k]); if (L) { const x = L / knT(k); for (const h in KN_PAY[k]) KN_PAY[k][h] = lam(KNg[k][h] * x); } } }, cua: () => Object.keys(KN_PAY).map(k => [`Chọn ${k} số`, knT(k)]) });

    // ----- Quay hinh: ca bang tra nhan cung mot so, nen ti le tra nhan dung so do. Chip cua tung buoc lam tron roi moi cong -----
    // nen: ti le mac dinh, tinh chinh xac (docs/thiet-ke-slot.md); Dem Trung Thu cung tinh chinh xac: 95,2544%
    const nhan = (id, nen, bang, xong) => {
      const luu = bang.map(([o, k]) => goc(o[k])), he = o => typeof o === 'number' ? 1 : 0; let x = 1;
      const doi = (o, k, v) => { if (he(v)) o[k] = v * x; else for (const i in v) doi(o[k], i, v[i]); };
      tt(id, { dat: L => { x = L ? L / nen : 1; bang.forEach(([o, k], i) => { if (L) doi(o, k, luu[i]); else traLai(o, k, luu[i]); }); xong(L); }, cua: () => [['Mỗi ván', nen * x]], quay: 1 });
    };
    const traLai = (o, k, v) => { if (typeof v === 'number') o[k] = v; else for (const i in v) traLai(o[k], i, v[i]); };
    const bocVan = (g, id) => { const r0 = g.round; g.round = (bet, ...r) => { const v = r0(bet, ...r); if (nay[id] === undefined) return v; v.total = 0; for (const s of v.spins || v.steps) { s.win = tron(s.win); v.total += s.win; } return v; }; };
    let slChu = null; const slP0 = slPaytable;
    slPaytable = () => { const L = nay[slId]; const h = slP0(); return L === undefined ? h : h.replace(/(Tổng trả về lý thuyết )(khoảng )?[\d,]+%/, `$1${vi(L)}%`); };
    nhan('denlong', .962399, [[SL_DL, 'p'], [SL_DL, 'scat']], () => {});
    nhan('trungthu', .952544, [[SL_TT, 'p']], () => {});
    for (const id in SL_GAME) bocVan(SL_GAME[id], id);
    if (typeof VT === 'object') { nhan('vuontrai', .95132, [[VT, 'p']], () => {}); bocVan(VT, 'vuontrai'); } // nen: mo phong 15 ti van
    for (const [id, nen, bang] of [['caoboi', .9663, [[QY_CB, 'p'], [QY_CB, 'sc']]], ['movang', .95973, [[QY_MV, 'p'], [QY_MV, 'day']]], ['rongbien', .95033, [[QY_RB, 'p'], [QY_RB, 'sc']]], ['xuongkeo', .95194, [[QY_XK, 'p']]]]) {
      const cu = QY[id].rtp; let v0;
      nhan(id, nen, bang, L => { QY[id].rtp = L ? vi(L * 100) : cu; });
      bocVan(QY[id], id);
    }
    // Gia tri cuc vang nam trong mang const: doi tung phan tu, va dong chu ghi muc cuc vang
    const vangG = [...QY_MVVAL], mv = TRO.movang, mvD = mv.dat, mvB = QY.movang.paytable;
    mv.dat = L => { mvD(L); const x = L ? L / .95973 : 1; vangG.forEach((v, i) => { QY_MVVAL[i] = L ? v * x : v; }); };
    QY.movang.paytable = function () { const h = mvB.call(this); if (nay.movang === undefined) return h; const x = nay.movang / 95.973; return h.replace(/Mỗi cục mang [^<]*? chip,/, `Mỗi cục mang ${[5, 10, 20, 30, 50, 100, 250].map(v => qyU(v * x)).join(' · ')} chip,`); };
  }
  const KHONG = {
    lieng: 'Bài đối kháng: thắng thua do lá bài và cách đánh. Người thắng nhận 95% tổng cược, ép tỉ lệ sẽ thành chia bài gian.',
    maubinh: 'Tỉ lệ trả phụ thuộc cách xếp bài. Bảng trả đã đo với người xếp giỏi nhất, đổi hệ số thì số đo không còn đúng.',
    xidach: 'Tỉ lệ trả phụ thuộc người chơi rút hay dừng lúc nào, nên không có một con số chung để đặt.',
    tienlen: 'Bài đối kháng: thắng thua do lá bài và cách đánh. Người nhất nhận 95% tổng cược, ép tỉ lệ sẽ thành chia bài gian.',
    phom: 'Bài đối kháng: thắng thua do lá bài và cách đánh. Người thắng nhận 95% tổng cược, ép tỉ lệ sẽ thành chia bài gian.',
  };

  const KHOANG = [.85, .99], NEN = { xidach: .963, lieng: .95, maubinh: .97, tienlen: .95, demla: .98, phom: .95 }; // NEN: muc uoc tinh cua cac tro khong co ti le co dinh
  // Chua do duoc duoi 100% voi nguoi choi gioi (docs/cloud/hang-cho.md) thi khong bat hu: hu chi lam ti le tang them
  const CAM_HU = ['tienlen', 'demla', 'lieng', 'samloc', 'maubinh'/*{DEV*/, 'longhoni'/*LIVE:}*/]; // lieng, maubinh: ti le do khong tinh hu
  const tenTro = id => GAMES.find(g => g.id === id)?.name ?? id, phan = v => `${vi(v * 100)}%`;
  const moiTro = () => [...Object.keys(TRO), ...Object.keys(KHONG)];
  const laCa = id => typeof luLoai === 'function' && Object.hasOwn(LU_VUNG, id) && Object.hasOwn(TRO, id);
  const trong = v => v >= KHOANG[0] - 1e-9 && v <= KHOANG[1] + 1e-9;
  const chetMin = m => Math.ceil(KHOANG[0] * 1e6 / m - 1e-6), chetMax = m => Math.floor(KHOANG[1] * 1e6 / m + 1e-6);
  const hopChet = (m, c) => Number.isInteger(c) && c >= chetMin(m) && c <= chetMax(m);
  const hopHu = h => !!h && Number.isInteger(h.n) && h.n >= 10 && h.n <= 1e7 && Number.isInteger(h.x) && h.x >= 1 && h.x <= 1e5 && typeof h.bat === 'boolean';
  const traGoc = id => { const a = TRO[id] ? TRO[id].cua().map(c => c[1]) : [NEN[id]/*{DEV*/ * (nay[id] === undefined || !KM_BAI[id] ? 1 : nay[id] / KM_BAI[id])/*LIVE:}*/]; return [Math.min(...a), Math.max(...a)]; }; // tro goc, chua ke hu
  function caCua(id, L) {
    const c = ca[id], ds = c && luLoai(id);
    if (!c) return [['Mỗi viên trúng cá', L]];
    return [...(ds.some(f => c[f.id] === undefined) ? [['Con không chỉnh riêng', L]] : []), ...ds.filter(f => c[f.id] !== undefined).map(f => [f.name, f.m * c[f.id] / 1e6])];
  }/*{DEV*/ /* Vung ca them ngoai GAMES (Xa Than, Boss Lon): dang ky muc nhu cac vung ca khac de TILE.ap ap muc rieng; khong bao gio bat no hu. Chi DEV */ /* Client gui hu:null: bat no hu len thi moi phat 400, nen chan han o caThem (nhu tienlen, demla) */ function caThem(id) { if (!CAM_HU.includes(id)) CAM_HU.push(id); buoc(id, 95.5, p => Math.round(p * 10), L => caCua(id, L)); }/*LIVE:}*/
  window.caChet = (id, f) => ca[id]?.[f];

  const hop = p => typeof p === 'number' && p >= 85 && p <= 99 && Number.isInteger(p * 2);
  // Ap cau hinh cho moi tro (hoac chi mot tro). Muc sai thi coi nhu mac dinh; hu lam tong ti le ra ngoai khoang thi khong rut
/*{DEV*/  // Bai doi khang (khuyen mai, dev/kmtile.js): muc la phan tram nguoi thang nhan (rieng Xi Dach, Mau Binh: he so nhan theo muc/goc). Tro doc
  // muc tu g.tile cua van; o day chi giu vao nay de man hinh hien va gui kem luc mo van
  const KM_BAI = { tienlen: 95, demla: 95, phom: 95, lieng: 95, xidach: 96, maubinh: 97 };
  // Muc dang ap da tu 85% tro len (hop): cua nao tinh ra 84,9 chi vi lam tron he so thi van coi la dat san, khong tat hu. Tran 99% van xet dung so that
  const sanHu = (id, v) => nay[id] === undefined ? v : Math.max(KHOANG[0], v);
  // Muc ghi trong cau luat cua bai doi khang: van dang do theo muc luc mo (khong ghi = mac dinh), khong co van thi muc hien tai
  const mucBai = id => { const g = w.live?.[id]; return (g && !g.done ? g.tile : nay[id]) ?? KM_BAI[id]; };
  const apBai = (cfg, chi) => { for (const id in KM_BAI) if (!chi || chi === id) { if (hop(cfg?.[id])) nay[id] = cfg[id]; else delete nay[id]; } };
/*LIVE:}*/  function ap(cfg = {}, chi) {
/*{DEV*/    apBai(cfg, chi);
/*LIVE:}*/    for (const id of moiTro()) if (!chi || chi === id) {
      if (TRO[id]) {
        const p = hop(cfg?.[id]) ? cfg[id] : undefined;
        if (p !== nay[id]) { if (p === undefined) delete nay[id]; else nay[id] = p; TRO[id].dat(p && p / 100); }
      }
      const c = {};
      if (laCa(id)) for (const f of luLoai(id)) { const v = cfg?.[`ca:${id}:${f.id}`]; if (hopChet(f.m, v)/*{DEV*/ && !(id === 'xathan' || id === 'bosslon') /* khoa ca:xathan:*, ca:bosslon:* cu: client khong doc caChet o hai tro nay, bo qua de ti may chu khop client (tra 400 neu con ap) *//*LIVE:}*/) c[f.id] = v; }
      if (Object.keys(c).length) ca[id] = c; else delete ca[id];
      const h = cfg?.[`hu:${id}`];
      if (hopHu(h) && h.bat && !CAM_HU.includes(id) && traGoc(id).every(v => trong(/*{DEV*/sanHu(id, v + h.x / h.n)/*LIVE:v + h.x / h.n}*/))) hu[id] = h; else delete hu[id];
    }
  }
  // Thu mot cau hinh roi tra lai muc dang ap
  const dangAp = () => ({ ...nay, ...Object.fromEntries(Object.entries(ca).flatMap(([id, c]) => Object.entries(c).map(([f, v]) => [`ca:${id}:${f}`, v]))), ...Object.fromEntries(Object.entries(hu).map(([id, h]) => [`hu:${id}`, h])) });
  function thu(cfg, fn) { const cu = dangAp(); ap(cfg); try { return fn(); } finally { ap(cu); } }
  // '' la hop le, nguoc lai la cau bao loi cho quan tri
  const kiem = cfg => thu(cfg, () => {
    for (const [k, v] of Object.entries(cfg)) {
      const [loai, id, f] = k.split(':');
      if (TRO[loai]?.tran && v > TRO[loai].tran) return `${tenTro(loai)}: mức cao nhất là ${vi(TRO[loai].tran)}%. ${TRO[loai].loiTran}`;
      if (loai === 'ca') {
        const x = laCa(id) && luLoai(id).find(y => y.id === f);
        if (!x) return 'Không có con cá này.';
        if (!hopChet(x.m, v)) return `${tenTro(id)}, ${x.name}: tỉ lệ chết mỗi viên từ ${vi(chetMin(x.m) / 1e4, 4)}% đến ${vi(chetMax(x.m) / 1e4, 4)}%.`;
      } else if (loai === 'hu') {
        if (!moiTro().includes(id)) return 'Không có trò này.';
        if (!hopHu(v)) return `${tenTro(id)}: hũ cần 1/N với N từ 10 đến 10.000.000, thưởng từ 1 đến 100.000 lần mức đặt, đều là số nguyên.`;
        if (v.bat && CAM_HU.includes(id)) return `${tenTro(id)}: tạm không bật hũ, vì chưa đo tỉ lệ thu về khi có thêm hũ.`;
        if (v.bat && !hu[id]) { const [a, b] = traGoc(id).map(x => x + v.x / v.n); return `${tenTro(id)}: tính cả hũ thì tỉ lệ trả là ${a === b ? phan(a) : `${phan(a)} đến ${phan(b)}`}, phải nằm trong ${phan(KHOANG[0])} đến ${phan(KHOANG[1])}.`; }
      }
    }
    return '';
  });
  // So lieu cho hai muc quan tri Ca ban va No hu, tinh theo cau hinh cfg
  const bangThem = cfg => thu(cfg, () => ({
    khoang: KHOANG,
    ca: Object.fromEntries(Object.keys(TRO).filter(laCa).map(id => [id, { ten: LU_VUNG[id].ten, ds: luLoai(id).map(f => {
      const h = luHinh(f.id), [khung, cot, , , rong, cao] = LU_ANH[h];
      return { id: f.id, ten: f.name, m: f.m, chung: (nay[id] ?? 95.5) * 1e4 / f.m, min: chetMin(f.m), max: chetMax(f.m), anh: /*{DEV*/h === 'ldphuong' ? `/dev/xathan/${h}.webp` : /*LIVE:}*/`assets/generated/${/*{DEV*/(h.startsWith('ld') || luMT(h) || luLaMoi(h) ? 'cadev' : id === 'xathan' ? 'ca' : LU_VUNG[id].thu)/*LIVE:LU_VUNG[id].thu}*/}/lop/${/*{DEV*/LU_VL.includes(h) ? h + 'v' : /*LIVE:}*/h}.webp`, cot, hang: Math.ceil(khung / cot), rong, cao };
    }) }])),
    hu: Object.fromEntries(moiTro().map(id => [id, { goc: traGoc(id), uoc: !TRO[id] }])),
  }));

  // Muc dang dung cho tro: van dang do thi theo muc ghi luc bat dau (khong ghi = mac dinh)
  const mucCua = id => { const g = w.live[id]; return TRO[id]?.buoc && g && !g.done ? g.tile : nay[id]; };
  window.tile = id => { if (id === 'taixiu') return tx; if (id === 'baucua') return bc; const p = mucCua(id); return p === undefined ? undefined : TRO[id]?.doi(p); };
  window.tileMoi = id => nay[id] === undefined ? {} : { tile: nay[id] };

  // ----- Luat va bang tra nguoi choi thay -----
  const LE = 'Chip lẻ được làm tròn lên hoặc xuống ngẫu nhiên, cơ hội đúng bằng phần lẻ.';
  function vietLuat(id) {
    const p = mucCua(id), body = $('body');
    if (p === undefined || !body?.querySelectorAll) return;
    const L = p / 100, chu = TRO[id].chu?.(L) || [], luat = [...body.querySelectorAll('.rule:not(.hu-chu)')];
    if (chu.length) for (const e of [...luat, ...body.querySelectorAll('small')]) { let h = e.innerHTML; for (const [a, b] of chu) h = h.replace(a, b); if (h !== e.innerHTML) e.innerHTML = h; }
    // Chu SVG tren o cuoc (ban Baccarat, Rong Ho) va nhan doc "ten, cach an, ..." cua o do
    if (chu.length) {
      const doi = o => chu.reduce((h, [a, b]) => h.replace(a, b), o);
      for (const e of body.querySelectorAll('text.bn-an')) { const o = e.firstElementChild || e, h = doi(o.textContent); if (h !== o.textContent) o.textContent = h; }
      for (const e of body.querySelectorAll('g[data-bn][aria-label]')) e.setAttribute('aria-label', e.getAttribute('aria-label').split(', ').map(doi).join(', '));
    }
    const e = luat.at(-1) || body.querySelector('.pays') || body.querySelector('.msg');
    if (!e || body.querySelector('.tile-chu') || ca[id]) return; // ca chinh rieng: luat cua tro ban ca tu ghi theo tung loai
    /*{DEV*/if (kmKhac(id)) return; /*LIVE:}*/const x = document.createElement('p'); x.className = 'rule tile-chu';
    x.textContent = `Tỉ lệ trả về lý thuyết của trò này: khoảng ${vi(p)}%${TRO[id].buoc && !LU_VUNG[id] ? ' mỗi bước' : ''}${hu[id] ? ' (chưa tính hũ)' : ''}. Áp dụng như nhau cho mọi người chơi.${TRO[id].buoc ? '' : ' ' + LE}`;
    e.after(x);
  }
  // Dong luat cua hu
  function vietHu(id) {
    const h = hu[id], body = $('body');
    if (!h || !body?.querySelectorAll || body.querySelector('.hu-chu')) return;
    const [a, b] = traGoc(id).map(v => v + h.x / h.n), x = document.createElement('p'), so = n => n.toLocaleString('vi-VN');
    x.className = 'rule hu-chu';
    x.textContent = `Nổ hũ: mỗi ${laCa(id) ? 'mẻ lưới' : 'ván'} chơi xong có cơ hội 1/${so(h.n)} nhận thêm ${so(h.x)} lần số chip đã đặt trong ${laCa(id) ? 'mẻ' : 'ván'} đó. Máy rút ngẫu nhiên sau kết quả, như nhau cho mọi người. Tính cả hũ, tỉ lệ trả về lý thuyết ${TRO[id] ? '' : 'ước tính '}${a === b ? `khoảng ${phan(a)}` : `từ ${phan(a)} đến ${phan(b)}`}.`;
    const e = [...body.querySelectorAll('.rule')].at(-1);
    if (e) e.after(x); else body.append(x);
  }
  /*{DEV*/// Ti le rieng va khuyen mai nap (dev/kmtile.js): may chu gui kem trong CFG.kmTile. Chu phai theo muc cua bang dang hien:
  // van dang do giu muc luc mo, ke ca khi khuyen mai bat dau hay het giua chung. kmDung: cac muc rieng dang ap vao nay
  let kmDung = {};
  const cfgNay = () => typeof CFG !== 'undefined' && CFG || {}, vanDo = id => { const g = w.live?.[id]; return g && !g.done && (TRO[id]?.buoc || g.may && g.van) ? g : null; };
  // Cac muc cua mot tro trong mot bo muc, ke ca tung loai ca, thanh chuoi de so ('' la khong co)
  const cuaTro = (o, id) => Object.entries(o || {}).filter(([k]) => k === id || k.startsWith(`ca:${id}:`)).join(';');
  // Tro nhieu cua, ban ca co loai chinh rieng: khong co mot muc chung nen ghi ca khoang, khong ghi so diem giam
  const kmVi = id => {
    const k = cfgNay().kmTile, h = k?.khoang?.[id], v = k?.vi?.[id]; if (!h || !v) return '';
    return ` ${v > 0 ? 'Thấp' : 'Cao'} hơn mức chung (${h[0] === h[1] ? `khoảng ${vi(h[0])}%` : `từ ${vi(h[0])}% đến ${vi(h[1])}% tùy ${laCa(id) ? 'loài' : 'cửa'}`}) vì bạn đang nhận khuyến mãi nạp.`;
  };
  // Tro nay dang co muc khac muc chung (van dang do, bang dang hien, hoac van sap mo)
  function kmKhac(id) {
    if (laCa(id)) return !!cuaTro(cfgNay().kmTile?.tile, id) || !!cuaTro(kmDung, id);
    if (!TRO[id] && !KM_BAI[id]) return false;
    const g = vanDo(id), c = cfgNay(); return c.kmTile?.tile?.[id] !== undefined || (g ? g.tile !== c.tile?.[id] : kmDung[id] !== undefined);
  }
  // Dem La chi cat phe tren chip nguoi ve nhat thu duoc (g/demla.js dlTra), von giu truoc khong bi cat nen ti le tra that khong tut nhu so diem:
  // ghi muc phe (100 - muc), khong ghi ti le tra
  function vietPhe(body, c, k, g) {
    const e = k?.tile?.demla, chung = c.tile?.demla ?? k?.chung?.demla ?? 95, nay = g ? g.tile ?? 95 : kmDung.demla ?? chung, phe = p => `${vi(100 - p)}% trên chip thắng`, cau = [];
    if (g) {
      cau.push(`Ván đang dở giữ mức phế lúc mở ván: ${phe(nay)}.`);
      if (e === undefined) cau.push(`Ván sau theo mức phế chung của trò: ${phe(chung)}.`);
      else if (e !== g.tile) cau.push('Ván sau theo mức phế của bạn.');
    } else if (kmDung.demla !== e) cau.push('Mức phế vừa đổi. Đóng trò rồi mở lại để xem mức mới.');
    if (e !== undefined && (g || kmDung.demla === e)) {
      const d = k.giam?.demla;
      cau.push(`Mức phế của bạn ở trò này: ${phe(e)}, mức chung của trò là ${vi(100 - chung)}%${d ? ` (${d > 0 ? 'tăng' : 'giảm'} ${vi(Math.abs(d))} điểm vì bạn đang nhận khuyến mãi nạp)` : ''}. Chỉ áp cho tài khoản của bạn.`);
    }
    for (const li of body.querySelectorAll('li')) if (li.innerHTML.includes('trừ 5% phế')) li.innerHTML = li.innerHTML.replace('trừ 5% phế', `trừ ${vi(100 - nay)}% phế`);
    const x = document.createElement('p'); x.className = 'rule km-chu'; x.textContent = cau.join(' ');
    const r = [...body.querySelectorAll('.rule')].at(-1); if (r) r.after(x); else body.append(x);
  }
  function vietKm(id) {
    const body = $('body'); if (!body?.querySelectorAll || body.querySelector('.km-chu') || !kmKhac(id)) return;
    const c = cfgNay(), k = c.kmTile, e = k?.tile?.[id], bc = laCa(id), g = bc ? null : vanDo(id);
    if (id === 'demla') return vietPhe(body, c, k, g);
    const chung = c.tile?.[id] ?? k?.chung?.[id] ?? TRO[id]?.macDinh ?? KM_BAI[id], moi = TRO[id]?.buoc && !bc ? ' mỗi bước' : '', cau = [];
    const M = v => `khoảng ${vi(v)}%${moi}`, co = !!cuaTro(k?.tile, id), dangAp = cuaTro(kmDung, id) === cuaTro(k?.tile, id);
    if (g) {
      const p = g.tile ?? TRO[id]?.macDinh ?? (c.tile?.[id] === undefined ? chung : undefined); // van khong ghi muc = mac dinh cua tro
      cau.push(p === undefined ? 'Ván đang dở giữ mức trả mặc định của trò, như lúc mở ván.' : `Ván đang dở giữ tỉ lệ trả lúc mở ván: ${M(p)}.`);
      if (!co) cau.push(chung === undefined ? 'Ván sau theo tỉ lệ chung của trò.' : `Ván sau theo tỉ lệ chung của trò: ${M(chung)}.`);
      else if (e !== g.tile) cau.push('Ván sau theo tỉ lệ trả của bạn.');
    } else if (!dangAp) cau.push('Tỉ lệ trả vừa đổi. Đóng trò rồi mở lại để xem mức mới.');
    if (co && (g || dangAp)) {
      const d = k.giam?.[id], t = k.toi?.[id]; // t: khoang muc cua nguoi nay giua cac loai ca
      if (k.khoang?.[id]) cau.push(`Tỉ lệ trả thật của bạn ở trò này: ${t && t[0] !== t[1] ? `từ ${vi(t[0])} đến ${vi(t[1])}% tùy loài` : M(t?.[0] ?? e)}.${kmVi(id)}`);
      else cau.push(`Tỉ lệ trả thật của bạn ở trò này: ${M(e)}${chung === undefined ? '' : `, tỉ lệ chung của trò là ${vi(chung)}%`}${d ? ` (${d > 0 ? 'giảm' : 'tăng'} ${vi(Math.abs(d))} điểm vì bạn đang nhận khuyến mãi nạp)` : ''}.`);
      cau.push('Chỉ áp cho tài khoản của bạn.');
    }
    const x = document.createElement('p'); x.className = 'rule km-chu'; x.textContent = cau.join(' ');
    const r = [...body.querySelectorAll('.rule')].at(-1); if (r) r.after(x); else body.append(x);
  }
  window.kmGhi = id => { vietHu(id); vietKm(id); }; // man phong chung (dev) ve khong qua PLAY goc
  // Tien Len, Dem La, Sam Loc, Phom tu ve lai (doi muc cuoc, chon bai, tung nuoc) khong qua PLAY: ghi lai cac dong nay sau moi lan ve. Ham nao cung tu bo qua khi dong cua no da co
  const vietLai = (ve, tro) => (...a) => { const r = ve(...a), id = tro(); if (TRO[id]) vietLuat(id); vietHu(id); vietKm(id); return r; };
  if (typeof tlRender === 'function') tlRender = vietLai(tlRender, () => tlKieu.khoa);
  if (typeof pmDraw === 'function') pmDraw = vietLai(pmDraw, () => 'phom');
/*LIVE:}*/for (const id of moiTro()) if (PLAY[id]) { const ve0 = PLAY[id]; PLAY[id] = (...a) => { const r = ve0(...a); if (TRO[id]) vietLuat(id); vietHu(id);/*{DEV*/ vietKm(id);/*LIVE:}*/ return r; }; }
  // Tro nap sau tep nay (Than Tai, Kho Ngoc, Bai Cao) van phai ghi dong hu khi hu dang bat
  const daGhi = new Set(moiTro().filter(id => PLAY[id]));
  if (typeof addEventListener === 'function') addEventListener('DOMContentLoaded', () => {
    for (const id of moiTro()) if (PLAY[id] && !daGhi.has(id)) { const ve0 = PLAY[id]; PLAY[id] = (...a) => { const r = ve0(...a); vietHu(id);/*{DEV*/ vietKm(id);/*LIVE:}*/ return r; }; }
  });

  // No hu: hien tin va hieu ung sau khi tro dien xong ket qua
  function anHu(chip, bet) {
    const phat = () => $('body')?.inert === true || !!document.querySelector?.('#body [aria-busy=true]') || (typeof tlPhat !== 'undefined' && tlPhat) || (typeof pmPhat !== 'undefined' && pmPhat) || window.huDien?.(); // phat: may chu da tinh, man choi con dang dien lai
    const o = () => { const d = $('dlg'); return d?.open === true ? String(d.className) : ''; }, mo = o(), roi = () => mo && o() !== mo; // dong tro truoc khi hien: thoi, chip da tinh roi
    const hien = () => { if (roi() || phat()) return; window.celebrate?.(chip, bet); window.huLon?.(chip); }; // huLon (g/nohu.js): man no hu toan khung. Qua lau van chua dien xong (the chua cao) thi bo, khong lo truoc
    const dien = lan => roi() ? 0 : phat() && lan < 240 ? setTimeout(dien, 500, lan + 1) : setTimeout(hien, 1600);
    dien(0);
  }
  function baoHu(id, chip, bet) {
    window.noHu?.({ id: `hu${Date.now()}-${rnd(1e6)}`, ten: 'Bạn', tro: id, chip });
    anHu(chip, bet);
  }

  // ----- Dem chip dat, tra theo tro: may chu dung de lap bao cao. so: { tro: [dat, tra, van] }, chi tang -----
  const settle0 = settle;
  settle = (id, bet, back) => {
    // Hu rut rieng sau ket qua, khong nhin nguoi choi. Dieu thu o x1.00 khong chiu rui ro nen khong tinh
    const h = hu[id], them = h && bet > 0 && !(id === 'dieu' && back === bet) && rnd(h.n) === 0 ? bet * h.x : 0;
    back += them;
    const s = (w.so ||= {}), o = s[id] || [0, 0, 0];
    s[id] = [o[0] + bet, o[1] + back, o[2] + 1];
    settle0(id, bet, back);
    if (them) setTimeout(() => baoHu(id, them, bet)); // sau khi tro bat dau dien, de tin hu doi dien xong
  };

/*{DEV*/const kmCfg = () => { kmDung = { ...CFG.kmTile?.tile }; return { ...CFG.tile, ...kmDung }; }; // ti le rieng va khuyen mai: may chu gui kem muc that cua nguoi nay. Goi ngay luc ap
/*LIVE:}*/  if (typeof leave === 'function' && typeof applyCfg === 'function') {
    const leave0 = leave, cfg0 = applyCfg;
    leave = () => { leave0(); ap(/*{DEV*/kmCfg() ?? /*LIVE:}*/CFG.tile); };
    applyCfg = c => { cfg0(c); if (!$('dlg').open) ap(/*{DEV*/kmCfg() ?? /*LIVE:}*/CFG.tile); };
    ap(/*{DEV*/kmCfg() ?? /*LIVE:}*/CFG.tile);
  }
  // ----- Ban chung Casino Live: may chu (live.js) tra bang ban(), giao dien (g/live.js) hien bang heLive() va luatLive() -----
  const ban = (id, b, k) => /*{DEV*/id === 'longhoni' ? lhnBack(b, k.win) : /*LIVE:}*/id === 'longho' ? bnLhBack(b, k.win) : id === 'baccarat' ? bnBacBack(b, k) : id === 'sicbo' ? sbBack(b, k.d)
    : tong(Object.entries(b).map(([c, v]) => id === 'xocdia' ? XD[c][2](tong(k.d)) ? tron(v * XD[c][1]) : 0 : c[0] === 'n' ? +c.slice(1) === k.n ? tron(v * so36) : 0 : tron(v * bnRouMul(c, k.n))));
  const heLive = (id, k) => { const m = /*{DEV*/id === 'longhoni' ? lhn : /*LIVE:}*/id === 'longho' ? lh : bac; return m && 'x' + String(m[k]).replace('.', ','); };
  const luatLive = (id, s) => { const phu = id === 'baccarat' ? ' ' + bnLuatPhu(nay[id] === undefined ? undefined : k => `nhận ${heLive(id, k)}`) : ''; if (nay[id] === undefined) return s + phu; const h = x => 'x' + String(x).replace('.', ','), cua = { longho: () => `Rồng, Hổ nhận lại ${h(lh.d)}, Hòa ${h(lh.h)}.`, baccarat: () => `Con nhận lại ${h(bac.p)}, Cái ${h(bac.b)}, Hòa ${h(bac.t)}.`, roulette: () => `Số đơn nhận lại ${h(so36)}. Đỏ/Đen, Chẵn/Lẻ, 1-18/19-36 nhận lại ${h(BN_OUT.red[1])}. Tá và Cột nhận lại ${h(BN_OUT.d1[1])}.` }[id];
/*{DEV*/    if (kmDung[id] !== undefined) return `${cua ? s.replace(/(Rồng, Hổ ăn|Con ăn|Số đơn ăn).*?(12:1|8:1|ăn 2:1)\./, cua) : s}${phu} Tỉ lệ trả thật của bạn ở trò này: khoảng ${vi(nay[id])}%.${kmVi(id)} Chỉ áp cho tài khoản của bạn. ${LE}`;
/*LIVE:}*/    return `${cua ? s.replace(/(Rồng, Hổ ăn|Con ăn|Số đơn ăn).*?(12:1|8:1|ăn 2:1)\./, cua) : s}${phu} Tỉ lệ trả về lý thuyết của trò này: khoảng ${vi(nay[id])}%. ${LE}`; };

  /*{DEV*/// Muc mac dinh cua tung tro cho ti le khuyen mai (dev/kmtile.js): tro co mot muc chung (lech khong qua 0,5 diem) thi co so; ban ca khong tinh
  const macDinhKm = () => thu({}, () => Object.fromEntries(Object.keys(TRO).filter(id => !(typeof LU_VUNG !== 'undefined' && Object.hasOwn(LU_VUNG, id))).map(id => {
    const a = TRO[id].cua().map(c => c[1]), lo = Math.min(...a), hi = Math.max(...a);
    return [id, !(hi - lo <= .005) ? null : Math.round((lo + hi) / 2 * 1e4) / 100];
  })));
/*LIVE:}*/return { anHu, ban, heLive, luatLive, TRO, KHONG, ap, hop, nay, hu, thu, /*{DEV*/macDinhKm, mucBai, caThem, /*LIVE:}*/kiem, bangThem, bang: () => Object.fromEntries(Object.keys(TRO).map(id => [id, TRO[id].cua()])) };
})();
