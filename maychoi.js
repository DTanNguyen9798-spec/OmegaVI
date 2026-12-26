// Nap dung cac tro cua sanh vao mot hop rieng (khong giao dien) de: tinh va do thu ti le tra, va cho tai khoan may choi.
// Chay trong luong phu nen khong lam cham may chu. Moi van deu di qua chinh ma tro nguoi choi dung: cung luat, cung bang tra, cung rnd that.
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path'), { webcrypto } = require('node:crypto');
const { Worker, isMainThread, parentPort } = require('node:worker_threads');
const TEP = ['config.js', '', 'art.js', 'sym.js', 'games.js', 'mini.js', 'g/tienlen.js', 'g/phom.js', 'g/slot.js', 'g/vuontrai.js', 'g/quay.js', 'g/luoi.js', 'g/bay.js', 'g/ban.js', 'g/so.js', 'g/tile.js', 'g/thantai.js', 'g/khongoc.js', 'g/demla.js', 'g/samloc.js', 'g/baicao.js', 'g/lieng.js', 'g/maubinh.js', 'g/vongquay.js', 'g/loto.js', 'g/duathu.js', 'g/pokerdoi.js', 'g/leothap.js', 'g/caothe.js'];

function nap() {
  const nut = new Map();
  const rong = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: () => false } : k === 'dataset' || k === 'style' ? {} : k === 'querySelectorAll' ? () => [] : k in t ? t[k] : rong(), set: (t, k, v) => (t[k] = v, true), apply: () => rong() });
  const theoId = id => { if (!nut.has(id)) nut.set(id, rong()); return nut.get(id); };
  const ctx = vm.createContext({ console, crypto: webcrypto, structuredClone, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, performance, addEventListener() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  ctx.window = ctx;
  ctx.document = { getElementById: theoId, querySelector: rong, querySelectorAll: () => [], addEventListener() {}, createElement: rong, body: rong() };
  for (const f of TEP) vm.runInContext(f ? fs.readFileSync(path.join(__dirname, f), 'utf8') : `const $ = document.getElementById, PLAY = {}, fmt = String; let onLeave = null, w = { chip: 0, live: {}, log: [], prog: {}, played: 0, calm: true };
    const kho = new Uint32Array(8192); let o = kho.length; // lay so ngau nhien tung me cho nhanh, van la crypto
    function rnd(n) { const max = Math.floor(2 ** 32 / n) * n; let v; do { if (o === kho.length) { crypto.getRandomValues(kho); o = 0; } v = kho[o++]; } while (v >= max); return v % n; }
    const save = () => {}, beep = () => {}, still = () => true, reveal = () => {}, stopReveal = () => {}, celebrate = () => {}, rain = () => {}, dieCube = () => '', bcCube = () => '', cube = () => '';`, ctx, { filename: f || 'nen' });
  vm.runInContext(CACH, ctx, { filename: 'cachchoi' });
  return c => vm.runInContext(c, ctx);
}

// Cach choi cua may: chon cua nhu nguoi choi binh thuong. Moi ham choi dung mot van voi muc stake; tra false la khong choi duoc
const CACH = `const MAY = (() => {
  const MAY_MAU = 24; // ba ghe may o ban bai: cung ma nhu nguoi choi gap, it van choi thu hon cho do nang luong phu
  const chon = a => a[rnd(a.length)], bam = id => $(id).onclick(), con = id => w.live[id] && !w.live[id].done;
  const mo = (id, bat, buoc) => { if (!con(id)) { PLAY[id](); bat(); } for (let i = 0; con(id) && i < 200; i++) buoc(w.live[id]); return true; };
  const CHOI = {
    taixiu() { PLAY.taixiu(); bam(chon(['tai', 'xiu'])); },
    baucua() { bets = { [chon(Object.keys(BC))]: stake }; PLAY.baucua(); bam('shake'); bets = {}; },
    xocdia() { xdBets = { [chon(Object.keys(XD))]: stake }; PLAY.xocdia(); bam('shake'); xdBets = {}; },
    poker() { PLAY.poker(); bam('deal'); }, loto() { PLAY.loto(); bam('loDo'); }, duathu() { dtBets = { [chon(DT.map(x => x[0]))]: stake }; PLAY.duathu(); bam('dtGo'); dtBets = {}; }, thantai() { PLAY.thantai(); bam('act'); }, khongoc() { PLAY.khongoc(); bam('act'); }, ruong() { PLAY.ruong(); bam('act'); }, baicao() { PLAY.baicao(); bam('deal'); }, lieng: () => mo('lieng', () => bam('deal'), g => { PLAY.lieng(); bam(lgManh(g.me) < .5 ? 'lgUp' : lgManh(g.me) < .85 ? 'lgTheo' : 'lgTo'); }), maubinh: () => mo('maubinh', () => bam('deal'), () => { PLAY.maubinh(); bam('mbGoi'); bam('mbChot'); }), vongquay() { PLAY.vongquay(); bam('vqQuay'); },
    pokerdoi: () => mo('pokerdoi', () => bam('pdChia'), g => { PLAY.pokerdoi(); pdGiu(g.c).forEach((x, i) => x && bam('pdLa' + i)); bam('pdDoi'); }), thabi() { tbLv = chon(Object.keys(TB)); PLAY.thabi(); bam('act'); onLeave = null; },
    caothap: () => mo('caothap', () => bam('start'), g => { PLAY.caothap(); if (g.n) return bam('take'); bam(g.c[0] <= 8 ? 'hi' : 'lo'); }),
    hainhip: () => mo('hainhip', () => bam('tai'), () => { PLAY.hainhip(); bam('open2'); }),
    leothap: () => mo('leothap', () => { ltLv = chon(Object.keys(LT)); PLAY.leothap(); bam('ltGo'); }, g => { PLAY.leothap(); if (g.n >= 2) return bam('ltTake'); bam('ltO' + rnd(LT[g.lv][1])); }),
    caothe() { PLAY.caothe(); bam('ctMua'); bam('ctMoHet'); },
    thuyen: () => mo('thuyen', () => { tvLv = chon(Object.keys(TV)); PLAY.thuyen(); bam('sail'); }, g => { PLAY.thuyen(); bam(g.n >= 2 ? 'take' : 'next'); }),
    xidach: () => mo('xidach', () => bam('deal'), g => { PLAY.xidach(); bam(xdSo(g, g.me) < 16 ? 'hit' : 'stand'); }),
    dieu() { const t = Date.now(); if (!con('dieu')) dvStart(stake, chon([150, 200, 300, 500]), t); const g = w.live.dieu; dvEnd(g, dvResolve(g, g.t0 + 1e7)); },
    khobau: () => mo('khobau', () => kbStart(stake, chon(KB_TRAPS)), g => g.open.length >= 2 ? kbCash() : kbOpen(chon(Array.from({ length: 25 }, (_, i) => i).filter(i => !g.open.includes(i))))),
    roulette() { bnBets.roulette = { [chon(['n' + rnd(37), ...Object.keys(BN_OUT)])]: stake }; bnRound('roulette'); },
    baccarat() { bnBets.baccarat = { [chon(['p', 'b', 't'])]: stake }; bnRound('baccarat'); }, longho() { bnBets.longho = { [chon(['d', 't', 'h'])]: stake }; bnRound('longho'); },
    sicbo() { sbBets = { [chon(Object.keys(SB))]: stake }; sbPlay(); sbBets = {}; }, keno() { knPicks = knDraw(rnd(10) + 1); knPlay(); },
    ...Object.fromEntries(GAMES.filter(g => LU_VUNG[g.id]).map(g => [g.id, () => ban(g.id)])),
    demla() { tlKieu = TL_DEMLA; if (!con('demla')) { const coc = tlKieu.coc(); if (!coc || !pay(coc)) return; tlKieu.van(w.live.demla = tlNew(coc, null, deck().map(tlCode))); } const g = w.live.demla; for (let i = 0; !g.done && i < 1000; i++) tlApply(g, g.turn, g.turn ? tlMayDi(g, g.turn, MAY_MAU) : tlBot(tlView(g, g.turn))); tlSettle(g); },
    samloc() { tlKieu = TL_SAMLOC; if (!con('samloc')) { if (!pay(stake)) return; w.live.samloc = tlKieu.tao(stake); } const g = w.live.samloc; for (let i = 0; !g.done && i < 1000; i++) if (!smMay(g, MAY_MAU)) break; tlSettle(g); },
    tienlen() { tlKieu = TL_THUONG; if (!con('tienlen')) { if (!pay(stake)) return; w.live.tienlen = tlNew(stake, null, deck().map(tlCode)); } const g = w.live.tienlen; for (let i = 0; !g.done && i < 1000; i++) tlApply(g, g.turn, g.turn ? tlMayDi(g, g.turn, MAY_MAU) : tlBot(tlView(g, g.turn))); tlSettle(g); },
    phom() { if (!con('phom')) { if (!pay(stake)) return; w.live.phom = pmDeal(stake); } const g = w.live.phom; for (let i = 0; !g.done && i < 1000; i++) pmBotStep(g); if (g.done && !g.paid) { g.paid = true; settle('phom', g.bet, g.winner === 0 ? pmPrize(g.bet) : 0); } },
  };
  // Cach giu don gian (gan toi uu) cho may choi Poker Doi Bai
  function pdGiu(c) {
    const k = pkRank(c);
    if (k >= 0 && k !== 7 && k !== 8 && k !== 6 && k !== 2) return [1, 1, 1, 1, 1];
    const theo = f => c.map((x, i) => f(x, i) ? 1 : 0), dem = r => c.filter(x => x[0] === r).length;
    if (k >= 0) return theo(x => dem(x[0]) > 1);
    // bon la cung chat, bon la lien nhau ho hai dau, doi nho, roi cac la cao
    for (let s = 0; s < 4; s++) { const g = theo(x => x[1] === s && x[0] > 9); if (g.filter(Boolean).length >= 3) return g; }
    for (let s = 0; s < 4; s++) if (c.filter(x => x[1] === s).length === 4) return theo(x => x[1] === s);
    if (c.some(x => dem(x[0]) > 1)) return theo(x => dem(x[0]) > 1);
    const bac = c.map(x => x[0]).sort((a, b) => a - b);
    for (let i = 0; i < 2; i++) if (bac[i + 3] - bac[i] === 3 && bac[i + 3] < 14) return theo(x => x[0] >= bac[i] && x[0] <= bac[i + 3]);
    const cao = c.map((x, i) => i).filter(i => c[i][0] > 10).sort((a, b) => c[a][0] - c[b][0]).slice(0, 2);
    return theo((x, i) => cao.includes(i));
  }
  // Ban ca: mot me toi da 10 vien (tong dat xap xi 10 lan muc), vien nao cung trung mot con
  function ban(id) { luVg = id; const muc = LU_BETS.filter(b => b <= stake).at(-1) || LU_BETS[0]; for (let i = 0, n = Math.min(10, Math.max(1, Math.round(stake * 10 / muc))); i < n; i++) { if (!luShoot(muc)) break; luHit(muc, chon(luLoai())); } luHaul(); luVg = 'luoi'; }
  const quay = (id, van) => { const x = van(stake); if (!pay(stake)) return; settle(id, stake, x.total); };
  for (const id in SL_GAME) CHOI[id] = () => quay(id, SL_GAME[id].round);
  for (const id in QY) CHOI[id] = () => quay(id, QY[id].round);
  CHOI.vuontrai = () => quay('vuontrai', VT.round);
  return {
    CHOI,
    // Choi toi da n van cho mot vi; tra lai vi moi
    luot(vi, tro, n) {
      w = JSON.parse(vi); w.calm = true;
      for (let i = 0; i < n; i++) { const muc = [10, 10, 10, 50, 50, 100].filter(m => m * 20 <= w.chip), id = tro[rnd(tro.length)]; stake = muc.length ? muc[rnd(muc.length)] : 10; if (w.chip < 10) break; CHOI[id](); }
      return JSON.stringify(w);
    },
    // Do thu: choi den khi du van hoac het gio. dat la tong chip dat, tra la tong nhan
    thu(id, muc, van, ms, them) {
      TILE.ap({ ...them, [id]: muc }, id); w = { chip: 1e14, live: {}, log: [], prog: {}, played: 0, calm: true }; stake = 100;
      const het = performance.now() + ms; let n = 0, tb = 0, m2 = 0, truoc = [0, 0];
      while (n < van && (n % 64 || performance.now() < het)) { CHOI[id](); const s = w.so[id], x = (s[1] - truoc[1]) / (s[0] - truoc[0]); truoc = [s[0], s[1]]; n++; const d = x - tb; tb += d / n; m2 += d * (x - tb); }
      return { van: n, dat: truoc[0], tra: truoc[1], ti: truoc[1] / truoc[0], sai: 1.96 * Math.sqrt(m2 / Math.max(1, n - 1) / n) };
    },
    xem(id, muc, them) { TILE.ap({ ...them, [id]: muc }, id); return TILE.TRO[id].cua(); },
  };
})();`;

const VIEC = {
  bang: (run, { tile }) => run(`TILE.ap({}); TILE.ap(${JSON.stringify(tile)}); JSON.stringify({ bang: TILE.bang(), khong: TILE.KHONG, buoc: Object.keys(TILE.TRO).filter(k => TILE.TRO[k].buoc) })`),
  xem: (run, { id, muc, van, ms, them = {} }) => run(`JSON.stringify({ cua: MAY.xem(${JSON.stringify(id)}, ${muc ?? 'undefined'}, ${JSON.stringify(them)}), thu: MAY.thu(${JSON.stringify(id)}, ${muc ?? 'undefined'}, ${van}, ${ms}, ${JSON.stringify(them)}) })`),
  them: (run, { tile }) => run(`JSON.stringify(TILE.bangThem(${JSON.stringify(tile)}))`),
  kiem: (run, { tile }) => run(`JSON.stringify(TILE.kiem(${JSON.stringify(tile)}))`),
  choi: (run, { tile, tro, ds, n }) => { run(`TILE.ap(${JSON.stringify(tile)})`); return JSON.stringify(ds.map(([pid, ver, w]) => [pid, ver, run(`MAY.luot(${JSON.stringify(w)}, ${JSON.stringify(tro)}, ${n})`)])); },
};

if (!isMainThread && parentPort) {
  const hop = {}; // hop choi va hop do thu tach nhau, khong lan muc cua nhau
  parentPort.on('message', ({ so, viec, ts }) => {
    try { const k = viec === 'choi' ? 'choi' : 'thu'; parentPort.postMessage({ so, kq: VIEC[viec](hop[k] ||= nap(), ts) }); }
    catch (e) { parentPort.postMessage({ so, loi: String(e.stack || e) }); }
  });
}
// Phia may chu: goi(viec, tham so) -> Promise. Luong phu chi mo khi can, hong thi mo lai o lan goi sau
function moLuong() {
  let l = null, so = 0; const cho = new Map();
  const hong = e => { for (const [, x] of cho) x[1](e); cho.clear(); l = null; };
  return {
    goi: (viec, ts) => new Promise((ok, loi) => {
      if (!l) { const m = l = new Worker(__filename); m.unref(); m.on('message', r => { const x = cho.get(r.so); cho.delete(r.so); r.loi ? x?.[1](new Error(r.loi)) : x?.[0](JSON.parse(r.kq)); if (!cho.size) m.unref(); }); m.on('error', hong); m.on('exit', () => { if (l === m) hong(new Error('Luồng phụ đã dừng')); }); }
      l.ref(); cho.set(++so, [ok, loi]); l.postMessage({ so, viec, ts });
    }),
    dong: async () => { const m = l; l = null; hong(new Error('Máy chủ đang tắt')); await m?.terminate(); },
  };
}
module.exports = { nap, moLuong };
