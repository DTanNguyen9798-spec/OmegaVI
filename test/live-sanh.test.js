// O ban Live o sanh: giay con nhan cuoc, muc cuoc, loi va tam dong kem thu lai, loc, yeu thich, choi gan day
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { load } = require('./load.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), cho = (ms = 5) => new Promise(r => setTimeout(r, ms));
const BAN = ['longho', 'baccarat', 'roulette', 'sicbo', 'xocdia'];

// Sanh gia: nho phan tu theo ma va bo chon, bam bang chinh ham nghe click cua g/live.js
async function mo({ ban = {}, kho = {}, hong = '', nguoi = { id: 7, name: 'An' }, sua = s => s } = {}) {
  const g = load('g/ban.js', 'g/so.js'), n = { gio: 1000, hoi: 0, kho, loi: null, hen: [], hopTin: { textContent: '' }, nguoi, tin: ban }, pt = {}, nghe = [], nghe2 = {};
  const o = k => pt[k] ??= { innerHTML: '', textContent: '', dataset: {}, style: { removeProperty() {} }, open: false, setAttribute() {}, focus() {}, querySelector: () => n.hopTin, showModal() { this.open = true; }, insertAdjacentHTML(_, h) { n.html = h; o('.lvc-day').innerHTML = ''; } };
  n.o = o;
  Object.assign(g.ctx, {
    AbortController, performance: { now: () => n.gio }, setInterval: (f, ms) => n.hen.push([f, ms]), lay: o,
    fetch: async () => { n.hoi++; if (n.loi === 'mang') throw new TypeError('mat mang'); return { ok: !n.loi, status: n.loi ? 503 : 200, json: async () => n.loi ? { error: n.loi } : { ban: BAN.map(id => ({ id, pha: 'nghi', n: 0, cau: [], ...n.tin[id] })), toi: null } }; },
    localStorage: { getItem: k => { if (hong.includes('doc')) throw new Error('chan'); return n.kho[k] ?? null; }, setItem: (k, v) => { if (hong.includes('ghi')) throw new Error('day'); n.kho[k] = v; } },
    taiKhoan: { nguoi: () => n.nguoi }, EventSource: class { addEventListener() {} close() {} },
  });
  Object.assign(g.ctx.document, { documentElement: { dataset: { api: '' } }, getElementById: o, activeElement: null, querySelector: s => s === '.lvs' ? {} : o(s), addEventListener: (t, f) => { if (t === 'click') nghe.push(f); else if (t === 'input' || t === 'change') nghe2[t] = f; } });
  // vao(): man hinh ban khong thuoc bai nay, thay bang ghi lai ma ban
  n.vao = []; g.ctx.vaoThu = id => n.vao.push(id);
  g.run('var tab = "game", cat = "all", onlyFav = false, lobby = () => {}, leave = () => {}');
  g.run(sua(doc('g/live.js')).replaceAll("$('", "lay('").replace('  function vao(id) {', '  function vao(id) { return vaoThu(id);'));
  n.bam = async (k, v = '') => { const b = { dataset: { [k]: v }, isConnected: true, setAttribute(t, x) { this[t] = x; }, closest: () => o('body') }; nghe[0]({ target: { closest: () => b } }); await cho(); return b; };
  n.go = v => nghe2.input({ target: { id: 'lvTim', value: v } });
  n.muc = v => nghe2.change({ target: { id: 'lvMuc', value: String(v) } });
  n.day = () => n.cac(n.o('.lvc-day').innerHTML);
  n.sua = null;
  n.ve = async () => { g.run('lobby()'); await cho(); g.run('lobby()'); return n.html; };
  n.cac = (h = n.html) => [...h.matchAll(/data-lvo="(\w+)"/g)].map(x => x[1]);
  n.thu = (h, thuoc, id) => new RegExp(`data-${thuoc}="${id}"[^>]*>(.*?)</`).exec(h)[1];
  await n.ve(); return n;
}

test('muc cuoc tren o dung bang muc may chu nhan', async () => {
  const g = doc('g/live.js').match(/DATL = \[(\S+), (\S+)\]/).slice(1).map(Number), m = doc('live.js');
  assert.deepEqual(g, [Number(m.match(/IT_NHAT = (\w+)/)[1]), Number(m.match(/TOI_DA = (\w+)/)[1])]);
  const n = await mo(), muc = [...n.html.matchAll(/data-lvo="(\w+)"[\s\S]*?class="lvc-muc">([^<]*)</g)].map(x => x[1] + ':' + x[2]);
  assert.deepEqual(muc, ['longho:1000 - 10tr chip', 'baccarat:10k - 1tỷ chip', 'roulette:100 - 1tr chip', 'sicbo:100 - 500k chip', 'xocdia:10 - 100k chip']);
});

test('giay con nhan cuoc: dem theo con cua may chu, het gio thi bao dang mo; may chu khong gui thi de trong', async () => {
  const n = await mo({ ban: { longho: { pha: 'dat', n: 2, con: 9400 }, baccarat: { pha: 'khoa', n: 1, con: 800 }, roulette: { pha: 'dat', n: 3 }, sicbo: { pha: 'dat', n: 0, con: 9000 }, xocdia: { pha: 'mo', n: 1, con: 3000 } } });
  const gio = async () => { const h = await n.ve(); return BAN.map(id => n.thu(h, 'lvg', id)); };
  assert.deepEqual(await gio(), ['10s', 'Đang mở', '', '', 'Đang mở']);
  n.gio += 5000; assert.deepEqual(await gio(), ['5s', 'Đang mở', '', '', '']);
  n.gio += 5000; assert.equal((await gio())[0], 'Đang mở');
});

test('khong tang yeu cau mang: ve lai sanh, loc, danh dau khong hoi them; nhip hoi van 12 giay', async () => {
  const n = await mo(); assert.equal(n.hoi, 1);
  await n.ve(); await n.bam('lvloc', 'bai'); await n.bam('lvsao', 'longho'); assert.equal(n.hoi, 1);
  const s = doc('g/live.js'); assert.match(s, /hoi\(\); \}, 12000\)/); assert.equal(s.match(/goi\(''\)/g).length, 1);
});

test('mat mang va may chu bao loi: noi ro, co nut thu lai, noi lai thi het bao', async () => {
  const n = await mo({ ban: { longho: { pha: 'dat', n: 2, con: 9000 } } }); assert.doesNotMatch(n.html, /data-lvthu/);
  n.loi = 'mang'; await n.bam('lvthu');
  assert.match(n.o('lvLoi').innerHTML, /Không nối được máy chủ.*data-lvthu>Thử lại/);
  let h = await n.ve(); assert.equal(n.thu(h, 'lvt', 'longho'), 'Mất kết nối'); assert.equal(n.thu(h, 'lvg', 'longho'), '', 'mat mang thi khong dem tiep'); assert.match(h, /lvc-o xam"/);
  n.loi = 'Máy chủ đang bận'; await n.bam('lvthu'); assert.match(n.o('lvLoi').innerHTML, /Máy chủ đang bận/);
  n.loi = null; await n.bam('lvthu'); assert.equal(n.o('lvLoi').innerHTML, '');
  h = await n.ve(); assert.equal(n.thu(h, 'lvt', 'longho'), '2 người đang ngồi');
});

test('ban tam dong: khong vao duoc, thu lai khi da mo thi vao', async () => {
  const n = await mo({ ban: { sicbo: { pha: 'dong' } } });
  assert.equal(n.thu(n.html, 'lvt', 'sicbo'), 'Tạm đóng'); assert.match(n.html, /lvc-o xam khoa" data-lvo="sicbo"/);
  await n.bam('live', 'sicbo'); assert.match(n.o('body').innerHTML, /đang tạm đóng.*data-lvthu="sicbo"/); assert.deepEqual(n.vao, []);
  await n.bam('lvthu', 'sicbo'); assert.deepEqual(n.vao, []);
  n.loi = 'mang'; await n.bam('lvthu', 'sicbo'); assert.equal(n.hopTin.textContent, 'Không nối được máy chủ'); assert.deepEqual(n.vao, []);
  n.loi = null; n.tin = {}; await n.bam('lvthu', 'sicbo'); assert.deepEqual(n.vao, ['sicbo']);
});

test('loc theo loai: moi ban thuoc dung mot loai, vien loc giu khi ve lai sanh', async () => {
  const n = await mo(), l = [];
  for (const k of ['bai', 'xuc', 'banh']) { await n.bam('lvloc', k); await n.ve(); assert.match(n.html, new RegExp(`data-lvloc="${k}" aria-pressed="true"`)); l.push(...n.cac()); }
  assert.deepEqual(l.sort(), [...BAN].sort()); await n.bam('lvloc', 'all'); await n.ve(); assert.deepEqual(n.cac(), BAN);
});

test('yeu thich, choi gan day: nho o may nay, rieng tung tai khoan, ban vua vao dung dau', async () => {
  const n = await mo(); await n.bam('lvloc', 'yeu'); assert.match(n.o('.lvc-day').innerHTML, /Chưa có bàn nào/);
  assert.equal((await n.bam('lvsao', 'xocdia'))['aria-pressed'], true); await n.bam('lvsao', 'baccarat'); await n.bam('lvsao', 'xocdia');
  for (const id of ['longho', 'sicbo', 'longho', 'roulette', 'longho']) await n.bam('live', id);
  const m = await mo({ kho: n.kho }); await m.bam('lvloc', 'yeu'); await m.ve(); assert.deepEqual(m.cac(), ['baccarat']); assert.match(m.html, /data-lvsao="baccarat"[^>]*aria-pressed="true"/);
  await m.bam('lvloc', 'gan'); await m.ve(); assert.deepEqual(m.cac(), ['longho', 'roulette', 'sicbo']);
  m.nguoi = { id: 8, name: 'Ba' }; await m.ve(); assert.deepEqual(m.cac(), []); assert.match(m.html, /Bạn chưa vào bàn nào/);
});

test('localStorage bi chan, day hay co du lieu hong: sanh van chay, van nho trong lan mo nay', async () => {
  for (const hong of ['docghi', 'ghi']) {
    const n = await mo({ hong }); await n.bam('lvsao', 'sicbo'); await n.bam('live', 'longho');
    await n.bam('lvloc', 'yeu'); await n.ve(); assert.deepEqual(n.cac(), ['sicbo'], hong);
    await n.bam('lvloc', 'gan'); await n.ve(); assert.deepEqual(n.cac(), ['longho'], hong);
  }
  for (const v of ['{', 'null', '[]', '5', '{"7":null}', '{"7":{"yeu":"x","gan":["la","constructor",null,"longho","longho"]}}']) {
    const n = await mo({ kho: { omegavi_live: v } }); assert.equal(n.cac().length, 5, v);
    await n.bam('lvsao', 'sicbo'); await n.bam('lvloc', 'yeu'); await n.ve(); assert.deepEqual(n.cac(), ['sicbo'], v);
  }
});

test('tim ban: khong can dau, hoa thuong, khoang trang; hop voi vien loc va yeu thich; giu khi ve lai', async () => {
  const n = await mo();
  for (const [q, l] of [['rong ho', ['longho']], ['RỒNG', ['longho']], ['xocdia', ['xocdia']], ['  Xoc  Dia ', ['xocdia']], ['c', ['baccarat', 'sicbo', 'xocdia']], ['', BAN]]) { n.go(q); assert.deepEqual(n.day(), l, q); }
  n.go('c'); await n.bam('lvloc', 'xuc'); assert.deepEqual(n.day(), ['sicbo', 'xocdia']);
  await n.ve(); assert.deepEqual(n.cac(), ['sicbo', 'xocdia']); assert.match(n.html, /id="lvTim" value="c"/);
  await n.bam('lvsao', 'sicbo'); await n.bam('lvloc', 'yeu'); assert.deepEqual(n.day(), ['sicbo']);
  n.go('rong'); assert.match(n.o('.lvc-day').innerHTML, /Không có bàn nào khớp.*data-lvbo/);
  await n.bam('lvbo'); assert.deepEqual(n.day(), ['sicbo']); assert.equal(n.o('lvTim').value, '');
  await n.bam('lvsao', 'sicbo'); n.go('rong'); assert.match(n.o('.lvc-day').innerHTML, /Chưa có bàn nào/);
  assert.equal(n.hoi, 1, 'tim va loc khong hoi may chu');
  n.go('"><img>'); await n.ve(); assert.match(n.html, /value="&#34;&#62;&#60;img&#62;"/);
});

test('moi ban cung mot khoang muc thi an o loc muc', async () => {
  const n = await mo({ sua: s => s.replace(/muc: \[[^\]]*\], /g, '') }); assert.match(n.html, /id="lvTim"/); assert.doesNotMatch(n.html, /lvMuc|Mọi mức cược/);
});

test('loc theo muc cuoc: ban nhan muc do moi hien, hop voi tim va loai, giu khi ve lai', async () => {
  const n = await mo({ sua: s => s.replace('muc: [1000, 1e7], ', 'muc: [1000, 5000], ') });
  n.muc(100); assert.deepEqual(n.day(), ['roulette', 'sicbo', 'xocdia']);
  n.muc(1000); assert.deepEqual(n.day(), ['longho', 'roulette', 'sicbo', 'xocdia']);
  assert.match(n.html, /id="lvMuc"/);
  n.muc(10000); await n.bam('lvloc', 'bai'); assert.deepEqual(n.day(), ['baccarat']);
  await n.ve(); assert.deepEqual(n.cac(), ['baccarat']); assert.match(n.html, /value="10000" selected/);
  n.go('rong'); assert.match(n.o('.lvc-day').innerHTML, /data-lvbo/);
  await n.bam('lvbo'); assert.deepEqual(n.day(), ['longho', 'baccarat']); assert.equal(n.o('lvMuc').value, '0');
});

test('muc cuoc tung ban khop giua may chu va giao dien', () => {
  const m = doc('live.js'), g = doc('g/live.js');
  const may = new Function(`return ${m.match(/const MUC_BAN = (\{[^;]*\});/)[1]}`)();
  const giao = Object.fromEntries([...g.matchAll(/(\w+): \{ ten: '[^']*', mau: '[^']*', muc: (\[[^\]]*\]),/g)].map(x => [x[1], new Function(`return ${x[2]}`)()]));
  assert.deepEqual(Object.keys(giao).sort(), Object.keys(may).sort());
  for (const k of Object.keys(may)) assert.deepEqual(giao[k], may[k], k);
});
