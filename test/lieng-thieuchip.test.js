// Lieng noi may chu: chip duoi 2 lan muc thi trang bao ngay, khong gui lenh ma may chu chac chan tu choi (trinh duyet ghi loi do). g/lieng.js va g/choi.js that
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');

test('Liêng: thiếu 2 lần mức thì báo tại chỗ, đủ thì mới gửi lệnh', async () => {
  const L = require('../maychoi.js').nap(), ctx = L('globalThis'), d = L('document'), gui = [];
  d.documentElement = { dataset: {} }; d.addEventListener = d.dispatchEvent = () => {}; d.head = d.body;
  ctx.MutationObserver = class { observe() {} };
  ctx.choiMayChu = { co: () => true, dat: async (tro, cuoc) => { gui.push([tro, cuoc.viec, cuoc.muc]); return { ok: false, error: 'thu' }; } };
  const cu = d.querySelectorAll; d.querySelectorAll = s => s === '#body #deal' ? [L("$('deal')")] : cu?.call(d, s) ?? [];
  L(fs.readFileSync(path.join(__dirname, '../g/choi.js'), 'utf8'));
  const chia = async (chip, muc) => { gui.length = 0; L(`w.chip = ${chip}; w.live = {}; stake = ${muc}; $('dlg').open = true; PLAY.lieng()`); L("$('deal').onclick()"); await new Promise(setImmediate); return L("$('body').innerHTML"); };
  for (const chip of [10, 19]) { assert.match(await chia(chip, 10), /Liêng cần ít nhất 2 lần mức/); assert.deepEqual(gui, [], `${chip} chip`); }
  await chia(20, 10); assert.deepEqual(gui, [['lieng', 'mo', 10]]);
});
