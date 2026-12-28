// Trang "Phat chip" cua quan tri (chi ban DEV, may chu gan vao admin.html): chinh muc phat va thong ke. Moi phep tinh, moi quyen o phat-dev.js.
(() => {
  const DV = { chip: 'chip', diem: 'điểm', luot: 'lượt quay' }, LOAI = { nguoi: 'Người thật', may: 'Máy' }, GOP = { ngay: 'Ngày', tuan: 'Tuần', thang: 'Tháng' };
  let the = 'muc', loai = 'nguoi', loc = { tu: '', den: '', nhom: 'ngay' }, locTot = loc, c = null, d = null;
  const n = v => v == null ? '—' : num(Math.round(v)), o = v => `<td class="so">${v}</td>`;
  const chon = (ten, ds, dang) => `<select name="${ten}">${Object.entries(ds).map(([k, v]) => `<option value="${k}" ${k === dang ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
  const bang = (dau, dong, trong) => dong.length ? `<div class="wrap bc-cuon"><table class="bc-t"><thead><tr>${dau.map((h, i) => `<th${i ? ' class="so"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${dong.join('')}</tbody></table></div>` : `<p class="empty">${trong}</p>`;
  const nhom = (ten, ds, dang) => `<div class="bc-nhom" role="group" style="display:inline-flex;margin:0 8px 12px 0" aria-label="${ten}">${Object.entries(ds).map(([v, t]) => `<button data-ph="${ten}" data-v="${v}" aria-pressed="${v === dang}">${t}</button>`).join('')}</div>`;
  const dauh = (t, csv) => `<div class="dauh"><h3>${t}</h3>${csv ? `<button data-ph="csv" data-v="${csv}">Xuất CSV</button>` : ''}</div>`;
  const gio = t => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
  const mucChu = x => x.muc ? x.muc.map(n).join(' / ') : x.goc ? `${x.goc.map(n).join(' / ')} <small>theo sự kiện</small>` : '<small>mức ghi ở từng sự kiện</small>';
  const tran = v => v == null ? 'Không' : n(v);
  const trangThai = x => `<span class="st ${x.bat ? 'live' : ''}">${x.bat ? 'Bật' : 'Tắt'}</span>`;

  const hop = document.createElement('dialog'); hop.id = 'phdlg'; hop.innerHTML = '<div id="phbody"></div>'; document.body.append(hop);

  // ===== Muc phat =====
  async function khoiMuc() {
    c = await api('phat');
    const hang = (x, ten) => `<tr><td>${ten}</td>${o(trangThai(x))}${o(x.soMuc || x.muc ? mucChu(x) : `<small>${x.ghi || 'mức ghi ở từng sự kiện'}</small>`)}${o(x.dv ? DV[x.dv] : 'theo sự kiện')}${o(x.tran ? tran(x.capNguoi) : '—')}${o(x.tran ? tran(x.capMay) : '—')}${o(`<button data-ph="sua" data-v="${esc(x.khoa)}">Chỉnh</button>`)}</tr>`;
    const dau = ['Trạng thái', 'Mức', 'Đơn vị', 'Trần mỗi người/ngày', 'Trần máy chủ/ngày', ''];
    const tenKhoa = k => [...c.hoatDong, ...c.suKien].find(x => x.khoa === k)?.ten ?? k;
    const chu = m => `${m.bat ? 'bật' : 'tắt'}; ${m.muc ? m.muc.map(n).join('/') : 'theo sự kiện'}; người ${tran(m.capNguoi)}; máy chủ ${tran(m.capMay)}`;
    return `<p class="hint bc-sat">Mức do máy chủ áp. Trần tính bằng <b>chip quy đổi</b> (10 điểm = 100 chip) trong một ngày; vượt trần thì lượt nhận bị từ chối. Lượt quay chưa phải chip nên không tính vào trần. Hạ mức 0 hoặc tắt để ngừng phát.</p>
      ${dauh('Hoạt động')}${bang(['Hoạt động', ...dau], c.hoatDong.map(x => hang(x, x.ten)), '')}
      <p class="hint">Vòng quay: trần được kiểm theo ô cao nhất trước khi quay, nên khi còn ít hơn ô cao nhất thì vòng quay dừng.</p>
      ${dauh('Từng sự kiện, mã quà, quà chào, nhiệm vụ')}${bang(['Sự kiện', ...dau], c.suKien.map(x => hang(x, `${esc(x.ten)}${x.dangBat ? '' : ' <small>(đang tắt ở mục Sự kiện)</small>'}`)), 'Chưa có sự kiện nào.')}
      ${dauh('Lịch sử đổi mức')}${bang(['Phần thưởng', 'Đổi lúc', 'Ai', 'Áp từ', 'Trước', 'Sau', 'Lý do', ''], c.lichSu.map(x => `<tr><td>${esc(tenKhoa(x.khoa))}</td>${o(gio(x.at))}${o(esc(x.ai))}${o(gio(x.tu))}${o(chu(x.truoc))}${o(chu(x.sau))}${o(esc(x.lydo))}${o(x.huy ? `Đã hủy (${esc(x.aiHuy)})` : x.tu > c.bayGio ? `<button class="del" data-ph="huy" data-v="${x.id}">Hủy hẹn</button>` : '')}</tr>`), 'Chưa đổi lần nào, đang chạy mức mặc định.')}`;
  }
  function sua(khoa) {
    const x = [...c.hoatDong, ...c.suKien].find(y => y.khoa === khoa), muc = x.muc ?? x.goc ?? [];
    const nhan = i => khoa === 'hd:diemdanh' ? `Ngày ${i + 1}` : khoa === 'hd:vongquay' ? `Ô ${i + 1}` : muc.length > 1 ? `Mốc ${i + 1}` : 'Mức phát';
    const soO = (ten, nh, v, them = '') => `<label>${nh}<input name="${ten}" type="number" min="0" step="1" value="${v ?? ''}" ${them}></label>`;
    $('phbody').innerHTML = `<h2>${esc(x.ten)}</h2><form><label class="check"><input type="checkbox" name="bat" ${x.bat ? 'checked' : ''}>Đang bật</label>
      ${muc.length ? `<div class="two">${muc.map((v, i) => soO('m' + i, `${nhan(i)} (${DV[x.dv]})`, v, 'required')).join('')}</div>` : ''}
      ${x.tran ? `<div class="two">${soO('capNguoi', 'Trần mỗi người/ngày (chip quy đổi)', x.capNguoi, 'placeholder="không giới hạn"')}${soO('capMay', 'Trần máy chủ/ngày (chip quy đổi)', x.capMay, 'placeholder="không giới hạn"')}</div>` : ''}
      <label>Áp dụng từ (trống: ngay khi lưu)<input name="tu" type="datetime-local"></label><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label>
      <p class="luu-y" id="phuoc" hidden></p><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Đóng</button><button type="button" data-ph="uoc">Xem ước tính</button><button class="main">Lưu</button></div></form>`;
    const form = $('phbody').querySelector('form'), f = form.elements, loi = form.querySelector('.err');
    const doc = () => {
      const m = muc.map((_, i) => Number(f['m' + i].value)), so = v => v === '' || v === undefined ? null : Number(v);
      return { bat: f.bat.checked, muc: !muc.length || (x.goc && !x.muc && m.every((v, i) => v === x.goc[i])) ? null : m, capNguoi: so(f.capNguoi?.value), capMay: so(f.capMay?.value) };
    };
    const xemUoc = async () => {
      try {
        const u = await api('phat/uoc', { khoa, muc: doc() }), p = $('phuoc'); p.hidden = false; loi.textContent = '';
        p.textContent = !u.ngay ? 'Chưa có ngày nào đã trọn trong sổ nên chưa ước tính được.' : u.moi == null ? `Trong ${u.ngay} ngày qua chưa ai nhận phần này nên chưa ước tính được.`
          : `Ước tính mỗi ngày: đang phát khoảng ${n(u.nay)} chip quy đổi, mức mới khoảng ${n(u.moi)} (${u.moi >= u.nay ? 'thêm ' : 'bớt '}${n(Math.abs(u.moi - u.nay))}). Tính từ ${u.ngay} ngày đã trọn, ${String(u.luot).replace('.', ',')} lượt nhận/ngày, giả định số người nhận không đổi.`;
      } catch (e) { loi.textContent = e.message; }
    };
    form.querySelector('[data-ph=uoc]').onclick = xemUoc;
    form.onsubmit = async e => {
      e.preventDefault(); const b = form.querySelector('.main'); if (b.disabled) return; b.disabled = true;
      try { await api('phat', { khoa, cu: x.cu, muc: doc(), reason: f.reason.value, tu: f.tu.value ? new Date(f.tu.value).getTime() : null }); hop.close(); note('Đã lưu mức phát và ghi nhật ký.'); await render(); } catch (y) { loi.textContent = y.message; b.disabled = false; }
    };
    hop.showModal();
  }

  // ===== Thong ke =====
  function cot(ds) {
    const cao = Math.max(1, ...ds.map(x => x.v)), W = 640, H = 170, L = 60, b = (W - L) / ds.length, cach = Math.ceil(ds.length / 10), y = v => 8 + (1 - v / cao) * (H - 30);
    if (!ds.some(x => x.v)) return '<p class="empty">Chưa có chip nào được phát miễn phí trong khoảng này.</p>';
    return `<figure class="bc-bd"><figcaption><b>Chip phát miễn phí theo ${GOP[d.nhom].toLowerCase()} (${LOAI[loai]})</b></figcaption><div style="overflow-x:auto"><svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:520px;max-width:900px;fill:#d9c8ff;font-size:11px" role="img" aria-label="Chip phát miễn phí theo kỳ">
      ${[0, cao / 2, cao].map(v => `<path d="M${L} ${y(v)}H${W}" stroke="#ffffff22"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${n(v)}</text>`).join('')}${ds.map((x, i) => `<g><title>${esc(x.ten)}: ${n(x.v)}</title><rect x="${L + b * i + 1}" y="${y(x.v)}" width="${Math.max(1, b - 2)}" height="${y(0) - y(x.v)}" rx="2" fill="#3987e5"/>${i % cach ? '' : `<text x="${L + b * (i + .5)}" y="${H - 6}" text-anchor="middle">${x.nhan}</text>`}</g>`).join('')}</svg></div></figure>`;
  }
  async function khoiThongKe() {
    const dung = loc;
    try { d = await api('phat/bc?' + new URLSearchParams(Object.entries(dung).filter(([, v]) => v))); locTot = dung; }
    catch (e) { if (dung === locTot) throw e; if (loc === dung) loc = locTot; note(e.message, true); return khoiThongKe(); } // khoang ngay sai: ve lai khoang truoc, khong de trang chi con cau loi
    const t = d.tong[loai], of = l => l.filter(x => x.loai === loai);
    const the2 = (ten, gt, phu) => `<div class="card"><span>${ten}</span><b>${gt}</b><small>${phu}</small></div>`;
    return `<form class="loc" data-phf><label>Từ ngày<input type="date" name="tu" value="${d.tu}"></label><label>Đến ngày<input type="date" name="den" value="${d.den}"></label><label>Gộp theo${chon('nhom', GOP, d.nhom)}</label><button class="main">Xem</button></form>
      ${nhom('loai', LOAI, loai)}
      <p class="hint bc-sat">${d.batDau ? `Sổ có từ ${dateVi(d.batDau)}.` : 'Sổ chưa có gì.'} Điểm đã quy ra chip (10 điểm = 100 chip); đổi điểm lấy chip không đếm thêm lần nữa. Số phát, thu lấy từ sổ cái; tới hết ${dateVi(d.mocSoCai)} (ngày mở sổ cái, gồm cả dữ liệu trước đó) lấy từ sổ nguồn cũ.</p>${t.lechViChip || t.lechViDiem ? `<p class="err">Ví lệch sổ cái: ${n(t.lechViChip)} chip, ${n(t.lechViDiem)} điểm. Chạy đối chiếu (node dev.js doichieu).</p>` : ''}
      <div class="stats bc-the">${the2('Đã phát miễn phí từ trước tới nay', n(t.phatTatCa), `Đã thu về ${n(t.thuTatCa)}`)}${the2('Phát miễn phí trong khoảng', n(t.phat), 'chip quy đổi')}${the2('Thu về trong khoảng', n(t.thu), 'trừ, đổi đồ, đầu tư, xóa')}${the2('Chip thắng cược (trả)', n(t.thang), `đặt ${n(t.dat)}`)}${the2('Chip phình trong khoảng', (t.phinh > 0 ? '+' : '') + n(t.phinh), 'phát − thu + trả − đặt')}${the2('Chip đang lưu hành (hiện tại)', n(t.luuHanhChip), `${n(t.taiKhoan)} tài khoản`)}${the2('Điểm đang giữ (hiện tại)', `${n(t.luuHanhDiem)} điểm`, `= ${n(t.luuHanhDiem * 10)} chip`)}${the2('Tính riêng, không gộp vào phát miễn phí', n(t.mang), `số dư mang vào, mở sổ · công cụ Dev ${n(t.dev)} · cửa hàng mô phỏng ${n(t.mua)}`)}</div>
      <p class="hint">Ván DEV bị ép ở máy chủ (tính riêng, không nằm trong đặt, trả hay phát miễn phí): người chơi lãi ${n(t.epThang)}, lỗ ${n(t.epThua)}. Ván ép ngay trên trình duyệt không vào sổ nguồn.</p>
      ${cot(d.cot.map(x => ({ ten: x.ten, nhan: d.nhom === 'thang' ? `${+x.tu.slice(5, 7)}/${x.tu.slice(2, 4)}` : `${x.tu.slice(8)}/${x.tu.slice(5, 7)}`, v: x[loai].phat })))}
      ${dauh('Theo nguồn', 'nguon')}${bang(['Nguồn', 'Phát (chip)', 'Phát (điểm)', 'Phát miễn phí (quy chip)', 'Thu về (quy chip)', 'Người nhận', 'TB mỗi người'], of(d.nguon).map(x => `<tr><td>${esc(x.ten)}${x.nhom === 'phat' ? '' : ` <small>(${x.nhom === 'doi' ? 'đổi, chuyển: chỉ tính phần chênh' : 'tính riêng'})</small>`}</td>${[x.chip, x.diem, x.phat, x.thu, x.nguoi].map(v => o(n(v))).join('')}${o(n(x.tb))}</tr>`), 'Chưa phát gì trong khoảng này.')}
      ${dauh('Hiệu quả theo hoạt động', 'hoatdong')}${bang(['Hoạt động', 'Lượt', 'Người nhận', 'Chip', 'Điểm', 'Lượt quay', 'Quy chip', 'TB mỗi người'], of(d.hoatDong).map(x => `<tr><td>${esc(x.ten)}</td>${[x.lan, x.nguoi, x.chip, x.diem, x.luot, x.quy, x.tb].map(v => o(n(v))).join('')}</tr>`), 'Chưa có lượt nhận nào.')}
      ${dauh('Hiệu quả theo sự kiện', 'sukien')}${bang(['Sự kiện', 'Lượt', 'Người nhận', 'Chip', 'Điểm', 'Lượt quay', 'Quy chip', 'TB mỗi người'], of(d.suKien).map(x => `<tr><td>${esc(x.ten)}</td>${[x.lan, x.nguoi, x.chip, x.diem, x.luot, x.quy, x.tb].map(v => o(n(v))).join('')}</tr>`), 'Chưa có ai nhận sự kiện nào.')}
      ${dauh('Theo thời gian', 'cot')}${bang(['Kỳ', 'Phát miễn phí', 'Thu về', 'Đặt', 'Thắng cược (trả)', 'Phình'], [...d.cot].reverse().map(x => { const v = x[loai]; return `<tr><td class="nw">${x.ten}</td>${[v.phat, v.thu, v.dat, v.thang, v.phat - v.thu + v.thang - v.dat].map(y => o(n(y))).join('')}</tr>`; }), '')}`;
  }
  function xuat(b) {
    const cotSk = ['Tên', 'Loại tài khoản', 'Lượt', 'Người nhận', 'Chip', 'Điểm', 'Lượt quay', 'Quy chip', 'TB mỗi người'], sk = l => l.map(x => [x.ten, LOAI[x.loai], x.lan, x.nguoi, x.chip, x.diem, x.luot, x.quy, x.tb]);
    const [dau, dong] = {
      nguon: () => [['Nguồn', 'Loại tài khoản', 'Phát (chip)', 'Phát (điểm)', 'Phát miễn phí (quy chip)', 'Thu về (quy chip)', 'Người nhận', 'TB mỗi người'], d.nguon.map(x => [x.ten, LOAI[x.loai], x.chip, x.diem, x.phat, x.thu, x.nguoi, x.tb])],
      hoatdong: () => [cotSk, sk(d.hoatDong)], sukien: () => [cotSk, sk(d.suKien)],
      cot: () => [['Kỳ', 'Từ', 'Đến', 'Loại tài khoản', 'Phát miễn phí', 'Thu về', 'Đặt', 'Trả', 'Phình'], d.cot.flatMap(x => Object.keys(LOAI).map(l => [x.ten, x.tu, x.den, LOAI[l], x[l].phat, x[l].thu, x[l].dat, x[l].thang, x[l].phat - x[l].thu + x[l].thang - x[l].dat]))],
    }[b]();
    const u = URL.createObjectURL(new Blob([BC.csv(dau, dong)], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = `omegavi-chip-phat-${b}-${d.tu}-${d.den}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  }

  pages.phat = async () => `<div class="bc"><div class="head"><h2>Phát chip</h2></div>${nhom('the', { muc: 'Mức phát', tk: 'Thống kê và báo cáo' }, the)}${the === 'muc' ? await khoiMuc() : await khoiThongKe()}</div>`;
  document.addEventListener('submit', e => { if (!('phf' in e.target.dataset)) return; e.preventDefault(); loc = { ...loc, ...Object.fromEntries(new FormData(e.target)) }; render(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ph]'); if (!b) return;
    const { ph, v } = b.dataset;
    if (ph === 'the') { the = v; render(); } else if (ph === 'loai') { loai = v; render(); } else if (ph === 'csv') xuat(v); else if (ph === 'sua') sua(v);
    else if (ph === 'huy' && confirm('Hủy thay đổi đang hẹn?')) act(b, () => api('phat/huy', { id: +v }), 'Đã hủy hẹn.');
  });
})();
