// Chi ban DEV: noi ban bai dang mo voi trang quan tri cua Dev (dev/ban-may-chu.js). Nap sau dev/sanh.js va dev/banbai.js.
// Gui trang thai ban theo nhip, ap lenh ep bai dung luc chia hoac rut, va nhuong luot may cho quan tri "tu danh".
// Da dang nhap thi van do may chu giu (g/choi.js): bai, lenh ep, luot quan tri deu xu ly o may chu; o day chi gui nhip, ve nhan va bao di tiep.
// Phan con lai cua tep la cho khach, van con o trinh duyet. Khong sua ma tro: chi boc cac ham toan cuc. Van bi ep danh dau g.devEp de phan hoc cua may bo qua.
(() => {
  const B = DEV_BAN, goc = { tlNew, smNew, tlRun, pmDeal, pmDraw, pmTake, pmMyTake, pdRut, tlKet, lgDi };
  const may = (() => { try { let m = sessionStorage.getItem('devBanMa'); if (!m) sessionStorage.setItem('devBanMa', m = Math.random().toString(36).slice(2, 10)); return m; } catch { return Math.random().toString(36).slice(2, 10); } })();
  let ghe = {}, gheTro = null; // ghe quan tri dang giu cua tro dang mo
  let cho = 20000, doi = null; // doi: { khoa, han } cua luot dang cho quan tri
  let epBan = false, loi = '';
  const epLuot = {}, xemBai = {}; // cac tro khong luu bai trong w.live thi nho la vua chia o day
  const troNay = () => { const m = $('dlg').open && /(?:^| )g-(\w+)/.exec($('dlg').className); return m && B.TRO[m[1]] ? m[1] : null; };
  const maBan = tro => `${may}-${tro}`;
  function goi(path, body) { // dong bo: can biet lenh truoc khi bai duoc chia hay rut
    try {
      const x = new XMLHttpRequest();
      x.open('POST', '/api/dev/' + path, false); x.setRequestHeader('Content-Type', 'application/json'); x.send(JSON.stringify(body));
      return x.status === 200 ? JSON.parse(x.responseText) : {};
    } catch { return {}; }
  }
  const mc = tro => !!window.choiMayChu?.co() && !(w.live[tro] && !w.live[tro].done && !w.live[tro].may);
  const lay = (tro, loai, n) => mc(tro) ? {} : goi('ban/lay', { ban: maBan(tro), loai, n });
  const laRut = (tro, n) => lay(tro, 'rut', n).rut || [];
  // Bo bai da xep theo lenh cho van sap chia; null neu khong co lenh
  function xep(tro, d, them) {
    const yc = lay(tro, 'chia').dat;
    if (!yc) return null;
    const r = B.chonBai(tro, yc);
    if (r.loi) { loi = r.loi; return null; }
    loi = '';
    return B.chia(tro, r.ghe, d, them);
  }
  function dayLen(noc, la) {
    const thieu = B.dayLen(noc, la);
    if (thieu.length) loi = `${thieu.map(B.ten).join(' ')} không còn trong nọc`;
  }

  // ----- Tien Len, Dem La -----
  tlNew = (bet, lead, cards) => {
    const tro = tlKieu.khoa, moi = xep(tro, cards.map(tlPair));
    const g = goc.tlNew(bet, lead, moi ? moi.map(tlCode) : cards);
    if (moi) g.devEp = true;
    return g;
  };
  smNew = (bet, dau, cards, ...muoi) => {
    const moi = xep('samloc', cards.map(tlPair)), g = goc.smNew(bet, dau, moi ? moi.map(tlCode) : cards, ...muoi);
    if (moi) g.devEp = true;
    return g;
  };
  // Bang ket van xep nguoi thang len dau: bo nhan "May" o dung dong cua ghe quan tri tu danh
  tlKet = g => {
    const thuTu = [g.win, ...[0, 1, 2, 3].filter(p => p !== g.win)];
    return goc.tlKet(g).replace(/<li[^]*?<\/li>/g, d => tuDanh(tlKieu.khoa, thuTu.shift()) ? d.replace('<span class="nhan-may">Máy</span>', '') : d);
  };
  // ----- Phom -----
  pmDeal = (bet, first = 0, d = deck()) => {
    const moi = xep('phom', d, { first });
    const g = goc.pmDeal(bet, first, moi || d);
    if (moi) g.devEp = true;
    return g;
  };
  const rutPhom = g => {
    if (!g || g.done || g.phase !== 'take') return;
    const la = laRut('phom');
    if (la.length) { dayLen(g.stock, la); g.devEp = true; }
  };
  pmTake = (g, eat) => { if (!eat) rutPhom(g); return goc.pmTake(g, eat); };
  pmMyTake = eat => { if (!eat) rutPhom(w.live.phom); return goc.pmMyTake(eat); };

  // ----- Luot may: quan tri "tu danh" thi cho, qua gio thi may danh ho -----
  const tuDanh = (tro, p) => gheTro === tro && !!ghe[p]?.tu;
  const maTl = g => `${g.turn}|${g.hoi ? 'hoi|' : ''}${g.hands.map(h => h.join('.')).join('/')}|${g.passed.map(Number).join('')}`;
  const maPm = g => `${g.turn}|${g.phase}|${g.turns.join('')}|${g.stock.length}|${g.hands[g.turn]?.length}`;
  function hen(khoa, lam) {
    if (doi?.khoa !== khoa) doi = { khoa, han: Date.now() + cho };
    return setTimeout(lam, Math.max(0, doi.han - Date.now()));
  }
  tlRun = them => {
    const g = tlState(), tro = tlKieu.khoa;
    if (g?.may && !tlPhat) return clearTimeout(tlT); // dang doi ghe quan tri: nhip se goi di tiep
    if (!g || g.done || g.turn === 0 || !tuDanh(tro, g.turn)) return goc.tlRun(them);
    clearTimeout(tlT);
    tlT = hen(`${tro}|${maTl(g)}`, () => { if ($('dlg').open && tlState() === g && !g.done) tlKieu.may(g); });
  };
  function mayPhom(g) { const act = pmBotStep(g); window.sfx?.(act.type === 'out' ? act.lay ? 'meld' : 'place' : act.type, act.p); pmAfter(act); }
  pmDraw = (fx, msg) => {
    goc.pmDraw(fx, msg);
    const g = w.live.phom;
    if (g?.may) { if (!pmPhat && g.turn) clearTimeout(pmTimer); return; }
    if (!g || g.done || g.turn === 0 || !tuDanh('phom', g.turn)) return;
    clearTimeout(pmTimer);
    pmTimer = hen(`phom|${maPm(g)}`, () => { if ($('dlg').open && w.live.phom === g && !g.done) mayPhom(g); });
  };
  function apNuoc(tro, n) {
    if (tro === 'phom') {
      const g = w.live.phom;
      if (!g || g.done || g.turn !== n.ghe || maPm(g) !== n.ma) return;
      const p = g.turn; g.devEp = true;
      if (n.viec === 'danh') {
        const i = g.hands[p].findIndex(c => B.khoa(c) === B.khoa(n.la[0])), c = g.hands[p][i];
        if (i < 0 || !pmDiscard(g, i)) return void (loi = 'Không đánh được lá đó (đang nằm trong phỏm đã ăn)');
        loi = ''; window.sfx?.(g.turns[p] === 4 ? 'meld' : 'place', p); return void pmAfter({ p, type: 'out', c, lay: g.turns[p] === 4 });
      }
      const an = n.viec === 'an', c = an ? g.last?.c : null;
      if (!pmTake(g, an)) return void (loi = an ? 'Không ăn được lá này' : 'Chưa bốc được lúc này');
      loi = ''; window.sfx?.(an ? 'eat' : 'draw', p); return void pmAfter({ p, type: an ? 'eat' : 'draw', c });
    }
    const g = tlState();
    if (!g || g.done || tlKieu.khoa !== tro || g.turn !== n.ghe || maTl(g) !== n.ma) return;
    if (g.hoi) { // Sam Loc: tra loi bao Sam
      if (n.viec !== 'bao' && n.viec !== 'khong') return;
      loi = ''; g.devEp = true; clearTimeout(tlT); return smTraLoi(smBao(g, n.ghe, n.viec === 'bao'));
    }
    const la = n.viec === 'bo' ? null : n.la.map(tlCode);
    if (!tlKieu.danh(structuredClone(g), n.ghe, la)) return void (loi = 'Nước đó không hợp lệ theo luật');
    loi = ''; g.devEp = true; clearTimeout(tlT); tlAct(n.ghe, la);
  }

  // ----- Cac tro rut bai ngay trong luc bam nut -----
  let chiaTro = null; // dang trong lenh bam "chia" cua tro nao
  const gocDeck = deck;
  deck = () => {
    const d = gocDeck(), tro = chiaTro;
    if (!tro) return d;
    chiaTro = null;
    const moi = xep(tro, d);
    epLuot[tro] = !!moi;
    return moi || d;
  };
  function boc(id, truoc, sau) { // boc onclick cua nut, moi lan tro ve lai
    const nut = document.getElementById(id), lam = nut?.onclick;
    if (lam) nut.onclick = e => { truoc?.(); try { return lam.call(nut, e); } finally { sau?.(); } };
  }
  function bocTro(tro, ve) {
    const cu = PLAY[tro];
    if (cu) PLAY[tro] = (...a) => { if (tro === 'poker') xemBai.poker = a[0] || null; const r = cu(...a); ve(); return r; };
  }
  const chiaVan = (tro, id) => boc(id, () => { chiaTro = tro; }, () => {
    if (!chiaTro && w.live[tro] && epLuot[tro]) { w.live[tro].devEp = true; save(); }
    chiaTro = null;
  });
  bocTro('xidach', () => {
    chiaVan('xidach', 'deal');
    const rut = () => { const g = w.live.xidach; if (!g || g.done) return; const la = laRut('xidach'); if (la.length) { dayLen(g.d, la); g.devEp = true; save(); } };
    boc('hit', rut); boc('stand', rut);
  });
  bocTro('baicao', () => chiaVan('baicao', 'deal'));
  bocTro('lieng', () => chiaVan('lieng', 'deal'));
  bocTro('maubinh', () => chiaVan('maubinh', 'deal'));
  // Lieng: ghe may khong co luot; lay nuoc quan tri chon san dung luc nguoi choi theo hay to. Da dang nhap ma con van cu do trinh duyet giu: van do gui len
  // may chu va soi.js tinh lai nuoc cua may, nen khong ap
  const maLg = g => [g.me, ...g.tay].flat().map(B.khoa).join('.');
  lgDi = (g, nuoc) => {
    const t = nuoc !== 'up' && !window.choiMayChu?.co() && goi('ban/lay', { ban: maBan('lieng'), loai: 'lieng', ma: maLg(g), nuoc }).theoTay;
    if (t) { g.theoTay = t; g.devEp = true; }
    return goc.lgDi(g, nuoc);
  };
  bocTro('poker', () => chiaVan('poker', 'deal'));
  bocTro('pokerdoi', () => chiaVan('pokerdoi', 'pdChia'));
  pdRut = (c, giu) => {
    const moi = goc.pdRut(c, giu), la = laRut('pokerdoi', 5 - giu.filter(Boolean).length);
    for (let i = 0; i < 5 && la.length; i++) {
      if (giu[i]) continue;
      const x = la.shift(), j = moi.findIndex(y => B.khoa(y) === B.khoa(x));
      if (c.some(y => B.khoa(y) === B.khoa(x))) { loi = `${B.ten(x)} đã có trong năm lá chia`; continue; }
      if (j >= 0 && j !== i) [moi[i], moi[j]] = [moi[j], moi[i]]; else moi[i] = x;
      epLuot.pokerdoi = true;
    }
    return moi;
  };
  // Cao Thap: draw() la rnd(13) roi rnd(4)
  let ep = [];
  const gocRnd = rnd;
  rnd = n => ep.length && ep[0] < n ? ep.shift() : gocRnd(n);
  bocTro('caothap', () => {
    const rut = () => { const [c] = laRut('caothap', 1); ep = c ? [c[0] - 2, c[1]] : []; epLuot.caothap = !!c; };
    for (const id of ['start', 'hi', 'lo']) boc(id, rut, () => { ep = []; });
  });
  // Baccarat, Rong Ho: ket qua rut tu giay bai
  for (const id of ['baccarat', 'longho']) {
    const cu = BN_DRAW[id];
    BN_DRAW[id] = () => {
      const ke = id === 'baccarat' ? laRut(id, 2) : [], yc = lay(id, 'chia').dat;
      const r = yc ? B.chonBai(id, yc) : ke.length ? { ghe: {} } : null;
      let kq;
      if (!r || r.loi) { if (r) loi = r.loi; kq = cu(); epLuot[id] = false; }
      else {
        const l = B.chia(id, r.ghe, bnShoe(6).concat(bnShoe(6)), { ke }); // bnShoe tra ban sao nen chi lam nguon ngau nhien
        epLuot[id] = true; loi = '';
        if (id === 'baccarat') { let i = 0; const res = bnBacPlay(() => l[i++]); kq = { res, code: res.win, back: b => bnBacBack(b, res) }; }
        else { const [d, t] = l, win = bnLhWin(d, t); kq = { res: { d, t, win }, code: win, back: b => bnLhBack(b, win) }; }
      }
      xemBai[id] = kq.res;
      return kq;
    };
  }

  // ----- Trang thai gui len -----
  function trangThai(tro) {
    if (mc(tro)) return {}; // may chu tu doc van
    const g = w.live[tro], o = { ep: !!(g?.devEp ?? epLuot[tro]), loi, xong: true, bai: [] };
    if (tro === 'tienlen' || tro === 'demla' || tro === 'samloc') {
      if (!g?.hands) return o;
      const la = l => l.map(tlPair);
      Object.assign(o, { xong: g.done, bai: g.hands.map(la), giua: g.table ? la(g.table) : [], luot: g.turn, ma: maTl(g), boLuot: g.passed, noi: g.say || '', phaiBaBich: g.must, ...(tro === 'samloc' && { hoi: g.hoi }) });
    } else if (tro === 'phom') {
      if (!g?.hands) return o;
      Object.assign(o, { xong: g.done, bai: g.hands, luot: g.turn, ma: maPm(g), buoc: g.phase, ke: g.stock.slice(-6).reverse(), noc: g.stock.length,
        daDanh: g.discards, phom: g.melds, giua: g.last ? [g.last.c] : [], noi: g.last ? `${B.TRO.phom.ghe[g.last.p]} đánh ${B.ten(g.last.c)}` : '',
        an: pmEatable(g), duocDanh: !g.done && g.phase === 'discard' ? pmDiscards(g.hands[g.turn], g.eaten[g.turn]).map(i => g.hands[g.turn][i]) : [] });
    } else if (tro === 'xidach') { if (g?.me) Object.assign(o, { xong: !!g.done, bai: [g.me, g.b], ke: g.done ? [] : g.d.slice(-6).reverse() }); }
    else if (tro === 'baicao') { if (bcCu) Object.assign(o, { bai: [bcCu.me, bcCu.cai] }); }
    else if (tro === 'lieng') { if (g?.me) Object.assign(o, { xong: !!g.done, bai: [g.me, ...g.tay], noi: B.lgNoi(g), ...(!g.done && { ma: maLg(g), mayTheo: g.tay.map((h, i) => ['theo', 'to'].map(n => lgMayTheo(h, g.capMay[i + 1], n))) }) }); }
    else if (tro === 'maubinh') { if (g?.me) Object.assign(o, { xong: !!g.done, bai: [g.me, g.cai] }); }
    else if (tro === 'poker') { if (xemBai.poker) o.bai = [xemBai.poker, []]; }
    else if (tro === 'pokerdoi') { if (g?.c) Object.assign(o, { xong: !!g.done, bai: [g.c, []], giu: g.giu }); }
    else if (tro === 'caothap') { if (g?.c) Object.assign(o, { xong: !!g.done, bai: [[g.c], []] }); }
    else if (xemBai[tro]) { const r = xemBai[tro]; o.bai = tro === 'baccarat' ? [r.p, r.b] : [[r.d], [r.t]]; }
    if (!o.xong && doi && gheTro === tro && ghe[o.luot]?.tu) o.han = Math.max(0, doi.han - Date.now());
    return o;
  }

  // ----- Nhan tren man nguoi choi va nhip -----
  const css = document.createElement('style');
  css.textContent = '#devBan{margin:0 44px 6px;text-align:center;font-weight:800;font-size:13px;line-height:1.3}#devBan:empty{display:none}#devBan :is(b,i,em){display:inline-block;margin:2px;padding:3px 12px;border-radius:12px;font-style:normal}#devBan b{background:#c3103f;color:#fff;border:2px dashed #ffd23e}#devBan :is(i,em){background:#1a0745;color:#ffe27a;border:2px dashed #ffd23e}'
    + [1, 2, 3].map(p => `#dlg:has(#devBan [data-tu~="${p}"]) :is(.tl-s${p},.pm-seat[data-ghe="${p}"],.lg-hang-may .lg-may:nth-child(${p})) .nhan-may{display:none}`).join('');
  document.head.append(css);
  const nhan = document.createElement('div'); nhan.id = 'devBan'; nhan.setAttribute('role', 'status');
  $('dlg').prepend(nhan);
  let daVe = '', dang = false;
  function ve(tro) {
    const ai = tro && gheTro === tro ? Object.entries(ghe).map(([i, g]) => `${B.TRO[tro].ghe[i]}: ${g.qt}${g.tu ? ' (tự đánh)' : ' (xem)'}`).join(' · ') : '';
    // Nhan "May" chi an o ghe quan tri tu danh (em data-tu, luat o tren); chi xem thi may van danh nen giu nhan.
    // The i de g/hanhdong.css an het nhan: chi dung khi ca ba ghe may deu co nguoi tu danh
    const tu = ai ? Object.keys(ghe).filter(i => ghe[i].tu) : [], het = tu.length === 3;
    const s = (tro && (epBan || w.live[tro]?.devEp) ? '<b>BÀN ĐANG ÉP BÀI</b>' : '') + (!ai ? '' : het ? `<i>Quản trị, ${esc(ai)}</i>` : `<em data-tu="${tu.join(' ')}">Quản trị, ${esc(ai)}</em>`);
    if (s !== daVe) nhan.innerHTML = daVe = s;
  }
  async function nhip() {
    const tro = troNay();
    if (!tro) { ve(null); return; }
    if (dang) return;
    dang = true;
    try {
      const r = await fetch('/api/dev/ban/nhip', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ban: maBan(tro), tro, may: mc(tro), nguoi: document.querySelector('.me span:last-child')?.firstChild?.textContent || '', tt: trangThai(tro) }) });
      if (!r.ok) return;
      const d = await r.json();
      if (troNay() !== tro) return;
      const cu = gheTro === tro ? JSON.stringify(ghe) : '{}';
      ghe = d.ghe; gheTro = tro; cho = d.cho; epBan = d.ep;
      if (cu !== JSON.stringify(ghe)) { // ghe hoac cong tac vua doi: hen lai luot dang chay
        doi = null;
        const g = w.live[tro];
        if (g && !g.done && g.turn) { if (tro === 'phom') pmDraw(); else if (tro === tlKieu.khoa) tlRun(); }
      }
      if (d.nuoc) apNuoc(tro, d.nuoc);
      if (d.tiep) window.choiMayTiep?.(tro);
      ve(tro);
    } catch {} finally { dang = false; }
  }
  setInterval(nhip, 600);
})();
