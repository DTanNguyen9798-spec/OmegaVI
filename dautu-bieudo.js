// Bieu do chi so mo phong kieu san: nen hoac duong, nhieu khung xem, so ghi o dinh va day, re hoac cham de xem tung diem.
// Moi so deu tu may chu (GET /api/dt/nen, dautu.js); trang nay chi ve, khong tu sinh diem nao. Dung chung $, api, fmt voi dautu-web.js
{
  const PHUT = 60000, NGAY = 1440, HEP = innerWidth < 600, IT = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // [ma, ten nut, so phut (0 = tu 0 gio hom nay), cac do dai nen, do dai chon san]
  const KHUNG = [
    ['1g', '1 giờ', 60, [1, 5], 1], ['4g', '4 giờ', 240, [1, 5, 15], 5],
    ['nay', 'Hôm nay', 0, [1, 5, 15, 30, 60], HEP ? 30 : 15], ['24g', '24 giờ', NGAY, [1, 5, 15, 30, 60], HEP ? 30 : 15],
    ['7n', '7 ngày', 7 * NGAY, [15, 60, 240, NGAY], HEP ? 240 : 60], ['30n', '30 ngày', 30 * NGAY, [60, 240, NGAY], HEP ? NGAY : 240],
  ];
  const TEN = { 1: '1 phút', 5: '5 phút', 15: '15 phút', 30: '30 phút', 60: '1 giờ', 240: '4 giờ', 1440: '1 ngày' };
  const lech = new Date().getTimezoneOffset(), hai = n => String(n).padStart(2, '0'), noi = t => new Date(t - lech * PHUT); // doc bang getUTC*, trung cach may chu chia nen
  const gioPhut = t => { const d = noi(t); return `${hai(d.getUTCHours())}:${hai(d.getUTCMinutes())}`; }, ngayThang = t => { const d = noi(t); return `${hai(d.getUTCDate())}/${hai(d.getUTCMonth() + 1)}`; };
  const so = v => v.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), so1 = v => v.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const lop = d => d > 0 ? 'tang' : d < 0 ? 'giam' : '', dau = d => d > 0 ? '▲ +' : d < 0 ? '▼ −' : '';
  const phanTram = (c, o) => { const d = c - o; return `${dau(d)}${so(Math.abs(d) * 100 / o)}%`; };
  const phutNay = Math.floor(Date.now() / PHUT) - lech;
  // Vua qua nua dem thi "Hom nay" moi co vai diem: mo san 24 gio
  let khung = KHUNG[phutNay % NGAY < 240 ? 3 : 2], phut = khung[4], kieu = 'nen', ds = [], hien = 0, phai = 0, tro = null, sai = 0, lan = 0, hen = 0, chay = 0, truc = null, dich = null, hinh = null;
  const o = $('bieudo'), nut = (nhom, ma, ten) => `<button type="button" data-${nhom}="${ma}" aria-pressed="false">${ten}</button>`;
  o.innerHTML = `<p class="mo">Chỉ số mô phỏng (để xem, không ảnh hưởng mức trả của gói)</p>
    <div class="bd-dau"><b id="bdGia"></b><span class="doi" id="bdDoi"></span></div><div class="bd-moc" id="bdMoc"></div>
    <div class="bd-nut"><div class="bd-nhom bd-khoang" role="group" aria-label="Khung xem">${KHUNG.map(k => nut('khung', k[0], k[1])).join('')}</div>
      <div class="bd-nhom" role="group" aria-label="Mỗi điểm">${Object.keys(TEN).map(p => nut('phut', p, TEN[p])).join('')}</div>
      <div class="bd-nhom" role="group" aria-label="Kiểu vẽ">${nut('kieu', 'nen', 'Nến')}${nut('kieu', 'duong', 'Đường')}</div></div>
    <div class="bd-doc" id="bdDoc"></div>
    <div class="bd-khung"><canvas id="bdVe" tabindex="0" role="img" aria-label="Biểu đồ chỉ số mô phỏng"></canvas></div>
    <div class="bd-keo"><input type="range" id="bdKeo" min="0" step="1" aria-label="Kéo để xem giờ trước"><div class="bd-nhom"><button type="button" id="bdNho" aria-label="Thu nhỏ">−</button><button type="button" id="bdTo" aria-label="Phóng to">+</button></div></div>
    <p class="mo bd-ghi" id="bdGhi"></p>
    <details class="bd-bang" id="bdBang"><summary>Bảng số liệu từng điểm</summary><div></div></details>`;
  const cv = $('bdVe'), g = cv.getContext('2d'), css = getComputedStyle(o), LEN = css.getPropertyValue('--len').trim(), XUONG = css.getPropertyValue('--xuong').trim(), NEN = css.getPropertyValue('--nen').trim();
  const mau = d => d >= 0 ? LEN : XUONG, chuMau = d => d >= 0 ? '#4be39a' : '#ff8b97', LE = 54, CHAN = 24;
  const bay = () => Date.now() + sai, rongVe = () => Math.max(50, cv.clientWidth - LE);
  const toiDa = () => Math.min(ds.length, Math.floor(rongVe() / (kieu === 'nen' ? 4 : 1.5)));
  const nhin = () => { const n = Math.max(1, Math.min(hien, toiDa())), cuoi = ds.length - Math.min(phai, ds.length - n); return { tu: cuoi - n, n, ds: ds.slice(cuoi - n, cuoi) }; };
  const dauKhung = () => { const p = Math.floor(bay() / PHUT), t = khung[2] ? p - khung[2] + 1 : Math.floor((p - lech) / NGAY) * NGAY + lech; return (Math.floor((t - lech) / phut) * phut + lech) * PHUT; };

  // Dinh va day that su: chi doi chieu khi gia quay dau qua nguong, nen khong ghi so cho dao dong vun
  function dinhDay(a, nguong) {
    const cao = x => kieu === 'nen' ? x.h : x.c, thap = x => kieu === 'nen' ? x.l : x.c, ra = []; let hi = 0, lo = 0, huong = 0;
    for (let i = 1; i < a.length; i++) {
      if (huong >= 0 && cao(a[i]) > cao(a[hi])) hi = i;
      if (huong <= 0 && thap(a[i]) < thap(a[lo])) lo = i;
      if (huong >= 0 && cao(a[hi]) - thap(a[i]) >= nguong && i > hi) { ra.push({ i: hi, v: cao(a[hi]), dinh: true }); huong = -1; lo = i; }
      else if (huong <= 0 && cao(a[i]) - thap(a[lo]) >= nguong && i > lo) { ra.push({ i: lo, v: thap(a[lo]), dinh: false }); huong = 1; hi = i; }
    }
    if (huong > 0) ra.push({ i: hi, v: cao(a[hi]), dinh: true }); if (huong < 0) ra.push({ i: lo, v: thap(a[lo]), dinh: false });
    ra.forEach((x, k) => { x.doi = k ? x.v - ra[k - 1].v : null; x.nang = Math.min(...[ra[k - 1], ra[k + 1]].filter(Boolean).map(y => Math.abs(y.v - x.v)), Infinity); });
    return ra;
  }
  const buocDep = x => { const m = 10 ** Math.floor(Math.log10(x)); return [1, 2, 5, 10].find(k => k * m >= x) * m; };

  function ve() {
    if (!ds.length || !cv.clientWidth) return;
    const W = cv.clientWidth, H = cv.clientHeight, dpr = devicePixelRatio || 1, w = W - LE, h = H - CHAN, v = nhin(), a = v.ds;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.font = `600 ${W < 600 ? 11 : 12}px system-ui,sans-serif`; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const [min, max] = truc, y = t => 10 + (max - t) * (h - 20) / (max - min), x = i => (i + .5) * w / a.length, ngang = (yy, m, net) => { g.strokeStyle = m; g.setLineDash(net || []); g.beginPath(); g.moveTo(0, Math.round(yy) + .5); g.lineTo(w, Math.round(yy) + .5); g.stroke(); g.setLineDash([]); };
    hinh = { w, n: a.length };
    const mo = ds[0].o, cao = Math.max(...ds.map(z => z.h)), thap = Math.min(...ds.map(z => z.l)), cuoi = ds.at(-1);
    // The so tren truc gia: gia hien tai, cao, thap, mo cua; trung cho thi day nhau ra
    const the = [{ v: cuoi.c, m: mau(cuoi.c - cuoi.o), dac: true }, { v: cao, m: LEN }, { v: thap, m: XUONG }, { v: mo, m: '#ffc62e' }].filter((t, i, tat) => t.v >= min && t.v <= max && tat.findIndex(z => z.v === t.v) === i).map(t => ({ ...t, y: y(t.v) })).sort((p, q) => p.y - q.y);
    the.forEach((t, i) => { t.y = Math.max(t.y, 9, i ? the[i - 1].y + 18 : 0); }); for (let i = the.length - 1, tran = h - 8; i >= 0; i--) { the[i].y = Math.min(the[i].y, tran); tran = the[i].y - 18; }
    // Luoi gia va gio
    g.lineWidth = 1; g.textAlign = 'left'; const bg = buocDep((max - min) / (h / 52));
    for (let t = Math.ceil(min / bg) * bg; t <= max; t += bg) { const yy = y(t); ngang(yy, '#ffffff12'); if (the.every(z => Math.abs(z.y - yy) > 16) && yy > 8 && yy < h - 6) { g.fillStyle = '#a797d6'; g.fillText(bg < 1 ? so(t) : so1(t), w + 6, yy); } }
    const pxPhut = w / (a.length * phut), bt = [1, 5, 10, 15, 30, 60, 120, 180, 240, 360, 720, 1440, 2880, 4320, 7200, 10080].find(b => b >= phut && b * pxPhut >= 58) || 14400; g.textAlign = 'center';
    let truocX = -99; a.forEach((z, i) => { const p = z.t / PHUT - lech; if (p % bt) return; const xx = x(i), chu = p % NGAY ? gioPhut(z.t) : ngayThang(z.t); g.strokeStyle = p % NGAY ? '#ffffff0d' : '#ffffff2e'; g.beginPath(); g.moveTo(Math.round(xx) + .5, 0); g.lineTo(Math.round(xx) + .5, h); g.stroke(); if (xx > 18 && xx < w - 14 && xx - truocX > 44) { truocX = xx; g.fillStyle = p % NGAY ? '#a797d6' : '#fff'; g.fillText(chu, xx, h + CHAN / 2); } });
    g.strokeStyle = '#ffffff2e'; g.beginPath(); g.moveTo(w + .5, 0); g.lineTo(w + .5, h + .5); g.lineTo(0, h + .5); g.stroke();
    if (cao <= max) ngang(y(cao), LEN + 'aa', [5, 4]); if (thap >= min) ngang(y(thap), XUONG + 'aa', [5, 4]); if (mo >= min && mo <= max) ngang(y(mo), '#ffc62eaa', [2, 4]);
    if (kieu === 'nen') {
      const b = Math.max(2, Math.min(18, Math.round(w / a.length * .7)));
      a.forEach((z, i) => { const xx = Math.round(x(i)), y1 = y(Math.max(z.o, z.c)), y2 = y(Math.min(z.o, z.c)); g.fillStyle = mau(z.c - z.o); g.fillRect(xx - .5, y(z.h), 1, Math.max(1, y(z.l) - y(z.h))); g.fillRect(xx - b / 2, y1, b, Math.max(1.5, y2 - y1)); });
    } else { // Tren gia mo cua xanh, duoi do
      const ym = Math.max(0, Math.min(h, y(mo))), duong = () => { g.beginPath(); a.forEach((z, i) => i ? g.lineTo(x(i), y(z.c)) : g.moveTo(x(i), y(z.c))); };
      for (const [y0, cao0, m] of [[0, ym, LEN], [ym, h - ym, XUONG]]) {
        g.save(); g.beginPath(); g.rect(0, y0, w, cao0); g.clip(); duong(); g.strokeStyle = m; g.lineWidth = 2; g.stroke();
        g.lineTo(x(a.length - 1), ym); g.lineTo(x(0), ym); g.closePath(); g.fillStyle = m + '26'; g.fill(); g.restore();
      }
      if (w / a.length >= 9) a.forEach((z, i) => { g.fillStyle = mau(z.c - mo); g.beginPath(); g.arc(x(i), y(z.c), 2.5, 0, 7); g.fill(); }); // du cho thi cham tung diem
      if (!phai) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x(a.length - 1), y(cuoi.c), 4, 0, 7); g.fill(); }
    }
    // So o dinh va day: dinh lon ghi truoc, het cho thi bo bot dinh nho (van con cham), phong to se hien du
    const hop = [], vua = q => q[0] >= 0 && q[2] <= w && q[1] >= 1 && q[3] <= h - 1 && hop.every(z => q[2] + 3 < z[0] || q[0] - 3 > z[2] || q[3] < z[1] || q[1] > z[3]);
    const moc = dinhDay(a, (Math.max(...a.map(z => z.h)) - Math.min(...a.map(z => z.l))) * .1);
    for (const m of moc) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x(m.i), y(m.v), 2.2, 0, 7); g.fill(); }
    for (const m of moc.sort((p, q) => q.nang - p.nang)) {
      const gia = so1(m.v), doi = m.doi === null ? '' : (m.doi > 0 ? '▲' : '▼') + so1(Math.abs(m.doi)), huong = m.dinh ? -1 : 1;
      for (const hang of doi && W >= 600 ? [[gia, doi], [gia]] : [[gia]]) {
        const r = Math.max(...hang.map(c => g.measureText(c).width)), xx = Math.max(r / 2 + 1, Math.min(w - r / 2 - 2, x(m.i))), y0 = y(m.v) + huong * 6, cao0 = hang.length * 14, q = [xx - r / 2, m.dinh ? y0 - cao0 : y0, xx + r / 2, m.dinh ? y0 : y0 + cao0];
        if (!vua(q)) continue;
        hop.push(q); g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = NEN;
        hang.forEach((c, k) => { const yy = y0 + huong * (7 + 14 * k); g.strokeText(c, xx, yy); g.fillStyle = k ? chuMau(m.doi) : '#fff'; g.fillText(c, xx, yy); }); g.lineWidth = 1; break;
      }
    }
    const nhanTruc = (t, yy, nen, chu, vien) => { g.fillStyle = nen; g.fillRect(w + 1, yy - 8.5, LE - 2, 17); if (vien) { g.strokeStyle = vien; g.strokeRect(w + 1.5, yy - 8, LE - 3, 16); } g.fillStyle = chu; g.textAlign = 'left'; g.fillText(t, w + 6, yy + .5); };
    for (const t of the) nhanTruc(so(t.v), t.y, t.dac ? t.m : NEN, t.dac ? '#0b0918' : '#fff', t.dac ? '' : t.m);
    const k = tro === null ? -1 : a.findIndex(z => z.t === tro);
    if (k >= 0) {
      const z = a[k], xx = Math.round(x(k)) + .5, chu = phut === NGAY ? ngayThang(z.t) : `${ngayThang(z.t)} ${gioPhut(z.t)}`, r = g.measureText(chu).width / 2 + 6, xc = Math.max(r, Math.min(w - r, xx));
      ngang(y(z.c), '#ffffff99', [3, 3]); g.strokeStyle = '#ffffff99'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx, h); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(xx, y(z.c), 4, 0, 7); g.fill(); nhanTruc(so(z.c), Math.max(9, Math.min(h - 9, y(z.c))), '#fff', '#0b0918');
      g.fillStyle = '#fff'; g.fillRect(xc - r, h + 3, r * 2, CHAN - 5); g.fillStyle = '#0b0918'; g.textAlign = 'center'; g.fillText(chu, xc, h + CHAN / 2 + .5);
    }
  }
  const lucDiem = z => phut === NGAY ? ngayThang(z.t) : `${ngayThang(z.t)} ${gioPhut(z.t)}`;
  function doc() { // dong so lieu cua diem dang tro, khong tro thi diem moi nhat
    const z = tro === null ? ds.at(-1) : ds.find(d => d.t === tro) || ds.at(-1), d = z.c - z.o;
    $('bdDoc').innerHTML = [['Thời điểm', lucDiem(z)], ['Mở', so(z.o)], ['Cao', so(z.h)], ['Thấp', so(z.l)], ['Đóng', so(z.c)], ['Thay đổi', phanTram(z.c, z.o), lop(d)]].map(([t, v, l]) => `<span class="${l || ''}"><small>${t}</small>${v}</span>`).join('');
  }
  function bang() {
    if (!$('bdBang').open) return;
    $('bdBang').lastElementChild.innerHTML = `<table><thead><tr>${['Thời điểm', 'Mở', 'Cao', 'Thấp', 'Đóng', 'Thay đổi'].map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${nhin().ds.toReversed().map(z => `<tr><td>${lucDiem(z)}</td><td>${so(z.o)}</td><td>${so(z.h)}</td><td>${so(z.l)}</td><td>${so(z.c)}</td><td class="${lop(z.c - z.o)}">${phanTram(z.c, z.o)}</td></tr>`).join('')}</tbody></table>`;
  }
  function trucMoi() { const a = nhin().ds, thap = Math.min(...a.map(z => z.l)), cao = Math.max(...a.map(z => z.h)), le = Math.max(.5, (cao - thap) * (cv.clientWidth < 600 ? .09 : .13)); return [thap - le, cao + le]; }
  // muot: truc gia va gia cuoi truot toi cho moi thay vi nhay
  function capNhat(muot, giaCu) {
    if (!ds.length) return;
    const n = Math.max(1, Math.min(hien, toiDa())), z = ds.at(-1), mo = ds[0].o, d = z.c - mo, cao = ds.reduce((p, q) => q.h > p.h ? q : p), thap = ds.reduce((p, q) => q.l < p.l ? q : p); phai = Math.min(phai, ds.length - n);
    $('bdGia').textContent = so(z.c); $('bdDoi').className = 'doi ' + lop(d); $('bdDoi').textContent = `${dau(d)}${so(Math.abs(d))} (${phanTram(z.c, mo).replace(/^[▲▼] /, '')})`;
    $('bdMoc').innerHTML = [['Mở cửa', mo, '#ffc62e'], ['Cao nhất', cao.h, LEN, cao], ['Thấp nhất', thap.l, XUONG, thap]].map(([t, v, m, luc]) => `<span><i style="border-color:${m}"></i><span>${t}</span> <b>${so(v)}</b>${luc ? ` <span>${khung[2] > NGAY ? ngayThang(luc.t) : gioPhut(luc.t)}</span>` : ''}</span>`).join('');
    const keo = $('bdKeo'); keo.max = ds.length - n; keo.value = ds.length - n - phai; keo.style.visibility = ds.length > n ? '' : 'hidden'; $('bdNho').disabled = n >= toiDa(); $('bdTo').disabled = n <= 12;
    o.querySelectorAll('[data-khung]').forEach(b => b.setAttribute('aria-pressed', b.dataset.khung === khung[0])); o.querySelectorAll('[data-kieu]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kieu === kieu));
    o.querySelectorAll('[data-phut]').forEach(b => { b.hidden = !khung[3].includes(+b.dataset.phut); b.setAttribute('aria-pressed', +b.dataset.phut === phut); });
    doc(); bang(); cancelAnimationFrame(chay); dich = trucMoi();
    if (!muot || IT || !truc) { truc = dich; ve(); return; }
    const tu = truc, that = z.c, t0 = performance.now(), buoc = t => { const k = Math.min(1, Math.max(0, (t - t0) / 500)), e = 1 - (1 - k) ** 3; truc = tu.map((v, i) => v + (dich[i] - v) * e); z.c = giaCu + (that - giaCu) * e; ve(); z.c = that; if (k < 1) chay = requestAnimationFrame(buoc); }; buoc(t0);
  }
  // moi: tai ca khung; khong thi chi hoi tu nen cuoi tro di roi noi vao
  async function tai(moi) {
    const lanNay = ++lan; clearTimeout(hen); let cho = 10000; if (!moi && ds.length && ds.at(-1).t < dauKhung()) moi = true; // ngu lau hon ca khung
    try {
      const d = await api(`dt/nen?tu=${moi || !ds.length ? dauKhung() : ds.at(-1).t}&phut=${phut}&lech=${lech}`); if (lanNay !== lan) return;
      const saiCu = sai; sai = d.nay - Date.now(); if (moi && Math.abs(sai - saiCu) > PHUT) return tai(true); // dong ho may lech: xin lai theo gio may chu
      const them = d.nen.map(([mo, h, l, c], i) => ({ t: d.tu + i * phut * PHUT, o: mo, h, l, c })), cuoi = ds.at(-1);
      if (moi || !cuoi) { ds = them; hien = Infinity; phai = 0; tro = null; o.hidden = false; capNhat(); }
      else {
        const tat = hien >= ds.length, dai = ds.length, dauK = dauKhung(); ds = [...ds.filter(z => z.t < them[0].t), ...them]; if (phai) phai += ds.length - dai; ds = ds.filter(z => z.t >= dauK); if (tat) hien = Infinity;
        if (tro !== null && tro < dauK) tro = null; capNhat(true, ds.at(-1).t === cuoi.t ? cuoi.c : ds.at(-1).o);
      }
      $('bdGhi').textContent = `Mỗi phút có một điểm mới, tự cập nhật. Giờ theo máy của bạn.`; cho = PHUT - d.nay % PHUT + 300 + Math.random() * 1200;
    } catch (e) { if (lanNay !== lan) return; if (e.status === 401) { o.hidden = true; return; } o.hidden = false; $('bdGhi').textContent = e.message; }
    hen = setTimeout(() => { if (!document.hidden) tai(!ds.length); }, cho);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !o.hidden) tai(!ds.length); });
  o.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.khung) { khung = KHUNG.find(k => k[0] === d.khung); phut = khung[4]; tai(true); } else if (d.phut) { phut = +d.phut; tai(true); }
    else if (d.kieu) { kieu = d.kieu; capNhat(); }
    else if (b.id === 'bdTo' || b.id === 'bdNho') { const n = nhin().n, moi = Math.round(b.id === 'bdTo' ? n / 1.6 : n * 1.6); hien = moi >= ds.length ? Infinity : Math.max(12, moi); capNhat(); }
    if (d.khung || d.phut) { for (const nhom of ['khung', 'phut']) if (d[nhom]) o.querySelectorAll(`[data-${nhom}]`).forEach(z => z.setAttribute('aria-pressed', z === b)); }
  });
  $('bdKeo').oninput = e => { phai = +e.target.max - +e.target.value; tro = null; capNhat(); };
  $('bdBang').ontoggle = bang;
  const chi = e => { if (!hinh) return; const v = nhin(), i = Math.floor((e.clientX - cv.getBoundingClientRect().left) * hinh.n / hinh.w); tro = v.ds[Math.max(0, Math.min(v.n - 1, i))].t; doc(); ve(); }, bo = () => { if (tro !== null && ds.length) { tro = null; doc(); ve(); } };
  cv.addEventListener('pointerdown', chi); cv.addEventListener('pointermove', chi); cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') bo(); });
  document.addEventListener('pointerdown', e => { if (!o.contains(e.target)) bo(); });
  cv.addEventListener('keydown', e => {
    const b = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (e.key === 'Escape') return bo(); if (!b || !ds.length) return; e.preventDefault();
    const v = nhin(), i = tro === null ? v.n - 1 : v.ds.findIndex(z => z.t === tro) + b; tro = v.ds[Math.max(0, Math.min(v.n - 1, i))].t; doc(); ve();
  });
  new ResizeObserver(() => { if (ds.length) capNhat(); }).observe(cv);
  tai(true);
}
