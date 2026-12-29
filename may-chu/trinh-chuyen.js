// Trinh chuyen: cach dua ma, du lieu sang mot may va bat, tat may do. dieu-hanh.js chi goi cac ham duoi day, nen them kieu may moi thi khong sua trinh tu chuyen.
//   sanSang()                      { co, lyDo }
//   demMa(goc, { bo })             { ds, co }: danh sach tep ma se chep va tong so byte
//   chepMa(goc, dich, ds, bao)     chep ma nguon, tra ve so tep
//   napDuLieu(may, ban)            nap ban sao luu vao may, giu lai du lieu cu cua no
//   dauVan(may), lanh(may), soChip(may), moThu(may)   kiem du lieu o may do
//   bat(may), tat(may), chacDaTat(may)
//   troTenMien(tenMien, may)       doi DNS; tra ve { daDoi, ghiChu }
const fs = require('node:fs'), path = require('node:path'), kho = require('./kho.js'), { cung, trong } = require('./duong-dan.js');
const BO_GOC = new Set(['.git', '.claude', 'data', 'node_modules', 'dist', 'build', 'coverage', 'may-chu.env', 'omegavi-may.json']);

class CungMay { // may moi la mot thu muc va mot cong khac tren chinh may nay
  constructor(dh) { this.dh = dh; }
  sanSang() { return { co: true }; }
  async demMa(goc, { bo = [] } = {}) {
    const ds = []; let co = 0;
    const di = async (con) => {
      for (const x of await fs.promises.readdir(path.join(goc, con), { withFileTypes: true })) {
        const f = path.join(con, x.name);
        if ((!con && BO_GOC.has(x.name)) || x.name === '.git' || x.name === 'node_modules' || (/^\.env/.test(x.name) && x.name !== '.env.example') || /\.log$/.test(x.name)) continue;
        if (x.isDirectory()) { if (!bo.some(p => cung(p, path.join(goc, f)))) await di(f); }
        else if (x.isFile()) { ds.push(f); co += (await fs.promises.stat(path.join(goc, f))).size; } // lien ket tat thi bo qua, khong chep thu nam ngoai thu muc ma
      }
    };
    await di(''); return { ds, co };
  }
  async chepMa(goc, dich, ds, bao = () => {}) {
    if (trong(dich, goc)) throw new Error('Thư mục máy mới nằm trong thư mục mã nguồn.');
    let n = 0;
    for (const f of ds) {
      const den = path.join(dich, f); await fs.promises.mkdir(path.dirname(den), { recursive: true });
      await fs.promises.copyFile(path.join(goc, f), den, fs.constants.COPYFILE_EXCL);
      if (++n % 200 === 0) bao(`${n}/${ds.length} tệp`);
    }
    return n;
  }
  napDuLieu(may, ten) { return kho.phu('khoiPhuc', { duLieu: may.duLieu, thuMuc: this.dh.tt.saoLuu.thuMuc, ten, cheDo: may.cheDo }); }
  dauVan(may) { return kho.phu('dauVan', { tep: path.join(may.duLieu, kho.DB) }); }
  lanh(may) { return kho.phu('lanh', { tep: path.join(may.duLieu, kho.DB) }); }
  soChip(may) { return kho.phu('soChip', { tep: path.join(may.duLieu, kho.DB) }); }
  moThu(may) { return kho.phu('moThu', { duLieu: may.duLieu, cheDo: may.cheDo }); }
  bat(may) { return this.dh.moMay(may); }
  tat(may, tuy) { return this.dh.tatMay(may, tuy); }
  chacDaTat(may) { return this.dh.chacDaTat(may); }
  async troTenMien(tenMien) { return { daDoi: false, ghiChu: tenMien ? `Chưa nối nhà cung cấp tên miền: hãy tự trỏ ${tenMien} sang máy mới.` : 'Không đổi tên miền.' }; }
}

const CHUA = 'Chưa có: bản này chưa nối SSH tới máy xa và chưa đổi DNS. Chỉ chuyển được sang thư mục khác trên cùng máy.';
class MayXa { // CHUA NOI THAT. Khi lam: cung cac ham tren, chay qua ssh/scp voi khoa do he dieu hanh giu, khong luu khoa trong cong cu
  sanSang() { return { co: false, lyDo: CHUA }; }
}
for (const k of ['demMa', 'chepMa', 'napDuLieu', 'dauVan', 'lanh', 'soChip', 'moThu', 'bat', 'tat', 'chacDaTat', 'troTenMien']) MayXa.prototype[k] = async () => { throw new Error(CHUA); };

const LOAI = { 'cung-may': CungMay, xa: MayXa };
const taoTrinhChuyen = (loai, dh) => { if (!Object.hasOwn(LOAI, loai)) throw new Error('Không có kiểu máy này.'); return new LOAI[loai](dh); };
module.exports = { taoTrinhChuyen, CHUA };
