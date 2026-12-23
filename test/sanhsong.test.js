// Moi tro o trang chu va moi bang quang cao co canh song, hinh canh dung deu co tep that
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(R, f), 'utf8');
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
test('canh rong dau ho: du ba dai khung, ba dai gon hon 1,6 MB', () => {
  const tep = [0, 1, 2].map(d => path.join(R, `assets/generated/longho/lop/chien${d}.webp`));
  assert.ok(tep.reduce((t, f) => t + fs.statSync(f).size, 0) < 1.6e6);
  assert.match(js, /SS_RH = \{ n: 72,/);
});
