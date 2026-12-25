// Moi tro o trang chu va moi bang quang cao co canh song, hinh canh dung deu co tep that
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(R, f), 'utf8').replace(/\r\n/g, '\n'); // Windows co the lay ma ve voi CRLF
const js = doc('g/sanhsong.js'), co = p => assert.ok(fs.existsSync(path.join(R, 'assets/generated', p.replace('/', '/lop/') + '.webp')), p);
const IDS = [...doc('config.js').matchAll(/{ id: '(\w+)', name: '[^']+', cat:/g)].map(m => m[1]);
test('moi tro va bang diem danh, vong quay co canh song', () => {
  const bang = js.split('const SS_CANHS = {')[1].split('\n};')[0];
  // tro nam trong tep rieng tu them canh bang SS_CANHS.<ma> = ...
  const rieng = fs.readdirSync(path.join(R, 'g')).filter(f => f.endsWith('.js')).map(f => doc('g/' + f)).join('\n');
  const coVat = Object.keys(new Function(js.match(/const SS_VAT = \{[\s\S]*?\n\};/)[0] + ';return SS_VAT')());
  assert.match(bang, /Object\.keys\(SS_VAT\)/);
  for (const id of [...IDS, 'checkin', 'spin']) assert.ok(coVat.includes(id) || new RegExp(`(\\b${id}:)|'${id}'`).test(bang) || rieng.includes(`SS_CANHS.${id} =`), id);
  assert.match(doc('index.html'), /g\/luoi\.js.*g\/sanhsong\.js/s);
});
test('hinh trong canh co tep that', () => {
  for (const [, p] of js.matchAll(/'((?:trong|taixiu|baucua|sicbo|hainhip|xocdia|roulette|keno|thabi|thuyen|dieu|khobau|longho|longhoban|ruong|denlong|trungthu|caoboi|movang|xuongkeo|rongbien|dealer|ca)\/[a-z0-9]+)'/g)) if (!/\/(bc|chip|mat|may|sw)$/.test(p)) co(p);
});
test('o sanh vat chu de: du lop va khop khung voi o tinh; ban ca khong con sung hay ca boi quanh', () => {
  const vat = new Function(js.match(/const SS_VAT = \{[\s\S]*?\n\};/)[0] + ';return SS_VAT')(), anh = new Function(doc('g/anh.js').split('const anh3d')[0] + ';return ANH')();
  assert.equal(Object.keys(vat).length, 14);
  for (const [id, v] of Object.entries(vat)) {
    const lop = Object.keys(v.lop).map(t => 'o_' + t);
    ['o_canh', ...lop].forEach(t => co(id + '/' + t));
    assert.deepEqual(anh[id].map(([f]) => f).sort(), ['nen', 'o_canh', ...lop].sort(), id); // anh tinh va canh song cung mot bo hinh
  }
  assert.doesNotMatch(js.split('function ssVat(')[1].split('\n}\n')[0], /sung|LU_|ca\/(?!lop)/);
  assert.doesNotMatch(js, /'(caoboi|movang|xuongkeo)\/nv\d'/); // khong con nhan vat o sanh
});
test('canh rong dau ho: dau thu, mat, la bai dung hinh trong tro, co tep that, khong dung chip', () => {
  const canh = js.split('function ssLongHo(s) {')[1].split('\n}\n')[0];
  assert.ok(canh.includes("'longho/nen'"));
  for (const p of ['longho/nen', 'longho/daurong', 'longho/matrong', 'longho/dauho', 'longho/matho']) co(p);
  for (const p of ['lung', 'jden', 'jdo', 'qden', 'qdo', 'kden', 'kdo']) co('longho/' + p);
  assert.match(canh, /'\*Ks'/); // bo bai moi
  const thu = js.split('function ssDauThu(')[1].split('\n}\n')[0];
  assert.match(thu, /c\.scale\(-co, co\)/); // hai dau quay lung vao nhau, khong dau nhau
  assert.doesNotMatch(canh, /chip/i);
});
test('Tien Len, Xi Dach dung ban va bo bai moi; dung bo bai moi', () => {
  for (const id of ['tienlen', 'xidach']) for (const f of ['nen', 'ban_doc', 'ban_ngang']) co(id + '/' + f);
  co('tienlen/den');
  for (const f of ['ssTienLen', 'ssXiDach']) {
    const canh = js.split(`function ${f}(s) {`)[1].split('\n}\n')[0];
    assert.match(canh, /ssBanMoi\(s/); assert.match(canh, /'\*As'/); assert.doesNotMatch(canh, /'(10|[2-9JQKA])[shdc]'/);
  }
});
test('o sanh: canh song chi thay anh tinh khi du hinh, cho hinh tinh dang nhin thay tai truoc', () => {
  assert.match(js, /if \(!s\.hien && !ssThieu\) \{ s\.hien = 1;/);
  assert.match(js, /ssThieu = 0;\n\s*ssVe\(s,/);
  assert.match(js, /if \(!i\.complete\) ssThieu\+\+/); // hinh hong (complete, khong co be ngang) khong duoc giu canh mai
  assert.match(js, /if \(!ssNhe\) return;/);
  assert.match(doc('g/anh.css'), /\.anh:not\(\.co-song\)>\.song[^{]*\{visibility:hidden\}/); // canh ve do khong che nen cho
});
test('o sanh: nen luu san con thieu hinh thi khung sau van tinh la thieu; hinh hong thi khong cho mai', () => {
  const can = () => ({ getContext: () => ({ scale() {} }) }), anh = [];
  const ma = js.slice(js.indexOf('const SS_GOC'), js.indexOf('const ssK =')) + js.match(/function ssNen[\s\S]*?\n}\n/)[0];
  const t = new Function('Image', 'document', ma + ';return { ve: s => { ssThieu = 0; ssNen(s, "a", () => ssImg("a/b")); return ssThieu; } }')(function () { anh.push(this); this.complete = false; }, { createElement: can });
  const s = { cv: { width: 9, height: 9 }, W: 9, H: 9, c: { drawImage() {} } };
  assert.equal(t.ve(s), 1); assert.equal(t.ve(s), 1); // khung hai lay nen luu san
  anh[0].complete = true; anh[0].onerror(); assert.equal(t.ve(s), 0); assert.equal(t.ve(s), 0);
});
test('man hep dung ban nho; xoay ngang ve tam ban nho toi khi hinh goc xong; ban nho hong thi dung hinh goc', () => {
  const anh = [];
  const ma = js.slice(js.indexOf('const SS_GOC'), js.indexOf('const ssK ='));
  const t = new Function('Image', ma + ';return { lay: (p, nho) => { ssNho = nho; ssThieu = 0; return [ssImg(p), ssThieu]; } }')(function () { anh.push(this); this.complete = false; });
  const xong = (i, w) => { i.complete = true; i.naturalWidth = w; };
  t.lay('luoi/o_chu', true); assert.equal(anh[0].src, 'assets/generated/sanh/lop/luoi_o_chu.webp'); xong(anh[0], 9);
  assert.deepEqual(t.lay('luoi/o_chu', false), [anh[0], 0]); assert.equal(anh[1].src, 'assets/generated/luoi/lop/o_chu.webp'); // dang cho hinh goc
  xong(anh[1], 20); assert.equal(t.lay('luoi/o_chu', false)[0], anh[1]); assert.equal(t.lay('luoi/o_chu', true)[0], anh[0]);
  t.lay('mientay/o_chu', true); xong(anh[2], 0); t.lay('mientay/o_chu', true); assert.equal(anh[3].src, 'assets/generated/mientay/lop/o_chu.webp');
  t.lay('ca/he', true); assert.equal(anh[4].src, 'assets/generated/ca/lop/he.webp'); // khong co ban nho
});
test('dai xu cat dung khung o ca hai co: 16 cot, 2 hang', () => {
  const doc4 = f => { const b = fs.readFileSync(path.join(R, 'assets/generated', f)), i = b.indexOf('VP8X'); return [b.readUIntLE(i + 12, 3) + 1, b.readUIntLE(i + 15, 3) + 1]; };
  for (const f of ['ca/lop/xu.webp', 'sanh/lop/ca_xu.webp']) { const [w, h] = doc4(f); assert.equal(w % 16, 0, f); assert.equal(w / 16, h / 2, f); }
  assert.match(js.split('function ssXu(')[1].split('\n}')[0], /naturalWidth \/ 16/);
});
test('khong trang nao cho phong chu tu may chu khac', () => {
  for (const f of fs.readdirSync(R).filter(f => f.endsWith('.html'))) assert.doesNotMatch(doc(f), /<link[^>]*https?:/, f);
  assert.match(doc('index.html'), /<script src="phong\.js" async><\/script>/); assert.ok(require('../tep-live.js').TRANG.includes('phong.js'));
});

test('co mang lai thi tai lai hinh da tai hong, giu hinh da co', () => {
  const js = doc('g/sanhsong.js'), khoi = js.slice(js.indexOf('// Co mang lai')); let nghe; assert.match(khoi, /^addEventListener\('online'/m);
  const tot = { complete: true, naturalWidth: 9 }, hong = () => ({ complete: true, naturalWidth: 0 }), dang = { complete: false, naturalWidth: 0 }, SS_IMG = { a: tot, b: hong(), c: dang }, THU_ANH = { ca: hong(), ho: tot };
  let lai = 0; const img = [{ complete: true, naturalWidth: 0, get src() { return 'y'; }, set src(v) { lai++; } }, { complete: true, naturalWidth: 5, set src(v) { lai += 100; } }];
  const v = new Function('addEventListener', 'SS_IMG', 'THU_ANH', 'document', 'let ssMoi = 0;' + khoi + ';return () => ssMoi;')((_, f) => { nghe = f; }, SS_IMG, THU_ANH, { querySelectorAll: () => img });
  nghe(); assert.deepEqual([Object.keys(SS_IMG), Object.keys(THU_ANH), lai, v()], [['a', 'c'], ['ho'], 1, 1]);
});
