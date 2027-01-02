// Chi ban DEV: man chon ban / phong cho moi tro (tru ban ca), va nut doi trong tro. Luat o dev/phongcuoc-luat.js; may chu tu choi cuoc ngoai phong o dev/phongcuoc.js.
// Vao phong thi hang chip (STAKES, chipsSanh, hop tu dat so) chi con muc cua phong; roi tro thi tra lai nhu cu.
// Tro ban (luoi.js, bosslon.js, xathan.js) doc muc dan qua window.mucSanh: vao sanh thi ham nay chi tra muc cua sanh do.
(() => {
  const L = window.PHONG_LUAT;
  if (!L || typeof PLAY !== 'object' || typeof STAKES === 'undefined') return;
  const dlg = $('dlg'), tro = new Set(L.TRO), KHO = 'omegavi_phong';
  let dang = null, goc = null, cho = null; // dang: { tro, p } dang ap vao hang chip
  let lanCuoi = {}; try { lanCuoi = JSON.parse(localStorage.getItem(KHO)) || {}; } catch {}
  // Phong dang chon cua tung tro: nho ca khi tai lai trang, de van do vao lai dung ban
  let chon = {}; try { chon = JSON.parse(localStorage.getItem(KHO + '_chon')) || {}; } catch {}
  const boQua = () => window.boPhong === true || (() => { try { return localStorage.getItem('omegavi_bophong') === '1'; } catch { return false; } })(); // duong bo qua cho test
  const nguoi = () => document.documentElement?.dataset?.api !== undefined && window.taiKhoan?.nguoi?.();
  const tenTro = id => GAMES.find(g => g.id === id)?.name ?? '';
  const bai = id => L.BAI.includes(id), ca = id => L.CA.includes(id);
  const msGoc = window.mucSanh; // muc quan tri dat, chua khoa theo sanh
  window.mucSanh = id => dang?.tro === id && ca(id) ? [{ id: 'phong', ten: dang.p.ten, muc: [...dang.p.muc] }] : msGoc?.(id);
  // Xa Than va Boss Lon dat lop rieng cho hop thoai thay cho g-<tro>
  const LOP = { xathan: 'xth-dlg', bosslon: 'bsl-dlg' }, dangMo = id => dlg.open && dlg.classList.contains(LOP[id] ?? 'g-' + id);
  const nhan = (id, m) => id === 'texas' ? `${gonMuc(Math.floor(m / 2))}/${gonMuc(m)}` : gonMuc(m); // Texas: mu nho / mu lon
  const khoang = p => p.it === p.toi ? nhan(dang?.tro, p.it) : `${gonMuc(p.it)} – ${gonMuc(p.toi)}`;

  // ----- Ap phong vao hang chip -----
  function ap(id, p) {
    tra();
    if (ca(id)) { dang = { tro: id, p }; return; } // tro ban khong dung hang chip chung
    goc = { stake, tuMuc, ds: [...STAKES] };
    STAKES.splice(0, STAKES.length, ...p.muc);
    if (!(stake >= p.it && stake <= p.toi && (p.thang || p.muc.includes(stake)))) stake = p.muc[0];
    tuMuc = STAKES.includes(stake) ? 0 : stake;
    dang = { tro: id, p };
  }
  function tra() {
    if (!dang) return;
    if (ca(dang.tro)) { dang = null; return; }
    STAKES.splice(0, STAKES.length, ...goc.ds);
    nhoMuc(goc.stake); stake = goc.stake; tuMuc = goc.tuMuc; dang = null;
  }
  const hang = p => `<div class="chips">${p.muc.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${gonMuc(s)}</button>`).join('')}</div>`;
  const cs0 = chipsSanh; chipsSanh = id => dang?.tro === id && !dang.p.thang ? hang(dang.p) : cs0(id); // phong chia tu muc co san: khong co nut tu dat
  const hc0 = hoiCuoc; hoiCuoc = (dau, co, xong, it = CUOC_MIN, toi = CUOC_MAX) => dang && dlg.classList.contains('g-' + dang.tro) ? hc0(dau, co, xong, Math.max(it, dang.p.it), Math.min(toi, dang.p.toi)) : hc0(dau, co, xong, it, toi);
  // Ban chung (dev/banchung.js) lay hang chip theo day thay cho muc ban
  window.phongCuoc = { muc: id => dang?.tro === id ? [dang.p.it, dang.p.toi] : undefined, them: id => tro.add(id), chon: moBang };

  // ----- Vao, roi tro -----
  const leave0 = leave; leave = () => { leave0(); tra(); nut(); if (cho) ap(cho.tro, cho.p); };
  const play0 = play;
  play = id => {
    const g = GAMES.find(x => x.id === id);
    if (!tro.has(id) || !g) return play0(id);
    // Phong da nho ma bang muc da doi (them sanh Giua, quan tri doi muc): bo, chon lai
    if (ca(id) && chon[id] && !dsTai(id).some(x => x.muc.join() === chon[id].muc?.join())) delete chon[id];
    const lai = dangMo(id), dang0 = !ca(id) && w.live[id] && !w.live[id].done; // tro ban: me do van giu, sanh nao ban tiep cung duoc nen cu vao la chon sanh
    if (dang0 && !chon[id]) { const v = w.live[id], m = v.gia ?? v.muc ?? v.bet; const p = m && dsTai(id).find(x => m >= x.it && m <= x.toi); if (p) chon[id] = p; } // van do ma khong con nho: ban hop voi muc cua van
    cho = id !== 'luoi' && chon[id] && (lai || dang0) && !boQua() ? { tro: id, p: chon[id] } : null; // Me Luoi Day: ve lai la hien ba cua, bam cua moi khoa // ve lai (doi muc tra, doi phong) hay van con do: giu phong
    try { play0(id); } finally { cho = null; }
    if (!dangMo(id)) return;
    nut();
    if (id !== 'luoi' && !lai && !dang0 && canPlay(g) && !boQua()) moBang(id, true); // Me Luoi Day co man ba cua rieng (dev/chuga.js)
  };

  // ----- Nut doi phong trong tro -----
  const the = document.createElement('button'); the.type = 'button'; the.id = 'pcNut'; the.hidden = true; dlg.prepend(the);
  function nut() {
    the.hidden = !dang;
    if (!dang) return;
    the.dataset.p = dang.p.id;
    const ten = bai(dang.tro) ? 'Bàn' : ca(dang.tro) ? 'Sảnh' : dang.p.ten;
    the.innerHTML = `<i aria-hidden="true"></i><span>${ten}</span><b>${khoang(dang.p)}</b><em aria-hidden="true">⇄</em>`;
    the.setAttribute('aria-label', bai(dang.tro) ? `Đổi bàn. Đang ở mức ${khoang(dang.p)} chip` : `Đổi phòng. Đang ở phòng ${dang.p.ten}, cược ${khoang(dang.p)} chip`);
  }
  const bao = t => { let e = document.querySelector('#body .msg'); if (!e) { e = document.createElement('p'); e.className = 'msg'; $('body').append(e); } e.textContent = t; };
  the.onclick = () => {
    const id = dang?.tro; if (!id || $('body').inert) return;
    // Dang giua van (choi rieng, hay dang ngoi o ban choi chung) thi khong doi
    if (!ca(id) && w.live[id] && !w.live[id].done || dlg.classList.contains('pb') && !$('pb-vao') && window.phongChung?.dang()) return bao('Chơi xong ván rồi hãy đổi phòng.');
    if (id === 'luoi') return play(id); // ve lai ba cua (me do duoc keo luoi khi roi ban)
    if (ca(id)) play(id); // tro ban: dung sung va chot loat dan dang cho o sanh cu truoc khi chon sanh moi
    moBang(id, false);
  };

  // ----- Man chon phong -----
  const dsTai = id => { const d = msGoc?.(id); return L.phong(id, { rieng: d?.flatMap(s => s.muc), sanhCa: d, SANH, chung: !!nguoi() }); };
  async function ds(id) {
    if (nguoi()) try { const r = await fetch('/api/phongcuoc?tro=' + id, { signal: AbortSignal.timeout(6000) }); if (r.ok) return (await r.json()).phong; } catch {}
    return dsTai(id);
  }
  // Hinh dai dien dong: dai luoi 6 cot (vong dung yen roi 14 khung dien khi bam), doi background-position nen nhe may
  // Vong dung yen 22 khung; rieng Tha Bi 36 khung (bi quay du vong, bi roi lien mach) nen dai co 9 hang
  const DIEN = 14, yen = av => av.startsWith('thabi-') ? 36 : 22, soHang = av => Math.ceil((yen(av) + DIEN) / 6), tinh = () => !!(window.still?.() || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hinh = av => `<i class="pc-av" data-av="${av}" aria-hidden="true" style="background-image:url(dev/chuga/ban/${av}.webp);background-size:600% ${soHang(av)}00%"></i>`;
  const ve = (e, k) => { e.dataset.k = k; e.style.backgroundPosition = `${k % 6 * 20}% ${Math.floor(k / 6) * 100 / (soHang(e.dataset.av) - 1)}%`; };
  let nhipId = 0, nhip = 0, dienDang = null;
  const chayNhip = () => {
    clearInterval(nhipId); nhipId = 0;
    if (!tinh()) nhipId = setInterval(() => { if (document.hidden) return; nhip++; document.querySelectorAll('.pc-av:not([data-dien])').forEach((e, i) => ve(e, (nhip + i * 5) % yen(e.dataset.av))); }, 70);
  };
  // Dien 14 khung (~0,6 giay) roi vao; cham lan nua (hay Enter) thi bo qua
  const dien = e => !e || tinh() ? Promise.resolve() : new Promise(xong => {
    let k = yen(e.dataset.av); const het_ = k + DIEN; e.dataset.dien = 1; e.closest('button')?.classList.add('pc-chon'); ve(e, k);
    const het = () => { clearInterval(t); dienDang = null; xong(); };
    const t = setInterval(() => { if (++k >= het_) het(); else ve(e, k); }, 45);
    dienDang = { het };
  });
  const hop = document.createElement('dialog'); hop.id = 'pcHop'; hop.setAttribute('aria-labelledby', 'pcTen'); document.body.append(hop);
  let luot = 0, batBuoc = false;
  const dong = () => { luot++; clearInterval(nhipId); nhipId = 0; dienDang?.het(); if (hop.open) hop.close(); };
  hop.addEventListener('click', e => { if (dienDang) { e.preventDefault(); e.stopPropagation(); dienDang.het(); } }, true);
  const thoat = () => { const b = batBuoc; dong(); if (b && dlg.open) dlg.close(); }; // chua chon phong luc vao: ve sanh
  const veSanh = () => { dong(); if (dlg.open) dlg.close(); };
  hop.addEventListener('cancel', e => { e.preventDefault(); thoat(); });
  dlg.addEventListener('close', () => { if (!dlg.open) dong(); });
  async function moBang(id, bb) {
    const l = ++luot; batBuoc = bb;
    hop.className = window.still?.() ? 'tinh' : '';
    hop.innerHTML = `<div class="pc-khung"><header><button type="button" class="pc-ve" aria-label="Về sảnh chính">‹ <span>Sảnh chính</span></button><p>${tenTro(id)}</p><h2 id="pcTen">${bai(id) ? 'Chọn mức cược' : L.nhom(id).ten}</h2><span>Chip: <b>${fmt(w.chip)}</b></span><button type="button" class="pc-x" aria-label="${bb ? 'Về sảnh' : 'Đóng'}">×</button></header><div class="pc-ds" aria-busy="true"></div><p class="pc-loi" role="alert"></p>${bai(id) ? '<div class="pc-nut"><button type="button" id="pcVao" disabled>Vào bàn</button><button type="button" id="pcNgay" disabled>Chơi ngay</button></div>' : ''}</div>`;
    hop.classList.toggle('pc-bai', bai(id));
    hop.querySelector('.pc-x').onclick = thoat;
    hop.querySelector('.pc-ve').onclick = veSanh;
    if (!hop.open) hop.showModal();
    chayNhip();
    const phong = await ds(id);
    if (l !== luot) return;
    const o = hop.querySelector('.pc-ds'), truoc = chon[id]?.id ?? lanCuoi[id];
    o.removeAttribute('aria-busy'); o.style.setProperty('--n', phong.length);
    if (bai(id)) return luoiBan(id, phong, truoc, l, o);
    o.innerHTML = phong.map((p, i) => {
      const khoa = w.chip < p.can;
      return `<button type="button" class="pc-the ${p.id === truoc ? 'truoc' : ''}" data-p="${p.id}" style="--i:${i}" ${khoa ? 'aria-disabled="true"' : ''}>
        <span class="pc-hinh">${hinh(p.av)}</span><span class="pc-chu"><strong>${p.ten}</strong>
        <span class="pc-muc"><small>Cược tối thiểu</small><b>${fmt(p.it)}</b></span><span class="pc-muc"><small>Cược tối đa</small><b>${fmt(p.toi)}</b></span>
        <span class="pc-can">${khoa ? '🔒 ' : ''}Cần ${fmt(p.can)} chip</span></span></button>`;
    }).join('');
    o.querySelectorAll('.pc-the').forEach((b, i) => { b.onclick = () => vao(id, phong[i], l); });
    (o.querySelector('.truoc:not([aria-disabled])') ?? o.querySelector('.pc-the:not([aria-disabled])'))?.focus({ preventScroll: true });
  }
  // Tro bai: luoi muc cuoc. Moi o: muc, chip toi thieu de vao, so nguoi that dang ngoi (ban mot nguoi thi ghi ro la ban rieng)
  function luoiBan(id, phong, truoc, l, o) {
    const duoc = phong.filter(p => w.chip >= p.can);
    let chonO = duoc.find(p => p.id === truoc) ?? duoc[0];
    o.innerHTML = phong.map((p, i) => `<button type="button" class="pc-o" data-p="${p.id}" style="--i:${i}" aria-pressed="${p === chonO}" ${w.chip < p.can ? 'aria-disabled="true"' : ''}>
      ${hinh(p.av)}<span class="pc-gia"><i aria-hidden="true"></i><b>${nhan(id, p.it)}</b></span><span class="pc-can">${w.chip < p.can ? '🔒 ' : ''}Vào bàn từ ${gonMuc(p.can)}</span>
      <span class="pc-nguoi">${p.nguoi !== undefined ? `${fmt(p.nguoi)} người đang chơi` : L.DOI_KHANG.includes(id) && nguoi() ? '' : 'Bàn riêng với máy'}</span></button>`).join('');
    const vaoNut = $('pcVao'), ngay = $('pcNgay');
    vaoNut.disabled = !chonO; ngay.disabled = !duoc.length;
    o.querySelectorAll('.pc-o').forEach((b, i) => { b.onclick = () => {
      const p = phong[i];
      if (w.chip < p.can) { hop.querySelector('.pc-loi').textContent = `Cần ít nhất ${fmt(p.can)} chip để vào bàn này.`; return; }
      chonO = p; vaoNut.disabled = false; hop.querySelector('.pc-loi').textContent = '';
      o.querySelectorAll('.pc-o').forEach(x => x.setAttribute('aria-pressed', x === b));
      vao(id, p, l);
    }; });
    vaoNut.onclick = () => chonO && vao(id, chonO, l);
    // Choi ngay: ban dang dong nguoi nhat trong so vao duoc; khong ai thi muc dang chon
    ngay.onclick = () => { const dong = [...duoc].sort((a, b) => (b.nguoi ?? 0) - (a.nguoi ?? 0))[0]; vao(id, dong?.nguoi ? dong : chonO ?? duoc[0], l); };
    (chonO ? vaoNut : o.querySelector('.pc-o'))?.focus({ preventScroll: true });
  }
  // Phong choi chung: man cho cua tro vua ve xong thi ngoi luon
  function ngoiBan(id, lan = 0) {
    if (dang?.tro !== id || !dlg.open || !L.DOI_KHANG.includes(id) || !nguoi() || !dlg.classList.contains('g-' + id)) return;
    const b = $('pb-vao');
    if (b && !b.disabled) return b.click();
    if (lan < 30) setTimeout(() => ngoiBan(id, lan + 1), 150);
  }
  let dangVao = false;
  async function vao(id, p, l) {
    const loi = hop.querySelector('.pc-loi');
    if (l !== luot || dangVao) return;
    if (w.chip < p.can) { loi.textContent = `Cần ít nhất ${fmt(p.can)} chip để vào.`; return; }
    dangVao = true;
    const o = hop.querySelector(`[data-p="${p.id}"] .pc-av`), xem = dien(o);
    let sai = '';
    try {
      if (nguoi()) {
        let r; try { r = await fetch('/api/phongcuoc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tro: id, phong: p.id }), signal: AbortSignal.timeout(6000) }); } catch {}
        if (!r?.ok) sai = r ? (await r.json().catch(() => ({}))).error || 'Không vào được phòng.' : 'Không nối được máy chủ';
      }
      if (!sai) await xem;
    } finally { dangVao = false; }
    if (l !== luot) return;
    if (sai) { dienDang?.het(); if (o) { delete o.dataset.dien; o.closest('button').classList.remove('pc-chon'); } loi.textContent = sai; return; }
    chon[id] = p; lanCuoi[id] = p.id; try { localStorage.setItem(KHO, JSON.stringify(lanCuoi)); localStorage.setItem(KHO + '_chon', JSON.stringify(chon)); } catch {}
    dong(); window.sfx?.('chip');
    if (dangMo(id)) { play(id); setTimeout(() => ngoiBan(id), 150); } // ve lai tro voi hang chip cua phong
  }

  // Man chon sanh Me Luoi Day (ba cua cua dev/chuga.js): hinh trum thanh dai dong, bam thi dien roi moi vao; cham lan nua bo qua. Vao cua nao khoa muc dan cua cua do
  let quaCua = null; // cua da dien xong: cho cu bam di tiep
  const veSanhCa = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cg-ve'; b.setAttribute('aria-label', 'Về sảnh chính'); b.innerHTML = '‹ <span>Sảnh chính</span>'; b.onclick = e => { e.stopPropagation(); veSanh(); }; return b; };
  if (window.MutationObserver) new MutationObserver(() => {
    const sanhCa = document.querySelector('#body .cg-sanh');
    if (!sanhCa) { if (!hop.open && nhipId) { clearInterval(nhipId); nhipId = 0; dienDang?.het(); } return; }
    if (!sanhCa.querySelector('.cg-ve')) sanhCa.append(veSanhCa());
    sanhCa.querySelectorAll('.cg-trum img').forEach(i => { const t = +(i.parentNode.className.match(/t(\d)/)?.[1] ?? 0); i.parentNode.setAttribute('aria-label', i.alt); i.parentNode.setAttribute('role', 'img'); i.outerHTML = hinh(L.PHONG.luoi[1][t][0]); });
    if (!nhipId) chayNhip();
  }).observe($('body'), { childList: true, subtree: true });
  // Khoa theo cua da bam: bao may chu, an o doi sanh cu trong ban
  async function khoaCua(i) {
    const p = dsTai('luoi')[i]; if (!p) return;
    if (nguoi()) {
      let r; try { r = await fetch('/api/phongcuoc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tro: 'luoi', phong: p.id }), signal: AbortSignal.timeout(6000) }); } catch {}
      if (!r?.ok) return;
    }
    chon.luoi = p; ap('luoi', p);
  }
  document.addEventListener('click', e => {
    if (!e.target.closest?.('#body .cg-sanh') || e.target.closest('.cg-ve')) return;
    const b = e.target.closest('[data-cua]');
    if (b && b === quaCua) { quaCua = null; return; }
    if (!b && !dienDang || boQua()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (dienDang) return dienDang.het();
    Promise.all([dien(b.querySelector('.pc-av')), khoaCua(+b.dataset.cua)]).then(() => { if (b.isConnected) { quaCua = b; b.click(); nut(); } });
  }, true);

  // Tro nhieu cua choi mot minh: tong moi van khong qua muc toi da cua phong (ban chung va may chu tu kiem rieng). [cua dang dat, nut them cua, nut mo van]
  const CUA = {
    xocdia: [() => xdBets, '[data-xd]', '#shake'], baucua: [() => bets, '[data-bc]', '#shake'], sicbo: [() => sbBets, '[data-sb]', '#sbshake'],
    ...Object.fromEntries(['roulette', 'longho', 'baccarat'].map(id => [id, [() => bnBets[id], '[data-bn]', '#bnGo']])),
  };
  document.addEventListener('click', e => {
    if (!dang || !Object.hasOwn(CUA, dang.tro) || dlg.classList.contains('bc-chung')) return;
    const [lay, dat, mo] = CUA[dang.tro], them = e.target.closest?.('#body ' + dat), di = e.target.closest?.(mo);
    if (!them && !di) return;
    const cua = lay() ?? {};
    if (them ? Object.values(cua).reduce((a, b) => a + b, stake) <= dang.p.toi : L.hop(dang.p, { cua })) return;
    e.preventDefault(); e.stopImmediatePropagation(); bao(L.cau(dang.p));
  }, true);
  // Sanh phong choi chung ve muc ban tu may chu: an muc ngoai phong, dang chon muc an thi chuyen sang muc dau cua phong
  if (window.MutationObserver) new MutationObserver(() => {
    if (!dang || !L.DOI_KHANG.includes(dang.tro) || !$('pb-vao')) return;
    const nutMuc = [...document.querySelectorAll('#body [data-stake]:not([data-tu]), #body [data-mu]')], trong = nutMuc.filter(b => { const n = +(b.dataset.stake ?? b.dataset.mu), ok = n >= dang.p.it && n <= dang.p.toi; if (b.hidden === ok) b.hidden = !ok; return ok; });
    if (trong.length && !trong.some(b => b.getAttribute('aria-pressed') === 'true')) trong[0].click();
  }).observe($('body'), { childList: true, subtree: true });

  const css = document.createElement('style');
  css.textContent = `
.pc-av{display:block;width:min(100%,34vh);aspect-ratio:1;margin:0 auto;background-size:600% 600%;background-repeat:no-repeat;pointer-events:none}
.cg-trum .pc-av{position:absolute;left:50%;top:50%;width:auto;height:112%;max-width:112%;transform:translate(-50%,-50%);filter:drop-shadow(0 6px 10px #000a)}
#pcNut{position:absolute;left:100px;top:11px;z-index:31;display:flex;align-items:center;gap:6px;height:40px;max-width:calc(100% - 120px);margin:0;padding:0 10px;border-radius:20px;border:1px solid #e8c26a;background:linear-gradient(180deg,#241608f2,#0b0704f2);color:#f7e3ae;font:600 12px/1 system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 10px #000a,inset 0 1px 0 #ffe9b040;cursor:pointer}
#pcNut[hidden]{display:none}#dlg:has(.cg-sanh)>#pcNut{display:none}
#dlg.lu-tro:has(#pcNut:not([hidden])) #lu-sanh{display:none}
#pcHop .pc-ve,.cg-ve{position:absolute;left:0;top:4px;z-index:3;display:flex;align-items:center;gap:6px;min-width:44px;height:44px;margin:0;padding:0 12px;border-radius:22px;border:1px solid #e8c26a88;background:#000a;color:#f7e3ae;font:700 14px/1 system-ui,sans-serif;white-space:nowrap;cursor:pointer}
.cg-ve{left:8px;top:8px}#pcHop .pc-ve:focus-visible,.cg-ve:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media(max-width:700px){#pcHop .pc-ve span{display:none}#pcHop .pc-ve{justify-content:center;width:44px;padding:0;font-size:24px}}#pcNut i{width:10px;height:10px;border-radius:50%;background:var(--m);box-shadow:0 0 8px var(--m)}#pcNut b{color:#fff}#pcNut em{font-style:normal;font-size:14px;opacity:.8}
/* man hep: the mep trai, khong de len ten tro, nut Xem thu, nut chat */
@media(max-width:560px){#pcNut{left:0;top:104px;flex-direction:column;justify-content:center;gap:5px;width:22px;height:84px;padding:4px 0;border-left:0;border-radius:0 11px 11px 0;font-size:11px}#pcNut b{display:none}#pcNut span{writing-mode:vertical-rl;transform:rotate(180deg)}}
.g-texas #pcNut{left:0;top:104px;flex-direction:column;justify-content:center;gap:5px;width:22px;height:84px;padding:4px 0;border-left:0;border-radius:0 11px 11px 0;font-size:11px}.g-texas #pcNut b{display:none}.g-texas #pcNut span{writing-mode:vertical-rl;transform:rotate(180deg)}
@media(max-width:560px){:is(.g-denlong,.g-trungthu,.g-caoboi,.g-movang,.g-rongbien,.g-xuongkeo) #pcNut{top:190px}}
[data-p=tapsu]{--m:#e0975c}[data-p=thuong]{--m:#35d9a0}[data-p=caothu]{--m:#ffc53d}[data-p=daigia]{--m:#ff4f8b}
#pcHop{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;color:#f6ead0;background:radial-gradient(120% 80% at 50% 0%,#2a1c3cf7,#08060df9 70%);overflow:auto;font-family:system-ui,sans-serif}
#pcHop{border-radius:0}#pcHop::backdrop{background:#000c}
#pcHop .pc-khung{min-height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:12px;max-width:1200px;margin:0 auto;padding:12px}
#pcHop header{position:relative;text-align:center;padding:0 150px}#pcHop header p{margin:0;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#c9a75a}
#pcHop h2{margin:2px 0;font-size:clamp(24px,3.4vw,38px);font-weight:800;letter-spacing:.04em;background:linear-gradient(180deg,#fff6d8,#e2ac3c);-webkit-background-clip:text;background-clip:text;color:transparent}
#pcHop header span{font-size:13px;opacity:.85}
#pcHop .pc-x{position:absolute;right:0;top:4px;width:44px;height:44px;border-radius:50%;border:1px solid #e8c26a88;background:#0008;color:#f7e3ae;font-size:26px;line-height:1;cursor:pointer}
#pcHop .pc-ds{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:16px;min-height:200px}
#pcHop .pc-the{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;margin:0;padding:14px 12px 16px;border-radius:20px;border:1.5px solid var(--m);background:linear-gradient(170deg,color-mix(in srgb,var(--m) 30%,#140e1c),#120c18 55%,#080509);color:inherit;font:inherit;cursor:pointer;box-shadow:0 0 22px color-mix(in srgb,var(--m) 32%,transparent),inset 0 1px 0 #ffffff30;animation:pc-vao .34s cubic-bezier(.2,.9,.3,1.15) both;animation-delay:calc(var(--i)*55ms);transition:transform .16s,box-shadow .16s}
#pcHop .pc-the::after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:34%;background:linear-gradient(90deg,transparent,#fff2,transparent);transform:skewX(-18deg);animation:pc-luot 3.6s ease-in-out infinite;animation-delay:calc(var(--i)*.45s);pointer-events:none}
#pcHop .pc-the:hover,#pcHop .pc-the:focus-visible{transform:translateY(-4px);box-shadow:0 0 38px color-mix(in srgb,var(--m) 60%,transparent),inset 0 1px 0 #ffffff50;outline:2px solid #fff6da;outline-offset:2px}
#pcHop .pc-the:active{transform:scale(.98)}#pcHop .pc-the[aria-disabled]{filter:grayscale(.75) brightness(.7)}
#pcHop .pc-hinh{display:block;width:100%}
#pcHop .pc-av{width:min(100%,34vh)}
#pcHop .pc-o .pc-av{width:min(100%,19vh,150px)}
#pcHop .pc-chon{z-index:2;border-color:#fff!important;box-shadow:0 0 44px var(--m,#ffc53d)!important;animation:none;transform:scale(1.03)}
#pcHop .pc-chu{display:flex;flex-direction:column;align-items:stretch;gap:6px;width:100%;text-align:center}
#pcHop strong{font-size:clamp(19px,2vw,26px);color:#fff;text-shadow:0 0 14px var(--m)}
#pcHop .pc-muc{display:flex;justify-content:space-between;align-items:baseline;gap:6px;padding:6px 10px;border-radius:10px;background:#0007}#pcHop .pc-muc small{font-size:12px;color:#d9c9a4}#pcHop .pc-muc b{font-size:clamp(15px,1.5vw,19px);color:#ffe18a;font-variant-numeric:tabular-nums}
#pcHop .pc-can{font-size:12px;color:#cfc3dc}
#pcHop .truoc{border-width:2.5px}
#pcHop.pc-bai{background:radial-gradient(130% 90% at 50% 0%,#5a1230f7,#16040cfa 72%)}
#pcHop.pc-bai .pc-khung{justify-content:flex-start;max-width:860px;gap:10px}
#pcHop.pc-bai .pc-ds{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:auto 0;min-height:0}
#pcHop .pc-o{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;margin:0;padding:8px;border-radius:18px;border:1px solid #e8c26a55;background:linear-gradient(180deg,#3a1022d9,#19050dd9);color:inherit;font:inherit;cursor:pointer;animation:pc-vao .3s ease-out both;animation-delay:calc(var(--i)*30ms);transition:box-shadow .15s,border-color .15s}
#pcHop .pc-gia{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:7px 4px;border-radius:30px;border:1.5px solid #f4d488;background:linear-gradient(180deg,#8a6326,#3d2608 55%,#6b4a15);box-shadow:inset 0 1px 0 #fff6,0 3px 8px #0008}
#pcHop .pc-gia i{width:20px;height:20px;border-radius:50%;border:3px dashed #fff3c8;background:#c7364f;box-sizing:border-box}
#pcHop .pc-gia b{font-size:clamp(18px,2.2vw,24px);color:#fff4cf;text-shadow:0 1px 2px #000;font-variant-numeric:tabular-nums}
#pcHop .pc-nguoi{font-size:12px;color:#f0b9d0;min-height:1.2em}
#pcHop .pc-o[aria-pressed=true]{border-color:#ffe9a0;box-shadow:0 0 0 2px #ffe9a0,0 0 24px #ffc53d88}
#pcHop .pc-o:focus-visible,#pcHop .pc-nut button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#pcHop .pc-o[aria-disabled]{filter:grayscale(.8) brightness(.65)}
#pcHop .pc-nut{position:sticky;bottom:0;display:flex;justify-content:center;gap:12px;padding:6px 0}
#pcHop .pc-nut button{flex:1;max-width:240px;height:50px;border-radius:26px;border:1.5px solid #ffe9a0;font:800 17px system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;color:#3a1c00;background:linear-gradient(180deg,#ffeaa6,#e8a21e 60%,#c47d0c);box-shadow:0 4px 14px #000a,inset 0 1px 0 #fff8}
#pcHop .pc-nut #pcNgay{color:#fff;background:linear-gradient(180deg,#e0679a,#9c1c56 60%,#70103c)}
#pcHop .pc-nut button:disabled{opacity:.45}
@media(max-width:700px) and (orientation:portrait){#pcHop.pc-bai .pc-ds{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0}#pcHop .pc-o{padding:6px}}
@media(max-height:500px){#pcHop.pc-bai .pc-ds{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}#pcHop .pc-nut button{height:40px}}
#pcHop .pc-loi{min-height:1.3em;margin:0;text-align:center;color:#ffb1a8;font-weight:700}
@keyframes pc-vao{from{opacity:0;transform:translateY(22px) scale(.95)}}@keyframes pc-luot{0%,55%{left:-60%}100%{left:140%}}
@media(max-width:700px) and (orientation:portrait){#pcHop header{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 10px;padding:0 52px;text-align:left}#pcHop header p{font-size:11px;letter-spacing:.1em}#pcHop h2{order:-1;width:100%;font-size:24px;white-space:nowrap}#pcHop .pc-khung{justify-content:flex-start;gap:8px;padding:10px}#pcHop .pc-ds{grid-template-columns:1fr;gap:10px}
#pcHop .pc-the{flex-direction:row;gap:10px;padding:10px;border-radius:16px}#pcHop .pc-hinh{flex:0 0 40%}#pcHop .pc-chu{gap:4px}#pcHop .pc-muc{padding:4px 8px}}
@media(max-height:500px){#pcHop .pc-khung{gap:4px;padding:6px 10px}#pcHop h2{font-size:20px}#pcHop header p{display:none}#pcHop .pc-the{padding:8px;gap:3px}#pcHop .pc-av{width:min(100%,32vh)}#pcHop .pc-o .pc-av{width:min(100%,17vh)}#pcHop .pc-muc{padding:2px 8px}}
#pcHop.tinh *,#pcHop.tinh *::after{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){#pcHop *,#pcHop *::after{animation:none!important;transition:none!important}}`;
  document.head.append(css);
})();
