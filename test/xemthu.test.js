const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
// Moi truong toi thieu: hen gio chay ngay khi goi chay(), dem so lan luu va chuc mung
function mo(yen) {
  const g = load();
  g.ctx.hang = []; g.ctx.setTimeout = f => g.ctx.hang.push(f); g.ctx.innerWidth = 390; g.ctx.innerHeight = 844; g.ctx.devicePixelRatio = 1;
  g.ctx.kho = {}; g.ctx.sessionStorage = { getItem: k => g.ctx.kho[k] ?? null, setItem: (k, v) => { g.ctx.kho[k] = v; } };
  g.ctx.MutationObserver = class { observe() {} };
  g.ctx.document.createElement = () => { const e = { classList: { add() {} }, dataset: {}, style: {}, append() {}, remove() {}, focus() {}, setAttribute() {}, addEventListener() {}, querySelector: () => (e.con ||= { animate() {}, textContent: '' }) }; g.ctx.tao.push(e); return e; };
  g.ctx.tao = [];
  const than = { inert: false, append() {}, addEventListener() {}, querySelector: () => null };
  g.ctx.document.getElementById = () => than; g.ctx.document.querySelector = () => null;
  g.run(`var soLuu = 0, soMung = 0, soTra = 0, giamCd = ${yen}, vao = [];`);
  const ma = doc('g/xemthu.js').replaceAll('still()', 'giamCd').replaceAll('hdTaoMan(', 'manGia(').replaceAll("$('", "document.getElementById('");
  g.run(`function manGia() { return { no() {}, bui() {}, mua() {} }; } function play(id) { vao.push(id); } function leave() {} const canPlay = () => true;
    for (const x of GAMES) PLAY[x.id] ||= () => {}; w.log = [['taixiu', 90], ['longho', -10]]; w.dvHist = [[150, 0]]; w.live = { longho: { done: true, bang: [1, 2] } };`);
  g.run(ma);
  return g;
}
const anh = g => g.run('JSON.stringify(w)');
const chay = g => { for (let i = 0; i < 60 && g.ctx.hang.length; i++) g.ctx.hang.splice(0).forEach(f => f()); };

for (const yen of [false, true]) test(`xem thử không đổi chip, lịch sử, bảng cầu (${yen ? 'giảm chuyển động' : 'thường'})`, () => {
  const g = mo(yen), truoc = anh(g), ids = JSON.parse(g.run('JSON.stringify(GAMES.map(x => x.id))'));
  assert.ok(ids.length > 20);
  for (const id of ids) { g.run(`play('${id}')`); chay(g); g.run(`xtMo('${id}')`); chay(g); g.run('xtDong()'); chay(g); }
  assert.equal(anh(g), truoc);
});
test('mọi cảnh đều có chữ MINH HỌA và DEMO', () => {
  const g = mo(false);
  for (const id of JSON.parse(g.run('JSON.stringify(GAMES.map(x => x.id))'))) { const h = g.run(`xtHtml('${id}')`); assert.match(h, /MINH HỌA · DEMO/, id); assert.match(h, /not a real result/, id); }
});
test('tự chiếu đúng một lần mỗi trò trong phiên, không chiếu khi đang có ván hay giảm chuyển động', () => {
  const g = mo(false), dem = () => g.ctx.tao.filter(e => /^xt( |$)/.test(e.className || '')).length;
  g.run("play('taixiu')"); assert.equal(dem(), 1);
  g.run("play('taixiu')"); assert.equal(dem(), 1);
  g.run("w.live.dieu = { done: false }; play('dieu')"); assert.equal(dem(), 1);
  const y = mo(true); y.run("play('taixiu')"); assert.equal(y.ctx.tao.filter(e => /^xt( |$)/.test(e.className || '')).length, 0);
});
test('tệp xem thử không gọi hàm nào động tới chip', () => {
  const ma = doc('g/xemthu.js').replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(ma, /\b(pay|settle|celebrate|reveal|save)\s*\(|w\.(chip|log|played|prog)|w\.live\[[^\]]*\]\s*=[^=]/);
});
