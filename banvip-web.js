// Ban rieng VIP: ban Rong Ho thu hai cua Casino Live (live.js), cung luat va muc tra voi ban chung. Trang nay chi hien va gui cua dat
const BAN = 'longho-vip', CUA = { d: 'Rồng', h: 'Hòa', t: 'Hổ' }, CHAT = ['♠', '♥', '♣', '♦'];
let S = { pha: 'noi', van: 0, den: 0, kq: null, cau: [], toi: { chip: 0, cua: {}, dat: 0 } }, muc = 100, uid = 0, es = null;
const la = c => c ? `<b class="${c[1] % 2 ? 'do' : ''}" data-goc>${{ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[c[0]] ?? c[0]}${CHAT[c[1]]}</b>` : '<b>?</b>';
const PHA = { noi: 'Đang nối…', dat: 'Mời đặt cược', khoa: 'Đã khóa cược', mo: 'Mở kết quả', nghi: 'Đang mở ván mới' };
function ve() {
  if (!$('ban')) {
    $('trang').innerHTML = `<div class="card" id="ban"><p><b id="pha"></b> <span id="gio" data-goc></span></p><div class="la"><div><span>Rồng</span><span id="laD"></span></div><div><span>Hổ</span><span id="laT"></span></div></div><div class="cau" id="cau" data-goc></div>
      <div class="ban3">${Object.entries(CUA).map(([k, t]) => `<button data-cua="${k}"><span>${t}</span><small data-goc></small></button>`).join('')}</div>
      <div class="hang">${[10, 100, 1000, 10000].map(n => `<button data-muc="${n}" data-goc>${fmt(n)}</button>`).join('')}<button id="xoa">Xóa cược</button></div></div>
      <div class="card"><p><span>Chip ở bàn</span>: <b id="chip" data-goc></b></p><form id="nap" class="hang"><input name="so" type="number" min="10" step="1" required aria-label="Số chip mang vào bàn"><button>Mang chip vào</button><button type="button" id="ve">Mang hết về ví</button></form></div>`;
    document.querySelectorAll('[data-cua]').forEach(b => { b.onclick = () => gui('live/dat', { ban: BAN, van: S.van, ma: crypto.randomUUID(), cua: { [b.dataset.cua]: muc } }); });
    document.querySelectorAll('[data-muc]').forEach(b => { b.onclick = () => { muc = +b.dataset.muc; ve(); }; });
    $('xoa').onclick = () => gui('live/xoa', { ban: BAN, van: S.van });
    $('nap').onsubmit = e => { e.preventDefault(); chuyen('live/nap', { so: Number(e.target.elements.so.value) }); };
    $('ve').onclick = () => chuyen('live/rut', {});
  }
  $('pha').textContent = PHA[S.pha]; $('laD').innerHTML = la(S.kq?.d); $('laT').innerHTML = la(S.kq?.t); $('chip').textContent = fmt(S.toi.chip);
  $('cau').innerHTML = S.cau.slice(-24).map(x => `<i class="${x}">${{ d: 'R', t: 'H', h: '=' }[x]}</i>`).join('');
  document.querySelectorAll('[data-cua]').forEach(b => { b.disabled = S.pha !== 'dat'; b.classList.toggle('thang', S.kq?.win === b.dataset.cua); b.querySelector('small').textContent = S.toi.cua[b.dataset.cua] ? fmt(S.toi.cua[b.dataset.cua]) : ''; });
  document.querySelectorAll('[data-muc]').forEach(b => b.classList.toggle('main', +b.dataset.muc === muc));
}
async function gui(duong, b) { try { S.toi = await api(duong, { uid, ...b }); bao(''); ve(); } catch (e) { bao(e.message, true); } }
async function chuyen(duong, b) { try { const s = await api('state'); const r = await api(duong, { uid: s.user.id, ver: s.ver, ...b }); S.toi.chip = r.live; bao(r.chip < 0 ? 'Đã mang chip vào bàn.' : 'Đã mang chip về ví.'); ve(); } catch (e) { bao(e.message, true); } }
function noi() {
  es = new EventSource('/api/live/nghe?ban=' + BAN);
  const nghe = (ten, fn) => es.addEventListener(ten, e => { fn(JSON.parse(e.data)); ve(); }), pha = (p, g) => { S.pha = p; S.van = g.van ?? S.van; S.den = Date.now() + (g.con ?? 0); };
  nghe('chup', g => { pha(g.pha, g); S.kq = g.kq; S.cau = g.cau; });
  nghe('toi', t => { S.toi = t; uid = t.uid ?? uid; });
  nghe('van', g => { pha('dat', g); S.kq = null; });
  nghe('khoa', g => pha('khoa', g)); nghe('mo', g => { pha('mo', g); S.kq = g.kq; S.cau = g.cau; });
  nghe('nghi', g => pha('nghi', g)); nghe('ngat', () => bao('Ván này bị ngắt, chip đặt đã được hoàn.'));
  nghe('het', () => { es.close(); pha('noi', {}); });
  es.onerror = () => { S.pha = 'noi'; if ($('ban')) ve(); };
}
api('nr/vip').then(r => { if (!r.vip?.ban) { $('trang').innerHTML = '<p class="card">Bàn riêng mở từ hạng Vàng. Bàn Rồng Hổ chung có cùng luật và tỉ lệ trả.</p>'; return; } ve(); noi(); setInterval(() => { if ($('gio')) $('gio').textContent = S.den > Date.now() ? Math.ceil((S.den - Date.now()) / 1000) + 's' : ''; }, 250); }).catch(loiTrang);
