// Trang cua nguoi choi (chi ban DEV): bien lai, tu kiem cam ket, gioi han choi. Chu cua may chu chi dua vao textContent.
(() => {
  const $ = id => document.getElementById(id), T = globalThis.congBangTinh;
  const vi = n => n.toLocaleString('vi-VN'), gio = t => new Date(t).toLocaleString('vi-VN');
  const tao = (ten, chu, lop) => { const e = document.createElement(ten); if (chu !== undefined) e.textContent = chu; if (lop) e.className = lop; return e; };
  let toi = null; // { uid }
  async function api(method, path, body) {
    const r = await fetch('/api/' + path, { method, ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || `Lỗi ${r.status}`);
    return d;
  }
  const loi = e => { $('loi').textContent = e.message; };

  // ----- Tu kiem: tinh lai tren may nguoi choi -----
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''), ma = s => new TextEncoder().encode(s);
  async function kiem(v) {
    if (!crypto.subtle) throw new Error('Trình duyệt chỉ cho tính khi mở bằng localhost hoặc HTTPS.');
    const camKetKhop = hex(await crypto.subtle.digest('SHA-256', ma(v.hat))) === v.camKet;
    const khoa = await crypto.subtle.importKey('raw', ma(v.hat), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    let sai = 0;
    for (let i = 0; i < v.rut.length; i++) {
      const [n, so] = v.rut[i];
      let x = null;
      for (let k = 0; x === null; k++) x = T.chon(new Uint8Array(await crypto.subtle.sign('HMAC', khoa, ma(T.thu(v.hatKhach, i, k)))), n);
      if (x !== so) sai++;
    }
    const thieu = !!v.hatCuaBan && !v.hatKhach.split('.').includes(v.hatCuaBan); // Casino Live: hat cua minh phai nam trong hat cua ban
    return { camKetKhop, sai, thieu };
  }
  // Bo bai xao (xi dach, Poker, Tien Len...) dung lai tu 51 so dau, cung cach voi may chu
  const CHAT = ['♠', '♣', '♦', '♥'], LA = v => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[v] ?? v;
  function boBai(rut) {
    if (rut.length < 51 || !rut.slice(0, 51).every(([n], i) => n === 52 - i)) return null;
    const d = []; for (let v = 2; v < 15; v++) for (let s = 0; s < 4; s++) d.push(LA(v) + CHAT[s]);
    for (let i = 51; i; i--) { const j = rut[51 - i][1]; [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }

  const NHAN = { kiem_duoc: ['Đã mở hạt: kiểm được', 'ok'], ep: ['VÁN BỊ ÉP: kết quả do quản trị sắp, không phải ngẫu nhiên', 'ep'], dang_choi: ['Đang chơi: hạt chưa mở', 'mo'], khong_co: ['Ván cũ, không có cam kết', 'mo'], hoan: ['Ván bị ngắt: đã hoàn chip, không rút kết quả', 'mo'] };
  const DOI = {
    khop: ['Cam kết và hạt của bạn khớp với bản máy này lưu lúc đặt.', 'ok'],
    khac: ['KHÔNG KHỚP VỚI BẢN MÁY NÀY LƯU LÚC ĐẶT: cam kết hoặc hạt trong biên lai đã khác lúc bạn đặt. Đừng tin kết quả kiểm lại của ván này.', 'ep'],
    khong_luu: ['Không đối chiếu được: máy này không có bản lưu cam kết của ván (đặt ở máy khác, ván đã cũ, hoặc đã xóa dữ liệu trang). Nếu máy chủ đổi hạt sau ván thì trang này không phát hiện được.', 'mo'],
  };
  const nhan = t => tao('div', ...NHAN[t]);
  async function chiTiet(van, o) {
    const b = await api('GET', 'bienlai/mot?van=' + encodeURIComponent(van)), c = b.congBang;
    o.textContent = '';
    o.append(tao('div', `Mã ván: ${b.van}`, 'mo'), tao('div', `Đặt ${vi(b.dat)}, nhận ${vi(b.tra)}${b.hu ? ` (trong đó nổ hũ ${vi(b.hu)})` : ''}. ${b.live ? 'Lãi lỗ ở ví bàn Live' : 'Sổ cái'}: ${b.lai >= 0 ? '+' : ''}${vi(b.lai)}${b.soSau === null ? '' : `, số dư sau ${vi(b.soSau)}`}.`),
      tao('div', b.live ? (b.khop ? 'Sổ bàn Live khớp với ván.' : 'SỔ BÀN LIVE KHÔNG KHỚP VỚI VÁN.') : b.khop ? 'Sổ cái khớp với ván.' : 'SỔ CÁI KHÔNG KHỚP VỚI VÁN.', b.khop ? 'ok' : 'ep'),
      tao('pre', b.live ? 'Casino Live giữ chip ở ví bàn, không ghi từng ván vào sổ cái.' : b.dong.map(d => `#${d.id}  ${gio(d.at)}  ${d.so >= 0 ? '+' : ''}${vi(d.so)}  ${d.lydo}  → ${vi(d.sau)}`).join('\n') || 'Không có dòng sổ: ván hoà vốn, số dư không đổi.'));
    if (b.cat) o.append(tao('div', `Ván dài ${vi(b.soBuoc)} lượt: phần sổ cái và phần cược chỉ liệt kê ${b.buoc.length} lượt đầu. Tổng tiền ở trên tính đủ cả ván.`, 'mo'));
    // Tro nhieu buoc luu theo ma cua lenh mo van, la buoc dau
    let kho; try { kho = JSON.parse(localStorage.getItem('ov_camket')); } catch { }
    const luu = kho?.[b.van] ?? kho?.[b.buoc[0]?.ma], dc = T.doiChieu(luu, b);
    if (dc) o.append(tao('div', ...DOI[dc]));
    if (dc === 'khac') o.append(tao('pre', `Máy này đã lưu lúc đặt:\nCam kết: ${luu.c}\nHạt của bạn: ${luu.h}`));
    if (c.camKet) o.append(tao('pre', `Cam kết: ${c.camKet}\nHạt máy chủ: ${c.hat ?? '(chưa mở)'}\n${b.live ? `Hạt của bạn: ${c.hatCuaBan || '(không góp)'}\nHạt của cả bàn: ${c.hatKhach ?? '(chưa mở)'}` : `Hạt của bạn: ${c.hatKhach || '(không góp)'}`}\nBạn nhận cam kết trước khi đặt: ${c.thay ? 'có' : 'không'}`));
    if (c.huThu && c.rut?.[c.huThu - 1]) o.append(tao('div', `Lượt rút nổ hũ của bạn: số thứ ${c.huThu} trong dãy, ra ${c.rut[c.huThu - 1][1]} trong ${vi(c.rut[c.huThu - 1][0])} số tính từ 0. Ra 0 là trúng.`, 'mo'));
    o.append(tao('pre', `Cược: ${b.buoc.map(x => JSON.stringify(x.cuoc)).join('\n      ')}\nKết quả: ${JSON.stringify(b.kq)}`));
    if (c.trangThai !== 'kiem_duoc') return;
    const nut = tao('button', 'Kiểm lại trên máy này'), ra = tao('div');
    nut.onclick = () => kiem(c).then(r => {
      ra.textContent = '';
      ra.append(tao('div', r.camKetKhop ? 'Hạt đúng với cam kết ghi trong biên lai.' : 'HẠT KHÔNG ĐÚNG VỚI CAM KẾT GHI TRONG BIÊN LAI.', r.camKetKhop ? 'ok' : 'ep'),
        tao('div', r.sai ? `${r.sai} số KHÔNG khớp.` : `${c.rut.length} số ngẫu nhiên tính lại đều khớp${c.cat ? ' (mẻ dài: chỉ ghi phần đầu)' : ''}.`, r.sai ? 'ep' : 'ok'),
        tao('pre', 'Các số theo thứ tự rút (số trong khoảng 0 tới n−1):\n' + c.rut.map(([n, so]) => `${so}/${n}`).join('  ')),
        tao('div', 'Trang này chỉ kiểm hạt và dãy số. Trang chưa tính lại kết quả và tiền trả theo luật trò từ dãy số đó.', 'mo'));
      if (dc === 'khac') ra.append(tao('div', ...DOI.khac));
      if (c.hatCuaBan) ra.append(tao('div', r.thieu ? 'HẠT CỦA BẠN KHÔNG CÓ TRONG HẠT CỦA VÁN.' : 'Hạt của bạn có trong hạt của ván. Hạt của người khác bạn không kiểm được.', r.thieu ? 'ep' : 'ok'));
      const d = boBai(c.rut);
      if (d) ra.append(tao('pre', 'Bộ bài sau khi xáo (máy chủ chia từ bộ này):\n' + d.join(' ')));
    }).catch(loi);
    o.append(nut, ra);
  }
  let moc = 0;
  async function napDs() {
    const { ds } = await api('GET', 'bienlai' + (moc ? '?truoc=' + moc : ''));
    for (const v of ds) {
      const li = tao('li'), o = tao('div'), nut = tao('button', 'Xem biên lai');
      nut.onclick = () => chiTiet(v.van, o).catch(loi);
      li.append(tao('div', `${v.live ? 'Casino Live · ' : ''}${v.tro} · ${gio(v.luc)} · đặt ${vi(v.dat)}${v.trangThai === 'dang_choi' ? '' : `, ${v.lai >= 0 ? 'lãi +' : 'lỗ '}${vi(v.lai)}`}`), nhan(v.trangThai), nut, o);
      $('ds').append(li);
      moc = v.luc;
    }
    if (!$('ds').children.length) $('ds').append(tao('li', 'Chưa có ván nào.', 'mo'));
    $('them').hidden = ds.length < 30;
  }

  (async () => {
    const s = await api('GET', 'state');
    if (!s.user) { $('loi').textContent = 'Hãy đăng nhập ở sảnh rồi mở lại trang này.'; return; }
    toi = { uid: s.user.id };
    window.dispatchEvent(new CustomEvent('toiSanSang', { detail: { ...toi, api, tao, vi, gio, loi } }));
    $('them').onclick = () => napDs().catch(loi);
    await napDs();
  })().catch(loi);
})();
