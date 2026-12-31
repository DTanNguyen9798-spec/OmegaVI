// No hu bat san o ban DEV (chu du an yeu cau 29/12/2026): node dev.js ghi muc mac dinh vao cau hinh luc mo may, de thay hu no
// ma khong phai vao muc quan tri No hu. Chi ghi cho tro CHUA ai dong toi: da co khoa hu:<tro> trong cau hinh hay da co dong trong
// them_so (quan tri da luu, ke ca tra ve mac dinh) thi giu nguyen. Moi muc ghi mot dong them_so nhu khi quan tri doi: trang minh bach
// hien lich su va chi do van tu luc bat, khong tron van truoc do (chua co hu) vao muc dang cong bo. Ti le tra cua tro khong doi; muc nao lam tong vuot khoang cua
// g/tile.js (ke ca tro trong CAM_HU) hay lam phao ban ca tra qua 100% thi khong bat. LIVE (server.js, goi dong goi) khong nap tep nay.
const { hopLuat, CA_THEM } = require('../choi.js'); // CA_THEM: tro ban ca ngoai g/luoi.js (Xa Than, Boss Lon): chua co muc no hu nen khong bat
const MUC = [{ n: 200, x: 3 }, { n: 1000, x: 3 }, { n: 2000, x: 1 }]; // thu lan luot, lay muc dau tien hop le: +1,5%, +0,3%, +0,05%

// Tra ve cac tro vua bat
function batHuMacDinh(store) {
  const { q, tx } = store;
  return tx(() => {
    const cfg = JSON.parse(q('SELECT json FROM config').get().json), t = { ...cfg.tile }, bat = [];
    const daLuu = new Set(q("SELECT DISTINCT khoa FROM them_so WHERE khoa LIKE 'hu:%'").all().map(x => x.khoa));
    const ghiSo = (khoa, h) => q("INSERT INTO them_so(at, ai, khoa, truoc, sau, lydo) VALUES(?, '(tự động)', ?, 'null', ?, 'Bản DEV bật sẵn nổ hũ')").run(Date.now(), khoa, JSON.stringify(h));
    for (const id of JSON.parse(hopLuat('JSON.stringify(Object.keys(TILE.bangThem({}).hu))'))) {
      const khoa = `hu:${id}`;
      if (CA_THEM.has(id)) continue; // Tro ban ca (Xa Than, Boss Lon) duoc dang ky muc tra (caThem) nhung khong bat no hu mac dinh: client gui hu:null, bat len se 400 va khong doi duoc tri le
      if (daLuu.has(khoa)) continue;
      if (khoa in t) { if (MUC.some(m => t[khoa]?.bat === true && t[khoa].n === m.n && t[khoa].x === m.x)) ghiSo(khoa, t[khoa]); continue; } // ban dau cua tep nay bat ma chua ghi so
      const rieng = Object.fromEntries(Object.entries(t).filter(([k]) => k === id || k.startsWith(`ca:${id}:`)));
      const muc = MUC.map(m => ({ ...m, bat: true })).find(h => hopLuat(`(() => {
        const cu = ${JSON.stringify(t)}, moi = { ...cu, ${JSON.stringify(khoa)}: ${JSON.stringify(h)} }, xem = muc => ({ muc, ca: TILE.bangThem(muc).ca });
        return !TILE.kiem(${JSON.stringify({ ...rieng, [khoa]: h })}) && !phaoVuot(xem(cu), xem(moi), ${JSON.stringify(cfg.phao || {})}).length;
      })()`));
      if (muc) { t[khoa] = muc; ghiSo(khoa, muc); bat.push(id); }
    }
    if (bat.length) q('UPDATE config SET json = ?').run(JSON.stringify({ ...cfg, tile: t }));
    return bat;
  });
}
module.exports = { batHuMacDinh };
