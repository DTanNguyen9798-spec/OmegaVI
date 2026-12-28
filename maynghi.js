// May nghi nuoc Tien Len, Dem La (va Phom cap cao o DEV) o luong phu: moi nuoc choi thu hang tram van, vai chuc toi vai tram ms, tinh ngay tren luong chinh thi ca may chu dung theo.
// choi.js goi hoi() SAU khi buoc cua nguoi choi da ghi xong, roi ghi nuoc cua may trong mot giao dich khac. Tep nay khong biet gi ve chip hay co so du lieu.
// Luong phu chay DUNG MAY_BAI cua choi.js tren ca van: cung cach danh, cung nuoc (hat cua may lay tu the bai).
//   xem(pid): goi TRUOC khi nhan lenh; hang day hay luong phu dang hong thi nem loi, chua ai mat gi
//   hoi(pid, { tro, g, cap }): Promise { di: [{ viec, la }], capMay }, cac nuoc cua may toi khi toi luot nguoi choi hay het van
// Luong mo khi co viec dau tien. Moi nguoi mot viec chay mot luc, xoay vong theo nguoi. Luong chet hay qua han thi thu lai mot lan o luong moi, van hong thi bao loi
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');

if (!isMainThread && workerData?.mayNghi) {
  if (process.platform === 'linux') try { require('node:os').setPriority(5); } catch {} // o Linux chi doi rieng luong nay: nhuong nhan cho luong chinh khi may ban. He khac doi ca tien trinh nen khong lam
  const { MAY_BAI, hopLuat } = require('./choi.js'), tlPair = hopLuat('tlPair'), VIEC = { draw: 'boc', eat: 'an', out: 'danh' };
  const phu = workerData.phu && require(workerData.phu); // DEV: may chia cap
  // Doi nuoc may vua di ve dang thay() cua choi.js nhan
  const lenh = n => 'bao' in n ? { viec: n.bao ? 'bao' : 'khong', la: null } : 'type' in n ? { viec: VIEC[n.type], la: n.type === 'out' ? [n.c] : null } : { viec: n.cards ? 'danh' : 'bo', la: n.cards && n.cards.map(tlPair) };
  parentPort.removeAllListeners('message'); // maychoi.js (choi.js nap) thay minh o luong phu nen cung dang nghe viec cua no
  parentPort.on('message', ({ tro, g, cap }) => {
    try {
      phu?.dat(cap); const di = [];
      while (!g.done && g.turn) { const n = MAY_BAI[tro](g); if (!n || di.length > 300) throw new Error('Máy đi nước sai'); di.push(lenh(n)); }
      parentPort.postMessage({ kq: JSON.parse(JSON.stringify({ di, capMay: g.capMay })) });
    } catch (e) { parentPort.postMessage({ loi: String(e.stack || e) }); }
  });
}

const HONG = 'Máy nghĩ nước bị gián đoạn. Ván vẫn giữ nguyên, thử lại sau vài giây.', DONG = 'Đang có quá nhiều ván cùng lúc. Đợi vài giây rồi thử lại.';
function taoMayNghi({ Err, luong = Math.min(3, Math.max(1, require('node:os').availableParallelism() - 1)), hangDai = 120, moiNguoi = 3, han = 10000, nghiHong = 10000, phu = null, tep = __filename, ghi = null } = {}) { // ghi(su kien): DEV do thoi gian cho (dev/maynghi-cap.js); LIVE khong truyen
  const cho = new Map(), dem = new Map(), chay = new Set(), ds = new Set(); // cho: pid -> cac viec dang doi; dem: so viec chua xong moi nguoi; chay: nguoi dang co viec chay
  let tong = 0, hong = 0, moLai = 0, dong = false; // hong: so lan luong chet lien nhau
  const bao = e => { try { ghi?.(e); } catch (l) { console.error(l); } };
  // v.du: luc viec du dieu kien chay (dau hang va nguoi do khong co viec dang chay). Cho sau viec cua chinh minh khong tinh la may chu cham
  const mo = pid => { const v = !chay.has(pid) && cho.get(pid)?.[0]; if (v) v.du ??= performance.now(); };
  function xong(v, loi, kq) {
    if (ghi && !dong) { const t = performance.now(); bao({ pid: v.pid, tong: t - v.du, chay: v.bd ? t - v.bd : 0, loi: !!loi }); }
    clearTimeout(v.hen); tong--; const n = dem.get(v.pid) - 1; if (n) dem.set(v.pid, n); else dem.delete(v.pid);
    if (loi) v.no(loi); else v.ok(kq);
  }
  function moLuong() {
    const l = { w: new Worker(tep, { workerData: { mayNghi: true, phu }, resourceLimits: { maxOldGenerationSizeMb: 384 } }), v: null };
    ds.add(l); l.w.unref();
    l.w.on('message', r => {
      const v = l.v; if (!v) return;
      l.v = null; l.w.unref(); hong = 0; chay.delete(v.pid); // ranh thi khong giu tien trinh
      if (r.loi) console.error('Máy nghĩ:', r.loi);
      mo(v.pid); xong(v, r.loi && new Err(503, HONG), r.kq); tiep();
    });
    const chet = e => {
      if (!ds.delete(l)) return; // 'error' roi 'exit': chi tinh mot lan
      if (e instanceof Error) console.error('Luồng máy nghĩ dừng:', e.message);
      l.w.terminate();
      const v = l.v; l.v = null; if (dong) return;
      if (++hong >= 3) moLai = Date.now() + nghiHong;
      if (v) {
        clearTimeout(v.hen); chay.delete(v.pid);
        if (v.lan++) { mo(v.pid); xong(v, new Err(503, HONG)); } else cho.set(v.pid, [v, ...cho.get(v.pid) ?? []]);
      }
      tiep();
    };
    l.w.on('error', chet); l.w.on('exit', chet);
    return l;
  }
  function tiep() {
    while (!dong) {
      let pid; for (const p of cho.keys()) if (!chay.has(p)) { pid = p; break; }
      if (pid === undefined) return;
      let l = [...ds].find(x => !x.v);
      if (!l && ds.size >= luong) return;
      const hang = cho.get(pid), v = hang.shift(); cho.delete(pid); if (hang.length) cho.set(pid, hang); // xep nguoi nay xuong cuoi
      try { l ||= moLuong(); l.w.postMessage(v.x); l.w.ref(); }
      catch (e) { console.error(e); if (++hong >= 3) moLai = Date.now() + nghiHong; mo(pid); xong(v, new Err(503, HONG)); continue; }
      l.v = v; chay.add(pid); v.bd = performance.now(); v.hen = setTimeout(() => { console.error('Máy nghĩ quá lâu, dừng luồng'); l.w.terminate(); }, han); v.hen.unref();
    }
  }
  return {
    // Tien Len, Dem La, Sam Loc luc nao cung nang; g.cap: kich ban DEV dung cach danh don gian. Phom goc duoi 2 ms moi buoc nen de o luong chinh
    can: (tro, g) => ['tienlen', 'demla', 'samloc'].includes(tro) && !g?.cap,
    xem(pid) {
      if (dong) throw new Err(503, 'Máy chủ đang tắt.');
      if (hong >= 3 && Date.now() < moLai) throw new Err(503, HONG, { cho: 5 });
      const day = tong >= hangDai; // mot nguoi gui don qua phan cua minh khong phai la may chu ban: khong ghi vao so do
      if (day || (dem.get(pid) ?? 0) >= moiNguoi) { if (day) bao({ tuChoi: true }); throw new Err(503, DONG, { cho: 3 }); }
    },
    hoi: (pid, x) => new Promise((ok, no) => {
      if (dong) return no(new Err(503, 'Máy chủ đang tắt.'));
      tong++; dem.set(pid, (dem.get(pid) ?? 0) + 1);
      if (!cho.has(pid)) cho.set(pid, []); cho.get(pid).push({ pid, x, ok, no, lan: 0 }); mo(pid); tiep();
    }),
    tinhTrang: () => ({ luong: ds.size, toiDa: luong, viec: tong, doi: Math.max(0, [...cho.keys()].filter(p => !chay.has(p)).length - (luong - chay.size)), luongPhu: [...ds].map(l => l.w) }),
    async dong() {
      dong = true; const l = [...ds], v = [...l.map(x => x.v).filter(Boolean), ...[...cho.values()].flat()]; cho.clear(); chay.clear();
      for (const x of l) x.v = null;
      for (const x of v) xong(x, new Err(503, 'Máy chủ đang tắt.'));
      await Promise.all(l.map(x => x.w.terminate())); ds.clear();
    },
  };
}
module.exports = { taoMayNghi };
