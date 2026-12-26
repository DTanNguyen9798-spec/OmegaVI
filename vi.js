// Khoa vi: vi chi doi o may chu. Chay o DEV, va o LIVE khi bat MAY_CHU_GIU_CHIP (mac dinh tat). PUT /api/save chi nhan cai dat; vong quay, doi diem lay chip nam o day.
// dev.js, server.js goi gan() cung luc voi choi.js.
const crypto = require('node:crypto'), { dangGiu } = require('./quantri.js');
const PRIZES = [10, 20, 30, 50, 80, 100]; // nhu app.js (test so hai bang)
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v), dung = v => typeof v === 'boolean';
// Cai dat trinh duyet duoc luu. Khong muc nao dinh toi chip, diem, ket qua hay thong ke
const CAI = {
  sound: dung, calm: dung, calmTay: dung, music: dung, txNan: dung, xdNan: dung, bcNan: dung, chiaNhanh: dung,
  vol: v => typeof v === 'number' && v >= 0 && v <= 1,
  fav: v => Array.isArray(v) && v.length <= 100 && v.every(x => typeof x === 'string' && /^[\w-]{1,40}$/.test(x)),
  deo: v => isObj(v) && Object.values(v).every(x => typeof x === 'string' && x.length <= 40), // quantri.js luu() bo mon chua co
  dvHist: v => Array.isArray(v) && v.length <= 10 && v.every(x => Array.isArray(x) && x.length === 2 && x.every(n => Number.isSafeInteger(n) && n >= 0)),
};
// Lich su Bau Cua, Xoc Dia: chi nhan dung dang { done: true, ls } nhu g/baucua.js, g/xocdia.js ghi, ls toi da 20 van; sai mot cho thi giu ban cu
const BC_CON = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai']; // nhu BC o games.js (test so hai bang)
const lichSu = hop => (cu, v) => v.done === true && Object.keys(v).length === 2 && Array.isArray(v.ls) && v.ls.length <= 20 && v.ls.every(hop) && !dangGiu({ x: cu }) ? { done: true, ls: v.ls } : cu;
// Phan chi de ve nam trong w.live: bang cau va cua cu cua ban cuoc, the cao da lat, la danh dau giu
const VE = {
  ...Object.fromEntries(['roulette', 'baccarat', 'longho'].map(tro => [tro, (cu, v) => v.done === true && !dangGiu({ x: cu }) && JSON.stringify(v).length < 3000 ? { done: true, hist: Array.isArray(v.hist) ? v.hist : [], last: isObj(v.last) ? v.last : null, ...(tro === 'baccarat' && Array.isArray(v.la) && { la: v.la }) } : cu])),
  baucua: lichSu(x => Array.isArray(x) && x.length === 3 && x.every(k => BC_CON.includes(k))), // ba con cua mot van
  xocdia: lichSu(n => Number.isInteger(n) && n >= 0 && n <= 4), // so quan do cua mot van
  caothe: (cu, v) => cu && v.mo === true ? { ...cu, mo: true } : cu,
  maubinh: (cu, v) => cu && !cu.done && Array.isArray(v.xep) && v.xep.length === 13 && new Set(v.xep).size === 13 && v.xep.every(i => Number.isInteger(i) && i >= 0 && i < 13) ? { ...cu, xep: v.xep } : cu,
  pokerdoi: (cu, v) => cu && !cu.done && Array.isArray(v.giu) && v.giu.length === 5 ? { ...cu, giu: v.giu.map(x => x ? 1 : 0) } : cu,
};
// Me ca do (g/luoi.js): ban la tru vi ngay, trung la cong vi ngay, nen chi vien con bay (air, nam trong bet) la chua xong.
// So do trinh duyet gui: air sai (am, le, lon hon phan dan da tra) thi khong hoan; bet hay back sai thi bo ca me, khong hoan, khong vao thong ke
const nat = v => Number.isSafeInteger(v) && v >= 0;
function caDo({ bet = 0, back = 0, air = 0, phi = 0 }) {
  if (!nat(bet) || !nat(back)) return { hoan: 0, dat: 0, tra: 0 };
  const hoan = nat(air) && air <= bet - (nat(phi) ? phi : 0) ? air : 0;
  return { hoan, dat: bet - hoan, tra: back };
}
const TIEN = ['chip', 'free', 'paid', 'locked', 'spins', 'spun', 'doi', 'played', 'devCong', 'devBu'];

// Van do cu do trinh duyet giu (tu truoc khi khoa): khong ai choi not duoc nua nen dong lai, chay trong giao dich cua noi goi (gan() luc mo may, chuyenvi.js luc bat). Tro thuong tra lai chip dang dat;
// me ca chi hoan vien con bay, phan da ban ghi vao so dat/tra nhu luc keo luoi. Dong ca khi khong hoan duoc: de lai thi van ket mai, lan mo nao cung vuong
function dongVanDo({ store, chot, putW, ghiNghi }) {
  const { q } = store, kq = { van: 0, chip: 0, ket: 0 };
  for (const p of q("SELECT * FROM players WHERE w LIKE '%\"live\":{\"%'").all()) {
    const cu = JSON.parse(p.w), do_ = Object.entries(cu.live || {}).filter(([, g]) => isObj(g) && !g.done && !g.may); if (!do_.length) continue;
    const w = structuredClone(cu); let hoan = 0;
    for (const [tro, g] of do_) {
      delete w.live[tro]; kq.van++;
      const me = 'airN' in g && !Array.isArray(g.bets) ? caDo(g) : null, n = me ? me.hoan : Math.max(0, dangGiu({ [tro]: g }));
      if (me && (me.dat || me.tra)) {
        const so = w.so?.[tro] || [0, 0, 0]; w.so = { ...w.so, [tro]: [so[0] + me.dat, so[1] + me.tra, so[2] + 1] };
        w.played = (w.played || 0) + 1; w.log = [[tro, me.tra - me.dat], ...(Array.isArray(w.log) ? w.log : [])].slice(0, 20);
      }
      // Chi so bia moi lon toi muc nay: khong cong (vi vuot so an toan thi so sai), de lai dau vet cho quan tri. Phan nay hien thanh "lech" o so du
      if (n && !Number.isSafeInteger(w.chip + n)) { ghiNghi(store, p.id, [{ ma: 'van_ket', nd: `Ván dở ${tro.slice(0, 40)} ghi ${n} chip, cộng vào thì ví quá lớn: đã đóng ván, không hoàn`, chip: n }]); kq.ket++; continue; }
      w.chip += n; hoan += n;
    }
    store.lyDo(p.id, 'chip', hoan, 'hoanvan'); chot(p, cu, w); putW(p, w); kq.chip += hoan;
  }
  return kq;
}

// tuChoi (chi LIVE): ham tra ve vi that. Ban luu co kem so tien khac vi thi 409 kem vi that, de tab mo tu truoc khi bat biet ma nap lai; DEV khong truyen, van nhan phan cai dat
function gan({ store, Err, player, admin, getPlayer, mine, putW, chot, ghiNghi, day, phat, tuChoi = null }) {
  const { q, tx } = store, bad = (m = 'Dữ liệu không hợp lệ') => { throw new Err(400, m); };
  tx(() => dongVanDo({ store, chot, putW, ghiNghi })); // mot lan luc mo may chu
  const doiVi = (c, sua) => { const cu = mine(c), w = structuredClone(cu), ra = sua(w, cu); chot(c.player, cu, w); return { ver: putW(c.player, w), ...ra, vi: Object.fromEntries(['chip', 'free', 'paid', 'spun', 'spins', 'doi'].map(k => [k, w[k]])) }; };
  const routes = {
    'PUT /api/save': player(65536, c => {
      const cu = mine(c), x = c.body.w, w = structuredClone(cu); if (!isObj(x)) bad('Bản lưu sai');
      for (const [k, ok] of Object.entries(CAI)) if (Object.hasOwn(x, k)) { if (!ok(x[k])) bad(`Bản lưu sai ở mục ${k}`); w[k] = x[k]; }
      if (isObj(x.live)) for (const [tro, ve] of Object.entries(VE)) if (isObj(x.live[tro])) { const g = ve(cu.live?.[tro], x.live[tro]); if (g) w.live = { ...w.live, [tro]: g }; }
      // Sanh chi gui cai dat: goi co kem so tien khac vi la ban sua tay (hay tab mo tu ban cu). Khong nhan, chi ghi lai
      const la = TIEN.filter(k => Object.hasOwn(x, k) && x[k] !== cu[k] && !(x[k] === 0 && cu[k] === undefined));
      const ghi = () => ghiNghi(store, c.player.id, [{ ma: 'ghi_vi', nd: `Tự gửi ${la.map(k => `${k} = ${String(JSON.stringify(x[k])).slice(0, 30)} (ví ${JSON.stringify(cu[k]) ?? 'trống'})`).join(', ')}: máy chủ không nhận`, chip: 0 }]);
      if (la.length && tuChoi) throw Object.assign(new Err(409, 'Tiến độ vừa được cập nhật ở nơi khác.', tuChoi(c.player)), { sau: ghi }); // giao dich nay bi huy nen ghi sau
      if (la.length) ghi();
      chot(c.player, cu, w);
      return { ver: putW(c.player, w) };
    }),
    'POST /api/quay': player(1024, c => doiVi(c, w => {
      if (w.spun !== day()) w.spun = day(); else if (w.spins > 0) w.spins--; else bad('Hôm nay bạn đã hết lượt quay');
      const giai = phat?.vongQuay?.(c.player.id) ?? PRIZES; // muc va tran quan tri dat (phat-dev.js), kiem truoc khi quay
      if (!Number.isSafeInteger(w.free + w.paid + w.locked + Math.max(...giai))) bad('Ví đã quá lớn.'); // xet theo o cao nhat, truoc khi quay: khong quay lai de chon o duoc, luot quay con nguyen
      const i = crypto.randomInt(giai.length); w.free += giai[i];
      return { i, diem: giai[i] };
    })),
    // Nhu sanh: 10 diem = 100 chip, tieu diem thuong truoc, diem khoa khong dung duoc
    'POST /api/doidiem': player(1024, c => doiVi(c, w => {
      if (w.free + w.paid < 10) bad('Cần ít nhất 10 điểm');
      if (!Number.isSafeInteger(w.chip + 100)) bad('Ví đã quá lớn.');
      const f = Math.min(10, w.free); w.free -= f; w.paid -= 10 - f; w.chip += 100; w.doi = (w.doi || 0) + 10;
      return {};
    })),
    'GET /api/admin/socai': admin(() => store.soCai.doiChieuNen()),
    'GET /api/admin/socai/nguoi': admin(c => { const p = getPlayer(+c.query.get('id')); return { id: p.id, ten: p.name, dong: store.soCai.cua(p.id, 50, +c.query.get('truoc') || undefined) }; }),
  };
  return { routes };
}
module.exports = { gan, dongVanDo, CAI: Object.keys(CAI), VE: Object.keys(VE), PRIZES };
