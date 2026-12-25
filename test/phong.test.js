// Phong chu phat tu may chu minh: du bo chu, dung MIME, giu lau, khong con goi ra ngoai, co trong ca hai goi
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { taoDev } = require('../dev.js'), { TRANG } = require('../tep-live.js');
const ROOT = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), P = 'assets/phong/';
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-')); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })); return d; };
async function mo(t, tao) { const app = tao({ dir: tam(t) }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => app.close()); return (p, h) => fetch(`http://127.0.0.1:${app.server.address().port}/${p}`, { headers: h }); }
const mat = [...doc(P + 'phong.css').matchAll(/@font-face \{([^}]+)\}/g)].map(([, s]) => ({ ten: /font-family: '([^']+)'/.exec(s)[1], nang: /font-weight: ([\d ]+)/.exec(s)[1], tep: /url\(([^)]+)\)/.exec(s)[1], swap: /font-display: swap/.test(s),
  vung: /unicode-range: ([^;]+)/.exec(s)[1].split(/,\s*/).map(x => x.slice(2).split('-').map(y => parseInt(y, 16))).map(([a, b = a]) => [a, b]) }));
const co = (m, ch) => m.vung.some(([a, b]) => a <= ch.codePointAt(0) && ch.codePointAt(0) <= b);

test('phong.css: đủ chữ Việt, La tinh mở rộng, Hindi; không chặn chữ; tệp thật là woff2 và có giấy phép OFL', () => {
  assert.equal(mat.length, 7); assert.ok(mat.every(m => m.swap));
  for (const ch of 'aZ09đĐơƯạếỷỹ₫ăãẽčłşğ×–…') for (const ten of ['Baloo 2', 'Paytone One']) assert.ok(mat.some(m => m.ten === ten && co(m, ch)), `${ten} thiếu ${ch}`);
  for (const ch of 'हिन्दी') assert.ok(mat.some(m => m.ten === 'Baloo 2' && co(m, ch)), ch);
  assert.ok(mat.filter(m => m.ten === 'Baloo 2').every(m => m.nang === '500 800'));
  for (const m of mat) assert.equal(fs.readFileSync(path.join(ROOT, P, m.tep)).subarray(0, 4).toString(), 'wOF2', m.tep);
  const thu = fs.readdirSync(path.join(ROOT, P)); assert.deepEqual(thu.filter(f => f.endsWith('.woff2')).sort(), mat.map(m => m.tep).sort());
  for (const f of ['OFL-baloo2.txt', 'OFL-paytone.txt']) assert.match(doc(P + f), /SIL OPEN FONT LICENSE Version 1\.1/);
  assert.deepEqual(TRANG.filter(f => f.startsWith(P)).sort(), thu.map(f => P + f).sort(), 'tep-live.js phải khai đủ');
});
test('chữ Việt không kéo thêm bộ latin-ext: vùng trùng thì khối đứng sau trong css được chọn', () => {
  const chu = new Set((doc('index.html') + doc('app.js') + 'ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ₫').match(/[\u00c0-\u01ff\u1ea0-\u1ef9\u20ab]/g));
  for (const ten of ['Baloo 2', 'Paytone One']) for (const ch of chu) assert.doesNotMatch(mat.filter(m => m.ten === ten && co(m, ch)).at(-1).tep, /latin-ext/, `${ten} ${ch}`);
});
test('LIVE và DEV phát phông đúng kiểu, giữ một năm; css luôn hỏi lại; CSP không cho ra ngoài', async t => {
  for (const tao of [create, taoDev]) {
    const lay = await mo(t, tao);
    for (const m of mat) {
      const r = await lay(P + m.tep, { 'accept-encoding': 'br, gzip' }), b = Buffer.from(await r.arrayBuffer()); assert.equal(r.status, 200);
      assert.equal(r.headers.get('content-type'), 'font/woff2'); assert.equal(r.headers.get('cache-control'), 'public, max-age=31536000, immutable'); assert.equal(r.headers.get('content-encoding'), null);
      assert.ok(b.equals(fs.readFileSync(path.join(ROOT, P, m.tep))), m.tep);
    }
    const c = await lay(P + 'phong.css'); assert.match(c.headers.get('content-type'), /^text\/css/); assert.equal(c.headers.get('cache-control'), 'no-cache');
    assert.match((await lay(P + 'OFL-baloo2.txt')).headers.get('content-type'), /^text\/plain/); assert.equal((await lay(P + 'khac.woff2')).status, 404);
    const csp = (await lay('')).headers.get('content-security-policy'); assert.match(csp, /font-src 'self'(;|$)/); assert.doesNotMatch(csp, /https?:/);
  }
});
test('không trang nào còn gọi phông ngoài; phong.js nạp không chặn trang', () => {
  for (const d of ['', 'dev/', 'g/']) for (const f of fs.readdirSync(path.join(ROOT, d)).filter(f => /\.(html|css|js)$/.test(f))) {
    const s = doc(d + f); assert.doesNotMatch(s, /fonts\.(googleapis|gstatic)/, d + f);
    if (f.endsWith('.html') && /phong\.js/.test(s)) assert.match(s, /<script src="\/?phong\.js" async><\/script>/, d + f);
  }
  assert.match(doc('dev/index.html'), /phong\.js/);
});
test('gói LIVE và gói tĩnh có đủ phông, y nguyên từng byte', t => {
  for (const goi of ['../dong-goi.js', '../tools/dong-goi-tinh.js']) {
    const ra = path.join(tam(t), 'goi'); require(goi).dongGoi(ra);
    for (const f of fs.readdirSync(path.join(ROOT, P))) assert.ok(fs.readFileSync(path.join(ra, P, f)).equals(fs.readFileSync(path.join(ROOT, P, f))), `${goi} ${f}`);
    assert.equal(fs.readFileSync(path.join(ra, 'phong.js'), 'utf8'), doc('phong.js'));
  }
});
