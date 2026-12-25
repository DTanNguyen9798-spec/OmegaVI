// Giao dich chay vat qua nua dem: dong so cai mang gio luc bao ly do (cung ngay voi so nguon), khong phai luc chot
const test = require('node:test'), assert = require('node:assert'), { DatabaseSync } = require('node:sqlite'), { moSoCai } = require('../socai.js');

test('sổ cái: khoản báo trước nửa đêm vẫn thuộc ngày đó dù giao dịch chốt sau nửa đêm', t => {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE players(id INTEGER PRIMARY KEY, name TEXT, w TEXT)');
  const q = s => db.prepare(s), tx0 = fn => { db.exec('BEGIN'); const r = fn(); db.exec('COMMIT'); return r; };
  const so = moSoCai({ db, q, tx: tx0 }), dem = new Date(2027, 0, 2).getTime(), that = Date.now; let gio = dem - 1000;
  Date.now = () => gio; t.after(() => { Date.now = that; db.close(); });
  so.tx(() => {
    q("INSERT INTO players VALUES(1, 'a', ?)").run(JSON.stringify({ chip: 500 }));
    so.lyDo(1, 'chip', 200, 'qua'); gio = dem + 1000; so.lyDo(1, 'chip', 100, 'diemdanh');
  });
  assert.deepEqual(q("SELECT lydo, so, at FROM so_cai WHERE dv = 'chip' ORDER BY id").all().map(x => [x.lydo, x.so, x.at - dem]),
    [['dau', 200, -1000], ['qua', 200, -1000], ['diemdanh', 100, 1000]]);
});
