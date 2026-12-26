// Su kien le va quang cao cua trang o sanh (chi DEV, may chu lehoi.js): the o sanh, slide o bang quang cao, chu chay tren dau va popup. Khong phat thuong.
// Popup dung chung: moi lan mo trang toi da mot, xep theo thu tu uu tien.
// Chua tai hinh thi dung hinh tu ve bang SVG ngay trong tep nay.
(() => {
  if (!('api' in document.documentElement.dataset)) return;
  const NHO = 'omegavi_dle';
  // ?xemtruoc=le-<ma> hoac qc-<so>: quan tri xem dung nhu nguoi choi (du muc dang tat). Can phien quan tri
  const xemTruoc = /^(le|qc)-(\w{1,12})$/.exec(new URLSearchParams(location.search).get('xemtruoc') || '');
  let ds = [], qc = [], cuaAi, lanTai = 0, so = 0, henPop = 0, daHien = false;

  // ---- Hinh ve san 640 x 240: vat chinh nam ben phai de chu de ben trai ----
  const sao = (x, y, r, mau) => `<path fill="${mau}" d="M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, k = i % 2 ? r * .4 : r; return `${(x + k * Math.sin(a)).toFixed(1)} ${(y - k * Math.cos(a)).toFixed(1)}`; }).join('L')}Z"/>`;
  const no = (x, y, r, mau, n = 18) => `<g stroke="${mau}" stroke-width="2.4" stroke-linecap="round">${Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, d = i % 2 ? .72 : 1; return `<path d="M${(x + r * .28 * Math.cos(a)).toFixed(1)} ${(y + r * .28 * Math.sin(a)).toFixed(1)}L${(x + r * d * Math.cos(a)).toFixed(1)} ${(y + r * d * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`;
  const long = (x, y, r, g) => `<path stroke="#d9a53f" stroke-width="2" d="M${x} 0V${y - r}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .82}" fill="url(#${g}d)" stroke="#f3c768" stroke-width="2"/><g fill="none" stroke="#f3c76899" stroke-width="1.5"><ellipse cx="${x}" cy="${y}" rx="${r * .6}" ry="${r * .82}"/><ellipse cx="${x}" cy="${y}" rx="${r * .22}" ry="${r * .82}"/></g><path fill="url(#${g}v)" d="M${x - r * .4} ${y - r * .95}h${r * .8}v${r * .18}h${-r * .8}ZM${x - r * .4} ${y + r * .77}h${r * .8}v${r * .18}h${-r * .8}Z"/><path stroke="#f3c768" stroke-width="3" d="M${x} ${y + r * .95}v${r * .7}"/>`;
  const mai = (x, y, r) => `<g fill="#ffcf4a" transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r * .62}" rx="${r * .42}" ry="${r * .6}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .28}" fill="#a84a12"/></g>`;
  const thong = (x, y, s, mau) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${mau}" d="M0-110L28-62H14L44-18H26L62 34H10V52H-10V34H-62L-26-18H-44L-14-62H-28Z"/>`;
  const hoaSen = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#ff8fa8" stroke="#ffd9a0" stroke-width="1.5">${[-62, -32, 32, 62, 0].map(a => `<path transform="rotate(${a})" d="M0 0C-20-22-16-52 0-70C16-52 20-22 0 0Z"/>`).join('')}</g>`;
  const VE = {
    // Quang cao khong co hinh: hoa van quat vang
    qc: g => ['#0c0614', '#3a1030', `<g fill="none" stroke="url(#${g}v)" stroke-width="3">${[40, 70, 100, 130, 160].map(r => `<path d="M${520 - r} 240A${r} ${r} 0 0 1 ${520 + r} 240"/>`).join('')}${Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i + 1) / 12; return `<path d="M520 240L${(520 - 190 * Math.cos(a)).toFixed(0)} ${(240 - 190 * Math.sin(a)).toFixed(0)}" stroke-width="1.5"/>`; }).join('')}</g>` + sao(520, 44, 18, '#ffe7a0') + sao(430, 70, 9, '#f3c768') + sao(610, 70, 9, '#f3c768')],
    tettay: g => ['#050a24', '#1b2458', no(520, 80, 66, '#ffd97a', 24) + no(420, 150, 40, '#9fd4ff') + no(590, 170, 34, '#ff9ab0') + `<path fill="#03061a" d="M0 240V205h50v-22h34v30h42v-44h30v36h52v-20h40v32h60v-50h26v-14h14v14h26v46h50v-28h44v24h50v-40h36v30h52v-20h34v41Z"/>`],
    tetta: g => ['#3d0509', '#96121a', long(520, 92, 46, g) + long(438, 62, 28, g) + long(596, 56, 26, g) + `<path fill="none" stroke="#5a2a10" stroke-width="7" stroke-linecap="round" d="M640 232C560 206 500 224 404 172M520 209c-8-30 6-44 30-52M462 198c-20 4-34 20-44 30"/>` + mai(404, 170, 16) + mai(552, 156, 15) + mai(486, 198, 12) + mai(600, 214, 14) + mai(432, 222, 10)],
    trungthu: g => ['#070b2c', '#2a2f6e', `<circle cx="514" cy="100" r="96" fill="#ffe9a8" opacity=".14"/><circle cx="514" cy="100" r="70" fill="url(#${g}v)"/><g fill="#c99a3e" opacity=".35"><circle cx="490" cy="80" r="14"/><circle cx="534" cy="120" r="20"/><circle cx="542" cy="72" r="8"/></g>` + long(412, 112, 24, g) + long(604, 150, 20, g) + `<path fill="#05071c" d="M0 240v-34c90-26 150-4 230-14s130-26 220-6s130 8 190-12v66Z"/>`],
    noel: g => ['#04141a', '#0e3b46', thong(520, 176, 1.35, '#0b5a3f') + thong(432, 196, .8, '#083f30') + thong(600, 204, .66, '#072f25') + sao(520, 26, 17, '#ffe08a') + [[500, 90], [545, 130], [488, 160], [530, 186], [560, 196], [430, 176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#ffd97a"/>`).join('') + [[60, 40], [150, 90], [250, 30], [330, 120], [380, 50], [600, 80], [630, 30], [210, 150], [90, 130], [460, 34]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.5 + i % 3}" fill="#dff4ff" opacity=".75"/>`).join('') + `<path fill="#d8ecf2" d="M0 240v-22c110-22 190 6 300-6s210-18 340-2v30Z"/>`],
    l304: g => ['#4a0308', '#b3121d', `<path fill="#ffffff10" d="M520 118L380-10h70ZM520 118L520-20h60ZM520 118L680 0v70ZM520 118L690 190v60ZM520 118L380 250h-60Z"/>` + sao(520, 116, 76, `url(#${g}v)`) + `<path fill="none" stroke="url(#${g}v)" stroke-width="7" stroke-linecap="round" d="M400 214c60-26 110 12 170-6s60-14 80-22"/>`],
    l15: g => ['#2b0710', '#8a1f2b', `<g transform="translate(520 118)"><g fill="url(#${g}v)">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M-11-70h22l4 18h-30Z"/>`).join('')}</g><circle r="54" fill="none" stroke="url(#${g}v)" stroke-width="14"/>${sao(0, 0, 30, '#ffe7a0')}</g>` + [-1, 1].map(h => `<g transform="translate(520 118) scale(${h} 1)" fill="#f3c768"><path fill="none" stroke="#f3c768" stroke-width="3" d="M18 108C80 98 112 50 108-20"/>${[[34, 98, 60], [62, 84, 48], [84, 64, 34], [99, 38, 18], [106, 10, 6], [108, -20, -4]].map(([x, y, a]) => `<ellipse transform="translate(${x} ${y}) rotate(${a})" cx="11" rx="12" ry="4.5"/><ellipse transform="translate(${x} ${y}) rotate(${a - 80})" cx="11" rx="11" ry="4"/>`).join('')}</g>`).join('')],
    l29: g => ['#3a0209', '#a40f1b', no(420, 66, 36, '#ffd97a') + no(604, 58, 30, '#ffb0a0') + sao(520, 92, 62, `url(#${g}v)`) + hoaSen(520, 224, 1.15) + `<path fill="none" stroke="#f3c76888" stroke-width="2" d="M380 226h280M410 214h60M570 214h60"/>`],
  };
  const veLe = (ma, cat = 'xMaxYMid slice') => {
    const g = `dle${++so}`, [a, b, vat] = (VE[ma] || VE.tettay)(g);
    return `<svg class="dle-anh" viewBox="0 0 640 240" preserveAspectRatio="${cat}" aria-hidden="true" focusable="false"><defs><linearGradient id="${g}n" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${g}v" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".55" stop-color="#f0b84a"/><stop offset="1" stop-color="#b9761f"/></linearGradient><radialGradient id="${g}d"><stop stop-color="#ff8a4a"/><stop offset="1" stop-color="#a40f16"/></radialGradient></defs><rect width="640" height="240" fill="url(#${g}n)"/>${vat}</svg>`;
  };
  // ---- Tep tai len: hinh, hinh dong, video. Hinh bia (hay hinh ve san) nam duoi va hien truoc; tep nang chi tai khi sap thay ----
  const url = ma => '/api/le/tep?ma=' + encodeURIComponent(ma);
  // Giam chuyen dong hay tiet kiem du lieu: chi hinh tinh
  const tinh = () => !!w.calm || !!navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bia = (x, cat) => x.bia ? `<img class="dle-anh" src="${url(x.bia)}" alt="" draggable="false">` : veLe(x.hinhMa || x.ma, cat);
  // nho: chi hinh tinh (the o sanh khong phat video)
  const anh = (x, cat, nho) => {
    if (!x.hinh) return bia(x, cat);
    if (nho && x.loai !== 'anh' || x.loai !== 'anh' && tinh()) return bia(x, cat);
    const khung = trong => `<span class="dle-tep">${bia(x, cat)}${trong}</span>`;
    if (x.loai !== 'video') return khung(`<img class="dle-anh dle-cho${x.loai === 'dong' ? ' dle-gif' : ''}" data-src="${url(x.hinh)}" alt="" draggable="false">`);
    return khung(`<video class="dle-anh dle-cho" data-src="${url(x.hinh)}" muted loop playsinline preload="none" disablepictureinpicture></video><button type="button" class="dle-tieng" aria-pressed="false" aria-label="Bật tiếng">🔇</button>`);
  };
  // Chi phat khi dang that su thay: trang dang mo, trong man hinh, slide dang hien, khong bi cua so khac che
  const thay = new WeakSet();
  const datTieng = v => { const b = v.parentElement?.querySelector('.dle-tieng'); if (b) { b.textContent = v.muted ? '🔇' : '🔊'; b.setAttribute('aria-pressed', !v.muted); b.setAttribute('aria-label', v.muted ? 'Bật tiếng' : 'Tắt tiếng'); } if (v.closest('.sl')) v.muted ? runSlides() : clearInterval(slideTimer); }; // nghe tieng thi slide dung chuyen, tat tieng thi chay lai
  function capNhat() {
    const cua = document.querySelector('dialog[open]');
    for (const v of document.querySelectorAll('.dle-cho')) {
      const sl = v.closest('.sl'), chay = !document.hidden && thay.has(v) && (!cua || cua.contains(v)) && (!sl || sl.classList.contains('on'));
      if (chay) { if (!v.getAttribute('src')) v.src = v.dataset.src; if (v.tagName === 'VIDEO' && v.paused) v.play()?.catch(() => {}); } // trinh duyet khong cho tu chay: con hinh bia
      else if (v.tagName === 'VIDEO') { if (!v.paused) v.pause(); if (!v.muted) { v.muted = true; datTieng(v); } }
      else if (v.classList.contains('dle-gif') && v.hasAttribute('src')) { v.removeAttribute('src'); v.classList.remove('dle-co'); }
    }
  }
  const nhin = new IntersectionObserver(l => { for (const e of l) e.isIntersecting ? thay.add(e.target) : thay.delete(e.target); capNhat(); }, { threshold: .25 });
  const theoDoi = o => o.querySelectorAll('.dle-cho').forEach(v => nhin.observe(v));
  for (const loai of ['load', 'playing']) document.addEventListener(loai, e => { if (e.target.classList?.contains('dle-cho')) e.target.classList.add('dle-co'); }, true);
  document.addEventListener('error', e => { const v = e.target; if (v.classList?.contains('dle-cho') && v.getAttribute('src')) { v.parentElement.querySelector('.dle-tieng')?.remove(); v.remove(); } }, true); // khong phat duoc: con hinh bia
  const slide0 = showSlide; showSlide = i => { slide0(i); capNhat(); };
  const ten = x => x.tenRieng ? goc(x.ten) : esc(x.ten), loi = x => x.loiRieng ? goc(x.loi) : esc(x.loi);
  const goc = s => `<span data-goc>${esc(s)}</span>`;
  const ngayVn = d => d.split('-').reverse().join('/');

  // Quang cao cua trang: ten, loi la chu quan tri go nen bo dich khong dung toi
  const muc = x => x.id === undefined ? { ...x, khoa: x.ma, hinhMa: x.ma, gioiHan: 1 } : { ...x, khoa: `qc${x.id}`, ma: `qc${x.id}`, hinhMa: 'qc', tenRieng: true, loiRieng: true, laQc: true, gioiHan: x.moiNgay };
  // Nut va lop phu (bam ca hinh) cung mot dich. app.js xu ly san data-open, data-game. Link ngoai mo the moi
  const dich = (x, lop, chu, them = '') => {
    const dem = x.lienket && !xemTruoc ? ` data-dle-bam="${esc(x.khoa)}"` : '', [loai, gi] = (x.lienket || '').split(':');
    if (loai === 'https') return `<a class="${lop}" href="${esc(x.lienket)}" target="_blank" rel="noopener noreferrer nofollow"${dem}${them}>${chu}</a>`;
    const d = loai === 'open' ? `data-open="${esc(gi)}"` : loai === 'game' ? `data-game="${esc(gi)}"` : loai === 'page' ? `data-dle-trang="${esc(gi)}"` : `data-dle="${esc(x.ma)}"`;
    return `<button type="button" class="${lop}" ${d}${dem}${them}>${chu}</button>`;
  };
  const chuNut = x => x.nut ? goc(x.nut) : x.lienket ? 'Xem ngay' : 'Xem chi tiết';
  const phu = (x, them = 'tabindex="-1" aria-hidden="true"') => dich(x, 'dle-phu', '', ' ' + them);
  const nhanQc = x => x.laQc ? '<small class="dle-nhan">Quảng cáo</small>' : '';
  const oBang = () => [...ds.map(muc), ...qc.filter(x => x.cho !== 'popup').map(muc)].sort((a, b) => a.thutu - b.thutu);
  const oPop = () => [...ds.map(muc), ...qc.filter(x => x.cho !== 'bang').map(muc)].sort((a, b) => a.thutu - b.thutu);

  // ---- Sanh, bang quang cao, chu chay ----
  function veSanh() {
    $('lobby').querySelector('.dle-sanh')?.remove();
    if (tab !== 'game' || !ds.length) return;
    const d = document.createElement('div'); d.className = 'dle-sanh';
    d.innerHTML = ds.map(muc).map(x => `<div class="dle-the">${anh(x, undefined, true)}<span class="dle-chu"><b>${ten(x)}</b><small>${loi(x)}</small></span>${phu(x, `aria-label="${esc(x.ten)}"`)}</div>`).join('');
    $('lobby').prepend(d); theoDoi(d);
  }
  const sanh0 = lobby; lobby = () => { sanh0(); veSanh(); };
  function veBang() {
    const b = $('banner'), l = oBang(); if (!l.length || !b.querySelector('.dots')) return;
    b.querySelector('.sl').insertAdjacentHTML('beforebegin', l.map(x => `<div class="sl dle-sl">${anh(x)}<span class="dle-mo"></span>${nhanQc(x)}<strong>${ten(x)}</strong><span class="dle-mt">${loi(x)}</span>${dich(x, 'dle-di', chuNut(x))}${phu(x)}</div>`).join(''));
    const dots = b.querySelector('.dots'), n = b.querySelectorAll('.sl').length;
    dots.innerHTML = Array.from({ length: n }, (_, i) => `<button data-dot="${i}" aria-label="${i + 1}/${n}"></button>`).join('');
    dots.querySelectorAll('[data-dot]').forEach(d => d.onclick = e => { e.stopPropagation(); showSlide(+d.dataset.dot); runSlides(); });
    theoDoi(b); showSlide(0); runSlides();
  }
  const bang0 = drawBanner; drawBanner = () => { bang0(); veBang(); };
  function veChu() {
    const t = document.querySelector('.ticker'); if (!t) return;
    t.querySelectorAll('.dle-tin').forEach(x => x.remove()); t.classList.toggle('dle-co', !!ds.length);
    t.firstElementChild.insertAdjacentHTML('afterbegin', ds.map(x => `<b class="dle-tin">${bia({ ...x, hinhMa: x.ma }, 'xMaxYMid slice')}<b>${ten(x)}</b>: <b>${loi(x)}</b> · </b>`).join(''));
  }

  // ---- Chi tiet (mo trong cua so san co) va popup ----
  function mo(ma) {
    const x = [...ds, ...qc].map(muc).find(y => y.ma === ma); if (!x) return;
    leave(); $('dlg').className = 'dle'; $('dlg').style.removeProperty('--g');
    $('body').innerHTML = `<div class="dle-dau">${anh(x, 'xMaxYMid slice')}${x.lienket ? phu(x) : ''}</div><h2>${ten(x)}</h2><p class="dle-loi">${loi(x)}</p>${x.tu && x.den ? `<p class="rule">Từ ${ngayVn(x.tu)} đến ${ngayVn(x.den)}</p>` : ''}${x.lienket ? `<p>${dich(x, 'go', chuNut(x))}</p>` : ''}`;
    open(); theoDoi($('body')); capNhat();
  }
  document.addEventListener('click', e => {
    // Bam ra ngoai popup thi dong (van lam viec cua cho vua bam)
    if (!pop.hidden && !pop.contains(e.target)) dongPop();
    const b = e.target.closest?.('button, a'); if (!b) return;
    if (b.classList.contains('dle-tieng')) { e.preventDefault(); e.stopPropagation(); const v = b.parentElement.querySelector('video'); v.muted = !v.muted; datTieng(v); if (!v.muted) v.play()?.catch(() => {}); return; }
    if (b.dataset.dleBam) fetch('/api/lh/bam', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ khoa: b.dataset.dleBam }), keepalive: true }).catch(() => {});
    if (b.dataset.dle !== undefined) { dongPop(); mo(b.dataset.dle); }
    else if (b.dataset.dleTrang) location.href = b.dataset.dleTrang;
    else if (pop.contains(b) && (b.tagName === 'A' || b.dataset.open || b.dataset.game)) setTimeout(dongPop); // cho app.js hay trinh duyet mo xong
  }, true);

  // Popup la the nho khong chan man hinh, nam tren thanh nut duoi. Moi dip toi da mot lan moi ngay tren moi may; khong hien khi dang mo cua so (ca van choi) hay chua tra loi 18 tuoi
  const pop = document.createElement('aside'); pop.className = 'dle-pop'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-labelledby', 'dlePopTen'); document.body.append(pop);
  const nho = () => { try { return JSON.parse(localStorage.getItem(NHO)) || {}; } catch { return {}; } };
  const ban = () => !duTuoi || document.hidden || !!document.querySelector('dialog[open]');
  // Da hien hom nay: { ngay, n: { khoa: so lan } }
  const daXem = () => { const o = nho(); return o.ngay === day() ? o.n || {} : {}; };
  const chua = () => { const n = daXem(); return oPop().find(x => xemTruoc || (n[x.khoa] || 0) < x.gioiHan); };
  function dongPop() { pop.querySelector('video')?.pause(); pop.hidden = true; pop.innerHTML = ''; document.body.classList.remove('dle-mo'); }
  function hienPop() {
    henPop = 0; const x = chua(); if (!x || daHien || ban()) return;
    daHien = true; // moi lan mo trang toi da mot popup
    if (!xemTruoc) try { localStorage.setItem(NHO, JSON.stringify({ ngay: day(), n: { ...daXem(), [x.khoa]: (daXem()[x.khoa] || 0) + 1 } })); } catch {}
    pop.innerHTML = `<div class="dle-pop-anh">${anh(x, 'xMaxYMid slice')}</div><div class="dle-pop-chu">${nhanQc(x)}<h3 id="dlePopTen">${ten(x)}</h3><p>${loi(x)}</p>${dich(x, 'go', chuNut(x))}</div>${phu(x)}<button type="button" class="dle-dong" aria-label="Đóng">×</button>`;
    pop.querySelector('.dle-dong').onclick = dongPop; pop.hidden = false; document.body.classList.add('dle-mo'); theoDoi(pop);
  }
  const hen = () => { if (!henPop && !daHien) henPop = setTimeout(hienPop, 1600); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden && !document.querySelector('dialog[open]')) dongPop(); });

  // Bien no hu (g/nohu.js) o sanh nam co dinh dung cho hang chu chay: day no xuong duoi hang chu khi hang chu dang thay duoc
  const tranhChu = () => {
    const b = document.getElementById('noHu'), t = document.querySelector('.ticker'); if (!b || !t) return;
    const day_ = t.getBoundingClientRect().bottom, v = b.parentNode === document.body && b.classList.contains('hien') && day_ > 60 ? `${Math.round(day_ + 4)}px` : '';
    if (b.style.top !== v && (v || !b.classList.contains('ra'))) b.style.top = v; // dang truot ra thi giu nguyen cho
  };
  const theoNoHu = new MutationObserver(tranhChu), batNoHu = () => { const b = document.getElementById('noHu'); if (b) theoNoHu.observe(b, { attributes: true, attributeFilter: ['class'] }); };
  if (document.getElementById('noHu')) batNoHu(); else addEventListener('DOMContentLoaded', batNoHu);
  addEventListener('scroll', tranhChu, { passive: true });

  async function tai() {
    lanTai = Date.now(); cuaAi = window.taiKhoan?.nguoi()?.id;
    const duong = !xemTruoc ? '/api/lh' : xemTruoc[1] === 'le' ? `/api/admin/lh/xem?ma=${xemTruoc[2]}` : `/api/admin/qct/xem?id=${xemTruoc[2]}`;
    let moi; try { const r = await fetch(duong); if (!r.ok) return; moi = await r.json(); } catch { return; }
    if (JSON.stringify([moi.ds, moi.qc]) !== JSON.stringify([ds, qc])) { ds = moi.ds; qc = moi.qc; if (!oPop().length) dongPop(); drawBanner(); lobby(); veChu(); }
    hen();
  }
  // Mo cua so (vao van) thi cat popup; ve sanh thi hoi lai may chu neu doi nguoi hay da lau
  const canh = new MutationObserver(() => {
    capNhat();
    if (document.querySelector('dialog[open]')) { clearTimeout(henPop); henPop = 0; if (!pop.hidden) dongPop(); }
    else if (window.taiKhoan?.nguoi()?.id !== cuaAi || Date.now() - lanTai > 6e4) tai(); else hen();
  });
  for (const d of document.querySelectorAll('dialog')) canh.observe(d, { attributes: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', () => { capNhat(); if (!document.hidden) tai(); });
  tai();
})();
