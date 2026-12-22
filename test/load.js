// Nap cac script cua trinh duyet vao vm de thu phan logic. Dung: const g = load('g/bay.js'); g.run('tenHam(1)')
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path'), { webcrypto } = require('node:crypto');
const el = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: () => false } : k === 'dataset' || k === 'style' ? {} : k in t ? t[k] : el(), set: (t, k, v) => (t[k] = v, true), apply: () => el() });
exports.load = (...files) => {
  const ctx = vm.createContext({ console, crypto: webcrypto, structuredClone, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame() {}, cancelAnimationFrame() {}, performance, addEventListener() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  ctx.window = ctx;
  ctx.document = { getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener() {}, createElement: el, body: el() };
  const run = c => vm.runInContext(c, ctx);
  const file = f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  file('config.js');
  run(`const $ = document.getElementById, PLAY = {}, fmt = n => String(n); let onLeave = null;
    const w = { chip: 100000, live: {}, log: [], prog: {}, played: 0, calm: true };
    const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n, save = () => {}, beep = () => {}, still = () => true;
    const reveal = () => {}, stopReveal = () => {}, celebrate = () => {}, rain = () => {};
    const dieCube = () => '', bcCube = () => '', cube = () => '';`);
  ['art.js', 'sym.js', 'games.js', 'mini.js'].forEach(file);
  files.forEach(file);
  return { run, ctx };
};
