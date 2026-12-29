// Loi cua cong cu dieu khien: danh sach may, bat, tat, cau hinh, sao luu, khoi phuc, chuyen may.
// Luat chinh: moi luc chi MOT may duoc nhan nguoi choi (tt.dangDung). Moi lan bat deu xem cac may khac da tat that chua, bang khoa cua co so du lieu chu khong chi bang cong.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const CH = require('./cau-hinh.js'), TT = require('./tien-trinh.js'), kho = require('./kho.js'), DD = require('./duong-dan.js'), { taoTrinhChuyen, CHUA } = require('./trinh-chuyen.js');
const ROOT = path.join(__dirname, '..'), TEP_MAY = 'omegavi-may.json', NHAT_KY = 'nhat-ky-viec.jsonl', CONG = { dev: 8130, thuong: 8123 };
const loi = (s, ma = 400) => { throw Object.assign(new Error(s), { ma }); };
const chu = (v, ten, dai = 60) => typeof v === 'string' && v.trim() && v.length <= dai && !/[\x00-\x1f]/.test(v) ? v.trim() : loi(`${ten}: từ 1 đến ${dai} ký tự.`);

class DieuHanh {
  // goc, duLieu, cauHinh, cheDo: may chinh luc chay lan dau; sau do doc trong trang-thai.json
  constructor({ thuMuc, goc = ROOT, cheDo = 'dev', duLieu, cauHinh, noiSaoLuu, ghi = () => {} }) {
    // Ban ma do chuyen may tao ra mang theo ca cong cu; mo o do thi hai cong cu khong biet nhau, co the bat hai may cung luc
    for (const g of new Set([ROOT, path.resolve(goc)])) if (fs.existsSync(path.join(g, TEP_MAY))) { let tu = ''; try { tu = JSON.parse(fs.readFileSync(path.join(g, TEP_MAY), 'utf8')).congCu; } catch {} loi(`Thư mục ${g} là máy do công cụ điều khiển tạo ra. Mở công cụ ở thư mục gốc${typeof tu === 'string' && tu ? `: ${tu}` : '.'}`, 409); }
    this.dir = path.resolve(thuMuc); this.ghi = ghi; fs.mkdirSync(this.dir, { recursive: true, mode: 0o700 });
    // Mot cong cu moi luc: khoa SQLite tu nha khi tien trinh chet, khong de lai tep khoa cu
    const { DatabaseSync } = require('node:sqlite'); this.khoa = new DatabaseSync(path.join(this.dir, 'khoa.db'));
    try { this.khoa.exec('PRAGMA busy_timeout=500; PRAGMA locking_mode=EXCLUSIVE; BEGIN EXCLUSIVE'); } catch { this.khoa.close(); loi('Công cụ điều khiển đang mở ở cửa sổ khác. Dùng cửa sổ đó, hoặc đóng nó rồi mở lại.', 409); }
    this.tepTT = path.join(this.dir, 'trang-thai.json');
    try {
      if (fs.existsSync(this.tepTT)) this.tt = CH.doc(this.tepTT);
      else {
        goc = path.resolve(goc);
        this.tt = { phienBan: 1, dangDung: 'may-chinh', chuyen: null, may: [this.dungMay({ ma: 'may-chinh', ten: 'Máy chính', goc, cheDo, duLieu, cauHinh })],
          saoLuu: { thuMuc: path.resolve(noiSaoLuu ?? path.join(path.dirname(goc), path.basename(goc) + '-sao-luu')), bat: false, gio: 24, giu: 14 } };
        this.luu();
      }
      if (!Array.isArray(this.tt.may) || !this.tt.may.some(m => m.ma === this.tt.dangDung)) loi(`Tệp ${this.tepTT} không đúng dạng.`);
    } catch (e) { this.khoa.close(); throw e; }
    try { this.donChepDo(); } catch (e) { ghi(e.message); }
    this.viec = null; this.nho = new Map(); this.saoLuuLoi = null; this.nghiToi = 0;
  }
  dungMay({ ma, ten, goc, cheDo, duLieu, cauHinh }) {
    if (!duLieu && cheDo === 'thuong') { const d = this.envCu({ goc, cheDo }).dir; if (d !== path.join(ROOT, 'data')) duLieu = d; } // cauhinh.js tra data canh chinh no khi may-chu.env khong ghi OMEGAVI_DATA
    duLieu = path.resolve(duLieu ?? path.join(goc, 'data', ...(cheDo === 'dev' ? ['dev'] : [])));
    if (this.tt?.may.some(m => DD.trong(duLieu, m.duLieu) || DD.trong(m.duLieu, duLieu))) loi(`Thư mục dữ liệu ${duLieu} trùng với máy khác trong danh sách.`);
    return { ma, ten, loai: 'cung-may', goc, cheDo, duLieu, cauHinh: path.resolve(cauHinh ?? path.join(duLieu, 'may-chu.json')), tao: Date.now() };
  }
  luu() { CH.ghiJson(this.tepTT, this.tt); }
  dong() { clearInterval(this.hen); this.khoa.close(); }
  may(ma) { return this.tt.may.find(m => m.ma === ma) ?? loi('Không có máy này trong danh sách.', 404); }
  tep(ma, duoi) { return path.join(this.dir, `${ma}${duoi}`); }

  // ---- Moi luc mot viec ----
  // vet: viec phai de lai dau trong NHAT_KY, ca luc bat dau (cong cu bi tat ngang thi van thay) lan luc xong hay loi
  async lam(ten, fn, vet) {
    if (this.viec && !this.viec.xong) loi(`Đang làm việc khác: ${this.viec.ten}. Đợi xong rồi thử lại.`, 409);
    const v = this.viec = { ten, luc: Date.now(), buoc: [], xong: null, loi: null, ket: null }, ma = vet && crypto.randomBytes(4).toString('hex');
    if (vet) this.ghiVet({ ma, viec: ten, tt: 'bat-dau', vao: vet });
    try { v.ket = await fn() ?? null; return v.ket; } catch (e) { v.loi = e.message; const b = v.buoc.at(-1); if (b && !b.xong) b.hong = true; throw e; }
    finally { v.xong = Date.now(); this.nho.clear(); this.ghi(`${ten}: ${v.loi ? 'LỖI: ' + v.loi : 'xong'}`); if (vet) this.ghiVet({ ma, viec: ten, ...(v.loi !== null ? { tt: 'loi', loi: v.loi } : { tt: 'xong', ket: v.ket }) }); }
  }
  // Chi them dong, khong bao gio sua hay xoa. Khong ghi duoc (o dia day) thi bao ra cua so chu khong chan: khoi phuc co khi la cach cuu duy nhat
  ghiVet(o) {
    const gon = JSON.stringify({ luc: new Date().toISOString(), ...o }, (_, v) => typeof v === 'string' ? v.slice(0, 1000) : v);
    try { const h = fs.openSync(path.join(this.dir, NHAT_KY), 'a', 0o600); try { fs.writeSync(h, gon + '\n'); fs.fsyncSync(h); } finally { fs.closeSync(h); } } catch (e) { this.ghi(`Không ghi được ${NHAT_KY}: ${e.message}`); }
  }
  async buoc(ten, fn) {
    const b = { ten, xong: false, chu: '' }; this.viec?.buoc.push(b);
    const r = await fn(s => { b.chu = s; }); b.xong = true; return r;
  }

  // ---- Trang thai ----
  envCu(m) { if (m.cheDo !== 'thuong') return null; try { return require('../cauhinh.js').cauHinh({}, path.join(m.goc, 'may-chu.env')); } catch (e) { loi(e.message); } }
  diaChi(m) { const c = CH.doc(m.cauHinh), e = this.envCu(m); return { cong: c.cong ?? (e?.port || CONG[m.cheDo]), host: c.host ?? e?.host ?? '127.0.0.1' }; }
  banGhi(m) { try { return JSON.parse(fs.readFileSync(this.tep(m.ma, '.chay.json'), 'utf8')); } catch { return null; } }
  lanh(c) { return JSON.stringify(Object.keys(CH.KHOA).filter(k => !CH.KHOA[k].nong && c[k] != null).sort().map(k => [k, c[k]])); }
  async xemMay(m) {
    const cu = this.nho.get(m.ma); if (cu && Date.now() - cu.luc < 2500) return cu.kq;
    const r = this.banGhi(m), kq = { trangThai: 'tat', traLoi: false }; let dc;
    try { dc = this.diaChi(m); } catch (e) { return { ...kq, loiCauHinh: e.message, loiGanNhat: this.loiGanNhat(m) }; }
    kq.cong = dc.cong;
    if (r && TT.song(r.pid)) {
      if (this.daNhan !== r.ma) { if (await TT.laCuaTa(r).catch(() => true)) this.daNhan = r.ma; } // nhan dien mot lan; luc tat se nhan dien lai
      if (this.daNhan === r.ma) {
        const t = await TT.thamDo(r.cong, r.host, m.duLieu);
        Object.assign(kq, { trangThai: 'chay', pid: r.pid, cong: r.cong, batDau: r.batDau, traLoi: t.traLoi, maHttp: t.ma, hoTro: t.hoTro, chiTiet: t.chiTiet, canKhoiDongLai: r.lanh !== this.lanh(CH.doc(m.cauHinh)) || r.cong !== dc.cong });
      }
    }
    if (kq.trangThai === 'tat') {
      if (r) kq.trangThai = 'tu-dung';
      const cuaTa = this.tt.may.some(x => { const y = x !== m && this.banGhi(x); return y && y.cong === dc.cong && TT.song(y.pid); });
      if (!cuaTa) { const t = await TT.thamDo(dc.cong, dc.host, m.duLieu); if (t.traLoi) Object.assign(kq, { trangThai: t.laOmega ? 'ngoai' : 'cong-ban', traLoi: true, maHttp: t.ma, hoTro: t.hoTro, chiTiet: t.chiTiet }); }
    }
    kq.loiGanNhat = this.loiGanNhat(m);
    this.nho.set(m.ma, { luc: Date.now(), kq }); return kq;
  }
  duoi(tep, co) { try { const h = fs.openSync(tep, 'r'); try { const n = fs.fstatSync(h).size, b = Buffer.alloc(Math.min(co, n)); fs.readSync(h, b, 0, b.length, n - b.length); return b.toString('utf8'); } finally { fs.closeSync(h); } } catch { return ''; } }
  nhatKy(ma, loai) { const m = this.may(ma); return this.duoi(this.tep(m.ma, loai === 'loi' ? '.loi.log' : '.ra.log'), 65536); }
  loiGanNhat(m) {
    const l = this.duoi(this.tep(m.ma, '.loi.log'), 16384).split(/--- .* mở máy chủ ---/).at(-1).split(/\r?\n/).filter(x => x.trim() && !/^\s+at |ExperimentalWarning|Đã đọc lại cấu hình|Use `node|^\s*[{}]\s*$/.test(x));
    return l.at(-1)?.trim().slice(0, 400) ?? null;
  }
  async xem() {
    const may = await Promise.all(this.tt.may.map(async m => ({ ...m, dangDung: m.ma === this.tt.dangDung, ...await this.xemMay(m) })));
    const m = this.may(this.tt.dangDung); let muc = [], hong = null;
    try { const c = CH.doc(m.cauHinh); muc = Object.entries(CH.KHOA).map(([k, x]) => ({ k, ten: x.ten, kieu: x.kieu, nong: !!x.nong, min: x.min, max: x.max, giaTri: c[k] ?? null, macDinh: k === 'cong' || k === 'host' ? this.diaChi({ ...m, cauHinh: m.cauHinh + '.khong-co' })[k] : (m.cheDo === 'dev' ? x.macDev ?? x.mac : x.mac) })); } catch (e) { hong = e.message; }
    return { dangDung: this.tt.dangDung, may, cauHinh: { muc, hong }, viec: this.viec, bienBo: TT.bienBo(), chuyenDo: this.tt.chuyen && { tu: this.tt.chuyen.tu, den: this.tt.chuyen.den, luc: this.tt.chuyen.luc },
      saoLuu: { ...this.tt.saoLuu, loi: this.saoLuuLoi, ban: kho.danhSach(this.tt.saoLuu.thuMuc) }, mayXa: CHUA };
  }

  // ---- Bat, tat ----
  async chacDaTat(m) {
    const r = this.banGhi(m); if (r && await TT.laCuaTa(r)) loi(`${m.ten} vẫn đang chạy (tiến trình ${r.pid}).`);
    for (let i = 0; kho.dangMo(m.duLieu); i++) { if (i >= 10) loi(`Dữ liệu của ${m.ten} vẫn đang được một tiến trình khác mở. Đóng tiến trình đó rồi thử lại.`); await TT.cho(400); }
  }
  async moMay(m) {
    for (const x of this.tt.may) if (x !== m) await this.chacDaTat(x);
    const r0 = this.banGhi(m); if (r0 && await TT.laCuaTa(r0)) loi('Máy chủ đang chạy rồi.');
    const tepMa = m.cheDo === 'dev' ? 'dev.js' : 'server.js'; if (!fs.existsSync(path.join(m.goc, tepMa))) loi(`Không thấy ${tepMa} trong ${m.goc}.`);
    kho.donDo(m.duLieu); kho.donTam(this.tt.saoLuu.thuMuc);
    // Thieu co so du lieu thi may chu se tu tao ban rong: chi cho may chinh mo lan dau tien
    if (fs.existsSync(path.join(m.duLieu, kho.DB))) { if (!m.coDuLieu) { m.coDuLieu = true; this.luu(); } } else if (m.coDuLieu || m.ma !== 'may-chinh' || this.tt.may.length > 1) loi(`Không thấy cơ sở dữ liệu trong ${m.duLieu}. Khôi phục từ bản sao lưu rồi bật.`);
    if (kho.dangMo(m.duLieu)) loi('Dữ liệu của máy này đang được một máy chủ khác mở. Tắt máy chủ đó trước.');
    const { cong, host } = this.diaChi(m); if (!await TT.congTrong(cong, host)) loi(`Cổng ${cong} đang có chương trình khác dùng. Đổi cổng hoặc tắt chương trình đó.`);
    const env = { [m.cheDo === 'dev' ? 'DEV_DATA' : 'OMEGAVI_DATA']: m.duLieu, CAU_HINH: m.cauHinh, PORT: String(cong) }; // muc khac may chu tu doc trong may-chu.json
    const bienBo = TT.bienBo(); if (bienBo.length) this.ghi(TT.nhacBo(bienBo));
    const lanh = this.lanh(CH.doc(m.cauHinh)), t = TT.mo({ goc: m.goc, tep: tepMa, env, nhatKy: { ra: this.tep(m.ma, '.ra.log'), loi: this.tep(m.ma, '.loi.log') }, tepTat: this.tep(m.ma, '.tat') });
    const r = { ...t, cong, host, lanh }; CH.ghiJson(this.tep(m.ma, '.chay.json'), r); this.daNhan = r.ma;
    for (const het = Date.now() + 45000; ;) {
      if (!TT.song(r.pid)) { fs.rmSync(this.tep(m.ma, '.chay.json'), { force: true }); loi(`Máy chủ mở lên rồi dừng ngay: ${this.loiGanNhat(m) ?? 'xem nhật ký lỗi'}`); }
      if ((await TT.thamDo(cong, host)).traLoi) { if (!m.coDuLieu) { m.coDuLieu = true; this.luu(); } return { pid: r.pid, cong, bienBo }; }
      if (Date.now() > het) { await this.tatMay(m); loi('Máy chủ mở quá 45 giây mà chưa trả lời, đã tắt lại. Xem nhật ký.'); }
      await TT.cho(300);
    }
  }
  async tatMay(m, { ngoai = false } = {}) {
    const r = this.banGhi(m); let em = true;
    if (r) { em = await TT.dong(r, this.tep(m.ma, '.tat')); fs.rmSync(this.tep(m.ma, '.chay.json'), { force: true }); }
    if (kho.dangMo(m.duLieu)) { // con ai do mo du lieu: may chu mo tay
      await TT.cho(500);
      const { cong, host } = this.diaChi(m);
      if (kho.dangMo(m.duLieu) && (await TT.thamDo(cong, host)).laOmega) {
        if (!ngoai) loi('Máy chủ này được mở bằng tay, không phải bằng công cụ. Cần xác nhận mới tắt.', 409);
        await TT.dongNgoai(cong, host, path.join(m.duLieu, kho.DB));
      }
    }
    await this.chacDaTat(m); return { em };
  }
  canDung(ma) {
    if (this.tt.chuyen) loi('Lần chuyển máy trước chưa xong. Bấm "Quay về máy cũ" trước.', 409);
    if (ma !== this.tt.dangDung) loi('Chỉ bật được máy đang dùng, để không có hai máy cùng nhận người chơi.', 409);
    return this.may(ma);
  }
  dangChay(m) { const r = this.banGhi(m); return !!r && TT.song(r.pid); }
  bat(ma) { return this.lam('Bật máy chủ', () => this.moMay(this.canDung(ma))); }
  tat(ma, tuy) { return this.lam('Tắt máy chủ', () => this.tatMay(this.may(ma), tuy)); }
  khoiDongLai(ma, tuy) { return this.lam('Khởi động lại', async () => { const m = this.canDung(ma); await this.buoc('Tắt', () => this.tatMay(m, tuy)); return this.buoc('Bật', () => this.moMay(m)); }); }

  // ---- Cau hinh ----
  ghiCauHinh(ma, sua) {
    return this.lam('Lưu cấu hình', () => {
      const m = this.may(ma); if (this.tt.chuyen) loi('Đang chuyển máy dở, chưa sửa cấu hình được.', 409);
      const doi = CH.sua(m.cauHinh, sua, m.cheDo), chay = this.dangChay(m);
      return { doi, canKhoiDongLai: chay && doi.some(k => !CH.KHOA[k].nong) };
    });
  }

  // ---- Sao luu, khoi phuc ----
  async _saoLuu(m, loai) {
    const { thuMuc } = this.tt.saoLuu; this.kiemNoiSaoLuu(thuMuc);
    const t = await kho.phu('saoLuu', { duLieu: m.duLieu, thuMuc, may: m.ma, tenMay: m.ten, loai, cheDo: m.cheDo, cauHinh: m.cauHinh });
    return { ten: t.ten, nguoi: t.dau.nguoi, chip: t.dau.chip, co: t.co };
  }
  saoLuuNgay(ma) { return this.lam('Sao lưu', () => this._saoLuu(this.may(ma), 'tay')); }
  kiemNoiSaoLuu(v) { return DD.kiemThuMuc(v, 'Thư mục sao lưu', [this.dir, ...this.tt.may.flatMap(m => [m.goc, m.duLieu])]); }
  datSaoLuu({ thuMuc, bat, gio, giu }) {
    return this.lam('Đặt lịch sao lưu', () => {
      const so = (v, a, b, ten) => Number.isInteger(v) && v >= a && v <= b ? v : loi(`${ten}: số nguyên từ ${a} đến ${b}.`);
      if (typeof bat !== 'boolean') loi('Tự động: chỉ nhận bật hoặc tắt.');
      this.tt.saoLuu = { thuMuc: this.kiemNoiSaoLuu(thuMuc), bat, gio: so(gio, 1, 720, 'Số giờ'), giu: so(giu, 1, 365, 'Số bản giữ') }; this.saoLuuLoi = null; this.nghiToi = 0; this.luu(); return this.tt.saoLuu;
    });
  }
  // Chi chay khi cong cu dang mo. Tinh theo ban tu dong gan nhat nen mo lai cong cu khong sao luu don
  async nhip() {
    const s = this.tt.saoLuu, m = this.may(this.tt.dangDung);
    if (!s.bat || this.tt.chuyen || (this.viec && !this.viec.xong) || Date.now() < this.nghiToi || !fs.existsSync(path.join(m.duLieu, kho.DB))) return false;
    const cuoi = kho.danhSach(s.thuMuc).find(x => x.may === m.ma && x.loai === 'tu-dong'); if (cuoi && cuoi.luc <= Date.now() && Date.now() - cuoi.luc < s.gio * 36e5) return false;
    try { await this.lam('Sao lưu tự động', async () => { const r = await this._saoLuu(m, 'tu-dong'); await kho.phu('boCu', { thuMuc: s.thuMuc, may: m.ma, giu: s.giu }); return r; }); this.saoLuuLoi = null; return true; }
    catch (e) { this.saoLuuLoi = `${new Date().toLocaleString('vi-VN')}: ${e.message}`; this.nghiToi = Date.now() + 36e5; return false; }
  }
  lenLich() { this.hen = setInterval(() => this.nhip().catch(e => this.ghi(e.message)), 60000); this.hen.unref(); this.nhip().catch(e => this.ghi(e.message)); }

  khoiPhuc(ma, ten, tuy) {
    return this.lam('Khôi phục', async () => {
      const m = this.canDung(ma); kho.kiemBan({ thuMuc: this.tt.saoLuu.thuMuc, ten, cheDo: m.cheDo }); // ban hong thi biet truoc khi tat may
      const chay = this.dangChay(m) || kho.dangMo(m.duLieu); let r;
      await this.buoc('Tắt máy chủ', () => this.tatMay(m, tuy));
      try {
        r = await this.buoc('Nạp bản sao lưu, giữ lại dữ liệu cũ', () => kho.phu('khoiPhuc', { duLieu: m.duLieu, thuMuc: this.tt.saoLuu.thuMuc, ten, cheDo: m.cheDo }));
      } catch (e) { if (chay) await this.moMay(m).catch(x => loi(`${e.message} Và chưa bật lại được máy chủ: ${x.message}`)); throw e; }
      if (chay) await this.buoc('Bật lại máy chủ', () => this.moMay(m));
      return { giuLai: r.giuLai, nguoi: r.dau.nguoi, chip: r.dau.chip, ...(r.thieuLe && { thieuLe: r.thieuLe }) };
    }, { may: ma, ban: ten });
  }

  // ---- Danh sach may ----
  themMay({ ten, thuMuc, loai = 'cung-may' }) {
    return this.lam('Thêm máy', () => {
      const s = taoTrinhChuyen(loai, this).sanSang(); if (!s.co) loi(s.lyDo);
      ten = chu(ten, 'Tên máy'); const goc = DD.kiemThuMuc(thuMuc, 'Thư mục máy', [this.tt.saoLuu.thuMuc, this.dir, ...this.tt.may.flatMap(m => [m.goc, m.duLieu])]), cheDo = this.may(this.tt.dangDung).cheDo;
      for (const f of ['server.js', 'dev.js', 'cauhinh-may.js']) if (!fs.existsSync(path.join(goc, f))) loi('Thư mục này không có mã máy chủ OmegaVI.');
      const m = this.dungMay({ ma: this.maMoi(), ten, goc, cheDo }); this.tt.may.push(m); this.luu(); return { ma: m.ma };
    });
  }
  maMoi() { return `may-${crypto.randomBytes(4).toString('hex')}`; }
  doiTen(ma, ten) { return this.lam('Đổi tên máy', () => { this.may(ma).ten = chu(ten, 'Tên máy'); this.luu(); }); }
  boMay(ma) {
    return this.lam('Bỏ máy khỏi danh sách', async () => {
      const m = this.may(ma); if (ma === this.tt.dangDung) loi('Đây là máy đang dùng, không bỏ được.'); if (this.tt.chuyen) loi('Đang chuyển máy dở.', 409);
      await this.chacDaTat(m); this.tt.may = this.tt.may.filter(x => x !== m); this.luu(); return { conNguyen: m.goc }; // chi bo khoi danh sach, tep tren dia con nguyen
    });
  }
  // Doi may dang dung ma KHONG chep du lieu: khi may moi hong va phai quay lai may cu voi du lieu cu cua no
  dungMayNay(ma) {
    return this.lam('Đổi máy đang dùng', async () => {
      const m = this.may(ma); if (this.tt.chuyen) loi('Lần chuyển máy trước chưa xong. Bấm "Quay về máy cũ" trước.', 409);
      this.donChepDo();
      for (const x of this.tt.may) await this.chacDaTat(x);
      kho.donDo(m.duLieu); // lan nap truoc bi ngat: du lieu cu con trong giu-lai-, dat lai roi moi xet
      if (!fs.existsSync(path.join(m.duLieu, kho.DB))) loi(`${m.ten} chưa có dữ liệu, không dùng được. Dùng Chuyển máy để mang dữ liệu sang.`);
      this.tt.dangDung = ma; this.luu(); return { baoTri: !!CH.doc(m.cauHinh).baoTri };
    }, { tu: this.tt.dangDung, den: ma });
  }

  // ---- Chuyen may ----
  // Lan truoc chua dat lai duoc thu muc (tat ngang, tep dang bi giu): lam not truoc khi dung toi thu muc khac. Con loi thi giu chepDo de thu sau
  donChepDo() {
    const c = this.tt.chepDo; if (!c) return;
    try { this.traMa(c); } catch (e) { loi(`Chưa đặt lại được thư mục ${c.goc} (bản cũ ở ${c.giuLai}): ${e.message}`); }
    this.tt.chepDo = null; this.luu();
  }
  // Dat lai thu muc ma cu cua may dich. Ban chep do dang chi co ma do cong cu vua chep thi bo; da co du lieu thi doi ten giu lai
  traMa({ goc, giuLai }) {
    if (!giuLai || !fs.existsSync(giuLai)) return;
    if (fs.existsSync(goc)) { if (fs.existsSync(path.join(goc, 'data')) || !fs.existsSync(path.join(goc, TEP_MAY))) fs.renameSync(goc, `${goc}.do-dang-${Date.now()}`); else fs.rmSync(goc, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
    fs.renameSync(giuLai, goc);
  }
  chuyen(o) {
    return this.lam('Chuyển máy', async () => {
      const cu = this.canDung(this.tt.dangDung), tc = taoTrinhChuyen(o.loai ?? 'cung-may', this), s = tc.sanSang(); if (!s.co) loi(s.lyDo);
      const ten = chu(o.ten, 'Tên máy mới'), { cong, tenMien } = CH.kiemSua({ cong: o.cong, ...(o.diaChi && { tenMien: o.diaChi }) }, cu.cheDo), nguon = path.join(cu.duLieu, kho.DB);
      kho.donDo(cu.duLieu); // tu thoat khi khong co dau khoi phuc do
      if (!fs.existsSync(nguon)) loi('Máy đang dùng chưa có dữ liệu để chuyển.');
      this.donChepDo(); CH.doc(cu.cauHinh); const khac = /* tep cau hinh hong thi biet ngay */ this.tt.may.filter(m => m !== cu);
      // Thu muc may moi: chua co, rong, hoac cua may da co trong danh sach / do cong cu tao ra
      let goc, moi = typeof o.thuMuc === 'string' && o.thuMuc.trim() ? khac.find(m => { try { return DD.cung(m.goc, o.thuMuc.trim()); } catch { return false; } }) : null, daCo = !!moi;
      goc = moi ? moi.goc : DD.kiemThuMuc(o.thuMuc, 'Thư mục máy mới', [this.dir, this.tt.saoLuu.thuMuc, ...this.tt.may.flatMap(m => [m.goc, m.duLieu])]);
      const coTep = fs.existsSync(goc) && (!fs.statSync(goc).isDirectory() ? loi('Đường dẫn máy mới là một tệp.') : fs.readdirSync(goc).length > 0), cuaTa = fs.existsSync(path.join(goc, TEP_MAY));
      if (coTep && !cuaTa && !daCo) loi('Thư mục máy mới đang có thứ khác. Chọn thư mục trống hoặc thư mục chưa có.');
      if (moi) await this.chacDaTat(moi);
      if (!await TT.congTrong(cong, '127.0.0.1')) loi(`Cổng ${cong} đang có chương trình dùng. Chọn cổng khác.`);
      const giuMa = daCo && !cuaTa; // thu muc nguoi dung tu them (vd. thu muc goc co .git): khong dung toi ma, chi nap du lieu
      if (giuMa && cu.cheDo === 'thuong' && this.envCu(moi).giuChip !== this.envCu(cu).giuChip) loi('Máy đích đặt MAY_CHU_GIU_CHIP khác máy đang dùng. Sửa may-chu.env cho giống rồi chuyển.');
      // May dich giu may-chu.env rieng cua no: ten mien, HTTPS, PROXY, HOST dang dung ma chi nam trong may-chu.env cua may cu thi ghi vao may-chu.json cua may dich. Mat ten mien thi khach bi tu choi, mat HTTPS thi tat hai lop,
      // mat PROXY thi moi khach thanh mot dia chi, mat HOST thi may khac trong mang khong vao duoc. Doc va kiem ngay o day, khi may cu con chay
      const theoEnv = {};
      if (giuMa && cu.cheDo === 'thuong') {
        const e = this.envCu(cu); for (const k of ['https', 'proxy']) if (e[k]) theoEnv[k] = true;
        if (e.host !== '127.0.0.1' && !CH.doc(cu.cauHinh).host) try { theoEnv.host = CH.kiemSua({ host: e.host }, cu.cheDo).host; } catch (x) { loi(`HOST trong ${path.join(cu.goc, 'may-chu.env')} sai dạng. ${x.message} Sửa rồi chuyển lại. Máy cũ chưa bị đụng tới.`); }
        if (e.hosts.length && !tenMien && !CH.doc(cu.cauHinh).tenMien) try { theoEnv.tenMien = CH.kiemSua({ tenMien: e.hosts.join(',') }, cu.cheDo).tenMien; } catch (x) { loi(`TEN_MIEN trong ${path.join(cu.goc, 'may-chu.env')} sai dạng. ${x.message} Sửa rồi chuyển lại. Máy cũ chưa bị đụng tới.`); }
      }
      const soCu = await this.buoc('Đối chiếu sổ chip ở máy cũ', () => kho.phu('soChip', { tep: nguon }));
      if (soCu && (soCu.lech || soCu.dut) && o.chapNhanLech !== true) loi(`Sổ chip ở máy cũ đã lệch từ trước: ${soCu.lech} ví lệch, ${soCu.dut} chỗ đứt. Xem lại bằng "node dev.js doichieu", hoặc đánh dấu chấp nhận rồi chuyển.`);

      let giuLaiMa = null;
      if (!giuMa) await this.buoc('Chép mã nguồn', async bao => {
        const { ds, co } = await tc.demMa(cu.goc, { bo: [cu.duLieu, this.dir, this.tt.saoLuu.thuMuc] });
        let cha = path.dirname(goc); while (!fs.existsSync(cha)) cha = path.dirname(cha);
        kho.duCho(cha, co + 2 * fs.statSync(nguon).size); // het cho thi dung khi chua dong toi gi
        if (coTep) { giuLaiMa = `${goc}.giu-lai-${Date.now()}`; this.tt.chepDo = { goc, giuLai: giuLaiMa }; this.luu(); }
        try {
          if (coTep) fs.renameSync(goc, giuLaiMa);
          fs.mkdirSync(goc, { recursive: true }); CH.ghiJson(path.join(goc, TEP_MAY), { boi: 'may-chu/dieu-khien.js', congCu: ROOT, luc: Date.now() }); // dau: lan sau duoc doi ten thu muc nay
          bao(`${await tc.chepMa(cu.goc, goc, ds, bao)} tệp`);
        } catch (e) { try { this.donChepDo(); } catch (x) { loi(`${e.message} ${x.message}`); } throw e; }
      });
      const chepEnv = dich => {
        const e = path.join(cu.goc, 'may-chu.env'); // giu cac co cua ban thuong (vd. MAY_CHU_GIU_CHIP); bo dong tro ve du lieu, cong cua may cu. Ten mien chi bo khi co ten moi (dich.tenMien)
        if (cu.cheDo === 'thuong' && fs.existsSync(e)) CH.ghiTep(path.join(goc, 'may-chu.env'), fs.readFileSync(e, 'utf8').split(/\r?\n/).filter(l => !(dich.tenMien ? /^\s*(OMEGAVI_DATA|PORT|TEN_MIEN)\s*=/ : /^\s*(OMEGAVI_DATA|PORT)\s*=/).test(l)).join('\n'));
      };
      if (!moi) { moi = this.dungMay({ ma: this.maMoi(), ten, goc, cheDo: cu.cheDo }); this.tt.may.push(moi); }

      const chay = this.dangChay(cu) || kho.dangMo(cu.duLieu);
      this.tt.chepDo = null; this.tt.chuyen = { tu: cu.ma, den: moi.ma, giuLaiMa, gocMoi: goc, luc: Date.now(), moiThem: !daCo, dangChay: chay, cauHinhCu: fs.existsSync(cu.cauHinh) ? fs.readFileSync(cu.cauHinh, 'utf8') : null }; this.luu();
      let banGiao = false;
      try {
        await this.buoc('Bật bảo trì và tắt máy cũ', async () => { CH.sua(cu.cauHinh, { baoTri: true, thongBaoBaoTri: 'Máy chủ đang chuyển sang máy khác.' }, cu.cheDo); await tc.tat(cu, { ngoai: o.ngoai === true }); });
        const ban = await this.buoc('Sao lưu lần cuối khi máy cũ đã tắt', () => this._saoLuu(cu, 'chuyen')), dauCu = await tc.dauVan(cu);
        const nap = await this.buoc('Nạp dữ liệu vào máy mới', () => tc.napDuLieu(moi, ban.ten));
        const kiem = await this.buoc('Kiểm dữ liệu và sổ chip ở máy mới', async bao => {
          const l = await tc.lanh(moi); if (l !== 'ok') loi(`Cơ sở dữ liệu ở máy mới hỏng: ${l}`);
          const dau = await tc.dauVan(moi); if (!kho.khop(dau, dauCu)) loi('Dữ liệu ở máy mới không khớp máy cũ.');
          const so = await tc.soChip(moi); if (JSON.stringify([so?.lech, so?.dut]) !== JSON.stringify([soCu?.lech, soCu?.dut])) loi('Sổ chip ở máy mới không khớp.');
          const thu = await tc.moThu(moi); if (thu.ok !== 'ok') loi(`Máy mới không mở được dữ liệu: ${thu.ok}`);
          bao(`${dau.nguoi} người, ${dau.chip.toLocaleString('vi-VN')} chip${so ? `, sổ ${so.dong} dòng ${so.lech || so.dut ? 'lệch như ở máy cũ' : 'khớp ví'}` : ', bản này không có sổ cái'}`);
          return { nguoi: dau.nguoi, chip: dau.chip, so, nhatKyDut: thu.nhatKyDut };
        });
        // Doc lai sau khi may cu da tat: trang quan tri co the vua sua cau hinh trong luc chep ma
        const dich = { ...this.boBaoTri(CH.doc(cu.cauHinh)), cong, ...(tenMien && { tenMien }) };
        if (!giuMa) chepEnv(dich); for (const k in theoEnv) if (dich[k] == null || dich[k] === '') dich[k] = theoEnv[k]; // muc da ghi trong may-chu.json thi giu
        await this.buoc('Bật máy mới (còn bảo trì)', async () => {
          if (fs.existsSync(moi.cauHinh)) fs.renameSync(moi.cauHinh, `${moi.cauHinh}.giu-lai-${Date.now()}`);
          CH.ghiJson(moi.cauHinh, { ...dich, baoTri: true, thongBaoBaoTri: 'Máy chủ đang chuyển sang máy khác.' });
          await tc.chacDaTat(cu); await tc.bat(moi);
        });
        moi.ten = ten; if (tenMien) moi.diaChi = tenMien; moi.coDuLieu = true;
        this.tt.dangDung = moi.ma; const c = this.tt.chuyen; this.tt.chuyen = null;
        try { this.luu(); } catch (e) { this.tt.dangDung = cu.ma; this.tt.chuyen = c; throw e; }
        banGiao = true;
        await this.buoc('Mở máy mới cho người chơi', () => { CH.ghiJson(moi.cauHinh, dich); });
        const dns = await tc.troTenMien(tenMien, moi);
        return { may: moi.ma, cong, ban: ban.ten, ...kiem, thieuLe: (ban.thieuLe || 0) + (nap.thieuLe || 0), giuLaiDuLieu: nap.giuLai, giuLaiMa, giuMa, dns: dns.ghiChu };
      } catch (e) {
        if (banGiao) loi(`Đã chuyển sang máy mới, nhưng chưa tắt được bảo trì: ${e.message} Tắt bảo trì ở mục Bảo trì.`);
        try { await this.buoc('Có lỗi: quay về máy cũ', () => this._quayVe()); } catch (x) { loi(!this.tt.chuyen ? `${e.message} ${x.message}` : `${e.message} Chưa quay về máy cũ được: ${x.message} Bấm "Quay về máy cũ" để thử lại.`); }
        loi(`${e.message} Chưa chuyển, máy cũ còn nguyên${chay ? ' và đã chạy lại' : ''}.`);
      }
    }, { tu: this.tt.dangDung, ten: o.ten, diaChi: o.diaChi, thuMuc: o.thuMuc, cong: o.cong });
  }
  // Bo hai muc bao tri do lan chuyen dat, tra ve nhu truoc khi chuyen; muc khac giu theo tep hien tai
  boBaoTri(nay) {
    let truoc = {}; try { truoc = JSON.parse((this.tt.chuyen.cauHinhCu ?? '{}').replace(/^\ufeff/, '')); } catch {}
    const o = { ...nay }; for (const k of ['baoTri', 'thongBaoBaoTri']) if (k in truoc) o[k] = truoc[k]; else delete o[k]; return o;
  }
  async _quayVe() {
    const c = this.tt.chuyen; if (!c) loi('Không có lần chuyển máy nào đang dở.');
    const cu = this.may(c.tu), moi = this.tt.may.find(m => m.ma === c.den);
    if (moi) await this.tatMay(moi); // chua chac may moi da tat thi khong mo may cu
    let nay = null; try { nay = CH.doc(cu.cauHinh); } catch {}
    if (nay) CH.ghiJson(cu.cauHinh, this.boBaoTri(nay)); else if (c.cauHinhCu !== null) CH.ghiTep(cu.cauHinh, c.cauHinhCu);
    if (c.moiThem) this.tt.may = this.tt.may.filter(m => m !== moi);
    this.tt.dangDung = c.tu; this.tt.chuyen = null; if (c.giuLaiMa) this.tt.chepDo = { goc: c.gocMoi, giuLai: c.giuLaiMa }; this.luu();
    try { this.donChepDo(); } catch (e) { this.ghi(e.message); } // khong dat lai duoc thi van mo may cu
    if (c.dangChay && !this.dangChay(cu) && !kho.dangMo(cu.duLieu)) await this.moMay(cu).catch(e => loi(`Đã quay về máy cũ, dữ liệu còn nguyên, nhưng chưa bật lại được: ${e.message}`));
  }
  quayVe() { return this.lam('Quay về máy cũ', () => this._quayVe(), { tu: this.tt.chuyen?.den, ve: this.tt.chuyen?.tu }); }
}
module.exports = { DieuHanh, ROOT };
