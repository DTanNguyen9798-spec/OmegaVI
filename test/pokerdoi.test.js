const test = require('node:test'), assert = require('node:assert');
const { load } = require('./load.js'), { nap } = require('../maychoi.js'), T = require('./pokerdoi-toiuu.js');
const g = load('g/pokerdoi.js'), J = c => JSON.parse(g.run(`JSON.stringify(${c})`));
const xet = g.run('pkRank'), GOC = J('PD_GOC'), bang = T.dungBang(xet), goc = T.toiUu(bang, GOC);

test('vét cạn C(52,5) và 32 cách giữ: giữ tối ưu trả 96,147%', () => {
  assert.equal(goc.tong, 2598960); assert.equal(goc.daiDien, 134459); // gộp chất đẳng cấu
  assert.equal((goc.rtp * 100).toFixed(4), '96.1472');
  assert.ok(Math.abs(g.run('pdRtp()') - goc.rtp) < 1e-9, 'PD_P trong trò khớp vét cạn');
  J('PD_P').forEach((p, i) => assert.ok(Math.abs(p - goc.p[i]) < 1e-9, 'PD_P ' + i));
});

test('cách đếm nhanh khớp với rút thử từng tổ hợp', () => {
  const bo = J('pdBo()');
  for (const h of [[0, 5, 10, 15, 20], [32, 36, 40, 44, 51], [8, 13, 36, 37, 50], [2, 6, 10, 14, 19]]) {
    const f = T.demGiu(bang, h), con = bo.filter((x, i) => !h.includes(i));
    for (let m = 0; m < 32; m++) {
      const giu = h.filter((x, j) => m >> j & 1).map(i => bo[i]), thieu = 5 - giu.length;
      if (thieu > 3) continue; // C(47,4), C(47,5) lâu; ba lá trở xuống đủ kiểm cả phép bao hàm loại trừ
      const dem = Array(T.BO).fill(0), di = (tu, tay) => { if (tay.length === 5) { const k = xet(tay); if (k >= 0) dem[k]++; return; } for (let i = tu; i < con.length; i++) di(i + 1, [...tay, con[i]]); };
      di(0, giu);
      assert.deepEqual(Array.from(f.slice(m * T.BO, (m + 1) * T.BO)), dem, `${h} giữ ${m}`);
    }
  }
});

test('quản trị đổi mức trả: vét cạn lại với bảng đã đổi vẫn đúng mức đặt, trả về mặc định y cũ', () => {
  const t = load('g/tile.js', 'g/pokerdoi.js'), he = () => JSON.parse(t.run('JSON.stringify(PD_HE)'));
  for (const p of [85, 88.5, 90, 94, 97, 99]) {
    t.run(`TILE.ap({ pokerdoi: ${p} })`);
    const that = T.toiUu(bang, he()).rtp * 100, ghi = t.run('pdRtp()') * 100;
    assert.ok(Math.abs(that - p) < .05 && Math.abs(that - ghi) < .001, `${p}: thật ${that}, ghi ${ghi}`);
  }
  t.run('TILE.ap({})'); assert.deepEqual(he(), GOC);
});

const moi = "w = { chip: 1e6, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; const ds = [], goc = settle; settle = (i, b, t) => { ds.push([i, b, t]); goc(i, b, t); };";

test('một ván: trừ chip một lần lúc chia, chốt một lần lúc đổi, lá giữ nguyên, mở lại và bấm lại không đổi được bài', () => {
  const run = nap(), J = c => JSON.parse(run(`JSON.stringify(${c})`));
  run(moi + " PLAY.pokerdoi(); $('pdChia').onclick()");
  assert.equal(run('w.chip'), 1e6 - 100);
  const bai = J('w.live.pokerdoi.c'), chiaCu = run("globalThis.chia = $('pdChia').onclick; 1");
  run("chia(); $('pdLa0').onclick(); $('pdLa3').onclick()"); // nút Chia cũ bấm thêm lần nữa: không chia lại
  run("w = JSON.parse(JSON.stringify(w)); stake = 500; PLAY.pokerdoi()"); // đóng, đổi mức, mở lại
  assert.deepEqual(J('w.live.pokerdoi.c'), bai); assert.deepEqual(J('w.live.pokerdoi.giu'), [1, 0, 0, 1, 0]); assert.equal(run('w.chip'), 1e6 - 100); assert.equal(run('ds.length'), 0);
  run("globalThis.doi = $('pdDoi').onclick; doi()");
  const sau = J('w.live.pokerdoi.c');
  assert.deepEqual([sau[0], sau[3]], [bai[0], bai[3]]);
  for (const i of [1, 2, 4]) assert.ok(!bai.some(x => String(x) === String(sau[i])), 'lá thay không lấy lại lá cũ');
  assert.equal(new Set(sau.map(String)).size, 5);
  run("doi(); doi(); w = JSON.parse(JSON.stringify(w)); PLAY.pokerdoi(); doi()");
  assert.deepEqual(J('w.live.pokerdoi.c'), sau); assert.equal(run('ds.length'), 1);
  const [[id, dat, tra]] = J('ds'), k = run('pkRank(w.live.pokerdoi.c)');
  assert.deepEqual([id, dat, tra], ['pokerdoi', 100, k < 0 ? 0 : 100 * GOC[k]]);
  assert.equal(run('w.chip'), 1e6 - 100 + tra);
});

test('chạm đúp: cú chạm thứ hai trong 450ms bị bỏ qua', () => {
  const run = nap();
  run(moi + " PLAY.pokerdoi(); $('pdChia').onclick({ timeStamp: 1000 }); $('pdDoi').onclick({ timeStamp: 1150 })");
  assert.equal(run('w.live.pokerdoi.done'), false);
  run("$('pdDoi').onclick({ timeStamp: 2000 }); $('pdChia').onclick({ timeStamp: 2150 })");
  assert.equal(run('w.live.pokerdoi.done'), true); assert.equal(run('ds.length'), 1); assert.equal(run('w.chip'), 1e6 - 100 + run('ds[0][2]'));
});

test('thiếu chip thì không chia; ván dở giữ bảng trả lúc chia', () => {
  assert.equal(nap()("w = { chip: 5, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 10; PLAY.pokerdoi(); $('pdChia').onclick(); w.chip + Object.keys(w.live).length"), 5);
  const run = nap();
  run(moi + " TILE.ap({ pokerdoi: 90 }); PLAY.pokerdoi(); $('pdChia').onclick()");
  const he = run('JSON.stringify(w.live.pokerdoi.he)'); run('TILE.ap({ pokerdoi: 99 })');
  run("w.live.pokerdoi.c = [[10,0],[11,0],[12,0],[13,0],[14,0]]; w.live.pokerdoi.giu = [1,1,1,1,1]; PLAY.pokerdoi(); $('pdDoi').onclick()");
  assert.ok(Math.abs(run('ds[0][2]') - 100 * JSON.parse(he)[0]) < 1); run('TILE.ap({})');
});

test('nhiều ván với cách giữ của máy chơi: chip khớp sổ', () => {
  const r = JSON.parse(nap()(`JSON.stringify((() => { ${moi} for (let i = 0; i < 3000; i++) MAY.CHOI.pokerdoi(); return { n: ds.length, chip: w.chip === 1e6 + ds.reduce((s, x) => s + x[2] - x[1], 0) }; })())`));
  assert.deepEqual(r, { n: 3000, chip: true });
});

test('soi.js tinh lai van: bai rac khai thang lon, la trung bi ghi; van that thi im', () => {
  const { soi } = require('../soi.js');
  const w = x => ({ chip: 1000, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x });
  const he = [800, 50, 25, 7, 5, 4, 3, 2, 1], rac = [[2, 0], [5, 1], [7, 2], [9, 3], [13, 0]], culu = [[9, 0], [9, 1], [9, 2], [4, 0], [4, 1]];
  const choi = (c, back) => {
    const g = { bet: 100, c, giu: [1, 1, 1, 1, 1], he, done: false };
    return soi(w({ chip: 900, live: { pokerdoi: g } }), w({ chip: 900 + back, played: 1, log: [['pokerdoi', back - 100]], live: { pokerdoi: { ...g, done: true, back } } })).map(x => x.ma);
  };
  assert.deepEqual(choi(culu, 700), []);
  assert.deepEqual(choi(rac, 0), []);
  assert.deepEqual(choi(rac, 80000), ['sai_ket_qua']);
  assert.ok(choi([[9, 0], [9, 0], [9, 0], [9, 0], [9, 0]], 0).includes('van_do'));
});

test('soi.js: ván bỏ dở qua lần đổi mức trả tính theo bảng lúc chia; bảng tự chế, ván sau và ván mới vẫn bị ghi', () => {
  const { soi } = require('../soi.js'), t = load('g/tile.js', 'g/pokerdoi.js');
  const bangO = p => { t.run(`TILE.ap(${p ? `{ pokerdoi: ${p} }` : '{}'})`); return JSON.parse(t.run('JSON.stringify(PD_HE)')); };
  const w = x => ({ chip: 0, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 0, log: [], prog: {}, live: {}, ...x });
  const rac = [[2, 0], [5, 1], [7, 2], [9, 3], [13, 0]], doiJ = [[11, 0], [11, 1], [2, 2], [4, 3], [7, 0]], culu = [[9, 0], [9, 1], [9, 2], [4, 0], [4, 1]], vua = [[10, 0], [11, 0], [12, 0], [13, 0], [14, 0]];
  const van = (c, he, bet = 1000) => ({ bet, c, giu: [1, 1, 1, 1, 1], he, done: false });
  // Van do luc truoc o dau, ket thuc luc bang goc da chay lai (chinh rong)
  const xong = (g, back, them = {}, chinh) => soi(w({ chip: 9000, live: { pokerdoi: g } }), w({ chip: 9000 + back, played: 1, log: [['pokerdoi', back - g.bet]], live: { pokerdoi: { ...g, done: true, back, ...them } } }), { chinh }).map(x => x.ma);
  for (const p of [85, 88.5, 90, 97, 99]) {
    const he = bangO(p);
    for (const bet of [10, 137, 1000]) for (const [c, k] of [[rac, -1], [doiJ, 8], [culu, 3], [vua, 0]]) { const back = k < 0 ? 0 : Math.floor(bet * he[k] + 1e-6); assert.deepEqual(xong(van(c, he, bet), back), [], `${p} ${bet} ${k}`); }
    assert.ok(xong(van(culu, he), 7000).includes('sai_ket_qua'), 'trả theo bảng khác với bảng lúc chia'); assert.ok(xong(van(rac, he), 800 * 1000).includes('sai_ket_qua'));
    assert.ok(xong(van(culu, he), Math.floor(1000 * bangO(99)[3]) + 50, { he: bangO(99).map(x => x + .05) }).includes('van_do'), 'đổi bảng giữa ván');
  }
  // Bang tu che: khong phai bang nhan deu trong khoang quan tri dat duoc
  const goc = bangO(0);
  for (const he of [goc.map(x => x * 2), goc.map(x => x * 1.05), goc.map(x => x * .5), goc.map((x, i) => i === 3 ? 9 : x), [...goc, 5], goc.slice(1), null, 'x', { ...goc }, goc.map(String), [NaN, ...goc.slice(1)]])
    assert.ok(xong(van(culu, he), Array.isArray(he) && he[3] > 7 ? Math.floor(1000 * he[3]) : 7500).includes('sai_ket_qua'), JSON.stringify(he));
  // Van moi chia khi bang goc dang chay ma mang bang khac: ghi ngay luc chia. Dang chinh muc thi thoi, van do tu truoc luu lai thi thoi
  const he = bangO(99), chia = (cu, chinh) => soi(w({ chip: 10000, live: cu ? { pokerdoi: cu } : {} }), w({ chip: 9000, live: { pokerdoi: van(culu, he) } }), { chinh }).map(x => x.ma);
  assert.deepEqual(chia(), ['van_do']); assert.deepEqual(chia({ ...van(rac, goc), done: true, back: 0 }), ['van_do']); assert.deepEqual(chia(undefined, new Set(['pokerdoi'])), []);
  const g = van(culu, he); assert.deepEqual(soi(w({ chip: 9000, live: { pokerdoi: g } }), w({ chip: 9000, live: { pokerdoi: { ...g, giu: [0, 0, 0, 0, 0] } } })), []);
  // Chi van dau (van do cu) duoc tinh theo bang cu; van sau trong cung lan luu phai theo bang goc
  const cu90 = van(culu, bangO(90)), hai = (net2, them, chip) => soi(w({ chip: 9000, live: { pokerdoi: cu90 } }), w({ chip, played: 2, log: [['pokerdoi', net2], ['pokerdoi', Math.floor(1000 * cu90.he[3]) - 1000]], live: { pokerdoi: them } })).map(x => x.ma), tra1 = Math.floor(1000 * cu90.he[3]);
  assert.deepEqual(hai(6000, { ...van(culu, goc), done: true, back: 7000 }, 9000 + tra1 + 6000), []);
  assert.ok(hai(tra1 - 1000, { ...van(culu, cu90.he), done: true, back: tra1 }, 9000 + 2 * tra1 - 1000).includes('sai_ket_qua'));
  // Van do cu xong roi chia ngay van moi: van moi mang bang goc
  const tiep = he2 => soi(w({ chip: 9000, live: { pokerdoi: cu90 } }), w({ chip: 8000 + tra1, played: 1, log: [['pokerdoi', tra1 - 1000]], live: { pokerdoi: van(rac, he2) } })).map(x => x.ma);
  assert.deepEqual(tiep(goc), []); assert.deepEqual(tiep(cu90.he), ['van_do']);
});
