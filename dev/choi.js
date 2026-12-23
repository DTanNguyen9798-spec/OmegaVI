// Chi ban DEV: tro da chuyen len may chu (choi.js) thi nut dat gui len may chu, khong rut o trinh duyet. Nap sau dev/sanh.js.
// Khach chua dang nhap khong co vi o may chu nen van choi nhu cu.
(() => {
  let dang = ''; // tro dang cho may chu: chan bam hai lan va doi cua giua chung
  const khoa = tro => { if (dang === tro) document.querySelectorAll('#body button').forEach(b => { b.disabled = true; }); };
  const cong = o => Object.values(o).reduce((a, b) => a + b, 0);

  // van(): { cuoc, tong, bao(loi), ghi(r): cap nhat trang thai tro, dien(r) }
  async function gui(tro, nut, van) {
    if (dang) return;
    if (w.chip < van.tong) return van.bao(need);
    dang = tro; if (!van.tuKhoa) khoa(tro); // tuKhoa: tro tu khoa nut cua no (quay hinh khong ve lai man)
    let r;
    try { r = await window.choiMayChu.dat(tro, { ...van.cuoc, tile: TILE.nay[tro] ?? null }); } finally { dang = ''; }
    if (r.ok) { document.dispatchEvent(new CustomEvent('devVan', { detail: { tro, kb: r.kb } })); van.ghi?.(r); save(); }
    if (!$('dlg').open || !$('dlg').classList.contains('g-' + tro) || !$(nut)) return; // da roi tro: chip van dung, khong dien lai
    if (!r.ok) return van.bao(r.thieu ? need : r.error);
    van.dien(r);
  }
  // Boc PLAY[tro]: sau khi ve, thay nut dat. a la tham so lan ve nay
  function gan(tro, nuts, van) {
    const goc = PLAY[tro];
    PLAY[tro] = (...a) => {
      goc(...a);
      for (const nut of nuts) {
        const b = $(nut), cu = b?.onclick;
        if (cu) b.onclick = () => window.choiMayChu?.co() ? gui(tro, nut, van(a, nut)) : cu();
      }
      khoa(tro);
    };
  }

  gan('taixiu', ['tai', 'xiu'], (a, cua) => {
    const dice = a[0] ?? [1, 2, 3], muc = stake, tai = cua === 'tai';
    return {
      cuoc: { cua, muc }, tong: hopCuoc(muc) ? muc : Infinity,
      bao: loi => PLAY.taixiu(dice, loi),
      dien(r) {
        const d = r.kq, s = d[0] + d[1] + d[2], ba = d[0] === d[1] && d[1] === d[2], net = r.tra - r.dat;
        PLAY.taixiu(d, `${s} điểm, ${ba ? 'bộ ba' : s >= 11 ? 'Tài' : 'Xỉu'}. ${outcome(net)}`, { tai, bet: r.dat, thang: r.tra > 0 });
        reveal(1650, 'roll', net, r.dat);
        datChip($(tai ? 'txt' : 'txx'));
      },
    };
  });
  gan('baucua', ['shake'], a => {
    const cua = { ...bets };
    return { cuoc: { cua }, tong: cong(cua), bao: loi => PLAY.baucua(a[0], loi), ghi: () => { bets = {}; }, dien: r => bcDien(r.kq, cua, r.dat, r.tra) };
  });
  gan('xocdia', ['shake'], a => {
    const cua = { ...xdBets };
    return { cuoc: { cua }, tong: cong(cua), bao: loi => PLAY.xocdia(a[0], loi), ghi: () => { xdBets = {}; }, dien: r => xdDien(r.kq, cua, r.dat, r.tra) };
  });
  gan('sicbo', ['sbshake'], a => {
    const cua = { ...sbBets };
    return { cuoc: { cua }, tong: cong(cua), bao: loi => PLAY.sicbo(a[0], loi, a[2]), ghi: r => { sbLast = cua; sbBets = {}; sbGhi(r.kq); }, dien: r => sbDien({ d: r.kq, bet: r.dat, back: r.tra }) };
  });
  for (const tro of ['baccarat', 'longho', 'roulette']) gan(tro, ['bnGo'], a => {
    const cua = { ...bnBets[tro] }, rou = tro === 'roulette', ma = kq => rou ? kq.n : kq.win;
    return {
      cuoc: { cua }, tong: cong(cua),
      bao: loi => PLAY[tro]({ res: a[0]?.res, look: a[0]?.look, msg: loi }),
      ghi: r => { bnBets[tro] = {}; bnGhi(tro, cua, ma(r.kq)); },
      dien: r => bnDien[tro]({ res: rou ? r.kq.n : r.kq, bets: cua, bet: r.dat, back: r.tra, net: r.tra - r.dat }),
    };
  });
  // Tro mot muc dat. them(): lua chon kem theo; bao, dien nhu tren
  const motMuc = (tro, nut, them, bao, dien, ghi) => gan(tro, [nut], a => {
    const muc = stake, chon = them(a);
    return { cuoc: { muc, ...chon }, tong: hopCuoc(muc) ? muc : Infinity, bao: loi => bao(a, loi), ghi: ghi && (r => ghi(r, chon)), dien: r => dien(r, a, chon) };
  });
  motMuc('poker', 'deal', () => ({}), (a, loi) => PLAY.poker(a[0], loi), (r, a) => pkDien(a[0], r.kq, r.dat, r.tra));
  motMuc('ruong', 'act', () => ({}), (a, loi) => PLAY.ruong(a[0], loi), r => ruongDien(r.kq, r.dat, r.tra));
  motMuc('thabi', 'act', () => ({ lv: tbLv }), (a, loi) => PLAY.thabi(a[0], loi), (r, a, c) => { tbLv = c.lv; tbDien(r.kq, r.dat, r.tra); });
  motMuc('keno', 'knspin', () => ({ so: [...knPicks] }), (a, loi) => PLAY.keno(loi), () => knDien(knLast),
    (r, c) => { knLast = { balls: r.kq, hits: r.kq.filter(n => c.so.includes(n)).length, back: r.tra, bet: r.dat, k: c.so.length }; });

  // Quay hinh: nut Quay va Tu quay deu goi slSpin / qySpin nen thay chinh hai ham do
  const quayHinh = (id, bet, k) => {
    const tok = k.moi(), thoi = loi => { if (tok !== k.tok()) return; k.ban(false); k.thoiTuQuay(); k.ve(); k.bao(loi); };
    k.ban(true); k.ve();
    return gui(id, 'act', { tuKhoa: true, cuoc: { muc: bet }, tong: hopCuoc(bet) ? bet : Infinity, bao: thoi, dien: r => { if (tok === k.tok()) k.dien(r.kq, tok); } })
      // Roi tro luc dang cho (mo lai hay mo tro quay khac): o Chip vua ve bang so cu, ghi lai theo vi
      .then(() => { const o = $('slChip') || $('qyChip'); if (tok !== k.tok() && o && !slBusy && !qyBusy) o.textContent = fmt(w.chip); });
  };
  const gocSl = slSpin, gocQy = qySpin;
  slSpin = () => {
    if (!window.choiMayChu?.co()) return gocSl();
    if (dang) { slAuto = 0; return slControls(); }
    const id = slId, bet = stake;
    return quayHinh(id, bet, { moi: () => ++slTok, tok: () => slTok, ban: x => { slBusy = x; }, thoiTuQuay: () => { slAuto = 0; }, ve: slControls, bao: slMsg, dien: (res, tok) => { slLuot = false; slDienVan(id, res, bet, tok); } });
  };
  qySpin = () => {
    if (!window.choiMayChu?.co()) return gocQy();
    if (dang) { qyAuto = 0; return qyControls(); }
    const id = qyId, bet = stake;
    return quayHinh(id, bet, { moi: () => ++qyTok, tok: () => qyTok, ban: x => { qyBusy = x; }, thoiTuQuay: () => { qyAuto = 0; }, ve: qyControls, bao: qyMsg, dien: (res, tok) => qyDienVan(id, res, bet, tok) });
  };
})();
