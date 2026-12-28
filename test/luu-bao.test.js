// Khoang ngay nguoc phai bao loi va giu nguyen trang; bam luu xong phai co cau bao (chi DEV)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { xoa } = require('./win.js'), { setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), MK = 'mat-khau-thu-1';
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), cho = () => new Promise(r => setTimeout(r, 5));

test('cửa hàng, báo cáo hỗ trợ: ngày cuối trước ngày đầu thì từ chối, cùng ngày hay chỉ một đầu thì được', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-')), app = taoDev({ dir }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); xoa(dir); });
  const o = `http://127.0.0.1:${app.server.address().port}`; let ck = ''; await setAdmin(app, 'quan_ly', MK);
  const goi = async (p, b) => { const r = await fetch(`${o}/api/admin/${p}`, { method: b ? 'POST' : 'GET', headers: { cookie: ck, origin: o, 'content-type': 'application/json' }, body: b && JSON.stringify(b) }); ck = r.headers.getSetCookie()[0]?.split(';')[0] ?? ck; return { st: r.status, j: await r.json() }; };
  assert.equal((await goi('login', { name: 'quan_ly', pass: MK })).st, 200);
  for (const p of ['ch', 'ht/baocao']) {
    const r = await goi(`${p}?tu=2026-12-20&den=2026-12-10`); assert.equal(r.st, 400, p); assert.equal(r.j.error, 'Ngày kết thúc phải từ ngày bắt đầu.');
    for (const q of ['tu=2026-12-10&den=2026-12-10', 'den=2026-01-01', 'tu=2026-01-01', '']) assert.equal((await goi(`${p}?${q}`)).st, 200, `${p} ${q}`); // chi dat ngay cuoi da lau: khong bao oan
  }
});

// Trang gia: form nho onsubmit, api tra loi theo duong
function trang(f, tra) {
  const o = {}, bao = [], hong = [], lay = id => o[id] ??= {}, dl = {};
  const c = { $: lay, document: { querySelectorAll: () => [], getElementById: lay }, URLSearchParams, bao: (m, loi) => bao.push([m, !!loi]), loiTrang: e => hong.push(e.message), giuChu: () => () => {}, esc: String, fmt: String, usd: String, gio: String, bang: () => '',
    FormData: class { constructor() { return Object.entries(dl); } }, api: async p => { const r = tra(p); if (r instanceof Error) throw r; return r; } };
  vm.runInNewContext(`${doc(f)};globalThis.moBc = () => { tab = 'bc'; return tai(); }`, c);
  return { o, bao, hong, dl, c };
}
const nguoc = p => /tu=2026-12-20/.test(p) ? Object.assign(new Error('Ngày kết thúc phải từ ngày bắt đầu.'), { status: 400 }) : null;
test('qt-cuahang, qt-hotro: lọc sai ngày thì báo lỗi, không thay trang; lọc lại đúng thì xóa câu lỗi', async () => {
  const tong = {}, ch = { tong, ttTen: {}, doiSoat: {}, don: [], ly: {}, theoGoi: [], theoNgay: [], khoa: [], goi: [] }, ht = { theoLoai: [], theoMuc: [], theoNguoi: [], theoNgay: [], traDungHan: null, tienTrong1Ngay: null, moLai: null, gioTraDau: null, gioXong: null, sao: null };
  for (const [f, form, d] of [['qt-cuahang.js', 'loc', ch], ['qt-hotro.js', 'ky', ht]]) {
    const goi = [], x = trang(f, p => { goi.push(p); return p === 'admin/me' ? {} : nguoc(p) ?? d; }); await cho(); if (form === 'ky') { x.hong.length = 0; await x.c.moBc(); }
    assert.deepEqual(x.hong, [], f); const loc = async v => { for (const k in x.dl) delete x.dl[k]; Object.assign(x.dl, v); x.o[form].onsubmit({ preventDefault() {}, target: {} }); await cho(); };
    const o = x.o[form === 'ky' ? 'noi' : 'trang'], cu = o.innerHTML; await loc({ tu: '2026-12-20', den: '2026-12-10' });
    assert.deepEqual(x.bao.at(-1), ['Ngày kết thúc phải từ ngày bắt đầu.', true], f); assert.deepEqual(x.hong, [], f); assert.equal(o.innerHTML, cu, f);
    await loc({ tu: '2026-12-01' }); assert.deepEqual(x.bao.at(-1), ['', false], f); assert.match(goi.at(-1), /tu=2026-12-01/);
  }
});

test('Cấp máy: lưu xong có câu báo; lỗi thì báo và vẽ lại mức đang lưu; gõ chữ vào số ván vẫn được trả lời', async () => {
  const nghe = {}, note = [], goi = []; let hong = false, go = '300', ve = 0; const mc = { set innerHTML(_) { ve++; } }, d = { ten: [], tro: [] };
  const c = { pages: {}, clearTimeout, setTimeout: () => 0, esc: String, table: () => '', confirm: () => true, prompt: () => go, note: (m, loi) => note.push([m, !!loi]), api: async (p, b) => { goi.push([p, b]); if (b && hong) throw new Error('lỗi thử'); return d; },
    document: { createElement: () => ({ dataset: {} }), querySelector: () => ({ append() {} }), querySelectorAll: () => [{ value: '2' }], getElementById: () => mc, addEventListener: (k, f) => { nghe[k] = f; } } };
  vm.runInNewContext(doc('dev/maycap-quantri.js'), c);
  const bam = async ds => { nghe.click({ target: { closest: () => ({ dataset: ds }) } }); await cho(); }, doi = async () => { nghe.change({ target: { dataset: { mcghe: 'tienlen' } } }); await cho(); };
  await doi(); assert.deepEqual(note.at(-1), ['Đã lưu. Có hiệu lực từ ván sau.', false]);
  hong = true; ve = 0; await doi(); assert.deepEqual(note.at(-1), ['lỗi thử', true]); assert.equal(ve, 1); assert.equal(goi.at(-1)[0], 'maycap'); hong = false;
  await bam({ mchoc: 'tienlen', cap: '2' }); assert.equal(goi.at(-1)[1].van, 300); assert.equal(note.at(-1)[0], 'Đã bắt đầu tự đấu.'); await bam({ mclai: 'tienlen' }); assert.equal(note.at(-1)[0], 'Đã đặt lại việc học.');
  go = 'abc'; await bam({ mchoc: 'tienlen', cap: '2' }); assert.equal(goi.at(-1)[0], 'maycap/hoc'); const n = goi.length; go = null; await bam({ mchoc: 'tienlen', cap: '2' }); assert.equal(goi.length, n, 'bấm Hủy thì không gửi');
});
