// Moi tro o trang chu va moi bang quang cao co canh song, hinh canh dung deu co tep that
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(R, f), 'utf8').replace(/\r\n/g, '\n'); // Windows co the lay ma ve voi CRLF
const js = doc('g/sanhsong.js'), co = p => assert.ok(fs.existsSync(path.join(R, 'assets/generated', p.replace('/', '/lop/') + '.webp')), p);
const IDS = [...doc('config.js').matchAll(/{ id: '(\w+)', name: '[^']+', cat:/g)].map(m => m[1]);
test('moi tro va bang diem danh, vong quay co canh song', () => {
  const bang = js.split('const SS_CANHS = {')[1].split('\n};')[0];
  // tro nam trong tep rieng tu them canh bang SS_CANHS.<ma> = ...
  const rieng = fs.readdirSync(path.join(R, 'g')).filter(f => f.endsWith('.js')).map(f => doc('g/' + f)).join('\n');
  for (const id of [...IDS, 'checkin', 'spin']) assert.ok(new RegExp(`(\\b${id}:)|'${id}'`).test(bang) || rieng.includes(`SS_CANHS.${id} =`), id);
  assert.match(doc('index.html'), /g\/luoi\.js.*g\/sanhsong\.js/s);
});
test('hinh trong canh co tep that', () => {
  for (const [, p] of js.matchAll(/'((?:trong|taixiu|baucua|sicbo|hainhip|xocdia|roulette|keno|thabi|thuyen|dieu|khobau|longho|longhoban|ruong|denlong|trungthu|caoboi|movang|xuongkeo|rongbien|dealer|ca)\/[a-z0-9]+)'/g)) if (!/\/(bc|chip|mat|may|sw)$/.test(p)) co(p);
  const luoi = doc('g/luoi.js');
  const vung = new Function(js.match(/const SS_VUNG = \{[\s\S]*?\n\};/)[0] + ';return SS_VUNG')();
  for (const [id, ten] of Object.entries(vung)) {
    const thu = luoi.match(new RegExp(`\\b${id}: \\{ ten: '[^']+', thu: '(\\w+)'`))[1];
    for (const t of ten) { co(`${thu}/${t}`); assert.match(luoi, new RegExp(`\\n  ${t}: \\[`), t); }
  }
});
test('canh rong dau ho: dau thu, mat, la bai dung hinh trong tro, co tep that, khong dung chip', () => {
  const canh = js.split('function ssLongHo(s) {')[1].split('\n}\n')[0];
  for (const p of ['longho/nen', 'longho/daurong', 'longho/matrong', 'longho/dauho', 'longho/matho']) { assert.ok(canh.includes(`'${p}'`), p); co(p); }
  for (const p of ['lung', 'jden', 'jdo', 'qden', 'qdo', 'kden', 'kdo']) co('longho/' + p);
  assert.match(canh, /'\*Ks'/); // bo bai moi
  assert.doesNotMatch(canh, /chip/i);
});
test('Tien Len, Xi Dach dung ban va bo bai moi; o sanh ca ve tu dai ca trong tro', () => {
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
test('khong trang nao cho phong chu tu may chu khac', () => {
  for (const f of fs.readdirSync(R).filter(f => f.endsWith('.html'))) assert.doesNotMatch(doc(f), /<link[^>]*https?:/, f);
  assert.match(doc('index.html'), /<script src="phong\.js" async><\/script>/); assert.ok(require('../tep-live.js').TRANG.includes('phong.js'));
});
