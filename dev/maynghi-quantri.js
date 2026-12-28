// Chi ban DEV: trang "May nghi" trong quan tri (chi Chu). Bieu do SVG tu ve, bang so cac muc, tai that, khuyen nghi, uoc tinh doanh thu va chon muc.
(() => {
  const nav = document.createElement('button'); nav.dataset.page = 'maynghi'; nav.textContent = 'Máy nghĩ (DEV)';
  document.querySelector('nav').append(nav);
  document.head.appendChild(document.createElement('style')).textContent = `.mn-khung{background:#1a0745;border:1px solid #4a2f8f;border-radius:14px;padding:10px 12px;margin:10px 0;position:relative}
    .mn-luoi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px}.mn-luoi>.mn-khung{margin:0}
    .mn-khung h4{font-size:15px;margin:0 0 4px}.mn-khung svg{display:block;width:100%;height:auto;font:12px system-ui,sans-serif;fill:#d9c8ff}
    .mn-chu{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px}.mn-chu i{display:inline-block;width:14px;height:4px;margin-right:5px;vertical-align:middle}
    .mn-tip{position:fixed;z-index:1000;background:#0d0329;border:1px solid #9a6cf0;border-radius:8px;padding:5px 9px;font:13px system-ui;pointer-events:none;max-width:260px}
    .mn-bao{border:2px solid #ffd23e;border-radius:14px;padding:10px 14px;margin:10px 0;background:#3a1a05}.mn-bao.do{border-color:#ff6f8c;background:#3d0a1c}.mn-bao.ok{border-color:#2fbf7f;background:#06301f}
    .mn-form input[type=number]{width:8em}.mn-form input[type=radio]{width:20px;height:20px;min-height:0;vertical-align:middle}.mn-form p{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:8px 0}`;
  const MAU = ['#cde2fb', '#9ec8f7', '#6aaaf0', '#388be4', '#1f68c4'], MOT = '#338ced';
  const TEN = { tienlen: 'Tiến Lên', demla: 'Đếm Lá', samloc: 'Sâm Lốc' }, KIEU = { don: 'người đánh đơn giản', gioi: 'người đánh giỏi' };
  const so = (n, le = 0) => n == null ? '–' : n.toLocaleString('vi-VN', { maximumFractionDigits: le });
  const ms = n => n == null ? '–' : n >= 1000 ? `${so(n / 1000, 1)} s` : `${so(n, n < 10 ? 1 : 0)} ms`;
  const chu = (x, y, t, neo = 'middle', them = '') => `<text x="${x}" y="${y}" text-anchor="${neo}" ${them}>${esc(t)}</text>`;
  const vach = (x1, y1, x2, y2, m = '#4a2f8f', them = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m}" ${them}/>`;
  const khung = (ten, than, them = '') => `<div class="mn-khung"><h4>${ten}</h4>${than}${them}</div>`;
  const W = 480, H = 230, T = 14, D = 30, L = 58, R = 12, ve = (than, nhan) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(nhan)}">${than}</svg>`;

  // Duong theo moc roi rac. ds: [{ ten, mau, v: [so] }]; log: truc doc logarit
  function duong(nhan, moc, ds, { log = false, dv = ms, truc = '' } = {}) {
    const all = ds.flatMap(d => d.v).filter(v => v != null); if (!all.length) return '<p class="empty">Chưa có số.</p>';
    const lo = log ? 10 ** Math.floor(Math.log10(Math.max(1, Math.min(...all)))) : 0, hi = log ? 10 ** Math.ceil(Math.log10(Math.max(lo * 10, ...all))) : Math.max(4, ...all) * 1.1;
    const x = i => L + (moc.length === 1 ? 0 : i * (W - L - R) / (moc.length - 1)), y = v => { const t = log ? (Math.log10(Math.max(lo, v)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) : v / hi; return H - D - t * (H - T - D); };
    const nac = log ? Array.from({ length: Math.round(Math.log10(hi / lo)) + 1 }, (_, i) => lo * 10 ** i) : [0, .25, .5, .75, 1].map(f => f * hi);
    let s = nac.map(v => vach(L, y(v), W - R, y(v)) + chu(L - 6, y(v) + 4, dv(v), 'end')).join('');
    const thua = Math.ceil(moc.length / 8);
    s += moc.map((m, i) => i % thua ? '' : chu(x(i), H - D + 16, m)).join('') + chu((L + W - R) / 2, H - 2, truc);
    for (const d of ds) {
      let p = '', noi = false;
      d.v.forEach((v, i) => { if (v == null) { noi = false; return; } p += `${noi ? 'L' : 'M'}${x(i)} ${y(v)}`; noi = true; });
      s += `<path d="${p}" fill="none" stroke="${d.mau}" stroke-width="2"/>` + d.v.map((v, i) => v == null ? '' : `<circle cx="${x(i)}" cy="${y(v)}" r="${moc.length > 12 ? 2 : 4}" fill="${d.mau}" stroke="#1a0745" stroke-width="1"/><circle cx="${x(i)}" cy="${y(v)}" r="10" fill="transparent" data-mn="${esc(`${d.ten}, ${moc[i]}${truc ? ' ' + truc : ''}: ${dv(v)}`)}"/>`).join('');
    }
    return ve(s, nhan) + (ds.length > 1 ? `<div class="mn-chu">${ds.map(d => `<span><i style="background:${d.mau}"></i>${esc(d.ten)}</span>`).join('')}</div>` : '');
  }
  function cot(nhan, moc, v, dv) {
    if (v.every(x => x == null)) return '<p class="empty">Chưa có số.</p>';
    const hi = Math.max(...v.filter(x => x != null)) * 1.18, b = (W - L - R) / moc.length, y = x => H - D - x / hi * (H - T - D);
    return ve([0, .25, .5, .75, 1].map(f => vach(L, y(f * hi), W - R, y(f * hi)) + chu(L - 6, y(f * hi) + 4, dv(f * hi), 'end')).join('') + v.map((x, i) => {
      const px = L + i * b + b * .2, w = b * .6, top = y(x ?? 0), r = Math.min(4, H - D - top);
      return `<path d="M${px} ${H - D}V${top + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${H - D}z" fill="${MOT}" data-mn="${esc(`${moc[i]}: ${dv(x)}`)}"/>` + chu(px + w / 2, top - 4, dv(x)) + chu(px + w / 2, H - D + 16, moc[i]);
    }).join(''), nhan);
  }
  // Phan thu lai theo muc: cham va khoang tin cay 95%, vach 100%
  function khoang(nhan, moc, v) {
    const lo0 = Math.min(100, ...v.map(x => x.tb - x.ci)), hi0 = Math.max(100, ...v.map(x => x.tb + x.ci)), le = Math.max(1, (hi0 - lo0) * .12), lo = lo0 - le, hi = hi0 + le;
    const b = (W - L - R) / moc.length, y = t => H - D - (t - lo) / (hi - lo) * (H - T - D);
    let s = [0, .25, .5, .75, 1].map(f => { const t = lo + f * (hi - lo); return vach(L, y(t), W - R, y(t)) + chu(L - 6, y(t) + 4, `${so(t)}%`, 'end'); }).join('') + vach(L, y(100), W - R, y(100), '#ffd23e', 'stroke-dasharray="5 4"') + chu(W - R, y(100) - 4, '100%', 'end');
    s += v.map((x, i) => { const cx = L + i * b + b / 2; return vach(cx, y(x.tb - x.ci), cx, y(x.tb + x.ci), MOT, 'stroke-width="2"') + vach(cx - 6, y(x.tb - x.ci), cx + 6, y(x.tb - x.ci), MOT, 'stroke-width="2"') + vach(cx - 6, y(x.tb + x.ci), cx + 6, y(x.tb + x.ci), MOT, 'stroke-width="2"')
      + `<circle cx="${cx}" cy="${y(x.tb)}" r="5" fill="${MOT}" stroke="#1a0745" stroke-width="2"/><circle cx="${cx}" cy="${y(x.tb)}" r="14" fill="transparent" data-mn="${esc(`${moc[i]}: ${so(x.tb, 1)}% ±${so(x.ci, 1)}`)}"/>` + chu(cx, H - D + 16, moc[i]); }).join('');
    return ve(s, nhan);
  }

  let d = null, hen, nhap = {}; // nhap: tong cuoc gia dinh moi thang cua tung tro
  const ten = m => d.muc.find(x => x.ma === m).ten, ngan = m => `${m.tienlen} ván`;
  function doanhThu() {
    const thu = d.do?.thu; if (!thu) return '<p class="empty">Chưa có số đo phần thu lại.</p>';
    const rows = [];
    for (const kieu of ['don', 'gioi']) for (const m of d.muc.slice(1)) {
      let tong = 0, sai2 = 0, thieu = false;
      const o = Object.keys(TEN).map(t => {
        const x = thu[t]?.[kieu]?.muc[m.ma], dat = nhap[t] ?? d.cuoc[t].dat * 30 / d.ngay;
        if (!x) { if (dat) thieu = true; return '<td>chưa đo</td>'; }
        const v = -x.chenh / 100 * dat || 0, c = x.chenhCi / 100 * dat; tong += v; sai2 += c * c; // nha giu = cuoc - tra
        return `<td>${so(Math.round(v) || 0)}<small>${dat ? `±${so(Math.round(c))}${Math.abs(x.chenh) <= x.chenhCi ? ', chưa chắc có chênh' : ''}` : 'chưa có cược'}</small></td>`;
      });
      rows.push(`<tr><td>${esc(m.ten)}</td><td>${KIEU[kieu]}</td>${o.join('')}<td><b>${so(Math.round(tong) || 0)}</b><small>±${so(Math.round(Math.sqrt(sai2)))}${thieu ? ', thiếu trò chưa đo' : ''}</small></td></tr>`);
    }
    return table(['Mức', 'Kiểu người chơi', ...Object.values(TEN), 'Cộng'], rows, '');
  }
  function bangMuc() {
    const c = d.do?.cpu, thu = d.do?.thu;
    const o = (m, tro, kieu) => { const x = thu?.[tro]?.[kieu]; return x ? `${so(x.muc[m].tb, 1)}%<small>±${so(x.muc[m].ci, 1)}; chênh ${so(x.muc[m].chenh, 1)} ±${so(x.muc[m].chenhCi, 1)}; ${so(x.n)} ván</small>` : 'chưa đo'; };
    return table(['Mức', 'Ván thử mỗi nước (Tiến Lên, Đếm Lá / Sâm Lốc)', 'CPU mỗi nước Tiến Lên (tb / p95)', 'CPU mỗi lượt Tiến Lên (tb / p95)', 'Nước mỗi giây, 3 luồng (mô phỏng)', ...Object.keys(TEN).flatMap(k => [`${TEN[k]}: đơn giản thu lại`, `${TEN[k]}: giỏi thu lại`])], d.muc.map(m => {
      const n = c?.[m.ma]?.nuoc.tienlen, l = c?.[m.ma]?.lenh.tienlen;
      return `<tr><td><b>${esc(m.ten)}</b></td><td>${m.tienlen} / ${m.samloc}</td><td>${n ? `${ms(n.tb)} / ${ms(n.p95)}<small>${so(n.n)} nước</small>` : '–'}</td><td>${l ? `${ms(l.tb)} / ${ms(l.p95)}` : '–'}</td><td>${so(d.do?.moPhong?.nangLuc[m.ma]?.[3]?.nuocGiay)}</td>${Object.keys(TEN).map(k => `<td>${o(m.ma, k, 'don')}</td><td>${o(m.ma, k, 'gioi')}</td>`).join('')}</tr>`;
    }), 'Chưa đo.');
  }
  function bieuDo() {
    const x = d.do; if (!x?.cpu) return '<p class="empty">Chưa có bảng đo. Chạy: node tai/do-may-nghi.js (xem đầu tệp).</p>';
    const moc = d.muc.map(ngan);
    let s = '<div class="mn-luoi">' + khung('CPU mỗi lượt máy đi, Tiến Lên (trung bình)', cot('CPU mỗi lượt theo mức', moc, d.muc.map(m => x.cpu[m.ma]?.lenh.tienlen.tb), ms));
    const mp = x.moPhong;
    if (mp) {
      s += khung('Nước đi mỗi giây theo số luồng phụ (mô phỏng)', duong('Năng lực theo số nhân', [1, 2, 3], d.muc.map((m, i) => ({ ten: ngan(m), mau: MAU[i], v: [1, 2, 3].map(k => mp.nangLuc[m.ma]?.[k]?.nuocGiay) })), { log: true, dv: v => so(v), truc: 'luồng' }));
      const nguoi = (o, khoa, m) => [10, 50, 100, 300].map(n => o[m.ma]?.[n]?.[khoa]), day = (o, khoa) => d.muc.map((m, i) => ({ ten: ngan(m), mau: MAU[i], v: nguoi(o, khoa, m) }));
      for (const [nghi, o] of Object.entries(mp.nguoi)) {
        for (const k of ['p50', 'p95']) s += khung(`Chờ ${k} theo số người, mỗi người nghĩ ${so(nghi / 1000, 1)} giây (mô phỏng, trục logarit)`, duong(`Thời gian chờ ${k}`, [10, 50, 100, 300], day(o, k), { log: true, truc: 'người' }));
        s += khung(`Lệnh bị báo bận, mỗi người nghĩ ${so(nghi / 1000, 1)} giây (mô phỏng)`, duong('Tỉ lệ báo bận', [10, 50, 100, 300], day(o, 'ban'), { dv: v => `${so(v, 1)}%`, truc: 'người' }));
      }
    }
    for (const t of Object.keys(TEN)) for (const k of ['don', 'gioi']) { const y = x.thu?.[t]?.[k]; if (y) s += khung(`${TEN[t]}, ${KIEU[k]} thu lại (${so(y.n)} ván, 95%)`, khoang(`Phần thu lại ${TEN[t]}`, moc, d.muc.map(m => y.muc[m.ma]))); }
    return s + '</div>';
  }
  // Chay that hang cho cua maynghi.js, doi chieu voi mo phong
  function thucDo() {
    const t = d.do?.tai, mp = d.do?.moPhong; if (!t) return '<p class="hint">Chưa có lượt chạy thật.</p>';
    const rows = [];
    for (const [nghi, o] of Object.entries(t.nguoi)) for (const m of d.muc) for (const [n, x] of Object.entries(o[m.ma] ?? {})) {
      const y = mp?.nguoi[nghi]?.[m.ma]?.[n];
      rows.push(`<tr><td>${esc(m.ten)}</td><td>${so(+n)}</td><td>${so(nghi / 1000, 1)} s</td><td>${ms(x.p50)} / ${ms(x.p95)}<small>${so(x.n)} lệnh, báo bận ${so(x.ban, 1)}%</small></td><td>${y ? `${ms(y.p50)} / ${ms(y.p95)}<small>báo bận ${so(y.ban, 1)}%</small>` : '–'}</td><td>${so(x.nhanKhac, 1)}</td></tr>`);
    }
    return `<p class="hint">"Nhân bị chiếm" là số nhân bị việc khác dùng lúc đo: từ 0,3 trở lên thì số chạy thật chậm hơn máy chủ rảnh, chỉ để tham khảo.</p><details><summary>Xem ${rows.length} ô đo</summary>${table(['Mức', 'Người', 'Nghĩ', 'Chạy thật p50 / p95', 'Mô phỏng p50 / p95', 'Nhân bị chiếm'], rows, '')}</details>`;
  }
  function song() {
    const s = d.song, moc = s.chuoi.map(p => new Date(p.luc).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })), p = s.phut5;
    return `<div class="stats">${[['Người đang đợi', s.hang], ['Đang tính + đợi', s.viec], ['Lệnh 5 phút', p.n], ['Chờ p50', ms(p.p50)], ['Chờ p95', ms(p.p95)], ['Báo bận 5 phút', p.tuChoi]].map(([a, b]) => `<div class="card"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
      <div class="mn-luoi">${khung('Chờ p95 mỗi phút, 60 phút qua', duong('Chờ p95 theo phút', moc, [{ ten: 'p95', mau: MOT, v: s.chuoi.map(x => x.p95) }]))}${khung('Số lệnh bài mỗi phút', duong('Số lệnh theo phút', moc, [{ ten: 'lệnh', mau: MOT, v: s.chuoi.map(x => x.n) }], { dv: v => so(v) }))}</div>`;
  }
  function chon() {
    const c = d.cfg, op = v => d.muc.map(m => `<option value="${m.ma}"${m.ma === v ? ' selected' : ''}>${esc(m.ten)} (${m.tienlen} ván)</option>`).join('');
    const bac = (k, nhan) => `<p>${nhan}: từ <input type="number" name="${k}Hang" aria-label="${nhan}: số người đợi" min="1" max="120" value="${c[k].hang}"> người đợi hoặc p95 từ <input type="number" name="${k}P95" aria-label="${nhan}: p95 (ms)" min="1" max="60000" value="${c[k].p95}"> ms thì dùng <select name="${k}Muc" aria-label="${nhan}: mức dùng">${op(c[k].muc)}</select></p>`;
    return `<form class="card mn-form" id="mnForm"><p><label><input type="radio" name="che" value="codinh"${c.che === 'codinh' ? ' checked' : ''}> Cố định một mức</label> <label><input type="radio" name="che" value="tu"${c.che === 'tu' ? ' checked' : ''}> Tự hạ khi đông</label></p>
      <p>Mức lúc bình thường: <select name="muc" aria-label="Mức lúc bình thường">${op(c.muc)}</select></p>${bac('nhe', 'Đông')}${bac('nang', 'Rất đông')}<p class="hint">Chỉ hạ khi đông liên tục khoảng 60 giây. p95 chỉ xét khi có từ 20 lệnh trong 20 giây, mỗi người góp tối đa 5 lệnh.</p>
      <p>Cảnh báo Chủ khi p95 từ <input type="number" name="canhP95" aria-label="Cảnh báo khi p95 từ (ms)" min="1" max="60000" value="${c.canhP95}"> ms, hàng chờ từ <input type="number" name="canhHang" aria-label="Cảnh báo khi số người đợi từ" min="1" max="120" value="${c.canhHang}"> người, hoặc có lần báo bận.</p>
      <p><button class="main">Lưu</button> <span>Đang áp cho ván mới: <b>${esc(ten(d.dangDung))}</b>. Ván đang chơi giữ mức cũ.</span></p></form>`;
  }
  function baoDong() {
    const s = d.song.phut5, c = d.cfg, nang = s.tuChoi > 0, canh = nang || (s.nTin >= 20 && s.p95 >= c.canhP95) || d.song.hang >= c.canhHang;
    return `<div class="mn-bao ${nang ? 'do' : canh ? '' : 'ok'}" role="status"><b>${nang ? '■ Cảnh báo: máy chủ đang từ chối lượt.' : canh ? '▲ Cảnh báo: người chơi đang phải chờ lâu.' : '● Chưa vượt ngưỡng.'}</b><br>${esc(d.khuyenNghi.chu)}</div>`;
  }
  const phanDau = () => `${baoDong()}<h3>Tải thật lúc này</h3>${song()}`;
  function veTrang() {
    const cu = d.cuoc;
    return `<div class="head"><h2>Máy nghĩ bài</h2><button data-page="maynghi">Cập nhật</button></div>
      <p class="hint">Chỉ có ở bản DEV. "Ván thử" là số ván máy tự chơi thử cho mỗi nước đang xét: ít hơn thì nhẹ máy chủ nhưng máy yếu đi. Máy chỉ dùng bài của nó và thông tin cả bàn thấy; không đụng chia bài. Phỏm không nằm trong phần này.</p>
      <div id="mnSong">${phanDau()}</div><h3>Chọn mức</h3>${chon()}
      <h3>So các mức</h3>${bangMuc()}${d.do?.cpuInfo ? `<p class="hint">Đo ngày ${new Date(d.do.cpuInfo.ngay).toLocaleDateString('vi-VN')} trên ${esc(d.do.cpuInfo.may.cpu)}, ${d.do.cpuInfo.may.nhan} nhân, Node ${esc(d.do.cpuInfo.may.node)}. Máy chủ khác thì số khác. "Chênh" là so với mức đầy đủ trên cùng bộ bài.</p>` : ''}
      <p class="hint">Biểu đồ chờ là mô phỏng hàng chờ từ giờ CPU đo được (3 luồng, hàng tối đa 120 lệnh), chưa tính giờ máy chủ web và mạng: thực tế chậm hơn.</p>
      ${bieuDo()}
      <h3>Chạy thật hàng chờ</h3>${thucDo()}
      <h3>Chip nhà cái giữ thay đổi bao nhiêu mỗi 30 ngày</h3><p class="hint">Bằng chênh phần thu lại × tổng cược. Số âm là nhà cái giữ ít đi. Ô dưới lấy tổng cược thật trong sổ ${d.ngay} ngày qua quy ra 30 ngày (không tính tài khoản máy, ván ép bài); sửa để thử số giả định. Người chơi thật nằm đâu đó giữa hai kiểu, cũng có thể giỏi hơn kiểu "giỏi".</p>
      <form class="card mn-form" id="mnCuoc"><p>${Object.keys(TEN).map(t => `<label>${TEN[t]} <input type="number" min="0" step="1" name="${t}" value="${Math.round(nhap[t] ?? cu[t].dat * 30 / d.ngay)}"></label><small>sổ: ${so(cu[t].dat)} chip, ${so(cu[t].van)} ván</small>`).join(' ')}</p><p><button>Tính</button> <button type="button" data-mnso>Dùng số trong sổ</button></p></form>
      <div id="mnThu">${doanhThu()}</div>`;
  }
  // Tai that lam moi moi 5 giay (duong rieng, khong dung toi so); phan con lai giu nguyen de khong mat o dang go. Tab an hay het phien thi ngung
  function lamMoi() {
    clearTimeout(hen);
    if (document.hidden) return;
    hen = setTimeout(async () => {
      if (!document.getElementById('mnSong') || document.hidden) return;
      try {
        const r = await fetch('/api/admin/maynghi/song');
        if (r.status === 401) return gate((await r.json()).error);
        if (r.status === 403) return lamMoiQuyen();
        if (r.ok) { Object.assign(d, await r.json()); const o = document.getElementById('mnSong'); if (o) o.innerHTML = phanDau(); }
      } catch {}
      lamMoi();
    }, 5000);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(hen); else if (document.getElementById('mnSong')) lamMoi(); });
  pages.maynghi = async () => { d = await api('maynghi'); lamMoi(); return veTrang(); };
  const tip = document.body.appendChild(document.createElement('div')); tip.className = 'mn-tip'; tip.hidden = true;
  const chi = e => { const t = e.target.closest?.('[data-mn]'); tip.hidden = !t; if (t) { tip.textContent = t.dataset.mn; tip.style.left = `${Math.max(4, Math.min(e.clientX + 12, innerWidth - 270))}px`; tip.style.top = `${e.clientY + 14}px`; } };
  document.addEventListener('pointermove', chi); document.addEventListener('pointerdown', chi);
  document.addEventListener('submit', async e => {
    const f = e.target;
    if (f.id === 'mnCuoc') { e.preventDefault(); for (const t of Object.keys(TEN)) nhap[t] = Math.max(0, +f.elements[t].value || 0); document.getElementById('mnThu').innerHTML = doanhThu(); }
    if (f.id !== 'mnForm') return;
    e.preventDefault();
    const v = n => f.elements[n].value, bac = k => ({ hang: +v(`${k}Hang`), p95: +v(`${k}P95`), muc: v(`${k}Muc`) });
    try { await api('maynghi/dat', { che: v('che'), muc: v('muc'), nhe: bac('nhe'), nang: bac('nang'), canhP95: +v('canhP95'), canhHang: +v('canhHang') }); note('Đã lưu. Có hiệu lực từ ván sau.'); render(); } catch (x) { note(x.message, true); }
  });
  document.addEventListener('click', e => { if (e.target.closest?.('[data-mnso]')) { nhap = {}; render(); } });
})();
