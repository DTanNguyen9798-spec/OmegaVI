// Bang "Luat va he so" tren san (ban DEV, g/luoi.js): liet ke DU moi loai that su ra san cua tung tro:
// loai goc (luLoai, gom boss ld*) va moi bien the trong LU_BIENTHE. Moi o co hinh, ten, he so dung voi loai goc.
// Bang duoc tu sinh tu du lieu, test doi chieu voi du lieu goc (khong dua vao chinh ham sinh bang).
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { load } = require('./load.js');
const ROOT = path.join(__dirname, '..');
const plain = v => JSON.parse(JSON.stringify(v));

test('moi tro: bang co du loai goc va moi bien the trong LU_BIENTHE, khong thieu, khong lap', () => {
  const g = load('g/luoi.js');
  const vungs = plain(g.run('Object.keys(LU_VUNG)'));
  const bienthe = plain(g.run('LU_BIENTHE'));
  for (const id of vungs) {
    const goc = plain(g.run(`luLoai('${id}')`));
    const ten = plain(g.run(`luBangLoai('${id}').map(f => ({ id: f.id, hinh: luV(f), name: f.name, m: f.m, goc: f.goc ? f.goc.id : null }))`));
    // ky vong tinh doc lap: loai goc + cac bien the trong du lieu goc
    const kyVong = [...goc.map(f => f.id), ...Object.values(bienthe[id] || {}).flat().map(x => x[0])];
    const thuc = ten.map(f => f.hinh);
    assert.equal(thuc.length, kyVong.length, `${id}: so o ${thuc.length} khac ky vong ${kyVong.length}`);
    assert.deepEqual([...thuc].sort(), [...kyVong].sort(), `${id}: tap hinh khac ky vong`);
    assert.equal(new Set(thuc).size, thuc.length, `${id}: co hinh bi lap`);
  }
});

test('bang nhom: moi o chi nam trong mot nhom; loai boss (ld*) nam o nhom Boss, khong lot vao nhom thuong', () => {
  const g = load('g/luoi.js');
  for (const id of plain(g.run('Object.keys(LU_VUNG)'))) {
    const nhom = plain(g.run(`luBangNhom('${id}').map(([n, ds]) => [n, ds.map(f => ({ hinh: luV(f), boss: !!f.boss }))])`));
    const tong = nhom.flatMap(([, ds]) => ds.map(x => x.hinh));
    assert.equal(tong.length, new Set(tong).size, `${id}: o bi trung giua cac nhom`);
    const bang = plain(g.run(`luBangLoai('${id}').length`));
    assert.equal(tong.length, bang, `${id}: nhom khong du hoac thua o`);
    for (const [n, ds] of nhom) {
      if (n === 'Boss') assert.ok(ds.every(x => x.boss), `${id}: nhom Boss co o khong phai boss`);
      else assert.ok(ds.every(x => !x.boss), `${id}: nhom ${n} co boss`);
    }
  }
});

test('he so va ten dung: bien the giu he so cua loai goc, ten lay tu LU_BIENTHE; loai goc giu ten va he so cua LU_VUNG', () => {
  const g = load('g/luoi.js');
  for (const id of plain(g.run('Object.keys(LU_VUNG)'))) {
    const goc = plain(g.run(`luLoai('${id}').map(f => ({ id: f.id, name: f.name, m: f.m }))`));
    const bienthe = plain(g.run(`LU_BIENTHE['${id}'] || {}`));
    const hang = plain(g.run(`luBangLoai('${id}').map(f => ({ hinh: luV(f), id: f.id, name: f.name, m: f.m, goc: !!f.goc }))`));
    for (const x of hang.filter(h => !h.goc)) {
      const g0 = goc.find(f => f.id === x.hinh);
      assert.ok(g0, `${id}: loai goc ${x.hinh} khong co trong luLoai`);
      assert.equal(x.m, g0.m, `${id}/${x.hinh}: he so ${x.m} khac ${g0.m}`);
      assert.equal(x.name, g0.name, `${id}/${x.hinh}: ten khac`);
    }
    for (const [goc0, ds] of Object.entries(bienthe)) {
      const f0 = goc.find(f => f.id === goc0);
      assert.ok(f0, `${id}: bien the cua ${goc0} nhung loai goc khong ra san`);
      for (const [hinh, ten] of ds) {
        const o = hang.find(h => h.hinh === hinh);
        assert.ok(o, `${id}: thieu bien the ${hinh}`);
        assert.equal(o.m, f0.m, `${id}/${hinh}: he so bien the phai bang loai goc ${goc0}`);
        assert.equal(o.name, ten, `${id}/${hinh}: ten bien the sai`);
      }
    }
  }
});

test('co hinh: moi o co anh tren san (LU_ANH) va tep webp tren dia', () => {
  const g = load('g/luoi.js');
  const vung = plain(g.run(`Object.fromEntries(Object.keys(LU_VUNG).map(id => [id, LU_VUNG[id].thu]))`));
  const anh = plain(g.run('Object.keys(LU_ANH)'));
  for (const id of Object.keys(vung)) {
    const hang = plain(g.run(`luBangLoai('${id}').map(f => luV(f))`));
    for (const hinh of hang) {
      assert.ok(anh.includes(hinh), `${id}: ${hinh} khong co trong LU_ANH`);
      const dau = plain(g.run(`luHinh('${hinh}')`));
      const tep = [path.join(ROOT, 'assets/generated', vung[id], 'lop', dau + '.webp'), path.join(ROOT, 'assets/generated/cadev/lop', dau + '.webp'), path.join(ROOT, 'assets/generated/cadev/lop', dau + 'v.webp') /* boss ve lai: dai chinh la dai boi (LU_VL) */];
      assert.ok(tep.some(p => fs.existsSync(p)), `${id}: thieu tep hinh cho ${hinh} (${tep[0]})`);
    }
  }
});
