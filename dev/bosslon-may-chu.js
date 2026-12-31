// Chi ban DEV: tro Boss Lon (bang loai trong dev/boss-lon.js). Ghi tro vao may ban ca (choi.js banCa), giong Xa Than (dev/xathan-may-chu.js).
// Vung 'bosslon' khong co bang rieng trong g/luoi.js, nen dangKy() chen bang loai bang hopLuat va chi ghi de luLoai() voi id 'bosslon'; cac vung khac giu nguyen.
// Khong sua g/luoi.js, khong doi he so cua loai cu. Ti le tra 95,5% va cong thuc xac suat bat la cua Me Luoi Day (luRoll). dev.js goi dangKy() khi mo may; server.js va goi LIVE khong nap tep nay.
// Khong them vao GAMES cua may chu (xem dev/xathan-may-chu.js). dev.js dua vao troThem de quan tri dong, mo duoc.
const path = require('node:path'), fs = require('node:fs');
const { BOSS_LU_RTP, BOSS_LOAI } = require('./boss-lon.js');
const TRO = { id: 'bosslon', name: 'Boss Lớn' };
const THU_MUC = 'assets/generated/boss';
const HINH = fs.readdirSync(path.join(__dirname, '..', THU_MUC)).filter(f => f.endsWith('.webp'));
// Bang quan tri (g/tile.js bangThem) tim hinh loai theo id: assets/generated/<thu>/lop/<id>.webp. Boss khong co lop/ rieng: tro duong dan do ve tep chinh cua loai.
const LOP = Object.fromEntries(BOSS_LOAI.map(f => [`assets/generated/boss/lop/${f.id}.webp`, `assets/generated/${f.nguon}`]));
// Hinh cua tung loai: tep that nam o nguon (co the la thu muc cua tro khac, vi du rongbien/, xathan/); khong sao chep, khong nam trong goi LIVE
const HINH_LOAI = Object.fromEntries(BOSS_LOAI.map(f => [`/dev/boss/${f.hinh}`, `assets/generated/${f.nguon}`]));
const TEP = { '/dev/bosslon.js': 'dev/bosslon.js', '/dev/bosslon.css': 'dev/bosslon.css', ...Object.fromEntries(HINH.map(n => [`/dev/boss/${n}`, `${THU_MUC}/${n}`])), ...HINH_LOAI, ...Object.fromEntries(Object.entries(LOP).map(([k, v]) => ['/' + k, v])) };
// Bang cho may ban ca: id, ten, he so (m), trong so va so con toi da tren san (chi dung cho ben client, may chu chi can id va m)
const LOAI_CHO = BOSS_LOAI.map(f => ({ id: f.id, name: f.ten, m: f.m, wt: f.wt, max: f.max, len: f.len }));
// Khung hinh cho bang quan tri: tep 1 o (hinh don) co 1 khung; luoi nhieu o bo o cuoi (nhu boss cu)
const SO_KHUNG = f => f.luoi[0] * f.luoi[1] > 1 ? f.luoi[0] * f.luoi[1] - 1 : 1;
function dangKy() {
  const { CA_THEM, hopLuat } = require('../choi.js'), { LUAT } = require('../soi.js');
  if (CA_THEM.has(TRO.id)) return;
  hopLuat(`LU_VUNG.${TRO.id} = { ten: '${TRO.name}', thu: 'boss' }`); // co muc vung de cac ham cu chi doc ten, thu; bang loai do luLoai ben duoi tra ve
  // Khung hinh cho bang quan tri (g/tile.js): [so khung, so cot, trai, tren, rong, cao] tren tep chinh cua loai (bo o cuoi, nhu bo khung cua boss)
  hopLuat(`Object.assign(LU_ANH, ${JSON.stringify(Object.fromEntries(BOSS_LOAI.map(f => [f.id, [SO_KHUNG(f), f.luoi[0], 0, 0, ...f.o]])))})`);
  // Ghi de luLoai chi cho vung boss: tra dung moi loai trong bang, cung he so va trong so khai bao; cac id khac di qua ham cu nhu truoc
  hopLuat(`(() => { const goc = luLoai; luLoai = function (id = luVg) { return id === '${TRO.id}' ? ${JSON.stringify(LOAI_CHO)}.map(f => ({ ...f })) : goc(id); }; })()`);
  hopLuat(`TILE.caThem('${TRO.id}')`); // dang ky muc tra cho TILE.ap (g/tile.js): khong co thi muc rieng cua nguoi choi bi bo qua, ban van 95,5
  CA_THEM.add(TRO.id);
  LUAT[TRO.id] = [Math.max(...BOSS_LOAI.map(f => f.m))]; // soi.js: thang cao nhat mot van = he so cao nhat cua bang
}
module.exports = { TEP, TRO, dangKy, BOSS_LU_RTP, LOAI_CHO, HINH, LOP };
