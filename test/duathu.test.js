const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { nap } = require('../maychoi.js');
const g = load('g/duathu.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));
g.run('const hat = s => { let x = s; return n => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) % n; }; };');

test('tỉ lệ trả từng cửa đếm hết trọng số: đều dưới 100%', () => {
  const ds = J('DT');
  assert.equal(ds.reduce((s, x) => s + x[2], 0), 100);
  // moi gia tri rut dau tien 0..99 cho dung mot con ve nhat
  const co = J(`(() => { const c = {}; for (let v = 0; v < 100; v++) { let dau = true; const t = dtRut(n => { if (dau) { dau = false; return v; } return 0; }); c[t[0]] = (c[t[0]] || 0) + 1; } return c; })()`);
  for (const [k, , p, he] of ds) {
    assert.equal(co[k], p, k);
    const rtp = p * he / 100;
    assert.ok(rtp >= .94 && rtp < 1, `${k} ${rtp}`);
  }
});
test('dặt mọi con bất kỳ mức nào cũng không có lời kỳ vọng', () => {
  const ds = J('DT');
  for (let i = 0; i < 2000; i++) {
    const cua = Object.fromEntries(ds.map(([k]) => [k, 10 * Math.floor(Math.random() * 50)])), dat = Object.values(cua).reduce((a, b) => a + b, 0);
    if (dat) assert.ok(ds.reduce((s, [k, , p, he]) => s + p / 100 * cua[k] * he, 0) < dat);
  }
});
test('thứ hạng đủ sáu con không lặp; mô phỏng khớp trọng số', () => {
  const n = 2e5, dem = J(`(() => { const r = hat(5), c = {}; for (let i = 0; i < ${n}; i++) { const t = dtRut(r); if (new Set(t).size !== 6) return 'sai'; c[t[0]] = (c[t[0]] || 0) + 1; } return c; })()`);
  for (const [k, , p] of J('DT')) assert.ok(Math.abs(dem[k] / n - p / 100) < .006, k);
});
test('đường đua: luôn tiến, qua đích đúng thứ hạng đã chốt', () => {
  assert.equal(g.run(`(() => { for (let ph = 0; ph < 6.3; ph += .1) { let truoc = 0; for (let s = .001; s < 1.1; s += .001) { const p = dtDuong(s, ph); if (p <= truoc) return 'lui ' + ph + ' ' + s; if ((p >= 1) !== (s >= 1 - 1e-9) && Math.abs(s - 1) > .002) return 'dich ' + ph + ' ' + s; truoc = p; } } return 'ok'; })()`), 'ok');
  for (const nhanh of [false, true]) {
    const t = J(`dtGiay(['bo', 'ho', 'huou', 'soi', 'ngua', 'bao'], ${nhanh})`);
    assert.deepEqual(Object.keys(t).sort((a, b) => t[a] - t[b]), ['bo', 'ho', 'huou', 'soi', 'ngua', 'bao']);
  }
});
test('quản trị đổi mức trả từ 85 đến 99%: không cửa nào vượt mức đặt', () => {
  const t = load('g/tile.js', 'g/duathu.js'), goc = t.run('JSON.stringify(DT_HE)');
  for (let p = 85; p <= 99; p += .5) {
    t.run(`TILE.ap({ duathu: ${p} })`);
    for (const [, r] of JSON.parse(t.run('JSON.stringify(TILE.TRO.duathu.cua())'))) assert.ok(r <= p / 100 + 1e-9 && r > p / 100 - .0031, `${p} ${r}`);
  }
  t.run('TILE.ap({})'); assert.equal(t.run('JSON.stringify(DT_HE)'), goc);
});
test('bấm nút thật: chip trừ và trả một lần; đang đua thì khóa, số dư chưa lộ thưởng; đóng giữa chừng chip vẫn đúng', () => {
  const r = JSON.parse(nap()(`JSON.stringify((() => {
    w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100;
    const ds = [], goc = settle, rutCu = dtRut, dienCu = dtDien; settle = (...a) => { ds.push(a); goc(...a); }; dtRut = () => ['bo', 'ho', 'huou', 'soi', 'ngua', 'bao'];
    try {
      dtDien = eval('(' + dienCu.toString().replace('still()', 'false') + ')'); // bat hoat canh
      dtBets = { bo: 100 }; PLAY.duathu(); const nut = $('dtGo').onclick; nut(); nut(); $('dtXoa').onclick();
      const giua = { ban: dtBan, html: $('body').innerHTML, chip: w.chip, n: ds.length };
      onLeave(); PLAY.duathu(); const mo = { ban: dtBan, chip: w.chip, n: ds.length };
      w.chip = 99; dtBets = { bo: 100 }; PLAY.duathu(); $('dtGo').onclick();
      return { ds, giua, mo, thieu: [w.chip, ds.length] };
    } finally { settle = goc; dtRut = rutCu; dtDien = dienCu; dtStop(); dtBets = {}; }
  })())`));
  assert.deepEqual(r.ds, [['duathu', 100, 1920]]);
  assert.equal(r.giua.ban, true); assert.equal(r.giua.chip, 1e6 + 1820); assert.equal(r.giua.n, 1);
  assert.match(r.giua.html, /Chip: <b>999\D?900</);
  assert.deepEqual(r.mo, { ban: false, chip: 1e6 + 1820, n: 1 }); assert.deepEqual(r.thieu, [99, 1]);
});
test('soi.js nhận đúng các mức trả của trò', () => {
  const { soi } = require('../soi.js'), w = x => ({ chip: 1000, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x });
  const thu = tra => soi(w({}), w({ chip: 900 + tra, played: 1, log: [['duathu', tra - 100]] })).map(x => x.ma);
  for (const [, , , he] of J('DT')) assert.deepEqual(thu(Math.round(100 * he)), [], String(he));
  assert.ok(thu(30000).length);
});
test('nổ hũ khi đang đua: số dư chưa cộng, bàn báo đang diễn, tin và biển thắng đợi đua xong', () => {
  const r = JSON.parse(nap()(`JSON.stringify((() => {
    w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100;
    const hen = [], tin = [], mung = [], rutCu = dtRut, dienCu = dtDien, henCu = setTimeout, rndCu = rnd, timCu = document.querySelector;
    window.noHu = x => tin.push(x.chip); window.celebrate = (...a) => mung.push(a); setTimeout = (f, ms = 0, ...a) => { hen.push([f, a]); return hen.length; };
    document.querySelector = s => s.includes('aria-busy=true') && $('body').innerHTML.includes('aria-busy="true"') ? {} : null;
    const chayHen = () => hen.splice(0).forEach(([f, a]) => f(...a));
    $('body').inert = false; dtRut = () => ['bao', 'ho', 'huou', 'soi', 'ngua', 'bo']; rnd = () => 0;
    try {
      TILE.ap({ duathu: 85, 'hu:duathu': { n: 10, x: 1, bat: true } });
      dtDien = eval('(' + dienCu.toString().replace('still()', 'false') + ')');
      dtBets = { ho: 100 }; PLAY.duathu(); $('dtGo').onclick();
      const ngay = tin.length; chayHen(); chayHen();
      const giua = { html: $('body').innerHTML, chip: w.chip, ngay, mung: mung.length };
      dtXong(); chayHen(); chayHen();
      return { giua, html: $('body').innerHTML, tin, mung };
    } finally { TILE.ap({}); dtRut = rutCu; dtDien = dienCu; setTimeout = henCu; rnd = rndCu; document.querySelector = timCu; delete window.noHu; dtStop(); dtBets = {}; }
  })())`));
  assert.equal(r.giua.chip, 1e6); assert.equal(r.giua.ngay, 0); assert.equal(r.giua.mung, 0);
  assert.match(r.giua.html, /Chip: <b>999\D?900</); assert.match(r.giua.html, /aria-busy="true"/);
  assert.match(r.html, /Chip: <b>1\D?000\D?000</); assert.match(r.html, /aria-busy="false"/);
  assert.deepEqual(r.tin, [100]); assert.ok(r.mung.some(x => x[0] === 100));
});
