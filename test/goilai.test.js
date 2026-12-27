// Goi lai ham chot, bam dup, bam ham cu cua van truoc, goi khi chua co van: vi chi doi dung mot lan moi van. Chay ma that cua moi tro trong hop cua maychoi.js.
// Pham vi: chi bam nham va goi thang. Nguoi sua ma hay sua w trong trinh duyet thi khong chot nao o day ngan duoc.
const test = require('node:test'), assert = require('node:assert'), { nap } = require('../maychoi.js');

// So cai: cong moi lan pay va settle that. Moi nut: ghi lai ham da goi (GOI); DUP thi moi cu bam goi ham do hai lan lien
const SO = `var SO, GOI = [], DUP = false, NUT = new Set();
  { const p = pay, s = settle;
    pay = n => { const ok = p(n); if (ok) { SO.dat += n; SO.nPay++; } return ok; };
    settle = (id, bet, back) => { SO.bet += bet; SO.tra += back; SO.nChot++; return s(id, bet, back); }; }
  var moiVi = () => { w = { chip: 1e9, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100; SO = { dat: 0, bet: 0, tra: 0, nPay: 0, nChot: 0 }; GOI = []; DUP = false; };
  var gan = id => { if (NUT.has(id)) return; NUT.add(id); let f; Object.defineProperty($(id), 'onclick', { configurable: true, get: () => f, set: g => { f = typeof g !== 'function' ? g : (...a) => { GOI.push(g); if (DUP) g(...a); return g(...a); }; } }); };
  var xem = () => JSON.stringify([w.chip, SO.nPay, SO.nChot, w.played, w.log.length]);
  var dong = () => { const f = onLeave; onLeave = null; f?.(); };
  var dangDo = id => !!w.live[id] && !w.live[id].done;
  var khop = () => ({ dat: SO.dat, bet: SO.bet, chip: w.chip, dung: 1e9 - SO.dat + SO.tra });`;
const NUT = ['tai', 'xiu', 'shake', 'deal', 'hit', 'stand', 'start', 'hi', 'lo', 'take', 'open2', 'sail', 'next', 'act', 'loDo', 'dtGo', 'vqQuay', 'lgUp', 'lgTheo', 'lgTo', 'pdChia', 'pdDoi', 'pdLa0', 'pdLa1', 'pdLa2', 'pdLa3', 'pdLa4', 'ltGo', 'ltTake', 'ltO0', 'ltO1', 'ltO2', 'ltO3', 'ltO4', 'ctMua', 'ctMoHet', 'bnGo', 'sbshake', 'knspin', 'kbGo', 'dvFly', 'pm-deal', 'tl-deal'];
const run = nap(); run(SO); run(`${JSON.stringify(NUT)}.forEach(gan)`);
const J = c => JSON.parse(run(`JSON.stringify(${c})`));
const TRO = J('GAMES.filter(g => g.ready).map(g => g.id)'), CA = J('Object.keys(LU_VUNG)');
const soKhop = (id, luc) => { const k = J('khop()'); assert.equal(k.dat, k.bet, `${id}, ${luc}: tổng đặt phải bằng tổng đã chốt`); assert.equal(k.chip, k.dung, `${id}, ${luc}: chip lệch sổ`); };

// Tro choi bang nut: BUOC co van do (w.live), MOT chot ngay trong mot lenh
const BUOC = ['xidach', 'caothap', 'hainhip', 'thuyen', 'lieng', 'maubinh', 'pokerdoi', 'leothap'];
const MOT = ['taixiu', 'baucua', 'xocdia', 'poker', 'loto', 'duathu', 'thantai', 'khongoc', 'ruong', 'baicao', 'vongquay', 'thabi', 'caothe'];
const NUT_QUAY = { denlong: 'slBusy', trungthu: 'slBusy', caoboi: 'qyBusy', movang: 'qyBusy', rongbien: 'qyBusy', xuongkeo: 'qyBusy', vuontrai: 'vtBusy' };
const BAN = { roulette: "bnBets.roulette = { n5: 100 }", baccarat: 'bnBets.baccarat = { p: 100 }', longho: 'bnBets.longho = { d: 100 }', sicbo: 'sbBets = { [Object.keys(SB)[0]]: 100 }', keno: 'knPicks = [1, 2, 3]' };
// Ham chot goi thang: choi toi het van bang CHOI, roi goi lai tung ham; g la van da xong
const THANG = {
  dieu: ['dvCash()', "dvEnd(g, { win: true, m: 500 })"],
  khobau: ['kbCash()', 'kbEnd(g, 1e6)', 'for (let i = 0; i < 25; i++) kbOpen(i)'],
  leothap: ['ltDung(g)', 'for (let i = 0; i < 5; i++) ltMo(g, i)'],
  tienlen: ['tlSettle(g)', 'tlAct(0, null)', 'tlAct(g.turn, g.hands[g.turn].slice(0, 1))'],
  samloc: ['tlSettle(g)', 'tlAct(0, null)', 'smHoi(true)', 'smHoi(false)', 'tlAct(g.turn, g.hands[g.turn].slice(0, 1))'],
  demla: ['tlSettle(g)', 'tlAct(0, null)', 'tlAct(g.turn, g.hands[g.turn].slice(0, 1))'],
  phom: ['pmAfter({ p: 0, type: "out" })', 'pmOut()', 'pmMyTake(false)', 'pmMyTake(true)'],
};

test('phủ đủ mọi trò đang mở', () => {
  assert.deepEqual([...new Set([...BUOC, ...MOT, ...Object.keys(NUT_QUAY), ...Object.keys(BAN), ...Object.keys(THANG), ...CA])].sort(), [...TRO].sort());
});

for (const id of BUOC) test(`${id}: gọi lại nút kết thúc ván thì ví không đổi thêm`, () => {
  let thang = 0, thua = 0;
  for (let i = 0; i < 400 && (i < 40 || !thang || !thua); i++) {
    run('moiVi()'); run(`MAY.CHOI.${id}()`);
    assert.equal(run(`dangDo('${id}')`), false); soKhop(id, 'hết ván');
    run('SO.tra') ? thang++ : thua++;
    const truoc = run('xem()');
    // ham cu cua moi nut da bam, tru nut mo van dau tien (goi lai la mo van moi that). Nua so van thi dong cua so truoc
    if (i % 2) run('dong()');
    run('{ const cu = GOI.slice(1); for (const f of cu) { f(); f(); } }');
    assert.equal(run('xem()'), truoc, 'hàm cũ của ván đã xong vẫn đổi được ví');
    // van moi dang do: ham cu cua van truoc khong duoc dong vao, nut mo cu khong duoc de len
    run('var cu = GOI.slice(1), mo = GOI[0]; mo()');
    if (!run(`dangDo('${id}')`)) continue; // chia xong la het van (xi dach)
    const g = run(`JSON.stringify(w.live.${id})`), v = run('xem()');
    run('for (const f of cu) f(); mo()');
    assert.equal(run('xem()'), v, 'hàm của ván trước đổi được ví khi ván mới đang dở'); assert.equal(run(`JSON.stringify(w.live.${id})`), g, 'ván dở bị đổi');
    run(`MAY.CHOI.${id}()`); soKhop(id, 'ván thứ hai');
  }
  assert.ok(thang && thua, `cần gặp cả ván có trả lẫn ván mất trắng: ${thang}/${thua}`);
});

test('bấm đúp nhanh: mỗi cú bấm gọi hàm hai lần, mỗi lần trừ chip ứng đúng một lần chốt', () => {
  for (const id of [...BUOC, ...MOT]) {
    run('moiVi(); DUP = true');
    for (let i = 0; i < 40; i++) run(`MAY.CHOI.${id}()`);
    run('DUP = false'); run(`if (dangDo('${id}')) MAY.CHOI.${id}()`);
    soKhop(id, 'bấm đúp');
    if (MOT.includes(id)) { const [, p, c] = J('JSON.parse(xem())'); assert.equal(p, c, id); }
  }
});

test('Bầu Cua, Xóc Đĩa: hàm cũ của nút Lắc không trừ theo số cũ, cũng không lắc khi chưa đặt', () => {
  for (const [id, b, k] of [['baucua', 'bets', 'bau'], ['xocdia', 'xdBets', 'chan']]) {
    run(`moiVi(); ${b} = { ${k}: 10 }; PLAY.${id}(); var cu = $('shake').onclick; ${b} = { ${k}: 5000 }; cu()`);
    assert.equal(run('SO.dat'), 5000, `${id}: đặt 5.000 thì phải trừ 5.000`); soKhop(id, 'đặt thêm');
    const v = run('xem()'); run('cu(); cu()'); assert.equal(run('xem()'), v, `${id}: đã hết cửa đặt`);
  }
});

test('Cao Thấp: hàm cũ của nút đoán tính hệ số theo lá đang nằm, chưa đoán thì không lấy lại chip', () => {
  run("moiVi(); w.live.caothap = { bet: 100, pot: 100, n: 0, c: [13, 0] }; PLAY.caothap(); var cu = $('hi').onclick, lay = $('take').onclick; w.live.caothap.c = [2, 0]");
  let v = run('xem()'); run('lay()'); assert.equal(run('xem()'), v); assert.equal(run("dangDo('caothap')"), true);
  run('cu()'); assert.ok(run('w.live.caothap.pot') < 110, 'không được nhân hệ số của lá cũ');
  run("moiVi(); w.live.thuyen = { bet: 100, lv: 'vua', n: 0 }; PLAY.thuyen(); $('take').onclick()");
  assert.equal(run("dangDo('thuyen')"), true, 'thuyền chưa qua sóng nào thì chưa cập bến được');
});

test('Liêng: chạm đúp Chia bài thì cú thứ hai không thành Theo gà', () => {
  run("moiVi(); PLAY.lieng(); $('deal').onclick(); var v0 = xem(); $('lgTheo').onclick({ isTrusted: true })");
  assert.equal(run('xem()'), run('v0')); assert.equal(run("dangDo('lieng')"), true);
  run("lgLuc -= 400; $('lgTheo').onclick({ isTrusted: true })"); assert.equal(run("dangDo('lieng')"), false); soKhop('lieng', 'theo');
});

for (const [id, ham] of Object.entries(THANG)) test(`${id}: gọi thẳng hàm chốt lần nữa thì ví không đổi thêm`, () => {
  let thang = 0;
  for (let i = 0; i < 300 && (i < 12 || !thang); i++) {
    // Phom: het van qua dung pmAfter nhu khi choi that
    run('moiVi()'); run(id === 'phom' ? "PLAY.phom(); pay(stake); w.live.phom = pmDeal(stake); { const g = w.live.phom; for (let i = 0; !g.done && i < 1000; i++) pmBotStep(g); } pmAfter({ p: 0, type: 'out', c: [3, 0] })" : `MAY.CHOI.${id}()`);
    assert.equal(run(`w.live.${id}.done`), true); assert.equal(run('SO.nChot'), 1); soKhop(id, 'hết ván');
    if (run('SO.tra')) thang++;
    const v = run('xem()'); if (i % 2) run('dong()');
    for (const h of ham) { run(`{ const g = w.live.${id}; ${h}; ${h}; }`); assert.equal(run('xem()'), v, h); }
  }
  assert.ok(thang, 'cần ít nhất một ván có trả');
});

test('mở ván mới khi ván cũ còn dở: không trừ chip, không đè ván', () => {
  for (const [id, mo] of [['phom', 'pmMo()'], ['tienlen', 'tlKieu = TL_THUONG; tlDeal()'], ['samloc', 'tlKieu = TL_SAMLOC; tlDeal()'], ['demla', 'tlKieu = TL_DEMLA; tlDeal()'], ['dieu', 'dvStart(100, 0)'], ['khobau', 'kbStart(100, 3)']]) {
    let g; for (let i = 0; i < 20 && !g; i++) { run(`moiVi(); ${mo}`); if (run(`dangDo('${id}')`)) g = run(`JSON.stringify(w.live.${id})`); } // Dem La co the toi trang ngay luc chia
    assert.ok(g, id); const v = run('xem()'); run(`${mo}; ${mo}`);
    assert.equal(run('xem()'), v, id); assert.equal(run(`JSON.stringify(w.live.${id})`), g, id);
  }
});

test('gọi khi chưa có ván: ví không đổi', () => {
  run('moiVi()'); const v = run('xem()');
  for (const h of ['dvCash()', 'kbCash()', 'kbOpen(0)', 'ltDung(w.live.leothap)', 'ltMo(w.live.leothap, 0)', 'tlKieu = TL_THUONG; tlAct(0, null)', 'pmOut()', 'pmMyTake(false)', 'pmMyTake(true)', 'luHaul()', 'luHit(100, LU_FISH[0], () => 0)', 'luRefund(100)', 'bnBets.roulette = {}; bnRound("roulette")', 'sbBets = {}; sbPlay()', 'knPicks = []; knPlay()']) { run(h); assert.equal(run('xem()'), v, h); }
});

test('slot và nút quay: đang diễn mà bấm nữa thì không trừ chip, mỗi lần trừ đúng một lần chốt', () => {
  for (const [id, ban] of Object.entries(NUT_QUAY)) {
    run(`moiVi(); ${ban} = false; PLAY.${id}()`); run("$('act').onclick()");
    assert.deepEqual(J('[SO.nPay, SO.nChot]'), [1, 1], id); soKhop(id, 'quay');
    const v = run('xem()'); run(`${ban} = true; $('act').onclick(); $('act').onclick()`); assert.equal(run('xem()'), v, id);
    run(`${ban} = false; dong()`);
  }
});

test('bàn đặt cửa và Keno: chốt xong thì cửa đã xóa, gọi lại không chốt thêm', () => {
  for (const [id, dat] of Object.entries(BAN)) for (let i = 0; i < 30; i++) {
    const ham = id === 'sicbo' ? 'sbPlay()' : id === 'keno' ? 'knPlay()' : `bnRound('${id}')`;
    run(`moiVi(); ${dat}; ${ham}`); assert.equal(run('SO.nChot'), 1, id); soKhop(id, 'chốt');
    const v = run('xem()'); run(ham);
    if (id === 'keno') { assert.deepEqual(J('[SO.nPay, SO.nChot]'), [2, 2]); soKhop(id, 'ván mới'); } // Keno giu so da chon: goi lai la van moi, tru chip that
    else assert.equal(run('xem()'), v, id);
  }
});

for (const id of CA) test(`${id}: kéo lưới hai lần, viên đã xong không tính lần nữa`, () => {
  run(`moiVi(); luVg = '${id}'; var ca = luLoai()[0]; luShoot(100); luHit(100, ca, () => 0)`);
  const v = run('w.chip'); assert.equal(v, 1e9 - 100 + run('100 * ca.m'));
  run('luHit(100, ca, () => 0); luRefund(100)'); assert.equal(run('w.chip'), v, 'không còn viên nào đang bay');
  run('luShoot(100); luHit(5000, ca, () => 0)'); assert.equal(run('w.chip'), v - 100, 'viên 100 không tính thành viên 5.000');
  run('luHaul()'); const x = run('xem()'); assert.equal(run('w.chip'), v, 'viên đang bay được hoàn');
  run('luHaul(); luRefund(100); luHit(100, ca, () => 0); dong()'); assert.equal(run('xem()'), x); assert.equal(run('w.log.length'), 1);
  run("luVg = 'luoi'");
});

// ----- Chot chung chong bam dup (games.js): nghe that cua document, cu bam co isTrusted va timeStamp nhu trinh duyet -----
function hopBam() {
  const vm = require('node:vm'), that = vm.runInContext, nghe = [];
  vm.runInContext = (ma, ctx, o) => {
    if (o?.filename === 'nen') ma = ma.replace('still = () => true', 'still = () => w.calm, rand = a => a, Element = class {}, rvTick = 0'); // khong co animate: bo phan ve, giu nguyen nhanh khong Giam chuyen dong
    if (o?.filename === 'games.js') ctx.document.addEventListener = (loai, f, truoc) => nghe.push([loai, f, truoc]);
    const r = that(ma, ctx, o);
    if (o?.filename === 'games.js') ctx.document.addEventListener = () => {};
    return r;
  };
  let run; try { run = nap(); } finally { vm.runInContext = that; }
  run(SO); run(`${JSON.stringify(NUT)}.forEach(gan)`);
  const phat = (loai, e, giua) => { let chan = false; Object.assign(e, { preventDefault() { chan = true; }, stopImmediatePropagation() {} }); for (const luot of [true, false]) { for (const [l, f, truoc] of nghe) if (l === loai && !!truoc === luot && !chan) f(e); if (luot && !chan) giua?.(); } return !chan; }; // giua: viec cua nut va #dlg, giua hai luot nghe cua document
  const dich = id => ({ closest: () => ({ id }) });
  return {
    run, phat, ds: JSON.parse(run('JSON.stringify(NUT_DAT)')),
    // sau: so ms ke tu lan dat gan nhat. Tra ve true neu cu bam toi duoc nut
    bam: (id, sau, isTrusted = true) => { const e = { isTrusted, timeStamp: run('datLuc') + sau, target: dich(id) }; if (!phat('click', e)) return false; run(`$('${id}').onclick()`); return true; },
    enter: (id, repeat, key = 'Enter') => phat('keydown', { isTrusted: true, repeat, key, target: dich(id) }),
  };
}
const NUT_MO = { taixiu: 'tai', baucua: 'shake', xocdia: 'shake', xidach: 'deal', caothap: 'start', hainhip: 'tai', thuyen: 'sail', lieng: 'deal', maubinh: 'deal', baicao: 'deal', poker: 'deal', pokerdoi: 'pdChia', leothap: 'ltGo', khobau: 'kbGo', dieu: 'dvFly', caothe: 'ctMua', ruong: 'act', thantai: 'act', khongoc: 'act', thabi: 'act', vongquay: 'vqQuay', loto: 'loDo', duathu: 'dtGo', sicbo: 'sbshake', keno: 'knspin', baccarat: 'bnGo', longho: 'bnGo', roulette: 'bnGo', phom: 'pm-deal', tienlen: 'tl-deal', samloc: 'tl-deal', demla: 'tl-deal', ...Object.fromEntries(Object.keys(NUT_QUAY).map(id => [id, 'act'])) };
const CUA = { ...BAN, baucua: 'bets = { bau: 100 }', xocdia: 'xdBets = { chan: 100 }', duathu: 'dtBets = { [DT[0][0]]: 100 }' };

for (const calm of [false, true]) test(`chốt chung, ${calm ? 'bật' : 'tắt'} Giảm chuyển động: cú bấm thứ hai trong 350 ms không đặt thêm`, () => {
  assert.deepEqual([...Object.keys(NUT_MO), ...CA].sort(), [...TRO].sort(), 'trò mới phải khai nút đặt');
  const h = hopBam();
  for (const [id, nut] of Object.entries(NUT_MO)) {
    assert.ok(h.ds.includes(nut), `${id}: nút ${nut} chưa có trong NUT_DAT`);
    h.run(`moiVi(); w.calm = ${calm}; dvEndAt = -1e9; ${CUA[id] || ''}; PLAY.${id}()`);
    assert.equal(h.bam(nut, 1000), true, id); assert.equal(h.run('SO.nPay'), 1, id);
    const v = h.run('xem()');
    for (const ms of [-5, 30, 200, 349]) assert.equal(h.bam(nut, ms), false, `${id}, ${ms} ms`);
    assert.equal(h.run('xem()'), v, id); h.run('dong()');
  }
  // Qua 350 ms la van moi; loat tu dong, tu quay goi ham (khong phai cu bam that) thi khong cho
  h.run(`moiVi(); w.calm = ${calm}; PLAY.taixiu()`); h.bam('tai', 1000); assert.equal(h.bam('tai', 351), true); assert.equal(h.bam('tai', 5, false), true);
  h.run("$('tai').onclick()"); assert.equal(h.run('SO.nPay'), 4);
});

test('chốt chung: giữ Enter chỉ tính một lần, các nút cần nhanh không bị chặn', () => {
  const h = hopBam(); h.run('moiVi(); w.calm = false; pay(100)');
  for (const id of h.ds) { assert.equal(h.enter(id, false), true); assert.equal(h.enter(id, true), false, id); assert.equal(h.enter(id, true, 'Tab'), true); }
  for (const id of ['dvTake', 'take', 'next', 'ltTake', 'ltO0', 'kbTake', 'hit', 'stand', 'hi', 'lo', 'open2', 'clear', 'loatDung', 'slAuto', 'qyAuto', 'vtAuto', 'lu-haul', 'lu-tu', 'lu-bom', '']) {
    const e = { isTrusted: true, timeStamp: h.run('datLuc') + 5, target: { closest: () => ({ id }) } };
    assert.equal(h.phat('click', e), true, id); assert.equal(h.enter(id, true), !JSON.parse(h.run('JSON.stringify(NUT_GIU)')).includes(id), id);
  }
  // Bi tu choi vi thieu chip thi khong tinh la vua dat
  h.run('moiVi(); datLuc = -1e9; w.chip = 5'); assert.equal(h.run('pay(100)'), false); assert.equal(h.run('datLuc'), -1e9);
  // Van may chu giu (g/choi.js phat devVan luc may chu tra loi): tinh tu luc bam, nen bam deu binh thuong khong bi nuot du mang cham
  const bam = luc => { const e = { isTrusted: true, timeStamp: luc, target: { closest: () => ({ id: 'tai' }) } }; return h.phat('click', e); };
  h.run('datLuc = -1e9'); assert.ok(bam(1000)); h.phat('devVan', {}); assert.equal(h.run('datLuc'), 1000); assert.ok(!bam(1120), 'bấm đúp'); assert.ok(bam(1400), 'cú sau 400 ms vẫn nhận');
});

test('chạm đôi để bỏ qua hoạt cảnh: chạm sau không bấm nút nào vừa hiện ra ở chỗ đó, kể cả Đổi, Rút; hoạt cảnh tự hết hay bấm nhanh giữa ván thì không chặn', () => {
  const h = hopBam(); h.run('var T = 0; performance = { now: () => T }; moiVi(); w.calm = false; datLuc = -1e9');
  const khoa = k => h.run(`$('body').inert = ${k}`), bam = (id, luc, giua) => h.phat('click', { isTrusted: true, timeStamp: luc, target: { closest: s => id === 'dlg' ? null : { id } } }, giua);
  let luc = 5000;
  for (const id of ['pdDoi', 'act', 'hit', 'stand', 'hi', 'lo', 'take', 'open2', 'lgTo', 'mbChot']) {
    khoa(true); h.phat('pointerdown', { isTrusted: true, timeStamp: luc - 30 }); h.phat('pointerup', { isTrusted: true, timeStamp: luc }); bam('dlg', luc, () => khoa(false));
    assert.equal(bam(id, luc + 130), false, `${id}: chạm sau của chạm đôi`); assert.equal(bam(id, luc + 360), true, `${id}: sau 350 ms`); luc += 1000;
  }
  // Hoat canh bo qua ngay luc nhan xuong (Xi Dach, Poker Doi Bai): tinh tu luc nha tay
  khoa(true); h.phat('pointerdown', { isTrusted: true, timeStamp: luc }, () => khoa(false)); h.phat('pointerup', { isTrusted: true, timeStamp: luc + 90 });
  assert.equal(bam('hit', luc + 91), false, 'chính cú chạm mở khóa'); assert.equal(bam('hit', luc + 400), false, 'chạm sau'); assert.equal(bam('hit', luc + 450), true); luc += 1000;
  khoa(true); bam('dlg', luc, () => khoa(false)); h.phat('pointerdown', { isTrusted: true, timeStamp: luc + 300 }); assert.equal(bam('hit', luc + 420), false, 'chạm sau giữ tay lâu: tính từ lúc nhấn'); assert.equal(bam('hit', luc + 440), true); luc += 1000;
  for (const [i, id] of ['hit', 'hi', 'hit', 'pdDoi'].entries()) assert.equal(bam(id, luc + i * 60), true, 'bấm nhanh giữa ván'); luc += 1000;
  // Cham luc dang khoa ma chua bo qua duoc (250 ms dau), roi hoat canh tu het: cu bam ke tiep duoc nhan ngay
  khoa(true); h.phat('pointerdown', { isTrusted: true, timeStamp: luc }); h.phat('pointerup', { isTrusted: true, timeStamp: luc }); bam('dlg', luc); khoa(false); for (const id of ['act', 'hit', 'pdDoi']) assert.equal(bam(id, luc + 100), true, `${id}: hoạt cảnh tự hết`); luc += 1000;
  // Nhan xuong mo khoa roi vuot de cuon: trinh duyet bao pointercancel, khong co pointerup. Cu cham co chu y sau do khong duoc bi nuot
  khoa(true); h.phat('pointerdown', { isTrusted: true, timeStamp: luc }, () => khoa(false)); h.phat('pointercancel', { isTrusted: true, timeStamp: luc + 40 });
  h.phat('pointerdown', { isTrusted: true, timeStamp: luc + 2000 }); h.phat('pointerup', { isTrusted: true, timeStamp: luc + 2050 }); assert.equal(bam('tai', luc + 2051), true, 'chạm sau khi vuốt cuộn');
});

test('Mậu Binh: Chốt chưa nhận trong giây đầu lúc bài đang chia; đã xếp tay thì chỉ chờ tới hết 350 ms', () => {
  const { run } = hopBam(), choDoi = t => run(`T = ${t}; mbChamDoi({ isTrusted: true })`); run('var T = 0; performance = { now: () => T }; moiVi(); w.calm = false');
  run('mbLuc = T = 5000'); assert.deepEqual([5130, 5700, 5990, 6000].map(choDoi), [true, true, true, false]);
  run('w.live.maubinh = mbMoi(100, deck()); mbLuc = 5000; T = 5400; mbDat(w.live.maubinh.xep)'); assert.deepEqual([5500, 5760].map(choDoi), [true, false]);
});

test('bảng Tự quay ở bốn trò quay nền riêng không bị kéo khỏi màn; Phỏm bản DEV giữ câu báo', () => {
  const fs = require('node:fs'), path = require('node:path'), doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const css = doc('g/quay.css'), chung = css.indexOf('.qy>*{position:relative'), rieng = css.indexOf('.qy>.tq{position:fixed'); assert.ok(chung >= 0 && rieng > chung);
  assert.match(doc('dev/ban.js'), /pmDraw = \(fx, msg\) => \{\s*goc\.pmDraw\(fx, msg\)/);
});

test('nặn bát: chạm ngoài bát để mở thì chính cú chạm đó không đặt ván mới; kéo bát thì không ảnh hưởng', () => {
  const h = hopBam(); h.run("moiVi(); w.calm = false; datLuc = -1e9; $('body').inert = false");
  const bam = (id, luc) => h.phat('click', { isTrusted: true, timeStamp: luc, target: { closest: () => ({ id }) } });
  h.run("$('body').className = 'busy roll bat nan'"); h.phat('pointerdown', { isTrusted: true, timeStamp: 5000 }, () => h.run("$('body').className = ''")); h.phat('pointerup', { isTrusted: true, timeStamp: 5060 });
  assert.equal(bam('tai', 5061), false, 'chính cú chạm mở bát'); assert.equal(bam('tai', 5200), false, 'chạm sau'); assert.equal(bam('tai', 5500), true);
  // Keo: bat mo luc dang di chuyen, giua nhan xuong va nha tay
  h.run("$('body').className = 'busy roll bat nan'"); h.phat('pointerdown', { isTrusted: true, timeStamp: 8000 }); h.run("$('body').className = ''"); h.phat('pointerup', { isTrusted: true, timeStamp: 8400 }); assert.equal(bam('tai', 9000), true, 'sau khi kéo xong');
});

test('Giảm chuyển động: chạm đôi nút trong ván chỉ tính một lần, chạm sau không rơi vào nút hay chip vừa hiện ra', () => {
  const h = hopBam(); h.run('moiVi(); datLuc = -1e9'); let luc = 5000;
  const bam = (id, t, stake) => h.phat('click', { isTrusted: true, timeStamp: t, target: { closest: () => ({ id, dataset: { stake } }) } });
  for (const [a, b] of [['hit', 'hit'], ['hi', 'lo'], ['next', 'next'], ['deal', 'hit'], ['start', 'hi'], ['sail', 'next']]) { assert.equal(bam(a, luc), true); assert.equal(bam(b, luc + 170), false, `${a} rồi ${b}`); assert.equal(bam(b, luc + 360), true); luc += 1000; }
  assert.equal(bam('stand', luc), true); assert.equal(bam('', luc + 170, '500'), false, 'Dằn rồi trúng mức đặt'); luc += 1000;
  for (const i of [0, 60, 120]) assert.equal(bam('', luc + i, '100'), true, 'chọn mức liên tiếp vẫn nhận'); luc += 1000;
  assert.equal(bam('dvTake', luc), true); assert.equal(bam('dvTake', luc + 20), true, 'nút Thu của Diều không bao giờ bị chặn');
  h.run('w.calm = false'); assert.equal(bam('hit', luc + 1000), true); assert.equal(bam('hit', luc + 1060), true, 'có hoạt cảnh thì đã có khóa bàn');
});
