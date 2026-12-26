// Quan tri su kien le: bat tat, ten, loi, ngay, hinh. Moi quyen va kiem tra o may chu (lehoi.js)
let D;
const ngayVn = d => d.split('-').reverse().join('/');
const theLe = x => {
  const khoa = D.sua ? '' : 'disabled', k = x.chay;
  return `<form class="card le" data-ma="${esc(x.ma)}" data-hinh="${esc(x.hinh)}"><b class="rong">${esc(x.tenMau)}</b>
    <p class="rong nguon">${x.dangHien ? 'ĐANG HIỆN' : x.bat ? 'Đang bật, chờ tới ngày' : 'Đang tắt'} · ${k.rieng ? 'Ngày riêng' : `Ngày lễ ${ngayVn(k.ngay)}, hiện`} từ ${ngayVn(k.tu)} đến ${ngayVn(k.den)}</p>
    <label class="bat rong"><input type="checkbox" name="bat" ${x.bat ? 'checked' : ''} ${khoa}> Bật</label>
    <label>Tên<input name="ten" required minlength="2" maxlength="60" value="${esc(x.ten)}" ${khoa}></label>
    <label class="rong">Lời chúc<textarea name="loi" required minlength="2" maxlength="240" ${khoa}>${esc(x.loi)}</textarea></label>
    <label>Hiện trước ngày lễ (ngày)<input name="truoc" type="number" min="0" max="30" required value="${x.truoc}" ${khoa}></label>
    <label>Hiện sau ngày lễ (ngày)<input name="sau" type="number" min="0" max="30" required value="${x.sau}" ${khoa}></label>
    <label>Thứ tự popup (số nhỏ hiện trước)<input name="thutu" type="number" min="0" max="999" required value="${x.thutu}" ${khoa}></label>
    <label>Ngày riêng: từ<input name="tu" type="date" value="${esc(x.tu)}" ${khoa}></label>
    <label>Ngày riêng: đến<input name="den" type="date" value="${esc(x.den)}" ${khoa}></label>
    <p class="rong nguon">Để trống ngày riêng thì máy tự tính theo từng năm (Tết Nguyên Đán, Trung Thu theo âm lịch). Ngày riêng dùng tới hết ngày kết thúc, sau đó tự tính lại.</p>
    <div class="rong">${x.hinh ? `<img src="/api/qc/hinh?ma=${encodeURIComponent(x.hinh)}" alt="Hình ${esc(x.ten)}">` : '<span class="nguon">Đang dùng hình vẽ sẵn.</span>'}</div>
    ${D.sua ? `<label class="rong">Tải hình mới (PNG, JPG, WebP, tối đa 400 KB, nên 1280 x 480, vật chính đặt bên phải)<input name="tep" type="file" accept="image/png,image/jpeg,image/webp"></label>
    <div class="rong viec"><button class="go">Lưu</button> ${x.hinh ? '<button type="button" data-bo>Dùng lại hình vẽ sẵn</button>' : ''}</div>` : ''}</form>`;
};
async function guiHinh(t) {
  if (t.size > 400 * 1024) throw new Error('Hình tối đa 400 KB.');
  const b = new Uint8Array(await t.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return (await api('admin/lh/hinh', { data: btoa(s) })).ma;
}
async function luu(f, hinh) {
  const x = f.elements, t = x.tep.files[0];
  try {
    await api('admin/lh', { ma: f.dataset.ma, bat: x.bat.checked, ten: x.ten.value, loi: x.loi.value, tu: x.tu.value, den: x.den.value, truoc: Number(x.truoc.value), sau: Number(x.sau.value), thutu: Number(x.thutu.value), hinh: t ? await guiHinh(t) : hinh });
    await tai(); bao('Đã lưu.');
  } catch (e) { bao(e.message, true); }
}
async function tai() {
  try {
    D = await api('admin/lh');
    $('trang').innerHTML = D.ds.map(theLe).join('');
    document.querySelectorAll('form[data-ma]').forEach(f => {
      f.onsubmit = e => { e.preventDefault(); luu(f, f.dataset.hinh); };
      const bo = f.querySelector('[data-bo]'); if (bo) bo.onclick = () => { f.elements.tep.value = ''; luu(f, ''); };
    });
  } catch (e) { loiTrang(e, true); }
}
tai();
