// Chi ban DEV: gom luat cua cac tro cho trang /toi tinh lai ket qua va tien tra ngay tren may nguoi choi (dev/tinhlai-tho.js).
// Khong chep luat lan nao: ma tro la chinh tep cua sanh, theo dung danh sach va thu tu nap() cua maychoi.js; phan luat cua choi.js, live.js cat nguyen van tu tep.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const doc = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

function tepLuat() { // [ten, ma] cua moi tep nap() dua vao hop luat, tru cach choi cua may
  const ra = [], chay = vm.runInContext;
  vm.runInContext = (ma, ctx, o) => { if (o?.filename && o.filename !== 'cachchoi') ra.push([o.filename, ma]); return chay(ma, ctx, o); };
  try { require('./maychoi.js').nap(); } finally { vm.runInContext = chay; }
  return ra;
}
// Phan dau tep, tu dau toi truoc moc: chi co luat, khong co viec cua may chu
function phanDau(f, moc) { const s = doc(f), i = s.indexOf(moc); if (i < 0) throw new Error(`${f}: không thấy mốc ${JSON.stringify(moc)}`); return s.slice(0, i); }
const CJS = {
  choi: `${phanDau('choi.js', '\nfunction taoChoi(')}\nmodule.exports = { LUAT, NHIEU, MAY_BAI, voiNguon, theoTile, tongDat, xemVan, rutHu/*{DEV*/, tron/*LIVE:}*/ };`,
  live: `${phanDau('live.js', '\nconst BANG = `')}\nmodule.exports = { LUAT, xepLaiShoe };`,
/*{DEV*/  vong: doc('dev/banchung-luat.js'), // vong chung cua Tai Xiu, Bau Cua, Dua Thu, Lo To
  rongho: doc('dev/rongho-luat.js'), // cua phu Rong Ho (tinh vao PHIEN: doi luat thi doi phien)
  phongChung: doc('dev/phong-chung.js'), // phong choi chung: tien cua van, roi chia bai va tung nuoc cua moi tro
  ...Object.fromEntries([['phongTienlen', 'tienlen'], ['phongDemla', 'demla'], ['phongSamloc', 'samloc'], ['phongPhom', 'phom'], ['phongLieng', 'lieng'], ['phongTexas', 'texas']].map(([k, f]) => [k, doc(`dev/phong-${f}.js`).replace(/\bhopLuat\b/g, 'L')])),
/*LIVE:}*/};
// choi.js, live.js doc luat bang L('bieu thuc'). Trang cam eval (CSP) nen moi bieu thuc viet san thanh mot ham
const BIEU = [...new Set(['VT', 'tnVan', 'ncVan', ...Object.values(CJS).flatMap(s => [...s.matchAll(/\bL\((['"])((?:(?!\1)[^\\\n])+)\1\)/g)].map(m => m[2]))])];
const TEP = tepLuat();
const PHIEN = crypto.createHash('sha256').update(JSON.stringify([TEP, CJS])).digest('hex').slice(0, 16); // doi bat ky chu nao trong ma tro thi doi

module.exports = { PHIEN, GOI: {
  nen: TEP.find(([f]) => f === 'nen')[1],
  goi: `self.LUAT_GOI = { phien: '${PHIEN}', tep: ${JSON.stringify(TEP.map(([f]) => f === 'nen' ? '/api/tinhlai?tep=nen' : '/' + f))},
bieu: {\n${BIEU.map(b => `${JSON.stringify(b)}: () => (${b}),`).join('\n')}\n},
cjs: {${Object.entries(CJS).map(([k, s]) => `\n${k}(module, require) {\n${s}\n},`).join('')}\n} };\n`,
} };
