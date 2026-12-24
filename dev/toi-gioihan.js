// Phan "Gioi han choi" cua trang Van cua toi (dev/toi.js bao khi da biet nguoi dang nhap)
window.addEventListener('toiSanSang', async ({ detail: { uid, api, tao, vi, gio, loi } }) => {
  const o = document.getElementById('gioiHan');
  const TEN = { moiVan: 'Cược tối đa mỗi ván (chip)', moiNgay: 'Tổng cược tối đa mỗi ngày (chip)', thuaNgay: 'Thua tối đa mỗi ngày (chip)', phutNgay: 'Thời gian chơi tối đa mỗi ngày (phút)' };
  function ve(d) {
    o.textContent = '';
    o.append(tao('h2', 'Giới hạn của tôi'), tao('p', `Hôm nay: đã cược ${vi(d.homNay.dat)} chip, ${d.homNay.lo < 0 ? 'đang lời' : 'đang thua'} ${vi(Math.abs(d.homNay.lo))} chip, chơi khoảng ${d.homNay.phut} phút. Siết giới hạn áp ngay; nới hoặc bỏ phải chờ ${d.choMs / 864e5} ngày. Máy chủ chặn đặt thêm, ván đang dở vẫn chơi nốt được. Thời gian tính giữa các lần cược cách nhau không quá 5 phút.`, 'mo'),
      tao('p', 'Số thua là chip đã đặt trừ chip các ván trả lại trong ngày. Chip trong ván đang dở tính như đã thua cho tới khi ván xong. Nổ hũ, quà và mã không tính là thắng.', 'mo'));
    const f = tao('form'), o2 = {}, cham = new Set(), gui = muc => api('POST', 'gioihan', { uid, muc }).then(ve, loi); // cham: o nguoi choi da go vao
    for (const [k, ten] of Object.entries(TEN)) {
      const l = tao('label', ten), i = tao('input'); i.type = 'number'; i.min = 1; i.step = 1; i.inputMode = 'numeric'; i.value = d.muc[k] ?? ''; i.placeholder = 'không giới hạn';
      o2[k] = i; l.append(i);
      if (d.cho[k]) l.append(tao('span', `Đang chờ: ${d.cho[k].gt === null ? 'bỏ giới hạn' : vi(d.cho[k].gt)}, áp từ ${gio(d.cho[k].tu)}`, 'mo'));
      i.oninput = () => cham.add(k);
      f.append(l);
      if (d.cho[k]) { const huy = tao('button', 'Hủy yêu cầu này, giữ mức đang áp'); huy.type = 'button'; huy.onclick = () => gui({ [k]: d.muc[k] }); f.append(huy); }
    }
    f.append(tao('button', 'Lưu giới hạn'));
    f.onsubmit = e => {
      e.preventDefault();
      const muc = Object.fromEntries(Object.entries(o2).filter(([k, i]) => i.value !== String(d.muc[k] ?? '') || (d.cho[k] && cham.has(k))).map(([k, i]) => [k, i.value === '' ? null : Number(i.value)]));
      if (Object.keys(muc).length) gui(muc); // go lai dung muc dang ap: huy yeu cau noi dang cho
    };
    o.append(f, tao('h2', 'Tự khóa đặt cược'));
    if (d.khoa) o.append(tao('p', `Đang khóa tới ${gio(d.khoa)}.`, 'ep'));
    const chon = tao('select');
    for (const [n, ten] of [[1, '24 giờ'], [7, '7 ngày'], [30, '30 ngày'], [180, '6 tháng'], [365, '1 năm'], [36500, 'Vĩnh viễn']]) { const x = tao('option', ten); x.value = n; chon.append(x); }
    const nut = tao('button', 'Tự khóa');
    nut.onclick = () => { if (confirm('Đã khóa thì không ai mở sớm được, kể cả quản trị. Khóa?')) api('POST', 'gioihan/khoa', { uid, ngay: Number(chon.value), dongY: true }).then(ve, loi); };
    o.append(chon, document.createTextNode(' '), nut);
  }
  api('GET', 'gioihan').then(ve, loi);
});
