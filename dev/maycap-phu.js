// Chi ban DEV: may chia cap (maycap.js) trong luong phu cua maynghi.js. Nap DUNG maycap.js tren mot kho trong bo nho, chep vao cap va tham so hoc ma may chu gui kem moi viec (dev.js),
// nen luong phu danh y het luong chinh. Khong nap tep nay o luong chinh: no thay cac bang cap ma maycap.js dang doc.
const { DatabaseSync } = require('node:sqlite'), { taoMayCap } = require('./maycap.js');
const db = new DatabaseSync(':memory:'), q = sql => db.prepare(sql);
taoMayCap({ store: { db, q }, pub: () => null, Err: Error, audit() {} });
let cu = '';
module.exports = {
  dat(cap) {
    const moi = JSON.stringify(cap); if (!cap || moi === cu) return;
    db.exec('DELETE FROM dev_maycap; DELETE FROM dev_mayhoc');
    for (const x of cap.ghe) q('INSERT INTO dev_maycap VALUES(?, ?)').run(x.tro, x.ghe);
    for (const x of cap.hoc) q('INSERT INTO dev_mayhoc(tro, cap, th) VALUES(?, ?, ?)').run(x.tro, x.cap, x.th);
    cu = moi;
  },
};
