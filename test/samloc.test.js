// Sam Loc: luat bo bai, bao Sam, chip vao ra mot lan, may khong nhin bai nguoi khac, he so theo muc quan tri, do nhanh ti le thu ve (do ky: test/samloc-do.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { load } = require('./load.js'), { nap } = require('../maychoi.js'), { soi } = require('../soi.js');
const g = load('g/tienlen.js', 'g/samloc.js'), J = c => JSON.parse(g.run(`JSON.stringify((${c}) ?? null)`));
const la = (bac, chat = 0) => (bac === 2 ? 12 : bac - 3) * 4 + chat, ds = JSON.stringify; // la(bac, chat): bac 3..14, 2 la heo
const beats = (a, b) => J(`smBeats(smType(${ds(a)}), smType(${ds(b)}))`);

test('bộ bài: không xét chất, không đôi thông, tứ quý chặt heo; cách nghĩ của máy dùng cùng luật', () => {
  assert.equal(beats([la(9, 3)], [la(9, 0)]), false); assert.equal(beats([la(10)], [la(9, 3)]), true);
  assert.equal(beats([la(5, 2), la(5, 3)], [la(5, 0), la(5, 1)]), false); assert.equal(beats([la(4), la(5), la(6, 3)], [la(3), la(4), la(5)]), true);
  assert.equal(J(`smType(${ds([3, 3, 4, 4, 5, 5].map((r, i) => la(r, i % 2)))})`), null);
  const quy = [0, 1, 2, 3].map(s => la(7, s));
  assert.ok(beats(quy, [la(2)])); assert.ok(beats(quy, [la(2), la(2, 1)])); assert.ok(!beats(quy, [la(14)])); assert.ok(beats([0, 1, 2, 3].map(s => la(8, s)), quy));
  // Luat that (tung la) va luat cua may (dem theo bac) cho cung danh sach nuoc, tren bai ngau nhien
  const lech = J(`(() => { let lech = 0, n = 0; const ma = c => { const x = smType(c); return x && smSo(c); };
    for (let t = 0; t < 300; t++) { const d = deck().map(tlCode), h = tlSort(d.slice(0, 10)), kia = tlMoves(d.slice(10, 20)).filter(smType), ban = t % 4 ? kia[t % kia.length] : null, b = ban && smType(ban);
      const that = [...new Set(tlMoves(h).filter(m => smBeats(smType(m), b)).map(ma))].sort((a, b) => a - b), may = smNuoc(smDem(h), ban ? smSo(ban) : -1).sort((a, b) => a - b);
      n += that.length; if (String(that) !== String(may) || may.some(m => smSo(smLaBai(h, m)) !== m)) lech++; }
    return [lech, n > 1000]; })()`);
  assert.deepEqual(lech, [0, true]);
});

test('tới trắng: tứ quý heo, sảnh mười lá, năm đôi', () => {
  const w = h => J(`smWhite(${ds(h)})`);
  assert.equal(w([0, 1, 2, 3].map(s => la(2, s)).concat(3, 4, 5, 6, 20, 30)), 'Tứ quý heo');
  assert.equal(w([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(r => la(r))), 'Sảnh mười lá');
  assert.equal(w([3, 5, 7, 9, 11].flatMap(r => [la(r), la(r, 1)])), 'Năm đôi');
  assert.equal(w([3, 4, 5, 6, 7, 8, 9, 10, 11, 13].map(r => la(r))), null);
});

const TAY = [[la(14), la(14, 1), la(3)], [la(2), la(4)], [la(5), la(6)], [la(7), la(8)]];
const dung = (hands, them = {}) => g.run(`var v = Object.assign(smNew(100, 0, deck().map(tlCode)), { done: false, white: undefined, win: undefined, hoi: 1, hands: ${ds(hands)} }, ${ds(them)}); v.he = [2.1, 2.3]`);
test('báo Sâm: bị chặn thì ván kết thúc ngay, trọn lọt nhận mức riêng, báo hỏng mất hết', () => {
  dung(TAY); assert.ok(J('smBao(v, 0, true)')); assert.deepEqual(J('[v.sam, v.turn, v.hoi]'), [0, 0, 0]);
  assert.ok(g.run(`smDanh(v, 0, [${la(14)}, ${la(14, 1)}])`)); g.run('smDanh(v, 1, null); smDanh(v, 2, null); smDanh(v, 3, null)'); g.run(`smDanh(v, 0, [${la(3)}])`);
  assert.deepEqual(J('[v.done, v.win, v.chan ?? false, smTra(v)]'), [true, 0, false, 230]);
  dung(TAY); g.run(`smBao(v, 0, true); smDanh(v, 0, [${la(3)}]); smDanh(v, 1, [${la(4)}])`); assert.deepEqual(J('[v.done, v.win, v.chan, smTra(v)]'), [true, 1, true, 0]);
  // May bao Sam, nguoi choi chan duoc thi nhan nhu ve nhat
  dung(TAY, { sam: 2, turn: 2, hoi: 0 }); g.run(`smDanh(v, 2, [${la(5)}]); smDanh(v, 3, null); smDanh(v, 0, [${la(14)}])`); assert.deepEqual(J('[v.done, v.win, v.chan, smTra(v)]'), [true, 0, true, 210]);
});
test('thua thì mỗi lá đã ra được hoàn 1/10 mức; tính một lần', () => {
  const tay = [Array.from({ length: 4 }, (_, i) => la(3 + i)), [la(2)], [la(5, 1), la(6, 1)], [la(7), la(8)]];
  dung(tay, { hoi: 0, turn: 1 }); g.run(`smDanh(v, 1, [${la(2)}])`); assert.deepEqual(J('[v.done, v.win, smTra(v), smTra(v), v.back]'), [true, 1, 60, 60, 60]);
});
test('hỏi báo Sâm: người chơi trước, rồi máy theo thứ tự đi; chưa xong thì không ai đánh được', () => {
  dung(Array.from({ length: 4 }, (_, p) => Array.from({ length: 10 }, (_, i) => p + i * 4)), { dau: 2 });
  assert.equal(g.run('smDanh(v, 0, [v.hands[0][0]])'), null); assert.equal(g.run('smDanh(v, 0, null)'), null); assert.equal(g.run('smBao(v, 1, true)'), null, 'chưa tới lượt'); assert.equal(g.run("smBao(v, 0, 'x')"), null);
  const di = [0]; g.run('smBao(v, 0, false)'); while (J('v.hoi')) { di.push(J('v.turn')); g.run('smBao(v, v.turn, false)'); }
  assert.deepEqual(di, [0, 2, 3, 1]); assert.deepEqual(J('[v.turn, v.sam, v.hoi]'), [2, null, 0]); assert.equal(g.run('smBao(v, 2, true)'), null, 'hỏi một lần');
});

test('máy chỉ dùng bài mình và thông tin công khai: đổi bài người khác không đổi nước đi, cả lúc báo Sâm', () => {
  const sai = J(`(() => { let sai = 0, n = 0;
    for (let t = 0; t < 40; t++) { const a = smNew(100, rnd(4), deck().map(tlCode)); if (a.done) continue; smBao(a, 0, false);
      while (!a.done) { const p = a.turn, b = structuredClone(a), an = [0, 1, 2, 3].filter(q => q !== p).flatMap(q => b.hands[q]).reverse();
        for (const q of [0, 1, 2, 3]) if (q !== p) b.hands[q] = tlSort(an.splice(0, b.hands[q].length));
        const v = JSON.stringify(smView(a, p)); if (v !== JSON.stringify(smView(b, p))) sai++;
        const doc = structuredClone(a); for (const q of [0, 1, 2, 3]) if (q !== p) Object.defineProperty(doc.hands[q], '0', { get() { throw new Error('nhin trom'); } }); smView(doc, p);
        if (a.hoi) { if (smNenBao(smView(a, p)) !== smNenBao(smView(b, p))) sai++; } else if (String(smMayDi(a, p)) !== String(smMayDi(b, p))) sai++;
        n++; if (!smMay(a)) return 'nuoc loi'; } }
    return [sai, n > 400]; })()`);
  assert.deepEqual(sai, [0, true]);
});

const moi = "w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; const ds = [], goc = settle; settle = (i, b, t) => { ds.push([i, b, t]); goc(i, b, t); };";
const vi = R => ({ spins: 0, spun: '', free: 0, paid: 0, ...R('w') });
test('thu một lần lúc chia, trả một lần khi xong; tải lại giữa lúc hỏi vẫn giữ ván; soi im', () => {
  const run = nap(), R = c => JSON.parse(run(`JSON.stringify(${c})`)); run(moi);
  run("PLAY.samloc(); do { w.chip = 1e9; delete w.live.samloc; ds.length = 0; w.log = []; w.played = 0; w.prog = {}; $('tl-deal').onclick(); } while (w.live.samloc.done)");
  assert.equal(run('w.chip'), 1e9 - 100); assert.equal(run('ds.length'), 0); const a = vi(R);
  run('w = JSON.parse(JSON.stringify(w)); PLAY.samloc()'); assert.deepEqual(R('w.live.samloc'), a.live.samloc);
  run("$('tl-deal').onclick?.()"); assert.equal(run('w.chip'), 1e9 - 100, 'ván dở không chia ván mới');
  run('MAY.CHOI.samloc(); tlSettle(w.live.samloc); tlSettle(w.live.samloc)');
  assert.equal(run('w.live.samloc.done'), true); assert.equal(run('ds.length'), 1); assert.equal(run('w.chip'), 1e9 - 100 + run('w.live.samloc.back')); assert.deepEqual(soi(a, vi(R)), []);
});
test('soi: ván thật thì im; đổi người báo Sâm, đổi hệ số, khai hoàn nhiều hơn thì ghi', () => {
  const run = nap(), R = c => JSON.parse(run(`JSON.stringify(${c})`)); run(moi); run('MAY.CHOI.samloc()');
  for (let i = 0; i < 150; i++) { const a = vi(R); run('MAY.CHOI.samloc()'); assert.deepEqual(soi(a, vi(R)), []); }
  assert.ok(run('ds.every(x => x[1] === 100 && (x[2] <= 90 && x[2] % 10 === 0 || [210, 230].includes(x[2])))'));
  run('do { w.live = {}; PLAY.samloc(); $("tl-deal").onclick(); } while (w.live.samloc.done); smHoi(false)');
  for (const sua of [b => { b.sam = 0; b.hoi = 0; b.turn = 0; }, b => { b.he = [9, 9]; }, b => { b.hands[0] = [51]; }]) {
    run('w.live.samloc.hoi = 0; w.live.samloc.sam = null'); const a = vi(R), b = vi(R); sua(b.live.samloc); if (JSON.stringify(a) !== JSON.stringify(b)) assert.ok(soi(a, b).some(x => x.ma === 'van_do'), String(sua));
  }
  let x; do { run('MAY.CHOI.samloc()'); x = vi(R); run('MAY.CHOI.samloc()'); } while (!run('w.live.samloc.win')); const y = vi(R); y.live.samloc.back += 50; y.chip += 50; y.log[0][1] += 50; assert.ok(soi(x, y).length);
});

test('soi: ván dở giữ mức quản trị cũ thì im, ván mới mang mức cũ thì ghi; bỏ bài không ra bàn, tới trắng giả, Sâm bị chặn giả đều bị ghi', () => {
  const run = nap(), R = c => JSON.parse(run(`JSON.stringify(${c})`)); run(moi);
  const chia = "do { w.live = {}; PLAY.samloc(); $('tl-deal').onclick(); } while (w.live.samloc.done)", het = '{ const g = w.live.samloc; if (g.hoi && !g.turn) smBao(g, 0, false); while (!g.done) smMay(g, 4); tlSettle(g); }';
  for (let i = 0; i < 40; i++) { run(`TILE.ap({ samloc: ${85 + i % 27 * .5} })`); run(chia); run('TILE.ap({})'); const a = vi(R); run(het); assert.deepEqual(soi(a, vi(R)), [], String(i)); }
  { const a = vi(R); run('TILE.ap({ samloc: 90 })'); run(chia); run('TILE.ap({})'); assert.ok(soi(a, vi(R)).some(x => /hệ số khác/.test(x.nd))); }
  const gian = f => { run(chia); run('smBao(w.live.samloc, 0, false)'); run('{ const g = w.live.samloc; while (g.hoi) smBao(g, g.turn, false); }'); const a = vi(R), b = structuredClone(a), g = b.live.samloc; f(g); Object.assign(g, { done: true, win: 0, back: 210 }); b.chip += 210; b.played++; b.log = [['samloc', 110], ...b.log].slice(0, 20); return soi(a, b).filter(x => x.ma === 'van_do'); };
  assert.ok(gian(g => { g.hands[0] = []; }).length); assert.ok(gian(g => { g.white = 'Tứ quý heo'; }).length); assert.ok(gian(g => { g.sam = 2; g.chan = true; }).length);
});

test('mức quản trị: hệ số đổi theo, ván dở giữ hệ số cũ, quá mức an toàn thì không cho lưu, hũ khóa', () => {
  const run = nap(), R = c => JSON.parse(run(`JSON.stringify(${c})`)), goc = R('SM_HE'), tran = R('TILE.TRO.samloc.tran'); run(moi);
  assert.deepEqual(goc, R('SM_GOC')); run('do { w.live = {}; PLAY.samloc(); $("tl-deal").onclick(); } while (w.live.samloc.done)');
  for (let p = 85; p <= 99; p += .5) { run(`TILE.ap({ samloc: ${p} })`); const [thuong, sam] = R('SM_HE'); assert.ok(sam > thuong && thuong > 1); assert.ok(Math.abs(R('TILE.bang().samloc').at(-1)[1] * 100 - p) < .5, String(p)); }
  assert.deepEqual(R('w.live.samloc.he'), goc); run('TILE.ap({})'); assert.deepEqual(R('SM_HE'), goc);
  assert.equal(run(`TILE.kiem({ samloc: ${tran} })`), ''); assert.match(run(`TILE.kiem({ samloc: ${tran + .5} })`), /Sâm Lốc: mức cao nhất là .*%/); assert.match(run("TILE.kiem({ 'hu:samloc': { n: 100000, x: 100, bat: true } })"), /tạm không bật hũ/);
  // Muc mac dinh va moi muc duoc phep: nguoi gioi nhat do duoc phai duoi 100%
  for (const p of ['', `samloc: ${tran}`]) { run(`TILE.ap({ ${p} })`); assert.ok(R('TILE.bang().samloc').every(x => x[1] < 1)); } run('TILE.ap({})');
  const ma = fs.readFileSync(path.join(__dirname, '../g/samloc.js'), 'utf8'); assert.doesNotMatch(ma, /w\.(chip|log|played|free|paid|prog)/, 'không theo số dư hay lịch sử người chơi');
});
