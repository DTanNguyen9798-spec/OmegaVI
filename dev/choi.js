// Chi ban DEV: tro da chuyen len may chu (choi.js) thi nut dat gui len may chu, khong rut o trinh duyet. Nap sau dev/sanh.js.
// Khach chua dang nhap khong co vi o may chu nen van choi nhu cu.
(() => {
  // Cac tro may chu dang rut (test/choi.test.js doi chieu voi choi.js): g/bay.js dua vao de ghi luat
  window.choiTro = ['taixiu', 'baucua', 'xocdia', 'longho', 'baccarat', 'sicbo', 'roulette', 'keno', 'poker', 'thabi', 'denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'ruong', 'baicao', 'vongquay', 'thantai', 'khongoc', 'vuontrai', 'caothe', 'xidach', 'caothap', 'hainhip', 'thuyen', 'khobau', 'pokerdoi', 'leothap', 'dieu'];
  let dang = ''; // tro dang cho may chu: chan bam hai lan va doi cua giua chung
  const khoa = tro => { if (dang === tro) document.querySelectorAll('#body button').forEach(b => { b.disabled = true; }); };
  const cong = o => Object.values(o).reduce((a, b) => a + b, 0);
  // Muc tra va muc hu man choi dang hien: may chu tu choi neu quan tri vua doi
  const hien = tro => ({ tile: TILE.nay[tro] ?? null, hu: TILE.hu[tro] ? { n: TILE.hu[tro].n, x: TILE.hu[tro].x } : null });

  // van(): { cuoc, tong, bao(loi), ghi(r): cap nhat trang thai tro, dien(r) }
  async function gui(tro, nut, van) {
    if (dang) return;
    if (w.chip < van.tong) return van.bao(need);
    dang = tro; if (!van.tuKhoa) khoa(tro); // tuKhoa: tro tu khoa nut cua no (quay hinh khong ve lai man)
    let r;
    try { r = await window.choiMayChu.dat(tro, { ...van.cuoc, ...hien(tro) }); } finally { dang = ''; }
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
        // e di theo ca hai duong: cac tro chan cham dup dua vao su kien. chan(e): nut nay dang khong duoc bam
        if (cu) b.onclick = e => { if (!window.choiMayChu?.co()) return cu(e); const v = van(a, nut); if (!v.chan?.(e)) return gui(tro, nut, v); };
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
  const motMuc = (tro, nut, them, bao, dien, ghi, chan) => gan(tro, [nut], a => {
    const muc = stake, chon = them(a);
    return { chan, cuoc: { muc, ...chon }, tong: hopCuoc(muc) ? muc : Infinity, bao: loi => bao(a, loi), ghi: ghi && (r => ghi(r, chon)), dien: r => dien(r, a, chon) };
  });
  motMuc('baicao', 'deal', () => ({}), (a, loi) => PLAY.baicao(loi), r => bc3Dien(r.kq.me, r.kq.cai, r.dat, r.tra));
  motMuc('vongquay', 'vqQuay', () => ({}), (a, loi) => PLAY.vongquay(loi), r => vqDien(r.kq.i, r.dat, r.tra));
  motMuc('thantai', 'act', () => ({}), (a, loi) => PLAY.thantai(loi), r => tnDien(r.kq, r.dat));
  motMuc('khongoc', 'act', () => ({}), (a, loi) => PLAY.khongoc(loi), r => ncDien(r.kq, r.dat));
  motMuc('caothe', 'ctMua', () => ({}), (a, loi) => PLAY.caothe(loi), () => ctDienMua(), undefined, e => ctChan(e));
  motMuc('poker', 'deal', () => ({}), (a, loi) => PLAY.poker(a[0], loi), (r, a) => pkDien(a[0], r.kq, r.dat, r.tra));
  motMuc('ruong', 'act', () => ({}), (a, loi) => PLAY.ruong(a[0], loi), r => ruongDien(r.kq, r.dat, r.tra));
  motMuc('thabi', 'act', () => ({ lv: tbLv }), (a, loi) => PLAY.thabi(a[0], loi), (r, a, c) => { tbLv = c.lv; tbDien(r.kq, r.dat, r.tra); });
  motMuc('keno', 'knspin', () => ({ so: [...knPicks] }), (a, loi) => PLAY.keno(loi), () => knDien(knLast),
    (r, c) => { knLast = { balls: r.kq, hits: r.kq.filter(n => c.so.includes(n)).length, back: r.tra, bet: r.dat, k: c.so.length }; });

  // ----- Tro nhieu buoc: may chu giu van, trinh duyet chi ve phan duoc thay -----
  // chip: so phai co de bam; dien(g, r, truoc): g la van moi, truoc la van truoc buoc nay
  async function buoc(tro, viec, them, chip, dien, ghi) {
    if (dang) return;
    if (w.chip < chip) return PLAY[tro](need);
    const truoc = w.live[tro], cu = truoc && !truoc.done ? { van: truoc.van, buoc: truoc.buoc } : {};
    dang = tro; khoa(tro);
    let r;
    try { r = await window.choiMayChu.dat(tro, { viec, ...(viec === 'mo' ? hien(tro) : cu), ...them }); } finally { dang = ''; }
    if (r.ok) { document.dispatchEvent(new CustomEvent('devVan', { detail: { tro, kb: r.kb } })); save(); }
    if (r.ok && !r.kq.lai && w.live[tro]?.done) ghi?.(w.live[tro]);
    if (!$('dlg').open || !$('dlg').classList.contains('g-' + tro)) return; // da roi tro: chip van dung, khong dien lai
    if (!r.ok) return PLAY[tro](r.thieu ? need : r.error);
    if (r.kq.lai) return PLAY[tro](); // van da doi o noi khac: ve lai theo may chu
    dien(w.live[tro], r, truoc);
  }
  // Boc PLAY[tro]: thay cac nut bang lenh gui len may chu. Van do cu cua trinh duyet (khong co may) choi not nhu cu
  function ganNhieu(tro, nuts) {
    const goc = PLAY[tro];
    PLAY[tro] = (...a) => {
      goc(...a);
      const g = w.live[tro];
      if (!window.choiMayChu?.co() || (g && !g.done && !g.may)) return;
      for (const [chon, lam] of nuts) document.querySelectorAll('#body ' + chon).forEach(b => { b.onclick = e => lam(b, w.live[tro], e); });
      khoa(tro);
    };
  }
  const muc = () => hopCuoc(stake) ? stake : Infinity; // muc la: de may chu khoi phai tu choi
  const moXd = () => {
    const nut = document.querySelector('#body [data-stake][aria-pressed=true]')?.getBoundingClientRect();
    return buoc('xidach', 'mo', { muc: stake }, muc(), (g, r) => g.done ? xiXong(0, r.tra, g.bet) : xiChia(nut));
  };
  ganNhieu('xidach', [
    ['#deal', moXd],
    ['#hit', () => buoc('xidach', 'rut', {}, 0, (g, r, t) => { if (g.done) return xiXong(t.me.length, r.tra, g.bet); PLAY.xidach(); xiBai({ me: t.me.length }); })],
    ['#stand', () => buoc('xidach', 'dung', {}, 0, (g, r, t) => xiXong(t.me.length, r.tra, g.bet))],
  ]);
  const doan = viec => () => buoc('caothap', viec, {}, 0, (g, r, t) => { ctCu = t.c; ctDien(g.done ? 'sai' : 'dung'); });
  ganNhieu('caothap', [
    ['#start', () => buoc('caothap', 'mo', { muc: stake }, muc(), () => { ctCu = null; ctDien('mo'); })],
    ['#hi', doan('cao')], ['#lo', doan('thap')],
    ['#take', () => buoc('caothap', 'lay', {}, 0, (g, r) => ctDien('lay', r.tra))],
  ]);
  const hn = tai => () => {
    const g = w.live.hainhip, on = g && !g.done, tu = hdO(hdChon()), cua = tai ? 'tai' : 'xiu';
    return buoc('hainhip', on ? 'them' : 'mo', { muc: stake, cua }, muc(), (g2, r) => { if (!on) return hnNhip1(tu, tai); hnMoBai(r.tra, r.kq.tong); hdChip(tu, $(cua), { n: 3, ms: 300 }); });
  };
  ganNhieu('hainhip', [['#tai', hn(true)], ['#xiu', hn(false)], ['#open2', () => buoc('hainhip', 'xem', {}, 0, (g, r) => hnMoBai(r.tra, r.kq.tong))]]);
  ganNhieu('thuyen', [
    ['#sail', () => { const tu = hdO(hdChon()); return buoc('thuyen', 'mo', { muc: stake, lv: tvLv }, muc(), () => tvDien('mo', 0, tu)); }],
    ['#next', () => buoc('thuyen', 'song', {}, 0, (g, r) => tvDien(!g.done ? 'qua' : g.sunk ? 'lat' : 'ben', r.tra))],
    ['#take', () => buoc('thuyen', 'ben', {}, 0, (g, r) => tvDien('ben', r.tra))],
  ]);
  ganNhieu('khobau', [
    ['#kbGo', () => { const tu = hdO(hdChon()); return buoc('khobau', 'mo', { muc: stake, n: kbN }, muc(), () => kbChia(tu)); }],
    ['[data-kb]', b => buoc('khobau', 'lat', { i: +b.dataset.kb }, 0, g => kbLat(+b.dataset.kb, g.hit >= 0 ? 'trap' : g.done ? 'all' : 'gem'))],
    ['#kbTake', () => buoc('khobau', 'lay', {}, 0, () => kbLay())],
  ]);

  const pdMoi = (b, g, e) => (g && !g.done) || pdChamDoi(e) ? undefined : buoc('pokerdoi', 'mo', { muc: stake }, muc(), () => { pdLuc = performance.now(); pdDienChia(); }); // may chu tra loi cham: cu bam thu hai tinh tu luc bai hien ra
  ganNhieu('pokerdoi', [
    ['#pdChia', pdMoi],
    ['#pdDoi', (b, g, e) => pdChamDoi(e) ? undefined : buoc('pokerdoi', 'doi', { giu: [...g.giu] }, 0, g2 => { pdLuc = performance.now(); pdDienDoi(g2, [0, 1, 2, 3, 4].filter(i => !g2.giu[i])); })],
  ]);
  ganNhieu('leothap', [
    ['#ltGo', (b, g, e) => { if (ltChan(e)) return; const tu = hdO(hdChon()); return buoc('leothap', 'mo', { muc: stake, lv: ltLv }, muc(), () => ltDienVao(tu)); }],
    ['[data-lto]', (b, g, e) => { if (ltChamDoi(e)) return; const tu = hdO('.lt-nguoi'); return buoc('leothap', 'chon', { o: +b.dataset.lto }, 0, g2 => ltDienChon(g2, g2.fell ? 'bay' : g2.done ? 'dinh' : 'qua', tu)); }],
    ['#ltTake', () => buoc('leothap', 'lay', {}, 0, g2 => ltDienLay(g2))],
  ]);

  // Dieu: diem dut nam o may chu nen dang bay thi hoi may chu, het bay moi gui lenh chot
  const dvChot = viec => buoc('dieu', viec, {}, 0, g => g.done ? dvXong(g) : PLAY.dieu(), dvGhi);
  ganNhieu('dieu', [
    ['#dvFly', (b, g, e) => {
      if (e?.isTrusted && performance.now() - dvEndAt < 500) return;
      const auto = dvParseAuto(dvAutoText);
      if (auto < 0) return PLAY.dieu(`Ô tự thu cần số từ ${dvFmt(DV_MIN)} trở lên, hoặc để trống`);
      const tu = hdO(hdChon());
      return buoc('dieu', 'mo', { muc: stake, auto }, muc(), g2 => {
        if (g2.done) return dvXong(g2);
        dvFlyAt = performance.now(); dvMoc = null; dvMocI = 0; dvHat = [];
        window.sfx?.('launch'); PLAY.dieu();
        hdChip(tu, '#dvTake', { n: 3, ms: 300 }); const o = $('dvSky'); dvNo(o.clientWidth * .1 + 20, o.clientHeight - 30, 26, HD_BUI, 150);
      }, dvGhi);
    }],
    ['#dvTake', (b, g, e) => e?.isTrusted && performance.now() - dvFlyAt < 350 ? undefined : dvChot('lay')],
  ]);
  let dvLuc = 0, dvCho = false;
  window.dvHoi = async g => {
    if (dvCho || dang || !window.choiMayChu?.co() || performance.now() - dvLuc < 300) return;
    dvCho = true; dvLuc = performance.now();
    let r = null;
    try { r = await (await fetch('api/choi/dieu')).json(); } catch { } finally { dvCho = false; }
    const x = w.live.dieu;
    if (typeof r?.bay !== 'boolean') dvLuc = performance.now() + 3000; // mat mang hay het phien: hoi thua lai
    if (typeof r?.bay !== 'boolean' || !x || x.done || x.van !== g.van) return;
    if (r.bay && r.van === x.van) dvChinh(x, r.ms + (performance.now() - dvLuc) / 2);
    else if ($('dlg').open && $('dlg').classList.contains('g-dieu')) dvChot('xem');
  };

  // Quay hinh: nut Quay va Tu quay deu goi slSpin / qySpin nen thay chinh hai ham do
  const quayHinh = (id, bet, k) => {
    const tok = k.moi(), thoi = loi => { if (tok !== k.tok()) return; k.ban(false); k.thoiTuQuay(); k.ve(); k.bao(loi); };
    k.ban(true); k.ve();
    return gui(id, 'act', { tuKhoa: true, cuoc: { muc: bet }, tong: hopCuoc(bet) ? bet : Infinity, bao: thoi, dien: r => { if (tok === k.tok()) k.dien(r.kq, tok); } })
      // Roi tro luc dang cho (mo lai hay mo tro quay khac): o Chip vua ve bang so cu, ghi lai theo vi
      .then(() => { const o = $('slChip') || $('qyChip') || $('vtChip'); if (tok !== k.tok() && o && !slBusy && !qyBusy && !vtBusy) o.textContent = fmt(w.chip); });
  };
  const gocSl = slSpin, gocQy = qySpin, gocVt = vtSpin;
  vtSpin = () => {
    if (!window.choiMayChu?.co()) return gocVt();
    if (dang) { vtAuto = 0; return vtControls(); }
    const bet = stake;
    return quayHinh('vuontrai', bet, { moi: () => ++vtTok, tok: () => vtTok, ban: x => { vtBusy = x; }, thoiTuQuay: () => { vtAuto = 0; }, ve: vtControls, bao: vtMsg, dien: (res, tok) => vtDien(res, bet, tok) });
  };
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
