// Do hoa Cao / Vua / Nhe: mot vong ve chung cho cac canvas, gioi han fps va do net, tu ha muc khi khung hinh tut.
// dpr: do net tran cua canvas tro va o sanh; nen, song, tro: so lan ve moi giay cua nen troi, o sanh, san choi; hat: luong xu roi;
// tiet: bo bot lop ve trong san ban ca (0 du, 1 bo bong do va mot lop tia sang, 2 bo them quang, sao, than uon)
(() => {
  const MUC = {
    cao: { ten: 'Cao', dpr: 1.5, dprNen: 1, nen: 60, song: 60, tro: 60, hat: 1, tiet: 0 }, // Cao uu tien khung hinh muot: nen va song 60 khung/giay
    vua: { ten: 'Vừa', dpr: 1, dprNen: .75, nen: 15, song: 20, tro: 30, hat: .6, tiet: 1 },
    nhe: { ten: 'Nhẹ', dpr: .75, dprNen: .5, nen: 0, song: 10, tro: 30, hat: .35, tiet: 2 }, // nen 0: ve mot lan roi dung yen
  };
  const doc = (kho, k) => { try { return window[kho].getItem(k); } catch { return null; } };
  const ghi = (kho, k, v) => { try { window[kho].setItem(k, v); } catch {} };
  const KHOA = 'omegavi_dohoa', viec = new Map(), nghe = [], goc = document.documentElement || { dataset: {}, classList: { toggle() {} } };
  let chon = MUC[doc('localStorage', KHOA)] ? doc('localStorage', KHOA) : 'auto';
  let muc = chon !== 'auto' ? chon : MUC[doc('sessionStorage', KHOA)] ? doc('sessionStorage', KHOA) : 'cao';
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
  function ap() { goc.dataset.dohoa = muc; hoan(); nghe.forEach(f => f()); }
  window.DH = {
    cfg: () => MUC[muc],
    chonHien: () => chon, // Tu dong hoac ten muc da chon tay
    ten: k => MUC[k]?.ten,
    dpr: () => Math.min(window.devicePixelRatio || 1, MUC[muc].dpr),
    // f(t) duoc goi toi da hz() lan moi giay; tra ve false thi thoi
    vong(f, hz) { viec.set(++so, { f, hz, luc: -1e9 }); hen(); return so; },
    thoi(id) { viec.delete(id); },
    khiDoi(f) { nghe.push(f); },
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
    const o = (v, t) => `<option value="${v}" ${chon === v ? 'selected' : ''}>${t}</option>`;
    document.getElementById('calm').closest('label').insertAdjacentHTML('beforebegin', `<label class="row">Đồ hoạ<select id="dohoa">${o('auto', chon === 'auto' ? `Tự động (${MUC[muc].ten})` : 'Tự động')}${Object.entries(MUC).map(([k, m]) => o(k, m.ten)).join('')}</select></label>`);
    document.getElementById('dohoa').onchange = e => window.DH.chon(e.target.value);
  };
})();
