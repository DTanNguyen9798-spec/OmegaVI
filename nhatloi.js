// Nhat ky loi JavaScript o may nguoi choi: g/loi.js gui len, trang quan tri xem (admin-pt.js, muc Loi trang).
// KHONG luu ten, vi, IP, cookie, duong dan co tham so: ai gui gi cung loc o day, khong tin trinh duyet. Loi giong nhau gop mot dong va dem so lan.
// Bang co tran so dong va tu bo dong cu, nen gui don dap khong lam day o dia
const crypto = require('node:crypto');
const { mang } = require('./phongthu.js');
const GIU = 30 * 864e5;

// V8 chep mot doan du lieu vao cau bao loi JSON: thay tu ngoac kep dau toi ngoac kep cuoi truoc "is not valid JSON". Do bang indexOf vi regex chay bac ba voi chuoi toan ngoac kep
function boJson(s) {
  const a = s.indexOf('"'), CAU = 'is not valid JSON';
  for (let k = s.lastIndexOf(CAU); a >= 0 && k > a; k = s.lastIndexOf(CAU, k - 1)) {
    let e = k; while (e > 0 && /\s/.test(s[e - 1])) e--;
    const j = e < k ? s.lastIndexOf('"', e - 1) : -1;
    if (j > a && !/\s/.test(s.slice(j + 1, e))) return `${s.slice(0, a)}"…"${s.slice(j + 1)}`;
  }
  return s;
}
function sach(s) { // mot dong chu
  return boJson(s.replace(/[\p{Cc}\p{Cf}]/gu, ' '))
    .replace(/\b(?:data|blob):[^\s)'"]+/gi, '[dữ liệu]')
    .replace(/\b[a-z][\w+.-]*:\/\/[^\s/?#)'"]+/gi, '') // bo ten may chu, giu duong dan
    .replace(/[?#](?!\.)[^\s)'"]*?((?::\d+){0,2})(?=$|[\s)'"])/g, '$1') // bo tham so, giu dong va cot
    .replace(/[^\s@()'"<>,;:/]+@[^\s@()'"<>,;:/]+\.[a-z]{2,}/gi, '[email]')
    .replace(/(?<![\w-])(?=[\w-]*\d)[\w-]{24,}/g, '[mã]')
    .replace(/[+(]*\p{Nd}(?:[\s.,_/()\-\u2010-\u2015]*\p{Nd}){6,}/gu, '[số]'); // giong so dien thoai, viet cach kieu gi cung bo
}
const boSo = s => s.replace(/\p{Nd}{1,3}(?:[.,]\p{Nd}{3})+|\p{Nd}{4,}/gu, '[số]'); // so du, ma so trong cau bao loi; dong va cot cua vet khong qua day
const boTen = (s, ten) => ten ? s.replace(new RegExp(`(?<![\\p{L}\\p{N}_])${ten.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')}(?![\\p{L}\\p{N}_])`, 'giu'), '[tên]') : s;
const TRINH = [['Edge', /Edg\w*\/(\d{1,4})/], ['Samsung', /SamsungBrowser\/(\d{1,4})/], ['Opera', /OPR\/(\d{1,4})/], ['Firefox', /(?:Firefox|FxiOS)\/(\d{1,4})/], ['Chrome', /(?:Chrome|CriOS)\/(\d{1,4})/], ['Safari', /Version\/(\d{1,4}).*Safari/]];
const HE = [['Android', /Android/], ['iOS', /iPhone|iPad|iPod/], ['Windows', /Windows/], ['macOS', /Mac OS/], ['Linux', /Linux/]];
function may(ua = '') { // chi giu loai trinh duyet va he may, khong giu ca chuoi
  ua = String(ua).slice(0, 300); // header dai toi 16 KB lam regex Safari chay bac hai
  const t = TRINH.find(([, r]) => r.test(ua)), h = HE.find(([, r]) => r.test(ua));
  return [t && `${t[0]} ${t[1].exec(ua)[1]}`, h?.[0]].filter(Boolean).join(', ');
}

function gan({ store: { db, q, tx }, Err, lim, LIM, pub, admin, playerOf, ban }) {
  db.exec(`CREATE TABLE IF NOT EXISTS loi_js(dau TEXT PRIMARY KEY, loai TEXT NOT NULL, nd TEXT NOT NULL, vet TEXT NOT NULL, tro TEXT NOT NULL, ban TEXT NOT NULL, may TEXT NOT NULL, n INTEGER NOT NULL, luc INTEGER NOT NULL, cuoi INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS loi_js_cuoi ON loi_js(cuoi);`);
  const don = () => q('DELETE FROM loi_js WHERE cuoi < ?').run(Date.now() - GIU); don();
  const hen = setInterval(() => { if (db.isOpen === false) return clearInterval(hen); try { don(); } catch (e) { console.error('loi_js', e); } }, 36e5); hen.unref(); // dung han 30 ngay da ghi o Chinh sach rieng tu
  const routes = {
    'POST /api/loi': pub(4096, c => {
      lim.take(`loi:${mang(c.ip)}`, LIM.loi, 60000); lim.take('loi*', LIM.loiChung, 60000);
      const b = c.body, chu = (k, max) => { const v = b[k] ?? ''; if (typeof v !== 'string') throw new Err(400, 'Dữ liệu không hợp lệ'); return v.slice(0, max); };
      const ten = playerOf(c)?.name, loc = s => sach(boTen(s, ten)).trim(); // ten chi dung de xoa no khoi cau bao loi
      const nd = boSo(loc(chu('nd', 300))); if (!nd) throw new Err(400, 'Dữ liệu không hợp lệ');
      const vet = chu('vet', 900).split('\n').filter(d => /:\d+:\d+\)?\s*$/.test(d)).slice(0, 8).map(loc).join('\n');
      const loai = b.loai === 'promise' ? 'promise' : 'error', tro = /^[a-z0-9]{0,20}$/.exec(chu('tro', 21))?.[0] ?? '', cu = /^[0-9a-f]{16}$/.exec(chu('ban', 17))?.[0] ?? '';
      const dau = crypto.createHash('sha256').update(`${loai}\n${nd}\n${vet.split('\n')[0]}`).digest('hex').slice(0, 32), luc = Date.now();
      tx(() => {
        if (!q('SELECT 1 FROM loi_js WHERE dau = ?').get(dau)) { // dong moi: bo dong qua han, day thi bo loi it gap va cu nhat
          don(); const du = q('SELECT COUNT(*) n FROM loi_js').get().n + 1 - LIM.loiDong;
          if (du > 0) q('DELETE FROM loi_js WHERE dau IN (SELECT dau FROM loi_js ORDER BY n, cuoi LIMIT ?)').run(du);
        }
        q(`INSERT INTO loi_js VALUES(?, ?, ?, ?, ?, ?, ?, 1, ?, ?) ON CONFLICT(dau) DO UPDATE SET n = n + 1, cuoi = excluded.cuoi, vet = excluded.vet, tro = excluded.tro, ban = excluded.ban, may = excluded.may`)
          .run(dau, loai, nd, vet, tro, cu, may(c.req.headers['user-agent']), luc, luc);
      });
      return {};
    }),
    // Khong khai trong QUYEN cua phongthu.js nen chi Chu xem duoc
    'GET /api/admin/loi': admin(() => { don(); return { ban: ban(), toiDa: LIM.loiDong, list: q('SELECT loai, nd, vet, tro, ban, may, n, luc, cuoi FROM loi_js ORDER BY cuoi DESC, rowid DESC LIMIT 200').all() }; }),
  };
  return { routes };
}
module.exports = { gan, sach, boSo, boTen, may };
