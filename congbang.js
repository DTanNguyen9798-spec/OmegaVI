// Chi ban DEV (dev.js): cam ket bam truoc van, lo hat sau van. choi.js lay so tu day nen nguoi choi tinh lai duoc.
//   Truoc van may chu cong bo camKet = SHA-256(hat). Trinh duyet gop them hatKhach cua minh luc dat. Van xong moi tra hat.
//   Van sap san (kich ban, ep bai) hay quan tri ngoi ghe may danh thi danh dau ep: KHONG duoc goi la da kiem chung.
// Gioi han: hat nam trong co so du lieu, ai mo duoc tep do thi doc duoc. Cach nay chi chung minh so khong bi doi sau khi cam ket.
const crypto = require('node:crypto');
const T = require('./congbang-tinh.js'), { PHIEN } = require('./tinhlai.js');
const HAT_TOI_DA = 8; // Casino Live: so hat khac nhau nhieu nhat cua mot nguoi trong mot van
const GIU_SO = 5000; // so lan rut nhieu nhat ghi lai (me ca dai)

// ap: { tile, hu } muc tra va muc hu ap luc mo van, ghi vao bien lai de trang /toi tinh lai tien tra. luat: phien ban ma tro luc do
const dongAp = ap => ap && { ...ap, luat: PHIEN };
const bam = hat => crypto.createHash('sha256').update(hat).digest('hex');
function soThu(hat, hatKhach, i, n) {
  for (let k = 0; ; k++) { const v = T.chon(crypto.createHmac('sha256', hat).update(T.thu(hatKhach, i, k)).digest(), n); if (v !== null) return v; }
}

// Cung ket qua voi soThu(hat, hatKhach, i, n). Casino Live: hatKhach la chuoi hat ca ban, moi nguoi mot luot rut hu, nen chi bam no MOT lan cho ca van roi chep trang thai;
// bam lai moi luot thi cong viec tang theo binh phuong so nguoi. HMAC cua node khong chep duoc nen ghep tu hai SHA-256
function soDan(hat, hatKhach) {
  const khoa = Buffer.alloc(64); (Buffer.byteLength(hat) > 64 ? crypto.createHash('sha256').update(hat).digest() : Buffer.from(hat)).copy(khoa);
  const dem = x => crypto.createHash('sha256').update(khoa.map(b => b ^ x)), trong = dem(0x36).update(hatKhach), ngoai = dem(0x5c);
  return (i, n) => {
    for (let k = 0; ; k++) { const v = T.chon(ngoai.copy().update(trong.copy().update(T.thu('', i, k)).digest()).digest(), n); if (v !== null) return v; }
  };
}

function taoCongBang({ store: { db, q }, Err }) {
  db.exec('CREATE TABLE IF NOT EXISTS cb_cam(pid INTEGER NOT NULL, tro TEXT NOT NULL, hat TEXT NOT NULL, PRIMARY KEY(pid, tro)) WITHOUT ROWID');
  function hatCho(pid, tro) {
    const co = q('SELECT hat FROM cb_cam WHERE pid = ? AND tro = ?').get(pid, tro);
    if (co) return co.hat;
    const hat = crypto.randomBytes(32).toString('hex'); q('INSERT INTO cb_cam VALUES(?, ?, ?)').run(pid, tro, hat);
    return hat;
  }
  const camKet = (pid, tro) => bam(hatCho(pid, tro));
  return {
    camKet,
    // Mo van: dung hat da cam ket va bo no khoi hang cho (moi hat mot van). Chay trong giao dich cua van nen van hong thi hat con nguyen
    lay(pid, tro, cuoc, ap) {
      const hat = hatCho(pid, tro), ck = bam(hat), k = cuoc?.hatKhach;
      if (cuoc?.camKet !== undefined && cuoc.camKet !== ck) throw new Err(400, 'Cam kết vừa đổi. Đặt lại.');
      q('DELETE FROM cb_cam WHERE pid = ? AND tro = ?').run(pid, tro);
      return { hat, camKet: ck, hatKhach: typeof k === 'string' && /^[\w-]{1,64}$/.test(k) ? k : '', thay: cuoc?.camKet === ck, i: 0, rut: [], ap: dongAp(ap), luat: PHIEN }; // luat: phien ban ma tro, ghi ca khi van khong co muc tra
    },
    so(st, n) { const v = soThu(st.hat, st.hatKhach, st.i++, n); if (st.rut.length < GIU_SO) st.rut.push([n, v]); return v; },
    // Van con do: chi cam ket, khong lo hat
    dong: (st, ep) => ({ camKet: st.camKet, hatKhach: st.hatKhach, thay: st.thay, ...(st.ap && { ap: st.ap }), ...(st.luat && { luat: st.luat }), ...(ep && { ep: true }) }),
    mo: (pid, tro, st, ep) => ({ camKet: st.camKet, hat: st.hat, hatKhach: st.hatKhach, thay: st.thay, ...(st.ap && { ap: st.ap }), ...(st.luat && { luat: st.luat }), rut: st.rut, ...(st.i > st.rut.length && { cat: true }), ...(ep && { ep: true }), camKetSau: camKet(pid, tro) }),
  };
}
// Casino Live: mot van chung cho ca ban nen moi (van, ban) mot hat, cam ket luc mo van. Nguoi dat gop hat cua may minh;
// hat khach cua van la cac hat do noi bang dau cham. Gioi han: nguoi choi chi kiem duoc hat CUA MINH co trong chuoi, khong kiem duoc
// hat cua nguoi khac la that; may chu biet hat bi mat nen ve ly thuyet co the them hat de chon ket qua.
function taoCongBangLive({ store: { db, q }, Err }) {
  db.exec(`CREATE TABLE IF NOT EXISTS cb_live(van INTEGER NOT NULL, ban TEXT NOT NULL, hat TEXT NOT NULL, hatKhach TEXT, rut TEXT, PRIMARY KEY(van, ban)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS cb_live_hat(van INTEGER NOT NULL, ban TEXT NOT NULL, pid INTEGER NOT NULL, hat TEXT NOT NULL, thay INTEGER NOT NULL, PRIMARY KEY(van, ban, pid)) WITHOUT ROWID`);
  if (!q("SELECT 1 FROM pragma_table_info('cb_live') WHERE name = 'ap'").get()) db.exec('ALTER TABLE cb_live ADD COLUMN ap TEXT');
  const dong = (van, ban) => q('SELECT * FROM cb_live WHERE van = ? AND ban = ?').get(van, ban);
  const camKet = (van, ban) => { const d = dong(van, ban); return d && bam(d.hat); };
  // Rut het cuoc: giu danh sach hat (may khac cua nguoi do con nho hat da gui, dat lai thi phai con trong van), chi tinh lai co thay.
  // thay = 2: da rut, chua dat lai; hang nay khong gop vao van va khong co trong bien lai
  const bo = (van, ban, pid) => q('UPDATE cb_live_hat SET thay = 2 WHERE van = ? AND ban = ? AND pid = ?').run(van, ban, pid);
  return {
    camKet, bo,
    mo(van, ban, ap) { q('INSERT INTO cb_live(van, ban, hat, ap) VALUES(?, ?, ?, ?)').run(van, ban, crypto.randomBytes(32).toString('hex'), ap ? JSON.stringify(dongAp(ap)) : null); },
    // Goi trong giao dich cua lenh dat. thay: MOI lenh dat cua van deu kem dung cam ket; mot lenh thieu la ca van chua thay
    gop(van, ban, pid, cuoc) {
      const ck = camKet(van, ban), k = cuoc.hatKhach;
      if (cuoc.camKet !== undefined && cuoc.camKet !== ck) throw new Err(400, 'Cam kết vừa đổi. Đặt lại.');
      // Hai may, hai tab dat cung van thi giu MOI hat (noi bang dau cham): hat gui sau de len hat truoc thi may gui truoc bi /toi bao oan la khong khop
      const cu = q('SELECT hat, thay FROM cb_live_hat WHERE van = ? AND ban = ? AND pid = ?').get(van, ban, pid), l = cu?.hat ? cu.hat.split('.') : [];
      if (typeof k === 'string' && /^[\w-]{1,64}$/.test(k) && !l.includes(k)) l.push(k);
      if (l.length > HAT_TOI_DA) throw new Err(400, 'Quá nhiều hạt trong một ván. Đợi ván sau.');
      q('INSERT OR REPLACE INTO cb_live_hat VALUES(?, ?, ?, ?, ?)').run(van, ban, pid, l.join('.'), cuoc.camKet === ck && cu?.thay !== 0 ? 1 : 0);
    },
    // Khoa cuoc xong: so cua van lay tu day. luu(n) chay trong giao dich chot van; van khong ai dat thi bo
    lay(van, ban) {
      const d = dong(van, ban); if (!d) return null;
      const hatKhach = q("SELECT hat FROM cb_live_hat WHERE van = ? AND ban = ? AND hat <> '' AND thay <> 2 ORDER BY pid").all(van, ban).map(x => x.hat).join('.'), rut = [], so = soDan(d.hat, hatKhach);
      return {
        so: n => { const v = so(rut.length, n); rut.push([n, v]); return v; }, thu: () => rut.length,
        luu: nguoi => nguoi ? q('UPDATE cb_live SET hatKhach = ?, rut = ? WHERE van = ? AND ban = ?').run(hatKhach, JSON.stringify(rut), van, ban) : q('DELETE FROM cb_live WHERE van = ? AND ban = ?').run(van, ban),
      };
    },
    // Phan cong bang cua bien lai: chua rut (dang cho hay van bi ngat) thi khong lo hat
    bienLai(van, ban, pid) {
      const d = dong(van, ban), toi = q('SELECT hat, thay FROM cb_live_hat WHERE van = ? AND ban = ? AND pid = ?').get(van, ban, pid);
      if (!d || !toi || toi.thay === 2) return null;
      return { camKet: bam(d.hat), hatCuaBan: toi.hat, thay: !!toi.thay, ...(d.ap && { ap: JSON.parse(d.ap) }), ...(d.rut && { hat: d.hat, hatKhach: d.hatKhach, rut: JSON.parse(d.rut) }) };
    },
    don(truoc) { q('DELETE FROM cb_live WHERE van < ?').run(truoc); q('DELETE FROM cb_live_hat WHERE van < ?').run(truoc); },
  };
}
module.exports = { taoCongBang, taoCongBangLive, bam, soThu, soDan };
