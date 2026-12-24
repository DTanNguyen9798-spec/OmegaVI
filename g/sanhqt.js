// Phan nguoi choi thay cua quantri.js: bang xep hang, doi diem lay do trong tro, khung anh va danh hieu dang deo, anh dai dien.
// Anh dai dien: ma nhu ANH_DD o quantri.js (test/avatar.test.js so hai bang), hinh o assets/generated/avatar/lop. Ma la hay chua chon thi hien ho
const ANH_DD = { ho: 'Hổ', trau: 'Trâu', meo: 'Mèo', cho: 'Chó', tho: 'Thỏ', heo: 'Heo', ga: 'Gà trống', vit: 'Vịt đội nón', ech: 'Ếch', voi: 'Voi', khi: 'Khỉ', cu: 'Cú mèo', rua: 'Rùa', sen: 'Hoa sen', den: 'Đèn lồng' };
const anhMa = ma => Object.hasOwn(ANH_DD, ma ?? '') ? ma : 'ho', anhDuong = ma => (ma = anhMa(ma)) === 'ho' ? 'assets/generated/trong/lop/avaho.webp' : `assets/generated/avatar/lop/${ma}.webp`;
const anhVe = (ma, k = '') => `<span class="ava dd${anhMa(ma) === 'ho' ? '' : ' kin'}" ${k ? `data-khung="${esc(k)}"` : ''}><img src="${anhDuong(ma)}" alt="" draggable="false"></span>`;
window.anhToi = () => anhVe(w.deo?.anh); // cac ban bai goi khi ve ghe cua nguoi choi
(() => {
  const KHUNG = ['vang', 'ngoc', 'lua', 'bang', 'sen', 'saobang'], coMay = 'api' in (document.documentElement?.dataset || {});
  const lay = async p => { try { const r = await fetch('/api/' + p); return r.ok ? await r.json() : { loi: (await r.json()).error }; } catch { return { loi: 'Không nối được máy chủ' }; } };
  function deo() {
    const a = document.querySelector('.me .ava'), lv = $('lv'), k = w.deo?.khung; if (!a) return;
    if (KHUNG.includes(k)) a.dataset.khung = k; else delete a.dataset.khung;
    const i = a.querySelector('img'), u = anhDuong(w.deo?.anh); if (i && i.getAttribute('src') !== u) i.src = u;
    a.classList.toggle('kin', !!i && anhMa(w.deo?.anh) !== 'ho');
    let h = document.querySelector('.me .hieu'); if (!w.deo?.danhhieu) return h?.remove();
    if (!h) { h = document.createElement('small'); h.className = 'hieu'; h.dataset.goc = ''; lv.after(h); } h.textContent = w.deo.danhhieu;
  }
  const luu0 = window.onSave; window.onSave = () => { luu0?.(); deo(); mangAnh(); };
  // Khach chon anh roi moi dang ky: tai khoan tao hom nay ma chua chon anh thi mang anh do theo (may chu khong nhan do dang deo luc dang ky)
  let anhKhach;
  function mangAnh() {
    const t = window.taiKhoan?.nguoi(); if (!t) return void (anhKhach = w.deo?.anh);
    const ma = anhKhach; anhKhach = undefined; if (!ma || w.deo?.anh || t.tao !== day() || anhMa(ma) !== ma) return;
    setTimeout(() => { if (window.taiKhoan.nguoi()?.id === t.id && !w.deo?.anh) { w.deo = { ...w.deo, anh: ma }; save(); } });
  }

  views.anhdd = () => {
    const dang = anhMa(w.deo?.anh);
    $('body').innerHTML = `<h2 id="ddT">Ảnh đại diện</h2><p class="ddTo">${anhVe(dang, KHUNG.includes(w.deo?.khung) ? w.deo.khung : '')}<b role="status">${ANH_DD[dang]}</b></p><div class="ddBo" role="radiogroup" aria-labelledby="ddT">${Object.entries(ANH_DD).map(([ma, ten]) => `<label><input type="radio" name="ddAnh" value="${ma}" ${ma === dang ? 'checked' : ''}>${anhVe(ma)}<span>${ten}</span></label>`).join('')}</div><p class="rule">Chọn là đổi ngay. Người khác thấy ảnh này ở bảng xếp hạng.</p>`;
    $('body').querySelectorAll('[name=ddAnh]').forEach(o => o.onchange = () => {
      w.deo = { ...w.deo, anh: o.value }; save(); beep(660);
      const to = $('body').querySelector('.ddTo'); to.querySelector('.ava').outerHTML = anhVe(o.value, KHUNG.includes(w.deo.khung) ? w.deo.khung : ''); to.querySelector('b').textContent = ANH_DD[o.value];
    });
  };
  views.bxh = async () => {
    $('body').innerHTML = '<h2>Bảng xếp hạng</h2><p class="msg">Đang tải…</p>'; const m = $('body').querySelector('.msg'), r = await lay('bxh'); if (!m.isConnected) return;
    m.outerHTML = r.loi ? `<p class="msg">${esc(r.loi)}</p>` : `<p class="rule">20 tài khoản nhiều chip nhất. Chip chỉ để chơi, không có giá trị tiền.</p><ol class="bxh">${r.list.map((p, i) => `<li><i>${i + 1}</i>${anhVe(p.anh, KHUNG.includes(p.khung) ? p.khung : '')}<span data-goc>${esc(p.ten)}${p.danhhieu ? `<small>${esc(p.danhhieu)}</small>` : ''}</span><b>${fmt(p.chip)}</b></li>`).join('')}</ol>`;
  };
  views.doidiem = async (note = '') => {
    if (!window.doiThuong?.co()) return void ($('body').innerHTML = '<h2>Đổi điểm</h2><p class="msg">Đăng nhập ở mục Tính năng để đổi điểm.</p>');
    $('body').innerHTML = '<h2>Đổi điểm</h2><p class="msg">Đang tải…</p>'; const m = $('body').querySelector('.msg'), r = await lay('doithuong'); if (!m.isConnected) return;
    if (r.loi) return void (m.textContent = r.loi);
    const co = w.free + w.paid, tui = w.tui || {}, LOAI = { chip: 'Chip', khung: 'Khung ảnh', danhhieu: 'Danh hiệu' };
    $('body').innerHTML = `<h2>Đổi điểm</h2><p>Điểm dùng được: ${fmt(co)}</p><p class="msg" role="status">${esc(note)}</p><div class="doi">${r.mon.map(x => { const roi = tui[x.loai]?.includes(x.giatri); return `<div class="cell promo"><span class="ava" ${x.loai === 'khung' ? `data-khung="${esc(x.giatri)}"` : ''}>${x.loai === 'chip' ? hinh('chip') : 'Ω'}</span><div><b data-goc>${esc(x.ten)}</b><small>${x.loai === 'chip' ? `Nhận ${fmt(+x.giatri)} chip` : LOAI[x.loai]}</small>${x.loai === 'danhhieu' ? `<small data-goc>${esc(x.giatri)}</small>` : ''}<strong>${fmt(x.gia)} điểm</strong></div><button class="go" data-doi="${x.id}" ${roi || co < x.gia ? 'disabled' : ''}>${roi ? 'Đã có' : 'Đổi'}</button></div>`; }).join('') || '<p class="empty">Chưa có món nào.</p>'}</div>
      ${['khung', 'danhhieu'].filter(k => tui[k]?.length).map(k => `<label class="row">${LOAI[k]}<select data-deo="${k}"><option value="">Không dùng</option>${tui[k].map(v => `<option data-goc value="${esc(v)}" ${w.deo?.[k] === v ? 'selected' : ''}>${esc(k === 'khung' ? r.khung[v] ?? v : v)}</option>`).join('')}</select></label>`).join('')}<p class="rule">Chỉ đổi được đồ dùng trong trò, không đổi ra tiền hay quà.</p>`;
    $('body').querySelectorAll('[data-doi]').forEach(b => b.onclick = async () => { b.disabled = true; const k = await window.doiThuong.doi(+b.dataset.doi); if (b.isConnected) { if (k.ok) beep(520, 660, 880); views.doidiem(k.ok ? 'Đã đổi xong' : k.error); } });
    $('body').querySelectorAll('[data-deo]').forEach(s => s.onchange = () => { w.deo = { ...w.deo, [s.dataset.deo]: s.value || undefined }; save(); });
  };
  const menu0 = window.onMenu;
  window.onMenu = () => {
    $('body').querySelector('.grid2')?.insertAdjacentHTML('beforebegin', `<button class="cell ddMo" data-open="anhdd">${anhToi()}<span>Đổi ảnh đại diện<small>${ANH_DD[anhMa(w.deo?.anh)]}</small></span></button>`);
    if (coMay) $('body').querySelector('.grid2')?.insertAdjacentHTML('beforeend', `<button class="cell" data-open="bxh">${hinh('cup')}Bảng xếp hạng</button><button class="cell" data-open="doidiem">${hinh('qua')}Đổi điểm</button>`); menu0?.();
  };
})();
