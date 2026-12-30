// Tro da chuyen len may chu (choi.js) thi nut dat gui len may chu, khong rut o trinh duyet. Chi co o DEV (nap sau dev/sanh.js) va LIVE khi bat MAY_CHU_GIU_CHIP.
// Khach chua dang nhap khong co vi o may chu nen van choi nhu cu.
(() => {
  // Cac tro may chu dang rut (test/choi.test.js doi chieu voi choi.js): g/bay.js dua vao de ghi luat
  window.choiTro = ['taixiu', 'baucua', 'xocdia', 'longho', 'baccarat', 'sicbo', 'roulette', 'keno', 'poker', 'thabi', 'denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'ruong', 'baicao', 'lieng', 'maubinh', 'vongquay', 'loto', 'duathu', 'thantai', 'khongoc', 'vuontrai', 'caothe', 'xidach', 'caothap', 'hainhip', 'thuyen', 'khobau', 'pokerdoi', 'leothap', 'dieu', 'luoi', 'longcung', 'bangcuc', 'mientay', 'vucsau', 'sanquai', /*{DEV*/'khongchien', 'thietgiap', /*LIVE:}*/'tienlen', 'samloc', 'demla', 'phom'];
  let dang = ''; // tro dang cho may chu: chan bam hai lan va doi cua giua chung
  window.choiDangGui = () => !!dang; // dong ho Bau Cua ban DEV (g/baucua.js) dung lai trong luc cho
  const khoa = tro => { if (dang === tro) document.querySelectorAll('#body button').forEach(b => { b.disabled = true; }); };
  const cong = o => Object.values(o).reduce((a, b) => a + b, 0);
  // Cam ket bam (congbang.js): truoc khi mo van thi lay cam ket va gop hat ngau nhien cua may nay
  // Mang im lang (khong bao loi) thi thoi cho sau 4 giay, khong de nut ket
  const han = () => ({ signal: window.AbortSignal?.timeout?.(4000) });
  const datGoc = window.choiMayChu?.dat;
  if (datGoc) window.choiMayChu.dat = async (tro, cuoc, uid) => { const ai = window.taiKhoan?.nguoi?.()?.id; // nguoi dang dang nhap luc bam: cho cam ket xong ma doi tai khoan thi net.js tu choi
    // Me ca dang do dung hat cua lenh mo me (choi.js banCa chi lay hat khi chua co me): khong hoi lai cho moi loat dan
    const L = w.live[tro], doMe = ['ban', 'phao'].includes(cuoc.viec) && L?.may && !L.done;
    if (!doMe && (!cuoc.viec || ['mo', 'ban', 'phao'].includes(cuoc.viec))) {
      try {
        const r = await (await fetch(`api/congbang/camket?tro=${tro}`, han())).json();
        if (r.camKet) cuoc = { ...cuoc, camKet: r.camKet, hatKhach: Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('') };
      } catch { } // mat mang: may chu van cam ket, chi la may nay khong gop hat
    }
    const r = await datGoc(tro, cuoc, uid, ai);
    if (r.ok && r.kq?.vi && window.taiKhoan?.nguoi?.()?.id === ai) { Object.assign(w, r.kq.vi); save(); } // van may chu lam not luc trang nay vua tai lai: lay luon phan vi van do da doi
    return r;
  };
  // Casino Live (g/live.js dung chung voi LIVE nen khong sua o do): lenh dat kem cam ket cua van va hat cua may nay, moi van mot hat
  // Ghi cam ket va hat da gui vao may nay de trang /toi doi chieu voi bien lai: may chu doi hat sau van thi lo ra. Khoa: ma van (tro nhieu buoc: ma cua lenh mo van); banvip-web.js ghi cung kho
  // Casino Live them ':<uid>' (ban va van chung cho moi tai khoan dung trinh duyet nay). x: 1 = may chu chua tra loi 2xx, /toi coi nhu khong doi chieu duoc
  // sua(cu) tra muc moi; null: bo muc do; undefined: de nguyen
  const luuCamKet = (ma, sua) => {
    try {
      let kho; try { kho = JSON.parse(localStorage.getItem('ov_camket')); } catch { }
      const { [ma]: cu, ...con } = kho ?? {}, moi = sua(cu);
      if (moi !== undefined) localStorage.setItem('ov_camket', JSON.stringify(Object.fromEntries([...Object.entries(con), ...(moi ? [[ma, moi]] : [])].slice(-300))));
    } catch { } // het cho hay bi chan: van dat binh thuong, /toi bao khong doi chieu duoc
  };
  const layGoc = window.fetch?.bind(window), live = {}, daGui = new Map(); // daGui: than lenh dat Casino Live lan dau theo ma
  if (layGoc) window.fetch = async (url, o) => {
    if (url === '/api/choi') try {
      const { ma, tro, cuoc } = JSON.parse(o.body), me = w.live[tro];
      if (cuoc.camKet && !(['ban', 'phao'].includes(cuoc.viec) && me?.may && !me.done)) luuCamKet(ma, () => ({ c: cuoc.camKet, h: cuoc.hatKhach })); // me ca dang do dung hat cua lenh mo me, khong phai cam ket vua lay
    } catch { }
    if (url !== '/api/live/dat' || document.documentElement?.dataset?.moi === 'LIVE') return layGoc(url, o); // LIVE chua co cam ket cho Casino Live
    let ma, lenh, k;
    try {
      const b = JSON.parse(o.body), truoc = daGui.get(lenh = b.ma);
      // Gui lai cung ma: may chu chi tinh lan dau, nen than phai y het lan dau. Kem cam ket moi lay thi may nay luu mot hat ma may chu khong he nhan, /toi bao oan
      if (truoc) { o = { ...o, body: truoc.body }; ({ ma, k } = truoc); }
      else { // hai lenh cung luc dung chung mot lan hoi, chung mot hat
        const x = live[b.ban]?.van === b.van && live[b.ban].uid === b.uid ? live[b.ban] : live[b.ban] = { van: b.van, uid: b.uid, hoi: (async () => ({ ...await (await layGoc(`/api/congbang/live?ban=${b.ban}`, han())).json(), hat: Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('') }))() };
        try { k = await x.hoi; } finally { if (k?.van !== b.van) { k = undefined; if (live[b.ban] === x) delete live[b.ban]; } } // hong hay lech van: lan sau hoi lai
      }
      if (!truoc && k) o = { ...o, body: JSON.stringify({ ...b, camKet: k.camKet, hatKhach: k.hat }) };
      // Ghi truoc khi gui (tai lai trang giua chung van con), nhung khong de len muc may chu da nhan: may chu giu moi hat da nhan cua van
      if (!truoc && k?.camKet) luuCamKet(ma = `live:${b.ban}:${b.van}:${b.uid}`, cu => cu && !cu.x ? undefined : { c: k.camKet, h: k.hat, x: 1 });
    } catch { } // mat mang hay het 4 giay (lenh dat tu het gio sau 6 giay): may chu van cam ket, chi la may nay khong gop hat
    if (lenh) { daGui.set(lenh, { body: o.body, ma, k }); if (daGui.size > 50) daGui.delete(daGui.keys().next().value); }
    const r = await layGoc(url, o);
    if (ma && r.status < 300) luuCamKet(ma, () => ({ c: k.camKet, h: k.hat }));
    if (ma && r.status >= 400 && r.status < 500) luuCamKet(ma, cu => cu?.x && cu.h === k.hat ? null : undefined); // may chu khong nhan hat nay: bo muc cho cua no
    return r;
  };
  // Muc tra va muc hu man choi dang hien: may chu tu choi neu quan tri vua doi
  const hien = tro => ({ tile: TILE.nay[tro] ?? null, hu: TILE.hu[tro] ? { n: TILE.hu[tro].n, x: TILE.hu[tro].x } : null });

  // Man ve tu truoc khi quan tri doi muc sanh van giu muc cu: bao tai cho va ve lai (chipsSanh chon muc moi), khong gui, vi may chu ghi nghi van muc la
  const lechMuc = (tro, muc) => { const ds = window.mucSanh?.(tro)?.flatMap(s => s.muc); return !!ds && !ds.includes(muc); }; // Dem La: muc la gia mot la, dung so trong sanh

/*{DEV*/  // Muc tra cua nguoi nay doi luc tro dang mo (khuyen mai nap bat dau, het: dev/kmtile.js): may chu khong nhan cuoc o muc cu, net.js da lay cau hinh moi.
  // Dong roi mo lai tro thay nguoi choi (muc moi van chi ap khi dong, mo tro) va ghi muc moi len dong tin. KHONG tu gui lai: phai thay muc moi roi tu bam.
  // Cu cham ngay sau do (cham dup tu man cu) bi bo qua. false: chua lay duoc cau hinh moi, giu cau bao cua may chu
  let doiLuc = -1e9;
  const vuaDoi = () => performance.now() - doiLuc < 800;
  function moLai(tro) {
    if (typeof play !== 'function' || (TILE.nay[tro] ?? null) === (CFG.kmTile?.tile?.[tro] ?? CFG.tile?.[tro] ?? null)) return false;
    play(tro); doiLuc = performance.now();
    let o = document.querySelector('#body .msg');
    if (!o) { o = document.createElement('p'); o.className = 'msg'; $('body').querySelector('h2')?.after(o); }
    o.setAttribute('role', 'status');
    const cau = /(Tỉ lệ trả thật .+?%( mỗi bước)?|Mức phế của bạn .+?% trên chip thắng)/.exec(document.querySelector('#body .km-chu')?.textContent)?.[0]; // dong duoi luat (g/tile.js) da ghi muc nay; nhac lai o dong tin cho de thay
    o.textContent = (tro === 'demla' ? 'Mức phế vừa đổi.' : 'Tỉ lệ trả vừa đổi.') + (cau ? ` ${cau}.` : '');
    return true;
  }
/*LIVE:}*/  // van(): { cuoc, tong, bao(loi), ghi(r): cap nhat trang thai tro, dien(r) }
  // Da sang tro khac truoc khi may chu tra loi: o Chip cua tro do ve luc chua co ket qua nen phai ghi lai. Dang dien thi thoi, dien xong tro tu ghi
  const veChip = () => { if (!$('dlg').open || !/(^| )g-/.test($('dlg').className) || $('body').inert || slBusy || qyBusy || vtBusy || dtBan) return; if (Object.keys(LU_VUNG).some(v => $('dlg').classList.contains('g-' + v))) return luHud(); const o = $('slChip') || $('qyChip') || $('vtChip') || document.querySelector('#body>h2+p b:not(.giu), #body .bn-thanh>p:first-child b, #body .dt-trai>h2+p b'); if (o) o.textContent = fmt($('ctMoHet') ? Math.max(0, w.chip - (w.live.caothe?.back ?? 0)) : w.chip); }; // Cao The con che: khong lo tien thuong truoc khi cao. Khong co lop g-: cua so khac (Anh dai dien...), khong co o Chip
  async function gui(tro, nut, van) {
    if (dang/*{DEV*/ || !van.tuKhoa && vuaDoi()/*LIVE:}*/) return;
    if ('muc' in van.cuoc && lechMuc(tro, van.cuoc.muc)) return van.bao(BN_LECH);
    if (w.chip < van.tong) return van.bao(need);
    if (van.sai) return van.bao(van.sai);
    dang = tro; if (!van.tuKhoa) khoa(tro); // tuKhoa: tro tu khoa nut cua no (quay hinh khong ve lai man)
    let r;
    try { r = await window.choiMayChu.dat(tro, { ...van.cuoc, ...hien(tro) }); } finally { dang = ''; }
    if (r.ok) { document.dispatchEvent(new CustomEvent('devVan', { detail: { tro, kb: r.kb } })); van.ghi?.(r); save(); }
    if (!$('dlg').open || !$('dlg').classList.contains('g-' + tro) || !$(nut)) return veChip(); // da roi tro: chip van dung, khong dien lai
/*{DEV*/    if (r.doiMuc && moLai(tro)) return;
/*LIVE:}*/    if (!r.ok) return van.bao(r.thieu ? need : r.error);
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
  gan('duathu', ['dtGo'], () => {
    const cua = { ...dtBets };
    return { cuoc: { cua }, tong: cong(cua), bao: loi => PLAY.duathu(loi), ghi: () => { dtBets = {}; }, dien: r => dtDien(r.kq.thu, cua, r.dat, r.tra, r.tra + (r.hu || 0)), chan: () => dtBan };
  });
  gan('sicbo', ['sbshake'], a => {
    const cua = { ...sbBets };
    return { cuoc: { cua }, tong: cong(cua), bao: loi => PLAY.sicbo(a[0], loi, a[2]), ghi: r => { sbLast = cua; sbBets = {}; sbGhi(r.kq); }, dien: r => sbDien({ d: r.kq, bet: r.dat, back: r.tra }) };
  });
  for (const tro of ['baccarat', 'longho', 'roulette']) gan(tro, ['bnGo'], a => {
    // Chip con tren cua hay "Dat lai" tu truoc khi quan tri doi muc sanh: bao tai cho, khong gui (bnDungSanh o g/ban.js, cung phep thu ghepMuc voi choi.js)
    const cua = { ...bnBets[tro] }, rou = tro === 'roulette', ma = kq => rou ? kq.n : kq.win;
    return {
      cuoc: { cua }, tong: cong(cua), sai: !bnDungSanh(tro, cua) && 'Mức sảnh vừa đổi. Bấm Xóa đặt rồi đặt lại.',
      bao: loi => PLAY[tro]({ res: a[0]?.res, look: a[0]?.look, msg: loi }),
      ghi: r => { bnBets[tro] = {}; bnGhi(tro, cua, ma(r.kq), r.kq); },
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
  motMuc('loto', 'loDo', () => ({ to: loTo }), (a, loi) => PLAY.loto(loi), (r, a, c) => loDien(r.kq.bi, c.to, r.dat, r.tra, r.tra + (r.hu || 0)), undefined, () => loBan);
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
    if (dang/*{DEV*/ || viec === 'mo' && vuaDoi()/*LIVE:}*/) return;
    if (viec === 'mo' && lechMuc(tro, them.muc)) return PLAY[tro](BN_LECH); // chi luc mo: van do van choi not duoc
    if (w.chip < chip) return PLAY[tro](need);
    const truoc = w.live[tro], cu = truoc && !truoc.done ? { van: truoc.van, buoc: truoc.buoc } : {};
    dang = tro; khoa(tro);
    let r;
    try { r = await window.choiMayChu.dat(tro, { viec, ...(viec === 'mo' ? hien(tro) : cu), ...them }); } finally { dang = ''; }
    if (r.ok) { document.dispatchEvent(new CustomEvent('devVan', { detail: { tro, kb: r.kb } })); save(); }
    if (r.ok && !r.kq.lai && w.live[tro]?.done) ghi?.(w.live[tro]);
    if (!$('dlg').open || !$('dlg').classList.contains('g-' + tro) || (tro === 'tienlen' && ['g-demla', 'g-samloc'].some(c => $('dlg').classList.contains(c)))) return veChip(); // da roi tro: chip van dung, khong dien lai
/*{DEV*/    if (r.doiMuc && moLai(tro)) return;
/*LIVE:}*/    if (!r.ok) return PLAY[tro](r.thieu ? need : r.error);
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

  const lg = nuoc => (b, _, e) => { if (lgChamDoi(e)) return; const g = w.live.lieng, them = { up: 0, theo: 1, to: 3 }[nuoc] * g.muc; return buoc('lieng', nuoc, nuoc === 'up' ? {} : { muc: g.muc }, them, g2 => lgDien(g2)); };
  ganNhieu('lieng', [['#deal', () => { const loi = w.chip >= stake || stake > LG_TRAN ? lgLoi(stake, w.chip) : ''; return loi ? PLAY.lieng(loi) : buoc('lieng', 'mo', { muc: stake }, muc(), () => lgChia()); }], ['#lgUp', lg('up')], ['#lgTheo', lg('theo')], ['#lgTo', lg('to')]]);
  ganNhieu('maubinh', [['#deal', () => buoc('maubinh', 'mo', { muc: stake }, muc(), () => mbChia())], ['#mbChot', (b, g, e) => mbChamDoi(e) ? undefined : buoc('maubinh', 'chot', { xep: [...g.xep] }, 0, g2 => mbDien(g2))]]);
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
    try { r = await (await fetch('api/choi/dieu', han())).json(); } catch { } finally { dvCho = false; }
    const x = w.live.dieu;
    if (typeof r?.bay !== 'boolean') dvLuc = performance.now() + 3000; // mat mang hay het phien: hoi thua lai
    if (typeof r?.bay !== 'boolean' || !x || x.done || x.van !== g.van) return;
    if (r.bay && r.van === x.van) dvChinh(x, r.ms + (performance.now() - dvLuc) / 2);
    else if ($('dlg').open && $('dlg').classList.contains('g-dieu')) dvChot('xem');
  };

  // Bai doi khang (Tien Len, Dem La, Phom): man choi tu ve lai nhieu lan nen thay thang cac ham chia, danh. Cau tra loi kem cac nuoc cua may de dien tung nuoc
  const giu = tro => window.choiMayChu?.co() && !(w.live[tro] && !w.live[tro].done && !w.live[tro].may);
  const dienBai = (tro, nhan) => (g, r) => r.kq.di ? nhan(r.kq.di, w.chip - r.tra - (r.hu || 0)) : PLAY[tro]();
  const gocBai = { tlDeal, tlAct, smHoi, pmMo, pmOut, pmMyTake };
  tlDeal = () => { const k = tlKieu.khoa; return giu(k) ? buoc(k, 'mo', { muc: stake }, muc() < Infinity && tlKieu.coc() || Infinity, dienBai(k, tlNhan)) : gocBai.tlDeal(); };
  tlAct = (p, la) => { const k = tlKieu.khoa; if (!giu(k)) return gocBai.tlAct(p, la); if (!p && !tlPhat) return buoc(k, la ? 'danh' : 'bo', la ? { la } : {}, 0, dienBai(k, tlNhan)); };
  smHoi = bao => { if (!giu('samloc')) return gocBai.smHoi(bao); if (!tlPhat) return buoc('samloc', bao ? 'bao' : 'khong', {}, 0, dienBai('samloc', tlNhan)); };
  pmMo = () => giu('phom') ? buoc('phom', 'mo', { muc: stake }, muc(), dienBai('phom', pmNhan)) : gocBai.pmMo();
  const pmGui = (ten, viec, them) => (...a) => { if (!giu('phom')) return gocBai[ten](...a); if (!pmPhat) return buoc('phom', viec(...a), them(), 0, dienBai('phom', pmNhan)); };
  pmOut = pmGui('pmOut', () => 'danh', () => ({ la: pmSel }));
  pmMyTake = pmGui('pmMyTake', an => an ? 'an' : 'boc', () => ({}));

  // Trang tai lai (hay may chu tat ngang) luc may dang nghi: van mang dau nghi. Tu gui viec 'may': may chu tra loi khi may nghi xong, roi ve lai. Hong thi thu lai cham dan
  let henMay = 0, lanMay = 0;
  const hoiMay = tro => {
    clearTimeout(henMay);
    if (!w.live[tro]?.nghi) { lanMay = 0; return; }
    henMay = setTimeout(() => { if ($('dlg').open && $('dlg').classList.contains('g-' + tro) && w.live[tro]?.nghi && giu(tro)) buoc(tro, 'may', {}, 0, () => PLAY[tro]()); }, lanMay++ && Math.min(15000, 1000 * 2 ** lanMay));
  };
  for (const tro of ['tienlen', 'samloc', 'demla', 'phom']) { const goc = PLAY[tro]; PLAY[tro] = (...a) => { goc(...a); hoiMay(tro); }; }

  // Ghe quan tri ngoi (dev/ban.js) lam van dung lai o luot may: goi khi may chu bao di tiep duoc
  window.choiMayTiep = tro => { const g = w.live[tro]; if (g?.may && !g.done && g.turn && !tlPhat && !pmPhat) return buoc(tro, 'may', {}, 0, dienBai(tro, tro === 'phom' ? pmNhan : tlNhan)); };

  // ----- Ban ca: vien trung ca xep hang, gom loat gui len; may chu tru chip va rut con nao bi bat -----
  // Vien dang bay hay dang cho gui CHUA tru o dau ca, chi giu cho (treo): dong trang, mat mang thi coi nhu chua ban, khong mat va khong nhan doi chip.
  // Loat da gui ma mat cau tra loi: net.js gui lai cung ma, qua so lan thi nap lai vi tu may chu
  const LOAT = 40, NHIP = 250, CHO_MAX = 60; // vien moi loat, ms giua hai loat, so vien cho nhieu nhat (day thi sung tam dung)
  const goc = { luShoot, luHit, luRefund, luPhi, luHaul, luFire };
  let treo = 0, bay = 0, cho = [], hen = 0, dangGui = false, phaoMo = false, dangPhi = false, lanPhao = null; // treo: tong chip giu cho; bay: phan cua vien dang bay
  const nguoi = () => window.taiKhoan?.nguoi()?.id, meCu = () => { const L = luCur(); return !!L && !L.may; }; // meCu: me do trinh duyet giu tu truoc
  const o = () => !!window.choiMayChu?.co() && !meCu();
  const hienCa = () => ({ ti: luLoai().map(luChet), hu: hien(luVg).hu });
  const xep = (x, ms = NHIP) => { cho.push({ tro: luVg, uid: nguoi(), ban: lu, ...x }); if (!ms) { clearTimeout(hen); hen = 0; } if (!dangGui && !hen) hen = setTimeout(guiHang, ms); };
  const baoKv = (tro, kb) => document.dispatchEvent(new CustomEvent('devVan', { detail: { tro, kb } }));
  async function guiHang() {
    hen = 0; if (dangGui) return;
    dangGui = true;
    try {
      while (cho.length) {
        const x = cho[0];
        if (x.lam) { cho.shift(); await x.lam(x); continue; }
        let n = 1; while (n < LOAT && n < cho.length && !cho[n].lam && cho[n].ban === x.ban && cho[n].tro === x.tro && cho[n].uid === x.uid) n++;
        await guiLoat(cho.splice(0, n));
        if (cho.length < LOAT && cho.every(y => !y.lam && y.ban === x.ban)) break; // cho gom them roi moi gui
      }
    } catch (e) { console.error(e); } finally { dangGui = false; if (cho.length && !hen) hen = setTimeout(guiHang, NHIP); }
  }
  async function guiLoat(ds) {
    const { tro, uid, ban, ti, hu } = ds[0]; let r;
    // Vien ban truoc khi trang biet muc sanh moi: may chu chac chan tu choi ca loat va co the ghi nghi van. Khong gui, nha giu cho (chip chua tru); vien muc moi van gui
    const muc = (window.mucSanh?.(tro) ?? LU_SANH).flatMap(s => s.muc), cu = ds.filter(x => !muc.includes(x.muc));
    if (cu.length) {
      treo -= cong(cu.map(x => x.tra)); ds = ds.filter(x => muc.includes(x.muc));
      if (lu && lu === ban) { luHud(); luSay(BN_LECH); }
      if (!ds.length) return;
    }
    try { r = await window.choiMayChu.dat(tro, { viec: 'ban', ti, hu, dan: ds.map(x => [x.muc, x.ca, x.phao]) }, uid); } finally { treo -= cong(ds.map(x => x.tra)); }
    if (r.ok && r.kb) baoKv(tro, r.kb);
    if (!lu || lu !== ban) return; // da roi ban: chip van dung, khong dien
    if (!r.ok) { luNha(); luHud(); return luSay(r.thieu ? luThieu(ds[0].tra) : r.error); }
    for (const [i, win] of r.kq.trung) {
      const f = ds[i].con;
      if (f && !f.dead && lu.fish.includes(f)) luCatch(f, { bet: ds[i].muc }, win); else if (f) luSoBay(luClamp(f.x, 40, lu.W - 40), luClamp(f.y, 40, lu.H - 40), win, 24); // con nay da bi vien khac bat hay vua boi khuat: van nhan du chip
    }
    luHud();
  }
  window.luChipMay = () => window.choiMayChu?.co() ? w.chip - treo : undefined;
  luShoot = bet => { if (!o()) return goc.luShoot(bet); if (luChip() < bet) return false; treo += bet; bay += bet; return true; };
  luRefund = (bet, n) => { if (!o()) return goc.luRefund(bet, n); treo -= bet; bay -= bet; };
  luHit = (bet, f, r, con) => {
    if (!o()) return goc.luHit(bet, f, r);
    const tra = f.tra ?? bet; bay -= tra;
    xep({ muc: bet, ca: f.id, phao: f.tra === undefined ? 0 : 1, tra, con, ...hienCa() });
    return 0;
  };
  luFire = () => {
    if (o() && cho.length >= CHO_MAX) return luSay('Đang chờ máy chủ, súng tạm dừng');
    return goc.luFire();
  };
  luPhi = (phi, p, xong) => {
    if (!o()) return goc.luPhi(phi);
    if (dangPhi) return null;
    if (luChip() < phi) return false;
    dangPhi = true; treo += phi; lanPhao ??= crypto.randomUUID();
    xep({ ...hienCa(), lam: async x => {
      let r;
      try { if (lu !== x.ban) return; r = await window.choiMayChu.dat(x.tro, { viec: 'phao', ti: x.ti, hu: x.hu, lan: lanPhao, phao: { gia: p.gia, bat: p.bat, phi } }, x.uid); } finally { dangPhi = false; treo -= phi; }
      if (r.ok) { phaoMo = true; lanPhao = null; }
      if (!lu || lu !== x.ban) return;
      if (r.ok) xong(); else { luHud(); luSay(r.thieu ? 'Không đủ chip để đổi pháo.' : r.error); }
    } }, 0);
    return null;
  };
  luHaul = () => {
    treo -= bay; bay = 0; // vien dang bay chua tru chip nen chi bo giu cho
    if (!o()) return goc.luHaul();
    const roi = !lu; if (roi) lanPhao = null;
    if (!luCur() && !(roi && (phaoMo || dangPhi)) && !cho.some(x => x.tro === luVg && !x.lam) && !dangGui) return null;
    xep({ lam: async x => {
      if (!w.live[x.tro]?.may || w.live[x.tro].done) if (!roi) return;
      const r = await window.choiMayChu.dat(x.tro, { viec: 'keo', ...(roi && { roi: 1 }) }, x.uid);
      if (r.ok) { baoKv(x.tro, null); if (roi) phaoMo = false; }
      if (r.ok && roi && lu && luVg === x.tro && !luCur()) { luHud(); luSay('Chạm vào cá để bắn'); } // roi tro roi vao lai truoc khi may chu tra loi: ban moi con ve me cu
      if (!lu || lu !== x.ban) return;
      luHud();
      if (!r.ok) return luSay(r.error);
      if (r.kq.thu !== undefined) { const L = w.live[x.tro]; luSay(luSummary(L)); celebrate(luLai(L), L.bet); }
    } }, 0);
    return null;
  };
  // Me do trinh duyet giu tu truoc (luc con la khach, ban cu): dong theo cach cu roi moi choi voi may chu
  for (const id of Object.keys(LU_VUNG)) { const ve = PLAY[id]; PLAY[id] = (...a) => { if (window.choiMayChu?.co()) { luQuit(); luVg = id; if (meCu()) goc.luHaul(); } return ve(...a); }; }

  // Quay hinh: nut Quay va Tu quay deu goi slSpin / qySpin nen thay chinh hai ham do
  const quayHinh = (id, bet, k) => {
/*{DEV*/    if (vuaDoi()) return k.thoiTuQuay();
/*LIVE:}*/    const tok = k.moi(), thoi = loi => { if (tok !== k.tok()) return; k.ban(false); k.thoiTuQuay(); k.ve(); k.bao(loi); };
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
    return quayHinh(id, bet, { moi: () => ++qyTok, tok: () => qyTok, ban: x => { qyBusy = x; }, thoiTuQuay: () => { qyAuto = 0; }, ve: qyControls, bao: qyMsg, dien: (res, tok) => { qyLuot = false; qyDienVan(id, res, bet, tok); } });
  };
})();
