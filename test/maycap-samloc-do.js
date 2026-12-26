// Do nhanh ti le thu ve cua nguoi choi Sam Loc truoc ba may DEV o tung cap (dev/maycap-luat.js), cung cac bo bai cho moi cap.
//   node test/maycap-samloc-do.js [giay moi cap] [hat] [cap,cap...]     (mac dinh 60 giay, hat 1, ca nam cap; mot tien trinh)
// Nguoi choi: kieu 'don' cua test/samloc-do.js (chan duoc la chan, bo nho nhat it pha bai, khong bao Sam). Ba may cung mot cap, tham so chua hoc.
// Moi bo bai choi 4 lan, nguoi choi lan luot di dau / thu hai / thu ba / thu tu; sai so tinh theo bo bai (95%).
const fs = require('node:fs'), path = require('node:path');
const { nap } = require('../maychoi.js'), { CACH } = require('./samloc-do.js');
const run = nap();
run(fs.readFileSync(path.join(__dirname, '../dev/maycap-luat.js'), 'utf8'));
const G = run('({ smNew, smBao, smDanh, smView, smLaBai, capSmDi, SM_GOC, SM_HOAN })'), [, don] = CACH.don;

function van(la, dau, muoi, cap) {
  const g = G.smNew(100, dau, la, muoi);
  for (let i = 0; !g.done && i < 1000; i++) {
    let ok;
    if (g.turn) ok = G.capSmDi(g, cap);
    else if (g.hoi) ok = G.smBao(g, 0, false);
    else ok = G.smDanh(g, 0, G.smLaBai(g.hands[0], don(G.smView(g, 0))));
    if (!ok) throw new Error('nuoc loi');
  }
  return g.win === 0 ? G.SM_GOC[g.sam === 0 ? 1 : 0] : g.sam === 0 ? 0 : G.SM_HOAN * (10 - g.hands[0].length);
}
const [giay = 60, hat = 1, ds = '1,2,3,4,5'] = process.argv.slice(2);
for (const cap of ds.split(',').map(Number)) {
  let x = +hat * 7919 | 0; const rd = () => (x = (Math.imul(x, 1664525) + 1013904223) | 0, (x >>> 0) / 2 ** 32);
  const het = Date.now() + giay * 1000; let n = 0, s = 0, s2 = 0;
  while (Date.now() < het || n < 2) {
    const d = [...Array(52).keys()]; for (let i = 51; i; i--) { const j = rd() * (i + 1) | 0, t = d[i]; d[i] = d[j]; d[j] = t; }
    const muoi = rd() * 2 ** 31 | 0;
    let z = 0; for (let dau = 0; dau < 4; dau++) z += van(d, dau, muoi, cap) / 4;
    n++; s += z; s2 += z * z;
  }
  const m = s / n, sai = 1.96 * Math.sqrt(Math.max(0, s2 / n - m * m) / (n - 1));
  console.log(`cấp ${cap}: ${n * 4} ván (${n} bộ bài) | người chơi thu ${(m * 100).toFixed(1)}% ±${(sai * 100).toFixed(1)}`);
}
