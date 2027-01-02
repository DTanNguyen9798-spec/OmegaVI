// Tong cuoc va so nguoi tung cua: phu len o tro o sanh va trong ban Tai Xiu, Sicbo, Bau Cua, Xoc Dia.
// Tep nay chi VE. Khong tu bia so: chua ai goi cuaSo.nguon(f) thi khong ve gi (ban LIVE hien nay, vi cac tro nay chua co so that tu may chu).
// f(tro) tra null hoac { cua: { ma: [tongChip, soNguoi] }, con: giay con nhan cuoc | null }. Chi doc, khong dung toi ket qua, chip hay ti le.
(() => {
  const CUA = { taixiu: [['tai', 'Tài'], ['xiu', 'Xỉu']], sicbo: [['tai', 'Tài'], ['xiu', 'Xỉu']], xocdia: [['chan', 'Chẵn'], ['le', 'Lẻ']], longho: [['d', 'Rồng'], ['t', 'Hổ'], ['h', 'Hòa']],
    baucua: [['nai', 'Nai'], ['bau', 'Bầu'], ['ga', 'Gà'], ['ca', 'Cá'], ['cua', 'Cua'], ['tom', 'Tôm']] };
  // O trong ban nhan so: chon theo tro
  const O = { taixiu: k => `#body .txben.${k}`, baucua: k => `#body [data-bc="${k}"]`, xocdia: k => `#body [data-xd="${k}"]`, sicbo: k => `#body [data-sb="${k}"]` };
  let nguon = null;
  const tao = (cha, cls, html) => { let e = cha.querySelector(':scope>.' + cls); if (!e) { e = document.createElement('span'); e.className = cls; e.innerHTML = html; cha.append(e); } return e; };
  // Chi ghi khi doi (ghi lai y nguyen cung lam cac bo theo doi DOM chay); doi so thi nhay mot cai
  const ghi = (e, t) => { if (!e || e.textContent === t) return; const cu = e.textContent; e.textContent = t; if (cu/*{DEV*/ && !document.documentElement.classList.contains('sm')/*LIVE:}*/) e.animate?.([{ filter: 'brightness(2)', transform: 'translateY(2px)' }, { filter: 'none', transform: 'none' }], 260); };
  const so = (goc, d, cua) => {
    for (const [k] of cua) {
      const [tong, nguoi] = d.cua[k] ?? [];
      ghi(goc.querySelector(`[data-cst="${k}"]`), tong === undefined ? '' : fmt(tong));
      ghi(goc.querySelector(`[data-csn="${k}"]`), nguoi === undefined ? '' : fmt(nguoi));
    }
  };
  const o = ([k, ten]) => `<span class="cs-c">${ten}</span><i class="cs-t" data-cst="${k}"></i>`;
  const nguoi = k => `<i class="cs-n" data-csn="${k}"></i>`;

  function oSanh(tro, d) {
    const cua = CUA[tro];
    const giua = '<em class="cs-gio"></em>';
    const html = tro === 'baucua'
      ? `<span class="cs-dau">${giua}<i class="cs-n cs-ca"></i></span><span class="cs-luoi">${cua.map(([k, ten]) => `<span><img src="assets/generated/baucua/lop/con${k}.webp" alt="${ten}"><i class="cs-t" data-cst="${k}"></i></span>`).join('')}</span>`
      : `<span class="cs-dau">${nguoi(cua[0][0])}${giua}${nguoi(cua[1][0])}</span>${cua.map(c => `<span class="cs-h cs-k-${c[0]}">${o(c)}</span>`).join('')}`;
    for (const nut of document.querySelectorAll(`.tile>.play[data-game="${tro}"]`)) {
      const e = tao(nut, 'cs-o', html); nut.classList.add('co-cs'); nut.closest('.tile').classList.add('co-cs'); // lop thay cho :has(.cs-o): :has voi chu the b lam tinh lai kieu ca trang moi lan mot chu doi
      if (e.dataset.tro !== tro) e.dataset.tro = tro;
      so(e, d, cua);
      ghi(e.querySelector('.cs-gio'), d.con === null ? 'Đang mở' : d.con + 's');
      const ca = e.querySelector('.cs-ca');
      if (ca) ghi(ca, fmt(Object.values(d.cua).reduce((s, x) => s + x[1], 0)));
    }
  }
  function trongBan(tro, d) {
    const cua = CUA[tro], ban = document.querySelector('#body .table');
    if (ban) {
      // Tong dat ca cac cua cua nguon va giay con lai: chi la so cua nguon, khong co nguon thi ham nay khong chay
      ghi(tao(ban, 'cs-hu', ''), fmt(Object.values(d.cua).reduce((s, x) => s + x[0], 0)));
      ghi(tao(ban, 'cs-dem', ''), d.con === null ? '' : String(d.con));
    }
    for (const [k] of cua.concat(tro === 'xocdia' ? [['do3'], ['trang3'], ['do4'], ['trang4']] : [])) {
      const cha = document.querySelector(O[tro](k));
      if (cha) so(tao(cha, 'cs-d', `<i class="cs-t" data-cst="${k}"></i>${nguoi(k)}`), d, [[k]]);
    }
  }
  function ve() {
    if (!nguon) return;
    const mo = document.getElementById('dlg')?.open, tro = mo && /(?:^| )g-(\w+)/.exec($('dlg').className)?.[1];
    if (mo) { const d = O[tro] && nguon(tro); if (d) trongBan(tro, d); return; }
    for (const id in CUA) { const d = nguon(id); if (d) oSanh(id, d); }
  }
  window.cuaSo = { nguon(f) { nguon = f; ve(); }, ve };
  const goc = [document.getElementById('lobby'), document.getElementById('body')];
  if (window.MutationObserver && goc.every(e => e instanceof Node)) {
    const mo = new MutationObserver(ve);
    goc.forEach(e => mo.observe(e, { childList: true }));
    let lan = 0; // do hoa Nhe: ghi lai so 2,1 giay mot lan cho may yeu do phai tinh lai style
    setInterval(() => { if (nguon && !document.hidden && (document.documentElement.dataset.dohoa !== 'nhe' || ++lan % 3 === 0)) ve(); }, 700);
  }
})();
