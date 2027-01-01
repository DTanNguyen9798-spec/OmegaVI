// Chi ban DEV (dev.js, THEM): may chu nho phong cuoc nguoi choi da chon va tu choi cuoc ngoai gioi han phong o moi duong giu chip.
// Tro ban: moi loat dan (/api/choi viec 'ban') cung bi kiem muc.
// Boc duong cua choi.js, live.js, dev/phong.js (boc), khong sua tep cua chung. Chua chon phong thi nhu cu (van qua sanh, muc ban).
// Phong chi nho trong bo nho: may chu khoi dong lai thi nguoi choi chon lai luc mo tro.
const { TRO, CA, DOI_KHANG, phong, hop, cau } = require('./phongcuoc-luat.js'), VONG = require('./banchung-luat.js');
const { MUC_BAN } = require('../live.js'), { hopLuat } = require('../choi.js'), { doc } = require('./mucban.js');

function gan({ store, Err, player, cfg, phongDs = () => null }) {
  const chon = new Map(), mucBan = doc(store);
  // Tro co ban choi chung mo tu sanh: Xoc Dia va cac vong chung. Roulette, Baccarat, Sicbo mo tu sanh la choi rieng (tran CUOC_MAX);
  // muc cua ban Casino Live (MUC_BAN) la chuyen cua Casino Live, phong chon o sanh khong chan sang do
  const coBan = tro => tro === 'xocdia' || tro === 'longhoni' || tro === 'longho' /* ban chung: phong theo muc ban, phong va ban khong lech nhau */ || Object.hasOwn(VONG.MUC, tro);
  const sanh = hopLuat('SANH');
  // Danh sach phong cua tro voi nguoi da dang nhap (ban chung thi theo muc ban)
  const ds = tro => { const c = cfg().sanh?.[tro], dat = c && !hopLuat('kiemSanh')(tro, c) ? Object.values(c) : undefined; return phong(tro, { ban: coBan(tro) ? mucBan(tro) : undefined, rieng: dat?.flat(), sanhCa: dat?.map(muc => ({ muc })), SANH: sanh, chung: true }); };
  // So nguoi that dang ngoi va so ban dang mo o tung muc cua phong choi chung (dev/phong.js)
  const dong = (tro, muc) => { const l = [...phongDs()?.values() ?? []].filter(P => P.tro === tro && P.muc === muc && P.ghe.some(Boolean)); return { nguoi: l.reduce((s, P) => s + P.ghe.filter(Boolean).length, 0), ban: l.length }; };
  const bad = (m, st = 400) => { throw new Err(st, m); };
  const cuaNguoi = (pid, tro) => { const id = chon.get(`${pid}|${tro}`); return id && ds(tro).find(p => p.id === id); };
  const kiem = (pid, tro, cuoc, da) => { const p = cuaNguoi(pid, tro); if (p && !hop(p, cuoc, da)) bad(cau(p)); };
  const chip = pid => JSON.parse(store.q('SELECT w FROM players WHERE id = ?').get(pid).w).chip + (store.q('SELECT chip FROM lv_vi WHERE pid = ?').get(pid)?.chip ?? 0);
  const coTro = tro => typeof tro === 'string' && TRO.includes(tro) || bad('Trò này không có phòng cược.');
  const routes = {
    'GET /api/phongcuoc': player(0, c => { const tro = c.query.get('tro'); coTro(tro); return { phong: DOI_KHANG.includes(tro) ? ds(tro).map(p => ({ ...p, ...dong(tro, p.it) })) : ds(tro) }; }),
    'POST /api/phongcuoc': player(1024, c => {
      const tro = c.body.tro, pid = c.player.id; coTro(tro);
      const p = ds(tro).find(x => x.id === c.body.phong) ?? bad('Không có phòng này.');
      if (chip(pid) < p.can) bad(`Phòng ${p.ten} cần có ít nhất ${p.can.toLocaleString('vi-VN')} chip.`);
      chon.set(`${pid}|${tro}`, p.id); return { phong: p };
    }),
  };
  // Chan truoc khi duong cu chay. Lenh gui lap (da nhan roi) thi de duong cu tra lai ket qua cu
  const boc = (all, khoa, truoc) => { const r = all[khoa]; if (r) all[khoa] = { ...r, fn: c => { truoc(c, c.player.id); return r.fn(c); } }; };
  return {
    routes, dong() {},
    boc(all) {
      boc(all, 'POST /api/choi', (c, pid) => {
        const { tro, ma, cuoc } = c.body;
        // tro ban: moi vien dan phai dung muc cua sanh da chon (keo luoi, doi phao khong mang muc dan)
        if (CA.includes(tro)) {
          if (cuoc?.viec !== 'ban' || !Array.isArray(cuoc.dan) || typeof ma === 'string' && store.q('SELECT 1 FROM choi_van WHERE pid = ? AND ma = ?').get(pid, ma)) return;
          const p = cuaNguoi(pid, tro);
          if (p && !cuoc.dan.every(v => !Array.isArray(v) || p.muc.includes(v[0]))) bad(cau(p));
          return;
        }
        // nuoc trong van da mo (tru lan dat them cua Tai Xiu Hai Nhip, co muc rieng) va ban ca: bo qua
        if (!cuoc || typeof cuoc !== 'object' || cuoc.viec !== undefined && cuoc.viec !== 'mo' && !(tro === 'hainhip' && cuoc.viec === 'them')) return;
        if (typeof ma === 'string' && store.q('SELECT 1 FROM choi_van WHERE pid = ? AND ma = ?').get(pid, ma)) return;
        kiem(pid, tro, cuoc);
      });
      boc(all, 'POST /api/live/dat', (c, pid) => {
        const { ban, van, ma, cua } = c.body;
        if (!coBan(ban) || !cua || typeof cua !== 'object' || typeof ma !== 'string' || store.q('SELECT 1 FROM lv_lenh WHERE pid = ? AND ma = ?').get(pid, ma)) return;
        const da = Number.isSafeInteger(van) && typeof ban === 'string' ? store.q('SELECT dat FROM lv_cuoc WHERE van = ? AND ban = ? AND pid = ?').get(van, ban, pid)?.dat ?? 0 : 0;
        kiem(pid, ban, { cua }, da);
      });
      boc(all, 'POST /api/phong/vao', (c, pid) => kiem(pid, c.body.tro, { muc: c.body.muc }));
    },
    file: p => p === '/dev/phongcuoc-luat.js' || p === '/dev/phongcuoc-web.js' ? p.slice(1) : /^\/dev\/chuga\/ban\/[a-z]+-[a-z0-9]+\.webp$/.test(p) ? 'assets/generated' + p.slice(4) : null, // dai hinh dai dien ban
    html: (f, d) => f === 'index.html' ? d.replace('</body>', '<script src="/dev/phongcuoc-luat.js"></script><script src="/dev/phongcuoc-web.js"></script></body>') : d,
  };
}
module.exports = { gan };
