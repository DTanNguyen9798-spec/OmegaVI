// Cua phu Baccarat (he so theo anh mau chu du an chot 25/12): liet ke het to hop giay 8 bo bang CHINH ham cua game, tra thuong, lam tron, gui lech.
const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const { BAN, bcSai, soi } = require('../soi.js');
const g = load('g/ban.js');
const j = code => JSON.parse(g.run(`JSON.stringify(${code})`));
const PHU = ['pp', 'bp', 'pf', 'ep', 'tai', 'xiu'], HE = { p: 2, b: 1.95, t: 9, pp: 12, bp: 12, pf: 26, ep: 6, tai: 1.54, xiu: 2.5 };
// Con so ghi trong luat va bang cong bo. Ngoai khoang 94-97% o dung cac cua nay: ngoai le trong PLAN.md
const RTP = { pp: .8964, bp: .8964, pf: .8697, ep: .8629, tai: .9565, xiu: .9472 };

test('cửa phụ: đếm hết bốn lá đầu của giày 416 lá, tỉ lệ trả đúng số ghi trong luật', () => {
  // Doi chi phu thuoc la (bac, chat), Tai/Xiu chi phu thuoc diem: bon la dau quyet ca hai (van dung 4 la hay khong)
  const sum = j(`(() => {
    const left = new Array(52).fill(8), la = i => [2 + (i >> 2), i & 3], sum = { pp: 0, bp: 0, pf: 0, ep: 0, tai: 0, xiu: 0, n: 0 }, v = [];
    const walk = (k, w) => {
      if (k === 4) {
        let i = 0; const r = bnBacPlay(() => i < 4 ? v[i++] : [10, 0]);
        for (const c of ['pp', 'bp', 'pf', 'ep', 'tai', 'xiu']) if (bnBacTrung(c, r)) sum[c] += w;
        return void (sum.n += w);
      }
      for (let c = 0; c < 52; c++) if (left[c]) { const n = left[c]--; v.push(la(c)); walk(k + 1, w * n); v.pop(); left[c]++; }
    };
    walk(0, 1);
    return sum; })()`);
  assert.equal(sum.n, 416 * 415 * 414 * 413);
  assert.equal(sum.pp / sum.n, 31 / 415); assert.equal(sum.bp, sum.pp);
  for (const k of PHU) {
    const rtp = sum[k] / sum.n * HE[k];
    assert.ok(Math.abs(rtp - RTP[k]) < 5e-5, `${k} ${rtp}`);
    assert.equal(j(`BN_PHU.${k}[1]`), Math.round(HE[k] * 100), k);
  }
  // g/tile.js giu xac suat dang so: phai khop phep dem
  const t = require('node:fs').readFileSync(require.resolve('../g/tile.js'), 'utf8');
  for (const n of [sum.n - sum.xiu, sum.xiu]) assert.ok(n > 0);
  assert.ok(t.includes(`${sum.ep} / ${sum.n}`) && t.includes(`${sum.pf} / ${sum.n}`) && t.includes(`${sum.xiu} / ${sum.n}`));
});

const van = (p, b) => { let i = 0; const l = [p[0], b[0], p[1], b[1], ...p.slice(2), ...b.slice(2)]; return j(`(l => { let i = 0; return bnBacPlay(() => l[i++]); })(${JSON.stringify(l)})`); };
const trung = r => PHU.filter(k => g.run(`bnBacTrung('${k}', ${JSON.stringify(r)})`));

test('cửa phụ: định nghĩa đôi, đôi hoàn hảo, một bên đôi, Tài, Xỉu', () => {
  assert.deepEqual(trung(van([[9, 0], [9, 1]], [[8, 0], [13, 1]])), ['pp', 'ep', 'xiu']);
  assert.deepEqual(trung(van([[13, 0], [12, 0]], [[9, 2], [9, 2]])), ['bp', 'pf', 'ep', 'xiu'], 'K và Q không phải đôi');
  assert.deepEqual(trung(van([[9, 3], [9, 3]], [[9, 0], [9, 0]])), ['pp', 'bp', 'pf', 'ep', 'xiu']);
  assert.deepEqual(trung(van([[2, 0], [3, 1], [4, 0]], [[10, 0], [7, 1]])), ['tai'], '5 lá');
  assert.deepEqual(trung(van([[2, 0], [3, 1], [4, 0]], [[10, 0], [11, 1], [5, 2]])), ['tai'], '6 lá');
});

test('cửa phụ: trả đúng một lần, xét cả khi Hòa, làm tròn xuống nên đặt nhỏ hay chia nhỏ không lời hơn', () => {
  const hoa = van([[9, 3], [9, 3]], [[9, 0], [9, 0]]); assert.equal(hoa.win, 't');
  const tra = (b, r = hoa) => g.run(`bnBacBack(${JSON.stringify(b)}, ${JSON.stringify(r)})`);
  assert.equal(tra({ pf: 10 }), 260, 'cả hai bên đôi hoàn hảo vẫn chỉ 25:1');
  assert.equal(tra({ p: 10, b: 10, t: 10, pp: 10, bp: 10, pf: 10, ep: 10, tai: 10, xiu: 10 }), 10 + 10 + 90 + 120 + 120 + 260 + 60 + 25);
  const nam = van([[2, 0], [3, 1], [4, 0]], [[10, 0], [7, 1]]);
  assert.equal(tra({ tai: 11 }, nam), 16); assert.equal(tra({ xiu: 11 }, hoa), 27);
  for (let v = 10; v <= 2000; v++) for (const [k, r] of [['tai', nam], ['xiu', hoa]]) {
    const x = tra({ [k]: v }, r);
    assert.ok(x <= v * HE[k] + 1e-9 && x > v * HE[k] - 1, `${k} ${v}`);
    if (v >= 20) assert.ok(tra({ [k]: 10 }, r) + tra({ [k]: v - 10 }, r) <= x);
  }
  // Chi co ma ket qua ma dat cua phu: nem loi, khong tra mo
  assert.throws(() => g.run(`bnBacBack({ pp: 10 }, 'p')`)); assert.throws(() => g.run(`bnBacBack({ tai: 10 }, 'p')`));
});

test('cửa phụ: soi.js tính lại độc lập khớp game, sửa lá hay kết quả thì không đọc được', () => {
  const bets = { p: 10, b: 30, t: 10, pp: 11, bp: 13, pf: 17, ep: 19, tai: 23, xiu: 29 };
  let s = 7; const r = n => (s = (s * 48271) % 2147483647) % n;
  g.ctx.__r = r;
  for (let i = 0; i < 3000; i++) {
    const x = j('(() => { const c = bnShoe(6, __r); let i = 0; return bnBacPlay(() => c[i++]); })()');
    assert.equal(BAN.baccarat.tra(bets, x.win, [x.p, x.b]), g.run(`bnBacBack(${JSON.stringify(bets)}, ${JSON.stringify(x)})`), JSON.stringify(x));
    assert.equal(bcSai([x.p, x.b]), '');
  }
  const la = [[[9, 0], [9, 1]], [[8, 0], [13, 1]]];
  assert.equal(BAN.baccarat.tra({ pp: 10 }, 't', la), 120);
  for (const hu of [undefined, null, [], [la[0]], [la[0], 'x'], [[[9, 0]], la[1]]]) assert.equal(BAN.baccarat.tra({ pp: 10 }, 't', hu), undefined);
  assert.equal(BAN.baccarat.tra({ pp: 10 }, 'p', la), undefined, 'bảng cầu khác lá');
});

test('soi.js: luật rút lá thứ ba viết riêng khớp game ở mọi tổ hợp điểm; mỗi bốn lá đầu chỉ một cách rút được nhận', () => {
  const choi = g.run('bnBacPlay'), la = d => [d === 0 ? 13 : d === 1 ? 14 : d, 0], l = Array(6); let n = 0;
  for (let i = 0; i < 1e6; i++) {
    for (let k = 0, x = i; k < 6; k++, x = x / 10 | 0) l[k] = la(x % 10);
    let u = 0; const r = choi(() => l[u++]);
    if (bcSai([r.p, r.b]) !== '') assert.fail(JSON.stringify(r));
    if (i % 7) continue; // ba cach rut con lai cua cung sau la: deu phai bi bat
    const p = [l[0], l[2]], b = [l[1], l[3]];
    for (const [x, y] of [[[], []], [[l[4]], []], [[], [l[4]]], [[l[4]], [l[5]]]]) if ((p.length + x.length !== r.p.length || b.length + y.length !== r.b.length)) { n++; if (!bcSai([[...p, ...x], [...b, ...y]])) assert.fail(JSON.stringify([p, x, b, y])); }
  }
  assert.ok(n > 4e5);
  for (const hu of [null, 'x', [], [[[9, 0], [9, 0]]], [[[9, 0], [9, 0]], [[1, 0], [9, 0]]], [[[9, 0], [9, 4]], [[2, 0], [9, 0]]]]) assert.ok(bcSai(hu));
});

test('soi: lá sai luật rút hay khác bảng cầu thì ghi, kể cả chỉ đặt cửa chính; thiếu lá hoặc lá ván trước còn nguyên (tab bản cũ) thì im', () => {
  const chan = { free: 0, paid: 0, locked: 0, spins: 0, spun: '', prog: {} }, tot = [[[9, 0], [9, 1]], [[10, 0], [7, 1]]], truoc = { done: true, hist: ['b'], cau: ['b'], last: { b: 100 }, la: [[[2, 0], [5, 1]], [[9, 0], [10, 1]]] };
  const xet = (last, k, net, la, o) => soi({ ...chan, chip: 1000, played: 1, log: [['baccarat', 95]], live: { baccarat: truoc } }, { ...chan, chip: 1000 + net, played: 2, log: [['baccarat', net], ['baccarat', 95]], live: { baccarat: { done: true, hist: ['b', k], cau: ['b', k], last, la } } }, o).map(x => x.ma);
  assert.deepEqual(xet({ p: 100 }, 'p', 100, tot), []); assert.deepEqual(xet({ pp: 100 }, 'p', 1100, tot), []);
  assert.deepEqual(xet({ p: 100 }, 'p', 100, undefined), []); assert.deepEqual(xet({ p: 100 }, 'p', 100, truoc.la), []);
  const it = [[[2, 0], [2, 1]], [[10, 0], [3, 1]]]; // Con 4 diem ma khong rut
  assert.ok(xet({ p: 100 }, 'p', 100, it).includes('van_do')); assert.ok(xet({ pp: 100 }, 'p', 1100, it).includes('van_do')); assert.ok(xet({ p: 100 }, 'p', 100, it, { chinh: new Set(['baccarat']) }).includes('van_do'), 'đổi mức trả không đổi luật rút');
  assert.ok(xet({ b: 100 }, 'b', 95, tot).includes('van_do'), 'lá ra Con mà bảng cầu ghi Cái');
  assert.ok(xet({ pp: 100 }, 'p', 1100, undefined).includes('van_do')); assert.ok(xet({ t: 100 }, 't', 900, [[[9, 0], [13, 1]], [[14, 2], [8, 3]]]).includes('sai_ket_qua'), 'Hòa trả 8:1, khai theo 9:1');
});

test('mọi cửa dưới 100% ở mức mặc định và mọi mức quản trị đặt được (85 đến 99, bước 0,5), tính theo hệ số đã làm tròn', () => {
  const { LUAT } = require('../choi.js'), KQ = {
    p: { win: 'p', p: [[9, 0], [9, 0]], b: [[2, 0], [3, 0]] }, b: { win: 'b', p: [[2, 0], [3, 0]], b: [[9, 0], [9, 0]] }, t: { win: 't', p: [[9, 0], [9, 0]], b: [[9, 1], [9, 1]] },
    tai: { win: 'p', p: [[2, 0], [3, 0], [4, 0]], b: [[10, 0], [7, 0]] } };
  // Xac suat dem het 6 la, 4 la dau (chay rieng, khong dung ham cua game): Con, Cai, Hoa, roi cua phu
  const HOA = .09515596802364, P = { p: .446246609343596, b: .458597422632762, t: HOA, pp: 31 / 415, bp: 31 / 415, ep: .143816871866876, pf: .0334502342457524, tai: .621131509119719, xiu: .378868490880281 };
  const van = { p: 'p', b: 'b', t: 't', pp: 'p', bp: 'b', ep: 'p', pf: 'p', tai: 'tai', xiu: 'p' };
  for (const muc of [undefined, ...Array.from({ length: 29 }, (_, i) => 85 + i / 2)]) for (const k in P) {
    const he = LUAT.baccarat.tra({ cua: { [k]: 1e6 } }, KQ[van[k]], muc) / 1e6, rtp = P[k] * he + (k === 'p' || k === 'b' ? HOA : 0);
    assert.ok(rtp < .995, `${k} ở mức ${muc}: ${rtp}`);
    if (muc) assert.ok(Math.abs(rtp - muc / 100) < .0035, `${k} ở mức ${muc}: ${rtp}`);
  }
});
