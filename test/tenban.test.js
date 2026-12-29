// DEV: ghe bai do may danh khong hien chu "Máy" (dev/tenban.js). LIVE giu nhan cu.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { TRANG, G } = require('../tep-live.js');

// Trang gia du cho tenban.js: mot hop tro voi vai nut chu
function chay(lop, cau, ngu = 'vi') {
  const css = [], nut = cau.map(data => ({ nodeType: 3, data, parentNode: { closest: () => null } }));
  const dlg = { className: lop, contains: () => true }, body = { nodeType: 1, ds: nut };
  const document = { body, head: { appendChild: x => (css.push(x), x) }, createElement: () => ({}), getElementById: () => dlg,
    createTreeWalker: g => { let i = -1; return { nextNode: () => ++i < g.ds.length, get currentNode() { return g.ds[i]; } }; } };
  new Function('document', 'MutationObserver', 'NGU', 'NodeFilter', fs.readFileSync(path.join(__dirname, '../dev/tenban.js'), 'utf8'))(document, class { observe() {} }, ngu, { SHOW_TEXT: 4 });
  return { css: css.map(x => x.textContent).join(''), chu: nut.map(n => n.data) };
}

test('mọi câu có chữ "máy" ở bàn bài đều được đổi, trừ máy chủ, máy tính', () => {
  const nguon = ['g/tienlen.js', 'g/phom.js', 'g/lieng.js', 'g/maubinh.js', 'g/samloc.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
  const cau = nguon.split('\n').filter(l => !/^\s*\/\//.test(l)).flatMap(l => l.replace(/\s\/\/ .*$/, '').match(/[^'`<>]*(?<!\p{L})[Mm]áy(?!\p{L})[^'`<>]*/gu) ?? []);
  assert.ok(cau.length > 8, String(cau.length));
  const r = chay('g-lieng', [...cau, 'Máy chủ đang bận, máy tính của bạn']);
  assert.equal(r.chu.pop(), 'Máy chủ đang bận, máy tính của bạn');
  for (const x of r.chu) assert.doesNotMatch(x, /(?<!\p{L})máy(?!\p{L})/iu, x);
  assert.match(r.css, /\.nhan-may\{display:none/);
  assert.deepEqual(chay('g-phom', ['Máy đang nghĩ nước, đợi một chút.']).chu, ['Đối thủ đang nghĩ nước, đợi một chút.']);
});

test('ngoài bàn bài chỉ đổi câu chung; ngôn ngữ khác không đụng chữ, vẫn ẩn nhãn', () => {
  assert.deepEqual(chay('g-loto', ['Máy quay 6 bóng.', 'Máy rút ngẫu nhiên sau kết quả.']).chu, ['Máy quay 6 bóng.', 'Hệ thống rút ngẫu nhiên sau kết quả.']);
  const r = chay('g-lieng', ['Máy thắng ván'], 'en');
  assert.deepEqual(r.chu, ['Máy thắng ván']); assert.match(r.css, /nhan-may/);
});

test('chỉ DEV nạp tenban.js; bản LIVE giữ nguyên nhãn "Máy"', async t => {
  assert.ok(![...TRANG, ...G].some(f => /tenban|chatbn/.test(f)));
  for (const [tao, co] of [[taoDev, true], [create, false]]) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ten-')), app = tao({ dir });
    t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
    await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
    assert.equal((await (await fetch(g + '/')).text()).includes('/dev/tenban.js'), co);
    assert.equal((await fetch(g + '/dev/tenban.js')).status, co ? 200 : 404);
    assert.match(await (await fetch(g + '/g/phom.js')).text(), /class="nhan-may">Máy</);
  }
});
