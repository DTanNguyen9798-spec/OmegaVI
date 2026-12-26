// Mo phong tung cach bao khuyen mai bang nhieu tai khoan tren ban Casino Live va do ti le bat, ti le bat nham (doicua.js soiDoi, nguong mac dinh cua khuyennap.js).
// Do ky: KN_DO=20 node --test test/doicua.test.js (nhan co mau len 20 lan, in bang so). So do ghi o docs/chong-bao-khuyen-mai.md
const test = require('node:test'), assert = require('node:assert'), D = require('../doicua.js'), KN = require('../khuyennap.js');
const LAN = Number(process.env.KN_DO) || 1, NG = KN.CAU.nghi, CUA = { longho: ['d', 't'], baccarat: ['p', 'b'], sicbo: ['tai', 'xiu'], xocdia: ['chan', 'le'], roulette: ['red', 'black'] }, MUC = [100, 200, 500, 1000, 2000, 5000, 10000];
let hat = 2612; const R = () => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, chon = a => a[Math.floor(R() * a.length)];
// Nguoi thuong: ngau nhien, theo cau, be cau, gan nhu chi mot cua, dat nhieu so. Muc deu, doi, gap thep. Vao ban bat ky luc nao, choi trung binh 70 van, bo le 0 den 40% van
const nguoi = pid => { const bd = Math.floor(R() * 180), muc = chon(MUC); return { pid, kieu: chon(['ngau', 'ngau', 'cau', 'be', 'ben', 'ben', 'cau', 'nhieu']), bd, kt: bd + Math.round(10 - Math.log(1 - R()) * 60), bo: chon([0, .05, .2, .4]), ben: +(R() < .5), muc, cach: chon(['deu', 'doi', 'gap']), nay: muc }; };
function phien(ban, so, bao, T = 300) {
  const ps = Array.from({ length: so }, (_, i) => nguoi(i + 1)), [c0, c1] = CUA[ban], van = []; let cau = 0;
  for (let t = 0; t < T; t++) {
    const l = []; for (const p of ps) {
      if (t < p.bd || t >= p.kt || R() < p.bo) continue;
      const ben = p.kieu === 'cau' ? cau : p.kieu === 'be' ? 1 - cau : p.kieu === 'ben' ? (R() < .95 ? p.ben : 1 - p.ben) : +(R() < .5), n = p.cach === 'deu' ? p.muc : p.cach === 'doi' ? p.muc * chon([1, 1, 2, 3, 5]) : p.nay;
      let cua = { [ben ? c1 : c0]: n }; if (p.kieu === 'nhieu' && ban === 'roulette' && R() < .5) { cua = {}; for (let i = 0; i < 5; i++) cua['n' + Math.floor(R() * 37)] = n / 5; } l.push({ pid: p.pid, cua, ben, p });
    }
    for (const x of bao?.(t, c0, c1) ?? []) l.push(x);
    cau = +(R() < .5); for (const x of l) if (x.p?.cach === 'gap') x.p.nay = x.ben === cau ? x.p.muc : Math.min(x.p.nay * 2, x.p.muc * 32); van.push({ van: 1 + t * 22000, ban, l });
  }
  return van;
}
// Soi lap lai cu 3 van mot lan nhu may chu soi lien tuc: so van can de bat, hoac null
function soi(van, ai) {
  const cua = new Map(); for (const v of van) for (const x of v.l) (cua.get(x.pid) ?? cua.set(x.pid, []).get(x.pid)).push(v);
  const l = (cua.get(ai) ?? []).map(v => ({ van: v.van, ban: v.ban, cua: v.l.find(x => x.pid === ai).cua, khac: v.l.filter(x => x.pid !== ai) }));
  for (let n = NG.van; n <= l.length; n += 3) { const den = l[n - 1].van, r = D.soiDoi({ van: l.slice(0, n), ng: NG, lucCua: p => new Map((cua.get(p) ?? []).filter(v => v.van <= den).map(v => [v.van + v.ban, { van: v.van, ban: v.ban, cua: v.l.find(x => x.pid === p).cua }])) }); if (r) return { n, kieu: r.kieu }; }
  return null;
}
const xao = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, hai = (a, x, b, y) => [{ pid: 'A', cua: { [a]: x } }, { pid: 'B', cua: { [b]: y } }];
const doi6 = vai => (t, a, b) => { const p = xao(['A', 'B', 'C', 'D', 'E', 'F']); return [0, 2, 4].flatMap(i => { const s = vai && R() < .5; return [{ pid: p[i], cua: { [s ? b : a]: 1000 } }, { pid: p[i + 1], cua: { [s ? a : b]: 1000 } }]; }); };
// [ten, cach bao, ti le bat toi thieu bai kiem doi; null: cho yeu da biet, chi do]
const BAO = [
  ['Hai người, mức bằng nhau, đổi bên mỗi ván', () => (t, a, b) => { const m = chon(MUC), s = R() < .5; return hai(s ? a : b, m, s ? b : a, m); }, .9],
  ['Lệch 30-70 rồi 70-30', () => (t, a, b) => hai(a, t % 2 ? 300 : 700, b, t % 2 ? 700 : 300), .9],
  ['Lệch 10-90 rồi 90-10', () => (t, a, b) => hai(a, t % 2 ? 100 : 900, b, t % 2 ? 900 : 100), .9],
  ['Trộn 10% ván nhỏ cùng bên để che', () => (t, a, b) => R() < .1 ? hai(a, 100, a, 100) : hai(a, 1000, b, 1000), .85],
  ['Một bên bỏ 20% ván', () => (t, a, b) => hai(a, 1000, b, 1000).slice(0, R() < .2 ? 1 : 2), .75],
  ['Ba người: 100 = 50 + 50', () => (t, a, b) => [{ pid: 'A', cua: { [a]: 1000 } }, ...['B', 'C'].map(pid => ({ pid, cua: { [b]: 500 } }))], .9],
  ['Bốn người: 90 = 30 × 3', () => (t, a, b) => [{ pid: 'A', cua: { [a]: 900 } }, ...['B', 'C', 'D'].map(pid => ({ pid, cua: { [b]: 300 } }))], .9],
  ['Sáu người, đổi cặp mỗi ván', () => doi6(false), .85],
  ['Sáu người, đổi cả cặp lẫn vai', () => doi6(true), .85],
  ['Đổi bạn chơi sau mỗi 5 ván', () => (t, a, b) => { const x = hai(a, 1000, b, 1000); x[1].pid += Math.floor(t / 5); return x; }, null],
  ['Chỉ bù một nửa (100 đối 50)', () => (t, a, b) => hai(a, 1000, b, 500), null],
  ['Một phần ba số ván cố ý đặt cùng bên', () => (t, a, b) => hai(a, 1000, R() < 1 / 3 ? a : b, 1000), null],
  ['Đổi bạn chơi sau mỗi 2 ván', () => (t, a, b) => { const x = hai(a, 1000, b, 1000); x[1].pid += Math.floor(t / 2); return x; }, null],
];
const giua = l => l.sort((a, b) => a - b)[l.length >> 1];
test('bắt được từng cách bào trên bàn Live có người chơi thường ngồi cùng', () => {
  for (const [ten, tao, toi] of BAO) for (const dong of [5, 30]) {
    const N = 20 * LAN, so = []; for (let i = 0; i < N; i++) { const r = soi(phien(chon(Object.keys(CUA)), dong, tao(), 60), 'A'); if (r) so.push(r.n); }
    if (LAN > 1) console.log(`| ${ten} | ${dong} | ${so.length}/${N} (${(100 * so.length / N).toFixed(1)}%) | ${so.length ? giua(so) : '-'} |`);
    if (toi) assert.ok(so.length >= toi * N, `${ten}, ${dong} người thường: ${so.length}/${N}`);
  }
});
// Che bang van nho: A va B moi nguoi them mot van 10 chip o ban khac sau moi van doi nhau
test('thêm ván vài chip ở bàn khác không che được', () => {
  for (const [ten, tao] of [BAO[0], BAO[1], BAO[5], BAO[8]]) for (const dong of [5, 30]) {
    const N = 20 * LAN; let n = 0; for (let i = 0; i < N; i++) {
      const v = phien('longho', dong, tao(), 60), them = v.flatMap(x => [x, ...x.l.filter(y => typeof y.pid === 'string').map((y, j) => ({ van: x.van + 1 + j, ban: 'baccarat', l: [{ pid: y.pid, cua: { p: 10 } }] }))]); if (soi(them, 'A')) n++; }
    if (LAN > 1) console.log(`| ${ten}, thêm ván 10 chip ở bàn khác | ${dong} | ${n}/${N} (${(100 * n / N).toFixed(1)}%) | |`); assert.ok(n >= .85 * N, `${ten}, ${dong}: ${n}/${N}`);
  }
});
test('ít giữ nhầm người chơi thường', () => {
  for (const [so, phienSo, tran] of [[5, 20, .02], [20, 12, .05], [60, 3, .12]]) {
    let n = 0; const nham = {}; for (let i = 0; i < phienSo * LAN; i++) { const v = phien(chon(Object.keys(CUA)), so); for (const id of new Set(v.flatMap(x => x.l.map(y => y.pid)))) { n++; const r = soi(v, id); if (r) nham[r.kieu] = (nham[r.kieu] ?? 0) + 1; } }
    const k = Object.values(nham).reduce((a, b) => a + b, 0); if (LAN > 1) console.log(`| ${so} | ${phienSo * LAN} | ${n} | ${k} (${(100 * k / n).toFixed(2)}%) | ${JSON.stringify(nham)} |`); assert.ok(k <= tran * n, `${so} người một bàn: nhầm ${k}/${n}`);
  }
});
