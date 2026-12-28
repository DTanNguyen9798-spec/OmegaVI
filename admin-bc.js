// Trang Bao cao. Nap sau admin-qt.js va baocao-tinh.js. Du lieu: api 'qt/bc' (may chu: quantri.js; DEV tinh: dev/quantri-tinh.js).
// Mau bieu do da kiem bang bo kiem mau cho nen toi #1a0745. Bieu do ve theo dung be rong o chua, nen chu khong bi thu nho tren dien thoai.
(() => {
  const MAU = ['#3987e5', '#c98500', '#199e70'], KHAC = '#8f80b8', AM = '#e66767';
  const { pt, TIN, DV } = QT;
  const dong = n => `${num(Math.round(n))} đ`, dau = n => (n > 0 ? '+' : '') + num(Math.round(n));
  const ngan = n => { const a = Math.abs(n), f = (x, t) => x.toFixed(Math.abs(x) < 10 && x % 1 ? 1 : 0).replace('.', ',') + t; return a >= 1e9 ? f(n / 1e9, ' tỷ') : a >= 1e6 ? f(n / 1e6, ' tr') : a >= 1e4 ? f(n / 1e3, ' N') : num(Math.round(n * 10) / 10); };
  const dm = d => `${d.slice(8)}/${d.slice(5, 7)}`;
  const pt1 = x => x == null ? '—' : pt(x, 1);

  let chon = '30', tuy = null, tuyTot = null, loai = 'nguoi', du = null, so = null, bd = [], trangNg = 0;
  const ky = () => chon === 'tuy' ? tuy : [day(+chon - 1), day()];

  // ===== Bieu do =====
  // s: { nhan: ngan theo cot, dau: tieu de o chu thich, chuoi: [{ ten, mau, y, net? }], kieu: 'duong' | 'cot' | 'chong' | 'lech', fmt }
  function khung(s, mo) {
    const i = bd.push(s) - 1, chu = s.kieu === 'lech' ? [[MAU[0], s.duong], [AM, s.am]] : s.chuoi.length > 1 ? s.chuoi.map(c => [c.mau, c.ten, c.net]) : [];
    const co = s.chuoi.some(c => c.y.some(v => v));
    return `<figure class="bc-bd"><figcaption><b>${s.ten}</b>${du.giaLap ? '<span class="bc-gl">Giả lập</span>' : ''}${mo ? `<small>${mo}</small>` : ''}</figcaption>${co ? `${chu.length ? `<div class="chugiai">${chu.map(([m, t, net]) => `<span><i class="${net ? 'net' : ''}" style="background:${m};color:${m}"></i>${esc(t)}</span>`).join('')}</div>` : ''}<div class="bc-ve" data-bd="${i}"></div>` : `<p class="empty">${s.trong || 'Chưa có số liệu trong khoảng này.'}</p>`}</figure>`;
  }
  function ve() {
    document.querySelectorAll('[data-bd]').forEach(el => {
      const s = bd[+el.dataset.bd], W = Math.max(240, el.clientWidth), H = 210, L = 52, R = 6, T = 8, D = 22, n = s.nhan.length;
      const gop = s.kieu === 'chong' ? s.nhan.map((_, i) => s.chuoi.reduce((t, c) => t + c.y[i], 0)) : s.chuoi.flatMap(c => c.y);
      const cao = Math.max(0, ...gop), thap = Math.min(0, ...gop), m = 10 ** Math.floor(Math.log10(Math.max(1, cao - thap) / 3)), buoc = Math.max(1, Math.ceil([1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= (cao - thap) / 3) || 1)); // so nguyen: khong co nua nguoi, nua van
      const tren = Math.max(buoc, Math.ceil(cao / buoc) * buoc), duoi = Math.floor(thap / buoc) * buoc, y = v => T + (tren - v) / (tren - duoi) * (H - T - D), b = (W - L - R) / n, x = i => L + b * (i + .5);
      let h = '';
      for (let v = duoi; v <= tren + buoc / 2; v += buoc) h += `<path d="M${L} ${y(v)}H${W - R}" stroke="${v === 0 ? '#ffffff55' : '#ffffff1f'}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${ngan(v)}</text>`;
      const cach = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((W - L) / 46))));
      s.nhan.forEach((t, i) => { if (!((n - 1 - i) % cach)) h += `<text x="${Math.min(x(i), W - 16)}" y="${H - 6}" text-anchor="middle">${t}</text>`; });
      // Cot bo 4px o dau du lieu, chan phang tren truc 0
      const cot = (cx, rong, tu, den, mau, bo) => { const a = y(Math.max(tu, den)), z = y(Math.min(tu, den)), c = z - a; if (c <= .2) return ''; const k = bo ? Math.min(4, rong / 2, c) : 0, len = den >= tu; return len ? `<path fill="${mau}" d="M${cx} ${z}V${a + k}q0 ${-k} ${k} ${-k}h${rong - 2 * k}q${k} 0 ${k} ${k}V${z}z"/>` : `<path fill="${mau}" d="M${cx} ${a}V${z - k}q0 ${k} ${k} ${k}h${rong - 2 * k}q${k} 0 ${k} ${-k}V${a}z"/>`; };
      const rc = Math.max(2, Math.min(22, b - 2));
      if (s.kieu === 'lech') s.chuoi[0].y.forEach((v, i) => { h += cot(x(i) - rc / 2, rc, 0, v, v < 0 ? AM : MAU[0], true); });
      else if (s.kieu === 'chong') s.nhan.forEach((_, i) => { let t = 0; const co = s.chuoi.filter(c => c.y[i] > 0); co.forEach((c, k) => { h += cot(x(i) - rc / 2, rc, t, t + c.y[i], c.mau, k === co.length - 1); if (k) h += `<path d="M${x(i) - rc / 2} ${y(t)}h${rc}" stroke="#1a0745" stroke-width="2"/>`; t += c.y[i]; }); });
      else {
        const cotChuoi = s.kieu === 'cot' ? s.chuoi.filter(c => !c.net) : [];
        cotChuoi.forEach(c => c.y.forEach((v, i) => { h += cot(x(i) - rc / 2, rc, 0, v, c.mau, true); }));
        for (const c of s.chuoi) {
          if (cotChuoi.includes(c)) continue;
          h += `<path fill="none" stroke="${c.mau}" stroke-width="2" stroke-linejoin="round" ${c.net ? 'stroke-dasharray="5 4"' : ''} d="${c.y.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')}"/>`;
          if (n < 3) c.y.forEach((v, i) => { h += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${c.mau}" stroke="#1a0745" stroke-width="2"/>`; });
        }
      }
      el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="${esc(s.ten)}. Dùng phím mũi tên để xem từng cột.">${h}<path class="bc-doc" d="" stroke="#ffffffaa"/></svg><div class="meo" hidden></div>`;
      const svg = el.firstChild, k = el.lastChild, doc = svg.querySelector('.bc-doc'); let o = n - 1;
      const xem = i => {
        o = Math.max(0, Math.min(n - 1, i)); doc.setAttribute('d', `M${x(o)} ${T}V${H - D}`);
        k.innerHTML = `<b>${s.dau[o]}</b>${s.chuoi.map(c => `<br><i style="background:${s.kieu === 'lech' && c.y[o] < 0 ? AM : c.mau}"></i>${esc(c.ten)}: <b>${s.fmt(c.y[o])}</b>`).join('')}`; k.hidden = false;
        k.style.left = `${Math.max(0, Math.min(W - k.offsetWidth, x(o) + (x(o) > W / 2 ? -k.offsetWidth - 10 : 10)))}px`;
      };
      const tat = () => { k.hidden = true; doc.setAttribute('d', ''); };
      svg.onpointermove = svg.onpointerdown = e => xem(Math.floor((e.clientX - svg.getBoundingClientRect().left - L) / b));
      svg.onpointerleave = e => { if (e.pointerType === 'mouse') tat(); };
      svg.onfocus = () => xem(o); svg.onblur = tat;
      svg.onkeydown = e => { const b = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (b) { e.preventDefault(); xem(o + b); } };
    });
  }
  let hen;
  addEventListener('resize', () => { clearTimeout(hen); hen = setTimeout(ve, 150); });

  // ===== Tinh tu du lieu =====
  function tinh(d) {
    const nay = BC.chuoi(d.ngay, d.tu, d.den), truoc = BC.chuoi(d.ngay, d.tu2, d.den2);
    return { nay, truoc, a: BC.chiSo(nay, d.choi[0]), b: BC.chiSo(truoc, d.choi[1]), tien: BC.tienThat(d.qc, d.phi, d.tu, d.den), tienTruoc: BC.tienThat(d.qc, d.phi, d.tu2, d.den2), mucChung: BC.mucChung(d.tro, d.muc, d.macdinh) };
  }
  const soVoi = (a, b) => { const x = BC.doi(a, b); return x == null ? 'Kỳ trước chưa có' : Math.abs(x) < .0005 ? 'Bằng kỳ trước' : `${x > 0 ? '▲' : '▼'} ${pt(Math.abs(x), 1)} so kỳ trước`; };
  const the = (ten, gt, phu, lop = '') => `<div class="card"><span>${ten}</span><b class="${lop}">${gt}</b><small>${phu}</small></div>`;
  const nutCsv = b => `<button data-bc="csv" data-v="${b}">Xuất CSV</button>`;
  const dauh = (t, them = '') => `<div class="dauh"><h3>${t}</h3>${them}</div>`;
  const bangCuon = (dau, rows, trong) => rows.length ? `<div class="wrap bc-cuon"><table class="bc-t"><thead><tr>${dau.map((h, i) => `<th${i ? ' class="so"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<p class="empty">${trong}</p>`;
  const o = v => `<td class="so">${v}</td>`;

  // ===== Cac khoi cua trang =====
  function chiSoChip() {
    const { a, b, mucChung } = so, lech = a.tiLe != null && mucChung != null ? `Mức đặt ước tính ${pt1(mucChung)} (${a.tiLe >= mucChung ? 'cao' : 'thấp'} hơn ${Math.abs((a.tiLe - mucChung) * 100).toFixed(1).replace('.', ',')} điểm %)` : 'Chưa đủ số liệu để so mức đặt';
    return `<div class="stats bc-the">${the('Người chơi hoạt động', num(a.choi), soVoi(a.choi, b.choi))}${the('Người chơi mới', num(a.moi), soVoi(a.moi, b.moi))}${the('Số ván', num(a.van), soVoi(a.van, b.van))}${the('Chip đặt', ngan(a.dat), soVoi(a.dat, b.dat))}${the('Chip trả', ngan(a.tra), soVoi(a.tra, b.tra))}${the('Chênh lệch chip nhà cái', (a.lech > 0 ? '+' : '') + ngan(a.lech), 'Đặt trừ trả. Không phải tiền')}${the('Tỉ lệ trả thực', pt1(a.tiLe), lech)}${the('Trung bình mỗi người', a.datMoiNguoi == null ? '—' : ngan(a.datMoiNguoi), a.vanMoiNguoi == null ? 'Chip đặt' : `chip đặt, ${num(Math.round(a.vanMoiNguoi))} ván`)}</div>`;
  }
  let moPhi = false; // khung chi phi dang mo: them, xoa mot khoan xong ve lai thi van mo
  function khoiTien() {
    const { tien: t, tienTruoc: tr } = so, ds = du.phi;
    const chinh = t.doiTac.slice(0, 3).map((x, i) => ({ ten: x.ten, mau: MAU[i], y: x.ngay })), con = t.doiTac.slice(3);
    if (con.length) chinh.push({ ten: 'Đối tác khác', mau: KHAC, y: so.nay.map((_, i) => con.reduce((s, x) => s + x.ngay[i], 0)) });
    const chung = { nhan: so.nay.map(x => dm(x.day)), dau: so.nay.map(x => dateVi(x.day)), fmt: dong };
    return `${dauh('Tiền thật', nutCsv('tien'))}<p class="hint bc-sat">Chỉ doanh thu quảng cáo và chi phí là tiền. Doanh thu là số ước tính từ lượt đếm và đơn giá, dùng để đối chiếu với đối tác. Chi phí do chủ dự án tự nhập.</p>
      <div class="stats bc-the">${the('Doanh thu quảng cáo', dong(t.doanhThu), soVoi(t.doanhThu, tr.doanhThu))}${the('Chi phí đã nhập', dong(t.chiPhi), soVoi(t.chiPhi, tr.chiPhi))}${the(t.lai < 0 ? 'Lỗ (tiền thật)' : 'Lãi (tiền thật)', `${dau(t.lai)} đ`, 'Doanh thu quảng cáo trừ chi phí', t.lai < 0 ? 'am' : '')}</div>
      <div class="haicot bc-hai">${khung({ ...chung, ten: 'Doanh thu quảng cáo theo ngày và đối tác', kieu: 'chong', chuoi: chinh.length ? chinh : [{ ten: 'Doanh thu', mau: MAU[0], y: so.nay.map(() => 0) }], trong: 'Chưa có doanh thu quảng cáo trong khoảng này.' })}${khung({ ...chung, ten: 'Lãi, lỗ tiền theo ngày', kieu: 'lech', duong: 'Lãi', am: 'Lỗ', chuoi: [{ ten: 'Lãi, lỗ', mau: MAU[0], y: t.ngay.map(x => x.lai) }], trong: 'Chưa có doanh thu hay chi phí.' })}</div>
      ${dauh('Theo đối tác', nutCsv('qc'))}${bangCuon(['Đối tác', 'Lượt hiện', 'Lượt bấm', 'Tỉ lệ bấm', 'Doanh thu'], t.doiTac.map(x => `<tr><td>${esc(x.ten)}</td>${o(num(x.hien))}${o(num(x.bam))}${o(x.hien ? pt(x.bam / x.hien, 2) : '—')}${o(dong(x.tien))}</tr>`), 'Chưa có lượt quảng cáo nào trong khoảng này.')}
      <details class="bc-phi" ${ds.length && !moPhi ? '' : 'open'}><summary>Chi phí tự nhập (${num(ds.length)} khoản)</summary><form class="loc" data-phi><label>Ngày<input type="date" name="day" value="${day()}" required></label><label class="rong">Khoản chi<input name="ten" required minlength="2" maxlength="60" placeholder="Ví dụ: tiền máy chủ"></label><label>Số tiền (đồng)<input name="tien" type="number" inputmode="numeric" min="1" max="10000000000" step="1" required></label><label class="check"><input type="checkbox" name="thang">Chia đều cả tháng</label><button class="main">Thêm</button></form>
      ${bangCuon(['Khoản chi', 'Ngày', 'Số tiền', ''], ds.slice(0, 100).map(p => `<tr><td>${esc(p.ten)}</td>${o(p.thang ? `Tháng ${p.day.slice(5, 7)}/${p.day.slice(0, 4)}` : dateVi(p.day))}${o(dong(p.tien))}${o(`<button class="del" data-bc="xoaphi" data-v="${p.id}">Xóa</button>`)}</tr>`), 'Chưa nhập khoản chi nào, lãi đang bằng doanh thu.')}</details>`;
  }
  function khoiNgay() {
    const { nay, truoc } = so, chung = { nhan: nay.map(x => dm(x.day)), dau: nay.map(x => dateVi(x.day)), fmt: n => num(n) }, cot = k => nay.map(x => x[k]);
    const gio = Array.from({ length: 24 }, (_, i) => du.gio.find(x => x.gio === i) || { gio: i, dat: 0, tra: 0, van: 0 });
    const chuGio = { nhan: gio.map(x => `${x.gio}h`), dau: gio.map(x => `${x.gio}:00 đến ${x.gio}:59`), kieu: 'cot', fmt: n => num(n), trong: 'Chưa có ván nào được ghi giờ trong khoảng này.' };
    return `${dauh('Đồ thị theo ngày')}<div class="haicot bc-hai">
      ${khung({ ...chung, ten: 'Chip đặt và chip trả', kieu: 'duong', chuoi: [{ ten: 'Chip đặt', mau: MAU[0], y: cot('dat') }, { ten: 'Chip trả', mau: MAU[1], y: cot('tra') }] })}
      ${khung({ ...chung, ten: 'Chênh lệch chip nhà cái (đặt trừ trả)', kieu: 'lech', duong: 'Nhà cái giữ lại', am: 'Người chơi lãi', fmt: dau, chuoi: [{ ten: 'Chênh lệch', mau: MAU[0], y: cot('lech') }] })}
      ${khung({ ...chung, ten: 'Người chơi', kieu: 'duong', chuoi: [{ ten: 'Hoạt động', mau: MAU[0], y: cot('choi') }, { ten: 'Mới', mau: MAU[2], y: cot('moi') }] })}
      ${khung({ ...chung, ten: 'Số ván', kieu: 'cot', chuoi: [{ ten: 'Kỳ này', mau: MAU[0], y: cot('van') }, { ten: 'Kỳ trước (cùng thứ tự ngày)', mau: KHAC, net: true, y: truoc.map(x => x.van) }] })}
      </div>${dauh('Theo giờ trong ngày', nutCsv('gio'))}<div class="haicot bc-hai">${khung({ ...chuGio, ten: 'Số ván theo giờ (cộng cả kỳ)', chuoi: [{ ten: 'Số ván', mau: MAU[0], y: gio.map(x => x.van) }] })}${khung({ ...chuGio, ten: 'Chip đặt theo giờ (cộng cả kỳ)', chuoi: [{ ten: 'Chip đặt', mau: MAU[0], y: gio.map(x => x.dat) }] })}</div>${du.mayChu ? '<p class="hint">Số theo giờ chỉ có từ khi máy chủ bắt đầu ghi giờ, nên có thể ít hơn tổng theo ngày.</p>' : ''}`;
  }
  function khoiTro() {
    const tro = du.tro, max = Math.max(1, ...tro.map(x => x.dat)), dauTien = tro.slice(0, 10), con = tro.slice(10);
    const hang = (ten, v) => `<li><span>${esc(ten)}</span><b>${ngan(v)}</b><i style="width:${Math.max(.5, v / Math.max(max, con.reduce((s, x) => s + x.dat, 0)) * 100)}%"></i></li>`;
    const vt = v => Math.max(0, Math.min(100, (v - .8) / .4 * 100)); // thang 80% den 120%
    const so2 = x => { const m = BC.mucTro(x.tro, du.muc, du.macdinh), tl = BC.chia(x.tra, x.dat); return `<li><span>${esc(gameName(x.tro))}</span><b>${pt1(tl)}<small> / ${m == null ? 'không rõ' : pt1(m)}</small></b><div class="bc-ray" role="img" aria-label="Trả thực ${pt1(tl)}, mức đặt ${pt1(m)}">${m == null ? '' : `<s style="left:${vt(m)}%"></s>`}${tl == null ? '' : `<em style="left:${vt(tl)}%"></em>`}</div></li>`; };
    const mucChu = x => du.muc[x.tro] != null ? `Đặt ${String(du.muc[x.tro]).replace('.', ',')}%` : du.macdinh[x.tro]?.length ? `Mặc định ~${pt1(BC.mucTro(x.tro, {}, du.macdinh))}` : '—';
    return `${dauh('Theo trò', nutCsv('tro'))}${tro.length ? `<div class="haicot bc-hai"><figure class="bc-bd"><figcaption><b>Chip đặt theo trò</b>${du.giaLap ? '<span class="bc-gl">Giả lập</span>' : ''}</figcaption><ul class="bc-ngang">${dauTien.map(x => hang(gameName(x.tro), x.dat)).join('')}${con.length ? hang(`${con.length} trò khác`, con.reduce((s, x) => s + x.dat, 0)) : ''}</ul></figure>
      <figure class="bc-bd"><figcaption><b>Trả thực so với mức đặt</b>${du.giaLap ? '<span class="bc-gl">Giả lập</span>' : ''}<small>Chấm: trả thực. Vạch: mức đặt đang chạy. Thang 80% đến 120%.</small></figcaption><ul class="bc-ti">${dauTien.map(so2).join('')}</ul></figure></div>` : ''}
      ${bangCuon(['Trò', 'Người', 'Ván', 'Chip đặt', 'Chip trả', 'Chênh lệch', 'Trả thực', 'Mức đặt'], tro.map(x => `<tr><td>${esc(gameName(x.tro))}</td>${o(num(x.nguoi))}${o(num(x.van))}${o(num(x.dat))}${o(num(x.tra))}${o(dau(x.dat - x.tra))}${o(pt1(BC.chia(x.tra, x.dat)))}${o(mucChu(x))}</tr>`), 'Chưa có ván nào.')}<p class="hint">Ít ván thì tỉ lệ trả thực dao động nhiều quanh mức đặt. Mức đặt lấy theo cài đặt hiện tại, không phải mức ở thời điểm chơi.${du.giaLap ? ' Số giả lập trả trung bình 98%, không chạy theo cài đặt.' : ''}</p>`;
  }
  const bangNgay = () => `${dauh('Bảng theo ngày', nutCsv('ngay'))}${bangCuon(['Ngày', 'Người chơi', 'Mới', 'Ván', 'Chip đặt', 'Chip trả', 'Chênh lệch chip', 'Trả thực', 'Doanh thu QC', 'Chi phí', 'Lãi, lỗ tiền'], [...so.nay].reverse().map((x, k) => { const t = so.tien.ngay[so.nay.length - 1 - k]; return `<tr><td class="nw">${dateVi(x.day)}</td>${[num(x.choi), num(x.moi), num(x.van), num(x.dat), num(x.tra), dau(x.lech), pt1(BC.chia(x.tra, x.dat)), dong(t.doanhThu), dong(t.chiPhi), `<span class="${t.lai < 0 ? 'am' : ''}">${dau(t.lai)} đ</span>`].map(o).join('')}</tr>`; }), '')}`;
  function khoiDau() {
    const bang = (ds, t) => `<div><h4>${t}</h4>${bangCuon(['Tên', 'Ván', 'Đặt', 'Trả', 'Lãi, lỗ chip'], ds.map(p => `<tr><td><button class="bc-ten" data-player="${p.id}">${esc(p.name)}</button>${du.loai === 'may' ? '<span class="nhanmay">Máy</span>' : ''}</td>${o(num(p.van))}${o(num(p.dat))}${o(num(p.tra))}${o(`<span class="${p.tra < p.dat ? 'am' : ''}">${dau(p.tra - p.dat)}</span>`)}</tr>`), 'Không có ai.')}</div>`;
    return `${dauh('Thắng và thua nhiều nhất trong kỳ', nutCsv('nguoi'))}<div class="haicot bc-hai">${bang(du.thang, 'Thắng nhiều nhất')}${bang(du.thua, 'Thua nhiều nhất')}</div>`;
  }

  // ===== Trang =====
  pages.baocao = async function trang() {
    const dung = tuy, [tu, den] = ky();
    try { du = await api(`qt/bc?tu=${tu}&den=${den}&loai=${loai}`); if (chon === 'tuy') tuyTot = dung; }
    catch (e) { if (chon !== 'tuy' || !tuyTot || dung === tuyTot) throw e; if (tuy === dung) tuy = tuyTot; note(e.message, true); return trang(); } // khoang ngay sai: ve lai khoang truoc, khong de trang chi con cau loi
    so = tinh(du); bd = []; trangNg = 0;
    const tinhDev = !du.mayChu;
    setTimeout(ve);
    return `<div class="bc"><div class="head"><h2>Báo cáo</h2></div>
      <div class="bc-loc"><div class="bc-nhom" role="group" aria-label="Khoảng ngày">${[['1', 'Hôm nay'], ['7', '7 ngày'], ['30', '30 ngày'], ['tuy', 'Tùy chọn']].map(([v, t]) => `<button data-bc="ky" data-v="${v}" aria-pressed="${chon === v}">${t}</button>`).join('')}</div>
        <div class="bc-nhom" role="group" aria-label="Loại tài khoản">${[['nguoi', 'Người thật'], ['may', tinhDev ? 'Máy (giả lập)' : 'Máy']].map(([v, t]) => `<button data-bc="loai" data-v="${v}" aria-pressed="${loai === v}">${t}</button>`).join('')}</div></div>
      <form class="loc" data-kybc ${chon === 'tuy' ? '' : 'hidden'}><label>Từ ngày<input type="date" name="tu" value="${tu}" max="${day()}" required></label><label>Đến ngày<input type="date" name="den" value="${den}" max="${day()}" required></label><button class="main">Xem</button></form>
      <p class="hint bc-sat">${dateVi(du.tu)} đến ${dateVi(du.den)}, so với ${dateVi(du.tu2)} đến ${dateVi(du.den2)}.${du.den === day() ? ' Hôm nay chưa hết ngày.' : ''}</p>
      ${du.giaLap ? '<p class="bc-canh" role="note"><b>DỮ LIỆU GIẢ LẬP</b> 300 tài khoản máy và đối tác quảng cáo mẫu, dựng để xem thử đồ thị. Không phải số thật. Chi phí bạn nhập thì giữ nguyên.</p>' : tinhDev ? `<p class="luu-y">Bản DEV tĩnh: người thật chỉ có trình duyệt này, ghi từ khi có trang báo cáo. ${so.a.van ? '' : 'Chưa có ván nào được ghi.'} <button data-bc="loai" data-v="may">Xem dữ liệu giả lập 300 máy</button></p>` : ''}
      <p class="hint bc-sat">Chip không có giá trị tiền. Chênh lệch chip không phải doanh thu hay lợi nhuận.</p>
      ${chiSoChip()}${khoiTien()}${khoiNgay()}${khoiTro()}${bangNgay()}${khoiDau()}
      ${du.mayChu ? '<details data-so><summary>Đối chiếu sổ chip và nguồn chip</summary><div id="bcso"></div></details><details data-ng><summary>Tất cả người chơi trong kỳ</summary><div id="bcn"></div></details>' : ''}</div>`;
  };

  // Chi may chu: so chip, nguon chip, danh sach day du
  async function taiSo() {
    const r = await api(`qt/baocao?tu=${du.tu}&den=${du.den}`);
    const khoi = (l, t) => { const x = r.tong[l], sai = x.lech || x.lechDiem || x.lechSo || x.nlech; return `<div class="khoi"><h3>${t}</h3><dl><dd class="to">${num(x.chip)}</dd><dt>Chip trong ván dở</dt><dd>${num(x.cho)}</dd><dt>Chip ở bàn Casino Live</dt><dd>${num(x.live)}</dd><dt>Tổng phát ra</dt><dd>${num(x.vao)}</dd><dt>Tổng thu về</dt><dd>${num(x.ra)}</dd><dt>Tổng đặt</dt><dd>${num(x.dat)}</dd><dt>Tổng trả</dt><dd>${num(x.tra)}</dd><dt>Số tài khoản</dt><dd>${num(x.n)}</dd></dl><div class="dc ${sai ? 'sai' : ''}">${sai ? `⚠ Lệch sổ: ${dau(x.lech)} chip, ${dau(x.lechDiem)} điểm, ở ${num(x.nlech)} tài khoản${x.lechSo ? `. Tổng theo ngày lệch ${dau(x.lechSo)} chip so với sổ từng người` : ''}` : '✓ Khớp sổ'}</div>${x.nlech ? `<div class="acts" style="margin-top:8px"><button data-bc="lech" data-v="${l}">Xem tài khoản lệch</button></div>` : ''}</div>`; };
    $('bcso').innerHTML = `<p class="hint">${TIN}</p><div class="haicot">${khoi('nguoi', 'Chip người chơi thật')}${khoi('may', 'Chip máy')}</div><p class="hint">Hai ô tính từ lúc mở sổ tới bây giờ. Số đang giữ + trong ván + ở bàn Live = phát ra - thu về + trả - đặt.</p>
      ${dauh('Nguồn chip và điểm trong kỳ', `<a class="nut" href="/api/admin/qt/baocao/csv?bang=nguon&tu=${du.tu}&den=${du.den}" download>Xuất CSV</a>`)}${bangCuon(['Nguồn', 'Đơn vị', 'Phát ra', 'Thu về'], r.nguon.filter(x => x.loai === du.loai).map(x => `<tr><td>${esc(x.ten)}</td>${o(DV[x.dv])}${o(num(x.vao))}${o(num(x.ra))}</tr>`), 'Chưa có gì.')}`;
  }
  async function taiNguoi() {
    const r = await api(`qt/baocao/nguoi?loai=${du.loai}&trang=${trangNg}&tu=${du.tu}&den=${du.den}`);
    $('bcn').innerHTML = `${bangCuon(['Tên', 'Chip đang có', 'Đặt', 'Trả', 'Lãi, lỗ chip', 'Chip nhận', 'Ván'], r.list.map(p => `<tr><td><button class="bc-ten" data-player="${p.id}">${esc(p.name)}</button></td>${[p.chip, p.dat, p.tra].map(v => o(num(v))).join('')}${o(dau(p.tra - p.dat))}${o(num(p.nhan))}${o(num(p.van))}</tr>`), 'Chưa có ai chơi trong khoảng này.')}<div class="acts pager" ${trangNg || r.more ? '' : 'hidden'}><button data-bc="trang" data-v="-1" ${trangNg ? '' : 'disabled'}>Trang trước</button><button data-bc="trang" data-v="1" ${r.more ? '' : 'disabled'}>Trang sau</button></div>`;
  }
  document.addEventListener('toggle', e => { const d = e.target; if (d.classList.contains('bc-phi')) moPhi = d.open; if (!d.open) return; const fn = 'so' in d.dataset ? taiSo : 'ng' in d.dataset ? taiNguoi : null; if (fn) fn().catch(x => note(x.message, true)); }, true);

  // ===== Xuat CSV tu dung so lieu dang hien =====
  function xuat(bang) {
    if (bang === 'nguoi' && du.mayChu) return tai(`/api/admin/qt/baocao/csv?bang=nguoi&tu=${du.tu}&den=${du.den}`, '');
    const nl = du.loai === 'may' ? 'Máy' : 'Người thật';
    const [dau, dong] = {
      ngay: () => [['Ngày', 'Loại', 'Người chơi', 'Người mới', 'Số ván', 'Chip đặt', 'Chip trả', 'Chênh lệch chip (đặt - trả)', 'Doanh thu quảng cáo (đồng)', 'Chi phí (đồng)', 'Lãi lỗ tiền (đồng)'], so.nay.map((x, i) => { const t = so.tien.ngay[i]; return [x.day, nl, x.choi, x.moi, x.van, x.dat, x.tra, x.lech, t.doanhThu, t.chiPhi, t.lai]; })],
      tro: () => [['Trò', 'Loại', 'Người chơi', 'Số ván', 'Chip đặt', 'Chip trả', 'Chênh lệch chip', 'Tỉ lệ trả thực (%)', 'Mức đặt (%)'], du.tro.map(x => { const m = BC.mucTro(x.tro, du.muc, du.macdinh); return [gameName(x.tro), nl, x.nguoi, x.van, x.dat, x.tra, x.dat - x.tra, x.dat ? +(x.tra / x.dat * 100).toFixed(2) : '', m == null ? '' : +(m * 100).toFixed(2)]; })],
      gio: () => [['Giờ', 'Loại', 'Số ván', 'Chip đặt', 'Chip trả'], du.gio.map(x => [x.gio, nl, x.van, x.dat, x.tra])],
      tien: () => [['Ngày', 'Doanh thu quảng cáo (đồng)', 'Chi phí (đồng)', 'Lãi lỗ tiền (đồng)'], so.tien.ngay.map(x => [x.day, x.doanhThu, x.chiPhi, x.lai])],
      qc: () => [['Ngày', 'Đối tác', 'Doanh thu (đồng)'], so.tien.doiTac.flatMap(x => x.ngay.map((v, i) => [so.nay[i].day, x.ten, Math.round(v)]))],
      nguoi: () => [['Nhóm', 'Tên', 'Loại', 'Số ván', 'Chip đặt', 'Chip trả', 'Lãi lỗ chip'], [['Thắng nhiều', du.thang], ['Thua nhiều', du.thua]].flatMap(([t, l]) => l.map(p => [t, p.name, nl, p.van, p.dat, p.tra, p.tra - p.dat]))],
    }[bang]();
    const gl = du.giaLap ? ['Ghi chú'] : [], s = BC.csv([...dau, ...gl], dong.map(r => du.giaLap ? [...r, 'Dữ liệu giả lập'] : r));
    const u = URL.createObjectURL(new Blob([s], { type: 'text/csv;charset=utf-8' }));
    tai(u, `omegavi-${bang}-${du.loai}${du.giaLap ? '-gia-lap' : ''}-${du.tu}-${du.den}.csv`); setTimeout(() => URL.revokeObjectURL(u), 10000);
  }
  function tai(href, ten) { const a = document.createElement('a'); a.href = href; a.download = ten; document.body.append(a); a.click(); a.remove(); }

  // Ve lai ma giu nguyen cho dang xem
  const veLai = async () => { const y = scrollY; await render(); scrollTo(0, y); };
  document.addEventListener('submit', e => {
    const f = e.target, x = f.elements;
    if ('kybc' in f.dataset) { e.preventDefault(); tuy = [x.tu.value, x.den.value]; render(); }
    else if ('phi' in f.dataset) {
      e.preventDefault(); const b = f.querySelector('button'); if (b.disabled) return; b.disabled = true;
      const key = f.dataset.key ||= Array.from(crypto.getRandomValues(new Uint8Array(16)), v => v.toString(16).padStart(2, '0')).join('');
      api('qt/phi', { key, day: x.day.value, ten: x.ten.value, tien: +x.tien.value, thang: x.thang.checked }).then(() => { note('Đã thêm khoản chi.'); return veLai(); }).catch(y => { note(y.message, true); b.disabled = false; });
    }
  });
  document.addEventListener('input', e => { const f = e.target.closest?.('[data-phi]'); if (f) delete f.dataset.key; });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-bc]'); if (!b) return;
    const { bc, v } = b.dataset;
    if (bc === 'ky') { if (v === 'tuy') tuy = tuyTot = ky(); chon = v; veLai(); }
    else if (bc === 'loai') { loai = v; veLai(); }
    else if (bc === 'csv') xuat(v);
    else if (bc === 'xoaphi') { if (confirm('Xóa khoản chi này?')) act(b, () => api('qt/phi/xoa', { id: +v }), 'Đã xóa khoản chi.'); }
    else if (bc === 'trang') { trangNg += +v; taiNguoi().catch(x => note(x.message, true)); }
    else if (bc === 'lech') QT.xemLech(v);
  });
})();
