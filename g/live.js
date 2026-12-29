// Khu Casino Live o sanh va man hinh ban chung. May chu (live.js) dem gio, giu chip, rut ket qua va tra chip;
// tep nay chi gui lenh dat va dien lai ket qua da co. Luat, ti le dung lai tu g/ban.js, g/so.js, mini.js.
(() => {
  const COMAY = document.documentElement?.dataset?.api !== undefined;
  const ANHL = 'assets/generated/', hinhL = (id, lop) => `${ANHL}live/lop/${id}_${lop}.webp`; // moi ban: nen, vat chu de, nguoi chia (hinh minh hoa) mac ao mau ban
  const BANL = {
    longho: { ten: 'Rồng Hổ', mau: 'xanh', luat: 'Mỗi bên một lá từ giày 8 bộ, trộn lại mỗi ván. A nhỏ nhất, K lớn nhất. Hòa thì cửa Rồng, Hổ được hoàn một nửa. Rồng, Hổ ăn 1:1, Hòa ăn 12:1.' },
    baccarat: { ten: 'Baccarat', mau: 'tim', luat: 'Giày 8 bộ, trộn lại mỗi ván. Rút lá thứ ba theo luật chuẩn. Con ăn 1:1, Cái ăn 0,95:1 làm tròn xuống, Hòa ăn 8:1. Hòa thì cửa Con, Cái được hoàn chip.' },
    roulette: { ten: 'Roulette', mau: 'xanh', luat: 'Bánh xe một số 0, 37 ô. Số đơn ăn 35:1. Đỏ/Đen, Chẵn/Lẻ, 1-18/19-36 ăn 1:1. Tá và Cột ăn 2:1. Ra số 0 thì mọi cửa ngoài đều thua.' },
    sicbo: { ten: 'Sicbo', mau: 'tim', luat: 'Số x là tổng chip nhận lại cho mỗi chip đặt ở cửa đó, đã gồm chip đặt. Ra bộ ba thì Tài, Xỉu, Chẵn, Lẻ đều thua.' },
    xocdia: { ten: 'Xóc Đĩa', mau: 'xanh', luat: 'Bốn đồng, mỗi đồng ra đỏ hoặc trắng. Chẵn hay Lẻ tính theo số mặt đỏ, 0 đỏ là Chẵn. Số x là tổng chip nhận lại, đã gồm chip đặt.' },
  };
  const CHIPL = [10, 50, 100, 500, 1000, 5000];
  const tongO = o => Object.values(o).reduce((a, b) => a + b, 0), cong = (...l) => { const r = {}; for (const o of l) for (const k in o) r[k] = (r[k] || 0) + o[k]; return r; };
  const gon = v => v < 1e4 ? fmt(v) : v < 1e6 ? `${fmt(Math.floor(v / 100) / 10)}k` : v < 1e9 ? `${fmt(Math.floor(v / 1e5) / 10)}tr` : `${fmt(Math.floor(v / 1e8) / 10)}tỷ`;
  const nguoi = () => window.taiKhoan?.nguoi();
/*{DEV*/  // Muc tra cua nguoi nay vua doi (khuyen mai bat dau, het) luc ban dang mo: lay cau hinh moi ngay nhu g/net.js, mo lai ban la dung muc
  const dongBoMuc = async r => { if (r.doiMuc) await window.taiKhoan?.dongBo?.(); return r; };
/*LIVE:}*/  async function goi(path, body) {
    const h = new AbortController(), t = setTimeout(() => h.abort(), 6000);
    try {
      const r = await fetch('/api/live' + path, { signal: h.signal, ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
      return /*{DEV*/await dongBoMuc(/*LIVE:}*/{ ...await r.json(), ok: r.ok, status: r.status }/*{DEV*/)/*LIVE:}*/;
    } catch { return { ok: false, status: 0, error: 'Không nối được máy chủ' }; } finally { clearTimeout(t); }
  }

  // ===== Khu Casino Live o sanh =====
  // loi: cau bao khi lan hoi gan nhat khong duoc; loc: vien loc dang chon, giu khi vao ban roi quay lai
  let tin = null, hoiLuc = 0, lanHoi = 0, loi = '', loc = 'all', tim = '', muc = 0; // tim: chu dang go o o tim ban; muc: muc cuoc dang loc, 0 la moi muc
  const DATL = [10, 1e9]; // IT_NHAT moi cua va TOI_DA moi van trong live.js; test/live-sanh.test.js canh hai so nay. Muc rieng tung ban chi lay tu may chu (muc trong GET /api/live va goi ban), khong khai san o day
  const LOCL = { all: 'Tất cả', bai: 'Bài lá', xuc: 'Xúc xắc, xóc đĩa', banh: 'Bánh xe', yeu: '★ Yêu thích', gan: 'Chơi gần đây' };
  const LOAIL = { longho: 'bai', baccarat: 'bai', roulette: 'banh', sicbo: 'xuc', xocdia: 'xuc' };
  const MUCL = [10, 100, 1000, 10000, 100000]; // cac muc de chon; ban hien khi muc nam trong khoang no nhan (mucCua)
  const khongDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
  // Tim theo ten ban va ten dang hien (da dich), khong can dau, khong can khoang trang
  const hopTim = id => { const q = khongDau(tim).replaceAll(' ', ''), t = BANL[id].ten; return !q || [t, typeof enDich === 'function' && NGU !== 'vi' ? enDich(t) : ''].some(x => khongDau(x).replaceAll(' ', '').includes(q)); };
  // Muc cuoc may chu gui (ban DEV co muc rieng), khong gui thi khoang chung DATL
  const mucCua = id => tinBan(id)?.muc ?? DATL;
  let mucVe = ''; // muc cua cac ban luc ve o ban gan nhat
  const dauMuc = () => String(Object.keys(BANL).map(mucCua));
  const hopMuc = id => { const [a, b] = mucCua(id); return !muc || (muc >= a && muc <= b); };
  const coMuc = () => new Set(Object.keys(BANL).map(id => String(mucCua(id)))).size > 1; // moi ban cung mot khoang thi loc muc vo nghia, an o chon
  const RONGL = { yeu: 'Chưa có bàn nào. Bấm ★ trên ô bàn để thêm vào yêu thích.', gan: 'Bạn chưa vào bàn nào trên máy này.' };
  // Ban yeu thich, ban vua vao: chi nho o may nay, rieng tung tai khoan. Kho bi chan hay day thi nho tam trong trang
  const KHOL = 'omegavi_live'; let khoTam = null;
  const docKho = () => { if (khoTam) return khoTam; try { const o = JSON.parse(localStorage.getItem(KHOL)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } };
  const nho = k => { const l = docKho()[nguoi()?.id ?? 0]?.[k]; return Array.isArray(l) ? [...new Set(l)].filter(id => Object.hasOwn(BANL, id)) : []; };
  const ghiNho = (k, l) => { const o = docKho(), i = nguoi()?.id ?? 0; o[i] = { yeu: nho('yeu'), gan: nho('gan'), [k]: l }; try { localStorage.setItem(KHOL, JSON.stringify(o)); khoTam = null; } catch { khoTam = o; } };

  const tinBan = id => tin?.ban.find(x => x.id === id), dongCua = id => !!tin && (tinBan(id)?.pha ?? 'dong') === 'dong';
  const trangThai = id => {
    if (!COMAY) return 'Cần máy chủ';
    const b = tinBan(id);
    return loi ? 'Mất kết nối' : !tin ? 'Đang nối…' : dongCua(id) ? 'Tạm đóng' : b.n ? `${b.n} người đang ngồi` : 'Bàn trống, mời vào';
  };
  // Giay con nhan cuoc: can may chu gui con (mili giay con lai cua pha) trong GET /api/live. Khong co thi de trong, khong doan
  const gioSanh = id => {
    const b = tinBan(id), con = loi || !b || dongCua(id) || !b.n ? NaN : b.den - performance.now();
    return Number.isNaN(con) ? '' : b.pha === 'dat' && con > 0 ? Math.ceil(con / 1000) + 's' : b.pha === 'mo' && con <= 0 ? '' : 'Đang mở';
  };
  const lopO = id => loi || !COMAY ? 'xam' : dongCua(id) ? 'xam khoa' : '';
  // May chu gui toi da 8 van, da bo van dang dien. Xep nguoc de van moi nhat nam ben phai, o hep thi van cu bi che
  const cauSanh = id => veCau(id, tinBan(id)?.cau ?? [], true);
  const cong1 = id => { const b = BANL[id]; return `<div class="lvc-o ${lopO(id)}" data-lvo="${id}"><button class="lvc" data-live="${id}"><img class="lvc-nen" src="${hinhL(id, 'nen')}" alt="" loading="lazy"><img class="lvc-ng" src="${hinhL(id, 'nguoi')}" alt="" loading="lazy"><img class="lvc-vat" src="${hinhL(id, 'vat')}" alt="" loading="lazy"><span class="lvc-cau" data-lvk="${id}" aria-hidden="true">${cauSanh(id)}</span><span class="lvc-gio" data-lvg="${id}" aria-hidden="true">${gioSanh(id)}</span><b>${b.ten}</b><span class="lvc-muc">${gon(mucCua(id)[0])} - ${gon(mucCua(id)[1])} chip</span><small data-lvt="${id}">${trangThai(id)}</small></button><button class="lvc-sao" data-lvsao="${id}" aria-label="Yêu thích ${b.ten}" aria-pressed="${nho('yeu').includes(id)}">★</button></div>`; };
  const dsBan = () => loc === 'yeu' || loc === 'gan' ? nho(loc) : Object.keys(BANL).filter(id => loc === 'all' || LOAIL[id] === loc);
  const dayBan = () => { mucVe = dauMuc(); const l = dsBan(), k = l.filter(id => hopTim(id) && hopMuc(id)); return k.map(cong1).join('') || (l.length || !RONGL[loc] ? '<div class="lvc-rong"><p>Không có bàn nào khớp.</p><button type="button" data-lvbo>Bỏ tìm và lọc</button></div>' : `<p class="lvc-rong">${RONGL[loc]}</p>`); };
  const oTim = () => `<div class="lvc-tim"><input type="search" id="lvTim" value="${esc(tim)}" placeholder="Tìm bàn…" aria-label="Tìm bàn theo tên" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="30"><select id="lvMuc" aria-label="Lọc theo mức cược"${coMuc() ? '' : ' hidden'}><option value="0">Mọi mức cược</option>${MUCL.map(v => `<option value="${v}" ${v === muc ? 'selected' : ''}>Mức ${fmt(v)} chip</option>`).join('')}</select></div>`;
  const vienLoc = () => Object.entries(LOCL).map(([k, t]) => `<button data-lvloc="${k}" aria-pressed="${k === loc}">${t}</button>`).join('');
  const baoLoi = () => loi ? `<span>${loi}</span><button class="go" data-lvthu>Thử lại</button>` : '';
  const giu = () => tin?.toi?.chip && nguoi() ? `<div class="lv-giu"><span>Bạn còn <b>${fmt(tin.toi.chip)}</b> chip ở bàn Live</span><button class="go" id="lvVe">Mang về ví</button></div>` : '';
  const sanh0 = lobby;
  lobby = () => {
    const cuon = ['.lvc-loc', '.lvc-day'].map(x => [x, document.querySelector(x)?.scrollLeft]);
    const go = document.activeElement?.id === 'lvTim' && [document.activeElement.selectionStart, document.activeElement.selectionEnd]; // ve lai sanh giua chung thi giu cho dang go
    sanh0();
    if (tab !== 'game' || cat !== 'all' || onlyFav) return;
    $('lobby').insertAdjacentHTML('afterbegin', `<section class="lvs"><h2 class="sec"><span>Casino Live</span></h2><p class="lv-chu">Bàn chung, mọi người cùng xem một kết quả. Người chia là hình minh họa.</p><div class="lvc-loc" role="group" aria-label="Lọc bàn">${vienLoc()}</div>${oTim()}<div class="lvs-loi" id="lvLoi" role="status">${baoLoi()}</div><div class="lvc-day">${dayBan()}</div>${COMAY ? '<p class="lv-nhac">Kết quả trước không ảnh hưởng ván sau</p>' : ''}<div id="lvGiu">${giu()}</div></section>`);
    for (const [x, v] of cuon) if (v) document.querySelector(x).scrollLeft = v;
    if (go) { const o = $('lvTim'); o.focus({ preventScroll: true }); o.setSelectionRange(...go); }
    noiVe(); hoi();
  };
  const noiVe = () => { const b = $('lvVe'); if (b) b.onclick = async () => { b.disabled = true; const r = await taiKhoan.chuyen('live/rut', {}); hoiLuc = 0; if (r.ok) hoi(); else { b.disabled = false; $('lvGiu').firstChild.firstChild.textContent = r.error; } }; };
  const ghiChu = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  const veGioSanh = () => document.querySelectorAll('[data-lvg]').forEach(e => { const t = gioSanh(e.dataset.lvg); ghiChu(e, t); e.classList.toggle('gap', /^[1-5]s$/.test(t)); });
  function veSanh() {
    document.querySelectorAll('[data-lvo]').forEach(e => { e.className = 'lvc-o ' + lopO(e.dataset.lvo); });
    document.querySelectorAll('[data-lvt]').forEach(e => ghiChu(e, trangThai(e.dataset.lvt)));
    document.querySelectorAll('[data-lvk]').forEach(e => { const m = cauSanh(e.dataset.lvk); if (e.dataset.cu !== m) { e.dataset.cu = m; e.innerHTML = m; } });
    veGioSanh(); if ($('lvLoi')) $('lvLoi').innerHTML = baoLoi();
    if ($('lvGiu')) { $('lvGiu').innerHTML = giu(); noiVe(); }
  }
  async function hoi(ep) {
    if (!COMAY || (!ep && Date.now() - hoiLuc < 4000)) return;
    hoiLuc = Date.now();
    const lan = ++lanHoi, r = await goi('');
    if (lan !== lanHoi) return; // da co lan hoi sau, cau tra loi nay cu
    loi = r.ok ? '' : r.error || 'Không nối được máy chủ';
    if (r.ok) { tin = r; for (const b of r.ban) b.den = performance.now() + b.con; }
    if (dauMuc() !== mucVe && document.querySelector('.lvc-day')) { // muc vua doi: ve lai o ban, an hay hien o loc muc
      if (!coMuc()) muc = 0;
      if ($('lvMuc')) { $('lvMuc').hidden = !coMuc(); $('lvMuc').value = String(muc); }
      veDay();
    }
    veSanh();
  }
  setInterval(() => { if (!document.hidden && !$('dlg').open && document.querySelector('.lvs')) hoi(); }, 12000);
  setInterval(() => { if (!document.hidden && !$('dlg').open) veGioSanh(); }, 500);
  addEventListener('online', () => { if (!$('dlg').open && document.querySelector('.lvs')) hoi(true); });
  function moBan(id) {
    leave(); $('dlg').style.removeProperty('--g');
    if (COMAY && nguoi() && !dongCua(id)) { ghiNho('gan', [id, ...nho('gan').filter(x => x !== id)]); $('dlg').className = 'g-live'; vao(id); }
    else $('body').innerHTML = `<h2>${BANL[id].ten} Live</h2>${!COMAY ? '<p class="msg">Cần máy chủ</p><p>Bàn Live do máy chủ OmegaVI chia bài và giữ chip. Trang xem thử này không có máy chủ nên chưa vào được.</p>'
      : nguoi() ? `<p class="msg">Bàn này đang tạm đóng.</p><p><button class="go" data-lvthu="${id}">Thử lại</button></p>` : '<p class="msg">Cần đăng nhập để ngồi bàn Live</p><p>Chip ở bàn chung do máy chủ giữ, nên cần có tài khoản.</p><p><button class="go" data-open="menu">Đăng nhập</button></p>'}`;
    if (!$('dlg').open) $('dlg').showModal();
  }
  async function thuLai(b) {
    b.disabled = true; await hoi(true);
    if (!b.isConnected || (b.dataset.lvthu && !$('dlg').open)) return; // da dong cua so (nut van con trong trang), hoac dong bao loi da ve lai
    b.disabled = false; const id = b.dataset.lvthu;
    if (id && !loi && !dongCua(id)) moBan(id); else if (id) b.closest('#body').querySelector('.msg').textContent = loi || 'Bàn này đang tạm đóng.';
  }
  const veDay = () => { document.querySelector('.lvc-day').innerHTML = dayBan(); veGioSanh(); };
  const locLai = () => { veDay(); document.querySelector('.lvc-day').scrollLeft = 0; };
  document.addEventListener('input', e => { if (e.target.id === 'lvTim') { tim = e.target.value; locLai(); } });
  document.addEventListener('change', e => { if (e.target.id === 'lvMuc') { muc = +e.target.value; locLai(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-live],[data-lvsao],[data-lvloc],[data-lvthu],[data-lvbo]'); if (!b) return;
    const { live, lvsao, lvloc, lvthu } = b.dataset;
    if (b.dataset.lvbo !== undefined) { tim = ''; muc = 0; $('lvTim').value = ''; if ($('lvMuc')) $('lvMuc').value = '0'; locLai(); $('lvTim').focus({ preventScroll: true }); }
    else if (live) moBan(live);
    else if (lvthu !== undefined) thuLai(b);
    else if (lvloc) {
      loc = lvloc; document.querySelectorAll('[data-lvloc]').forEach(x => x.setAttribute('aria-pressed', x === b));
      locLai();
    } else {
      const l = nho('yeu'), bo = l.includes(lvsao); ghiNho('yeu', bo ? l.filter(x => x !== lvsao) : [...l, lvsao]); b.setAttribute('aria-pressed', !bo);
      if (loc === 'yeu') { veDay(); document.querySelector('[data-lvloc=yeu]').focus({ preventScroll: true }); }
    }
  });

  // ===== O cuoc tung ban =====
  const o1 = (k, ten, he, lop = '', them = '') => `<button class="lvo ${lop}" data-cua="${k}" ${them}><span class="lvo-t">${ten}</span>${he ? `<small>${he}</small>` : ''}<i class="lvo-ban"></i><em class="lvo-x"></em></button>`;
  const nhom = (tab, lop, l) => `<div class="lvn ${lop}" data-nhom="${tab}">${l.join('')}</div>`;
  // Cua Baccarat: ba cua chinh, them cua phu khi g/ban.js co khai BN_PHU (ten, muc, cach an). Vi tri tung cua o .lvb-bac trong live.css
  const PHU = typeof BN_PHU === 'object' ? BN_PHU : {};
  const BAC = { p: ['Con', '1:1', 'con lam'], t: ['Hòa', `${bnBacBack({ t: 1 }, 't') - 1}:1`, 'hoa xl'], b: ['Cái', '0,95:1', 'cai do'], ...Object.fromEntries(Object.entries({ pp: 'condoi lam', ep: 'motdoi', bp: 'caidoi do', tai: 'tai', pf: 'hoanhao', xiu: 'xiu' }).filter(([k]) => PHU[k]).map(([k, lop]) => [k, [PHU[k][0], PHU[k][2].replace('ăn ', ''), lop]])) };
  const VEO = {
    longho: () => `<div class="lvb-ba">${o1('d', 'Rồng', TILE.heLive('longho', 'd') ?? '1:1', 'do', '')}${o1('h', 'Hòa', TILE.heLive('longho', 'h') ?? '12:1', 'xl')}${o1('t', 'Hổ', TILE.heLive('longho', 'd') ?? '1:1', 'lam')}</div>`,
    baccarat: () => `<div class="${Object.keys(BAC).length > 3 ? 'lvb-bac' : 'lvb-ba'}">${Object.entries(BAC).map(([k, [ten, he, lop]]) => o1(k, ten, TILE.heLive('baccarat', k) ?? he, lop)).join('')}</div>`,
    xocdia: () => `<div class="lvb-xd">${Object.entries(XD).map(([k, [ten, he]], i) => o1(k, i < 2 ? ten : `<span class="lvd">${[0, 1, 2, 3].map(j => `<i class="${j < { do3: 3, trang3: 1, do4: 4, trang4: 0 }[k] ? 'r' : ''}"></i>`).join('')}</span>`, `x${fmt(he)}`, i < 2 ? `to ${i ? 'lam' : 'do'}` : '', `aria-label="${ten}"`)).join('')}</div>`,
    roulette: () => {
      const so = n => o1('n' + n, n, '', 'so', `style="--k:${bnHex(n)};--v:${n ? `${Math.ceil(n / 6) + 1}/${(n - 1) % 6 + 1}` : '1/1/2/7'};--h:${n ? `${3 - (n - 1) % 3}/${Math.ceil(n / 3) + 1}` : '1/1/4/2'}" aria-label="Số ${n} ${bnColor(n)}"`);
      const ngoai = (k, v, h, lop = '') => o1(k, BN_OUT[k][0], '', 'ng ' + lop, `style="--v:${v};--h:${h}"`);
      return `<div class="lvb-ro">${Array.from({ length: 37 }, (_, n) => so(n)).join('')}${[1, 2, 3].map(i => ngoai('d' + i, `8/${i * 2 - 1}/9/${i * 2 + 1}`, `4/${i * 4 - 2}/5/${i * 4 + 2}`) + ngoai('c' + i, `9/${i * 2 - 1}/10/${i * 2 + 1}`, `${4 - i}/14`)).join('')}${['low', 'even', 'red', 'black', 'odd', 'high'].map((k, i) => ngoai(k, `10/${i + 1}`, `5/${i * 2 + 2}/6/${i * 2 + 4}`, k === 'red' ? 'do' : k === 'black' ? 'den' : '')).join('')}</div>`;
    },
    sicbo: () => {
      const l = (t, f = () => true) => Object.keys(SB).filter(k => SB[k].tab === t && f(k)).map(k => o1(k, SB[k].label, k[0] === 's' ? `x${SB_SINGLE.slice(1).map(fmt).join('·')}` : `x${fmt(SB[k].m)}`, { tai: 'do', xiu: 'lam' }[k] || '', `aria-label="${SB[k].name}"`));
      return `<div class="lvtab" role="tablist">${Object.entries(SB_TABS).map(([k, [ten]]) => `<button role="tab" data-lvtab="${k}">${ten}</button>`).join('')}</div><div class="lvb-sb" data-tab="chinh">${nhom('chinh', 'n5', l('chinh'))}${nhom('tong', 'n14', l('tong'))}${nhom('mat', 'n6', l('mat'))}${nhom('doi', 'n12', l('doi'))}${nhom('cap', 'n15', l('cap'))}</div>`;
    },
  };
  const trung = (id, k, q) => id === 'baccarat' && PHU[k] ? bnBacTrung(k, q) : id === 'longho' || id === 'baccarat' ? q.win === k : id === 'roulette' ? bnRouMul(k, q.n) > 0 : id === 'sicbo' ? SB[k].mul(q.d) > 0 : XD[k][2](tongO(q.d));
  const CAU = {
    longho: { d: ['R', '#c3202e'], t: ['H', '#1c62bd'], h: ['=', '#12804a'] }, baccarat: { p: ['Con', '#1c62bd'], b: ['Cái', '#c3202e'], t: ['H', '#12804a'] },
    roulette: n => [n, bnHex(n)], sicbo: s => [s, s >= 11 ? '#c3202e' : '#1c62bd'], xocdia: n => [n, n % 2 ? '#1c62bd' : '#c3202e'],
  };
  const veCau = (id, l, nguoc) => (nguoc ? [...l].reverse() : l).map(x => { const [t, m] = typeof CAU[id] === 'function' ? CAU[id](x) : CAU[id][x]; return `<i data-k="${x}" style="--k:${m}">${t}</i>`; }).join('');
  const noi = (id, q) => id === 'longho' ? `Rồng ${face(q.d[0])}, Hổ ${face(q.t[0])}: ${{ d: 'Rồng thắng', t: 'Hổ thắng', h: 'Hòa' }[q.win]}`
    : id === 'baccarat' ? `Con ${q.ps}, Cái ${q.bs}: ${{ p: 'Con thắng', b: 'Cái thắng', t: 'Hòa' }[q.win]}`
    : id === 'roulette' ? `Ra ${q.n} ${bnColor(q.n)}`
    : id === 'sicbo' ? (s => `${s} điểm, ${sbTriple(q.d) ? `bộ ba ${q.d[0]}` : `${s >= 11 ? 'Tài' : 'Xỉu'}, ${s % 2 ? 'Lẻ' : 'Chẵn'}`}`)(tongO(q.d))
    : (n => `${n} đỏ ${4 - n} trắng, ${n % 2 ? 'Lẻ' : 'Chẵn'}`)(tongO(q.d));

  // San dien. qua: so giay hoat canh da troi qua (vao giua van), dung lam do tre am de hinh nhay toi dung cho
  const tay = (ten, la, g, l, diem, qua, lop) => `<div class="lvt ${lop}"><b>${ten}</b><div>${la.map((c, i) => `<span class="lvl" style="--tc:${(g[i] - qua).toFixed(2)}s;--tl:${(l[i] - qua).toFixed(2)}s">${bnLa(c)}<i></i></span>`).join('') || '<span class="lvl trong"></span>'.repeat(g.length)}${la.length ? `<output style="--tl:${(Math.max(...la.map((_, i) => l[i])) + .8 - qua).toFixed(2)}s">${diem}</output>` : ''}</div></div>`;
  const dia = (ruot, lop, qua) => `<div class="lvdia ${lop}" style="--q:${(-qua).toFixed(2)}s"><div class="lvdia-mat">${ruot}</div><span class="lvbat"></span></div>`;
  const VES = {
    longho: (q, qua) => tay('Rồng', q ? [q.d] : [], [BN_LH.chia[0]], [BN_LH.lat[0]], q && face(q.d[0]), qua, 'do') + tay('Hổ', q ? [q.t] : [], [BN_LH.chia[1]], [BN_LH.lat[1]], q && face(q.t[0]), qua, 'lam'),
    baccarat: (q, qua) => { const n = q ? bnBacNhip(q) : { p: [[0, 0], [0, 0]], b: [[0, 0], [0, 0]] }; return tay('Con', q?.p ?? [], n.p[0].slice(0, q ? 3 : 2), n.p[1], q?.ps, qua, 'lam') + tay('Cái', q?.b ?? [], n.b[0].slice(0, q ? 3 : 2), n.b[1], q?.bs, qua, 'do'); },
    roulette: (q, qua, cu) => `<div class="lvquay ${q ? 'chay' : ''}" style="--q:${(-qua).toFixed(2)}s">${bnWheelSvg(q ? q.n : cu, 0)}</div>`,
    sicbo: (q, qua, _, pha) => dia((q?.d ?? []).map((n, i) => `<span class="lvxx x${i}">${dieFace(n, '#fff1d8', '#241032')}</span>`).join(''), 'xx ' + (q ? 'mo' : pha === 'khoa' ? 'xoc' : ''), qua),
    xocdia: (q, qua, _, pha) => dia((q?.d ?? []).map((n, i) => `<i class="lvdong ${n ? 'r' : ''} x${i}"></i>`).join(''), 'dong ' + (q ? 'mo' : pha === 'khoa' ? 'xoc' : ''), qua),
  };
  const TIENG = { longho: q => [...BN_LH.chia.map(g => [g, 'card']), ...BN_LH.lat.map(g => [g, 'flip'])], baccarat: q => { const n = bnBacNhip(q); return ['p', 'b'].flatMap(k => [0, 1].flatMap(i => n[k][i].filter(Boolean).map(g => [g, i ? 'flip' : 'card']))); }, roulette: () => [2.4, 2.9, 3.1, 3.4, 3.6].map(g => [g, 'peg']), sicbo: () => [[1.3, 'flip']], xocdia: () => [[1.3, 'flip']] };

  // ===== Ban =====
  let S = null, chipL = 10;
  const el = s => document.querySelector('.lvr ' + s);
  const chu = (s, t) => { const e = el(s); if (e && e.textContent !== String(t)) e.textContent = t; };
  function vao(id) {
    const b = BANL[id];
    kepChip(mucCua(id)); // truoc khi ve: nut chip va nut tu dat hien dung chip dang chon
    const bang = 'Kết quả các ván gần đây, mới nhất ở cuối';
    $('body').innerHTML = `<div class="lvr lv-${id} ban-${b.mau}">
      <picture><source media="(min-aspect-ratio:1/1)" srcset="${ANHL}longhoban/lop/phongngang.webp"><img class="lv-phong" src="${ANHL}longhoban/lop/phongdoc.webp" alt=""></picture>
      <div class="lv-tren"><h2>${b.ten}</h2><span class="lv-hinh" title="Người chia là hình minh họa, kết quả do máy chủ rút sau khi khóa cược">Bàn chung</span><details class="lv-luat"><summary>Luật</summary><p>${TILE.luatLive(id, b.luat)}<br>Kết quả do máy chủ rút ngẫu nhiên sau khi khóa cược. Người chia là hình minh họa, không phải quay trực tiếp. Chip chỉ để chơi.</p><p id="lvHu" hidden></p></details></div>
      <div class="lv-dau"><div class="lv-bang lv-cau" id="lvCau" role="img" aria-label="${bang}"></div>
        <div class="lv-cho"><i class="lv-den"></i><img class="lv-nguoi" src="${hinhL(id, 'nguoi')}" alt="Người chia, hình minh họa"><img class="lv-cum" src="${hinhL(id, 'vat')}" alt=""><span class="lv-minh">Hình minh họa</span></div>
        <div class="lv-bang lv-tke" id="lvTke"></div><div class="lv-bang lv-lon" id="lvLon" aria-hidden="true"></div></div>
      <div class="lv-ni">
        <div class="lv-san"><span class="lv-ma" id="lvMa" data-goc></span><div class="lv-gio" id="lvGio"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><circle class="v" cx="30" cy="30" r="26" pathLength="100"/></svg><b></b><small></small></div><div class="lv-dien" id="lvDien"></div><p class="lv-tin" id="lvTin" aria-live="polite">Đang nối bàn…</p></div>
        <div class="lv-o" id="lvO">${VEO[id]()}</div>
        <div class="lv-cau lv-dai" id="lvDai" aria-hidden="true"></div>
        <ul class="lv-ghe" id="lvGhe"></ul></div>
      <div class="lv-duoi"><button class="lv-vi" id="lvVi" aria-label="Chip ở bàn, bấm để mang thêm hoặc mang về"><img src="${anhDuong(w.deo?.anh)}" alt=""><span data-goc>${esc(nguoi()?.name ?? '')}</span><b id="lvChip">…</b><i>+</i></button>
        <div class="lv-dock"><button class="lv-cuon" data-cuon="-1" aria-hidden="true" tabindex="-1">‹</button><div class="lv-chip">${CHIPL.map(n => `<button data-lvchip="${n}" style="--k:${{ 10: '#c4183c', 50: '#1768c4', 100: '#0c8a5a', 500: '#6a2fc8', 1000: '#1a1a1f', 5000: '#b87a10' }[n]}" aria-pressed="${n === chipL}">${n >= 1000 ? n / 1000 + 'k' : n}</button>`).join('')}<button data-lvchip="${CHIPL.includes(chipL) ? 0 : chipL}" data-tu style="--k:#8a5a10" aria-pressed="${!CHIPL.includes(chipL)}" aria-label="Tự đặt số chip">${CHIPL.includes(chipL) ? 'Khác' : gon(chipL)}</button></div><button class="lv-cuon" data-cuon="1" aria-hidden="true" tabindex="-1">›</button></div>
        <div class="lv-nut"><span id="lvTong">Đặt 0</span><button id="lvLai">Đặt lại</button><button id="lvXoa">Xóa</button></div>
        <button class="lv-xem" id="lvXem" aria-expanded="false" aria-controls="lvBang"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8z"/><circle cx="4" cy="10" r="2.5"/><circle cx="20" cy="10" r="2.5"/></svg><b id="lvDem" data-goc></b></button></div>
      <div class="lv-ds" id="lvBang" hidden><h3 id="lvN">Đang nối…</h3><ul id="lvDs"></ul></div>
      <form class="lv-nap" id="lvNap" hidden></form></div>`;
    const nutXem = $('lvXem'); nutXem.onclick = () => { const p = $('lvBang'); p.hidden = !p.hidden; nutXem.setAttribute('aria-expanded', !p.hidden); };
    document.querySelectorAll('.lvr [data-cuon]').forEach(x => { x.onclick = () => el('.lv-chip').scrollBy({ left: +x.dataset.cuon * 140, behavior: 'smooth' }); });
    S = { id, van: 0, pha: 'noi', den: 0, lau: 0, ds: new Map(), n: 0, toi: { chip: 0, cua: {}, dat: 0 }, cho: {}, bay: null, kq: null, cau: [], ra: [], dien: false, hen: [], cu: undefined, truoc: null, datVan: 0, daBao: 0, lan: 0 };
    doiMan = performance.now(); laiLuc = -1e9;
    apMuc(tinBan(id)?.muc);
    document.querySelectorAll('.lvr [data-cua]').forEach(x => { x.onclick = e => { if (!vuaDoi(e)) dat(x.dataset.cua); }; });
    document.querySelectorAll('.lvr [data-lvchip]').forEach(x => { x.onclick = () => {
      const chon = n => { chipL = n; document.querySelectorAll('.lvr [data-lvchip]').forEach(y => y.setAttribute('aria-pressed', y === x)); };
      if (x.dataset.tu === undefined) return chon(+x.dataset.lvchip);
      // Tran la so chip o ban; chua mang chip vao thi mo o mang chip
      if (conChip() < CUOC_MIN) { tinNhan('Không đủ chip ở bàn'); return moNap(); }
      hoiCuoc(chipL, conChip(), n => { x.dataset.lvchip = n; x.textContent = gon(n); chon(n); if (S && (n < S.muc[0] || n > S.muc[1])) apMuc(S.muc); }, S.muc[0], S.muc[1]); // muc vua doi luc hop con mo thi kep lai
    }; });
    const tabs = document.querySelectorAll('.lvr [data-lvtab]'), chonTab = k => { el('.lvb-sb').dataset.tab = k; tabs.forEach(x => x.setAttribute('aria-selected', x.dataset.lvtab === k)); };
    tabs.forEach(x => { x.onclick = () => chonTab(x.dataset.lvtab); }); if (tabs.length) chonTab('chinh');
    $('lvXoa').onclick = xoa; $('lvLai').onclick = e => { const nay = e?.timeStamp ?? performance.now(), dup = e?.isTrusted && nay - laiLuc < 350; if (dup || vuaDoi(e)) return; laiLuc = nay; datLai(); }; $('lvVi').onclick = () => moNap(); $('lvNap').onsubmit = e => { e.preventDefault(); chuyenVao(+$('lvSo').value); };
    onLeave = roi;
    dien0(); mo(); S.dong = setInterval(nhipGio, 200);
  }
  // Kep chip dang chon vao [it nhat, toi da] cua ban; tra ve ham hoi mot so co nam trong khoang khong
  function kepChip([a, c]) {
    const hop = n => n >= a && n <= c;
    if (!hop(chipL)) chipL = (chipL > c ? CHIPL.filter(hop).at(-1) : CHIPL.find(hop)) ?? (chipL > c ? c : a);
    return hop;
  }
  // Muc cuoc cua ban: chip ngoai muc thi khoa (may chu tu choi, khong de ban bam loi). Nut tu dat luon mo
  // may: muc may chu gui kem van (chot luc mo van), khong gui thi khoang chung DATL
  function apMuc(may) {
    S.muc = may ?? DATL;
    const hop = kepChip(S.muc), san = CHIPL.includes(chipL);
    document.querySelectorAll('.lvr [data-lvchip]').forEach(x => {
      const tu = x.dataset.tu !== undefined, n = +x.dataset.lvchip;
      x.disabled = !tu && !hop(n);
      if (tu && !san) { x.dataset.lvchip = chipL; x.textContent = gon(chipL); }
      else if (tu && n && !hop(n)) { x.dataset.lvchip = 0; x.textContent = 'Khác'; }
      x.setAttribute('aria-pressed', String(tu ? !san : n === chipL));
    });
    loChip();
  }
  // Dien thoai hep: hang chip cuon ngang, chip dang chon co the nam ngoai khung (ban muc cao). Chi cuon khi chip chon doi, khong giat tay nguoi dang cuon
  function loChip() {
    const h = el('.lv-chip'), x = el('.lv-chip [aria-pressed=true]'); if (!h?.getBoundingClientRect || !x?.getBoundingClientRect || S.chipLo === chipL) return;
    const a = x.getBoundingClientRect(), k = h.getBoundingClientRect(); if (!a.width) return;
    S.chipLo = chipL;
    const lech = a.right > k.right ? a.right - k.right + 8 : a.left < k.left ? a.left - k.left - 8 : 0;
    if (lech) h.scrollLeft += lech;
  }
  // Them "them" chip vao cuoc dang dat thi co qua muc toi da moi van khong
  const quaMuc = them => tongO(dangDat()) + them > S.muc[1] && `Mỗi ván đặt tối đa ${fmt(S.muc[1])} chip.`;
  // Muc no hu cua van, chi co khi may chu gui (ban DEV va quan tri bat)
  function veHu(h) { const e = $('lvHu'); if (!e || h === undefined) return; e.hidden = !h; if (h) e.textContent = `Nổ hũ: mỗi ván bạn có đặt có cơ hội 1/${fmt(h.n)} nhận thêm ${fmt(h.x)} lần số chip đã đặt. Máy chủ rút sau kết quả, mỗi người một lượt.`; }
  function roi() {
    const s = S; if (!s) return; S = null;
    s.es?.close(); clearInterval(s.dong); s.hen.forEach(clearTimeout); clearTimeout(s.gui); clearTimeout(s.noiLai);
    // Dung day: chip con lai tu ve vi. Con cuoc dang cho mo thi de o may chu, sanh hien nut mang ve
    if (!s.bay && s.xoaSau && s.xoaSau === s.van) goi('/xoa', { uid: nguoi()?.id, ban: s.id, van: s.van }).then(() => hoi(true)); // bam Xoa, rot mang, dong ban truoc khi noi lai
    hoiLuc = 0; const t = { ...s.toi, ...s.toiCho };
    if (nguoi() && t.chip > 0 && !t.treo && !s.bay && !tongO(s.cho)/*{DEV*/ && !s.moLai/*LIVE:}*/) hoiLuc = Date.now(), taiKhoan.chuyen('live/rut', {}).then(() => { hoiLuc = 0; hoi(); }); else hoi();
  }
  // Noi SSE. EventSource tu noi lai khi rot mang; neu may chu tu choi han thi tu hen lai
  function mo() {
    const s = S; if (!s) return;
    s.es?.close(); clearTimeout(s.noiLai); s.song = performance.now();
    const es = s.es = new EventSource('/api/live/nghe?ban=' + s.id), nghe = (ten, fn) => es.addEventListener(ten, e => { if (S !== s || s.es !== es) return; s.song = performance.now(); s.lan = 0; fn(JSON.parse(e.data)); });
    es.onerror = () => {
      if (S !== s || s.es !== es) return;
      if (s.pha !== 'noi') { s.pha = 'noi'; s.den = 0; veGio(); veO(); tinNhan('Mất kết nối, đang nối lại… Cược đã nhận vẫn được giữ.'); }
      if (es.readyState === 2) s.noiLai = setTimeout(mo, Math.min(15000, 1000 * 2 ** s.lan++) * (.6 + Math.random() * .8));
    };
    nghe('nhip', () => {});
/*{DEV*/    nghe('quansat', g => window.hdQuanSat?.(g.n)); nghe('chup', () => window.hdQuanSat?.(0)); // dev/quansat.js: nhan "quan tri dang xem"
/*LIVE:}*/    nghe('chup', g => {
      s.hen.forEach(clearTimeout); s.hen = []; s.dien = false; dangDien(false); s.toiCho = null; if (!s.bay || g.van !== s.van) s.cho = {}; // da sang van khac thi bo ca cuoc dang cho gui, khong dat nham vao van moi
      if ((g.van !== s.van || g.pha !== 'dat') && s.toi.dat) s.truoc = { ...s.toi.cua }; // rot mang qua luc mo van moi: khong co goi 'van'
      Object.assign(s, { n: g.n, cau: g.cau, ra: g.ra, ds: new Map(g.ds.map(([t, d, c]) => [t, { dat: d, cua: c }])) });
      vaoPha(g.pha, g.van, g.con, g.lau); veHu(g.hu); apMuc(g.muc);
      if (g.pha === 'mo') { const qua = g.lau - g.con; if (qua < g.dien) { s.cau = g.cau.slice(0, -1); dien(g, qua / 1000); } else { s.kq = g.kq; dien1(g.kq, 99); ketThuc(g, true); } }
      else { s.kq = null; dien0(); tinNhan(g.pha === 'dat' ? 'Mời đặt cược' : g.pha === 'khoa' ? 'Đã khóa cược' : g.tam ? 'Bàn đang tạm đóng' : 'Đang mở ván mới'); }
      veCau1(); veDs(); veO();
    });
    nghe('toi', t => { nhanToi(t); if (s.pha === 'dat' && s.xoaSau === s.van && !s.bay) { s.xoaSau = 0; xoa(true); } }); // noi lai: 'toi' den sau 'chup', luc nay moi biet cuoc nao da nhan de xoa
    nghe('doi', g => { s.n = g.n; for (const [t, d, c] of g.ds) s.ds.set(t, { ...s.ds.get(t), dat: d, cua: c }); g.roi.forEach(t => s.ds.delete(t)); hoanVe(); });
    const moi = g => { g.roi?.forEach(t => s.ds.delete(t)); for (const v of s.ds.values()) { v.dat = 0; v.cua = {}; v.tra = undefined; } };
    nghe('van', g => {
      if (s.toi.dat) s.truoc = { ...s.toi.cua };
      ketDien(); moi(g); s.n = g.n; s.cu = s.kq?.n ?? s.cu; s.kq = null; s.ra = []; s.toi = { ...s.toi, van: g.van, cua: {}, dat: 0 }; s.cho = {};
      vaoPha('dat', g.van, g.con, g.lau); veHu(g.hu); apMuc(g.muc); dien0(); tinNhan('Mời đặt cược'); veDs(); veO();
    });
    nghe('khoa', g => { vaoPha('khoa', g.van, g.con, g.lau); s.cho = {}; dien0(); tinNhan('Đã khóa cược, chờ mở'); if (s.id === 'sicbo' || s.id === 'xocdia') sfx?.('shake'); veO(); });
    nghe('mo', g => { vaoPha('mo', g.van, g.con, g.lau); dien(g, 0); });
    nghe('nghi', g => { ketDien(); moi(g); s.kq = null; vaoPha('nghi', s.van, 0, 0); apMuc(g.muc); dien0(); tinNhan(g.tam ? 'Bàn đang tạm đóng' : 'Đang mở ván mới'); veDs(); veO(); });
    nghe('ngat', () => { ketDien(); tinNhan('Ván này bị ngắt, chip đặt đã được hoàn.', '', true); });
    nghe('het', () => { es.close(); $('dlg').close(); });
  }
  document.addEventListener('visibilitychange', () => {
    if (!S) return;
    clearTimeout(S.an);
    if (document.hidden) { const s = S; s.an = setTimeout(() => { if (S === s) { s.es?.close(); s.ngu = true; } }, 60000); } // an lau thi nha cho, do pin
    else if (S.ngu) { S.ngu = false; mo(); }
  });
  function vaoPha(pha, van, con, lau) { S.pha = pha; S.van = van; S.lau = lau; S.den = performance.now() + con; veGio(); }
  function veGio() {
    const g = $('lvGio'); if (!g || !S) return;
    g.dataset.pha = S.pha; chu('#lvMa', S.van ? '#' + String(S.van).slice(-7) : ''); const v = g.querySelector('.v'), con = Math.max(0, S.den - performance.now());
    v.style.animation = 'none'; void g.offsetWidth;
    v.style.animation = S.pha === 'dat' ? `lvGio ${S.lau}ms ${con - S.lau}ms linear both` : '';
    g.querySelector('small').textContent = { dat: 'Đặt cược', khoa: 'Khóa cược', mo: 'Mở', nghi: 'Chờ', noi: 'Đang nối' }[S.pha]; nhipGio();
  }
  function nhipGio() {
    if (!S) return;
    const con = S.den - performance.now(), t = S.pha === 'dat' ? String(Math.max(0, Math.ceil(con / 1000))) : '', b = $('lvGio').querySelector('b');
    if (b.textContent !== t) { b.textContent = t; $('lvGio').classList.toggle('gap', !!t && +t <= 5); if (t && +t <= 5 && +t > 0 && S.toi) sfx?.('peg', +t); }
    if (S.pha === 'dat' && con < 400) { if (tongO(S.cho)) gui(); if (!S.sap) { S.sap = true; veO(); } } else S.sap = false;
    if (!S.ngu && performance.now() - S.song > 40000) mo(); // im lang qua lau: duong truyen chet ma trinh duyet chua biet
  }

  // ----- Dat cuoc: gom cac lan cham trong 0,2 giay thanh mot lenh co ma rieng; mat mang thi gui lai DUNG ma do -----
  // Vua vao ban hay vua dong o mang chip: cu sau cua cham doi roi vao o cuoc nam san o cho do thi khong tinh. laiLuc: Dat lai cong don nen cham doi khong duoc dat hai lan
  let doiMan = -1e9, laiLuc = -1e9; const vuaDoi = e => !!e?.isTrusted && (e.timeStamp - doiMan < 350 || !!$('lvNap')?.dataset.ban); // timeStamp: luc ngon tay bam, khong phai luc ve ban xong
  document.addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target?.closest?.('#lvLai,.lvr [data-cua]')) e.preventDefault(); }, true); // giu phim chi tinh mot lan
  const dangDat = () => cong(S.toi.cua, S.bay?.cua, S.cho), conChip = () => S.toi.chip - tongO(S.cho) - tongO(S.bay?.cua ?? {});
  const nhanDuoc = () => S.pha === 'dat' && S.den - performance.now() > 400;
  function dat(k, n = chipL) {
    if (!nhanDuoc()) return tinNhan(S.pha === 'noi' ? 'Đang nối lại…' : 'Đã khóa cược, đợi ván sau');
    if (quaMuc(n)) return tinNhan(quaMuc(n));
    if (n > conChip()) { tinNhan('Không đủ chip ở bàn'); return moNap(); }
    S.cho[k] = (S.cho[k] || 0) + n; sfx?.('chip'); veO();
    clearTimeout(S.gui); S.gui = setTimeout(gui, 200);
  }
  function datLai() {
    const l = S.truoc; if (!l || !nhanDuoc()) return;
    // Muc co the vua doi tu van truoc
    if (Object.values(l).some(v => v < S.muc[0])) return tinNhan(`Cửa hoặc số chip không hợp lệ. Mỗi cửa đặt số nguyên từ ${fmt(S.muc[0])} chip.`);
    if (quaMuc(tongO(l))) return tinNhan(quaMuc(tongO(l)));
    if (tongO(l) > conChip()) { tinNhan('Không đủ chip ở bàn'); return moNap(); }
    S.cho = cong(S.cho, l); sfx?.('chip'); veO(); gui();
  }
  async function gui() {
    const s = S; clearTimeout(s?.gui);
    if (!s || s.bay || !tongO(s.cho)) return;
    const uid = nguoi()?.id, l = s.bay = { ma: crypto.getRandomValues(new Uint32Array(4)).join('-').slice(0, 40), van: s.van, cua: s.cho }; s.cho = {};
    let r;
    for (let i = 0; ; i++) {
      r = await goi('/dat', { uid, ban: s.id, tile: TILE.nay[/*{DEV*/s.id.replace(/-vip$/, '')/*LIVE:s.id}*/] ?? null, ...l });
      if (r.status || S !== s || i >= 5) break;
      await new Promise(f => setTimeout(f, 400 * (i + 1)));
    }
    s.bay = null; if (S !== s) { if (s.xoaSau === l.van && S?.id !== s.id) goi('/xoa', { uid, ban: s.id, van: l.van }).then(() => hoi(true)); return; } // bam Xoa roi dong ban ngay. Da mo lai chinh ban nay thi thoi: xoa luc nay mat ca cuoc vua dat them
/*{DEV*/    if (r.doiMuc) return doiMuc(s, l, uid, r.error);
/*LIVE:}*/    if (r.ok) nhanToi(r); else {
      if (s.toiCho) nhanToi(s.toiCho);
      tinNhan(r.error); if (r.thieu) moNap(); if (r.status === 401 || r.other) return $('dlg').close();
    }
    veO(); if (s.xoaSau) { const v = s.xoaSau; s.xoaSau = 0; if (s.van === v) return xoa(true); }
    if (tongO(s.cho)) gui();
  }
/*{DEV*/  // Muc tra cua nguoi nay vua doi (khuyen mai nap bat dau, het: dev/kmtile.js): lay cau hinh moi roi mo lai ban nhu moLai trong g/choi.js, chip de nguyen o ban.
  // KHONG tu gui lai: cuoc dang cho cung bo, nguoi choi thay muc moi roi tu bam. Chua co muc moi hon thi giu cau bao cua may chu
  async function doiMuc(s, l, uid, loiCu) {
    const tro = s.id.replace(/-vip$/, '');
    s.bay = { ma: l.ma, cua: {} }; veO(); // giu cho: khong gui lenh khac trong luc doi
    s.bay = null; s.cho = {};
    if (S !== s) { if (s.xoaSau === l.van && S?.id !== s.id) await goi('/xoa', { uid, ban: s.id, van: l.van }); return hoi(true); }
    const e = CFG.kmTile?.tile?.[tro], moi = e ?? CFG.tile?.[tro];
    if ((TILE.nay[tro] ?? null) === (moi ?? null)) {
      if (s.toiCho) nhanToi(s.toiCho); tinNhan(loiCu); veO();
      if (s.xoaSau) { const v = s.xoaSau; s.xoaSau = 0; if (s.van === v) xoa(true); }
      return;
    }
    s.moLai = true; moBan(s.id); if (!S) return; // ban vua tam dong
    Object.assign(S, { truoc: s.truoc, datVan: s.datVan, daBao: s.daBao }); doiMan = performance.now() + 450; // cu cham dup tu man cu khong tinh
    tinNhan('Tỉ lệ trả vừa đổi.' + (moi === undefined ? '' : ` ${e === undefined ? 'Tỉ lệ trả về lý thuyết của trò này' : 'Tỉ lệ trả thật của bạn ở trò này'}: khoảng ${moi.toLocaleString('vi-VN')}%.`), '', true);
  }
/*LIVE:}*/  // Bam Xoa luc lenh dat con dang gui: nho lai, gui xong thi xoa (tiep). Cuoc cham them sau khi bam Xoa thi giu, xoa xong moi gui
  async function xoa(tiep) {
    const s = S;
    if (tiep === true ? s.pha !== 'dat' : !nhanDuoc()) { // tiep, sat gio khoa: van gui, de may chu quyet
      if (tiep === true) { s.cho = {}; if (s.pha === 'noi') s.xoaSau = s.van; else tinNhan('Đã khóa cược, đợi ván sau'); veO(); } // dang rot mang: noi lai cung van thi xoa tiep
      return;
    }
    if (tiep !== true) { s.cho = {}; clearTimeout(s.gui); veO(); if (s.bay) { s.xoaSau = s.bay.ma ? s.van : 0; return; } }
    if (s.toi.dat) {
      s.bay = { cua: {} }; const r = await goi('/xoa', { uid: nguoi()?.id, ban: s.id, van: s.van }); s.bay = null;
      if (S !== s) return;
      if (r.ok) { s.toiCho = null; nhanToi(r); } else { s.cho = {}; tinNhan(r.error); } // khong xoa duoc thi cuoc cham sau do cung bo, khong de chong len cuoc cu
      veO();
    }
    if (tongO(s.cho)) gui();
  }
  // So chip va cuoc cua minh. Dang dien ket qua thi giu lai, het hinh moi hien, khong lo truoc
  function nhanToi(t) {
    const s = S;
    if (s.dien || (s.bay && s.bay.ma)) { s.toiCho = t; return; }
    s.toiCho = null; const lan0 = !s.coToi; s.coToi = true;
    if (t.dat) s.datVan = t.van;
    s.toi = { ...s.toi, ...t }; chu('#lvChip', fmt(t.chip));
    // Ket qua cua van da dat ma minh khong xem duoc (rot mang, may chu khoi dong lai)
    if (t.cu && t.cu.van === s.datVan && s.daBao !== t.cu.van && !(s.pha === 'mo' && s.van === t.cu.van)) { s.daBao = t.cu.van; const net = t.cu.tra - t.cu.dat; tinNhan(t.cu.hoan ? `Ván trước bị ngắt, đã hoàn ${fmt(t.cu.dat)} chip` : `Ván trước: ${outcome(net)}${chuHu(t.cu.hu)}`, '', true); }
    veO(); if (lan0 && !t.chip && !t.treo) moNap(true);
  }

  // ----- Dien ket qua -----
  const dien1 = (q, qua) => { $('lvDien').innerHTML = VES[S.id](q, still() ? 99 : qua, S.cu, S.pha); };
  const dien0 = () => dien1(null, 0);
  const dangDien = bat => document.querySelector('.lvr')?.classList?.toggle('dien', bat); // luc mo thi phong to banh xe, bat dia
  function dien(g, qua) {
    const s = S; s.dien = true; dangDien(true); s.kq = g.kq; s.goi = g; dien1(g.kq, qua); veO(); tinNhan(s.id === 'roulette' ? 'Bi đang chạy…' : 'Đang mở…');
    if (still()) return ketDien();
    for (const [t, ten] of TIENG[s.id](g.kq)) if (t > qua) s.hen.push(setTimeout(() => sfx?.(ten), (t - qua) * 1000));
    s.hen.push(setTimeout(ketDien, g.dien - qua * 1000));
  }
  function ketDien() { if (!S?.dien) return; const g = S.goi; S.hen.forEach(clearTimeout); S.hen = []; S.dien = false; dangDien(false); S.cau = g.cau; ketThuc(g); }
  const chuHu = hu => hu ? `. Trong đó nổ hũ ${fmt(hu)} chip` : '';
  function ketThuc(g, tre) {
    const s = S, minh = nguoi()?.name, r = g.ra.find(x => x[0] === minh);
    s.ra = g.ra; s.cu = g.kq.n; for (const [t, d, tra] of g.ra) s.ds.set(t, { cua: {}, ...s.ds.get(t), dat: d, tra });
    if (r) s.daBao = g.van; if (s.toiCho) nhanToi(s.toiCho);
    tinNhan(`${noi(s.id, g.kq)}${r ? `. ${outcome(r[2] - r[1])}${chuHu(r[3])}` : ''}`, r && r[2] > r[1] ? 'an' : 'kq');
    if (s.id === 'baccarat') $('lvTin').insertAdjacentHTML?.('afterbegin', `<b>${{ p: 'Con thắng', b: 'Cái thắng', t: 'Hòa' }[g.kq.win]}</b>`);
    if (r && !tre) { if (r[2] > r[1]) celebrate(r[2] - r[1], r[1]); else { rung(); sfx?.(r[2] === r[1] ? 'push' : 'lose'); } if (r[3]) TILE.anHu(r[3], r[1]); }
    veCau1(); veDs(); veO();
  }

  // ----- Ve -----
  // giu: tin quan trong (hoan chip, ket qua van bi lo) o lai 5 giay, tin trang thai khong de len
  const tinNhan = (t, lop = '', giu) => { const e = $('lvTin'), luc = performance.now(); if (e && S && (giu || lop || !(S.giuTin > luc))) { S.giuTin = giu ? luc + 5000 : 0; e.textContent = t; e.className = 'lv-tin ' + lop; } };
  const veCau1 = () => { const n = S.id === 'roulette' || S.id === 'sicbo' ? 60 : 72; const l = S.cau; $('lvCau').innerHTML = veCau(S.id, l.length > n ? l.slice(-(n - 6 + l.length % 6)) : l); $('lvDai').innerHTML = veCau(S.id, l.slice(-24)); $('lvLon').innerHTML = veLon(S.id, l); $('lvTke').innerHTML = veTke(S.id, l); };
  // Dem tren cac van may chu gui (toi da 72): [nhan, mau, dieu kien]
  const DO = '#d0212f', XANH = '#1c62bd', LUC = '#12804a', chan = n => n % 2 === 0;
  const TKE = {
    longho: [['Rồng', DO, x => x === 'd'], ['Hổ', XANH, x => x === 't'], ['Hòa', LUC, x => x === 'h']],
    baccarat: [['Con', XANH, x => x === 'p'], ['Cái', DO, x => x === 'b'], ['Hòa', LUC, x => x === 't']],
    roulette: [['Đỏ', DO, n => n > 0 && bnColor(n) === 'đỏ'], ['Đen', '#17131a', n => n > 0 && bnColor(n) !== 'đỏ'], ['0', LUC, n => n === 0], ['Chẵn', XANH, n => n > 0 && chan(n)], ['Lẻ', '#b87a10', n => !chan(n)]],
    sicbo: [['11-18', DO, n => n >= 11], ['3-10', XANH, n => n < 11], ['Chẵn', LUC, chan], ['Lẻ', '#b87a10', n => !chan(n)]],
    xocdia: [['Chẵn', DO, chan], ['Lẻ', XANH, n => !chan(n)], ['4 · 0', '#b87a10', n => n === 0 || n === 4]],
  };
  const veTke = (id, l) => TKE[id].map(([ten, m, f]) => `<p style="--k:${m}"><i></i><span>${ten}</span><b>${l.filter(f).length}</b></p>`).join('') + `<p><i></i><span>Σ</span><b>${l.length}</b></p>`;
  // Cau lon: cung ben thi xuong, doi ben thi sang cot moi, cham day hoac vuong thi re ngang. Hoa chi gach vao o truoc
  const BEN = { longho: x => ({ d: DO, t: XANH })[x], baccarat: x => ({ p: XANH, b: DO })[x], roulette: n => n ? (bnColor(n) === 'đỏ' ? DO : '#17131a') : undefined, sicbo: n => n >= 11 ? DO : XANH, xocdia: n => chan(n) ? DO : XANH };
  function veLon(id, l) {
    const o = new Map(); let ben, cot = -1, x = 0, y = 0, cuoi;
    for (const v of l) {
      const m = BEN[id](v);
      if (m === undefined) { if (cuoi) cuoi.hoa = true; continue; }
      if (m !== ben) { ben = m; cot++; while (o.has(cot + ',0')) cot++; x = cot; y = 0; } else if (y < 5 && !o.has(`${x},${y + 1}`)) y++; else x++;
      o.set(`${x},${y}`, cuoi = { x, y, m });
    }
    const bo = Math.max(0, Math.max(0, ...[...o.values()].map(c => c.x)) - 15);
    return [...o.values()].filter(c => c.x >= bo).map(c => `<i class="${c.hoa ? 'hoa' : ''}" style="--k:${c.m};grid-area:${c.y + 1}/${c.x - bo + 1}"></i>`).join('');
  }
  // Ghe quanh ban: chi nguoi that may chu bao, thieu nguoi thi ghe trong. Anh thu chon theo ten
  const THU = 'cho cu den ech ga heo khi meo rua sen tho trau vit voi'.split(' ');
  function veGhe() {
    const minh = nguoi()?.name, xong = !S.dien && S.pha === 'mo';
    const l = [...S.ds].filter(([t]) => t !== minh).sort((a, b) => b[1].dat - a[1].dat).slice(0, 6);
    $('lvGhe').innerHTML = Array.from({ length: 6 }, (_, i) => {
      if (!l[i]) return '<li class="trong"><i></i></li>';
      const [t, v] = l[i], net = xong && v.tra !== undefined ? v.tra - v.dat : null, ma = THU[[...t].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 997, 7) % THU.length];
      return `<li><img src="${anhDuong(ma)}" alt=""><span data-goc>${esc(t)}</span><b class="${net > 0 ? 'an' : ''}">${net === null ? v.dat ? gon(v.dat) : '–' : `${net > 0 ? '+' : ''}${gon2(net)}`}</b></li>`;
    }).join('');
  }
  function hoanVe() { if (S.ve) return; S.ve = requestAnimationFrame(() => { if (!S) return; S.ve = 0; veDs(); veO(); }); }
  function veDs() {
    chu('#lvN', NGU === 'en' ? `${S.n} seated` : `${S.n} người đang ngồi`); chu('#lvDem', S.n); veGhe();
    const minh = nguoi()?.name, l = [...S.ds].sort((a, b) => (b[0] === minh) - (a[0] === minh) || b[1].dat - a[1].dat), xong = !S.dien && S.pha === 'mo';
    $('lvDs').innerHTML = l.slice(0, 60).map(([t, v]) => { const net = xong && v.tra !== undefined ? v.tra - v.dat : null; return `<li class="${t === minh ? 'minh' : ''}"><span data-goc>${esc(t)}</span><b class="${net > 0 ? 'an' : ''}">${net === null ? v.dat ? gon(v.dat) : '–' : `${net > 0 ? '+' : ''}${gon2(net)}`}</b></li>`; }).join('') + (l.length > 60 ? `<li><span>+${l.length - 60}</span></li>` : '');
  }
  const gon2 = n => n < 0 ? '-' + gon(-n) : gon(n);
  function veO() {
    if (!S) return;
    const t = dangDat(), ban = {}, xong = S.kq && !S.dien && S.pha === 'mo', nhan = S.pha === 'dat' && !S.sap;
    for (const v of S.ds.values()) for (const k in v.cua) ban[k] = (ban[k] || 0) + v.cua[k];
    el('.lv-o').classList.toggle('dong', !nhan);
    document.querySelectorAll('.lvr [data-cua]').forEach(e => {
      const k = e.dataset.cua, x = e.querySelector('.lvo-x'), a = t[k] ? gon(t[k]) : '', b = ban[k] ? gon(ban[k]) : '', y = e.querySelector('.lvo-ban');
      if (x.textContent !== a) { x.textContent = a; x.dataset.s = t[k] >= 500 ? 3 : t[k] >= 100 ? 2 : t[k] >= 50 ? 1 : 0; }
      if (y.textContent !== b) y.textContent = b;
      e.classList.toggle('trung', !!xong && trung(S.id, k, S.kq));
    });
    document.querySelectorAll('.lvr [data-lvtab]').forEach(e => e.classList.toggle('co', Object.keys(t).some(k => SB[k].tab === e.dataset.lvtab)));
    chu('#lvTong', `Đặt ${fmt(tongO(t))}`); if (S.coToi) chu('#lvChip', fmt(conChip()));
    $('lvXoa').disabled = !nhan || !tongO(t); $('lvLai').disabled = !nhan || !S.truoc;
  }

  // ----- Mang chip vao ban va mang ve vi -----
  function moNap(dau) {
    const f = $('lvNap'), co = w.chip, l = [100, 500, 1000, 5000, 20000].filter(n => n <= co);
    // So goi y khong duoi muc it nhat cua ban khi vi du
    const itNhat = S.muc[0], goiY = Math.max(l.at(-1) > 1000 ? 1000 : l.at(-1) ?? co, co >= itNhat ? itNhat : 0);
    f.hidden = false;
    f.innerHTML = `<h3>Chip ở bàn</h3><p>Ví: <b>${fmt(co)}</b> · Ở bàn: <b>${fmt(S.toi.chip)}</b></p>${co >= 10 ? `<div class="lv-muc">${l.map(n => `<button type="button" data-so="${n}">${fmt(n)}</button>`).join('')}<button type="button" data-so="${co}">Tất cả</button></div>
      <label>Số chip mang vào<input id="lvSo" type="number" inputmode="numeric" min="1" max="${co}" step="1" value="${goiY}"></label><button class="lv-ok">Mang vào bàn</button>` : '<p>Ví đang hết chip.</p><button type="button" class="lv-ok" data-open="shop">Đổi chip</button>'}
      <div class="lv-hang">${S.toi.chip ? '<button type="button" id="lvRut">Mang hết về ví</button>' : ''}<button type="button" id="lvThoi">${dau ? 'Chỉ xem' : 'Đóng'}</button></div><p class="lv-loi" role="alert"></p><p class="lv-nho">Rời bàn thì chip còn lại tự về ví. Chip chỉ để chơi, không đổi ra tiền hay quà.</p><p class="lv-nho">Còn cược chưa mở thì chip ở lại bàn, lấy về bằng nút Mang về ví ở sảnh.</p>`;
    f.querySelectorAll('[data-so]').forEach(b => { b.onclick = () => chuyenVao(+b.dataset.so); });
    $('lvThoi').onclick = () => { f.hidden = true; doiMan = performance.now(); }; if ($('lvRut')) $('lvRut').onclick = () => chuyen('live/rut', {});
  }
  const chuyenVao = n => Number.isSafeInteger(n) && n > 0 && n <= w.chip ? chuyen('live/nap', { so: n }) : void (el('.lv-loi').textContent = `Nhập từ 1 đến ${fmt(w.chip)} chip`);
  async function chuyen(path, body) {
    const s = S, f = $('lvNap'); if (f.dataset.ban) return; f.dataset.ban = 1; f.inert = true;
    const r = await taiKhoan.chuyen(path, body); f.inert = false; delete f.dataset.ban;
    if (S !== s) return;
    if (r.ok) { s.toi.chip = r.live; if (!s.dien) veO(); f.hidden = true; doiMan = performance.now(); tinNhan(r.chip < 0 ? `Đã mang ${fmt(-r.chip)} chip vào bàn` : `Đã mang ${fmt(r.chip)} chip về ví`); }
    else { moNap(); el('.lv-loi').textContent = r.error; }
  }
})();
