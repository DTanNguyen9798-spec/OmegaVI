// Man hinh dau tu mo phong. May chu giu so va tra (dautu.js); trang nay chi hien
// Chua tu khai du 18 tuoi o sanh (app.js, omegavi_tuoi) thi ve sanh tra loi
try { if (localStorage.getItem('omegavi_tuoi') !== 'du') throw 0; } catch { document.documentElement.hidden = true; location.replace('index.html'); throw new Error('Chưa tự khai đủ 18 tuổi, về sảnh'); }
const $ = id => document.getElementById(id), fmt = n => (n || 0).toLocaleString('vi-VN');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
async function api(path, body) {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}).catch(() => { throw new Error('Mất kết nối máy chủ.'); });
  const d = await r.json().catch(() => { throw new Error('Máy chủ đang bận'); }); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const bao = (t, loi) => { $('bao').textContent = t; $('bao').className = loi ? 'loi' : 'canh'; };
function veDo(ds) {
  const min = Math.min(...ds) - 2, max = Math.max(...ds) + 2, y = v => (190 - (v - min) / (max - min) * 180).toFixed(1), len = ds.at(-1) >= ds[0];
  return `<svg viewBox="0 0 600 200" role="img" aria-label="Đồ thị mô phỏng 120 phút, hiện tại ${ds.at(-1)}"><polyline fill="none" stroke="${len ? '#3ddc84' : '#ff5a6a'}" stroke-width="2.5" points="${ds.map((v, i) => `${(i * 600 / (ds.length - 1)).toFixed(1)},${y(v)}`).join(' ')}"/></svg>`;
}
const tong = g => g.ky * g.moiKy + g.cuoi;
const gio = t => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const khoang = p => p >= 1440 ? `${+(p / 1440).toFixed(1)} ngày` : p >= 60 ? `${+(p / 60).toFixed(1)} giờ` : `${p} phút`;
async function lenh(path, them, xong, ro) { // ro: goi khi may chu da tra loi, thanh cong hay tu choi
  document.querySelectorAll('button').forEach(b => { b.disabled = true; });
  let gui = false; // da goi chinh lenh nay: loi cua api('state') hay loi 5xx thi chua ro ket qua, giu khoa
  try { const s = await api('state'); if (!s.user) throw Object.assign(new Error('Phiên đã hết, hãy đăng nhập lại.'), { status: 401 }); gui = true; const r = await api(path, { uid: s.user.id, ver: s.ver, ...them }); ro?.(); bao(xong(r)); } catch (e) { if (gui && e.status && e.status < 500) ro?.(); bao(e.message, true); }
  await tai(); $('bao').scrollIntoView({ block: 'center' }); // nut o cuoi trang, cau bao o dau trang
}
const khoaMua = new Map(); // goi -> khoa cua lan bam chua ro ket qua (mat mang): bam lai dung khoa cu nen khong mua hai hop dong
async function tai() {
  try {
    const d = await api('dt'), { cho } = d; // d.cho: tong moi hop dong, bang duoi chi hien 50
    $('trang').innerHTML = `<div class="card"><p class="mo">Chỉ số mô phỏng (để xem, không ảnh hưởng mức trả của gói): <b>${fmt(d.do.at(-1))}</b></p>${veDo(d.do)}</div>
      <h2>Các gói</h2><p class="mo">Đây là trò chơi: chip trả về do máy chủ tạo ra theo bảng có sẵn, không có kinh doanh hay sinh lời nào đứng sau.</p><p class="mo">Ngoài đời không có khoản đầu tư nào chắc chắn lời. Ai hứa như vậy thì nên coi là lừa đảo.</p>${d.bat ? '' : '<p class="canh">Đang tạm dừng bán.</p>'}<div class="so">${d.goi.map(g => `<div class="card"><b style="font-size:19px">${esc(g.ten)}</b><span>Giá ${fmt(g.gia)} chip</span><span>${g.ky} kỳ, mỗi kỳ ${khoang(g.phut)}</span><span>Trả ${fmt(g.moiKy)} mỗi kỳ${g.cuoi ? `, thêm ${fmt(g.cuoi)} kỳ cuối` : ''}</span><span>Tổng nhận ${fmt(tong(g))}</span><span>${tong(g) > g.gia ? `Nhiều hơn giá ${fmt(tong(g) - g.gia)} chip chơi` : tong(g) < g.gia ? `Ít hơn giá ${fmt(g.gia - tong(g))} chip chơi` : 'Bằng đúng giá gói'}</span><div class="hang"><button class="main" data-mua="${g.id}" ${d.bat && !g.het ? '' : 'disabled'}>${g.het ? 'Hết suất' : 'Đăng ký'}</button></div></div>`).join('') || '<p class="mo">Chưa có gói nào đang mở.</p>'}</div>
      <h2>Hợp đồng của bạn</h2><div class="hang"><button class="main" id="nhan" ${cho ? '' : 'disabled'}>Nhận ${fmt(cho)} chip đến hạn</button></div>
      ${d.hd.length ? `<div class="wrap"><table><thead><tr><th>Gói</th><th>Đã nộp</th><th>Kỳ đã nhận</th><th>Đã nhận / tổng</th><th>Kỳ tới</th></tr></thead><tbody>${d.hd.map(h => `<tr><td>${esc(h.ten)}</td><td>${fmt(h.gia)}</td><td>${h.daKy}/${h.ky}</td><td>${fmt(h.daTra)} / ${fmt(h.tong)}</td><td>${h.ke ? gio(h.ke) : h.cho ? 'chờ nhận' : 'xong'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mo">Bạn chưa đăng ký gói nào.</p>'}`;
    document.querySelectorAll('[data-mua]').forEach(b => b.onclick = () => {
      const g = d.goi.find(x => x.id === b.dataset.mua);
      const k = `${g.id}|${g.dau}`; if (!khoaMua.has(k)) khoaMua.set(k, crypto.randomUUID());
      if (confirm(`Đăng ký ${g.ten} giá ${fmt(g.gia)} chip? Không hủy giữa chừng được.`)) // dau: goi vua doi dieu kien thi may chu bao lai, khong mua nham
        lenh('dt/mua', { goi: g.id, dau: g.dau, key: khoaMua.get(k) }, r => r.trung ? 'Lần bấm trước đã đăng ký xong, lần này không mua thêm.' : `Đã đăng ký ${g.ten}.`, () => khoaMua.delete(k));
    });
    $('nhan').onclick = () => lenh('dt/nhan', {}, r => `Đã nhận ${fmt(r.so)} chip vào ví.`);
  } catch (e) { $('trang').innerHTML = e.status === 401 ? '<p class="card">Hãy đăng nhập ở sảnh (mục Tính năng) rồi mở lại trang này.</p>' : `<p class="loi">${esc(e.message)}</p>`; }
}
tai();
