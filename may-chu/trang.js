// Trang dieu khien. Ma truy cap nam sau dau # cua dia chi (khong gui len mang), giu trong the nay roi xoa khoi thanh dia chi. Moi chu dua len trang bang textContent.
const $ = id => document.getElementById(id), MA = new URLSearchParams(location.hash.slice(1)).get('ma') || sessionStorage.getItem('ma') || '';
if (MA) sessionStorage.setItem('ma', MA); history.replaceState(null, '', '/');
let S = null, dangGui = false, chCu = '', slCu = '', henTin = 0;
const so = n => Number(n).toLocaleString('vi-VN'), gio = t => new Date(t).toLocaleString('vi-VN');
const lau = ms => { const p = Math.floor(ms / 60000), g = Math.floor(p / 60); return g >= 24 ? `${Math.floor(g / 24)} ngày ${g % 24} giờ` : g ? `${g} giờ ${p % 60} phút` : `${p} phút`; };
const tao = (the, chu, lop) => { const e = document.createElement(the); if (chu !== undefined) e.textContent = chu; if (lop) e.className = lop; return e; };
const tin = s => { $('tin').textContent = s; $('tin').hidden = false; clearTimeout(henTin); henTin = setTimeout(() => $('tin').hidden = true, 9000); };
async function goi(duong, than) {
  const r = await fetch(duong, { method: than ? 'POST' : 'GET', headers: { 'x-ma-truy-cap': MA, ...(than && { 'content-type': 'application/json' }) }, body: than && JSON.stringify(than) });
  const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.loi || 'Có lỗi.'), { ma: r.status }); return j;
}
function hoi(chu, { co = 'Đồng ý', nhap } = {}) { // nhap: hoi them mot o chu
  const d = $('hoi'); $('hoiChu').textContent = chu; $('hoiCo').textContent = co; $('hoiO').hidden = !nhap; if (nhap) { $('hoiO').firstElementChild.textContent = nhap[0]; $('hoiNhap').value = nhap[1]; }
  d.returnValue = ''; d.showModal(); return new Promise(ok => d.addEventListener('close', () => ok(d.returnValue === 'co' ? (nhap ? $('hoiNhap').value : true) : false), { once: true }));
}
async function lam(lenh, than = {}, xong) {
  if (dangGui) return; dangGui = true; khoaNut(); const hen = setInterval(tai, 1000);
  try { const { ket } = await goi('/api/lam', { lenh, ...than }); tin((typeof xong === 'function' ? xong(ket) : xong || 'Xong.') + (ket?.thieuLe ? ` Cảnh báo: thiếu ${ket.thieuLe} tệp quảng cáo.` : '')); return ket ?? true; }
  catch (e) {
    if (e.ma === 409 && /mở bằng tay/.test(e.message)) { dangGui = false; if (await hoi(`${e.message}\nTắt máy chủ mở tay ở cổng này?`, { co: 'Tắt máy đó' })) return await lam(lenh, { ...than, ngoai: true }, xong); }
    else tin(e.message);
  } finally { clearInterval(hen); dangGui = false; await tai(); }
}
const may = () => S.may.find(m => m.dangDung);
const TEN = { chay: ['Đang chạy', 'xanh'], tat: ['Đã tắt', ''], 'tu-dung': ['Tự dừng bất ngờ', 'chudo'], ngoai: ['Đang chạy, mở bằng tay', 'vang'], 'cong-ban': ['Tắt, cổng bị chương trình khác dùng', 'chudo'] };
function khoaNut() {
  const ban = dangGui || (S?.viec && !S.viec.xong); for (const b of document.querySelectorAll('main button')) b.disabled = !!ban;
  if (ban || !S) return; const t = may().trangThai, song = t === 'chay' || t === 'ngoai';
  $('bat').disabled = song || !!S.chuyenDo; $('tat').disabled = !song; $('lai').disabled = !song || !!S.chuyenDo;
}
function veCauHinh() {
  const { muc, hong } = S.cauHinh; $('chHong').hidden = !hong; $('chHong').textContent = hong || '';
  const dau = JSON.stringify([S.dangDung, muc]); if (dau === chCu || $('ch').contains(document.activeElement)) return; chCu = dau;
  $('chMuc').replaceChildren(...muc.filter(x => x.k !== 'baoTri' && x.k !== 'thongBaoBaoTri').map(x => {
    const l = tao('label', x.ten), i = document.createElement(x.kieu === 'co' ? 'select' : 'input'), md = x.kieu === 'co' ? (x.macDinh ? 'bật' : 'tắt') : x.macDinh === '' ? 'trống' : x.kieu === 'so' ? String(x.macDinh) : x.macDinh;
    if (x.kieu === 'co') for (const [v, c] of [['', `Mặc định (${md})`], ['1', 'Bật'], ['0', 'Tắt']]) { const o = tao('option', c); o.value = v; i.append(o); }
    else { i.placeholder = `Mặc định: ${md}`; if (x.kieu === 'so') { i.type = 'number'; i.min = x.min; i.max = x.max; } }
    i.name = x.k; i.value = x.giaTri === null ? '' : x.kieu === 'co' ? (x.giaTri ? '1' : '0') : x.giaTri; i.dataset.cu = i.value;
    l.append(i, tao('small', x.k === 'cdn' ? 'Máy chủ mới giữ giá trị, chưa dùng tới.' : (x.nong ? 'Áp dụng ngay' : 'Cần khởi động lại') + (may().cheDo === 'dev' && ['tenMien', 'https', 'proxy'].includes(x.k) ? '; bản DEV chưa dùng' : ''))); return l;
  }));
}
function ve() {
  const m = may(), [ten, lop] = TEN[m.trangThai], muc = Object.fromEntries(S.cauHinh.muc.map(x => [x.k, x.giaTri]));
  $('noi').textContent = `Đã nối. ${m.cheDo === 'dev' ? 'Bản DEV, dữ liệu thử.' : 'Bản máy chủ thường, dữ liệu thật.'}`;
  $('canhbao').hidden = !S.chuyenDo; if (S.chuyenDo) $('cbChu').textContent = `Bắt đầu lúc ${gio(S.chuyenDo.luc)}. Công cụ không cho bật máy nào cho tới khi quay về máy cũ. Dữ liệu máy cũ còn nguyên.`;
  $('bienBo').hidden = !S.bienBo.length; $('bienBo').textContent = S.bienBo.length ? `Biến môi trường ${S.bienBo.join(', ')} đang được đặt ở cửa sổ mở công cụ nhưng không áp dụng cho máy chủ bật từ đây. Cần dùng thì đặt ở mục Cấu hình.` : '';
  const v = S.viec; $('viec').hidden = !v; if (v) {
    $('viecTen').textContent = `${v.ten}: ${!v.xong ? 'đang làm…' : v.loi ? 'có lỗi' : 'xong'}`; $('viecChu').textContent = v.loi || ''; $('viecChu').className = 'chudo';
    $('viecBuoc').replaceChildren(...v.buoc.map(b => tao('li', `${b.ten}${b.chu ? ` (${b.chu})` : ''}${b.xong ? ' ✓' : b.hong ? ' ✗' : ' …'}`, b.xong ? 'xong' : b.hong ? 'hong' : '')));
  }
  $('tenMay').textContent = m.ten; $('tt').textContent = ten; $('tt').className = `nhan ${lop}`; $('canLai').hidden = !m.canKhoiDongLai;
  const dl = [['Tiến trình (PID)', m.pid ?? 'không có'], ['Cổng', m.cong ?? 'không rõ'], ['Đã chạy', m.batDau ? lau(Date.now() - m.batDau) : m.chiTiet?.chayGiay ? lau(m.chiTiet.chayGiay * 1000) : 'không'], ['HTTP', m.traLoi ? `Có trả lời (${m.maHttp})` : 'Không trả lời'], ['Bản mã', m.chiTiet?.ban ?? 'không rõ'], ['Dữ liệu', m.duLieu], ['Lỗi gần nhất', m.loiCauHinh || m.loiGanNhat || 'không có']];
  $('so').replaceChildren(...dl.map(([a, b]) => { const d = tao('div'); d.append(tao('dt', a), tao('dd', String(b))); return d; }));
  $('moGame').hidden = !m.traLoi || m.trangThai === 'cong-ban'; $('moGame').href = `http://localhost:${Number(m.cong)}/`;
  $('btTT').textContent = muc.baoTri ? 'Đang bảo trì' : 'Đang mở'; $('btTT').className = `nhan ${muc.baoTri ? 'vang' : 'xanh'}`; $('btNut').textContent = muc.baoTri ? 'Tắt bảo trì' : 'Bật bảo trì'; if (document.activeElement !== $('btChu') && $('btChu').dataset.cu !== String(muc.thongBaoBaoTri ?? '')) $('btChu').value = $('btChu').dataset.cu = muc.thongBaoBaoTri ?? '';
  const s = S.saoLuu, dau = JSON.stringify([s.thuMuc, s.bat, s.gio, s.giu]), f = $('slForm').elements;
  if (dau !== slCu && !$('slForm').contains(document.activeElement)) { slCu = dau; f.thuMuc.value = s.thuMuc; f.bat.checked = s.bat; f.gio.value = s.gio; f.giu.value = s.giu; }
  $('slTT').textContent = `${s.ban.length ? `Bản mới nhất: ${gio(s.ban[0].luc)}.` : 'Chưa có bản nào.'} Tự động đang ${s.bat ? `bật, mỗi ${s.gio} giờ` : 'tắt'}.${s.loi ? ` Lần tự động gần nhất lỗi: ${s.loi}` : ''}`;
  $('ban').replaceChildren(...s.ban.slice(0, 50).map(b => {
    const r = tao('tr'), n = tao('button', 'Khôi phục'), o = tao('td'); n.type = 'button'; o.append(n);
    n.onclick = async () => { if (await hoi(`Khôi phục bản lúc ${gio(b.luc)} (${so(b.nguoi)} người, ${so(b.chip)} chip) vào "${m.ten}"?\nMáy chủ sẽ tắt rồi bật lại. Mọi thay đổi sau lúc đó không còn trong game, nhưng tệp dữ liệu hiện tại vẫn được giữ lại.`, { co: 'Khôi phục' })) lam('khoiPhuc', { may: m.ma, ban: b.ten }, k => `Đã khôi phục.${k.giuLai ? ` Dữ liệu cũ ở ${k.giuLai}` : ''}`); };
    r.append(tao('td', gio(b.luc)), tao('td', { tay: 'Bấm tay', 'tu-dong': 'Tự động', chuyen: 'Chuyển máy' }[b.loai]), tao('td', b.tenMay), tao('td', so(b.nguoi)), tao('td', so(b.chip)), tao('td', `${so(Math.ceil(b.co / 1024))} KB`), o); return r;
  }));
  $('may').replaceChildren(...S.may.map(x => {
    const r = tao('tr'), o = tao('td'), n = (c, fn) => { const b = tao('button', c); b.type = 'button'; b.onclick = fn; o.append(b); };
    n('Đổi tên', async () => { const t = await hoi(`Đổi tên "${x.ten}"`, { nhap: ['Tên mới', x.ten], co: 'Lưu' }); if (t) lam('doiTen', { may: x.ma, ten: t }); });
    if (!x.dangDung) {
      n('Dùng máy này', async () => { if (await hoi(`Đổi sang "${x.ten}" mà KHÔNG chép dữ liệu?\nMáy này giữ dữ liệu cũ của nó: mọi thứ người chơi làm sau lần chuyển máy sẽ không có ở đây. Muốn mang dữ liệu theo thì dùng Chuyển máy. Phải tắt máy đang chạy trước.`, { co: 'Dùng dữ liệu cũ' })) lam('dungMay', { may: x.ma }, k => k.baoTri ? 'Đã đổi. Máy này đang để bảo trì, tắt bảo trì khi muốn mở cho người chơi.' : 'Đã đổi. Bấm Bật để chạy.'); });
      n('Bỏ khỏi danh sách', async () => { if (await hoi(`Bỏ "${x.ten}" khỏi danh sách? Tệp trên đĩa còn nguyên.`)) lam('boMay', { may: x.ma }); });
      if (['chay', 'ngoai'].includes(x.trangThai)) n('Tắt', () => lam('tat', { may: x.ma }));
    }
    r.append(tao('td', x.ten + (x.dangDung ? ' (đang dùng)' : '')), tao('td', TEN[x.trangThai][0], TEN[x.trangThai][1]), tao('td', x.cong ?? ''), tao('td', x.goc, 'tm'), o); return r;
  }));
  const c = $('nkMay').value; if ($('nkMay').options.length !== S.may.length || [...$('nkMay').options].some((o, i) => o.value !== S.may[i].ma || o.text !== S.may[i].ten)) { $('nkMay').replaceChildren(...S.may.map(x => { const o = tao('option', x.ten); o.value = x.ma; return o; })); $('nkMay').value = S.may.some(x => x.ma === c) ? c : S.dangDung; }
  veCauHinh(); khoaNut();
}
async function tai() {
  try { S = await goi('/api/trang-thai'); ve(); const { chu } = await goi(`/api/nhat-ky?may=${encodeURIComponent($('nkMay').value)}&loai=${$('nkLoai').value}`), p = $('nk'), cuoi = p.scrollTop + p.clientHeight >= p.scrollHeight - 20; if (p.textContent !== (chu || 'Chưa có gì.')) { p.textContent = chu || 'Chưa có gì.'; if (cuoi) p.scrollTop = p.scrollHeight; } }
  catch (e) { $('noi').textContent = e.ma ? e.message : 'Mất nối tới công cụ. Cửa sổ công cụ còn mở không? Mở lại bằng dieu-khien.bat.'; }
}
$('bat').onclick = () => lam('bat', { may: S.dangDung }, 'Máy chủ đã chạy.');
$('tat').onclick = async () => { if (await hoi('Tắt máy chủ? Người đang chơi sẽ bị ngắt.', { co: 'Tắt' })) lam('tat', { may: S.dangDung }, 'Đã tắt.'); };
$('lai').onclick = async () => { if (await hoi('Khởi động lại máy chủ? Người đang chơi bị ngắt vài giây.', { co: 'Khởi động lại' })) lam('khoiDongLai', { may: S.dangDung }, 'Đã khởi động lại.'); };
$('quayVe').onclick = () => lam('quayVe', {}, 'Đã quay về máy cũ.');
$('btNut').onclick = () => { const b = !S.cauHinh.muc.find(x => x.k === 'baoTri').giaTri; lam('cauHinh', { may: S.dangDung, sua: { baoTri: b, thongBaoBaoTri: $('btChu').value.trim() || null } }, b ? 'Đã bật bảo trì.' : 'Đã tắt bảo trì.'); };
$('slNgay').onclick = () => lam('saoLuu', { may: S.dangDung }, k => `Đã sao lưu ${so(k.nguoi)} người, ${so(k.chip)} chip.`);
$('slForm').onsubmit = e => { e.preventDefault(); const f = e.target.elements; document.activeElement?.blur(); lam('datSaoLuu', { thuMuc: f.thuMuc.value, bat: f.bat.checked, gio: Number(f.gio.value), giu: Number(f.giu.value) }, 'Đã lưu lịch sao lưu.'); };
$('ch').onsubmit = async e => {
  e.preventDefault(); const sua = {};
  for (const x of S.cauHinh.muc) { const i = e.target.elements[x.k]; if (i && i.value !== i.dataset.cu) sua[x.k] = i.value.trim() === '' ? null : x.kieu === 'co' ? i.value === '1' : x.kieu === 'so' ? Number(i.value) : i.value; }
  if (!Object.keys(sua).length) return tin('Chưa đổi mục nào.'); document.activeElement?.blur();
  const k = await lam('cauHinh', { may: S.dangDung, sua }, 'Đã lưu cấu hình.');
  if (k?.canKhoiDongLai && await hoi('Cấu hình vừa lưu cần khởi động lại máy chủ mới áp dụng. Khởi động lại ngay?', { co: 'Khởi động lại' })) lam('khoiDongLai', { may: S.dangDung }, 'Đã khởi động lại.');
};
$('cm').onsubmit = async e => {
  e.preventDefault(); const f = e.target.elements, than = { ten: f.ten.value, diaChi: f.diaChi.value.trim(), thuMuc: f.thuMuc.value, cong: Number(f.cong.value), chapNhanLech: f.chapNhanLech.checked };
  if (await hoi(`Chuyển từ "${may().ten}" sang "${than.ten}"?\n${than.thuMuc}, cổng ${than.cong}.\nNgười chơi bị ngắt trong lúc chuyển. Sau đó máy cũ tắt và bị khóa, dữ liệu của nó còn nguyên.`, { co: 'Chuyển máy' })) lam('chuyen', than, k => `Đã chuyển: ${so(k.nguoi)} người, ${so(k.chip)} chip, cổng ${k.cong}. ${k.dns}`);
};
$('tm').onsubmit = async e => { e.preventDefault(); const f = e.target.elements; if (await lam('themMay', { ten: f.ten.value, thuMuc: f.thuMuc.value }, 'Đã thêm.')) e.target.reset(); };
$('nkMay').onchange = $('nkLoai').onchange = tai;
(async function lap() { if (!document.hidden && !dangGui) await tai(); setTimeout(lap, 3000); })();
