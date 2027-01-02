// Dung chung cho sanh (index.html) va trang quan tri (admin.html)
const day = (back = 0) => new Date(Date.now() - back * 864e5).toLocaleDateString('sv');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const dateVi = d => d.split('-').reverse().join('/');
const CATS = { all: 'Tất cả', dice: 'Xúc xắc', card: 'Bài lá', reel: 'Quay hình', table: 'Bàn chơi', fun: 'Giải trí' };
// ready: da choi duoc
const GAMES = [
  { id: 'taixiu', name: 'Tài Xỉu', cat: 'dice', sec: 0, ready: 1, bg: '#ff5a3c,#7a0c3c' },
  { id: 'baucua', name: 'Bầu Cua', cat: 'dice', sec: 0, ready: 1, bg: '#ffb01f,#b8321a' },
  { id: 'xidach', name: 'Xì Dách', cat: 'card', sec: 0, ready: 1, bg: '#1fd08a,#06506a' },
  { id: 'caothap', name: 'Cao Thấp', cat: 'card', sec: 0, ready: 1, bg: '#5b7bff,#33118f' },
  { id: 'xocdia', name: 'Xóc Đĩa', cat: 'dice', sec: 0, ready: 1, fresh: 1, bg: '#ff4d7a,#5b1190' },
  { id: 'tienlen', name: 'Tiến Lên', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#ff6a4d,#8a1050' },
  { id: 'samloc', name: 'Sâm Lốc', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#2f9a8a,#04261a' },
  { id: 'demla', name: 'Tiến Lên Đếm Lá', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#c43a5e,#2a0620' },
  { id: 'phom', name: 'Phỏm', cat: 'card', sec: 1, ready: 1, fresh: 1, bg: '#19c9c0,#0b3f8a' },
  { id: 'lieng', name: 'Liêng', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#2a3f7a,#080c1c' },
  { id: 'maubinh', name: 'Mậu Binh', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#4a2a63,#0f0716' },
  { id: 'baicao', name: 'Bài Cào', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#a3202c,#1c0508' },
  { id: 'poker', name: 'Poker Năm Lá', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#a24dff,#3b0f8f' },
  { id: 'pokerdoi', name: 'Poker Đổi Bài', cat: 'card', sec: 0, ready: 1, fresh: 1, bg: '#1d6fb8,#061a33' },
  { id: 'loto', name: 'Lô Tô', cat: 'table', sec: 0, ready: 1, fresh: 1, bg: '#b4442a,#2a0a05' },
  { id: 'duathu', name: 'Đua Thú', cat: 'table', sec: 0, ready: 1, fresh: 1, bg: '#8a5229,#140a20' },
  { id: 'vongquay', name: 'Vòng Quay Lộc', cat: 'table', sec: 0, ready: 1, fresh: 1, bg: '#d8342c,#3a0610' },
  { id: 'denlong', name: 'Phố Đèn Lồng', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#4a5cff,#1a1160' },
  { id: 'caoboi', name: 'Thị Trấn Bụi Đỏ', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#ff8a2e,#7a1a10' },
  { id: 'movang', name: 'Mỏ Vàng Chuột Chũi', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#ffc21f,#4a2010' },
  { id: 'rongbien', name: 'Rồng Biển Mây', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#1d4a52,#05070f' },
  { id: 'xuongkeo', name: 'Xưởng Kẹo Trái Cây', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#ff6fa8,#8a1060' },
  { id: 'ruong', name: 'Rương Vịnh Biếc', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#18c4e8,#0c3a9a' },
  { id: 'luoi', name: 'Mẻ Lưới Đầy', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2b9dff,#101f86' },
  { id: 'mientay', name: 'Sông Nước Miền Tây', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#5ad83a,#0a5aa0' },
  { id: 'vucsau', name: 'Vực Sâu', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#a84aff,#0c0a3c' },
  { id: 'sanquai', name: 'Săn Thủy Quái', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#e8381f,#14060c' },
/*{DEV*/  { id: 'khongchien', name: 'Bầu Trời Lửa', cat: 'fun', sec: 1, ready: 1, chiDev: 1, fresh: 1, bg: '#2a7ae8,#040c24' },
  { id: 'thietgiap', name: 'Chiến Trường Thép', cat: 'fun', sec: 1, ready: 1, chiDev: 1, fresh: 1, bg: '#e88a1a,#1c0c02' },
/*LIVE:}*/  { id: 'longcung', name: 'Long Cung', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2ad8a0,#04363a' },
  { id: 'bangcuc', name: 'Biển Băng', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#8ae0ff,#1c4a78' },
  { id: 'dieu', name: 'Diều Gặp Gió', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#5cd0ff,#2a4fc4' },
  { id: 'thabi', name: 'Thả Bi', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#c44dff,#4a0f8a' },
  { id: 'hainhip', name: 'Tài Xỉu Hai Nhịp', cat: 'dice', sec: 0, ready: 1, fresh: 1, bg: '#22b8f0,#1b1d8f' },
  { id: 'thuyen', name: 'Thuyền Vượt Sóng', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#ff8a3c,#3a1a9a' },
  { id: 'leothap', name: 'Leo Tháp', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#b8621d,#2a0f04' },
  { id: 'caothe', name: 'Cào Thẻ', cat: 'fun', sec: 0, ready: 1, fresh: 1, bg: '#a24ad8,#26083e' },
  { id: 'trungthu', name: 'Đêm Trung Thu', cat: 'reel', sec: 1, ready: 1, fresh: 1, bg: '#ff9d2e,#6a1470' },
  { id: 'vuontrai', name: 'Vườn Trái Ngọt', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#4ab83a,#0c3a1c' },
  { id: 'khobau', name: 'Đảo Kho Báu', cat: 'fun', sec: 1, ready: 1, fresh: 1, bg: '#2fd08a,#0a4a7a' },
  { id: 'roulette', name: 'Bánh Xe Vịnh', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#ff4d5e,#4a0a3a' },
  { id: 'baccarat', name: 'Baccarat', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#3a8aff,#1a1470' },
  { id: 'longho', name: 'Rồng Hổ', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#ff7a2e,#7a0f2a' },
  { id: 'sicbo', name: 'Sicbo', cat: 'dice', sec: 1, ready: 1, fresh: 1, bg: '#c44dff,#2a0f7a' },
  { id: 'keno', name: 'Keno', cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#18c4c8,#123a8a' },
  { id: 'thantai', name: 'Thần Tài 3x3', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#d0202c,#3a040a' },
  { id: 'khongoc', name: 'Kho Ngọc Cổ', cat: 'reel', sec: 0, ready: 1, fresh: 1, bg: '#1f9a74,#062a20' },
];

const PROMO_TYPES = { gift: 'Quà một lần', daily: 'Quà mỗi ngày', code: 'Nhập mã', mission: 'Nhiệm vụ chơi' };
const REWARDS = { chip: 'chip', point: 'điểm', spin: 'lượt quay' };
const rewardText = p => `+${p.amount.toLocaleString('vi-VN')} ${REWARDS[p.reward]}`;
// Tro gioi thieu tren banner khi quan tri chua chon
const DEFAULT_FEAT = ['taixiu', 'longho', 'luoi', 'baucua'];
const DEFAULT_CFG = {
  off: [],
  feat: [],
  promos: [
    { id: 'chao', on: true, type: 'gift', title: 'Quà chào vịnh', desc: 'Tặng người mới ghé lần đầu', reward: 'chip', amount: 500, start: '', end: '', code: '', game: '', goal: 1 },
    { id: 'denngay', on: true, type: 'daily', title: 'Thắp đèn mỗi ngày', desc: 'Mỗi ngày thêm một lượt quay', reward: 'spin', amount: 1, start: '', end: '', code: '', game: '', goal: 1 },
    { id: 'baucua10', on: true, type: 'mission', title: 'Tay lắc bầu cua', desc: 'Chơi đủ 10 ván Bầu Cua', reward: 'chip', amount: 300, start: '', end: '', code: '', game: 'baucua', goal: 10 },
    { id: 'ma1', on: true, type: 'code', title: 'Mã vịnh đêm', desc: 'Mã tặng trên kênh cộng đồng', reward: 'point', amount: 50, start: '', end: '', code: 'VINHDEM', game: '', goal: 1 },
  ],
};
// Su kien: khuyen mai co them phan trinh bay. noi: hien o dau; kieu: cach trinh bay; dk: ai duoc nhan; moc: cac muc thuong hay nhiem vu nho
const SK_NOI = { '': 'Chỉ trong mục Sự kiện', popup: 'Cửa sổ khi đăng nhập', bang: 'Bảng quảng cáo ở sảnh', ca: 'Cả cửa sổ và bảng' };
const SK_KIEU = { anh: 'Hình, chữ và nút', muc: 'Bảng mức thưởng', nv: 'Danh sách nhiệm vụ' };
const SK_DK = { '': 'Mọi người', moi: 'Tài khoản mới', diemdanh: 'Có chuỗi điểm danh' };
// Tung phan thuong nhan rieng cua mot su kien: ma dung cho w.claims, w.prog va gui len may chu
// m.so: so co dinh cua muc (server.js cleanPromo cap luc luu); du lieu cu chua co thi la vi tri
const skMoc = p => p.type === 'mission' && p.moc?.length ? p.moc.map((m, i) => ({ ...m, ma: `${p.id}-m${m.so ?? i + 1}`, tien: p.kieu === 'nv' ? `${p.id}-m${m.so ?? i + 1}` : p.id, game: p.kieu === 'nv' ? m.game : p.game }))
  : [{ ma: p.id, tien: p.id, ten: '', game: p.game, goal: p.type === 'mission' ? p.goal : 0, reward: p.reward, amount: p.amount }];
// Xong mot van o tro id: cong tien do cho moi nhiem vu hop voi tro do
const skTien = (prog, promos, id) => { for (const p of promos) if (p.type === 'mission') for (const k of new Set(skMoc(p).filter(m => !m.game || m.game === id).map(m => m.tien))) prog[k] = (prog[k] || 0) + 1; };
// Dieu kien nhan, chua tinh so van. t: { tao: ngay lap tai khoan, day, streak }
const skDuDk = (p, t) => p.dk === 'moi' ? !!t.tao && t.tao > day(p.dkn) : p.dk === 'diemdanh' ? (t.day === day() || t.day === day(1)) && t.streak >= p.dkn : true;
const skDkChu = p => p.dk === 'moi' ? `Tài khoản tạo trong ${p.dkn} ngày gần đây` : p.dk === 'diemdanh' ? `Điểm danh ${p.dkn} ngày liên tiếp` : '';
function loadCfg() {
  try { return { ...structuredClone(DEFAULT_CFG), ...JSON.parse(localStorage.getItem('omegavi_admin')) }; } catch { return structuredClone(DEFAULT_CFG); }
}
let CFG = loadCfg();
const promoLive = p => { const n = day() + ' ' + new Date().toLocaleTimeString('sv').slice(0, 5); return p.on && (!p.start || `${p.start} ${p.gioTu || '00:00'}` <= n) && (!p.end || `${p.end} ${p.gioDen || '23:59'}` >= n); };
// Diem danh moi ngay (diem). May chu va sanh cung doc so nay
const DIEM_NGAY = 1000, DIEM_NGAY_CHU = '1.000';
const activePromos = () => CFG.promos.filter(promoLive);

// ===== Muc cua tung sanh (dan moi vien, chip moi van) do quan tri dat: CFG.sanh = { tro: { sanh: [muc] } }. Khong dat thi tro giu muc cua minh =====
const SANH_BAN = /*{DEV*/[{ id: 'thuong', ten: 'Sảnh Thường', muc: [50, 100, 200, 300, 400] }, { id: 'giua', ten: 'Sảnh Giữa', muc: [500, 600, 700, 800, 900] }, { id: 'lon', ten: 'Sảnh Lớn', muc: [1000, 2000, 3000, 4000, 5000] }]/*LIVE:[{ id: 'thuong', ten: 'Sảnh Thường', muc: [100, 200, 300, 500] }, { id: 'lon', ten: 'Sảnh Lớn', muc: [1000, 2000, 3000, 5000] }]}*/, SANH_BAI = [{ id: 'chinh', ten: 'Sảnh chính', muc: [10, 50, 100, 500] }];
const SANH = { ...Object.fromEntries(['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc'/*{DEV*/, 'khongchien', 'thietgiap'/*LIVE:}*/].map(id => [id, SANH_BAN])), ...Object.fromEntries(['tienlen', 'samloc', 'demla', 'phom', 'xidach', 'caothap', 'lieng', 'maubinh', 'baicao', 'poker', 'pokerdoi', 'baccarat'].map(id => [id, SANH_BAI])) };
// Tro da doc muc tu day. Chua noi thi quan tri va may chu khong nhan muc rieng (neu nhan, nguoi choi dat muc cu se bi ghi nghi van oan)
const SANH_NOI = ['luoi', 'mientay', 'vucsau', 'sanquai', 'longcung', 'bangcuc'/*{DEV*/, 'khongchien', 'thietgiap'/*LIVE:}*/, 'phom', 'baicao', 'poker', 'pokerdoi', 'tienlen', 'samloc', 'demla', 'xidach', 'caothap', 'baccarat', 'lieng', 'maubinh'];
// Dem La giu truoc 26 lan muc nen tran thap hon (26 x muc <= 10 trieu)
const sanhGioi = id => SANH[id] === SANH_BAN ? { min: 10, max: 1e5, tu: 1, den: /*{DEV*/5/*LIVE:4}*/ } : { min: 10, max: id === 'demla' ? 384615 : id === 'lieng' ? 2500000 : 1e7, tu: 1, den: 5 };
// '' la hop le, nguoc lai la cau bao loi. Muc tang dan qua ca cac sanh cua tro
function kiemSanh(id, c) {
  if (!SANH_NOI.includes(id)) return 'Trò này chưa chỉnh được mức.';
  const g = sanhGioi(id), so = n => n.toLocaleString('vi-VN'); let truoc = 0;
  const co = s => s.id !== 'giua' || Object.hasOwn(c, 'giua'); // muc dat tu thoi hai sanh (khong co 'giua') van dung: giu nguyen hai sanh, khong tu mo them muc
  if (c === null || typeof c !== 'object' || Object.keys(c).length !== SANH[id].filter(co).length) return 'Cần đủ mức cho mọi sảnh của trò.';
  for (const s of SANH[id].filter(co)) {
    const m = Object.hasOwn(c, s.id) ? c[s.id] : null;
    if (!Array.isArray(m) || m.length < g.tu || m.length > g.den) return `${s.ten}: cần từ ${g.tu} đến ${g.den} mức.`;
    for (const n of m) {
      if (!Number.isSafeInteger(n) || n < g.min || n > g.max) return `${s.ten}: mỗi mức là số nguyên từ ${so(g.min)} đến ${so(g.max)}.`;
      if (n <= truoc) return `${s.ten}: các mức phải tăng dần, sảnh sau cao hơn sảnh trước.`;
      truoc = n;
    }
  }
  return '';
}
// Muc quan tri da dat: [{ id, ten, muc }], hoac undefined de tro dung mac dinh cua minh
const mucSanh = id => { const c = CFG.sanh?.[id]; return c && !kiemSanh(id, c) ? SANH[id].filter(s => c[s.id]).map(s => ({ id: s.id, ten: s.ten, muc: [...c[s.id]] })) : undefined; };
// Tro nhieu cua: so chip mot cua la tong cac chip da cham, nen phai ghep duoc tu cac muc cua sanh. Dung chung cho g/ban.js va soi.js.
// Muc la ky lam phai thu qua 5000 buoc thi coi la hop le: tha bo sot, khong bao oan
function ghepMuc(n, ds) {
  const uoc = (a, b) => b ? uoc(b, a % b) : a, m = [...ds].sort((a, b) => b - a), nho = m.at(-1), g = m.reduce(uoc); let buoc = 5000;
  if (!Number.isSafeInteger(n) || n < nho || n % g) return false;
  const thu = (con, i) => {
    if (con % nho === 0 || buoc-- <= 0) return true;
    if (i === m.length - 1) return false;
    for (let k = Math.min(Math.floor(con / m[i]), nho / g - 1); k >= 0; k--) if (thu(con - k * m[i], i + 1)) return true;
    return false;
  };
  return thu(n, 0);
}
// Phao cua tro ban ca: CFG.phao = { tro: { gia, bat, nhip, phi } }. gia: gia moi vien = gia x muc dan; bat: nhan xac suat bat; nhip: nhan khoang cach hai vien; phi: chip tra khi doi sang phao
const PHAO_GOC = { gia: 2, bat: 2, nhip: 3, phi: 5000 };
// [ten, nho nhat, lon nhat, buoc]
const PHAO_GH = { gia: ['Giá mỗi viên', 1, 20, .5], bat: ['Tỉ lệ bắt', .1, 20, .01], nhip: ['Khoảng cách hai viên', .2, 20, .01], phi: ['Phí đổi pháo', 0, 1e6, 1] };
const coPhao = id => SANH[id] === SANH_BAN;
function kiemPhao(id, c) {
  if (typeof id !== 'string' || !Object.hasOwn(SANH, id) || !coPhao(id)) return 'Trò này không có pháo.';
  if (c === null || typeof c !== 'object' || Object.keys(c).length !== 4) return 'Cần đủ giá, tỉ lệ bắt, nhịp và phí.';
  for (const [k, [ten, a, b, buoc]] of Object.entries(PHAO_GH)) {
    const v = Object.hasOwn(c, k) ? c[k] : null, n = v / buoc;
    if (typeof v !== 'number' || !(v >= a && v <= b) || Math.abs(n - Math.round(n)) > 1e-6) return `${ten}: từ ${a.toLocaleString('vi-VN')} đến ${b.toLocaleString('vi-VN')}, bước ${String(buoc).replace('.', ',')}.`;
  }
  return '';
}
const phaoCa = id => { const c = CFG.phao?.[id]; return !Object.hasOwn(SANH, id) || !coPhao(id) ? undefined : { ...PHAO_GOC, ...(c && !kiemPhao(id, c) ? c : {}) }; };
// Ti le tra [thap nhat, cao nhat] theo loai ca. t: { muc: CFG.tile, ca } nhu /api/admin/qt/them. sung: sung thuong; phao = sung x bat / gia; ca hai cong phan hu.
// tran: co loai ca cham 100% xac suat bat nen thuc te tra thap hon so nay. Chua tru phi doi phao
function tiLePhao(t, id, p) {
  const h = t.muc[`hu:${id}`], hu = h?.bat ? h.x / h.n : 0, co = t.ca[id].ds.map(f => [f.m, (t.muc[`ca:${id}:${f.id}`] ?? f.chung) / 1e6]), a = co.map(([m, c]) => m * c), k = [Math.min(...a), Math.max(...a)];
  return { sung: k.map(x => x + hu), phao: k.map(x => x * p.bat / p.gia + hu), tran: co.some(([, c]) => c * p.bat > 1) };
}
const phaoLo = r => r.phao[1] > 1 + 1e-9; // tren 100%: nguoi choi lai dai han
// Doi ti le tra tu cu sang moi ({ muc, ca } nhu tiLePhao) thi phao cua tro nao bi day len tren 100%. Tro da tren 100% tu truoc la do quan tri xac nhan, khong tinh
const phaoVuot = (cu, moi, phao) => Object.keys(SANH).filter(id => { const p = phao?.[id]; return p && coPhao(id) && phaoLo(tiLePhao(moi, id, p)) && !phaoLo(tiLePhao(cu, id, p)); });
const PHAO_VUOT = 'mức mới làm pháo trả trên 100%, người chơi lãi dài hạn. Hãy hạ tỉ lệ bắt của pháo ở mục Pháo bắn cá trước.';
if (typeof window === 'object') { window.mucSanh = mucSanh; window.phaoCa = phaoCa; }
// Hang chip cua tro bai, thay chipsRow() (games.js). Da dat muc rieng thi chi con cac muc do, khong co nut tu nhap.
// Muc dang chon khong co trong sanh thi lay muc gan nhat phia duoi; roi tro thi tra lai muc cu de tro khac khong bi tang muc dat
let mucTruoc = null;
const traMuc = () => { if (mucTruoc !== null) nhoMuc(mucTruoc); mucTruoc = null; };
function chipsSanh(id) {
  const ds = mucSanh(id)?.flatMap(s => s.muc);
  if (!ds) { traMuc(); return chipsRow(); }
  if (!ds.includes(stake)) { mucTruoc ??= stake; stake = ds.filter(m => m <= stake).at(-1) ?? ds[0]; }
  return `<div class="chips">${ds.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${gonMuc(s)}</button>`).join('')}</div>`;
}
