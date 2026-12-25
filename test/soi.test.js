// Bo soi (soi.js): cac cho tung sot, do bang tai/do-soi.js. Moi luat phai bat ban sua va im voi van that
const test = require('node:test'), assert = require('node:assert'), { soi } = require('../soi.js'), { nap } = require('../maychoi.js');
const w = x => ({ chip: 1e6, free: 0, paid: 0, locked: 0, spins: 0, spun: '', played: 5, log: [], prog: {}, live: {}, ...x }), ma = (a, b, o) => soi(a, b, o).map(x => x.ma), chep = structuredClone;
// Mot van moi: log them dong net, chip khop so
const sau = (cu, id, net, live, them = {}) => { const m = chep(cu); m.chip += net; m.played++; m.log = [[id, net], ...m.log]; if (live) m.live[id] = live; return Object.assign(m, them); };

test('Banh Xe, Baccarat, Rong Ho: tinh lai tu cua dat va ket qua cuoi trong bang cau; khop luat tro o moi ket qua; ban sua bi ghi', () => {
  const L = nap(), J = s => JSON.parse(L(`JSON.stringify(${s})`)), tra = (id, b, k) => J(id === 'roulette' ? `Object.entries(${JSON.stringify(b)}).reduce((s, [c, v]) => s + v * bnRouMul(c, ${k}), 0)` : `${id === 'longho' ? 'bnLhBack' : 'bnBacBack'}(${JSON.stringify(b)}, ${JSON.stringify(k)})`);
  const CUA = { longho: [['d', 't', 'h'], ['d', 't', 'h']], baccarat: [['p', 'b', 't'], ['p', 'b', 't']], roulette: [[...Array.from({ length: 37 }, (_, i) => 'n' + i), ...J('Object.keys(BN_OUT)')], Array.from({ length: 37 }, (_, i) => i)] };
  for (const [id, [cua, kq]] of Object.entries(CUA)) for (const k of kq) {
    const ds = [...cua.map((c, i) => ({ [c]: [10, 37, 505][i % 3] })), { [cua[0]]: 100, [cua[1]]: 55, [cua[2]]: 11 }], cu = w({ live: { [id]: { done: true, hist: [kq[0]], cau: [kq[0]], last: null } } });
    for (const b of ds) {
      const dat = Object.values(b).reduce((s, v) => s + v, 0), net = tra(id, b, k) - dat, live = { done: true, hist: [kq[0], k], cau: [kq[0], k], last: b };
      assert.deepEqual(ma(cu, sau(cu, id, net, live)), [], JSON.stringify([id, b, k]));
      assert.ok(ma(cu, sau(cu, id, net + dat, live)).includes('sai_ket_qua'), 'khai lời thêm'); assert.deepEqual(ma(cu, sau(cu, id, net + dat, live), { chinh: new Set([id]) }).filter(x => x === 'sai_ket_qua'), [], 'quản trị đã đổi tỉ lệ thì thôi');
    }
  }
  const cu = w({ live: { longho: { done: true, hist: ['d'], cau: ['d'], last: { d: 100 } } } }); assert.ok(ma(cu, sau(cu, 'longho', 100)).includes('van_do'), 'ván mới mà bảng cầu không thêm gì'); assert.ok(ma(cu, sau(cu, 'longho', 100, { done: true, hist: ['d', 'x'], cau: ['d', 'x'], last: { d: 100 } })).length); assert.ok(ma(cu, sau(cu, 'longho', 100, { done: true, hist: ['d', 'd'], cau: ['d', 'd'], last: { d: 50, z: 50 } })).length);
  const x = sau(cu, 'taixiu', 100); assert.deepEqual(ma(cu, x), [], 'chơi trò khác thì không xét');
});

test('Cao Thap: chi duoc thua het hay lay dung so dang giu; chua doan dung lan nao thi khong lay duoc', () => {
  const cu = w(), van = (net, g) => ma(cu, sau(cu, 'caothap', net, { bet: 100, done: true, c: [9, 1], ...g }));
  assert.deepEqual(van(-100, { pot: 100, n: 0 }), []); assert.deepEqual(van(-100, { pot: 260.4, n: 2 }), []); assert.deepEqual(van(160, { pot: 260.4, n: 2 }), []);
  for (const [net, g] of [[161, { pot: 260.4, n: 2 }], [-10, { pot: 260.4, n: 2 }], [0, { pot: 100, n: 0 }], [500, { pot: 260.4, n: 2 }]]) assert.ok(van(net, g).includes('sai_ket_qua'), JSON.stringify([net, g]));
});

const me = x => ({ done: false, bet: 0, back: 0, shots: 0, air: 0, airN: 0, got: {}, ...x });
test('ban ca: me da xong thi lich su phai dung bang thu tru ban; me duoi 10 chip khong vao so van nhung me lon thi phai vao', () => {
  const cu = w(), g = me({ done: true, bet: 300, back: 500, shots: 3, got: { com: 1 } }); assert.deepEqual(ma(cu, sau(cu, 'luoi', 200, g)), []); assert.ok(ma(cu, sau(cu, 'luoi', 2000, g)).includes('sai_ket_qua')); assert.ok(ma(cu, sau(cu, 'luoi', -30, g)).includes('sai_ket_qua'));
  const nho = me({ done: true, bet: 6, back: 12, shots: 3, got: { com: 1 } }); assert.deepEqual(ma(cu, sau(cu, 'luoi', 6, nho, { played: 5 })), []);
  assert.ok(ma(cu, sau(cu, 'luoi', 200, g, { played: 5 })).includes('so_van')); // me lon khong tang so van
  const hai = sau(sau(cu, 'luoi', 5000, null, { played: 5 }), 'luoi', 6, nho, { played: 5 }); assert.ok(ma(cu, hai).includes('so_van'), 'dòng cũ hơn thắng quá mức một mẻ dưới 10 chip');
});
test('ban ca, me dang tiep: chip ban, chip thu them phai khop so vien va so ca moi; nha vien dang bay va chuyen me khong bi ghi oan', () => {
  const a = me({ bet: 1000, back: 400, shots: 10, air: 200, airN: 2, got: { com: 2 } }), cu = w({ live: { luoi: a } }), tiep = x => { const b = { ...chep(a), ...x }, m = chep(cu); m.live.luoi = b; m.chip += (b.back - b.bet) - (a.back - a.bet); return ma(cu, m); };
  const im = [{ air: 0, airN: 0 }, { bet: 800, shots: 8, air: 0, airN: 0 }, { bet: 1500, shots: 15, air: 0, airN: 0 }, { bet: 1500, back: 1400, shots: 15, air: 0, airN: 0, got: { com: 2, he: 1 } }, { back: 30400, got: { com: 2, rong: 1 }, air: 0, airN: 0 }];
  // Viec cua test: chip o vi khop so (khong bao chip_thua) nen chi con luat ve me
  for (const x of im) assert.deepEqual(tiep(x), [], JSON.stringify(x));
  for (const x of [{ back: 5400 }, { back: 5400, got: { com: 1, he: 5 } }, { bet: 60000, shots: 11 }, { bet: 1000, shots: 1500, air: 0, airN: 0 }, { back: 1e6, bet: 1100, shots: 11, got: { com: 3 } }, { got: { com: 1 }, back: 400 }]) assert.ok(tiep(x).includes('van_do'), JSON.stringify(x));
  // Me cu het, me moi mo trong cung lan luu
  const b = me({ bet: 300, back: 0, shots: 3 }), m = sau(cu, 'luoi', -600, b); m.chip = cu.chip - 300; assert.deepEqual(ma(cu, m), []);
  // Me cu xong, me sau ban mot vien roi duoc hoan nen dong rong, khong ghi lich su
  const r = sau(cu, 'luoi', -600, me({ done: true })); r.chip = cu.chip; assert.deepEqual(ma(cu, r), []);
});

test('ban ca that: 12.000 viec ngau nhien (ban, trung, hoan, phao, phi, keo luoi, luu bat cu luc nao) o ca nam vung, khong lan nao bi ghi oan', () => {
  const L = nap(); let s = 7; const r = n => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) % n; };
  L('w = { chip: 1e8, free: 0, paid: 0, locked: 0, spins: 0, spun: "", played: 0, log: [], prog: {}, live: {}, calm: true }'); const lay = () => JSON.parse(L('JSON.stringify(w)')), vung = JSON.parse(L('JSON.stringify(Object.keys(LU_VUNG))'));
  let cu = lay(), bay = [], id = vung[0], lan = 0;
  for (let i = 0; i < 12000; i++) {
    const v = r(100), muc = [3, 10, 50, 100, 500, 5000][r(6)], phao = r(4) === 0;
    if (v < 45) { const tra = phao ? muc * 2 : muc; L(`luVg = '${id}'; luShoot(${tra})`); bay.push([muc, tra, phao]); }
    else if (v < 78 && bay.length) { const [m, tra, ph] = bay.shift(), ca = r(5); L(`luVg = '${id}'; { const f = luLoai()[${ca} % luLoai().length]; luHit(${m}, ${ph ? `{ ...f, tra: ${tra}, bat: 2 }` : 'f'}); }`); }
    else if (v < 84 && bay.length) { const [, tra] = bay.shift(); L(`luRefund(${tra})`); }
    else if (v < 86) L('luPhi(5000)');
    else if (v < 91) { L('luHaul()'); bay = []; if (!r(3)) id = vung[r(vung.length)]; L(`luVg = '${id}'`); }
    else if (v >= 93) { const moi = lay(), l = soi(cu, moi, { giaPhao: Object.fromEntries(vung.map(x => [x, 2])) }); if (moi.played - cu.played <= 20) { lan++; assert.deepEqual(l, [], JSON.stringify([cu.live[id], moi.live[id], moi.log.slice(0, 3)])); } cu = moi; }
  }
  assert.ok(lan > 500);
});
