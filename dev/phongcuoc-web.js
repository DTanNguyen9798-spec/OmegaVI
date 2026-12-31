// Chi ban DEV: man chon muc cuoc (tro bai) va chon phong (Xoc Dia), va nut doi trong tro. Tro khac vao thang. Luat o dev/phongcuoc-luat.js; may chu tu choi cuoc ngoai phong o dev/phongcuoc.js.
// Vao phong thi hang chip (STAKES, chipsSanh, hop tu dat so) chi con muc cua phong; roi tro thi tra lai nhu cu.
(() => {
  const L = window.PHONG_LUAT;
  if (!L || typeof PLAY !== 'object' || typeof STAKES === 'undefined') return;
  const dlg = $('dlg'), tro = new Set(L.TRO), KHO = 'omegavi_phong';
  let chon = {}; // tro -> phong dang chon (ca phien)
  let dang = null, goc = null, cho = null; // dang: { tro, p } dang ap vao hang chip
  let lanCuoi = {}; try { lanCuoi = JSON.parse(localStorage.getItem(KHO)) || {}; } catch {}
  const nguoi = () => document.documentElement?.dataset?.api !== undefined && window.taiKhoan?.nguoi?.();
  const tenTro = id => GAMES.find(g => g.id === id)?.name ?? '';
  const bai = id => L.BAI.includes(id);
  const nhan = (id, m) => id === 'texas' ? `${gonMuc(Math.floor(m / 2))}/${gonMuc(m)}` : gonMuc(m); // Texas: mu nho / mu lon
  const khoang = p => p.it === p.toi ? nhan(dang?.tro, p.it) : `${gonMuc(p.it)} – ${gonMuc(p.toi)}`;

  // ----- Ap phong vao hang chip -----
  function ap(id, p) {
    tra();
    goc = { stake, tuMuc, ds: [...STAKES] };
    STAKES.splice(0, STAKES.length, ...p.muc);
    if (!(stake >= p.it && stake <= p.toi && (p.thang || p.muc.includes(stake)))) stake = p.muc[0];
    tuMuc = STAKES.includes(stake) ? 0 : stake;
    dang = { tro: id, p };
  }
  function tra() {
    if (!dang) return;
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
    const lai = dlg.open && dlg.classList.contains('g-' + id), dang0 = w.live[id] && !w.live[id].done;
    cho = chon[id] && (lai || dang0) ? { tro: id, p: chon[id] } : null; // ve lai (doi muc tra, doi phong) hay van con do: giu phong
    try { play0(id); } finally { cho = null; }
    if (!dlg.open || !dlg.classList.contains('g-' + id)) return;
    nut();
    if (!lai && !dang0 && canPlay(g)) moBang(id, true);
  };

  // ----- Nut doi phong trong tro -----
  const the = document.createElement('button'); the.type = 'button'; the.id = 'pcNut'; the.hidden = true; dlg.prepend(the);
  function nut() {
    the.hidden = !dang;
    if (!dang) return;
    the.dataset.p = dang.p.id;
    const ten = bai(dang.tro) ? 'Bàn' : dang.p.ten;
    the.innerHTML = `<i aria-hidden="true"></i><span>${ten}</span><b>${khoang(dang.p)}</b><em aria-hidden="true">⇄</em>`;
    the.setAttribute('aria-label', bai(dang.tro) ? `Đổi bàn. Đang ở mức ${khoang(dang.p)} chip` : `Đổi phòng. Đang ở phòng ${dang.p.ten}, cược ${khoang(dang.p)} chip`);
  }
  const bao = t => { let e = document.querySelector('#body .msg'); if (!e) { e = document.createElement('p'); e.className = 'msg'; $('body').append(e); } e.textContent = t; };
  the.onclick = () => {
    const id = dang?.tro; if (!id || $('body').inert) return;
    // Dang giua van (choi rieng, hay dang ngoi o ban choi chung) thi khong doi
    if (w.live[id] && !w.live[id].done || dlg.classList.contains('pb') && !$('pb-vao') && window.phongChung?.dang()) return bao('Chơi xong ván rồi hãy đổi phòng.');
    moBang(id, false);
  };

  // ----- Man chon phong -----
  async function ds(id) {
    if (nguoi()) try { const r = await fetch('/api/phongcuoc?tro=' + id, { signal: AbortSignal.timeout(6000) }); if (r.ok) return (await r.json()).phong; } catch {}
    return L.phong(id, { rieng: window.mucSanh?.(id)?.flatMap(s => s.muc), SANH, chung: !!nguoi() });
  }
  const hop = document.createElement('dialog'); hop.id = 'pcHop'; hop.setAttribute('aria-labelledby', 'pcTen'); document.body.append(hop);
  let luot = 0, batBuoc = false;
  const dong = () => { luot++; if (hop.open) hop.close(); };
  const thoat = () => { const b = batBuoc; dong(); if (b && dlg.open) dlg.close(); }; // chua chon phong luc vao: ve sanh
  hop.addEventListener('cancel', e => { e.preventDefault(); thoat(); });
  dlg.addEventListener('close', () => { if (!dlg.open) dong(); });
  async function moBang(id, bb) {
    const l = ++luot; batBuoc = bb;
    hop.className = window.still?.() ? 'tinh' : '';
    hop.innerHTML = `<div class="pc-khung"><header><p>${tenTro(id)}</p><h2 id="pcTen">${bai(id) ? 'Chọn mức cược' : 'Tứ Linh Hội'}</h2><span>Chip: <b>${fmt(w.chip)}</b></span><button type="button" class="pc-x" aria-label="${bb ? 'Về sảnh' : 'Đóng'}">×</button></header><div class="pc-ds" aria-busy="true"></div><p class="pc-loi" role="alert"></p>${bai(id) ? '<div class="pc-nut"><button type="button" id="pcVao" disabled>Vào bàn</button><button type="button" id="pcNgay" disabled>Chơi ngay</button></div>' : ''}</div>`;
    hop.classList.toggle('pc-bai', bai(id));
    hop.querySelector('.pc-x').onclick = thoat;
    if (!hop.open) hop.showModal();
    const phong = await ds(id);
    if (l !== luot) return;
    const o = hop.querySelector('.pc-ds'), truoc = chon[id]?.id ?? lanCuoi[id];
    o.removeAttribute('aria-busy'); o.style.setProperty('--n', phong.length);
    if (bai(id)) return luoiBan(id, phong, truoc, l, o);
    o.innerHTML = phong.map((p, i) => {
      const khoa = w.chip < p.can;
      return `<button type="button" class="pc-the ${p.id === truoc ? 'truoc' : ''}" data-p="${p.id}" style="--i:${i}" ${khoa ? 'aria-disabled="true"' : ''}>
        <span class="pc-hinh" aria-hidden="true">${hinh(p.id)}</span><span class="pc-chu"><strong>${p.ten}</strong>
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
      <span class="pc-gia"><i aria-hidden="true"></i><b>${nhan(id, p.it)}</b></span><span class="pc-can">${w.chip < p.can ? '🔒 ' : ''}Vào bàn từ ${gonMuc(p.can)}</span>
      <span class="pc-nguoi">${p.nguoi !== undefined ? `${fmt(p.nguoi)} người đang chơi` : L.DOI_KHANG.includes(id) && nguoi() ? '' : 'Bàn riêng với máy'}</span></button>`).join('');
    const vaoNut = $('pcVao'), ngay = $('pcNgay');
    vaoNut.disabled = !chonO; ngay.disabled = !duoc.length;
    o.querySelectorAll('.pc-o').forEach((b, i) => { b.onclick = () => {
      const p = phong[i];
      if (w.chip < p.can) { hop.querySelector('.pc-loi').textContent = `Cần ít nhất ${fmt(p.can)} chip để vào bàn này.`; return; }
      chonO = p; vaoNut.disabled = false; hop.querySelector('.pc-loi').textContent = '';
      o.querySelectorAll('.pc-o').forEach(x => x.setAttribute('aria-pressed', x === b));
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
  async function vao(id, p, l) {
    const loi = hop.querySelector('.pc-loi');
    if (l !== luot) return;
    if (w.chip < p.can) { loi.textContent = `Cần ít nhất ${fmt(p.can)} chip để vào.`; return; }
    if (nguoi()) {
      let r; try { r = await fetch('/api/phongcuoc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tro: id, phong: p.id }), signal: AbortSignal.timeout(6000) }); } catch {}
      if (l !== luot) return;
      if (!r?.ok) { loi.textContent = r ? (await r.json().catch(() => ({}))).error || 'Không vào được phòng.' : 'Không nối được máy chủ'; return; }
    }
    chon[id] = p; lanCuoi[id] = p.id; try { localStorage.setItem(KHO, JSON.stringify(lanCuoi)); } catch {}
    dong(); window.sfx?.('chip');
    if (dlg.open && dlg.classList.contains('g-' + id)) { play(id); setTimeout(() => ngoiBan(id), 150); } // ve lai tro voi hang chip cua phong
  }

  // Xoc Dia choi mot minh: tong moi van khong qua muc toi da (ban chung va may chu tu kiem rieng)
  const CUA = { xocdia: () => xdBets };
  document.addEventListener('click', e => {
    if (!dang || !Object.hasOwn(CUA, dang.tro) || dlg.classList.contains('bc-chung')) return;
    const them = e.target.closest?.('#body [data-xd]'), di = e.target.closest?.('#shake');
    if (!them && !di) return;
    const cua = CUA[dang.tro]() ?? {};
    if (them ? Object.values(cua).reduce((a, b) => a + b, stake) <= dang.p.toi : L.hop(dang.p, { cua })) return;
    e.preventDefault(); e.stopImmediatePropagation(); bao(L.cau(dang.p));
  }, true);
  // Sanh phong choi chung ve muc ban tu may chu: an muc ngoai phong, dang chon muc an thi chuyen sang muc dau cua phong
  if (window.MutationObserver) new MutationObserver(() => {
    if (!dang || !L.DOI_KHANG.includes(dang.tro) || !$('pb-vao')) return;
    const nutMuc = [...document.querySelectorAll('#body [data-stake]:not([data-tu]), #body [data-mu]')], trong = nutMuc.filter(b => { const n = +(b.dataset.stake ?? b.dataset.mu), ok = n >= dang.p.it && n <= dang.p.toi; if (b.hidden === ok) b.hidden = !ok; return ok; });
    if (trong.length && !trong.some(b => b.getAttribute('aria-pressed') === 'true')) trong[0].click();
  }).observe($('body'), { childList: true, subtree: true });

  // ----- Hinh tu ve: bon linh vat cua phong Xoc Dia (phuong lua, rua nuoc, ho trang, rong vang) -----
  function hinh(id) {
    const ANH = { tapsu: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'dev/chuga/linh-phuong-dung.webp' : 'dev/chuga/linh-phuong.webp', thuong: 'dev/chuga/linh-quy.webp', caothu: 'dev/chuga/linh-ho.webp', daigia: 'dev/chuga/linh-rong.webp' };
    if (ANH[id]) return `<img src="${ANH[id]}" alt="">`; // phuong: WebP dong dung tu dai tu the (nguon/phuong_dai.py)
    const k = ['tapsu', 'thuong', 'caothu', 'daigia'].indexOf(id), MAU = [['#ffd08a', '#e0421c', '#4a0c04'], ['#b9ffe6', '#0f9c82', '#03302c'], ['#ffffff', '#8fb8e8', '#14294a'], ['#fff3b8', '#e8a417', '#4a2600']][k];
    const g = `url(#pcg${k})`, net = `stroke="${MAU[0]}" stroke-width="1.6" stroke-linejoin="round"`;
    const sao = (x, y, s, t) => `<path class="pc-sao" style="--t:${t}s" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="#fff"/>`;
    const HINH = [
      // Phuong: hai canh lua xoe, duoi ba dai, dau co mao
      `<path d="M76 62C58 34 38 26 14 28C30 36 30 42 22 46C38 46 40 52 34 58C50 56 54 62 50 70C62 66 70 70 76 78Z" fill="${g}" ${net}/><path d="M84 62C102 34 122 26 146 28C130 36 130 42 138 46C122 46 120 52 126 58C110 56 106 62 110 70C98 66 90 70 84 78Z" fill="${g}" ${net}/><path d="M80 74C74 96 60 104 44 118C66 112 72 108 78 98C76 110 74 118 80 126C86 118 84 110 82 98C88 108 94 112 116 118C100 104 86 96 80 74Z" fill="${g}" ${net}/><path d="M80 34C92 34 94 48 87 56C92 64 90 80 80 88C70 80 68 64 73 56C66 48 68 34 80 34Z" fill="${g}" ${net}/><path d="M78 36C70 24 74 14 86 10C80 18 86 20 94 18C88 24 86 30 82 36Z" fill="${g}" ${net}/><path d="M90 44L104 48L90 52Z" fill="#ffd34a"/><circle cx="84" cy="44" r="2.6" fill="#fff"/>`,
      // Huyen Quy: mai luc giac, dau vuon, bon chan
      `<g fill="${g}" ${net}><path d="M112 70C124 58 140 56 146 66C150 76 140 84 126 82L112 86Z"/><path d="M38 92L22 110L44 108L54 98ZM106 92L122 110L100 108L90 98ZM40 74L20 72L30 86L44 88ZM30 92L12 94L34 100Z"/><path d="M30 92C30 58 52 40 74 40C98 40 120 60 120 92C92 104 58 104 30 92Z"/></g><g fill="none" stroke="${MAU[0]}" stroke-width="2" opacity=".85"><path d="M62 58L86 58L96 74L86 90L62 90L52 74Z"/><path d="M62 58L54 46M86 58L94 46M96 74L117 76M52 74L32 78M62 90L54 99M86 90L94 99"/></g><circle cx="137" cy="68" r="3" fill="#fff"/><path d="M14 118Q34 108 54 118T94 118T146 116" fill="none" stroke="${MAU[1]}" stroke-width="4" stroke-linecap="round"/>`,
      // Ho: mat chinh dien, van den, mat xanh
      `<g fill="${g}" ${net}><path d="M38 46L30 14L62 30ZM122 46L130 14L98 30Z"/><path d="M80 24C114 24 136 46 132 76C142 82 132 92 124 92C118 112 100 122 80 122C60 122 42 112 36 92C28 92 18 82 28 76C24 46 46 24 80 24Z"/></g><g fill="#172238"><path d="M80 26L87 42L80 54L73 42ZM58 32L68 50L56 46ZM102 32L92 50L104 46ZM26 70L50 70L28 79ZM134 70L110 70L132 79ZM36 90L54 86L42 98ZM124 90L106 86L118 98Z"/></g><path d="M48 66Q60 56 72 70Q58 74 48 66ZM112 66Q100 56 88 70Q102 74 112 66Z" fill="#7ff0ff" stroke="#10203a" stroke-width="2"/><circle cx="61" cy="67" r="2.6" fill="#06121f"/><circle cx="99" cy="67" r="2.6" fill="#06121f"/><path d="M70 82H90L80 93Z" fill="#23314f"/><path d="M80 93C76 104 64 104 58 98M80 93C84 104 96 104 102 98" fill="none" stroke="#23314f" stroke-width="3" stroke-linecap="round"/><path d="M68 101L72 113L76 103ZM92 101L88 113L84 103Z" fill="#fff" stroke="#23314f"/><path d="M58 92L30 100M60 98L38 112M102 92L130 100M100 98L122 112" stroke="#fff" stroke-width="1" fill="none"/>`,
      // Rong: dau nghieng, sung, bom, rau dai, ngoc
      `<g fill="${g}" ${net}><path d="M66 38C54 22 36 18 20 22C34 26 40 32 44 40C32 36 22 40 14 48C30 48 36 52 42 58C30 58 22 66 18 76C34 70 44 72 50 76C40 82 38 92 40 104C50 90 60 88 70 90Z"/><path d="M76 34C74 18 62 10 50 6C58 16 60 24 62 36ZM96 34C104 18 118 10 134 8C122 16 116 24 110 40Z"/><path d="M58 46C68 30 100 28 116 46C132 48 146 56 148 70C140 66 134 68 128 72L96 74L122 80C132 82 140 80 146 76C144 94 126 104 106 100C92 112 70 112 58 96C48 80 48 62 58 46Z"/></g><path d="M100 74L108 84L114 76L120 82L126 74Z" fill="#fff"/><path d="M80 56Q92 46 104 58Q90 64 80 56Z" fill="#fff" stroke="#3a1600" stroke-width="2"/><circle cx="93" cy="56" r="3.4" fill="#c8140c"/><circle cx="137" cy="66" r="2.4" fill="#3a1600"/><path d="M128 62C146 46 156 52 156 34M124 88C136 104 134 116 150 122" fill="none" stroke="${MAU[0]}" stroke-width="2.6" stroke-linecap="round"/><circle cx="140" cy="108" r="9" fill="#fff" stroke="#e01b5a" stroke-width="3"/>`,
    ];
    return `<svg viewBox="0 0 160 130"><defs><linearGradient id="pcg${k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${MAU[0]}"/><stop offset=".48" stop-color="${MAU[1]}"/><stop offset="1" stop-color="${MAU[2]}"/></linearGradient><radialGradient id="pcq${k}"><stop stop-color="${MAU[0]}" stop-opacity=".65"/><stop offset="1" stop-color="${MAU[1]}" stop-opacity="0"/></radialGradient></defs>
      <circle class="pc-hao" cx="80" cy="66" r="66" fill="url(#pcq${k})"/><circle cx="80" cy="66" r="60" fill="none" stroke="${MAU[1]}" stroke-width="1" opacity=".5" stroke-dasharray="2 7"/><g class="pc-noi">${HINH[k]}</g>
      ${sao(24, 30, 6, 0)}${sao(140, 34, 8, -.9)}${sao(128, 116, 5, -1.6)}</svg>`;
  }

  const css = document.createElement('style');
  css.textContent = `
#pcNut{position:absolute;left:100px;top:11px;z-index:31;display:flex;align-items:center;gap:6px;height:40px;max-width:calc(100% - 120px);margin:0;padding:0 10px;border-radius:20px;border:1px solid #e8c26a;background:linear-gradient(180deg,#241608f2,#0b0704f2);color:#f7e3ae;font:600 12px/1 system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 10px #000a,inset 0 1px 0 #ffe9b040;cursor:pointer}
#pcNut[hidden]{display:none}#pcNut i{width:10px;height:10px;border-radius:50%;background:var(--m);box-shadow:0 0 8px var(--m)}#pcNut b{color:#fff}#pcNut em{font-style:normal;font-size:14px;opacity:.8}
/* man hep: the mep trai, khong de len ten tro, nut Xem thu, nut chat */
@media(max-width:560px){#pcNut{left:0;top:104px;flex-direction:column;justify-content:center;gap:5px;width:22px;height:84px;padding:4px 0;border-left:0;border-radius:0 11px 11px 0;font-size:11px}#pcNut b{display:none}#pcNut span{writing-mode:vertical-rl;transform:rotate(180deg)}}
.g-texas #pcNut{left:0;top:104px;flex-direction:column;justify-content:center;gap:5px;width:22px;height:84px;padding:4px 0;border-left:0;border-radius:0 11px 11px 0;font-size:11px}.g-texas #pcNut b{display:none}.g-texas #pcNut span{writing-mode:vertical-rl;transform:rotate(180deg)}
@media(max-width:560px){:is(.g-denlong,.g-trungthu,.g-caoboi,.g-movang,.g-rongbien,.g-xuongkeo) #pcNut{top:190px}}
[data-p=tapsu]{--m:#e0975c}[data-p=thuong]{--m:#35d9a0}[data-p=caothu]{--m:#ffc53d}[data-p=daigia]{--m:#ff4f8b}
#pcHop{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;color:#f6ead0;background:radial-gradient(120% 80% at 50% 0%,#2a1c3cf7,#08060df9 70%);overflow:auto;font-family:system-ui,sans-serif}
#pcHop{border-radius:0}#pcHop::backdrop{background:#000c}
#pcHop .pc-khung{min-height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:12px;max-width:1200px;margin:0 auto;padding:12px}
#pcHop header{position:relative;text-align:center;padding:0 48px}#pcHop header p{margin:0;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#c9a75a}
#pcHop h2{margin:2px 0;font-size:clamp(24px,3.4vw,38px);font-weight:800;letter-spacing:.04em;background:linear-gradient(180deg,#fff6d8,#e2ac3c);-webkit-background-clip:text;background-clip:text;color:transparent}
#pcHop header span{font-size:13px;opacity:.85}
#pcHop .pc-x{position:absolute;right:0;top:4px;width:44px;height:44px;border-radius:50%;border:1px solid #e8c26a88;background:#0008;color:#f7e3ae;font-size:26px;line-height:1;cursor:pointer}
#pcHop .pc-ds{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:16px;min-height:200px}
#pcHop .pc-the{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;margin:0;padding:14px 12px 16px;border-radius:20px;border:1.5px solid var(--m);background:linear-gradient(170deg,color-mix(in srgb,var(--m) 30%,#140e1c),#120c18 55%,#080509);color:inherit;font:inherit;cursor:pointer;box-shadow:0 0 22px color-mix(in srgb,var(--m) 32%,transparent),inset 0 1px 0 #ffffff30;animation:pc-vao .34s cubic-bezier(.2,.9,.3,1.15) both;animation-delay:calc(var(--i)*55ms);transition:transform .16s,box-shadow .16s}
#pcHop .pc-the::after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:34%;background:linear-gradient(90deg,transparent,#fff2,transparent);transform:skewX(-18deg);animation:pc-luot 3.6s ease-in-out infinite;animation-delay:calc(var(--i)*.45s);pointer-events:none}
#pcHop .pc-the:hover,#pcHop .pc-the:focus-visible{transform:translateY(-4px);box-shadow:0 0 38px color-mix(in srgb,var(--m) 60%,transparent),inset 0 1px 0 #ffffff50;outline:2px solid #fff6da;outline-offset:2px}
#pcHop .pc-the:active{transform:scale(.98)}#pcHop .pc-the[aria-disabled]{filter:grayscale(.75) brightness(.7)}
#pcHop .pc-hinh{display:block;width:100%}#pcHop .pc-hinh img{display:block;width:100%;height:auto;aspect-ratio:1;max-height:34vh;object-fit:contain;filter:drop-shadow(0 6px 12px #000a)}#pcHop .pc-hinh svg{display:block;width:100%;height:auto;max-height:34vh}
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
#pcHop .pc-sao{animation:pc-lap 2.6s ease-in-out infinite;animation-delay:var(--t);transform-box:fill-box;transform-origin:center}
#pcHop .pc-noi{animation:pc-noi 3s ease-in-out infinite}#pcHop .pc-hao{animation:pc-tho 3s ease-in-out infinite}
@keyframes pc-vao{from{opacity:0;transform:translateY(22px) scale(.95)}}@keyframes pc-luot{0%,55%{left:-60%}100%{left:140%}}@keyframes pc-lap{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}@keyframes pc-noi{50%{transform:translateY(-6px)}}@keyframes pc-tho{50%{opacity:.55}}
@media(max-width:700px) and (orientation:portrait){#pcHop header{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 10px;padding:0 52px 0 0;text-align:left}#pcHop header p{font-size:11px;letter-spacing:.1em}#pcHop h2{order:-1;width:100%;font-size:24px;white-space:nowrap}#pcHop .pc-khung{justify-content:flex-start;gap:8px;padding:10px}#pcHop .pc-ds{grid-template-columns:1fr;gap:10px}
#pcHop .pc-the{flex-direction:row;gap:10px;padding:10px;border-radius:16px}#pcHop .pc-hinh{flex:0 0 36%}#pcHop .pc-chu{gap:4px}#pcHop .pc-muc{padding:4px 8px}}
@media(max-height:500px){#pcHop .pc-khung{gap:4px;padding:6px 10px}#pcHop h2{font-size:20px}#pcHop header p{display:none}#pcHop .pc-the{padding:8px;gap:3px}#pcHop .pc-hinh :is(svg,img){max-height:26vh}#pcHop .pc-muc{padding:2px 8px}}
#pcHop.tinh *,#pcHop.tinh *::after{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){#pcHop *,#pcHop *::after{animation:none!important;transition:none!important}}`;
  document.head.append(css);
})();
