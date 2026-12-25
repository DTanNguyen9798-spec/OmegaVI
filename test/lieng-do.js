// Do Lieng voi nguoi choi gioi nhat: biet bai minh va dung nguong cua tung ghe may (LG_CAP), moi tay bai chon nuoc lai nhat (up, theo, to).
// May chi nhin bai cua no va nuoc cua nguoi choi nen day la nuoc dap tot nhat; bai ba may lay mau bang so ngau nhien co hat co dinh.
// Chay: node test/lieng-do.js [mau moi tay] [buoc]   (mac dinh 1000 mau, du 22.100 tay; khoang vai phut, mot tien trinh)
// tren: chon nuoc va tinh tien tren cung mau (lech len, la chan tren). duoi: chon bang nua mau nay, tinh bang nua kia (khong lech).
const { load } = require('./load.js');
function do_(toHop, mau, buoc) {
  const G = load('g/lieng.js'), J = c => JSON.parse(G.run(`JSON.stringify(${c})`));
  const la = [];
  for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) la.push([r, s]);
  const xet = G.run('lgXet'), cap = J('LG_CAP'), [he0, he1] = J('LG_HE'), them = J('LG_THEM');
  const tay = [], so = new Int32Array(52 ** 3), v = [];
  for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) for (let k = j + 1; k < 52; k++) {
    for (const [a, b, c] of [[i, j, k], [i, k, j], [j, i, k], [j, k, i], [k, i, j], [k, j, i]]) so[a * 2704 + b * 52 + c] = tay.length;
    tay.push([i, j, k]); v.push(xet([la[i], la[j], la[k]]).v);
  }
  const xep = [...v.keys()].sort((a, b) => v[a] - v[b]), manh = new Float64Array(v.length);
  xep.forEach((t, i) => manh[t] = i && v[xep[i - 1]] === v[t] ? manh[xep[i - 1]] : i / v.length);
  let x = 12345;
  const rnd = n => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) % n; };
  const tren = toHop.map(() => 0), duoi = toHop.map(() => 0), dat = toHop.map(() => 0), q = [0, 0, 0], hon = [0, 0, 0];
  let n = 0;
  for (let h = 0; h < tay.length; h += buoc, n++) {
    const con = [];
    for (let c = 0; c < 52; c++) if (!tay[h].includes(c)) con.push(c);
    const S = toHop.map(() => [[0, 0], [0, 0]]);
    for (let m = 0; m < mau; m++) {
      for (let i = 0; i < 9; i++) { const j = i + rnd(49 - i), t = con[i]; con[i] = con[j]; con[j] = t; }
      for (let p = 0; p < 3; p++) { const k = so[con[3 * p] * 2704 + con[3 * p + 1] * 52 + con[3 * p + 2]]; q[p] = manh[k]; hon[p] = v[k] > v[h]; }
      for (let c = 0; c < toHop.length; c++) for (let a = 0; a < 2; a++) {
        const bo = 1 + them[a ? 'to' : 'theo'];
        let vao = 0, thua = 0;
        for (let p = 0; p < 3; p++) if (q[p] >= cap[toHop[c][p]][a]) { vao++; thua |= hon[p]; }
        S[c][a][m & 1] += (thua ? 0 : (bo * (1 + vao) + 3 - vao) * he0 / he1) - bo; // chan tren: chua tru phan lam tron xuong
      }
    }
    for (let c = 0; c < toHop.length; c++) {
      const s = S[c], ev = a => (s[a][0] + s[a][1]) / mau, chon = [-1, s[0][0] / (mau / 2), s[1][0] / (mau / 2)], b = chon.indexOf(Math.max(...chon));
      tren[c] += Math.max(-1, ev(0), ev(1));
      duoi[c] += b ? s[b - 1][1] / (mau / 2) : -1;
      dat[c] += b ? 1 + them[b > 1 ? 'to' : 'theo'] : 1;
    }
  }
  // lai: so muc (ga) nguoi choi lai trung binh moi van; thu: ti le thu ve tren tong dat
  return toHop.map((c, i) => ({ cap: c.join(''), tren: tren[i] / n, duoi: duoi[i] / n, dat: dat[i] / n, thu: 1 + tren[i] / dat[i] }));
}
// Moi to hop cap cua ba ghe (thu tu ghe khong doi ket qua)
const TO_HOP = [];
for (let a = 1; a <= 5; a++) for (let b = a; b <= 5; b++) for (let c = b; c <= 5; c++) TO_HOP.push([a, b, c]);
module.exports = { do_, TO_HOP };
// node --test cung nap tep nay (thu muc test/): khi do khong chay phep do dai
if (require.main === module && !process.env.NODE_TEST_CONTEXT) for (const r of do_(TO_HOP, +process.argv[2] || 1000, +process.argv[3] || 1))
  console.log(`cap ${r.cap}: thu ${(r.thu * 100).toFixed(2)}% · lai ${r.duoi.toFixed(4)} den ${r.tren.toFixed(4)} muc/van · dat ${r.dat.toFixed(2)} muc`);
