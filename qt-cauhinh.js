// Cau hinh may chu (maychu-qt.js). Quyen, min/max va nhat ky deu o may chu; trang chi gui cac muc da doi
let D;
const chuGt = (x, v) => x.kieu === 'co' ? (v ? 'bật' : 'tắt') : v === '' ? 'để trống' : String(v);
const oNhap = x => x.kieu === 'co' ? `<select name="${x.k}"><option value="1"${x.giaTri ? ' selected' : ''}>Bật</option><option value="0"${x.giaTri ? '' : ' selected'}>Tắt</option></select>`
  : x.kieu === 'so' ? `<input name="${x.k}" type="number" required step="1" min="${x.min}" max="${x.max}" value="${x.giaTri}">` : `<input name="${x.k}" maxlength="${x.max ?? 1000}" value="${esc(x.giaTri)}">`;
const docO = (x, o) => x.kieu === 'co' ? o.value === '1' : x.kieu === 'so' ? Number(o.value) : o.value.trim();
const mucHtml = x => {
  const phu = [x.kieu === 'so' && `Từ ${fmt(x.min)} đến ${fmt(x.max)}.`, `Mặc định: ${esc(chuGt(x, x.macDinh))}.`, x.nong ? 'Có hiệu lực ngay.' : 'Cần khởi động lại máy chủ.', x.ghiChu && `<b>${esc(x.ghiChu)}</b>`,
    x.bien && `<b>Biến môi trường ${esc(x.bien)} đang đè lên mục này.</b>`, x.cho && '<b>Đã lưu, đang chờ khởi động lại.</b>', x.sai && `<b class="loi">Giá trị trong tệp bị sai (${esc(x.sai)}), máy chủ đang dùng giá trị ở trên.</b>`].filter(Boolean).join(' ');
  return `<label>${esc(x.ten)}${oNhap(x)}<span class="mo">${phu}</span></label>`;
};
function ve(d) {
  D = d; const nhom = (ten, ds) => `<h2>${ten}</h2><div class="card">${D.muc.filter(x => ds.includes(x.k)).map(mucHtml).join('')}</div>`;
  $('trang').innerHTML = `${D.hong ? `<p class="loi">Tệp cấu hình đang hỏng: ${esc(D.hong)}. Máy chủ giữ giá trị cũ. Sửa hoặc xóa tệp rồi mới lưu được.</p>` : ''}
    <p class="mo">Tệp: ${goc(D.tep)}</p><form id="f">${nhom('Bảo trì', ['baoTri', 'thongBaoBaoTri'])}${nhom('Địa chỉ', ['tenMien', 'cong', 'host', 'https', 'proxy'])}${nhom('Hình và tốc độ', ['cacheAnhGiay', 'nen', 'cdn'])}${nhom('Đăng ký', ['dangKyMoiGio'])}
    <div class="card"><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><div class="hang"><button class="main">Lưu</button></div></div></form>`;
  $('f').onsubmit = async ev => {
    ev.preventDefault(); const f = ev.target, nut = f.querySelector('button.main'), doi = {};
    for (const x of D.muc) { const v = docO(x, f.elements[x.k]); if (v !== x.giaTri || x.sai) doi[x.k] = v; }
    if (!Object.keys(doi).length) return bao('Chưa đổi mục nào.', true);
    if (doi.baoTri && !confirm('Bật bảo trì? Người chơi sẽ không đặt cược hay nạp mới được.')) return;
    nut.disabled = true;
    try { const canMo = D.muc.some(x => x.k in doi && !x.nong); ve(await api('admin/maychu', { ver: D.ver, doi, reason: f.elements.reason.value })); bao(canMo ? 'Đã lưu. Khởi động lại máy chủ để áp dụng các mục có ghi chú.' : 'Đã lưu, có hiệu lực ngay.'); }
    catch (e) { nut.disabled = false; bao(e.message, true); } // loi thi giu nguyen chu dang go
  };
}
api('admin/maychu').then(ve, e => loiTrang(e, true));
