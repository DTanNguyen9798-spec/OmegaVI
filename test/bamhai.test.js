// Trang quan tri va trang phu (DEV): bam luu hai lan chi gui mot lenh, mat mang thi bao bang tieng Viet
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), cho = () => new Promise(r => setTimeout(r, 5));

// Lay dung ham lam() cua tung trang, chay voi nut gia. Bam nut dang khoa thi trinh duyet khong goi gi
function layLam(f) {
  const m = /^( *)(?:async function lam\(|const lam = async )[\s\S]*?\n\1\}/m.exec(doc(f)); assert.ok(m, `${f}: không thấy lam()`); return m[0];
}
for (const f of ['qt-khuyenmai.js', 'qt-marketing.js', 'qt-cuahang.js', 'qt-vanban.js', 'qt-dautu.js', 'qt-gioithieu.js', 'qt-hotro.js']) test(`${f}: bấm hai lần chỉ gửi một lệnh, lỗi thì mở lại nút`, async () => {
  const nut = { disabled: false }, tatSan = { disabled: true }, bao = []; let gui = 0, tra;
  const goi = () => { gui++; return new Promise((ok, hong) => { tra = { ok, hong }; }); };
  const c = { document: { querySelectorAll: s => [nut, ...(s.includes(':not(:disabled)') ? [] : [tatSan])].filter(b => !b.disabled || !s.includes(':not(:disabled)')) }, api: goi, goi, tai: async () => {}, bao: (t, loi) => bao.push([t, !!loi]) };
  vm.runInNewContext(`${layLam(f)}; globalThis.lam = lam`, c);
  const bam = () => { if (!nut.disabled) f === 'qt-khuyenmai.js' ? c.lam('km/bo', {}, () => 'xong') : c.lam(goi, 'xong'); };
  bam(); bam(); await cho(); assert.equal(gui, 1); tra.hong(new Error('lỗi thử')); await cho();
  assert.deepEqual(bao.at(-1), ['lỗi thử', true]); assert.equal(nut.disabled, false); assert.equal(tatSan.disabled, true, 'nút vốn tắt không tự mở');
  bam(); await cho(); tra.ok({}); await cho(); assert.equal(gui, 2); assert.deepEqual(bao.at(-1), ['xong', false]); assert.equal(nut.disabled, false);
});

test('trang Ván của tôi: mất mạng hay máy chủ trả trang lỗi thì báo tiếng Việt', async () => {
  for (const [fetch, cau] of [[async () => { throw new TypeError('Failed to fetch'); }, 'Mất kết nối máy chủ.'], [async () => ({ ok: false, status: 502, json: async () => JSON.parse('<html>') }), 'Máy chủ đang bận']]) {
    const loi = { textContent: '' }; vm.runInNewContext(doc('dev/toi.js'), { document: { getElementById: () => loi }, fetch, TextEncoder, window: {} }); await cho(); assert.equal(loi.textContent, cau);
  }
});

test('trang Đại lý: tải hỏng thì không để chữ Đang tải nằm mãi', async () => {
  const o = { trang: { textContent: 'Đang tải…' }, bao: { scrollIntoView() {} } };
  vm.runInNewContext(doc('daily-web.js'), { localStorage: { getItem: () => 'du' }, document: { getElementById: id => o[id] }, URLSearchParams, fetch: async () => { throw new Error('x'); } }); await cho();
  assert.equal(o.trang.textContent, ''); assert.equal(o.bao.textContent, 'Mất kết nối máy chủ.');
});
