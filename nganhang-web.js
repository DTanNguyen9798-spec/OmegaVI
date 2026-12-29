// App ngan hang GIA LAP: noi duy nhat sinh giao dich chuyen khoan gia cua ban DEV (POST /api/nr/chuyen). Khong noi ngan hang nao
let khoaGui = null, cuoi = '';
const dong = (v, dv) => dv === 'xu' ? `${(v / 100).toLocaleString('vi-VN', { minimumFractionDigits: 2 })} USD giả lập (đơn vị cũ)` : `${fmt(v)} đ`; // dong cu ghi ro la don vi cu
const dongHtml = g => `<div class="dong"><div><b>${g.chieu === 'di' ? '-' : '+'}<span>${dong(g.tien, g.dv)}</span></b><p class="mo">${esc(g.den)}</p><p class="mo">${goc(g.nd || '-')} · ${goc(g.ma)} · ${gio(g.at)}</p></div><span class="tt ${g.chieu === 'di' ? '' : 'cong'}">${g.chieu === 'di' ? 'Đã chuyển' : 'Nhận từ lệnh rút'}</span></div>`;
const saoKe = d => d.ds.map(dongHtml).join('') || '<p class="mo">Chưa có giao dịch nào.</p>';
async function tai(het) {
  try {
    const d = await api('nr/nganhang'), s = JSON.stringify(d); if (s === cuoi && !het) return; cuoi = s;
    if (!het && $('ds')) { $('ds').innerHTML = saoKe(d); return; }
    $('trang').innerHTML = `<form id="ck" class="card"><label>Tài khoản nhận<select name="tk" required>${d.tk.map(t => `<option value="${t.id}">${esc(t.ten)} ${esc(t.so)}</option>`).join('')}</select></label>
      <label>Số tiền (đồng)<input name="tien" type="number" inputmode="numeric" min="1" max="20000000" step="1" required></label><label>Nội dung chuyển khoản<input name="nd" maxlength="100" autocomplete="off" spellcheck="false"></label>
      <div class="hang"><button class="main">Chuyển</button></div></form><h2>Sao kê giả lập</h2><div class="card" id="ds">${saoKe(d)}</div>`;
    const lenhId = Number(new URLSearchParams(location.search).get('lenh'));
    if (Number.isSafeInteger(lenhId) && lenhId > 0) api('nr/lenh', { uid: d.uid, id: lenhId }).then(r => { const f = $('ck').elements, l = r.lenh; f.tk.value = String(l.tk.id); f.tien.value = String(l.tien); f.nd.value = l.ma; bao('Đã điền theo lệnh nạp. Bấm Chuyển để gửi giả lập.'); }).catch(x => bao(x.message, true));
    $('ck').onsubmit = async e => {
      e.preventDefault(); const f = e.target.elements, nut = e.target.querySelector('button'), b = { uid: d.uid, tk: Number(f.tk.value), tien: Math.round(f.tien.value), nd: f.nd.value };
      // Mat mang roi bam lai cung noi dung: cung khoa nen khong thanh hai giao dich
      const nd = JSON.stringify(b); if (khoaGui?.nd !== nd) khoaGui = { nd, key: crypto.randomUUID() };
      nut.disabled = true;
      try { const r = await api('nr/chuyen', { ...b, key: khoaGui.key }); khoaGui = null; f.tien.value = ''; bao(r.trung ? 'Khoản này đã gửi từ trước, không chuyển thêm.' : 'Đã chuyển (giả lập).'); if (r.trung && r.ttTen) $('bao').append(' ', r.ttTen); await tai(); } catch (x) { if (x.status && x.status < 500 && x.status !== 429) khoaGui = null; bao(x.message, true); }
      nut.disabled = false;
    };
  } catch (e) { if (het || e.status === 401) loiTrang(e); }
}
tai(true); setInterval(() => { if (!document.hidden && $('ds')) tai(); }, 3000);
