// Goi DEV tinh (tools/dong-goi-tinh.js): dong duoc, du tep, va may chu gia (dev/may-gia.js) chay dung choi.js cho moi tro.
const { xoaSau } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { dongGoi } = require('../tools/dong-goi-tinh.js');
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'goi-tinh-')); xoaSau(t, d); return d; };

// Trang gia: chi nhung gi may-gia.js hoi o man choi; khung an la mot hop vm rieng
function trang(ra, kho = new Map(), kb = {}) {
  const hop = vm.createContext({ console, performance, structuredClone }); hop.window = hop; hop.eval = vm.runInContext('eval', hop); // trinh duyet co san contentWindow.eval
  hop.document = { createElement: () => ({}), documentElement: { append: s => vm.runInContext(s.textContent, hop) } };
  const XHR = class { open(m, u) { this.u = u; } setRequestHeader() {} send(b) { const p = JSON.parse(b); this.responseText = JSON.stringify(this.u === '/api/dev/lay' && kb[p.tro] ? { kb: kb[p.tro], id: 1 } : {}); } };
  const ctx = vm.createContext({ console, crypto: webcrypto, structuredClone, Response, XMLHttpRequest: XHR, fetch: async () => new Response('{}'), setTimeout: () => 0, DEV_TINH: true,
    localStorage: { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, String(v)) },
    w: { chip: 1e9, live: {}, log: [], played: 0, prog: {} }, CFG: { off: [] }, activePromos: () => [], skTien() {}, save() {}, TILE: { anHu() {} },
    document: { createElement: () => ({ setAttribute() {}, contentWindow: hop }), documentElement: { append() {} } } });
  ctx.window = ctx;
  for (const f of ['dev/luat-goi.js', 'dev/may-gia.js']) vm.runInContext(fs.readFileSync(path.join(ra, f), 'utf8'), ctx, { filename: f });
  return { w: ctx.w, ctx, L: c => vm.runInContext(c, hop), dat: (t, c) => ctx.choiMayChu.dat(t, c) };
}

test('đóng gói: đủ tệp trang gọi, có ảnh, không ghi đè thư mục lạ', t => {
  const ra = path.join(tam(t), 'goi'), { ds } = dongGoi(ra);
  for (const h of ['index.html', 'admin.html']) for (const [, f] of fs.readFileSync(path.join(ra, h), 'utf8').matchAll(/(?:src|href)="(?!https?:)([^"]+\.(?:js|css))"/g)) assert.ok(ds.includes(f), `${h} gọi ${f}`);
  assert.ok(ds.includes('goi-anh1.js'));
  const tr = fs.readFileSync(path.join(ra, 'index.html'), 'utf8'); assert.ok(tr.indexOf('</head>') < tr.indexOf('goi-anh1.js') && tr.indexOf('goi-anh1.js') < tr.indexOf('g/en.js')); // anh goi san nam cuoi than trang, khong chan phan dau; truoc moi tep cua tro
  dongGoi(ra); // goi cu thi ghi de duoc
  const khac = tam(t); fs.writeFileSync(path.join(khac, 'giu.txt'), 'x'); assert.throws(() => dongGoi(khac), /đang có thứ khác/);
});

test('máy chủ giả chạy choi.js cho mọi trò; ví khớp, ván dở còn sau khi tải lại, kịch bản được dùng', async t => {
  const ra = path.join(tam(t), 'goi'); dongGoi(ra);
  const kho = new Map(), g = trang(ra, kho), mot = { muc: 100 };
  const C = { taixiu: { cua: 'tai', muc: 100 }, baucua: { cua: { bau: 100 } }, xocdia: { cua: { chan: 100 } }, longho: { cua: { d: 100 } }, baccarat: { cua: { p: 100 } }, sicbo: { cua: { tai: 100 } }, roulette: { cua: { red: 100 } }, duathu: { cua: { bao: 100 } }, keno: { muc: 100, so: [1, 2, 3] }, thabi: { muc: 100, lv: g.L('Object.keys(TB)[0]') } };
  C.loto = { muc: 100, to: JSON.parse(g.L('JSON.stringify(loTaoTo())')) };
  for (const id of ['poker', 'ruong', 'baicao', 'vongquay', 'thantai', 'khongoc', 'caothe', 'vuontrai', 'denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo']) C[id] = mot;
  const M = { xidach: mot, caothap: mot, hainhip: { muc: 100, cua: 'tai' }, thuyen: { muc: 100, lv: g.L('Object.keys(TV)[0]') }, khobau: { muc: 100, n: g.L('KB_TRAPS[0]') }, pokerdoi: mot, leothap: { muc: 100, lv: g.L('Object.keys(LT)[0]') }, dieu: { muc: 100, auto: 0 }, tienlen: mot, samloc: mot, demla: mot, phom: mot, lieng: mot, maubinh: mot };
  for (const [tro, c] of Object.entries(C)) {
    const truoc = g.w.chip, r = await g.dat(tro, c);
    assert.ok(r.ok, `${tro}: ${r.error}`); assert.equal(g.w.chip, truoc - r.dat + r.tra + (r.hu || 0), tro);
  }
  for (const [tro, c] of Object.entries(M)) { const r = await g.dat(tro, { viec: 'mo', ...c }); assert.ok(r.ok, `${tro}: ${r.error}`); }
  for (const tro of ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap']) {
    const [ti, hu, muc, ca] = JSON.parse(g.L(`luVg = '${tro}'; JSON.stringify([luLoai().map(luChet), TILE.hu['${tro}'] ? { n: TILE.hu['${tro}'].n, x: TILE.hu['${tro}'].x } : null, LU_BETS[0], luLoai()[0].id])`));
    const r = await g.dat(tro, { viec: 'ban', ti, hu, dan: [[muc, ca, 0]] }); assert.ok(r.ok, `${tro}: ${r.error}`);
    assert.ok((await g.dat(tro, { viec: 'keo' })).ok, tro);
  }
  // Tat du 40 tro cua choiTro trong g/choi.js (trong goi la dev/choi.js) deu da thu
  const choiTro = [...fs.readFileSync(path.join(ra, 'dev/choi.js'), 'utf8').match(/window\.choiTro = \[([^\]]+)\]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]);
  assert.deepEqual([...Object.keys(C), ...Object.keys(M), 'luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc', 'khongchien', 'thietgiap'].sort(), choiTro.sort());
  const sai = await g.dat('taixiu', { cua: 'tai', muc: 1 }), chip = g.w.chip; assert.equal(sai.ok, false); assert.equal(g.w.chip, chip);
  // Tai lai trang: van do van o may chu gia
  const g2 = trang(ra, kho); Object.assign(g2.w, JSON.parse(JSON.stringify(g.w)));
  const lai = await g2.dat('caothap', { viec: 'mo', muc: 100 }); assert.equal(lai.kq.lai, 1); assert.equal(g2.w.chip, g.w.chip);
});

test('mức đặt ngoài sảnh quản trị đặt: máy chủ giả từ chối bằng lời của choi.js, không trừ chip', async t => {
  const ra = path.join(tam(t), 'goi'); dongGoi(ra);
  const g = trang(ra);
  g.ctx.CFG.sanh = { poker: JSON.parse(g.L(`JSON.stringify(Object.fromEntries(SANH.poker.map(s => [s.id, s.muc])))`)) };
  const chip = g.w.chip, r = await g.dat('poker', { muc: 1234567 });
  assert.equal(r.status, 400); assert.match(r.error, /không còn trong sảnh/); assert.equal(g.w.chip, chip);
  // Baccarat dung ghepMuc trong khung luat (trinh duyet khong co node:vm)
  g.ctx.CFG.sanh = { baccarat: { chinh: [200, 500] } }; const b = await g.dat('baccarat', { cua: { p: 300 } }); assert.equal(b.status, 400); assert.match(b.error, /không còn trong sảnh/); assert.equal(g.w.chip, chip);
  assert.ok((await g.dat('baccarat', { cua: { p: 700 } })).ok);
});

test('kịch bản đọc cửa đang đặt: tờ Lô Tô của người chơi', async t => {
  const ra = path.join(tam(t), 'goi'); dongGoi(ra);
  const g = trang(ra, new Map(), { loto: 'truot' }), to = JSON.parse(g.L('JSON.stringify(loTaoTo())'));
  const r = await g.dat('loto', { muc: 100, to }); assert.ok(r.ok, r.error); assert.equal(r.kb, 'truot'); assert.equal(r.tra, 0);
  assert.ok(!r.kq.bi.some(n => to.flat().includes(n)));
});

test('Cao Thấp "đoán gì cũng đúng" vẫn đúng ở các bước sau', async t => {
  const ra = path.join(tam(t), 'goi'); dongGoi(ra);
  const g = trang(ra, new Map(), { caothap: 'thang' });
  await g.dat('caothap', { viec: 'mo', muc: 100 });
  for (let i = 0; i < 4; i++) {
    const v = g.w.live.caothap, r = await g.dat('caothap', { viec: i % 2 ? 'thap' : 'cao', van: v.van, buoc: v.buoc });
    assert.ok(r.ok, r.error); assert.equal(g.w.live.caothap.n, i + 1); assert.ok(!g.w.live.caothap.done);
  }
  const v = g.w.live.caothap, chip = g.w.chip, r = await g.dat('caothap', { viec: 'lay', van: v.van, buoc: v.buoc }); // tra chip o lenh sau lenh mo
  assert.ok(r.ok, r.error); assert.ok(r.tra > 0); assert.equal(g.w.chip, chip + r.tra);
});
