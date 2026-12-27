// Cac o dung chung cua hai trang quan tri (su kien le, quang cao cua trang): tep hinh hay video, hinh bia, lien ket, chu nut, goi y chuan bi tep. Chi DEV.
// Tep gui thang dang tho (khong doi base64) de may chu ghi theo luong ra dia.
const LeTruong = (() => {
  const MB = 1024 * 1024, NANG = { anh: 1, dong: 5, video: 15 }, GIAY = 15, BIT4G = 10e6; // nang: tu muc nay thi nhac; 4G uoc 10 Mbit/giay
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const url = ma => '/api/le/tep?ma=' + encodeURIComponent(ma);
  const so = n => (Math.round(n * 10) / 10).toLocaleString('vi-VN');
  const loaiTep = f => f.type.startsWith('video/') ? 'video' : f.type === 'image/gif' ? 'dong' : 'anh';
  const xem = (ma, loai) => !ma ? '<p class="hint nguon">Chưa tải tệp: sảnh dùng hình vẽ sẵn.</p>' : loai === 'video' ? `<video class="anhqc" style="max-width:100%;max-height:170px" src="${url(ma)}" controls muted playsinline preload="metadata"></video>` : `<img class="anhqc" style="max-width:100%;max-height:170px" src="${url(ma)}" alt="" loading="lazy">`;
  const goiY = t => `<ul class="rong" style="margin:4px 0;padding-left:18px;font-size:14px;line-height:1.45;text-align:left">
    <li>Video: nên dùng MP4 (H.264), 1080p, dài 5–15 giây, thường khoảng 5–15 MB.</li>
    <li>Hình động: nên đổi GIF sang video MP4, nhẹ hơn nhiều và nét hơn.</li>
    <li>Nên kèm một hình bìa cho máy không phát được video.</li>
    <li>Khung nên dùng cho một tệp chung: 1920 x 720 (tỉ lệ 8:3), để hình và chữ chính ở phần ba bên phải. Mỗi chỗ cắt khác nhau:
      <br>Bảng quảng cáo ở sảnh: 366 x 176 trên điện thoại dọc (khoảng 2:1) đến 736 x 200 trên máy tính (gần 4:1); nửa trái bị phủ tối sau chữ.
      <br>Popup: ô đứng, rộng khoảng 95 đến 125, cao 140, lấy mép phải.
      <br>Thẻ sảnh của sự kiện lễ: cao 104, rộng 366 đến 736; chỉ hiện hình tĩnh hoặc hình bìa.</li>
    <li>Mức tối đa đang đặt: hình tĩnh ${so(t.anh)} MB, hình động ${so(t.dong)} MB, video ${so(t.video)} MB, hình bìa 1 MB, tổng kho ${so(t.kho)} MB.</li></ul>`;
  const html = (x, lienKet, khoa, tran) => {
    const ngoai = /^https:/.test(x.lienket);
    return `<div class="rong" data-xem>${xem(x.hinh, x.loai)}</div>
      <label class="rong">Hình, hình động hoặc video ngắn (PNG, JPG, WebP, GIF, MP4, WebM)<input name="tep" type="file" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" ${khoa}></label>
      <p class="rong err" data-canh role="status" style="font-size:14px;white-space:pre-line;margin:2px 0"></p>
      ${goiY(tran)}
      <label class="rong">Hình bìa (để trống thì máy tự lấy khung đầu)<input name="tepbia" type="file" accept="image/png,image/jpeg,image/webp" ${khoa}></label>
      ${x.hinh && !khoa ? '<label class="check bat"><input name="botep" type="checkbox"> Bỏ tệp đang dùng</label>' : ''}
      <label>Liên kết trong trang<select name="lienket" ${khoa}>${Object.entries({ '': 'Không (chỉ xem chi tiết)', ...lienKet }).map(([k, t]) => `<option value="${e(k)}" ${k === x.lienket ? 'selected' : ''}>${e(t)}</option>`).join('')}</select></label>
      <label>Hoặc link ngoài (https, mở thẻ mới)<input name="ngoai" type="url" maxlength="500" pattern="https://.+" title="Bắt đầu bằng https://" value="${e(ngoai ? x.lienket : '')}" ${khoa}></label>
      <label>Chữ trên nút<input name="nut" maxlength="30" value="${e(x.nut)}" placeholder="Xem ngay" ${khoa}></label>`;
  };
  // Loi nhac theo dung tep vua chon. Chi nhac: may chu moi la noi chan theo tran
  function canhBao({ byte, loai, giay = 0, r = 0, c = 0 }) {
    const l = [];
    if (loai === 'dong') l.push('Đây là GIF: nên đổi sang video MP4, nhẹ hơn nhiều và nét hơn.');
    if (giay > GIAY + .5) l.push(`Video dài ${so(giay)} giây, nên từ 5 đến ${GIAY} giây.`);
    if (Math.max(r, c) > 1920 || Math.min(r, c) > 1080) l.push(`Video ${r} x ${c}, lớn hơn 1080p. Nên xuất lại ở 1080p.`);
    if (byte > NANG[loai] * MB) l.push(`Tệp nặng ${so(byte / MB)} MB: trên 4G (khoảng 10 Mbit/giây) tải hết mất chừng ${Math.ceil(byte * 8 / BIT4G)} giây. Nên nén nhỏ hơn.`);
    return l.join('\n');
  }
  // Mo tep tren may de doc kich thuoc, do dai va lay khung dau
  function moTep(f) {
    const u = URL.createObjectURL(f), video = f.type.startsWith('video/'), v = document.createElement(video ? 'video' : 'img');
    return new Promise((ok, no) => {
      v.onerror = no; setTimeout(no, 8000);
      if (video) { v.muted = true; v.preload = 'auto'; v.onloadeddata = () => ok(v); } else v.onload = () => ok(v);
      v.src = u;
    }).finally(() => setTimeout(() => URL.revokeObjectURL(u), 15000));
  }
  // Hinh bia tu khung dau: thu nho con canh dai toi da 1280
  async function khungDau(f) {
    try {
      const v = await moTep(f);
      if (v.tagName === 'VIDEO') await new Promise(ok => { v.onseeked = ok; v.currentTime = Math.min(.1, v.duration || 0); setTimeout(ok, 2000); });
      const r = v.videoWidth || v.naturalWidth, c = v.videoHeight || v.naturalHeight, k = Math.min(1, 1280 / Math.max(r, c)), ve = document.createElement('canvas'); ve.width = Math.round(r * k); ve.height = Math.round(c * k);
      ve.getContext('2d').drawImage(v, 0, 0, ve.width, ve.height);
      return await new Promise(ok => ve.toBlob(ok, 'image/jpeg', .8));
    } catch { return null; }
  }
  async function gui(duong, f) {
    const r = await fetch('/api/admin/' + duong, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f }).catch(() => { throw new Error('Tải lên bị ngắt: tệp quá lớn hoặc mất kết nối.'); });
    const d = await r.json().catch(() => ({ error: 'Máy chủ đang bận' })); if (!r.ok) throw new Error(d.error); return d;
  }
  // Doc bieu mau, tai tep neu co chon. cu: muc dang sua
  async function doc(form, cu, duong) {
    const x = form.elements, t = x.tep.files[0], tb = x.tepbia.files[0], bo = x.botep?.checked;
    let hinh = bo ? '' : cu.hinh, bia = bo ? '' : cu.bia;
    if (t) {
      const tai = await gui(duong, t); hinh = tai.ma; bia = '';
      if (!tb && (tai.loai !== 'anh' || t.size > 300 * 1024)) { const k = await khungDau(t); if (k && k.size <= MB) bia = await gui(duong, k).then(x => x.ma, () => ''); } // bia tu lay khong dat (hinh qua det, qua nho) thi thoi, van luu tep chinh
    }
    if (tb) bia = (await gui(duong, tb)).ma;
    return { hinh, bia, lienket: x.ngoai.value.trim() || x.lienket.value, nut: x.nut.value };
  }
  document.addEventListener('change', async ev => {
    const o = ev.target; if (!o.form) return;
    // Link ngoai va muc trong trang chi dung mot: chon cai nay thi bo cai kia
    if (o.name === 'lienket' && o.form.elements.ngoai) o.form.elements.ngoai.value = '';
    if (o.name === 'ngoai' && o.value.trim() && o.form.elements.lienket) o.form.elements.lienket.value = '';
    if (o.name !== 'tep') return;
    const f = o.files[0], cho = o.form.querySelector('[data-canh]'); if (!cho) return; // o tep cua form khac (su kien, doi tac quang cao)
    cho.textContent = '';
    if (!f) return;
    const t = { byte: f.size, loai: loaiTep(f) }; cho.textContent = canhBao(t);
    if (t.loai !== 'video') return;
    try { const v = await moTep(f); if (o.files[0] === f) cho.textContent = canhBao({ ...t, giay: v.duration, r: v.videoWidth, c: v.videoHeight }); }
    catch { if (o.files[0] === f) cho.textContent = [canhBao(t), 'Trình duyệt này không mở được video, người chơi có thể cũng vậy. Nên xuất MP4 (H.264).'].filter(Boolean).join('\n'); }
  });
  return { html, doc, canhBao };
})();
