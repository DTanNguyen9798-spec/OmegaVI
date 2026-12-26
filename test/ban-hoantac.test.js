// Baccarat, Rong Ho: nut Hoan tac va Gap doi (g/ban.js). Chi xep lai cua dat, chip chi tru luc chot van
const test = require('node:test'), assert = require('node:assert'), { load } = require('./load.js');
const js = x => JSON.parse(JSON.stringify(x));

function ban(id) {
  const g = load('g/ban.js'), nut = {};
  g.ctx.nut = nut;
  // Goi bnBind that voi $ rieng (load.js tra ve nut moi moi lan)
  g.run(`var ra, luc = 0;
    const htVe = () => { for (const k of ['bnUndo', 'bnDouble', 'bnClear', 'bnAgain', 'bnGo']) nut[k] = {}; nut.cua = {}; for (const k of BN_CUA) nut.cua[k] = { dataset: { bn: k } };
      document.querySelectorAll = s => s === '[data-bn]' ? Object.values(nut.cua) : [];
      new Function('$', 'onStake', 'return ' + bnBind)(k => nut[k], () => {})('${id}', {}, v => { ra = v; htVe(); }, () => 1, '', () => ''); };
    var BN_CUA = ${id === 'longho' ? "['d', 't', 'h']" : "['p', 'b', 't']"};
    htVe(); stake = 10;`);
  return {
    run: g.run,
    cua: k => g.run(`nut.cua.${k}.onclick()`),
    bam: (k, t = g.run('luc += 1000')) => g.run(`nut.${k}.onclick({ timeStamp: ${t} })`),
    dat: () => js(g.run(`bnBets.${id}`)),
    msg: () => g.run('ra?.msg'),
    lui: () => g.run(`bnLuiDs('${id}').length`),
  };
}

for (const [id, a, b] of [['baccarat', 'p', 't'], ['longho', 'd', 'h']]) {
  test(`${id}: Hoàn tác bỏ lần xếp gần nhất, Gấp đôi nhân đôi mà chưa trừ chip`, () => {
    const s = ban(id);
    s.bam('bnUndo'); s.bam('bnDouble'); assert.deepEqual(s.dat(), {}, 'chưa đặt gì thì không làm gì');
    s.cua(a); s.cua(a); s.cua(b); assert.deepEqual(s.dat(), { [a]: 20, [b]: 10 });
    s.bam('bnDouble'); assert.deepEqual(s.dat(), { [a]: 40, [b]: 20 }); assert.equal(s.run('w.chip'), 100000);
    s.bam('bnUndo'); assert.deepEqual(s.dat(), { [a]: 20, [b]: 10 }, 'bỏ cả lần gấp đôi');
    s.bam('bnUndo'); assert.deepEqual(s.dat(), { [a]: 20 }); s.bam('bnUndo'); s.bam('bnUndo'); assert.deepEqual(s.dat(), {});
    s.bam('bnUndo'); assert.deepEqual(s.dat(), {});
  });
  test(`${id}: bấm đúp Gấp đôi chỉ tính một lần, không vượt số dư`, () => {
    const s = ban(id);
    s.cua(a); s.bam('bnDouble', 5000); s.bam('bnDouble', 5100); s.bam('bnDouble', 5200); assert.deepEqual(s.dat(), { [a]: 20 });
    s.bam('bnDouble', 6000); assert.deepEqual(s.dat(), { [a]: 40 });
    s.run('w.chip = 79'); s.bam('bnDouble', 7000); assert.deepEqual(s.dat(), { [a]: 40 }); assert.equal(s.msg(), s.run('need'));
    s.run('w.chip = 80'); s.bam('bnDouble', 8000); assert.deepEqual(s.dat(), { [a]: 80 }, 'đặt đúng bằng số dư được');
  });
  test(`${id}: chốt ván, Xóa đặt, máy chủ nhận ván thì hết lịch sử hoàn tác`, () => {
    const s = ban(id);
    s.cua(a); s.cua(a); assert.equal(s.lui(), 2);
    s.bam('bnClear'); assert.equal(s.lui(), 0); s.bam('bnUndo'); assert.deepEqual(s.dat(), {});
    s.cua(a); s.run(`bnRound('${id}')`); assert.equal(s.lui(), 0);
    s.cua(a); s.run(`bnBets.${id} = {}`); assert.equal(s.lui(), 0); // g/choi.js ghi()
  });
  test(`${id}: đang chờ máy chủ (nút Chia bị khóa) thì chạm ô không thêm chip`, () => {
    const s = ban(id);
    s.cua(a); s.run('nut.bnGo.disabled = true'); s.cua(a); s.cua(b); assert.deepEqual(s.dat(), { [a]: 10 }); assert.equal(s.lui(), 1);
    s.run('nut.bnGo.disabled = false'); s.cua(b); assert.deepEqual(s.dat(), { [a]: 10, [b]: 10 });
    s.bam('bnClear'); s.run('nut.bnGo.disabled = true'); s.cua(a); assert.deepEqual(s.dat(), { [a]: 10 }, 'bàn trống cũng khóa nút Chia, vẫn đặt được');
  });
  test(`${id}: Đặt lại rồi Hoàn tác trở về cửa đang đặt trước đó`, () => {
    const s = ban(id);
    s.run(`w.live.${id} = { done: true, hist: [], last: { ${b}: 50 } }`);
    s.cua(a); s.bam('bnAgain'); s.bam('bnAgain'); assert.deepEqual(s.dat(), { [b]: 50 }); assert.equal(s.lui(), 2);
    s.bam('bnUndo'); assert.deepEqual(s.dat(), { [a]: 10 });
  });
}

test('baccarat: đổi mức sảnh thì Gấp đôi, Hoàn tác không giữ chip mức cũ', () => {
  const s = ban('baccarat');
  s.cua('p'); s.run("CFG.sanh = { baccarat: { chinh: [200, 1000] } }");
  s.bam('bnDouble'); assert.deepEqual(s.dat(), {}); assert.equal(s.msg(), s.run('BN_LECH'));
  s.run('stake = 200'); s.cua('p'); s.bam('bnDouble'); assert.deepEqual(s.dat(), { p: 400 }, 'mức mới gấp đôi vẫn ghép được');
  s.run("CFG.sanh.baccarat.chinh = [300]"); s.bam('bnUndo'); assert.deepEqual(s.dat(), {}); assert.equal(s.msg(), s.run('BN_LECH'));
});

test('bàn có hai nút mới, khóa khi chưa có gì để làm', () => {
  const g = load('g/ban.js');
  const nut = () => [...g.run("bnDockBan('baccarat', bnTotal(bnBets.baccarat))").matchAll(/id="(bnUndo|bnDouble)"( disabled)? ?(disabled)?>/g)].map(m => [m[1], !!(m[2] || m[3])]);
  assert.deepEqual(nut(), [['bnUndo', true], ['bnDouble', true]]);
  g.run("bnXep('baccarat', { p: 10 })");
  assert.deepEqual(nut(), [['bnUndo', false], ['bnDouble', false]]);
});
