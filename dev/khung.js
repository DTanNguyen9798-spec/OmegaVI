// Khung tren cua sanh ban DEV: loi tat o dau trang, bong bong chat ho tro, trang dang nhap. LIVE khong nap tep nay.
document.addEventListener('DOMContentLoaded', () => {
  const lobby = document.getElementById('lobby'), header = document.querySelector('header'), dlg = document.getElementById('dlg'), body = document.getElementById('body');
  if (!lobby || !header) return;
  const tao = (the, lop, chu) => { const e = document.createElement(the); if (lop) e.className = lop; if (chu) e.textContent = chu; return e; };
  const lienKet = (lop, href, chu) => { const a = tao('a', lop, chu); a.href = href; return a; };

  // Banh Xe Vinh dien thoai dung (dev/khungman.css): quay xong giu banh xe phong to them mot nhip de xem so, cham thi thu ngay
  if (body && dlg) {
    let dangQuay = false, hen = 0;
    const thu = () => { clearTimeout(hen); dlg.classList.remove('rl-xem'); };
    new MutationObserver(() => {
      const quay = body.classList.contains('busy') && dlg.classList.contains('g-roulette');
      if (dangQuay && !quay && dlg.open && dlg.classList.contains('g-roulette')) { thu(); dlg.classList.add('rl-xem'); hen = setTimeout(thu, 1300); }
      dangQuay = quay;
    }).observe(body, { attributes: true, attributeFilter: ['class'] });
    dlg.addEventListener('pointerdown', thu, true); dlg.addEventListener('close', thu);
  }

  // Loi vao cac tep *-sanh.js chen truoc sanh: bo di, gom len dau trang. Rieng canh bao "co yeu cau dat lai mat khau" thi giu (an toan tai khoan)
  const don = () => {
    for (const p of [...lobby.parentElement.children]) if (p.tagName === 'P' && p.querySelector('a[href="toi"],a[href="dautu.html"],a[href="gioithieu.html"],a[href="naprut.html"]')) p.remove();
    const q = document.getElementById('kpLink'); if (q) q.parentElement.hidden = !q.classList.contains('go');
  };
  don();
  const kp = document.getElementById('kpLink'); if (kp) new MutationObserver(don).observe(kp, { attributes: true, attributeFilter: ['class'] });

  const nav = tao('div', 'khung'), dauTu = lienKet('k-dautu', 'dautu.html'), caNhan = tao('button', 'k-nut'), bang = tao('div', 'k-bang');
  const dola = tao('i', 'k-dola', '$'); dola.setAttribute('aria-hidden', 'true');
  const chuDt = tao('span'); chuDt.append(tao('b', '', 'Đầu tư'), tao('small', '', 'mô phỏng bằng chip')); dauTu.append(dola, chuDt);
  caNhan.type = 'button'; caNhan.textContent = 'Cá nhân'; caNhan.setAttribute('aria-expanded', 'false');
  bang.hidden = true;
  const taiKhoan = tao('button', '', 'Tài khoản, đăng nhập'); taiKhoan.type = 'button';
  bang.append(lienKet('', 'toi', 'Ván của tôi và biên lai'), lienKet('', 'gioithieu.html', 'Mã giới thiệu và hoa hồng'), taiKhoan);
  const dong = () => { bang.hidden = true; caNhan.setAttribute('aria-expanded', 'false'); };
  caNhan.onclick = e => { e.stopPropagation(); bang.hidden = !bang.hidden; caNhan.setAttribute('aria-expanded', String(!bang.hidden)); };
  addEventListener('click', e => { if (!bang.contains(e.target)) dong(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') dong(); });
  taiKhoan.onclick = () => { dong(); document.querySelector('.me').click(); };
  nav.append(lienKet('k-nut', 'naprut.html', 'Nạp / Rút'), lienKet('k-nut', 'cuahang.html', 'Cửa hàng chip'), dauTu, caNhan, bang);
  header.after(nav);

  // ---- Chat ho tro: dung phieu ho tro san co (hotro.js), nhan vien tra loi o trang quan tri Ho tro
  const TIEUDE = 'Chat hỗ trợ', goi = async (duong, du) => {
    const r = await fetch('/api/' + duong, du ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(du) } : {});
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'Không gửi được, thử lại nhé.'), { status: r.status }); return j;
  };
  const bong = tao('button', 'k-bong'), hop = tao('section', 'k-chat'), tin = tao('div', 'k-tin'), bao = tao('p', 'k-bao'), gui = tao('form'), o = tao('input'), nut = tao('button', '', 'Gửi'), dn = tao('button', 'k-dn', 'Đăng nhập để chat');
  bong.type = 'button'; bong.setAttribute('aria-label', 'Chat với hỗ trợ viên'); bong.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>';
  const dau = tao('header'), tat = tao('button', '', '×'); tat.type = 'button'; tat.setAttribute('aria-label', 'Đóng'); dau.append(tao('b', '', 'Hỗ trợ viên'), lienKet('', 'hotro.html', 'Câu hỏi thường gặp'), tat);
  o.maxLength = 1980; o.required = true; o.minLength = 2; o.placeholder = 'Nhập tin nhắn…'; o.setAttribute('aria-label', 'Tin nhắn'); gui.append(o, nut);
  dn.type = 'button'; hop.hidden = true; hop.setAttribute('aria-label', 'Chat với hỗ trợ viên'); hop.append(dau, tin, bao, dn, gui); bao.setAttribute('role', 'status');
  document.body.append(hop, bong);
  let phieu = null, hen = 0, daVe = '', dangGui = false;
  const tai = async () => {
    try {
      // Khach: hoi api/state (200 ca khi chua dang nhap) truoc, goi ht/toi thi console bao 401. taiKhoan co the chua biet nguoi da dang nhap nen khong dua rieng vao no
      if (!window.taiKhoan?.nguoi() && !(await goi('state?ver=')).user) throw Object.assign(new Error(), { status: 401 });
      const ds = (await goi('ht/toi')).ds; phieu = ds.find(p => p.chat && p.traLoiDuoc && p.tin.filter(m => m.vai !== 'nv').length < 30) || null;
      dn.hidden = true; gui.hidden = false;
      nut.disabled = false; const xem = phieu || ds.find(p => p.chat), tins = xem ? xem.tin : [], khoa = JSON.stringify(tins);
      if (khoa === daVe && tin.childElementCount) return;
      daVe = khoa; tin.replaceChildren(tao('p', 'nv', 'Chào bạn! Bạn cần giúp gì? Hỗ trợ viên sẽ trả lời ngay tại đây.'), ...tins.map(m => tao('p', m.vai === 'nv' ? 'nv' : 'toi', m.nd.replace(TIEUDE + ': ', '')))); tin.scrollTop = tin.scrollHeight;
    } catch (e) {
      if (e.status !== 401) { bao.textContent = e.message; return; }
      daVe = ''; dn.hidden = false; gui.hidden = true; tin.replaceChildren(tao('p', 'nv', 'Đăng nhập để chat và xem trả lời của hỗ trợ viên.'));
    }
  };
  const mo = co => { hop.hidden = !co; bong.hidden = co; clearInterval(hen); if (co) { bao.textContent = ''; phieu = null; daVe = ''; tin.replaceChildren(); nut.disabled = true; tai(); hen = setInterval(() => { if (!document.hidden) tai(); }, 5000); } };
  bong.onclick = () => mo(true); tat.onclick = () => mo(false);
  gui.onsubmit = async e => {
    e.preventDefault(); const nd = o.value.trim(); if (nd.length < 2 || dangGui || nut.disabled) return;
    dangGui = nut.disabled = true; bao.textContent = '';
    try {
      if (phieu) await goi('ht/them', { id: phieu.id, noidung: nd }); else await goi('ht/gui', { loai: 'khac', tieude: TIEUDE, chat: true, noidung: `${TIEUDE}: ${nd}` });
      o.value = ''; await tai();
    } catch (x) { bao.textContent = x.message; }
    dangGui = nut.disabled = false;
  };

  // ---- Trang dang nhap: khung tai khoan cua g/net.js phong ra ca man hinh (giu nguyen xac thuc, captcha, quen mat khau)
  const moDangNhap = () => { if (window.taiKhoan?.nguoi()) return false; document.querySelector('.me').click(); body.querySelector('.tk .go')?.click(); return !!body.querySelector('form.tkf'); };
  dn.onclick = () => { if (window.taiKhoan?.nguoi()) return tai(); mo(false); moDangNhap(); };
  new MutationObserver(() => {
    const f = body.querySelector('form.tkf'); dlg.classList.toggle('k-dangnhap', !!f);
    if (!f || body.querySelector('.k-hieu')) return;
    const hieu = tao('div', 'k-hieu'); hieu.innerHTML = '<strong>Omega<em>VI</em></strong><span>Vịnh trò chơi mở cửa cả ngày</span><ul><li><b>1.000</b> điểm danh mỗi ngày</li><li><b>1 lượt</b> quay miễn phí</li><li><b>18+</b> chỉ cho người lớn</li></ul>';
    const thu = tao('button', 'k-thu', 'Chơi thử, chưa cần tài khoản'); thu.type = 'button'; thu.onclick = () => dlg.close();
    body.prepend(hieu); body.append(thu);
  }).observe(body, { childList: true });
  dlg.addEventListener('close', () => dlg.classList.remove('k-dangnhap'));

  // Khach moi vao (moi phien trinh duyet mot lan): hien trang dang nhap sau khi qua cau hoi 18 tuoi
  const tuoi = document.getElementById('tuoi');
  const chaoKhach = async () => {
    if (sessionStorage.getItem('ov_dn') || navigator.webdriver) return;
    // api/state trả 200 cho cả khách (user trống), không làm console báo 401
    const s = await fetch('/api/state?ver=').then(r => r.ok ? r.json() : null).catch(() => null);
    if (!s || s.user) return;
    for (let i = 0; i < 40; i++) { // cho khung tai khoan cua g/net.js san sang
      if (tuoi?.open || dlg.open) return;
      if (moDangNhap()) { sessionStorage.setItem('ov_dn', '1'); return; }
      dlg.close(); await new Promise(r => setTimeout(r, 150));
    }
  };
  if (tuoi?.open) tuoi.addEventListener('close', () => setTimeout(chaoKhach, 200), { once: true }); else setTimeout(chaoKhach, 600);
});
