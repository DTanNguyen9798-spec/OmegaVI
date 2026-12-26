// Trang quan tri. Moi quyen kiem o server.js; trang nay chi la giao dien.
const $ = id => document.getElementById(id);
const num = n => (n || 0).toLocaleString('vi-VN');
const when = t => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const gameName = id => GAMES.find(g => g.id === id)?.name ?? window.TEN_BAN?.[id] ?? id;
const status = p => !p.on ? 'Đang tắt' : p.end && p.end < day() ? 'Hết hạn' : p.start && p.start > day() ? 'Chưa tới ngày' : 'Đang chạy';
// Co moi truong do may chu gan vao trang: LIVE la nguoi choi that, DEV la du lieu thu
const MOI = document.documentElement.dataset.moi;
if (MOI) { $('moi').hidden = false; $('moi').className = MOI === 'DEV' ? 'dev' : 'live'; $('moi').textContent = MOI === 'DEV' ? 'DEV · dữ liệu thử' : 'LIVE · người chơi thật'; document.title = `[${MOI}] ${document.title}`; }
let page = 'overview', editing = null, find = '', from = 0, auditFrom = [], turn = 0;

async function api(path, body) {
  let r, d;
  try {
    r = await fetch('/api/admin/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    d = await r.json();
  } catch { throw new Error(`Không nối được máy chủ. Kiểm tra node ${MOI === 'DEV' ? 'dev.js' : 'server.js'} còn chạy không.`); }
  if (r.ok) return d;
  if (r.status === 401 && !d.can2 && path !== 'login') gate(d.error);
  if (d.cai2) { page = 'baove'; render(); }
  else if (r.status === 403 && path !== 'me') lamMoiQuyen(); // Chu vua doi quyen cua minh: an lai nut, muc cho dung
  throw Object.assign(new Error(d.error), { can2: d.can2 });
}
async function lamMoiQuyen() { const cu = page, r = await api('me').catch(() => null); if (r?.admin) { window.vaoQuanTri?.(r); if (page !== cu) render(); } }
function gate(msg = '') { // ve form dang nhap, xoa sach du lieu dang hien
  turn++;
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  $('page').innerHTML = $('pbody').innerHTML = $('note').textContent = '';
  document.body.className = 'out'; $('side').hidden = $('page').hidden = true; $('login').hidden = false; $('lma').hidden = true; $('login').elements.ma.value = ''; $('lerr').textContent = msg;
}
function enter(name, r = {}) {
  window.vaoQuanTri?.(r);
  document.body.className = ''; $('login').hidden = true; $('side').hidden = $('page').hidden = false; $('who').textContent = name;
  render();
}
let noteT;
function note(t, err) { $('note').textContent = t; $('note').className = err ? 'err' : ''; clearTimeout(noteT); noteT = setTimeout(() => { $('note').textContent = ''; }, 6000); }

const table = (head, rows, empty) => rows.length ? `<div class="wrap"><table>${head.length ? `<thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => { let i = 0; return head.length ? r.replace(/<td/g, () => `<td data-l="${head[i++]}"`) : r; }).join('')}</tbody></table></div>` : `<p class="empty">${empty}</p>`;
const pager = (back, more, a = 'Trang trước', b = 'Trang sau') => back || more ? `<div class="acts pager"><button data-back ${back ? '' : 'disabled'}>${a}</button><button data-more ${more ? '' : 'disabled'}>${b}</button></div>` : '';
// Den cua trang tong quan: ma -> [ten, muc mo khi bam]. Muc do luon co hinh va chu rieng, khong chi dua vao mau
const DEN = { so: ['Sổ chip', 'players'], saoluu: ['Sao lưu', 'baove'], loi: ['Lỗi trang', 'loi'], canhbao: ['Cảnh báo chưa xem', 'baove'], tra: ['Tỉ lệ trả', 'tile'], live: ['Bàn Live', 'games'] };
const MUC_DEN = { do: ['■', 'Gấp'], vang: ['▲', 'Cần xem'], xanh: ['●', 'Ổn'], xam: ['○', 'Chưa có số'] };
document.head.appendChild(document.createElement('style')).textContent = `.dens{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:12px;margin:0 0 18px;padding:0;list-style:none}.dens li{display:grid}
  .dens .card{margin:0;width:100%;text-align:left;font-weight:500;overflow-wrap:anywhere;border-left-width:8px}.dens .dau{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:space-between;margin-bottom:4px}.dens .dau b{font-size:17px}
  .dens .do{border-color:#ff6f8c}.dens .vang{border-color:#ffd23e}.dens .xanh{border-color:#2fbf7f}.dens .xam{border-color:#8f7fc4;border-style:dashed}
  .dens .nhan{display:inline-block;border-radius:10px;padding:0 10px;font-size:14px;font-weight:800;white-space:nowrap;background:#4a3a78;color:#fff}.dens .do .nhan{background:#b80f3a}.dens .vang .nhan{background:#ffd23e;color:#2a0a4a}.dens .xanh .nhan{background:#0b6f41}`;
function veDen(ds) {
  if (!ds) return ''; // ban DEV tinh khong co may chu nen khong co den
  const dem = m => ds.filter(x => x.muc === m).length, mo = p => !!document.querySelector(`#side [data-page="${p}"]:not([hidden])`), tom = [dem('do') && `${dem('do')} việc gấp`, dem('vang') && `${dem('vang')} việc cần xem`].filter(Boolean).join(', ');
  return `<p class="luu-y" role="status"><b>${tom ? `Có ${tom}.` : 'Không có việc nào cần xem.'}</b> Lúc ${new Date().toLocaleTimeString('vi-VN')}.</p><ul class="dens">${ds.map(x => {
    const [ten, p] = DEN[x.ma], [hinh, chu] = MUC_DEN[x.muc], the = mo(p) ? 'button' : 'div';
    return `<li><${the} class="card ${x.muc}"${the === 'button' ? ` data-page="${p}"` : ''}><span class="dau"><b>${ten}</b><span class="nhan"><span aria-hidden="true">${hinh}</span> ${chu}</span></span><span>${esc(x.chu)}${x.tro ? ` ${esc(x.tro.map(gameName).join(', '))}.` : ''}</span></${the}></li>`;
  }).join('')}</ul>`;
}
const pages = {
  async overview() {
    const o = await api('overview');
    return `<div class="head"><h2>Tổng quan</h2><button data-page="overview">Cập nhật</button></div>${veDen(o.den)}<div class="stats">${[['Người chơi', o.players], ['Hoạt động 24 giờ qua', o.active], ['Đang bị khóa', o.locked], ['Ván đã chơi', o.played]].map(([a, b]) => `<div class="card"><span>${a}</span><b>${num(b)}</b></div>`).join('')}</div>
      <h3>Trò chơi nhiều nhất</h3>${table(['Trò', 'Số ván'], o.games.map(g => `<tr><td>${esc(gameName(g.game))}</td><td>${num(g.n)}</td></tr>`), 'Chưa có ván nào.')}
      <p class="hint">Chỉ tính người có tài khoản, không tính khách. Ván chơi ở trình duyệt rồi mới gửi về, nên số liệu để tham khảo.</p>`;
  },
  async promos() {
    CFG = await api('config');
    return `<div class="head"><h2>Khuyến mãi</h2><button class="main" data-new>Tạo khuyến mãi</button></div>
      ${table(['Tên', 'Loại', 'Thưởng', 'Thời gian', 'Trạng thái', ''], CFG.promos.map(p => `<tr>
        <td><b>${esc(p.title)}</b><small>${esc(p.desc)}</small></td>
        <td>${PROMO_TYPES[p.type]}<small>${p.type === 'code' ? esc(p.code) : p.type === 'mission' ? `${p.game ? esc(gameName(p.game)) : 'Trò bất kỳ'}, ${p.goal} ván` : ''}</small></td>
        <td>${rewardText(p)}</td><td>${p.start ? dateVi(p.start) : 'Từ bây giờ'}<small>${p.end ? `đến ${dateVi(p.end)}` : 'không giới hạn'}</small></td>
        <td><span class="st ${promoLive(p) ? 'live' : ''}">${status(p)}</span></td>
        <td><button data-toggle="${esc(p.id)}">${p.on ? 'Tắt' : 'Bật'}</button> <button data-edit="${esc(p.id)}">Sửa</button> <button class="del" data-del="${esc(p.id)}">Xóa</button></td></tr>`), 'Chưa có khuyến mãi nào. Bấm Tạo khuyến mãi để bắt đầu.')}`;
  },
  async games() {
    CFG = await api('config');
    const plays = Object.fromEntries((await api('plays')).list.map(x => [x.game, x.n])), feat = CFG.feat || [];
    // Xep tro nhieu nguoi choi len dau
    const list = [...GAMES].sort((a, b) => (plays[b.id] || 0) - (plays[a.id] || 0)), top = list.slice(0, 3).filter(g => plays[g.id]).map(g => g.id);
    return `<div class="head"><h2>Trò chơi</h2></div><p class="hint">Đang đề xuất ${feat.length}/8 trò${feat.length ? '' : ' (chưa chọn thì sảnh dùng danh sách mặc định)'}. Trò đề xuất hiện trên banner và mục Đề xuất ở sảnh. Số ván chỉ tính người có tài khoản.</p>${table(['Tên', 'Thể loại', 'Số ván', 'Đề xuất', 'Trạng thái', ''], list.map(g => {
      const off = CFG.off.includes(g.id), ngung = CFG.tuNgung?.includes(g.id), on = feat.includes(g.id);
      return `<tr><td><b>${g.name}</b>${top.includes(g.id) ? '<small>Nhiều người chơi</small>' : ''}</td><td>${CATS[g.cat]}</td><td>${num(plays[g.id] || 0)}</td><td>${g.ready ? `<button data-feat="${g.id}" aria-pressed="${on}" class="${on ? 'main' : ''}">${on ? '★ Đang đề xuất' : '☆ Đề xuất'}</button>` : ''}</td><td><span class="st ${g.ready && !off && !ngung ? 'live' : ''}">${!g.ready ? 'Chưa làm xong' : off ? 'Tạm đóng' : ngung ? 'Tự ngừng' : 'Đang mở'}</span></td><td>${g.ready ? `<button data-game="${g.id}">${off ? 'Mở lại' : 'Tạm đóng'}</button>` : ''}</td></tr>`;
    }))}`;
  },
  async players() {
    const r = await api(`players?page=${from}&q=${encodeURIComponent(find)}`);
    return `<div class="head"><h2>Người chơi</h2><form id="find"><input type="search" name="q" placeholder="Tìm theo tên" aria-label="Tìm theo tên" maxlength="40" value="${esc(find)}"><button>Tìm</button></form></div>
      ${table(['Tên', 'Chip', 'Điểm', 'Ván', 'Lần cuối', ''], r.list.map(p => `<tr><td><b>${esc(p.name)}</b>${p.locked ? '<small class="del">Đang khóa</small>' : ''}</td><td>${num(p.chip)}</td><td>${num(p.points)}</td><td>${num(p.played)}</td><td>${when(p.seen)}</td><td><button data-player="${p.id}">Xem</button></td></tr>`), find ? 'Không thấy ai tên như vậy.' : 'Chưa có ai đăng ký.')}${pager(from > 0, r.more)}`;
  },
  async nghi() {
    const r = await api('nghivan');
    return `<div class="head"><h2>Nghi vấn</h2></div><p class="hint">Chỉ ghi nhận, không tự trừ chip hay khóa ai. Mỗi dòng gộp một loại dấu hiệu của một người trong một ngày. Ai khai ván thắng đúng luật mà không chơi thì danh sách này không thấy được.</p>
      ${table(['Lần cuối', 'Người chơi', 'Dấu hiệu gần nhất', 'Số lần', 'Chip lệch', ''], r.list.map(v => `<tr><td class="nw">${when(v.cuoi)}</td><td><b>${esc(v.ten)}</b></td><td class="long">${esc(v.nd)}</td><td>${num(v.n)}</td><td>${num(v.chip)}</td><td><button data-player="${v.pid}">Xem</button></td></tr>`), 'Chưa có dấu hiệu nào.')}`;
  },
  async audit() {
    const r = await api('audit' + (auditFrom.length ? `?before=${auditFrom.at(-1)}` : ''));
    pages.audit.last = r.list.at(-1)?.id;
    return `<div class="head"><h2>Nhật ký</h2></div>${table(['Lúc', 'Ai', 'Việc', 'Chi tiết'], r.list.map(a => `<tr><td class="nw">${when(a.at)}</td><td>${esc(a.admin)}</td><td>${esc(a.action)}</td><td class="long">${esc(a.detail)}${a.ten ? ` (${esc(a.ten)})` : ''}</td></tr>`), 'Chưa có thao tác nào.')}${pager(auditFrom.length, r.more, 'Mới hơn', 'Cũ hơn')}`;
  },
};
let daVe = ''; // trang dang hien trong #page
async function render() {
  const t = ++turn;
  if (page !== daVe) { daVe = page; $('page').innerHTML = '<p class="empty">Đang tải…</p>'; } // dung de noi dung trang cu nam duoi ten trang moi
  document.querySelectorAll('#side [data-page]').forEach(b => b.dataset.page === page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  try { const h = await pages[page](); if (t === turn) $('page').innerHTML = h; } // trang cu ve cham thi bo
  catch (e) { if (t === turn) $('page').innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
}
// Bam nut: khoa nut toi khi xong de khong gui hai lan
async function act(btn, fn, done) {
  btn.disabled = true;
  try { await fn(); if (done) note(done); await render(); } catch (e) { note(e.message, true); } finally { btn.disabled = false; }
}

const f = $('form').elements;
const opts = o => Object.entries(o).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
f.type.innerHTML = opts(PROMO_TYPES);
f.reward.innerHTML = opts(REWARDS);
f.game.innerHTML = '<option value="">Trò bất kỳ</option>' + GAMES.filter(g => g.ready).map(g => `<option value="${g.id}">${g.name}</option>`).join('');
function fields() {
  document.querySelectorAll('[data-for]').forEach(e => { e.hidden = e.dataset.for !== f.type.value; });
  f.code.required = f.type.value === 'code'; f.code.disabled = f.type.value !== 'code';
  f.goal.required = f.type.value === 'mission'; f.goal.disabled = f.type.value !== 'mission';
}
f.type.onchange = fields;
function edit(p) {
  editing = p ? p.id : null;
  const v = p || { title: '', desc: '', type: 'gift', code: '', game: '', goal: 10, reward: 'chip', amount: 100, start: '', end: '', on: true };
  for (const k of ['title', 'desc', 'type', 'code', 'game', 'goal', 'reward', 'amount', 'start', 'end']) f[k].value = v[k];
  f.on.checked = v.on;
  $('ftitle').textContent = p ? 'Sửa khuyến mãi' : 'Tạo khuyến mãi';
  $('err').textContent = ''; fields(); $('dlg').showModal();
}
$('form').onsubmit = async e => {
  e.preventDefault();
  const type = f.type.value, btn = $('form').querySelector('.main');
  if (btn.disabled) return;
  // Giu phan form nay khong hien (cac muc, vi tri, hinh, dieu kien, suat...): gui thieu la may chu xoa. Doi loai thi bo cach trinh bay rieng cua nhiem vu
  const cu = editing && CFG.promos.find(p => p.id === editing);
  const promo = { ...cu, ...(editing ? { id: editing } : {}), ...(cu && cu.type !== type && { kieu: 'anh', ...(type === 'code' && { noi: '' }) }), on: f.on.checked, type, title: f.title.value, desc: f.desc.value, reward: f.reward.value, amount: +f.amount.value, start: f.start.value, end: f.end.value, code: type === 'code' ? f.code.value : '', game: type === 'mission' ? f.game.value : '', goal: type === 'mission' ? +f.goal.value : 1 };
  btn.disabled = true;
  try { await api('promo', { promo }); $('dlg').close(); note('Đã lưu khuyến mãi.'); render(); } catch (x) { $('err').textContent = x.message; } finally { btn.disabled = false; }
};

async function openPlayer(id, msg = '') {
  const p = await api('player?id=' + id), row = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
  $('pbody').innerHTML = `<h2>${esc(p.name)}</h2><p class="ok" role="status">${esc(msg)}</p>
    ${table([], [row('Trạng thái', p.locked ? 'Đang khóa' : 'Bình thường'), row('Chip', num(p.chip)), row('Điểm dùng được', num(p.free + p.paid)), row('Điểm khóa', num(p.lockedPoints)), row('Lượt quay thưởng', num(p.spins)), row('Số ván đã chơi', num(p.played)), row('Chuỗi điểm danh', `${num(p.streak)} ngày`), row('Đăng ký', when(p.created)), row('Lần cuối', when(p.seen)), row('Quà đã nhận', p.claims.map(c => `${esc(c.title)} (${dateVi(esc(c.day))})`).join(', ') || 'Chưa nhận')])}
    <h3>Ván gần nhất</h3>${table([], p.log.map(l => row(esc(gameName(l[0])), `${l[1] > 0 ? '+' : ''}${num(l[1])} chip`)), 'Chưa chơi ván nào.')}
    <form id="adj"><h3>Cộng hoặc trừ</h3><div class="two"><label>Loại<select name="field"><option value="chip">Chip</option><option value="point">Điểm</option></select></label><label>Số lượng (trừ thì ghi số âm)<input name="amount" type="number" step="1" min="-1000000" max="1000000" required></label></div>
      <label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><p class="err" role="alert"></p><div class="acts"><button class="main">Lưu thay đổi</button></div></form>
    <form id="lock"><h3>${p.locked ? 'Mở khóa' : 'Khóa'} tài khoản</h3><label>Lý do<input name="reason" required minlength="3" maxlength="200"></label><p class="err" role="alert"></p><div class="acts"><button type="button" data-close>Đóng</button><button class="${p.locked ? 'main' : 'del'}">${p.locked ? 'Mở khóa' : 'Khóa tài khoản'}</button></div></form>`;
  // Khoa giu nguyen khi gui lai (mat mang, bam lai) de may chu khong ap hai lan; doi so hay ly do thi la lenh moi
  const khoaMoi = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  let key = khoaMoi(); $('adj').addEventListener('input', () => { key = khoaMoi(); });
  const hook = (form, path, body, done) => form.onsubmit = async e => {
    e.preventDefault();
    const b = form.querySelector('button:not([type=button])');
    if (b.disabled) return;
    b.disabled = true;
    try { const r = await api(path, { id, reason: form.elements.reason.value, ...body(form.elements) }); await openPlayer(id, done(r)); render(); } catch (x) { form.querySelector('.err').textContent = x.message; b.disabled = false; }
  };
  hook($('adj'), 'player/adjust', x => ({ field: x.field.value, amount: +x.amount.value, key }), r => r.trung ? 'Lệnh này đã áp dụng từ trước, không áp lần nữa.' : 'Đã đổi số dư và ghi nhật ký.');
  hook($('lock'), 'player/lock', () => ({ locked: !p.locked }), () => p.locked ? 'Đã mở khóa.' : 'Đã khóa và đăng xuất người chơi này.');
  if (!$('pdlg').open) $('pdlg').showModal();
  $('pdlg').scrollTop = 0;
}

document.addEventListener('submit', e => { if (e.target.id === 'find') { e.preventDefault(); find = e.target.elements.q.value.trim(); from = 0; render(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset, promo = id => CFG.promos.find(p => p.id === id);
  if ('close' in d) b.closest('dialog').close();
  else if (d.page) { page = d.page; from = 0; auditFrom = []; render(); }
  else if ('new' in d) edit();
  else if (d.edit) edit(promo(d.edit));
  else if (d.toggle) { const p = promo(d.toggle); act(b, () => api('promo', { promo: { ...p, on: !p.on } })); }
  else if (d.del) { if (confirm(`Xóa khuyến mãi "${promo(d.del).title}"? Không khôi phục được.`)) act(b, () => api('promo/delete', { id: d.del }), 'Đã xóa khuyến mãi.'); }
  else if (d.feat) act(b, () => api('feature', { id: d.feat, on: !(CFG.feat || []).includes(d.feat) }));
  else if (d.game) act(b, () => api('game', { id: d.game, off: !CFG.off.includes(d.game) }));
  else if (d.player) openPlayer(+d.player).catch(x => note(x.message, true));
  else if ('back' in d) { if (page === 'audit') auditFrom.pop(); else from--; render(); }
  else if ('more' in d) { if (page === 'audit') auditFrom.push(pages.audit.last); else from++; render(); }
});
$('login').onsubmit = async e => {
  e.preventDefault();
  const x = $('login').elements, b = $('login').querySelector('button');
  if (b.disabled) return;
  b.disabled = true; $('lerr').textContent = '';
  try { const r = await api('login', { name: x.name.value, pass: x.pass.value, ...($('lma').hidden ? {} : { ma: x.ma.value }) }); x.pass.value = x.ma.value = ''; $('lma').hidden = true; page = 'overview'; enter(r.admin, r); } catch (y) { if (y.can2) { $('lma').hidden = false; x.ma.value = ''; x.ma.focus(); } $('lerr').textContent = y.message; } finally { b.disabled = false; }
};
$('logout').onclick = () => api('logout', {}).then(() => gate(), x => note(x.message, true));
if (!('api' in document.documentElement.dataset)) $('noapi').hidden = false;
else addEventListener('DOMContentLoaded', () => api('me').then(r => r.admin ? enter(r.admin, r) : gate(), e => gate(e.message))); // cho cac tep trang khac nap xong
