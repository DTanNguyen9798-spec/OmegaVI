// Trang cua nguoi choi (chi ban DEV): bien lai, tu kiem cam ket, gioi han choi. Chu cua may chu chi dua vao textContent.
(() => {
  const $ = id => document.getElementById(id), T = globalThis.congBangTinh;
  const vi = n => n.toLocaleString('vi-VN'), gio = t => new Date(t).toLocaleString('vi-VN');
  const tao = (ten, chu, lop) => { const e = document.createElement(ten); if (chu !== undefined) e.textContent = chu; if (lop) e.className = lop; return e; };
  let toi = null; // { uid }
  async function api(method, path, body) {
    if (body) $('loi').textContent = ''; // gui lenh moi thi xoa cau bao loi cu, khong de no nam duoi mot lan luu da xong
    const r = await fetch('/api/' + path, { method, ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) }).catch(() => { throw new Error('Mất kết nối máy chủ.'); });
    const d = await r.json().catch(() => { throw new Error('Máy chủ đang bận'); });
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
    const thieu = !!v.hatCuaBan && !v.hatCuaBan.split('.').every(h => v.hatKhach.split('.').includes(h)); // Casino Live: moi hat cua minh phai nam trong hat cua ban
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
  // Chu tho (ma, so, JSON): bo dich g/en.js khong dung toi. Chu can dich dat o the rieng, moi cau mot the
  const tho = (ten, chu, lop) => { const e = tao(ten, chu, lop); e.dataset.goc = ''; return e; };
  const ma2 = (ten, chu) => { const d = tao('div'); d.append(tao('span', `${ten}:`, 'mo'), tho('pre', chu)); return d; };

  // ----- Tinh lai ket qua va tien tra bang chinh luat cua tro, o luong phu (dev/tinhlai-tho.js) -----
  const tinhLai = b => new Promise(ok => {
    let l; const xong = r => { clearTimeout(hen); l?.terminate(); ok(r); }, hen = setTimeout(() => xong({ tt: 'hong' }), 30000);
    try { l = new Worker('/dev/tinhlai-tho.js'); l.onmessage = e => xong(e.data); l.onerror = () => xong({ tt: 'hong' }); l.postMessage(b); } catch { xong({ tt: 'hong' }); }
  });
  const LECH = {
    kq: () => 'Kết quả tính lại khác kết quả ghi trong biên lai.',
    tra: x => `Tiền trả: tính lại ra ${vi(x.may)}, biên lai ghi ${vi(x.bl)}.`,
    hu: x => `Nổ hũ: tính lại ra ${vi(x.may)}, biên lai ghi ${vi(x.bl)}.`,
    dat: x => `Tiền đặt: tính lại ra ${vi(x.may)}, biên lai ghi ${vi(x.bl)}.`,
    muc: () => 'Mức trả ghi trong biên lai khác mức màn chơi gửi lúc đặt, hoặc không hợp lệ.',
    day: () => 'Dãy số không đúng thứ tự hoặc số lượng mà luật trò cần.',
    lenh: () => 'Lệnh hoặc kết quả trong biên lai không chạy được theo luật trò.',
  };
  function veTinhLai(ra, r, hatSai) {
    const them = (chu, lop) => ra.append(tao('div', chu, lop));
    if (r.tt === 'chua') return them('Chưa tính lại được trò này: kết quả và tiền trả chưa được kiểm.', 'mo');
    if (r.tt === 'thieu') return them(r.vi === 'cat' ? 'Không đủ dữ liệu để tính lại: biên lai chỉ ghi phần đầu của ván dài.' : 'Không đủ dữ liệu để tính lại: biên lai của ván này không ghi mức trả lúc mở ván.', 'mo');
    if (r.tt === 'hong') return them('Không chạy được phần tính lại trên máy này: kết quả và tiền trả chưa được kiểm.', 'ep');
    if (r.tt === 'lech') {
      them('KHÔNG KHỚP: tính lại theo luật trò thì khác biên lai.', 'ep');
      for (const x of r.lech) { them(LECH[x.k](x), 'ep'); if (x.k === 'kq') ra.append(ma2('Kết quả tính lại', JSON.stringify(x.may))); }
      if (r.luatDoi) them('Mã trò trên máy chủ đã đổi từ lúc mở ván này, nên chỗ khác có thể do luật đổi.', 'mo');
    } else if (hatSai) them('Hạt hoặc dãy số sai nên phần tính lại theo luật trò không có giá trị.', 'ep');
    else {
      them(r.kieu === 'live' ? 'Tính lại theo luật trò: kết quả và nổ hũ khớp, tiền trả nằm trong khoảng cho phép.' : 'Tính lại theo luật trò: kết quả, tiền trả và nổ hũ đều khớp với biên lai.', 'ok');
      if (r.kieu === 'live') them(`Bàn Live làm tròn chip lẻ ngoài dãy số: tiền trả đúng từ ${vi(r.tra)} đến ${vi(r.traMax)}.`, 'mo');
      if (r.kieu === 'dieu') them('Lúc thu dây tính theo đồng hồ máy chủ, trang này không kiểm được.', 'mo');
      them('Phần tính lại dùng cược ghi trong biên lai: hãy xem đó có đúng là cược bạn đã đặt.', 'mo');
    }
    if (r.bang?.length) {
      them('Bảng trả áp cho ván này (tỉ lệ trả trung bình):', 'mo');
      for (const [ten, t] of r.bang) { const d = tao('div', undefined, 'mo'); d.append(tao('span', ten), tho('span', ` ${(t * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%`)); ra.append(d); }
    }
  }

  const nhan = (t, live, phong) => phong && t === 'hoan' ? tao('div', 'Ván bị ngắt: đã hoàn chip, không mở hạt', 'mo') : (live || phong) && t === 'kiem_duoc' ? tao('div', 'Đã mở hạt: kiểm được một phần', 'ok') : tao('div', ...NHAN[t]);
  async function chiTiet(van, o) {
    const b = await api('GET', 'bienlai/mot?van=' + encodeURIComponent(van)), c = b.congBang, them = (chu, lop) => o.append(tao('div', chu, lop)), dau = n => (n >= 0 ? '+' : '') + vi(n);
    o.textContent = '';
    o.append(ma2('Mã ván', b.van));
    if (b.phien) o.append(ma2('Phiên bản luật', b.phien)); else them('Ván này không ghi phiên bản luật.', 'mo');
    them(b.hu ? `Đặt ${vi(b.dat)}, nhận ${vi(b.tra)}, trong đó nổ hũ ${vi(b.hu)}.` : `Đặt ${vi(b.dat)}, nhận ${vi(b.tra)}.`);
    them(b.live ? `Lãi lỗ ở ví bàn Live: ${dau(b.lai)}.` : b.soSau === null ? `Sổ cái: ${dau(b.lai)}.` : `Sổ cái: ${dau(b.lai)}, số dư sau ${vi(b.soSau)}.`);
    them(b.live ? (b.khop ? 'Sổ bàn Live khớp với ván.' : 'SỔ BÀN LIVE KHÔNG KHỚP VỚI VÁN.') : b.khop ? 'Sổ cái khớp với ván.' : 'SỔ CÁI KHÔNG KHỚP VỚI VÁN.', b.khop ? 'ok' : 'ep');
    if (b.live) them('Casino Live giữ chip ở ví bàn, không ghi từng ván vào sổ cái.', 'mo');
    else if (b.dong.length) o.append(tho('pre', b.dong.map(d => `#${d.id}  ${gio(d.at)}  ${dau(d.so)}  ${d.lydo}  → ${vi(d.sau)}`).join('\n')));
    else them('Không có dòng sổ: ván hoà vốn, số dư không đổi.', 'mo');
    if (b.cat) them(`Ván dài ${vi(b.soBuoc)} lượt: phần sổ cái và phần cược chỉ liệt kê ${b.buoc.length} lượt đầu. Tổng tiền ở trên tính đủ cả ván.`, 'mo');
    // Tro nhieu buoc luu theo ma cua lenh mo van, la buoc dau
    let kho; try { kho = JSON.parse(localStorage.getItem('ov_camket')); } catch { }
    // Casino Live: khoa kem uid (muc cu khong co uid van doc duoc). x: may chu chua xac nhan da nhan hat nay, khong doi chieu
    const luu = (b.live || b.phong ? kho?.[`${b.van}:${toi.uid}`] : null) ?? kho?.[b.van] ?? kho?.[b.buoc[0]?.ma], dc = T.doiChieu(luu?.x ? null : luu, b.phong ? { ...b, live: true } : b);
    if (dc) o.append(tao('div', ...DOI[dc]));
    if (dc === 'khac') o.append(ma2('Cam kết máy này đã lưu lúc đặt', luu.c), ma2('Hạt máy này đã lưu lúc đặt', luu.h));
    if (c.camKet) {
      const hat = (ten, h, trong) => h ? o.append(ma2(ten, h)) : them(trong, 'mo');
      hat('Cam kết', c.camKet); hat('Hạt máy chủ', c.hat, 'Hạt máy chủ: chưa mở.');
      hat('Hạt của bạn', b.live || b.phong ? c.hatCuaBan : c.hatKhach, 'Hạt của bạn: không góp.');
      if (b.live || b.phong) hat('Hạt của cả bàn', c.hatKhach, c.hat ? 'Hạt của cả bàn: không ai góp.' : 'Hạt của cả bàn: chưa mở.');
      them(c.thay ? 'Bạn nhận cam kết trước khi đặt: có.' : 'Bạn nhận cam kết trước khi đặt: không.', 'mo');
    }
    if (c.ap) {
      them(c.ap.tile === null ? 'Mức trả lúc mở ván: mặc định của trò.' : b.tro === 'demla' ? `Mức phế lúc mở ván: ${vi(100 - c.ap.tile)}% trên chip thắng.` : c.ap.rieng ? `Mức trả lúc mở ván: mức riêng của bạn ${vi(c.ap.tile)}%.` : `Mức trả lúc mở ván: quản trị đặt ${vi(c.ap.tile)}%.`, 'mo');
      if (!b.phong || c.ap.hu) them(c.ap.hu && !c.khongHu ? `Nổ hũ lúc mở ván: cơ hội 1/${vi(c.ap.hu.n)}, thưởng ${vi(c.ap.hu.x)} lần tiền đặt.` : 'Nổ hũ lúc mở ván: tắt.', 'mo');
    }
    if (c.huThu && !c.khongHu && c.rut?.[c.huThu - 1]) them(`Lượt rút nổ hũ của bạn là số thứ ${c.huThu} trong dãy, ra ${c.rut[c.huThu - 1][1]} trong ${vi(c.rut[c.huThu - 1][0])} số tính từ 0. Ra 0 là trúng.`, 'mo');
    if (b.phong) them(`Bàn chung bốn ghế, đánh số từ 0 tới 3. Bạn ngồi ghế ${b.buoc[0].cuoc.ghe}. Biên lai không ghi tên người chơi khác.`, 'mo');
    o.append(ma2('Cược', b.buoc.map(x => JSON.stringify(x.cuoc)).join('\n')), ma2('Kết quả', JSON.stringify(b.kq)));
    const kn = tao('button', 'Khiếu nại ván này'); // trang tro giup mo san phieu gan ma van; may chu kiem chu van (hotro.js)
    kn.onclick = () => location.assign('/hotro.html?van=' + encodeURIComponent(b.van));
    o.append(kn);
    if (c.trangThai !== 'kiem_duoc') return;
    const nut = tao('button', 'Kiểm lại trên máy này'), ra = tao('div');
    nut.onclick = () => { nut.disabled = true; return Promise.all([kiem(c), tinhLai(b)]).then(([r, tl]) => {
      ra.textContent = '';
      ra.append(tao('div', r.camKetKhop ? 'Hạt đúng với cam kết ghi trong biên lai.' : 'HẠT KHÔNG ĐÚNG VỚI CAM KẾT GHI TRONG BIÊN LAI.', r.camKetKhop ? 'ok' : 'ep'),
        tao('div', r.sai ? `${r.sai} số KHÔNG khớp.` : c.cat ? `${c.rut.length} số ngẫu nhiên tính lại đều khớp (mẻ dài, chỉ ghi phần đầu).` : `${c.rut.length} số ngẫu nhiên tính lại đều khớp.`, r.sai ? 'ep' : 'ok'));
      if (c.hatCuaBan) ra.append(tao('div', r.thieu ? 'HẠT CỦA BẠN KHÔNG CÓ TRONG HẠT CỦA VÁN.' : 'Hạt của bạn có trong hạt của ván. Hạt của người khác bạn không kiểm được.', r.thieu ? 'ep' : 'ok'));
      if (b.live || b.phong) ra.append(tao('div', 'Máy chủ biết trước hạt bí mật, nên có thể tự thêm hạt trước khi khóa cược, hoặc ngắt ván rồi hoàn chip, để chọn kết quả. Phần kiểm lại không loại trừ được việc đó.', 'mo'));
      veTinhLai(ra, tl, !r.camKetKhop || r.sai > 0 || r.thieu);
      if (dc === 'khac') ra.append(tao('div', ...DOI.khac));
      ra.append(ma2('Các số theo thứ tự rút (số trong khoảng 0 tới n−1)', c.rut.map(([n, so]) => `${so}/${n}`).join('  ')));
      const d = boBai(c.rut);
      if (d) ra.append(ma2('Bộ bài sau khi xáo (máy chủ chia từ bộ này)', d.join(' ')));
    }).catch(loi).finally(() => { nut.disabled = false; }); };
    o.append(nut, ra);
  }
  let moc = 0;
  async function napDs() {
    const { ds } = await api('GET', 'bienlai' + (moc ? '?truoc=' + moc : ''));
    for (const v of ds) {
      const li = tao('li'), o = tao('div'), nut = tao('button', 'Xem biên lai');
      nut.onclick = () => chiTiet(v.van, o).catch(loi);
      const loai = v.live ? 'Casino Live' : v.phong ? 'Bàn chung' : '', dau = tao('div'); // chu loai ban duoc dich, con lai giu nguyen
      if (loai) dau.append(tao('span', loai), ' · ');
      const g = GAMES.find(x => x.id === v.tro); // ten nhu o sanh (config.js), duoc dich; ma la giu nguyen
      dau.append(g ? tao('span', g.name) : tho('span', { texas: "Texas Hold'em", xathan: 'Xạ Thần', bosslon: 'Boss Lớn', longhoni: 'Long Hổ Đại Chiến' }[v.tro] ?? v.tro), tho('span', ` · ${gio(v.luc)}`));
      li.append(dau, tao('div', v.trangThai === 'dang_choi' ? `Đặt ${vi(v.dat)}.` : v.lai >= 0 ? `Đặt ${vi(v.dat)}, lãi ${vi(v.lai)}.` : `Đặt ${vi(v.dat)}, lỗ ${vi(-v.lai)}.`), nhan(v.trangThai, v.live, v.phong), nut, o);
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
