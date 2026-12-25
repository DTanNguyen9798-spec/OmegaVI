// Kich ban cho van ke. dev.js doc ten va mo ta; ham tao() chi chay o trinh duyet, dung bien cua cac tro.
// Kich ban "suyt" chi de xem hinh va tieng luc thua sat nut. Chung chi co o ban Dev: server.js khong phuc vu thu muc dev/.
// tao() tra ve: q (cac so rnd() se tra, theo thu tu goi; ham thi goi luc can), bai (ca bo bai cho deck()), truoc (ghe di truoc)
const DEV_KICHBAN = (() => {
  const lap = (n, v) => Array(n).fill(v), xx = (...d) => ({ q: d.map(x => x - 1) });
  const khoa = c => c[0] * 4 + c[1];
  const tru = (bo, bot) => { const s = new Set(bot.map(khoa)); return bo.filter(c => !s.has(khoa(c))); };
  // Bo bai du 52 la: dau o dau bo, rut lay tu cuoi bo theo dung thu tu ghi, phan con lai ngau nhien
  const bo = (dau, rut = []) => [...dau, ...tru(deck(), [...dau, ...rut]), ...rut.slice().reverse()];
  // Sam Loc: phan con lai ngau nhien khong duoc cho may toi trang, neu khong kich ban hong
  const boSam = dau => { for (;;) { const b = bo(dau); if (![1, 2, 3].some(p => smWhite(b.slice(p * 10, p * 10 + 10).map(tlCode)))) return b; } };
  const nhieuNhat = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0];
  // Poker Doi Bai: chia nam la roi (khong dung toi nam la muon ra), khi doi ca nam thi rnd chon dung cac la do
  const doi = muon => {
    const dau = tru(deck(), muon).slice(0, 5), con = [];
    for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) con.push([r, s]);
    return { bai: [...dau, ...tru(deck(), dau)], q: muon.map((c, i) => tru(con, [...dau, ...muon.slice(0, i)]).findIndex(x => khoa(x) === khoa(c))) };
  };
  // Mau Binh: muoi ba la cua ban, muoi ba la cua nha cai
  const mb = (me, cai) => ({ bai: bo([], me.flatMap((c, i) => [c, cai[i]])) });
  const MB_TO = [[14, 0], [14, 3], [12, 0], [7, 0], [7, 2], [7, 1], [2, 0], [2, 1], [9, 2], [10, 2], [11, 2], [12, 2], [13, 2]], MB_NHO = [[2, 3], [3, 2], [4, 0], [3, 1], [3, 3], [5, 3], [6, 0], [8, 1], [4, 1], [4, 3], [6, 2], [8, 0], [10, 3]];
  const MB_VUA = [[14, 2], [14, 1], [2, 0], [11, 2], [11, 0], [9, 2], [5, 3], [5, 0], [10, 2], [9, 3], [8, 1], [7, 3], [6, 2]], MB_CUOI = [[14, 0], [3, 2], [2, 2], [12, 3], [12, 0], [8, 2], [6, 0], [4, 1], [13, 2], [13, 1], [13, 0], [7, 2], [7, 1]];
  const MB_NGANG = [[14, 1], [13, 0], [12, 2], [9, 2], [9, 3], [8, 3], [5, 1], [5, 2], [10, 3], [11, 1], [12, 0], [13, 2], [14, 3]];
  // Cao thap: moi la la rnd(13) roi rnd(4)
  const la = (...bac) => ({ q: bac.flatMap((r, i) => [r - 2, i % 4]) });
  // Giay bai 8 bo giu nguyen giua cac van nen phai tim la luc rut
  const giay = (...cards) => ({ q: cards.map((c, i) => () => BN_SHOE.findIndex((x, j) => j >= i && khoa(x) === khoa(c)) - i) });
  // Keno: chon dung 10 bong muon ra, di theo cach xao cua knDraw
  const bong = muon => { const a = Array.from({ length: 40 }, (_, i) => i + 1); return { q: muon.map((t, i) => { const j = a.indexOf(t); [a[i], a[j]] = [a[j], a[i]]; return j - i; }) }; };
  const khac = () => { const a = Array.from({ length: 40 }, (_, i) => i + 1).filter(n => !knPicks.includes(n)); return a.map(n => [rnd(1e6), n]).sort((x, y) => x[0] - y[0]).map(x => x[1]); };
  const dieu = c => ({ q: [Math.floor(96 * DV_N / c) - 1] });
  const den = l => ({ q: l.map(k => SL_DLBAG.indexOf(k)) }), trang = l => ({ q: l.map(k => SL_TTBAG.indexOf(k)) });
  // Bon tro quay moi (g/quay.js): moi cot mot tui boc rieng
  const quay = (id, l) => ({ q: l.map((k, i) => QY[id].T.bags[Math.floor(i / QY[id].rows)].indexOf(k)) });
  const xep = () => Array.from({ length: 30 }, (_, i) => Object.keys(SL_TT.w)[i % 8]); // moi hinh nhieu nhat 4 o
  // Vuon Trai Ngot: moi cot mot tui boc. vuonXep: moi cot mot loai trai nen khong day nao trung
  const vuon = l => ({ q: l.map((k, i) => VT.bags()[Math.floor(i / VT.rows) % VT.cols].indexOf(k)) });
  const vuonXep = () => ['man', 'chom', 'khe', 'mang', 'thanh'].flatMap(k => lap(4, k));
  const kb = (ten, mota, tao) => ({ ten, mota, tao });
  // noHu: true la kich ban no hu. Van ra va tra tu 10 lan muc dat thi moi nguoi dang mo sanh Dev thay thong bao
  const hu = (...a) => ({ ...kb(...a), noHu: true });
  // Lo To: thu tu bi muon ra, di theo cach xao cua loRut; to dang cam la loTo
  const biLoto = muon => { const a = Array.from({ length: 90 }, (_, i) => i + 1); return { q: muon.map((t, i) => { const j = a.indexOf(t); [a[i], a[j]] = [a[j], a[i]]; return j - i; }) }; };
  const ngoaiTo = () => Array.from({ length: 90 }, (_, i) => i + 1).filter(n => !loTo.flat().includes(n)).map(n => [rnd(1e6), n]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  // Dua Thu: ep ca thu hang theo cach rut cua dtRut (moi lan lay mot con trong cac con con lai)
  const dtEp = thu => { const con = DT.map(x => [x[0], x[2]]); return { q: thu.map(k => { const i = con.findIndex(c => c[0] === k), v = con.slice(0, i).reduce((s, c) => s + c[1], 0); con.splice(i, 1); return v; }) }; };
  const dtDau = (...dau) => dtEp([...dau, ...DT.map(x => x[0]).filter(k => !dau.includes(k))]);
  const dtTraCon = k => (dtBets[k] || 0) * DT_HE[k], dtXep = () => DT.map(x => x[0]).sort((a, b) => dtTraCon(a) - dtTraCon(b));
  const dtKhac = () => dtXep()[0]; // con khong dat (hoac dat tra it nhat)
  return {
    // Lieng chia xen ke tu cuoi bo: ban, may 1, 2, 3. Ba may trong ca ba van deu du manh de theo o moi cap
    lieng: {
      thang: kb('Sáp Át', 'Bạn ba lá A, ba máy đều Ảnh: bấm Theo gà hay Tố đều thắng cả gà', () => ({ bai: bo([], [[14, 3], [11, 0], [11, 1], [11, 2], [14, 2], [12, 0], [12, 1], [12, 2], [14, 1], [13, 0], [13, 1], [13, 2]]) })),
      thua: kb('Máy có Sáp', 'Bạn 1 điểm, Tuyết Lan ba lá A: theo là thua', () => ({ bai: bo([], [[2, 0], [14, 3], [11, 1], [11, 2], [3, 0], [14, 2], [12, 1], [12, 2], [6, 1], [14, 1], [13, 1], [13, 2]]) })),
      suyt: kb('Suýt: 9 điểm thua Ảnh', 'Bạn 9 điểm, ba máy đều Ảnh', () => ({ bai: bo([], [[2, 0], [11, 0], [11, 1], [11, 2], [3, 0], [12, 0], [12, 1], [12, 2], [4, 1], [13, 0], [13, 1], [13, 2]]) })),
    },
    // Mau Binh chia xen ke tu cuoi bo: ban, nha cai. Bam Xep goi y roi Chot
    maubinh: {
      thang: kb('Ăn cả ba chi', 'Bấm Xếp gợi ý rồi Chốt: đôi A, cù lũ 7, thùng phá sảnh, x2,1', () => mb(MB_TO, MB_NHO)),
      nho: kb('Ăn hai chi', 'Bấm Xếp gợi ý rồi Chốt: thua chi cuối, x1,2', () => mb(MB_VUA, MB_CUOI)),
      thua: kb('Nhà cái ăn cả ba chi', 'Nhà cái có đôi A, cù lũ 7, thùng phá sảnh', () => mb(MB_NHO, MB_TO)),
      suyt: kb('Suýt: bằng bài cả ba chi', 'Hai bên cùng bậc bài, bằng nhau thì nhà cái ăn', () => mb(MB_NGANG, MB_NGANG.map(([r, s]) => [r, (s + 2) % 4]))),
    },
    duathu: {
      nho: kb('Con đặt về nhất, lời ít nhất', 'Con bạn đặt có mức trả nhỏ nhất mà vẫn lời về nhất', () => dtDau(dtXep().find(k => dtTraCon(k) > Object.values(dtBets).reduce((a, b) => a + b, 0)) ?? dtXep().at(-1))),
      lon: kb('Con đặt trả cao nhất về nhất', 'Con bạn đặt trả nhiều nhất về nhất', () => dtDau(dtXep().at(-1))),
      truot: kb('Con bạn không đặt về nhất', 'Đặt cả sáu con thì con trả ít nhất về nhất', () => dtDau(dtKhac())),
      suyt: kb('Suýt: con đặt về nhì', 'Con bạn đặt trả nhiều nhất về sát sau con khác', () => { const a = dtXep().at(-1); return dtDau(dtXep().find(k => k !== a), a); }),
    },
    loto: {
      kinhsom: hu('Kinh ở bi thứ 5', 'Hàng đầu đủ ngay 5 bi đầu', () => biLoto([...loTo[0], ...ngoaiTo()].slice(0, 60))),
      nho: kb('Kinh ở bi thứ 50: x2', 'Hàng đầu đủ ở bi thứ 50', () => { const k = ngoaiTo(); return biLoto([...loTo[0].slice(0, 4), ...k.slice(0, 45), loTo[0][4], ...k.slice(45, 55)]); }),
      hoanvon: kb('Kinh muộn: hoàn vốn', 'Hàng đầu đủ ở bi thứ 55', () => { const k = ngoaiTo(); return biLoto([...loTo[0].slice(0, 4), ...k.slice(0, 50), loTo[0][4], ...k.slice(50, 55)]); }),
      truot: kb('Không kinh', 'Không số nào trên tờ ra', () => biLoto(ngoaiTo().slice(0, 60))),
      suyt: kb('Suýt: hàng nào cũng thiếu một', 'Ba hàng đều được 4 số', () => biLoto([...loTo.flatMap(h => h.slice(0, 4)), ...ngoaiTo()].slice(0, 60))),
    },
    taixiu: {
      boba: kb('Bộ ba 6', 'Ra 6-6-6: cả Tài lẫn Xỉu đều thua', () => xx(6, 6, 6)),
      tai17: kb('Tài 17 điểm', 'Ra 6-6-5: đặt Tài ăn 1:1', () => xx(6, 6, 5)),
      xiu4: kb('Xỉu 4 điểm', 'Ra 1-1-2: đặt Xỉu ăn 1:1', () => xx(1, 1, 2)),
      suyt: kb('Suýt: Tài thiếu 1 điểm', 'Ra 6-3-1, tổng 10: đặt Tài thua sát nút', () => xx(6, 3, 1)),
    },
    baucua: {
      bacon: kb('Ba con giống nhau', 'Ba viên cùng ra con bạn đặt nhiều nhất', () => ({ q: lap(3, Object.keys(BC).indexOf(nhieuNhat(bets))) })),
      truot: kb('Trượt hết', 'Ba viên cùng ra một con bạn không đặt (đặt cả sáu con thì ra con đặt ít nhất)', () => { const k = Object.keys(BC); return { q: lap(3, k.indexOf(k.slice().sort((a, b) => (bets[a] || 0) - (bets[b] || 0))[0])) }; }),
      suyt: kb('Suýt: hai con, thiếu một', 'Hai viên ra con bạn đặt nhiều nhất, viên cuối ra con bạn đặt ít nhất. Vẫn trả cho hai viên trúng', () => { const k = Object.keys(BC), a = k.indexOf(nhieuNhat(bets)); return { q: [a, a, k.indexOf(k.filter((x, i) => i !== a).sort((x, y) => (bets[x] || 0) - (bets[y] || 0))[0])] }; }),
    },
    xidach: {
      xidach: kb('Xì dách', 'Hai lá đầu A và K: trả x2,5, kết thúc ngay', () => ({ bai: bo([], [[14, 0], [13, 3], [9, 0], [7, 3]]) })),
      xiban: kb('Xì bàng', 'Hai lá đầu là A A: trả x4, kết thúc ngay', () => ({ bai: bo([], [[14, 0], [14, 3], [13, 0], [6, 1]]) })),
      ngulinh: kb('Ngũ linh', 'Rút ba lần được năm lá 20 điểm: tự hết lượt, trả x3', () => ({ bai: bo([], [[2, 0], [3, 1], [10, 2], [7, 3], [4, 0], [5, 1], [6, 2]]) })),
      nhacai: kb('Nhà cái xì dách', 'Bạn 19 điểm, nhà cái có A và K: thua ngay, chỉ mất tiền cược', () => ({ bai: bo([], [[10, 0], [9, 3], [14, 1], [13, 2]]) })),
      suyt: kb('Suýt: rút thành 22', 'Bạn 16 điểm, bấm Rút ra 6 thành 22', () => ({ bai: bo([], [[10, 0], [6, 3], [9, 1], [8, 2], [6, 0]]) })),
    },
    // Bai Cao rut xen ke: ban, cai, ban, cai, ban, cai
    baicao: {
      batay: kb('Ba Tây', 'Bạn J Q K, thắng bằng Ba Tây x3', () => ({ bai: bo([], [[11, 0], [9, 1], [12, 1], [13, 3], [13, 2], [6, 0]]) })),
      hoa: kb('Bằng điểm', 'Hai bên cùng 7 nút: hoàn chip', () => ({ bai: bo([], [[2, 0], [3, 0], [2, 1], [3, 1], [3, 2], [14, 0]]) })),
      suyt: kb('Suýt: kém một nút', 'Bạn 8 nút, nhà cái 9 nút', () => ({ bai: bo([], [[2, 0], [3, 0], [2, 1], [3, 1], [4, 2], [3, 2]]) })),
    },
    // Poker Doi Bai: nam la dau bo la bai chia; cac so q la la thay the khi KHONG giu la nao
    pokerdoi: {
      nho: kb('Đôi J sau khi đổi', 'Đừng giữ lá nào rồi bấm Đổi: ra đôi J, hoàn chip x1', () => doi([[11, 0], [11, 1], [5, 2], [7, 3], [9, 0]])),
      haidoi: kb('Hai đôi sau khi đổi', 'Không giữ lá nào: ra hai đôi, x2', () => doi([[11, 0], [11, 1], [5, 2], [5, 3], [9, 0]])),
      culu: kb('Cù lũ sau khi đổi', 'Không giữ lá nào: ra cù lũ, x7', () => doi([[9, 0], [9, 1], [9, 2], [5, 3], [5, 0]])),
      sanhrong: hu('Sảnh rồng sau khi đổi', 'Không giữ lá nào: ra 10 J Q K A cùng chất, x800', () => doi([[10, 3], [11, 3], [12, 3], [13, 3], [14, 3]])),
      truot: kb('Không ra bộ', 'Không giữ lá nào: ra năm lá rời', () => doi([[3, 0], [5, 1], [7, 2], [9, 3], [13, 0]])),
      suyt: kb('Suýt: hụt sảnh rồng', 'Không giữ lá nào: ra 10 J Q K cùng chất, lá thứ năm là 2', () => doi([[10, 2], [11, 2], [12, 2], [13, 2], [2, 0]])),
    },
    // q: so dau rut hang giai tren 10.000, cac so sau xep o
    caothe: {
      vuongmien: hu('Ba vương miện x100', 'Trúng giải cao nhất', () => ({ q: [0] })),
      lon: kb('Ba chuông vàng x10', 'Trúng x10', () => ({ q: [35] })),
      nho: kb('Ba cỏ bốn lá x2', 'Trúng x2', () => ({ q: [935] })),
      truot: kb('Không trúng', 'Không loại hình nào đủ ba', () => ({ q: [9999] })),
      suyt: kb('Suýt: hai vương miện', 'Thẻ không trúng có hai vương miện', () => ({ q: [9999, ...lap(9, 0)] })),
    },
    vongquay: {
      lon: kb('Ô lộc lớn x8', 'Kim dừng ở ô x8', () => ({ q: [0] })),
      nho: kb('Ô x2', 'Kim dừng ở một ô x2', () => ({ q: [4] })),
      truot: kb('Ô x0', 'Kim dừng ở ô không trả', () => ({ q: [9] })),
      suyt: kb('Suýt: sát ô x8', 'Kim dừng giữa ô x0 ngay cạnh ô x8', () => ({ q: [1] })),
    },
    caothap: {
      leo: hu('Leo từ 2 tới A', 'Luôn bấm Cao hơn: đúng 12 lần liền rồi bấm Dừng', () => la(2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)),
      bang: kb('Hai lá bằng nhau', 'Lá đầu 8, lá sau cũng 8: đoán gì cũng thua', () => la(8, 8)),
      suyt: kb('Suýt: hụt bước cuối', 'Luôn bấm Cao hơn: đúng 11 lần rồi trượt ở lần 12', () => la(2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 3)),
    },
    xocdia: {
      bondo: hu('Bốn đỏ', 'Cửa 4 đỏ x15, cửa Chẵn cũng thắng', () => ({ q: lap(4, 1) })),
      bontrang: hu('Bốn trắng', 'Cửa 4 trắng x15, cửa Chẵn cũng thắng', () => ({ q: lap(4, 0) })),
      bado: kb('3 đỏ 1 trắng', 'Cửa 3 đỏ x3,8, cửa Lẻ cũng thắng', () => ({ q: [1, 1, 1, 0] })),
      suyt: kb('Suýt: bốn đồng thiếu một', 'Ra 3 đỏ 1 trắng (đặt 4 trắng nhiều hơn 4 đỏ thì ra 3 trắng 1 đỏ): cửa bốn cùng màu thua, cửa khác trúng vẫn trả theo bảng', () => ({ q: (xdBets.trang4 || 0) > (xdBets.do4 || 0) ? [0, 0, 0, 1] : [1, 1, 1, 0] })),
    },
    tienlen: {
      toitrang: kb('Tới trắng sảnh rồng', 'Bạn có đủ 3 tới A, thắng ngay', () => ({ bai: bo([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 2].map((r, i) => [r, i % 4])), truoc: 0 })),
      tuquyheo: kb('Tới trắng tứ quý heo', 'Bạn có bốn con 2, thắng ngay', () => ({ bai: bo([0, 1, 2, 3].map(s => [2, s])) })),
      chatheo: kb('Chặt heo', 'Máy đánh heo ngay trước lượt đầu của bạn, bạn có tứ quý để chặt', () => ({ bai: DEV_CHATHEO.map(tlPair), truoc: 1, cap: 1 })),
      suyt: kb('Suýt: tới trắng thiếu lá A', 'Bạn có đủ từ 3 tới K, thiếu A mới thành sảnh rồng. Bảy Phong có bốn con 2 và tới trắng', () => ({ bai: bo([...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((r, i) => [r, i % 4]), [3, 1], [4, 2], ...[0, 1, 2, 3].map(s => [2, s])]) })),
    },
    samloc: {
      toitrang: kb('Tới trắng sảnh mười lá', 'Bạn có đủ 3 tới Q, thắng ngay', () => ({ bai: boSam([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((r, i) => [r, i % 4])), truoc: 0 })),
      sam: kb('Bài báo Sâm chắc thắng', 'Bạn có ba con 2, ba con A, ba con K và một lá 3: báo Sâm rồi ra 2, A, K trước, lá 3 sau cùng', () => ({ bai: boSam([[2, 0], [2, 1], [2, 2], [14, 0], [14, 1], [14, 2], [13, 0], [13, 1], [13, 2], [3, 0]]) })),
      suyt: kb('Suýt: tới trắng thiếu một lá', 'Bạn có 3 tới J, lá thứ mười là K nên không thành sảnh. Bảy Phong có bốn con 2 và tới trắng', () => ({ bai: bo([...[3, 4, 5, 6, 7, 8, 9, 10, 11, 13].map((r, i) => [r, i % 4]), ...[0, 1, 2, 3].map(s => [2, s])]) })),
    },
    demla: {
      toitrang: kb('Tới trắng sảnh rồng', 'Bạn có đủ 3 tới A, ba nhà còn lại trả mỗi nhà 13 lá', () => ({ bai: bo([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 2].map((r, i) => [r, i % 4])), truoc: 0 })),
      suyt: kb('Suýt: tới trắng thiếu lá A', 'Bạn thiếu A mới thành sảnh rồng. Bảy Phong có bốn con 2 và tới trắng, bạn trả 13 lá', () => ({ bai: bo([...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((r, i) => [r, i % 4]), [3, 1], [4, 2], ...[0, 1, 2, 3].map(s => [2, s])]) })),
    },
    phom: {
      u: kb('Ù ngay', 'Bạn đi đầu với ba phỏm và một lá lẻ, ù khi vừa chia', () => ({ bai: bo([], [[3, 0], [3, 1], [3, 2], [9, 0], [9, 1], [9, 3], [5, 3], [6, 3], [7, 3], [13, 0]]), truoc: 0 })),
      mayu: kb('Máy ù ngay', 'Tuyết Lan đi đầu và ù khi vừa chia, bạn thua', () => {
        const u = [[4, 0], [4, 1], [4, 2], [10, 0], [10, 1], [10, 3], [6, 2], [7, 2], [8, 2], [13, 0]], b = tru(deck(), u);
        return { bai: [...b.slice(9), ...u, ...b.slice(0, 9)], truoc: 1 };
      }),
      suyt: kb('Suýt: ù thiếu một lá', 'Bạn có hai phỏm và đôi J, thêm một lá J là ù. Tuyết Lan đi đầu và ù trước', () => {
        const u = [[4, 0], [4, 1], [4, 2], [10, 0], [10, 1], [10, 3], [6, 2], [7, 2], [8, 2], [13, 0]];
        const ban = [[3, 0], [3, 1], [3, 3], [9, 0], [9, 1], [9, 3], [11, 0], [11, 1], [5, 3]];
        return { bai: [...tru(deck(), [...u, ...ban]), ...u, ...ban], truoc: 1 };
      }),
    },
    poker: {
      sanhrong: hu('Sảnh rồng', '10-J-Q-K-A cùng chất cơ, x1000', () => ({ bai: bo([10, 11, 12, 13, 14].map(r => [r, 3])) })),
      tuquy: hu('Tứ quý Q', 'Bốn lá Q, x150', () => ({ bai: bo([[12, 0], [12, 1], [12, 2], [12, 3], [5, 0]]) })),
      sanhnho: kb('Sảnh A-2-3-4-5', 'Sảnh nhỏ nhất, A tính là 1, x15', () => ({ bai: bo([[14, 0], [2, 1], [3, 2], [4, 3], [5, 0]]) })),
      suyt: kb('Suýt: sảnh rồng thiếu một lá', '10-J-Q-K cơ và lá 2 chuồn, không trúng', () => ({ bai: bo([[10, 3], [11, 3], [12, 3], [13, 3], [2, 1]]) })),
    },
    denlong: {
      denthan: hu('Toàn đèn thần', '15 ô đều là Đèn thần, cả 20 dòng trúng mức cao nhất', () => den(lap(15, 'wild'))),
      lixi5: hu('5 lì xì', 'Năm lì xì: 15 lượt miễn phí. Các lượt miễn phí ngẫu nhiên', () => den(['xanh', 'tim', 'xanh', 'tim', 'xanh'].flatMap(k => ['lixi', k, k]))),
      suyt: kb('Suýt: 2 lì xì', 'Hai lì xì, thiếu một để vào lượt miễn phí, không dòng nào trúng', () => den(['lixi', 'xanh', 'xanh', 'tim', 'tim', 'tim', 'quat', 'quat', 'quat', 'lixi', 'banh', 'banh', 'trong', 'trong', 'trong'])),
    },
    caoboi: {
      canhtruong: hu('Toàn Cặp súng lục', 'Hai cột ngoài là Cặp súng lục, ba cột giữa toàn huy hiệu x3: 6.561 cách x30', () => quay('caoboi', [0, 1, 2, 3, 4].flatMap(c => lap(3, c % 4 ? 'w3' : 'chon')))),
      tem5: hu('5 tem thư', 'Năm tem: 20 lượt miễn phí. Các lượt miễn phí ngẫu nhiên', () => quay('caoboi', ['a', 'k', 'q', 'ung', 'noi'].flatMap(k => ['tem', k, k]))),
      truot: kb('Không trúng', 'Không hình nào nối đủ 3 cột', () => quay('caoboi', ['a', 'k', 'q', 'ung', 'noi'].flatMap(k => lap(3, k)))),
      suyt: kb('Suýt: 2 tem thư', 'Hai tem, thiếu một để vào lượt miễn phí, không trúng', () => quay('caoboi', ['tem', 'a', 'a', 'k', 'k', 'k', 'q', 'q', 'q', 'tem', 'ung', 'ung', 'noi', 'noi', 'noi'])),
    },
    movang: {
      daylo: hu('Đầy lò vàng', '15 cục vàng ngay màn đầu, mỗi cục giá trị nhỏ nhất, thưởng đầy 15 ô', () => ({ q: [...quay('movang', lap(15, 'vang')).q, ...lap(15, 0)] })),
      giuvang: kb('Giữ Vàng', '6 cục vàng, lượt đầu thêm một cục, sau đó hết 3 lượt', () => ({ q: [...quay('movang', ['vang', 'vang', 'da', 'vang', 'vang', 'den', 'vang', 'vang', 'xe', 'mu', 'da', 'den', 'da', 'xe', 'mu']).q, ...lap(6, 0), 0, 0, ...lap(8 + 24, 99)] })),
      cuocbac: hu('Toàn Cuốc bạc', '15 ô đều là Cuốc bạc, cả 10 dòng mức cao nhất', () => quay('movang', lap(15, 'wild'))),
      suyt: kb('Suýt: 5 cục vàng', 'Năm cục, thiếu một để vào Giữ Vàng, không dòng nào trúng', () => quay('movang', ['vang', 'vang', 'da', 'vang', 'vang', 'den', 'vang', 'mu', 'xe', 'mu', 'da', 'den', 'da', 'xe', 'mu'])),
    },
    rongbien: {
      barong: hu('Ba cột rồng', 'Rồng phủ kín ba cột giữa, hai cột ngoài toàn Phượng: 10 dòng mức cao nhất', () => quay('rongbien', ['phuong', 'phuong', 'phuong', ...['quat', 'wild', 'sen', 'wild', 'tien', 'ho', 'sen', 'quat', 'wild'], 'phuong', 'phuong', 'phuong'])),
      ngoc5: hu('5 ngọc rồng', 'Năm ngọc: 15 lượt miễn phí. Các lượt miễn phí ngẫu nhiên', () => quay('rongbien', ['quat', 'tien', 'sen', 'cacanh', 'ho'].flatMap(k => ['ngoc', k, k]))),
      truot: kb('Không trúng', 'Không dòng nào trúng', () => quay('rongbien', ['quat', 'tien', 'sen', 'cacanh', 'ho'].flatMap(k => lap(3, k)))),
      suyt: kb('Suýt: 2 ngọc rồng', 'Hai ngọc, thiếu một để vào lượt miễn phí, không trúng', () => quay('rongbien', ['ngoc', 'quat', 'quat', 'tien', 'tien', 'tien', 'sen', 'sen', 'sen', 'ngoc', 'cacanh', 'cacanh', 'ho', 'ho', 'ho'])),
    },
    xuongkeo: {
      timsao: hu('Tim thạch nhân 20', '22 tim thạch và hai kẹo sao x10', () => ({ q: [...quay('xuongkeo', ['sao', 'sao', ...lap(22, 'tim')]).q, 19, 19] })),
      truot: kb('Có sao nhưng không trúng', 'Không hình nào đủ 6 ô nên sao không có tác dụng', () => ({ q: [...quay('xuongkeo', ['sao', ...Array.from({ length: 23 }, (_, i) => ['chanh', 'nho', 'dau', 'cam', 'dua', 'tao'][i % 6])]).q, 19] })),
      suyt: kb('Suýt: 5 hình giống nhau', 'Bốn loại kẹo đều được 5 ô, thiếu một ô mới trúng', () => quay('xuongkeo', Array.from({ length: 24 }, (_, i) => ['chanh', 'nho', 'dau', 'cam', 'dua'][i % 5]))),
    },
    ruong: {
      ngoc: hu('5 đường ngọc trai', 'Cả 9 ô là Ngọc trai, 5 đường x100', () => ({ q: lap(9, RV_BAG.indexOf('trai')) })),
      sao: hu('5 đường sao biển', 'Sao biển và một Ngọc trai thay hình ở giữa', () => ({ q: lap(9, 'sao').map((k, i) => RV_BAG.indexOf(i === 4 ? 'trai' : k)) })),
      truot: kb('Không đường nào', 'Cả 5 đường đều trượt', () => ({ q: ['song', 'oc', 'song', 'oc', 'song', 'oc', 'oc', 'song', 'oc'].map(k => RV_BAG.indexOf(k)) })),
      suyt: kb('Suýt: hai sao biển', 'Hàng đầu có hai Sao biển, ô thứ ba trượt', () => ({ q: ['sao', 'sao', 'oc', 'oc', 'song', 'oc', 'song', 'oc', 'song'].map(k => RV_BAG.indexOf(k)) })),
    },
    thantai: {
      than: hu('5 đường Hũ vàng', 'Cả 9 ô là Hũ vàng', () => ({ q: lap(9, TN_TUI.indexOf('than')) })),
      truot: kb('Không đường nào', 'Cả 5 đường đều trượt', () => ({ q: ['nen', 'coc', 'nen', 'coc', 'nen', 'coc', 'coc', 'nen', 'coc'].map(k => TN_TUI.indexOf(k)) })),
      suyt: kb('Suýt: hai thỏi vàng', 'Hàng đầu có hai Thỏi vàng, ô thứ ba trượt', () => ({ q: ['nen', 'nen', 'coc', 'coc', 'holo', 'coc', 'holo', 'coc', 'holo'].map(k => TN_TUI.indexOf(k)) })),
    },
    khongoc: {
      bi: hu('Toàn ngọc bích', '243 cách, năm cột Ngọc bích', () => ({ q: lap(5, 0).flatMap((x, c) => lap(3, NC_TUI[c].indexOf('bi'))) })),
      truot: kb('Không trúng', 'Cột hai không có hình nào khớp cột một', () => ({ q: ['do', 'lam', 'luc', 'bi', 'trong', 'binh'].flatMap(k => lap(3, k)).slice(0, 15).map((k, i) => NC_TUI[Math.floor(i / 3)].indexOf(k)) })),
      suyt: kb('Suýt: hai La bàn', 'Hai La bàn, thiếu một cái mới được trả', () => ({ q: ['laban', 'do', 'do', 'lam', 'lam', 'lam', 'laban', 'luc', 'luc', 'bi', 'bi', 'bi', 'trong', 'trong', 'trong'].map((k, i) => NC_TUI[Math.floor(i / 3)].indexOf(k)) })),
    },
    luoi: {
      batca: hu('Viên kế bắt được cá', 'Viên bắn sau khi sắp chắc chắn bắt được con cá đầu tiên nó trúng. Viên hoàn chip thì tính viên sau', () => ({ q: [0] })),
      truot: kb('Viên kế trượt', 'Viên bắn sau khi sắp trúng cá nhưng không bắt được', () => ({ q: [n => n - 1] })),
      suyt: kb('Suýt: cá thoát sát nút', 'Viên bắn sau khi sắp trúng cá, số rút hụt đúng một nấc nên cá thoát. Hình và tiếng như một lần trượt', () => ({ q: [n => Math.min(n - 1, Math.ceil(luTile()))] })),
    },
    dieu: {
      dutngay: kb('Đứt ngay', 'Dây đứt ở 1.00x', () => ({ q: [DV_N - 1] })),
      bay10: hu('Bay tới 10x', 'Dây đứt sau mốc 10.00x (khoảng 29 giây)', () => dieu(1000)),
      tran: hu('Bay tới trần', 'Dây không đứt, tự thu ở 1000x (khoảng 86 giây)', () => ({ q: [0] })),
      suyt: kb('Suýt: đứt trước 10x', 'Dây đứt ở khoảng 9.99x', () => dieu(999)),
    },
    thabi: {
      trai: hu('Ô ngoài cùng bên trái', 'Tám lần rẽ trái, hệ số cao nhất', () => ({ q: lap(8, 0) })),
      phai: hu('Ô ngoài cùng bên phải', 'Tám lần rẽ phải, hệ số cao nhất', () => ({ q: lap(8, 1) })),
      giua: kb('Ô chính giữa', 'Hệ số thấp nhất', () => ({ q: [0, 1, 0, 1, 0, 1, 0, 1] })),
      suyt: kb('Suýt: lệch ô ngoài cùng', 'Bảy lần rẽ trái, lần cuối rẽ phải: rơi ngay cạnh ô cao nhất', () => ({ q: [...lap(7, 0), 1] })),
    },
    hainhip: {
      latkeo: kb('Lật kèo', 'Viên đầu 6, hai viên sau 1-1: tổng 8 là Xỉu, hệ số Xỉu nhịp hai cao', () => xx(6, 1, 1)),
      bao6: kb('Ba viên 6', 'Tổng 18 là Tài', () => xx(6, 6, 6)),
      suyt: kb('Suýt: Tài thiếu 1 điểm', 'Ra 4-3-3, tổng 10: đặt Tài thua sát nút', () => xx(4, 3, 3)),
    },
    leothap: {
      dinh: hu('Leo tới đỉnh', 'Ô nào chọn cũng an toàn, qua đủ 8 tầng thì tự lấy thưởng', () => ({ q: Array.from({ length: LT_TANG }, () => [LT[ltLv][1] - 1, ...lap(LT[ltLv][2], 0)]).flat() })),
      roi: kb('Sập bẫy tầng đầu', 'Ô đầu tiên bạn chọn là bẫy', () => ({ q: [0] })),
      suyt: kb('Suýt: sập bẫy sát đỉnh', 'Qua 7 tầng, ô chọn ở tầng 8 là bẫy', () => ({ q: [...Array.from({ length: LT_TANG - 1 }, () => [LT[ltLv][1] - 1, ...lap(LT[ltLv][2], 0)]).flat(), 0] })),
    },
    thuyen: {
      quahet: hu('Qua đủ 10 sóng', 'Con sóng nào cũng qua, tự cập bến ở sóng 10', () => ({ q: lap(TV_MAX, 0) })),
      lat: kb('Lật ngay sóng đầu', 'Con sóng đầu tiên đánh lật thuyền', () => ({ q: [99] })),
      suyt: kb('Suýt: lật ở sóng cuối', 'Qua 9 sóng rồi lật ở sóng 10', () => ({ q: [...lap(TV_MAX - 1, 0), 99] })),
    },
    trungthu: {
      trang30: hu('30 mặt trăng', 'Cả 30 ô là Mặt trăng, nổ một lần', () => trang([...lap(30, 'trang'), ...xep()])),
      chuoi5: hu('Chuỗi 5 lần nổ', 'Năm lần trúng liền, hệ số lên x8', () => trang([...['buoi', 'ca', 'sao', 'banhtt', 'tho'].flatMap(k => lap(30, k)), ...xep()])),
      truot: kb('Không trúng', 'Không hình nào đủ 8 ô', () => trang(xep())),
      suyt: kb('Suýt: 7 mặt trăng', 'Bảy ô Mặt trăng, thiếu một ô mới trúng', () => { const k = Object.keys(SL_TT.w).filter(x => x !== 'trang'); return trang([...lap(7, 'trang'), ...Array.from({ length: 23 }, (_, i) => k[i % k.length])]); }),
    },
    vuontrai: {
      duahau: hu('Cả vườn dưa hấu', '20 ô đều là Dưa hấu: 10 dây năm trái, nổ một lần', () => vuon([...lap(20, 'dua'), ...vuonXep()])),
      truot: kb('Không trúng', 'Không dây nào đủ 3 trái', () => vuon(vuonXep())),
      suyt: kb('Suýt: dưa hấu đứt ở cột 3', 'Hai cột đầu toàn Dưa hấu, cột 3 không có: không dây nào trúng', () => vuon([...lap(8, 'dua'), ...vuonXep().slice(8)])),
    },
    khobau: {
      hangdau: hu('Bẫy ở các ô đầu', 'Bẫy nằm từ ô đầu hàng 1 trở đi, lật từ ô cuối lên thì an toàn tới hết', () => ({ q: lap(kbN, 0) })),
      giua: kb('Bẫy ở ô giữa', 'Ô hàng 3 cột 3 chắc chắn là bẫy', () => ({ q: [12, ...lap(kbN - 1, 0)] })),
      // Bay nam o kbN o lien truoc o cuoi: lat theo thu tu thi chet khi chi con mot o ngoc chua mo
      suyt: kb('Suýt: bẫy sát đích', 'Lật lần lượt từ ô đầu: trúng bẫy khi chỉ còn một viên ngọc là mở hết đảo', () => ({ q: lap(kbN, 24 - kbN) })),
    },
    roulette: {
      so0: kb('Số 0', 'Ra 0: mọi cửa ngoài đều thua', () => ({ q: [BN_WHEEL.indexOf(0)] })),
      trungso: hu('Trúng số đơn', 'Ra đúng số bạn đặt nhiều nhất, không đặt số nào thì ra 17', () => {
        const so = nhieuNhat(Object.fromEntries(Object.entries(bnBets.roulette).filter(([k]) => k[0] === 'n')));
        return { q: [BN_WHEEL.indexOf(so ? +so.slice(1) : 17)] };
      }),
      suyt: kb('Suýt: bi rơi ô bên cạnh', 'Bi vào ô ngay cạnh số bạn đặt nhiều nhất trên vòng quay, không đặt số nào thì cạnh số 17', () => {
        const so = nhieuNhat(Object.fromEntries(Object.entries(bnBets.roulette).filter(([k]) => k[0] === 'n')));
        return { q: [(BN_WHEEL.indexOf(so ? +so.slice(1) : 17) + 1) % 37] };
      }),
    },
    // Thu tu rut: Con, Cai, Con, Cai, la ba cua Con, la ba cua Cai
    baccarat: {
      hoa: hu('Hòa 9-9', 'Hai bên 9 điểm ngay hai lá đầu, cửa Hòa ăn 8:1', () => giay([4, 0], [5, 1], [5, 2], [4, 3], [2, 0], [2, 1])),
      laba: kb('Hai bên rút lá ba', 'Con 7, Cái rút lá ba được 8 và thắng', () => giay([10, 0], [13, 1], [5, 2], [3, 3], [2, 0], [5, 1])),
      hoalaba: hu('Hòa sau lá ba', 'Hai bên cùng rút lá ba, hòa 9-9', () => giay([2, 0], [13, 1], [3, 2], [3, 3], [4, 0], [6, 1])),
      suyt: kb('Suýt: Con 8, Cái 9', 'Con thua đúng 1 điểm', () => giay([4, 0], [5, 1], [4, 2], [4, 3])),
    },
    longho: {
      hoa: hu('Hòa', 'Hai lá K: cửa Hòa ăn 12:1, Rồng và Hổ hoàn một nửa', () => giay([13, 0], [13, 3])),
      rong: kb('Rồng K, Hổ A', 'Rồng thắng cách xa nhất', () => giay([13, 3], [14, 0])),
      suyt: kb('Suýt: Rồng Q, Hổ K', 'Rồng thua đúng 1 bậc', () => giay([12, 3], [13, 0])),
    },
    sicbo: {
      boba: hu('Bộ ba 6', 'Ra 6-6-6: Tài, Xỉu, Chẵn, Lẻ đều thua, Bộ ba 6 x210', () => xx(6, 6, 6)),
      tong4: hu('Tổng 4', 'Ra 1-1-2: cửa Tổng 4 x70', () => xx(1, 1, 2)),
      suyt: kb('Suýt: bộ ba 6 thiếu một viên', 'Ra 6-6-5: cửa bộ ba thua', () => xx(6, 6, 5)),
    },
    keno: {
      trunghet: hu('Trúng hết', 'Mọi số bạn chọn đều ra', () => bong([...knPicks, ...khac()].slice(0, 10))),
      truothet: kb('Trượt hết', 'Không số nào bạn chọn ra', () => bong(khac().slice(0, 10))),
      suyt: kb('Suýt: trượt đúng một số', 'Mọi số bạn chọn đều ra, trừ một số. Vẫn trả theo bảng của số đã trúng', () => bong([...knPicks.slice(1), ...khac()].slice(0, 10))),
    },
  };
})();
// Bo bai tim bang chay thu: ghe 1 di truoc, ghe 3 danh heo ngay truoc luot dau cua ghe 0, ghe 0 giu tu quy
const DEV_CHATHEO = [16, 17, 18, 19, 28, 0, 21, 23, 8, 5, 32, 6, 51, 22, 50, 10, 31, 27, 40, 14, 33, 11, 9, 49, 41, 34, 47, 25, 2, 43, 7, 12, 26, 3, 39, 24, 35, 46, 29, 44, 20, 1, 37, 45, 36, 48, 4, 42, 30, 15, 38, 13];
