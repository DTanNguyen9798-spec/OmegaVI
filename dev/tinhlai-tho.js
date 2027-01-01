// Luong phu cua trang /toi (chi DEV): nap chinh cac tep luat cua sanh, chay lai van tu day so cua hat va cac lenh trong bien lai, roi so voi bien lai.
// Nhan bien lai (GET /api/bienlai/mot), tra ve { tt, lech, ... }. tt: khop | lech | chua (tro chua tinh lai duoc) | thieu (bien lai khong du du lieu).
// Khong bao gio tra 'khop' khi con phan chua so duoc ma khong noi ra (kieu: 'live' tien le lam tron, 'dieu' gio thu day).
(() => {
  // ----- Man hinh gia cho cac tep luat, nhu nap() cua maychoi.js -----
  const G = self, rong = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains: () => false } : k === 'dataset' || k === 'style' ? {} : k === 'querySelectorAll' ? () => [] : k in t ? t[k] : rong(), set: (t, k, v) => (t[k] = v, true), apply: () => rong() });
  const nut = new Map(), theoId = id => { if (!nut.has(id)) nut.set(id, rong()); return nut.get(id); };
  const dat = (k, v) => Object.defineProperty(G, k, { value: v, writable: true, configurable: true });
  dat('window', G); dat('document', { getElementById: theoId, querySelector: rong, querySelectorAll: () => [], addEventListener() {}, createElement: rong, body: rong() });
  dat('localStorage', { getItem: () => null, setItem() {}, removeItem() {} }); dat('addEventListener', () => {});
  for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame']) dat(k, () => 0);
  const that = G.crypto; dat('crypto', that); // luat doi tam window.crypto de lam tron chip bang so cua van

  importScripts('/api/tinhlai?tep=goi');
  importScripts(...LUAT_GOI.tep);
  const { bieu, cjs, phien } = LUAT_GOI;
  function L(s) {
    if (Object.hasOwn(bieu, s)) return bieu[s]();
    let m = /^TILE\.ap\((.*), ("\w+")\)$/.exec(s); if (m) return TILE.ap(JSON.parse(m[1]), JSON.parse(m[2]));
    m = /^(SL_GAME|QY)\.(\w+)$/.exec(s); if (m) return (m[1] === 'QY' ? QY : SL_GAME)[m[2]];
    throw new Error('Chưa hiểu biểu thức luật: ' + s);
  }
  const khong = () => { throw new Lech('day'); }; // moi so cua van phai lay tu day so da cam ket
  const can = ten => ten === 'node:crypto' ? { randomInt: khong } : ten === './maychoi.js' ? { nap: () => L } : ten === '../choi.js' ? { ...C, L } : ten === './phong-chung.js' ? CHUNG : ten === './phong-tienlen.js' ? PHONG.tienlen : { hopCuoc }; // con lai la soi.js: hopCuoc cua games.js cung khoang
  const nap = ten => { const m = { exports: {} }; cjs[ten](m, can); return m.exports; };
  const C = nap('choi'), V = nap('live'), LIVE = { ...V.LUAT, ...nap('vong').VONG }, CHUNG = nap('phongChung'), PHONG = {}, RH = cjs.rongho ? nap('rongho') : null; // RH: cua phu Rong Ho
  for (const x of ['Tienlen', 'Demla', 'Samloc', 'Phom', 'Lieng', 'Texas']) PHONG[x.toLowerCase()] = nap('phong' + x); // Dem La dung lai Tien Len nen di sau

  // ----- Tinh lai -----
  class Lech extends Error { constructor(k) { super(k); this.k = k; } }
  // day so cua van: luat hoi dung so luong, dung khoang, dung thu tu moi duoc
  function dayCua(rut) { const r = n => { const x = rut[r.i++]; if (!x || x[0] !== n) throw new Lech('day'); return x[1]; }; r.i = 0; return r; }
  const chep = x => JSON.parse(JSON.stringify(x));
  const xep = x => Array.isArray(x) ? x.map(xep) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, xep(x[k])])) : x;
  const giong = (a, b) => JSON.stringify(xep(a)) === JSON.stringify(xep(b));
  const mucDung = ({ tile, hu }) => (tile === null || TILE.hop(tile)) && (hu === null || (Number.isSafeInteger(hu.n) && hu.n > 0 && Number.isSafeInteger(hu.x) && hu.x > 0));

  function motBuoc(b, ap, r) {
    const luat = C.LUAT[b.tro], [{ cuoc }] = b.buoc, tile = ap.tile ?? undefined;
    if (b.buoc.length !== 1) throw new Lech('lenh');
    const dat = luat.kiem(cuoc); if (!dat) throw new Lech('lenh');
    const [kq, tra] = C.voiNguon(r, () => { const kq = luat.rut(r, undefined, cuoc, tile); return [kq, luat.tra(cuoc, kq, tile)]; }, true);
    const song = luat.song?.(cuoc, kq, tra); if (song) kq.live = song;
    return { kq, dat, tra, hu: C.rutHu(b.tro, ap.hu, dat, tra, r) };
  }
  // Dieu: gio thu day la gio may chu ghi. Van an thi dat dong ho dung luc he so cham muc bien lai noi, van dut thi dung gio cua lenh cuoi
  function gioDieu(b) {
    const { t0, out } = b.kq.live, cuoi = b.buoc.at(-1).luc; if (!(out > 0)) return cuoi;
    let a = 0, z = Math.max(0, cuoi - t0); if (dvMul(z) < out) throw new Lech('kq');
    while (a < z) { const m = (a + z) >> 1; if (dvMul(m) >= out) z = m; else a = m + 1; }
    return t0 + a;
  }
  function nhieuBuoc(b, ap, r) {
    const luat = C.NHIEU[b.tro], tile = ap.tile ?? undefined, gio = Date.now, dieu = b.tro === 'dieu'; let g, back, dat = 0;
    try {
      b.buoc.forEach(({ cuoc }, i) => {
        const viec = cuoc.viec, cuoi = i === b.buoc.length - 1;
        if (back !== undefined || (viec === 'mo') !== !i || (i && !Object.hasOwn(luat.viec, viec))) throw new Lech('lenh');
        const them = i ? luat.them?.[viec]?.(cuoc) : luat.mo.dat(cuoc); if (them === 0) throw new Lech('lenh');
        dat += them ?? 0;
        if (dieu) { const luc = !i ? b.kq.live.t0 : gioDieu(b); Date.now = () => luc; }
        if (dieu && i && !cuoi) { if (viec !== 'xem') throw new Lech('lenh'); g.buoc++; return; } // hoi khi day chua dut
        C.voiNguon(r, () => C.theoTile(b.tro, tile, () => {
          if (!i) { g = { ...luat.mo.lam(cuoc, r), van: b.van, buoc: 0, ...(tile !== undefined && { tile }) }; back = luat.xong?.(g); }
          else { back = luat.viec[viec](g, cuoc, r); if (back === null) throw new Lech('lenh'); g.buoc++; }
        }));
        if (back === undefined) g = chep(g); // may chu cung cat van do thanh JSON giua hai buoc
      });
      if (back === undefined) throw new Lech('lenh');
      g.done = true; g.back = back;
      const tong = C.tongDat(luat, g), hu = C.rutHu(b.tro, ap.hu, tong, back, r), kq = { nhieu: 1, live: C.xemVan(luat, g), tong };
      if (dieu) kq.live.ms = b.kq.live.ms; // so mili giay da bay chi de hien
      return { kq, dat, tra: back, hu, ...(dieu && { kieu: 'dieu' }) };
    } finally { Date.now = gio; }
  }
  // Casino Live: chip le lam tron bang so rieng cua may chu, khong nam trong day so, nen tien tra chi biet trong khoang [tra, traMax]
  function live(b, ap, r) {
    const luat = LIVE[b.tro], [{ cuoc: { cua } }] = b.buoc, i = b.tro, vao = Object.entries(cua), phu = i === 'longho' || i === 'longhoni' ? RH : null;
    if (!vao.length || !vao.every(([k, v]) => (luat.cua.has(k) || phu?.CUA.includes(k)) && Number.isSafeInteger(v) && v > 0)) throw new Lech('lenh');
    V.xepLaiShoe();
    const kq = luat.rut(r), dat = vao.reduce((s, [, v]) => s + v, 0), rut = b.congBang.rut, huThu = b.congBang.huThu;
    const tra = so => { if (luat.vong) return C.voiNguon(n => so ? n - 1 : 0, () => luat.tra(cua, kq, ap.tile ?? undefined), true); G.crypto = { getRandomValues: a => a.fill(so) }; try { return ap.tile === null ? luat.tra(cua, kq) : C.theoTile(i, ap.tile, () => TILE.ban(i, cua, kq)); } finally { G.crypto = that; } };
    const them = phu?.tra(cua, kq) ?? 0, thap = tra(2 ** 32 - 1) + them, cao = tra(0) + them; let hu = 0;
    if (ap.hu) { // moi nguoi dat mot luot sau ket qua
      if (!(huThu > r.i && huThu <= rut.length) || rut.slice(r.i).some(([n]) => n !== ap.hu.n)) throw new Lech('day');
      // Muc rieng cong hu ra ngoai khoang thi cuoc do khong an hu (live.js), luot rut van nam trong day
      let an = true; if (ap.rieng) { TILE.ap({ [i]: ap.tile, [`hu:${i}`]: { ...ap.hu, bat: true } }, i); an = !!TILE.hu[i]; TILE.ap({}, i); }
      hu = an && rut[huThu - 1][1] === 0 ? (dat - (phu?.dat(cua) ?? 0)) * ap.hu.x : 0; r.i = rut.length;
    }
    return { kq, dat, tra: thap, traMax: cao, hu, ...(cao > thap && { kieu: 'live' }) };
  }

  // Phong choi chung: chia lai tu day so, di lai tung nuoc cua ca bon ghe theo luat, roi so nguoi thang va tien cua ghe minh
  function phong(b, ap, r) {
    const noi = PHONG[b.tro], { muc, ghe } = b.buoc[0].cuoc, { truoc, nuoc, nguoi } = b.kq, { rut, huThu } = b.congBang; // nguoi: ghe nao la nguoi that; bien lai truoc 30/12 khong co, tinh nhu van mot nguoi
    if (!(Number.isSafeInteger(muc) && muc > 0 && [0, 1, 2, 3].includes(ghe) && [null, 0, 1, 2, 3].includes(truoc))) throw new Lech('lenh');
    if (nguoi && !(nguoi.length === 4 && nguoi.every(x => typeof x === 'boolean') && nguoi[ghe])) throw new Lech('lenh');
    const g = noi.chia(muc, truoc, r, nguoi, b.kq.vao); // vao: chi Texas co (chip moi nguoi mang vao van)
    for (const [i, lenh] of nuoc) if (noi.di(g, i, lenh) === null) throw new Lech('lenh');
    if (!noi.xong(g)) throw new Lech('lenh');
    const { hand: _, ...kq } = noi.xem(g, null);
    // Sam Loc muc le: chip le lam tron bang so rieng cua may chu, nen tien tra chi biet trong khoang [thap, cao]
    const tien = so => C.voiNguon(n => so ? n - 1 : 0, () => CHUNG.tinhTien(noi, g, ghe, muc, ap.tile ?? undefined, nguoi)), x = tien(1), cao = tien(0).tra; let hu = 0;
    // No hu: moi nguoi co cuoc mot luot sau ket qua, may chu ghi so thu tu luot cua ghe minh
    if (ap.hu && x.so[0] > 0) { if (!(huThu > r.i && huThu <= rut.length) || rut[huThu - 1][0] !== ap.hu.n) throw new Lech('day'); hu = rut[huThu - 1][1] === 0 ? x.so[0] * ap.hu.x : 0; }
    if (rut.length - r.i > (nguoi ? CHUNG.soNguoi(nguoi) : 0)) throw new Lech('day'); r.i = rut.length;
    return { kq: { ...kq, truoc, nuoc, ...(nguoi && { nguoi }) }, dat: x.dat, tra: x.tra, traMax: cao, hu, kieu: 'phong' };
  }

  function tinh(b) {
    const c = b.congBang, { ap, rut } = c, co = b.phong ? PHONG : b.live ? LIVE : { ...C.LUAT, ...C.NHIEU };
    if (!Object.hasOwn(co, b.tro) || (!b.live && !b.phong && Object.hasOwn(C.MAY_BAI, b.tro))) return { tt: 'chua' }; // ba ghe may tu nghi, ban ca
    if (!ap) return { tt: 'thieu', vi: 'muc' };
    if (c.cat || b.cat) return { tt: 'thieu', vi: 'cat' };
    const chung = { luatDoi: ap.luat !== phien }, lech = [];
    try {
      if (!mucDung(ap)) throw new Lech('muc');
      const { cuoc } = b.buoc[0], r = dayCua(rut);
      chung.bang = C.theoTile(b.tro, ap.tile ?? undefined, () => TILE.TRO[b.tro]?.cua() ?? []);
      // Muc tra man choi da gui kem luc dat
      if (('tile' in cuoc && cuoc.tile !== ap.tile) || ('hu' in cuoc && !giong(cuoc.hu, ap.hu))) lech.push({ k: 'muc' });
      const m = (b.phong ? phong : b.live ? live : Object.hasOwn(C.LUAT, b.tro) ? motBuoc : nhieuBuoc)(b, ap, r);
      if (r.i !== rut.length) lech.push({ k: 'day' });
      m.kq = chep(m.kq);
      if (!giong(m.kq, b.kq)) lech.push({ k: 'kq', may: m.kq });
      if (m.dat !== b.dat) lech.push({ k: 'dat', may: m.dat, bl: b.dat });
      const tra = b.tra - b.hu; if (!(tra >= m.tra && tra <= (m.traMax ?? m.tra))) lech.push({ k: 'tra', may: m.tra, bl: tra });
      if (m.hu !== b.hu) lech.push({ k: 'hu', may: m.hu, bl: b.hu });
      return { ...chung, tt: lech.length ? 'lech' : 'khop', lech, dat: m.dat, tra: m.tra, traMax: m.traMax, hu: m.hu, kieu: m.kieu };
    } catch (e) { return { ...chung, tt: 'lech', lech: [...lech, { k: e instanceof Lech ? e.k : 'lenh' }] }; } // lenh hay ket qua trong bien lai khong chay duoc theo luat
  }
  onmessage = ({ data }) => postMessage(tinh(data));
})();
