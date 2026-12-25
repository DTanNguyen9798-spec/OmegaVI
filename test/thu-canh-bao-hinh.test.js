// Lenh "node server.js --thu-canh-bao" va viec doc kich thuoc hinh WebP khi quan tri tai hinh len
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), { spawn } = require('node:child_process');
const { create, setAdmin } = require('../server.js'), { docHinh } = require('../quantri.js');
const MK = 'mat-khau-thu-1';
const tam = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tcb-')); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })); return d; };

test('--thu-canh-bao: chưa khai URL thì báo tắt; gửi được, gửi hỏng đều nói đúng; không in URL (có khóa) ra màn hình', async t => {
  let ma = 200; const nhan = [], s = http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', () => { nhan.push({ duong: q.url, than: JSON.parse(b) }); r.writeHead(ma); r.end(); }); });
  await new Promise(r => s.listen(0, '127.0.0.1', r)); t.after(() => s.close());
  const dir = tam(t), url = `http://127.0.0.1:${s.address().port}/hook/khoa-bi-mat`;
  const chay = canhBao => new Promise((ok, hong) => {
    const p = spawn(process.execPath, [path.join(__dirname, '..', 'server.js'), '--thu-canh-bao'], { env: { ...process.env, OMEGAVI_DATA: dir, CANH_BAO_URL: canhBao }, timeout: 20000 });
    let out = '', err = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d); p.on('error', hong); p.on('close', status => ok({ status, out, err }));
  });
  let r = await chay(''); assert.equal(r.status, 1); assert.match(r.err, /đang tắt/); assert.equal(nhan.length, 0);
  r = await chay(url); assert.equal(r.status, 0, r.err); assert.match(r.out, /Đã gửi tin thử/); assert.equal(nhan.length, 1);
  assert.equal(nhan[0].duong, '/hook/khoa-bi-mat'); assert.match(nhan[0].than.text, /^\[OmegaVI\] Tin thử\./); assert.ok(!(r.out + r.err).includes('khoa-bi-mat'));
  ma = 500; r = await chay(url); assert.equal(r.status, 1); assert.match(r.err, /Không gửi được tin thử/); assert.doesNotMatch(r.out, /Đã gửi/); assert.ok(!(r.out + r.err).includes('khoa-bi-mat'));
});

// Ba kieu WebP, dung theo dac ta: kich thuoc nam o vi tri va cach ma khac nhau
function webp(kieu, r, c) {
  const b = Buffer.alloc(64); b.write('RIFF', 0); b.writeUInt32LE(56, 4); b.write('WEBP', 8); b.write(kieu, 12); b.writeUInt32LE(44, 16);
  if (kieu === 'VP8X') { b.writeUIntLE(r - 1, 24, 3); b.writeUIntLE(c - 1, 27, 3); }
  if (kieu === 'VP8L') { b[20] = 0x2f; b.writeUInt32LE(((r - 1) | ((c - 1) << 14)) >>> 0, 21); }
  if (kieu === 'VP8 ') { b.set([0x9d, 0x01, 0x2a], 23); b.writeUInt16LE(r, 26); b.writeUInt16LE(c, 28); }
  return b;
}

test('hình WebP: đọc đúng kích thước cả ba kiểu, quá khổ hay quá nhỏ bị từ chối khi tải lên', async t => {
  for (const k of ['VP8X', 'VP8L', 'VP8 ']) assert.deepEqual(docHinh(webp(k, 640, 120)), { kieu: 'image/webp', r: 640, c: 120 }, k);
  assert.equal(docHinh(webp('XXXX', 640, 120)), null);

  const app = create({ dir: tam(t) }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(() => app.close());
  await setAdmin(app, 'sep', MK); const goc = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const goi = async (p, body) => { const r = await fetch(`${goc}/api/admin/${p}`, { method: 'POST', headers: { cookie: ck, origin: goc, 'content-type': 'application/json' }, body: JSON.stringify(body) }), set = r.headers.getSetCookie(); if (set.length) ck = set[0].split(';')[0]; return { st: r.status, j: await r.json() }; };
  assert.equal((await goi('login', { name: 'sep', pass: MK })).st, 200);
  const tai = (k, r, c) => goi('qt/qc/hinh', { data: webp(k, r, c).toString('base64') });
  for (const k of ['VP8X', 'VP8L', 'VP8 ']) {
    for (const [r, c] of [[199, 120], [640, 49], [2401, 120], [640, 2401]]) { const x = await tai(k, r, c); assert.equal(x.st, 400, `${k} ${r}x${c} ${JSON.stringify(x.j)}`); }
    const x = await tai(k, 640, 120); assert.equal(x.st, 200, JSON.stringify(x.j)); assert.deepEqual([x.j.r, x.j.c], [640, 120]);
  }
});
