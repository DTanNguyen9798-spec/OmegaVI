// Ban chung (chi DEV): phan rieng cua Tai Xiu, Bau Cua, Dua Thu, Lo To. dev/banchung.js lo noi may chu, chip, dong ho; tep nay chi noi du lieu ban vao man
// va hoat canh san co cua tung tro. Khong tinh ket qua hay tien tra: hai so do may chu gui xuong (live.js, dev/banchung-luat.js).
//   ten(k), noi(kq): chu; o(k): o tren man cua mot cua (Lo To: moi to deu ve o 'to'); gan(cua, s): dat bien cua tro truoc khi ve;
//   sau(s, h): gan nut sau khi ve; dien(kq, cua, dat, tra): dien lai; thang(kq): cua nao an; moi(): don van cu
(() => {
  const $b = s => document.querySelector('#body ' + s), $$b = s => [...document.querySelectorAll('#body ' + s)];
  const khoaTo = to => to.flat().join('.'), docTo = k => { const l = k.split('.').map(Number); return [l.slice(0, 5), l.slice(5, 10), l.slice(10)]; };
  const chep = (e, k, fn) => { if (e) { e.dataset.bcc = k; e.onclick = fn; } };
  const tongXx = d => d[0] + d[1] + d[2], boBa = d => d[0] === d[1] && d[1] === d[2];
  const chuXx = d => `${tongXx(d)} điểm, ${boBa(d) ? 'bộ ba' : tongXx(d) >= 11 ? 'Tài' : 'Xỉu'}`;
  window.bcTro = {
    taixiu: {
      them: true, // tro khong co san nut Xoa dat, Dat lai: hien o hang chip
      ten: k => ({ tai: 'Tài', xiu: 'Xỉu' })[k] ?? k, noi: chuXx,
      gan(cua, s) { w.live.taixiu = { done: true, ls: s.cau.slice(-17) }; },
      sau(s, h) {
        for (const [k, o] of [['tai', 'txt'], ['xiu', 'txx']]) {
          const e = $(o); chep(e, k, () => h.dat({ [k]: h.chip() })); if ($(k)) $(k).onclick = () => h.dat({ [k]: h.chip() });
          if (h.cua[k] && e && !e.querySelector('small')) { const n = document.createElement('small'); n.textContent = fmt(h.cua[k]); n.dataset.muc = [500, 100, 50].find(m => h.cua[k] >= m) || 10; e.append(n); }
        }
      },
      dien(d, cua, dat, tra) {
        PLAY.taixiu(d, `${chuXx(d)}. ${outcome(tra - dat)}`, { tai: cua.tai ? true : cua.xiu ? false : null, bet: dat, thang: tra > 0 });
        reveal(1650, 'roll', tra - dat, dat);
      },
      thang: d => k => !boBa(d) && (tongXx(d) >= 11) === (k === 'tai'),
      moi() { },
    },
    baucua: {
      ten: k => BC[k]?.[0] ?? k, noi: r => r.map(k => BC[k][0]).join(', '),
      gan(cua, s) { bets = s.mo ? {} : { ...cua }; w.live.baucua = { done: true, ls: s.cau.slice(-20) }; },
      sau(s, h) {
        // Dong ho "nha cai tu lac" cua tro choi mot minh (g/baucua.js) khong duoc chay o ban chung: may chu dem gio
        onLeave?.(); onLeave = null; $b('.bcdh')?.remove(); if ($('shake')) $('shake').hidden = false;
        $$b('[data-bc]').forEach(b => chep(b, b.dataset.bc, () => h.dat({ [b.dataset.bc]: h.chip() })));
      },
      dien: (r, cua, dat, tra) => bcDien(r, cua, dat, tra),
      thang: r => k => r.includes(k),
      moi() { bets = {}; },
    },
    duathu: {
      them: true,
      ten: dtTen, noi: q => `Về nhất: ${dtTen(q.thu[0])}`,
      gan(cua, s) { dtBets = s.mo ? {} : { ...cua }; },
      sau(s, h) {
        $$b('[data-dt]').forEach(b => chep(b, b.dataset.dt, () => h.dat({ [b.dataset.dt]: h.chip() })));
        for (const p of $$b('.rule')) if (p.textContent.includes('lúc bấm Đua')) p.textContent = 'Thứ hạng do máy chủ rút sau khi khóa cược, đường đua chỉ diễn lại.';
        if ($('dtXoa')) $('dtXoa').hidden = true; // da co Xoa dat o hang chip
      },
      dien: (q, cua, dat, tra) => dtDien(q.thu, cua, dat, tra, 0), // che 0: chip thang con o ban, chua vao vi nen khong phai giau
      thang: q => k => k === q.thu[0],
      moi() { dtStop(); dtBets = {}; dtVan = null; },
    },
    loto: {
      them: true, o: () => 'to',
      ten: () => 'Một tờ', noi: q => { const { k } = loXet(loTo, q.bi); return k ? `Tờ này kinh ở bi thứ ${k}` : 'Tờ này chưa kinh'; },
      gan(cua) { const k = Object.keys(cua)[0]; if (k) loTo = docTo(k); },
      sau(s, h) {
        const co = Object.keys(h.cua).length > 0, dat = () => h.dat({ [khoaTo(loTo)]: h.chip() });
        chep($('loTo'), 'to', dat);
        const n = $('loDo'); if (n) { n.textContent = co ? 'Đặt thêm tờ này' : 'Đặt tờ này'; n.onclick = dat; n.disabled = s.pha !== 'dat'; }
        if ($('loDoi')) $('loDoi').disabled = co || s.pha !== 'dat'; // da dat thi giu to do toi het van
      },
      dien: (q, cua, dat, tra) => loDien(q.bi, loTo, dat, tra, 0),
      thang: q => () => loXet(loTo, q.bi).k > 0,
      moi() { loStop(); loVan = null; },
    },
  };
  // Het gio dien ma bat con up (dang nan) thi mo giup. Goi o day vi dev/banchung.js co ham dien() cua no
  window.bcMoBat = () => dien.ket?.();
  // Man mung thang dem so chip tu (vi - tien nhan) len vi, vi choi mot minh thi vi da co tien nhan. O ban chung tien nhan ve vi sau do mot chut (bcTraCho):
  // cho man mung doc ban sao vi da cong san, khong dung toi vi that
  const mung = window.celebrate;
  window.celebrate = (net, bet) => {
    if (!window.bcTraCho) return mung(net, bet);
    const that = w, luu = save; w = { ...that, chip: that.chip + window.bcTraCho }; save = () => {};
    try { mung(net, bet); } finally { w = that; save = luu; }
  };
  // Ban chung mot muc tra cho moi nguoi: ap muc chung (dong tro thi g/tile.js ap lai muc rieng), va noi ro cho nguoi dang co muc rieng
  window.bcMucChung = id => TILE.ap(CFG.tile, id);
  window.bcGhiMuc = id => {
    if (CFG.kmTile?.tile?.[id] === undefined) return $b('.km-chu')?.remove();
    let p = $b('.km-chu'); if (!p) { p = document.createElement('p'); p.className = 'rule km-chu'; const r = $$b('.rule').at(-1); r ? r.after(p) : $('body').append(p); }
    p.textContent = 'Bàn chung trả theo tỉ lệ chung của trò cho mọi người, không áp tỉ lệ riêng hay mức đổi vì khuyến mãi của bạn.';
  };
})();
