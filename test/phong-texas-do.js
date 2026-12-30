// Do Texas Hold'em neu ban MOT nguoi that an thua chip that voi ghe tu dong (hien KHONG cho: ban tap, hoan du chip). Chay tay: node test/phong-texas-do.js [so van moi cach]
// Luat, cach danh cua ghe tu dong, phe 5% lay thang tu dev/phong-texas.js. Moi van nguoi mang 100 mu lon, ghe tu dong 20-100.
// Thu ve = tong chip tra / tong chip nguoi do THAT SU bo vao pot. Cac cach danh duoi day don gian, khong nhin bai ai, nen con so cao nhat o day chi la muc THAP NHAT
// nguoi gioi dat duoc. Cach dau thu tren 100%: ly do ban mot nguoi phai la ban tap.
const N = require('../dev/phong-texas.js');
const gieo = a => n => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n); };
const xem = c => ({ viec: c.theo ? 'theo' : 'xem' }), bo = c => ({ viec: c.theo ? 'up' : 'xem' });
const to = (g, c, k) => c.toMin === null ? xem(c) : { viec: 'to', so: Math.max(c.toMin, Math.min(c.toMax, Math.round(g.cao + k * (g.tong.reduce((s, x) => s + x, 0) + c.theo)))) };
// Vao preflop khi suc bai >= vao (to to), sau flop cuoc k lan pot khi suc bai >= manh, theo khi >= giu, con lai up
const chinh = ({ vao, to: k, manh, giu }) => (g, p, c) => {
  const s = N.sucBai(g, p);
  if (g.vong === 0) return s >= vao ? (k >= 99 ? { viec: c.toMax === null ? (c.theo ? 'theo' : 'xem') : 'het' } : to(g, c, k)) : bo(c);
  return s >= manh ? (k >= 99 ? (c.toMax === null ? xem(c) : { viec: 'het' }) : to(g, c, k)) : s >= giu ? xem(c) : bo(c);
};
// Cach tim duoc bang do luoi nguong roi leo doi: preflop chi theo bai manh, sau flop theo vua phai, chi cuoc nho (1/4 pot) khi bai rat manh
const rinh = (g, p, c) => {
  const s = N.sucBai(g, p), pot = g.tong.reduce((a, b) => a + b, 0);
  if (g.vong === 0) return s >= .6 ? xem(c) : s >= .15 && c.theo <= 100 ? xem(c) : bo(c);
  if (s >= .9) return to(g, c, .25);
  return s >= .65 && c.theo <= pot * .3 ? xem(c) : bo(c);
};
const CACH = {
  'rình: theo rẻ, cược nhỏ bài rất mạnh (dò được)': rinh,
  'theo hết, không tố': (g, p, c) => xem(c),
  'tất tay mọi ván': (g, p, c) => c.toMax === null ? xem(c) : { viec: 'het' },
  'tố nhỏ mọi ván (đánh lừa)': (g, p, c) => c.toMin === null ? xem(c) : { viec: 'to', so: c.toMin },
  'tố pot mọi ván (đánh lừa)': (g, p, c) => to(g, c, 1),
  'chờ bài mạnh rồi tất tay': chinh({ vao: .65, to: 99, manh: .65, giu: .5 }),
  'chặt, cược giá trị 1 pot': chinh({ vao: .5, to: 1, manh: .65, giu: .45 }),
  'chặt, cược giá trị nửa pot': chinh({ vao: .35, to: .5, manh: .6, giu: .35 }),
  'lỏng, cược giá trị 1 pot': chinh({ vao: .2, to: 1, manh: .65, giu: .4 }),
};
function do_(cach, van, hat = 1) {
  const r = gieo(hat), khoi = [];
  for (let k = 0; k < 40; k++) {
    let dat = 0, tra = 0;
    for (let v = 0; v < van / 40; v++) {
      const g = N.chia(100, v % 4, r, [true, false, false, false], [10000]);
      while (!g.done) { const p = g.turn, l = p ? N.tuDong(g, p) : cach(g, 0, N.chon(g, 0)); if (N.di(g, p, l) === null && N.di(g, p, xem(N.chon(g, p))) === null) throw new Error('nước sai ' + JSON.stringify(l)); }
      dat += N.dat(g, 0); tra += N.tra(g, 0, 100);
    }
    khoi.push([dat, tra]);
  }
  const D = khoi.reduce((s, x) => s + x[0], 0), T = khoi.reduce((s, x) => s + x[1], 0), tl = T / D, md = D / 40;
  const ss = 2 * Math.sqrt(khoi.reduce((s, [d, t]) => s + ((t - tl * d) / md) ** 2, 0) / 39 / 40);
  return { tl: tl * 100, ss: ss * 100, lai: (T - D) / van }; // lai: mu lon moi 100 van = chip / 100 (mu) * 100
}
module.exports = { do_, CACH };
if (require.main === module && !process.env.NODE_TEST_CONTEXT) {
  const van = +process.argv[2] || 100000;
  console.log(`${van} ván mỗi cách, hạt 1; ± là 2 lần sai số chuẩn`);
  for (const [ten, c] of Object.entries(CACH)) { const x = do_(c, van); console.log(`${ten}: thu về ${x.tl.toFixed(1)}% ± ${x.ss.toFixed(1)}, lãi ${x.lai.toFixed(1)} mù lớn mỗi 100 ván`); }
}
