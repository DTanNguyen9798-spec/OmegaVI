// Ban chung (chi DEV): Rong Ho, Baccarat, Sicbo, Xoc Dia, Banh Xe Vinh, va (dev/banchung-tro.js) Tai Xiu, Bau Cua, Dua Thu, Lo To cua sanh thanh ban nhieu nguoi cho nguoi da dang nhap.
// May chu (live.js) dem gio, giu chip, rut ket qua, tra chip; tep nay chi ve bang chinh man va hoat canh cua tung tro.
// Khach chua dang nhap van choi mot minh nhu cu. Muc Casino Live o sanh chi con cong noi nha cung cap ngoai (docs/cong-casino.md).
(() => {
  const THEM = window.bcTro ?? {}, TRO = ['longho', 'baccarat', 'roulette', 'sicbo', 'xocdia', ...Object.keys(THEM)];
  const COMAY = document.documentElement?.dataset?.api !== undefined;
  if (!COMAY || typeof PLAY !== 'object') return;
  const goc = {}, nguoi = () => window.taiKhoan?.nguoi?.();
  const tong = o => Object.values(o).reduce((a, b) => a + b, 0), cong = (...l) => { const r = {}; for (const o of l) for (const k in o) r[k] = (r[k] || 0) + o[k]; return r; };
  const gon = v => v < 1e3 ? fmt(v) : v < 1e6 ? `${fmt(Math.floor(v / 100) / 10)}k` : v < 1e9 ? `${fmt(Math.floor(v / 1e5) / 10)}tr` : `${fmt(Math.floor(v / 1e8) / 10)}tỷ`;
  const $b = s => document.querySelector('#body ' + s);
  const tenCua = (id, k) => THEM[id] ? THEM[id].ten(k) : id === 'longho' ? { d: 'Rồng', t: 'Hổ', h: 'Hòa' }[k] ?? window.rhPhu?.ten(k) : id === 'baccarat' ? { p: 'Con', b: 'Cái', t: 'Hòa', pp: 'Con đôi', bp: 'Cái đôi', ep: 'Một bên đôi', pf: 'Đôi hoàn hảo', tai: 'Tài', xiu: 'Xỉu' }[k] ?? k
    : id === 'roulette' ? (k[0] === 'n' ? `Số ${k.slice(1)}` : BN_OUT[k]?.[0] ?? k) : id === 'sicbo' ? SB[k]?.name ?? k : XD[k]?.[0] ?? k;
  const noiKq = (id, q) => THEM[id] ? THEM[id].noi(q) : id === 'longho' ? `Rồng ${face(q.d[0])}, Hổ ${face(q.t[0])}: ${{ d: 'Rồng thắng', t: 'Hổ thắng', h: 'Hòa' }[q.win]}`
    : id === 'baccarat' ? `Con ${q.ps}, Cái ${q.bs}: ${{ p: 'Con thắng', b: 'Cái thắng', t: 'Hòa' }[q.win]}`
    : id === 'roulette' ? `Ra ${q.n} ${bnColor(q.n)}`
    : id === 'sicbo' ? `${tong(q.d)} điểm` : `${tong(q.d)} đỏ ${4 - tong(q.d)} trắng`;
  const MAN0 = () => [];

  let S = null, chip = 0;
  // ----- Goi may chu -----
  async function goiLive(path, body) {
    const h = new AbortController(), t = setTimeout(() => h.abort(), 6000);
    try {
      const r = await fetch('/api/live' + path, { signal: h.signal, ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
      return { ...await r.json(), ok: r.ok, status: r.status };
    } catch { return { ok: false, status: 0, error: 'Không nối được máy chủ' }; } finally { clearTimeout(t); }
  }
  // Moi viec dung chip chay lan luot: mang chip vao, dat, xoa, mang ve
  let hang = Promise.resolve();
  const xep = f => (hang = hang.then(f, f).catch(e => console.error('Bàn chung', e)));
  const KHO = 'omegavi_banchung'; // tai khoan con chip o ban cho mang ve
  const nhoVe = v => { try { v ? localStorage.setItem(KHO, v) : localStorage.removeItem(KHO); } catch { } };
  const soChip = () => document.querySelectorAll('#body p').forEach(p => { const b = p.querySelector(':scope > b'); if (b && /^Chip/.test(p.textContent)) b.textContent = fmt(w.chip); });
  // Chip o ban khong nam trong cuoc nao thi ve vi ngay: ngoai luc dat, nguoi choi chi co mot so chip nhu choi mot minh
  async function ve() {
    if (!nguoi()) return;
    const r = await window.taiKhoan.chuyen('live/rut', {});
    if (r.ok) { if (S) { S.toi.chip = r.live; soChip(); } if (!r.treo) nhoVe(''); }
  }

  // Ve bang chinh man cua tro
  const veTro = () => PLAY[S.id](...S.man);
  // ----- Dat cuoc -----
  const dangDat = () => cong(S.toi.cua, S.cho);
  const nhan = () => S.pha === 'dat' && S.den - performance.now() > 400;
  // need (games.js) la cau co nut "Doi chip": hien thanh nut; moi cau khac (ke ca loi may chu) van la chu thuong
  const ghiTin = (e, t) => { if (t === need) e.innerHTML = t; else e.textContent = t; };
  const bao = t => { const e = $b('.msg'); if (e) ghiTin(e, t); if (S) S.tin = t; };
  function dat(them) { // them: { cua: so chip }
    const s = S;
    if (!nhan()) return bao(s.pha === 'noi' ? 'Đang nối lại…' : 'Đã khóa cược, đợi ván sau');
    const so = tong(them), [it, nhieu] = s.muc;
    if (!so) return;
    if (Object.values(them).some(v => v < it)) return bao(`Mỗi cửa đặt số nguyên từ ${fmt(it)} chip.`);
    if (tong(dangDat()) + so > nhieu) return bao(`Mỗi ván đặt tối đa ${fmt(nhieu)} chip.`);
    if (so + tong(s.cho) > w.chip + s.toi.chip) return bao(need);
    s.cho = cong(s.cho, them); s.cuoi = dangDat(); s.tin = 'Đang gửi cược…'; window.sfx?.('chip'); veTro();
    const van = s.van;
    xep(async () => {
      let r = { ok: true };
      if (s.toi.chip < so) { nhoVe(String(nguoi()?.id)); r = await window.taiKhoan.chuyen('live/nap', { so: so - s.toi.chip }); if (r.ok) s.toi.chip = r.live; }
      if (r.ok) {
        const l = { uid: nguoi()?.id, ban: s.id, tile: TILE.nay[s.id] ?? null, ma: crypto.getRandomValues(new Uint32Array(4)).join('-').slice(0, 40), van, cua: them };
        for (let i = 0; ; i++) { r = await goiLive('/dat', l); if (r.status || i >= 3) break; await new Promise(f => setTimeout(f, 500)); }
        if (r.doiMuc) { await window.taiKhoan.dongBo?.(); if (THEM[s.id] && S === s) window.bcMucChung(s.id); }
      }
      for (const k in them) if (s.cho[k]) { s.cho[k] -= them[k]; if (s.cho[k] <= 0) delete s.cho[k]; }
      if (r.ok) { if (r.van === s.van) { s.toi = { ...s.toi, chip: r.chip, cua: r.cua, dat: r.dat }; s.tin = `Đã đặt ${fmt(r.dat)} chip. Đợi mở.`; } }
      else { s.tin = r.error; nhanToi(s, s.sse, true); await ve(); } // mat tra loi: goi SSE da bo qua co the da co cuoc nay
      if (S === s && !s.dien) veTro();
    });
  }
  function xoa() {
    const s = S; if (!nhan()) return bao('Đã khóa cược, đợi ván sau');
    const van = s.van; s.cuoi = dangDat();
    xep(async () => { // khong xoa s.cho o day: cuoc gui truoc da tu tru het, phan con lai la cua lan bam sau nut Xoa
      const r = await goiLive('/xoa', { uid: nguoi()?.id, ban: s.id, van });
      if (r.ok) { s.toi = { ...s.toi, chip: r.chip, cua: r.cua, dat: r.dat }; s.tin = 'Đã xóa cược'; await ve(); } else s.tin = r.error;
      if (S === s && !s.dien) veTro();
    });
  }

  // Goi 'toi' cua SSE: khi lenh dat con dang gui (s.cho), goi do co the da gom lenh ay (cong hai lan) hoac la goi cu, nen khong lay cua/dat;
  // tra loi cua chinh lenh se cap nhat. Trong mot van cuoc chi tang (xoa thi ve 0), goi co tong nho hon la goi den cham: bo.
  // cu: xet lai goi da nhan truoc do (lenh bi tu choi): goi con dat 0 tu truoc khi dat khong duoc xoa so dang hien
  function nhanToi(s, t, cu) {
    if (!t || t.van !== s.van || tong(s.cho) || ((t.dat || cu) && t.dat < s.toi.dat)) return;
    s.toi = { ...s.toi, cua: t.cua, dat: t.dat };
  }

  // ----- Ve -----
  // Cua dat va lich su lay tu ban chung trong luc ve, xong tra lai vi cua nguoi choi
  function ganDuLieu(id, ve1) {
    const s = S, cua = s.mo ?? dangDat(), cu = w.live[id], sbCu = id === 'sicbo' && sbHist, luu = save;
    if (THEM[id]) { THEM[id].gan(cua, s); save = () => {}; } // man tu ghi lich su luc ve: lich su o day la cua ban, khong luu vao vi
    else if (id === 'sicbo') { sbBets = { ...cua }; sbLast = s.cuoi ?? {}; sbHist = s.cau.slice(-12); }
    else if (id === 'xocdia') { xdBets = { ...cua }; w.live[id] = { done: true, ls: s.cau.slice(-20) }; }
    else { bnBets[id] = { ...cua }; w.live[id] = { done: true, hist: s.cau.slice(-10), cau: s.cau.slice(-72), last: s.cuoi }; }
    try { ve1(); } finally {
      save = luu;
      if (id === 'sicbo') sbHist = sbCu;
      else if (cu === undefined) delete w.live[id]; else w.live[id] = cu;
    }
  }
  function trangTri() {
    const s = S, body = $('body'), T = THEM[s.id];
    $('dlg').classList.add('bc-chung'); $('dlg').classList.toggle('bc-vong', !!T);
    if (T) { T.sau(s, { dat, cua: s.mo ?? dangDat(), chip: () => chip }); window.bcGhiMuc(s.id); }
    for (const e of document.querySelectorAll('#body [data-bn], #body [data-sb], #body [data-xd]')) {
      const k = e.dataset.bn ?? e.dataset.sb ?? e.dataset.xd;
      e.onclick = () => dat({ [k]: chip });
    }
    const co = tong(dangDat()), mo = s.pha === 'dat';
    const nut = (sel, fn, tat) => document.querySelectorAll(sel).forEach(b => { b.onclick = fn; b.disabled = tat; });
    const nutDat = () => { nut('#bnClear, #sbclear, #clear, #bcXoa', xoa, !mo || !co); nut('#bnAgain, #sbagain, #xdlai, #bclai, #bcLai', () => dat(s.cuoi ?? {}), !mo || !!co || !s.cuoi || !tong(s.cuoi)); };
    nut('#bnDouble, #sbdoi, #xddoi, #bcdoi', () => dat(dangDat()), !mo || !co);
    nut('#bnGo, #sbshake, #shake, #dtGo', null, true);
    ($b('#bnGo') || $b('#sbshake') || $b('#shake') || $b('#dtGo'))?.classList.add('bc-go');
    // Hang chip theo muc cua ban
    const [it, nhieu] = window.phongCuoc?.muc(s.id) ?? s.muc, muc = [...new Set([1, 2, 5, 10, 50].map(x => Math.min(nhieu, it * x)))];
    if (!muc.includes(chip)) chip = muc[0];
    body.querySelector('.bc-ban')?.remove(); body.querySelector('.bc-chip')?.remove();
    const trong = body.querySelector('.bnc') ?? body;
    const hop = document.createElement('div'); hop.className = 'bc-ban';
    const hangChip = document.createElement('div'); hangChip.className = T ? 'bc-chip chips' : 'bc-chip'; // chips: bon tro moi giu dung cho cua hang chip cu tren moi co man
    hangChip.setAttribute('role', 'group'); hangChip.setAttribute('aria-label', 'Số chip mỗi lần chạm');
    hangChip.innerHTML = muc.map(v => `<button type="button" data-bcchip="${v}" aria-pressed="${v === chip}">${gon(v)}</button>`).join('') + (T?.them ? '<button type="button" id="bcLai" aria-label="Đặt lại như ván trước">Lại</button><button type="button" id="bcXoa" aria-label="Xóa đặt">Xóa</button>' : '');
    hangChip.querySelectorAll('[data-bcchip]').forEach(b => { b.onclick = () => { chip = +b.dataset.bcchip; hangChip.querySelectorAll('[data-bcchip]').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
    if (window.cuocAo) {
      const nutDoan = document.createElement('button'); nutDoan.type = 'button'; nutDoan.className = 'bc-doan'; nutDoan.textContent = '🔮 MÁY ĐOÁN';
      nutDoan.title = 'Máy chọn ngẫu nhiên, trúng hay trật là hên xui';
      nutDoan.onclick = () => window.bcHieuUng.doan(k => tenCua(s.id, k), s.van);
      hangChip.append(nutDoan);
    }
    const dockBai = trong.querySelector('.bn-dock'), dock = trong.querySelector('.sbfoot') ?? trong.querySelector('.acts, .dt-cua, .lo-nut');
    if (dockBai) dockBai.prepend(hangChip); else if (dock) dock.before(hangChip); else trong.append(hangChip);
    nutDat();
    window.rhBan?.(s); // Rong Ho (dev/rongho.js): so phien, no hu, tu cuoc
    const h2 = trong === body && body.querySelector('h2');
    if (h2) (T ? h2.nextElementSibling : h2).after(hop); // bon tro moi: giu dong Chip ngay sau ten tro, CSS cua tro can dung cho do
    else trong.prepend(hop);
    if (s.tin) { const e = $b('.msg'); if (e) ghiTin(e, s.tin); }
    else if (T && s.goi && s.mo && !tong(s.mo)) { const e = $b('.msg'); if (e?.textContent.includes(outcome(0))) e.textContent = T.noi(s.goi.kq); } // nguoi chi xem: khong ghi thang thua
    veBan();
  }
  // Tong tung cua cua ca ban (nguoi that va ghe may), chi de hien. Chip bay tu dong cua nguoi vua dat
  const oMan = c => { const o = THEM[S.id]?.o; if (!o || !c) return c ?? {}; const r = {}; for (const k in c) r[o(k)] = (r[o(k)] || 0) + c[k]; return r; }; // cua dat -> o tren man
  const tongCua = () => { const minh = nguoi()?.name, l = [...S.ds].filter(([t]) => t !== minh).map(x => x[1].cua); const that = oMan(cong(...l, ...S.may.map(x => x[2]), S.mo ?? dangDat())); return window.cuocAo?.cong(S.id, S.van, S.pha, that) ?? that; };
  // Cho dev/cuochay.js ve cuoc cua chinh minh (chi doc)
  window.bcBan = () => S && { id: S.id, pha: S.pha, con: Math.max(0, Math.ceil((S.den - performance.now()) / 1000)), cua: oMan(S.mo ?? dangDat()) };
  const diemCua = ten => { const li = [...document.querySelectorAll('#body .bc-ban li')].find(x => x.dataset.ten === ten) ?? $b('.bc-ban'), r = li?.getBoundingClientRect(), h = $b('.bc-ban ul')?.getBoundingClientRect(); return r?.width ? [r.left + 46, h ? Math.min(Math.max(r.top + r.height / 2, h.top), h.bottom) : r.top + r.height / 2] : [innerWidth / 2, 60]; };
  const aiDat = k => { const l = [...S.may.filter(x => oMan(x[2])[k]).map(x => x[0]), ...[...S.ds].filter(x => oMan(x[1].cua)[k]).map(x => x[0])]; return diemCua(l[Math.floor(Math.random() * l.length)] ?? nguoi()?.name); };
  function hieuUng() {
    if (!S) return;
    if (S.pha === 'nghi' || S.pha === 'noi') return window.bcHieuUng.don();
    if (S.kqXong) return;
    const t = tongCua(), ao = window.cuocAo;
    window.bcHieuUng.tong(t, aiDat, k => ao?.nguoiCua(S.id, S.van, k) ?? 0, ao && (k => ao.day(S.id, S.van, k)), S.pha === 'dat' ? ao?.tienDo() ?? 0 : 0);
  }
  const thang = (id, q) => THEM[id] ? THEM[id].thang(q) : k => id === 'longho' || id === 'baccarat' ? q.win === k || id === 'longho' && !!window.rhPhu?.trung(k, q) || id === 'baccarat' && typeof bnBacTrung === 'function' && typeof BN_PHU === 'object' && !!BN_PHU[k] && bnBacTrung(k, q) : id === 'roulette' ? bnRouMul(k, q.n) > 0 : id === 'sicbo' ? SB[k].mul(q.d) > 0 : XD[k][2](tong(q.d));
  // Danh sach nguoi o ban: ten, cua, so chip, lai lo sau khi mo. May co nhan. Ve rieng, khong ve lai man (hoat canh khong bi dung)
  function veBan() {
    const s = S, e = $b('.bc-ban'); if (!e) return;
    const minh = nguoi()?.name, xong = s.pha === 'mo' && !s.dien;
    const dong = (ten, dat, cua, tra, may) => `<li data-ten="${esc(ten)}" class="${!may && ten === minh ? 'minh' : ''}${may ? ' may' : ''}"><b data-goc>${esc(ten)}</b><span>${Object.entries(cua ?? {}).map(([k, v]) => `${esc(tenCua(s.id, k))} ${gon(v)}`).join(' · ') || (dat ? gon(dat) : 'đang xem')}</span>${xong && dat && tra !== undefined ? `<em class="${tra > dat ? 'an' : ''}">${tra > dat ? '+' : tra < dat ? '-' : ''}${gon(Math.abs(tra - dat))}</em>` : ''}</li>`;
    const nguoiThat = [...s.ds].sort((a, b) => (b[0] === minh) - (a[0] === minh) || b[1].dat - a[1].dat);
    e.innerHTML = `<div class="bc-dau"><b>Bàn chung</b><span>${s.n + s.may.length} người đang ngồi<span class="bc-them"></span></span><span class="bc-gio"></span><span class="bc-muc">${gon(s.muc[0])} - ${gon(s.muc[1])}</span></div>${s.hu ? `<p class="bc-hu">Nổ hũ 1/${fmt(s.hu.n)}: x${fmt(s.hu.x)}</p>` : ''}<ul>${nguoiThat.slice(0, 20).map(([t, v]) => dong(t, v.dat, v.cua, v.tra)).join('')}${s.may.map(([t, dat, cua, tra]) => dong(t, dat, cua, tra, true)).join('')}</ul>`;
    veGio(); hieuUng();
  }
  function veGio() {
    if (!S) return;
    const con = Math.max(0, Math.ceil((S.den - performance.now()) / 1000));
    const t = S.pha === 'dat' ? `Đặt cược ${con}s` : { khoa: 'Khóa cược', mo: 'Đang mở', nghi: S.tam ? 'Bàn tạm đóng' : 'Sắp mở ván', noi: 'Đang nối…' }[S.pha];
    const e = $b('.bc-gio'), chu = window.bcHieuUng.datChu; if (e) chu(e, t);
    // Dam dong mo phong tang dan khi con nhan cuoc; may yeu (do hoa thap) cap nhat moi giay de khoi giat
    const nayMs = performance.now(); if (S.pha === 'dat' && S.van && nayMs - (S.damLuc ?? 0) > (document.documentElement.dataset.dohoa === 'nhe' ? 600 : 240)) { S.damLuc = nayMs; hieuUng(); }
    const them = $b('.bc-them'), nKhach = window.cuocAo && S.van ? window.cuocAo.nguoi(S.id, S.van, window.cuocAo.nhip(S.id, S.van, S.pha)) : 0, khach = nKhach ? ` · +${fmt(nKhach)} khách` : '';
    if (them) chu(them, khach);
    window.bcHieuUng.dem(S.pha === 'dat' ? con : 0); window.bcHieuUng.datCho(); cheSanh();
    const go = $b('.bc-go'), gon1 = S.pha === 'dat' ? `${con}s` : '…'; if (go) chu(go, gon1);
    if (!S.ngu && performance.now() - S.song > 40000) noi();
  }

  // Sanh nam sau hop thoai phu kin man van bi trinh duyet tinh kieu, dan trang moi lan ban doi chu (hang nghin phan tu): tam bo qua noi dung cua no
  function cheSanh(bat = true) {
    const m = document.querySelector('main'); if (!m) return;
    const r = bat && $('dlg').open && $('dlg').getBoundingClientRect(), kin = !!r && r.width >= innerWidth - 2 && r.height >= innerHeight - 2;
    if (kin === !!m.dataset.bcChe) return;
    if (kin) { m.style.height = m.offsetHeight + 'px'; m.style.contentVisibility = 'hidden'; m.dataset.bcChe = '1'; }
    else { m.style.height = m.style.contentVisibility = ''; delete m.dataset.bcChe; }
  }

  // ----- Ket qua: dung dung ham dien cua tro -----
  function dien(g) {
    const s = S, id = s.id, T = THEM[id], minh = nguoi()?.name, r = g.ra.find(x => x[0] === minh);
    const cua = { ...s.toi.cua }, dat = r?.[1] ?? 0, tra = r?.[2] ?? 0, net = tra - dat, kq = g.kq;
    s.cho = {}; s.dien = true; s.mo = cua; s.tin = ''; s.goi = g;
    if (T) { window.bcTraCho = tra; T.dien(kq, cua, dat, tra); soChip(); }
    else if (id === 'sicbo') sbLast = cua, sbDien({ d: kq.d, bet: dat, back: tra });
    else if (id === 'xocdia') xdDien(kq.d, cua, dat, tra);
    else bnDien[id]({ res: id === 'roulette' ? kq.n : kq, bets: cua, bet: dat, back: tra, net });
    if (!dat && !T) bao(noiKq(id, kq));
    const xong = () => {
      if (S !== s || !s.dien || s.goi !== g) return;
      // Dang nan bat: cho nguoi choi keo toi gan het pha mo, roi mo giup
      if (T && $('body').classList.contains('nan')) { if (s.den - performance.now() > 900) { s.hen = setTimeout(xong, 200); return; } window.bcMoBat(); }
      window.bcTraCho = 0; s.dien = false; s.cau = g.cau; s.cuoi = dat ? cua : s.cuoi;
      for (const [t, d, tr] of g.ra) s.ds.set(t, { cua: {}, ...s.ds.get(t), dat: d, tra: tr });
      veBan(); if (r?.[3]) TILE.anHu(r[3], dat);
      // Chi sau khi hoat canh mo xong: o thang sang, chip thua bi vet, chip thang bay ve nguoi trung
      s.kqXong = true;
      window.bcHieuUng.ketQua(thang(id, kq), [...g.ra.map(x => [x[0], x[2] - x[1], s.ds.get(x[0])?.cua ?? {}]), ...s.may.map(x => [x[0], x[3] - x[1], x[2]])].map(x => [x[0], x[1], oMan(x[2])]).filter(x => x[1] > 0).slice(0, 7).map(([t, lai, c]) => ({ lai, cua: c, diem: diemCua(t) })));
      xep(ve);
    };
    s.hen = setTimeout(xong, g.dien + 100);
  }
  function vanMoi() {
    const s = S; clearTimeout(s.hen);
    if (s.dien) { window.stopReveal?.(); window.hdDon?.(); s.dien = false; }
    if (THEM[s.id]) { window.bcTraCho = 0; THEM[s.id].moi(); window.bcMucChung(s.id); }
    if (s.toi.dat) s.cuoi = { ...s.toi.cua };
    s.mo = null; s.man = MAN0(); s.toi = { ...s.toi, cua: {}, dat: 0 }; s.cho = {}; s.tin = 'Mời đặt cược'; s.may = [];
    for (const v of s.ds.values()) { v.dat = 0; v.cua = {}; v.tra = undefined; }
    s.kqXong = false; window.bcHieuUng.don(); xep(ve); veTro();
  }

  // ----- Noi (SSE) -----
  function noi() {
    const s = S; if (!s) return;
    s.es?.close(); clearTimeout(s.noiLai); s.song = performance.now();
    const es = s.es = new EventSource('/api/live/nghe?ban=' + s.id), nghe = (ten, fn) => es.addEventListener(ten, e => { if (S !== s || s.es !== es) return; s.song = performance.now(); s.lan = 0; fn(JSON.parse(e.data)); });
    es.onerror = () => {
      if (S !== s || s.es !== es) return;
      s.pha = 'noi'; veGio();
      if (es.readyState === 2) s.noiLai = setTimeout(noi, Math.min(15000, 1000 * 2 ** s.lan++));
    };
    const pha = g => {
      s.pha = g.pha; if (g.van !== undefined) s.van = g.van; s.den = performance.now() + g.con;
      if (g.pha === 'dat') window.cuocAo?.moc(s.id, s.van, g.con, g.lau);
    };
    // Noi lai (an tab lau, rot mang) ma ban da sang van khac: bo het chip, tong, cuoc cua van cu
    const quen = () => {
      clearTimeout(s.hen); if (s.dien) { window.stopReveal?.(); window.hdDon?.(); s.dien = false; window.bcTraCho = 0; }
      s.mo = null; s.may = []; s.cho = {}; s.goi = null; s.toi = { ...s.toi, cua: {}, dat: 0 }; s.kqXong = false; window.bcHieuUng.don(); THEM[s.id]?.moi();
    };
    nghe('nhip', () => {});
    nghe('quansat', g => window.hdQuanSat?.(g.n));
    nghe('chup', g => {
      if (s.van && g.van !== undefined && g.van !== s.van) quen();
      s.sse = null; s.toi = { ...s.toi, dat: 0 }; // anh chup moi (vua noi lai): goi 'toi' ke tiep la so dung cua may chu, du nho hon so dang hien
      s.tam = g.tam; s.n = g.n; s.cau = g.cau; s.muc = g.muc ?? [10, 1e9]; s.hu = g.hu; s.ds = new Map(g.ds.map(([t, d, c]) => [t, { dat: d, cua: c }])); pha(g);
      for (const [t, , tr] of g.ra ?? []) { const v = s.ds.get(t); if (v) v.tra = tr; }
      s.tin = g.pha === 'dat' ? 'Mời đặt cược' : g.pha === 'mo' ? noiKq(s.id, g.kq) : g.tam ? 'Bàn đang tạm đóng' : 'Đang mở ván mới';
      if (!s.dien) veTro();
    });
    nghe('toi', t => { s.sse = t; s.toi = { ...s.toi, chip: t.chip }; nhanToi(s, t); if (!s.dien && s.pha === 'dat') { if (t.chip && !tong(s.cho)) xep(ve); veTro(); } });
    nghe('doi', g => { s.n = g.n; for (const [t, d, c] of g.ds) s.ds.set(t, { ...s.ds.get(t), dat: d, cua: c }); g.roi.forEach(t => s.ds.delete(t)); veBan(); });
    nghe('may', g => { s.may = g.ds; veBan(); });
    nghe('van', g => { g.roi?.forEach(t => s.ds.delete(t)); s.n = g.n; s.muc = g.muc ?? [10, 1e9]; s.hu = g.hu; pha({ ...g, pha: 'dat' }); vanMoi(); });
    nghe('khoa', g => { pha({ ...g, pha: 'khoa' }); s.tin = 'Đã khóa cược, chờ mở'; if (!s.dien) veTro(); });
    nghe('mo', g => { pha({ ...g, pha: 'mo' }); xep(() => { if (S === s) dien(g); }); });
    nghe('nghi', g => { s.may = []; s.tam = g.tam; s.muc = g.muc ?? s.muc; pha({ pha: 'nghi', con: 0 }); s.tin = g.tam ? 'Bàn đang tạm đóng' : 'Đang mở ván mới'; if (!s.dien) veTro(); });
    nghe('ngat', () => { s.tin = 'Ván này bị ngắt, chip đặt đã được hoàn.'; xep(ve); veTro(); });
    nghe('het', () => { es.close(); $('dlg').close(); });
  }
  function roi() {
    const s = S; if (!s) return; S = null;
    s.es?.close(); clearInterval(s.dong); clearTimeout(s.hen); clearTimeout(s.noiLai); clearTimeout(s.an);
    window.bcTraCho = 0; $('dlg').classList.remove('bc-chung', 'bc-vong'); window.bcHieuUng.dong(); cheSanh(false);
    bnBets.longho = {}; bnBets.baccarat = {}; bnBets.roulette = {}; sbBets = {}; xdBets = {}; THEM[s.id]?.moi();
    xep(ve);
  }
  // Vai tro tu gan onLeave moi lan ve (Rong Ho: lhSan): boc lai de dong cua so van roi ban
  function giuRoi() {
    if (onLeave?.bc) return;
    const f = onLeave; onLeave = () => { f?.(); roi(); }; onLeave.bc = true;
  }
  function vao(id) {
    roi();
    S = { id, pha: 'noi', van: 0, den: 0, n: 1, ds: new Map(), may: [], cau: [], toi: { chip: 0, cua: {}, dat: 0 }, cho: {}, muc: [10, 1e9], man: MAN0(), cuoi: null, mo: null, dien: false, lan: 0, tin: 'Đang nối bàn…' };
    if (THEM[id]) { THEM[id].moi(); window.bcMucChung(id); }
    window.bcHieuUng.mo(id); veTro(); giuRoi(); noi(); S.dong = setInterval(veGio, 250);
  }

  for (const id of TRO) {
    goc[id] = PLAY[id];
    PLAY[id] = (...a) => {
      if (!nguoi()) { // khach: choi mot minh nhu cu
        goc[id](...a);
        if (!$b('.bc-khach')) $b('h2')?.insertAdjacentHTML('afterend', '<p class="bc-khach">Đang chơi một mình. Đăng nhập để vào bàn chung.</p>');
        return;
      }
      if (!S || S.id !== id) return vao(id);
      if (a.length) S.man = a;
      ganDuLieu(id, () => goc[id](...S.man));
      trangTri(); giuRoi();
    };
  }

  // So mo phong cua sanh DEV (dev/cuaso-gialap.js) khong ve trong ban chung: o day chi hien so cua chinh ban
  if (window.soGiaLap) window.cuaSo?.nguon(tro => S?.id === tro ? null : window.soGiaLap(tro));

  // ----- Sanh: muc Casino Live chi con cong ngoai; chip con sot o ban thi mang ve -----
  let ngoai = null, hoi = false, veLuc = -1e9;
  const veNgoai = () => {
    const e = document.querySelector('.lvs'); if (!e) return;
    const giu = e.querySelector('#lvGiu');
    e.innerHTML = `<h2 class="sec"><span>Casino Live</span></h2><div class="bc-ngoai">${ngoai?.ban?.length ? `<p>Bàn của ${esc(ngoai.ten)}: ${ngoai.ban.map(b => esc(b.ten ?? b.ma ?? '')).join(', ')}</p>` : '<p><b>Chưa nối nhà cung cấp nào.</b></p><p>Mục này dành cho bàn trực tiếp của nhà cung cấp bên ngoài. Rồng Hổ, Baccarat, Sicbo, Xóc Đĩa, Bánh Xe Vịnh, Tài Xỉu, Bầu Cua, Đua Thú và Lô Tô của sảnh đã là bàn chung.</p>'}</div>`;
    if (giu) e.append(giu);
  };
  const sanh0 = lobby;
  lobby = () => {
    sanh0(); veNgoai();
    if (!ngoai && !hoi) { hoi = true; goiLive('/ngoai').then(r => { hoi = false; if (r.ok) { ngoai = r; veNgoai(); } }); }
    let cho; try { cho = localStorage.getItem(KHO); } catch { }
    if (cho && cho === String(nguoi()?.id) && !S && performance.now() - veLuc > 8000) { veLuc = performance.now(); xep(ve); }
  };
  addEventListener('visibilitychange', () => { if (!S) return; clearTimeout(S.an); if (document.hidden) { const s = S; s.an = setTimeout(() => { if (S === s) { s.es?.close(); s.ngu = true; } }, 60000); } else if (S.ngu) { S.ngu = false; noi(); } });
  if (document.querySelector('.lvs')) veNgoai();
})();
