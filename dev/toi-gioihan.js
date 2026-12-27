// Phan "Gioi han choi" cua trang Van cua toi (dev/toi.js bao khi da biet nguoi dang nhap)
window.addEventListener('toiSanSang', async ({ detail: { uid, api, tao, vi, gio, loi } }) => {
  const o = document.getElementById('gioiHan');
  let dang = false; // dang gui: bam luu hai lan khong gui hai lenh
  const TEN = { moiVan: 'Cược tối đa mỗi ván (chip)', moiNgay: 'Tổng cược tối đa mỗi ngày (chip)', moiTuan: 'Tổng cược tối đa mỗi tuần (chip)', moiThang: 'Tổng cược tối đa mỗi tháng (chip)', thuaNgay: 'Thua tối đa mỗi ngày (chip)', thuaTuan: 'Thua tối đa mỗi tuần (chip)', thuaThang: 'Thua tối đa mỗi tháng (chip)', phutNgay: 'Thời gian chơi tối đa mỗi ngày (phút)' };
  const ngay = s => s.split('-').reverse().join('/'), loLai = n => `${n < 0 ? 'đang lời' : 'đang thua'} ${vi(Math.abs(n))} chip`;
  // Kho cu thieu so cac ngay dau ky: noi ro tinh tu ngay nao
  const dongKy = (ten, k) => [tao('p', `${ten} (từ ${ngay(k.tu)}): đã cược ${vi(k.dat)} chip, ${loLai(k.lo)}.`, 'mo'),
    ...(k.datTu ? [tao('p', `${ten}: số cược chỉ có từ ngày ${ngay(k.datTu)}, các ngày trước không được tính.`, 'mo')] : []), ...(k.loTu ? [tao('p', `${ten}: số thua chỉ tính từ ngày ${ngay(k.loTu)}, các ngày trước máy chủ chưa ghi đủ.`, 'mo')] : [])];
  function ve(d, xong) { // xong: vua luu
    o.textContent = '';
    o.append(tao('h2', 'Giới hạn của tôi'), tao('p', `Hôm nay: đã cược ${vi(d.homNay.dat)} chip, ${loLai(d.homNay.lo)}, chơi khoảng ${d.homNay.phut} phút. Siết giới hạn áp ngay; nới hoặc bỏ phải chờ ${d.choMs / 864e5} ngày. Máy chủ chặn đặt thêm, ván đang dở vẫn chơi nốt được. Thời gian tính giữa các lần cược cách nhau không quá 5 phút.`, 'mo'),
      ...dongKy('Tuần này', d.tuan), ...dongKy('Tháng này', d.thang), tao('p', 'Tuần bắt đầu thứ Hai, tháng tính theo lịch, theo giờ máy chủ.', 'mo'),
      tao('p', 'Số thua là chip đã đặt trừ chip các ván trả lại, tính vào ngày mở ván. Chip trong ván đang dở tính như đã thua cho tới khi ván xong. Nổ hũ, quà và mã không tính là thắng.', 'mo'));
    const f = tao('form'), o2 = {}, cham = new Set(), gui = muc => { if (dang) return; dang = true; return api('POST', 'gioihan', { uid, muc }).then(r => ve(r, true), loi).finally(() => { dang = false; }); }; // cham: o nguoi choi da go vao
    for (const [k, ten] of Object.entries(TEN)) {
      const l = tao('label', ten), i = tao('input'); i.type = 'number'; i.min = 1; i.step = 1; i.inputMode = 'numeric'; i.value = d.muc[k] ?? ''; i.placeholder = 'không giới hạn';
      o2[k] = i; l.append(i);
      if (d.cho[k]) l.append(tao('span', `Đang chờ: ${d.cho[k].gt === null ? 'bỏ giới hạn' : vi(d.cho[k].gt)}, áp từ ${gio(d.cho[k].tu)}`, 'mo'));
      i.oninput = () => cham.add(k);
      f.append(l);
      if (d.cho[k]) { const huy = tao('button', 'Hủy yêu cầu này, giữ mức đang áp'); huy.type = 'button'; huy.onclick = () => gui({ [k]: d.muc[k] }); f.append(huy); }
    }
    const kq = tao('p', '', 'ok'); kq.role = 'status'; f.append(tao('button', 'Lưu giới hạn'), kq);
    f.onsubmit = e => {
      e.preventDefault();
      const muc = Object.fromEntries(Object.entries(o2).filter(([k, i]) => i.value !== String(d.muc[k] ?? '') || (d.cho[k] && cham.has(k))).map(([k, i]) => [k, i.value === '' ? null : Number(i.value)]));
      kq.textContent = ''; if (Object.keys(muc).length) gui(muc); else kq.textContent = 'Đã lưu.'; // khong doi gi: so tren man hinh dung la so dang luu. go lai dung muc dang ap: huy yeu cau noi dang cho
    };
    o.append(f, tao('h2', 'Tự khóa đặt cược'));
    if (d.khoa) o.append(tao('p', `Đang khóa tới ${gio(d.khoa)}.`, 'ep'));
    const chon = tao('select'); chon.ariaLabel = 'Thời hạn tự khóa';
    for (const [n, ten] of [[1, '24 giờ'], [7, '7 ngày'], [30, '30 ngày'], [180, '6 tháng'], [365, '1 năm'], [36500, 'Vĩnh viễn']]) { const x = tao('option', ten); x.value = n; chon.append(x); }
    const nut = tao('button', 'Tự khóa');
    nut.onclick = () => { if (confirm('Đã khóa thì không ai mở sớm được, kể cả quản trị. Khóa?')) api('POST', 'gioihan/khoa', { uid, ngay: Number(chon.value), dongY: true }).then(ve, loi); };
    o.append(chon, document.createTextNode(' '), nut);
    if (xong) kq.textContent = 'Đã lưu.'; // doi chu sau khi gan vao trang de may doc man hinh doc len
  }
  api('GET', 'gioihan').then(ve, loi);
});
