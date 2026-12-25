// Su kien: cua so hien khi dang nhap, slide su kien o bang quang cao va noi dung mot su kien.
// Du lieu la CFG.promos (config.js); thuong do may chu cap. skVe dung chung cho o xem truoc o trang quan tri, nen khong dua vao app.js.
const SK_HINH = { gift: 'qua', daily: 'lich', mission: 'cup', code: 've' };
const skAnh = p => p.hinh ? `<img class="sk-anh" src="/api/qc/hinh?ma=${encodeURIComponent(p.hinh)}" alt="" draggable="false">`
  : `<img class="sk-anh" src="assets/generated/giaodien/lop/dau.webp" alt="" draggable="false"><img class="sk-vat" src="assets/generated/giaodien/lop/${SK_HINH[p.type] || 'qua'}.webp" alt="" draggable="false">`;
// xem: { tt(p, moc) trang thai, tien(moc) so van da choi }
function skVe(p, xem) {
  const NUT = { done: 'Đã nhận', ready: 'Nhận', wait: 'Chưa đủ ván', dk: 'Chưa đủ điều kiện', het: 'Hết suất', khach: 'Đăng nhập' };
  const nhan = m => { const s = xem.tt(p, m); return s === 'khach' ? '<button type="button" class="go" data-open="menu">Đăng nhập</button>' : `<button type="button" class="go" data-claim="${esc(p.id)}" data-moc="${esc(m.ma)}" ${s === 'ready' ? '' : 'disabled'}>${NUT[s]}</button>`; };
  const tro = id => GAMES.find(g => g.id === id)?.name ?? 'Trò bất kỳ', ds = skMoc(p), toi = p.toi || (p.type === 'mission' ? p.game : ''), gio = (d, g) => dateVi(d) + (g ? ` ${g}` : '');
  const van = m => { const n = Math.min(xem.tien(m), m.goal); return `<span class="sk-tien" role="progressbar" aria-valuemin="0" aria-valuemax="${m.goal}" aria-valuenow="${n}"><i style="width:${n / m.goal * 100}%"></i><b>${n.toLocaleString('vi-VN')}/${m.goal.toLocaleString('vi-VN')} ván</b></span>`; };
  const than = p.moc?.length && p.kieu === 'muc' ? `<p class="sk-phu">${tro(p.game)}</p><table class="sk-muc"><thead><tr><th>Số ván</th><th>Thưởng</th><th></th></tr></thead><tbody>${ds.map(m => `<tr class="${xem.tt(p, m)}"><td>${m.ten ? `<b>${esc(m.ten)}</b>` : ''}${van(m)}</td><td><strong>${rewardText(m)}</strong></td><td>${nhan(m)}</td></tr>`).join('')}</tbody></table>`
    : p.moc?.length ? `<ul class="sk-nv">${ds.map(m => `<li class="${xem.tt(p, m)}"><div><b>${m.ten ? esc(m.ten) : tro(m.game)}</b>${m.ten ? `<small>${tro(m.game)}</small>` : ''}${van(m)}</div><strong>${rewardText(m)}</strong>${nhan(m)}</li>`).join('')}</ul>`
      : `<div class="sk-mot ${xem.tt(p, ds[0])}"><div><strong>${rewardText(p)}</strong>${p.type === 'mission' ? `<small>${tro(p.game)}</small>${van(ds[0])}` : p.type === 'daily' ? '<small>Mỗi ngày một lần</small>' : ''}</div>${nhan(ds[0])}</div>`;
  const dk = [p.start ? `Bắt đầu ${gio(p.start, p.gioTu)}` : '', p.end ? `Kết thúc ${gio(p.end, p.gioDen)}` : 'Không giới hạn ngày', skDkChu(p), p.gioihan ? `Mỗi người tối đa ${p.gioihan} lần nhận` : '', p.suat ? `Tổng ${p.suat.toLocaleString('vi-VN')} suất` : ''].filter(Boolean);
  return `<div class="sk-dau">${skAnh(p)}</div><h3>${esc(p.title)}</h3>${p.desc ? `<p class="sk-mota">${esc(p.desc)}</p>` : ''}${p.noidung ? `<p class="sk-chu">${esc(p.noidung)}</p>` : ''}${than}<ul class="sk-dk">${dk.map(x => `<li>${x}</li>`).join('')}</ul>${toi ? `<button type="button" class="go alt sk-toi" data-sktoi="${esc(p.id)}" ${GAMES.some(g => g.id === toi) ? `data-game="${esc(toi)}"` : `data-open="${esc(toi)}"`}>${esc(p.nut || 'Tham gia')}</button>` : ''}`;
}

if (typeof views === 'object') (() => {
  const POP = ['popup', 'ca'], cur = () => window.taiKhoan?.nguoi(), dem = (l, id) => window.qcDem?.(l, id), xem = { tt: promoState, tien: m => w.prog[m.tien] || 0 };
  const cho = p => skMoc(p).some(m => promoState(p, m) === 'ready'), NHO = 'omegavi_sk';
  let chon = '', tuMo = false, doi = false;
  const nho = () => { try { return JSON.parse(localStorage.getItem(NHO)) || {}; } catch { return {}; } };
  const nghi = v => { const o = Object.fromEntries(Object.entries(nho()).filter(([, d]) => d === day())), k = cur()?.id ?? 0; if (v) o[k] = day(); else delete o[k]; try { localStorage.setItem(NHO, JSON.stringify(o)); } catch {} };
  // tuMo: cua so tu hien luc dang nhap thi chi co su kien quan tri chon cho cua so; mo bang nut thi co tat ca
  const dsHien = () => activePromos().filter(p => p.type !== 'code' && (!tuMo || POP.includes(p.noi)));

  views.promo = (note = '') => {
    const l = dsHien(), p = l.find(x => x.id === chon) || l.find(cho) || l[0]; chon = p?.id ?? '';
    const cu = $('body').querySelector('.sk-ds')?.scrollLeft || 0; $('dlg').className = 'sk';
    $('body').innerHTML = `<h2>Sự kiện</h2><p class="msg" role="status">${esc(note)}</p>${p ? `<div class="sk-khung"><div class="sk-ds" role="tablist" aria-label="Danh sách sự kiện">${l.map(x => `<button type="button" role="tab" id="skt-${esc(x.id)}" aria-controls="sknd" aria-selected="${x === p}" tabindex="${x === p ? 0 : -1}" data-skc="${esc(x.id)}">${hinh(SK_HINH[x.type] || 'qua')}<span>${esc(x.title)}</span>${cho(x) ? '<i title="Có thưởng chưa nhận"></i>' : ''}</button>`).join('')}</div>
      <div class="sk-nd" id="sknd" role="tabpanel" aria-labelledby="skt-${esc(p.id)}">${skVe(p, xem)}</div></div>` : '<p class="empty">Chưa có sự kiện nào.</p>'}
      <form id="codeForm" class="codebox">${hinh('ve')}<input type="search" id="code" placeholder="Nhập mã quà" aria-label="Mã quà" maxlength="20"><button class="go alt">Nhập mã</button></form>
      <label class="sk-nghi"><input type="checkbox" id="skNghi" ${nho()[cur()?.id ?? 0] === day() ? 'checked' : ''}>Hôm nay không hiện nữa</label>`;
    const tabs = [...$('body').querySelectorAll('[data-skc]')], qua = (i, f) => { chon = tabs[(i + tabs.length) % tabs.length].dataset.skc; views.promo(); if (f) $('skt-' + chon)?.focus(); };
    const ds = $('body').querySelector('.sk-ds'); if (ds) { ds.scrollLeft = cu; const t = $('skt-' + chon); if (t.offsetLeft < ds.scrollLeft || t.offsetLeft + t.offsetWidth > ds.scrollLeft + ds.clientWidth) ds.scrollLeft = t.offsetLeft - 12; }
    tabs.forEach((b, i) => { b.onclick = () => qua(i); b.onkeydown = e => { const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (n) { e.preventDefault(); qua(i + n, true); } }; });
    $('skNghi').onchange = e => nghi(e.target.checked);
    $('body').querySelectorAll('[data-claim]').forEach(b => { b.onclick = () => views.promo(claim(p) ? `Đã nhận ${rewardText(p)}` : 'Sự kiện này không còn nhận được'); });
    $('codeForm').onsubmit = e => { e.preventDefault(); const c = $('code').value.trim().toUpperCase(), m = c && activePromos().find(x => x.type === 'code' && x.code === c); views.promo(!m ? 'Mã không đúng hoặc đã hết hạn' : claim(m) ? `Đã nhận ${rewardText(m)}` : 'Bạn đã dùng mã này'); };
    if (p) dem('skXem', p.id);
  };
  const moSk = (id, tu) => { leave(); $('dlg').style.removeProperty('--g'); tuMo = tu; chon = id; views.promo(); open(); };

  // Bam bat dau truoc cac trinh xu ly khac: nut Su kien o sanh mo tat ca su kien, slide mo dung su kien
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button'); if (!b) return; const d = b.dataset;
    if (d.sk) { e.stopPropagation(); dem('skBam', d.sk); moSk(d.sk, false); }
    else if (d.open === 'promo') { tuMo = false; chon = ''; }
    else if (d.sktoi) dem('skBam', d.sktoi);
    else if (d.claim) dem('skBam', d.claim);
  }, true);
  // Bang quang cao: tinh la xem khi slide dang hien va khong bi cua so che
  const slide0 = showSlide; showSlide = i => { slide0(i); const b = $('banner').querySelector('.sl.on'); if (b?.dataset.sk && !document.hidden && !$('dlg').open) dem('skXem', b.dataset.sk); };

  // Moi lan dang nhap (hay mo lai sanh khi da dang nhap) hien mot lan. Dang mo cua so khac thi doi ve sanh
  const hien = () => { tuMo = true; if (cur() && nho()[cur().id] !== day() && dsHien().length) moSk('', true); else tuMo = false; };
  // DEV: nguoi dang tu khoa cuoc (dev/gioihan.js) thi khong moi chao; hoi khong duoc cung khong hien. LIVE khong co duong nay nen khong hoi
  const dangKhoa = async () => { try { const r = await fetch('/api/gioihan'); return !r.ok || (await r.json()).khoa > 0; } catch { return true; } };
  const thu = async () => {
    if (!doi || $('dlg').open || document.hidden) return; doi = false;
    if (document.documentElement.dataset.moi !== 'DEV') return hien();
    const id = cur()?.id; if (!id || await dangKhoa() || cur()?.id !== id) return;
    if ($('dlg').open || document.hidden) doi = true; else hien(); // trong luc hoi da mo cua so khac: doi ve sanh
  };
  window.skVao = () => { doi = true; setTimeout(thu, 700); };
  $('dlg').addEventListener('close', () => setTimeout(thu, 300)); document.addEventListener('visibilitychange', thu);
})();
