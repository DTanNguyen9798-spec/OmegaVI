const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');

// AudioContext gia: chi theo doi vong doi cac nut
function fakeContext() {
  const ac = { currentTime: 0, sampleRate: 8000, sources: new Set(), connected: new Set() };
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
  const node = () => {
    const n = { gain: param(), frequency: param(), Q: param(), connect(to) { ac.connected.add(n); return to; }, disconnect() { ac.connected.delete(n); } };
    n.start = () => {}; n.stop = end => { n.end = end; ac.sources.add(n); };
    return n;
  };
  ac.destination = node();
  ac.createGain = ac.createOscillator = ac.createBiquadFilter = ac.createBufferSource = ac.createWaveShaper = node;
  ac.createBuffer = (c, len) => ({ getChannelData: () => new Float32Array(len) });
  ac.advance = sec => {
    ac.currentTime += sec;
    for (const s of ac.sources) if (s.end <= ac.currentTime) { ac.sources.delete(s); s.onended?.(); }
  };
  return ac;
}
function load() {
  const ctx = vm.createContext({ setTimeout: () => 0, setInterval: () => 0, clearInterval() {} });
  ctx.window = ctx;
  ctx.document = { addEventListener() {} };
  vm.runInContext(`const $ = () => ({}), w = { sound: true }; function celebrate() {} function stopReveal() {} function reveal() {} function beep() {}`, ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'g/audio.js'), 'utf8'), ctx);
  return ctx;
}

test('10 phut nhac va hieu ung khong don nut am thanh', () => {
  const ac = fakeContext(), E = load().sfxEngine(ac), names = Object.keys(E.SFX);
  const base = ac.connected.size; // cac bus co dinh
  let peak = 0;
  for (let step = 0; step < 6000; step++) {
    if (step % 300 === 0) E.music(step % 600 ? 'table' : 'lobby');
    E.pump(ac.currentTime + .6);
    if (step % 25 === 0) E.SFX[names[step / 25 % names.length]](E.fxBus, ac.currentTime, undefined);
    ac.advance(.1);
    peak = Math.max(peak, E.stats.live);
  }
  assert.ok(E.stats.made > 10000, String(E.stats.made));
  assert.ok(peak < 400, 'dinh so nguon song ' + peak);
  E.music(null);
  ac.advance(10);
  assert.equal(E.stats.live, 0);
  assert.equal(ac.connected.size, base);
});

test('moi hieu ung tra ve do dai hop le, hai khuc nhac dai tren 20 giay', () => {
  const E = load().sfxEngine(fakeContext());
  for (const [name, fn] of Object.entries(E.SFX)) { const d = fn(E.fxBus, 0, undefined); assert.ok(d > 0 && d <= 3.01, name + ' ' + d); }
  for (const t of Object.values(E.TRACKS)) assert.ok(t.beats * t.spb > 20);
});
