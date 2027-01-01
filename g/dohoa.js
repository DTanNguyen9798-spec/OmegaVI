// Do hoa Cao / Vua / Nhe / Rat nhe: mot vong ve chung cho cac canvas, gioi han fps va do net.
// Tu dong: doan muc dau theo card do hoa va cau hinh may, do khung hinh lien tuc, giat thi ha trong chua toi 1 giay, muot lau thi nang lai.
// dpr: do net tran cua canvas tro va o sanh; nen, song, tro: so lan ve moi giay cua nen troi, o sanh, san choi; hat: luong xu roi;
// tiet: bo bot lop ve trong san ban ca (0 du, 1 bo bong do va mot lop tia sang, 2 bo them quang, sao, than uon, 3 it nhat)
// nen 0: nen troi ve mot lan roi dung yen; song 0: o sanh chi hien hinh tinh
(() => {
  const MUC = {
    cao: { ten: 'Cao', dpr: 1.5, dprCa: 3, dprNen: 1, nen: 60, song: 60, tro: 60, hat: 1, tiet: 0 }, // Cao uu tien khung hinh muot: nen va song 60 khung/giay
    vua: { ten: 'Vừa', dpr: 1, dprNen: .75, nen: 15, song: 20, tro: 30, hat: .6, tiet: 1 },
    nhe: { ten: 'Nhẹ', dpr: .75, dprNen: .5, nen: 0, song: 0, tro: 30, hat: .35, tiet: 2 },
    ratnhe: { ten: 'Rất nhẹ', dpr: .6, dprNen: .4, nen: 0, song: 0, tro: 30, hat: .15, tiet: 3 },
  };
  const BAC = Object.keys(MUC), bac = k => BAC.indexOf(k); // so cang lon cang nhe
  const CHO_MO = 1000, CHO_DOI = 500, CHO_HOP = 700; // ms bo qua khong do: vua mo trang, vua doi muc, vua mo hay dong hop thoai
  const XAU = 36, RAT_XAU = 50, QUA_XAU = 80; // ms moi khung: duoi ~28, duoi 20, duoi ~12 khung/giay
  const NANG_SAU = 20000, THU_NANG = 30000, NHO = 7 * 864e5; // muot 20s moi nang; nang xong giat lai trong 30s thi thoi; nho muc do 7 ngay
  const doc = (kho, k) => { try { return window[kho].getItem(k); } catch { return null; } };
  const ghi = (kho, k, v) => { try { window[kho].setItem(k, v); } catch {} };
  const KHOA = 'omegavi_dohoa', KHOA_DO = 'omegavi_dohoa_do', viec = new Map(), nghe = [], goc = document.documentElement || { dataset: {}, classList: { toggle() {} } };
  // Ten card do hoa (rong neu trinh duyet khong cho biet). Hoi mot lan moi phien
  function docGpu() {
    let g = doc('sessionStorage', 'omegavi_gpu'); if (g !== null) return g;
    g = '';
    try {
      const gl = document.createElement('canvas').getContext('webgl'), x = gl.getExtension('WEBGL_debug_renderer_info');
      g = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {}
    ghi('sessionStorage', 'omegavi_gpu', g); return g;
  }
  const gpu = docGpu(), phanMem = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu);
  // Muc dau theo phan cung, cung la tran khi tu nang lai. Chip onboard khong bat dau o Cao: tai GPU cao ma van du khung hinh thi do khong thay
  function doan() {
    const may = window.navigator || {}, loi = may.hardwareConcurrency || 8, ram = may.deviceMemory || 8;
    if (phanMem) return 'ratnhe';
    if (may.connection?.saveData || loi <= 2 || ram <= 2) return 'nhe';
    const yeu = /intel(?!.*\barc\b)|radeon(\(tm\))? (r\d )?(vega \d+ )?graphics|mali-(4|t)|adreno \(tm\) [2-5]\d\d|powervr sgx/i.test(gpu);
    if (yeu) return loi <= 4 && ram <= 4 ? 'nhe' : 'vua';
    return !/apple/i.test(gpu) && (loi <= 4 || ram <= 4) ? 'vua' : 'cao';
  }
  // Muc da do o lan truoc (cung card, chua qua han)
  function nho() { try { const d = JSON.parse(doc('localStorage', KHOA_DO)); return MUC[d.m] && d.gpu === gpu && Date.now() - d.t < NHO ? d.m : null; } catch { return null; } }
  const luuDo = () => ghi('localStorage', KHOA_DO, JSON.stringify({ m: muc, gpu, t: Date.now() }));
  let chon = MUC[doc('localStorage', KHOA)] ? doc('localStorage', KHOA) : 'auto';
  let tran = doan();
  let muc = chon !== 'auto' ? chon : nho() || tran;
  let trongTro = false; // nut Do hoa va muc giam trong tung tro: chi bat khi goi DH.batTrongTro() (hien chi ban DEV goi, o dev/sanh.js)
  const luc = {};
  let so = 0, raf = 0, truoc = 0, cho = 0, cua = [], tong = 0, tot = 0, nangLuc = -1e9;
  const hoan = ms => { cho = Math.max(cho, performance.now() + ms); cua = []; tong = tot = 0; };
  const hen = () => { if (!raf && (viec.size || chon === 'auto') && !document.hidden) raf = requestAnimationFrame(chay); };
  // Do theo nhip man hinh nen tinh ca tro tu goi requestAnimationFrame. Cua so ~0,7 giay, bo khung te nhat (mot lan khung dung vi tai hinh khong tinh)
  function doKhung(t, dt) {
    cua.push(dt); tong += dt;
    while (cua.length > 5 && tong - cua[0] >= 700) tong -= cua.shift();
    tot = dt > RAT_XAU ? 0 : tot + dt;
    if (tong < 450 || cua.length < 4) return;
    const tb = (tong - Math.max(...cua)) / (cua.length - 1);
    const xau = cua.filter(d => d > XAU).sort((a, b) => a - b);
    if (tb > XAU && xau.length >= Math.min(4, cua.length - 1)) {
      if (muc === 'ratnhe') return;
      const nang = xau[xau.length >> 1]; // do nang theo cac khung xau, khong bi cac khung muot truoc do keo nhe di
      const dich = BAC[Math.min(BAC.length - 1, Math.max(bac(muc) + 1, nang > QUA_XAU ? bac('ratnhe') : nang > RAT_XAU ? bac('nhe') : 0))];
      if (t - nangLuc < THU_NANG) tran = dich; // vua nang ma giat lai: khong thu nua
      muc = dich; luuDo(); ap(); baoHa();
    } else if (tot >= NANG_SAU && tb <= 20 && bac(muc) > bac(tran)) {
      muc = BAC[bac(muc) - 1]; nangLuc = t; luuDo(); ap();
    }
  }
  function chay(t) {
    raf = 0;
    const dt = truoc ? t - truoc : 0; truoc = t;
    if (chon === 'auto' && t > cho && dt > 0 && dt < 3000) doKhung(t, dt);
    for (const [id, v] of viec) {
      if (t - v.luc < 1000 / v.hz() - 6) continue; // hz 0: khong ve
      v.luc = t;
      try { if (v.f(t) === false) viec.delete(id); } catch (e) { console.error(e); }
    }
    hen();
  }
  // Loi nhan nho, tu tat, khong chan bam; moi loai mot lan moi phien
  function bao(khoa, chu, ms) {
    if (doc('sessionStorage', khoa)) return;
    const noi = document.getElementById('dlg')?.open ? document.getElementById('dlg') : document.body;
    if (!noi?.append) return;
    ghi('sessionStorage', khoa, '1');
    const e = document.createElement('div'); e.className = 'dh-bao'; e.textContent = chu;
    e.setAttribute?.('role', 'status'); noi.append(e); setTimeout(() => e.remove(), ms);
  }
  const baoHa = () => bao('omegavi_dohoa_bao', `Máy đang giật nên đã giảm đồ hoạ xuống ${MUC[muc].ten}. Có thể chỉnh ở mục Đồ hoạ.`, 5000);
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
  // Rat nhe mang data-dohoa="nhe" kem data-dohoa-rat: moi luat, moi tro dang xet "nhe" ap dung luon
  function ap() {
    goc.dataset.dohoa = muc === 'ratnhe' ? 'nhe' : muc;
    if (muc === 'ratnhe') goc.dataset.dohoaRat = ''; else delete goc.dataset.dohoaRat;
    hoan(CHO_DOI); nghe.forEach(f => f()); document.querySelectorAll?.('.dh-nut').forEach(vietNut); hen();
  }
  window.DH = {
    cfg: () => MUC[muc],
    gpu: () => gpu, // ten card do hoa, cho viec soi may cham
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
      chon = MUC[v] ? v : 'auto'; tran = doan(); muc = MUC[chon] ? chon : tran; nangLuc = -1e9;
      if (chon === 'auto') ghi('localStorage', KHOA_DO, '');
      ghi('localStorage', KHOA, chon); ap();
    },
  };
  ap(); hoan(CHO_MO);
  if (phanMem) bao('omegavi_dohoa_phanmem', 'Trình duyệt đang vẽ bằng phần mềm nên game dễ giật. Hãy bật "tăng tốc phần cứng" trong cài đặt trình duyệt (Chrome: Cài đặt, Hệ thống) rồi mở lại.', 12000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { truoc = 0; hoan(CHO_HOP); hen(); } });
  // Hop thoai che sanh thi hoat canh phia sau dung lai (g/dohoa.css)
  const dlg = document.getElementById('dlg');
  if (window.MutationObserver) new MutationObserver(() => { goc.classList.toggle('che', dlg.open); hoan(CHO_HOP); }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  const menu = views.menu;
  views.menu = () => {
    menu();
    document.getElementById('calm').closest('label').insertAdjacentHTML('beforebegin', `<label class="row">Đồ hoạ<select id="dohoa">${luaChon()}</select></label>`);
    document.getElementById('dohoa').onchange = e => window.DH.chon(e.target.value);
  };
})();
