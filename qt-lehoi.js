// Quan tri su kien le: bat tat, ten, loi, ngay, hinh. Moi quyen va kiem tra o may chu (lehoi.js)
let D;
const ngayVn = d => d.split('-').reverse().join('/');
const theLe = x => {
  const khoa = D.sua ? '' : 'disabled', k = x.chay;
  return `<form class="card le" data-ma="${esc(x.ma)}" data-giu="${esc(x.ma)}"><b class="rong">${esc(x.tenMau)}</b>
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
    ${LeTruong.html(x, D.lienKet, khoa, D.tran)}
    <p class="rong nguon">Lượt bấm: ${fmt(x.bam)}</p>
    <div class="rong viec">${D.sua ? '<button class="go">Lưu</button> ' : ''}<a href="index.html?xemtruoc=le-${esc(x.ma)}" target="_blank" style="color:#ffd97a">Xem trước như người chơi</a></div></form>`;
};
async function luu(f) {
  const x = f.elements, cu = D.ds.find(y => y.ma === f.dataset.ma), nut = f.querySelector('.go'); nut.disabled = true;
  try {
    const tep = await LeTruong.doc(f, cu, 'lh/tep');
    await api('admin/lh', { ma: cu.ma, bat: x.bat.checked, ten: x.ten.value, loi: x.loi.value, tu: x.tu.value, den: x.den.value, truoc: Number(x.truoc.value), sau: Number(x.sau.value), thutu: Number(x.thutu.value), ...tep });
    await tai(f); bao('Đã lưu.');
  } catch (e) { bao(e.message, true); nut.disabled = false; }
}
async function tai(xong) {
  try {
    D = await api('admin/lh');
    const lai = giuChu(xong); $('trang').innerHTML = D.ds.map(theLe).join(''); lai();
    document.querySelectorAll('form[data-ma]').forEach(f => { f.onsubmit = e => { e.preventDefault(); luu(f); }; });
  } catch (e) { loiTrang(e, true); }
}
tai();
