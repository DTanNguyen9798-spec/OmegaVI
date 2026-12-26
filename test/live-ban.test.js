// Man trong ban Casino Live (g/live.js): ve du nam ban, o trung sang dung luat may chu; va khong ham nao duoc goi ma khong khai (de vo khi gop nhanh)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { load } = require('./load.js'), { LUAT } = require('../live.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('năm bàn Live: vẽ được mặt bàn, mọi cửa sáng đúng khi và chỉ khi máy chủ trả chip', () => {
  const g = load('g/ban.js', 'g/so.js', 'g/tile.js'), o = {};
  Object.assign(g.ctx, { anhDuong: () => 'x.webp', AbortController, EventSource: class { addEventListener() {} close() {} }, fetch: async () => ({ ok: false, status: 503, json: async () => ({}) }), taiKhoan: { nguoi: () => ({ id: 1, name: 'An' }) }, lay: k => o[k] ??= { innerHTML: '' } });
  g.ctx.document.documentElement = { dataset: { api: '' } };
  g.run('var tab = "game", cat = "all", onlyFav = false, lobby = () => {}, leave = () => {}');
  const ma = doc('g/live.js').replace("$('body').innerHTML = `<div class=\"lvr", "lay('body').innerHTML = `<div class=\"lvr").replace('  function vao(id) {', '  window.thuBan = { vao: id => vao(id), trung, VEO };\n  function vao(id) {');
  assert.match(ma, /thuBan = /); assert.match(ma, /lay\('body'\)/); g.run(ma);
  // Vai ket qua cho moi ban, du ca doi, bo ba, so 0
  const KQ = {
    longho: [{ win: 'd', d: [5, 0], t: [3, 0] }, { win: 't', d: [2, 0], t: [3, 0] }, { win: 'h', d: [3, 0], t: [3, 1] }],
    baccarat: [{ win: 'p', p: [[9, 0], [9, 0]], b: [[2, 0], [5, 0]] }, { win: 't', p: [[4, 0], [4, 1]], b: [[3, 2], [5, 1]] }, { win: 'b', p: [[2, 0], [10, 1], [2, 2]], b: [[4, 0], [3, 1]] }],
    roulette: [{ n: 0 }, { n: 5 }, { n: 36 }], sicbo: [{ d: [1, 2, 3] }, { d: [6, 6, 6] }, { d: [4, 4, 5] }], xocdia: [{ d: [1, 1, 0, 0] }, { d: [1, 1, 1, 1] }, { d: [0, 0, 0, 1] }],
  };
  for (const [id, ds] of Object.entries(KQ)) {
    o.body = { innerHTML: '' };
    try { g.ctx.thuBan.vao(id); } catch (e) { assert.ok(o.body.innerHTML, `${id}: ${e.message}`); } // phan sau mat ban can trang that
    assert.match(o.body.innerHTML, new RegExp(`lv-${id}`)); assert.doesNotMatch(o.body.innerHTML, /undefined|NaN/, id);
    const oCua = [...g.ctx.thuBan.VEO[id]().matchAll(/data-cua="(\w+)"/g)].map(m => m[1]); assert.deepEqual([...new Set(oCua)].sort(), [...LUAT[id].cua].sort(), `${id}: đủ ô mọi cửa`);
    for (const q of ds) for (const k of LUAT[id].cua) assert.equal(!!g.ctx.thuBan.trung(id, k, q), LUAT[id].tra({ [k]: 1000 }, q) > (id === 'longho' && q.win === 'h' || id === 'baccarat' && q.win === 't' ? 1000 : 0), `${id} ${k} ${JSON.stringify(q)}`);
  }
  const hinh = [...doc('g/live.js').matchAll(/\$\{ANHL\}([\w/]+\.webp)/g)].map(m => m[1]); assert.ok(hinh.length); for (const f of hinh) assert.ok(fs.existsSync(path.join(__dirname, '../assets/generated', f)), f);
});

test('hàm có tiền tố của trò (bnX, luX...) gọi ở đâu thì phải có chỗ khai', () => {
  const tep = [...fs.readdirSync(path.join(__dirname, '../g')).filter(f => f.endsWith('.js') && !f.startsWith('ngu')).map(f => 'g/' + f), ...[...doc('index.html').matchAll(/<script src="([\w-]+\.js)"/g)].map(m => m[1])];
  const sach = new Map(tep.map(f => [f, doc(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '').replaceAll('${', '$ ')])), tat = [...sach.values()].join('\n');
  const khai = n => new RegExp(`(?:function|const|let|var)\\s+${n}\\b|[,{(\\[]\\s*(?:async\\s+)?${n}\\s*(?:[=,})(\\]:])|\\b${n}\\s*=(?!=)|window\\.${n}\\b`).test(tat.replace(new RegExp(`[({\\[,]\\s*${n}\\(`, 'g'), m => /^\{/.test(m) ? m : ' '));
  const goi = new Set(); for (const s of sach.values()) for (const m of s.matchAll(/(?<![\w.$'"`-])([a-z]{2}[A-Z]\w*)\(/g)) goi.add(m[1]);
  assert.ok(goi.size > 500); assert.deepEqual([...goi].filter(n => !khai(n)), []);
});
