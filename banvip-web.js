// Ban rieng VIP: ban Rong Ho thu hai cua Casino Live (live.js), cung luat va muc tra voi ban chung. Trang nay chi hien va gui cua dat
const BAN = 'longho-vip', CUA = { d: 'Rồng', h: 'Hòa', t: 'Hổ' }, CHAT = ['♠', '♥', '♣', '♦'];
let S = { pha: 'noi', van: 0, den: 0, kq: null, cau: [], toi: { chip: 0, cua: {}, dat: 0 } }, muc = 100, khoang = [10, 1e9], uid = 0, es = null;
// Muc cuoc cua ban may chu gui kem van (chot luc mo van): [it nhat moi cua, toi da moi van], khong gui thi khoang chung
// Muc dang chon khong con la nut nao (nut di theo muc it nhat) thi ve muc it nhat, khong thi khong nut nao sang ma van dat muc cu
const apKhoang = m => { khoang = m ?? [10, 1e9]; if (!nutMuc().includes(muc) || muc > khoang[1]) muc = khoang[0]; };
const nutMuc = () => [1, 10, 100, 1000].map(k => khoang[0] * k);
const la = c => c ? `<b class="${c[1] % 2 ? 'do' : ''}" data-goc>${{ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[c[0]] ?? c[0]}${CHAT[c[1]]}</b>` : '<b>?</b>';
// Cam ket bam cua van dang nhan cuoc (congbang.js), nhu g/choi.js lam cho ban chung: hien truoc, gui kem lenh dat cung hat cua may nay, moi van mot hat.
// xong: da hoi xong (duoc hay khong) thi moi mo nut dat. mu: van nay da dat khi chua co cam ket, nen thoi khong lay nua de bien lai khong ghi sai la da thay
let K = { van: 0 };
async function layCamKet(van) {
  if (!van || (K.van === van && (K.cho || K.ck || K.mu))) return;
  if (K.van !== van) K = { van, ck: '', hat: Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('') };
  const k = K; k.cho = true; clearTimeout(k.hen);
  try {
    const g = await (await fetch('/api/congbang/live?ban=' + BAN, { signal: AbortSignal.timeout(3000) })).json();
    if (g.van === van && g.camKet && !k.mu) k.ck = g.camKet;
  } catch { } // mat mang: van dat duoc, bien lai ghi dung la chua nhan cam ket
  k.cho = false; k.xong = true; if (K !== k) return; // da qua van moi
  if (!k.ck) k.hen = setTimeout(() => { if (K === k && S.pha === 'dat') layCamKet(van); }, 2000);
  ve();
}
// Trang /toi doc khoa nay de doi chieu cam ket may nay da thay voi bien lai
function nhoCamKet(k, ai) {
  try {
    const ma = `live:${BAN}:${k.van}:${ai}`, { [ma]: _, ...cu } = JSON.parse(localStorage.getItem('ov_camket')) ?? {};
    localStorage.setItem('ov_camket', JSON.stringify(Object.fromEntries([...Object.entries(cu), [ma, { c: k.ck, h: k.hat }]].slice(-300))));
  } catch { }
}
// Muc tra dang ap may chu gui trong goi 'toi' (live.js), gui kem lenh dat de khong bi tinh o muc chua thay. undefined: chua biet.
// Doi (khuyen mai nap bat dau, het) thi ghi muc moi, KHONG tu gui lai: nguoi choi tu bam. Cu cham dup ngay sau do bo qua
let tyLe, doiLuc = 0;
function nhanTyLe(t) {
  const so = x => x.toLocaleString('vi-VN'), cu = tyLe, cau = t.rieng ? `Tỉ lệ trả thật của bạn ở trò này: khoảng ${so(t.rieng)}%.` : '';
  $('tyLe').hidden = !t.rieng; if (cau) $('tyLe').textContent = cau + ' Chỉ áp cho tài khoản của bạn.';
  tyLe = t.tile; if (cu === undefined || tyLe === undefined || cu === tyLe) return;
  doiLuc = Date.now(); bao(`Tỉ lệ trả vừa đổi. ${cau || (tyLe === null ? '' : `Tỉ lệ trả về lý thuyết của trò này: khoảng ${so(tyLe)}%.`)}`.trim());
}
async function dat(cua) {
  if (Date.now() - doiLuc < 800) return;
  const k = K; if (S.pha !== 'dat' || k.van !== S.van || !k.xong) return;
  if (!k.ck) k.mu = true;
  const ai = uid; // tai khoan luc bam
  if ((S.toi.van === S.van ? S.toi.dat : 0) + muc > khoang[1]) return bao(`Mỗi ván đặt tối đa ${fmt(khoang[1])} chip.`);
  if (await gui('live/dat', { ban: BAN, van: k.van, ma: crypto.randomUUID(), cua: { [cua]: muc }, ...(tyLe !== undefined && { tile: tyLe }), ...(k.ck && { camKet: k.ck, hatKhach: k.hat }) }) && k.ck) nhoCamKet(k, ai);
}
const PHA = { noi: 'Đang nối…', dat: 'Mời đặt cược', khoa: 'Đã khóa cược', mo: 'Mở kết quả', nghi: 'Đang mở ván mới' };
function ve() {
  if (!$('ban')) {
    $('trang').innerHTML = `<div class="card" id="ban"><p><b id="pha"></b> <span id="gio" data-goc></span></p><div class="la"><div><span>Rồng</span><span id="laD"></span></div><div><span>Hổ</span><span id="laT"></span></div></div><div class="cau" id="cau" data-goc></div>
      <div class="ban3">${Object.entries(CUA).map(([k, t]) => `<button data-cua="${k}"><span>${t}</span><small data-goc></small></button>`).join('')}</div>
      <div class="hang">${[10, 100, 1000, 10000].map(n => `<button data-muc="${n}" data-goc>${fmt(n)}</button>`).join('')}<button id="xoa">Xóa cược</button></div>
      <p class="mo" id="hu" hidden></p><details><summary><span>Cam kết ván này</span>: <span id="ckNgan"></span></summary><p class="dong"><b id="ck" data-goc></b></p><p class="mo">Máy chủ đã khóa hạt của ván bằng mã này trước khi bạn đặt.</p><a href="toi" style="display:inline-flex;align-items:center;min-height:40px">Xem biên lai</a></details></div>
      <div class="card"><p><span>Chip ở bàn</span>: <b id="chip" data-goc></b></p><form id="nap" class="hang"><input name="so" type="number" min="10" step="1" required aria-label="Số chip mang vào bàn"><button>Mang chip vào</button><button type="button" id="ve">Mang hết về ví</button></form></div>`;
    document.querySelectorAll('[data-cua]').forEach(b => { b.onclick = () => dat(b.dataset.cua); });
    document.querySelectorAll('[data-muc]').forEach(b => { b.onclick = () => { muc = +b.dataset.muc; ve(); }; });
    $('xoa').onclick = () => gui('live/xoa', { ban: BAN, van: S.van });
    $('nap').onsubmit = e => { e.preventDefault(); chuyen('live/nap', { so: Number(e.target.elements.so.value) }); };
    $('ve').onclick = () => chuyen('live/rut', {});
  }
  $('pha').textContent = PHA[S.pha]; $('laD').innerHTML = la(S.kq?.d); $('laT').innerHTML = la(S.kq?.t); $('chip').textContent = fmt(S.toi.chip);
  if (!dangChuyen) $('ve').disabled = !S.toi.chip; // ban khong con chip thi khong co gi de mang ve
  $('cau').innerHTML = S.cau.slice(-24).map(x => `<i class="${x}">${{ d: 'R', t: 'H', h: '=' }[x]}</i>`).join('');
  document.querySelectorAll('[data-cua]').forEach(b => { b.disabled = S.pha !== 'dat' || K.van !== S.van || !K.xong; b.classList.toggle('thang', S.kq?.win === b.dataset.cua); b.querySelector('small').textContent = S.toi.cua[b.dataset.cua] ? fmt(S.toi.cua[b.dataset.cua]) : ''; });
  $('ck').textContent = K.ck ?? ''; $('ckNgan').toggleAttribute('data-goc', !!K.ck);
  $('ckNgan').textContent = K.ck ? K.ck.slice(0, 12) + '…' : K.xong ? 'Chưa lấy được cam kết. Vẫn đặt được, biên lai sẽ ghi bạn chưa nhận cam kết.' : 'Đang lấy cam kết…';
  document.querySelectorAll('[data-muc]').forEach((b, i) => { const v = nutMuc()[i]; b.hidden = v > khoang[1]; b.dataset.muc = v; b.textContent = fmt(v); b.classList.toggle('main', v === muc); });
}
async function gui(duong, b) { const m = tyLe; try { const t = await api(duong, { uid, ...b }); if (t.van === S.van) S.toi = t; if (m === tyLe) bao(''); ve(); return true; } catch (e) { if (m === tyLe) bao(e.message, true); } } // muc tra doi trong luc cho: giu cau bao muc moi, may chu day goi 'toi' ngay khi tu choi vi lech muc // tra loi cua van cu toi muon thi bo
const viToi = async () => { const s = await api('state'); if (!s.user) throw Object.assign(new Error('Phiên đã hết, hãy đăng nhập lại.'), { status: 401 }); return s; };
// Khoa hai nut trong luc gui: bam hai lan khong mang chip hai lan
let dangChuyen = false;
async function chuyen(duong, b) { dangChuyen = true; const nut = [...document.querySelectorAll('#nap button')]; nut.forEach(x => { x.disabled = true; }); try { const s = await viToi(); const r = await api(duong, { uid: s.user.id, ver: s.ver, ...b }); S.toi.chip = r.live; bao(r.chip < 0 ? 'Đã mang chip vào bàn.' : 'Đã mang chip về ví.'); ve(); } catch (e) { bao(e.message, true); } dangChuyen = false; nut.forEach(x => { x.disabled = x.id === 've' && !S.toi.chip; }); }
function noi() {
  es = new EventSource('/api/live/nghe?ban=' + BAN);
  const nghe = (ten, fn) => es.addEventListener(ten, e => { fn(JSON.parse(e.data)); ve(); }), pha = (p, g) => { S.pha = p; S.van = g.van ?? S.van; S.den = Date.now() + (g.con ?? 0); };
  // No hu cua ban: muc theo van, chi co khi quan tri bat. Van vua xong trung thi bao; van cu luc moi mo trang thi khong
  const hu = h => { if (h === undefined) return; $('hu').hidden = !h; if (h) $('hu').textContent = `Nổ hũ: mỗi ván bạn có đặt có cơ hội 1/${fmt(h.n)} nhận thêm ${fmt(h.x)} lần số chip đã đặt. Máy chủ rút sau kết quả, mỗi người một lượt.`; };
  let daBao;
  const quanSat = n => { $('qsNhan').hidden = !n; }; // dev/quansat.js: nhan "quan tri dang xem", nhu trang ban chung
  nghe('quansat', g => quanSat(g.n));
  nghe('chup', g => { quanSat(0); apKhoang(g.muc); hu(g.hu); pha(g.pha, g); S.kq = g.kq; S.cau = g.cau; layCamKet(S.van); });
  nghe('toi', t => { S.toi = t; uid = t.uid ?? uid; nhanTyLe(t); if (t.khongHu) hu(null); if (t.cu?.hu && daBao !== undefined && daBao !== t.cu.van) bao(`Nổ hũ: bạn nhận thêm ${fmt(t.cu.hu)} chip.`); daBao = t.cu?.van ?? 0; });
  nghe('van', g => { apKhoang(g.muc); hu(g.hu); pha('dat', g); S.kq = null; layCamKet(S.van); });
  nghe('khoa', g => pha('khoa', g)); nghe('mo', g => { pha('mo', g); S.kq = g.kq; S.cau = g.cau; });
  nghe('nghi', g => { apKhoang(g.muc); pha('nghi', g); }); nghe('ngat', () => bao('Ván này bị ngắt, chip đặt đã được hoàn.'));
  es.addEventListener('het', () => { es.close(); quanSat(0); S.pha = 'noi'; ve(); api('nr/vip').then(r => r.vip?.ban ? setTimeout(noi, 3000) : hetHang(true)).catch(loiTrang); }); // may chu dong ban: mat hang, hay phien da het
  // readyState 2: may chu tu choi (qua dong, het phien, mat hang), EventSource khong tu noi lai
  const e0 = es; es.onerror = () => { if (es !== e0) return; S.pha = 'noi'; if ($('ban')) ve(); if (e0.readyState === 2) setTimeout(noiLai, 3000 + Math.random() * 2000); };
}
const noiLai = () => api('nr/vip').then(r => r.vip?.ban ? noi() : hetHang(true)).catch(e => e.status === 401 ? loiTrang(e) : setTimeout(noiLai, 5000 + Math.random() * 5000));
// Khong vao duoc ban rieng: noi ro, va van cho mang chip con o ban ve vi (chip o ban chung mot so voi moi ban Casino Live). mat: vua mat hang luc dang ngoi
async function hetHang(mat) {
  $('trang').innerHTML = `<div class="card">${mat ? '<p>Hạng của bạn đã đổi nên bạn không còn vào được bàn riêng.</p>' : ''}<p>Bàn riêng mở từ hạng Vàng. Bàn Rồng Hổ chung có cùng luật và tỉ lệ trả.</p></div>
    <div class="card" id="conChip" hidden><p><span>Chip ở bàn</span>: <b id="chipCon" data-goc></b></p><p>Chip này vẫn là của bạn. Bấm nút dưới đây để lấy về, hoặc dùng ở các bàn Casino Live chung.</p><p id="choKq" role="status"></p><button id="veVi">Mang hết về ví</button></div>`;
  $('veVi').onclick = async () => { try { const s = await viToi(); await api('live/rut', { uid: s.user.id, ver: s.ver }); bao('Đã mang chip về ví.'); await xem(); } catch (e) { bao(e.message, true); } };
  const xem = async () => {
    const t = (await api('live')).toi ?? { chip: 0, treo: 0 };
    $('conChip').hidden = !t.chip && !t.treo; $('chipCon').textContent = fmt(t.chip); $('veVi').disabled = !t.chip;
    $('choKq').textContent = t.treo ? 'Bạn còn cược đang chờ kết quả. Thắng hay hoàn thì chip về đây khi ván xong.' : '';
    if (t.treo) setTimeout(() => xem().catch(() => {}), 3000);
  };
  await xem();
}
api('nr/vip').then(r => { if (!r.vip?.ban) return hetHang(); ve(); noi(); setInterval(() => { if ($('gio')) $('gio').textContent = S.den > Date.now() ? Math.ceil((S.den - Date.now()) / 1000) + 's' : ''; }, 250); }).catch(loiTrang);
