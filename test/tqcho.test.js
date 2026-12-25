const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'g/slot.js'), 'utf8').replace(/\r/g, '');
const ham = src.match(/async function tqCho[\s\S]*?\n}\n/)[0];

test('Tự quay tạm dừng tới khi lưu được, bấm Dừng thì thôi chờ', async () => {
  const chay = async (chuaLuu, con) => {
    const bao = [], ctx = vm.createContext({ window: { chuaLuu } });
    await vm.runInContext(`${ham};tqCho`, ctx)(con, async () => {}, t => bao.push(t));
    return bao;
  };
  assert.deepStrictEqual(await chay(() => false, () => true), []);
  let n = 3;
  const doi = await chay(() => n-- > 0, () => true);
  assert.strictEqual(doi.length, 2);
  assert.strictEqual(n, -1);
  let lan = 0;
  assert.strictEqual((await chay(() => true, () => ++lan < 3)).length, 1);
});

// Chay chinh g/net.js voi may chu gia; hen gio bam tay
test('chuaLuu: mất mạng hoặc dồn 10 ván thì chờ, lưu được hay máy chủ từ chối thì thôi', async () => {
  const net = fs.readFileSync(path.join(__dirname, '..', 'g/net.js'), 'utf8');
  const nghe = {}, hen = [], el = () => ({ setAttribute() {}, append() {}, showPopover() {}, hidePopover() {}, style: {}, firstChild: {} });
  let tra = null;
  const nghi = () => new Promise(ok => setTimeout(ok, 5));
  const document = { documentElement: { dataset: { api: '' } }, head: el(), body: el(), createElement: el, querySelector: () => ({ firstChild: {} }), addEventListener: (k, f) => { nghe[k] = f; } };
  const ctx = vm.createContext({
    document, $: () => ({ open: false }), views: {}, localStorage: { setItem() {} }, lobby() {}, applyCfg() {}, save() { ctx.onSave(); },
    addEventListener: (k, f) => { nghe[k] = f; }, setInterval() {}, clearTimeout() { hen.length = 0; }, setTimeout: (f, ms) => { if (ms === 1500 || ms === 5000 && /flush/.test(f)) hen.push(f); return 1; },
    fetch: async (u, o) => {
      if (u.includes('state')) return { ok: true, status: 200, json: async () => ({ cfg: {}, user: { id: 1, name: 'a' }, ver: 1, w: { played: 5 } }) };
      if (!tra) throw new Error('mat mang');
      return { ok: tra === 200, status: tra, json: async () => ({ ver: 2, error: 'x' }) };
    },
  });
  ctx.window = ctx;
  vm.runInContext('let w = { played: 0 };' + net, ctx);
  const choi = n => vm.runInContext(`w.played += ${n}; save()`, ctx), gui = async () => { hen.splice(0).forEach(f => f()); await nghi(); };
  assert.strictEqual(ctx.chuaLuu(), false, 'khách không chờ');
  nghe.DOMContentLoaded(); await nghi();
  assert.strictEqual(ctx.chuaLuu(), false);
  tra = 200; choi(9); assert.strictEqual(ctx.chuaLuu(), false);
  choi(1); assert.strictEqual(ctx.chuaLuu(), true, 'dồn 10 ván');
  await gui(); assert.strictEqual(ctx.chuaLuu(), false, 'lưu xong');
  tra = null; choi(1); await gui(); assert.strictEqual(ctx.chuaLuu(), true, 'mất mạng');
  tra = 200; await gui(); assert.strictEqual(ctx.chuaLuu(), false, 'có mạng lại');
  tra = null; choi(1); await gui(); tra = 400; await gui();
  assert.strictEqual(ctx.chuaLuu(), false, 'bị từ chối, không còn lần gửi nào thì không chờ mãi');
  tra = null; choi(1); await gui(); assert.strictEqual(ctx.chuaLuu(), true);
  tra = 200; nghe.pagehide(); await nghi(); assert.strictEqual(ctx.chuaLuu(), false, 'đã gửi lúc rời trang');
});
