// Dieu Gap Gio (tien to dv) va Dao Kho Bau (tien to kb). He so tinh bang phan tram (so nguyen)
const dvFmt = m => (m / 100).toFixed(2) + 'x';

// ===================== Dieu Gap Gio =====================
const DV_N = 2 ** 30, DV_K = 8e-5, DV_MIN = 101, DV_MAX = 100000;
// Diem dut C (phan tram): P(C >= m) = 96/m voi moi m tu 101 toi DV_MAX. C = 100 la dut ngay
const dvPoint = u => Math.max(100, Math.min(DV_MAX, Math.floor(96 * DV_N / u)));
const dvMul = ms => Math.min(DV_MAX, Math.floor(100 * Math.exp(DV_K * Math.max(0, ms)) + 1e-9));
// null = con bay. Con thu duoc khi he so <= C, vuot C la day da dut
function dvResolve(g, now) {
  const m = dvMul(now - g.t0);
  if (g.auto && g.auto <= g.c && m >= g.auto) return { win: true, m: g.auto };
  if (m > g.c) return { win: false, m: g.c };
  return m >= DV_MAX ? { win: true, m: DV_MAX } : null;
}
// "Tu thu o x": chuoi nguoi dung go -> phan tram, 0 la tat, -1 la sai
function dvParseAuto(s) {
  s = String(s).trim().replace(',', '.');
  if (!s) return 0;
  const m = Math.round(Number(s) * 100);
  return m >= DV_MIN ? Math.min(DV_MAX, m) : -1;
}
let dvAutoText = '', dvTimer = 0, dvRaf = 0, dvEndAt = -1e9;
function dvStop() { clearInterval(dvTimer); cancelAnimationFrame(dvRaf); dvTimer = dvRaf = 0; }
function dvEnd(g, res) {
  if (g.done) return false;
  const back = res.win ? Math.floor(g.bet * res.m / 100) : 0;
  g.done = true; g.out = res.win ? res.m : 0; g.back = back; dvEndAt = performance.now();
  w.dvHist = [[g.c, g.out], ...(w.dvHist || [])].slice(0, 10);
  settle('dieu', g.bet, back);
  return true;
}
function dvStart(bet, auto, now = Date.now()) {
  if (w.live.dieu && !w.live.dieu.done) return false;
  if (!pay(bet)) return false;
  w.live.dieu = { bet, auto, c: dvPoint(rnd(DV_N) + 1), t0: now }; save();
  return true;
}
// Bam Thu day. Tra ve true neu van vua ket thuc (thang hoac da dut tu truoc)
function dvCash(now = Date.now()) {
  const g = w.live.dieu;
  if (!g || g.done) return false;
  let res = dvResolve(g, now);
  if (!res) { const m = dvMul(now - g.t0); if (m < DV_MIN) return false; res = { win: true, m }; }
  return dvEnd(g, res);
}

// ----- Ve canh troi -----
const dvMix = (a, b, t) => `rgb(${[0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)).join()})`;
const DV_SKY = [[0, [72, 184, 255], [205, 242, 255]], [.7, [78, 108, 224], [255, 190, 130]], [1.5, [62, 38, 146], [240, 98, 130]], [2.6, [10, 8, 52], [62, 34, 120]]];
function dvSkyAt(h) {
  let i = DV_SKY.findIndex(s => s[0] > h);
  if (i < 0) i = DV_SKY.length - 1;
  const a = DV_SKY[Math.max(0, i - 1)], b = DV_SKY[i], t = b[0] > a[0] ? Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))) : 0;
  return [dvMix(a[1], b[1], t), dvMix(a[2], b[2], t)];
}
const dvSeed = i => { const x = Math.sin(i * 91.7 + 4.2) * 43758.5; return x - Math.floor(x); };
function dvCloud(c, x, y, r, alpha) {
  c.globalAlpha = alpha; c.fillStyle = '#fff'; c.beginPath();
  for (const [dx, dy, k] of [[-1.1, .25, .62], [-.35, -.2, .92], [.55, -.05, .8], [1.25, .3, .52], [.1, .35, .9]]) { c.moveTo(x + dx * r + k * r, y + dy * r); c.arc(x + dx * r, y + dy * r, k * r, 0, 7); }
  c.fill(); c.globalAlpha = 1;
}
const DV_ANH = {};
function dvAnh(mood) {
  if (window.VE_PHANG || typeof Image === 'undefined') return null;
  if (!DV_ANH[mood]) { DV_ANH[mood] = new Image(); DV_ANH[mood].onload = () => { if ($('dvSky')) dvDraw(); }; DV_ANH[mood].src = `assets/generated/trong/lop/dv${mood}.webp`; }
  return DV_ANH[mood].naturalWidth ? DV_ANH[mood] : null;
}
function dvKite(c, x, y, s, rot, t, mood) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.lineCap = c.lineJoin = 'round';
  // duoi dieu voi no
  c.strokeStyle = '#ffd23e'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 36);
  for (let i = 1; i <= 16; i++) c.lineTo(-i * 2.6 + Math.sin(t / 160 + i * .6) * 6, 36 + i * 4);
  c.stroke();
  for (let i = 4; i <= 16; i += 4) {
    const bx = -i * 2.6 + Math.sin(t / 160 + i * .6) * 6, by = 36 + i * 4;
    c.fillStyle = i % 8 ? '#2fe08a' : '#ff4d5e'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 8, by - 5); c.lineTo(bx - 8, by + 5); c.closePath(); c.moveTo(bx, by); c.lineTo(bx + 8, by - 5); c.lineTo(bx + 8, by + 5); c.closePath(); c.fill();
  }
  // than dieu 3D, dung tu hinh ve ben duoi; chua tai xong thi ve tay
  const a3 = dvAnh(mood);
  if (a3) { c.drawImage(a3, -66, -69, 132, 132); c.restore(); return; }
  const pts = [[0, -44], [34, -4], [0, 38], [-34, -4]];
  [['#ffc62e', 0, 1], ['#ff4d5e', 1, 2], ['#ffc62e', 2, 3], ['#ff4d5e', 3, 0]].forEach(([col, a, b]) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -4); c.lineTo(...pts[a]); c.lineTo(...pts[b]); c.closePath(); c.fill(); });
  c.strokeStyle = '#3d0b2e'; c.lineWidth = 3; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke();
  // mat
  for (const ex of [-11, 11]) {
    c.fillStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.ellipse(ex, -9, 7, 8, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#2a0a3a'; c.beginPath(); c.arc(ex + 1, -8, mood === 'sad' ? 2.5 : 4.4, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 1, -11, 1.6, 0, 7); c.fill();
  }
  c.fillStyle = '#ff4d7a88'; for (const ex of [-19, 19]) { c.beginPath(); c.ellipse(ex, 3, 4.5, 3, 0, 0, 7); c.fill(); }
  c.fillStyle = '#8a1030'; c.beginPath();
  if (mood === 'sad') c.arc(0, 13, 6, Math.PI, 0); else { c.moveTo(-8, 4); c.quadraticCurveTo(0, 20, 8, 4); }
  c.closePath(); c.fill(); c.stroke(); c.restore();
}
function dvDraw() {
  const cv = $('dvSky'), c = cv && cv.getContext && cv.getContext('2d');
  if (!c || !(cv.clientWidth > 0)) return;
  const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  c.setTransform(d, 0, 0, d, 0, 0);
  const g = w.live.dieu, on = g && !g.done, won = g && g.done && g.out, lost = g && g.done && !g.out;
  const m = !g ? 100 : on ? Math.min(dvMul(Date.now() - g.t0), DV_MAX) : g.out || g.c;
  const t = still() ? 0 : performance.now(), h = Math.log(m / 100), [top, bot] = dvSkyAt(h);
  const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, top); sky.addColorStop(1, bot); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // sao va trang hien dan khi len cao
  const night = Math.min(1, Math.max(0, (h - .9) / 1.4));
  if (night) {
    c.fillStyle = '#fff';
    for (let i = 0; i < 60; i++) { c.globalAlpha = night * (.5 + .5 * Math.sin(t / 500 + i)); const r = i % 9 ? 1.6 : 2.8; c.fillRect(dvSeed(i) * W, dvSeed(i + 99) * H * .85, r, r); }
    c.globalAlpha = night; c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(W * .88, H * .16, 17, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  // may troi xuong khi dieu len cao
  const drift = h * H * .9;
  for (let i = 0; i < 7; i++) {
    const x = ((dvSeed(i + 7) * (W + 160) - t / (60 + i * 9)) % (W + 160) + W + 160) % (W + 160) - 80;
    const y = (dvSeed(i + 31) * H + drift * (.5 + dvSeed(i))) % (H + 60) - 30;
    dvCloud(c, x, y, 12 + dvSeed(i + 5) * 16, (.8 - night * .6) * (i % 2 ? .7 : 1));
  }
  c.strokeStyle = '#2a0a4a'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 3 && night < .8; i++) {
    const x = (t / (22 + i * 7) + dvSeed(i + 50) * W) % (W + 60) - 30, y = H * (.22 + i * .17) + Math.sin(t / 600 + i) * 6, f = Math.sin(t / 110 + i * 2) * 5;
    c.beginPath(); c.moveTo(x - 9, y - f); c.quadraticCurveTo(x - 4, y - 5, x, y); c.quadraticCurveTo(x + 4, y - 5, x + 9, y - f); c.stroke();
  }
  // doi lang
  const gy = H - 26 + drift * .8;
  if (gy < H + 40) {
    c.fillStyle = '#2f9a52'; c.beginPath(); c.moveTo(0, H + 80); c.lineTo(0, gy - 8); c.quadraticCurveTo(W * .2, gy - 34, W * .45, gy); c.quadraticCurveTo(W * .75, gy - 28, W, gy - 6); c.lineTo(W, H + 80); c.fill();
  }
  const x0 = W * .1, y0 = H - 24, p = 1 - Math.exp(-h * 1.3), sway = Math.sin(t / 420) * 4;
  let kx = x0 + 26 + p * (W * .72 - x0 - 26), ky = y0 - 34 - p * (y0 - 34 - H * .3) + (p ? sway : 0);
  const tx = kx, ty = ky, cx = x0 + (tx - x0) * .65, cy = y0;
  // duong bay cong
  if (p > 0) {
    const line = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, tx, ty); };
    const area = c.createLinearGradient(0, ty, 0, y0), rgb = lost ? '255,77,94' : won ? '47,224,138' : '255,210,62';
    area.addColorStop(0, `rgba(${rgb},.3)`); area.addColorStop(1, `rgba(${rgb},0)`);
    line(); c.lineTo(tx, y0); c.closePath(); c.fillStyle = area; c.fill();
    line(); c.strokeStyle = `rgb(${rgb})`; c.lineWidth = 5; c.stroke();
  }
  let rot = .28 + Math.sin(t / 300) * .08, mood = 'happy';
  const s = Math.max(.6, Math.min(1, H / 300));
  c.strokeStyle = '#fff'; c.lineWidth = 1.5;
  if (lost) {
    // day dut: dieu chao xuong
    const f = still() ? 1.6 : Math.min(1.6, (performance.now() - dvEndAt) / 1000);
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + tx) / 2, y0 + 12, x0 + (tx - x0) * (.75 - f * .3), Math.min(y0, ty + (y0 - ty) * (.25 + f * .5))); c.stroke();
    kx = tx + Math.sin(f * 7) * 46 * Math.min(1, f * 2) + f * 16; ky = Math.min(H - 40, ty + f * f * H * .34);
    rot = Math.sin(f * 9) * .9 + f * .8; mood = 'sad';
  } else {
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + kx) / 2 + 10, (y0 + ky) / 2 + 26, kx, ky); c.stroke();
  }
  c.fillStyle = '#c4622d'; c.strokeStyle = '#3d0b2e'; c.lineWidth = 2.5; c.beginPath(); c.arc(x0, y0, 8, 0, 7); c.fill(); c.stroke();
  dvKite(c, kx, ky, s, rot, t, mood);
  // so he so
  const size = Math.round(Math.min(68, W * .15));
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const text = (str, y, px, col) => { c.font = `800 ${px}px "Paytone One","Baloo 2",sans-serif`; c.lineWidth = px / 6; c.strokeStyle = '#2a0a4a'; c.strokeText(str, W * .4, y); c.fillStyle = col; c.fillText(str, W * .4, y); };
  text(dvFmt(m), H * .2, size, lost ? '#ff6d7d' : won ? '#5affaa' : '#ffd23e');
  if (lost || won) text(lost ? 'Đứt dây!' : 'Đã thu dây', H * .2 + size * .8, Math.round(size * .4), '#fff');
}

PLAY.dieu = (msg = '') => {
  dvStop();
  let g = w.live.dieu;
  // Van do: tinh theo gio bat dau da luu truoc khi ve
  if (g && !g.done) {
    const res = dvResolve(g, Date.now());
    if (res) { dvEnd(g, res); queueEnd(); }
  }
  const on = g && !g.done;
  if (!msg) msg = on ? 'Diều đang lên. Thu dây trước khi đứt!' : !g ? 'Chọn mức rồi thả diều' : g.out
    ? `Thu ở ${dvFmt(g.out)}. ${outcome(g.back - g.bet)}. Dây đứt ở ${dvFmt(g.c)}` : `Dây đứt ở ${dvFmt(g.c)}. ${outcome(-g.bet)}`;
  const hist = (w.dvHist || []).map(([c, out]) => `<span class="${out ? 'won' : 'lost'}" title="${out ? 'Thu ở ' + dvFmt(out) : 'Đứt dây'}">${dvFmt(c)}</span>`).join('');
  $('body').innerHTML = `<h2>Diều Gặp Gió</h2>${balance()}<div class="dv-hist" aria-label="10 điểm đứt gần nhất">${hist || '<em>Chưa có ván nào</em>'}</div>
    <canvas id="dvSky" class="dv-sky" role="img" aria-label="Diều bay trên trời"></canvas><p class="msg" aria-live="polite">${msg}</p>
    ${on ? `<p class="dv-auto">${g.auto ? 'Tự thu ở ' + dvFmt(g.auto) : 'Không tự thu'}</p><button class="go alt dv-btn" id="dvTake" disabled>Thu dây</button>`
    : `<label class="dv-auto">Tự thu ở x <input id="dvAuto" type="text" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="tắt" value="${esc(dvAutoText)}"></label>${chipsRow()}<button class="go dv-btn" id="dvFly">Thả diều</button>`}
    <p class="rule">Hệ số bắt đầu 1.00x và tăng dần. Thu dây kịp thì nhận mức đặt nhân hệ số (làm tròn xuống), dây đứt thì mất. Thu được từ ${dvFmt(DV_MIN)}. Cơ hội dây còn tới mốc x là 0,96 / x; có ván đứt ngay ở 1.00x. Trần ${DV_MAX / 100}x. Đóng cửa sổ diều vẫn bay.</p>`;
  if (on) $('dvTake').onclick = () => {
    if (!dvCash()) return;
    const x = w.live.dieu;
    PLAY.dieu(); celebrate(x.back - x.bet, x.bet);
  };
  else {
    onStake(() => PLAY.dieu(msg));
    $('dvAuto').oninput = e => { dvAutoText = e.target.value; };
    $('dvFly').onclick = () => {
      const auto = dvParseAuto(dvAutoText);
      if (auto < 0) return PLAY.dieu(`Ô tự thu cần số từ ${dvFmt(DV_MIN)} trở lên, hoặc để trống`);
      if (!dvStart(stake, auto)) return PLAY.dieu(need);
      window.sfx?.('launch'); PLAY.dieu();
    };
  }
  // Nhip logic chay ca khi tab khuat khong ve duoc
  const tick = () => {
    const x = w.live.dieu;
    if (x && !x.done) {
      const res = dvResolve(x, Date.now());
      if (res) { dvEnd(x, res); if (!res.win) window.sfx?.('snap'); PLAY.dieu(); return celebrate(x.back - x.bet, x.bet); }
      const m = dvMul(Date.now() - x.t0), b = $('dvTake');
      if (b) { b.disabled = m < DV_MIN; b.textContent = `Thu dây · ${fmt(Math.floor(x.bet * m / 100))}`; }
    }
    if (still()) dvDraw();
  };
  const frame = () => { dvRaf = requestAnimationFrame(frame); if (!still()) dvDraw(); };
  dvTimer = setInterval(tick, 80); tick();
  if (!still()) frame();
  setTimeout(dvDraw, 30);
  onLeave = dvStop;
  // Van vua phan dinh luc mo lai: bao thang sau khi cua so da mo
  function queueEnd() { const x = w.live.dieu; setTimeout(() => celebrate(x.back - x.bet, x.bet), 60); }
};

// ===================== Dao Kho Bau =====================
const KB_TRAPS = [1, 3, 5, 10];
const kbC = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
// He so sau k o: 0.96 / P(song k o) = 0.96 * C(25,n) / C(25-k,n), lam tron xuong 2 so le
const kbMul = (n, k) => k ? Math.floor(96 * kbC(25, n) / kbC(25 - k, n)) : 100;
let kbN = 3;
const kbPot = g => Math.floor(g.bet * kbMul(g.n, g.open.length) / 100);
function kbStart(bet, n) {
  if (!KB_TRAPS.includes(n) || (w.live.khobau && !w.live.khobau.done)) return false;
  if (!pay(bet)) return false;
  const all = Array.from({ length: 25 }, (_, i) => i);
  for (let i = 0; i < n; i++) { const j = i + rnd(25 - i); [all[i], all[j]] = [all[j], all[i]]; }
  w.live.khobau = { bet, n, traps: all.slice(0, n), open: [] }; save();
  return true;
}
function kbEnd(g, back) {
  g.done = true; g.back = back; settle('khobau', g.bet, back);
}
function kbCash() {
  const g = w.live.khobau;
  if (!g || g.done || !g.open.length) return false;
  kbEnd(g, kbPot(g));
  return true;
}
// 'gem' | 'trap' | 'all' (mo het o an toan, tu lay) | null (khong hop le)
function kbOpen(i) {
  const g = w.live.khobau;
  if (!g || g.done || !(i >= 0 && i < 25) || g.open.includes(i)) return null;
  if (g.traps.includes(i)) { g.hit = i; kbEnd(g, 0); return 'trap'; }
  g.open.push(i); save();
  if (g.open.length < 25 - g.n) return 'gem';
  kbEnd(g, kbPot(g));
  return 'all';
}

const kbGemArt = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${phu3d('kbngoc') ?? `<circle cx="50" cy="50" r="48" fill="url(#gHalo)"/><g class="kb-gem"><path d="M28 20h44l18 24-40 46-40-46Z" ${rg('#c8fff4', '#0fa8c8')} ${OL}/><path d="M10 44h80M28 20l8 24 14 46 14-46 8-24M36 44l14-24 14 24" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" fill="none" stroke-linejoin="round"/>${gl(34, 32, 4, 8, 40)}</g>${spark(78, 16, 11)}${spark(18, 70, 8)}`}</svg>`;
const kbWhirl = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${phu3d('kbxoay') ?? `<g class="kb-spin"><circle cx="50" cy="50" r="44" ${rg('#7ae8ff', '#1a3ac8')} ${OL}/><path d="M50 50q8-2 7 7t-13 9-15-14 10-22 27-3 14 27-18 30-35 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>${eye(38, 42, 9)}${eye(62, 42, 9, -1)}<path d="M28 27l18 8M72 27l-18 8" stroke="#3d0b2e" stroke-width="5" stroke-linecap="round"/>`}</svg>`;
// Cua du: cua trong bo Bau Cua them long may cau
const kbCrab = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${BC.cua[1]}<path d="M29 18l20 10M71 18l-20 10" stroke="#3d0b2e" stroke-width="5" stroke-linecap="round"/></svg>`;
const kbSand = () => `<svg viewBox="0 0 100 100" aria-hidden="true">${phu3d('kbcat') ?? `<path d="M8 80q20-14 42-4t42-4v20H8Z" fill="#e0a848"/><path d="M52 74q-6-24 4-40" stroke="#8a4a20" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M57 34q-20-18-38-2 22-6 38 2Zm0 0q2-28 30-24-20 6-30 24Zm0 0q24-10 34 12-16-14-34-12Zm0 0q-12 6-14 26-6-20 14-26Z" ${rg('#7dffa0', '#0a7a4a')} stroke="#3d0b2e" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="66" r="3" fill="#fff3c4"/><circle cx="78" cy="62" r="4" fill="#ff9ab0"/>`}</svg>`;
function kbTile(g, i, fresh) {
  const opened = g && g.open.includes(i), trap = g && g.done && g.traps.includes(i), show = g && (opened || g.done);
  const face = !show ? '' : trap ? (g.traps.indexOf(i) % 2 ? kbWhirl() : kbCrab()) : kbGemArt();
  const cls = [show && 'shown', trap && 'trap', show && !opened && 'rest', i === fresh && 'flip', g && g.done && i !== fresh && !opened && 'late', g && g.hit === i && 'boom'].filter(Boolean).join(' ');
  const label = !show ? 'ô chưa lật' : trap ? 'bẫy' : 'ngọc';
  return `<button class="kb-tile ${cls}" data-kb="${i}" style="--d:${(i % 5 + Math.floor(i / 5)) * 45}ms" aria-label="Hàng ${Math.floor(i / 5) + 1} cột ${i % 5 + 1}: ${label}" ${!g || g.done || opened ? 'disabled' : ''}><span><i class="kb-front">${kbSand()}</i><i class="kb-back">${face}</i></span></button>`;
}
PLAY.khobau = (msg = '', fresh = -1) => {
  const g = w.live.khobau, on = g && !g.done, n = on ? g.n : kbN, k = on ? g.open.length : 0;
  if (!msg) msg = on ? (k ? `Đang giữ ${fmt(kbPot(g))} chip (x${(kbMul(n, k) / 100).toFixed(2)})` : 'Lật một ô trên đảo')
    : !g ? 'Chọn số bẫy, chọn mức rồi lên đảo' : g.hit >= 0 ? `Trúng bẫy! ${outcome(-g.bet)}` : `Mang về ${g.open.length} viên ngọc. ${outcome(g.back - g.bet)}`;
  const next = (kbMul(n, k + 1) / 100).toFixed(2);
  $('body').innerHTML = `<h2>Đảo Kho Báu</h2>${balance()}<div class="kb-info"><span>Bẫy <b>${n}</b></span><span>${on ? 'Ô kế tiếp' : 'Ô đầu tiên'} <b>x${next}</b></span></div>
    <div class="kb-board ${g && g.done && g.hit >= 0 && fresh >= 0 ? 'quake' : ''}">${Array.from({ length: 25 }, (_, i) => kbTile(g, i, fresh)).join('')}</div><p class="msg" aria-live="polite">${msg}</p>
    ${on ? `<button class="go alt kb-btn" id="kbTake" ${k ? '' : 'disabled'}>${k ? `Lấy ${fmt(kbPot(g))} chip` : 'Lật ít nhất một ô'}</button>`
    : `<div class="lv" aria-label="Số bẫy">${KB_TRAPS.map(t => `<button data-lv="${t}" aria-pressed="${t === kbN}">${t} bẫy</button>`).join('')}</div>${chipsRow()}<button class="go kb-btn" id="kbGo">Lên đảo</button>`}
    <p class="rule">Đảo có 25 ô, trong đó ${n} ô là bẫy (cua dữ hoặc sóng xoáy), chọn ngẫu nhiên lúc bắt đầu. Mỗi ô ngọc làm hệ số tăng: 0,96 chia cho cơ hội sống sót tới đó, làm tròn xuống. Dừng lúc nào cũng được; trúng bẫy mất mức đặt. Lật hết ô ngọc thì tự lấy thưởng.</p>`;
  if (on) {
    $('kbTake').onclick = () => { if (!kbCash()) return; PLAY.khobau(); celebrate(g.back - g.bet, g.bet); };
    document.querySelectorAll('[data-kb]').forEach(b => b.onclick = () => {
      const i = +b.dataset.kb, r = kbOpen(i);
      if (!r) return;
      PLAY.khobau('', i);
      if (r === 'trap') { window.sfx?.('trap'); celebrate(-g.bet, g.bet); }
      else if (r === 'all') celebrate(g.back - g.bet, g.bet);
      else window.sfx?.('gem', g.open.length);
    });
  } else {
    onStake(() => PLAY.khobau(msg));
    document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { kbN = +b.dataset.lv; PLAY.khobau(); });
    $('kbGo').onclick = () => kbStart(stake, kbN) ? PLAY.khobau() : PLAY.khobau(need);
  }
};

// ===================== O game o sanh (160x160, ten tro che y > 122) =====================
ART.dieu = () => halo(92, 56, 74) +
  puff('<path d="M4 34q2-12 14-10 6-10 18-4 12-2 12 10 8 2 6 8H6Z" fill="#fff"/><path d="M112 104q2-10 13-8 5-9 17-4 12-1 13 10l-2 6h-38Z" fill="#fff"/>') +
  '<path d="M84 98Q62 108 52 92T30 98" stroke="#3d0b2e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M84 98Q62 108 52 92T30 98" stroke="#ffd23e" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  puff('<path d="M66 100l-11-9v16ZM66 100l11-6-2 15ZM44 92 33 85v15ZM44 92l10-7 1 15Z" fill="#2fe08a"/>') +
  `<g transform="translate(94 56) rotate(20)"><g class="wave"><path d="M0-52 42-6H0Z" ${rg('#fff39a', '#ffa400')} ${OL}/><path d="M0-52-42-6H0Z" ${rg('#ff8a94', '#d8102e')} ${OL}/><path d="M0 46-42-6H0Z" ${rg('#fff39a', '#ffa400')} ${OL}/><path d="M0 46 42-6H0Z" ${rg('#ff8a94', '#d8102e')} ${OL}/>${gl(-17, -26, 4, 10, 45)}${eye(-13, -10, 10)}${eye(13, -10, 10, -1)}${smile(0, 8, 11)}${blush(-24, 6)}${blush(24, 6)}</g></g>` +
  // chim se ban dong hanh
  `<g transform="translate(34 62)"><g class="mas"><path class="wing" d="M-14-4Q-32-18-30 4-22 14-10 10Z" ${rg('#c8824a', '#6a3010')} ${OL}/><ellipse rx="19" ry="18" ${rg('#f0b878', '#9a5224')} ${OL}/><ellipse cy="8" rx="12" ry="9" fill="#ffe6c8"/><path d="M-4-18q2-10 10-10-4 4-2 9" ${LINE}/>${eye(-6, -5, 6)}${eye(8, -5, 6, -1)}<path d="M-3 3h10L2 10Z" ${rg('#ffe27a', '#ff8a1f')} ${OL}/></g></g>` +
  coin(20, 112, 11) + coin(142, 80, 9, 18) + spark(24, 20, 9) + spark(146, 34, 8);
ART.khobau = () => halo(80, 58, 78) +
  '<path d="M132 108q-6-44 6-74" stroke="#3d0b2e" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M132 108q-6-44 6-74" stroke="#b2702c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
  `<path d="M139 34q-26-22-46 2 26-10 46-2Zm0 0q4-32 34-24-24 4-34 24Zm0 0q22-6 26 24-10-22-26-24Z" ${rg('#7dffa0', '#0a7a4a')} ${OL}/>` +
  // vet bien
  `<g transform="translate(70 52)"><g class="mas"><path d="M-6-30Q-14-54 2-48 4-60 14-48 28-50 16-28Z" ${rg('#ffe27a', '#ff8a1f')} ${OL}/><path class="wing" d="M-30 6Q-54 10-48 36-30 38-20 26Z" ${rg('#7ab0ff', '#1a3ac8')} ${OL}/><path class="wing" d="M30 6q24 4 18 30-18 2-28-10Z" ${rg('#7ab0ff', '#1a3ac8')} ${OL}/><ellipse rx="34" ry="33" ${rg('#8affb0', '#0a9a5a')} ${OL}/><ellipse cx="-13" cy="0" rx="14" ry="15" fill="#fff6e0"/>${eye(-13, -1, 9)}<path d="M-30-14 34 2" stroke="#170a2a" stroke-width="3"/><ellipse cx="14" cy="-2" rx="10" ry="9" fill="#170a2a" ${OL}/><path d="M-9 10Q4 2 16 12 18 26 4 34 6 24-2 22-10 20-9 10Z" ${rg('#ffd23e', '#f0701a')} ${OL}/><path d="M-34-16Q-30-42 0-42T34-16Q0-28-34-16Z" ${rg('#ff7a8c', '#c8102e')} ${OL}/><circle cy="-30" r="5" fill="#fff"/><circle cx="-18" cy="-27" r="3" fill="#fff"/><circle cx="18" cy="-27" r="3" fill="#fff"/></g></g>` +
  coin(38, 90, 11) + coin(98, 88, 12, 18) + coin(56, 86, 10, 8) +
  puff('<path d="M32 94h80v28q0 5-5 5H37q-5 0-5-5Z" fill="#b2541c"/><path d="M28 90h88v11H28Z" fill="#ffc62e"/><path d="M40 100h9v24h-9ZM95 100h9v24h-9Z" fill="#ffc62e"/><rect x="62" y="94" width="20" height="21" rx="6" fill="#ffd95e"/>') + '<circle cx="72" cy="102" r="3.5" fill="#5a2400"/><path d="M72 103v7" stroke="#5a2400" stroke-width="3"/>' +
  `<path d="M18 104l8-10h16l8 10-16 18Z" ${rg('#c8fff4', '#0fa8c8')} ${OL}/><path d="M104 108l6-8h12l6 8-12 14Z" ${rg('#ffc4ec', '#c02aa0')} ${OL}/>` + bcAt('cua', 116, 90, 40) + spark(22, 28, 10) + spark(118, 62, 8) + spark(34, 112, 6);
