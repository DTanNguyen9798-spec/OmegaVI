// May chu gia cho goi DEV tinh: chay DUNG choi.js (cung luat, cung bang tra, cung van do) ngay trong trinh duyet.
// Chip van nam o may nguoi choi (sua duoc), chi de thu; khong phai may chu that. Chi goi DEV nap (tools/dong-goi-tinh.js).
// Luat chay trong mot khung an (cung cac tep maychoi.js nap) de bien cua luat khong dung bien cua man choi.
// LUAT_GOI do tools/dong-goi-tinh.js sinh: hop = ma nap vao khung, cjs = choi.js va soi.js nguyen van.
(() => {
  if (!window.DEV_TINH || !window.LUAT_GOI) return;
  // ----- Khung luat: man hinh gia nhu nap() cua maychoi.js -----
  const khung = document.createElement('iframe'); khung.hidden = true; khung.setAttribute('aria-hidden', 'true'); document.documentElement.append(khung);
  const cw = khung.contentWindow, cd = cw.document, tao = cd.createElement.bind(cd), goc = cd.documentElement, loiNap = [];
  const rong = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: () => false } : k === 'dataset' || k === 'style' ? {} : k === 'querySelectorAll' ? () => [] : k in t ? t[k] : rong(), set: (t, k, v) => (t[k] = v, true), apply: () => rong() });
  const nut = new Map(), gia = (o, k, v) => Object.defineProperty(o, k, { value: v, writable: true, configurable: true });
  for (const [k, v] of Object.entries({ getElementById: id => { if (!nut.has(id)) nut.set(id, rong()); return nut.get(id); }, querySelector: rong, querySelectorAll: () => [], addEventListener() {}, createElement: rong, body: rong() })) gia(cd, k, v);
  for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame']) gia(cw, k, () => 0);
  gia(cw, 'addEventListener', () => {}); gia(cw, 'localStorage', { getItem: () => null, setItem() {}, removeItem() {} });
  gia(cw, 'crypto', window.crypto); // choi.js doi tam window.crypto de ca phan lam tron lay tu so cua van
  cw.DEV_TINH = true; cw.onerror = m => { loiNap.push(String(m)); };
  for (const ma of LUAT_GOI.hop) { const s = tao('script'); s.textContent = ma; goc.append(s); }
  if (loiNap.length) { console.error('Không nạp được luật', loiNap); return; }
  const L = c => cw.eval(c);

  // ----- require cho choi.js -----
  const soNgau = n => { const max = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= max); return a[0] % n; };
  const nap = ten => { const m = { exports: {} }; LUAT_GOI.cjs[ten](m, m.exports, can, f => setTimeout(f, 0)); return m.exports; }; // trinh duyet khong co setImmediate: truyen ham thay
  const can = ten => ten === 'node:crypto' ? { randomInt: soNgau, randomUUID: () => crypto.randomUUID() } : ten === './maychoi.js' ? { nap: () => L } : nap(ten.slice(2));
  const { taoChoi } = nap('choi.js');

  // ----- Kho thay cho SQLite: van do giu qua lan tai lai trang, lich su van chi trong trang nay -----
  const KHO = 'omegavi_may_choi';
  let van = {}; try { van = JSON.parse(localStorage.getItem(KHO)) || {}; } catch {}
  const lichSu = new Map();
  let p; // dong "players" cua lan goi dang chay
  const luu = () => { try { localStorage.setItem(KHO, JSON.stringify(van)); } catch {} };
  const q = sql => ({
    all: () => sql.startsWith('SELECT truoc FROM sanh_so') ? [] : sql.startsWith('PRAGMA table_info') ? [{ name: 'cb' }, { name: 'van' }, { name: 'hu' }] : la(sql),
    get: (a, b, c) => {
      if (sql.startsWith('SELECT g FROM choi_do')) { const h = van[b]; return h && h[0] === c ? { g: h[1] } : undefined; }
      if (sql.startsWith('SELECT * FROM choi_van')) return lichSu.get(b);
      if (sql.startsWith('SELECT luc FROM choi_van')) return { luc: Date.now() }; // ngay mo van, chi de tinh gioi han thua: goi tinh khong co
      return la(sql);
    },
    run: (...a) => {
      if (sql.startsWith('INSERT OR REPLACE INTO choi_do')) van[a[1]] = [a[2], a[3]];
      else if (sql.startsWith('UPDATE choi_do SET g')) { if (van[a[2]]?.[1] === a[3]) van[a[2]][1] = a[0]; }
      else if (sql.startsWith('DELETE FROM choi_do')) delete van[a[1]];
      else if (sql.startsWith('INSERT INTO choi_van')) {
        const [, ma, tro, , cuoc, dat, tra, chip, ver, kq, kb, hu, cb] = a;
        lichSu.set(ma, { ma, tro, cuoc, dat, tra, chip, ver, kq, kb, hu, cb });
        if (lichSu.size > 200) lichSu.delete(lichSu.keys().next().value);
      } else if (!sql.startsWith('DELETE FROM choi_van')) la(sql);
    },
  });
  const la = sql => { throw new Error('Máy chủ giả chưa hiểu câu này của choi.js: ' + sql); };

  // ----- Van sap san: cung kho voi nut "Thu ket qua" va trang quan tri (dev/thu.js qua dev/khongmaychu.js) -----
  const goiDev = (duong, body) => { try { const x = new XMLHttpRequest(); x.open('POST', '/api/dev/' + duong, false); x.setRequestHeader('Content-Type', 'application/json'); x.send(JSON.stringify(body)); return JSON.parse(x.responseText); } catch { return null; } };
  // Ham tao() cua kich ban doc cua dang dat, muc dat, van dang choi: chep sang khung luat truoc khi goi
  function datBien(tro, cuoc, live) {
    const bien = { baucua: ['bets', cuoc.cua], duathu: ['dtBets', cuoc.cua], xocdia: ['xdBets', cuoc.cua], sicbo: ['sbBets', cuoc.cua], roulette: ['bnBets.roulette', cuoc.cua], baccarat: ['bnBets.baccarat', cuoc.cua], longho: ['bnBets.longho', cuoc.cua], keno: ['knPicks', cuoc.so], khobau: ['kbN', cuoc.n], leothap: ['ltLv', cuoc.lv], thabi: ['tbLv', cuoc.lv], loto: ['loTo', cuoc.to] }[tro];
    if (bien && bien[1] !== undefined) L(`${bien[0]} = ${JSON.stringify(bien[1])}`);
    if (cuoc.muc !== undefined) L(`stake = ${JSON.stringify(cuoc.muc)}`);
    L(`w.live = ${JSON.stringify(live ?? {})}`);
    cw.DEV_CUA = cuoc.viec === 'cao' ? 'hi' : cuoc.viec === 'thap' ? 'lo' : cuoc.cua;
  }
  const taoKb = (tro, kb) => { try { return L(`DEV_KICHBAN[${JSON.stringify(tro)}][${JSON.stringify(kb)}].tao()`); } catch (e) { console.error('Kịch bản lỗi, ván này ngẫu nhiên', e); return null; } };
  function sap(tro, pid, cuoc) {
    const s = goiDev('lay', { tro });
    if (!s?.kb) return null;
    datBien(tro, cuoc, w.live);
    const x = taoKb(tro, s.kb);
    return x && { id: s.id, kb: s.kb, q: [...(x.q ?? [])], bai: x.bai && [...x.bai], truoc: x.truoc, cap: x.cap };
  }
  // Kich ban nhieu buoc co so tinh theo la dang ngua (Cao Thap, Hai Nhip): ham mat khi van do ghi thanh chu, nen tinh lai moi buoc
  const tay = {
    buoc(pid, tro, g, viec, cuoc) {
      if (!g.sap?.kb || (tro !== 'caothap' && tro !== 'hainhip')) return null;
      const them = viec === 'them' ? { bets: [...g.bets, { tai: cuoc.cua === 'tai', n: cuoc.muc, m: 2 }] } : {};
      datBien(tro, cuoc, { [tro]: { ...g, ...them } });
      const fs = [...(taoKb(tro, g.sap.kb)?.q ?? [])].filter(f => typeof f === 'function').slice(0, 2);
      return fs.length ? { q: fs.map(f => () => f()) } : null;
    },
    may: () => null, sau() {},
  };

  const MayErr = class extends Error { constructor(status, msg, them) { super(msg); this.status = status; this.them = them; } };
  const { routes } = taoChoi({
    store: { db: { exec() {} }, q }, Err: MayErr, player: (n, fn) => fn,
    mine: c => JSON.parse(c.player.w), putW: (ng, moi) => { ng.moi = JSON.stringify(moi); return ng.ver + 1; },
    skTien: (prog, promos, id) => skTien(prog, promos, id), countPlays() {},
    publicCfg: () => ({ off: CFG.off || [], promos: activePromos(), tile: CFG.tile, sanh: CFG.sanh, phao: CFG.phao }),
    cuDev: { sap, tay, xong: (s, dat, tra) => { fetch('/api/dev/chot', { method: 'POST', body: JSON.stringify({ id: s.id, bet: dat, back: tra }) }).catch(() => {}); } },
  });
  const nguoi = () => ({ id: 1, created: 1, name: 'Khách', ver: 1, w: JSON.stringify(w) });

  window.choiMayChu = {
    co: () => true,
    dat: async (tro, cuoc) => {
      const truoc = JSON.stringify(van);
      p = nguoi();
      let r;
      try { r = JSON.parse(JSON.stringify(routes['POST /api/choi']({ player: p, body: { uid: 1, ver: 1, ma: crypto.randomUUID(), tro, cuoc } }))); }
      catch (e) { van = JSON.parse(truoc); if (e.sau) { e.sau(); luu(); } if (!(e instanceof MayErr)) console.error(e); return { ok: false, status: e.status || 500, error: e.message, ...e.them }; }
      luu();
      const moi = JSON.parse(p.moi);
      for (const k of ['chip', 'live', 'so', 'log', 'played', 'prog', 'devBu']) if (moi[k] !== undefined) w[k] = moi[k];
      save();
      if (r.hu) setTimeout(() => TILE.anHu(r.hu, r.kq?.nhieu ? r.kq.tong : r.dat));
      return { ...r, ok: true, status: 200 };
    },
  };
  // Hai duong GET cua may chu ma g/choi.js goi. Goi tinh khong co cam ket bam
  const f0 = window.fetch;
  window.fetch = (u, o) => {
    const tra = d => Promise.resolve(new Response(JSON.stringify(d)));
    if (typeof u === 'string' && u.startsWith('api/congbang/')) return tra({});
    if (u === 'api/choi/dieu') return tra(routes['GET /api/choi/dieu']({ player: nguoi() }));
    return f0(u, o);
  };
})();
