// Kho tep cua su kien le va quang cao cua trang (chi DEV): hinh tinh, hinh dong, video ngan.
// Tep nam tren dia (thu muc le-tep canh co so du lieu), ten la ma bam noi dung do may chu dat; co so du lieu chi giu mo ta, de sao luu khong phinh.
// Nhan theo luong: khong giu ca tep trong bo nho, dem byte va cat ngay khi vuot.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), { pipeline } = require('node:stream/promises'), { DatabaseSync } = require('node:sqlite');
const { docHinh } = require('./quantri.js');
const MB = 1024 * 1024;
const MAC_DINH = { anh: 10 * MB, dong: 20 * MB, video: 60 * MB, kho: 3072 * MB };
const TRAN = { anh: 25 * MB, dong: 50 * MB, video: 200 * MB, kho: 20480 * MB }; // tran cung, quan tri khong nang qua duoc
const TEN = { anh: 'Hình tĩnh', dong: 'Hình động', video: 'Video', kho: 'Tổng kho' };
const CAU_HINH = { cungLuc: 2, duTru: 500 * MB }; // so luot tai cung luc; cho trong phai con lai tren dia
const GIU_THUA = 30 * 864e5; // tep khong co dong trong co so du lieu nam o le-tep-thua/ bay nhieu lau roi moi xoa
const DAU = MB; // phan dau tep giu lai de xet chu ky va kich thuoc
const MP4 = ['isom', 'iso2', 'iso4', 'iso5', 'iso6', 'mp41', 'mp42', 'avc1', 'M4V ', 'MSNV', 'dash'];

// Chu ky tep -> { kieu, loai: 'anh' | 'dong' | 'video', r, c } | null. SVG, HTML va moi thu khac la null
function xet(b) {
  if (b.length >= 16 && b.toString('latin1', 4, 8) === 'ftyp') return MP4.includes(b.toString('latin1', 8, 12)) ? { kieu: 'video/mp4', loai: 'video', r: 0, c: 0 } : null;
  if (b.length >= 16 && b.readUInt32BE(0) === 0x1a45dfa3) return b.subarray(0, 64).includes('webm', 0, 'latin1') ? { kieu: 'video/webm', loai: 'video', r: 0, c: 0 } : null;
  if (b.length > 13 && /^GIF8[79]a$/.test(b.toString('latin1', 0, 6))) return { kieu: 'image/gif', loai: 'dong', r: b.readUInt16LE(6), c: b.readUInt16LE(8) };
  const h = docHinh(b); if (!h) return null;
  let dong = h.kieu === 'image/webp' && b.toString('latin1', 12, 16) === 'VP8X' && !!(b[20] & 2);
  if (h.kieu === 'image/png') for (let i = 8; i + 8 <= b.length;) { const ten = b.toString('latin1', i + 4, i + 8); if (ten === 'acTL') dong = true; if (ten === 'acTL' || ten === 'IDAT') break; i += 12 + b.readUInt32BE(i); }
  return { ...h, loai: dong ? 'dong' : 'anh' };
}
const laVideo = b => b.toString('latin1', 4, 8) === 'ftyp' || b.length >= 4 && b.readUInt32BE(0) === 0x1a45dfa3;

// Sao luu tep kem ban sao co so du lieu cua DEV (dev.js): soi guong le-tep/ sang sao-luu/le-tep/. Ten la ma bam, noi dung khong doi
// nen chi chep tep moi. Chi bo tep khi no khong con o kho dang chay VA khong ban .db nao trong sao-luu/ con tro toi.
async function saoLuuTep(dir) {
  const goc = path.join(dir, 'le-tep'), ra = path.join(dir, 'sao-luu'), dich = path.join(ra, 'le-tep'), laTep = f => /^[a-f0-9]{40}$/.test(f);
  const dang = await fs.promises.readdir(goc).then(l => l.filter(laTep), e => { if (e.code === 'ENOENT') return []; throw e; });
  if (!dang.length && !fs.existsSync(dich)) return { chep: 0, xoa: 0 }; // chua co tep nao: khong them gi vao sao-luu/
  await fs.promises.mkdir(dich, { recursive: true, mode: 0o700 });
  let chep = 0, xoa = 0;
  for (const f of await fs.promises.readdir(dich)) if (f.endsWith('.tam')) await fs.promises.rm(path.join(dich, f), { force: true });
  for (const f of dang) {
    const tu = path.join(goc, f), den = path.join(dich, f), tam = den + '.tam';
    const st = await fs.promises.stat(tu).catch(() => null); if (!st) continue; // vua bi don
    if ((await fs.promises.stat(den).catch(() => null))?.size === st.size) continue;
    const o = await fs.promises.statfs(dich); if (o.bavail * o.bsize < st.size + CAU_HINH.duTru) throw new Error('Ổ đĩa sắp đầy, chưa chép hết tệp quảng cáo.');
    try { await fs.promises.copyFile(tu, tam); await fs.promises.rename(tam, den); chep++; } finally { await fs.promises.rm(tam, { force: true }); }
  }
  const ban = (await fs.promises.readdir(ra)).filter(f => f.endsWith('.db')), can = new Set(dang);
  try {
    for (const f of ban) {
      const d = new DatabaseSync(path.join(ra, f), { readOnly: true });
      try { if (d.prepare("SELECT 1 FROM sqlite_master WHERE name = 'le_tep'").get()) for (const x of d.prepare('SELECT ma FROM le_tep').all()) can.add(x.ma); } finally { d.close(); }
    }
  } catch { return { chep, xoa }; } // co ban khong doc duoc: khong biet no can gi, giu het
  if (ban.length) for (const f of await fs.promises.readdir(dich)) if (laTep(f) && !can.has(f)) { await fs.promises.rm(path.join(dich, f), { force: true }); xoa++; }
  return { chep, xoa };
}
// Noi viec chep tep sau lan sao luu co so du lieu p (saoluu.js). Giu p.dung de tat may chu van dung duoc
function kemTep(p, dir) {
  const q = p.then(async r => {
    try { await saoLuuTep(dir); } catch (e) { throw new Error(`Cơ sở dữ liệu đã sao lưu, nhưng chép tệp quảng cáo thất bại: ${e.message}`); }
    return r;
  });
  q.dung = p.dung; return q;
}

function taoKho({ store, Err }) {
  const { db, q, audit } = store, loi = (m, s = 400) => { throw new Err(s, m); };
  const dir = path.join(path.dirname(q('PRAGMA database_list').all().find(x => x.name === 'main').file), 'le-tep');
  fs.mkdirSync(dir, { recursive: true });
  db.exec(`CREATE TABLE IF NOT EXISTS le_tep(ma TEXT PRIMARY KEY, kieu TEXT NOT NULL, loai TEXT NOT NULL, byte INTEGER NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS le_cauhinh(k TEXT PRIMARY KEY, v INTEGER NOT NULL)`);
  // Don khi mo may. Tep do cua lan chay truoc thi xoa. Tep khong co dong nao trong co so du lieu thi CHI doi sang le-tep-thua/: co the dang mo nham
  // co so du lieu trong hay ban cu, ma tep tai sau lan sao luu cuoi khong con ban nao khac. Mo lai dung co so du lieu thi tep tu ve cho.
  const thua = path.join(path.dirname(dir), 'le-tep-thua'), laMa = f => /^[a-f0-9]{40}$/.test(f), biet = f => !!q('SELECT 1 FROM le_tep WHERE ma = ?').get(f);
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.tam')) fs.rmSync(path.join(dir, f), { force: true });
    else if (laMa(f) && !biet(f)) { fs.mkdirSync(thua, { recursive: true, mode: 0o700 }); const den = path.join(thua, f); fs.renameSync(path.join(dir, f), den); fs.utimesSync(den, new Date(), new Date()); }
  }
  if (fs.existsSync(thua)) for (const f of fs.readdirSync(thua)) if (laMa(f)) {
    const t = path.join(thua, f);
    if (biet(f) && !fs.existsSync(path.join(dir, f))) fs.renameSync(t, path.join(dir, f));
    else if (Date.now() - fs.statSync(t).mtimeMs > GIU_THUA) fs.rmSync(t, { force: true });
  }
  const that = ma => fs.statSync(path.join(dir, ma), { throwIfNoEntry: false })?.size; // co tren dia bao nhieu byte; undefined la khong con
  const lay = ma => { const x = typeof ma === 'string' && ma && q('SELECT loai FROM le_tep WHERE ma = ?').get(ma), byte = x ? that(ma) : undefined; return byte === undefined ? undefined : { loai: x.loai, byte }; };
  const tran = () => ({ ...MAC_DINH, ...Object.fromEntries(q('SELECT k, v FROM le_cauhinh').all().map(x => [x.k, x.v])) });
  const tong = () => q('SELECT ma FROM le_tep').all().reduce((n, x) => n + (that(x.ma) ?? 0), 0);
  let dangTai = 0, dangNhan = 0; // dangNhan: byte khai truoc cua cac luot dang tai, giu cho trong tran kho
  const mb = n => `${Math.round(n / MB * 10) / 10} MB`;

  async function nhan(c) {
    const req = c.req, t = tran(), dai = +req.headers['content-length'] || 0, toiDa = Math.max(t.anh, t.dong, t.video);
    if (dai > toiDa) loi(`Tệp ${mb(dai)} vượt mức lớn nhất ${mb(toiDa)}.`, 413);
    if (dangTai >= CAU_HINH.cungLuc) loi('Đang có tệp khác được tải lên, đợi xong rồi thử lại.', 429);
    if (tong() + dangNhan + (dai || 1) > t.kho) loi(`Kho tệp đã đầy (${mb(tong())} trên ${mb(t.kho)}). Dọn tệp không dùng rồi tải lại.`, 413);
    dangTai++; dangNhan += dai;
    const tam = path.join(dir, `${crypto.randomBytes(12).toString('hex')}.tam`);
    try {
      const s = await fs.promises.statfs(dir); if (s.bavail * s.bsize < (dai || toiDa) + CAU_HINH.duTru) loi('Ổ đĩa máy chủ sắp đầy, không nhận thêm tệp.', 507);
      const bam = crypto.createHash('sha256'), dau = []; let byte = 0, coDau = 0, han = 0;
      await new Promise((ok, hong) => {
        const w = fs.createWriteStream(tam, { flags: 'wx' }); let xong = false;
        const dung = e => { if (xong) return; xong = true; req.off('data', them); req.resume(); w.once('close', () => hong(e)); w.destroy(); }; // phan con lai doc bo
        const them = x => {
          byte += x.length; bam.update(x);
          if (coDau < DAU) { dau.push(x); coDau += x.length; if (!han && coDau >= 16) han = laVideo(Buffer.concat(dau)) ? t.video : Math.max(t.anh, t.dong); } // xet mot lan: than che thanh mau 1 byte ma ghep lai moi mau thi treo may chu
          if (han && byte > han) return dung(new Err(413, `Tệp vượt mức ${mb(han)}.`));
          if (!w.write(x)) { req.pause(); w.once('drain', () => req.resume()); }
        };
        w.on('error', dung);
        req.on('data', them); req.once('end', () => { if (!xong) { xong = true; w.end(e => e ? hong(e) : ok()); } }); // loi ghi luc ket thuc (dia day) cung goi ham nay
        // Khong xet req.complete: than da toi du ma khach ngat truoc khi doc het thi 'end' khong bao gio toi, luot tai bi giu mai. Xong binh thuong thi dung() khong lam gi
        req.once('close', () => { dung(new Err(400, 'Tải lên bị ngắt giữa chừng.')); });
        if (req.destroyed) dung(new Err(400, 'Tải lên bị ngắt giữa chừng.'));
      });
      const h = xet(Buffer.concat(dau).subarray(0, DAU));
      if (!h) loi('Chỉ nhận PNG, JPG, WebP, GIF, MP4 hoặc WebM.');
      if (byte > t[h.loai]) loi(`${TEN[h.loai]} tối đa ${mb(t[h.loai])}.`, 413);
      if (h.loai !== 'video' && (h.r < 200 || h.c < 50 || h.r > 4096 || h.c > 4096)) loi(`Hình ${h.r} x ${h.c} điểm. Cần rộng 200 đến 4.096, cao 50 đến 4.096.`);
      c.kiemLai(); // tai co the mat ca phut: phien bi huy hay vai bi ha giua chung thi khong nhan tep
      const ma = bam.digest('hex').slice(0, 40);
      if (!lay(ma) && tong() + byte > t.kho) loi('Kho tệp đã đầy. Dọn tệp không dùng rồi tải lại.', 413);
      await fs.promises.rename(tam, path.join(dir, ma));
      q('INSERT INTO le_tep VALUES(?, ?, ?, ?, ?) ON CONFLICT(ma) DO UPDATE SET at = excluded.at').run(ma, h.kieu, h.loai, byte, Date.now());
      audit(c.admin.name, 'Tải tệp sự kiện, quảng cáo của trang', `${h.kieu}, ${h.loai}, ${mb(byte)}, mã ${ma}`);
      return { ma, loai: h.loai, byte };
    } finally { dangTai--; dangNhan -= dai; await fs.promises.rm(tam, { force: true }); }
  }

  // Phat tep, co Range (iPhone can de phat video). Ten la ma bam nen giu trong bo nho dem lau duoc
  async function phat(c) {
    const ma = c.query.get('ma') || '', x = /^[a-f0-9]{40}$/.test(ma) && q('SELECT kieu FROM le_tep WHERE ma = ?').get(ma);
    const st = x && await fs.promises.stat(path.join(dir, ma)).catch(() => null); if (!st) loi('Không tìm thấy', 404);
    const r = /^bytes=(\d*)-(\d*)$/.exec(c.req.headers.range || ''), phan = !!(r && (r[1] || r[2])); let tu = 0, den = st.size - 1;
    if (phan) {
      if (r[1]) { tu = +r[1]; if (r[2]) den = Math.min(+r[2], den); } else tu = Math.max(0, st.size - +r[2]);
      if (tu > den) { c.res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return void c.res.end(); }
    }
    c.res.writeHead(phan ? 206 : 200, { 'Content-Type': x.kieu, 'Content-Length': den - tu + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", ...(phan && { 'Content-Range': `bytes ${tu}-${den}/${st.size}` }) });
    await pipeline(fs.createReadStream(path.join(dir, ma), { start: tu, end: den }), c.res).catch(() => {}); // khach ngat giua chung
  }

  return {
    dir, nhan, phat, tran, tong,
    co: ma => !!lay(ma),
    lay,
    // dung: tap ma dang duoc tro toi. Tep moi tai chua kip luu (10 phut) khong tinh la thua
    thua: (dung, cu = Date.now() - 6e5) => q('SELECT ma, byte FROM le_tep WHERE at <= ?').all(cu).filter(x => !dung.has(x.ma)),
    don(ds) { for (const x of ds) { q('DELETE FROM le_tep WHERE ma = ?').run(x.ma); fs.rmSync(path.join(dir, x.ma), { force: true }); } },
    datTran(x) {
      const o = {};
      for (const k of Object.keys(MAC_DINH)) { if (!Number.isSafeInteger(x?.[k]) || x[k] < 1 || x[k] > TRAN[k] / MB) loi(`${TEN[k]}: từ 1 đến ${TRAN[k] / MB} MB.`); o[k] = x[k] * MB; }
      for (const [k, v] of Object.entries(o)) q('INSERT OR REPLACE INTO le_cauhinh VALUES(?, ?)').run(k, v);
      return o;
    },
  };
}
module.exports = { taoKho, xet, saoLuuTep, kemTep, CAU_HINH, MAC_DINH, TRAN, MB };
