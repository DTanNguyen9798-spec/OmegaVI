// Chuyen dong: nen troi dem, man cho ket qua trong ban choi, mua xu khi thang
// Chi theo nut "Giam chuyen dong" trong Tinh nang, khong theo cai dat he dieu hanh
const still = () => w.calm;
const rand = (a, b) => a + Math.random() * (b - a); // chi dung cho hinh, khong dung cho ket qua

// ===== Nen: sao, den troi, phao hoa =====
const sky = $('sky'), sc = sky.getContext('2d');
let SW, SH, stars = [], lamps = [], sparks = [], nextBoom = 0, prev = 0, drawn = false;
function sizeSky() {
  const d = Math.min(devicePixelRatio, DH.cfg().dprNen);
  SW = innerWidth; SH = innerHeight; sky.width = SW * d; sky.height = SH * d; sc.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({ length: 90 }, () => [rand(0, SW), rand(0, SH * .6), rand(.5, 1.8), rand(0, 6)]);
  lamps = Array.from({ length: Math.min(16, 6 + SW / 90 | 0) }, () => ({ x: rand(0, SW), y: rand(0, SH), k: rand(.35, 1), p: rand(0, 6) }));
  drawn = false;
}
// Quang den ve san mot lan, moi khung chi chep lai
const quang = document.createElement('canvas'); quang.width = quang.height = 128;
{ const q = quang.getContext('2d'), g = q.createRadialGradient(64, 64, 1, 64, 64, 64); g.addColorStop(0, 'rgba(255,190,80,1)'); g.addColorStop(1, 'rgba(255,120,40,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }
function lamp({ x, y, k, p }, t) {
  x += Math.sin(t / 1800 + p) * 18; const r = 17 * k;
  sc.globalAlpha = .75 * k; sc.drawImage(quang, x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8); sc.globalAlpha = 1;
  sc.fillStyle = `rgba(255,${150 + 40 * Math.sin(t / 300 + p) | 0},70,${.5 + .5 * k})`;
  sc.beginPath(); sc.moveTo(x - r * .75, y - r); sc.quadraticCurveTo(x, y - r * 1.5, x + r * .75, y - r); sc.lineTo(x + r * .55, y + r * .8); sc.lineTo(x - r * .55, y + r * .8); sc.fill();
}
function boom() {
  const x = rand(SW * .1, SW * .9), y = rand(SH * .08, SH * .4), hue = rand(0, 360), n = 54;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = rand(60, 190); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(.9, 1.6), t: 0, h: hue + rand(-25, 25) }); }
}
function frame(t) {
  const s = still() || !DH.cfg().nen/*{DEV*/ || document.documentElement.classList.contains('sm')/*LIVE:}*/;
  // Dang mo ban choi, tab an hoac giam chuyen dong thi khong ve lai
  if (document.hidden || $('dlg').open || (s && drawn)) { prev = t; return; }
  const dt = Math.min(.05, (t - prev) / 1000); prev = t; drawn = true;
  sc.clearRect(0, 0, SW, SH);
  for (const [x, y, r, p] of stars) { sc.globalAlpha = .45 + .45 * Math.sin(t / 700 + p); sc.fillStyle = '#fff'; sc.fillRect(x, y, r, r); }
  sc.globalAlpha = 1; sc.globalCompositeOperation = 'lighter';
  if (!s && t > nextBoom) { boom(); nextBoom = t + rand(1400, 3600); }
  sparks = sparks.filter(q => (q.t += dt) < q.life);
  for (const q of sparks) {
    q.vx *= .975; q.vy = q.vy * .975 + 55 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    sc.strokeStyle = `hsla(${q.h},100%,68%,${1 - q.t / q.life})`; sc.lineWidth = 2;
    sc.beginPath(); sc.moveTo(q.x, q.y); sc.lineTo(q.x - q.vx * .06, q.y - q.vy * .06); sc.stroke();
  }
  for (const l of lamps) { l.y -= 22 * l.k * dt; if (l.y < -60) { l.y = SH + 60; l.x = rand(0, SW); } lamp(l, t); }
  sc.globalCompositeOperation = 'source-over';
}
addEventListener('resize', sizeSky); DH.khiDoi(sizeSky); sizeSky(); DH.vong(frame, () => DH.cfg().nen || 4);

// ===== Mua xu trong cua so choi =====
const cv = $('fx'), cc = cv.getContext('2d');
let coins = [], cPrev = 0;
function rain(n) {
  if (still()) return;
  const idle = !coins.length; cv.width = innerWidth; cv.height = innerHeight;
  const cx = innerWidth / 2, cy = innerHeight * .45;
  for (let i = 0; i < n * DH.cfg().hat && coins.length < 200; i++) coins.push({ x: cx + rand(-60, 60), y: cy, vx: rand(-420, 420), vy: rand(-900, -300), r: rand(8, 17), a: rand(0, 6), s: rand(5, 13), d: rand(0, .35) });
  if (idle) { cPrev = performance.now(); DH.vong(rainFrame, () => DH.cfg().tro); }
}
function rainFrame(t) {
  const dt = Math.min(.05, (t - cPrev) / 1000); cPrev = t;
  cc.clearRect(0, 0, cv.width, cv.height);
  coins = coins.filter(c => c.y < cv.height + 30);
  for (const c of coins) {
    if ((c.d -= dt) > 0) continue;
    c.vy += 1500 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.s * dt;
    const k = Math.max(.12, Math.abs(Math.cos(c.a)));
    cc.save(); cc.translate(c.x, c.y); cc.scale(k, 1);
    cc.fillStyle = '#b36200'; cc.beginPath(); cc.arc(0, 1.5, c.r, 0, 7); cc.fill();
    cc.fillStyle = k > .6 ? '#ffe27a' : '#ffb400'; cc.beginPath(); cc.arc(0, 0, c.r, 0, 7); cc.fill();
    cc.strokeStyle = '#d98300'; cc.lineWidth = 2; cc.beginPath(); cc.arc(0, 0, c.r * .65, 0, 7); cc.stroke(); cc.restore();
  }
  return coins.length > 0;
}
// Rung nhe luc ket qua dung. Giam chuyen dong hoac tat Am thanh thi thoi, may khong co ham rung thi bo qua
const rung = () => { if (!still() && w.sound) globalThis.navigator?.vibrate?.(20); };
function celebrate(net, bet = 10) {
  if (net === undefined) return beep(600);
  rung();
  chime(net > 0);
  if (net <= 0) return;
  const big = net >= bet * 8;
  rain(big ? 130 : 36);
  const e = document.createElement('div');
  e.className = 'win' + (big ? ' big' : ''); e.innerHTML = `${big ? '<small>Thắng lớn</small>' : ''}+${fmt(net)}`;
  $('dlg').append(e); setTimeout(() => e.remove(), big ? 2400 : 1500);
}

// ===== Cho ket qua: ban choi da ve ket qua va chot chip, lop "busy" chi che lai trong luc hinh chay =====
let rvT, rvTick;
function stopReveal() {
  clearTimeout(rvT); clearInterval(rvTick);
  $('body').className = ''; $('body').inert = false;
  document.querySelectorAll('.win').forEach(e => e.remove());
}
function reveal(ms, kind, net, bet) {
  stopReveal();
  if (still()) return celebrate(net, bet);
  $('body').className = 'busy ' + kind; $('body').inert = true;
  if (ms > 900) rvTick = setInterval(() => beep(rand(160, 320)), 110);
  rvT = setTimeout(() => { stopReveal(); celebrate(net, bet); }, ms);
}

// ===== Khoi xuc xac 3D. faces[0] la mat ket qua =====
const cube = (faces, label) => `<span class="cube" role="img" aria-label="${label}"><span>${faces.map(f => `<i>${f}</i>`).join('')}</span></span>`;
const dieCube = (n, c, dot) => cube([n, 1, 2, 3, 4, 5, 6].filter((x, i) => !i || x !== n).map(x => dieFace(x, c, dot)), n);
const bcCube = k => cube([k, ...Object.keys(BC).filter(x => x !== k)].map(x => bcIcon(x)), BC[k][0]);
