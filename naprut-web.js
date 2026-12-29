// Nap, rut gia lap va hang VIP cua nguoi choi. May chu giu moi con so va moi quyen (naprut.js)
let tab = 'nap', kieu = 'nganhang', D = null, cuoi = '', khoaRut = null;
// So tien dong. Don cu (dv 'xu') ghi ro la don vi cu, khong doc thanh dong
const dong = (v, dv) => dv === 'xu' ? `${(v / 100).toLocaleString('vi-VN', { minimumFractionDigits: 2 })} USD giả lập (đơn vị cũ)` : `${fmt(v)} đ`;
const TAB = [['nap', 'Nạp'], ['rut', 'Rút'], ['vip', 'Hạng VIP']];
let dangGui = false; // dang gui thi thoi tu cap nhat (ve lai se mo nut giua chung) va khong gui them
async function lam(fn, xong) {
  if (dangGui) return; dangGui = true;
  const nut = [...document.querySelectorAll('#trang button')].filter(b => !b.disabled); nut.forEach(b => { b.disabled = true; });
  try { const r = await fn(); await tai(true); const [cau, them] = [typeof xong === 'function' ? xong(r) : xong].flat(); bao(cau); if (them) $('bao').append(' ', them); } catch (e) { nut.forEach(b => { b.disabled = false; }); await tai(); if ($('rut') && D.dk.con) $('rut').querySelector('button').disabled = true; bao(e.message, true); } // loi: chi thay so du va lich su, giu chu dang go
  finally { dangGui = false; }
}
const chep = (ten, v) => `<div class="chep"><div><small>${ten}</small><b data-goc>${esc(v)}</b></div><button type="button" data-chep="${esc(v)}">Chép</button></div>`;
const huy = v => v ? `<span class="huy" data-vip="${v.ma}">${esc(v.ten)}</span>` : '<span class="mo">Chưa có hạng</span>';
function lichSu() {
  if (tab === 'nap') { // Moi lenh nap mot dong. Moi giao dich da chuyen dung ma cua lenh (dung tien, sai tien, da huy, cong tay...) hien trong chi tiet lenh voi so tien, chip, trang thai that. Giao dich khong thuoc lenh nao thi mot dong rieng
    const dongGd = g => `<div class="dong"><p><b>${dong(g.tien, g.dv)}</b> <span class="mo">${fmt(g.chip)} chip</span> <span class="tt ${g.tt}">${esc(g.ttTen)}</span></p><p class="mo"><span>Chuyển lúc</span>: ${gio(g.at)}</p>${g.vi ? `<p class="mo"><span>Lý do cần xem tay</span>: ${esc(g.vi)}</p>` : ''}${g.lydo ? `<p class="mo"><span>Lý do từ chối</span>: ${goc(g.lydo)}</p>` : ''}</div>`;
    return D.lenh.map(l => { const ds = D.gd.filter(g => g.lenh === l.ma), chip = l.tt === 'cong' || l.tt === 'congKhac' ? l.nhan : l.chip; // chip thuc nhan do may chu tinh (co the khac chip chot cua lenh khi gui sai tien; cong cho nguoi khac thi 0)
      return `<details class="dong" data-lenh="${l.id}"><summary><small class="mo">Lệnh nạp</small> <b>${fmt(l.tien)} đ</b> <span class="mo">${fmt(chip)} chip</span> <span class="tt ${l.tt}">${esc(l.ttTen)}</span></summary><p class="mo">${goc(l.ma)} · ${esc(l.tk.ten)} ${esc(l.tk.so)}</p><p class="mo"><span>Lập lúc</span>: ${gio(l.at)} · <span>Hết hạn lúc</span>: ${gio(l.han)}</p>${ds.map(dongGd).join('')}${l.lydo ? `<p class="mo"><span>Lý do từ chối</span>: ${goc(l.lydo)}</p>` : ''}${l.tt === 'cho' ? '<p><a href="naprut-cho.html?id=' + l.id + '">Mở trang chờ chuyển tiền</a></p>' : ''}</details>`; }).join('') + D.gd.filter(g => !g.lenh).map(g => `<div class="dong"><div><b>${dong(g.tien, g.dv)}</b> <span class="mo">${fmt(g.chip)} chip</span><p class="mo">${g.nguon === 'the' ? '<span>Thẻ cào giả lập</span>' : `<span>Chuyển khoản giả lập</span> → <span>${esc(g.den)}</span> · ${goc(g.nd || '-')}`} · ${goc(g.ma)} · ${gio(g.at)}</p>${g.vi ? `<p class="mo"><span>Lý do cần xem tay</span>: ${esc(g.vi)}</p>` : ''}${g.lydo ? `<p class="mo"><span>Lý do từ chối</span>: ${goc(g.lydo)}</p>` : ''}</div><span class="tt ${g.tt}">${esc(g.ttTen)}</span></div>`).join('') || '<p class="mo">Chưa có giao dịch nạp nào.</p>';
  }
  return D.rut.map(r => `<div class="dong"><div><b>${fmt(r.chip)} chip</b> <span class="mo">${dong(r.tien, r.dv)}</span><p class="mo"><span>${esc(r.den)}</span> · ${gio(r.at)}</p>${r.lydo ? `<p class="mo"><span>Lý do</span>: ${goc(r.lydo)}</p>` : ''}</div><div class="hang"><span class="tt ${r.tt}">${esc(r.ttTen)}</span>${r.tt === 'cho' ? `<button data-huy="${r.id}">Hủy lệnh</button>` : ''}</div></div>`).join('') || '<p class="mo">Chưa có lệnh rút nào.</p>';
}
// Ve lai lich su (tu cap nhat 3 giay mot lan): chi tiet lenh dang mo thi mo lai
const dangMo = () => [...document.querySelectorAll('#ds details')].filter(x => x.open).map(x => x.dataset.lenh);
function veLichSu(mo = dangMo()) { $('ds').innerHTML = lichSu(); gan('#ds details', x => { if (mo.includes(x.dataset.lenh)) x.open = true; }); noiLichSu(); }
const dauTrang = () => `<div class="dau"><span class="khung" data-vip="${D.vip?.ma ?? ''}">Ω</span><div>${goc(D.ten)} ${huy(D.vip)}<p><b>${fmt(D.chip)} chip</b></p></div></div>`;
const gan = (chon, fn) => document.querySelectorAll(chon).forEach(fn);
function noiLichSu() { gan('[data-huy]', b => { b.onclick = () => lam(() => api('nr/rut/huy', { uid: D.uid, id: +b.dataset.huy }), 'Đã hủy, chip đã về ví.'); }); }
function khungNap() {
  const m = D.muc, chan = D.khoaQt ? '<p class="canh">Tài khoản này đang bị khóa mua.</p>' : D.tuKhoa ? '<p class="canh">Bạn đang tự khóa mua.</p>' : D.khoaCuoc ? D.dk.con || D.km?.dang.length ? '<p class="canh">Bạn đang tự khóa đặt cược nên không nạp được. Phần chip còn điều kiện cược chưa rút được cho tới khi cược đủ.</p>' : '<p class="canh">Bạn đang tự khóa đặt cược nên không nạp được. Rút vẫn được.</p>' : '';
  const phan = kieu === 'nganhang' ? `<form id="nap" class="card"><p class="mo">1 chip = ${fmt(m.dongNap)} đ. Chọn mức nạp và ngân hàng, bấm Nạp để xem số tài khoản và mã chuyển khoản.</p>
      <div class="muc">${m.ds.map((x, i) => `<label class="tt"><input type="radio" name="tien" value="${x}" ${i ? '' : 'checked'}> ${fmt(x)} đ · ${fmt(Math.floor(x / m.dongNap))} chip</label>`).join(' ')}</div>
      <label>Ngân hàng giả lập<select name="ngan">${(D.ngan || []).map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select></label>
      <p class="mo">Mỗi lần từ ${fmt(m.toiThieu)} đ đến ${fmt(m.toiDa)} đ. Lệnh có hiệu lực 24 giờ.</p><div class="hang"><button class="main" ${D.khoaQt || D.tuKhoa || D.khoaCuoc ? 'disabled' : ''}>Nạp</button></div></form>`
    : `<form id="the" class="card"><label>Mã thẻ cào giả lập<input name="ma" required maxlength="18" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="GIA-XXXX-XXXX-XXXX"></label><p class="mo">Mã do quản trị bản DEV tạo, dùng một lần. Đừng nhập mã thẻ thật.</p><div class="hang"><button class="main">Nạp thẻ giả lập</button></div></form>`;
  return `${chan}<div id="kmNap"></div><div class="tab"><button data-kieu="nganhang" aria-pressed="${kieu === 'nganhang'}">Ngân hàng giả lập</button><button data-kieu="the" aria-pressed="${kieu === 'the'}">Thẻ cào giả lập</button></div>${phan}
    <div class="card"><p>Hôm nay đã dùng ${fmt(D.daMua.ngay)} / ${fmt(D.han.ngay)} đ</p><p>Tháng này đã dùng ${fmt(D.daMua.thang)} / ${fmt(D.han.thang)} đ</p><p class="mo">Tính chung với cửa hàng chip.</p><div class="hang"><a href="cuahang.html">Đặt hạn mức hoặc tự khóa mua</a><a href="hotro.html?loai=muaHang">Cần giúp về giao dịch</a></div></div>
    <h2>Giao dịch nạp</h2><div class="card" id="ds"></div>`;
}
// Khuyen mai nap (khuyennap.js). Muc phai cuoc o day chi de xem truoc, may chu tinh lai luc nhan
const boChon = new Map(); // khoan nap -> cac khuyen mai da bo tich
function canXem(ds, nap) {
  const don = D.km.congDon ? ds.filter(x => x.don) : [], chung = Math.max(0, ...don.filter(x => x.tinh === 'ca').map(x => x.tile));
  return ds.reduce((s, x) => s + (don.includes(x) ? x.thuong * x.tile : (x.thuong + (x.tinh === 'ca' ? nap : 0)) * x.tile), nap * chung);
}
const tenKm = x => `<b data-goc>${esc(x.ten)}</b>${D.km.congDon && x.don ? ' <span class="tt cong">Được cộng dồn</span>' : ''}`;
// Xac minh so dien thoai (xacminhkm.js): chi hien cho nguoi dang co khoan nap nhan duoc khuyen mai, khi may chu bat co
let xmSo = '', xmMa = null; // so dang go; xmMa: null chua gui, '' da gui, chuoi la ma cua ban gia lap
function khungXm(k) {
  const x = k.xm, nhac = x.nhac.map(t => `<p class="canh">${esc(t)}</p>`).join(''); if (!x.can || x.duoi || !k.cho.length) return nhac && `<div class="card">${nhac}</div>`;
  if (!x.san) return `<div class="card">${nhac}<p class="canh">Khuyến mãi chưa mở vì chưa có dịch vụ gửi mã xác minh.</p></div>`;
  return `<div class="card">${nhac}<p>Cần xác minh số điện thoại trước khi nhận khuyến mãi.</p><form id="xmSo" class="hang"><label>Số điện thoại<input id="xmO" name="so" type="tel" required maxlength="20" autocomplete="tel" value="${esc(xmSo)}"></label><button class="main">Gửi mã</button></form>
    ${xmMa === null ? '' : `${xmMa ? `<p class="mo"><span>Mã giả lập, không gửi tin nhắn nào</span>: <b data-goc>${esc(xmMa)}</b></p>` : ''}<form id="xmMa" class="hang"><label>Mã xác minh<input id="xmO2" name="ma" required inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><button class="main">Xác minh</button></form>`}</div>`;
}
const chanXm = k => k.xm.can && !k.xm.duoi;
function khungKmNap() {
  const k = D.km; if (!k) return '';
  if (k.xm.full) return khungXm(k) + '<div class="card"><p class="canh">Máy này đã đủ hai người nhận khuyến mãi, nên không nhận thêm được.</p></div>';
  return khungXm(k) + k.cho.map(n => { const bo = boChon.get(n.gd) ?? new Set(), chon = n.ds.filter(x => !bo.has(x.id)); return `<form class="card kmNhan" data-kmnhan="${n.gd}"><h2>Khoản nạp ${fmt(n.chip)} chip nhận được khuyến mãi</h2>${n.vuong ? `<p class="canh">${esc(n.vuong)}</p>` : ''}
      ${n.ds.map(x => `<label class="kmChon"><input type="checkbox" value="${x.id}" ${bo.has(x.id) ? '' : 'checked'} ${n.vuong ? 'disabled' : ''}><span>${tenKm(x)}<br>Thưởng ${fmt(x.thuong)} chip</span></label>`).join('')}
      <p>Tổng phải cược ${fmt(Math.ceil(+canXem(chon, n.chip).toFixed(3)))} chip</p><p class="mo">Không nhận thì khoản nạp này không có điều kiện cược.</p><div class="hang"><button class="main" ${chon.length && !n.vuong && !chanXm(k) ? '' : 'disabled'}>Nhận khuyến mãi</button></div></form>`; }).join('')
    + (k.ct.length ? `<div class="card"><h2>Khuyến mãi nạp</h2>${k.ct.map(x => `<div class="dong"><div>${tenKm(x)}<p>Thưởng ${x.pt}%, nhiều nhất ${fmt(x.tran)} chip</p><p class="mo">Nạp từ ${fmt(x.min)} chip</p></div>${x.den ? `<span class="mo"><span>Đến hết ngày</span> ${goc(x.den.split('-').reverse().join('/'))}</span>` : ''}</div>`).join('')}<p class="mo">Nạp xong thì chọn khuyến mãi ngay ở trang này, trong 24 giờ.</p></div>` : '');
}
function khungKmDo() {
  const k = D.km; if (!k || !k.dang.length && !k.xong.length && !k.nghi) return '';
  const tro = (t, l) => l.length ? `<p class="mo"><span>${t}</span>: ${l.join(', ')}</p>` : '';
  return `<h2>Khuyến mãi nạp</h2>${k.nghi ? '<p class="canh">Khuyến mãi của bạn đang được xem xét. Tiền cược tạm chưa tính, lệnh rút chờ người duyệt.</p>' : ''}${k.dang.map((x, i) => `<div class="kmDo${i ? '' : ' dau1'}"><div class="dong"><b data-goc>${esc(x.ten)}</b><span class="tt">Thưởng ${fmt(x.thuong)} chip</span></div><p>Đã cược ${fmt(x.da)} / ${fmt(x.can)} chip</p><progress max="${x.can}" value="${x.da}"></progress></div>`).join('')}
    ${k.dang.length ? `<p class="canh">Lúc này rút được nhiều nhất ${fmt(Math.min(k.duoc ?? 0, D.chip))} chip</p><p class="mo">Thưởng cao nhất tính trước. Xong cái nào thì thưởng vào ví và rút được ngay. Tiền nạp rút được khi xong hết.</p><p class="mo">Thắng hay thua đều tính. Đặt hai cửa đối nhau chỉ tính phần chênh. Hòa và hoàn cược không tính.</p><p class="mo">Mỗi ván đặt nhiều nhất ${fmt(k.tranVan)} chip khi còn điều kiện</p>${tro('Trò không tính', k.khongTinh.map(t => `<span>${esc(t)}</span>`))}${tro('Trò chỉ tính một phần', k.motPhan.map(t => `<span>${esc(t.ten)}</span> ${t.pt}%`))}` : ''}
    ${k.xong.map(x => `<div class="dong"><div><b data-goc>${esc(x.ten)}</b><p class="mo">Thưởng ${fmt(x.thuong)} chip</p></div><span class="tt ${x.tt === 'tra' ? 'cong' : 'tuchoi'}">${x.tt === 'tra' ? 'Đã trả thưởng' : 'Đã bỏ thưởng'}</span></div>`).join('')}`;
}
function noiKm() {
  if ($('xmSo')) { $('xmO').oninput = () => { xmSo = $('xmO').value; }; $('xmSo').onsubmit = e => { e.preventDefault(); lam(async () => { const r = await api('nr/km/ma', { uid: D.uid, so: xmSo }); xmMa = r.xong ? null : r.maGia ?? ''; }, 'Đã gửi mã.').then(veKm); }; }
  if ($('xmMa')) $('xmMa').onsubmit = e => { e.preventDefault(); lam(async () => { await api('nr/km/xacnhan', { uid: D.uid, ma: $('xmO2').value }); xmMa = null; xmSo = ''; }, 'Đã xác minh số điện thoại.'); };
  gan('[data-kmnhan]', f => {
    const gd = +f.dataset.kmnhan;
    f.onchange = () => { boChon.set(gd, new Set([...f.querySelectorAll('input')].filter(x => !x.checked).map(x => +x.value))); veKm(); };
    f.onsubmit = e => { e.preventDefault(); const ds = [...f.querySelectorAll('input:checked')].map(x => +x.value), n = D.km.cho.find(x => x.gd === gd); lam(() => api('nr/km/nhan', { uid: D.uid, gd, ds, dau: ds.map(i => n?.ds.find(x => x.id === i)?.dau ?? '') }), 'Đã nhận khuyến mãi. Xem tiến độ ở mục Rút.'); };
  });
}
function veKm() { if ($('kmNap')) { const dang = document.activeElement?.type === 'checkbox' && document.activeElement.closest('#kmNap') && document.activeElement.value; $('kmNap').innerHTML = khungKmNap(); noiKm(); if (dang) $('kmNap').querySelector(`input[value="${dang}"]`)?.focus(); } if ($('kmDo')) { $('kmDo').innerHTML = khungKmDo(); $('kmDo').hidden = !$('kmDo').innerHTML; } }
function khungDk() {
  const d = D.dk;
  return `${d.con ? `<p class="canh">Còn phải cược ${fmt(d.con)} chip tiền thưởng nữa mới rút được.</p><p>Đã cược ${fmt(d.da)} / ${fmt(d.can)} chip theo điều kiện thưởng</p><progress max="${d.can}" value="${d.da}"></progress><p class="mo">Mỗi ván chỉ tính phần chip thắng hoặc thua thật, tối đa bằng tiền cược. Hòa vốn thì không tính. Riêng bắn cá tính theo tiền đạn.</p>` : ''}<p class="mo">Hôm nay đã rút ${fmt(D.muc.rutDa)} / ${fmt(D.muc.rutNgay)} chip</p>${d.rutTuan ? `<p class="mo">Tuần này đã rút ${fmt(d.daTuan)} / ${fmt(d.rutTuan)} chip</p>` : ''}${d.rutThang ? `<p class="mo">Tháng này đã rút ${fmt(d.daThang)} / ${fmt(d.rutThang)} chip</p>` : ''}`;
}
const khungRut = () => `<div class="card" id="kmDo"></div><div class="card" id="dk">${khungDk()}</div><form id="rut" class="card"><label>Tài khoản nhận giả<select name="nh">${D.nhan.map(n => `<option value="${n.id}">${esc(n.ten)} ${esc(n.so)}</option>`).join('')}</select></label>
    <label>Số chip muốn rút<input name="chip" type="number" inputmode="numeric" min="${D.muc.rutMin}" step="1" required></label><p class="mo">Rút ít nhất ${fmt(D.muc.rutMin)} chip.</p><p class="mo">Khi rút, 1 chip đổi ${fmt(D.muc.dongRut)} đ.</p>
    <p class="mo">Chip được giữ lại ngay khi gửi lệnh. Bạn hủy được khi lệnh chưa duyệt.</p><div class="hang"><button class="main" ${D.dk.con ? 'disabled' : ''}>Gửi lệnh rút giả lập</button></div></form><h2>Lệnh rút</h2><div class="card" id="ds"></div>`;
const khungVip = () => `<div class="card"><p>Tổng nạp giả lập: ${fmt(D.tong)} đ</p>${D.vip?.nv ? '<p>Bạn đã có nhân viên phụ trách riêng.</p>' : ''}<div class="hang">${D.vip?.ban ? '<a href="banvip.html">Vào bàn riêng Rồng Hổ</a>' : ''}<a href="hotro.html">Trung tâm hỗ trợ</a></div></div>
    ${D.hang.map(h => `<div class="card"><div class="dong"><span class="huy" data-vip="${h.ma}">${esc(h.ten)}</span><span class="mo">Từ ${fmt(h.tu)} đ</span></div><p>${h.quyen.map(x => `<span>${esc(x)}</span>`).join(' · ')}</p></div>`).join('')}
    <p class="mo">Hạng không đổi tỉ lệ trả, không tặng chip và không nới hạn mức. Mọi hạng đều tự đặt được hạn mức nạp và tự khóa.</p><p><a href="cuahang.html">Đặt hạn mức hoặc tự khóa mua</a></p>`;
// Nap: mot lenh moi, roi sang trang cho. Khoa gui lai nam trong lenh (nr/nap): mat mang thi bam lai van ra cung mot lenh
let khoaNap = null, daBao = false; const da = new URLSearchParams(location.search).get('da'); // da: tu trang cho nap quay ve sau khi tien ve
function noiNap() {
  if (!$('nap')) return; $('nap').onsubmit = async e => {
    e.preventDefault(); if (dangGui) return;
    const f = e.target.elements, tien = Number(f.tien.value), ngan = f.ngan.value, nd = `${ngan}|${tien}`;
    if (khoaNap?.nd !== nd) khoaNap = { nd, key: crypto.randomUUID() };
    dangGui = true; try { const r = await api('nr/nap', { uid: D.uid, key: khoaNap.key, ngan, tien }); khoaNap = null; location.href = `naprut-cho.html?id=${r.lenh.id}`; }
    catch (x) { if (x.status && x.status < 500 && x.status !== 429) khoaNap = null; bao(x.message, true); }
    finally { dangGui = false; }
  };
}
function ve() {
  const mo = dangMo();
  if (!D.tuoi) {
    $('trang').innerHTML = '<form id="tuoi" class="card"><h2>Xác nhận độ tuổi</h2><label><input type="checkbox" name="du18">Tôi xác nhận mình đã đủ 18 tuổi trở lên.</label><div class="hang"><button class="main">Tiếp tục</button></div></form>';
    $('tuoi').onsubmit = e => { e.preventDefault(); if (!e.target.elements.du18.checked) return bao('Chỉ dành cho người từ 18 tuổi.', true); lam(() => api('ch/tuoi', { du18: true }), ''); };
    return;
  }
  $('trang').innerHTML = `<div id="dau" class="card">${dauTrang()}</div><div class="tab">${TAB.map(([k, t]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>${tab === 'nap' ? khungNap() : tab === 'rut' ? khungRut() : khungVip()}`;
  if ($('ds')) veLichSu(mo); veKm();
  gan('[data-tab]', b => { b.onclick = () => { tab = b.dataset.tab; bao(''); ve(); }; });
  gan('[data-kieu]', b => { b.onclick = () => { kieu = b.dataset.kieu; bao(''); ve(); }; });
  gan('[data-chep]', b => { b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.chep); bao('Đã chép.'); } catch { const r = document.createRange(); r.selectNodeContents(b.parentNode.querySelector('b')); getSelection().removeAllRanges(); getSelection().addRange(r); bao('Đã bôi đen, hãy tự chép.'); } }; });
  noiNap(); if (da && !daBao) { daBao = true; bao('Đã nhận tiền. Chip đã vào ví (giả lập).'); }
  if ($('the')) $('the').onsubmit = e => { e.preventDefault(); const ma = e.target.elements.ma.value; lam(() => api('nr/the', { uid: D.uid, ma }), r => r.tt === 'cong' ? r.trung ? 'Thẻ này bạn đã nạp rồi.' : 'Đã cộng chip vào ví (giả lập).' : r.tt === 'cho' ? 'Đã nhận thẻ, đang chờ cộng chip.' : r.ttTen); };
  if ($('rut')) $('rut').onsubmit = e => {
    e.preventDefault(); const f = e.target.elements, chip = Number(f.chip.value), nh = Number(f.nh.value);
    if (!confirm(dich(`Rút giả lập, không có tiền nào được chuyển.\nGiữ lại ${fmt(chip)} chip.`))) return;
    // Mat mang roi bam lai cung so chip: dung lai khoa cu nen khong giu chip hai lan
    const nd = `${chip}|${nh}`; if (khoaRut?.nd !== nd) khoaRut = { nd, key: crypto.randomUUID() };
    lam(async () => { const s = await api('nr'); try { const r = await api('nr/rut', { uid: s.uid, ver: s.ver, key: khoaRut.key, chip, nh }); khoaRut = null; return r; } catch (x) { if (x.status && x.status < 500 && x.status !== 429) khoaRut = null; throw x; } }, r => r.trung ? ['Lệnh rút này đã gửi từ trước, không giữ thêm chip.', r.tt !== 'cho' && r.ttTen] : 'Đã gửi lệnh rút, chip đang được giữ.');
  };
}
async function tai(het) {
  try {
    const d = await api('nr'), s = JSON.stringify(d); if (s === cuoi && !het) return;
    const cu = D; D = d; cuoi = s;
    // Tu cap nhat: chi thay so du va lich su, khong dung toi o dang go
    if (!het && cu?.tuoi && $('ds')) { $('dau').innerHTML = dauTrang(); veLichSu(); if (JSON.stringify(cu.km) !== JSON.stringify(D.km) || cu.chip !== D.chip) veKm(); if ($('dk')) { $('dk').innerHTML = khungDk(); $('rut').querySelector('button').disabled = !!D.dk.con; } } else ve();
  } catch (e) { if (het || e.status === 401) { cuoi = ''; loiTrang(e); } } // xoa cuoi de lan tu cap nhat sau ve lai trang
}
tai(true); setInterval(() => { if (!document.hidden && D && !dangGui) tai(); }, 3000);
