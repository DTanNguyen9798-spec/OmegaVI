// Hop tu khai du 18 tuoi (app.js): chay dung ma app.js voi DOM gia nho; hanh vi trinh duyet that (Esc, tieu diem) kiem bang Chromium
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), HTML = doc('index.html');

// kho: Map, hay 'chan' (moi lan dung localStorage deu nem loi)
function trang(kho = new Map()) {
  const els = {}, nghe = { cua: {}, tai: {} }, goi = [];
  const El = class {
    constructor(id) { Object.assign(this, { id, dataset: {}, style: { setProperty() {}, removeProperty() {} }, hidden: false, open: false, ds: {}, tt: {}, innerHTML: '', className: '', classList: { toggle() {} } }); }
    showModal() { assert.ok(!this.open); this.open = true; }
    close() { if (this.open) { this.open = false; this.ban('close'); this.onclose?.(); } }
    addEventListener(k, f) { (this.ds[k] ||= []).push(f); }
    ban(k, e = {}) { (this.ds[k] || []).forEach(f => f(e)); }
    setAttribute(k, v) { this.tt[k] = v; }
    focus() { ctx.tieuDiem = this.id; }
    querySelectorAll() { return []; }
    closest() { return null; }
  };
  const $ = id => els[id] ||= new El(id), them = o => (k, f) => (o[k] ||= []).push(f), chan = () => { throw new Error('SecurityError'); };
  const ctx = vm.createContext({ console, structuredClone, setInterval: () => 0, clearInterval() {}, setTimeout: () => 0, NGU: 'vi', NGU_DS: [['vi', 'Tiếng Việt']], doiNgu() {},
    localStorage: kho === 'chan' ? { getItem: chan, setItem: chan, removeItem: chan } : { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, String(v)), removeItem: k => kho.delete(k) },
    fetch: (...a) => { goi.push(a); return new Promise(() => {}); }, addEventListener: them(nghe.cua), removeEventListener: (k, f) => { nghe.cua[k] = (nghe.cua[k] || []).filter(x => x !== f); },
    document: { getElementById: $, addEventListener: them(nghe.tai), querySelectorAll: () => [], body: { classList: { toggle() {} } } } });
  ctx.window = ctx;
  vm.runInContext(doc('config.js').replace('localStorage.getItem', '(() => null)') + '\n' + doc('app.js'), ctx);
  vm.runInContext('stopReveal = beep = () => {}; anh3d = () => ""; WIDE = ""; ART = {}; PLAY.taixiu = () => { window.daMo = (window.daMo || 0) + 1; };', ctx);
  const bam = dataset => { // nhu trinh duyet: window (bat truoc) roi moi toi document
    const nut = { dataset, closest: s => s === 'button' || (s === '[data-tuoi]' && 'tuoi' in dataset) ? nut : null }; let dung = false;
    const e = { type: 'click', target: nut, stopPropagation() { dung = true; }, preventDefault() {} };
    for (const f of [...nghe.cua.click || []]) f(e);
    if (!dung) for (const f of nghe.tai.click) f(e);
    return dung;
  };
  return { $, bam, goi, ctx, run: c => vm.runInContext(c, ctx), xong: () => nghe.tai.DOMContentLoaded.forEach(f => f({})) };
}

test('chưa trả lời: hộp hiện, không mở được trò, hộp khác hay nhận quà bằng đường nào', () => {
  const kho = new Map(), t = trang(kho); assert.ok(t.$('tuoi').open); assert.equal(t.ctx.tieuDiem, 'tuoiHoiT');
  t.run("play('taixiu')"); assert.ok(t.bam({ game: 'taixiu' })); assert.ok(t.bam({ open: 'shop' }), 'cú bấm không tới được sảnh'); t.run('open()'); t.run('$("dlg").showModal()');
  assert.equal(t.ctx.daMo, undefined); assert.ok(!t.$('dlg').open);
  t.run("CFG.promos = [{ id: 'q', on: true, type: 'gift', reward: 'chip', amount: 500, title: 'Q' }]; promoState = () => 'ready'");
  const vi = t.run('JSON.stringify(w)'); assert.equal(t.run('claim(activePromos()[0])'), false); assert.equal(t.run('JSON.stringify(w)'), vi);
  assert.deepEqual([...kho.keys()], []);
  t.bam({ tuoi: 'du' }); assert.equal(t.run('claim(activePromos()[0])'), true, 'trả lời xong thì nhận được'); assert.equal(t.run('w.chip'), 500);
});
test('Esc hay nút Lùi: hộp không đóng; đóng được cũng mở lại', () => {
  const t = trang(); let chan = false; t.$('tuoi').ban('cancel', { preventDefault() { chan = true; } }); assert.ok(chan);
  t.$('tuoi').close(); assert.ok(t.$('tuoi').open); t.run("play('taixiu')"); assert.ok(!t.$('dlg').open);
});
test('đủ 18: vào sảnh, nhớ ở máy, lần sau không hỏi; ví và ván dở giữ nguyên', () => {
  const vi = { chip: 1234, free: 7, live: { xidach: { bet: 50, done: false } }, log: [['taixiu', 20]] }, kho = new Map([['omegavi', JSON.stringify(vi)]]), t = trang(kho), truoc = t.run('JSON.stringify(w)');
  t.bam({ tuoi: 'chua' }); t.bam({ tuoi: '' }); t.bam({ tuoi: 'du' });
  assert.ok(!t.$('tuoi').open); assert.equal(t.run('JSON.stringify(w)'), truoc); assert.equal(kho.get('omegavi'), JSON.stringify(vi)); assert.equal(kho.get('omegavi_tuoi'), 'du');
  t.bam({ game: 'taixiu' }); assert.equal(t.ctx.daMo, 1); assert.ok(t.$('dlg').open);
  const lai = trang(kho); assert.ok(!lai.$('tuoi').open); lai.run("play('taixiu')"); assert.ok(lai.$('dlg').open);
});
test('chưa đủ: lời chào từ chối, vẫn chặn, nhớ cho lần sau, sửa lại được', () => {
  const kho = new Map(), t = trang(kho); assert.ok(t.bam({ tuoi: 'chua' }), 'cú bấm không lọt ra ngoài (nhạc sảnh)');
  const chao = x => { assert.ok(x.$('tuoi').open); assert.ok(x.$('tuoiHoi').hidden); assert.ok(!x.$('tuoiChao').hidden); assert.equal(x.$('tuoi').tt['aria-labelledby'], 'tuoiChaoT'); assert.equal(x.ctx.tieuDiem, 'tuoiChaoT'); x.run("play('taixiu')"); assert.ok(!x.$('dlg').open); };
  chao(t); t.$('tuoi').close(); chao(t); assert.equal(kho.get('omegavi_tuoi'), 'chua');
  const lai = trang(kho); chao(lai); lai.bam({ tuoi: '' }); assert.ok(!lai.$('tuoiHoi').hidden); assert.ok(lai.$('tuoiChao').hidden); assert.ok(!kho.has('omegavi_tuoi')); assert.ok(lai.$('tuoi').open);
  lai.bam({ tuoi: 'du' }); assert.ok(!lai.$('tuoi').open);
});
test('localStorage bị chặn hay có giá trị lạ: vẫn hỏi và vào được', () => {
  const t = trang('chan'); assert.ok(t.$('tuoi').open); t.bam({ tuoi: 'du' }); t.run("play('taixiu')"); assert.ok(t.$('dlg').open);
  for (const v of ['', '1', 'true', '{"du":1}']) assert.ok(trang(new Map([['omegavi_tuoi', v]])).$('tuoi').open, v);
});
test('cửa sổ sự kiện lúc đăng nhập đợi trả lời xong mới hiện, đúng một lần', () => {
  const t = trang(); t.run('drawBanner = lobby = () => {}; window.sk = 0; window.skVao = () => { sk++; }'); t.xong();
  t.run('skVao(); skVao()'); assert.equal(t.ctx.sk, 0); t.bam({ tuoi: 'du' }); assert.equal(t.ctx.sk, 1); t.run('skVao()'); assert.equal(t.ctx.sk, 2);
});
test('nói đúng là tự khai; không hỏi ngày sinh, không gửi máy chủ', () => {
  const hop = /<dialog id="tuoi"[^]*?<\/dialog>/.exec(HTML)[0]; assert.match(hop, /tự khai, không phải kiểm tuổi/); assert.doesNotMatch(hop, /<input|<form|autofocus/);
  for (const [, k] of hop.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)) assert.ok(hop.includes(`id="${k}"`), k);
  const t = trang(); t.bam({ tuoi: 'chua' }); t.bam({ tuoi: '' }); t.bam({ tuoi: 'du' }); assert.equal(t.goi.length, 0);
  assert.doesNotMatch(doc('server.js') + doc('g/net.js'), /omegavi_tuoi/);
});
