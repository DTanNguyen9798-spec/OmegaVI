// Quan tri nap, rut, VIP gia lap. Quyen that kiem o may chu (naprut.js); trang chi an nut khong dung duoc
let tab = 'nap', loc = {}, D = null, cuoi = '', dong = Date.now();
const api2 = (p, b) => api('admin/nr' + p, b), NGHI = 10 * 60000;
let dangGui = false; // bam hai lan lien: tao the, tao khuyen mai khong co khoa chong gui trung nen chi gui mot lenh mot luc
async function lam(fn, xong) { if (dangGui) return bao('Đang gửi lệnh trước, xong rồi hãy bấm lại.', true); dangGui = true; try { const r = await fn(); await tai(true); bao(typeof xong === 'function' ? xong(r) : xong); } catch (e) { if (tab !== 'cai' && tab !== 'km') await tai(true); bao(e.message, true); } finally { dangGui = false; } } // o tab cai dat: loi thi giu nguyen o dang nhap
const lyDo = viec => prompt(`${viec}\nLý do (ít nhất 3 ký tự):`);
const nguoi = x => `${esc(x.nguoi ?? (x.pid ? '#' + x.pid : 'Chưa rõ'))}${x.hang ? ` <span class="huy">VIP ${esc(x.hang)}</span>` : ''}`;
const o = (ten, v, nhan, them = 'type="number" step="1" min="1"') => `<label>${nhan}<input name="${ten}" value="${esc(v)}" ${them} required></label>`;
const xl = x => x.kq === undefined && x.xlLuc ? `<p class="mo">${esc(x.ai)} · ${gio(x.xlLuc)}<br>${esc(x.lydo)}</p>` : '';
function bangNap() {
  const cs = D.quyen.cs;
  return bang(['Mã', 'Lúc', 'Người chơi', 'USD giả lập', 'Chip', 'Nội dung', 'Trạng thái', 'Việc'], D.gd.map(g => [esc(g.ma), gio(g.at), nguoi(g), usd(g.tien), fmt(g.chip), `${esc(g.nd || '(trống)')}<p class="mo">${esc(g.den)}<br>Phiên gửi: ${esc(g.nguoiGui ?? '-')}</p>`,
    `<span class="tt ${g.tt}">${esc(D.ttTen[g.tt])}</span>${g.vi ? `<p class="mo">${esc(D.viTen[g.vi])}</p>` : ''}${g.gan && !g.xlLuc ? `<p class="mo">Gán bởi ${esc(g.gan)}</p>` : ''}${xl(g)}`,
    cs && !g.xlLuc ? `<div class="viec">${g.nguon === 'the' ? '' : `<button data-gan="${g.id}">Gán người chơi</button>`}${g.pid ? `<button data-cong="${g.id}" data-pid="${g.pid}">Cộng tay</button>` : ''}<button data-tuchoi="${g.id}">Từ chối</button></div>` : '']), 'Không có giao dịch nào.');
}
const bangRut = () => bang(['Lệnh', 'Lúc', 'Người chơi', 'Chip', 'USD giả lập', 'Tài khoản nhận giả', 'Trạng thái', 'Việc'], D.rut.map(r => [esc(r.ma), gio(r.at), nguoi(r), fmt(r.chip), usd(r.tien), esc(r.den), `<span class="tt ${r.tt}">${esc(D.ttRut[r.tt])}</span>${xl(r)}`,
  D.quyen.cs && r.tt === 'cho' ? `<div class="viec"><button data-duyet="${r.id}">Duyệt</button><button data-tra="${r.id}">Từ chối, trả chip</button></div>` : '']), 'Không có lệnh rút nào.');
const s = D0 => D0.doiSoat, tren = () => `<div class="card so">${[['Chờ cộng', D.dem.cho], ['Cần xem tay', D.dem.xem], ['Rút chờ duyệt', D.dem.rut]].map(([a, b]) => `<div><span>${a}</span><b>${fmt(b)}</b></div>`).join('')}</div>
  <p class="${s(D).lech ? 'loi' : 'mo'}">Đối soát: đã nạp ${fmt(s(D).nap)} chip, sổ chip ghi ${fmt(s(D).soNap)}; đang giữ và đã rút ${fmt(s(D).rut)} chip, sổ chip ghi ${fmt(s(D).soRut)}; lệch ${fmt(s(D).lech)}.</p>`;
const locHtml = (ten, ds, nguon) => `<form id="loc" class="hang"><select name="${ten}"><option value="">Mọi trạng thái</option>${Object.entries(ds).map(([k, v]) => `<option value="${k}" ${loc[ten] === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>${nguon ? `<select name="nguon"><option value="">Mọi nguồn</option>${[['nganhang', 'Ngân hàng giả lập'], ['the', 'Thẻ cào giả lập']].map(([k, v]) => `<option value="${k}" ${loc.nguon === k ? 'selected' : ''}>${v}</option>`).join('')}</select>` : ''}<input name="q" placeholder="Tên, nội dung, mã" value="${esc(loc.q ?? '')}"><button>Lọc</button><span class="mo" id="tuDong"></span></form>`;
function cai() {
  const k = D.cau, khoa = D.quyen.chu ? '' : 'disabled', ql = D.quyen.ql ? '' : 'disabled';
  return `<h2>Tài khoản nhận giả</h2><p class="mo">Tên phải có chữ "giả lập" và không trùng ngân hàng, ví, nhà mạng có thật. Số bắt đầu bằng GIA-.</p>${[...D.tk, { id: '', ten: '', so: 'GIA-', bat: 1 }].map(t => `<form class="card hang" data-tk="${t.id}"><fieldset ${ql} style="border:0;display:contents"><input name="ten" value="${esc(t.ten)}" maxlength="50" placeholder="Ngân hàng ... (giả lập)" required><input name="so" value="${esc(t.so)}" maxlength="14" required><label><input type="checkbox" name="bat" ${t.bat ? 'checked' : ''}>Đang nhận</label><button class="main">${t.id ? 'Lưu' : 'Thêm'}</button>${t.id ? `<button type="button" data-xoatk="${t.id}">Xóa</button>` : ''}</fieldset></form>`).join('')}
    <h2>Mức nạp, rút và VIP</h2><form id="cau" class="card"><fieldset ${khoa} style="border:0"><label><input type="checkbox" name="tuDong" ${k.tuDong ? 'checked' : ''}>Tự cộng khi khớp đúng một tài khoản</label>
      <div class="hang">${o('tiGia', k.tiGia, 'Nạp: chip cho 1 USD giả lập')}${o('toiThieu', k.toiThieu / 100, 'Nạp ít nhất (USD)', 'type="number" step="0.01" min="0.01"')}${o('toiDa', k.toiDa / 100, `Nạp nhiều nhất một lần (USD, trần ${usd(D.tran.ngay)})`, 'type="number" step="0.01" min="0.01"')}${o('muc', k.muc.map(x => x / 100).join(' '), 'Các mức gợi ý (USD, cách nhau bằng dấu cách)', '')}</div>
      <div class="hang">${o('tiGiaRut', k.tiGiaRut, 'Rút: chip cho 1 USD giả lập')}${o('rutMin', k.rutMin, 'Rút ít nhất (chip)')}${o('rutNgay', k.rutNgay, 'Rút nhiều nhất mỗi ngày (chip)')}</div><p class="mo">Hạ tỉ giá rút: máy chủ kiểm thẻ chưa dùng và giao dịch chưa xử lý, không tính chip đã ở trong ví. Người đã nạp ở tỉ giá cao có thể rút lời.</p>
      <div class="hang">${D.hang.map(h => o('vip_' + h.ma, k.vip[h.ma] / 100, `Hạng ${esc(h.ten)} từ (USD)`, 'type="number" step="0.01" min="0.01"')).join('')}</div><p class="mo">Trần mua ngày và tháng của từng người chơi luôn áp dụng, kể cả khi cộng tay.</p><div class="hang"><button class="main">Lưu mức</button></div></fieldset></form>
    <h2>Điều kiện cược và trần rút</h2><form id="dkc" class="card"><fieldset ${D.quyen.dk ? '' : 'disabled'} style="border:0"><label><input type="checkbox" name="bat" ${D.dk.bat ? 'checked' : ''}>Bắt cược đủ chip thưởng mới được rút</label>
      <p class="mo">Phải cược: hệ số × chip thưởng. 0 là không yêu cầu. Hệ số chốt lúc nhận thưởng, đổi ở đây chỉ áp cho thưởng nhận từ nay. Tắt thì không chặn rút và không ghi thêm điều kiện; phần đang dở còn nguyên khi bật lại.</p>
      <div class="hang">${Object.entries(D.dkLoai).map(([i, t]) => o('he_' + i, D.dk.he[i], esc(t), 'type="number" step="1" min="0" max="100"')).join('')}</div>
      <div class="hang">${o('rutTuan', D.dk.rutTuan, 'Rút nhiều nhất mỗi tuần (chip, 0 là không giới hạn)', 'type="number" step="1" min="0"')}${o('rutThang', D.dk.rutThang, 'Rút nhiều nhất mỗi tháng (chip, 0 là không giới hạn)', 'type="number" step="1" min="0"')}</div>
      <p class="mo">Mỗi ván tính phần chip thắng hoặc thua thật, tối đa bằng tiền cược (bắn cá tính tiền đạn). Ván hoàn, ván bị ép kết quả, ván đang dở không tính.</p><div class="hang"><button class="main">Lưu điều kiện</button></div></fieldset></form>
    ${D.the ? `<h2>Thẻ cào giả lập</h2><form id="the" class="card hang"><label>Mệnh giá (USD)<input name="tien" type="number" step="0.01" min="0.01" value="5" required></label><label>Số thẻ<input name="n" type="number" min="1" max="50" value="5" required></label><button class="main">Tạo thẻ</button></form>${bang(['Seri', 'Mã', 'USD giả lập', 'Chip', 'Tạo lúc', 'Trạng thái'], D.the.map(t => [t.seri, esc(t.ma), usd(t.tien), fmt(t.chip), gio(t.at), t.nguoi ? `Đã dùng: ${esc(t.nguoi)}` : 'Chưa dùng']), 'Chưa có thẻ nào.')}` : ''}`;
}
const vipHtml = () => `<p class="mo">Hạng theo tổng nạp giả lập đã cộng. Hạng không đổi tỉ lệ trả, không tặng chip, không nới hạn mức.</p>${bang(['Người chơi', 'Hạng', 'Tổng nạp (USD giả lập)', 'Nhân viên phụ trách'], D.vip.map(v => [esc(v.ten), esc(v.hang), usd(v.tong), D.quyen.ql && v.hang === D.hang.at(-1).ten ? `<select data-nv="${v.id}"><option value="">(chưa có)</option>${D.nv.map(n => `<option ${n === v.nv ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : esc(v.nv ?? '-')]), 'Chưa có ai đạt hạng.')}`;
// ===== Khuyen mai nap va nghi bao khuyen mai (khuyennap.js) =====
let K = null; const canK = () => D.thayKm && tab === 'km', phan = v => Math.round(v * 100) + '%';
const soO = (ten, v, nhan, min, max, step = 1) => o(ten, v, nhan, `type="number" step="${step}" min="${min}" max="${max}"`);
const formKm = x => `<form class="card" data-km="${x.id ?? ''}" data-cu="${x.cu ?? ''}"><fieldset ${K.sua ? '' : 'disabled'} style="border:0">${x.id ? `<p class="mo">#${x.id} · đã nhận ${fmt(x.nhan)} / ${fmt(x.suat)} suất · đang cược ${fmt(x.dang)} · đã trả ${fmt(x.tra)} chip</p>` : ''}
  <div class="kmO">${o('ten', x.ten ?? '', 'Tên', 'maxlength="60"')}${soO('pt', x.pt ?? 100, 'Thưởng (% tiền nạp)', 1, 500)}${soO('tran', x.tran ?? 100000, 'Trần thưởng (chip)', 1, 1e10)}${soO('min', x.min ?? 10000, 'Nạp tối thiểu (chip)', 1, 1e10)}
    <label>Từ ngày<input type="date" name="tu" value="${esc(x.tu ?? '')}"></label><label>Đến hết ngày<input type="date" name="den" value="${esc(x.den ?? '')}"></label>${soO('tile', x.tile ?? 1, 'Tỉ lệ cược (số lần)', .1, 100, .1)}
    <label>Cách tính mức cược<select name="tinh"><option value="ca" ${x.tinh !== 'thuong' ? 'selected' : ''}>(Tiền nạp + thưởng) × tỉ lệ</option><option value="thuong" ${x.tinh === 'thuong' ? 'selected' : ''}>Chỉ thưởng × tỉ lệ</option></select></label>${soO('lan', x.lan ?? 1, 'Mỗi người nhận mấy lần', 1, 1000)}${soO('suat', x.suat ?? 100, 'Tổng số suất', 1, 1e6)}</div>
  <label class="hang"><input type="checkbox" name="don" ${x.don ? 'checked' : ''}>Được cộng dồn (có tác dụng khi bật cộng dồn ở dưới)</label><label class="hang"><input type="checkbox" name="bat" ${x.bat ?? 1 ? 'checked' : ''}>Đang chạy</label><div class="hang"><button class="main">${x.id ? 'Lưu' : 'Tạo khuyến mãi'}</button></div></fieldset></form>`;
const CUA = { d: 'Rồng', t: 'Hổ', h: 'Hòa', p: 'Con', b: 'Cái', tai: 'Tài', xiu: 'Xỉu', chan: 'Chẵn', le: 'Lẻ', red: 'Đỏ', black: 'Đen', even: 'Chẵn', odd: 'Lẻ', low: '1 đến 18', high: '19 đến 36' };
function chungCu(n) {
  const x = n.nd, t = p => n.tv.find(v => v.pid === p)?.ten ?? '#' + p, dong = [];
  if (x.doi !== undefined && x.phan !== undefined) dong.push(`Ngồi chung ${fmt(x.n)} ván, ${fmt(x.doi)} ván đặt đối nhau; ${phan(x.phan)} chip ở các ván chung nằm đối nhau`);
  if (x.che !== undefined) dong.push(`Bên kia bù được ${phan(x.che)} tiền cược của ${esc(t(x.goc))}; tổng cược hai bên cân nhau ${phan(x.can)}`);
  if (x.sot !== undefined) dong.push(`Cộng cả nhóm lại chỉ còn ${phan(x.sot)} rủi ro trong ${fmt(x.n)} ván`);
  if (x.chung !== undefined) dong.push(`Cùng vào cùng ra: ${phan(x.chung)} số ván trong lúc chơi là ván chung`);
  if (x.bang !== undefined) dong.push(`${phan(x.bang)} ván đối nhau có mức cược gần bằng nhau`);
  if (x.ln !== undefined) dong.push(`Nếu hai bên chọn cửa độc lập, khả năng trùng hợp như vậy dưới ${(100 * Math.exp(Math.min(0, x.ln))).toPrecision(2)}%`);
  for (const d of x.dau ?? []) { const l = [d.may && 'cùng thiết bị', d.mang && 'cùng mạng', d.gioiThieu && 'có quan hệ giới thiệu', d.chungKm && `cùng nhận ${d.chungKm} khuyến mãi`].filter(Boolean); if (l.length) dong.push(`${esc(t(d.pid))} với ${esc(t(x.goc))}: ${l.join(', ')}`); }
  return `<ul>${dong.map(d => `<li>${d}</li>`).join('')}</ul>${x.mau?.length ? `<details><summary>${x.mau.length} ván gần nhất làm bằng chứng</summary>${bang(['Ván lúc', 'Bàn', 'Ai đặt gì'], x.mau.map(v => [gio(v.van), esc(K.tro.find(t => t.id === v.ban)?.ten ?? v.ban), v.ai.map(a => `${esc(t(a.pid))}: ${Object.entries(a.cua).map(([c, s]) => `${esc(CUA[c] ?? c)} ${fmt(s)}`).join(', ')}`).join('<br>')]), '')}</details>` : ''}`;
}
const veNghi = n => `<div class="card" data-vu="${n.id}"><div class="dong"><b>Vụ #${n.id}: ${esc(n.ten)}</b><span class="tt ${n.tt === 'cho' ? 'xem' : n.tt === 'dung' ? 'tuchoi' : 'cong'}">${esc(n.ttTen)}</span></div><p class="mo">${gio(n.luc)}</p>${chungCu(n)}
  ${n.tv.map(v => `<div class="dong"><label class="hang">${n.tt === 'cho' && v.dang.length ? `<input type="checkbox" value="${v.pid}" checked>` : ''}<span><b>${esc(v.ten)}</b> #${v.pid}</span></label><span class="mo">${v.dang.map(d => `${esc(d.ten)}: ${fmt(d.da)} / ${fmt(d.can)}, thưởng ${fmt(d.thuong)}`).join('; ') || 'Không có khuyến mãi đang dở'}${v.giu ? ` · giữ ${fmt(v.giu)} ván chưa tính` : ''}${v.rut ? ` · chờ rút ${fmt(v.rut)} chip` : ''}</span></div>`).join('')}
  ${n.tt !== 'cho' ? `<p class="mo">${esc(n.ai)} · ${gio(n.xong)} · ${esc(n.lydo)}</p>` : K.duyet ? `<p class="mo">Bỏ nghi: tính lại đủ các ván đã giữ. Xác nhận: bỏ thưởng chưa trả của người được tích; tiền nạp và chip trong ví giữ nguyên. Cố tình: như trên và đếm một lần, đủ ${K.khoaLan} lần thì máy khóa tài khoản.</p><div class="hang"><button class="main" data-bonghi="${n.id}">Bỏ nghi</button><button data-xacnhan="${n.id}">Xác nhận bào, bỏ thưởng</button><button data-cotinh="${n.id}">Xác nhận bào CỐ TÌNH</button></div>` : ''}</div>`;
// ===== Nhac, canh cao, khoa vi lam dung khuyen mai (xacminhkm.js) =====
const VP_LOAI = { nghi: 'Đã nhắc, nghi vấn', canh: 'Cảnh cáo', bao: 'Bào cố tình' };
const vpHtml = () => `<h2>Cảnh cáo lạm dụng khuyến mãi (${K.vp.filter(v => !v.go).length})</h2><p class="mo">Mỗi máy nhiều nhất hai người nhận. Cố nhận quá hạn mức, đổi số hay xin mã liên tục: nhắc, cảnh cáo hai lần, lần ba khóa. Xác minh số điện thoại: ${K.sms.bat ? 'đang bật' : 'đang tắt để thử'}. Nhà gửi tin nhắn: ${esc(K.sms.nha)}.</p>
  ${K.khoa.map(x => `<div class="dong"><span><b>${esc(x.ten)}</b> #${x.pid}: máy khóa lúc ${gio(x.luc)} vì ${x.vi === 'bao' ? 'bào cố tình' : 'lạm dụng khuyến mãi'}</span>${K.duyet ? `<button data-gopid="${x.pid}">Gỡ hết và mở khóa</button>` : ''}</div>`).join('')}
  ${K.vp.length ? `<details><summary>${fmt(K.vp.length)} dòng gần nhất</summary>${bang(['Lúc', 'Người chơi', 'Máy', 'Loại', 'Việc', ''], K.vp.map(v => [gio(v.luc), v.pid === null ? 'Tài khoản đã xóa' : `${esc(v.ten)} #${v.pid}`, esc(v.may ?? '-'), VP_LOAI[v.loai], esc(v.viecTen), v.go ? `Đã gỡ: ${esc(v.goAi)}, ${gio(v.go)}. ${esc(v.goLy)}` : K.duyet ? `<button data-govp="${v.id}">Gỡ</button>` : '']), '')}</details>` : '<p class="mo">Chưa có ai.</p>'}`;
const NGHI_TEN = { van: 'Số ván đối nhau ít nhất', doi: 'Phần chip đối nhau ở ván chung (%)', che: 'Phần cược được bên kia bù (%)', chung: 'Cùng vào cùng ra (%)', saiSo: 'Mức trùng hợp cho phép (phần nghìn)' };
function kmHtml() {
  if (!K) return '<p class="mo">Đang tải…</p>'; const k = K.cau, cho = K.nghi.filter(n => n.tt === 'cho'), cu = K.nghi.filter(n => n.tt !== 'cho');
  return `<h2>Nghi bào khuyến mãi (${cho.length})</h2><p class="mo">Vụ nghi chỉ ngừng tính cược và giữ lệnh rút. Người chơi thường cũng có lúc bị nghi, hãy xem bằng chứng rồi quyết định.</p>${cho.map(veNghi).join('') || '<p class="mo">Không có vụ nào chờ xem.</p>'}${cu.length ? `<details><summary>${cu.length} vụ đã xử lý</summary>${cu.map(veNghi).join('')}</details>` : ''}${vpHtml()}
    <h2>Khuyến mãi nạp</h2>${K.ds.map(x => `<details><summary>${x.bat ? '' : '[tắt] '}${esc(x.ten)}: ${x.pt}%, tối đa ${fmt(x.tran)} chip${x.don ? ', được cộng dồn' : ''}</summary>${formKm(x)}</details>`).join('') || '<p class="mo">Chưa có khuyến mãi nào.</p>'}${K.sua ? `<details><summary>Tạo khuyến mãi mới</summary>${formKm({})}</details>` : ''}
    <h2>Luật tính cược và ngưỡng nghi vấn</h2><form id="kmcau" class="card"><fieldset ${K.sua ? '' : 'disabled'} style="border:0"><label class="hang"><input type="checkbox" name="congDon" ${k.congDon ? 'checked' : ''}>Bật cộng dồn: các khuyến mãi được phép dùng chung một lần tiền nạp</label><p class="mo">Tắt: nạp 10 triệu nhận thưởng 5, 3, 1 triệu phải cược 15 + 13 + 11 = 39 triệu. Bật: 10 + 9 = 19 triệu. Chỉ áp cho lần nhận từ nay.</p>
      <div class="kmO">${soO('tranPt', k.tranPt, 'Trần cược mỗi ván (% mức phải cược)', 1, 100)}${soO('tranChip', k.tranChip, 'Trần cược mỗi ván (chip, 0 là không đặt)', 0, 1e10)}</div><details><summary>Tỉ lệ tính cược từng trò (%)</summary><div class="kmO">${K.tro.map(t => soO('tl_' + t.id, k.tyLe[t.id], esc(t.ten), 0, 100)).join('')}</div></details>
      <details><summary>Ngưỡng nghi vấn</summary><p class="mo">Hạ ngưỡng thì bắt được nhiều hơn nhưng giữ nhầm người chơi thường nhiều hơn.</p><div class="kmO">${Object.entries(NGHI_TEN).map(([i, t]) => soO('ng_' + i, k.nghi[i], t, ...K.han[i])).join('')}</div></details><div class="hang"><button class="main">Lưu luật</button></div></fieldset></form>`;
}
function noiKm() {
  const go = (b, viec) => { const reason = lyDo(viec); if (reason !== null) lam(() => api2('/kmgo', { ...b, reason }), r => r.mo ? 'Đã gỡ và mở khóa.' : 'Đã gỡ.'); };
  document.querySelectorAll('[data-govp]').forEach(b => { b.onclick = () => go({ id: +b.dataset.govp }, 'Gỡ một cảnh cáo.'); }); document.querySelectorAll('[data-gopid]').forEach(b => { b.onclick = () => go({ pid: +b.dataset.gopid }, 'Gỡ mọi cảnh cáo và mở khóa tài khoản.'); });
  const xuLy = (id, dung, coTinh = false) => { const huy = dung ? [...document.querySelectorAll(`[data-vu="${id}"] input:checked`)].map(x => +x.value) : [], reason = lyDo(coTinh ? 'Xác nhận bào khuyến mãi CỐ TÌNH, bỏ thưởng chưa trả và đếm một lần.' : dung ? 'Xác nhận bào khuyến mãi, bỏ thưởng chưa trả.' : 'Bỏ nghi, tính lại các ván đã giữ.'); if (reason !== null) lam(() => api2('/kmnghi', { id, dung, huy, coTinh, reason }), dung ? 'Đã xác nhận.' : 'Đã bỏ nghi.'); };
  document.querySelectorAll('[data-bonghi]').forEach(b => { b.onclick = () => xuLy(+b.dataset.bonghi, false); }); document.querySelectorAll('[data-xacnhan]').forEach(b => { b.onclick = () => xuLy(+b.dataset.xacnhan, true); }); document.querySelectorAll('[data-cotinh]').forEach(b => { b.onclick = () => xuLy(+b.dataset.cotinh, true, true); });
  document.querySelectorAll('[data-km]').forEach(x => { x.onsubmit = e => { e.preventDefault(); const f = x.elements, n = i => Number(f[i].value); lam(() => api2('/km', { ...(x.dataset.km ? { id: +x.dataset.km, cu: x.dataset.cu } : {}), ten: f.ten.value, pt: n('pt'), tran: n('tran'), min: n('min'), tu: f.tu.value, den: f.den.value, tile: n('tile'), tinh: f.tinh.value, don: f.don.checked, lan: n('lan'), suat: n('suat'), bat: f.bat.checked }), 'Đã lưu khuyến mãi.'); }; });
  if ($('kmcau')) $('kmcau').onsubmit = e => { e.preventDefault(); const f = e.target.elements, reason = lyDo('Đổi luật khuyến mãi nạp.'); if (reason !== null) lam(() => api2('/kmcau', { reason, congDon: f.congDon.checked, tranPt: +f.tranPt.value, tranChip: +f.tranChip.value, tyLe: Object.fromEntries(K.tro.map(t => [t.id, +f['tl_' + t.id].value])), nghi: Object.fromEntries(Object.keys(NGHI_TEN).map(i => [i, +f['ng_' + i].value])) }), 'Đã lưu luật.'); };
}
const ds = () => tab === 'nap' ? bangNap() : bangRut();
function noi() {
  const nut = (ten, fn) => document.querySelectorAll(`[data-${ten}]`).forEach(b => { b.onclick = () => fn(+b.dataset[ten], b); }), hoi = (viec, fn) => { const reason = lyDo(viec); if (reason !== null) fn(reason); };
  nut('gan', gd => { const ten = prompt('Tên tài khoản người chơi:'); if (ten) hoi(`Gán giao dịch cho ${ten}.`, reason => lam(() => api2('/gan', { gd, ten, reason }), 'Đã gán. Kiểm lại rồi bấm Cộng tay.')); });
  nut('cong', (gd, b) => hoi('Cộng chip cho giao dịch này.', reason => lam(() => api2('/cong', { gd, pid: +b.dataset.pid, reason }), r => `Đã cộng ${fmt(r.chip)} chip.`)));
  nut('tuchoi', gd => hoi('Từ chối giao dịch này.', reason => lam(() => api2('/tuchoi', { gd, reason }), 'Đã từ chối.')));
  nut('duyet', id => hoi('Duyệt lệnh rút giả lập này.', reason => lam(() => api2('/rut', { id, duyet: true, reason }), 'Đã duyệt (giả lập).')));
  nut('tra', id => hoi('Từ chối lệnh rút và trả chip.', reason => lam(() => api2('/rut', { id, duyet: false, reason }), 'Đã từ chối, chip đã trả về ví.')));
}
function ve() {
  $('trang').innerHTML = `<div id="tren">${tren()}</div><div class="tab">${[['nap', 'Giao dịch nạp'], ['rut', 'Lệnh rút'], ['vip', 'VIP'], ...(D.thayKm ? [['km', 'Khuyến mãi']] : []), ['cai', 'Tài khoản và mức']].map(([k, t]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
    ${tab === 'nap' ? locHtml('tt', D.ttTen, true) : tab === 'rut' ? locHtml('ttRut', D.ttRut) : ''}${tab === 'vip' ? vipHtml() : tab === 'cai' ? cai() : tab === 'km' ? kmHtml() : `<div id="ds">${ds()}</div>`}`;
  document.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { tab = b.dataset.tab; loc = {}; bao(''); tai(true); }; });
  noi(); noiKm();
  if ($('loc')) $('loc').onsubmit = e => { e.preventDefault(); loc = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v)); tai(true); };
  document.querySelectorAll('[data-tk]').forEach(x => { x.onsubmit = e => { e.preventDefault(); const f = x.elements; lam(() => api2('/tk', { ...(x.dataset.tk ? { id: +x.dataset.tk } : {}), ten: f.ten.value, so: f.so.value, bat: f.bat.checked }), 'Đã lưu tài khoản nhận giả.'); }; });
  document.querySelectorAll('[data-xoatk]').forEach(b => { b.onclick = () => { if (confirm('Xóa tài khoản nhận giả này?')) lam(() => api2('/tk', { id: +b.dataset.xoatk, xoa: true }), 'Đã xóa.'); }; });
  document.querySelectorAll('[data-nv]').forEach(x => { x.onchange = () => lam(() => api2('/vip', { id: +x.dataset.nv, nv: x.value }), 'Đã đổi nhân viên phụ trách.'); });
  const xu = v => Math.round(Number(v) * 100);
  if ($('cau')) $('cau').onsubmit = e => { e.preventDefault(); const f = e.target.elements; lam(() => api2('/cau', { tuDong: f.tuDong.checked, tiGia: +f.tiGia.value, tiGiaRut: +f.tiGiaRut.value, toiThieu: xu(f.toiThieu.value), toiDa: xu(f.toiDa.value), muc: f.muc.value.trim().split(/\s+/).map(v => xu(v.replace(',', '.'))), rutMin: +f.rutMin.value, rutNgay: +f.rutNgay.value, vip: Object.fromEntries(D.hang.map(h => [h.ma, xu(f['vip_' + h.ma].value)])) }), 'Đã lưu mức.'); };
  if ($('dkc')) $('dkc').onsubmit = e => { e.preventDefault(); const f = e.target.elements, reason = lyDo('Đổi điều kiện cược và trần rút.'); if (reason !== null) lam(() => api2('/dkc', { reason, bat: f.bat.checked, he: Object.fromEntries(Object.keys(D.dkLoai).map(i => [i, +f['he_' + i].value])), rutTuan: +f.rutTuan.value, rutThang: +f.rutThang.value }), 'Đã lưu điều kiện.'); };
  const { tiGia } = D.cau; // ti gia dang hien tren man hinh. Tu cap nhat thay D ma khong ve lai o nay, nen gui D luc bam thi may chu khong biet nguoi tao dang thay so cu
  if ($('the')) $('the').onsubmit = e => { e.preventDefault(); const f = e.target.elements; lam(() => api2('/the', { tiGia, tien: xu(f.tien.value), n: +f.n.value }), r => `Đã tạo ${r.ds.length} thẻ.`); };
}
async function tai(het) {
  try {
    const d = await api2('?' + new URLSearchParams(loc)), chu = JSON.stringify(d); if (chu === cuoi && !het) return; D = d; cuoi = chu;
    if (het) { if (canK()) K = await api2('/km'); return ve(); }
    $('tren').innerHTML = tren(); if ($('ds')) { $('ds').innerHTML = ds(); noi(); } // tu cap nhat: khong dung toi o loc va bieu mau
  } catch (e) { if (het || e.status === 401) loiTrang(e, true); }
}
// Moi 2 giay hoi mot lan. Khong ai dong vao trang 10 phut thi thoi hoi, de phien quan tri bo quen van tu het han
for (const k of ['pointerdown', 'keydown', 'pointermove']) addEventListener(k, () => { dong = Date.now(); }, { passive: true });
tai(true); setInterval(() => {
  const nghi = Date.now() - dong > NGHI; if ($('tuDong')) $('tuDong').textContent = nghi ? 'Đã tạm dừng tự cập nhật.' : 'Tự cập nhật mỗi 2 giây.';
  if (!nghi && !document.hidden && D && $('tren')) tai();
}, 2000);
