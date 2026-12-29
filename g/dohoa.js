// Do hoa Cao / Vua / Nhe: mot vong ve chung cho cac canvas, gioi han fps va do net, tu ha muc khi khung hinh tut.
// dpr: do net tran cua canvas tro va o sanh; nen, song, tro: so lan ve moi giay cua nen troi, o sanh, san choi; hat: luong xu roi;
// tiet: bo bot lop ve trong san ban ca (0 du, 1 bo bong do va mot lop tia sang, 2 bo them quang, sao, than uon)
(() => {
  const MUC = {
    cao: { ten: 'Cao', dpr: 1.5, dprCa: 3, dprNen: 1, nen: 60, song: 60, tro: 60, hat: 1, tiet: 0 }, // Cao uu tien khung hinh muot: nen va song 60 khung/giay
    vua: { ten: 'Vừa', dpr: 1, dprNen: .75, nen: 15, song: 20, tro: 30, hat: .6, tiet: 1 },
    nhe: { ten: 'Nhẹ', dpr: .75, dprNen: .5, nen: 0, song: 10, tro: 30, hat: .35, tiet: 2 }, // nen 0: ve mot lan roi dung yen
  };
  const doc = (kho, k) => { try { return window[kho].getItem(k); } catch { return null; } };
  const ghi = (kho, k, v) => { try { window[kho].setItem(k, v); } catch {} };
  const KHOA = 'omegavi_dohoa', viec = new Map(), nghe = [], goc = document.documentElement || { dataset: {}, classList: { toggle() {} } };
  let chon = MUC[doc('localStorage', KHOA)] ? doc('localStorage', KHOA) : 'auto';
  let muc = chon !== 'auto' ? chon : MUC[doc('sessionStorage', KHOA)] ? doc('sessionStorage', KHOA) : 'cao';
  let trongTro = false; // nut Do hoa va muc giam trong tung tro: chi bat khi goi DH.batTrongTro() (hien chi ban DEV goi, o dev/sanh.js)
  const luc = {};
  let so = 0, raf = 0, truoc = 0, cho = 0, tong = 0, n = 0;
  const hoan = () => { cho = performance.now() + 2000; tong = n = 0; }; // vua mo trang, doi muc, mo tro: chua do
  const hen = () => { if (!raf && viec.size && !document.hidden) raf = requestAnimationFrame(chay); };
  function chay(t) {
    raf = 0;
    const dt = t - truoc; truoc = t;
    // Trung binh 2 giay duoi khoang 28 khung/giay thi ha mot muc, duoi 14 thi xuong thang Nhe (chi khi de Tu dong, khong tu nang lai)
    if (chon === 'auto' && muc !== 'nhe' && t > cho && dt < 1000) {
      tong += dt; n++;
      if (tong >= 2000) { if (tong / n > 36) { muc = muc === 'cao' && tong / n <= 70 ? 'vua' : 'nhe'; ghi('sessionStorage', KHOA, muc); ap(); } tong = n = 0; }
    }
    for (const [id, v] of viec) {
      if (t - v.luc < 1000 / v.hz() - 6) continue;
      v.luc = t;
      try { if (v.f(t) === false) viec.delete(id); } catch (e) { console.error(e); }
    }
    hen();
  }
  const o = (v, t) => `<option value="${v}" ${chon === v ? 'selected' : ''}>${t}</option>`;
  // Nut Do hoa trong tro: hinh va chu do trang tri, o <select> trong suot phu len ca nut nen cham dau cung mo
  const vietNut = nut => { const s = nut.querySelector('select'); if (!s) return; s.innerHTML = luaChon(true); nut.querySelector('.dh-muc').textContent = chon === 'auto' ? 'Tự động' : MUC[chon].ten; };
  const napNut = (nut, id) => {
    nut.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" d="M2 6h9M18 6h4M2 12h2M11 12h11M2 18h10M19 18h3"/><circle cx="14.5" cy="6" r="2.6"/><circle cx="7.5" cy="12" r="2.6"/><circle cx="15.5" cy="18" r="2.6"/></svg><small aria-hidden="true">Đồ hoạ</small><i class="dh-muc" aria-hidden="true"></i><select ${id ? `id="${id}" ` : ''}aria-label="Đồ hoạ"></select>`;
    nut.querySelector('select').onchange = e => window.DH.chon(e.target.value); vietNut(nut);
  };
  const luaChon = gon => o('auto', chon === 'auto' && !gon ? `Tự động (${MUC[muc].ten})` : 'Tự động') + Object.entries(MUC).map(([k, m]) => o(k, m.ten)).join('');
  // Muc dang ap cho hoat canh rieng cua tung tro; null: giu nguyen nhu truoc (muc Cao, hoac chua bat)
  const giam = () => trongTro && muc !== 'cao' ? MUC[muc] : null;
  function ap() { goc.dataset.dohoa = muc; hoan(); nghe.forEach(f => f()); document.querySelectorAll?.('.dh-nut').forEach(vietNut); }
  window.DH = {
    cfg: () => MUC[muc],
    chonHien: () => chon, // Tu dong hoac ten muc da chon tay
    ten: k => MUC[k]?.ten,
    dpr: () => Math.min(window.devicePixelRatio || 1, MUC[muc].dpr),
    // San ban ca: muc Cao ve toi dung mat do may (toi da 3) cho net, gioi han 3,2 trieu diem anh; muc khac nhu dpr
    dprCa(w, h) { const d = window.devicePixelRatio || 1, m = MUC[muc]; return Math.max(Math.min(d, m.dpr), Math.min(d, m.dprCa || m.dpr, Math.sqrt(3.2e6 / (w * h || 1)))); },
    // f(t) duoc goi toi da hz() lan moi giay; tra ve false thi thoi
    vong(f, hz) { viec.set(++so, { f, hz, luc: -1e9 }); hen(); return so; },
    thoi(id) { viec.delete(id); },
    khiDoi(f) { nghe.push(f); },
    giam, napNut,
    dprTro: k => Math.min(k, giam()?.dpr ?? k), // do net canvas cua tro tu ve bang requestAnimationFrame
    // Tro tu goi requestAnimationFrame: true thi bo qua khung nay cho dung so khung/giay cua muc dang chon
    nghiKhung(ten, t) { const m = giam(); if (!m) return false; if (t - (luc[ten] ?? -1e9) < 1000 / m.tro - 6) return true; luc[ten] = t; return false; },
    // Nut Do hoa trong thanh thong tin cua moi tro. Tro ve lai #body thi gan lai dung nut do. Bo tro ban ca (lu-tro) co nut rieng
    dangTrongTro: () => trongTro, // nut Do hoa chi hien o DEV (dev/sanh.js goi batTrongTro)
    batTrongTro() {
      const dlg = document.getElementById('dlg'), than = document.getElementById('body');
      if (trongTro || !window.MutationObserver || !dlg || !than) return;
      trongTro = true; goc.classList.add('dh-tro');
      const nut = document.createElement('label'); nut.className = 'dh-nut'; napNut(nut);
      const gan = () => {
        if (nut.isConnected || !/(^| )g-/.test(dlg.className) || dlg.classList.contains('lu-tro')) return;
        const cho = than.querySelector('.lv-tren,.bn-tren,h2+p'); if (cho) { vietNut(nut); cho.append(nut); }
      };
      gan();
      new MutationObserver(gan).observe(than, { childList: true, subtree: true });
    },
    chon(v) {
      chon = MUC[v] ? v : 'auto'; muc = MUC[chon] ? chon : 'cao';
      ghi('localStorage', KHOA, chon); ghi('sessionStorage', KHOA, muc); ap();
    },
  };
  ap();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { truoc = performance.now(); hoan(); hen(); } });
  // Hop thoai che sanh thi hoat canh phia sau dung lai (g/dohoa.css)
  const dlg = document.getElementById('dlg');
  if (window.MutationObserver) new MutationObserver(() => { goc.classList.toggle('che', dlg.open); hoan(); }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  const menu = views.menu;
  views.menu = () => {
    menu();
    document.getElementById('calm').closest('label').insertAdjacentHTML('beforebegin', `<label class="row">Đồ hoạ<select id="dohoa">${luaChon()}</select></label>`);
    document.getElementById('dohoa').onchange = e => window.DH.chon(e.target.value);
  };
})();
